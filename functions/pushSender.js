/**
 * NGƯỜI GỬI THẬT trên thông báo đẩy của app Duyệt Chi / PVA-379 (14/12/2026)
 * ─────────────────────────────────────────────────────────────────────────────
 * Tiêu đề và nội dung thông báo do MÁY NGƯỜI GỬI soạn — tài khoản đã duyệt nào cũng gõ được chữ tuỳ ý
 * ("CT: chuyển gấp …") tới điện thoại thủ quỹ. Máy chủ không biết câu nào là thật, nhưng BIẾT CHẮC ai gửi
 * (Google xác thực lúc ghi hàng đợi). File này lo đúng một việc: mở đầu NỘI DUNG mọi thông báo của người
 * dùng bằng dòng do máy chủ soạn —   👤 <vai thật> <tên hồ sơ>: …
 *  - VAI lấy từ hồ sơ (trường role / role2 / dept / approved — người dùng KHÔNG tự đặt được vai cao);
 *  - TÊN lấy từ hồ sơ, chỉ giữ chữ cái + dấu cách, bỏ chữ chức danh tự nhét vào tên ("GĐ Hiền" → "Hiền");
 *    tên là thứ người dùng tự đặt được → vai luôn đứng TRƯỚC tên;
 *  - dấu 👤 (và 👥) bị gỡ khỏi chữ người gửi tự soạn → trên thông báo chỉ máy chủ viết ra được dấu này.
 * Phần THUẦN LOGIC, thử bằng `node test-pushsender.js`. KHÔNG sửa pushGuard.js (file đó còn dùng cho trạm khác).
 */
const { cleanText, foldName, MAX_TITLE, MAX_BODY } = require('./pushGuard');

const MARK = String.fromCodePoint(0x1F464); // 👤
const MARK2 = String.fromCodePoint(0x1F465); // 👥
const MAX_SENDER_NAME = 24;

// Vai của app PVA-379 (pva379/userRoles/<uid>/role) → chữ hiện ra
const VAI_379 = { dung: 'CT', hien: 'GĐ', thuquy: 'Thủ quỹ', ketoan: 'Kế toán', cbct: 'CB KT' };
// Vai của app Duyệt Chi cũ (duyetchi/userRoles/<uid>/role) — 3 vai này bị khoá theo email đăng nhập
const VAI_CU = { dung: 'CT', hien: 'GĐ', trang: 'Thủ quỹ' };
// 3 email "người nhà" (luật database coi như đã duyệt kể cả khi cờ approved chưa đặt) → vai
const VAI_EMAIL = { 'vandung0802@gmail.com': 'CT', 'hiensbgt@gmail.com': 'GĐ', 'phantrang770@gmail.com': 'Thủ quỹ' };

function str(v) { return typeof v === 'string' ? v : ''; }

/**
 * Vai THẬT của người gửi.
 * @param pv    {approved, role, role2, dept}  các trường nhỏ đọc từ pva379/userRoles/<uid>
 * @param dc    {approved, role}               đọc từ duyetchi/userRoles/<uid>
 * @param email email đăng nhập (lấy từ token)
 * Vai cao bên PVA-379 chỉ tính khi tài khoản CÒN được duyệt (trừ 'dung' — luật chỉ cho đúng email CT đặt).
 */
function senderRole(pv, dc, email) {
  const p = (pv && typeof pv === 'object') ? pv : {};
  const d = (dc && typeof dc === 'object') ? dc : {};
  if (p.role === 'dung') return VAI_379.dung;
  if (p.approved === true) {
    if (VAI_379[p.role]) return VAI_379[p.role];
    if (p.role2 === 'ketoan') return VAI_379.ketoan;
    if (p.dept === 'kehoach' || p.dept === 'both') return 'P.KH';
    return 'Thành viên';
  }
  if (VAI_CU[d.role]) return VAI_CU[d.role];
  const e = str(email).toLowerCase();
  if (VAI_EMAIL[e]) return VAI_EMAIL[e];
  return 'Thành viên';
}

// Chữ chức danh KHÔNG được nằm trong tên (so không dấu, không phân biệt hoa thường): 1 từ và cụm 2 từ
const CHUC_DANH_1 = ['ct', 'gd', 'tgd', 'pgd', 'cthdqt', 'sep'];
const CHUC_DANH_2 = ['chu tich', 'giam doc', 'thu quy'];

/** Tên hồ sơ: chỉ chữ cái (mọi ngôn ngữ, kể cả dấu tiếng Việt) + dấu cách, bỏ chữ chức danh, tối đa 24 ký tự. */
function senderName(pv, dc) {
  const p = (pv && typeof pv === 'object') ? pv : {};
  const d = (dc && typeof dc === 'object') ? dc : {};
  const raw = (p.approved === true || p.role === 'dung') ? (str(p.name) || str(d.name)) : (str(d.name) || str(p.name));
  const words = cleanText(raw, 200).replace(/[^\p{L}\p{M} ]/gu, ' ').split(' ').filter(Boolean);
  const fold = words.map((w) => foldName(w));
  const keep = [];
  for (let i = 0; i < words.length; i++) {
    if (CHUC_DANH_1.indexOf(fold[i]) >= 0) continue;
    if (i + 1 < words.length && CHUC_DANH_2.indexOf(fold[i] + ' ' + fold[i + 1]) >= 0) { i++; continue; }
    keep.push(words[i]);
  }
  return keep.join(' ').slice(0, MAX_SENDER_NAME).trim();
}

/** Gỡ dấu người gửi khỏi chữ do máy người gửi soạn. */
function stripMark(v) {
  return str(v).split(MARK).join('').split(MARK2).join('');
}

/**
 * Ghép dòng người gửi vào đầu NỘI DUNG. title/body là chữ ĐÃ qua pushGuard (đã cắt độ dài, bỏ ký tự điều khiển).
 * @returns {title, body}
 */
function withSender(title, body, role, name) {
  const t = stripMark(title).replace(/ +/g, ' ').trim();
  const b = stripMark(body).trim();
  const who = (str(role).trim() + ' ' + str(name).trim()).trim() || 'Tài khoản đã duyệt';
  const head = MARK + ' ' + who;
  return {
    title: cleanText(t, MAX_TITLE) || 'Thông báo',
    body: cleanText(b ? head + ': ' + b : head, MAX_BODY),
  };
}

module.exports = { MARK, MAX_SENDER_NAME, senderRole, senderName, stripMark, withSender };
