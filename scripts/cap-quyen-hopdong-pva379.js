// CẤP QUYỀN NHẬP APP HỢP ĐỒNG một lần (D 30/11/2026 "tất cả mọi người xem được app Hợp đồng, nhập thì chỉ có Oanh, Sửu"): ghi pva379/userRoles/<uid>/hdWrite = true
// cho đúng 2 tài khoản Oanh, Sửu. CHỈ ghi trường hdWrite. Sau này CT bật / tắt trong PVA-379 → Cài đặt → ô "📑 Nhập app Hợp đồng".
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
const VIEC = [   // [mã băm tên, vai hiện tại bất kỳ (null), thay đổi]
  ['979823184496378a4f1d7f88', null, { hdWrite: true }],
  ['209b1d4215f2254a4dfea4ab', null, { hdWrite: true }],
];
async function doc() {
  if (EMU) { const r = await fetch('http://' + EMU + P + '.json?ns=' + DU_AN + '-default-rtdb', { headers: { Authorization: 'Bearer owner' } }); return r.json(); }
  const f = path.join(os.tmpdir(), 'capquyenhd-' + process.pid + '.json');
  try { const a = ['database:get', P, '-o', f, '--project', DU_AN]; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); const s = fs.readFileSync(f, 'utf8').trim(); return s && s !== 'null' ? JSON.parse(s) : null; }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
async function ghi(up) {
  for (const k of Object.keys(up)) if (!/^[A-Za-z0-9_-]+\/hdWrite$/.test(k)) throw new Error('Khoá ghi bị chặn');
  if (EMU) { const r = await fetch('http://' + EMU + P + '.json?ns=' + DU_AN + '-default-rtdb', { method: 'PATCH', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(up) }); if (!r.ok) throw new Error('PATCH ' + r.status); return; }
  const f = path.join(os.tmpdir(), 'capquyenhd-up-' + process.pid + '.json'); fs.writeFileSync(f, JSON.stringify(up));
  try { const a = ['database:update', P, f, '--project', DU_AN, '-f']; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
(async () => {
  if (process.env.XACNHAN !== 'HD') { console.error('Gõ HD ở ô xác nhận'); process.exit(1); }
  const u = (await doc()) || {}, up = {}; let doi = 0, daDung = 0, boQua = 0;
  VIEC.forEach(([hh, cu, moi], i) => {
    const ids = Object.keys(u).filter(k => u[k] && u[k].approved === true && h(u[k].name) === hh);
    if (ids.length !== 1) { console.log('Muc ' + (i + 1) + ': khop ' + ids.length + ' tai khoan -> bo qua'); boQua++; return; }
    const x = u[ids[0]];
    if (Object.keys(moi).every(k => x[k] === moi[k])) { daDung++; return; }
    if (cu && (x.role || 'other') !== cu) { console.log('Muc ' + (i + 1) + ': vai hien tai khac du kien -> bo qua'); boQua++; return; }
    Object.keys(moi).forEach(k => { up[ids[0] + '/' + k] = moi[k]; }); doi++;
  });
  if (Object.keys(up).length) await ghi(up);
  console.log('Da doi: ' + doi + ' · da dung tu truoc: ' + daDung + ' · bo qua: ' + boQua + ' / ' + VIEC.length);
})().catch(e => { console.error('LOI: ' + (e.message || e)); process.exit(1); });
