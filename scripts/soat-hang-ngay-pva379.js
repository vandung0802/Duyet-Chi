// SOÁT HẰNG NGÀY app PVA-379 (D 02/01/2027 "chạy tự động kiểm tra sai hằng ngày") — CHỈ ĐỌC file sao lưu trên máy, không nối máy chủ, không ghi gì.
//   node scripts/soat-hang-ngay-pva379.js            → soát bản sao lưu mới nhất, đánh dấu 🆕 lỗi chưa có ở bản liền trước
//   node scripts/soat-hang-ngay-pva379.js --het      → in đủ cả lỗi cũ
// Số dư, số duyệt, khoản vay, bảng công trình tính bằng CHÍNH MÃ của pva-379.html (chạy ngoài trình duyệt) — công thức app đổi thì bộ soát đổi theo.
// In ra tên người, số tiền thật: chỉ chạy trên máy riêng, KHÔNG đưa lên GitHub Actions (kho công khai). Kiểm: node test-soat-pva379.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const GOC = path.join(__dirname, '..');
const NGAY_CHO = 7;   // quá số ngày này: chờ duyệt / duyệt rồi chưa chuyển → nhắc

// ── Nạp mã app vào máy ảo, mọi thứ của trình duyệt thay bằng vật giả ──
function napApp(html) {
  const gia = () => { const p = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? [][Symbol.iterator] : k === 'length' ? 0 : p, set: () => true, apply: () => p, construct: () => p, has: () => true }); return p; };
  const G = gia(), kho = { getItem: () => null, setItem() {}, removeItem() {}, clear() {}, key: () => null, length: 0 }, khong = () => 0;
  const c = { console: { log() {}, warn() {}, error() {}, info() {}, assert() {}, debug() {} }, localStorage: kho, sessionStorage: kho, URL, URLSearchParams, TextEncoder, TextDecoder, Intl,
    location: { href: 'https://x/pva-379.html', hash: '', search: '', pathname: '/pva-379.html', origin: 'https://x', hostname: 'x', reload() {}, replace() {} },
    performance: { now: khong }, confirm: () => false, prompt: () => null, fetch: () => new Promise(() => {}), innerWidth: 400, innerHeight: 800 };
  ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'addEventListener', 'removeEventListener', 'alert', 'scrollTo'].forEach(k => { c[k] = khong; });
  ['document', 'firebase', 'navigator', 'history', 'crypto', 'Image', 'Notification', 'MutationObserver', 'IntersectionObserver', 'ResizeObserver', 'FileReader', 'Blob', 'screen', 'caches', 'indexedDB', 'Event', 'CustomEvent', 'HTMLElement', 'Node', 'InputEvent', 'DOMParser', 'XMLHttpRequest', 'matchMedia', 'getComputedStyle'].forEach(k => { c[k] = G; });
  c.window = c.self = c.globalThis = c.top = c.parent = c;
  vm.createContext(c);
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi, loi = []; let m, i = 0;
  while ((m = re.exec(html))) { i++; try { new vm.Script(m[1], { filename: 'khoi-' + i }).runInContext(c, { timeout: 30000 }); } catch (e) { loi.push('khối mã ' + i + ': ' + e.message); } }
  return { c, loi };
}

