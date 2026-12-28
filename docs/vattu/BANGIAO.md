# App Vật tư PVA 379 — nhật ký

## 28/12/2026 — bản đầu `20261228-vt1` (D: "làm app riêng")
- `vattu.html` + `sw-vattu.js`, `manifest-vattu.json`, `version-vattu.txt`, `icon-vattu-*.png`. Tách hẳn app Duyệt Chi và sổ quỹ PVA-379; chỉ dùng chung tài khoản (`pva379/userRoles`, phải `approved`, gồm cả CB CT) và danh sách công trình (`pva379/meta/sites`, chỉ đọc).
- Dữ liệu ở nhánh gốc `vattu/`:
  - `dx/<id>`: món cần mua {site, name, qty, unit, need, note, by, byName, ts, st: cho|duyet|tuchoi|huy, app (người duyệt), dong (chốt không về nữa), xem (CT / GĐ đã xem chỗ lệch, kèm số đã về lúc xem)}
  - `nhan/<id>`: một lần hàng về {dx (nếu có đề xuất), site, name, qty, unit, date, ncc, note, ph (mã ảnh), nimg, by, byName, ts, huy, xem}
  - `img/<ph>/<0-5>`: ảnh phiếu giao hàng (một phiếu dùng chung cho nhiều món)
- "Đã về" luôn CỘNG LẠI từ các lần nhận chưa huỷ (`calc`), không lưu số tổng. Ghi nhầm thì đánh dấu huỷ, không xoá dòng.
- Tab Theo dõi: chờ duyệt · quá ngày chưa về đủ · thừa / thiếu · về không có đề xuất · công trình quá 3 ngày không ghi (`IM_NGAY`).
- Kiểm phần tính: `node test-vattu.js`. Thử màn hình + luật trên máy (không đụng dữ liệu thật): OneDrive `tai-lieu/vattu-thu` (`node rt.js` thử luật, `node srv.js` mở http://localhost:8791/vattu.html?as=dung hoặc ?as=tam).

## Chưa làm
- Chưa có: thông báo đẩy, xuất Excel, nối với phiếu chi PVA-379.

## 28/12/2026 — đưa luật lên (D: "Cho sửa luật")
- `database.rules.json` thêm nhánh `vattu` (giống `tai-lieu/vattu-thu/mkrules.js`), tác vụ đưa luật xanh (commit 9d32bea). Người đã duyệt ở PVA-379 (gồm CB CT) đọc / ghi; duyệt, từ chối, "Đã xem" chỉ CT / GĐ; không ai xoá được dòng.
- Viết gọn 203 chỗ `root.child('duyetchi/userRoles').child(auth.uid).child('x')` → `root.child('duyetchi/userRoles/'+auth.uid+'/x')`, đã so 1.023 luật cũ: không đổi quyền. Luật mới viết theo kiểu này. Cỡ gọn 254,7 KB, SÁT trần 254,9 KB: thêm luật phải gọn file trước.
- Đổi luật thì sửa cả `mkrules.js` rồi chạy `node rt.js` (48 phép thử).
- Chưa thử bằng tài khoản thật trên điện thoại.
