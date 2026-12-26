// XEM vai các tài khoản PVA-379 (/pva379/userRoles) — CHỈ ĐỌC, không ghi. D 29/11/2026 hỏi vì sao kế toán không thấy nút
// điều chuyển / kết thúc ở mục Thiết bị. Repo công khai → nhật ký chỉ in số lượng theo vai; danh sách (tên, vai, phòng, đã duyệt)
// MÃ HOÁ bằng khoá công khai truyền vào (RSA-OAEP-256 bọc AES-256-GCM) — chỉ người giữ khoá riêng giải được. Không đọc email / uid ra kết quả.
//   KHOA=<khoá công khai SPKI DER, base64> node scripts/xem-vai-pva379.js
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DU_AN = process.env.FB_PROJECT || 'duyetchi-pva379';
const EMU = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '';
async function doc(p) {
  if (p !== '/pva379/userRoles') throw new Error('Đường dẫn đọc bị chặn: ' + p);
  if (EMU) { const r = await fetch('http://' + EMU + p + '.json?ns=' + DU_AN + '-default-rtdb', { headers: { Authorization: 'Bearer owner' } }); return r.json(); }
  const f = path.join(os.tmpdir(), 'xemvai-' + process.pid + '.json');
  try { const a = ['database:get', p, '-o', f, '--project', DU_AN]; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); const s = fs.readFileSync(f, 'utf8').trim(); return s && s !== 'null' ? JSON.parse(s) : null; }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
(async () => {
  const khoa = String(process.env.KHOA || '').trim(); if (!khoa) { console.error('Thiếu KHOA'); process.exit(1); }
  const pub = crypto.createPublicKey({ key: Buffer.from(khoa, 'base64'), format: 'der', type: 'spki' });
  const u = (await doc('/pva379/userRoles')) || {};
  const rows = Object.values(u).filter(Boolean).map(x => ({ name: String(x.name || ''), role: String(x.role || ''), dept: String(x.dept || ''), approved: x.approved === true, role2: String(x.role2 || '') }));   // 23/12: thêm vai thêm (role2) — D hỏi vì sao Phúc không vào được Đề xuất
  const dem = {}; rows.forEach(r => { const k = r.role + (r.approved ? '' : '(chua duyet)'); dem[k] = (dem[k] || 0) + 1; });
  console.log('So tai khoan theo vai: ' + JSON.stringify(dem));
  const aes = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', aes, iv);
  const ct = Buffer.concat([c.update(JSON.stringify(rows), 'utf8'), c.final()]), tag = c.getAuthTag();
  const ek = crypto.publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, aes);
  console.log('MAHOA:' + [ek, iv, tag, ct].map(b => b.toString('base64')).join('.'));
})().catch(e => { console.error('LOI: ' + (e.message || e)); process.exit(1); });
