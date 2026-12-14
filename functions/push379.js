/**
 * THÔNG BÁO ĐẨY của app Duyệt Chi PVA 379 — sendPush + processPushQueue
 * ─────────────────────────────────────────────────────────────────────────────
 * LAI LỊCH: 2 hàm này trước đây được deploy từ MÁY KHÁC, mã nguồn KHÔNG có trong repo. Ngày 21/09/2026
 * đã tải nguyên mã đang chạy về từ Google Cloud (bản gốc cất ở backups/cloud-functions-goc-node20/,
 * KHÔNG lên repo vì có khoá bí mật), đưa vào đây và nâng lên Node.js 22.
 *
 * BẢN GỐC CÓ 2 CỬA HỞ dẫn tới cùng 1 hậu quả — NGƯỜI LẠ gửi được thông báo nội dung tuỳ ý tới điện
 * thoại của toàn bộ nhân viên (giả danh app, lừa bấm link, giả mã OTP…):
 *   (1) sendPush: hàm HTTP KHÔNG xác thực gì, CORS '*'.
 *   (2) processPushQueue: tin tuyệt đối mọi thứ ghi vào push-queue, mà luật database cho MỌI tài khoản
 *       đăng nhập ghi vào đó — trong khi app cho ĐĂNG KÝ TỰ DO. Khoá (1) mà để (2) thì vô nghĩa.
 * Bản này bịt cả hai. Mọi quyết định cho/chặn nằm ở pushGuard.js (thuần logic, có 70 phép thử tấn công).
 * 14/12/2026: thông báo của người ĐÃ duyệt được máy chủ mở đầu nội dung bằng "👤 <vai thật> <tên>:" (pushSender.js,
 * `node test-pushsender.js`) — chữ thì ai cũng gõ được, vai thì không.
 * Đã qua 1 vòng "đội đỏ" độc lập 28 người soi (22/09/2026) — các ghi chú "ĐỘI ĐỎ" bên dưới là chỗ họ bắt được.
 *
 * KHOÁ BÍ MẬT — không có gì nằm trong repo (repo PUBLIC). Tất cả ở RTDB, nhánh fn-secrets/
 * (luật database cấm tường minh mọi client, chỉ admin SDK đọc được):
 *   fn-secrets/vapid379    {publicKey, privateKey, subject}  khoá ký thông báo đẩy
 *   fn-secrets/sendPushKey {hash}  CHỈ LƯU BĂM SHA-256 của khoá gọi sendPush. Khoá thật chỉ nằm ở
 *                          1 chỗ: file trên máy Dũng (backups/, git bỏ qua). Lộ database cũng không lộ khoá.
 *
 * Deploy (chọn lọc):
 *   firebase deploy --only functions:sendPush,functions:processPushQueue --project duyetchi-pva379
 */
const functions = require('firebase-functions/v1');
const webpush = require('web-push');
const guard = require('./pushGuard');
const who = require('./pushSender');
const { rtdb379, rateAllow, pushAuthMode } = require('./fnState');

const SEND_TIMEOUT_MS = 10000; // ĐỘI ĐỎ: 1 địa chỉ nhận bị treo không được phép giữ cả lượt gửi

let _vapidReady = false;
async function ensureVapid() {
  if (_vapidReady) return;
  let pub = process.env.VAPID_PUBLIC;
  let priv = process.env.VAPID_PRIVATE;
  let subject = process.env.VAPID_EMAIL;
  if (!pub || !priv) {
    const v = (await rtdb379().ref('fn-secrets/vapid379').once('value')).val() || {};
    pub = pub || v.publicKey;
    priv = priv || v.privateKey;
    subject = subject || v.subject;
  }
  if (!pub || !priv) throw new Error('Thiếu khoá VAPID (fn-secrets/vapid379)');
  webpush.setVapidDetails(subject || 'mailto:vandung0802@gmail.com', pub, priv);
  _vapidReady = true;
}