// Đưa dữ liệu một bản sao lưu vào app rồi lấy các con số app tự tính
function tinhBangApp(c, d) {
  c.__d = d;
  return vm.runInContext(`(function(){
    const d=__d, O=x=>x||{}, hang=(o,them)=>Object.keys(O(o)).map(k=>Object.assign({},o[k],{id:k},them||{}));
    _metaData=O(d.meta); _loadAccounts(O(O(d.meta).accounts));
    const cf=hang(d.cashflow); cashLoanPend=cf.filter(loanPending); cashflow=cf.filter(r=>!loanPending(r));
    proposals=hang(d.proposals).concat(hang(d.khProposals,{kind:'kh'})).sort((a,b)=>b.ts-a.ts);
    proposals.forEach(p=>['transfers','approvedHHistory','approvedDHistory'].forEach(f=>{ if(p[f] && !Array.isArray(p[f])) p[f]=Object.values(p[f]); }));   // lịch sử hỏng: báo riêng ở soat(), ở đây đổi về mảng để app khỏi dừng
    baoLanh=O(d.baoLanh); tbItems=O(O(d.tb).items); ktDir=O(d.ktDir); ktChot=O(d.ktChot); bankReq=O(d.bankReq); bankBu=O(d.bankBu); _tbLoaded=_cashLoaded=true;
    const sum=a=>a.reduce((x,i)=>x+i.a,0), T=cashTotals(), M=cashBySite();
    return { byAcct:T.byAcct, so:cashBookRows(), ten:Object.fromEntries(Object.keys(CASH_ACCT).map(k=>[k,CASH_ACCT[k].label])), treo:Object.keys(CASH_ACCT).filter(_acctNb),
      mocoi:_orphanRepays().map(r=>r.id), vay:cashflow.filter(r=>r.type==='loan').map(l=>({id:l.id, tra:loanRepaid(l).g})),
      ct:Object.keys(M).map(k=>{ const o=M[k], x=_ddItems(k); return {k, lech:['thu','chi','kq'].filter(f=>Math.abs(sum(x[f])-(o[f]||0))>0.5).concat(Math.abs(sum(x.no)-(o.blno||0))>0.5?['nợ treo']:[])}; }).filter(o=>o.lech.length),
      phieu:Object.fromEntries(proposals.map(p=>[p.id,{duyet:getOfficialApprovedAmount(p)||0, gd:approvedAmtOf(p,'H'), chuyen:getTotalTransferred(p), tran:_pCap(p), gn:_gnLeft(p)}])) };
  })()`, c);
}

const tien = v => Math.round(+v || 0).toLocaleString('vi-VN') + ' đ';
const ngay = ts => ts ? new Date(ts + 7 * 3600e3).toISOString().slice(0, 10).split('-').reverse().join('/') : '?';   // giờ Việt Nam
const gio = ts => new Date((+ts || 0) + 7 * 3600e3).toISOString().slice(11, 19);
const mang = a => (Array.isArray(a) ? a : Object.values(a || {})).filter(Boolean);
const gon = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };

