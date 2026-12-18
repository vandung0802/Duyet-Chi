// GẮN PHIẾU TẠM ỨNG GÕ TÊN TAY VÀO SỔ THU CHI (D 18/12/2026: "có 2 khoản này đang ko nhập vào sổ đúng tên, sửa cho mình khoản này").
// Phiếu tạm ứng gõ tên tay (không chọn ô "người có sổ") → không có advUid → tiền vào Sổ tạm ứng cá nhân thay vì sổ thu chi.
// Việc làm = đúng như app làm khi phiếu CÓ chọn người có sổ: ghi proposals/<pid>/advUid = <uid> và mỗi lần chuyển (không phải giải ngân vay)
// thêm pva379/kt/<uid>/ung/<pid>_<lần> = {amount, ts lúc chuyển, pid, site, desc, by}.
// CHE_DO=xem: chỉ đọc, liệt kê phiếu tạm ứng gõ tay trùng ĐÚNG tên một người có sổ (kết quả MÃ HOÁ, nhật ký chỉ số đếm).
// CHE_DO=ghi + PIDS=<mã phiếu,...>: soi lại từng phiếu rồi mới ghi; phiếu nào không đủ điều kiện thì bỏ qua cả phiếu đó.
// Điều kiện: costType tamung, không phải P.KH / lương, chưa có advUid, không bị từ chối, đã chuyển tiền, CHƯA kê chi / nộp lại ở Sổ tạm ứng,
// không có lần chuyển từ vay, tên người nhận ứng trùng đúng 1 người trong ktDir, mọi lần chuyển sau mốc chốt sổ của người đó, chưa có dòng nhận ứng.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DU_AN = process.env.FB_PROJECT || 'duyetchi-pva379';
const EMU = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '';
const CHO_DOC = /^\/pva379\/(ktDir|proposals|kt\/[-_A-Za-z0-9]{1,128})$/;
async function doc(p) {
  if (!CHO_DOC.test(p)) throw new Error('Đường dẫn đọc bị chặn: ' + p);
  if (EMU) { const r = await fetch('http://' + EMU + p + '.json?ns=' + DU_AN + '-default-rtdb', { headers: { Authorization: 'Bearer owner' } }); return r.json(); }
  const f = path.join(os.tmpdir(), 'ganso-' + process.pid + '.json');
  try { const a = ['database:get', p, '-o', f, '--project', DU_AN]; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); const s = fs.readFileSync(f, 'utf8').trim(); return s && s !== 'null' ? JSON.parse(s) : null; }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