/**
 * Người nhận còn quyền không? ĐỘI ĐỎ: trước đây tài khoản bị Dũng THU HỒI / XOÁ vẫn nhận mọi thông báo
 * tài chính mãi mãi (đăng ký nhận nằm lại trong push-subs). Nay kiểm lại mỗi lần gửi.
 * Chỉ đọc 2 trường nhỏ (approved, role) — KHÔNG đọc cả hồ sơ (người dùng tự ghi được hồ sơ mình).
 * role tin được: luật chỉ cho tự đặt 'other'; dung/hien/trang bị khoá theo email đăng nhập.
 */
async function recipientAllowed(uid, cache) {
  if (cache.has(uid)) return cache.get(uid);
  const db = rtdb379();
  // 27/11/2026: app PVA-379 có danh sách vai riêng (pva379/userRoles) — người chỉ có hồ sơ bên đó cũng phải nhận được thông báo.
  const [a, r, a2, r2] = await Promise.all([
    db.ref('duyetchi/userRoles/' + uid + '/approved').once('value'),
    db.ref('duyetchi/userRoles/' + uid + '/role').once('value'),
    db.ref('pva379/userRoles/' + uid + '/approved').once('value'),
    db.ref('pva379/userRoles/' + uid + '/role').once('value'),
  ]);
  const ok = a.val() === true || ['dung', 'hien', 'trang'].indexOf(r.val()) >= 0
    || a2.val() === true || ['dung', 'hien', 'thuquy'].indexOf(r2.val()) >= 0;
  cache.set(uid, ok);
  return ok;
}

const UID_RE = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * NGƯỜI GỬI THẬT (14/12/2026): tiêu đề / nội dung do máy người gửi soạn, tài khoản đã duyệt nào cũng gõ được chữ
 * tuỳ ý ("CT: chuyển gấp …") tới máy thủ quỹ. Máy chủ mở đầu NỘI DUNG bằng dòng tự soạn "👤 <vai thật> <tên hồ sơ>:"
 * — vai lấy từ hồ sơ (người dùng không tự đặt được vai cao), xem pushSender.js. Chỉ đọc từng trường nhỏ, không đọc cả hồ sơ.
 * Đọc hồ sơ lỗi → vẫn gửi, ghi "Tài khoản đã duyệt" (không vì thế mà làm rơi thông báo thật).
 */
async function tagSender(title, body, uid, email) {
  let role = '';
  let name = '';
  try {
    if (uid && UID_RE.test(uid)) {
      const db = rtdb379();
      const get = (p) => db.ref(p).once('value').then((s) => s.val());
      const pvBase = 'pva379/userRoles/' + uid + '/';
      const dcBase = 'duyetchi/userRoles/' + uid + '/';
      const [pa, pr, pr2, pd, pn, da, dr, dn] = await Promise.all([
        get(pvBase + 'approved'), get(pvBase + 'role'), get(pvBase + 'role2'), get(pvBase + 'dept'), get(pvBase + 'name'),
        get(dcBase + 'approved'), get(dcBase + 'role'), get(dcBase + 'name'),
      ]);
      const pv = { approved: pa, role: pr, role2: pr2, dept: pd, name: pn };
      const dc = { approved: da, role: dr, name: dn };
      role = who.senderRole(pv, dc, email);
      name = who.senderName(pv, dc);
    }
  } catch (e) {
    console.error('tagSender: không đọc được hồ sơ người gửi', e && e.message);
  }
  return who.withSender(title, body, role, name);
}

/** Đọc đăng ký nhận của các kênh → { kênh: { khoá: sub } } (bản ghi đời cũ lưu dạng chuỗi JSON). */
async function loadSubs(channels) {
  const db = rtdb379();
  const byCh = {};
  for (const ch of channels) {
    const snap = await db.ref('push-subs/' + ch).get();
    const m = {};
    if (snap.exists()) {
      Object.entries(snap.val()).forEach(([key, s]) => {
        try { m[key] = typeof s === 'string' ? JSON.parse(s) : s; } catch (e) { /* bỏ qua bản ghi hỏng */ }
      });
    }
    byCh[ch] = m;
  }
  return byCh;
}