// Trả về danh sách {k: mã nhận diện (so hôm trước), m: mức 1 sai tiền | 2 cần xem | 3 nhắc việc, n: nhóm, t: nội dung}
function soat(c, d, luc) {
  const A = tinhBangApp(c, d), L = [], them = (m, n, k, t) => L.push({ m, n, k: n + '|' + k, t });
  const cf = d.cashflow || {}, tk = k => A.ten[k] || '(TK không còn trong danh sách)';
  const P = Object.entries(d.proposals || {}).concat(Object.entries(d.khProposals || {}).map(([k, p]) => [k, { ...p, kind: 'kh' }]));
  const ten = p => `"${gon(p.desc, 70)}" · ${p.person || p.createdBy || '?'} · ${p.site || 'Chung công ty'} · lập ${ngay(p.ts)} · ${p.kind === 'salary' ? 'Lương và NC' : p.kind === 'kh' ? 'P.KH' : 'Đề xuất'}`;
  const khoan = r => `"${gon(r.desc, 60)}" · ${r.date || '?'} · ${tien(r.amount)}${r.type === 'xfer' ? ` · ${tk(r.from)} → ${tk(r.to)}` : ''} · ${r.byName || '?'} ghi`;

  // ── Tài khoản ──
  const so = {}; A.so.forEach(r => { so[r.acct] = (so[r.acct] || 0) + (r.kind === 'in' ? 1 : -1) * r.amount; });
  Object.keys(A.byAcct).forEach(k => {
    if (Math.abs(A.byAcct[k] - (so[k] || 0)) > 0.5) them(1, 'Số dư hai nơi lệch nhau', k, `${tk(k)}: Cân đối ${tien(A.byAcct[k])}, Sổ quỹ ${tien(so[k])}`);
    if (A.byAcct[k] < -0.5 && !A.treo.includes(k)) them(1, 'Tài khoản âm', k, `${tk(k)}: ${tien(A.byAcct[k])}`);
  });
  A.ct.forEach(o => them(1, 'Bảng theo công trình lệch danh sách chi tiết', o.k, `${o.k || 'Chung công ty'}: cột ${o.lech.join(', ')}`));

  // ── Khoản sổ quỹ ──
  const nhom = {};
  Object.entries(cf).forEach(([k, r]) => {
    const g = [r.type, r.kind, +r.amount || 0, r.acct, r.from, r.to, r.date, r.loanId, String(r.desc || '').trim().toLowerCase(), r.lenderName, r.site].join('|');
    (nhom[g] = nhom[g] || []).push(k);
    if (!(+r.amount > 0)) them(1, 'Khoản sổ quỹ không có số tiền', k, khoan(r));
    (r.type === 'xfer' ? ['from', 'to'] : ['acct']).forEach(f => { if ((r[f] || (!r.old && !r.direct)) && !A.ten[r[f]]) them(1, 'Khoản ghi vào tài khoản không có trong danh sách', k + f, khoan(r)); });
    if (r.type === 'repay' && Math.abs((+r.principal || 0) + (+r.interest || 0) - r.amount) > 0.5) them(1, 'Trả nợ: gốc + lãi khác tổng', k, `${khoan(r)} (gốc ${tien(r.principal)}, lãi ${tien(r.interest)})`);
    if (r.type === 'dep' && mang(r.returned).reduce((a, x) => a + (+x.amount || 0), 0) > r.amount + 0.5) them(1, 'Ký quỹ lấy về nhiều hơn số gửi', k, khoan(r));
    if (r.type === 'loan' && r.direct && Math.abs(mang(r.alloc).reduce((a, x) => a + (+x.amount || 0), 0) - r.amount) > 0.5) them(1, 'Vay giải ngân thẳng: tổng kê khác số vay', k, khoan(r));
  });
  Object.values(nhom).filter(a => a.length > 1).forEach(a => { const t = a.map(k => +cf[k].ts || 0).sort((x, y) => x - y), dup = t.some((x, i) => i && x - t[i - 1] < 6e4); them(dup ? 1 : 2, dup ? 'Hai khoản giống hệt nhau ghi cách nhau chưa tới 1 phút (nghi bấm đúp)' : 'Khoản sổ quỹ giống hệt nhau trong ngày (có thể đúng, xem lại)', a.slice().sort().join(), `${a.length} khoản: ${khoan(cf[a[0]])} lúc ${t.map(gio).join(' và ')}`); });
  A.mocoi.forEach(k => them(1, 'Trả nợ không còn khoản vay', k, khoan(cf[k])));
  A.vay.forEach(v => { if (v.tra > +cf[v.id].amount + 0.5) them(1, 'Trả gốc nhiều hơn số vay', v.id, `${khoan(cf[v.id])} · đã trả gốc ${tien(v.tra)}`); });

  // ── Phiếu ──
  const tra = {};
  P.forEach(([k, p]) => {
    const a = A.phieu[k], ck = mang(p.transfers);
    ['transfers', 'approvedHHistory', 'approvedDHistory'].forEach(f => { if (p[f] && !Array.isArray(p[f])) them(1, 'Phiếu có lịch sử hỏng (app không cộng được)', k + f, ten(p)); });
    if (p.amountUnit !== 'dong') them(1, 'Phiếu sai đơn vị tiền', k, ten(p));
    if (!(+p.amount > 0)) them(2, 'Phiếu không có số tiền', k, ten(p));
    if (!p.desc || !p.createdByUid) them(2, 'Phiếu thiếu nội dung hoặc người lập', k, ten(p));
    if (p.status === 'rejected' && a.chuyen > 0.5) them(1, 'Phiếu bị từ chối sau khi đã chuyển tiền (app không tính vào Đã chi nữa)', k, `${ten(p)} · đã chuyển ${tien(a.chuyen)}${ck.some(t => t.loanId) ? ' (NH giải ngân thẳng)' : ''}`);
    if (p.status === 'rejected') return;
    if (a.chuyen > 0.5 && !(a.gd > 0.5)) them(1, 'Chuyển tiền khi GĐ chưa duyệt', k, `${ten(p)} · đã chuyển ${tien(a.chuyen)}`);
    else if (a.chuyen > a.duyet + 0.5) them(1, 'Chuyển nhiều hơn số GĐ duyệt', k, `${ten(p)} · duyệt ${tien(a.duyet)}, chuyển ${tien(a.chuyen)}`);
    if (a.duyet > a.tran + 0.5) them(2, 'Duyệt nhiều hơn số đề xuất', k, `${ten(p)} · đề xuất ${tien(a.tran)}, duyệt ${tien(a.duyet)}`);
    const duyetCuoi = Math.max(0, ...mang(p.approvedHHistory).concat(mang(p.approvedDHistory)).map(x => +x.ts || 0));
    const du = a.duyet > 0.5 && a.chuyen >= a.duyet - 0.5;
    if (p.status === 'transferred' && !du) them(1, 'Phiếu báo "đã chuyển" mà còn thiếu', k, `${ten(p)} · duyệt ${tien(a.duyet)}, chuyển ${tien(a.chuyen)}`);
    // CT bấm duyệt SAU khi thủ quỹ chuyển đủ thì app để nhãn về 'approved' (confirmApproveAmount) — số liệu vẫn đúng vì app xét theo số tiền, không báo
    if (p.status !== 'transferred' && du && duyetCuoi <= Math.max(0, ...ck.map(t => +t.ts || 0))) them(2, 'Đã chuyển đủ mà phiếu chưa đóng', k, `${ten(p)} · ${tien(a.chuyen)}`);
    ck.forEach((t, i) => {
      if (!(+t.amount > 0)) them(1, 'Lần chuyển không có số tiền', k + i, ten(p));
      if (t.loanId ? !cf[t.loanId] : !A.ten[t.acct]) them(1, t.loanId ? 'Giải ngân từ khoản vay không còn trong sổ' : 'Lần chuyển không rõ tài khoản', k + i, `${ten(p)} · ${tien(t.amount)} ngày ${ngay(t.ts)}`);
      if (p.costType === 'kyquy' && !t.loanId && !cf['p_' + k + '_' + (i + 1)]) them(1, 'Ký quỹ đã chuyển mà thiếu khoản trong sổ', k + i, `${ten(p)} · ${tien(t.amount)}`);
      if (ck.slice(0, i).some(u => +u.amount === +t.amount && ngay(u.ts) === ngay(t.ts))) them(2, 'Một phiếu chuyển 2 lần cùng số cùng ngày', k + i, `${ten(p)} · ${tien(t.amount)} ngày ${ngay(t.ts)}`);
      if (p.payAcctNo) { const g = String(p.payAcctNo).replace(/\W/g, '') + '|' + t.amount; (tra[g] = tra[g] || []).push({ k, p, t }); }
    });
    const cho = ts => Math.floor((luc - ts) / 864e5);
    if (!(a.gd > 0.5) && cho(p.ts) > NGAY_CHO) them(3, `Chờ duyệt quá ${NGAY_CHO} ngày`, k, `${ten(p)} · ${tien(p.amount)} · ${cho(p.ts)} ngày`);
    const con = a.duyet - a.chuyen - a.gn;
    if (a.gd > 0.5 && con > 0.5 && cho(duyetCuoi) > NGAY_CHO) them(3, `Duyệt rồi chưa chuyển hết quá ${NGAY_CHO} ngày`, k, `${ten(p)} · còn ${tien(con)} · ${cho(duyetCuoi)} ngày`);
  });
  Object.values(tra).forEach(a => a.forEach((x, i) => a.slice(0, i).forEach(y => {
    if (x.k !== y.k && Math.abs(x.t.ts - y.t.ts) < 3 * 864e5 && x.p.site === y.p.site && gon(x.p.desc, 200).toLowerCase() === gon(y.p.desc, 200).toLowerCase())
      them(2, 'Hai phiếu giống nhau cùng trả một tài khoản trong 3 ngày', [x.k, y.k].sort().join(), `${ten(x.p)} · ${tien(x.t.amount)} ngày ${ngay(y.t.ts)} và ${ngay(x.t.ts)}`);
  })));
  return L;
}

