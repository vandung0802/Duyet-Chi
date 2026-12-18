// XEM tiền ứng vào SỔ THU CHI của một người (D 18/12/2026 hỏi vì sao khoản ứng không cộng vào sổ) — CHỈ ĐỌC, không ghi gì.
// Repo công khai → nhật ký chỉ in SỐ ĐẾM; chi tiết (phiếu tạm ứng, lần chuyển, dòng nhận ứng trong sổ) MÃ HOÁ bằng khoá công khai KHOA
// (RSA-OAEP-256 bọc AES-256-GCM, cùng dạng xem-vai-pva379.js). Tên người cần dò không ghi trong repo: TEN_BAM = sha256('pva379-ung:' + một chữ
// trong tên, bỏ dấu, chữ thường). Không đọc email / ảnh / tài khoản ngân hàng ra kết quả.
//   KHOA=<khoá công khai SPKI DER, base64> TEN_BAM=<mã băm> node scripts/xem-ung-so-thu-chi.js
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const DU_AN = process.env.FB_PROJECT || 'duyetchi-pva379';
const EMU = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '';
const CHO_DOC = /^\/pva379\/(ktDir|userRoles|proposals|khProposals|(kt|ktChot)\/[-_A-Za-z0-9]{1,128})$/;
async function doc(p) {
  if (!CHO_DOC.test(p)) throw new Error('Đường dẫn đọc bị chặn: ' + p);
  if (EMU) { const r = await fetch('http://' + EMU + p + '.json?ns=' + DU_AN + '-default-rtdb', { headers: { Authorization: 'Bearer owner' } }); return r.json(); }
  const f = path.join(os.tmpdir(), 'xemung-' + process.pid + '.json');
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
  const ktDir = (await doc('/pva379/ktDir')) || {}, roles = (await doc('/pva379/userRoles')) || {};
  const uids = new Set();
  Object.keys(ktDir).forEach(u => { if (khop(ktDir[u])) uids.add(u); });
  Object.keys(roles).forEach(u => { if (roles[u] && khop(roles[u].name)) uids.add(u); });
  const nguoi = [...uids].map((u, i) => ({ ma: 'U' + (i + 1), uid: u, tenSo: ktDir[u] || null, tenTk: roles[u] ? String(roles[u].name || '') : null, vai: roles[u] ? String(roles[u].role || '') : null,
    duyet: roles[u] ? roles[u].approved === true : null, thuHoi: roles[u] ? !!roles[u].revoked : null }));
  const maU = u => { const x = nguoi.find(n => n.uid === u); return x ? x.ma : (u ? 'khac:' + (ktDir[u] || (roles[u] && roles[u].name) || '?') : ''); };
  const phieu = [];
  for (const [nhanh, P] of [['proposals', (await doc('/pva379/proposals')) || {}], ['khProposals', (await doc('/pva379/khProposals')) || {}]]) {
    Object.keys(P).forEach(id => { const p = P[id]; if (!p || typeof p !== 'object') return;
      const hit = uids.has(p.advUid) || ['advPerson', 'person', 'payee', 'forWho'].some(k => khop(p[k])) || (p.costType === 'tamung' && khop(p.desc));
      if (!hit) return;
      const tr = Array.isArray(p.transfers) ? p.transfers : Object.values(p.transfers || {});
      const ah = Array.isArray(p.approvedHHistory) ? p.approvedHHistory : Object.values(p.approvedHHistory || {});
      phieu.push({ nhanh, id, desc: String(p.desc || '').slice(0, 200), soTien: p.amount, costType: p.costType || '', kind: p.kind || '', status: p.status || '', site: p.site || '',
        advPerson: p.advPerson || '', advUid: maU(p.advUid), person: p.person || '', payee: p.payee || '', forWho: p.forWho || '', lap: p.createdBy || '', lapLuc: p.ts || 0,
        gdDuyet: ah.filter(Boolean).map(a => ({ so: a.amount, ts: a.ts || 0 })), chuyen: tr.filter(Boolean).map(t => ({ so: t.amount, ts: t.ts || 0, tk: t.acct || '', vay: t.loanId ? 1 : 0 })) }); });
  }
  const so = [];
  for (const n of nguoi) { const k = (await doc('/pva379/kt/' + n.uid)) || {};
    so.push({ ma: n.ma, ten: k.name || '', lockTs: k.lockTs || 0, lockId: k.lockId || '', dauKy: k.dauKy || null,
      ung: Object.keys(k.ung || {}).map(key => ({ key, so: k.ung[key].amount, ts: k.ung[key].ts || 0, pid: k.ung[key].pid || '', desc: String(k.ung[key].desc || '').slice(0, 200), by: k.ung[key].by || '', kind: k.ung[key].kind || '' })),
      soChi: Object.keys(k.chi || {}).length }); }
  const chotCua = [];
  for (const n of nguoi) { const C = (await doc('/pva379/ktChot/' + n.uid)) || {};
    Object.keys(C).forEach(id => { const c = C[id]; if (c) chotCua.push({ id, ma: n.ma, ts: c.ts || 0, du: c.du, ung: c.ung, chi: c.chi, dk: c.dk, tu: c.from || c.prev || 0 }); }); }
  nguoi.forEach(n => { delete n.uid; });
  console.log('So tai khoan khop: ' + nguoi.length + ' | so phieu khop: ' + phieu.length + ' | so dong nhan ung: ' + so.reduce((a, s) => a + s.ung.length, 0) + ' | so lan chot: ' + chotCua.length);
  const aes = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', aes, iv);
  const ct = Buffer.concat([c.update(JSON.stringify({ nguoi, phieu, so, chot: chotCua }), 'utf8'), c.final()]), tag = c.getAuthTag();
  const ek = crypto.publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, aes);
  console.log('MAHOA:' + [ek, iv, tag, ct].map(b => b.toString('base64')).join('.'));
})().catch(e => { console.error('LOI: ' + (e.message || e)); process.exit(1); });