/**
 * Gửi tới các kênh + (tuỳ chọn) người được @tag. roles/names/title/body PHẢI đã qua pushGuard.
 * NHẮC TÊN (05/11/2026): tên người nhận lấy từ hồ sơ duyetchi/userRoles/<uid>/name theo uid của từng đăng ký
 * (chỉ đọc đúng trường name). Người nhận vẫn phải qua recipientAllowed như mọi thông báo khác.
 */
async function sendToRoles(title, body, roles, names, senderUid) {
  await ensureVapid();
  const db = rtdb379();
  const tagging = Array.isArray(names) && names.length > 0;
  const byCh = await loadSubs(tagging ? guard.ROLES_379 : roles);
  const subs = []; // [{role, key, sub}]
  for (const role of roles) {
    Object.entries(byCh[role] || {}).forEach(([key, sub]) => subs.push({ role, key, sub }));
  }
  let tagged = 0;
  if (tagging) {
    const uids = new Set();
    Object.values(byCh).forEach((m) => Object.values(m).forEach((s) => { if (s && typeof s.uid === 'string' && UID_RE.test(s.uid)) uids.add(s.uid); }));
    const nameOfUid = new Map();
    await Promise.all(Array.from(uids).slice(0, 300).map(async (u) => {
      let v = (await db.ref('duyetchi/userRoles/' + u + '/name').once('value')).val();
      if (typeof v !== 'string') v = (await db.ref('pva379/userRoles/' + u + '/name').once('value')).val();   // 27/11: người chỉ có hồ sơ PVA-379
      if (typeof v === 'string') nameOfUid.set(u, v);
    }));
    const skip = subs.map((x) => x.key).concat(subs.map((x) => x.sub && x.sub.endpoint).filter(Boolean));
    guard.pickByProfileName(byCh, nameOfUid, names, skip, senderUid).forEach((x) => { subs.push({ role: x.ch, key: x.key, sub: x.s }); tagged++; });
  }
  if (!subs.length) return { sent: 0, failed: 0, revoked: 0, tagged: 0 };
  const payload = JSON.stringify({ title, body });
  const cache = new Map();
  let sent = 0;
  let failed = 0;
  let revoked = 0;
  await Promise.all(subs.map(async ({ role, key, sub }) => {
    try {
      if (!sub || typeof sub.endpoint !== 'string' || sub.endpoint.indexOf('https://') !== 0) { failed++; return; }
      // Bản ghi CŨ chưa có uid (trước v137) → vẫn gửi, để máy đang chạy không bị cắt; app ghi lại kèm uid mỗi lần mở.
      const uid = (typeof sub.uid === 'string' && UID_RE.test(sub.uid)) ? sub.uid : '';
      if (uid && !(await recipientAllowed(uid, cache))) {
        revoked++;
        await db.ref('push-subs/' + role + '/' + key).remove().catch(() => {});
        return;
      }
      await webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, payload, { timeout: SEND_TIMEOUT_MS });
      sent++;
    } catch (e) {
      failed++;
      console.error('Push failed:', e && e.statusCode, e && e.message);
      // Xóa subscription hết hạn (410 Gone hoặc 404)
      if (e && (e.statusCode === 410 || e.statusCode === 404)) {
        await db.ref('push-subs/' + role + '/' + key).remove().catch(() => {});
      }
    }
  }));
  return { sent, failed, revoked, tagged };
}

