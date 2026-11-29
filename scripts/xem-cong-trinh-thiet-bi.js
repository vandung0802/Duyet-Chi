// XEM TRƯỚC khi chép máy từ app Thiết bị cũ (/thietbi/items) sang PVA-379 — D 29/11/2026: "chạy để hỏi các công trình đang có
// trên app thiết bị mà không có trên PVA-379 để mình trả lời xong thì chuyển". CHỈ ĐỌC 2 đường: /thietbi/items và /pva379/meta/sites.
// KHÔNG GHI GÌ. Repo công khai → nhật ký chỉ in con số tổng; danh sách tên công trình được MÃ HOÁ bằng khoá công khai truyền vào
// (RSA-OAEP-256 bọc khoá AES-256-GCM) — chỉ người giữ khoá riêng (phiên Claude tạo khoá) giải được.
//   KHOA=<khoá công khai SPKI DER, base64> node scripts/xem-cong-trinh-thiet-bi.js
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DU_AN = process.env.FB_PROJECT || 'duyetchi-pva379';
const EMU = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '';
const DOC_DUOC = ['/thietbi/items', '/pva379/meta/sites'];
function fb(args) {
  const a = args.concat(['--project', DU_AN]);
  if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
  return execFileSync('firebase', a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] });
}
async function doc(p) {
  if (DOC_DUOC.indexOf(p) < 0) throw new Error('Đường dẫn đọc bị chặn: ' + p);
  if (EMU) { const r = await fetch('http://' + EMU + p + '.json?ns=' + DU_AN + '-default-rtdb', { headers: { Authorization: 'Bearer owner' } }); if (!r.ok) throw new Error('emulator ' + r.status); return r.json(); }
  const f = path.join(os.tmpdir(), 'xemtb-' + process.pid + '-' + p.replace(/[^a-z]/gi, '_') + '.json');
  try { fb(['database:get', p, '-o', f]); const s = fs.readFileSync(f, 'utf8').trim(); return s && s !== 'null' ? JSON.parse(s) : null; }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
const fold = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
(async () => {
  const khoa = String(process.env.KHOA || '').trim();
  if (!khoa) { console.error('Thiếu KHOA (khoá công khai) — không in danh sách khi chưa mã hoá.'); process.exit(1); }
  const pub = crypto.createPublicKey({ key: Buffer.from(khoa, 'base64'), format: 'der', type: 'spki' });
  const items = (await doc('/thietbi/items')) || {};
  const sitesRaw = (await doc('/pva379/meta/sites')) || [];
  const pva = (Array.isArray(sitesRaw) ? sitesRaw : Object.values(sitesRaw)).map(x => typeof x === 'string' ? x : (x && x.name) || '').filter(Boolean);
  const byFold = {}; pva.forEach(n => { byFold[fold(n)] = n; });
  const M = {}; let empty = 0, total = 0, sold = 0;
  Object.values(items).forEach(it => { if (!it) return; total++; if (it.status === 'sold') sold++; const s = String(it.site || '').trim(); if (!s) { empty++; return; } M[s] = (M[s] || 0) + 1; });
  const matched = [], unmatched = [];
  Object.keys(M).sort().forEach(s => {
    if (pva.indexOf(s) >= 0) return matched.push({ site: s, n: M[s], to: s });
    const f = fold(s);
    if (byFold[f]) return matched.push({ site: s, n: M[s], to: byFold[f], gan: true });
    const goiY = pva.filter(n => { const g = fold(n); return g && f && (g.indexOf(f) >= 0 || f.indexOf(g) >= 0 || f.split(' ').filter(w => w.length > 2 && g.split(' ').indexOf(w) >= 0).length >= 2); }).slice(0, 3);
    unmatched.push({ site: s, n: M[s], goiY });
  });
  const ketQua = JSON.stringify({ total, sold, empty, matched, unmatched, pva });
  const aes = crypto.randomBytes(32), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', aes, iv); const ct = Buffer.concat([c.update(ketQua, 'utf8'), c.final()]); const tag = c.getAuthTag();
  const ek = crypto.publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, aes);
  console.log('Tong may: ' + total + ' (da thanh ly ' + sold + ', khong ghi cong trinh ' + empty + ')');
  console.log('Ten cong trinh tren app cu: ' + Object.keys(M).length + ' — trung PVA-379: ' + matched.length + ', KHONG trung: ' + unmatched.length);
  console.log('MAHOA:' + [ek, iv, tag, ct].map(b => b.toString('base64')).join('.'));
})().catch(e => { console.error('LOI: ' + (e.message || e)); process.exit(1); });
