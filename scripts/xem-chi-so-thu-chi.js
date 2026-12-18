// XEM các khoản CHI trong SỔ THU CHI của một người (D 18/12/2026 hỏi vì sao số trên sổ trông sai) — CHỈ ĐỌC, không ghi gì.
// Repo công khai → nhật ký chỉ in SỐ ĐẾM; chi tiết MÃ HOÁ bằng khoá công khai KHOA (RSA-OAEP-256 bọc AES-256-GCM, cùng dạng xem-vai-pva379.js).
// Tên người cần dò không ghi trong repo: TEN_BAM = sha256('pva379-ung:' + một chữ trong tên, bỏ dấu, chữ thường). Không đọc ảnh ra kết quả.
//   KHOA=<khoá công khai SPKI DER, base64> TEN_BAM=<mã băm> node scripts/xem-chi-so-thu-chi.js
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DU_AN = process.env.FB_PROJECT || 'duyetchi-pva379';
const EMU = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '';
const CHO_DOC = /^\/pva379\/(ktDir|(kt|ktChot)\/[-_A-Za-z0-9]{1,128})$/;
async function doc(p) {
  if (!CHO_DOC.test(p)) throw new Error('Đường dẫn đọc bị chặn: ' + p);
  if (EMU) { const r = await fetch('http://' + EMU + p + '.json?ns=' + DU_AN + '-default-rtdb', { headers: { Authorization: 'Bearer owner' } }); return r.json(); }
  const f = path.join(os.tmpdir(), 'xemchi-' + process.pid + '.json');
  try { const a = ['database:get', p, '-o', f, '--project', DU_AN]; if (process.env.FIREBASE_TOKEN) a.push('--token', process.env.FIREBASE_TOKEN);
    execFileSync('firebase', a, { stdio: ['ignore', 'pipe', 'inherit'] }); const s = fs.readFileSync(f, 'utf8').trim(); return s && s !== 'null' ? JSON.parse(s) : null; }
  finally { try { fs.unlinkSync(f); } catch (e) {} }
}
const bo = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
const bam = w => crypto.createHash('sha256').update('pva379-ung:' + w).digest('hex');
(async () => {
  const khoa = String(process.env.KHOA || '').trim(), tb = String(process.env.TEN_BAM || '').trim().toLowerCase();
  if (!khoa || !/^[0-9a-f]{64}$/.test(tb)) { console.error('Thiếu KHOA hoặc TEN_BAM'); process.exit(1); }
  const pub = crypto.createPublicKey({ key: Buffer.from(khoa, 'base64'), format: 'der', type: 'spki' });
  const khop = s => bo(s).split(/[^a-z0-9]+/).filter(Boolean).some(w => bam(w) === tb);
  const ktDir = (await doc('/pva379/ktDir')) || {};
  const uids = Object.keys(ktDir).filter(u => khop(ktDir[u]));
  const so = [];
  for (const [i, u] of uids.entries()) {
    const k = (await doc('/pva379/kt/' + u)) || {}, C = (await doc('/pva379/ktChot/' + u)) || {};
    const chi = Object.keys(k.chi || {}).map(key => { const x = k.chi[key] || {};
      return { key, so: x.amount, kieu: typeof x.amount, ts: x.ts || 0, tao: x.created || x.cts || 0, desc: String(x.desc || '').slice(0, 200), site: x.site || '', payee: String(x.payee || '').slice(0, 120),
        nimg: x.nimg || 0, loai: x.rej ? { by: x.rej.by || '', ts: x.rej.ts || 0, ly: String(x.rej.reason || '').slice(0, 200) } : null, cacTruong: Object.keys(x).sort() }; });
    const ung = Object.keys(k.ung || {}).map(key => ({ key, so: k.ung[key].amount, kieu: typeof k.ung[key].amount, ts: k.ung[key].ts || 0, desc: String(k.ung[key].desc || '').slice(0, 200) }));
    so.push({ ma: 'U' + (i + 1), ten: ktDir[u], dauKy: k.dauKy ? { so: k.dauKy.amount, kieu: typeof k.dauKy.amount, ts: k.dauKy.ts || 0, note: String(k.dauKy.note || '').slice(0, 200) } : null,
      lockTs: k.lockTs || 0, ung, chi, soLanChot: Object.keys(C).length, cacNhanh: Object.keys(k).sort() });
  }
  console.log('So so khop: ' + so.length + ' | so khoan chi: ' + so.reduce((a, s) => a + s.chi.length, 0) + ' | so khoan bi loai: ' + so.reduce((a, s) => a + s.chi.filter(x => x.loai).length, 0));
  const aes = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', aes, iv);
  const ct = Buffer.concat([c.update(JSON.stringify({ so }), 'utf8'), c.final()]), tag = c.getAuthTag();
  const ek = crypto.publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, aes);
  console.log('MAHOA:' + [ek, iv, tag, ct].map(b => b.toString('base64')).join('.'));
})().catch(e => { console.error('LOI: ' + (e.message || e)); process.exit(1); });
