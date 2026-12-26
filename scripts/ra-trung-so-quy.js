// RÀ KHOẢN GHI TRÙNG trong sổ quỹ PVA-379 + xoá đúng bản thừa theo mã — chạy trên GitHub Actions (workflow ra-trung-so-quy.yml).
// D 26/11/2026 yêu cầu: có khoản ghi trùng trong sổ quỹ, tìm và xoá bản thừa.
//
//   node scripts/ra-trung-so-quy.js                          → RÀ (chỉ đọc): liệt kê nhóm khoản sổ quỹ giống hệt nhau
//                                                               (loại, số tiền, tài khoản, ngày) và phiếu có 2 lần chuyển cùng số cùng ngày
//   node scripts/ra-trung-so-quy.js --xoa-khoan ID1,ID2      → bỏ các khoản sổ quỹ đó vào thùng rác rồi xoá
//   node scripts/ra-trung-so-quy.js --bo-lan-chuyen PID:IDX  → bỏ lần chuyển thứ IDX (0-based) trên phiếu PID (lưu bản sao vào thùng rác),
//                                                               tính lại trạng thái phiếu như nút "Hoàn tác" trong app
//
// KHO MÃ CÔNG KHAI → nhật ký Actions ai có tài khoản GitHub cũng đọc được (D 14/12/2026). Vì vậy khi chạy trên Actions:
//   • dòng chi tiết (mã bản ghi, ngày, tên tài khoản, số tiền) KHÔNG in thẳng — gom lại, MÃ HOÁ bằng khoá công khai truyền qua KHOA
//     (RSA-OAEP-256 bọc AES-256-GCM, cùng dạng scripts/xem-vai-pva379.js: MAHOA:<khoá bọc>.<iv>.<tag>.<bản mã>, base64) — chỉ người giữ khoá riêng đọc được;
//   • không có KHOA thì chỉ in số đếm;
//   • danh sách mã / số tiền cần rà đọc từ tệp sự kiện (GITHUB_EVENT_PATH), không đưa qua biến môi trường vì Actions in biến môi trường ra nhật ký.
// Chạy ở máy riêng / máy giả lập (không có GITHUB_ACTIONS, không có KHOA) thì in thẳng như trước.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), zlib = require('zlib');