async function ghi(up) {
  for (const k of Object.keys(up)) if (!/^(proposals\/[0-9]{6,20}\/advUid|kt\/[-_A-Za-z0-9]{1,128}\/ung\/[0-9]{6,20}_[0-9]{1,3})$/.test(k)) throw new Error('Khoá ghi bị chặn');
  if (EMU) { const r = await fetch('http://' + EMU + '/pva379.json?ns=' + DU_AN + '-default-rtdb', { method: 'PATCH', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(up) }); if (!r.ok) throw new Error('PATCH ' + r.status); return; }
  const f = path.join(os.tmpdir(), 'ganso-up-' + process.pid + '.json'); fs.writeFileSync(f, JSON.stringify(up));
  try { const a = ['database:update', '/pva379', f, '--project', DU_AN, '-f']; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
const ten = s => String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();   // GIỮ dấu: Thiên khác Thiện
const ds = o => Array.isArray(o) ? o.filter(Boolean) : Object.values(o || {}).filter(Boolean);
function maHoa(obj) {
  const khoa = String(process.env.KHOA || '').trim(); if (!khoa) return '';
  const pub = crypto.createPublicKey({ key: Buffer.from(khoa, 'base64'), format: 'der', type: 'spki' });
  const aes = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', aes, iv);
  const ct = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]), tag = c.getAuthTag();
  const ek = crypto.publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, aes);
  return [ek, iv, tag, ct].map(b => b.toString('base64')).join('.');
}
(async () => {
  const cheDo = process.env.CHE_DO || 'xem';
  if (cheDo !== 'xem' && cheDo !== 'ghi') { console.error('CHE_DO phải là xem hoặc ghi'); process.exit(1); }
  const ktDir = (await doc('/pva379/ktDir')) || {}, P = (await doc('/pva379/proposals')) || {};
  const soCua = {}; for (const u of Object.keys(ktDir)) { const k = ten(ktDir[u]); (soCua[k] = soCua[k] || []).push(u); }
  const soCache = {}; const so = async u => (soCache[u] = soCache[u] || ((await doc('/pva379/kt/' + u)) || {}));
  async function xet(id) {
    const p = P[id]; if (!p || typeof p !== 'object') return { id, ok: false, ly: 'không có phiếu' };
    const nguoi = String(p.advPerson || p.person || '').trim(), tr = ds(p.transfers);
    const r = { id, desc: String(p.desc || '').slice(0, 200), soTien: p.amount, site: p.site || '', nguoiNhanUng: nguoi, person: p.person || '', status: p.status || '',
      chuyen: tr.map(t => ({ so: t.amount, ts: t.ts || 0, vay: t.loanId || t.src === 'loan' ? 1 : 0 })), ok: false };
    if (p.costType !== 'tamung') return { ...r, ly: 'không phải tạm ứng' };
    if (p.kind === 'kh' || p.kind === 'salary') return { ...r, ly: 'phiếu P.KH / lương' };
    if (p.advUid) return { ...r, ly: 'đã gắn sổ' };
    if (p.status === 'rejected') return { ...r, ly: 'bị từ chối' };
    if (!tr.length || tr.reduce((a, t) => a + (+t.amount || 0), 0) <= 0) return { ...r, ly: 'chưa chuyển tiền' };
    if (p.settlement) return { ...r, ly: 'đã kê chi / nộp lại ở Sổ tạm ứng — phải xử lý tay' };
    if (tr.some(t => t.loanId || t.src === 'loan')) return { ...r, ly: 'có lần chuyển từ vay giải ngân thẳng' };
    const us = soCua[ten(nguoi)] || []; if (us.length !== 1) return { ...r, ly: 'tên trùng ' + us.length + ' người có sổ' };
    const u = us[0], b = await so(u), lock = +b.lockTs || 0, ung = b.ung || {};
    r.tenSo = ktDir[u]; r.lockTs = lock;
    const dong = {}; let n = 0;
    for (const t of (Array.isArray(p.transfers) ? p.transfers : Object.values(p.transfers || {}))) {
      n++; if (!t) continue;
      const key = id + '_' + n, amt = +t.amount || 0, ts = +t.ts || 0;
      if (ung[key]) return { ...r, ly: 'sổ đã có dòng ' + key };
      if (!ts || ts <= lock) return { ...r, ly: 'lần chuyển nằm trong kỳ sổ đã chốt' };
      if (!amt) continue;
      dong[key] = { amount: amt, ts, pid: String(id), site: String(p.site || '').slice(0, 200), desc: String(p.desc || '').slice(0, 300), by: 'Gắn sổ bổ sung 18/12' };
    }
    if (!Object.keys(dong).length) return { ...r, ly: 'không có lần chuyển nào để ghi' };
    return { ...r, ok: true, uid: u, dong };
  }
  if (cheDo === 'xem') {
    const ung = Object.keys(P).filter(id => { const p = P[id]; return p && p.costType === 'tamung' && !p.advUid && p.kind !== 'kh' && p.status !== 'rejected' && (soCua[ten(p.advPerson || p.person)] || []).length; });
    const kq = []; for (const id of ung) kq.push(await xet(id));
    console.log('Phieu tam ung go tay trung ten nguoi co so: ' + kq.length + ' | du dieu kien gan: ' + kq.filter(x => x.ok).length);
    const m = maHoa({ kq: kq.map(x => { const y = { ...x }; delete y.uid; y.soDong = x.dong ? Object.keys(x.dong).length : 0; delete y.dong; return y; }) });
    if (m) console.log('MAHOA:' + m);
    return;
  }
  const pids = String(process.env.PIDS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!pids.length || pids.some(x => !/^[0-9]{6,20}$/.test(x))) { console.error('PIDS sai'); process.exit(1); }
  const up = {}; let gan = 0, boQua = 0, dongMoi = 0;
  for (const id of pids) {
    const r = await xet(id);
    if (!r.ok) { console.log('Phieu ' + id + ': bo qua'); boQua++; continue; }
    up['proposals/' + id + '/advUid'] = r.uid;
    Object.keys(r.dong).forEach(k => { up['kt/' + r.uid + '/ung/' + k] = r.dong[k]; dongMoi++; });
    gan++;
  }
  if (Object.keys(up).length) await ghi(up);
  // đọc lại kiểm tra
  const P2 = (await doc('/pva379/proposals')) || {}; let khop = 0;
  for (const id of pids) { const u = P2[id] && P2[id].advUid; if (!u || !up['proposals/' + id + '/advUid']) continue;
    const b = (await doc('/pva379/kt/' + u)) || {}; const keys = Object.keys(up).filter(k => k.startsWith('kt/' + u + '/ung/' + id + '_'));
    if (keys.every(k => { const x = (b.ung || {})[k.split('/').pop()]; return x && x.amount === up[k].amount; })) khop++; }
  console.log('Da gan: ' + gan + ' phieu · dong nhan ung moi: ' + dongMoi + ' · bo qua: ' + boQua + ' · doc lai khop: ' + khop + '/' + gan);
  if (khop !== gan) process.exit(1);
})().catch(e => { console.error('LOI: ' + (e.message || e)); process.exit(1); });
