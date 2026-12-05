// CẤP QUYỀN KẾ TOÁN NGÂN HÀNG một lần (D 05/12/2026 "gán quyền ngân hàng cho …"): bật pva379/userRoles/<uid>/bankKT = true cho đúng 1 tài khoản.
// Quyền NH chỉ chạy khi tài khoản có vai Kế toán (role hoặc role2 = 'ketoan', xem _isBankKT) → nếu đang là Thành viên ('other') thì thêm vai phụ Kế toán (role2).
// Thủ quỹ / GĐ / CT đã xem đủ Cân đối → bỏ qua. CB CT → bỏ qua. CHỈ ghi bankKT / role2.
// Repo công khai → tên KHÔNG ghi ở đây: so mã băm của TỪ CUỐI trong tên (giữ dấu). Phải khớp ĐÚNG 1 tài khoản đã duyệt, không thì bỏ qua.
// Nhật ký chỉ in số lượng. Chạy lại không sao (đã đúng thì không ghi gì). Sau này CT bật / tắt ở Cài đặt → ô "🏦 Phụ trách ngân hàng".
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DU_AN = process.env.FB_PROJECT || 'duyetchi-pva379';
const EMU = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '';
const P = '/pva379/userRoles';
const fold = s => String(s || '').normalize('NFC').toLowerCase().trim();   // GIỮ dấu: Thiên khác Thiện
const last = s => { const w = fold(s).split(/\s+/).filter(Boolean); return w.length ? w[w.length - 1] : ''; };
const h = s => crypto.createHash('sha256').update('pva379-nh|' + s).digest('hex').slice(0, 24);
const DICH = ['ec38a13bd3006f3095347a44'];   // mã băm từ cuối của tên
async function doc() {
  if (EMU) { const r = await fetch('http://' + EMU + P + '.json?ns=' + DU_AN + '-default-rtdb', { headers: { Authorization: 'Bearer owner' } }); return r.json(); }
  const f = path.join(os.tmpdir(), 'capnh-' + process.pid + '.json');
  try { const a = ['database:get', P, '-o', f, '--project', DU_AN]; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); const s = fs.readFileSync(f, 'utf8').trim(); return s && s !== 'null' ? JSON.parse(s) : null; }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
async function ghi(up) {
  for (const k of Object.keys(up)) if (!/^[A-Za-z0-9_-]+\/(bankKT|role2)$/.test(k)) throw new Error('Khoá ghi bị chặn');
  if (EMU) { const r = await fetch('http://' + EMU + P + '.json?ns=' + DU_AN + '-default-rtdb', { method: 'PATCH', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify(up) }); if (!r.ok) throw new Error('PATCH ' + r.status); return; }
  const f = path.join(os.tmpdir(), 'capnh-up-' + process.pid + '.json'); fs.writeFileSync(f, JSON.stringify(up));
  try { const a = ['database:update', P, f, '--project', DU_AN, '-f']; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
(async () => {
  if (process.env.XACNHAN !== 'NH') { console.error('Gõ NH ở ô xác nhận'); process.exit(1); }
  const u = (await doc()) || {}, up = {}; let bat = 0, themKT = 0, daDung = 0, boQua = 0;
  DICH.forEach((hh, i) => {
    const ids = Object.keys(u).filter(k => u[k] && typeof u[k] === 'object' && u[k].approved === true && h(last(u[k].name)) === hh);
    if (ids.length !== 1) { console.log('Muc ' + (i + 1) + ': khop ' + ids.length + ' tai khoan -> bo qua'); boQua++; return; }
    const id = ids[0], x = u[id], r = x.role || 'other', kt = r === 'ketoan' || x.role2 === 'ketoan';
    if (['dung', 'hien', 'thuquy', 'cbct'].includes(r)) { console.log('Muc ' + (i + 1) + ': vai ' + (r === 'cbct' ? 'CB CT' : 'da xem du Can doi') + ' -> bo qua'); boQua++; return; }
    if (x.bankKT === true && kt) { daDung++; return; }
    if (!kt) { up[id + '/role2'] = 'ketoan'; themKT++; }
    if (x.bankKT !== true) up[id + '/bankKT'] = true;
    bat++;
  });
  if (Object.keys(up).length) await ghi(up);
  console.log('Da bat NH: ' + bat + ' (trong do them vai phu Ke toan: ' + themKT + ') · da dung tu truoc: ' + daDung + ' · bo qua: ' + boQua + ' / ' + DICH.length);
})().catch(e => { console.error('LOI: ' + (e.message || e)); process.exit(1); });