// ───────────────────────── sendPush: hàm HTTP để THỬ TAY ─────────────────────────
// App KHÔNG gọi hàm này. Bảo vệ:
//  • POST only, KHÔNG có header CORS nào → trình duyệt ở trang khác không gọi được
//  • khoá 256-bit gửi qua HEADER (x-push-key / Authorization: Bearer) — không nhận qua URL hay body
//  • máy chủ chỉ giữ BĂM của khoá; so sánh thời-gian-hằng; sai khoá và thiếu khoá trả về y hệt nhau
//  • kênh theo danh sách trắng, tiêu đề/nội dung bị cắt độ dài
//  • maxInstances nhỏ → bị gọi dồn dập thì chi phí BỊ CHẶN TRẦN (cỡ vài USD/ngày), không phải bằng 0 —
//    chốt cuối là cảnh báo ngân sách (Budget alert) trên Google Cloud Billing
let _keyHash = { value: null, at: 0 };
async function sendPushKeyHash() {
  const now = Date.now();
  if (_keyHash.at && now - _keyHash.at < 5 * 60 * 1000) return _keyHash.value; // nhớ cả kết quả "chưa có khoá" → bị gọi dồn cũng không đọc database liên tục
  const v = (await rtdb379().ref('fn-secrets/sendPushKey/hash').once('value')).val();
  _keyHash = { value: (typeof v === 'string' ? v : null), at: now };
  return _keyHash.value;
}

exports.sendPush = functions
  .runWith({ memory: '256MB', timeoutSeconds: 30, maxInstances: 3 })
  .https.onRequest(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    try {
      if (req.method !== 'POST') { res.status(405).json({ error: 'method' }); return; }
      const hash = await sendPushKeyHash();
      // Chưa cấu hình khoá → ĐÓNG (không bao giờ "mở tạm")
      if (!hash || !guard.keyMatchesHash(guard.keyFromHeaders(req.headers), hash)) {
        res.status(403).json({ error: 'forbidden' });
        return;
      }
      const b = (req.body && typeof req.body === 'object') ? req.body : {};
      const d = guard.authorizeQueueItem({ title: b.title, body: b.body, roles: b.roles }, { authType: 'ADMIN' });
      if (!d.ok) { res.json({ sent: 0, failed: 0 }); return; }
      console.log(`sendPush (có khoá): title="${d.title}" roles=${JSON.stringify(d.roles)} names=${d.names.length}`);
      const result = await sendToRoles(d.title, d.body, d.roles, d.names);
      res.json(result);
    } catch (e) {
      console.error('sendPush lỗi', e && e.message);
      res.status(500).json({ error: 'server' });
    }
  });

