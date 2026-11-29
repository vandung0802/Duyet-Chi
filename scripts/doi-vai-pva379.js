// ĐỔI VAI một lần (D 29/11/2026 "ok" — đổi giúp vai cho phòng Kế toán): 5 người phòng Kế toán (đang Thành viên) → vai Kế toán (role 'ketoan', dept 'ketoan');
// thủ quỹ Trang giữ vai Thủ quỹ, thêm vai phụ Kế toán (role2 'ketoan'). CHỈ ghi các trường role / dept / role2 của đúng các tài khoản này.
// Repo công khai → tên KHÔNG ghi ở đây, chỉ so mã băm của tên. Mỗi tên phải khớp ĐÚNG 1 tài khoản đã duyệt có vai hiện tại như dự kiến, không thì bỏ qua.
// Nhật ký chỉ in số lượng. Chạy lại không sao (đã đúng vai thì không ghi gì).
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DU_AN = process.env.FB_PROJECT || 'duyetchi-pva379';
const EMU = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '';
const P = '/pva379/userRoles';
const h = s => crypto.createHash('sha256').update('pva379-vai|' + String(s || '').normalize('NFC').trim().toLowerCase()).digest('hex').slice(0, 24);
// [mã băm tên, vai hiện tại phải là, thay đổi]
const VIEC = [
  ['87e967903711802a423fff66', 'other', { role: 'ketoan', dept: 'ketoan' }],
  ['6accd1918ca9187932203a26', 'other', { role: 'ketoan', dept: 'ketoan' }],
  ['d04d1fb69ff5aa1eb15012ca', 'other', { role: 'ketoan', dept: 'ketoan' }],
  ['675dada7e2aaec1825a1f04d', 'other', { role: 'ketoan', dept: 'ketoan' }],
  ['49b969c7d83ddf8723f40f5d', 'other', { role: 'ketoan', dept: 'ketoan' }],
  ['56c10d59e9fc1733bd211789', 'thuquy', { role2: 'ketoan' }],
];
async function doc() {
  if (EMU) { const r = await fetch('http://' + EMU + P + '.json?ns=' + DU_AN + '-default-rtdb', { headers: { Authorization: 'Bearer owner' } }); return r.json(); }
  const f = path.join(os.tmpdir(), 'doivai-' + process.pid + '.json');
  try { const a = ['database:get', P, '-o', f, '--project', DU_AN]; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); const s = fs.readFileSync(f, 'utf8').trim(); return s && s !== 'null' ? JSON.parse(s) : null; }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
async function ghi(up) {
  for (const k of Object.keys(up)) if (!/^[A-Za-z0-9_-]+\/(role|dept|role2)$/.test(k)) throw new Error('Khoá ghi bị chặn');
  if (EMU) { const r = await fetch('http://' + EMU + P + '.json?ns=' + DU_AN + '-default-rtdb', { method: 'PATCH', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(up) }); if (!r.ok) throw new Error('PATCH ' + r.status); return; }
  const f = path.join(os.tmpdir(), 'doivai-up-' + process.pid + '.json'); fs.writeFileSync(f, JSON.stringify(up));
  try { const a = ['database:update', P, f, '--project', DU_AN, '-f']; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
(async () => {
  if (process.env.XACNHAN !== 'DOI') { console.error('Gõ DOI ở ô xác nhận'); process.exit(1); }
  const u = (await doc()) || {}, up = {}; let doi = 0, daDung = 0, boQua = 0;
  VIEC.forEach(([hh, cu, moi], i) => {
    const ids = Object.keys(u).filter(k => u[k] && u[k].approved === true && h(u[k].name) === hh);
    if (ids.length !== 1) { console.log('Muc ' + (i + 1) + ': khop ' + ids.length + ' tai khoan -> bo qua'); boQua++; return; }
    const x = u[ids[0]];
    if (Object.keys(moi).every(k => x[k] === moi[k])) { daDung++; return; }
    if ((x.role || 'other') !== cu) { console.log('Muc ' + (i + 1) + ': vai hien tai khac du kien -> bo qua'); boQua++; return; }
    Object.keys(moi).forEach(k => { up[ids[0] + '/' + k] = moi[k]; }); doi++;
  });
  if (Object.keys(up).length) await ghi(up);
  console.log('Da doi: ' + doi + ' · da dung tu truoc: ' + daDung + ' · bo qua: ' + boQua + ' / ' + VIEC.length);
})().catch(e => { console.error('LOI: ' + (e.message || e)); process.exit(1); });