const DU_AN = process.env.FB_PROJECT || 'duyetchi-pva379';
const EMU = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '';
const argv = process.argv.slice(2);
if (argv.includes('--tu-actions')) {   // lệnh ở biến LENH, danh sách mã / số tiền ở tệp sự kiện
  let ids = '';
  try { ids = String((JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')).inputs || {}).ids || '').trim(); } catch (e) {}
  const lenh = String(process.env.LENH || 'ra').trim();
  argv.length = 0;
  if (lenh === 'xoa-khoan') argv.push('--xoa-khoan', ids); else if (lenh === 'bo-lan-chuyen') argv.push('--bo-lan-chuyen', ids); else if (lenh === 'so-tien') argv.push('--so-tien', ids);
  else if (lenh === 'liet-ke-luong') argv.push('--liet-ke-luong'); else if (lenh === 'xoa-phieu') argv.push('--xoa-phieu', ids);
  else if (lenh === 'xuat-so-quy') argv.push('--xuat-so-quy');
  else if (lenh === 'them-tk-treo') argv.push('--them-tk-treo');
}
const arg = k => { const i = argv.indexOf(k); return i >= 0 ? (argv[i + 1] || '') : ''; };
const XOA_KHOAN = arg('--xoa-khoan').split(',').map(s => s.trim()).filter(Boolean);
const BO_LAN = arg('--bo-lan-chuyen').split(',').map(s => s.trim()).filter(Boolean);
const SO_TIEN = parseFloat(arg('--so-tien')) || 0;
const LIET_KE_LUONG = argv.includes('--liet-ke-luong');   // liệt kê phiếu ứng lương (kind salary): ai lập (vai), lúc nào, đã duyệt chưa
const XOA_PHIEU = arg('--xoa-phieu').split(',').map(s => s.trim()).filter(Boolean);   // xoá phiếu theo mã → thùng rác proposals   // rà theo số tiền: mọi khoản sổ quỹ + mọi lần chuyển trên phiếu đúng số tiền này
const XUAT = argv.includes('--xuat-so-quy');   // D 26/12/2026 "sổ quỹ tiền mặt đang lệch 68tr, dò thử": xuất gói sổ quỹ (chỉ đọc) MÃ HOÁ để dò ở máy người giữ khoá riêng
const TK_TREO = argv.includes('--them-tk-treo');   // D 26/12/2026 "thêm 1 tài khoản vào loạt tk tiền mặt của Trang… đặt tên là tk treo, tiền trong tk này ko tính vào số dư": tạo TK nhóm Tiền mặt cờ nb (v181) + cờ meta/congNoSeeded (máy CT không tự tạo thêm "Công nợ")
const GHI = XOA_KHOAN.length > 0 || BO_LAN.length > 0 || XOA_PHIEU.length > 0 || TK_TREO;

function fb(args) {
  const a = args.concat(['--project', DU_AN]);
  if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
  return execFileSync('firebase', a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] });
}
async function emuRest(method, p, body) {
  const r = await fetch('http://' + EMU + p + '.json?ns=' + DU_AN + '-default-rtdb', { method, headers: { Authorization: 'Bearer owner' }, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) throw new Error('emulator ' + method + ' ' + p + ' → ' + r.status);
  return r.json();
}
function kiem(p) { if (!/^\/pva379\/(cashflow|proposals|userRoles|meta\/accounts|meta\/congNoSeeded$|trash\/(cashflow|transfer|proposals))(\/|$)/.test(p) || /duyetchi|giabinh|gb-|push-/.test(p)) throw new Error('Đường dẫn bị chặn: ' + p); }
function kiemDoc(p) { if (/^\/pva379\/(khProposals|meta|tb\/items)(\/|$)/.test(p) && !/duyetchi|giabinh|gb-|push-/.test(p)) return; kiem(p); }   // chỉ ĐỌC thêm khProposals / meta (ghi vẫn theo kiem)
function tmp(t) { return path.join(os.tmpdir(), 'ratrung-' + process.pid + '-' + t.replace(/[^a-zA-Z0-9]/g, '_') + '.json'); }
async function doc(p) {
  kiemDoc(p); if (EMU) return emuRest('GET', p);
  const f = tmp('doc' + p);
  try { fb(['database:get', p, '-o', f]); const s = fs.readFileSync(f, 'utf8').trim(); return s && s !== 'null' ? JSON.parse(s) : null; }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
async function ghi(p, data) {
  kiem(p); if (EMU) return emuRest('PUT', p, data);
  const f = tmp('ghi' + p);
  try { fs.writeFileSync(f, JSON.stringify(data)); fb(['database:set', p, f, '--force']); }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
async function xoa(p) { kiem(p); if (EMU) return emuRest('DELETE', p); fb(['database:remove', p, '--force']); }
const tr = v => (Math.round((+v || 0) / 100000) / 10) + 'tr';
// In ra: noi() = dòng không có số liệu (in thẳng); chi() = dòng chi tiết (kín thì gom lại, cuối cùng mã hoá hoặc bỏ).
const KHOA = String(process.env.KHOA || '').trim();
const KIN = !!KHOA || !!process.env.GITHUB_ACTIONS;
let PUB = null;   // kiểm khoá NGAY từ đầu: khoá sai thì dừng trước khi đọc / ghi gì
if (KHOA) { try { PUB = crypto.createPublicKey({ key: Buffer.from(KHOA, 'base64'), format: 'der', type: 'spki' }); } catch (e) { console.error('LỖI: KHOA không đúng dạng (cần khoá công khai SPKI DER, base64)'); process.exit(1); } }
const GOM = []; let nChi = 0, nXong = 0, nBo = 0;
const noi = s => { console.log(s); if (KIN) GOM.push(s); };
const chi = s => { if (KIN) { GOM.push(s); nChi++; } else console.log(s); };
function xuat() {
  if (!KIN || !nChi) return;
  if (!KHOA) { console.log('(' + nChi + ' dòng chi tiết KHÔNG in: chưa truyền KHOA — nhật ký của kho công khai)'); return; }
  const aes = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', aes, iv);
  const ct = Buffer.concat([c.update(GOM.join('\n'), 'utf8'), c.final()]), tag = c.getAuthTag();
  const ek = crypto.publicEncrypt({ key: PUB, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, aes);
  console.log('(' + nChi + ' dòng chi tiết đã mã hoá ở dòng dưới)');
  console.log('MAHOA:' + [ek, iv, tag, ct].map(b => b.toString('base64')).join('.'));
}

(async function main() {
  noi((GHI ? '' : '[RÀ — chỉ đọc] ') + 'Sổ quỹ PVA-379 (project ' + DU_AN + ')');
  const acc = (await doc('/pva379/meta/accounts')) || {};
  const ten = k => (acc[k] && (acc[k].group ? acc[k].group + '·' : '') + (acc[k].name || k)) || (k || '?');
  const cf = (await doc('/pva379/cashflow')) || {};
  const pr = (await doc('/pva379/proposals')) || {};

  if (TK_TREO) {   // chỉ ghi 2 chỗ: meta/accounts/tktreo (hoặc bật cờ nb cho TK "TK treo" đã có trong nhóm Tiền mặt) + meta/congNoSeeded
    const fold = x => String(x || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
    const nb = Object.keys(acc).filter(k => acc[k] && acc[k].nb);
    if (nb.length) { noi('Đã có tài khoản treo: ' + nb.map(ten).join(', ') + ' — KHÔNG tạo thêm.'); return; }
    const tm = Object.keys(acc).filter(k => acc[k] && fold(acc[k].group) === fold('Tiền mặt'));
    if (!tm.length) { noi('LỖI: không thấy nhóm "Tiền mặt" — KHÔNG ghi gì.'); process.exitCode = 1; return; }
    const grp = acc[tm[0]].group, same = tm.find(k => fold(acc[k].name) === fold('TK treo'));
    noi('Nhóm Tiền mặt đang có ' + tm.length + ' tài khoản: ' + tm.map(ten).join(', '));
    if (same) { await ghi('/pva379/meta/accounts/' + same + '/nb', true); noi('✅ Đã bật "treo — không cộng số dư" cho ' + ten(same)); }
    else {
      if (acc.tktreo) { noi('LỖI: mã tktreo đã dùng cho ' + ten('tktreo') + ' — KHÔNG ghi gì.'); process.exitCode = 1; return; }
      const order = Math.max(...tm.map(k => +acc[k].order || 0)) + 1;
      await ghi('/pva379/meta/accounts/tktreo', { name: 'TK treo', group: grp, order, nb: true });
      noi('✅ Đã thêm tài khoản ' + grp + ' · TK treo (thứ tự ' + order + ', treo — không cộng số dư)');
    }
    if (!(await doc('/pva379/meta/congNoSeeded'))) await ghi('/pva379/meta/congNoSeeded', Date.now());
    const sau = (await doc('/pva379/meta/accounts')) || {};
    noi('Kiểm lại: nhóm Tiền mặt nay ' + Object.keys(sau).filter(k => sau[k] && fold(sau[k].group) === fold('Tiền mặt')).length + ' tài khoản · TK treo: ' + Object.keys(sau).filter(k => sau[k] && sau[k].nb).map(k => sau[k].group + '·' + sau[k].name).join(', '));
    return;
  }
  if (XUAT) {   // gói: danh sách TK, mốc đầu kỳ, khoản sổ quỹ, phiếu, phiếu P.KH, thùng rác (khoản / lần chuyển / phiếu) — bỏ ảnh, hỏi đáp, bản chụp
    if (!KHOA) { console.error('LỖI: xuat-so-quy bắt buộc có KHOA (kho công khai — không xuất số liệu không mã hoá)'); process.exit(1); }
    const meta = (await doc('/pva379/meta')) || {}, kh = (await doc('/pva379/khProposals')) || {};
    const tcf = (await doc('/pva379/trash/cashflow')) || {}, ttr = (await doc('/pva379/trash/transfer')) || {}, tpr = (await doc('/pva379/trash/proposals')) || {};
    const tbi = (await doc('/pva379/tb/items')) || {}, tbRecv = {};   // D 26/12 "phiếu từ thiết bị không có chia nhỏ / xin thêm": chỉ đếm máy đã nhận hàng theo mã phiếu mua (không lấy tên, giá)
    Object.values(tbi).forEach(x => { if (!x) return; const m = /^p_(.+)_\d+$/.exec(x.srcId || ''), pid = (x.buy && x.buy.pid) ? String(x.buy.pid) : (m ? m[1] : ''); if (pid) tbRecv[pid] = (tbRecv[pid] || 0) + 1; });
    const gon = o => JSON.parse(JSON.stringify(o || {}, (k, v) => (k === 'chat' || k === 'chatSeen' || k === 'contentSnapshot') ? undefined : (typeof v === 'string' && v.length > 600 && /^(data:|https?:)/.test(v)) ? '[anh]' : v));
    const goi = { t: Date.now(), meta: { accounts: meta.accounts || {}, cashStart: meta.cashStart || '', sites: meta.sites || [], persons: meta.persons || [] },
      cashflow: gon(cf), proposals: gon(pr), khProposals: gon(kh), trash: { cashflow: gon(tcf), transfer: gon(ttr), proposals: gon(tpr) }, tbRecv };
    const raw = zlib.gzipSync(Buffer.from(JSON.stringify(goi), 'utf8'));
    const aes = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', aes, iv);
    const ct = Buffer.concat([c.update(raw), c.final()]), tag = c.getAuthTag();
    const ek = crypto.publicEncrypt({ key: PUB, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, aes);
    const b64 = ct.toString('base64'), N = 60000, n = Math.ceil(b64.length / N);
    console.log('F. Xuất sổ quỹ (chỉ đọc, mã hoá): ' + Object.keys(cf).length + ' khoản · ' + Object.keys(pr).length + ' phiếu · ' + Object.keys(kh).length + ' phiếu P.KH · thùng rác ' + Object.keys(tcf).length + '/' + Object.keys(ttr).length + '/' + Object.keys(tpr).length + ' · ' + n + ' phần');
    console.log('MAHOA-GOI:' + [ek, iv, tag].map(b => b.toString('base64')).join('.') + '.' + n);
    for (let i = 0; i < n; i++) console.log('MAHOA-P' + String(i + 1).padStart(4, '0') + ':' + b64.slice(i * N, (i + 1) * N));
    console.log('Xuất xong — KHÔNG ghi gì.');
    return;
  }
  if (LIET_KE_LUONG) {
    const ur = (await doc('/pva379/userRoles')) || {};
    const vai = uid => (ur[uid] && ur[uid].role) || '?';
    const ds = Object.keys(pr).filter(k => pr[k] && pr[k].kind === 'salary').sort((a, b) => (pr[a].ts || 0) - (pr[b].ts || 0));
    noi('E. Phiếu ỨNG LƯƠNG (kind salary): ' + ds.length);
    ds.forEach(k => { const p = pr[k]; const da = !!(p.approvedD || p.approvedH || (p.approvedDHistory && Object.keys(p.approvedDHistory).length) || (p.approvedHHistory && Object.keys(p.approvedHHistory).length));
      const tr_ = p.transfers ? (Array.isArray(p.transfers) ? p.transfers.length : Object.keys(p.transfers).length) : 0;
      chi('   • ' + k + ' · tạo ' + new Date(p.ts || 0).toISOString().replace('T', ' ').slice(0, 16) + 'Z · vai người lập: ' + vai(p.createdByUid) + ' · tháng ' + (p.month || '?') + ' · ' + tr(p.amount) + ' · ' + (p.status || '?') + (da ? ' · ĐÃ CÓ DUYỆT' : ' · chưa duyệt') + (tr_ ? ' · đã chuyển ' + tr_ + ' lần' : '')); });
    noi('Rà xong — KHÔNG ghi gì. Xoá: --xoa-phieu ID1,ID2');
    return;
  }
  if (SO_TIEN > 0) {
    chi('C. Mọi khoản sổ quỹ đúng ' + tr(SO_TIEN) + ':');
    Object.keys(cf).sort((a, b) => (cf[a].ts || 0) - (cf[b].ts || 0)).forEach(k => { const r = cf[k]; if (!r || Math.abs((+r.amount || 0) - SO_TIEN) > 0.5) return;
      chi('   • ' + k + ' · ' + r.type + (r.kind ? '/' + r.kind : '') + ' · ' + (r.date || '?') + ' · ' + (r.type === 'xfer' ? ten(r.from) + ' → ' + ten(r.to) : 'TK ' + ten(r.acct)) + (r.pending ? ' · chờ H' : '') + ' · ghi ' + new Date(r.ts || 0).toISOString().replace('T', ' ').slice(0, 16) + 'Z'); });
    chi('D. Mọi lần chuyển trên phiếu đúng ' + tr(SO_TIEN) + ':');
    Object.keys(pr).forEach(pid => { const p = pr[pid]; const t = p && p.transfers; if (!t) return;
      const arr = Array.isArray(t) ? t : Object.keys(t).map(k => t[k]);
      arr.forEach((x, i) => { if (!x || Math.abs((+x.amount || 0) - SO_TIEN) > 0.5) return;
        chi('   • phiếu ' + pid + ' · lần #' + i + ' · ' + new Date(x.ts || 0).toISOString().replace('T', ' ').slice(0, 16) + 'Z · TK ' + ten(x.acct) + ' · phiếu đề xuất ' + tr(p.amount) + ' · duyệt ' + tr(p.approvedHAmount || 0) + ' · đã chuyển ' + tr(arr.reduce((a, y) => a + (+y.amount || 0), 0)) + ' · ' + arr.length + ' lần · trạng thái ' + p.status); }); });
    noi('Rà xong — KHÔNG ghi gì.');
    return;
  }
  if (!GHI) {
    // A. khoản sổ quỹ giống hệt nhau
    const nhom = {};
    Object.keys(cf).forEach(k => { const r = cf[k]; if (!r || !r.type) return;
      const key = [r.type, r.kind || '', +r.amount || 0, r.acct || '', r.from || '', r.to || '', r.date || '', r.loanId || ''].join('|');
      (nhom[key] = nhom[key] || []).push(k); });
    const dup = Object.keys(nhom).filter(k => nhom[k].length > 1);
    noi('A. Khoản sổ quỹ: ' + Object.keys(cf).length + ' khoản · nhóm giống hệt nhau: ' + dup.length);
    dup.forEach(key => { const [type, kind, amount, acct, from, to, date] = key.split('|');
      const ids = nhom[key].sort((a, b) => (cf[a].ts || 0) - (cf[b].ts || 0));
      chi('   • ' + type + (kind ? '/' + kind : '') + ' · ' + tr(amount) + ' · ' + date + (type === 'xfer' ? ' · ' + ten(from) + ' → ' + ten(to) : ' · TK ' + ten(acct)));
      ids.forEach((id, i) => chi('       ' + (i ? 'TRÙNG ' : 'gốc   ') + id + ' · ghi lúc ' + new Date(cf[id].ts || 0).toISOString().replace('T', ' ').slice(0, 19) + 'Z')); });
    // B. phiếu có 2 lần chuyển cùng số tiền cùng ngày
    let nB = 0;
    Object.keys(pr).forEach(pid => { const p = pr[pid]; const t = p && p.transfers; if (!t) return;
      const arr = Array.isArray(t) ? t : Object.keys(t).map(k => t[k]);
      const seen = {}; arr.forEach((x, i) => { if (!x) return; const d = new Date(x.ts || 0).toISOString().slice(0, 10); const key = (+x.amount || 0) + '|' + d; (seen[key] = seen[key] || []).push(i); });
      Object.keys(seen).forEach(key => { if (seen[key].length > 1) { nB++; const [amount, d] = key.split('|');
        chi('B. Phiếu ' + pid + ' · ' + seen[key].length + ' lần chuyển ' + tr(amount) + ' cùng ngày ' + d + ' · chỉ số lần: ' + seen[key].join(', ') + ' · TK: ' + seen[key].map(i => ten(arr[i].acct)).join(', ') + ' · tổng đã chuyển ' + tr(arr.reduce((a, x) => a + (+x.amount || 0), 0)) + ' / duyệt ' + tr(p.approvedHAmount || p.approvedDAmount || p.amount)); } }); });
    if (!nB) noi('B. Không có phiếu nào có 2 lần chuyển cùng số cùng ngày.');
    noi('Rà xong — KHÔNG ghi gì. Muốn xoá: --xoa-khoan ID1,ID2 hoặc --bo-lan-chuyen PID:IDX');
    return;
  }
  for (const id of XOA_KHOAN) {
    const r = cf[id]; if (!r) { nBo++; chi('  ! Không thấy khoản ' + id + ' — bỏ qua'); continue; }
    await ghi('/pva379/trash/cashflow/' + id, { rec: r, kind: 'cashflow', deletedBy: 'github-actions', deletedByName: 'Tác vụ rà trùng sổ quỹ (D bảo 26/11/2026)', deletedAt: Date.now() });
    await xoa('/pva379/cashflow/' + id);
    nXong++; chi('  ✓ đã xoá khoản ' + id + ' (' + r.type + ' · ' + tr(r.amount) + ' · ' + (r.date || '') + ') → thùng rác');
  }
  for (const id of XOA_PHIEU) {
    const p = pr[id]; if (!p) { nBo++; chi('  ! Không thấy phiếu ' + id + ' — bỏ qua'); continue; }
    await ghi('/pva379/trash/proposals/' + id, { rec: p, kind: 'proposals', deletedBy: 'github-actions', deletedByName: 'Tác vụ dọn sổ (D bảo 26/11/2026)', deletedAt: Date.now() });
    await xoa('/pva379/proposals/' + id);
    nXong++; chi('  ✓ đã xoá phiếu ' + id + ' (' + (p.kind || 'chi') + ' · ' + tr(p.amount) + ' · ' + (p.status || '') + ') → thùng rác');
  }
  for (const spec of BO_LAN) {
    const [pid, idxS] = spec.split(':'); const idx = parseInt(idxS, 10);
    const p = pr[pid]; if (!p) { nBo++; chi('  ! Không thấy phiếu ' + pid); continue; }
    if (p.costType === 'kyquy') { nBo++; chi('  ! Phiếu ' + pid + ' là ký quỹ — không bỏ lần chuyển bằng tác vụ này (làm trong app)'); continue; }
    const t = p.transfers; const arr = Array.isArray(t) ? t.slice() : Object.keys(t || {}).map(k => t[k]);
    if (!(idx >= 0 && idx < arr.length)) { nBo++; chi('  ! Phiếu ' + pid + ' không có lần chuyển số ' + idx + ' (có ' + arr.length + ')'); continue; }
    const removed = arr.splice(idx, 1)[0];
    await ghi('/pva379/trash/transfer/' + pid + '_' + idx + '_' + Date.now(), { rec: removed, pid, idx, kind: 'transfer', deletedBy: 'github-actions', deletedByName: 'Tác vụ rà trùng sổ quỹ (D bảo 26/11/2026)', deletedAt: Date.now() });
    const totalLeft = arr.reduce((a, x) => a + (+x.amount || 0), 0);
    const official = +(p.approvedHAmount || 0) || 0;
    let status = p.status;
    if (totalLeft <= 0) status = 'approved'; else if (status === 'transferred' && totalLeft < official - 0.0001) status = 'approved';
    await ghi('/pva379/proposals/' + pid + '/transfers', arr);
    if (status !== p.status) await ghi('/pva379/proposals/' + pid + '/status', status);
    nXong++; chi('  ✓ phiếu ' + pid + ': bỏ lần chuyển #' + idx + ' (' + tr(removed.amount) + ') → còn ' + arr.length + ' lần, tổng ' + tr(totalLeft) + (status !== p.status ? ' · trạng thái ' + p.status + ' → ' + status : ''));
  }
  noi('XONG — đã làm: ' + nXong + ' · bỏ qua: ' + nBo);
})().then(xuat).catch(e => { try { xuat(); } catch (e2) {} console.error('LỖI: ' + (e && e.message || e)); process.exit(1); });