// ───────────────────────── processPushQueue: bộ kích hoạt khi app ghi vào push-queue ─────────────────────────
// NGƯỜI GỬI lấy từ context (do Google xác thực lúc ghi database) — KHÔNG đọc từ nội dung gói tin.
exports.processPushQueue = functions
  .runWith({ memory: '256MB', timeoutSeconds: 60, maxInstances: 10 })
  .database.ref('/push-queue/{id}')
  .onCreate(async (snap, context) => {
    try {
      const item = snap.val();
      const auth = (context && context.auth) || null;
      const sender = {
        authType: (context && context.authType) || 'UNAUTHENTICATED',
        uid: auth && auth.uid,
        email: auth && auth.token && auth.token.email,
        emailVerified: !!(auth && auth.token && auth.token.email_verified === true),
        profile: null,
      };
      if (sender.authType === 'USER' && sender.uid) {
        // ĐỘI ĐỎ (mức CAO): CHỈ đọc đúng cờ approved. Hồ sơ userRoles/<uid> do chính người dùng ghi được —
        // người lạ nhồi hồ sơ vài trăm MB rồi bắn hàng loạt gói tin nhỏ là ép hàm tải cả đống đó mỗi lần
        // (tràn bộ nhớ, tốn tiền, nghẽn database). Cờ approved thì chỉ Dũng đặt được → luôn là null/true/false.
        // 14/12/2026: tài khoản tạo thẳng trong PVA-379 chỉ có hồ sơ ở pva379/userRoles — trước đây bị coi là "chưa duyệt"
        // nên thông báo họ gửi bị bỏ. Cờ approved bên pva379 cũng chỉ CT / GĐ đặt được.
        const [a, a2] = await Promise.all([
          rtdb379().ref('duyetchi/userRoles/' + sender.uid + '/approved').once('value'),
          rtdb379().ref('pva379/userRoles/' + sender.uid + '/approved').once('value'),
        ]);
        sender.profile = { approved: (a.val() === true || a2.val() === true) ? true : a.val() };
      }

      let d = guard.authorizeQueueItem(item, sender);
      if (d.ok && d.tier === 'approved') {
        if (!(await rateAllow('q379-approved', sender.uid, guard.RATE.approved))) d = { ok: false, reason: 'vuot-tan-suat-approved' };
      } else if (d.ok && d.tier === 'unapproved') {
        // ĐỘI ĐỎ: giới hạn theo TỪNG tài khoản là chưa đủ vì tài khoản tạo miễn phí → thêm TRẦN CHUNG cả nhóm.
        // VÒNG 2: kiểm theo TỪNG tài khoản TRƯỚC — chỉ gói qua được mới tính vào trần chung. Thứ tự cũ (chung
        // trước) cho 1 tài khoản ghi 20 gói là ăn hết suất của cả nhóm → Dũng mù thông báo đăng ký cả giờ.
        if (!(await rateAllow('q379-unapproved', sender.uid, guard.RATE.unapproved))) d = { ok: false, reason: 'vuot-tan-suat-unapproved' };
        else if (!(await rateAllow('q379-unapproved-all', 'tat-ca', guard.RATE.unapprovedGlobal))) d = { ok: false, reason: 'vuot-tran-chung-chua-duyet' };
      }

      if (!d.ok) {
        const mode = await pushAuthMode();
        console.warn(`processPushQueue CHẶN: ${d.reason} | authType=${sender.authType} uid=${sender.uid || '-'} | mode=${mode}`);
        if (mode !== 'monitor') return;
        // CHẾ ĐỘ THEO DÕI (có hạn, tối đa 24 giờ — xem fnState.js): gửi như trước đây nhưng vẫn qua danh sách
        // trắng + cắt độ dài. Dùng khi nghi chặn nhầm thông báo thật của NHÂN VIÊN.
        // VÒNG 2: "đã đăng nhập" KHÔNG có nghĩa là đáng tin (ai cũng tự đăng ký được) → chế độ này chỉ nới cho
        // người ĐÃ ĐƯỢC DUYỆT. Người chưa duyệt vẫn bị chặn y như enforce — nếu không, bật monitor là mở lại
        // đúng cái lỗ mà cả lớp khoá này sinh ra để bịt.
        if (sender.authType !== 'USER' || !guard.isApproved(sender.profile, sender.email)) return;
        const t = guard.cleanText(item && item.title, guard.MAX_TITLE);
        const r = guard.cleanRoles(item && item.roles, guard.ROLES_379);
        if (!t || !r.length) return;
        const mt = await tagSender(t, guard.cleanText(item && item.body, guard.MAX_BODY), sender.uid, sender.email);
        const lr = await sendToRoles(mt.title, mt.body, r);
        console.log(`processPushQueue (monitor) sent=${lr.sent} failed=${lr.failed}`);
        return;
      }

      // Chỉ ghi TIÊU ĐỀ vào nhật ký — nội dung có thể chứa mã xác nhận
      console.log(`processPushQueue: tier=${d.tier} title="${d.title}" roles=${JSON.stringify(d.roles)} names=${(d.names || []).length}`);
      // Người ĐÃ duyệt tự soạn chữ → gắn người gửi thật. Người chưa duyệt: nội dung vốn do máy chủ soạn theo khuôn, giữ nguyên.
      const out = d.tier === 'approved' ? await tagSender(d.title, d.body, sender.uid, sender.email) : { title: d.title, body: d.body };
      const result = await sendToRoles(out.title, out.body, d.roles, d.names, sender.uid);
      console.log(`processPushQueue result: sent=${result.sent} failed=${result.failed} revoked=${result.revoked} tagged=${result.tagged}`);
    } catch (e) {
      console.error('processPushQueue lỗi', e && e.message);
    } finally {
      await snap.ref.remove().catch(() => {});
    }
  });

