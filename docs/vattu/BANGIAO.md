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
- **LUẬT CHƯA ĐƯA LÊN** nên app chưa đọc / ghi được dữ liệu thật. Bản nháp: `tai-lieu/vattu-thu/mkrules.js` (~2,7 KB). File luật gọn đang 254,5 KB, cỡ lớn nhất từng đưa lên được 254,9 KB → phải viết gọn khối `duyetchi` trước: `root.child('duyetchi/userRoles').child(auth.uid).child('x')` → `root.child('duyetchi/userRoles/'+auth.uid+'/x')` (203 chỗ, bớt ~4 KB, không đổi nghĩa). Chỉ sửa khi D cho phép đích danh.
- Chưa có: thông báo đẩy, xuất Excel, nối với phiếu chi PVA-379.