// So với bản sao lưu liền trước: bản ghi mất không qua Thùng rác, số tiền đã ghi bị đổi
function soSanh(d, t) {
  const L = [], them = (n, k, x) => L.push({ m: 1, n, k: n + '|' + k, t: x });
  const rac = (d.trash || {});
  ['proposals', 'khProposals', 'cashflow'].forEach(nh => Object.entries(t[nh] || {}).forEach(([k, r]) => {
    const moi = (d[nh] || {})[k], mo = `"${gon(r.desc, 70)}" · ${tien(r.amount)} · ${r.person || r.byName || '?'}`;
    if (!moi) { if (!Object.values(rac).some(o => o && o[k])) them('Mất khỏi sổ, không thấy trong Thùng rác', k, mo); return; }
    if (nh === 'cashflow') { if (+moi.amount !== +r.amount && !moi.edited) them('Khoản sổ quỹ bị đổi số tiền không có dấu sửa', k, `${mo} → ${tien(moi.amount)}`); return; }
    ['transfers', 'approvedHHistory'].forEach(f => mang(r[f]).forEach(x => { const y = mang(moi[f]).find(z => z.ts === x.ts); if (y && +y.amount !== +x.amount) them(f === 'transfers' ? 'Lần chuyển cũ bị đổi số tiền' : 'Số GĐ đã duyệt bị đổi', k + x.ts, `${mo} · ${tien(x.amount)} → ${tien(y.amount)}`); }));
  }));
  return L;
}

