// Kiểm app Sổ Quỹ Gia Bình v122: phép tính "xin từng lần" + luật máy chủ (xin thêm, xoá phiếu).
// Chạy: node test-giabinh-xin-tung-lan.js   (không cần mạng, không đụng dữ liệu thật)
const fs = require('fs'), vm = require('vm'), assert = require('assert');

// ── 1. Phép tính trong app ──
const html = fs.readFileSync('giabinh.html', 'utf8');
const fn = n => { const m = html.match(new RegExp('^function ' + n + '\\(.*(?:\\}|\\r?\\n[\\s\\S]*?^\\})\\s*(?://.*)?$', 'm')); assert(m, 'thiếu hàm ' + n); return m[0]; };
const ctx = {}; vm.createContext(ctx);
vm.runInContext(['_partsArr', '_partsOn', '_pAsked', '_pTotal', '_askLeft', 'remainUnapproved'].map(fn).join('\n')
  + '\nfunction getOfficialApprovedAmount(p){ return p.off||0; }', ctx);
const calc = p => { ctx.p = p; return vm.runInContext('[_pAsked(p), _pTotal(p), _askLeft(p), remainUnapproved(p)]', ctx).join(); };
assert.equal(calc({ amount: 100 }), '100,100,100,100');                                                   // phiếu thường như cũ
assert.equal(calc({ amount: 100, off: 60 }), '100,100,40,40');
assert.equal(calc({ amount: 100, parts: [{ amt: 30 }] }), '30,100,30,100');                               // lần 1
assert.equal(calc({ amount: 100, off: 30, parts: [{ amt: 30 }] }), '30,100,0,70');                        // duyệt xong lần 1 → không còn gì chờ duyệt
assert.equal(calc({ amount: 100, off: 30, parts: { 0: { amt: 30 }, 1: { amt: 50 } } }), '80,100,50,70');  // Firebase trả dạng object
assert.equal(calc({ amount: 100, off: 100, parts: [{ amt: 100, base: true }, { amt: 20 }] }), '120,120,20,20');   // vượt số ban đầu
assert.equal(calc({ amount: 100, off: 30, partsEnd: 1, parts: [{ amt: 30 }, { amt: 50 }, { amt: -50, cut: true }] }), '30,30,0,0');   // từ chối → dừng ở số đã duyệt
assert.equal(calc({ amount: 100, off: 30, partsEnd: 1, parts: [{ amt: 30 }, { amt: 50 }, { amt: -50, cut: true }, { amt: 10 }] }), '40,40,10,10');   // xin lại sau khi bị từ chối

