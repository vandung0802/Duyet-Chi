// MỞ SỔ THU CHI một lần cho TẤT CẢ người phòng Kế hoạch đã duyệt (D 30/11/2026 "tất cả phòng kế hoạch đều là người có sổ thu chi, trừ phòng kế toán, Dũng, Hiền").
// Chọn: dept === 'kehoach', approved, vai không phải dung / hien / thuquy / ketoan / cbct và không có vai phụ ketoan. Ghi pva379/ktDir/<uid> = tên, pva379/ktKind/<uid> = 'kehoach'.
// Người đã có sổ thì bỏ qua. CHỈ ghi 2 nhánh đó. Repo công khai → nhật ký chỉ in số lượng.
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const DU_AN = process.env.FB_PROJECT || 'duyetchi-pva379';
const EMU = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '';
async function doc(p) {
  if (EMU) { const r = await fetch('http://' + EMU + p + '.json?ns=' + DU_AN + '-default-rtdb', { headers: { Authorization: 'Bearer owner' } }); return r.json(); }
  const f = path.join(os.tmpdir(), 'moso-' + process.pid + '.json');
  try { const a = ['database:get', p, '-o', f, '--project', DU_AN]; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); const s = fs.readFileSync(f, 'utf8').trim(); return s && s !== 'null' ? JSON.parse(s) : null; }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
async function ghi(up) {
  for (const k of Object.keys(up)) if (!/^(ktDir|ktKind)\/[A-Za-z0-9_-]+$/.test(k)) throw new Error('Khoá ghi bị chặn');
  if (EMU) { const r = await fetch('http://' + EMU + '/pva379.json?ns=' + DU_AN + '-default-rtdb', { method: 'PATCH', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(up) }); if (!r.ok) throw new Error('PATCH ' + r.status); return; }
  const f = path.join(os.tmpdir(), 'moso-up-' + process.pid + '.json'); fs.writeFileSync(f, JSON.stringify(up));
  try { const a = ['database:update', '/pva379', f, '--project', DU_AN, '-f']; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
(async () => {
  if (process.env.XACNHAN !== 'MOSO') { console.error('Gõ MOSO ở ô xác nhận'); process.exit(1); }
  const u = (await doc('/pva379/userRoles')) || {}, dir = (await doc('/pva379/ktDir')) || {}, up = {}; let mo = 0, daCo = 0;
  Object.keys(u).forEach(k => { const x = u[k]; if (!x || x.approved !== true || x.dept !== 'kehoach') return;
    if (['dung', 'hien', 'thuquy', 'ketoan', 'cbct'].includes(x.role) || x.role2 === 'ketoan') return;
    if (dir[k]) { daCo++; return; }
    up['ktDir/' + k] = String(x.name || x.email || 'Cán bộ P.KH').slice(0, 200); up['ktKind/' + k] = 'kehoach'; mo++; });
  if (Object.keys(up).length) await ghi(up);
  console.log('Da mo so: ' + mo + ' · da co tu truoc: ' + daCo);
})().catch(e => { console.error('LOI: ' + (e.message || e)); process.exit(1); });