module.exports = { napApp, soat, soSanh };
if (require.main !== module) return;

const DIR = process.env.PVA_BACKUPS || path.join(process.env.OneDrive || '', 'Claude code PVA', 'backups');
const files = (fs.existsSync(DIR) ? fs.readdirSync(DIR) : []).filter(f => /^backup-pva379-\d{4}-\d\d-\d\d\.json$/.test(f)).sort();
if (!files.length) { console.log('❌ KHÔNG SOÁT ĐƯỢC: không thấy bản sao lưu PVA-379 trong ' + DIR); process.exit(1); }
const doc = f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')), luc = f => fs.statSync(path.join(DIR, f)).mtimeMs;
const nay = files[files.length - 1], truoc = files[files.length - 2], dNay = doc(nay), homNay = ngay(Date.now()).split('/').reverse().join('-');

console.log(`SOÁT PVA-379 · số liệu lúc ${new Date(luc(nay)).toLocaleString('vi-VN')} (${nay})` + (truoc ? ` · so với ${truoc.slice(14, 24)}` : ''));
if (!nay.includes(homNay)) console.log(`❌ SAO LƯU: hôm nay (${homNay}) CHƯA có bản mới — số liệu dưới đây là cũ.`);
if (truoc && fs.statSync(path.join(DIR, nay)).size < 0.7 * fs.statSync(path.join(DIR, truoc)).size) console.log('❌ SAO LƯU: bản mới nhỏ hơn bản trước quá 30% — nghi thiếu dữ liệu.');

const html = fs.readFileSync(path.join(GOC, 'pva-379.html'), 'utf8'), { c, loi } = napApp(html);
const ban = (html.match(/APP_VERSION\s*=\s*'([^']+)'/) || [])[1], so = s => (String(s).match(/v(\d+)/) || [])[1];
const banTxt = fs.readFileSync(path.join(GOC, 'version-pva379.txt'), 'utf8').trim(), banSw = (fs.readFileSync(path.join(GOC, 'sw-pva379.js'), 'utf8').match(/VERSION\s*=\s*'([^']+)'/) || [])[1];
loi.forEach(e => console.log('❌ MÃ APP không chạy được: ' + e));
if (ban !== banTxt || so(ban) !== so(banSw)) console.log(`❌ SỐ PHIÊN BẢN lệch: app ${ban}, version ${banTxt}, sw ${banSw}`);
console.log(`Mã app ${ban} · ${Object.keys(dNay.proposals || {}).length + Object.keys(dNay.khProposals || {}).length} phiếu · ${Object.keys(dNay.cashflow || {}).length} khoản sổ quỹ`);

const dTruoc = truoc ? doc(truoc) : null;
const cu = new Set(dTruoc ? soat(c, dTruoc, luc(truoc)).map(x => x.k) : []);
const L = soat(c, dNay, luc(nay)).concat(dTruoc ? soSanh(dNay, dTruoc) : []).map(x => ({ ...x, moi: !cu.has(x.k) }));
const het = process.argv.includes('--het');
[[1, '🔴 SAI TIỀN / SAI SỔ'], [2, '🟠 CẦN XEM LẠI'], [3, '🟡 NHẮC VIỆC']].forEach(([m, td]) => {
  const a = L.filter(x => x.m === m); console.log(`\n${td}: ${a.length}` + (a.length ? ` (mới ${a.filter(x => x.moi).length})` : ''));
  [...new Set(a.map(x => x.n))].forEach(n => {
    const b = a.filter(x => x.n === n).sort((x, y) => y.moi - x.moi), in_ = het || m === 1 ? b : b.filter(x => x.moi);
    console.log(` ■ ${n}: ${b.length}`); in_.forEach(x => console.log(`   ${x.moi ? '🆕' : '  '} ${x.t}`));
    if (in_.length < b.length) console.log(`      (+ ${b.length - in_.length} mục đã báo từ hôm trước)`);
  });
});