// ── 2. Luật máy chủ: bộ chấm thu nhỏ cho proposals / images (biểu thức luật Firebase gần như là JS) ──
const raw = fs.readFileSync('database-giabinh.rules.json', 'utf8');
let out = '', str = false;   // bỏ chú thích // ngoài chuỗi
for (let i = 0; i < raw.length; i++) {
  const c = raw[i];
  if (str) { out += c; if (c === '\\') out += raw[++i]; else if (c === '"') str = false; }
  else if (c === '"') { str = true; out += c; }
  else if (c === '/' && raw[i + 1] === '/') { while (i < raw.length && raw[i] !== '\n') i++; out += '\n'; }
  else if (c.charCodeAt(0) !== 0xFEFF) out += c;
}
const RULES = JSON.parse(out.replace(/,(\s*[}\]])/g, '$1')).rules;
const split = p => p.split('/').filter(Boolean);
const get = (o, ks) => ks.reduce((a, k) => (a === null || typeof a !== 'object') ? null : (a[k] === undefined ? null : a[k]), o);
const empty = v => v === null || v === undefined || (typeof v === 'object' && !Object.keys(v).some(k => !empty(v[k])));
class Snap {
  constructor(db, ks) { this.db = db; this.ks = ks; }
  val() { const v = get(this.db, this.ks); return empty(v) ? null : v; }
  exists() { return this.val() !== null; }
  child(p) { return new Snap(this.db, this.ks.concat(split(p))); }
  parent() { return new Snap(this.db, this.ks.slice(0, -1)); }
  hasChildren(l) { const v = this.val(); return v !== null && typeof v === 'object' && (!l || l.every(k => this.child(k).exists())); }
  hasChild(k) { return this.child(k).exists(); }
  isString() { return typeof this.val() === 'string'; } isNumber() { return typeof this.val() === 'number'; } isBoolean() { return typeof this.val() === 'boolean'; }
}
// Chuỗi của luật có thêm matches / beginsWith / contains
String.prototype.matches = function (r) { return r.test(this); };
String.prototype.beginsWith = String.prototype.startsWith; String.prototype.contains = String.prototype.includes;
const cache = {};
function ev(expr, v) {
  if (typeof expr === 'boolean') return expr;
  const names = Object.keys(v); const k = names.join() + expr;
  try { return !!(cache[k] || (cache[k] = new Function(...names, 'return (' + expr + ')')))(...names.map(n => v[n])); }
  catch (e) { return false; }   // Firebase: biểu thức lỗi = từ chối
}
function walk(ks, cb) { let r = RULES; const vars = {}; cb(r, [], vars); for (let i = 0; i < ks.length; i++) { const w = Object.keys(r).find(x => x[0] === '$'); if (r[ks[i]] !== undefined && ks[i][0] !== '.') r = r[ks[i]]; else if (w) { vars[w] = ks[i]; r = r[w]; } else return null; cb(r, ks.slice(0, i + 1), vars); } return { r, vars }; }
function can(uid, db, updates) {   // true = cả gói được nhận
  const next = JSON.parse(JSON.stringify(db));
  for (const p in updates) { const ks = split(p); let o = next; ks.slice(0, -1).forEach(k => { if (o[k] === null || typeof o[k] !== 'object') o[k] = {}; o = o[k]; }); if (updates[p] === null) delete o[ks.at(-1)]; else o[ks.at(-1)] = JSON.parse(JSON.stringify(updates[p])); }
  const base = { auth: { uid, token: { email: uid + '@x' } }, root: new Snap(db, []), now: Date.now() };
  const at = (ks, vars) => Object.assign({}, base, vars, { data: new Snap(db, ks), newData: new Snap(next, ks) });
  for (const p in updates) {
    const ks = split(p); let w = false, bad = '';
    const end = walk(ks, (r, k, vars) => {
      if (r['.write'] !== undefined && ev(r['.write'], at(k, vars))) w = true;
      if (r['.validate'] !== undefined && new Snap(next, k).exists() && !ev(r['.validate'], at(k, vars))) bad = k.join('/');
    });
    if (!w) return 'write ' + p; if (bad) return 'validate ' + bad;
    const down = (r, k, vars) => { const v = get(next, k); if (empty(v) || typeof v !== 'object') return '';
      for (const c of Object.keys(v)) { if (empty(v[c])) continue; const wc = Object.keys(r).find(x => x[0] === '$'); const rr = r[c] !== undefined ? r[c] : wc ? r[wc] : null; if (!rr) continue;
        const vv = r[c] !== undefined ? vars : Object.assign({}, vars, { [wc]: c }); const kk = k.concat(c);
        if (rr['.validate'] !== undefined && !ev(rr['.validate'], at(kk, vv))) return kk.join('/'); const d = down(rr, kk, vv); if (d) return d; } return ''; };
    if (end) { const d = down(end.r, ks, end.vars); if (d) return 'validate ' + d; }
  }
  return true;
}
const role = r => ({ approved: true, role: r, name: r });
const P = (x = {}) => Object.assign({ id: '1', desc: 'Mua thép', person: 'An', site: 'CT', amount: 100e6, amountUnit: 'dong', status: 'pending', ts: 1, createdByUid: 'an' }, x);
const DB = p => ({ duyetchi: { userRoles: { d: role('dung'), h: role('hien'), t: role('toan'), an: role('other'), b: role('other'), k: role('ketoan') }, proposals: p ? { 1: p } : {}, images: p ? { 1: { imgImages: ['https://x'] } } : {} } });
const okD = { approvedD: 5, approvedDAmount: 100e6, approvedDHistory: [{ amount: 100e6, ts: 5, by: 'D' }], status: 'approved' };
const okH = { approvedH: 6, approvedHAmount: 100e6, approvedHHistory: [{ amount: 100e6, ts: 6, by: 'H' }], status: 'approved' };
const paid = { transfers: [{ amount: 100e6, ts: 7, acct: 'hd1' }], status: 'transferred' };
const yes = (m, r) => assert.equal(r, true, m + ' phải ĐƯỢC, bị: ' + r);
const no = (m, r) => assert.notEqual(r, true, m + ' phải BỊ CHẶN');
// Xoá phiếu = đúng gói app gửi: phiếu + ảnh + thùng rác
const del = (uid, p) => can(uid, DB(p), { 'duyetchi/proposals/1': null, 'duyetchi/images/1': null, 'duyetchi/trash/proposals/1': { rec: p, kind: 'proposals', deletedBy: uid, deletedByName: uid, deletedAt: 9 } });
yes('H&L xoá phiếu chưa duyệt', del('h', P()));
yes('H&L xoá phiếu Dũng đã duyệt', del('h', P(okD)));
yes('H&L xoá phiếu D + H&L đã duyệt', del('h', P({ ...okD, ...okH })));
no('H&L xoá phiếu đã chuyển tiền', del('h', P({ ...okD, ...okH, ...paid })));
yes('Dũng xoá phiếu đã chuyển tiền', del('d', P({ ...okD, ...okH, ...paid })));
yes('Người lập xoá phiếu chưa duyệt', del('an', P()));
no('Người lập xoá phiếu đã duyệt', del('an', P(okD)));
no('Người khác xoá phiếu', del('b', P()));
no('Toàn xoá phiếu', del('t', P()));
no('Kế toán xoá phiếu', del('k', P()));
// Xin từng lần
const add = (uid, p, parts, more = {}) => can(uid, DB(p), { 'duyetchi/proposals/1/parts': parts, ...more });
const L1 = { amt: 30e6, ts: 1, by: 'an', byName: 'An' }, L2 = by => ({ amt: 90e6, ts: 8, by, byName: by, reason: 'hàng nặng hơn' }), BASE = { amt: 100e6, ts: 1, by: 'an', byName: 'An', base: true };
yes('Người lập gửi phiếu xin lần 1', can('an', DB(), { 'duyetchi/proposals/1': P({ parts: [L1] }) }));
yes('Người lập xin thêm, vượt số ban đầu', add('an', P({ parts: [L1] }), [L1, L2('an')]));
yes('Người lập xin thêm trên phiếu cũ đã duyệt + đã chuyển', add('an', P({ ...okD, ...okH, ...paid }), [BASE, L2('an')]));
yes('H&L xin thêm hộ', add('h', P(okD), [BASE, L2('h')]));
no('Người khác xin thêm', add('b', P(), [BASE, L2('b')]));
no('Toàn xin thêm', add('t', P(), [BASE, L2('t')]));
no('Xin thêm mạo tên người khác', add('an', P({ parts: [L1] }), [L1, L2('h')]));
no('Đề xuất ban đầu lớn hơn số tiền phiếu', add('an', P(), [{ ...BASE, amt: 200e6 }, L2('an')]));
no('Sửa số của lần xin cũ', add('an', P({ parts: [L1] }), [{ ...L1, amt: 50e6 }]));
no('Gỡ một lần xin', add('an', P({ parts: [L1, L2('an')] }), [L1]));
no('Người lập gỡ hết các lần xin', can('an', DB(P({ parts: [L1] })), { 'duyetchi/proposals/1/parts': null }));
const CUT = by => ({ amt: -90e6, ts: 9, by, byName: by, cut: true, reason: 'không cần' });
yes('H&L từ chối phần xin thêm', add('h', P({ ...okD, parts: [L1, L2('an')] }), [L1, L2('an'), CUT('h')], { 'duyetchi/proposals/1/partsEnd': 9 }));
yes('Dũng từ chối phần xin thêm', add('d', P({ ...okD, parts: [L1, L2('an')] }), [L1, L2('an'), CUT('d')], { 'duyetchi/proposals/1/partsEnd': 9 }));
no('Người lập tự ghi dòng từ chối', add('an', P({ parts: [L1, L2('an')] }), [L1, L2('an'), CUT('an')]));
yes('Người lập đóng phần chưa xin', can('an', DB(P({ ...okD, parts: [L1] })), { 'duyetchi/proposals/1/partsEnd': 9 }));
no('Người khác đóng phần chưa xin', can('b', DB(P({ ...okD, parts: [L1] })), { 'duyetchi/proposals/1/partsEnd': 9 }));
const B100 = { ...BASE }, CUT40 = by => ({ amt: -40e6, ts: 9, by, byName: by, cut: true, reason: 'đủ rồi' });
const half = P({ ...okD, ...okH, approvedHHistory: [{ amount: 60e6, ts: 6, by: 'H' }], transfers: [{ amount: 60e6, ts: 7, acct: 'hd1' }], status: 'transferred' });
yes('H&L từ chối duyệt thêm phiếu thường đã chuyển một phần', add('h', half, [B100, CUT40('h')], { 'duyetchi/proposals/1/partsEnd': 9 }));
yes('Dũng từ chối duyệt thêm phiếu thường', add('d', half, [B100, CUT40('d')], { 'duyetchi/proposals/1/partsEnd': 9 }));
no('Người lập tự từ chối duyệt thêm', add('an', half, [B100, CUT40('an')]));
yes('Dũng khôi phục phiếu có nhiều lần xin từ thùng rác', can('d', DB(), { 'duyetchi/proposals/1': P({ ...okD, ...okH, partsEnd: 9, parts: [L1, L2('an'), CUT('h')] }) }));
// Việc cũ vẫn chạy trên phiếu có parts
yes('Dũng duyệt phần xin thêm', can('d', DB(P({ ...okD, parts: [BASE, L2('an')] })), { 'duyetchi/proposals/1/approvedDHistory/1': { amount: 90e6, ts: 10, by: 'D' }, 'duyetchi/proposals/1/approvedDAmount': 190e6, 'duyetchi/proposals/1/approvedD': 10 }));
yes('Toàn chuyển phần xin thêm', can('t', DB(P({ ...okD, ...okH, ...paid, status: 'approved', parts: [BASE, L2('an')] })), { 'duyetchi/proposals/1/transfers/1': { amount: 90e6, ts: 11, acct: 'hd1' }, 'duyetchi/proposals/1/status': 'transferred' }));
no('Người lập sửa số tiền sau duyệt', can('an', DB(P({ ...okD, parts: [L1] })), { 'duyetchi/proposals/1/amount': 500e6 }));
console.log('Đạt hết: phép tính + luật máy chủ.');
