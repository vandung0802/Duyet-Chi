# App PVA-379 — nhật ký bàn giao

`pva-379.html`: app duyệt chi + sổ quỹ của công ty. Chạy tại https://vandung0802.github.io/Duyet-Chi/pva-379.html

## SỔ MỚI — D chốt 25/11/2026 ("xóa toàn bộ dữ liệu của app PVA-379 thành sổ mới và không link từ duyệt chi sang nữa. để tôi quyết toán sổ cũ và làm sổ mới")
- Lý do: 2 app lệch số vì PVA-379 là bản chép đóng băng lúc 11:23 22/11, Duyệt Chi vẫn chạy thật. D quyết: **Duyệt Chi = sổ cũ, chỉ còn để quyết toán phiếu cũ; PVA-379 = sổ mới, bắt đầu trống.**
- Đã xoá bằng tác vụ GitHub **"Xoa du lieu PVA-379 (so moi)"** (`.github/workflows/xoa-du-lieu-pva379.yml`, gõ `XOA`; để trống = chạy thử chỉ đếm; kịch bản `scripts/xoa-du-lieu-pva379.js`, chỉ đụng `/pva379/`, hàm `kiemDich` chặn mọi đường khác):
  - XOÁ: proposals, images, khProposals, khImages, khChat, khChatPin, khChatRead, groupChat, chatPin, chatRead, plans, salaryAdvances, cashflow, bankBalance, advPeople, trash, pendingOtp, online, meta/cashStart, meta/copiedFrom, và số dư đầu kỳ `meta/accounts/<tk>/open`.
  - GIỮ: userRoles (tài khoản + vai D đã cấp), employees, meta/accounts (tên, nhóm, thứ tự, ẩn), meta/accountsSeeded, meta/persons, meta/sites, meta/sheetUrl, telegram.
  - Ảnh đã tải lên Storage trong lúc thử (`duyetchi/<phiếu>/…`) không xoá (không có khoá Storage trong Actions; chỉ chiếm chỗ, không ai thấy).
- **Đã chạy thật 25/11/2026 16:06 VN** (run 45582216176, success): xoá 1.740 phiếu, 1.615 ảnh, 82 phiếu P.KH, 71 ảnh P.KH, 30 tin chat nhóm, 4 chat P.KH, 1 kế hoạch vật tư, 2 ứng lương, `meta/copiedFrom`; sổ quỹ/đối chiếu/tạm ứng/thùng rác vốn trống; số dư đầu kỳ chưa ai nhập; giữ nguyên 25 tài khoản ngân hàng + userRoles.
- Đã GỠ kịch bản chép `scripts/chep-duyetchi-sang-pva379.js` + workflow `chep-du-lieu-pva379.yml` (còn trong lịch sử git nếu cần). App v9 không còn đọc gì ở `duyetchi/`: bỏ dòng "bản chép" ở Cài đặt, bỏ fallback mốc đầu kỳ theo `meta/copiedFrom`, đăng nhập lần đầu của D không đọc `duyetchi/userRoles` nữa.
- Mốc đầu kỳ: chưa đặt → không có mốc, Cân đối tính mọi khoản. Kế toán / thủ quỹ vào Cài đặt → Tài khoản đặt ngày bắt đầu sổ mới + số dư từng tài khoản + khoản vay còn nợ.
- Còn nguyên: `PUSH_TRIAL=true`, `TRIAL_ROLES=['dung','hien','ketoan']`. Muốn cả công ty lập phiếu mới ở đây thì D nói "phát hành".
- Việc nên làm trước/khi phát hành: hàm `functions/push379.js` kiểm người gửi thông báo bằng `duyetchi/userRoles/<uid>/approved`; người mới chỉ có hồ sơ ở `pva379/userRoles` sẽ bị xếp nhóm "chưa duyệt" (vẫn gửi được nhưng bị giới hạn tần suất). Cần sửa hàm đọc thêm `pva379/userRoles` và D đưa hàm lên (chưa có tác vụ tự động cho functions).

## Gốc và nguyên tắc (D chốt 19/11/2026)
- **Luật sắt (D 22/11): PVA-379 không được ảnh hưởng app Gia Bình** — không đụng file, project, dữ liệu, khoá máy, service worker, đăng ký thông báo của Gia Bình (xem CLAUDE.md). Kiểm tra 22/11: `pva-379.html` không còn chuỗi nào trỏ tới Gia Bình; file Gia Bình chỉ đổi đúng bản vá v121 D duyệt.
- **Gốc là app Sổ Quỹ Gia Bình v121** (`giabinh.html`), thêm vào những phần của app Duyệt Chi v188 (`app3.html`) mà Gia Bình còn thiếu.
- Gia Bình vẫn chạy riêng như cũ. App Duyệt Chi cũ cũng vẫn chạy nguyên, đến khi D nghiệm thu PVA-379 xong và bảo chuyển dữ liệu.
- **Firebase: project 379**, dùng chung tài khoản đăng nhập với app Duyệt Chi, nhưng dữ liệu ở **nhánh riêng `pva379/`**, không đọc/ghi nhánh `duyetchi/`.
- Kèm theo: `sw-pva379.js` (phạm vi `./pva-379.html`), `version-pva379.txt`, `manifest-pva379.json`. Màu chàm `#4338ca`. Khoá trong máy: `pv_*`.

## Vai
| Mã vai | Người | Quyền |
|---|---|---|
| `dung` | Dũng (email cố định) | duyệt D, quản trị, sửa danh sách tài khoản / công trình / người |
| `hien` | Hiền | duyệt H (bước 2) |
| `thuquy` | Thủ quỹ (mặc định Trang, D gán ai cũng được trong Cài đặt) | chuyển tiền, ghi Cân đối |
| `ketoan` | Kế toán (D thêm sau) | rà soát, **thấy hết phiếu**, xem Cân đối |
| `vattu` | Phụ trách vật tư (tuỳ chọn) | như thành viên |
| `other` | Thành viên | lập phiếu, chỉ thấy phiếu của mình |

Gia Bình gọi thủ quỹ là `toan`, vật tư là `trang`. Ở đây đã đổi thành `thuquy` / `vattu`. Các cổng P.KH kế thừa từ app 379 (chỗ `'trang'` nghĩa là thủ quỹ) đã đổi thành `thuquy`.

## Phần lấy từ Duyệt Chi
- `_chuaTaiXong()` (v180): chặn gửi / duyệt / chuyển / từ chối / sửa / xoá khi dữ liệu chưa tải xong.
- Ghi phiếu theo trường (v180). Gia Bình v121 cũng đã có.
- `_canSeeP()` (v187): ai thấy phiếu nào. D, Hiền, kế toán thấy hết. Thủ quỹ thấy phiếu mình + phiếu đã duyệt. Người khác thấy phiếu mình + phiếu bị @nhắc. **Chỉ lọc lúc hiển thị.**
- `_ownerNames()` (v188): báo người lập phiếu. Bỏ kênh phòng ở thông báo phiếu mới / P.KH / ứng lương.
- P.KH bật lại (`_khCanSee`): nút ngay sau Đề xuất. Cài đặt có lại nhãn phòng và nút chuyển phòng.

## Sổ quỹ công ty (khác Gia Bình)
- **Tài khoản tự khai** ở `pva379/meta/accounts/<mã>` = `{name, group, order, off}`. Chỉ Dũng ghi (luật meta).
  - Thẻ "Tài khoản & nguồn tiền" trong Cài đặt có nút nạp sẵn theo sơ đồ D vẽ 19/11: CT 379 (8 TK, BIDV đã gạch), CT PVA (9), CT 279 (4), CT THHD (1), Tiền mặt (TP/Tech/Vietin Trang).
  - Tài khoản đã có giao dịch thì chỉ **ẩn** (`off`), không xoá.
  - **Tự nạp lần đầu** (D chốt 19/11 "chạy tự động"): Dũng mở app mà chưa có danh sách → `_autoSeedAccounts()` tự nạp. Cờ `meta/accountsSeeded` (transaction) chống 2 máy nạp trùng.
- **Hồ sơ Dũng tự tạo** lần đầu đăng nhập (`role:'dung'`, tên lấy từ `duyetchi/userRoles/<uid>/name`). Không có hồ sơ này thì luật máy chủ chặn mọi lệnh ghi của Dũng. Người khác đăng nhập lần đầu → nhập tên → D cấp quyền + vai trong Cài đặt.
- `CASH_ACCT` là object động (`_loadAccounts` chạy mỗi khi meta đổi). `CASH_ACCT._none` (không liệt kê) là chỗ dự phòng khi chưa có tài khoản nào.
- Tổng quan: cột theo **nhóm công ty** (`ACCT_GROUPS`) + bảng **Theo công trình** (`cashBySite`).
- Sổ quỹ: ô từng tài khoản gom theo công ty (`<details>`), lọc `g:<nhóm>` hoặc theo mã TK.
- Khoản thu / ký quỹ có trường `site` (công trình). Nguồn thu: `cdt` / `tc` (thầu chính) / `other`.
- Bỏ: Trả lại vốn góp (`ret`), sổ Hợp đồng, Luân chuyển. Menu Khác có nút mở app Hợp đồng / Công nợ / Thiết bị.
- Giữ tab **Vay** cho vay ngoài (Vay A, Vay B…), theo D chốt 19/11. Vay ngân hàng do app Công nợ theo dõi; trả nợ ngân hàng ghi phiếu chi loại `tranovay`.
- Xoá khoản Cân đối: Dũng xoá thẳng; hoặc Hiền đồng ý một đề nghị của **người khác** (`deleteReq/ok/hien1`). Hiền tự đề nghị thì phải chờ Dũng.
- Cân đối chỉ D / Hiền / thủ quỹ / kế toán xem (`_cashCanSee`), luật máy chủ cũng chặn đọc `cashflow` và `bankBalance`. Nhân viên chỉ vào tab Tạm ứng (sổ của mình).

## v182 (26/12/2026) — mục "Xin thêm" trong ⋯ cho người lập

D: "Trên tk của người đề xuất đang thiếu phần xin thêm đề xuất. tk tôi khi bấm vào dấu 3 chấm có mục xin thêm".

- Tái hiện trên máy chủ giả (luật thật, dữ liệu giả): người lập là kế toán / thành viên có nút "➕ Xin thêm" trên HÀNG NÚT của thẻ nhưng trong ⋯ không có (CT / GĐ thì chỉ có trong ⋯ → người lập mở ⋯ tìm như CT thì không thấy); người lập là THỦ QUỸ không có Xin thêm ở đâu cả (hàng nút thủ quỹ chỉ có chuyển tiền / ảnh, ⋯ chỉ cho CT / GĐ) — lỗi từ v150.
- `openCardMenu`: mục "➕ Xin thêm (thêm một lần duyệt)" hiện khi `_partCan(p)`, bỏ điều kiện vai. Hàng nút người lập (nhánh vai khác) hiện ⋯ khi có `_partCan`. Nút trên hàng giữ nguyên (giống ⏰ Hẹn có cả hai chỗ).
- Luật `parts/$i` đã cho `createdByUid === auth.uid` thêm lần xin → không đổi luật.
- Kiểm: kế toán, thủ quỹ, thành viên thấy mục trên phiếu mình lập, không thấy trên phiếu người khác; thủ quỹ và kế toán bấm Xin thêm trong ⋯ → máy chủ nhận lần xin thêm (6/6).

## Soát tự động hằng ngày (02/01/2027 — D "chạy tự động kiểm tra sai hằng ngày", "đổi lịch cho tôi 18h hằng ngày")

- `scripts/soat-hang-ngay-pva379.js`: CHỈ ĐỌC bản sao lưu `backup-pva379-<ngày>.json` trên OneDrive, không nối máy chủ, không ghi gì. So với bản liền trước để đánh dấu 🆕.
- Số dư, số duyệt, khoản vay, bảng công trình lấy từ CHÍNH MÃ `pva-379.html` chạy ngoài trình duyệt (`napApp`) — đổi tên hàm `cashTotals`, `cashBookRows`, `cashBySite`, `_ddItems`, `_orphanRepays`, `loanRepaid`, `_pCap`, `_gnLeft`, `_loadAccounts`, `loanPending` thì sửa cả `tinhBangApp`.
- Kiểm: `node test-soat-pva379.js` (số liệu bịa) — chạy thêm mỗi lần sửa phần tiền của app: nó cũng báo khi mã app không chạy được.
- In ra tên người, số tiền thật → chỉ chạy trên máy riêng, KHÔNG đưa lên GitHub Actions.
- Lịch: tác vụ "Soát PVA-379 hằng ngày 18:00" trong ứng dụng Claude trên 1 máy (cần mở ứng dụng). Chỉ báo, D đồng ý mới sửa.
- Lỗi app tìm ra khi chạy thử, CHƯA sửa (chờ D): (1) CT bấm duyệt SAU khi thủ quỹ đã chuyển đủ → `confirmApproveAmount` đặt lại `status='approved'`, nhãn phiếu không còn "đã chuyển" (số liệu vẫn đúng vì `_expenseMatch` xét theo số tiền); (2) `rejectBy` cho từ chối phiếu đã chuyển tiền → tiền đó không còn tính vào Đã chi.

## v190 (29/12/2026) — thống kê, báo cáo cho P. Kế hoạch
- D: "Bên kế hoạch chưa có thống kê, báo cáo và nút dục" (nút Giục: xem v189).
- Trước v190: thống kê tháng P.KH giấu trong ⋯; trang Báo cáo loại hẳn phiếu P.KH (`kind!=='kh'`), người P.KH thuần không vào được trang Báo cáo (v92).
- Sửa:
  - Tab P.KH: hàng nút "📊 Thống kê tháng" + "📑 Báo cáo" ngay dưới nút ➕ (bỏ nút thống kê trong ⋯).
  - Thống kê tháng: thêm bảng "👤 Theo người đề xuất" (số phiếu, đề xuất, đã duyệt — không tính phiếu từ chối, đã chuyển); ấn đúp / chạm 2 lần dòng → danh sách P.KH lọc người đó (`khStatsPerGo`).
  - Trang Báo cáo chế độ P.KH (`openKhReport` → `_rptKhSet(true)`): tiêu đề "📐 Báo cáo P. Kế hoạch", nút "📐 Về danh sách P.KH", tab Tóm tắt / Danh sách / Đã chuyển / Chưa chuyển / Từ chối / Người nhận dùng lại mã báo cáo phiếu chi, nguồn chỉ phiếu P.KH; ô lọc người / CT / đơn vị nhận lấy từ phiếu P.KH; Tải Excel = bảng tổng hợp phiếu P.KH. Ẩn bằng CSS lớp `rpt-kh`: tab Công trình, Kế toán, Telegram, bảng tính Google, ô chọn tháng (Excel tháng có sổ quỹ).
  - Nút Báo cáo thanh dưới và lối vào tab Kế toán gọi `_rptKhSet(false)` → báo cáo phiếu chi như cũ. Đổi chế độ thì xoá 3 ô lọc.
  - Người P.KH thuần: `_rptKhOn()` luôn đúng; `showPage('report')` chỉ cho vào khi `_rptKh` (mở từ nút P.KH), còn lại vẫn chuyển về tab P.KH như v92.
  - `jumpToProposal` gặp phiếu P.KH → tab P.KH + `jumpToKhProposal` (nay bỏ cả ô tìm và ô lọc trạng thái để chắc thấy thẻ).
- Không đổi dữ liệu / luật. Thử máy giả lập 15/15 (người P.KH: 2 nút, bảng theo người, báo cáo chỉ phiếu P.KH, đủ 6 tab, ấn đúp về thẻ, vẫn bị chặn báo cáo phiếu chi; CT: báo cáo P.KH, Excel P.KH, nút quay lại, bấm Báo cáo thanh dưới về báo cáo phiếu chi đủ tab, mở lại P.KH đúng chế độ); bộ Giục v187 34/34.

## v189 (29/12/2026) — sửa lỗi mất nút Giục (do v187)
- D: "Bên kế hoạch chưa có thống kê, báo cáo và nút dục".
- Nguyên nhân nút Giục: v187 `_remindWhat` trả `null` ngay khi `!_remainOpen(p)`. `remainUnapproved` = tổng − số duyệt chính thức (`getOfficialApprovedAmount`: GĐ, GĐ chưa duyệt thì lấy số CT) → phiếu CT duyệt ĐỦ mà GĐ chưa duyệt có phần còn chờ = 0 → không có nút Giục, đúng lúc cần giục GĐ nhất. Lỗi ở mọi phiếu (thử v187 chỉ có phiếu xin từng lần nên không lộ).
- Sửa: xét `d > h` (CT duyệt hơn GĐ) và phần còn lại chưa bị đóng (`remainClosed`) TRƯỚC `_remainOpen` → nhắc GĐ đúng số CT đã duyệt mà GĐ chưa.
- Thử: bộ v187 34/34; thêm phiếu thường CT duyệt đủ / GĐ chưa (có nút, nhắc GĐ đúng số), phiếu GĐ đã đóng phần còn lại (không nút), 3 phiếu P.KH (chờ duyệt / CT duyệt / GĐ duyệt chưa chuyển) trên máy người P.KH, CT, kế toán.

## v188 (29/12/2026) — phiếu Lương và NC hiện người đề xuất
- D: "thêm cho người đề xuất cho tổ (cá nhân) nào nữa, chứ như thế này không biết ai đang đề xuất hết" (ảnh: thẻ phiếu Nhân công chỉ có 👤 = tên tổ nhận tiền).
- Nguyên nhân: phiếu `kind salary` dùng `person` cho người / tổ NHẬN tiền; tên người lập không lưu (chỉ `createdByUid`), thẻ không hiện.
- Sửa:
  - `_salMaker(p)`: tên tài khoản theo `createdByUid` (`_uidNames` — chỉ máy CT / GĐ nạp được; phiếu của chính mình lấy tên mình) → không có thì `createdBy`.
  - Thẻ phiếu Lương / NC: "👤 Người ĐX: …" + "👷 Cho tổ / người: …" (NC) hoặc "💵 Cho: …" (Lương). Phiếu chi thường giữ nguyên 👤 + ✍️ TK lập.
  - Bảng tab Lương và NC: thêm cột "Người ĐX"; cột đầu "Tổ / người nhận" ở mục NC.
  - `saveNcFromModal`, `saveAdvFromModal`, nhập Excel lương: ghi thêm `createdBy` (tên tài khoản) + `createdByRole`. Luật `proposals/$id` không khoá `createdBy`, `createdByRole` đã có luật chuỗi ≤ 20 — không đổi luật.
  - Hệ quả có chủ ý: `_zaloProposerOf` / `_chatProposerOf` vốn lấy `createdBy` cho phiếu lương → phiếu Lương / NC lập từ v188 người lập nhận nhắc gửi Zalo, được tính "liên quan" hỏi đáp, nhận báo từ chối (v177) như phiếu chi. Phiếu cũ không đổi.
  - Không ghi ngược `createdBy` cho phiếu cũ (thủ quỹ / kế toán xem phiếu cũ người khác lập thấy "Người ĐX: —"; CT / GĐ thấy đủ).
- Thử máy giả lập 13/13 (kế toán lập phiếu NC qua form → máy chủ nhận `createdBy` / `createdByRole`; thẻ + bảng trên máy kế toán, CT, thủ quỹ; phiếu Lương; phiếu chi thường không đổi).

## v187 (28/12/2026) — Giục chỉ nhắc đúng phần đang chờ
- D: "nút giục thì chỉ giục phần đã duyệt thôi, ko phải giục cả đề xuất" (ảnh: phiếu xin từng lần, lần 1 CT đã duyệt, GĐ chờ duyệt; bấm Giục lại hiện hộp "Xin thêm lần 2" cả phần còn lại chưa xin).
- Nguyên nhân: `remindApprove` — phiếu có `parts`, `_remainOpen` đúng mà `_askOpen` sai (vì `getOfficialApprovedAmount` lấy số CT khi GĐ chưa duyệt = đủ phần đang xin) → gọi `partAdd`.
- Sửa: hàm mới `_remindWhat(p)` → `{k, amt, to}`:
  - `tr`: GĐ duyệt − đã chuyển − chờ NH giải ngân > 0 → nhắc thủ quỹ đúng số đó;
  - `set`: có `settleReq` chưa `settled` → nhắc GĐ (chỉ GĐ `approveSettle`);
  - `ap`: CT duyệt > GĐ duyệt → nhắc GĐ số `min(CT, phần đang xin) − GĐ`; không thì phần đang xin (`_pCap` với phiếu xin từng lần, dự kiến / số chốt với phiếu thường) − số đã duyệt → nhắc CT + GĐ;
  - `null`: không còn gì chờ → `canRemind` false (ẩn nút Giục và nhãn "Đã giục"); gọi Giục thì báo "còn … chưa xin: cần thì bấm ➕ Xin thêm".
- `remindApprove` bỏ nhánh mở `partAdd` và nhánh `_isAskMore` (đã tắt từ v150); thông báo đẩy ghi đúng số; báo cáo "đã nhắc chuyển lần" theo `_remindWhat`.
- Thử máy giả lập 34/34 (CT + thủ quỹ người lập; 7 loại phiếu: xin từng lần CT duyệt chờ GĐ, đã duyệt + chuyển hết phần xin, chờ chuyển một phần, chưa ai duyệt, CT duyệt hơn GĐ, duyệt một phần chờ duyệt thêm, chờ duyệt cân đối). Không đổi dữ liệu / luật.

## v186 (27/12/2026) — tiêu đề khung Cài đặt to, có màu
- D: "các tiêu đề chính này cho chữ to lên và có màu để phân biệt mục đây là mục chính" (ảnh trang Cài đặt v185).
- CSS cho `#page-settings > .card.set-fold`: vạch cam 5px bên trái; tiêu đề 16px, đậm 800, màu `--blue-dark`, nền `#fff7ed`, mũi tên màu cam. Chữ phụ trong tiêu đề (xám, nhỏ) giữ nguyên. Khung Đăng xuất (không tên) không đổi.
- Thử lại bộ v185 18/18. Không đổi mã / dữ liệu / luật.

## v185 (27/12/2026) — Cài đặt gập từng khung, danh sách gọn
- D: "tất cả các danh sách này thu nhỏ lại đi, để dài khó tìm các cái khác" (ảnh danh sách người đề xuất trong Cài đặt, mỗi dòng cao, phải cuộn dài).
- Mọi khung có tên trong `#page-settings` gập sẵn; bấm tên khung để mở / đóng. Bấm nút / ô nhập trong tên khung không làm gập.
- Máy nhớ khung nào đang mở: `localStorage pv_setopen_<id khung>` (khung chưa có id dùng `c<thứ tự>`; v185 đã thêm id `quick-card`, `auth-card`, `notif-card`, `site-list-card`, `install-card`).
- Tên khung có số dòng: người đề xuất, công trình, tài khoản sổ quỹ (`_setFoldCount`).
- Dòng người đề xuất / công trình gọn (đệm 4px, chấm tên 24px, chức vụ cùng dòng).
- Vào Thùng rác từ menu Khác tự mở khung Thùng rác (`_setFoldOpen('trash-card')`). Mã mới nhảy vào khung Cài đặt nào thì gọi `_setFoldOpen` khung đó.
- Thử máy giả lập 18/18: CT / thủ quỹ / kế toán (điện thoại + máy tính) — gập sẵn, mở / đóng, xoá / thêm người trong khung mở vẫn chạy, tải lại nhớ khung mở, không lỗi trang. Không đổi dữ liệu / luật.

## v184 (26/12/2026) — phiếu từ Thiết bị có Chia nhỏ / Xin thêm như phiếu thường
D: "Phiếu được xuất từ thiết bị sang lại ko có nút chia nhỏ lệnh duyệt từng phần và nút xin duyệt thêm như các phiếu đề xuất thông thường. Thiết kế sao cho các phiếu y như nhau. Cái này mình nói 1 lần rồi" (lần trước = v179).
- Dò trên dữ liệu thật (gói mã hoá `xuat-so-quy`, nay kèm `tbRecv` = số máy đã nhận hàng theo mã phiếu, chỉ đếm): mấy phiếu mua máy, TB GĐ mới duyệt một phần (hoặc còn chờ duyệt) mà đã bấm 📦 Đã nhận hàng → `_partCan` = false (khoá sau nhận hàng) → không có ➕ Xin thêm, không có ✂️.
- Sửa: bỏ khoá đó trong `_partCan`; `_tbBuyT` dùng `_pTotal` khi có `parts`. Từ chối / xoá phiếu đã nhận hàng vẫn chặn như v145.
- ✂️ Chia nhỏ phần còn lại (`_splitRest`): phiếu xin cả, GĐ đã duyệt một phần, chưa chia, phần còn lại chưa đóng, không còn `askMore` đang chờ → `parts = [đã duyệt, (lần 2 nếu nhập)]`; `_splitNew` giữ đúng điều kiện v179.
- Hộp ➕ Tiền thuê kỳ / Tiền thuê kỳ cả lô: ô "✂️ Xin trước một phần" (`_tbPartBox('tba'|'tbla')`).
- Thử máy giả lập (dữ liệu thật + máy giả đã nhận hàng; vai TQ có vai thêm Kế toán, GĐ, KT): 20/20 — ➕ / ✂️ hiện đúng trên phiếu mua đã nhận hàng, chia nhỏ ghi đúng `parts` qua luật thật, GĐ mở duyệt điền sẵn đúng phần đang xin, tiền thuê kỳ (một máy, cả lô) lần 1 lên máy chủ đúng, kế toán không lập phiếu không thấy nút, không lỗi trang.

## v183 (26/12/2026) — đổi chữ "Công nợ" thành "TK treo"

D: "đổi thanh tk treo đi" (sau khi đã tạo TK "Tiền mặt · TK treo" trên dữ liệu thật bằng tác vụ `them-tk-treo`).

- Tổng quan: "📌 Công nợ treo phải đòi" → "📌 Tiền trong TK treo"; dòng "Đòi được công nợ (chuyển từ TK Công nợ)" → "Chuyển với TK treo (đòi được / treo thêm)".
- Ô chọn tài khoản: "(treo công nợ — không cộng số dư)" → "(📌 treo — không cộng số dư)". Cài đặt → Tài khoản: nhãn "📌 treo — không cộng số dư", nút 📌, hộp xác nhận và thông báo dùng chữ "TK treo". Sổ quỹ: chú thích ô số dư "TK treo — không cộng số dư".
- `_autoCongNo` tạo tên "TK treo" và nhận cả TK sẵn có tên "TK treo" hoặc "Công nợ" (dữ liệu thật đã có cờ `meta/congNoSeeded` nên không tự tạo nữa).
- Chỉ đổi chữ. Không đổi phép tính, dữ liệu hay luật.
- Kiểm tra: 2 khối script 0 lỗi, `node --check sw-pva379.js`, grep Gia Bình = 0. Máy giả với dữ liệu thật + TK treo, ghi thu 5tr vào TK treo rồi chuyển 2tr về TPBank (Trang): TK treo 3tr, Tiền mặt đang còn tăng đúng 2tr, nhóm Tiền mặt 4 TK, có nhãn mới, không còn chữ cũ, ô chọn và Cài đặt đúng, không tự tạo "Công nợ", không lỗi trang. Đạt 10/10.

## v181 (26/12/2026) — tài khoản treo công nợ

D: "thêm cho mình trong các tk quỹ tiền mặt của Trang 1 tài khoản tên là công nợ. Mục đích là treo các khoản bên đối tác đã hạch toán nhưng cần đi đòi. Tk này không cộng vào số dư. Bg đòi được ở tk nào thủ quỹ sẽ chuyển giữa các tk như các tk khác".

- Cờ `nb:true` trên `pva379/meta/accounts/<mã>` (`_acctNb(k)`); `_loadAccounts` nạp cờ, ô chọn tài khoản ghi thêm "(treo công nợ — không cộng số dư)". Luật `meta/accounts` cho CT / GĐ ghi cả nhánh, không giới hạn ô con → không đổi luật.
- `cashTotals`: `congNo` = tổng `byAcct` của TK `nb`; `tienTrongTk` trừ `congNo` (Còn được tiêu theo đó). Lần chuyển có một đầu là TK `nb` ghi vào dòng `byRow.congNo` thay vì `xfer`. Trả về `congNo`.
- Tổng quan: bảng bỏ TK `nb` (khoá `keys`, `gsum`, `bankCell`, cột chỉ nhóm có TK thường); thêm dòng "Đòi được công nợ (chuyển từ TK Công nợ)"; ô Tiền mặt đang còn bỏ TK `nb`; dòng "📌 Công nợ treo phải đòi" (có TK `nb` mới hiện).
- Sổ quỹ: tổng nhóm bỏ TK `nb`; ô TK `nb` có nhãn "📌 treo — không cộng số dư"; danh sách chung không cộng dòng TK `nb` vào số dư luỹ kế (hiện "—"); chọn đúng TK đó thì có số dư riêng.
- Biểu đồ số dư: xuất phát `_cashOpenTotal(true)`; khoản ghi vào TK `nb` bỏ qua; chuyển TK `nb` → TK thường = tiền vào, ngược lại = tiền ra; lần chuyển phiếu từ TK `nb` (chi bù trừ) bỏ qua.
- Thu vào TK `nb` vẫn tính là THU (tab Thu, theo công trình, Báo cáo) — đúng ý "đã hạch toán". Chi phiếu từ TK `nb` (bù trừ công nợ) vẫn là ĐÃ CHI, không đổi Tiền trong tài khoản.
- `_acctDefault()` bỏ TK `nb` (tiền nộp lại tạm ứng, lần chuyển chưa ghi TK không bao giờ rơi vào Công nợ).
- `_autoCongNo()` (gọi đầu `_autoSeedAccounts`): máy CT, đã có danh sách tài khoản, chưa có cờ `meta/congNoSeeded`, chưa có TK `nb` → transaction cờ rồi tạo `meta/accounts/congno` = {name:'Công nợ', group: nhóm Tiền mặt, order: cuối nhóm, nb:true}; nhóm Tiền mặt đã có TK tên "Công nợ" thì chỉ bật cờ. CT xoá / bỏ cờ sau đó thì không tự tạo lại.
- Cài đặt → Tài khoản: nút 📌 (CT / GĐ, `toggleAccountNb`) bật / tắt cờ, có hỏi lại; tên TK có nhãn "📌 treo công nợ, không cộng số dư".
- Không áp dụng cho kế toán NH / người chỉ xem sổ quỹ: TK Công nợ ở nhóm Tiền mặt (biểu tượng 💵) nên đã bị ẩn với họ.
- Kiểm: máy chủ Firebase giả (luật thật, dữ liệu giả) + app thật trên Chromium 25/25 — CT mở app tự tạo TK; đầu kỳ 100tr + thu thật 50tr + thu treo 30tr + đòi được 10tr → Tiền trong TK 160tr, Công nợ 20tr, Còn được tiêu 160tr, tổng thu 80tr; Tổng quan / Sổ quỹ / biểu đồ / Cài đặt đúng; thủ quỹ ghi chuyển 5tr từ Công nợ qua hộp chuyển tiền thật được máy chủ nhận → 165tr / 15tr. Xoá TK Công nợ rồi mở lại không tự tạo lại.
- 24/12: tác vụ `xem-vai-pva379.yml` thêm vai thêm (`role2`) vào kết quả mã hoá (D hỏi vì sao Phúc không vào được Đề xuất: Phúc là P.KH thuần — đúng v92).

**26/12 sau khi phát hành:** D đổi tên tài khoản treo thành **"TK treo"** ("thêm 1 tài khoản vào loạt tk tiền mặt của trang, hiện đang có 3 tk giờ tăng lên 4. đặt tên là tk treo, tiền trong tk này ko tính vào số dư"). Đến 15:58 máy CT chưa tự tạo "Công nợ", nên đã tạo thẳng bằng tác vụ `ra-trung-so-quy.yml`, lệnh `them-tk-treo`: `meta/accounts/tktreo` = `{name:"TK treo", group:"Tiền mặt", order:251, nb:true}`, đồng thời đặt `meta/congNoSeeded` để `_autoCongNo` không tạo thêm. Đã thử trên máy giả với dữ liệu thật: nhóm Tiền mặt có 4 tài khoản, Tiền mặt đang còn không đổi, thủ quỹ chọn được TK treo, tài khoản mặc định vẫn là TPBank (Trang). Nhật ký lần chạy đã xoá. Các nhãn trong app vẫn ghi "Công nợ treo phải đòi" và "Đòi được công nợ (chuyển từ TK Công nợ)": chưa đổi.

## v180 (23/12/2026) — lập phiếu tương tự

D hỏi: "nếu có 1 phiếu giống với phiếu cũ mà các bạn muốn đề xuất lại và chỉnh sửa nội dung ít trong phiếu đó thì làm thế nào?". Rà mã: app không có nút chép phiếu — phiếu cũ chưa duyệt thì người lập sửa thẳng (v100), cùng việc cần thêm tiền thì ➕ Xin thêm / ⚖️ Cân đối, còn việc mới giống phiếu cũ thì phải gõ lại hết. Gửi D 3 ảnh mẫu (dữ liệu giả); D chọn để nút trong ⋯.

- ⋯ trên thẻ phiếu có "📄 Lập phiếu tương tự" (`_dupCan`): mọi phiếu Đề xuất và P.KH, trừ phiếu Lương và phiếu tự lập từ mục gốc (`tbPay`, `tbBuy`, `blFee`, `blDep`, `tbLot` — lập ở Thiết bị / Bảo lãnh), trừ chế độ xem như người khác (`_viewAs`), P.KH thuần không chép phiếu kế toán, phiếu P.KH chỉ người lập được P.KH (`_khCanSee`). Hàng nút của kế toán / người khác (nhánh `else` của `renderApproveRow`) giờ có ⋯ khi `_dupCan`.
- `dupProposal`: form đang có nội dung chưa gửi thì hỏi trước; `_addFormClear` (xoá như sau khi gửi, bỏ mọi liên kết đang chờ: bảo lãnh, máy, kế hoạch vật tư, chi bù chốt sổ, báo sửa) rồi điền: hộ cho ai, công trình (còn trong danh sách mới chọn), người nhận, TK nhận (`_paySet`), loại chi phí + thuế, khế ước (tranovay / nhlaiphi, còn trong danh sách), tạm ứng (sổ `advUid` còn trong `ktDir` → `_ktSelAdv`, không thì chép tên + chức vụ gõ tay — lúc gửi v176 vẫn hỏi nếu trùng tên người có sổ), máy sửa chữa (`tbId` còn trong sổ → `_pendingTbLink`), nội dung, số tiền (`p.amount` = số đề xuất / dự kiến), ghi chú = "📄 Lập lại từ phiếu ngày dd/mm/yyyy (số tiền)" + ghi chú cũ. Người đề xuất = người đang lập (form tự đặt). Không chép: ảnh, duyệt, chuyển tiền, hỏi đáp, chia lần, hợp đồng / đợt, mức gấp.
- Ô đã chép có lớp `dup-copied` (nền vàng). Bộ nghe `input` / `change` toàn trang gỡ lớp khi người dùng gõ / chọn lại (gồm ô chọn có hộp tìm `_cbxOpen` bắn `change`).
- Khung xanh (`_dupBanner`): ngày, nội dung, số tiền, tình trạng phiếu cũ; phiếu cũ CHƯA DUYỆT thì dòng đỏ nhắc sửa thẳng phiếu cũ; nút "✕ Bỏ chép, lập phiếu trống" (`dupCancel`).
- Chống chi trùng (`_dupSameOk`): lúc gửi, nội dung (so không phân biệt hoa / khoảng trắng) + số tiền + số TK nhận y hệt phiếu cũ → hỏi "GIỐNG HỆT… Vẫn gửi?". Gửi xong / đóng hộp P.KH / mở ➕ P.KH mới thì hết chế độ chép (`_dupReset`).
- P.KH (`_dupKh`): mở hộp P.KH (`openKhModal`) rồi điền tương tự (loại Tạm ứng chỉ khi sổ còn).
- Không thêm trường, không đổi luật: dòng "Lập lại từ phiếu…" nằm trong ô ghi chú, người lập xoá được. Muốn khoá cứng phải thêm trường + luật (file luật đang sát trần 254,9 KB).
- Kiểm: form thật + mã thật trên Chromium 38/38 (chép đủ ô, ghi chú, không chép ảnh / gấp / chia lần, nền vàng và hết vàng khi sửa, hỏi khi y hệt, bỏ chép, form đang gõ dở hỏi trước, phiếu cũ chưa duyệt, tạm ứng có sổ / gõ tay, khế ước, máy sửa chữa, phiếu không được chép, P.KH mở / đóng); hàng nút + menu ⋯ theo 5 vai 12/12.

## v179 (21/12/2026) — chia nhỏ phiếu lập từ Thiết bị

D hỏi: "các phiếu được đề xuất từ phần thiết bị sang ko có phần chia nhỏ như các phiếu đề xuất?". Rà mã: đúng — ô "✂️ Xin trước một phần" (v150) chỉ có ở form Đề xuất. Phiếu mua máy, TB lập bằng form riêng (`saveTbBuyReq`); phiếu cọc / tiền thuê kỳ máy đi thuê do app tự lập (`_tbProposal`) — cả hai không có chỗ chia. Phiếu sửa chữa máy mở form Đề xuất nên đã có.

- Form "🛒 Đề xuất mua mới": thêm nút ✂️ dưới TỔNG PHIẾU → ô "Lần 1 xin trước" (`tbq-part-wrap` / `tbq-part1`, gợi ý `tbq-part-hint` cập nhật cùng `_tbqSum`). Lưu: lần 1 phải nhỏ hơn tổng; có lần 1 thì ghi `parts:[{amt, ts, by, byName}]`, `amount` vẫn = tổng (dự kiến); hộp xác nhận và thông báo ghi "lần 1 xin … / dự kiến …". Để trống / bấm lại nút = xin cả như cũ.
- Thẻ phiếu: nút "✂️ Chia nhỏ" (`partSplit`) khi `_splitCan(p)`: `status pending`, chưa có `parts`, chưa CT / GĐ duyệt số nào, chưa chuyển đồng nào, số tiền > 1 và `_partCan(p)` (người lập đúng `createdByUid` hoặc CT / GĐ; trừ phiếu lương, P.KH, đã từ chối / chốt số). Hàng nút của kế toán / người lập có nút thẳng; CT / GĐ / thủ quỹ thấy trong ⋯. Bấm → hỏi lần 1 (nhận phép cộng, `amtVal`) → ghi `parts[0]`, nhật ký sửa, báo CT + GĐ. Sau đó đi đúng đường v150 (➕ Xin thêm, Không duyệt phần còn lại…).
- Không đổi luật: `parts/$i` mới đã cho người lập hoặc CT / GĐ với `by` = mình, `amt > 0`.
- Kiểm: khung vm 22/22 (ai thấy nút, đã duyệt / đã chuyển / đã chia / lương / P.KH / người ngoài không chia, lần 1 ≥ tổng / số sai / Huỷ không đổi gì, phép cộng); form mua máy trên Chromium 16/16 (ẩn mặc định, bấm hiện, chấm nghìn, gợi ý còn lại, tổng giảm dưới lần 1 báo đỏ + chặn lưu, lưu ra `parts[0]`, bỏ chia / để trống = xin cả).

## v178 (19/12/2026) — chặn trình duyệt tự điền chữ vào ô tìm kiếm

D gửi ảnh máy tính (app cài từ Chrome, v177): trang Đề xuất "Chưa có đề xuất nào" dù ô Tất cả = 362 phiếu; ô tìm kiếm nền xanh nhạt chứa "cái này làm rồi, trả 1 phần rồi sao làm lại"; cửa sổ app có biểu tượng 🔑 của trình quản lý mật khẩu. D: "hay bị lỗi dừng ở đây. không load được".

- Nguyên nhân: không phải lỗi tải. Chrome tự điền một "tên đăng nhập" đã lưu (chữ trên) vào ô tìm kiếm dù có `autocomplete="off"` → `renderProposals` lọc theo chữ đó → rỗng. v100 chỉ xoá khi chữ trùng email đăng nhập nên không bắt được.
- Sửa: mọi ô `input` có placeholder bắt đầu "🔍" (13 ô) chỉ giữ chữ người dùng thật sự nhập — `_typed` bật khi keydown / paste / drop / cut / compositionstart, hoặc InputEvent loại gõ (insertText, insertComposition…, delete…, insertFromPaste…); chữ trùng một mục datalist hoặc trùng `defaultValue` (ô do app vẽ lại kèm chữ cũ) cũng giữ. Còn lại là chữ trình duyệt điền → xoá, gọi lại `oninput` của ô để vẽ lại. Chạy ở: đầu `renderProposals`, bộ nghe `input` (bắt trước hàm của ô), và `_srchSweep` sau mỗi lần bấm (Chrome chỉ lộ chữ tự điền sau thao tác đầu tiên của người dùng).
- Tìm không ra phiếu: hiện "Không có phiếu nào khớp ô tìm kiếm “…”" + nút "✕ Xoá tìm kiếm" (`_srchClear`).
- `tb-q`, `apv-q` thêm `autocomplete="off"` (bỏ gợi ý lịch sử của trình duyệt — chọn mục lịch sử không qua bàn phím sẽ bị coi là tự điền). `salNameStatsJump` đặt chữ vào `sal-sn-search` thì đánh dấu `_typed`.
- Kiểm trên Chromium thật: đoạn chặn 13/13 (tự điền có / không sự kiện, gõ tay, dán, bộ gõ, datalist, chữ vẽ sẵn, ô không phải tìm kiếm không bị đụng); danh sách phiếu 8/8 (tự điền rồi vẽ lại vẫn đủ phiếu, chữ tìm hiện an toàn, nút xoá tìm kiếm).
- Gốc ở máy D: trong trình quản lý mật khẩu của Chrome có một mục cho trang này với tên đăng nhập là câu trên — xoá mục đó thì Chrome thôi điền. Chưa xác minh trên máy D.

## v177 (19/12/2026) — thông báo khi từ chối phiếu

D hỏi ai nhận thông báo phiếu; rà mã thấy từ chối phiếu không gửi thông báo cho ai. D: "Thêm báo từ chối".

- `rejectBy`: sau khi lưu, gửi "✕ CT từ chối phiếu" / "✕ GĐ từ chối phiếu", nội dung = mô tả — số tiền · Lý do (nếu có, gộp khoảng trắng, tối đa 150 ký tự). Người nhận: kênh `dung`, `hien`, `thuquy` (tự bỏ kênh người bấm) + người lập theo tên (`_ownerNames`: `person`, phiếu lương lấy `createdBy`).
- `undoRejectBy`: gửi "↩ … bỏ từ chối phiếu — phiếu được xử lý lại", cùng người nhận.
- Áp dụng phiếu chi, P.KH, Lương và NC (cùng hàm). Bấm Huỷ ở hộp lý do thì không gửi.
- Không đổi dữ liệu, không đổi luật. Kiểm: chạy riêng 2 hàm với dữ liệu giả, 11/11 đúng.
- Còn hở (chưa sửa): hàm máy chủ `push379.js` tìm tên người nhận trong hồ sơ `duyetchi/userRoles` trước, không có mới đến `pva379/userRoles` — ai đổi tên trong PVA-379 mà hồ sơ Duyệt Chi cũ còn tên cũ có thể không nhận thông báo theo tên.

## v176 (18/12/2026) — chặn lỗi gõ tay tên người có sổ thu chi trên phiếu tạm ứng

D đồng ý đề xuất: "tên gõ tay trùng đúng tên một người có sổ thì app tự chọn sổ người đó, hoặc hỏi lại trước khi gửi". Nguyên nhân 2 phiếu lọt (mục sửa dữ liệu bên dưới): người đề xuất hộ chọn tên từ gợi ý của ô gõ tay (danh sách tên đã dùng) thay vì ô "người có sổ".

- `_ktNameUid(name, loose)`: mã người có sổ trùng tên, chỉ trả khi đúng 1 người. `loose=false` so có dấu (chữ thường, gộp dấu cách); `loose=true` so không dấu bằng `_advKey`.
- Form lập phiếu, ô `inp-adv-person` `onchange` → `_ktAdvAutoMatch()`: chưa chọn sổ, ô chưa khoá, trùng đúng có dấu → `_ktSelAdv(u)` chọn sổ (điền tên chuẩn, khoá ô), gợi ý "app đã tự chọn sổ…". Dùng `onchange` (rời ô / chọn gợi ý), KHÔNG dùng `oninput` để không chọn nhầm khi đang gõ dở tên ngắn hơn.
- Người lập chọn lại dòng "— Không phải người có sổ —" (`_ktAdvPick` không quiet, u rỗng) → `_ktAdvNoAuto=true`, không tự chọn lại; trả `false` sau khi gửi phiếu (khối dọn form).
- `submitProposal`: trước khi đọc `_advName`, phiếu tạm ứng chưa chọn sổ mà `_ktNameUid(tên, true)` có → `_ktAdvAsk` (OK = `_ktSelAdv`, Huỷ = để Sổ tạm ứng cá nhân như cũ).
- `saveEditProposal`: phiếu tạm ứng chưa gắn sổ, CHƯA duyệt (`_frozen`), không P.KH, người sửa là người lập hoặc CT (đúng điều kiện luật `advUid`) → hỏi; OK thì `p.advUid` + `advPerson` = tên chuẩn, ghi vào lịch sử sửa.
- GĐ sửa phiếu người khác không hỏi (luật không cho GĐ ghi `advUid`). Phiếu đã duyệt không hỏi (luật khoá) → lọt thì phải gắn bằng tác vụ như 18/12.
- Không đổi luật, không đổi dữ liệu cũ.
- Thử (`v176.js` máy giả lập, 18/18 đạt): tự chọn khi gõ đúng; gõ không dấu → hỏi OK / Huỷ; bỏ chọn → không tự chọn lại, gửi vẫn hỏi, gửi xong lại tự chọn; tên trùng 2 người → không hỏi; người ngoài → như cũ; sửa phiếu của mình chưa duyệt → hỏi, máy chủ nhận; GĐ sửa phiếu người khác → không hỏi, lưu được; phiếu đã duyệt → không hỏi; phiếu không phải tạm ứng → không hỏi; thẻ hiện 📒 / ⌨️ đúng; không lỗi JS. `smoke50` / `smoke49b` cũ sai ở bước kế toán gửi phiếu trên CẢ v175 (thiếu ô "đề xuất hộ cho ai" bắt buộc từ v155) — không do v176; mục "gõ tay trùng tên → KHÔNG gắn sổ" của smoke50 là hành vi cũ, v176 đổi có chủ đích.

## Sửa dữ liệu 18/12/2026 — gắn 2 phiếu tạm ứng gõ tên tay vào đúng sổ thu chi

D (kèm ảnh Cân đối → Tạm ứng có 2 dòng "— CB CT"): "có 2 khoản này đang ko nhập vào sổ đúng tên, sửa cho mình khoản này".
- 2 phiếu tạm ứng (10/12 và 16/12) do người đề xuất hộ gõ tên tay đúng tên 2 CB CT có sổ, không chọn ô "người có sổ" → không có `advUid` → nằm ở Sổ tạm ứng cá nhân.
- Làm bằng tác vụ tạm `gan-so-thu-chi-pva379` (đã gỡ khỏi nhánh, nhật ký 2 lần chạy đã xoá): bước xem (chỉ đọc, kết quả mã hoá) → đúng 2 phiếu, chưa kê chi / nộp lại, sổ chưa chốt; bước ghi = y như app làm khi chọn người có sổ: `proposals/<pid>/advUid` + `kt/<uid>/ung/<pid>_1` (ts = lúc chuyển, `by` = "Gắn sổ bổ sung 18/12"). Đọc lại khớp 2/2.
- Hệ quả: 2 phiếu ra khỏi Sổ tạm ứng cá nhân; Cân đối tính ĐÃ CHI cho công trình (như mọi phiếu ứng vào sổ thu chi); sổ thu chi 2 người có thêm dòng nhận ứng.
- Muốn gỡ: xoá `advUid` trên 2 phiếu + 2 dòng `ung` có `by` "Gắn sổ bổ sung 18/12".
- Tác vụ đã thử trên máy giả lập 7 trường hợp (đủ điều kiện, đã kê chi, sổ đã chốt, tên lạ, chuyển từ vay, không phải tạm ứng, đã gắn sẵn; chạy lại không ghi trùng).

## v175 (18/12/2026) — biểu tượng tên người nhận tạm ứng: chọn sổ hay gõ tay

D hỏi (kèm ảnh thẻ phiếu "Quyết ứng cho phí tiền ăn và cp công trường", khoanh 🏢 trước tên Trần Trung Quyết): "đổi cho mình cái biểu tượng khác nhau ở chỗ tự gõ tên vào hay lấy tên người có sẵn sổ".

Bối cảnh: phiếu tạm ứng 10/12 của Quyết gõ tên tay (không chọn ô "người có sổ"), nên không có `advUid` → tiền không vào sổ thu chi của Quyết mà vào Sổ tạm ứng cá nhân. Trên thẻ hai kiểu trông y hệt (🏢 + tên), không ai nhận ra.

- `_payeeAdvHtml(p)` (đặt trước `_makerChip`) thay chỗ `🏢 payee` trong thẻ phiếu (`renderCard`, dòng meta).
  - Phiếu `costType 'tamung'` (không phải lương) có `advPerson`: có `advUid` → `📒 <tên>`; không có → `⌨️ <tên>`. Có `title` giải thích khi rê chuột.
  - Ô `payee` trùng tên người nhận ứng (so bằng `_advKey`) hoặc trống → chỉ hiện ô 📒 / ⌨️. Khác tên → giữ `🏢 payee` và hiện thêm 📒 / ⌨️.
  - Phiếu khác loại: giữ nguyên `🏢 payee`.
- Không dùng ✍️ vì đã dành cho "✍️ TK lập" (v171).
- Gợi ý dưới ô chọn người có sổ (`_ktFillAdvList`) thêm câu nói thẻ phiếu sẽ hiện 📒 / ⌨️.
- Không đổi dữ liệu, không đổi luật, không đổi P.KH (phiếu P.KH tạm ứng luôn có `advUid` → 📒).
- Thử: cú pháp 2 script OK; thử hàm với 7 trường hợp (chọn sổ, gõ tay, gõ tay không có ô người nhận, người nhận khác tên, không phải tạm ứng, tạm ứng không tên, tên có ký tự HTML → được `esc`).

## v174 (18/12/2026) — khoản vay thủ quỹ ghi phải chờ GĐ duyệt
D 18/12: "các khoản nhập vay cá nhân đang ko để Hiền duyệt, nhập là tự nhảy luôn. Các khoản này cũng cần Hiền duyệt nhé".
- **Ai phải chờ**: mọi khoản vay (`cashflow` type `loan`) do người KHÔNG phải CT / GĐ ghi — thực tế là thủ quỹ ghi vay cá nhân / nợ tồn đọng cũ ở tab Vay › Cá nhân (từ v121 thủ quỹ không còn nút bên Ngân hàng; nếu ghi được vay NH thì cũng chờ). GĐ (Hiền) / CT (Dũng) tự ghi thì có hiệu lực ngay như cũ. Vay NH do kế toán NH khai vẫn đi qua `bankReq` (v120), không đổi.
- **Dữ liệu**: lưu kèm `pending:true` (dùng lại trường của trả nợ chờ duyệt v113 — không thêm trường). Duyệt = gỡ `pending` + ghi `okH {by, name, ts}`; ngày khoản vay giữ ngày thủ quỹ nhập.
- **Không tính khi chưa duyệt**: trình nghe `pva379/cashflow` tách khoản vay chờ duyệt ra mảng riêng `cashLoanPend` (`loanPending`), KHÔNG đưa vào `cashflow` → không cộng tài khoản, không vào "Còn nợ vay" / nợ cũ, không có dòng Sổ quỹ, không vào báo cáo, Excel, Google Sheet, nhắc hạn, danh sách khoản vay. Cách này chặn mọi chỗ đang cộng `cashflow` một lần, không phải sửa từng chỗ. Mã mới cần đọc khoản vay chờ duyệt thì đọc `cashLoanPend`.
- **GĐ / CT duyệt**: khung nổi "⏳ Chờ duyệt" ở Cân đối (mọi tab con kể cả Vay) — dòng "💳 Vay mới · <người cho vay>" hoặc "📜 Nợ tồn đọng cũ · …" kèm Cá nhân / Ngân hàng, ngày, TK nhận, lãi suất, hạn, người ghi, nội dung (`_loanPendRow`); nút ✅ Duyệt (`approveLoan`: hỏi lại, gỡ pending, rồi mới đẩy Sheet, báo thủ quỹ) và ✖ Từ chối (`rejectLoan`: hỏi lý do, bỏ vào Thùng rác như xoá khoản, báo thủ quỹ kèm lý do). CT khôi phục từ Thùng rác thì khoản về lại trạng thái chờ duyệt.
- **Số đỏ / chuông**: khoá `lp:<mã>` trong `_todoCashKeys` (tính vào mục Vay — `_cashVayKey`), chuông GĐ / CT mục `loanp_<mã>` bấm vào mở Cân đối › Vay và nháy khung chờ duyệt. Thông báo đẩy lúc thủ quỹ ghi → GĐ + CT (như trả nợ chờ duyệt).
- **Máy thủ quỹ**: tab Vay có khung vàng "⏳ Khoản vay chờ GĐ duyệt (n)" dưới nút thêm (`_loanPendMineHtml`) — ghi rõ chưa cộng TK, đừng ghi lại lần nữa. Thủ quỹ không tự huỷ được khoản đã gửi (luật không cho thủ quỹ xoá khoản sổ quỹ); ghi sai thì nhờ GĐ bấm Từ chối.
- **Giải ngân thẳng**: thủ quỹ không ghi được nữa (khoản giải ngân thẳng ghi ngay "đã chuyển" vào phiếu nên không thể chờ duyệt) — báo "nhờ GĐ ghi". Đường này thủ quỹ vốn không vào được từ v121.
- **Luật** `pva379/cashflow/$id` `.validate`: gộp điều kiện gỡ `pending` của v113 với điều kiện mới — người không phải hien / dung tạo khoản `loan` MỚI thì bắt buộc `pending === true`; `pending` chỉ hien / dung gỡ; `okH` chỉ hien / dung ghi (đã có). Luật gọn 254.470 byte (+98), còn cách trần 254,9 KB khoảng 430 byte.
- Thử trên máy giả lập (`v174.js`, dữ liệu giả: CT, GĐ, thủ quỹ, kế toán NH): 41 phép — thủ quỹ ghi vay cá nhân → chờ, số dư / Còn nợ vay / Sổ quỹ không đổi, khung thủ quỹ; máy chủ chặn thủ quỹ ghi vay không `pending` (cá nhân, NH, nợ cũ), tự gỡ `pending`, tự ghi `okH`, xoá, sửa số tiền; kế toán không ghi vay; khoản thu thường vẫn ghi được; GĐ / CT thấy khung nổi + số đỏ + chuông, thủ quỹ không có nút duyệt; GĐ duyệt → TK +50 tr, Còn nợ vay +50 tr, trả nợ sau đó vẫn chờ duyệt như cũ; nợ cũ bị từ chối → Thùng rác + báo lý do; GĐ / CT tự ghi có hiệu lực ngay; thủ quỹ giải ngân thẳng bị chặn; khôi phục từ Thùng rác về lại chờ duyệt.
- Hồi quy 14 bộ cũ: Cân đối ×2, khung chờ duyệt v170, `gaps` đúng hết (trừ mục số phiên bản); 7 bộ cũ (v32–v126: giải ngân thẳng, kế toán NH, tab Vay v110, số đỏ v114, trả nợ mồ côi) sai GIỐNG HỆT khi chạy trên bản v173 — lỗi có sẵn của bộ thử, không do v174; 2 bộ cho thủ quỹ ghi vay (`smoke8`, `flow2`) thêm bước GĐ duyệt thì kết quả giống bản v173.

## v173 (18/12/2026) — lệnh điều chuyển thiết bị 3 bước (+ TC CT tc16)
D 18/12: "cho tất cả cán bộ có sổ thu chi, kế toán đều xem và điều chuyển tất cả các thiết bị được nhưng sau đó KT phải xác nhận và sau cùng phải được GĐ duyệt thì lệnh mới hoàn thành."
- **Ai lập lệnh**: kế toán (vai hoặc vai thêm), kỹ thuật (CB CT, trong app TC CT), P.KH thuần, và MỌI người có sổ thu chi (có tên trong `pva379/ktDir` — kể cả "cán bộ khác" `ktKind khac`). Người có sổ mà không phải kỹ thuật / P.KH / kế toán CHỈ có nút điều chuyển (không tình trạng, kết thúc, báo sửa). Người không có sổ: không có nút, máy chủ cũng không nhận. Kiểm trong app: `_tbHasBook()`, `_tbMover()`; ktDir tải xong thì trang Thiết bị vẽ lại.
- **Mọi máy**: cả khối văn phòng (trước v173 kế toán làm thẳng một mình), máy đang cho thuê (nút "🚚 Thu hồi", duyệt xong bỏ bên thuê `rentTo` như cũ), máy đi thuê.
- **3 bước** trên chính nhánh `pva379/tb/act` (kind `move`, KHÔNG thêm nhánh): (1) người lập — `side 'cb'` (kỹ thuật / P.KH / người có sổ) hoặc `side 'kt'` (kế toán: coi như đã qua bước kế toán); (2) kế toán xác nhận → ghi `ktOk {by, byName, ts}` (`tbMvOk`; kế toán KHÔNG xác nhận lệnh do chính mình lập — luật + app); (3) GĐ / CT duyệt (`tbActOk` → `_tbActApply`: chỉ `_isApprover()` và chỉ khi `_tbMvGd(a)`) thì app ghi `tb/items` (dựng bằng `_tbBuildMove` như cũ, lịch sử ghi đủ tên người lập + KT xác nhận + người duyệt, ngày theo ô "Ngày" lúc lập `a.date`, người phụ trách mới `a.keeper`) rồi xoá lệnh. `_tbMvKt(a)` = chờ kế toán, `_tbMvGd(a)` = chờ GĐ.
- **Từ chối / huỷ**: kế toán từ chối ở bước 1; GĐ / CT từ chối ở cả 2 bước (`tbActRej`, có lý do); người lập thấy "bị từ chối" rồi gỡ (`tbActDel`), hoặc tự huỷ lúc chưa duyệt.
- **CT / GĐ tự điều chuyển**: làm thẳng như cũ, không tạo lệnh.
- **Không tự thực hiện**: `_tbActAuto` bỏ qua lệnh điều chuyển; kỹ thuật không còn "Đồng ý" (ok2) / "Từ chối" lệnh điều chuyển kế toán lập (luật chặn, TC CT chỉ hiện trạng thái).
- **Chỗ hiện**: thẻ máy nút đỏ "🔴 Điều chuyển — chờ kế toán xác nhận" / cam "🟠 Điều chuyển — chờ GĐ duyệt" (`_tbActBtnLabel`); khung "Thiết bị chờ bạn xử lý" (`renderTbActBox`): kế toán thấy lệnh chờ mình xác nhận + lệnh mình lập, người lập thấy lệnh của mình; GĐ / CT duyệt ở khung nổi "⏳ Chờ duyệt" đầu trang Thiết bị (`_tbPinHtml`, dòng 🚚 + ✅ Duyệt / ✖ Từ chối). Số đỏ (`_todoTbKeys`): kế toán `act:<mã>:kt`, GĐ / CT `act:<mã>:gd`.
- **Thông báo đẩy**: lệnh mới bên kỹ thuật / người có sổ → vai kế toán; kế toán lập hoặc xác nhận xong → GĐ (Hiền). App TC CT không gửi thông báo đẩy (như trước) — lệnh do CB CT lập trong TC CT thì kế toán thấy qua số đỏ / khung chờ, không có chuông.
- **Việc khác giữ bấm hai bên v83**: kết thúc (thanh lý / hỏng / mất), tình trạng, báo sửa chữa, thêm máy — không đổi.
- **Luật `tb/act/$id`**: tạo `side 'cb'` thêm điều kiện `kind 'move'` + có `pva379/ktDir/<mình>` (ktDir chỉ CT / GĐ ghi nên không tự cấp được); kỹ thuật cập nhật việc kế toán bấm trước thêm `kind !== 'move'`; ô mới `ktOk` (chỉ kế toán, ghi một lần, `by` = mình, khác người lập, chỉ lệnh `move` side `cb`), `keeper` (≤ 200 chữ), `date` (YYYY-MM-DD), cả 3 thêm vào danh sách giữ ô ở `.validate`. Cỡ gọn 254,4 KB (mức đã đưa lên được 254,9 KB — CÒN RẤT ÍT CHỖ, thêm luật tiếp phải gọn file trước).
- **Giới hạn đã biết**: kế toán vẫn có quyền ghi `tb/items` trên máy chủ (để sửa máy, thanh lý…), nên "kế toán không tự chuyển máy" mới khoá ở APP, chưa khoá ở máy chủ. Khoá hẳn phải tách luật từng ô của `tb/items` (loc / qty / moves…) — file luật không còn chỗ.
- **TC CT tc16**: nút điều chuyển cho mọi máy chưa kết thúc (kể cả khối VP, "Thu hồi" máy cho thuê); việc khác vẫn chỉ kỹ thuật và chỉ máy công trường; hộp điều chuyển thêm "Ngày chuyển" + "Người phụ trách ở nơi mới"; "Việc tôi đã bấm" ghi đúng bước (chờ kế toán xác nhận / KT … đã xác nhận — chờ GĐ duyệt); lệnh kế toán lập hiện "📒 Kế toán lập — ⏳ chờ GĐ duyệt", không có Đồng ý, không vào khung / số đỏ "chờ anh / chị xác nhận".
- Thử trên máy giả lập (dữ liệu giả, 8 tài khoản: CT, GĐ, 2 kế toán, CB CT, P.KH, người có sổ "khác", thành viên không sổ): 59 phép — CB CT lập trong TC CT (chia 3 / 2, ngày, người phụ trách) → KT xác nhận → GĐ duyệt, lịch sử đủ 3 tên; GĐ không duyệt được khi chưa qua KT; KT không thực hiện được; các lần ghi giả dấu xác nhận bị máy chủ từ chối; người có sổ điều chuyển xe VP → GĐ từ chối → gỡ; thành viên không sổ không có nút, máy chủ chặn; KT lập đi thẳng chờ GĐ, kỹ thuật không đồng ý hộ, máy kế toán không tự làm, CT duyệt; KT không tự xác nhận lệnh mình lập; P.KH thu hồi máy cho thuê; việc khác vẫn bấm hai bên (kế toán bấm tình trạng → kỹ thuật đồng ý trong TC CT → máy kế toán tự làm; kỹ thuật từ chối thanh lý); GĐ tự chuyển xong luôn; khung "⏳ Chờ duyệt" của GĐ xem ở bề ngang 420 điểm. Chạy lại bộ v172 / v171 / v170 / v169 / v168 và các bài thiết bị cũ: chỉ sai mục số phiên bản và các mục dùng điều chuyển kiểu bấm hai bên cũ (đúng thiết kế mới); bài số đỏ thiết bị đổi sang việc tình trạng thì đúng hết. CHƯA thử trên điện thoại thật.

## v172 (16/12/2026) — nút "⚖️ Cân đối" cho phiếu GĐ mới duyệt một phần
D: "Các phiếu đề xuất và duyệt cả, không vấn đề gì, như cũ. Những phiếu không duyệt cả thì có 2 trường hợp — đề xuất từng phần duyệt từng phần, hoặc đề xuất cả nhưng chỉ được duyệt 1 phần — thì thêm nút cân đối. GĐ từ chối duyệt thêm thì phiếu hoàn thành; chưa từ chối thì hiện nút cân đối, kế toán vào đề xuất thêm một số tiền, lý do… GĐ duyệt thì số được duyệt là số còn lại và đề xuất thêm."
Bối cảnh: phiếu cọc trước (duyệt 30 / dự kiến 100), cân hàng xong số thật khác dự kiến. Trước v172, số TĂNG thì dùng "➕ Xin thêm" được; số GIẢM thì người lập không có nút nào, GĐ dễ duyệt thừa theo số tự điền, và trả đủ số thật rồi phiếu vẫn treo ở "Chờ duyệt thêm" + tính nợ tiền hàng ảo cho tới khi CT / GĐ bấm "Không duyệt phần còn lại".
- **Khi nào có nút** (`_balState`): phiếu thường (không phải Lương / NC, không phải P.KH), chưa bị từ chối, GĐ đã duyệt > 0, còn phần chưa duyệt và GĐ chưa bấm "Không duyệt phần còn lại". `_balCan` = thêm điều kiện chưa chốt (`settled`) và chưa có đề nghị đang chờ (`settleReq`). `_balMine` = `_balCan` + đúng người lập (`createdByUid`).
- **Chỗ bấm**: hàng nút của thẻ, nút tím "⚖️ Cân đối" cạnh "➕ Xin thêm" (`renderApproveRow`). Người lập là CT / GĐ / thủ quỹ: trong ⋯ (`openCardMenu`). Người khác không có nút và máy chủ cũng không nhận (luật `settleReq` của v144: chỉ người lập hoặc GĐ, `by` = mã đăng nhập của mình).
- **Hộp Cân đối** (`_balOpen`, dùng lại khung `#settle-ov`): dòng dự kiến / GĐ đã duyệt / đã chuyển / còn lại chưa duyệt; hai nút ➕ Tăng thêm / ➖ Giảm bớt (`_balSign`), ô số chênh `#bal-amt` (để trống = đúng bằng phần còn lại), dòng báo trước "GĐ sẽ duyệt: còn lại … ± … = …, tổng phiếu sau cân đối …, thủ quỹ còn chuyển …" (`_balHint`), ô lý do (bắt buộc khi có số chênh). Chặn (`_balErr`): giảm quá dự kiến; tổng sau cân đối nhỏ hơn số đã chuyển; giảm hết phần còn lại (việc đó là của GĐ: "Không duyệt phần còn lại").
- **Dữ liệu**: `saveBal` ghi `settleReq = {amt, reason, by, byName, ts}` với `amt` = TỔNG phiếu sau cân đối (dự kiến ± số chênh) — đúng cấu trúc v144, KHÔNG thêm trường, KHÔNG đổi luật. Số dự kiến `amount` trên phiếu không đổi.
- **GĐ duyệt** (`approveSettle`): khung vàng trên thẻ ghi "Đề nghị cân đối — còn lại X ± Y → GĐ duyệt thêm Z · tổng phiếu … · đã chuyển … → còn phải chuyển …" + lý do (`_balReqText`), nút "✅ Duyệt <Z>" / "✖ Từ chối". Đồng ý → thêm một lần duyệt = Z vào `approvedHHistory` (`settle:true`), `approvedHAmount` = tổng mới, ghi `settled`, gỡ `settleReq`; mục gốc (thiết bị / bảo lãnh…) đổi theo như v144 (`_srcEditUp`). GĐ bấm nút duyệt thường (`approveBy`) trên phiếu đang có đề nghị cân đối cũng đi vào đúng chỗ này, không mở hộp duyệt số cũ. Hộp duyệt đang mở mà đề nghị cân đối vừa tới → hộp tự đóng, báo chưa duyệt (`_aaRecheck`; `_propFp` thêm số đề nghị).
- **Số đỏ / chuông GĐ**: phiếu có đề nghị cân đối tính là việc chờ GĐ (`_navPendingIds`, `_navPendingKeys` — mã theo giờ gửi nên đề nghị mới lại hiện).
- **GĐ từ chối**: "✖ Từ chối" đề nghị → người lập gửi lại được. GĐ / CT bấm "Không duyệt phần còn lại" (`rejectRemain`) → gỡ luôn đề nghị đang chờ, phiếu hoàn thành ở số đã duyệt, hết nút Cân đối.
- **Sau khi GĐ duyệt cân đối**: thủ quỹ chuyển nốt (hộp chuyển tự điền đúng số còn lại) → phiếu đóng ở số thật; không còn ở "Chờ duyệt thêm", không còn nợ tiền hàng ảo; hết nút Cân đối / Xin thêm. GĐ hoàn tác lần duyệt đó thì phiếu trở về như trước, cân đối lại được.
- **Giữ nguyên**: phiếu GĐ duyệt CẢ → "⚖️ Chốt số thực tế" v144 như cũ (chữ, điều kiện không đổi). "➕ Xin thêm" v150 không bỏ: phiếu xin từng lần dùng ➕ cho lần kế, ⚖️ cho lần cuối khi đã có số thật. Dòng "Còn … chưa xin" trên thẻ nhắc thêm "hoặc ⚖️ Cân đối khi đã có số thực tế".
- Thử trên máy giả lập (dữ liệu giả, 5 tài khoản: CT, GĐ, thủ quỹ, 2 kế toán): bộ cân đối 43 + 9 phép — xin cả tăng / giảm, xin từng lần tăng / giảm, để trống số chênh, các chỗ chặn, kế toán khác / thủ quỹ không có nút và máy chủ từ chối, GĐ từ chối rồi gửi lại, GĐ không duyệt phần còn lại lúc đang có đề nghị, hộp duyệt đang mở, GĐ hoàn tác, phiếu duyệt cả vẫn chốt số kiểu cũ, phiếu lương / P.KH không có nút, CT là người lập, người lập tự huỷ đề nghị, CT đóng phần còn lại lúc đang có đề nghị; chạy lại bộ v171 (51 + 18), v170 (42), v169 (39), bộ xin thêm và bộ cân hàng cho kết quả như trên v171. Xem thẻ và hộp ở bề ngang 390 điểm. CHƯA thử trên điện thoại thật.

## v171 (16/12/2026) — rà soát bảo mật đợt 11 (D "làm đợt 5"): chống chuyển tiền nhầm tài khoản
Bảy việc, app + luật cùng một lần đưa lên. Mục tiêu chung: người duyệt và thủ quỹ luôn nhìn thấy AI thật sự lập phiếu và TIỀN VỀ ĐÂU, và lần duyệt chỉ có giá trị với đúng nội dung đã nhìn.
- **Tài khoản thật đã lập phiếu** (`_makerOf`, `_makerChip`, `_uidMails`, `_mkFetch`): ô người đề xuất (`person`) là chữ tự chọn; `createdByUid` thì máy chủ khoá theo mã đăng nhập. Máy CT / GĐ tra `createdByUid` trong danh sách tài khoản → thẻ phiếu thêm "✍️ TK lập: <tên>" khi tên tài khoản KHÁC người đề xuất; hai tài khoản trùng tên thì hiện kèm email (email luật khoá theo đăng nhập, tên thì người dùng tự đặt được). Tài khoản tạo sau lúc nạp danh sách được hỏi riêng 1 lần. Chỉ CT / GĐ thấy (luật `userRoles` không cho vai khác đọc danh sách) — thủ quỹ, nhân viên không có dòng này.
- **Tự điền tài khoản nhận chỉ từ phiếu ĐÃ CHI** (`_payeeAutoAcct` → `_payLast(…, paid=true)`): phiếu chưa chuyển tiền không còn là nguồn tự điền. Dòng gợi ý ghi "lần ĐÃ CHI gần nhất".
- **Nhãn theo SỐ TÀI KHOẢN** (`_payIndex`, `_payFlags`, `_payFlagsHtml`, `_payCore`): trên thẻ (người duyệt, thủ quỹ), trong hộp duyệt, hộp chuyển tiền, hộp QR — "⚠️ khác TK lần trước" (so theo tên đơn vị đã bỏ chữ Công ty / Cty / TNHH / CP… và dấu cách), "🆕 TK chưa từng chi" (số tài khoản chưa có lần chuyển nào qua app — lần đầu trả cho đơn vị mới LUÔN có nhãn này, đúng ý), "⚠️ TK này từng chi cho <đơn vị khác>". Form lập / sửa phiếu có dòng nhắc tương ứng (`_payHint`).
- **Hộp duyệt** (`#aa-info`, `_aaInfoHtml`): hiện nội dung, người đề xuất, TK lập (+ email khi khác tên), người nhận, ngân hàng, số tài khoản và các nhãn trên. Lúc mở hộp app nhớ "dấu nội dung" (`_propFp`: nội dung, ghi chú, số tiền, người đề xuất, công trình, người nhận, ngân hàng, số tài khoản, hộ cho ai, số đang xin); nội dung đổi trong lúc hộp đang mở → hộp tự vẽ lại kèm dòng đỏ, 2,5 giây đầu bấm Xác nhận KHÔNG duyệt (`_aaRecheck`, gọi từ `_mergeAndRender` và `confirmApproveAmount`). Thêm trường nào thuộc "nội dung người duyệt phải thấy" thì thêm vào `_propFp`.
- **Lớp máy chủ cho việc trên**: luật `contentSnapshot/$f` (proposals + khProposals) chỉ nhận bản chụp TRÙNG giá trị trường đó của phiếu trên máy chủ (hoặc rỗng khi phiếu không có trường đó). Máy người duyệt đang giữ nội dung cũ (mất mạng, chậm) → máy chủ từ chối trọn lần duyệt, app báo 🔒 và trở về số liệu máy chủ. Mã mới ghi `contentSnapshot` PHẢI ghi đúng giá trị đang có của phiếu (đổi kèm như `renameSite` vẫn được vì ghi cùng một lần).
- **Trường chữ phải là chữ**: luật các trường chữ của `proposals` / `khProposals` (nội dung, ghi chú, người đề xuất, công trình, người nhận, hộ cho ai, loại chi phí, thuế, hợp đồng, người nhận tạm ứng, chức vụ, ý kiến CT / GĐ, mức gấp, lý do gấp, vai người lập, đơn vị tiền) bắt buộc `isString()`. Phía app: `_propClean` (trong `_mergeAndRender`) đổi trường chữ không phải chữ về chữ NGAY TRONG BỘ NHỚ — không ghi ngược lên máy chủ (mốc so sánh dựng từ bản đã đổi); `renderCard` bọc try / catch — một thẻ lỗi hiện ô báo riêng, ghi "Lỗi gần đây", các thẻ khác vẫn vẽ. Thêm trường chữ mới trên phiếu → thêm vào `_PROP_TXT` và viết luật có `isString()`.
- **Ảnh**: luật `images` / `khImages` từng ảnh chỉ nhận `data:image/…` hoặc địa chỉ Kho ảnh của đúng dự án (`https://firebasestorage.googleapis.com/v0/b/duyetchi-pva379.(firebasestorage.app|appspot.com)/o/…`); giá trị cũ ghi lại y nguyên vẫn được. App: `_imgSrcOk` / `thumbSrc` — địa chỉ khác không nạp, thay bằng hình "ảnh không hợp lệ" (`IMG_BAD`); ảnh phóng to và tải ảnh cũng qua lớp này. Thêm nguồn ảnh mới → sửa CẢ `_imgSrcOk` LẪN 2 luật.
- **Google Sheet**: nhánh mới `pva379/sheetCfg/key` (luật: người đã duyệt trừ CB CT đọc, chỉ CT ghi, 20–64 chữ + số). Máy CT tự tạo khoá lần đầu khi đã có link Apps Script (`_sheetKeyListen`, `_sheetKeyNew`); Cài đặt → Kết nối Google Sheets có dòng trạng thái + "Đổi khoá" (`sheetKeyRenew`). Mọi lệnh gửi qua `_sheetFetch` → `_sheetWire`: ghép khoá vào tham số `k` LÚC GỬI (hộp chờ / địa chỉ đã lưu không chứa khoá) và thêm dấu `'` trước chữ bắt đầu bằng `= + - @` (trừ con số; tham số mã `action` / `id` / `pid` / `ids` chỉ chặn `= + @`). Hai chỗ gửi bằng thẻ `<script>` (dựng lại báo cáo sau khi đẩy tất cả, sổ tạm ứng theo lô) chuyển sang `_sheetFetch`. Mẫu Apps Script (`copyScript`) thêm `var KHOA`, `sach_`, `sachId_`, `sachJ_` và so khoá TRƯỚC mọi việc (kể cả `action=info`), sai khoá trả `khoa`; app thấy `khoa` thì giữ lệnh trong hộp chờ, ghi "Lỗi gần đây", dòng đỏ trong Cài đặt của CT.
  - **Việc của D để phần bảng tính có hiệu lực**: Cài đặt → Kết nối Google Sheets → "📋 Copy code Apps Script" → dán đè trong Apps Script → Triển khai → Quản lý → ✏️ → Phiên bản mới. Chưa làm thì bảng tính vẫn chạy như cũ (mã cũ bỏ qua tham số `k`). Làm SAU khi mọi máy đã lên v171 — máy còn bản cũ không gửi khoá, lệnh của máy đó nằm chờ tới khi máy cập nhật.
- Luật: cỡ gọn 253,3 KB (mức đã từng đưa lên được 254,9 KB). Nhánh `duyetchi` và `cashflow` không đổi.
- Thử trên máy giả lập: luật 76 phép (bản chụp lệch bị từ chối, 16 trường chữ, ảnh, khoá bảng tính theo vai); trình duyệt 51 phép, 4 tài khoản (GĐ, nhân viên, thủ quỹ, CT) gồm cả đường đi thường ngày lập phiếu → duyệt → chuyển; mẫu Apps Script chạy với bảng tính giả 13 phép; chạy lại bộ v170 / v169 / v168 / v167 và 3 bài tấn công cũ. Chưa thử trên điện thoại thật và chưa chạy trên Apps Script thật.

## v170 (15/12/2026) — ô "Nợ tiền hàng", nút nhận hàng ở hàng nút, khung nổi "⏳ Chờ duyệt"
D 15/12: (1) "mục này không đặt là còn nợ hàng được, đây là chưa chuyển đủ tiền nhưng hàng lấy rồi… ok, nợ tiền hàng"; (2) "nút chờ nhận hàng, chỉ để chữ chờ nhận hàng, bấm xong thì thành chữ đã nhận, nằm ngang với nút GĐ duyệt chứ không nằm vào phần nội dung phiếu"; (3) "các mục mới cần duyệt (trừ đề xuất, kế hoạch, lương nhân công), các mục khác như vay, trả nợ, bảo lãnh… khi có đề xuất mới luôn nổi lên phía trên cùng để bấm duyệt cho dễ, duyệt xong thì chạy về đúng mục".
- **Đổi tên**: ô lọc `data-f="recv"` trang Đề xuất ghi "📦 Nợ tiền hàng" (trước là "Còn nợ hàng"); dòng Excel "NỢ TIỀN HÀNG ĐÃ LẤY". Phép tính không đổi (`_recvDebt` = dự kiến − đã chuyển).
- **Nút nhận hàng**: `_recvRowBtn(p)` gắn vào `renderApproveRow` cho mọi vai. Điều kiện hiện như v164 (`_recvNeed`, không `_recvOld`, đã có lần chuyển). Người lập / CT / GĐ: nút bấm "Chờ nhận hàng" → `recvConfirm` (hộp hỏi như cũ) → ô "Đã nhận" (không bấm; bỏ dấu vẫn ở ⋯). Thủ quỹ / kế toán: ô viền đứt "Chờ nhận hàng", không bấm được. Hàng nút của CT / GĐ / thủ quỹ dùng ô gọn (`ab-recv-slim`) để không ép nút duyệt. `_recvChip` trong phần nội dung chỉ còn dòng "📦 Nợ tiền hàng <số>" khi đã nhận mà chưa trả đủ.
- **Khung nổi "⏳ Chờ duyệt"** — chỉ gom việc ĐANG CHỜ MÌNH bấm; bấm xong món đó rời khung, nằm lại đúng mục. Không đổi dữ liệu, không thêm luật; các nút gọi đúng hàm duyệt sẵn có.
  - **Cân đối** `#cash-pin` (ngay dưới thanh tab, hiện ở mọi tab con kể cả Vay; bấm đầu khung thu gọn): `renderCashPin` ← `_cashPinRows`. CT / GĐ: trả nợ / trả lãi chờ duyệt (`approveRepay`), đề nghị ngân hàng (`_bkPendRows` — tách từ `_bkPendHtml`), đề nghị bù (`_buHtml('pend')`), đề nghị sửa / xoá khoản sổ quỹ (`cashEditReqBox` / `cashDelReqBox`), khoản chi tạm ứng chờ duyệt (CT chỉ thấy món chưa bấm ô CT). Thủ quỹ / GĐ: tiền tạm ứng nộp lại chờ xác nhận. Nút 🔍 Xem → `_cbSrc` (khoản sổ quỹ) / `_pinAdvOpen` (mở sổ tạm ứng đúng người). CT / GĐ không còn thấy đề nghị NH và đề nghị bù chờ duyệt lặp ở khung kế toán NH trong tab Vay (`_cashPinOn`); thủ quỹ, kế toán NH thấy như cũ. Vẽ lại ở `renderCashActive` và `updateNavBadges`.
  - **Bảo lãnh**: `_blPinList` — CT / GĐ: BL chờ duyệt, đề nghị sửa; người ghi sổ: chờ xác nhận tiền ký quỹ về / chấm dứt. Thẻ lên khung đầu trang (bất kể ô lọc), ra khỏi nhóm loại; bấm xong về nhóm. Người lập (kế toán) không có khung, thấy như cũ.
  - **Thiết bị**: `_tbPinHtml` đầu `#tb-pending` — phiếu thu tiền thuê chờ GĐ duyệt (`tbThuApprove` / `tbThuReject`), đề nghị xoá máy (`approveDelReq`), phiếu thu đã duyệt chờ xác nhận tiền về (`tbThuDone`). Các khung bấm hai bên / đề nghị sửa / điều chuyển vốn đã ở đầu trang, giữ nguyên.
  - **Vật tư**: đề xuất chờ CT / GĐ xác nhận xếp trước, xác nhận xong về thứ tự ngày cần; vai khác như cũ.
- Thêm loại việc chờ duyệt mới ở Cân đối / Bảo lãnh / Thiết bị → thêm vào đúng hàm khung nổi của mục đó, kẻo CT / GĐ phải đi tìm.
- Thử trên máy giả lập (42 phép thử, 5 tài khoản: người lập, thủ quỹ, GĐ, CT, kế toán): đạt cả; chạy lại bộ v169 / v168 / v167.

## v169 (15/12/2026) — rà soát bảo mật đợt 10 (D "làm đợt 4")

Hai việc, app + luật cùng một lần đưa lên: phiếu đã có chỉ đúng người được ghi; các danh sách dùng chung không ghi đè cả cụm nữa. Trước đó có một lần chỉ viết gọn khoảng trắng trong biểu thức luật của các nhánh ngoài `pva379` (duyetchi, push-subs, push-queue, thietbi, hopdong, congNo — nghĩa không đổi, bớt 3,3 KB).

1. **Phiếu đã có trên máy chủ** (`proposals/$id`, `khProposals/$id`):
   - Luật `.write` thêm một điều kiện: phiếu đã tồn tại thì chỉ người lập (`createdByUid`), CT, GĐ, thủ quỹ, kế toán (vai chính hoặc vai thêm) ghi được; phiếu P.KH: người lập, CT, GĐ, thủ quỹ. Lập phiếu mới như cũ. Các luật theo từng trường (khoá sau duyệt, lần chuyển, trường liên kết…) giữ nguyên.
   - Người khác (tài khoản đã duyệt, đúng phòng như luật cũ) chỉ còn ghi được ba thứ, mỗi thứ có `.write` riêng ở nhánh con: `chat` (thêm câu mới, đúng vai + mã tài khoản như v168), `chatSeen`, và `zaloStatus` (`sent` | `muted`) / `zaloAt` khi tên tài khoản trùng `person` hoặc `createdBy` ghi trên phiếu — dấu "đã gửi Zalo" của người đề xuất khi phiếu do người khác lập hộ.
   - App, trong `pushToFirebase`: `_propCanWrite(id, createdByUid)` (ai được ghi phiếu đó), `_propZaloMine(prev)` (người đề xuất), `_propChatOk(id)` (phần phòng ban của luật hỏi đáp). Máy của người không được ghi phiếu đó KHÔNG gửi trường nào khác lên, không gửi lệnh xoá phiếu đó — gửi kèm là máy chủ từ chối cả lần lưu — và ghi một dòng vào Cài đặt → "🩺 Lỗi gần đây" (`_propSkipNote`).
   - `sendChatMsg`: tài khoản gõ hỏi đáp trên phiếu mà máy chủ không nhận hỏi đáp của mình (phiếu P.KH với người ngoài phòng Kế hoạch) được báo "🔒 … tin CHƯA gửi". Dấu đã xem trên các phiếu đó cũng không gửi nữa — trước đây một lần đánh dấu như vậy làm máy chủ từ chối mọi lần lưu sau của máy đó cho tới khi tải lại trang.
2. **Danh sách dùng chung**:
   - `meta/sites`, `meta/persons`: ghi bằng giao dịch `_metaListTx` + `_listMerge` — lấy bản máy chủ đang có, bỏ dòng mình xoá, đổi dòng mình sửa, thêm dòng mình thêm (so với bản máy mình nhận lần trước, `_metaBase()`), dòng người khác vừa thêm giữ nguyên. `pushToFirebase` chụp phần cần ghi rồi chạy giao dịch SAU khi gửi gói phiếu; `_saveSites` đi cùng đường. Link Apps Script (`meta/sheetUrl`) CT ghi riêng khoá.
   - `renameSite` (đặt lại cả danh sách cùng lúc với đổi tên trên phiếu / sổ quỹ / kế hoạch): đọc bản máy chủ ngay trước khi ghi, khác bản trên máy thì nạp bản mới và dừng, người bấm làm lại.
   - `employees`, `plans`: `saveEmployees` / `savePlans` chỉ ghi dòng khác bản máy chủ đang giữ (`_empSrv`, `_planSrv`, cập nhật trong kênh nghe); không đổi gì thì không gọi máy chủ.
   - `advPeople` vốn ghi từng dòng — không đổi.

Lưu ý khi sửa tiếp:
- Thêm vai được ghi lên phiếu của người khác, hoặc thêm thao tác cho người KHÔNG lập phiếu (kiểu dấu Zalo) → sửa cả `_propCanWrite` / bộ lọc trong `pushToFirebase` lẫn `.write` của `proposals/$id` và `khProposals/$id` (mở riêng một trường thì thêm nhánh con có `.write`). Lệch nhau thì hoặc máy người đó bị 🔒 mọi lần lưu, hoặc thao tác bấm xong không lên máy chủ.
- Mã mới sửa `sites` / `persons`: sửa biến rồi gọi `save()` (hoặc `_saveSites`), KHÔNG ghi thẳng cả mảng lên `meta/sites` / `meta/persons`. Hai chỗ còn ghi cả mảng trong một lần ghi nhiều đường: `renameSite` (đã đối chiếu trước) và `_nameSyncRun` của CT.
- `_metaListTx` phải gọi sau khi gói phiếu đã gửi: giao dịch phát sự kiện ngay trên máy, kênh `meta` gọi `_mergeAndRender` dựng lại `proposals` từ bản máy chủ.
- Cỡ gọn file luật sau v169: 252,2 KB (mức đã từng đưa lên được: 254,9 KB).

Thử trên máy giả lập: luật 83 mục (trên luật trước đó chỉ 50 mục đạt) và chạy lại 246 mục của các đợt v160–v168 — đạt hết. App trên trình duyệt 39 mục với máy nhân viên, người phòng Kế hoạch, người lập, kế toán, thủ quỹ, GĐ, CT: hỏi đáp và dấu Zalo trên phiếu người khác, lập / sửa / giục phiếu của mình, duyệt, chuyển tiền, CT và GĐ thêm / xoá công trình và người đề xuất khi một máy mất mạng, đổi tên công trình, link Apps Script, hai máy sửa nhân viên / kế hoạch vật tư. Các bài cũ (chuyển tiền, chốt sổ, bảo lãnh, máy thuê, bấm hai bên, tài khoản, ảnh chứng từ): từng dòng không lệch so với v168. Bản app v168 chạy với luật mới (máy chưa kịp cập nhật): 27 + 23 + 20 mục và các bài cũ — đạt, không khác gì trước.

## v168 (14/12/2026) — rà soát bảo mật đợt 9 (D "đồng ý đợt 3")

Bốn nhóm đã siết, app + luật cùng một lần đưa lên: lần chuyển tiền trên phiếu, chốt sổ CB CT, mục Thiết bị, hỏi đáp. Trước đó cùng ngày có một lần đưa riêng chỉ viết gọn khoảng trắng trong các biểu thức luật của nhánh `pva379` để lấy chỗ (nghĩa không đổi).

1. **Lần chuyển tiền trên phiếu** (`proposals`, `khProposals`):
   - Luật `transfers/$i`: lần chuyển mới phải là số dương và phiếu phải đã có lần duyệt của GĐ (`approvedHHistory`). Thủ quỹ ghi thì tổng các lần chuyển sau khi ghi không vượt tổng số GĐ đã duyệt (cho lệch 2 đồng). Luật không cộng được cả mảng nên kê từng vị trí: 20 lần chuyển, 12 lần duyệt; thủ quỹ ghi lần chuyển ở vị trí 0–19, phiếu đã đủ 20 lần thì app báo nhờ GĐ ghi hoặc lập phiếu mới (`confirmTransferAmount`). GĐ ghi không qua hai giới hạn này.
   - Luật `status`: thủ quỹ chỉ đặt `transferred` khi phiếu có lần duyệt và có lần chuyển; đưa về `approved` chỉ khi phiếu đang có lần chuyển (bước hoàn tác).
   - `pushToFirebase`: máy chủ từ chối lần lưu thì hiện "🔒 Máy chủ từ chối lần lưu này … tải lại trang rồi làm lại".
2. **Chốt sổ CB CT** (`kt/$uid/lockTs`, `kt/$uid/lockId`, `ktChot`, `ktUndo`):
   - `kt/$uid/lockId` (mới): mã lần chốt cuối, phải trỏ đúng bản chốt có `ts` bằng `lockTs`. `saveKtChot` ghi kèm trong cùng lần ghi.
   - `kt/$uid/lockTs`: thủ quỹ không ghi nữa. Kế toán chỉ làm được hai việc: nâng mốc (không quá giờ máy chủ + 10 phút), hoặc huỷ đúng lần chốt cuối trong một lần ghi — bản chốt đó chưa thu lại / chưa có phiếu chi bù, bị xoá cùng lúc, `lockId` gỡ cùng lúc, mốc quay về đúng `from` của bản chốt. CT / GĐ như cũ.
   - `ktChot/$uid/$id`: kế toán chỉ TẠO bản chốt (`by` là mình, `ts` trùng mốc chốt mới, `from` trùng mốc cũ) hoặc XOÁ lần chốt cuối kèm dòng nhật ký; bản chốt đã có thì không sửa được. Thủ quỹ chỉ ghi ba ô đã thu `settle/done`, `settle/doneBy`, `settle/cid` (một lần, lần chốt loại thu); kế toán ghi `settle/pid` (một lần, loại chi). CT / GĐ như cũ.
   - `ktUndo/$uid/$id` (nhánh mới): nhật ký huỷ chốt — ai huỷ, lúc nào, lần chốt nào, số dư lúc chốt. Ghi một lần, không ai sửa / xoá được. Sổ CB CT hiện dòng "↩ N lần huỷ chốt", bấm xổ (`ktUndoLog`, `renderKtSo`).
   - `undoKtChot`: lần chốt làm ở bản cũ chưa có `lockId` thì máy kế toán đặt `lockId` trỏ về lần chốt cuối rồi mới huỷ. Máy chủ từ chối thì báo "🔒 Máy chủ không cho huỷ lần chốt này…".
   - Chuyển tiếp: máy còn chạy v167 vẫn chốt sổ, thu lại tiền thừa, lập phiếu chi bù như thường; riêng kế toán muốn huỷ chốt phải tải bản v168 (GĐ / CT huỷ được ở cả hai bản).
3. **Thiết bị**:
   - `tb/act/$id` (bấm hai bên): đề nghị đã lập thì bên kỹ thuật không gỡ được các ô đang có `name`, `byName`, `note`, `desc`, `cond`, `item`, `lines`, `end`, `claim`, `ok2`, `rej`. Kế toán / CT / GĐ như cũ.
   - `tb/thu/$id` (phiếu thu tiền cho thuê): phiếu đã duyệt hoặc đã xác nhận tiền về — ngoài CT / GĐ không ai đổi được `tbId`, `amount`, `acct`, `date`, `by`, `ts`, `note`, `okByName`, `okTs`; trạng thái chỉ đi tiếp `approved` → `done`; đã `done` thì `cashId`, `doneTs`, `doneByName` giữ nguyên.
   - `trash/tb/$id`: kế toán / bên kỹ thuật bỏ máy vào thùng rác thì máy phải đang có trong danh sách, và bản ghi đưa vào phải trùng tên, loại, vị trí, số lượng, giá trị của chính máy đó.
   - `restoreTrash`: mục không phải phiếu (máy, bảo lãnh, khoản sổ quỹ…) mà mã đang còn trong sổ thì không khôi phục đè lên, app báo cho người bấm.
4. **Hỏi đáp** (`proposals/$id/chat`, `khProposals/$id/chat`, `groupChat`, `khChat`): tin mới phải mang `role` đúng vai thật của tài khoản gửi; `uid` nếu có phải là của mình; tin đã có giữ nguyên `role`, `uid`. App ghi kèm `uid` và hiện vai cạnh tên người gửi (`_chatRoleTag`); nhóm chung chỉ hiện vai cho tin gửi từ mốc `CHAT_ROLE_SINCE` (00:00 ngày 16/12/2026).
5. Gỡ khối luật `pva379/salaryAdvances` (không app nào dùng) — nhánh đó về mặc định: không đọc, không ghi.

Lưu ý khi sửa tiếp:
- Luật nhánh `pva379` viết KHÔNG có khoảng trắng ngoài chuỗi (`a&&b`, `x===y`); luật mới viết theo kiểu đó. Cỡ gọn sau v168: 251,4 KB (mức đã từng đưa lên được: 254,9 KB) — thêm luật phải gọn file trước.
- Chốt sổ: quyền của kế toán / thủ quỹ nằm ở điều kiện tạo / xoá của `ktChot/$uid/$id` và ở từng ô con `settle/*`. Thêm đường ghi mới thì thêm ở đúng ô con, không mở lại quyền ghi cả bản chốt. Thêm ô mới vào bản chốt thì kế toán phải ghi ngay lúc tạo.
- Phần chuyển tiếp cho máy bản v167 trong luật chốt sổ: lần nâng `lockTs` chưa đòi `lockId` đi cùng. Khi mọi máy ở v168 trở lên thì đòi thêm.
- Đề nghị bấm hai bên (`tb/act`): thêm ô mới mà một bên điền, bên kia không được gỡ → thêm vào danh sách giữ ô trong `.validate` của `tb/act/$id`. Phiếu thu `tb/thu`: thêm ô cần khoá sau duyệt → thêm vào `.validate` của `tb/thu/$id`.
- Luật lần chuyển kê 20 lần chuyển và 12 lần duyệt trên một phiếu. Đổi hai số này thì đổi ở `transfers/$i` của cả `proposals` lẫn `khProposals`, và số 20 trong `confirmTransferAmount`.
- Tin nhắn: mã mới gửi tin phải ghi `role: currentRole` và `uid` của người gửi, thiếu `role` máy chủ từ chối.
- `CHAT_ROLE_SINCE` phải là thời điểm SAU lúc luật này lên máy chủ (tin gửi trước đó chưa được kiểm vai).

Thử trên máy giả lập: luật 38 mục (trên luật trước đó chỉ 10 mục đạt) và chạy lại 208 mục của các đợt v160–v167 — đạt hết. App trên trình duyệt 23 + 20 mục với máy thủ quỹ, GĐ, kế toán, nhân viên, CT: chuyển một phần / chuyển đủ / hoàn tác, phiếu P.KH, chốt sổ, huỷ chốt, thu lại tiền thừa, phiếu chi bù, phiếu thu cho thuê máy, tin nhắn, thùng rác. Bản app v167 chạy với luật mới (máy chưa kịp cập nhật): 15 + 20 mục và các bộ của v167 — đạt; khác biệt duy nhất là kế toán huỷ chốt phải tải bản v168. Các bài cũ về chuyển tiền, bảo lãnh, máy thuê, bấm hai bên, tài khoản: từng dòng không lệch so với v167 ngoài dòng kiểm số bản.

## v167 (14/12/2026) — rà soát bảo mật đợt 8 (D "đồng ý đợt 2")

Ba chỗ đã siết: hàm máy chủ gửi thông báo, lọc trùng thông báo trong app, ảnh chứng từ (app + luật).

1. **Thông báo đẩy có người gửi do máy chủ ghi** (`functions/pushSender.js` mới, `functions/push379.js` hàm `tagSender`): thông báo của tài khoản đã duyệt, trước khi gửi đi, được ghi vào đầu nội dung "👤 <vai> <tên>:". Vai lấy từ hồ sơ trên máy chủ (`pva379/userRoles`; tài khoản chỉ có ở app Duyệt Chi thì theo `duyetchi/userRoles`; tài khoản đã thu hồi hiện "Thành viên"). Tên chỉ giữ chữ cái, bỏ các chữ chức danh (CT, GĐ, chủ tịch, giám đốc, thủ quỹ…), tối đa 24 ký tự. Ký hiệu 👤 / 👥 trong chữ người dùng gõ bị gỡ. Mã OTP (máy chủ tự soạn) và thông báo từ máy chủ không gắn. Không đọc được hồ sơ thì vẫn gửi, ghi "Tài khoản đã duyệt". `functions/pushGuard.js` (dùng chung với trạm Gia Bình) và `gbRelay.js` KHÔNG đổi.
   **Chỉ có hiệu lực sau khi D chạy** `firebase deploy --only functions:sendPush,functions:processPushQueue --project duyetchi-pva379` (đúng 2 hàm của 379, kèm luôn thay đổi v162 đang chờ). Kiểm: `node test-pushsender.js` (41 phép), `node test-pushguard.js` (101 phép).
2. **Lọc trùng thông báo** (`sendPushNotif`): khoá lọc trùng 10 giây tính trên cả tiêu đề + nội dung + người nhận (`_ntfHash`), khoá máy `pv_ntf_*` — hai thông báo cùng tiêu đề, khác nội dung gửi liền nhau đều đi. Khoá đời cũ `pv_notif_*` được dọn (`_ntfPrune`; `pv_notif_seen` giữ nguyên).
3. **Ảnh chứng từ** (`pva379/images`, `pva379/khImages`):
   - App ghi THEO TỪNG LOẠI ảnh (`…/<mã phiếu>/imgImages | proofImages | invoiceImages`), chỉ loại có đổi và mình được ghi (`IMG_KINDS`, `_imgCan`): ảnh đề xuất — người lập khi phiếu chưa duyệt; ảnh chuyển khoản — thủ quỹ; ảnh hoá đơn — người lập (cả sau khi đã chuyển tiền) và kế toán trên phiếu tạm ứng; CT / GĐ cả ba loại. Không còn ghi cả cụm `images/<mã phiếu>` mỗi lần lưu, nên máy này không đè ảnh máy khác vừa thêm ở loại khác.
   - Nút xoá, nhấn giữ để xoá, đính ảnh chuyển khoản, sửa ảnh trong hộp Sửa phiếu đều theo đúng quyền đó; sai quyền báo 🔒 và không ghi gì. Đưa ảnh lên Kho ảnh (`_offloadImagesToStorage`) chỉ làm loại mình được ghi. Tải ảnh của một phiếu về (`_ensureImagesFor`) thì ghi nhớ luôn bản đó làm mốc so sánh.
   - Luật 2 nhánh: tên loại phải là một trong ba; từng ảnh là một chuỗi và chỉ đúng vai nêu trên mới thêm / đổi được; gỡ loại ảnh hay gỡ từng ảnh chỉ CT / GĐ / thủ quỹ / người lập. Máy còn chạy bản v166 (ghi cả cụm) vẫn qua khi nội dung không đổi hoặc đổi đúng quyền.

Lưu ý khi sửa tiếp:
- Thêm loại ảnh mới: thêm vào `IMG_KINDS`, `_imgCan` và 2 khối luật `images/$id`, `khImages/$id` (tên loại + ai được ghi). Mã mới KHÔNG được ghi cả cụm `images/<mã phiếu>`; chỉ xoá cả cụm khi phiếu không còn ảnh nào.
- Luật ảnh có 2 phần chuyển tiếp cho máy bản cũ: nhánh đổi ảnh `data:` thành đường dẫn Kho ảnh, và danh sách giữ ảnh theo vị trí. Khi mọi máy đã ở v167 trở lên: đưa quyền ghi xuống từng loại ảnh (`$k/.write`) rồi bỏ 2 phần đó.
- Thêm vai mới thì thêm tên hiện ra vào `VAI_379` trong `functions/pushSender.js` (thiếu thì hiện "Thành viên") rồi chạy lại lệnh đưa hàm lên.
- Chuỗi trong `functions/*.js` và file test của nó: không viết ký tự điều khiển / escape, dùng mã số ký tự (như `pushGuard.js`).
- File luật đã viết gọn đường dẫn hồ sơ: `root.child('pva379/userRoles/'+auth.uid+'/role')` thay cho ba `.child()` nối nhau (973 chỗ, nghĩa không đổi — đã so từng luật và chạy lại toàn bộ phép thử luật v160–v166). Luật mới viết theo kiểu gọn này. Cỡ file gọn: xem `node` đếm trước khi đưa lên, giữ dưới mức 254,9 KB đã từng đưa lên được.

## v166 (14/12/2026) — rà soát bảo mật đợt 7 (D "đồng ý đợt 1")

Sáu chỗ đã siết, app + luật cùng một lần đưa lên.

1. **Thu hồi tài khoản** (`revokeUser`): ngoài khoá xem còn hạ vai về Thành viên, gỡ vai thêm và các ô quyền (`role2`, `bankKT`, `bookView`, `hdWrite`), gỡ tên khỏi danh bạ sổ thu chi (`ktDir` / `ktKind`). CB KT giữ vai `cbct`. Cho xem lại (`approveUser`): CB KT / phòng Kế hoạch có lại sổ thu chi; vai khác phải cấp lại ở ô vai (app nhắc). Tài khoản đã thu hồi từ trước mà còn mang vai / ô quyền: dòng đó có nút "⚠️ Gỡ vai cũ" (bấm tay, app không tự sửa dữ liệu).
   Luật: 14 luật đọc / ghi trước đây chỉ xét vai nay đòi thêm `approved` cho vai GĐ / thủ quỹ / kế toán — `userRoles` (đọc cả danh sách), `meta/sites`, `meta/persons`, `meta/accounts`, `kt/$uid` (đọc, `ung`, `chi`, `lockTs`), `ktImg`, `ktKind`, `ktDir`, `pendingOtp`. Nhánh của CT giữ nguyên.
2. **Phiếu mới** (`proposals`, `khProposals`): người không có quyền duyệt chỉ tạo được phiếu ở trạng thái `pending` (luật `status`). CT / GĐ / thủ quỹ như cũ (khôi phục từ thùng rác vẫn ghi lại được phiếu đã duyệt).
3. **Bảo lãnh**: bảo lãnh chờ duyệt — người không ghi sổ không đặt / đổi / gỡ được `depId`, `depPid`, `feePid`, `feeId` (luật `.validate` cấp bản ghi); dòng giảm trừ `reds` chỉ ghi được khi bảo lãnh đang hiệu lực. Trong app, lúc "Duyệt & ghi sổ" (`saveBl`) máy người ghi sổ soi lại từng mã: bảo lãnh chưa từng có hiệu lực thì không giữ mã nào; bảo lãnh từng bị bỏ duyệt chỉ giữ mã trỏ đúng phiếu lập từ chính nó (`_blPidOk`, `_blCfOk`, `_blRowLk`, `_blFeeLk`) — mã không hợp lệ bị gỡ và phiếu ký quỹ / phí được lập lại. Duyệt bảo lãnh đòi dữ liệu đã tải xong.
4. **Máy đi thuê — cọc cũ**: khoản ký quỹ `tb_<mã máy>` do kế toán ghi phải đi kèm đúng máy đi thuê đó (`kind thue`, `depOld`, `depId` trỏ lại, `depAmount` bằng số tiền) trong cùng lần ghi; `tb/items/<mã>/depId` kế toán chỉ đặt được đúng `tb_<mã máy>`. Mã máy mới không chứa chuỗi `tb_` (`saveTb`).
5. **Mật khẩu tự sinh** khi CT / GĐ tạo tài khoản: dạng `pva-xxxxx-xxxxx` (10 ký tự chữ + số ngẫu nhiên, bỏ ký tự dễ nhầm). Máy không sinh được số ngẫu nhiên an toàn thì ô để trống cho người tạo tự gõ.
6. **Khoá bot Telegram**: chuyển từ `pva379/meta` sang nhánh riêng `pva379/tgCfg` (`token`, `chat`) — luật chỉ cho CT / GĐ / thủ quỹ đã duyệt đọc, chỉ CT ghi, kiểm dạng. Máy CT tự chuyển một lần (`_tgMove`) rồi xoá khỏi `meta`. Cài đặt của CT có khung "🤖 Bot Telegram gửi báo cáo" để nhập mã mới (không hiện mã đang có).

Lưu ý khi sửa tiếp:
- Thêm vai / ô quyền mới trên `userRoles` thì thêm vào danh sách gỡ trong `revokeUser` và điều kiện `_stale` ở `renderApproveList`.
- Thêm trường liên kết mới trên bảo lãnh thì thêm vào `.validate` cấp bản ghi `baoLanh/$id` và đoạn soi mã trong `saveBl`.
- Luật mới viết cho vai GĐ / thủ quỹ / kế toán phải kèm `approved` (kiểm bằng cách thử một tài khoản `approved:false` còn giữ vai).
- File luật gọn 254,9 KB — gần đầy, thêm luật phải gọn file trước.

Thử trên máy giả lập: luật 56 mục (19 mục tái hiện được trên luật cũ), app 36 mục trên trình duyệt (3 máy CT / GĐ / kế toán); chạy lại các bộ v160–v165 và các bài cũ về bảo lãnh, máy thuê, tài khoản — không lệch so với v165 ngoài dòng kiểm số bản và dạng mật khẩu.

## Tác vụ rà trùng sổ quỹ — kết quả in dạng mã hoá (14/12/2026)

Kho mã công khai nên nhật ký GitHub Actions ai có tài khoản GitHub cũng đọc được. D đồng ý 14/12: xoá nhật ký 8 lần chạy ngày 26/11 (bản sao D giữ riêng) và sửa tác vụ. Không đổi bản app.

- `scripts/ra-trung-so-quy.js`: dòng không có số liệu (tiêu đề, số đếm) in thẳng qua `noi()`; dòng chi tiết (mã bản ghi, ngày, tài khoản, số tiền) qua `chi()`. Chạy trên Actions (`GITHUB_ACTIONS`) hoặc có `KHOA` thì chi tiết gom lại, cuối cùng mã hoá thành một dòng `MAHOA:<khoá bọc>.<iv>.<tag>.<bản mã>` (base64; RSA-OAEP-256 bọc AES-256-GCM, cùng dạng `scripts/xem-vai-pva379.js`). Không có `KHOA` thì chỉ in số đếm. Khoá sai dạng thì dừng trước khi đọc / ghi. Chạy ở máy riêng / máy giả lập in thẳng như cũ.
- Lệnh ghi (`xoa-khoan`, `xoa-phieu`, `bo-lan-chuyen`) in thêm `XONG — đã làm: N · bỏ qua: M`.
- `.github/workflows/ra-trung-so-quy.yml`: thêm ô `khoa`; gọi `node scripts/ra-trung-so-quy.js --tu-actions` — lệnh lấy ở biến `LENH`, ô `ids` đọc từ tệp sự kiện (`GITHUB_EVENT_PATH`), KHÔNG đưa qua biến môi trường vì Actions in biến môi trường ra nhật ký.
- Cách dùng: phiên làm việc tự tạo cặp khoá RSA 2048, đưa khoá công khai (SPKI DER, base64) vào ô `khoa`; đọc dòng `MAHOA:` trong nhật ký, tách 4 phần theo dấu chấm, giải khoá AES bằng khoá riêng (RSA-OAEP, SHA-256) rồi giải AES-256-GCM. Đọc xong thì xoá nhật ký lần chạy đó.
- Đã thử trên máy giả lập 32 mục: bản mới in / ghi giống hệt bản cũ khi chạy ở máy riêng; kiểu Actions không lộ mã, số tiền, tài khoản, ngày; giải mã ra đúng từng dòng; danh sách mã trống, lệnh lạ, không đọc được tệp sự kiện → chỉ rà, không ghi.
- QUY TẮC: tác vụ nào in số liệu sổ ra nhật ký Actions cũng phải làm kiểu này (mã hoá hoặc chỉ in số đếm).

## v165 (14/12/2026) — rà soát đợt 6: cảnh báo đổi tài khoản nhận, ô Chờ duyệt khi CT duyệt trước, khung Sửa phiếu

Đọc nốt hai đoạn mã chưa rà (thẻ phiếu, khung Sửa phiếu); mỗi lỗi dựng lại trên máy giả lập rồi mới vá.

- **Cảnh báo "khác tài khoản lần chi trước"** (`_payWarn`): mốc so là lần ĐÃ CHI tiền gần nhất cho cùng đơn vị (`_payLast(..., paid)`), không còn lấy phiếu chưa chi làm mốc. Đơn vị chưa từng được chi thì so với phiếu trước như cũ. Ô gợi ý ở form lập phiếu giữ nguyên.
- **Ô thống kê khi CT duyệt trước GĐ** (sửa sót của v164): "Chờ duyệt thêm" = GĐ đã duyệt một phần (`approvedAmtOf(p,'H')>0`); phiếu mới có CT duyệt, GĐ chưa duyệt vẫn nằm ở "Chờ duyệt" với đủ số đề xuất (trước: rơi sang Chờ duyệt thêm, hoặc đếm 1 phiếu mà cộng 0 đ). Chuông và số đỏ của GĐ tính cả phiếu CT đã duyệt mà GĐ chưa duyệt lần nào.
- **Tên tài khoản ngân hàng** (nhóm + tên do CT / GĐ đặt) in ra thẻ phiếu, nút đổi nguồn tiền, sổ quỹ qua `esc()` — 7 chỗ.
- **Khung Sửa phiếu**: (1) CT / GĐ / thủ quỹ mở phiếu người khác rồi mở phiếu của mình — ô nội dung được mở lại (trước phải tải lại trang); (2) lưu chỉ ghi ô ý kiến của đúng vai (CT → `opinionD`, GĐ → `opinionH`), không ghi lại ô kia bằng giá trị lúc mở khung; (3) phiếu tạm ứng đã gắn sổ thu chi (`advUid`) không đổi được tên người nhận trong khung Sửa — muốn đổi thì xoá, lập lại.
- **Service worker**: bỏ đoạn gỡ đăng ký các service worker nằm ngoài thư mục app (thừa hưởng từ app cũ). App chỉ đụng service worker của chính nó.
- Thử: `v165app.js` 23/23 đạt; chạy lại v160 (25), v161 (8), v162 (11), v163 (28), v164 (21), luật đợt 5 (27) đều đạt.

## Luật đợt 5 (14/12/2026) — chỉ đổi `database.rules.json`, KHÔNG đổi bản app

Rà soát bảo mật đợt 5 (tiếp v160–v163), dựng lại trên máy giả lập rồi mới vá:

- **Quản trị tài khoản**: nhánh quản trị (CT / GĐ) của luật `userRoles/$uid` đòi người ghi còn `approved === true` (CT: hoặc đúng email). Tài khoản đã thu hồi không còn quản trị được.
- **Trường liên kết trên phiếu**: khoá GỠ ở `.validate` cấp phiếu, cùng chỗ với khoá `payee` của v160 — chỉ CT / GĐ, hoặc người lập khi phiếu CHƯA duyệt, mới gỡ được.
  `proposals`: loanId, advUid, blId, blFee, blDep, tbId, tbPay, site, person, note, kind, salKind, month, forWho, approvedHAmount, approvedDAmount. `khProposals`: advUid, advPerson, site, person, note, kind, forWho, approvedHAmount, approvedDAmount.
  Sau này thêm trường liên kết mới trên phiếu thì thêm vào danh sách này.
- Cỡ file luật: bản gọn 251.155 byte (trước 249.097).
- Thử: `v165.js` 27/27 đạt; chạy lại v160 (25), v161 (8), v162 (11), v163 (28), v164 (21) đều đạt.
- Các điểm khác của đợt rà: xem báo cáo gửi riêng D (không ghi trong kho mã).

## v164 (14/12/2026) — nút NHẬN HÀNG, ô "Chưa nhận hàng" / "✅ Hoàn thành" (D 14/12 "ok làm thêm nút nhận hàng")

D bàn 2 lượt rồi chốt làm. Cách làm:

- **Dùng lại dấu `p.recv` của v150** (người lập / CT / GĐ ghi, luật máy chủ đã có — KHÔNG thêm luật). Không thêm trường dữ liệu nào.
- **Trang Đề xuất, dải ô xếp lại**: Tất cả · Chờ duyệt · Đã duyệt, chờ chuyển · Chờ duyệt thêm · 🏦 Chờ giải ngân (ẩn khi 0) · Từ chối · **Chưa nhận hàng** (`data-f="norecv"`) · 📦 Còn nợ hàng (ẩn khi 0) · **✅ Hoàn thành** (`data-f="done"`, thay ô "Đã chuyển xong").
- **Chờ duyệt** không còn đếm phiếu đã nằm ở Chờ duyệt thêm / Chờ giải ngân (thay phần "vẫn tính trong Chờ duyệt" của v148). Áp cho cả dải ô tab P.KH và Lương và NC vì dùng chung `_expenseMatch`.
- **Hoàn thành** = chuyển đủ số duyệt + đã nhận hàng (`_recvDone`); **Chưa nhận hàng** = chuyển đủ mà chưa xác nhận. Khoá lọc `transferred` cũ giữ nguyên nghĩa cho tab P.KH / Lương.
- **Loại không cần xác nhận** (`_recvNeed` = false → chuyển đủ là hoàn thành): lương, P.KH, tạm ứng, ký quỹ / cọc, trả cọc, phí bảo lãnh, phí + lãi NH, chi phí khác NH, trả nợ vay, phiếu tự lập từ thiết bị thuê (`tbPay`) / bảo lãnh (`blId`, `blFee`, `blDep`) / khoản vay (`loanId`). Mua máy, TB tính theo nút "📦 Đã nhận hàng" của mục Thiết bị (v145).
- **Phiếu cũ** (`_recvOld`): đã duyệt đủ dự kiến TRƯỚC mốc `_recvSince()` = 14/12/2026 15:00 thì coi như đã nhận hàng — tính theo giờ các lần duyệt, không ghi gì vào dữ liệu. Phiếu cũ đang chờ duyệt thêm thì phải xác nhận như phiếu mới.
- **Trên thẻ phiếu** (`_recvChip`): có lần chuyển tiền mà chưa xác nhận → nút vàng "⏳ Chờ nhận hàng — bấm khi đã nhận" (người lập đúng `createdByUid`, CT, GĐ; người khác chỉ thấy nhãn). Bấm (`recvConfirm`) → "✅ Đã nhận hàng". Bấm khi CHƯA chuyển đủ: phiếu vẫn ở ô tiền của nó, phần còn nợ treo công nợ như v150 (hộp hỏi nói rõ). Mục ⋯ "Đã lấy hàng — treo công nợ" trước khi chuyển tiền giữ nguyên. Bỏ dấu: như v150 (CT / GĐ).
- **Dòng nhắc đỏ** đầu trang Đề xuất (`#recv-warn`, `renderRecvWarn`): "N phiếu của bạn đã chuyển đủ tiền — CHƯA xác nhận nhận hàng", còn phiếu là còn nhắc; bấm (`recvWarnGo`) mở ô Chưa nhận hàng chỉ gồm phiếu của mình (`_norecvMine`). Số đỏ nút Đề xuất cộng thêm số này.

Thử: bài thử máy giả lập v164 (21 mục) đạt; v160–v163 chạy lại đạt.

Chưa làm (chờ D nói): ô Chưa nhận hàng / nút xác nhận cho tab P.KH và Nhân công-khoán; chữ nút riêng cho phiếu không phải mua hàng.

## v163 (14/12/2026) — rà soát bảo mật đợt 4 (rà từng dòng toàn bộ mã)

Các chỗ đã dựng lại được trên máy giả lập và vá hẹp, không đổi cách dùng của người hợp lệ:

- **Thùng rác**: mục trong thùng rác lấy `kind` / `id` theo ĐƯỜNG DẪN trên máy chủ, không tin trường trong bản ghi (`{...raw, kind, id}`); nhãn loại qua `esc()`. Luật `trash/$kind/$id`: trường `kind` phải trùng ngăn, không nhận trường `id`.
- **Hộp chi tiết công trình** (`openSiteDetail`): ngày của khoản sổ quỹ qua `esc()`.
- **Tên tài khoản** ở góc màn hình và trong Cài đặt qua `esc()`.
- **Luật `userRoles`**: tài khoản vai `cbct` không tự đổi vai mình sang `other` được nữa (trước đây đổi được và thoát khỏi hàng rào `role !== cbct`).
- **Đề nghị ngân hàng**: dấu duyệt `bankReq/<id>/ok` đã có thì không ghi đè — hai người cùng bấm duyệt, lô ghi của người thứ hai bị máy chủ từ chối trọn (không còn ghi hai bộ khoản sổ quỹ). Hộp duyệt bảng kê nhớ nội dung lúc mở (`_bkFp`), kế toán sửa bảng sau đó thì bắt mở lại.
- **Thiết bị – kết thúc một phần** (CT / GĐ làm thẳng, khối VP / cho thuê): chú thích `// v142` nằm giữa dòng từng nuốt mất đoạn gán giá trị + trạng thái của dòng tách ra → dòng tách giữ nguyên giá trị cả lô và vẫn "đang dùng". Đã chuyển chú thích về cuối dòng. Dữ liệu cũ nếu có dòng tách sai phải sửa tay.
- **Bỏ duyệt bảo lãnh**: chỉ gỡ phiếu thật sự lập từ bảo lãnh đó (`blFee` / `blDep` trùng mã bảo lãnh).
- **Hoàn tác lần chuyển** trên phiếu đã bị từ chối: phiếu giữ trạng thái từ chối, không tự về "đã duyệt".
- **Đề nghị xoá** có khoá chứa chữ tiếng Việt (công trình): nút Đồng ý / Từ chối / Huỷ dùng `ejs()` thay `sid()` (trước đây `sid()` bỏ mất chữ có dấu nên bấm không ăn).
- **TC CT tc15**: bấm xổ nhóm thiết bị theo số thứ tự (`_grpKeys`), không ghép tên nơi để vào mã; hàm nén ảnh có lại bước thu về cạnh dài 1100 (cũng bị chú thích giữa dòng nuốt).

Thử: bài thử máy giả lập v163 (28 mục) đạt; v160 / v161 / v162 chạy lại đạt. File luật gọn ~249,1 KB.

BẪY ĐÃ GẶP 2 LẦN: chú thích `//` chèn GIỮA dòng (do chèn bằng kịch bản) nuốt hết phần mã phía sau. Chèn chú thích bằng kịch bản thì luôn đặt ở CUỐI dòng hoặc dùng `/* */`.

## v162 (D 14/12/2026 — rà soát bảo mật đợt 3: ảnh sổ CB CT)
- **Lỗi đã dựng lại được trên máy giả lập**: ảnh chứng từ trong sổ thu chi (`pva379/ktImg/<uid>/<khoản>`) do chính người có sổ tải lên, luật chỉ kiểm "là chuỗi". Ở mục Sổ CB CT, bấm ảnh để phóng to thì app mở cửa sổ mới rồi ghép thẳng chuỗi ảnh vào HTML (`document.write`) → một "ảnh" có dấu nháy chèn được mã chạy trong phiên của người đang xem (kế toán / thủ quỹ / GĐ / CT).
- **Sửa ở app**: `ktShowImg` chỉ nhận đúng dạng ảnh nén (`_ktImgOk`: jpeg / png / webp, base64 thuần), tệp khác bỏ qua kèm dòng cảnh báo; phóng to bằng khung xem ảnh sẵn có của app (`ktImgZoom` → `showModalImg`, gán thuộc tính `src`, không ghép HTML, không mở cửa sổ mới).
- **Sửa ở luật**: `ktImg/$uid/$id/$i` phải bắt đầu `data:image/`, không có dấu nháy kép, dấu `<`, dấu cách.
- **Hàm gửi thông báo** (`functions/push379.js`): người gửi chỉ có hồ sơ ở `pva379/userRoles` (tài khoản tạo thẳng trong PVA-379) trước đây bị coi là chưa duyệt nên thông báo bị bỏ; nay đọc thêm cờ `approved` bên pva379. **Chưa có hiệu lực cho tới khi D chạy `firebase deploy --only functions`.**
- Thử: `v162.js` 11/11 (máy chủ từ chối 3 kiểu chuỗi độc, nhận ảnh thật + ảnh 180 KB; dữ liệu độc cài sẵn không hiện thành ảnh; GĐ và kế toán xem + phóng to ảnh thật như cũ; không mở cửa sổ mới).
- QUY ƯỚC: không dùng `document.write` / ghép chuỗi dữ liệu vào HTML trong trình xử lý bấm; ảnh phóng to đi qua `showModalImg`.

## v161 (D 14/12/2026) — Rà soát bảo mật đợt 2: đơn vị số tiền, quyền kế toán NH trên sổ quỹ, hộp duyệt xoá
- Tiếp đợt rà soát v160 (D: "kiểm tra từng chi tiết nhỏ"). Ba chỗ dưới đây đều đã tái hiện trên máy giả lập rồi mới vá.
- **Đơn vị số tiền.** `migrateAmountsToVND()` là mã chuyển đổi của app cũ (đơn vị triệu → đồng): phiếu nào thiếu `amountUnit` thì mọi máy tự nhân số tiền, số duyệt, số đã chuyển ×1.000.000 rồi ghi lên. PVA-379 chưa từng có dữ liệu đơn vị triệu, nhưng luật không cấm gỡ trường này → gỡ `amountUnit` của một phiếu là mọi máy hiện số gấp 1 triệu lần và kẹt "Không đồng bộ được" liên tục. Nay: hàm để trống (phiếu thiếu trường vẫn hiểu là đồng); luật `proposals` / `khProposals` không cho gỡ `amountUnit`, phiếu mới bắt buộc `amountUnit === 'dong'` (cũng chặn luôn việc ghi lẻ một trường vào mã phiếu không tồn tại — "phiếu ma").
- **Kế toán NH trên `cashflow`.** Nhánh `.write` cũ cho kế toán NH ghi cả bản ghi có `kt` = mình (kể cả khoản vay GĐ đã duyệt): gỡ rồi ghi lại `acct` / `principal` / `date` / `src`, gỡ `okH`. Thực tế app chỉ cần họ ghi `editReq` / `deleteReq`. Nay: bỏ nhánh đó ở `$id`, thêm `.write` riêng tại `editReq` và `deleteReq` (điều kiện như cũ: bankKT + vai kế toán + `kt` = mình). Tạo thẳng lãi tiền gửi < 500.000 đ (v159) giữ nguyên.
- **Hộp "Đồng ý xoá".** `delReqs` do ai đã duyệt cũng gửi được, kèm `label` / `amount` / `byName` tự khai → có thể ghi nhãn "phiếu nháp" cho mã của một phiếu lớn. Nay `_delReqReal(q)` lấy nội dung, số tiền, tình trạng duyệt / chuyển từ BẢN GHI THẬT theo mã; `_delReqWho(q)` lấy tên theo tài khoản (`_uidNames`, CT / GĐ tự nạp); mã không còn trong sổ thì ghi rõ và chỉ gỡ đề nghị.
- Thử: `atk5` 27 ca (kế toán NH), `atk4` 66 ca, `atk1` 124 ca; `poc-unit.js` (trước vá: số ×1.000.000, 188 lần báo lỗi đồng bộ; sau vá: bị chặn, 0 lỗi); `v160.js` 26/26, `v161.js` 8/8, `smoke117` (lãi NH) đạt.

## v160 (D 14/12/2026) — Rà soát bảo mật: khoá mã phiếu, tài khoản nhận, thùng rác, phiếu P.KH
- D: "kiểm tra lại toàn bộ app… tính bảo mật đã ổn chưa… hacker nó phá và làm chuyển tiền sai". Đợt rà soát chạy thử tấn công trên máy giả lập (bộ thử để ngoài repo); bản này vá các chỗ chắc chắn, hẹp, không đổi thao tác của người dùng thường. Các mục còn lại cần D quyết nằm trong báo cáo riêng (không để trong repo).
- App: `_mergeAndRender` dựng phiếu với **mã = khoá trên máy chủ** (`{...p, id}`), không lấy trường `id` nằm trong bản ghi. `pushToFirebase` vì thế luôn ghi đúng phiếu theo khoá.
- App: `restoreTrash` (phiếu) — phiếu cùng mã đang còn trong sổ thì báo và KHÔNG ghi đè; đặt lại `rec.id = id`; phiếu P.KH (mã `kh…`) khôi phục về đúng kho `khProposals` (trước đây ghi nhầm sang `proposals`).
- App: tải kho ảnh `pva379/images` có `.catch` — P.KH thuần bị chặn đọc kho ảnh kế toán (đúng thiết kế v92) không còn sinh dòng lỗi giả trong 🩺 Lỗi gần đây.
- Luật `proposals/$id` + `khProposals/$id`: trường `id` phải trùng khoá (`newData.val() === $id`), không gỡ được; khoá phiếu thường không bắt đầu bằng `kh`, khoá phiếu P.KH phải bắt đầu bằng `kh`; `payAcctNo` / `payBank` / `payee` chỉ người lập (khi chưa duyệt) hoặc CT / GĐ gỡ được; `contentSnapshot/payAcctNo|payBank|payee` chỉ CT / GĐ gỡ.
- Luật `khProposals/$id`: thêm `createdByUid` (khoá như phiếu thường); 13 trường nội dung (nội dung, số tiền, người, công trình, loại chi, tạm ứng, đơn vị nhận, hộ cho ai, tài khoản nhận…) khi chưa duyệt chỉ **người lập** (hoặc CT) sửa — trước đây ai trong phòng Kế hoạch cũng sửa được phiếu của nhau.
- Luật `trash/proposals/$id` nhánh người lập: bản ghi bỏ vào không được mang dấu duyệt / lịch sử duyệt / lần chuyển tiền, và mã đó phải là phiếu đang có trong sổ do chính người đó lập (CT / GĐ không đổi).
- Thử: `atk4` 66 ca luật (4 ca còn mở thuộc nhóm chờ D quyết), `atk1–3` không đổi phần đã chặn; trình duyệt `v160.js` 26/26 (lập / sửa / bỏ rồi điền lại TK nhận / duyệt / chuyển / xoá vào thùng rác / CT khôi phục / phiếu P.KH; phiếu nhái bị chặn; phiếu nhái cài sẵn không điều khiển được máy CT / GĐ).
- Lưu ý dung lượng luật: file thô ~323 KB, bản gọn (bỏ chú thích, khoảng trắng) ~248 KB. Theo trí nhớ, Firebase giới hạn luật 256 KB (chưa tra lại, chưa rõ đo bản thô hay bản gọn — bản thô 317 KB trước đó vẫn đưa lên được). Thêm luật mới phải xem tác vụ đưa luật có xanh không; nếu đỏ vì quá cỡ thì gom các điều kiện lặp lại.

## v159 (D 12/12/2026) — Lãi ngân hàng (lãi tiền gửi) trong mục Thu
- D chọn "2" (lãi tiền gửi / không kỳ hạn NH trả vào TK); "khoản nhỏ dưới 500k ko cần duyệt"; "mục thu sẽ có mục lãi ngân hàng, kế toán ngân hàng nhìn thấy và nhập được… dạng bảng kê để nhập nhiều mục".
- Nguồn thu mới `CASH_SRC.lainh` "Lãi tiền gửi NH" → khoản `cashflow` type `in`, `src:'lainh'`, `site:''` (Chung công ty), `ky` (tháng), `kt` = kế toán NH. Ghi RIÊNG, không trừ vào lãi vay (515 / 635).
- Tab Thu: khung "💰 Lãi ngân hàng" (`_laiNhBoxHtml`): tổng, tháng này, theo TK, bảng kê đang chờ (GĐ ✅ Duyệt / KT ✏️ Sửa), nút "🧾 Kê lãi tiền gửi" (KT NH) → `openBankKe({kind:'thu'})` chế độ lãi tiền gửi (nhiều dòng: ngày, TK nhận, tháng, số tiền, ghi chú).
- Bảng kê NH thêm loại dòng `thu` (`BK_KIND.thu`). `saveBankKe`: dòng thu < 500.000 đ (`BK_THU_FREE`) ghi thẳng vào sổ (không okH), còn lại vào `bankReq` chờ GĐ duyệt; `bkApproveKe` dòng thu → khoản Thu (có okH). Số bù TK không tính dòng thu (cộng vào số dư khi tính thiếu). Cảnh báo trùng TK + tháng (`_thuLaiDup`).
- Tab Vay NH khung Phí và lãi thêm ô "Lãi tiền gửi đã nhận" để so với lãi vay.
- Luật: `cashflow/$id` .write thêm nhánh KT NH tạo khoản `in` + `lainh` + site '' + amount < 500000 + kt = mình + không okH; `type` cho phép như vậy; `bankReq/lines/kind` thêm `thu` (bắt có ky, không loanId). Đã ghi thì KT không sửa số (trường khoá như cũ).
- Thử smoke117: 19/19 OK.

## v158 (D 12/12/2026) — GĐ (Hiền) quản trị Cài đặt như CT
- D: "cho Hiền quyền trong cài đặt như Dũng nhé: thêm tk, thêm mục, cấp quyền...".
- `_isAdm()` = CT | GĐ. GĐ thấy và làm được: duyệt / thu hồi tài khoản, cấp vai + vai thêm Kế toán + phòng, 🏦 Phụ trách NH, 📖 Xem sổ quỹ, 📑 Nhập app Hợp đồng, 📒 Có sổ thu chi, sửa tên, xoá tài khoản, ➕ Tạo tài khoản cho nhân viên, danh sách người đề xuất (thêm / xoá), tài khoản ngân hàng (thêm / đổi tên / ẩn / xoá).
- CHẶN: GĐ không sửa / thu hồi / xoá tài khoản CT (hàng CT khoá, `_admGuard` + `_apvRoles`) và không cấp vai CT cho ai — luật `userRoles/$uid` nhánh GĐ đòi `data.role !== 'dung' && newData.role !== 'dung'`.
- Giữ CT: 🪪 Đồng bộ tên lên phiếu (ghi vào phiếu đã duyệt — luật chỉ CT), xem như người khác, nối Google Sheet, chuyển ảnh cũ, khôi phục / xoá hẳn thùng rác. GĐ đổi tên tài khoản thì chỉ đổi hồ sơ, nhắc CT đồng bộ tên.
- Luật: `userRoles` đọc cả nhánh + email + `pendingOtp` thêm GĐ; `meta/persons`, `meta/accounts` (.write), `ktDir`, `ktKind` thêm GĐ. pushToFirebase nhánh GĐ ghi thêm `meta/persons`.
- Thử máy giả lập smoke116: 17/17 OK (kể cả GĐ không đổi vai / thu hồi CT, thủ quỹ không cấp quyền).

## v157 (D 12/12/2026) — Chi riêng gom theo mục
- D: "ở mục chi riêng muốn gom các món theo các mục… làm thế cho tiện thôi, vì khoản này nhắn là kế toán chi, ko vào chi phí chung"; chốt danh sách "GĐ, CT, Trang, ngoại giao, CP khác, Thẻ CN, Khoản vay nhỏ"; "cái này chỉ để xem cho dễ thôi".
- Trường mới `cat` trên khoản `cashflow` type `rieng`. CHỈ LÀ NHÃN — không đổi bất kỳ phép tính nào (số dư TK, chi phí, báo cáo, Cân đối).
- Form chi riêng: ô "Mục *" bắt buộc khi ghi mới — nút chọn nhanh (`RIENG_CATS`) + gõ mục khác (`_riengCatNorm` khớp không dấu với mục đã có, ≤100 ký tự).
- Tab Chi riêng: gom theo mục (bấm xổ, `riengGrpTog`), đầu mục có số món, chia theo người, tổng; món cũ chưa có mục vào "Chưa phân loại" (cuối).
- Sửa mục món cũ: ✏️ Sửa (`_ceFields` rieng thêm `cat`) — Hiền / CT sửa thẳng, thủ quỹ gửi `editReq` (luật whitelist thêm `cat`).
- Luật: `pva379/cashflow/$id/cat` như `payee` (≤100, khớp editReq khi duyệt đề nghị).
- Thử máy giả lập smoke115: 10/10 OK.

## v156 (D 12/12/2026) — "Đề xuất hộ cho ai" trên phiếu P.KH
- D: "thêm ô đề xuất hộ vào phiếu P.KH". Hộp lập phiếu P.KH có ô `kh-inp-forwho` (gợi ý `_fillForWhoList`) → `forWho` trên `khProposals`; BẮT BUỘC với mọi người lập trừ CT / GĐ (cho chính mình thì ghi tên mình); sửa phiếu P.KH của mình (chưa duyệt) cũng bắt buộc; thẻ hiện "🙋 Hộ cho:", ô tìm tab P.KH khớp tên này.
- Luật `pva379/khProposals/$id/forWho` như `payee` (sau duyệt đóng băng).
- Thử: smoke114 (P.KH) 6/6, smoke113 (kế toán) đạt.

## 12/12/2026 — D nói "phát hành" (v155)
- Kiểm lại: từ v15 mỗi lần đưa lên đều tăng `version-pva379.txt` + `sw-pva379.js` theo APP_VERSION, nên MỌI máy đã tự cập nhật ngay sau mỗi lần đưa lên (v148 → v155 đều vậy) — với PVA-379 không có "deploy âm thầm chỉ D thấy". Các lần trước ghi "chỉ máy D thấy" là SAI. Phát hành v155 không cần đổi gì thêm (`version-pva379.txt` = `20261212-v155`).
- Từ nay: đưa lên PVA-379 = phát hành cho cả công ty. SỬA LẠI (12/12, v156): giữ nguyên `version-pva379.txt` cũng KHÔNG giữ riêng được — `sw-pva379.js` không lưu tạm trang, ai mở lại app (sau ~10 phút bộ nhớ tạm GitHub Pages) đều nhận HTML mới; file phiên bản chỉ quyết định máy ĐANG MỞ có tự tải lại hay không. Muốn chỉ D thử thì phải làm cờ trong mã (tính năng chỉ bật cho tài khoản D).

## v155 (D 12/12/2026) — Kế toán BẮT BUỘC ghi "Đề xuất hộ cho ai"
- D: "Ý tôi là kế toán đề xuất hộ cho người khác ấy" → "Bắt buộc". Người có vai Kế toán (`_isKT()`: role hoặc role2) lập phiếu đề xuất phải điền ô `inp-forwho` (cho chính mình thì ghi tên mình), sửa phiếu của mình (chưa duyệt) cũng phải có; vai khác vẫn để trống được. Nhãn có dấu * + chú thích. Chỉ chặn ở giao diện, luật máy chủ không đổi; phiếu cũ không ảnh hưởng.

## v154 (D 12/12/2026) — đổi chữ "Đề xuất cho ai" → "Đề xuất hộ cho ai"
- D: "Sửa lại: đề xuất hộ cho ai". Nhãn ô (form lập + hộp sửa) "Đề xuất hộ cho ai", thẻ phiếu "🙋 Hộ cho: <tên>", nhật ký sửa "đề xuất hộ cho ai". Dữ liệu `forWho` giữ nguyên.

## v153 (D 12/12/2026) — Ô "Đề xuất cho ai"
- D hỏi (ảnh phiếu tiền nhà nghỉ của Phan Thu Trang): "Thêm cho tôi đề xuất cho ai? Trang đang đề xuất thay cho ai ở công trình nào?"
- Phiếu đề xuất (form lập + hộp sửa) có ô **Đề xuất cho ai** `inp-forwho` / `edit-forwho` → trường `forWho` (≤ 200 ký tự, không bắt buộc; bỏ trống = đề xuất cho chính mình). Gợi ý tên `#forwho-list` (`_fillForWhoList`: người đề xuất, người có sổ thu chi `ktDir`, nhân viên, tên đã dùng). Phiếu lương không có ô này.
- Thẻ phiếu hiện "🙋 Cho: <tên>" cạnh người lập; ô tìm khớp cả tên này; nhật ký sửa ghi "đề xuất cho ai".
- Luật `pva379/proposals/$id/forWho` như `payee`: trước duyệt người lập / CT sửa, sau duyệt đóng băng. Chưa đưa vào Excel / Google Sheet / P.KH.

## v152 (D 11/12/2026) — Máy tính chạy không ổn định: ghi lỗi + chặn tự dịch trang
- D báo: bản trên MÁY TÍNH bấm hay lỗi, bấm "Chờ duyệt" không hiện, bấm duyệt "cứ thoát ra"; điện thoại chạy ổn.
- Đã thử trên máy giả lập (Chromium, màn 1280×620 / 1366×700 / 1536×864 / 1920×1000, vai CT và GĐ, 40 và 400 phiếu, có trang trước trong lịch sử): Chờ duyệt lọc đúng, hộp duyệt mở, duyệt ghi được, nút ← giữ đúng lịch sử, không rời app, không lỗi JS. CHƯA tái hiện được → chưa rõ nguyên nhân.
- Làm: (1) `<html translate="no">` + `<meta name="google" content="notranslate">` — Chrome / Edge trên máy tính hay tự dịch trang, sửa chữ trong trang làm app bấm hỏng; (2) GHI LỖI: `window error` + `unhandledrejection` → `_errNote` lưu 30 dòng `localStorage pv_errlog` (bản, giờ, nội dung, file:dòng); CT thấy dòng báo ⚠️ (8 giây / lần); Cài đặt → "🩺 Lỗi gần đây" (`#errlog-card`, `renderErrLog`: bản, trình duyệt, mở từ biểu tượng hay tab, cỡ màn, danh sách lỗi, nút xoá); lỗi quyền ghi hiện "Không có quyền ghi (luật máy chủ)"; (3) showPage Báo cáo chỉ tìm tab đang mở trong `#page-report` (trước tìm cả trang, có thể lấy nhầm tab trang khác).
- Việc tiếp: D mở app trên máy tính, bấm lại đến khi lỗi, vào Cài đặt → 🩺 Lỗi gần đây chụp gửi.

## v151 (D 11/12/2026) — Gọn đầu tab Lương và NC + tab P.KH

- **Lương và NC**: hàng trên chỉ còn `💵 Lương` · `👷 NC / khoán` · `⋯` (`lg-more-btn` → `lgMoreMenu()` dùng hộp menu thẻ phiếu: 👥 DS nhân viên / 📊 TK nhóm / 👤 TK theo tên). 3 nút cũ vẫn trong DOM (ẩn) cho `setLuongTab` + nút quay lại; đang ở mục nào thì nút ⋯ đổi chữ "⋯ DS nhân viên" và sáng.
- Tháng gọn bên trái (‹ Tháng › + dòng tổng nhỏ), bên phải nút ⋯ (`sal-opt-btn` → `optPanelToggle`) mở khung: Thẻ / Bảng, sắp xếp, ô tìm `sal-search` (không dấu: tên, nội dung, ghi chú, nhóm, người nhận, chức vụ), lọc nhóm, lọc tên, 📥 Nhập nhiều từ Excel. Đang lọc → dòng chip "Đang lọc: … ✕" (`_optChips`), bấm ✕ bỏ lọc đó. Còn lại nút to ➕ Đề xuất.
- **P.KH**: `➕ Đề xuất chi phí Kế hoạch` + `⋯` (`kh-opt-panel`: ô tìm `kh-search`, lọc CT, lọc người, 📊 Thống kê theo tháng) + chip.
- Sửa kèm: các chỗ đọc tab đang mở (`renderLuongActive`, kiểm tab lúc nhắc, nút ← `_navTabWrap`) chỉ lấy nút có `data-tab` (nút ⋯ không có).
- Thử: `smoke112` 16/16 (nút ← từ DS nhân viên về Lương, tìm không dấu, chip ✕, lọc nhóm, Bảng, NC ẩn Excel, P.KH tìm / lọc / thống kê).

## v150 (D 11/12/2026) — ➕ Xin thêm (xin từng lần) + 📦 Đã lấy hàng – treo công nợ + Lương/NC có ô Chờ duyệt thêm / Chờ giải ngân

**A. Xin từng lần** — `p.amount` = tổng DỰ KIẾN (không đổi, vẫn khoá theo `contentSnapshot`); các lần xin ở `p.parts[]` `{amt, ts, by(uid), byName, reason?, base?, cut?}`.
- Form: nút "✂️ Xin trước một phần" → ô "Lần 1 xin trước" (`inp-part1`, phải < tổng), gợi ý "còn X chưa xin" (`_partHint`).
- Thẻ: người lập có nút **➕ Xin thêm** (`partAdd`); CT / GĐ có trong ⋯. Tổng đã xin vượt dự kiến → bắt buộc lý do. Bấm ➕ → `lastRemindAt` = bây giờ (phiếu nổi lên), báo CT + GĐ.
- Phiếu xin cả rồi mới ➕: tự thêm lần `base` = số đề xuất (phần còn lại đã bị đóng thì = số đã duyệt).
- Hàm: `_pAsked` (tổng đã xin = trần duyệt), `_pTotal` (dự kiến = max(amount, đã xin); `partsEnd` có thì = đã xin), `_pCap` (trần; có số chốt v144 thì số chốt), `_askOpen` (có phần đang xin chờ duyệt). `remainUnapproved` dùng `_pTotal` → phiếu chưa xin hết dự kiến nằm ở "Chờ duyệt thêm"; chuông / số đỏ người duyệt chỉ khi `_askOpen`.
- Hộp duyệt tự điền phần đã xin chưa duyệt; duyệt ít hơn được; không vượt `_pCap`.
- "Không duyệt phần còn lại" (`rejectRemain`) trên phiếu xin từng lần: thêm lần âm `cut` (= đã xin − đã duyệt) + `partsEnd` → phiếu hoàn thành; ➕ sau đó tính tiếp.
- 🔔 Giục chỉ nhắc (bỏ hỏi lý do "xin duyệt thêm" v96); phiếu xin từng lần chưa có phần đang xin thì Giục mở hộp ➕. Phiếu chốt số thực tế (`settled` / `settleReq`), mua máy đã nhận hàng, Lương, P.KH: không ➕.
- Báo cáo / thống kê: số đề xuất thay bằng `_pTotal`.

**B. Đã lấy hàng – treo công nợ** — `p.recv {by, name, ts}`. Người lập (⋯ nhỏ trên thẻ của mình), CT / GĐ (⋯) bấm "📦 Đã lấy hàng" khi hàng về trước tiền; bấm được cả sau duyệt tới khi trả đủ.
- Còn nợ `_recvDebt` = (số chốt | đã đóng phần còn lại → số đã duyệt | max(dự kiến, đã duyệt)) − đã chuyển (cả NH giải ngân). Từ chối → 0.
- Không áp cho phiếu BL (`blId`), mua máy TB (`thietbi` / `tbBuy`, v145 riêng), `tbPay`, ký quỹ, tạm ứng, trả cọc, Lương, P.KH (`_recvOk`).
- Hiện: chip trên thẻ, ô lọc "📦 Còn nợ hàng" (`st-recv-box`, ẩn khi 0), cột Nợ treo bảng Theo công trình + chi tiết ô (`_ddItems`), dòng Nợ treo Cân đối, Excel dòng "NỢ HÀNG ĐÃ LẤY", Báo cáo → Người nhận cột "Còn nợ" (chỉ hiện khi có).
- GĐ / CT từ chối phiếu đã lấy hàng → hỏi xác nhận. Bỏ đánh dấu: người lập khi chưa duyệt; đã duyệt chỉ CT / GĐ.
- Sửa kèm: công thức Excel "NỢ TREO" trước chỉ cộng BL TT + thuê máy (sót "NỢ MUA MÁY TREO" của v145) → nay cộng đủ 4 loại.

**C. Lương và NC / P.KH**: dải ô thống kê thêm "Chờ duyệt thêm" và "🏦 Chờ giải ngân" (ẩn khi 0). Phiếu Lương / Nhân công đã duyệt GN được từ v149 (thử lại: OK).

**Luật** (`pva379/proposals/$id`): `parts/$i` (0..19) mỗi lần bất biến; lần mới do người lập / CT / GĐ với `by` = chính mình; `base` chỉ mục 0, ≤ số tiền phiếu; `cut` (số âm) chỉ CT / GĐ. `partsEnd` chỉ CT / GĐ. `recv` không sửa lại được, đặt bởi người lập / CT / GĐ (`by` = mình). Cấp phiếu: gỡ `recv` = CT / GĐ hoặc người lập khi chưa duyệt; gỡ `partsEnd` = CT / GĐ; gỡ `parts` hoặc từng mục 0..19 = chỉ Dũng.

Thử (máy giả lập): `smoke111` 29/29 đúng; smoke110 (v149), smoke89b đúng; smoke109 chỉ sai dòng số phiên bản.

## v149 (D 11/12/2026) — GĐ "Duyệt để ngân hàng giải ngân" (GN)
- D: khi GĐ bấm duyệt có lựa chọn duyệt GN — phần đó thủ quỹ KHÔNG bấm chuyển được (tránh nhầm); NH giải ngân được thì kế toán NH khai vay giải ngân thẳng, chọn phiếu như cũ (nhiều lần, khác NH, khác khế ước). Đề xuất không đổi, chỉ GĐ (vai `hien`) tick.
- Dữ liệu: lần duyệt GĐ có tick → mục `approvedHHistory[i].gn = true`. `_gnApproved` = tổng các mục gn (kể cả mục huỷ số âm `gnCancel`), `_gnPaid` = tổng lần chuyển có `loanId`, `_gnLeft` = phần chờ NH giải ngân, `_quyLeft` = phần thủ quỹ còn được chuyển (= duyệt chính thức − đã chuyển − `_gnLeft`).
- Thủ quỹ: `renderBtnTransfer` khoá "🏦 Chờ NH giải ngân", `doTransfer` / `confirmTransferAmount` / `taFillFull` / nhắc chuyển / chuông / số đỏ (`_navPendingIds`) / menu ⋯ của GĐ đều dùng `_quyLeft`.
- Khai giải ngân thẳng (`_allocProps`, `_loanAllocRead`): chỉ phiếu có `_gnLeft`, tối đa phần đó. `bkApproveLoan`: phiếu đã duyệt GN kiểm theo `_gnLeft`; đề nghị khai trước v149 (phiếu chưa tick) vẫn duyệt được theo số cũ nhưng GĐ phải xác nhận thêm.
- NH giải ngân thiếu: GĐ duyệt khoản vay xong (`bkApproveLoan` hoặc tự khai) → `_gnAskShort` hỏi từng phiếu còn phần GN: OK = huỷ (`_gnCancelAmt`: thêm mục −số `gn:true, gnCancel:true`, phần đó về chờ duyệt / Chờ duyệt thêm), Huỷ = giữ chờ đợt sau. NH không giải ngân gì: menu ⋯ của GĐ "↩ Huỷ duyệt GN phần chưa giải ngân" (`gnCancel`).
- Thẻ phiếu chip "🏦 Chờ ngân hàng giải ngân" (`_gnChip`, `_cardHash` thêm `_gnLeft`); trang Đề xuất ô "🏦 Chờ giải ngân" (`data-f="gn"`, ẩn khi 0); tab Vay NH khung "🏦 Phiếu GĐ duyệt chờ giải ngân" (`_gnWaitHtml`, bấm mở phiếu); kế toán NH có số đỏ (mã `gnw:` → chip Vay). Thông báo duyệt GN gửi CT + người lập + người từng khai đề nghị NH (`_bankKtNames`), không gửi thủ quỹ.
- Luật: mục `approvedHHistory` đã ghi khoá thêm `gn`, `gnCancel` (proposals + khProposals pva379).
- LƯU Ý: deploy âm thầm thì máy thủ quỹ / kế toán NH còn bản cũ — trước khi "phát hành" GĐ chưa có ô tick (chỉ D thấy), không dùng GN thật.
- Thử: smoke110 (giả lập) 16/16; smoke89 bản có tick GN chạy đủ luồng (1 mục sai cũ do tên TK đã chuẩn hoá v131); smoke89b đạt.

## v148 (D 11/12/2026) — ô "Chờ duyệt thêm" trên trang Đề xuất
- D: "thêm 1 mục chờ duyệt thêm, để lọc các khoản mới được duyệt 1 phần chờ thêm ra riêng".
- Thêm ô thứ 6 `data-f="remain"` (`st-remain`, `st-remain-amt`) sau ô Chờ duyệt; `renderStats` IDMAP có lại `remain`. Lọc dùng sẵn `_expenseMatch` case `remain` (`_remainOpen` + đã có số duyệt), tiền = `remainUnapproved` (phần còn chờ).
- Ô Chờ duyệt KHÔNG đổi — phiếu duyệt 1 phần vẫn được đếm ở đó (v29); ô mới chỉ để tách riêng ra xem.
- Thử: smoke109 (giả lập) 6/6.

## v147 (D 10/12/2026) — hướng dẫn cài app trên máy tính
D: "thêm hướng dẫn cài trên máy tính vào app". Cài đặt → khung "📲 Cài app lên điện thoại / máy tính": thêm dòng Chrome (biểu tượng ⬇ cuối thanh địa chỉ → Cài đặt, hoặc ⋮ → Truyền, lưu và chia sẻ → Cài đặt trang dưới dạng ứng dụng), Edge (⋯ → Ứng dụng → Cài đặt trang web này dưới dạng ứng dụng), ghim thanh tác vụ / lối tắt màn hình, máy dùng chung thì đăng xuất. Chỉ đổi chữ, không đổi chức năng.

## v146 (D 09/12/2026) — ô bù khi duyệt bảng kê NH: TK thiếu mới bù, số bù = số thiếu
Lý do: 3 bảng kê ngày 09/12 (TPBank gốc + lãi 2 khế ước ≈ 1,424 tỷ; SHB phí giải toả 1.612.764) — hộp duyệt tự điền số bù = TỔNG TRÍCH dù TK còn tiền (thiết kế v120), không phải người nhập sai.
D chốt: "Nếu TK thiếu mới cần bù, và số bù bằng đúng số thiếu. Thủ quỹ khi bấm bù có thể bấm số khác đi."
- `bkaSum`: mỗi TK hiện "trích · đang có (`cashTotals().byAcct`) · sau trích"; ô bù sẵn = `max(0, trích − đang có)`, đủ tiền thì để trống (= không bù). GĐ vẫn sửa được. Duyệt bảng kê thứ hai trên cùng TK tính theo số dư đã trừ bảng trước.
- Thủ quỹ `openBuPay` / `saveBuPay`: số tiền sửa tự do — nhiều hơn số còn phải bù thì hỏi xác nhận rồi ghi (khung đóng); ít hơn thì có ô "Bù lần này là xong — đóng khung" → `bankBu/<id>/done {by, name, ts}`; `_buLeft` = 0 khi có `done` và đã bù > 0.
- Luật: `bankBu/$id/done` (by = chính mình).
- Thử: `smoke108.js` 8 mục đúng; `smoke83.js` (v120) chỉ khác mục ô bù mặc định (cố ý) + 2 mục giao diện đã sai sẵn từ các bản sau.

## v145 (D 09/12/2026) — nhận hàng máy, TB mua: GĐ bấm, giá trị theo số duyệt, nợ người bán vào chi phí
D chốt: "a, nút nhận hàng ngay khi hàng về, GĐ bấm nhận là hàng về ctr — vẫn là GĐ bấm để không có trường hợp phiếu bị từ chối. b, giá trị máy lấy theo số tiền được duyệt (còn nợ coi như máy 0 đồng, duyệt đến đâu máy tăng giá trị đến đó). c, nợ có tính vào chi phí."
- Thay khung v73 "đã chi xong — kế toán xác nhận": khung Thiết bị "🛒 N phiếu mua máy, TB chưa nhận hàng" liệt kê MỌI phiếu `thietbi` (từ 29/11, không bị từ chối, chưa có máy gắn) — `_tbBuyPending()`. Nút "📦 Đã nhận hàng" chỉ GĐ / CT (`_isApprover()`), người khác thấy "chờ GĐ / CT bấm nhận hàng"; kế toán / GĐ / CT vẫn "Bỏ qua". Thẻ phiếu đề xuất có nút "📦 Đã nhận hàng → vào thiết bị" cho GĐ / CT (`_tbRecvHtml`), nhận rồi thì ghi "📦 Đã nhận hàng vào Thiết bị (N dòng)".
- Hộp nhận hàng (`openTbBuy` / `saveTbBuy`, chỉ GĐ / CT): mỗi dòng nhập GIÁ MUA (điền sẵn từ `tbBuy`, chia theo tỷ lệ nếu giá mua cả phiếu khác tổng các món). Giá mua cả phiếu `_tbBuyT(p)` = số chốt thực tế (v144) / số đã duyệt nếu phần còn lại đã bị từ chối / số đề xuất.
- Máy ghi `buy {pid, ub = giá mua / 1 đơn vị, t0 = tổng giá mua các dòng}`, giữ `srcId p_<phiếu>_<i>`. Giá trị = `ub × SL × số GĐ đã duyệt / t0` (`_tbBuyVal`); máy kế toán / GĐ / CT tự ghi lại `value` khi số duyệt đổi (`_tbBuySync`, chạy theo `_tbRepSyncSoon`). Tách / điều chuyển một phần chép `buy` → giá trị chia đúng theo SL. Máy đã kết thúc giữ giá trị cuối. Hộp Sửa khoá ô Giá trị với máy có `buy`.
- Nợ người bán = giá mua − đã chuyển của phiếu ĐÃ nhận hàng (`_tbBuyDebtList` / `_tbBuyDebtBySite`, theo công trình của phiếu) → cộng vào cột Nợ treo (= vào Tổng chi phí) bảng Theo công trình, dòng "Nợ treo" ở Cân đối (tham khảo, không trừ Còn được tiêu), hộp chi tiết ô (dòng "Mua máy (đã nhận hàng)", 📄 mở phiếu), Excel từng CT ("NỢ MUA MÁY TREO"). Thẻ máy: "🛒 Theo phiếu mua: giá mua · GĐ đã duyệt · đã trả · còn nợ người bán" (phần của dòng máy đó).
- Đã nhận hàng thì phiếu KHÔNG từ chối / xoá được (`rejectBy`, `del` báo xoá các dòng máy trong Thiết bị trước). Phiếu mất / bị từ chối → thẻ máy cảnh báo, giá trị 0.
- Số đỏ ô Thiết bị: khoá `buy:` chỉ còn cho GĐ / CT và chỉ phiếu đã chi đủ mà chưa bấm nhận hàng (kế toán không còn việc này).
- Máy mua cũ (có `srcId`, không `buy`) giữ nguyên giá trị đã nhập. Thẻ phiếu vẽ lại khi danh sách máy về (`_tbBuyRecvKey` trong `_cardHash`, `_tbBuyRerender`).
- Luật: `tb/items/$id/buy` (`pid` chuỗi ≤ 60, `ub` số ≥ 0, `t0` số > 0, không trường khác).
- Thử: `smoke107.js` (máy giả lập) — 19 mục đúng.

## v144 (D 08/12/2026) — chốt số thực tế phiếu chuyển một phần
D chốt: "chốt số là người đề xuất (kế toán), sau đó GĐ duyệt thì thủ quỹ CK. Chỉ xảy ra với phiếu chuyển 1 phần. Không cần giới hạn %. Ảnh thì đương nhiên phải có, không cần thêm."
- Ví dụ: duyệt 800tr, ứng 200tr, cân thực tế 780 hoặc 820tr.
- Nút "⚖️ Chốt số thực tế" (`_sfixHtml` trên thẻ phiếu) chỉ hiện cho NGƯỜI LẬP khi phiếu đã có GĐ duyệt, đã chuyển > 0 và chưa đủ (`_sfixCan`); không áp phiếu P.KH.
- `openSettle` / `saveSettle` → `settleReq {amt, reason, by, byName, ts}`; số chốt ≥ số đã chuyển, khác số đang duyệt, bắt buộc lý do. Người lập huỷ được.
- GĐ (chỉ vai `hien` — luật chỉ vai này đổi `approvedH`) `approveSettle`: thêm 1 lần duyệt CHÊNH LỆCH (âm / dương, `settle:true`) vào `approvedHHistory` → số duyệt chính thức = số chốt; `settled {amt, from, reason, by, byName, okBy, ts}`; đã chuyển đủ thì `transferred`. Từ chối = `rejectSettle`.
- Mục gốc cập nhật theo như sửa phiếu (`_srcEditUp`: tiền thuê kỳ, cọc, phí / ký quỹ BL). Phiếu mua máy nhiều món: hộp xác nhận vào thiết bị chia số đã chi theo tỷ lệ từng món.
- `remainUnapproved` lấy `settled.amt` làm tổng → không đòi duyệt thêm phần chênh. Bỏ lần duyệt chốt (`undoApprove`) → bỏ `settled`, số mục gốc về theo; bỏ toàn bộ phần duyệt GĐ cũng xoá `settled` / `settleReq`.
- Luật: `proposals/$id/settleReq` (người lập hoặc GĐ, `by` = chính mình; giữ nguyên thì ai ghi cả phiếu cũng qua) và `settled` (chỉ GĐ).
- `_cardHash` thêm `settleReq.ts` / `settled.ts`. Lưu ý trùng tên cũ: `_settleHtml` / `_settleCan` là của sổ TẠM ỨNG — không dùng lại.
- Thử: smoke106 (13 mục).

) — phiếu tự lập từ mục gốc: xoá / sửa đi theo nhau
D chốt: "1 gỡ luôn, 2 phải bỏ chuyển tiền mới xoá được, còn đã chuyển thì chặn xoá, 3 ok, 4 được".
- Mục gốc = thiết bị (`tbId`, `tbLot`, `depPid`, `accr[].pid`), bảo lãnh (`blId` / `blFee` / `blDep`, `depPid`, `feePid`, `ext[].pid`, `fees[].pid`), khoản vay (`loanId`). `_srcProps(kind,id)` gom phiếu chưa bị từ chối.
- (1)(2) `_srcDelCheck`: phiếu nào đã chuyển tiền (`_pHasTr`) → CHẶN, báo hoàn tác chuyển tiền trước; còn lại (chưa duyệt / đã duyệt chưa chuyển) gỡ theo vào Thùng rác (`_trashProps`). Không phải GĐ / CT thì chỉ gỡ được phiếu của chính mình chưa duyệt. Chặn thêm: món đầu lô còn món khác, phiếu tiền thuê chung cả lô (xoá phiếu trước), cọc đã về / cọc nhận / tiền thanh lý đã vào TK, ký quỹ / cọc có tiền đi-về, phí BL cũ đã ghi sổ (`feeId`), BL đang chờ thủ quỹ xác nhận. Cọc thuê cũ `tb_<máy>` / ký quỹ BL cũ (old, không trừ tiền) gỡ theo (chỉ GĐ / CT).
- Nối vào: `deleteTb`, `deleteBl` (nay vào Thùng rác, loại `baoLanh` — luật `trash` thêm loại này), `deleteCashRec` (khoản vay).
- (3) `del()` → `_srcCascadeUp(p)`: gỡ `accr` có `pid`, bỏ `depPid` (thiết bị / BL — nút Lập phiếu cọc / ký quỹ hiện lại), bỏ `feePid`+`fee`, `ext[i].pid`+`fee`, dòng `fees[]`. Người không ghi được mục gốc (kế toán với BL đã hiệu lực) → đi đường đề nghị xoá. Phiếu đã chuyển tiền: không gỡ dòng gốc.
- 🗑 trên từng dòng tiền thuê kỳ (`delTbAccr`): gỡ dòng + phiếu (chung cả lô thì gỡ dòng của mọi món).
- (4) `saveEditProposal` → `_srcEditUp(p, amt)`: cọc → `depAmount`; tiền thuê kỳ → `accr.amount` (phiếu lô chia lại `tbLot` theo tỷ lệ); BL → `depAmount` / `fee` / `ext.fee` / `fees.amount`. Không có quyền ghi mục gốc → chặn sửa số (BL ký quỹ theo % → sửa ở Bảo lãnh).
- Thử: smoke105 (14 mục).

 — LÔ THUÊ: nhiều món của cùng 1 bên cho thuê)
- D chốt: cọc CHUNG 1 lần cho cả lô, hoàn khi trả hết lô; tiền thuê kỳ cả lô ra 1 phiếu; khoản kèm (vận chuyển) / giảm giá chia theo tỷ lệ.
- Dữ liệu: máy đi thuê thêm `lot` (= mã món đầu) và món đầu `lotLead:true` (luật `tb/items/$id` thêm 2 trường). Món đầu giữ CỌC CHUNG (`depAmount` / `depPid` / `depId` / `ret`); món khác không có cọc.
- Thêm máy đi thuê: nút "➕ Thêm món thuê cùng bên này" (`_tbLotAddRow`, dòng `.tbl-row`: `tbl-n/q/u/r/ru-<i>`) → `saveTb` tạo thêm các dòng cùng bên cho thuê / ngày nhận / nơi để / loại thuê, cùng `lot`; phiếu cọc (hoặc ký quỹ thuê cũ) ghi "lô N món (…)". Đơn giá thuê trong lô tính cho 1 đơn vị.
- Tiền thuê kỳ cả lô `openTbLotAccr(lot)` / `saveTbLotAccr`: mỗi món số kỳ × SL × đơn giá (`_mulCalc`, sửa tay được), ô "số ngày chung" (`_tblaAll`), ＋ chi phí kèm / − giảm giá (chia bằng `_tbBuyAlloc`) → mỗi món 1 dòng `accr` (cùng `pid`) + 1 phiếu `tbPay 'thue'`, `tbId` = món đầu, `tbLot {mã món: số tiền}`, `site` = công trình nhiều tiền nhất. Hộp tiền thuê kỳ từng món (`openTbAccr`) với món trong lô cũng nhân SL.
- Chia tiền đã trả theo món: `_tbPShare(p, id)` — `_tbPaySum` / `_tbThueOpen` tính phiếu có `tbLot` theo tỷ lệ → nợ thuê từng món / theo công trình đúng.
- Thẻ máy thuê trong lô: dòng "📦 Lô thuê N món · cả lô phát sinh · còn nợ", nút "➕ Tiền thuê kỳ cả lô"; nút cọc (lập phiếu cọc / cọc bị giữ) chỉ ở món đầu.
- Trả máy: hộp có ô "Trả luôn cả lô" (mặc định chọn); bỏ chọn thì chỉ trả món đó, không ghi cọc; trả món cuối (hoặc cả lô) thì cọc về ghi ở món đầu (`ret`, `_tbRetUp` trên món đầu).
- `_tbSplitThue`: điều chuyển / kết thúc MỘT PHẦN máy thuê → phần tách ra vào chung lô, KHÔNG chép cọc / tiền thuê / trả máy (trước v142 chép cả `accr` → nợ thuê bị nhân đôi; máy chưa có lô thì món gốc thành món đầu).
- Thử: smoke104 — 20 mục đúng; smoke79 (v116) vẫn đúng (trừ dòng phiên bản).

## v141 (D 08/12/2026 — đề xuất mua NHIỀU MÓN trên 1 phiếu)
- D: "trên 1 đề xuất có thể nhập nhiều món (3 thanh I350, 3 thanh I200, 1 thanh H…), mỗi cái 1 số tiền khác nhau, cộng vận chuyển — tổng ra 1 phiếu". D chốt: vận chuyển CHIA vào giá trị từng món; tổng KHÔNG sửa tay (làm tròn ở từng dòng hoặc dòng giảm giá); mọi dòng đều là máy, TB (vật tư khác lập phiếu riêng); phiếu lập từ mục Đề xuất giữ như cũ.
- Form Thiết bị → Thêm → 🛒 Đề xuất mua mới: bảng món `#tbq-rows` (dòng `.tbq-row` data-i: `tbq-n/q/u/p/a-<i>`, thành tiền tự nhân kiểu v140) + dòng kèm `#tbq-ext` (`tbq-es/en/ea-<j>`: ＋ cộng thêm / − giảm giá) + tổng `#tbq-tot` (chỉ hiện). Hàm `_tbqAddRow`, `_tbqAddExt`, `_tbqRow`, `_tbqRead`, `_tbqSum`. Đổi loại từ form thêm máy sang mua mang tên / SL / ĐVT vào dòng 1.
- Dữ liệu phiếu: `tbBuy {loc, items:[{name, qty, unit?, price?, amt}], ext?:[{name, amt (âm = giảm)}]}`; phiếu 1 món vẫn kèm `name/qty/unit/price` như v137. desc ≤300 kê các món, note kê từng dòng.
- `_tbBuyAlloc(b)`: chia tổng khoản kèm theo tỷ lệ tiền (món cuối nhận phần lẻ) → `val`. Hộp xác nhận vào Thiết bị điền sẵn từng món theo `val`; `_tbBuySum` so với số đã chi (`#tbb-sum` data-tot), lệch thì báo đỏ + hỏi lại khi lưu.
- Thẻ phiếu (mục Đề xuất) có `<details>` bảng các món (`_tbBuyTbl`, từ 2 món).
- Thử: smoke103 — 14 mục đúng.

## v140 (D 08/12/2026 — số lượng × đơn giá tự nhân, sửa tay để làm tròn)
- D: "Các phần nhập số lượng, đơn giá tự nhân ra số cuối cùng, nhưng cũng cho nhập số vào — thực tế làm tròn nên lệch."
- Hàm chung `_qtyNum` (đọc số đầu ô SL, nhận "12,5 tấn"), `_mulCalc(qId, pId, tId, rate, keep)`, `_mulHint(tId)`, `_mulBack(tId)`; dòng nhỏ `#<ô thành tiền>-mh` (lớp `.mul-hint`).
- Cách chạy: sửa SL hoặc đơn giá → ô thành tiền LUÔN nhảy theo số tự nhân; gõ thẳng ô thành tiền → giữ số gõ, dòng nhỏ ghi "Đã sửa tay — tự nhân a × b = c (lệch ±d) · ↺ Lấy số tự nhân". Lưu số đang hiện trong ô thành tiền.
- Áp dụng 3 chỗ: đề xuất mua máy, TB (`tb-qty` × `tbq-price` → `tbq-amt`, bỏ cờ `dataset.hand` v137 — trước gõ tay 1 lần là thôi tự nhân hẳn); tiền thuê kỳ (`tba-n` × đơn giá thuê → `tba-amt`; chọn phiếu sửa chữa / khấu trừ thì bỏ dòng nhắc); đề xuất vật tư thêm ô **Đơn giá** `plan-inp-price` (lưu `plans[].unitPrice`, thẻ hiện "· đơn giá …"; mở sửa thì giữ số tiền đã lưu, chỉ báo lệch).
- Chưa áp: form Thêm máy công ty / hộp xác nhận mua (chỉ có SL + giá trị, không có đơn giá).
- Thử: smoke102 (máy giả lập) — 15 mục đúng.

## v139 (D 08/12/2026) — Quyền "📖 Xem sổ quỹ (TK ngân hàng)" cho kế toán
D: "thêm 1 mục là xem sổ quỹ (các tài khoản ngân hàng, trừ quỹ tiền mặt) để cấp quyền cho các kế toán có thể xem".
- Cờ `pva379/userRoles/<uid>/bookView` (luật: chỉ `true`, tự ghi hồ sơ phải giữ nguyên — như bankKT). CT bật ô "📖 Xem sổ quỹ (TK ngân hàng)" trong Cài đặt, chỉ hiện cho tài khoản kế toán chưa có bankKT (bankKT đã gồm quyền này). `setUserBookView`.
- `_isBookView()`: thấy nút Cân đối, chỉ tab Sổ quỹ (+ Sổ tạm ứng vốn ai cũng có), mở vào Sổ quỹ (`_cashTabDef`); `_acctHid` ẩn TK nhóm "Tiền mặt"; tổng ghi "các TK ngân hàng"; không nút ghi / chuyển / sửa / xoá / đề nghị xoá; không số chờ ở Cân đối (`_cashBadgeKeys` rỗng). Bấm dòng vẫn mở hộp "Khoản này từ đâu" / phiếu gốc để xem.
- Đọc dữ liệu: luật `cashflow` vốn mở đọc cho người đã duyệt → không đổi luật đọc; ghi sổ quỹ vẫn chỉ thủ quỹ / GĐ / CT.
- Thử: smoke101 đủ mục (cả luật: kế toán không tự bật cờ, không ghi được khoản sổ quỹ).

## v138 (D 08/12/2026) — Gộp "379 · PG" vào "379 · PGBank"
D (ảnh tab Vay: 2 nhóm "379 · PG" 1 dòng và "379 · PGBank" 14 dòng): "2 ngân hàng này là 1, đợt đã sửa mà lẫn".
- Nguyên nhân [có khả năng cao]: v131 `_acctStdRun` chỉ đổi nhãn CÓ tại lúc chạy; khoản ghi sau bằng tên cũ (máy chưa tải tên mới / đề nghị NH khai trước) lại tách nhóm.
- `_lblStd(v)`: nhãn "<công ty> · <tên>" (hoặc tên trần) có tên nằm trong `_ACCT_STD` (không phân biệt hoa thường) → tên chuẩn. Dùng khi gom nhóm bảng kê (`_keTableHtml`) và thẻ (`_keCards`).
- `_lblStdRun()`: máy CT / GĐ mở tab Vay (cạnh `_bankNameFix`) sửa luôn dữ liệu: cashflow `lenderName`, bankpay `bank`, baoLanh `bank`, bankReq `loan.lenderName` (bankReq ghi riêng một lần — lỗi quyền không chặn phần kia). Không hỏi, báo toast.
- Thử: smoke100 đủ mục.

## v137 (D 08/12/2026) — Thiết bị: "🛒 Đề xuất mua mới" → phiếu đề xuất
D: "ở mục thêm thiết bị thêm đề xuất mua mới, có giá tiền và chi tiết, xong ra phiếu đề xuất hiện lên mục Đề xuất để duyệt và chi tiền — 2 cách nhập: bên đề xuất sang thiết bị hoặc ngược lại".
- Ô Thuộc loại (`#tb-kindsel`) thêm `mua` → `openTbBuyReq()`: tên, số lượng, đơn vị, đơn giá (tự nhân ra thành tiền, `_tbqCalc`; sửa tay thành tiền thì thôi tự nhân), thành tiền *, nơi để (`tb-loc`), mua của (payee), thuế, chi tiết. Chỉ `_tbWriter()` (kế toán / GĐ / CT).
- `saveTbBuyReq()` lập phiếu thường costType `thietbi`, `site` = nơi để nếu là công trình, kèm `tbBuy {name, qty, unit, loc, price}`; báo GĐ / CT như phiếu thiết bị khác. Luật `proposals/$id` không có `$other` nên không đổi luật.
- Thiết bị có khung "🛒 n phiếu đề xuất mua … đang chờ duyệt / chuyển tiền" (`_tbBuyOpen`, bấm dòng mở phiếu). Chi đủ → khung v73 "đã chi xong" — `openTbBuy` điền sẵn tên / số lượng / đơn vị / nơi để từ `tbBuy`.
- Cách ngược lại (lập ở Đề xuất, loại chi phí "Máy, TB mua mới") giữ như v73.
- Thử: smoke99 đủ mục.

## v136 (D 08/12/2026) — Dải "🔔 Mới" đầu trang Đề xuất + số trên biểu tượng app
D: "dòng nhắc ảnh chuyển tiền / chưa gửi Zalo là ko cần thiết. Muốn hiện: đề xuất 2, Kế hoạch 3, lương nhân công 4, thiết bị 2, vay 3, bảo lãnh… các khoản chờ GĐ duyệt, mục mới chưa bấm xem — bấm xem thì mất, đã xem mà không duyệt thì không hiện nữa; gọn 1–2 dòng đầu màn hình; số này hiện cả ngoài biểu tượng app".
- `#todo-strip` đầu `#page-home`: chip theo mục (`_TODO_SECS`: Đề xuất, P.KH, Lương NC, Vật tư, Vay, Cân đối, Bảo lãnh, Thiết bị), chỉ mục có món CHƯA XEM — dùng đúng bộ mã v114 (`_navSecKeys` + `pv_seen2_<mục>_<uid>`). Cân đối tách `_cashVayKey` (rp / bkq / bup / buo / bkr / due) = Vay, còn lại = Cân đối.
- Bấm chip → `_todoGo`: Đề xuất đánh dấu đã xem + lọc Chờ duyệt (thủ quỹ: Đã duyệt); Vay → Cân đối tab Vay (bên NH, trừ khi chỉ có trả nợ / đến hạn của vay cá nhân); mục khác mở trang.
- Trang Đề xuất là màn mở app → KHÔNG tự tính đã xem nữa (`_navUnread` / `_navSeeNow` bỏ qua `home`); chỉ bấm chip hoặc nút Đề xuất thanh dưới (`_todoSee('home')`). Cân đối tính đã xem theo tab: tab Vay → món vay, tab khác → phần còn lại (`_cashTabApply` gọi `_navBadgeSoon`).
- CT / GĐ (`_isApprover`) không hiện 2 dòng nhắc ảnh / Zalo; thủ quỹ và người khác giữ nguyên.
- Số trên biểu tượng app = tổng dải (`_appBadge` → `setAppBadge` + `SET_BADGE` cho sw), chuông không đặt số nữa. `sw-pva379.js` nhớ số trong Cache `pv-badge`; app đóng mà có thông báo đẩy thì +1, bấm thông báo không tự trừ; mở app đặt lại đúng số.
- Thử: smoke98 (máy giả lập) đủ mục.

## v135 (D 05/12/2026 "mình muốn bấm xem khoản 523tr là ở đâu, nhấp vào số 523 hay nhấp vào dòng đó, hiện tại mình ko xem được")
- Sổ quỹ: MỌI dòng sinh từ khoản sổ quỹ mang `cid` (mã khoản gốc, gắn trong `cashBookRows`). BẤM 1 LẦN vào bất kỳ chỗ nào của dòng (`tr.cb-row`, `_cbRowClick`; nút trong dòng tự lo):
  - dòng phiếu → mở phiếu gốc (`_ddOpenPid`);
  - dòng khoản sổ quỹ → hộp **"🔍 Khoản này từ đâu"** (`_cbSrc`): số tiền, loại, nội dung, ngày, TK, gốc / lãi, khoản vay gắn (còn nợ, ngày vay) hoặc cảnh báo không gắn, người ghi, kế toán NH khai, người duyệt, đề nghị NH gốc; nút **🏦 Mở khoản vay** (`_cbGoLoan`: sang tab Vay đúng bên NH / cá nhân, bỏ lọc "Còn nợ" + chữ tìm, mở mục, mở lịch sử trả, cuộn + viền cam thẻ) / mở tab Vay mục phí (`_cbGoCf`) / mở tab tương ứng / mở phiếu gốc; nút sửa / xoá / bỏ duyệt đề nghị NH như trên thẻ.
- Bỏ chạm 2 lần ở Sổ quỹ (bấm 1 lần thay); nút 📄 Phiếu giữ. Dòng đầu kỳ không bấm được.
- Thử: `smoke97` (9 mục).

## v134 (D 05/12/2026 "các khoản công nợ ngân hàng đang ko có nút xoá. GĐ bấm duyệt nhầm có thể bỏ duyệt và có thể xoá")
- Đề nghị NH của kế toán NH (`pva379/bankReq`) đã duyệt: tab Vay → Ngân hàng có khung gói "✅ Đề nghị NH đã duyệt (n)" (`_bkDoneHtml`, 40 mới nhất; kế toán NH chỉ xem). GĐ / CT có 2 nút:
  - **↩ Bỏ duyệt** (`bkUndo(id,false)`): gỡ mọi khoản máy GĐ đã ghi lúc duyệt (danh sách `ok.cf`: khoản vay, phí giải ngân, trả lãi / gốc, phí / chi phí khác) → vào Thùng rác; gỡ dòng lãi kỳ đã thêm vào khế ước (`lai/<k>` có `paid` = khoản trả lãi); gỡ khung "Cần bù" sinh từ bảng kê (`src` = mã đề nghị); xoá `ok` + `rej` → đề nghị quay về CHỜ GĐ DUYỆT (kế toán sửa được, GĐ duyệt lại hoặc từ chối).
  - **🗑 Xoá** (`bkUndo(id,true)`): gỡ y như trên rồi xoá luôn đề nghị.
  - Chặn (báo rõ phải gỡ gì trước): khoản vay đã có lần trả / phí ghi SAU gắn vào, đã có lãi kỳ, có phiếu trả gốc / lãi gắn, hoặc giải ngân thẳng đã ghi "đã chuyển" vào phiếu (khi đó xoá khoản vay bằng ⋯ → 🗑 Xóa trước — hàm cũ gỡ lần chuyển khỏi phiếu); khung bù đã được thủ quỹ bù đồng nào.
  - Trên từng khoản sinh từ đề nghị (thẻ vay ⋯, thẻ phí ⋯, dòng trả nợ) thêm nút "↩ Bỏ duyệt đề nghị NH" (`_bkUndoBtn`, gắn vào `cashDelBtn`).
- Khung "Cần bù vào TK" đã duyệt, chưa bù đồng nào: GĐ / CT "↩ Bỏ duyệt" (chỉ đề nghị bù kế toán tự gửi — xoá `ok` + `amount`, về chờ duyệt) và "🗑 Xoá" (`buUndo`).
- Không đổi luật (GĐ / CT đã được ghi / xoá các nhánh này). Thử: `smoke96` (18 mục).

## v133 (D 05/12/2026 "vào sổ quỹ, bấm vào 1 khoản chi trong ngân hàng vẫn chưa nhảy về khoản gốc được")
- Dòng sổ quỹ sinh từ phiếu thay dấu 📄 bằng nút **📄 Phiếu** (`_cbPidBtn`) — BẤM 1 LẦN là mở phiếu gốc (`_ddOpenPid`), không phụ thuộc chạm 2 lần (có máy / trình duyệt nuốt mất chạm 2 lần, hoặc người dùng chỉ bấm 1 lần). Chạm 2 lần vào dòng vẫn giữ. Đầu danh sách xổ từng TK có dòng hướng dẫn khi có dòng gắn phiếu.
- Chưa rõ nguyên nhân cụ thể trên máy D [chưa tái hiện được trên máy giả lập — ở đó chạm 2 lần chạy đúng]. Dòng KHÔNG sinh từ phiếu (phí / lãi NH ghi thẳng sổ quỹ, vay, thu, chuyển nội bộ) vẫn không có nút vì không có phiếu gốc.
- Thử: `smoke95` (17 mục).

## v132 (D 05/12/2026 "nhấp 2 lần vào 1 khoản nó nhảy về đề xuất gốc" + "trong phần vay mỗi mục bấm vào ra bảng thống kê… gom theo ngân hàng, sắp mới → cũ… bảng kê và các phiếu cũng gom theo từng ngân hàng, bấm vào sẽ ra chi tiết")
- **Sổ quỹ**: `cashBookRows()` gắn `pid` cho dòng sinh từ phiếu (lần chuyển, hoàn ứng / nộp lại tạm ứng) và khoản sổ quỹ có `fromProposal`. Dòng có pid (và người xem được phiếu, `_cbPidOk`) hiện 📄 + `class="dd-row" data-pid` (`_cbPidA`) ở cả danh sách xổ từng TK (`_bookAcctDetail`) lẫn bảng dưới → chạm 2 lần = bộ bắt chạm v129 → `_ddOpenPid` mở phiếu gốc.
- **Tab Vay — bảng kê** đầu mỗi mục (Vay mới, Vay cũ / nợ tồn đọng, Phí và lãi NH, Phí bảo lãnh, Chi phí khác NH): `_keTableHtml(k, cols, rows, group)` kiểu Excel (`.xl-tbl`), xếp MỚI → CŨ, dòng TỔNG. MỞ SẴN; bấm tiêu đề "📋 Bảng kê" thu lại (`keToggle`, nhớ máy `pv_keclosed`). Cột khoản vay: Ngày · nội dung / (Cá nhân: Người cho vay) / Số vay / Đã trả gốc / Còn nợ gốc / Lãi còn nợ (ẩn nếu 0) / Hạn trả. Mục phí: Đã chi (khoản sổ quỹ + phần phiếu đã chuyển) / Chờ chi (phiếu duyệt chưa chuyển, ẩn nếu 0).
- **Gom theo ngân hàng (chỉ bên 🏦 Ngân hàng)**: trong bảng mỗi NH 1 dòng tổng (`tr.ke-gh`), bấm xổ dòng chi tiết (`_keGrpTog`, nhớ `pv_kegrp`); thẻ chi tiết phía dưới cũng gom theo NH (`_keCards`, khung xanh "🏦 tên · n khoản · còn nợ / đã chi"), bấm xổ, trong nhóm GIỮ thứ tự cũ (khoản vay: còn nợ trước). Chỉ 1 NH hoặc đang gõ ô tìm thì tự mở. Tên nhóm = `lenderName` (khoản vay, dạng "379 · SHB" — tách theo công ty), `bank` (khoản phí sổ quỹ), phiếu phí / lãi theo khế ước gắn (`loanId`) hoặc người nhận, phiếu phí BL theo `baoLanh[blFee].bank`, phiếu chi phí khác theo người nhận. Phiếu "Phí và lãi NH" thôi đứng riêng (`bankpay-prop-list` để trống), gom chung vào nhóm NH. Bên 👤 Cá nhân: bảng phẳng, thẻ không gom.
- Chạm 2 lần dòng bảng kê: dòng phiếu → mở phiếu; dòng khoản vay / khoản sổ quỹ (`tr.ke-row data-kc`) → `_keJump`: mở nhóm thẻ nếu đang thu, cuộn tới thẻ (`loan-card-<id>`, `cf-card-<id>` mới thêm vào `_cfCardHtml`), viền cam 1,8 giây.
- Không đổi dữ liệu / cách tính / luật. Thử: `smoke94` (15 mục).

## v131 (D 05/12/2026 "đúng hết rồi lấy theo tên đề xuất")
- Chuẩn hoá tên tài khoản ngân hàng: SH → SHB, LP → LPBank, PG → PGBank, TP → TPBank, Vietin → VietinBank, Vietcom → Vietcombank, Tech → Techcombank, TP / Tech / Vietin Trang → TPBank / Techcombank / VietinBank (Trang); MSB, MB, BIDV, Vietbank giữ (`_ACCT_STD`).
- `_acctStdRun()` chạy 1 lần trên máy CT khi đã tải xong meta + cashflow + baoLanh + bankReq: hỏi xác nhận rồi ghi MỘT lần `meta/accounts/<k>/name` + mọi nhãn chữ "<công ty> · <tên cũ>" ở `cashflow/*/lenderName|bank`, `baoLanh/*/bank`, `bankReq/*/loan/lenderName` (để `_blBankKey` vẫn ra đúng TK, "Theo ngân hàng" không tách đôi). Không đụng `editReq` đang chờ, không đụng tên ngân hàng gõ tay không kèm công ty, không đụng số tiền. Nhóm đã có tên mới thì bỏ qua tài khoản đó (tránh trùng).
- `DEFAULT_ACCOUNTS` (nạp sổ mới) đổi theo tên chuẩn.
- Thử: smoke93 OK.

## v130 (D 05/12/2026 "danh sách người đề xuất sao lại mờ thế này")
- Lỗi từ v102: `_nameSyncRun` ghi `meta/persons` thành MẢNG CHỮ → Cài đặt (`p.name`) ra dòng trống, ô chọn người đề xuất (`_proposerOptions`) mất các tên gõ tay, chức vụ mất.
- Sửa: `_normPersons()` — mọi lần nạp (localStorage, Firebase meta, định dạng cũ, sau đồng bộ) đổi chữ → `{name, role:''}`, bỏ rỗng / trùng. `_nameSyncRun` giữ `{name, role}` (đổi tên giữ chức vụ). Không tự ghi lại dữ liệu; lần CT thêm / xoá người, danh sách lưu lại dạng đúng.
- Chức vụ của những người đã bị đồng bộ thành chữ thì đã mất (lấy lại được từ bản sao lưu nếu cần).
- Thử: smoke92 OK.

## Tác vụ cấp quyền kế toán ngân hàng (D 05/12/2026 "gán quyền ngân hàng cho …")
- `cap-quyen-nganhang-pva379.yml` (gõ `NH`) + `scripts/cap-quyen-nganhang-pva379.js`: bật `userRoles/<uid>/bankKT` cho đúng 1 tài khoản (so mã băm TỪ CUỐI của tên, giữ dấu; khớp ≠ 1 thì bỏ qua). Quyền NH chỉ chạy khi có vai Kế toán (`_isBankKT` = bankKT && `_isKT()`) → tài khoản đang Thành viên được thêm `role2 = 'ketoan'`; thủ quỹ / GĐ / CT / CB CT bỏ qua. Chỉ ghi bankKT / role2, nhật ký chỉ in số lượng.
- Người được cấp phải tải lại app (cờ bankKT đọc lúc đăng nhập). Về sau CT bật / tắt ở Cài đặt → ô "🏦 Phụ trách ngân hàng" (chỉ hiện ở tài khoản có vai Kế toán).

## v129 (D 05/12/2026 "nhấp 2 lần vào số nào sẽ xổ toàn bộ chi tiết của số đó" + "ở tab thu vẫn có bảng nhưng chỉ hiện khoản thu")
- Bảng Theo công trình (Cân đối → Tổng quan, Tổng quan KT NH, Báo cáo → Công trình): mỗi ô số có `data-dds` (công trình, `*` = dòng TỔNG) + `data-ddc` (thu / chi / no / tcp / diff / kq / all = ô tên). Chạm 2 lần (điện thoại 2 chạm < 350 ms, máy tính dblclick, chặn chạy 2 lần trong 700 ms) → `openSiteDetail(site, col)` mở hộp `#dd-modal`: từng khoản, mới nhất trên, dòng cộng từng phần.
- `_ddItems(site)` dựng danh sách ĐÚNG theo `cashBySite`: thu (cashflow in), đã chi (từng lần chuyển phiếu, trừ kyquy / tracoc / ứng CB CT kỳ đã chốt; cộng phân bổ chốt sổ CB CT + dòng CB CT đang giữ − ktthu), ký quỹ còn treo, nợ treo (BL TT `_blDebt` + thuê máy `_tbRentDebt`). Cộng lại lệch số trong ô → dòng đỏ "lệch … — báo CT kiểm tra".
- Dòng có phiếu (📄) chạm 2 lần → `_ddOpenPid`: đóng hộp, mở thẻ phiếu (Đề xuất / P.KH / Lương theo `kind`), kiểm `_canSeeP`.
- Tab Thu: `_thuSiteTableHtml()` — bảng Thu theo công trình × nguồn (Chủ đầu tư / Thầu chính / LĐ chuyển khoản / Khác, cột không có số thì ẩn), khoản không gắn CT → "Chung công ty", dòng TỔNG; ô nguồn `data-ddc="src:<nguồn>"`.
- Quyền: ai thấy bảng nào thì chạm xem chi tiết bảng đó, không mở thêm. D chọn (a): kế toán vẫn xem qua Báo cáo, KHÔNG mở lại Cân đối (giữ chốt v14).
- Đợt 2 (chưa làm, chờ D): bảng theo tài khoản ở Tổng quan + các ô lớn (Còn nợ vay, Phiếu đã duyệt chưa chuyển…).
- Thử: smoke91 (20 mục OK).

## v128 (D 05/12/2026 "các phần chú thích ở đầu các mục bỏ hết đi, hướng dẫn cho từng mục cho hết vào cài đặt cho các trang gọn gàng" + "Phần thu đang hiện ra 1 bảng nguyên như bên tab tổng quan, phần thu chỉ hiện khoản thu thôi")
- Bỏ chú thích đầu trang / đầu tab: Cân đối (khung đầu `.tab-desc`, Thu, Ký quỹ, Chi riêng, Tạm ứng, Sổ quỹ), Lương và NC (đầu trang + DS nhân viên), Vật tư (đầu trang + Danh sách + Luân chuyển), Bảo lãnh, Hợp đồng, Sổ thu chi CB, Báo cáo → Công trình (dòng mở đầu) / Người nhận (chỉ còn dòng "Đang lọc …" khi có lọc), P.KH → Thống kê (mẹo chạm 2 lần), chân trang Tổng quan ("Số ghi đủ đơn vị đồng…"), chú thích dưới bảng Theo công trình.
- Tất cả chuyển vào Cài đặt → thẻ mới `#guide-card` "📚 Hướng dẫn từng mục" (7 mục bấm xổ: Cân đối, Lương và NC, Vật tư, Báo cáo, Bảo lãnh, Hợp đồng, Sổ thu chi CB), ngay dưới "Hướng dẫn nhanh".
- GIỮ: gợi ý dưới từng ô nhập trong form (Đề xuất, hộp thoại), chữ nhỏ giải thích từng con số ở Tổng quan, phần giải thích trong các thẻ của Cài đặt.
- Tab Thu: bỏ bảng Theo công trình (`renderCashInSrc`), chỉ còn Tổng đã thu + theo nguồn + danh sách khoản thu; bảng vẫn ở Tổng quan và Báo cáo → Công trình.
- Thử: soát chữ nhỏ đầu trang mọi trang / tab bằng máy giả lập (`scan-notes.js`), cân thẻ div từng trang khớp bản trước, `shot128.js` 4 mục đúng, `smoke90.js` (v127) đúng trừ dòng số phiên bản.

 "các bảo lãnh thanh toán có tên công trình, thì giá trị hạch toán vào chi phí công trình luôn" — chốt: "A, tính đủ thành nợ treo, tổng chi phí vẫn có số đó, trả bảo lãnh thì hết nợ treo thành khoản chi chính thức. Ra cả cân đối, báo cáo, phần xuất")
- Nền đã có từ v69: nợ treo BL TT (+ thuê máy v74) theo công trình = `_blDebt` (giá trị − giảm trừ − đã chuyển theo phiếu gắn `blId`), cột Nợ treo + Tổng chi phí (= Đã chi + Nợ treo) trong `_siteTableHtml` (dùng chung Cân đối và Báo cáo → Công trình).
- v127: cột "Thu − chi" khi có nợ treo đổi thành "Thu − tổng chi phí" (= thu − đã chi − nợ treo; chạm ô xem thu − đã chi tiền thật), cả dòng TỔNG; chú thích dưới bảng viết lại.
- Excel từng công trình (`_siteRows` / `exportSiteExcel`): thêm dòng "NỢ THUÊ MÁY TREO" (cho khớp cột Nợ treo), dòng tổng "NỢ TREO (BL TT + thuê máy)", thêm dòng "THU − TỔNG CHI PHÍ".
- Chống tính 2 lần: `_blAskLink` khi gửi phiếu thường (không từ thẻ BL, không tạm ứng / ký quỹ / phí BL) mà cùng công trình + người nhận trùng Đơn vị nhận của BL TT còn nợ treo (so không dấu, chứa nhau) → hỏi gắn vào BL (OK = `blId`).
- Thử: `smoke90.js` 8 mục đúng.

 "Ví dụ vay 1 tỷ, chi cho cty A theo phiếu đề xuất của Trang, chi lương B theo phiếu Hằng, số còn lại rút TM về Trang" — "kế toán ngân hàng hoặc Hiền đều ghi được"; "chuyển sang THHD hoặc 379 đều thao tác được")
- Giải ngân thẳng (v32) trước chỉ thủ quỹ / GĐ thấy. Nay kế toán NH khai được trong đề nghị vay mới: tích "Giải ngân thẳng", kê dòng Trả phiếu (phiếu chi / P.KH / Lương và NC ĐÃ DUYỆT còn phải chuyển) + dòng Về TK (TK bất kỳ công ty: 379, PVA, 279, THHD, Tiền mặt); tổng = số vay. Phí GN vẫn ở ô phí riêng của kế toán (`loan-ktfee-wrap`; ô phí trong khung phân bổ `#loan-dfee-wrap` ẩn với kế toán NH).
- `bankReq/<id>/loan` thêm `direct:true` + `alloc[]` (luật: không kèm old / acct; dòng prop có pid, dòng acct có acct tồn tại).
- `bkApproveLoan`: đề nghị giải ngân thẳng chỉ GĐ (Hiền, `_isTreasurer()`) duyệt — CT bấm thì báo; kiểm lại từng phiếu theo số còn phải chuyển HIỆN TẠI (đã chuyển bớt thì chặn, bảo từ chối để kế toán khai lại); duyệt = ghi khoản vay `direct` + `alloc` (kt = người khai) + phí GN, rồi `_loanApplyDirect` ghi lần chuyển "từ khoản vay" vào phiếu (lỗi thì nút "Ghi lại vào phiếu" trên thẻ vay).
- `bkEdit` hiện lại các dòng phân bổ; thẻ đề nghị có dòng "🔀 Giải ngân thẳng" (`_bkAllocTxt`).
- Lưu ý chưa làm: vay đứng tên một công ty mà tiền về TK công ty khác → app không ghi công nợ nội bộ giữa 2 công ty.
- Thử: `smoke89.js` 14 mục đúng, `smoke89b.js` (phiếu đã chuyển bớt → chặn duyệt). `smoke17.js` (v32) chỉ sai 3 mục cũ có sẵn trên bản trước (phiên bản, thẻ v122, xoá v51).

 "Mục ngân hàng cho vay có thể gõ thêm ngân hàng khác nhé? Hiện đang ko gõ được")
- Nguyên nhân: ô "Ngân hàng cho vay" từ 8 dòng trở lên mở hộp gõ tìm (v52 `_cbxOpen`); gõ tên NH chưa có → "Không thấy", mục "Ngân hàng khác (gõ tên)…" bị lọc mất nên không tới được ô gõ tên.
- Sửa `_cbxOpen`: ô có mục `__khac` thì mục đó LUÔN hiện cuối danh sách; ô có `data-other="<id ô chữ>"` mà người dùng đã gõ → dòng "➕ Dùng tên “…” (ngân hàng khác)": chọn = chọn `__khac` + điền chữ vừa gõ vào ô chữ + đặt con trỏ ở đó (Enter khi không khớp NH nào cũng chọn dòng này).
- Gắn `data-other`: `#loan-inp-bank` → `#loan-inp-name` (form vay / đề nghị NH của kế toán NH), `#bl-bank-sel` → `#bl-bank` (Bảo lãnh). `_loanBankUi(1)` khi đổi ô: chọn NH khác thì con trỏ vào ô tên.
- Thử: `smoke88.js` (máy giả lập) 10 mục đúng.

 "trên mục bảo lãnh, khi chưa duyệt thì bảo lãnh được sửa, nhưng chỗ phí không sửa được, như vậy phải làm lại rất mất công")

- Hộp Sửa BL chưa duyệt (`openBlModal`, từ v94 BL đã duyệt không mở được nên hộp luôn ở chế độ chưa duyệt): các dòng **phí theo kỳ** (`fees[]`) và **gia hạn** (`ext[]`) đã nhập hiện thành ô sửa được (`_blFeeAdd(pre)` / `_blExtAdd(pre)` điền sẵn ngày, số tiền, TK; giữ `ts` / `by` / `byName` qua `data-*`), sửa số / ngày hoặc ✕ bỏ dòng. Dòng đã thành phiếu (`pid` / `feeId` — phiếu đã duyệt được giữ khi "↩ Bỏ duyệt") hiện 🔒, không sửa.
- Ô Ngày hết hạn hiện ngày GỐC (`ext[0].from`) khi BL có gia hạn, để gia hạn sửa lại không bị chặn "phải sau ngày hết hạn"; lưu xong ngày hết hạn = lần gia hạn cuối như cũ. Bỏ hết gia hạn → `ext` xoá, hết hạn về ngày gốc.
- `saveBl`: `fees` = dòng có phiếu (giữ nguyên) + các ô trên form; `ext` = dòng có phiếu + các ô trên form (from tính lại nối tiếp); rỗng thì xoá trường. Phí ban đầu (`fee`) khoá khi đã có `feePid` / `feeId` (phiếu đã duyệt giữ lại khi bỏ duyệt).
- Không đổi luật. Thử: `smoke87.js` 7 OK (KT sửa phí kỳ / thêm kỳ / bỏ gia hạn / sửa phí ban đầu → GĐ duyệt ra phiếu đúng số mới → bỏ duyệt khi 1 phiếu phí đã duyệt → dòng đó khoá, dòng khác sửa được). `smoke81` chỉ sai mục số phiên bản cũ.

## v123 (D 04/12/2026 "sửa chữ viettin sai chính tả và gộp cho mình")

- `_bankNameFix()` (gọi đầu `renderLoanList`): máy CT / GĐ (`_isApprover()`, luật cho sửa ô `bank`) mở tab Vay → mọi khoản `cashflow` type `bankpay` có tên ngân hàng (bỏ dấu, bỏ khoảng trắng, chữ thường) khớp khoá trong `_BANK_NAME_FIX` (`{viettin:'Vietin'}`) được ghi lại tên đúng trong một lần `update`, đẩy lại Google Sheet (`syncCashToSheet`), báo toast. Không còn khoản sai thì không làm gì (không cần cờ). Thêm cặp sửa khác thì thêm vào `_BANK_NAME_FIX`.
- Thủ quỹ / kế toán mở không làm gì. Thử: `smoke86.js` 4 OK.

## v122 (D 04/12/2026 "giao diện hiện trên đth khi màn hình nhỏ đang rối quá… có đưa nút xoá, Phan Thu Trang không cần hiện, cho gọn" + "khi đã bấm vào vay thì toàn bộ phần trên (tổng quan…) không hiện ra nữa, muốn quay ra thì bấm nút back" + "chỗ này [Phí và lãi NH] nhìn khiếp quá")

- Chỉ đổi hiển thị, không đổi luật / dữ liệu.
- Vào tab Vay → ẩn khung đầu trang Cân đối `#cash-head` (tiêu đề + hàng tab con) trong `_cashTabApply` (thân cũ của `setCashTab`; `setCashTab` vẫn là hàm được `_navTabWrap` bọc nên nút ← về tab trước). Vào lại trang Cân đối từ thanh dưới (`showPage('cash')` không phải lúc `_navRestoring`) mà đang ở Vay → về Tổng quan (hoặc Tạm ứng nếu không xem được Tổng quan), gọi thẳng `_cashTabApply` để không thêm bước ←.
- Khung tổng đầu mục (`_loanSplitHtml(list, old)`): bỏ bảng nhiều cột → lưới 2 cột Đã vay (nợ cũ: Nợ ghi nhận) / Đã trả gốc / Lãi đã trả / Lãi còn nợ (2 ô lãi chỉ khi có). Tổng + số khoản đầu mục tính theo chữ tìm (`qLoans`, `qOld`), KHÔNG theo ô lọc tình trạng. Bỏ dòng "Tổng: … Còn nợ" (`#loan-sum` / `#oldloan-sum` chỉ còn ghi chú NH trả thẳng / trả nợ chờ duyệt).
- Ô lọc mặc định "Còn nợ" (khoản trả hết ẩn, chọn "Tất cả" để xem). Ô tìm chữ gợi ý ngắn.
- Thẻ khoản vay (`_loanCardHtml`): dòng 1 tên người / NH cho vay (`lenderName`, không có thì nội dung) + còn nợ; dòng 2 nội dung · ngày dd/mm/yy (`_dmy2`) · lãi suất · TK; đã trả một phần thì "đã trả gốc x / y" + thanh xanh; nút Trả nợ · Lãi kỳ (KT NH: Trả lãi · Trả gốc · Đề nghị bù) · ⋯. ⋯ (`loanMoreToggle`, nhớ mở trong `_loanMoreOpen`) chứa Đổi TK / Sửa / Xoá. Không hiện người ghi. Lịch sử trả đã xong gói vào `<details>` "Lịch sử trả (n)"; trả nợ đang chờ duyệt / có đề nghị sửa, xoá vẫn hiện ngoài.
- Bên Cá nhân 1 nút "➕ Thêm khoản vay cá nhân" → `openCnAddMenu()` chọn Khoản vay mới / Nợ tồn đọng cũ (`loanAdd`). Mục nợ cũ bên cá nhân đổi tên "📜 Nợ tồn đọng cũ (cá nhân)".
- Phí và lãi NH: bỏ câu giải thích + dòng "Lãi đã trả theo khế ước" riêng + chuỗi từng NH dài; khung tổng lưới Số lần / Phí + lãi / Trả gốc (khi có) / Lãi theo khế ước (khi có) + `<details>` "Theo ngân hàng (n)" (gộp tên khác hoa / thường bằng `_mnNorm`). Thẻ phí + Chi phí khác NH dùng `_cfCardHtml` (tên + số tiền, dòng phụ `_cfSub` loại · ngày · TK, ⋯ chứa đổi TK / sửa / xoá, không người ghi).
- Thử: `smoke85.js` 25 OK (màn 375px, không tràn ngang). `smoke83` còn 1 mục cũ (4 nút panel KT NH — đã chuyển lên thanh từ v121), `smoke84` mục chữ nút Cá nhân cũ — đúng thiết kế mới.

## v121 (D 04/12/2026 "giao diện ko ổn. Bấm vào vay chia luôn 2 mục vay NH và vay Cá nhân… vay cá nhân cũng có ghi có khoản vay và ghi nợ tồn đọng, xong thống kê cũng chia 2 mục")

- Tab Vay: trên cùng 2 nút to `#loan-side-sw` 🏦 Ngân hàng / 👤 Cá nhân, ngay dưới là thanh nút thêm `#loan-add-bar` (`_loanAddBarHtml()`), rồi ô tìm. Bỏ thẻ tiêu đề cũ + 4 nút khai trong khung kế toán NH (đã chuyển lên thanh).
- Bên Ngân hàng: nút "➕ Thêm khoản ngân hàng" (`openNhAddMenu()`) → bảng chọn. GĐ / CT: Khoản vay mới · Khoản vay cũ · Phí NH (`openBankPayModal('laiphi')`) · Lãi vay (`pickLoanForLai()` chọn khoản rồi ➕ Lãi kỳ) · Chi phí khác (`openBankPayModal('khac')`) · Trả gốc khoản ngoài sổ (`openBankPayModal('goc')`). KT NH ("Khai khoản ngân hàng (GĐ duyệt)"): vay mới / vay cũ / phí / lãi / trả gốc / chi phí khác / bảng kê nhiều dòng / đề nghị bù — đều đi bankReq / bankBu như v120. Thủ quỹ bên NH không có nút thêm.
- Bên Cá nhân (`_cashWriter()`): "Ghi khoản vay cá nhân" (`loanAdd('cn',false)`) và "Ghi nợ tồn đọng cũ" (`loanAdd('cn',true)`). `loanAdd` đặt `_loanFixSide` → `openLoanModal` khoá loại người cho vay + cờ cũ (ẩn 2 ô đó, tiêu đề hộp theo loại), `loan-modal-overlay.dataset.fix`.
- `BANKPAY_KIND.khac` 'Chi phí khác NH' (hộp bankpay nhận kind khac). Tổng quan: dòng phụ "Còn nợ vay" chia Ngân hàng / Cá nhân (`_noVaySplitTxt()`); bảng tổng đầu mục tab Vay vẫn tách 2 phần như v110.
- Không đổi luật, không đổi dữ liệu. Thử: `smoke84.js` (13 OK).

## v120 (D 04/12/2026 "kt ngân hàng tạo và có thể tự đề xuất… bảng kê… khi chưa duyệt sửa thoải mái, duyệt rồi phải duyệt sửa… thủ quỹ chi trả cá nhân, nợ ngân hàng do kt ngân hàng làm") — đợt 2/2
- **Nhánh đề nghị `pva379/bankReq/<id>`** (chưa đụng sổ quỹ): kind `loan` (`loan{amount, desc, date, due, lenderName, rate, old, acct, fee, feeAcct}`) hoặc `ke` (bảng kê `lines/<i>{date, acct, kind lai|goc|phi|khac, loanId, ky, amount, note}`; lãi / gốc bắt buộc khế ước, lãi bắt buộc tháng). Kế toán NH tạo / sửa / huỷ đề nghị CỦA MÌNH khi chưa có `ok`; GĐ / CT ghi `ok {by, name, ts, cf, off}` hoặc `rej {…, note}`. Bị từ chối: kế toán NH sửa gửi lại (mất `rej`) hoặc huỷ.
- **GĐ duyệt = máy GĐ ghi khoản thật** vào `cashflow` với `kt` = uid kế toán NH, `ktName`, `okH` = GĐ, `byName` = tên kế toán NH:
  - vay mới → `loan` (lender nh, acct = TK nhận) + phí giải ngân `bankpay laiphi` có `loanId`; vay cũ → `loan old` (không TK, không cộng tiền).
  - bảng kê: lãi → `repay` interest + `ky` (+ dòng `lai/<k>` đã trả nếu tháng đó chưa có); gốc → `repay` principal (chặn vượt còn nợ); phí → `bankpay laiphi`; chi phí khác → `bankpay` kind **`khac`** (mới; cashTotals cộng vào `bankLaiPhi` + `bankKhac`). GĐ bỏ tick dòng sai (`ok/off`).
- **Khung "Cần bù vào TK"** `pva379/bankBu/<id>{acct, req, amount, reason, src, loanId, by, byName, ts, ok, rej, paid/<mã khoản chuyển>}`: duyệt bảng kê thì GĐ nhập số bù từng TK (mặc định = tổng bị trích, 0 = không bù) → tạo sẵn `ok`; kế toán NH tự đề nghị (`openBuReq`, cả nút "🆘 Đề nghị bù cho khoản này" trên khế ước sắp hạn) → GĐ duyệt số (`buApprove`) / từ chối. Thủ quỹ (hoặc GĐ / CT) **💸 Bù** (`openBuPay`): chọn TK nguồn → khoản `xfer` + `paid/<mã>`; còn lại = amount − tổng paid có khoản chuyển còn tồn tại; bù đủ thì đóng. Khung hiện ở Tổng quan (KT NH, thủ quỹ, GĐ, CT) và tab Vay → Ngân hàng (`renderBankKtPanel`).
- Tab Vay → Ngân hàng: panel kế toán NH (➕ Khai vay mới / 📜 Khai vay cũ / 🧾 Bảng kê NH trích TK / 🆘 Đề nghị bù TK), danh sách đề nghị chờ duyệt (GĐ ✅ Duyệt… / ✖ Từ chối; người khai ✏️ Sửa / 🗑 Huỷ). Form vay dùng chung `openLoanModal` — kế toán NH: ẩn "Vay của" + "Nợ cũ", TK chỉ TK ngân hàng, ô phí giải ngân `loan-ktfee-wrap`, nút "Gửi GĐ duyệt" (`submitLoanReq`). Bảng kê `openBankKe` (nút "📅 Điền lãi kỳ này" = 1 dòng lãi mỗi khế ước còn nợ, số = kỳ trước; cảnh báo trùng tháng `_laiKyDup`). Thẻ khế ước NH của kế toán NH: 💸 Trả lãi / 💰 Trả gốc (= bảng kê 1 dòng).
- **Thủ quỹ thôi ghi nợ NH**: thẻ khế ước NH không còn "💸 Trả nợ" / "➕ Lãi kỳ" với thủ quỹ (GĐ / CT vẫn có); vay cá nhân giữ nguyên.
- **Phiếu đề xuất**: 2 mục mới `nhlaiphi` "Phí và lãi NH", `nhkhac` "Chi phí khác NH" (cả `_CT_FREE` + luật đổi mục sau chuyển). Phiếu "Trả nợ vay" (`tranovay`) bắt chọn khế ước (hoặc "Khoản ngoài sổ"), "Phí và lãi NH" chọn khế ước nếu là lãi → trường `loanId` (luật như blFee). Tiền đã chuyển của phiếu gắn khế ước tự cộng vào `loanRepaid` (`_propLoanMap`: tranovay = gốc, nhlaiphi = lãi) và trừ `noVayGoc` / `noVayCuGoc` — không ghi `repay`, không trừ TK hai lần. Mục Phí và lãi NH / Chi phí khác NH liệt kê cả phiếu. Chỉ gắn khế ước lúc LẬP phiếu (form sửa phiếu chưa có ô này).
- **Sửa sau duyệt**: kế toán NH chỉ gửi `editReq` / `deleteReq` trên khoản có `kt` = mình (luật `.write` riêng; mọi trường khác vẫn đóng băng); GĐ duyệt như cũ. Luật thêm: `pending` chỉ đặt lúc tạo khoản; dòng `lai` mới chỉ thủ quỹ / GĐ / CT.
- Chấm đỏ Cân đối (`_bankBadgeKeys`): GĐ / CT — đề nghị chờ duyệt + đề nghị bù; thủ quỹ / KT NH / GĐ — khung còn phải bù; KT NH — đề nghị bị từ chối.
- Thử: `smoke83.js` 47 mục đạt; smoke82 sửa 1 mục (panel kế toán NH nay có nút khai vay).

## v119 (D 04/12/2026 "thêm quyền cho 1 người làm ngân hàng… tách phần vay thành 2 phần, ngân hàng 1 tab riêng, cá nhân 1 tab riêng") — đợt 1/2
- Cờ **kế toán ngân hàng** `pva379/userRoles/<uid>/bankKT` (CT bật ô "🏦 Phụ trách ngân hàng" trong Cài đặt, chỉ hiện với tài khoản kế toán / vai thêm kế toán; `setUserBank`). Luật: tự ghi hồ sơ phải giữ nguyên bankKT.
- `_isBankKT()` = cờ + `_isKT()` + không phải CT / GĐ / thủ quỹ. `_cashTabOk(tab)`: kế toán NH thấy Cân đối với tab `BANK_KT_TABS` = Tổng quan, Thu, Ký quỹ, Vay, Tạm ứng, Sổ quỹ (không Chi riêng). `_oneAcct()` = false cho kế toán NH (thấy từng TK), `_acctHid(k)` ẩn TK nhóm "Tiền mặt".
- Tổng quan kế toán NH (`_bankSummaryHtml`, D chọn cách b): tiền trong TK ngân hàng, còn nợ vay NH (gốc + lãi), ký quỹ treo, số dư từng TK NH (bấm → Sổ quỹ), vay mới / vay cũ còn nợ, nhắc khế ước sắp hạn, bảng Theo công trình. Không tiền mặt, chi riêng, Còn được tiêu; ẩn biểu đồ tháng.
- Sổ quỹ kế toán NH: chỉ dòng của TK ngân hàng (khoản vay cá nhân về TK NH vẫn hiện vì là giao dịch thật của TK đó).
- Tab Vay: nút **🏦 Ngân hàng / 👤 Cá nhân** (`_loanSide`, `setLoanSide`; kế toán NH cố định Ngân hàng). Dữ liệu không đổi — chia theo `lender` (`canhan` = cá nhân, còn lại = NH, `_loanIsNh`). Bên NH 5 mục: Vay mới, Vay cũ, Phí và lãi (bankpay trừ phí BL và kind `khac`, kèm dòng lãi đã trả theo khế ước NH), **Phí bảo lãnh** (`renderBlFeeSec`: phiếu `phibl` + bankpay phí BL ghi trước v89 theo `_blFeeCfIds`), **Chi phí khác** (`renderNhKhacSec`: bankpay kind `khac` — đợt 2 mới có chỗ khai). Bên cá nhân: Khoản vay, Khoản cũ.
- Nhắc hạn: `_loanDueDays(l)` = 10 ngày vay NH, 7 ngày cá nhân (thẻ, bộ lọc, chấm đỏ); chấm đỏ của kế toán NH chỉ tính khế ước NH.
- Nút ghi sổ quỹ (thêm thu / ký quỹ / vay / bankpay) ẩn với người không ghi sổ.
- Thử: `smoke82.js` 21 mục đạt. smoke66 / smoke73 (danh sách vay trộn 2 bên) nay khác là đúng thiết kế.
- **Đợt 2 (v120)**: kế toán NH khai vay mới / cũ chờ GĐ duyệt, 💸 Trả lãi / 💰 Trả gốc, bảng kê, phiếu "Phí và lãi NH" / "Chi phí khác NH", khung cần bù (GĐ chốt số, thủ quỹ bù), thủ quỹ thôi ghi nợ NH.

## v118 (D 03/12/2026 "bảo lãnh cũng tương tự như thiết bị: BL cũ duyệt thì ký quỹ treo sang ký quỹ, phí thành phiếu chi; BL mới xuất phiếu chi tiền ký quỹ, duyệt và CK xong mới nhảy vào ký quỹ")
- **BL MỚI**: lúc có hiệu lực (thủ quỹ / GĐ / CT thêm, hoặc GĐ / CT duyệt) KHÔNG ghi khoản ký quỹ thẳng nữa → tự lập phiếu đề xuất loại **Ký quỹ** (`_blDepProposal`: costType `kyquy`, tax `khongthue`, `blDep` = mã BL, người nhận = ngân hàng phát hành, công trình theo BL); BL giữ `depPid`. GĐ duyệt → thủ quỹ chuyển (chọn TK lúc chuyển) → `autoAddDepositFromProposal` ghi khoản `dep` `p_<phiếu>_<lần>` (nơi giữ = ngân hàng) và **gắn `depId` vào BL** (chỉ khi BL chưa có depId) → giải toả / giảm trừ / chấm dứt chạy như cũ, tiền về TK tại ngân hàng phát hành (`_blBankAcct`).
- Thẻ BL mới chưa chuyển: "⏳ phiếu ký quỹ chờ GĐ duyệt" / "✅ đã duyệt — chờ thủ quỹ chuyển" / "❌ bị từ chối" (`_blDepPropTxt`); bị từ chối hoặc mất phiếu → nút **💸 Lập phiếu ký quỹ** (`blDepPropNow`, thủ quỹ / GĐ / CT / kế toán; luật `baoLanh/$id/depPid` cho kế toán ghi trên BL đang hiệu lực). Dòng "từ <TK>" lấy theo TK của khoản ký quỹ thật (`_blDepFrom`).
- Form: BL mới không hỏi TK trích ký quỹ nữa; ô TK chỉ hiện khi chọn "Ngân hàng khác" (TK nhận tiền giải toả) — như BL cũ. Phí ban đầu ghi chú "thành phiếu đề xuất".
- **BL CŨ**: ký quỹ vẫn treo thẳng sang Ký quỹ (`old:true`, không trừ TK). Ô phí hiện lại với nhãn "Phí bảo lãnh còn phải trả" → có số thì lập phiếu Phí bảo lãnh "(còn phải trả)" như BL mới (trước v118 BL cũ bỏ qua phí ban đầu).
- Bỏ duyệt (`unapproveBl`): phiếu ký quỹ chưa duyệt → gỡ (thùng rác) + xoá depPid; đã duyệt chưa chuyển → giữ (duyệt lại không lập trùng); **đã chuyển → chặn** (thủ quỹ hoàn tác lần chuyển trước). Khoản `p_…` không bao giờ bị bỏ duyệt gỡ — chỉ gỡ khoản ký quỹ ghi thẳng (BL cũ / BL mới trước v118).
- Hoàn tác chuyển tiền phiếu ký quỹ BL (`undoTransfer`): gỡ khoản `p_…` như cũ + gỡ `depId` trên BL.
- Luật: proposals `blDep` (như `blFee`), baoLanh `depPid`. BL mới đã ghi ký quỹ thẳng trước v118 giữ nguyên.
- Thử: `smoke81.js` (máy giả lập) — 25 mục đạt; smoke74 sửa mục form BL cũ; smoke62 mục "duyệt lại ký quỹ trừ BIDV" nay đúng là ra phiếu (cách cũ).

## v117 (D 03/12/2026 "trong phần thiết bị thuê cũng sắp theo cụm các công trình, khi bấm vào sẽ hiện các ctr")
- Tab 📥 Đi thuê gom máy theo vị trí (`_tbThueGroups`): công trình theo thứ tự danh sách → Kho → VP công ty → VP Hà Nội → Chưa rõ → ⚫ Đã kết thúc; đầu cụm ghi số máy + tiền thuê còn nợ của cụm; bấm để xổ (mã mở `th|<vị trí>` trong `_tbOpen`, không lẫn tab Máy, TB Công Ty). Đang gõ tìm / lọc người / lọc tình trạng thì mở hết.
- Thử giả lập: smoke80; smoke79/47/54/56 đạt (smoke79 mở cụm trước khi đọc thẻ).

## v116 (D 03/12/2026 "KT nhập thuê thiết bị xong là tự trừ TK và tự sang ký quỹ luôn là chưa đúng. Khi kê máy thuê sẽ ra phiếu đề xuất cọc, LĐ duyệt xong, chi thì mới trừ TK và treo sang ký quỹ. Máy thuê cũ thì không ra phiếu đề xuất mà treo sang ký quỹ luôn. Phí thuê cũng thế, bấm vào sẽ ra đề xuất chờ duyệt và chuyển. Phần TK ngân hàng bỏ đi, khi thủ quỹ CK sẽ gắn TK vào")
- Form máy đi thuê BỎ ô chọn tài khoản (v115). Thay v115 / v74 ở phần cọc:
  - **Thuê mới**: lưu máy → tự lập phiếu đề xuất costType `kyquy`, `tbPay:'datcoc'`, `tbId`, người nhận = bên cho thuê, công trình = nơi máy ở (`_tbProposal`, `_tbPropFlush` — báo GĐ / CT). Máy lưu `depPid`. Duyệt → thủ quỹ chuyển (chọn TK lúc chuyển) → cơ chế sẵn có `autoAddDepositFromProposal` sinh khoản `dep` `p_<phiếu>_<lần>` trừ đúng TK vừa chuyển, nơi giữ = bên cho thuê (sửa holder cho phiếu có `tbId`); không tính Đã chi. `_tbDeps(x)` gom các khoản dep (depId hoặc fromProposal = depPid), `_tbDepLeft`, `_tbRetUp` (trả cọc về chia theo từng khoản). Phiếu cọc bị từ chối / mất → nút "💸 Lập phiếu cọc" (`tbDepPropNow`). Máy thuê mới bản cũ chưa có cọc ghi sổ cũng dùng nút này (không còn vào khung "chờ thủ quỹ ghi cọc").
  - **Thuê cũ**: lưu máy → ghi thẳng khoản `dep` id `tb_<máy>` `old:true` (không trừ tiền, TK mặc định chỉ để lưu) — kế toán tạo được (luật cashflow: kế toán chỉ TẠO khoản `tb_` type dep old, không sửa / xoá). Máy lưu `depId`.
  - Trả máy: cọc về chọn TK (như cũ).
- **Tiền thuê kỳ** (số dương, đi thuê) → tự lập phiếu đề xuất `tbPay:'thue'` costType `thuemay`, mô tả có kỳ; lần ghi `accr` lưu `pid`. Khấu trừ (âm) không lập phiếu. Nút "💸 Lập phiếu trả tiền thuê" chỉ hiện khi còn nợ chưa có phiếu (`_tbThueOpen`), thẻ ghi "phiếu trả thuê đang chờ …".
- Luật: proposals `tbPay` thêm `datcoc`; tb/items thêm `depPid`, `accr/$i/pid`; cashflow `.write` + `type` cho kế toán tạo `tb_` dep old.
- Thử giả lập: smoke79 (đủ luồng), smoke47/54/56/73/74/76/77 đạt. smoke46 / smoke78 (luồng v74 / v115 trừ TK ngay) không còn đúng.

## v115 (D 03/12/2026 "máy và thiết bị đi thuê làm 2 loại: cũ (trước khi có sổ) thì ký quỹ chỉ giữ theo TK được chọn (sau hoàn cọc có thể chọn TK khác); thuê mới thì trừ tiền cọc trong TK được chọn, kết thúc được hoàn lại. Tiền thuê trả theo kỳ")
- Form máy đi thuê có ô **Loại thuê** `#tb-thuetype` (thay ô tích "Thuê trước sổ"): 🆕 Thuê mới — cọc TRỪ tiền TK được chọn (khoản `dep` thường); 📜 Thuê cũ (trước sổ) — cọc chỉ ghi THEO TK được chọn (khoản `dep` có `old:true`, không trừ tiền; trước đây cọc cũ không chọn TK, gắn TK mặc định). Lưu `thueOld:true` trên máy (luật thêm trường) + `depOld`, `depAcct`. Nhãn ô tài khoản đổi theo loại (`_tbDepAcctLb`). Cọc đã ghi sổ thì khoá loại + TK.
- Trả máy (cả 2 loại): cọc về chọn TK bất kỳ (như v74) → cộng TK đó. Thuê cũ: cọc chưa từng trừ nên về là cộng thật.
- Thẻ máy có nhãn 📜 Thuê cũ (trước sổ) / 🆕 Thuê mới; dòng cọc ghi "thuê cũ — không trừ tiền, theo <TK>" hoặc "đã trừ <TK>". Máy cũ đã có `depOld` tự hiện là thuê cũ.
- **Tiền thuê theo kỳ**: nút đổi tên "➕ Tiền thuê kỳ"; hộp có ô Kỳ (tháng) bắt buộc `#tba-ky`, gợi ý kỳ kế tiếp sau kỳ đã ghi gần nhất (`_tbNextKy`), đơn giá theo tháng thì điền sẵn số tiền; mỗi lần ghi lưu `ky` (luật `accr/raccr/$i/ky` dạng YYYY-MM); danh sách hiện "kỳ mm/yyyy". Trả tiền thuê vẫn bằng phiếu "💸 Lập phiếu trả tiền thuê" (duyệt → thủ quỹ chuyển) như v74. Cho thuê (raccr) cũng có kỳ.
- Thử giả lập: smoke78 (2 loại thuê, nhãn, kỳ, gợi ý kỳ kế, luật chặn kỳ sai, trả máy thuê cũ cọc về TK khác), smoke47/54/56/77 đạt; smoke46 đổi sang ô Loại thuê.

## v114 + TC CT tc14 (D 03/12/2026 "mình muốn hiện cộng lãi" + "số chờ trên màn hình chỉ hiện số chưa đọc thôi, khi đã đọc rồi (bấm xem rồi) thì số chờ mất đi, để mình biết các khoản mới yêu cầu")
- **Cân đối "Còn nợ vay" = gốc còn nợ + lãi còn nợ** (`cashTotals`: `noVayGoc`, `laiConNo` = Σ `loanLaiLeft` mọi khoản vay; `noVay` = tổng). Ô "Còn nợ vay" trên khung Còn được tiêu ghi thêm "gồm lãi …"; bảng có dòng "Còn nợ vay (gốc + lãi còn nợ)" ghi rõ gốc / lãi; dòng nợ tồn đọng cũ cũng tách gốc + lãi (`noVayCuGoc`, `laiConNoCu`). Còn được tiêu KHÔNG đổi (nợ vay chưa bao giờ trừ vào đó).
- **Số đỏ chỉ đếm món CHƯA XEM** (thay v112 "đếm mọi việc đang chờ"): mỗi việc chờ có MÃ kèm trạng thái (`_navPendingKeys`, `_todoCashKeys`, `_todoBlKeys`, `_todoTbKeys`, `_cashBadgeKeys`; phiếu: CT theo số tiền, GĐ tách bước duyệt / chuyển, thủ quỹ theo số đã duyệt — đổi bước là món mới với người kế tiếp). Vào mục (`showPage` → `_navSeeNow`) là ghi nhớ hết mã đang có = đã xem (localStorage `pv_seen2_<mục>_<uid>`, theo tài khoản trên từng máy); đang mở đúng mục mà món mới tới thì tính luôn đã xem; quay lại app (visibilitychange) cập nhật lại. Mục: Đề xuất, Lương và NC, P.KH, Kế hoạch, Cân đối, Bảo lãnh, Thiết bị (Khác = tổng Kế hoạch + BL + TB). Máy khác / xoá dữ liệu trình duyệt thì số hiện lại từ đầu.
- **TC CT tc14**: số trên tab Thiết bị cũng chỉ món chưa xem (`tc_seen_tb_<uid>`), mở tab Thiết bị là về 0.
- Thử giả lập: smoke77 (5 vai + TC CT: đếm, vào mục về 0, phiếu mới hiện lại, đang mở không hiện, Còn nợ vay 102tr → 92tr sau trả gốc), smoke73/74/76/33/35/59 đạt. smoke75 (cách đếm v112) đã thay bằng smoke77.

## v113 (D 03/12/2026 "tồn nợ cũ và khoản vay mới có các khoản phải trả lãi hàng tháng — mục trả lãi để nút cộng, đến kỳ vào khoản đó cộng thêm tiền lãi; tổng hợp tồn nợ cũ chưa cộng phần lãi")
- Thẻ khoản vay / nợ cũ có nút **➕ Lãi kỳ** (thủ quỹ / GĐ / CT): chọn tháng, ngày, tiền lãi (điền sẵn số kỳ trước), ghi chú, và 1 trong 2 cách:
  - **Ghi lãi phải trả** (mặc định): lưu `cashflow/<khoản vay>/lai/<mã>` {ky, date, amount, note, by, byName, ts} — không đụng tài khoản, cộng vào "lãi còn nợ".
  - **Đã trả luôn**: lưu kỳ lãi (có `paid` = mã khoản trả) + tạo khoản `repay` gốc 0, lãi = số tiền, `pending:true` — GĐ duyệt như trả nợ mới trừ tài khoản.
- Lãi phát sinh = Σ `lai`; lãi đã trả = phần lãi các lần trả nợ đã duyệt (`loanRepaid().l`); lãi còn nợ = phát sinh − đã trả (không âm). Hàm `loanLaiList / loanLaiAcc / loanLaiLeft`.
- Thẻ có khối 💹 Lãi (phát sinh / đã trả / còn nợ + từng kỳ; GĐ / CT xoá kỳ nhập nhầm — `delLaiKy`, không xoá khoản trả đi kèm). Nút 💸 Trả nợ vẫn hiện khi hết gốc mà còn nợ lãi; hộp trả nợ ghi "lãi còn nợ".
- Bảng tổng đầu mục Khoản vay / Khoản cũ (`_loanSplitHtml`) thêm 3 cột Lãi phát sinh · Đã trả lãi · Lãi còn nợ (chỉ khi có lãi); dòng tổng thêm "đã trả lãi" và "+ lãi còn nợ".
- "Còn nợ vay" trong bảng Cân đối vẫn chỉ tính GỐC (chưa cộng lãi còn nợ).
- Luật: thêm `lai/$k` trong `pva379/cashflow/$id` (dòng đã có chỉ GĐ / CT sửa; kiểu dữ liệu chặt, trường lạ bị chặn).
- Thử: smoke76 (mới) + smoke64 / 66 / 73 / 75.

## v112 + TC CT tc13 (D 03/12/2026 "mục nào có đề xuất mới cần duyệt thì hiện số ở mục đó để LĐ biết duyệt… thủ quỹ thấy số khoản được duyệt chờ chuyển ở từng mục… thiết bị có thay đổi hiện số trên app kế toán và kỹ thuật")
- Số đỏ trên nút = số việc ĐANG CHỜ MÌNH; bỏ cơ chế "đã xem" của v97 (vào trang không mất số, làm xong việc số mới giảm). Tính ở `updateNavBadges()` (+ `_navBadgeSoon()` gọi từ các bộ nghe bảo lãnh, thiết bị, đề nghị xoá).
- Đề xuất / Lương và NC / P.KH: giữ cách đếm `_navPendingIds` (CT: phiếu chưa ai duyệt đủ; GĐ: chưa duyệt + đã duyệt chờ chuyển; thủ quỹ: đã duyệt chờ chuyển).
- Cân đối (`_todoCash`, cộng vào `updateCashBadge` cùng nhắc vay sắp hạn / ký quỹ quá 6 tháng): CT / GĐ — trả nợ chờ duyệt (`repayPending`), đề nghị sửa / xoá khoản sổ quỹ của người khác, khoản chi tạm ứng chờ duyệt; thủ quỹ / GĐ — tiền tạm ứng nộp lại chờ xác nhận.
- Khác = Vật tư + Bảo lãnh + Thiết bị (`_syncMoreBadges` cộng cả 3). Bảo lãnh (`_todoBl`): CT / GĐ duyệt BL mới / đề nghị sửa; thủ quỹ / GĐ xác nhận tiền ký quỹ về (`relReqs`); nhắc sắp hết hạn / hết hạn còn nợ NCC. Thiết bị (`_todoTb`): kế toán — việc kỹ thuật bấm (`side:'cb'`), đề nghị điều chuyển, máy mua mới chờ ghi; P.KH thuần — việc kế toán bấm chưa đủ 2 bên; CT / GĐ — mọi việc bấm hai bên chưa xong, đề nghị sửa / xoá máy, phiếu thu tiền thuê chờ duyệt; thủ quỹ / GĐ — phiếu thu đã duyệt, cọc / tiền thanh lý chờ xác nhận; ai bị từ chối việc mình bấm cũng tính (để gỡ).
- `_navPayer()` = thủ quỹ hoặc GĐ (GĐ làm thủ quỹ trong sổ quỹ từ v16 / v17). CT không bị tính các việc của thủ quỹ.
- TC CT tc13: tab 🚜 Thiết bị có số đỏ `tbBadge()` = việc kế toán đã bấm chờ mình xác nhận (bên kỹ thuật) + việc mình bấm / đề nghị điều chuyển bị từ chối.
- Thử: smoke75 (6 vai: CT, GĐ, thủ quỹ, kế toán, P.KH, CB CT trong TC CT).

## v111 (D 03/12/2026 "GĐ duyệt bảo lãnh, phí nhảy sang đề xuất sao ra số 4?" + "BL cũ vẫn có phí khi gia hạn hoặc đến kỳ, cái nào không nhập phí thì không có")
- Nguyên nhân số 4: `_blFeeProposal` lưu `amount` dạng CHỮ `"4.000.000"`; app đọc `parseFloat(p.amount)` → 4. Nay lưu SỐ.
- `_blFeeAmtFix()` chạy sau `migrateAmountsToVND()` khi tải phiếu: phiếu có `blFee` mà `amount` là chữ → đổi thành số. Chưa duyệt: máy người lập hoặc CT đẩy lên máy chủ. Đã duyệt (luật khoá `amount`): không đẩy, mọi máy tự hiểu đúng tại chỗ; số đã duyệt / lịch sử duyệt bằng đúng số đọc sai (< 1.000) cũng được đổi theo tại chỗ.
- BL cũ: giữ như cũ — phí ban đầu không khai; phí kỳ / gia hạn vẫn thành phiếu; không nhập phí thì không có phiếu (đã đúng từ trước). Chữ hướng dẫn trong form sửa lại cho rõ.
- Thử: smoke74 (mới) + smoke33 / 35 / 59 / 62 đổi so sánh số tiền sang kiểu số.

## v110 (D 02/12/2026 "ở mục vay tổng hợp tổng vay, đã trả, còn nợ ngay ở ngoài, tách cá nhân / ngân hàng ở mục vay mới và vay cũ")
- Tab Vay: đầu mục 💰 Khoản vay và 📜 Khoản cũ (phần luôn thấy, không cần xổ) có bảng nhỏ `_loanSplitHtml(list)` → `#lsec-new-x` / `#lsec-old-x`: dòng 👤 Cá nhân (`lender` canhan) · 🏦 Ngân hàng (khác canhan) · Tổng; cột Tổng vay (`amount`) · Đã trả gốc (`loanRepaid().g`, không tính lần trả đang chờ GĐ duyệt) · Còn nợ (`loanLeft`). Theo ô tìm / lọc như danh sách.
- Thử: `smoke73.js` 6/6, `smoke66.js`.

## v109 (D 02/12/2026 "giao diện P.KH hơi thừa, làm giống phần đề xuất, không cần 2 nút trên cùng")
- Tab P.KH: ẩn thẻ "📐 Phòng Kế hoạch" có 2 nút 📋 Đề xuất KH / 📊 Thống kê (vẫn để trong DOM, `display:none` — `setKhTab` + nút quay lại dùng class active của nó). Trang giờ như Đề xuất: dải ô trạng thái → nút ➕ Đề xuất chi phí Kế hoạch → 2 ô lọc Người / CT + nút nhỏ 📊 (`#kh-stats-btn`, sang thống kê tháng); trong thống kê có nút "← Danh sách đề xuất".

## v108 (02/12/2026 — kiểm Sheet thật sau khi D nối)
- D đã nối Sheet "PVA-379 — Duyệt chi & Sổ quỹ công ty" (12:11 02/12). Lần đẩy đầu lên đủ: Tổng hợp đề xuất 92 phiếu, Chi Kế hoạch, Tổng hợp Lương + 2 báo cáo lương, Cân đối 79 khoản, Tạm ứng + số dư, báo cáo Đã chuyển / Chưa chuyển / Từ chối / Chờ duyệt; STT đánh số, tiền có định dạng.
- Sửa: cột "Người ĐX" tab Lương trống vì phiếu lương chỉ lưu `createdByUid` → `_uidNames` (uid → tên, nạp trong `_loadAcctNames`, chỉ máy CT) + tên chính mình. Phiếu cũ cập nhật lại ở lần đối chiếu ngày / bấm Đẩy TẤT CẢ.
- Tab trống "Trang tính1" do Google tạo sẵn — D tự xoá được, không ảnh hưởng.

## v107 (D 02/12/2026 "làm tự động cho tôi, không cần hỏi lại")
- Apps Script mẫu: lệnh `action=info` (chạy trước khoá) trả `ok|<link bảng tính>` (`ss.getUrl()`).
- `saveSheet()`: gọi `?action=info` (đọc được câu trả lời) → link khớp `docs.google.com/spreadsheets` thì tự ghi `pva379/meta/sheetViewUrl` + điền ô; nếu link Apps Script MỚI khác link trước (`_prevSheet`) → tự chạy `syncAllToSheet(true)` (bỏ hỏi xác nhận). Mã cũ trả "ok" trơn → báo dán mã mới; không đọc được câu trả lời → kiểm kiểu cũ no-cors.
- Sheet trống sẵn trong Drive D: "PVA-379 — Duyệt chi & Sổ quỹ công ty" (tạo 19/11, riêng tư). Việc D còn làm: mở Sheet → Apps Script → dán → Triển khai (Google bắt chủ tài khoản tự bấm cấp quyền) → dán URL `/exec` → Lưu.
- Thử: `smoke72.js` 7/7, `smoke71.js` 12/12.

## v106 (D 02/12/2026 "làm google sheets app này cho tôi")
- Hạ tầng Sheet đã có từ trước (mẫu Apps Script nhúng trong `copyScript()`, gửi JSONP / fetch có xác nhận v87, đối chiếu hằng ngày máy CT / thủ quỹ). v106 bổ sung cho khớp dữ liệu hiện tại:
  - Bảng "Tổng hợp đề xuất": thêm cột 19 **Loại chi phí** (`_sheetCtype` = nhãn `COST_TYPES`, trống loại → Công trường) + cột 20 **Người nhận tiền** (`payee`). `upsertFull` ghi 20 cột, `edit` ghi kèm nếu có tham số (mã cũ bỏ qua tham số lạ — không hỏng).
  - "Tổng hợp Lương": cột 15 **Mục** (`muc` = Lương / Nhân công - khoán theo `_salIsNc`), cột 6 đổi tiêu đề "Nhóm / Công trình"; Sheet cũ tự thêm tiêu đề cột 15.
  - "Chi Kế hoạch": cột 16 **Loại chi phí** (Chi phí P.KH / "Tạm ứng → sổ thu chi của <advPerson>"), cột 17 **Người nhận tiền**; Sheet cũ tự thêm tiêu đề.
  - Đối chiếu hằng ngày (`_sheetDailyReconcile`) trước đây BỎ phiếu P.KH → nay gửi cả `syncKhToSheet` (phiếu hoạt động 60 ngày).
  - Cài đặt (chỉ CT, khung `#admin-luongsheet-section` trong thẻ Tài khoản): nút to **"🔄 Đẩy TẤT CẢ lên Google Sheet"** (`syncAllToSheet`: phiếu chi + tạm ứng, P.KH, lương / NC, sổ quỹ, luân chuyển → đối chiếu → dựng báo cáo; 1,2 s / lệnh, hỏi xác nhận, chặn bấm 2 lần) + 4 nút lẻ (Phiếu chi / Phiếu P.KH / Lương và NC / Sổ quỹ).
  - Thẻ "Kết nối Google Sheets": viết lại hướng dẫn tiếng Việt (Tiện ích mở rộng → Apps Script → Triển khai → Ứng dụng web · Tôi · Bất kỳ ai; đổi mã sau: Quản lý triển khai → Phiên bản mới giữ URL). Nút "Mở app" trong menu Sheet màu cam đỏ.
- Thử: `smoke71.js` (12/12) + Apps Script chạy trên bảng giả (ghi đúng cột, gửi lại không trùng dòng).
- Việc của D: tạo Sheet mới bằng tài khoản Google của D, dán mã, triển khai, dán URL `/exec` vào Cài đặt, bấm Đẩy TẤT CẢ, dán link xem Sheet.

## v105 (D 02/12/2026 "tab ghi lương và nhân công tách ra 2 mục, lương và nhân công riêng; lương có thể không gắn công trình, nhân công / thuê khoán bắt buộc gắn công trình để hạch toán")
- Tab Lương và NC: mục con **💵 Lương** (`data-tab adv`) và **👷 Nhân công / khoán** (`data-tab nc`) dùng chung khung danh sách, lọc theo `_salKind` (`_salKindOk`).
- Phiếu Nhân công = `kind:'salary'` + `salKind:'nc'` + `site` công trình BẮT BUỘC (không có Văn phòng, `_salSiteList`), `person` = nhân viên hoặc tên tổ đội gõ tay (gợi ý từ DS nhân viên + phiếu NC cũ), nội dung (hạng mục / khối lượng); có `empId` nếu tên trùng nhân viên. Form dùng chung hộp đề xuất (`openNcModal` / `saveNcFromModal`). Nhập Excel chỉ ở mục Lương.
- Phiếu Lương như cũ (công trình theo nhóm NV, được Văn phòng). Phiếu cũ (không `salKind`) = Lương.
- CT / GĐ: dưới mỗi thẻ có "🔁 Chuyển sang mục Nhân công / Lương" (`salMoveKind` / `saveSalMoveKind`; sang Nhân công phải chọn công trình, đổi `site` kèm `contentSnapshot/site`).
- TK nhóm + TK theo tên thêm ô lọc Lương + NC / Lương / Nhân công (`sal-stats-kind`, `sal-sn-kind`).
- Luật `proposals/$id/salKind`: chỉ 'nc'; đổi sau khi duyệt chỉ CT / GĐ.
- Thử: smoke70 (12 mục); test-pva-rules 223/223; smoke26 / 28 / 29 / 50 đạt.

## v104 (D 02/12/2026 "đã đổi tên Trang thành Phan Thu Trang nhưng có 1 số chỗ vẫn chưa đổi")
- Đồng bộ tên (`_nameSyncBuild`) thêm tên NGƯỜI GHI gắn theo mã tài khoản (`by` = uid): khoản sổ quỹ (`cashflow/*/byName`), bảo lãnh (`baoLanh/*/byName`), máy / thiết bị (`tb/items/*/byName`); hộp "🪪 Đồng bộ tên lên phiếu" lấy cả các tên cũ này làm gợi ý. Chờ tải danh sách máy (`_tbReadyWait`) trước khi đồng bộ.
- Danh sách "Đang online": `trackOnline` trước chỉ chạy 1 lần / phiên với tên nhớ trên máy → nay khi đọc được tên mới thì cập nhật `online/<uid>/name` (người đó mở lại app là thấy tên mới).
- Không đổi: tên trong lịch sử duyệt / chat / ghi chú, tên "Chi riêng" của thủ quỹ (nhãn cố định).
- Thử: smoke69 (7 mục).

## v103 (D 02/12/2026 "trong mục thu thêm 1 lựa chọn, LĐ ck nữa — là tiền cá nhân chuyển sang")
- `CASH_SRC` thêm `ld` = "LĐ chuyển khoản" (lãnh đạo chuyển tiền cá nhân vào tài khoản công ty); form Thu ("Tiền từ đâu về") + bộ lọc tab Thu có "LĐ chuyển khoản (tiền cá nhân)". Tính như khoản thu thường (cộng TK, tổng Thu theo nguồn, Excel, sửa / đề nghị sửa). Luật không đổi (`src` không giới hạn giá trị).
- Thử: smoke68 (6 mục).

## v102 + TC CT tc12 (D 02/12/2026 "ok cả 2": trạng thái phiếu sửa chữa trên thiết bị + đồng bộ tên)
- **Trạng thái phiếu sửa chữa**: thẻ máy hiện phiếu sửa chữa gần nhất (`_tbRepLast`: phiếu có `tbId`, không `tbPay`) — ⏳ chờ duyệt / 🟡 CT đã duyệt, chờ GĐ / ✅ đã duyệt, chờ thủ quỹ chuyển / 💸 đã chuyển một phần / 💸 đã chuyển tiền / ✖ bị từ chối (`_tbRepSt`), kèm "xem phiếu" (`jumpToProposal`).
  - Máy kế toán / thủ quỹ / GĐ / CT tự ghi trạng thái (KHÔNG tiền) sang `pva379/tb/rep/<tbId>` = {st, t (ts phiếu), ts} (`_tbRepSync`, chạy chậm 2,5 giây sau mỗi lần dữ liệu đổi); app TC CT tc12 + người không đọc được phiếu (P.KH) hiện theo `tb/rep`. Luật `tb/rep`: kế toán (role / role2) / thủ quỹ / GĐ / CT ghi; `st` chỉ 6 giá trị.
- **Đồng bộ tên** (`_nameSyncBuild` / `_nameSyncRun`): đổi tên cũ → tên tài khoản trên phiếu DO CHÍNH NGƯỜI ĐÓ LẬP (`person` trừ phiếu lương + `createdBy` + `contentSnapshot/person`), người nhận tạm ứng (`advUid` = người đó, hoặc phiếu tạm ứng không gắn sổ ghi đúng tên cũ), `ktDir`, danh sách người đề xuất (`meta/persons`). Phiếu đã duyệt cũng đổi tên — tiền, dấu duyệt giữ nguyên. Không đụng người nhận tiền, nhân viên lương, ghi chú.
  - `editUserName`: sửa tên xong tự hỏi đổi luôn tên cũ trên phiếu.
  - Cài đặt nút "🪪 Đồng bộ tên lên phiếu" (`openNameSync` / `saveNameSync`): liệt kê tên cũ còn trên phiếu của từng tài khoản (bỏ tên trùng tên tài khoản khác), đánh dấu sẵn tên là một phần của tên mới (vd "Hằng" ↔ "Phan Thị Hằng"); tên khác (phiếu lập hộ người ngoài) để trống cho CT tự chọn.
  - Luật: `proposals.person` (CT, kèm `contentSnapshot/person` khớp), `proposals.advPerson`, `khProposals.person` / `advPerson` — CT đổi được cả khi đã duyệt.
- Thử: smoke67 (16 mục); test-pva-rules 223/223.

## v101 (D 01/12/2026 "ở phần vay, khi thống kê các khoản làm thành các mục: khoản vay (cá nhân + ngân hàng mới), phí và lãi ngân hàng, khoản cũ (cá nhân + ngân hàng); bấm vào mới xổ ra; mỗi mục có tổng; tìm kiếm vẫn như cũ")
- Tab Vay: dưới ô tìm có 3 thẻ mục (đóng sẵn, bấm để xổ / thu — `_loanOpen`, `_loanSecToggle`, `_loanSecSet`): 💰 Khoản vay (khoản vay mới, tổng: số khoản · còn nợ) · 🏦 Phí và lãi ngân hàng (`bankpay`: phí + lãi, trả gốc khoản vay cũ không nhập sổ) · 📜 Khoản cũ (`old:true`, số khoản · còn nợ). Khung cảnh báo trả nợ mồ côi đưa lên trên các mục.
- Ô tìm + lọc như cũ; có chữ tìm thì mục nào có kết quả tự mở; ô tìm lọc thêm mục Phí và lãi (theo ngân hàng / nội dung / người ghi).
- Thử: smoke66 (9 mục); smoke31 / 33 / 35 / 39 / 59 vẫn đạt.

## v100 (D 01/12/2026 "món nào người đó đề xuất thì người đó sửa và xoá được khi chưa duyệt")
- `_pNoApproval(p)` (chưa có approvedD / approvedH / lịch sử duyệt, chưa chuyển đồng nào), `_ownPending(p)` = phiếu của mình (theo `createdByUid`) + chưa duyệt.
- Thẻ phiếu (người không phải CT / GĐ / thủ quỹ): ✏️ Sửa + 🗑 Xoá chỉ hiện khi `_ownPending` (trước: hiện cả khi đã duyệt). `openEditProposal`: người lập mở phiếu đã duyệt → chặn "Phiếu đã được duyệt — người lập không sửa được nữa".
- `del()`: phiếu của mình chưa duyệt → xoá THẲNG (vào Thùng rác `trash/proposals`, kể cả phiếu P.KH), không còn phải gửi đề nghị xoá. Phiếu đã duyệt: như cũ (người lập không xoá được; CT / GĐ xoá).
- Luật: `proposals/$id` + `khProposals/$id` xoá cả phiếu thêm điều kiện người lập (`createdByUid` = mình) khi chưa có `approvedD` / `approvedH` / `approvedDHistory` / `approvedHHistory` / `transfers` (thay luật v41 / v43 / v51 "chủ phiếu phải đề nghị"); `trash/proposals/$id` người lập bỏ vào được phiếu của chính mình (`rec/createdByUid` + `deletedBy` = mình).
- Thử: smoke65 (12 mục); test-pva-rules 223/223 (đổi 2 mục cũ v43 / v51, thêm 2); smoke23 sửa cách bắt thông báo.

## v99 + TC CT tc11 (D 01/12/2026 "điều chuyển xe bán tải từ máy thiết bị văn phòng sang VP HN mà không thấy nhảy sang mục VP HN" → "bỏ nhóm máy TB văn phòng, sẽ có VP HN và văn phòng công ty thôi" + "khi thêm thiết bị, mục thuộc loại chỉ có máy thiết bị công ty hoặc máy thuê")
- Lỗi cũ (v76): máy có `grp:'vp'` luôn bị gom vào nhóm "🏢 Máy, TB văn phòng" bất kể vị trí → điều chuyển (đổi `loc`) không làm máy đổi nhóm.
- Nay danh sách tab đầu xếp THEO VỊ TRÍ (`loc`): Kho → công trình → 🏢 Văn phòng công ty → 🏢 VP Hà Nội → Chưa rõ → Đã kết thúc; Văn phòng công ty + VP Hà Nội luôn hiện (kể cả trống, có nút "➕ Thêm máy, thiết bị ở đây"). Mỗi nhóm chia "Máy, TB công ty" / "Máy, TB đi thuê". App TC CT tc11 cũng xếp theo vị trí, thẻ máy cũ có `grp vp` ghi thêm nhãn "🚗 xe văn phòng / 💻 TB văn phòng".
- Form thêm máy: bỏ ô "Thuộc" (công trình / văn phòng máy / văn phòng xe); thay bằng **Thuộc loại** `#tb-kindsel`: 🏗 Máy, thiết bị công ty / 📥 Máy, thiết bị đi thuê (chỉ khi thêm mới; đổi → `_tbKindSwitch` vẽ lại form loại đó, giữ chữ đã gõ). Máy mới không còn gắn `grp`; máy cũ giữ nguyên `grp` (không ảnh hưởng gì). Sửa chữa máy ở Văn phòng công ty / VP Hà Nội vẫn tính "Chung công ty" (không phải công trình); kế toán làm một mình (`_tbSolo` theo vị trí) như cũ.
- Thử: smoke47 viết lại (8 mục); smoke44 / 54 sửa theo.

## v98 (D 30/11/2026 "trong phiếu đề xuất của kế hoạch đang thiếu mục loại chi phí nên không nhập vào tạm ứng được")
- Form phiếu P.KH: ô cũ ghi nhầm "Loại chi phí" thực ra là công trình → đổi nhãn "Công trình"; thêm ô **Loại chi phí** `#kh-inp-ctype`: 📐 Chi phí P.Kế hoạch (mặc định, không ghi `costType`) / 💼 Tạm ứng — tiền vào sổ thu chi.
- Chọn Tạm ứng → ô người nhận `#kh-inp-adv` (danh bạ `ktDir`, mặc định chính mình nếu có sổ) — bắt buộc chọn. Lưu `costType:'tamung'`, `advUid`, `advPerson` trên phiếu `kh…`.
- Đi đúng đường của phiếu tạm ứng có `advUid` (v79): thủ quỹ chuyển → `kt/<uid>/ung`, tính ĐÃ CHI một lần, chi phí công trình theo phiếu (kỳ đã chốt theo `alloc`), hiện trong khung "Ứng vào sổ thu chi" của Sổ tạm ứng (v97 bỏ loại trừ phiếu `kh`). Thẻ phiếu P.KH ghi "💼 Tạm ứng → sổ thu chi của …".
- Luật `khProposals/$id`: `costType` chỉ 'tamung', `advUid` phải có trong `ktDir`, `advPerson` ≤ 200 ký tự — cả ba khoá sau khi có duyệt.
- Thử: smoke64 (11 mục).

## TC CT tc10 (D 30/11/2026 "số dư đầu kỳ của sổ thu chi CB KT đang không nhập được số âm — chấp nhận số âm, do KT có thể đang tạm ứng tiền của họ cho trôi việc")
- Nguyên nhân: ô số tiền `inputmode="numeric"` → bàn phím số điện thoại không có dấu "−" (mã + luật vốn nhận số âm).
- Hộp Số dư đầu kỳ thêm ô chọn `#dk-sign`: 💰 Tôi đang GIỮ tiền của công ty (+) / 🧾 Tôi đã ỨNG tiền riêng — công ty đang NỢ tôi (−); ô số tiền luôn nhập số dương, lưu = dấu × số. Mở lại hộp: chọn đúng chiều, hiện số không dấu. Áp dụng cả sổ nhúng trong PVA-379 (P.KH).
- Thử: smoke49b thêm 3 mục.

## v97 (D 30/11/2026 "vẫn chốt là ứng chi phí vào sổ thu chi thì vào sổ tạm ứng nhưng cộng vào chi phí luôn")
- Sổ tạm ứng có thêm khung **📒 Ứng vào sổ thu chi (CB KT, P.KH)** (`_advKtHtml`): phiếu tạm ứng có `advUid`, gom theo người — đã ứng (số phiếu, phiếu chờ chuyển), sổ kỳ đang mở (đã chi / còn giữ theo `_ktPeriod`, chỉ người xem được Sổ CB: kế toán / thủ quỹ / GĐ / CT), nút 📒 Xem sổ.
- Chỉ để theo dõi: KHÔNG kê khoản trong Sổ tạm ứng, `advPersons()` vẫn bỏ qua phiếu có `advUid` → chi phí tính MỘT lần lúc thủ quỹ chuyển (v79, `daChi`), không vào "đang tạm ứng".
- `_ktBookListen` vẽ lại Sổ tạm ứng khi sổ CB tải xong.
- Thử: smoke49b thêm 2 mục.

## v96 (D 30/11/2026 "bấm ➕ Tạo tài khoản cho nhân viên — không thấy?")
- Nút nhỏ cạnh "Tải lại danh sách" (v95) khó thấy → thay bằng nút to `#cu-big-btn` ngay đầu thẻ "🔐 Tài khoản" trong Cài đặt (chỉ CT, hiện cùng lúc với khung duyệt tài khoản).
- Thử: smoke63 thêm 1 mục.

## v95 + TC CT tc9 (D 30/11/2026 "cho mình cách tạo tên và mật khẩu để gửi cho nhân viên, có nhiều người không làm được. Mình muốn tạo tk và gửi cho họ cho nhanh")
- Cài đặt (chỉ CT) nút **➕ Tạo tài khoản cho nhân viên** (`openCreateUser` / `saveCreateUser`): họ tên, email (không bắt buộc), mật khẩu (tự sinh `pva` + 5 số, sửa được, 🎲 sinh lại), vai (Kế toán / Kế hoạch / CB KT / Thủ quỹ / Thành viên).
  - Tạo bằng bản Firebase PHỤ `firebase.initializeApp(firebaseConfig,'pvaTaoTK')` → CT KHÔNG bị đăng xuất; xong `signOut` bản phụ. Máy giả lập: bản phụ lấy `firebase.auth().emulatorConfig`.
  - Ghi `pva379/userRoles/<uid>` = {name, email, approved:true, lastLogin:0, role (+dept)} như `setUserRole`; Kế hoạch / CB KT ghi luôn `ktDir` + `ktKind` (có sổ thu chi). Không có `pendingOtp` → đăng nhập vào thẳng.
  - Không email → tên đăng nhập `<tên><chữ đầu họ đệm><3 số>@pva379.invalid` (`_cuLogin`; đuôi `.invalid` không nhận thư → không ai chiếm bằng "Quên mật khẩu"; đổi lại người đó quên mật khẩu thì CT tạo tài khoản mới).
  - Hiện tin nhắn mẫu (link `pva-379.html`, CB KT là `tcct.html` + tài khoản + mật khẩu + hướng dẫn đổi mật khẩu), nút 📋 Chép để gửi Zalo.
- **🔑 Đổi mật khẩu** cho mọi người: PVA-379 Cài đặt (`openChangePass` / `saveChangePass`), app TC CT nút 🔑 cạnh Đăng xuất (`openPass` / `savePass`) — nhập mật khẩu đang dùng (`reauthenticateWithCredential`) rồi `updatePassword`.
- Không đổi luật Firebase (CT ghi được mọi hồ sơ; email hồ sơ CT ghi được).
- Thử: smoke63 (15 mục).

## v94 (D 30/11/2026 "bảo lãnh tạo xong chờ H duyệt, lúc đó sửa được, Hiền duyệt rồi không sửa được bất kỳ gì nữa, chỉ khi H bỏ duyệt thì sửa được") — THAY phần sửa BL đã duyệt của v89 (editReq) và v93 (sửa ký quỹ BL cũ đang hiệu lực)
- BL **chờ duyệt**: người lập / thủ quỹ / GĐ / CT sửa được (`_blCanEdit`, nút ✏️ Sửa chỉ hiện khi `pending`).
- BL **đã duyệt** (`active`): KHÔNG ai sửa — ẩn ✏️ Sửa, `openBlModal` + `saveBl` chặn. Các thao tác ➕ Phí / Gia hạn / Giảm trừ / Giải toả / Chấm dứt giữ nguyên (không phải sửa).
- GĐ / CT nút **↩ Bỏ duyệt** (`unapproveBl`): BL về `pending` + `unap {by,name,ts}`; gỡ khoản ký quỹ `cashflow/<depId>` (vào thùng rác, TK được cộng lại); gỡ phiếu phí CHƯA ai duyệt / chưa chuyển (`_blPropFree`, vào thùng rác, xoá `pid`); phiếu phí đã duyệt / đã chuyển GIỮ + giữ `pid` (duyệt lại không lập trùng). Chặn khi ký quỹ đã lấy về, đã có giảm trừ hoặc đang chờ thủ quỹ xác nhận.
- BL có `unap`: chỉ GĐ / CT có hiệu lực lại (`goLive` cần `approve && _isApprover()` hoặc người lập là GĐ / CT) — thủ quỹ là người lập sửa xong vẫn chờ. Duyệt lại: ghi lại khoản ký quỹ (BL cũ `old:true` không trừ TK) + phiếu phí cho phần chưa có `pid`, xoá `unap`, ghi `okH`.
- Luật: `baoLanh/$id/unap` (GĐ / CT tạo, giữ nguyên khi người khác sửa BL chờ, chỉ tồn tại khi status `pending`).
- `editReq` / `approveBlEdit` / `_blDepApply` (v89, v93) còn trong mã để xử lý đề nghị cũ nhưng không còn đường tạo mới.
- Thử: smoke62 (18 mục); smoke59 sửa theo; smoke33 / 35 / 36 / 37 / 38 đạt; smoke61 (v93) bỏ.

## v93 (D 30/11/2026 "bảo lãnh bấm sửa chỉ sửa được số tiền bảo lãnh, phần ký quỹ không sửa được" + "bảo lãnh cũ cho sửa trên này và nhảy lại số trên Cân đối, nhưng bảo lãnh mới liên quan đến tiền giảm trừ thì không sửa được. KT sau khi tạo bảo lãnh, GĐ duyệt xong là không sửa được nữa")
- **BL CŨ** (`old:true`) đang hiệu lực: ô ký quỹ (số tiền / %) MỞ trong hộp Sửa. GĐ / CT lưu → `_blDepApply`: sửa `amount` khoản ký quỹ `cashflow/<depId>` (Cân đối nhảy theo; BL cũ không trừ TK), chưa có khoản → tạo khoản `dep old:true` ở TK ngân hàng phát hành (`_blBankKey`) hoặc TK đã chọn, về 0 mà chưa lấy về đồng nào → xoá khoản. Không cho sửa nhỏ hơn số đã lấy về (`_blDepRet`).
- Kế toán / thủ quỹ sửa ký quỹ BL cũ → `editReq` (thêm trường `depAmount`, `depPct` vào `BL_EDIT_FIELDS` + luật `changes/$f`), GĐ / CT ✅ Duyệt thì `approveBlEdit` áp ký quỹ qua `_blDepApply` (chỉ khi BL cũ).
- **BL MỚI** đã duyệt: ô ký quỹ KHOÁ (tiền đã trừ TK) — ghi chú hướng dẫn dùng ➖ Giảm trừ / ↩ Giải toả trên thẻ; các thông tin khác vẫn sửa như v89.
- Thử: smoke61 (15 mục); smoke33 / 35 / 37 / 59 vẫn đạt.

## v92 (D 30/11/2026 "vai trò kế hoạch đang xem được của phòng kế toán, chặn không cho kế hoạch xem được của kế toán" + "tức là kế hoạch ko xem được mục đề xuất") — THAY v80 (P.KH xem Đề xuất)
- P.KH thuần (`_isKehoachOnly()`): ẩn nút Đề xuất (`nav-home`), `showPage('home')` chuyển về tab P.KH (như Lương, Báo cáo). Khi bị luật chặn đọc → xoá `pv_proposals` còn lưu trên máy từ lúc v80.
- Luật: `pva379/proposals` + `pva379/images` `.read` thêm điều kiện KHÔNG phải P.KH thuần (dept kehoach và role khác dung / hien / thuquy / ketoan và role2 khác ketoan). P.KH kiêm vai Kế toán vẫn đọc. P.KH vẫn đọc `khProposals` / `khImages`, thiết bị, sổ thu chi của mình. (Sổ quỹ `cashflow` P.KH thuần đã bị chặn đọc từ trước.)
- Mã app đã có sẵn nhánh xử lý bị chặn cho P.KH (coi phiếu kế toán rỗng, ảnh chỉ tải kho KH) từ trước v80 — không đổi.
- Thử: test-pva-rules 222/222 (+3 mục v92), smoke50 / 57 sửa theo.

## v91 (D 30/11/2026 "giao diện phần này chưa ổn. Bỏ đoạn giải thích chỗ trên đi. Mục tất cả, đang chạy… gom vào 1 nút, khi bấm vào sẽ xổ ra để chọn" — trang Thiết bị)
- Bỏ đoạn giải thích đầu trang Thiết bị.
- Dải nút tình trạng → MỘT ô chọn `#tb-condf` (trong hàng ô tìm / người phụ trách, cạnh nút ➕ Thêm): 📋 Mọi tình trạng (n) · 🟢 Đang chạy · 🟡 Đang chờ việc · 🔴 Đang hỏng · 🔧 Đang sửa · ⚫ Đã kết thúc · 📤 Đang cho thuê (n); đang lọc thì ô viền cam. Vẫn gọi `setTbCond`. Mã ô là `tb-condf` — KHÔNG dùng `tb-cond` (trùng ô Tình trạng trong hộp sửa máy → kế toán sửa máy bị ghi nhầm `cond:'all'`, bắt được nhờ smoke52).
- App TC CT `tc8`: tab Thiết bị cũng gom tình trạng vào một ô chọn (`#tb-condf`).
- Thử: smoke52 (thêm 3 mục), smoke54 sửa; smoke54 / 55 mở nhóm Cài đặt (v90) trước khi kiểm.

## v90 (D 30/11/2026 "gom lại cho tôi từng nhóm, không để rải rác thế này khó tìm" — danh sách tài khoản trong Cài đặt)
- `renderApproveList` gom theo vai: ⛔ Chờ duyệt (luôn mở, lên đầu) · ⭐ Chủ tịch · Giám đốc · 💸 Thủ quỹ · 📒 Kế toán · 📐 Kế hoạch (other + dept kehoach) · 👷 CB KT · 👤 Thành viên khác; trong nhóm xếp theo tên. Bấm tên nhóm để xổ / thu (`_apvOpen`, `_apvToggle`), đếm số người.
- Ô "🔍 Gõ tên hoặc email…" (`_apvSearch`, không dấu `_apvNorm`): có chữ thì mọi nhóm khớp tự mở, hiện "khớp N". Người có vai thêm Kế toán vẫn nằm ở nhóm vai chính.
- Thử: smoke60 (10 mục); smoke48 mở nhóm trước khi kiểm.

## v89 (D 30/11/2026 "trên phiếu bảo lãnh phần kế toán chưa hiện các mục sửa (phải duyệt), cộng phí, gia hạn… BL cũ không trừ ký quỹ, phí nhảy sang đề xuất để GĐ duyệt, bung ký quỹ thủ quỹ xác nhận mới cộng về TK; BL mới ký quỹ tự trừ TK phát hành, phí thành phiếu đề xuất; gia hạn có phí cũng thế" + chốt a/b/c "ok")
- Kế toán (`_blStaff()` = thủ quỹ / GĐ / CT / kế toán) thấy đủ nút trên thẻ: ✏️ Sửa (GĐ duyệt), ➕ Phí, 📅 Gia hạn, ➖ Giảm trừ, ↩ Giải toả ký quỹ, ⛔ Chấm dứt / ✅ Tất toán.
- **Sửa** BL đang hiệu lực của kế toán → `baoLanh/<id>/editReq` {by, byName, ts, changes{name|kind|site|benef|bank|amount|issueDate|expDate|note}} → GĐ / CT ✅ Duyệt (`approveBlEdit`) / ✖ (`rejectBlEdit`). Trong form ẩn phần phí theo kỳ / gia hạn (dùng nút trên thẻ).
- **Phí → PHIẾU ĐỀ XUẤT** (`_blFeeProposal`, chốt a: ai nhập cũng vậy): costType MỚI `phibl` "🏦 Phí bảo lãnh", `blFee` = mã BL (KHÔNG dùng `blId` để không giảm nợ NCC), đơn vị nhận = ngân hàng, công trình = của BL, thuế mặc định Có VAT (chốt c), người đề xuất = người nhập. Phí ban đầu (lúc BL có hiệu lực, `feePid`), phí kỳ (`fees[i].pid`; BL chưa duyệt thì thành phiếu lúc duyệt), phí gia hạn (`ext[i].pid`). Không còn khoản `bankpay laiphi` mới cho bảo lãnh; khoản đã ghi trước giữ nguyên.
- **Ký quỹ BL mới** trừ TK tại ngân hàng phát hành (`_blBankKey(bank)`), không theo ô chọn TK nguồn. BL cũ như cũ (không trừ TK).
- **Bung ký quỹ / chấm dứt của kế toán** → `relReqs[]` {kind red|release|close, amount, redIdx, date, by, byName, ts} chờ thủ quỹ / GĐ / CT "✅ Đã nhận tiền" (`confirmBlRel`: transaction "lấy về" trên khoản ký quỹ về TK ngân hàng phát hành; close = `_blRelease` đóng BL + trả hết; ghi done / doneBy / back). Giảm trừ của kế toán ghi `reds[i]` ngay với `rel:0, relAsk` (giá trị BL giảm ngay — theo dõi), xác nhận xong mới thành `rel`. Thủ quỹ / GĐ / CT tự bấm thì về ngay như cũ; BL hết hạn tự đóng vẫn tự bung (chốt b). Khung nhắc Bảo lãnh đếm thêm đề nghị sửa (GĐ / CT) và việc chờ thủ quỹ.
- Luật: proposals costType + `phibl`, trường `blFee`; baoLanh: `editReq`, `relReqs/$i` (kế toán tạo, không tự ghi done / back), `ext/$i` + `expDate` (kế toán chỉ gia hạn tới sau), `reds/$i` (kế toán thêm với rel 0), `fees/$i/pid`, `feePid`.
- Phí kỳ nhập TRƯỚC v89 còn "chờ ghi sổ" (không `feeId`, không `pid`): thủ quỹ / GĐ / CT thấy nút "📨 Lập phiếu N phí" (`confirmBlFees`) → thành phiếu đề xuất, ghi `fees/<i>/pid`; bỏ `saveConfirmBlFees` (không ghi `bankpay` cho phí nữa). Phí đã ghi `bankpay` trước v89 giữ nguyên.
- Thử: smoke59 (15 mục); smoke33 / 35 / 37 sửa theo cách ghi tiền mới (ký quỹ trừ TK NH phát hành, phí thành phiếu, thêm mục phí cũ → phiếu).

## v88 (D 30/11/2026 "phải thêm vai CB KT… như Htt"; "phần thiết bị tạm thời cho thêm nút xóa… kế toán và kỹ thuật đều xóa được, sau này ổn định bỏ")
- Ô vai: "👷 CB KT (kỹ thuật — app TC CT)" (mã `cbct`); người vai CB KT hiện nhãn "👷 CB KT", ẩn ô phòng và ô vai thêm (trước hiện nhãn "Kế toán" mặc định gây nhầm — Htt thực ra đã ở vai Kỹ thuật).
- **TẠM** `TB_DEL_OPEN = true` (PVA-379 + TC CT `tc7`): kế toán, P.KH (bên kỹ thuật) trong PVA-379 và CB KT trong app TC CT (nút "🗑 Xoá (nhập sai)" trong hộp máy) xoá thẳng máy → vào Thùng rác (`trash/tb`, CT khôi phục). Luật: `tb/items` cho kế toán / bên kỹ thuật XOÁ (bên kỹ thuật chỉ xoá, không sửa); `trash/tb` cho họ bỏ vào (không đọc / không xoá hẳn). **Bỏ sau này**: đặt `TB_DEL_OPEN=false` ở 2 file + gỡ phần `KT` / bên kỹ thuật trong luật `tb/items` (.write) và `trash` ($kind tb).
- Thử: smoke58 (7 mục), smoke52 / 53 sửa theo.

## v87 (D 30/11/2026 "vai kế hoạch đăng nhập hiện đề xuất phòng KH ở màn chính… 1 nút mũi tên back lại cái đang xem trước đó" → chốt 1–4 "ok")
- P.KH thuần đăng nhập → vào thẳng tab 📐 P.KH (`_applyDeptView`, `window._khLanded`, một lần); nút "Đề xuất" (phiếu kế toán) vẫn ở thanh dưới.
- **Nút quay lại ←** (`_navInit`, gọi trong `setRole`): nút tròn góc trên trái `#nav-back` (hiện khi có bước; `.app-header` lùi 54px), back / vuốt của điện thoại dùng chung (`history.pushState` + `popstate`). Bước: đổi trang (`showPage` bọc — rời trang Thêm mới không ghi), đổi tab con (`setReportTab / setCashTab / setKhTab / setLuongTab / setPlanTab / setTbTab`), xổ nhóm (`toggleTbLoc`, `toggleBlKind`, `toggleBookAcct`), mở sổ một người (`renderKtSo`), mở hộp (MutationObserver: `#tb-ov`, `#more-sheet.open`, `#imgModal.open`, `[id$="-modal"]`, `[id$="-modal-overlay"]`; đóng bằng nút ✕ / close… của chính hộp, không bấm nút Huỷ / Lưu). Hộp tự đóng bằng nút của nó → bước "chết", tự gỡ khỏi lịch sử. Đang nhập dở (hộp hoặc trang Thêm mới, so ảnh chụp giá trị ô lúc mở) → hỏi "Bỏ phần đang nhập?". Màn chính back → đứng yên (cắm lại mốc `root`). Chỉ ghi bước từ lần bấm đầu tiên của người dùng.
- TC CT `tc6`: cùng cách (`navInit`): tab Sổ / Thiết bị, tab thiết bị, xổ nhóm, hộp (`openModal` / `closeModal` bọc; hộp đổi nội dung trong hộp tính một bước). Nhúng trong PVA-379 (`embed=1`) thì không bật.
- Thử: smoke57 (19 mục). Chưa thử trên điện thoại thật (vuốt back iPhone ở chế độ app cài màn hình có thể không có — dùng nút ←).

## v86 (D 30/11/2026 "trên app của CBKT cũng cho quyền thêm thiết bị")
- TC CT `tc5`: nút "➕ Thêm máy, thiết bị" (chỉ bên kỹ thuật `isField`): loại Máy, TB công ty / Máy đi thuê, tên, số lượng, đơn vị, mã, đang ở (Kho / công trình), bên cho thuê + ngày bắt đầu (đi thuê), người phụ trách, tình trạng, ghi chú. Ghi đề nghị `tb/act` kind **add**, side cb, `item{...}` (không có tiền).
- PVA-379: khung "chờ bạn xử lý" → hộp đồng ý hiện chi tiết + ô **Giá trị máy** (máy công ty) hoặc **Đơn giá thuê / đơn vị** (đi thuê) cho kế toán ghi (bỏ trống được) → `_tbActApply` tạo máy (`src:'cbct'`, `byName` = kỹ thuật + người đồng ý). Từ chối / huỷ như các việc khác. Theo quy tắc bấm hai bên D chốt 30/11 (không tạo thẳng).
- Luật `tb/act`: kind thêm `add`, trường `item` (kiểu từng trường, bất biến với người không phải kế toán / GĐ / CT).
- Thử: smoke56 (12 mục).

## v85 (D 30/11/2026 "bỏ phụ trách vật tư"; "tất cả mọi người trong app đều xem được app Hợp đồng, nhập thì chỉ có Oanh, Sửu")
- Ô chọn vai bỏ "📦 Phụ trách vật tư" (chỉ còn hiện "(cũ)" nếu tài khoản đang mang vai đó); bỏ nút xem thử vai Vật tư.
- Cài đặt: ô "📑 Nhập app Hợp đồng" (`setUserHd` → `pva379/userRoles/<uid>/hdWrite`, luật: chỉ CT đặt, tự ghi hồ sơ phải giữ nguyên). App Hợp đồng v38 đọc cờ này — xem `docs/hopdong/BANGIAO.md`.
- Sửa lỗi v83: máy tự thực hiện việc đủ 2 bên (`_tbActAuto`) KHÔNG tự ghi tiền thanh lý vào sổ quỹ kể cả khi máy đó của GĐ / thủ quỹ (`_tbBuildEnd(..., noCash)`) — thủ quỹ vẫn xác nhận.
- Thử: smoke55 (14 mục).

## v84 (D 30/11/2026 "cán bộ phòng KH cũng ứng và chi như CBKT… cần sổ thu chi" → ok; "tất cả phòng kế hoạch đều là người có sổ thu chi, trừ kế toán, Dũng, Hiền"; "app CB KT hiện đầy đủ máy công ty, thuê, cho thuê, sắp xếp theo công trình")
- **Người có sổ thu chi** = có tên trong `pva379/ktDir` (+ `pva379/ktKind/<uid>` kythuat | kehoach | khac, luật mới, CT ghi). Vai Kỹ thuật (cbct) tự có; cấp vai "Kế hoạch" cũng tự có; Cài đặt có ô "📒 Có sổ thu chi" bật / tắt cho người khác (`setUserKt`). P.KH chuyển sang kế toán / GĐ / CT / thủ quỹ thì bỏ sổ; vai khác giữ. Tắt sổ không xoá dữ liệu sổ.
- Tác vụ chạy 1 lần `mo-so-kehoach-pva379.yml` (gõ `MOSO`, `scripts/mo-so-kehoach-pva379.js`): mở sổ cho mọi người phòng Kế hoạch đã duyệt (trừ dung / hien / thuquy / ketoan / cbct / vai phụ ketoan), chỉ ghi ktDir + ktKind, nhật ký chỉ in số lượng.
- PVA-379: menu Khác "📒 Sổ thu chi của tôi" (`#page-mykt`, hiện khi có tên trong ktDir) = nhúng `tcct.html?embed=1` (cùng đăng nhập, ẩn đầu trang + tab dưới, không đăng ký service worker). Ô chọn phiếu tạm ứng đổi thành "người có sổ" kèm nhãn 👷 Kỹ thuật / 📐 P.KH; mục "Sổ thu chi CB" (đổi tên từ Sổ CB CT) có nhãn.
- **TC CT `20261130-tc4`**: vào được nếu vai cbct HOẶC có sổ (ktDir). Nút bấm hai bên thiết bị chỉ cho bên kỹ thuật (`isField` = cbct / P.KH thuần). Tab Thiết bị làm như PVA-379: 3 tab 🏗 Máy, TB Công Ty / 📤 Đang cho thuê / 📥 Đi thuê (kèm số), dải tình trạng (Tất cả · Đang chạy · Chờ việc · Hỏng · Đang sửa · Đã kết thúc), gom theo vị trí (Kho → công trình theo danh sách → VP công ty → VP Hà Nội → Chưa rõ → 🏢 Máy, TB văn phòng), bấm tên nơi để xổ; gõ tìm thì hiện phẳng.
- Thử: smoke54 (19 mục).

## v83 (D 30/11/2026 "kỹ thuật bấm thì nút đỏ, bên thứ 2 bấm thì thực hiện; chỉ D H bấm là thực hiện luôn; thanh lý / điều chuyển một phần…" + chốt 1–7 + "phòng KH cũng như kỹ thuật, nhìn thấy hết") — BẤM HAI BÊN thiết bị
- `pva379/tb/act/<id>` {tbId, name, kind move|end|cond|repair, side kt (kế toán bấm trước) | cb (bên kỹ thuật bấm trước), lines[{to,qty}], end{type,qty,date,note,resp,amount,acct}, cond, desc, note, by, byName, ts, ok2{by,byName,ts}, rej{by,ts,reason}, claim{uid,ts}}. Mỗi máy tối đa 1 việc chờ.
- **Bên kỹ thuật** = CB CT (app TC CT) hoặc **P.KH thuần** (trong PVA-379, `_isKhTb`). Kỹ thuật nào bấm cũng được (mục 7).
- Kế toán bấm trước (Điều chuyển / Kết thúc / 🔄 Tình trạng) → đề nghị side kt, thẻ máy nút đỏ "… — chờ kỹ thuật". Bên kỹ thuật bấm ✅ Đồng ý → ghi `ok2` → máy kế toán / GĐ / CT đang mở PVA-379 tự thực hiện (`_tbActAuto`, giành quyền bằng transaction `claim` 2 phút; lỗi → ghi rej "Hệ thống"). Bên kỹ thuật KHÔNG ghi thẳng vào máy (luật `tb/items` không mở cho họ).
- Bên kỹ thuật bấm trước (Điều chuyển / Thanh lý-hỏng-mất / Tình trạng / 🔧 Báo sửa chữa) → side cb, chờ kế toán: ✅ Đồng ý = thực hiện ngay (thanh lý: kế toán ghi tiền + TK lúc đồng ý — mục 3); báo sửa chữa → "💸 Lập phiếu sửa chữa" (điền sẵn nội dung, gửi phiếu thì tự gỡ — mục 1); ✖ Từ chối ghi lý do, người bấm thấy và gỡ.
- Bên thứ hai chỉ Đồng ý / Từ chối, không sửa số (mục 2). CT / GĐ bấm là làm luôn, và "✅ Thực hiện ngay" mọi việc đang chờ.
- Điều chuyển NHIỀU NƠI một lần (`#tbm-lines`, `_tbBuildMove`): VD 5 cây → 3 CT B + 2 Kho; dòng lấy hết phần còn lại thì dời dòng gốc, các dòng khác tách mới, giá trị chia theo tỷ lệ. Kết thúc một phần dùng `_tbBuildEnd`.
- Làm thẳng, không hai bên: khối văn phòng (`grp vp`, Văn phòng công ty, VP Hà Nội — mục 4), máy đang cho thuê / thu hồi, đi thuê, trả cọc (mục 6). Kế toán sửa tên / mã / giá trị vẫn qua đề nghị sửa v82 (CT / GĐ duyệt); ô Tình trạng trong form Sửa ẩn với người không phải CT / GĐ (dùng nút 🔄).
- Khung `#tbact-box` "🔴 Thiết bị chờ bạn xử lý". Luật mới `tb/act` (tạo đúng vai; bên kỹ thuật chỉ thêm ok2 / rej vào việc kế toán bấm; nội dung bất biến với người không phải kế toán / GĐ / CT).
- **TC CT `20261130-tc3`**: bấm vào máy → chi tiết (mã, số lượng, vị trí, tình trạng, loại, bên cho thuê, người phụ trách, ghi chú, lịch sử điều chuyển; KHÔNG hiện tiền); nút Điều chuyển (nhiều nơi) / Thanh lý-hỏng-mất / Tình trạng / Báo sửa chữa; khung "Kế toán đã bấm — chờ anh / chị xác nhận"; "Việc tôi đã bấm". Đề nghị điều chuyển kiểu v80 (`tb/req`) không tạo mới nữa, cái cũ vẫn hiện để gỡ.
- Thử: smoke53 (26 mục, cả P.KH).

## v82 (D 30/11/2026 "thùng rác (xoá trên mục thiết bị) chỉ có D, H; các thành viên khác chỉ có sửa, bấm sửa phải được duyệt… tình trạng hiện bên ngoài: tất cả, đang chạy, đang chờ việc, đang hỏng, đang sửa, đã kết thúc, đang cho thuê")
- Thẻ thiết bị: nút 🗑 chỉ CT / GĐ (`_isApprover`); người khác không còn nút đề nghị xoá (đề nghị xoá cũ vẫn hiện "chờ GĐ / CT duyệt xoá").
- ✏️ Sửa: CT / GĐ sửa thẳng; mọi người khác (kể cả kế toán, thành viên; trừ P.KH thuần) bấm Sửa → nút "📨 Gửi đề nghị sửa" → `pva379/tb/editReq/<id>` {tbId, name, changes{trường: giá trị mới}, by, byName, ts} (`_tbSendEditReq`, chỉ các trường trong `TB_EDIT_FIELDS`). Khung `#tbedit-box`: CT / GĐ ✅ Duyệt (`tbEditApprove` ghi đúng các trường + xoá đề nghị) / ✖ Từ chối; người gửi thấy đề nghị của mình, huỷ được. Thẻ có đề nghị đang chờ hiện "⏳ đề nghị sửa chờ GĐ / CT duyệt". Luật: tạo `by` = chính mình, trường phải trong danh sách; xoá = người gửi / Hiền / Dũng.
- Điều chuyển / Kết thúc / Cho thuê / thêm máy mới của kế toán GIỮ NGUYÊN làm thẳng (luật `tb/items` vẫn cho kế toán ghi — phần "sửa phải duyệt" chặn ở app).
- Dải tình trạng `#tb-cond-chips` (thay ô chọn Đang dùng / Đã kết thúc / Tất cả): Tất cả · 🟢 Đang chạy · 🟡 Đang chờ việc · 🔴 Đang hỏng · 🔧 Đang sửa · ⚫ Đã kết thúc · 📤 Đang cho thuê, kèm số đếm theo tab. Dùng trường `cond` sẵn có (run / idle / broken / repair); máy chưa ghi tình trạng tính là Đang chạy. Bấm "Đang cho thuê" = sang tab cho thuê. Chọn tình trạng (khác Tất cả) thì danh sách hiện phẳng.
- Thử: smoke52 (14 mục).

## v81 (D 30/11/2026 "đang duyệt cho kỹ thuật nhưng chưa thấy vai trò kỹ thuật trong app")
- Ô chọn vai trong Cài đặt → Duyệt tài khoản: "👷 CB CT (app TC CT)" đổi chữ thành **"👷 Kỹ thuật (CB CT — app TC CT)"** cho dễ tìm. Mã vai vẫn `cbct`, không đổi dữ liệu.
- 29/11: tác vụ `doi-vai-pva379.yml` (gõ `DOI`, chạy 1 lần, tên so mã băm) đã đổi 5 người phòng Kế toán → `ketoan`, Trang thêm `role2 ketoan`.

## v80 (D 29/11/2026 "chọn danh sách CB KT có sổ sẵn… Phòng kế hoạch xem được phiếu đề xuất của kế toán, kế hoạch và thiết bị… làm tiếp các mục còn lại") — TC CT đợt 2 + 3
- **Phiếu tạm ứng**: ô chọn riêng `#inp-adv-kt` = danh sách CB CT có sổ (`pva379/ktDir`). CHỈ chọn ở đây mới gắn `advUid`; gõ tay trùng tên vẫn là tạm ứng thường (bỏ dò theo tên của v79). Chọn xong tên điền sẵn + khoá ô gõ. Chưa có CB CT nào thì ô báo "CT cấp vai 👷 CB CT trong Cài đặt". Danh sách nạp ngay khi biết vai (`setRole`).
- **P.KH thuần** (`_isKehoachOnly`): thấy lại nút Đề xuất (chỉ xem phiếu kế toán; nút "➕ Thêm phiếu chi mới" `#home-add-btn` ẩn), vẫn ẩn Lương và Báo cáo; Thiết bị xem như mọi người. Luật: `pva379/proposals` + `pva379/images` bỏ chặn `dept kehoach` khi đọc. **D chọn "a"**: phiếu lương nằm chung `proposals` nên chỉ ẩn trên giao diện — người rành kỹ thuật ở P.KH vẫn đọc được qua máy chủ.
- **Chốt sổ CB CT** (đợt 2): `pva379/ktChot/<uid>/<id>` {ts, from, dk, ung, chi, du, n, nrej, alloc:[{site,amount}], keep, settle:{kind thu|chi, amount, done, doneBy, cid, pid}, by, byName} + `kt/<uid>/lockTs`. Kế toán / GĐ / CT bấm 🔒 Chốt sổ trong Sổ CB CT (`openKtChot/saveKtChot`). Khoản trước mốc khoá: luật chặn CB CT sửa / xoá / ghi lùi ngày / sửa đầu kỳ, chặn ung trước mốc; app chặn kế toán loại bỏ và thủ quỹ hoàn tác lần chuyển đã chốt. Kỳ sau mở bằng `du`.
  - Thừa → thủ quỹ / GĐ / CT "💰 Đã nhận tiền" (`openKtThu/saveKtThu`): khoản sổ quỹ MỚI `ktthu` (ktUid, chot; vào TK, TRỪ ĐÃ CHI trong `cashTotals`, hàng 'tamUng') + dòng âm `kt/<uid>/ung/thu_<chotId>` + `settle/done`.
  - Thiếu → kế toán "💸 Lập phiếu chi bù" (`ktMakeTopUp`): phiếu tạm ứng điền sẵn CB CT + số tiền; gửi xong ghi `settle/pid`.
  - Giữ lại (`keep`) → không thu / chi, số dư chuyển kỳ sau. Huỷ chốt (`undoKtChot`): chỉ lần cuối, khi chưa thu / chưa lập phiếu.
  - Bảng Theo công trình (`cashBySite` + `_ktSiteAdjust`): lần chuyển ứng CB CT đã qua mốc chốt KHÔNG tính theo công trình của phiếu nữa mà theo `alloc` (CB CT thực chi từng công trình); số dư chốt còn lại + nộp lại sau chốt ở dòng "👷 CB CT đang giữ" (khoá `KT_HOLD_KEY`). Lệch đúng bằng số dư đầu kỳ CB CT tự nhập ở kỳ đầu (tiền có trước sổ).
  - Nhắc ở trang Đề xuất `#ktthu-alert` (`renderKtThuAlert`): thủ quỹ thu lại / kế toán lập phiếu chi bù.
- **Thiết bị trong TC CT** (đợt 3): app có 2 tab dưới (📒 Sổ thu chi / 🚜 Thiết bị). CB CT xem máy, TB đang dùng (lọc vị trí, gõ tìm), bấm 🔁 Đề nghị điều chuyển → `pva379/tb/req/<id>` {tbId, name, from, to, qty, note, by, byName, ts}. PVA-379 trang Thiết bị: khung `#tbreq-box` — kế toán / GĐ / CT ✅ Thực hiện (mở hộp điều chuyển điền sẵn, lưu xong tự xoá đề nghị, `_pendingTbReq`) hoặc ✖ Từ chối (`rej`, CB CT thấy lý do, tự gỡ). Luật hai bên cùng bấm vẫn CHƯA áp (chờ D báo).
- **Ảnh chứng từ TC CT** (D chọn "a"): nén 1100px, mục tiêu ≤ ~140 KB chuỗi (~100 KB ảnh), ảnh quá nhiễu thì thu nhỏ dần.
- `tcct.html` bản `20261129-tc2`: giờ ghi theo giờ máy chủ (`.info/serverTimeOffset`), đọc `pva379/ktChot/<uid>` (chính CB CT đọc được), hiện kỳ hiện tại + các lần chốt, khoản kỳ cũ có 🔒.
- Thử: smoke50 (34 mục), smoke49 sửa theo ô chọn mới.

## v79 (D 29/11/2026 "làm cho mình app TC CT pva 379 nhé") — app TC CT PVA 379 đợt 1
- App mới `tcct.html` (+ `manifest-tcct.json`, `sw-tcct.js`, `version-tcct.txt`, phiên bản `20261129-tc1`) cho cán bộ công trường (vai `cbct`). Cùng project 379, dữ liệu nhánh `pva379/kt/<uid>` + ảnh `pva379/ktImg/<uid>/<id>`. KHÔNG cộng trừ gì vào sổ quỹ, chỉ theo dõi.
- CB CT: nhập số dư đầu kỳ (`kt/<uid>/dauKy`, tự nhập, không ai xác nhận, cho phép âm), ghi khoản chi (`kt/<uid>/chi/<id>`: ts tự ghi, site, desc, payee, amount có phép cộng, ảnh nén ≤~650KB, `nimg`); ảnh ẩn, bấm mới hiện; lọc Tất cả / Khoản thu / Khoản chi; không thông báo.
- Thu của CB CT = đầu kỳ + các lần nhận ứng (`kt/<uid>/ung/<pid>_<n>`), do PVA-379 tự ghi khi thủ quỹ chuyển phiếu tạm ứng có `advUid`; hoàn tác chuyển gỡ dòng tương ứng.
- PVA-379: vai "👷 CB CT" trong ô chọn vai (ghi `pva379/ktDir/<uid>` = tên; đổi vai khác thì gỡ). Phiếu tạm ứng gõ tên người ứng trùng tên trong `ktDir` → phiếu có `advUid`; tiền chuyển cho CB CT tính **ĐÃ CHI** ngay trong `cashTotals` (không vào sổ tạm ứng thường `advPersons`).
- Menu Khác: "👷 Sổ CB CT" (`#page-ktso`, chỉ CT / GĐ / thủ quỹ / kế toán): danh sách CB CT + còn giữ, bấm xem chi tiết, 📎 xem ảnh, ⛔ Loại bỏ / ↩ Bỏ loại (`rej`) — khoản bị loại không tính vào đã chi của CB CT. Ô "📒 TC CT PVA 379" mở app mới.
- CB CT vào PVA-379 bị chặn (`_cbctBlock`, chỉ có link sang `tcct.html`). Luật: mọi chỗ `approved === true` trong `pva379` (trừ `tb`, `meta`, `userRoles`) thêm `role !== 'cbct'` → CB CT chỉ đọc được thiết bị, danh sách công trình và sổ của chính mình. `ung` chỉ thủ quỹ / GĐ / CT ghi; `rej` chỉ kế toán / lãnh đạo; CB CT không sửa khoản đã bị loại.
- Chưa làm: đợt 2 chốt sổ (thừa thu lại, thiếu chi bù, phân bổ công trình), đợt 3 thiết bị trong app TC CT (đề nghị điều chuyển), luật duyệt hai bên — chỉ khi D báo.
- Thử: smoke49 (15 mục).

## v78 (D 29/11/2026 "ô tìm kiếm để gõ kho, hay 14e là hiện ra công trình cần, hoặc gõ tên máy")
- Ô tìm Thiết bị (`#tb-q`) khớp thêm nhãn vị trí (`tbLocLabel`: tên công trình, Kho, Văn phòng công ty, VP Hà Nội, Chưa rõ, Cho thuê: …), "văn phòng / vp", "xe" — không dấu. Gợi ý trong ô đổi thành "Gõ công trình (vd 14e), kho, tên máy, mã, người…".
- Thử: smoke44 thêm mục tìm "14e" / "kho".

## v77 (D 29/11/2026) — Một người hai vai; vai Kế hoạch trong ô chọn vai
- Đọc danh sách tài khoản thật (tác vụ chỉ đọc `xem-vai-pva379.yml`, kết quả mã hoá): KHÔNG ai mang vai `ketoan` — 13 nhân viên đều `other` (5 phòng Kế toán không có dept, 8 phòng Kế hoạch dept kehoach) → kế toán không thấy nút Thiết bị. D: "phòng KT có 5 đúng rồi, thêm Trang nữa, Trang có 2 vai; để 1 người có thể có 2 vai; Kế hoạch giữ nguyên; sau thêm CB CT; sau này D duyệt thêm ai sẽ phân vai cho người ấy".
- **Vai thêm** `userRoles/<uid>/role2` (hiện chỉ `'ketoan'`): vai chính `role` giữ nguyên mọi logic cũ; `_isKT()` = role ketoan HOẶC role2 ketoan (không tính khi đang "xem thử vai") — dùng ở rà soát kế toán, kê sổ tạm ứng thay người khác, chat, `_tbWriter`. Luật: mọi chỗ kiểm `role === 'ketoan'` trong nhánh pva379 (13 chỗ) thêm `|| role2 === 'ketoan'`; trường `role2` chỉ nhận 'ketoan'; tự ghi hồ sơ phải giữ nguyên role2 (chống tự cấp).
- Cài đặt → Duyệt tài khoản: ô vai thêm lựa chọn **📐 Kế hoạch** (= vai Thành viên + phòng Kế hoạch, đúng cách P.KH đang chạy); chọn **Kế toán** thì đặt cả `dept:'ketoan'`; ô mới **➕ Vai thêm: Kế toán** (`setUserRole2`).
- D tự đổi vai trong Cài đặt: 5 người phòng Kế toán → Kế toán; Trang: vai thêm Kế toán.
- Thử: `smoke48.js` 7/7; hồi quy smoke23–47; luật 219/219.

## v76 (D 29/11/2026 "tab máy, TB văn phòng bỏ đi, nó là 1 mục trong cái tổng Máy TB thôi; sửa thành Máy, TB Công Ty")
- Bỏ tab "Máy, TB văn phòng"; tab đầu đổi tên **🏗 Máy, TB Công Ty**. Trong tab này máy công ty `grp:'vp'` gom vào một nhóm **🏢 Máy, TB văn phòng** (khoá `__grpvp`, đứng sau VP Hà Nội / Chưa rõ, trước Đã kết thúc), bên trong chia 🚗 Xe / 💻 Máy, thiết bị văn phòng, có nút ➕ Thêm máy, thiết bị / xe văn phòng; không lặp lại ở nhóm vị trí. Nhóm luôn hiện với kế toán / GĐ / CT (kể cả trống) để thêm được.
- Thử: `smoke47.js` (sửa theo bố cục mới), smoke44–46.

## v75 (D 29/11/2026 "thêm 1 mục máy thiết bị văn phòng, để nhập thiết bị và xe dùng cho khối VP công ty")
- Tab mới 🏢 **Máy, TB văn phòng** (`_tbTab==='vp'`): dòng máy công ty có `grp:'vp'` + `vpCat` ('tb' | 'xe'), chia nhóm 🚗 Xe / 💻 Máy, thiết bị văn phòng (kèm tổng giá trị gồm sửa chữa). Nút ➕ Thêm máy, thiết bị / xe văn phòng (`openTbModal(null,'vp')`: mặc định nhóm VP — máy, TB, vị trí mới `__vpct` "🏢 Văn phòng công ty").
- Form máy công ty có ô **Thuộc**: Máy, TB công trình / Văn phòng — máy, thiết bị / Văn phòng — xe (đổi được khi sửa). Máy khối VP không hiện ở tab Máy, TB công trình. Vị trí `__vpct` thêm vào mọi ô chọn vị trí; sửa chữa máy / xe VP tự tính Chung công ty (vị trí không phải công trình).
- Luật: `grp` ('vp'), `vpCat` ('tb' | 'xe').
- Thử: `smoke47.js` 7/7; hồi quy smoke44–46; luật 219/219.

## v74 (D 29/11/2026) — Thiết bị đợt 3 (đi thuê) + đợt 4 (cho thuê); cọc nhận trong sổ quỹ
- D: "làm nốt cả 3, 4 luôn". Theo bản chốt: đi thuê — cọc vào Ký quỹ (thuê trước sổ không trừ TK, trả máy cọc về TK, đổi TK được), tiền thuê kế toán tự nhập (theo ngày / tháng / ca, có phát sinh thêm), cần trả đến đâu kế toán lập phiếu đến đó (GĐ duyệt cả / 1 phần, Trang chi → chi phí CT), cọc bao nhiêu trả bấy nhiêu, cọc bị giữ → phiếu chi phần giữ (bù trừ), máy thuê hỏng đòi được → khấu trừ tiền thuê; cho thuê — kế toán chuyển máy vào cho thuê, 💰 Thu tiền thuê → phiếu thu → GĐ duyệt → thủ quỹ xác nhận → cộng vào TK ghi trên phiếu (thu Chung công ty), có cọc nhận, trả cọc bằng phiếu chi.
- **Đi thuê** (`kind:'thue'`, tab 📥 Máy, TB đi thuê, ➕ Thêm): `from` (bên cho thuê), `rate`/`rateUnit` (ngay|thang|ca), `start`, cọc `depAmount`/`depAcct`/`depOld` → khoản `dep` (`depId`; người ghi sổ thêm thì ghi ngay, kế toán thêm → chờ thủ quỹ / GĐ / CT bấm ✅ ở khung `#tb-pending`, `confirmTbMoney(id,'dep')`). Tiền thuê phát sinh `accr[]` (`openTbAccr`: Phát sinh — có ô "số ngày/tháng/ca × đơn giá"; Khấu trừ = số âm, chọn nhanh theo phiếu sửa chữa của máy). 💸 Lập phiếu trả tiền thuê (`createProposalFromTbPay(id,'thue')`, costType MỚI `thuemay`, `tbPay:'thue'`, số tiền = còn nợ, CT đang giữ). Còn nợ = Σaccr − Σ đã chuyển phiếu tbPay thue (`_tbRentDebt`) → cộng vào cột **Nợ treo (BL TT, thuê máy)** của bảng Theo công trình + dòng tham khảo Cân đối. ↩️ Trả máy (`openTbReturn`): đóng (`end.type:'tra'`), cọc về `ret` {amount, acct đổi được} → lần lấy về của khoản dep (người ghi sổ ngay; kế toán → chờ xác nhận `confirmTbMoney(id,'ret')`). 💸 Phiếu cọc bị giữ (`tbPay:'coc'`, costType thuemay, ghi chú "bù trừ — không chuyển khoản thật; thủ quỹ chọn đúng TK đã nhận cọc về"). Máy thuê không có ô giá trị, không có ⛔ Kết thúc (dùng Trả máy). `_tbRepairList` chỉ lấy phiếu gắn máy KHÔNG có tbPay.
- **Cho thuê** (máy công ty `loc:'__chothue'`, nút 📤 Cho thuê / ✏️ Thông tin cho thuê `openTbRentOut`; 🚚 Thu hồi = điều chuyển): `rentTo`, `rRate`/`rRateUnit`, `rStart`, cọc nhận `rDep`/`rDepAcct` → khoản sổ quỹ loại MỚI **`cocnhan`** (`rDepId`). Tiền thuê phát sinh `raccr[]`. 💰 Thu tiền thuê → `pva379/tb/thu/<id>` {tbId, amount, acct, date, note, status pending→approved (GĐ / CT `tbThuApprove`) / rejected → done (thủ quỹ / GĐ / CT `tbThuDone`: khoản `type:'in', src:'other', site:''`, `cashId`)}; luật chặn kế toán tự duyệt, chỉ duyệt rồi mới done. Khung nhắc `#tbthu-alert` trên trang Đề xuất (GĐ: chờ duyệt; thủ quỹ: chờ tiền về). 💸 Lập phiếu trả cọc (costType MỚI **`tracoc`**, `tbPay:'tracoc'`, Chung công ty).
- **Lõi sổ quỹ** (`cashTotals`): `cocnhan` cộng TK (dòng "Cọc nhận bên thuê máy (− đã trả)", byRow `cocNhan`), KHÔNG vào `thu`; phiếu `tracoc` trừ TK vào cùng dòng, KHÔNG vào `daChi`; `tienTrongTk` += cocNhan − cocTra; trả thêm `cocNhan`, `cocTra`, `cocPhaiTra` → Cân đối dòng tham khảo "Cọc nhận phải trả lại" (không trừ Còn được tiêu). `cashBySite` / `_siteRows` bỏ `tracoc` khỏi chi phí. Sổ quỹ từng TK, biểu đồ tháng, Excel, đồng bộ bảng tính hiểu `cocnhan`.
- Sửa lỗi phát sinh trong lúc làm: nghe dữ liệu thiết bị chỉ sau khi đăng nhập (`_tbListen` cần `currentUser` + `currentRole`); bị máy chủ từ chối thì gỡ để lần sau thử lại.
- Luật: tb/items thêm rate, rateUnit, start, depAmount, depAcct, depOld, depId (thủ quỹ / GĐ / CT ghi), accr, ret (okTs / okByName thủ quỹ ghi), rRate, rRateUnit, rStart, rDep, rDepAcct, rDepId, raccr; nhánh tb/thu; phiếu `tbPay` (thue|coc|tracoc, như tbId); costType thêm thuemay, tracoc; cashflow type thêm `cocnhan`.
- Thử: `smoke46.js` 20/20 (số dư TK đúng qua từng bước: cọc 20tr trừ, cọc trước sổ không trừ, phát sinh 30 − khấu trừ 5 = nợ 25 → phiếu trả 25 → nợ 0 + Đã chi CT; trả máy cọc về Vietin; cho thuê cọc nhận 15tr không là thu; phiếu thu 40tr GĐ duyệt → thủ quỹ → thu; kế toán tự duyệt bị chặn; trả cọc 15tr không vào chi phí; Tiền trong TK = Σ số dư TK); hồi quy smoke23, 27, 30, 31, 33, 35–45; luật 219/219.

## v73 (D 29/11/2026) — Thiết bị đợt 2: kết thúc từng phần, 🔧 Sửa chữa, máy TB mua mới
- D: "thanh lý, hỏng, mất cũng làm từng phần. Ví dụ thanh I250 đang có 10 thanh ở Bắc Ninh, sau chuyển 2 thanh về kho, 7 thanh đi Sông Đuống, thanh lý 1 thanh — làm cùng mục 2".
- ⛔ Kết thúc có ô **Số lượng** (dòng có qty): một phần → dòng MỚI đã kết thúc (qty phần đó, giá trị theo tỷ lệ, `end`), dòng gốc giữ phần còn lại (qty / value giảm, lịch sử ghi "… còn …"); hết → đóng dòng gốc như cũ. Thanh lý một phần: khoản thu gắn dòng mới (`end.cashId` trên dòng mới), mô tả kèm số lượng.
- 🔧 **Sửa chữa** (ai cũng bấm, trừ tài khoản P.KH thuần): `createProposalFromTb` → trang lập phiếu điền sẵn "Sửa chữa: tên (mã)", loại chi phí MỚI `suachua` ("Sửa chữa máy, TB"), công trình = nơi máy đang ở (Kho / VP / Chưa rõ / cho thuê → trống = Chung công ty); khung gắn máy dùng chung `#inp-bl-banner` (`_pendingTbLink`, rời trang thì bỏ). Phiếu có `tbId` (luật như blId: đặt trước duyệt, sau duyệt đóng băng). GĐ duyệt, thủ quỹ chi như phiếu thường → vào Đã chi của CT; giá trị máy hiện = giá trị nhập + Σ đã chuyển của phiếu gắn (`_tbRepairSum`, tính động — hoàn tác chuyển thì tự trừ). Thẻ hiện "(giá nhập + sửa chữa …)", "Sửa chữa năm nay …". Nút 📊 **Chi phí sửa chữa theo máy** (theo năm / từ trước tới nay) + Excel.
- Loại "Máy móc thiết bị" đổi tên **"Máy, TB mua mới"** (`thietbi`, chỉ mua mới). Luật costType thêm `suachua` vào danh sách GĐ / CT đổi được sau khi chuyển tiền.
- 🛒 **Máy, TB mua mới**: phiếu `thietbi` lập từ 29/11/2026 (`TB_BUY_SINCE`), không bị từ chối, đã chuyển ĐỦ số duyệt chính thức, chưa gắn dòng thiết bị (`srcId` `p_<phiếu>_<i>`) và chưa bỏ qua (`pva379/tb/skip/<phiếu>`, luật mới, kế toán / GĐ / CT) → khung đầu tab Máy, TB công trình + chấm đỏ ô Thiết bị trong menu Khác (chỉ kế toán / GĐ / CT; `renderAll` gọi `renderTbBuyBox`). ✅ Xác nhận: chọn chỗ để (mặc định CT của phiếu, không có thì Kho), nhiều dòng (tên, số lượng, đơn vị, giá trị), ra các dòng `src:'mua'`. "Bỏ qua" = không phải mua máy, TB.
- Thử: `smoke45.js` 14/14 (đúng ví dụ I250 của D: Kho 2 cây 10tr, Sông Đuống 7 cây 35tr, thanh lý 1 cây; hỏng 2 + mất 1 một phần; sửa chữa 12tr → giá trị 912tr, Đã chi CT; mua mới 2 dòng; bỏ qua; phiếu trước mốc / chưa chi đủ không hiện); smoke44; luật 219/219; hồi quy smoke37, 40, 43.

## v72 (D 29/11/2026) — Thiết bị: Kho, số lượng + đơn vị, chuyển một phần, 3 tab mới
- D (sau khi chép xong 89 máy): "phải thêm cho mình kho, chưa thấy kho"; "cần cả các thiết bị như ván khuôn, thép hình, dây điện, ống đổ, vách… để thành chữ máy, thiết bị cho đỡ nhầm"; "phía trên để mục: Máy, TB công trình · Máy TB đang cho thuê · Máy, TB đi thuê (bỏ mua máy và luân chuyển); mua là do đề xuất, kế toán tự bấm làm luân chuyển sẽ nhảy vào công trình".
- 3 tab: 🏗 **Máy, TB công trình** (theo vị trí; **Kho luôn hiện đầu tiên kể cả trống**, rồi công trình theo danh sách, VP Hà Nội, Chưa rõ, Đã kết thúc; máy `__chothue` không hiện ở đây) · 📤 **Máy, TB đang cho thuê** · 📥 **Máy, TB đi thuê** (đợt 3). Bỏ tab Mua và Luân chuyển (máy mua mới sẽ tự vào theo phiếu — đợt 2; "luân chuyển" = 🚚 Điều chuyển). `kind:'lc'` cũ vẫn hiển thị nếu có, không còn nút thêm.
- Nhãn "Máy, TB…" / "Máy, thiết bị". Trường mới `qty` (số, ≤ 1e8) + `unit` (≤ 20, gợi ý cái / bộ / m² / m / cây / tấm / tấn…); thêm mới mặc định 1 cái, vị trí mặc định Kho. Máy chép từ app cũ không có qty → không hiện số lượng (coi như 1).
- 🚚 Điều chuyển có ô **Số lượng chuyển**: chuyển hết → cùng dòng đổi chỗ; chuyển một phần → dòng mới ở nơi đến (qty phần chuyển, giá trị chia theo tỷ lệ, lịch sử copy + "tách … từ …"), dòng cũ giữ phần còn lại (qty, value giảm, lịch sử "chuyển …, còn …"). Một lần `update` nhiều đường.
- Thử: `smoke44.js` 22/22 (thêm: Kho đầu tiên, tab cho thuê, tách 50/200 m² ván khuôn 400tr → 150 m² 300tr + 50 m² 100tr, chuyển hết không tách); luật 219/219; hồi quy smoke35, 37, 40, 43.

## v71 (D 29/11/2026) — Mục THIẾT BỊ, đợt 1/4
- Bản chốt sau 6 lượt bàn (D 29/11): mục Thiết bị trong menu Khác (thay link app `thietbi.html`), mọi người xem; kế toán / GĐ / CT nhập, kế toán ghi điều chuyển. 4 tab Mua · Luân chuyển · Thuê · Cho thuê + màn "Theo vị trí" (công trình → Kho → VP Hà Nội → Chưa rõ vị trí → Đang cho thuê; trong mỗi vị trí: máy công ty / luân chuyển / thuê). Chi phí máy mua tính hết cho CT mua, điều chuyển KHÔNG chuyển chi phí (kế toán hạch toán ngoài).
- ĐỢT 1 (bản này): nhánh `pva379/tb/items` (luật mới; xoá chỉ GĐ / CT; thủ quỹ chỉ ghi được `end/cashId|okByName|okTs`). Bản ghi: `kind` cty | lc (| thue đợt 3), name, code, loc (tên CT | `__kho` | `__vphn` | `__chuaro` | `__chothue` + `rentTo`), keeper, value (máy công ty), from (luân chuyển), cond (run/idle/broken/repair), note, photo, `moves[]` {from,to,date,ts,by,note}, status active|closed, `end` {type thanhly|hong|mat|tra, date, amount, acct, resp, note, byName, cashId...}, src nhap|appcu, srcId.
- Thêm / sửa (`openTbModal`, `saveTb`; vị trí chỉ đổi bằng 🚚 Điều chuyển `openTbMove`), ⛔ Kết thúc (`openTbEnd`): **thanh lý có tiền** → khoản thu `type:'in', src:'other'` cho CT đang giữ (Kho / VP / Chưa rõ / cho thuê → Chung công ty); người ghi sổ (thủ quỹ / GĐ / CT) ghi ngay, kế toán ghi thì chờ thủ quỹ / GĐ / CT bấm ✅ Xác nhận (`confirmTbCash`, khung `#tb-pending`); **hỏng** 0 đ; **mất** bắt buộc người chịu trách nhiệm (`end.resp`) — ô lọc theo người lọc cả keeper lẫn resp; **trả về** cho máy luân chuyển.
- Xoá (`deleteTb`): GĐ / CT thẳng → thùng rác (`TRASH_KIND.tb`, khôi phục được); người khác → `requestDelete('t', …)` (luật delReqs thêm kind 't', trash thêm kind 'tb').
- **Chép máy từ app Thiết bị cũ** (`openTbImport` / `runTbImport`, chỉ GĐ / CT, nút ẩn khi đã chép): đọc `thietbi/items`, tên CT trùng → giữ; không trùng → hộp chọn từng tên, mặc định theo D chốt (có "656" → Đang cho thuê, đơn vị thuê = tên bỏ chữ "thuê"; "Chưa rõ…" → Chưa rõ vị trí; "Hà Nội" / "VP Hà Nội" → VP Hà Nội). Lấy mã, tên, người giữ, tình trạng, ghi chú, ảnh; không lấy báo hỏng / sửa chữa; giá trị để trống. Chống trùng bằng `srcId`. Tác vụ chỉ đọc `xem-cong-trinh-thiet-bi.yml` (kết quả mã hoá) đã dùng 29/11 để hỏi D: 89 máy, 13 tên CT, 7 trùng.
- Tab Luân chuyển cũ trong Vật tư (`pva379/assets`) đã tắt từ trước, D xác nhận chưa nhập gì → luân chuyển giờ là `kind:'lc'` trong Thiết bị. Tab Mua / Thuê hiện "đang làm"; Cho thuê hiện các máy `__chothue` (thu tiền: đợt 4).
- CÒN LẠI: đợt 2 🔧 Sửa chữa (loại chi phí mới, cộng giá trị máy, tính CT đang giữ / Chung) + tab Mua nối phiếu "Máy móc thiết bị"; đợt 3 Thuê (cọc → ký quỹ, thuê trước sổ, tiền thuê phát sinh kế toán nhập, phiếu trả tiền thuê, trả máy + cọc về đổi TK được, cọc bị giữ → phiếu chi phần giữ, máy thuê hỏng đòi được → khấu trừ tiền thuê); đợt 4 Cho thuê (phiếu thu tiền thuê GĐ duyệt + thủ quỹ xác nhận vào TK ghi trên phiếu → thu Chung công ty, cọc nhận + dòng Cân đối "Cọc nhận phải trả lại", trả cọc bằng phiếu chi). Sau khi D chép máy xong: gắn biển "đã chuyển sang PVA-379" trên `thietbi.html` (chỉ khi D bảo).
- Thử: `smoke44.js` 19/19; luật 219/219; hồi quy smoke23, 27, 33, 35–43.

## v70 (D 29/11/2026 "sửa chữ D trong app thành CT, chữ Hiền thành GĐ — theo chức danh cho đúng kiểu công ty")
- Chỉ đổi CHỮ HIỆN RA: nút duyệt D → **CT**, H → **GĐ**; nhãn "CT đã duyệt / GĐ chờ duyệt", "Chỉ GĐ / CT …", "chờ GĐ duyệt", cột bảng CT / GĐ, chip vai đầu app (icon CT / GĐ), hộp ý kiến "Ý kiến CT / GĐ", danh sách vai (Chủ tịch (CT), Giám đốc (GĐ), Duyệt 2 (GĐ)). `hlNames` / `hlRejName` / `hlMe` trả "GĐ" (trước là tên người vai H).
- GIỮ NGUYÊN (dữ liệu / đúng là tên người): mã vai `dung` / `hien`, `approvedD` / `approvedH`, 'D' / 'H' trong code; tên người đề xuất và khoá tên (`roleName`), `getCurrentUserName()`; chi riêng theo người (`RIENG_WHO` Dũng / Hiền / Trang); tên người duyệt trong lịch sử (vd "Võ Văn Dũng · Lần 1"); "liên hệ anh Dũng để lấy mã"; mã Apps Script trong `copyScript` (bảng tính Google đang dùng tiêu đề cột "D duyệt / H duyệt"); chú thích mã.
- Thử: hồi quy smoke23–43 (đổi kỳ vọng chữ), ảnh thẻ phiếu khổ điện thoại.

## v69 (D 29/11/2026) — Nợ NCC treo theo bảo lãnh TT; lập phiếu trả NCC từ bảo lãnh
- D: "các BL TT nhập tên công trình thì giá trị bảo lãnh được ghi nợ treo vào công trình (coi như chi phí, cả tín chấp và không). Khi BL TT hết hiệu lực thì khoản treo mất vì lúc đó có phiếu thanh toán cho NCC để đóng bảo lãnh, khoản TT này nhập vào CT". Chốt: (A) hết hạn mà còn giá trị thì KHÔNG xoá nợ treo, khung đỏ báo; (B) gắn phiếu — từ bảo lãnh bấm ra phiếu đề xuất, phiếu vào Đề xuất như phiếu vật tư, duyệt xong Trang chuyển từ TK nào như bình thường; (C) KHÔNG trừ vào Còn được tiêu; (D) BL cũ nhập số còn lại.
- Nợ treo `_blDebt(b)` = giá trị còn lại `_blValLeft` (= amount − Σ giảm trừ tay − Σ đã chuyển của phiếu gắn `_blPaidLinked`) cho loại `thanhtoan` / `tinchap`, trạng thái đang hiệu lực hoặc đóng do HẾT HẠN; đóng tay (Tất toán / Chấm dứt) → 0 (hộp xác nhận cảnh báo còn bao nhiêu chưa trả). Chờ duyệt / từ chối → 0. Không có công trình → "Chung công ty".
- Phiếu gắn: trường `blId` trên phiếu (luật: đặt / đổi như payee, sau duyệt đóng băng). Thẻ BL TT có nút **💸 Lập phiếu trả NCC** (`createProposalFromBl`): mở trang lập phiếu, điền công trình, nội dung, đơn vị nhận (payee = benef), số tiền còn phải trả; khung "Phiếu trả NCC cho bảo lãnh" (✕ để bỏ gắn; rời trang lập phiếu cũng bỏ). Phiếu chạy như mọi phiếu; chỉ phần thủ quỹ ĐÃ CHUYỂN mới trừ nợ treo (tính động, hoàn tác chuyển thì nợ treo về lại). Thẻ phiếu hiện "🛡 Trả BL: …".
- Bảng "Theo công trình" (Cân đối + Báo cáo, `_siteTableHtml`): khi có nợ treo thêm 2 cột **Nợ NCC treo (BL TT)** và **Tổng chi phí** (= Đã chi + nợ treo); "Thu − chi" vẫn chỉ tiền đã chi. Cân đối thêm dòng tham khảo "Nợ NCC treo theo bảo lãnh TT" (không trừ). Excel công trình: dòng "NỢ NCC TREO (BL TT)" cuối bảng + 2 dòng tổng (không cộng vào TỔNG CHI).
- Thẻ BL TT: "💳 Nợ NCC còn treo …", số phiếu trả NCC + đã chuyển; hết hạn còn nợ → cảnh báo đỏ, vẫn hiện ở lọc mặc định, có ➖ Giảm trừ (người ghi sổ) + 💸 Lập phiếu. Khung đỏ đầu app: "n BL đã hết hạn nhưng chưa trả NCC xong".
- Thử: `smoke43.js` 17/17 (lập phiếu từ BL → máy chủ có blId; chuyển 120tr → nợ treo 300 → 180, đã chi 120; bảng + Excel; Còn được tiêu không đổi; BL hết hạn vẫn treo, giảm trừ hết thì mất); luật 219/219; hồi quy smoke23, 30, 33, 35–42.

## v68 (D 29/11/2026) — Đơn vị nhận bảo lãnh
- D: "trên bảo lãnh còn thiếu 1 mục là đơn vị nhận bảo lãnh. Những bảo lãnh thép mà KA đã nhận thì thêm đơn vị nhận là: CT CP thép và TM HN".
- Trường `benef` (≤ 200 ký tự, luật mới). Form: ô "Đơn vị nhận bảo lãnh" (có gợi ý các tên đã dùng, `datalist`), để trống thì bỏ trường. Thẻ: "🤝 Đơn vị nhận: …".
- Điền 1 lần `_blFillBenefThep()` (gọi trong `renderBlAlert`, mỗi phiên 1 lần, chỉ máy thủ quỹ / Hiền / Dũng): BL do Kim Anh nhập trước 29/11/2026, tên có "thép" (không dấu), chưa có đơn vị nhận, không bị từ chối → ghi `benef = 'CT CP thép và TM HN'` (chỉ trường này). BL nhập sau mốc / người khác / không phải thép / đã có tên → không đụng.
- Thử: `smoke42.js`; luật 219/219; hồi quy smoke35, 37, 40, 41.

## v67 (D 29/11/2026 "sao trong phần ký quỹ vẫn ghi TK TM Trang, trong bảo lãnh thấy sửa rồi")
- v63 mới sửa thẻ Bảo lãnh; tab Cân đối → Ký quỹ vẫn hiện nút TK của khoản `dep` (BL cũ nhập lúc chưa sửa = TM Trang) và "💰 Ghi tiền đã lấy về" ở tab này trả về `r.acct` → sai.
- `_depBl(r)` tìm bảo lãnh có `depId` = khoản ký quỹ. Thẻ ký quỹ của bảo lãnh ghi "↩ Giải toả về <TK ngân hàng phát hành>" (`_blBankAcct`); BL cũ (`old:true`) bỏ nút đổi TK (không trừ TK nào, TK chỉ là nơi tiền về). `returnDeposit` không truyền TK mà khoản thuộc bảo lãnh → tự về `_blBankAcct`; hộp hỏi số tiền ghi "Tiền về: …".
- Dữ liệu cũ KHÔNG sửa: `dep.acct` vẫn là TM Trang nhưng không còn được dùng cho BL cũ (không trừ, giải toả tra theo ngân hàng).
- Thử: `smoke41.js`; hồi quy smoke37, 40.

## v66 (D 28/11/2026) — Loại bảo lãnh "TT tín chấp"
- D: "thêm 1 loại bảo lãnh TT tín chấp (bản chất là công nợ nhà cung cấp) đến hạn phải trả và quá sẽ phát sinh phí, cho vào mục này để theo dõi và trả phí theo bảo lãnh"; "khi tất toán cũng có thể giảm trừ từng phần"; "tín chấp không tự động đóng"; "vẫn như các bảo lãnh khác, chỉ là ban đầu nhập ký quỹ và phí 0 (không nhập gì coi là 0), sau đó quá hạn thì thêm phí".
- `BL_KIND.tinchap = 'TT tín chấp'` (nhóm "BL TT tín chấp", đứng sau BL TT), `_blIsTC(b)`. Luật không đổi (`kind` đã cho mọi chữ thường ≤ 12 ký tự).
- Form giống các BL khác; chọn loại này thì nhãn ngày đổi "Hạn phải trả *" + ghi chú cách dùng (`_blKindUi`). Ký quỹ / phí để trống = 0.
- **Quá hạn KHÔNG tự đóng** (`_blAutoExpire` bỏ qua `tinchap`); thẻ + khung đỏ ghi "quá n ngày — đang phát sinh phí". Phí quá hạn thêm bằng ➕ Phí (vào Phí + lãi NH như BL khác).
- ➖ Giảm trừ từng phần (như BL tạm ứng): không có ký quỹ thì ẩn ô "ký quỹ bung", ghi "trả NCC"; chỉ để theo dõi giá trị còn phải trả — KHÔNG trừ tài khoản (tiền trả NCC vẫn đi theo phiếu chi, tránh trừ 2 lần). Nút ⛔ Chấm dứt BL đổi thành **✅ Tất toán**.
- Thử: `smoke40.js` (tín chấp quá hạn không tự đóng / thanh toán thường tự đóng, khung đỏ, form, giảm trừ không đổi số dư, tất toán); hồi quy smoke35–38.

## v65 (D 28/11/2026 "tất cả bảng này phải hiện kiểu như Excel cho dễ nhìn")
- Bảng Cân đối theo công ty + bảng "Theo công trình" dùng lớp CSS `.xl-wrap` / `.xl-tbl`: kẻ ô đủ 4 cạnh, hàng tiêu đề nền xám ("Khoản mục" ở ô đầu), số không xuống dòng, cột đầu (tên khoản mục / công trình) đứng yên khi vuốt ngang (`position:sticky`), chữ tiêu đề nhóm (Tiền vào / Tiền ra / Đang treo, `tr.xl-sec`) cũng đứng yên.
- Dòng "Ngân hàng thật" chỉ hiện khi có TK đã nhập số dư ngân hàng (v54 đã bỏ ô nhập → trước đây toàn "chưa nhập").
- Muốn bảng khác cũng kiểu Excel: bọc `<div class="xl-wrap"><table class="xl-tbl">`; dòng tiêu đề nhóm thêm `class="xl-sec"` và bọc chữ trong `<span>`.
- Thử: `smoke39.js` (chụp khổ điện thoại 400px, vuốt ngang).

## v64 (D 28/11/2026) — Bảo lãnh để lẫn cũ / mới; nhắc ảnh chuyển tiền chỉ từ 29/11
- D: "chọn vào bảo lãnh thì hiện ra tất cả các bảo lãnh đang có, không cần phân biệt cũ mới. Cũ mới chỉ khác lúc nhập để có trừ ký quỹ hay không, phần theo dõi như nhau nên thống kê cứ để lẫn và sắp xếp theo thời gian với từng loại".
- Bỏ 2 tab "Bảo lãnh / Bảo lãnh cũ". Danh sách chung: gom theo loại (`BL_KIND_ORDER`), trong loại xếp ngày phát hành cũ → mới, cũ mới lẫn nhau (thẻ BL cũ vẫn có nhãn "📜 cũ"). Thêm nút **📜 Thêm BL cũ** cạnh "➕ Thêm bảo lãnh" (mở `openBlModal(null,false,true)`). `setBlTab` còn giữ nhưng không lọc nữa.
- D: "có 67 món chưa up ảnh vì đang lẫn cũ mới … chỉ nhắc các món từ ngày 29/11 trở đi". `ZALO_REMIND_SINCE` = 29/11/2026 00:00 (+07) — áp cho cả nhắc thủ quỹ "chưa upload ảnh chuyển tiền" và nhắc người đề xuất "chưa gửi ảnh lên Zalo". Món chuyển trước mốc không nhắc (vẫn up ảnh được bình thường).
- Thử: `smoke38.js` (không còn tab, có nút Thêm BL cũ, 4 BL lẫn cũ mới xếp đúng ngày, nhắc ảnh chỉ món từ 29/11); hồi quy smoke35 (sửa theo nút mới), 36, 37.

## v63 (D 28/11/2026) — Bảo lãnh tạm ứng giảm trừ; ký quỹ nhập số hoặc %; tiền bung về TK ngân hàng phát hành
- D: "bảo lãnh tạm ứng có giảm trừ giá trị từng phần, giảm bằng nào thì ký quỹ bung tương ứng bằng đó"; làm rõ: "nút giảm bảo lãnh có thể giảm cả hoặc giảm 1 phần, mục ký quỹ có thể nhập số hoặc nhập phần trăm, nếu nhập % thì khi giảm sẽ tự giảm theo %, nhập số thì giảm số, tiền bung sẽ cộng vào tk ngân hàng phát hành"; "giải toả về TK TM Trang là sai, giải toả về tk ngân hàng phát hành" + "cũ hay mới đều về đúng tk phát hành".
- Form: ô Ký quỹ có chọn **Số tiền / Phần trăm** (`#bl-dep-mode`). Phần trăm → lưu `depPct` (0–100) và `depAmount = round(amount × depPct / 100)` (bắt buộc có số tiền bảo lãnh). Số tiền → không có `depPct`.
- BL loại `tamung` đang hiệu lực có nút **➖ Giảm trừ** (`reduceBl` / `saveReduceBl`, người ghi sổ): ngày, giá trị giảm (không vượt giá trị còn lại; nút **Giảm toàn bộ** điền hết phần còn lại), ký quỹ bung TỰ TÍNH: có `depPct` → giảm × %; nhập số → bằng đúng phần giảm; luôn không quá phần ký quỹ còn treo; sửa tay được.
- Ký quỹ bung = 1 lần "lấy về" trên khoản `dep` (transaction) có `acct` = TK về. Ghi `reds[]` {ts, date, amount, rel, byName}; giá trị còn lại `_blValLeft` = amount − Σ giảm trừ. Giảm về 0 → hỏi chấm dứt (`_blRelease`, trả nốt ký quỹ).
- **TK về (cũ lẫn mới)** = `_blBankAcct(b)`: TK công ty có tên khớp ngân hàng phát hành (`_blBankKey`, dạng "<công ty> · <tên TK>" như ô chọn ngân hàng); ngân hàng khác không có TK công ty → TK của khoản ký quỹ. Áp cho Giảm trừ, ↩ Giải toả ký quỹ (`returnDeposit(id, toAcct)`), Chấm dứt BL, tự đóng khi hết hạn. `cashTotals` / sổ quỹ / Excel cộng lần lấy về vào `x.acct || r.acct`.
- Thẻ hiện "· giải toả về <TK ngân hàng phát hành>" (trước đây BL cũ hiện TK chọn lúc nhập, VD TM Trang — sai). Form BL cũ: chọn ngân hàng công ty thì ẩn ô TK, lưu `depAcct` = TK ngân hàng phát hành; chỉ hỏi TK khi "ngân hàng khác". Dữ liệu BL cũ đã nhập (depAcct = TM Trang) KHÔNG cần sửa: lúc giải toả tự tra theo tên ngân hàng.
- Luật: `baoLanh/$id/reds/$i` (kiểm dạng), `depPct` (số 0..100).
- Thử: `smoke37.js` 15/15 (số: giảm 200tr bung 200tr; %: bung 60tr; Giảm toàn bộ; về 0 → chấm dứt; tiền về BIDV = NH phát hành; BL cũ nhập TM Trang → thẻ + chấm dứt về NH phát hành, TM Trang không đổi; form BL cũ ẩn ô TK); luật 219/219; hồi quy smoke12, 23, 30, 31, 33, 35, 36.

## v62 (D 28/11/2026) — Bảo lãnh: chấm dứt / hết hạn tự trả ký quỹ, vô thời hạn, nhóm theo loại
- D: "khi bảo lãnh hết hạn hoặc có nút chấm dứt bảo lãnh (có thể đóng trước hạn) thì tiền ký quỹ tự động bung vào tài khoản; có bảo lãnh vô thời hạn, khi đạt yêu cầu kỹ thuật sẽ bấm nút đóng"; "sắp xếp theo ngày cũ nhất đến mới, theo từng loại BL THHĐ, BLTƯ, BLTT…, bấm vào đâu sẽ xổ ra loại bảo lãnh đó".
- `_blRelease(id, reason)`: `transaction` trên khoản `dep` — thêm 1 lần "lấy về" bằng TOÀN BỘ phần còn treo (không còn treo thì bỏ qua), rồi đặt bảo lãnh `status:'closed'`, `closedAt`, `closedBy`, `closeReason` ('manual' | 'expired'). Giao dịch nguyên tử → 2 máy / bấm 2 lần không trả 2 lần. Tiền về đúng TK của khoản ký quỹ (TK đã trích; bảo lãnh cũ = TK chọn lúc nhập).
- Nút thẻ "⚫ Đóng" đổi thành **⛔ Chấm dứt BL** (`closeBl`), hộp xác nhận ghi số ký quỹ sẽ về TK nào.
- Tự đóng khi hết hạn: `_blAutoExpire()` (gọi trong `renderBlAlert`) — chỉ chạy trên máy NGƯỜI GHI SỔ (thủ quỹ / Hiền / Dũng), với bảo lãnh đang hiệu lực, có hạn, đã QUA ngày hết hạn (ngày hết hạn < hôm nay) và sổ quỹ đã tải xong khoản ký quỹ; mỗi phiên thử 1 lần / bảo lãnh. Nhân viên mở app thì chỉ thấy khung đỏ "quá n ngày" — không tự ghi.
- **Vô thời hạn**: ô đánh dấu trong form (`noExp:true`, không có `expDate`), ẩn ô ngày hết hạn + khu gia hạn; không vào khung nhắc, không tự đóng, không có nút Gia hạn; đóng bằng Chấm dứt BL khi đạt yêu cầu kỹ thuật. Luật: bắt buộc có `expDate` HOẶC `noExp === true`; thêm `noExp`, `closedBy`, `closeReason`.
- Danh sách: gom theo loại theo thứ tự BL THHĐ → BL TƯ → BL TT → BL DT → BL BH → BL khác (`BL_KIND_ORDER`, `BL_KIND_SHORT`), mỗi nhóm 1 dòng tiêu đề (số bảo lãnh, tổng số tiền, ký quỹ còn treo, số chờ duyệt, cảnh báo sắp hết hạn), mặc định thu gọn, bấm để xổ (`toggleBlKind`, nhớ trong phiên). Trong nhóm xếp ngày phát hành cũ → mới.
- Thử: luật 219/219; `smoke36.js` (tự đóng khi hết hạn chỉ trên máy thủ quỹ, chấm dứt trả ký quỹ — bấm 2 lần cùng lúc vẫn 1 lần, vô thời hạn, nhóm theo loại + thứ tự ngày); hồi quy smoke12, 23, 29, 30, 33–35.

## v61 (D 28/11/2026) — Bảo lãnh: phí theo kỳ + tab Bảo lãnh cũ
- D: "phần phí cũng cần có dấu cộng để các loại bảo lãnh đóng phí theo kỳ, kế toán vào nhập thêm phí theo định kỳ thu của ngân hàng; thêm tab bảo lãnh cũ để nhập những bảo lãnh có trước sổ — ký quỹ vẫn vào tiền ký quỹ nhưng không trừ từ nguồn nào, phí cũ không nhập, phí mới kế toán cộng thêm; gia hạn có thể nhiều hơn 2 lần".
- **Phí theo kỳ** `fees[]` {ts, date, amount, acct, feeId, by, byName}: trong form có "➕ Thêm phí" (ngày thu, số tiền, TK — TK chỉ người ghi sổ thấy); trên thẻ có nút **➕ Phí** (`addBlFee` / `saveBlFee`). Thủ quỹ / Hiền / Dũng thêm → ghi ngay 1 khoản `bankpay laiphi` (feeId). Người khác (kế toán…) thêm → kỳ phí "⏳ chờ ghi sổ"; người ghi sổ bấm **✅ Ghi sổ n phí** (`confirmBlFees`, chọn 1 TK cho cả lượt). Thẻ hiện tổng phí (ban đầu + các kỳ + phí gia hạn), số kỳ, danh sách kỳ.
- Luật `baoLanh/$id/fees/$i`: `.write` riêng cho mọi người đã duyệt — chỉ TẠO kỳ mới, `by` = chính mình, KHÔNG có `feeId`; gắn feeId / sửa / xoá kỳ phí do quyền cha (người ghi sổ). Người khác vẫn không sửa được thông tin bảo lãnh.
- **Bảo lãnh cũ**: tab con 🛡 Bảo lãnh | 📜 Bảo lãnh cũ (`_blTab`, `setBlTab`), cờ `old:true` trên bảo lãnh. Form cũ: ẩn ô phí ban đầu (phí cũ không nhập, chỉ thêm kỳ phí mới), ô TK ký quỹ đổi thành "Khi giải toả, tiền về tài khoản". Lúc có hiệu lực ghi khoản `dep` có `old:true`, `date` = NGÀY NHẬP SỔ (nếu để ngày phát hành có trước mốc đầu kỳ thì sổ bỏ qua cả khoản ký quỹ lẫn lần lấy về).
- Ký quỹ `old` trong sổ quỹ: `cashTotals` — vẫn tính vào "đang gửi ngoài" (`dangGuiNgoai`), KHÔNG trừ tài khoản lúc ghi (`kqTruTk`: cũ = −đã lấy về, mới = còn treo), lấy về vẫn cộng vào tài khoản; `kyQuyDaChi` bỏ khoản cũ; sổ quỹ chi tiết không có dòng "Ký quỹ" ra cho khoản cũ (chỉ dòng "Lấy về"); Excel tháng / Excel công trình không tính tiền ra cho khoản cũ.
- Gia hạn: không giới hạn số lần (đã thử 4 lần trong một form).
- Thử: luật 215/215 (8 ca "BL v61"); `smoke35.js` (bảo lãnh cũ, ký quỹ không trừ TK rồi giải toả cộng TK, 2 kỳ phí trong form, kế toán thêm phí chờ → thủ quỹ ghi sổ, ➕ Phí trên thẻ, gia hạn 4 lần); hồi quy smoke12, 23, 29–31, 33, 34.

## v60 (D 28/11/2026) — sửa form Bảo lãnh
- D: "loại bảo lãnh thêm bảo lãnh thanh toán; ngân hàng phát hành chọn trong ngân hàng của công ty, có thể đánh thêm ngân hàng khác; thêm 1 dòng số tiền bảo lãnh; thêm dấu cộng gia hạn, khi gia hạn sẽ có phí và hiệu lực".
- `BL_KIND` thêm `thanhtoan` (Thanh toán). Ô ngân hàng = `<select id="bl-bank-sel">` lấy `_loanBankOpts()` (tài khoản ngân hàng của từng công ty) + "Ngân hàng khác (gõ tên)…" → hiện ô gõ `#bl-bank` (`_blBankUi`, `_blBankVal`). Sửa bảo lãnh cũ: tên ngân hàng không có trong danh sách thì tự chọn "khác" và điền sẵn.
- Trường mới `amount` (số tiền bảo lãnh; luật: số 0..10^12), hiện trên thẻ.
- Khu "Gia hạn" trong form: liệt kê các lần đã gia hạn + nút **➕ Gia hạn** thêm dòng (hiệu lực đến, phí gia hạn, TK trích — TK chỉ người ghi sổ thấy). Lưu: xếp theo ngày, mỗi lần phải sau lần trước, `expDate` = lần cuối; bảo lãnh đang / vừa có hiệu lực thì mỗi lần có phí → 1 khoản `bankpay laiphi` (feeId, `acct`). Người khác thêm gia hạn khi bảo lãnh còn chờ → lúc Hiền duyệt mới ghi phí (TK = TK phí của bảo lãnh nếu dòng chưa có). Luật `ext/$i` thêm `acct`. Nút "📅 Gia hạn" trên thẻ vẫn giữ.
- Thử: `smoke33.js` thêm ca (loại Thanh toán, ngân hàng công ty / khác, số tiền, 2 lần gia hạn trong form → đúng ngày hết hạn + đúng khoản phí); luật 207/207; hồi quy smoke12, 23, 27, 29–32, 34.

## v59 (D 28/11/2026 "giao diện rối quá: nút 1 H đã duyệt, nút 2 từ chối, nút 3 bấm vào thì hiện ra mấy cái đó, nhìn cho gọn; Hiền đã duyệt thì nút đổi sang màu khác màu nút bấm duyệt")
- Hàng nút trên thẻ phiếu (`renderApproveRow`): Hiền chỉ còn **H · Từ chối · ⋯**. Chuyển tiền / chuyển tiếp, hoàn tác lần chuyển gần nhất, xem / thêm / dán ảnh chuyển khoản, Giục → nằm trong menu ⋯ (`openCardMenu`, nhánh `currentRole==='hien'`). Ô "—" khi không còn quyền từ chối không vẽ nữa (`renderBtnReject` trả '').
- Thủ quỹ: **T · ảnh CK · ⋯** — ô ảnh chuyển khoản gọn 1 nút (`renderBtnShareCompact` "📤 n ảnh CK ▾"), bấm mở `openProofMenu` (Xem / chia sẻ · Thêm ảnh · Dán ảnh). `renderBtnShare` cũ giữ cho nhân viên (chỉ xem ảnh).
- Màu: nút **bấm duyệt** (D / H) = cam đặc chữ trắng; **duyệt thêm** (đã duyệt một phần) = vàng; **đã duyệt** = xanh dương (`#dbeafe` / `#1e40af`) cho cả nút và ô trạng thái `.badge-approved`; đã chuyển giữ xanh lá.
- Thử: `smoke34.js`; hồi quy smoke12, 14, 23, 24, 26, 27, 29, 31–33.

## v58 (D 28/11/2026) — mục BẢO LÃNH (menu Khác → 🛡 Bảo lãnh, trang `#page-baolanh`)
- D yêu cầu: tên bảo lãnh, ngân hàng, ký quỹ bao nhiêu lấy từ nguồn nào nằm lại ngân hàng nào (trừ ở nguồn nộp, sang phần ký quỹ), phí bảo lãnh trích từ TK nào hạch toán vào phí và lãi ngân hàng, thời hạn hết (nhắc trước 5 ngày).
- D chốt: (1) chỉ quản ở PVA-379, KHÔNG nối bảng bảo lãnh của app Hợp đồng / Công nợ NH; (2) thủ quỹ / Hiền / Dũng thêm, sửa — có hiệu lực ngay; người khác thêm → "chờ Hiền duyệt"; (3) mọi người xem + thấy nhắc; (4) có bảo lãnh tín chấp (ký quỹ 0 / trống); (5) chỉ nhắc bằng khung đỏ trong app (không thông báo đẩy 7h).
- Dữ liệu `pva379/baoLanh/<id>`: name, kind (duthau | thuchien | tamung | baohanh | khac), site, bank, issueDate, expDate, depAmount, depAcct, depId, fee, feeAcct, feeId, status (pending | active | rejected | closed), by, byName, ts, note, okH {by,name,ts}, rej {by,name,ts,reason}, ext[] {ts,from,to,fee,feeId,byName}, closedAt.
- Tiền KHÔNG ghi riêng: lúc có hiệu lực (người ghi sổ lưu, hoặc Hiền / Dũng bấm "Duyệt & ghi sổ") app ghi một lần (`db.ref().update`) 1 khoản `cashflow` type `dep` (ký quỹ, `holder` = ngân hàng phát hành, `acct` = TK nộp) + 1 khoản `bankpay` kind `laiphi` (phí, `acct` = TK trích), lưu mã ở depId / feeId. Ký quỹ 0 → không có khoản `dep`. Bảo lãnh đã có hiệu lực: form chỉ sửa thông tin, tiền sửa ở Cân đối.
- Nút: Gia hạn (ngày mới phải sau ngày cũ; phí gia hạn → khoản `bankpay laiphi` mới, ghi vào `ext`), Giải toả ký quỹ (= `returnDeposit(depId)` sẵn có), Đóng, Từ chối (Hiền / Dũng), Xoá (Hiền / Dũng; người lập xoá được bảo lãnh chưa có hiệu lực — xoá bảo lãnh KHÔNG xoá khoản ký quỹ / phí trong sổ quỹ).
- Nhắc: `#bl-alert` trên danh sách phiếu (tab Đề xuất) — bảo lãnh đang hiệu lực còn ≤ 5 ngày hoặc quá hạn; Hiền / Dũng thấy thêm số bảo lãnh chờ duyệt. Chấm số trên ô Bảo lãnh trong menu Khác.
- Luật `pva379/baoLanh`: đọc = mọi người đã duyệt; tạo = người ghi sổ (mọi trạng thái) hoặc người khác (chỉ `pending`, `by` = chính mình); sửa = người ghi sổ, hoặc người lập khi bảo lãnh đang `pending` / `rejected` và giữ `pending`; rời `pending` chỉ Hiền / Dũng; xoá = Hiền / Dũng, hoặc người lập khi chưa có hiệu lực; kiểm dạng ngày, số tiền, `$other` cấm.
- Thử: bộ thử luật 207/207 (18 ca "BL"); `smoke33.js` (thủ quỹ thêm ghi sổ ngay + trừ TK + khung nhắc; nhân viên thêm chờ duyệt; tín chấp; Hiền duyệt; gia hạn; giải toả + đóng); hồi quy smoke12, 14, 23, 24, 26–32.

## v57 (D 28/11/2026 "sửa chữ ứng lương thành Lương và NC rồi cho ra ngoài, vì cái này hay dùng")
- Nút `#nav-luong` ra THANH DƯỚI (bỏ khỏi CSS ẩn), nhãn "💵 Lương và NC"; bỏ ô Lương khỏi menu Khác; chấm báo Lương không còn cộng vào chấm của nút Khác; mở trang Lương thì sáng nút Lương (không sáng nút Khác). Người chỉ thuộc phòng Kế hoạch vẫn ẩn như cũ.
- Mọi chữ hiện cho người dùng "Ứng lương / ứng lương" → "Lương và NC" (tiêu đề trang, tab con, nút đề xuất, hộp nhập Excel, thông báo, Excel tháng / công trình, giải ngân thẳng). Diễn giải phiếu MỚI tạo là "Lương và NC tháng …"; phiếu cũ giữ chữ cũ. Không đổi `kind:'salary'`, tên hàm, tên sheet Google.
- Thử: `smoke32.js` (Hiền + nhân viên); hồi quy smoke14, 23, 24, 26–31.

## v56 (D 28/11/2026 "nhập các số nhỏ xong app cộng cho được không" → "cách 1, làm cả cho các mục")
- MỌI ô số tiền (ô có `oninput="fmtAmountInput(this)"`, 23 ô: phiếu chi, P.KH, ứng lương, duyệt số, chuyển tiền, thu, ký quỹ, vay, trả nợ, phí + lãi NH, chi riêng, chuyển giữa TK, đầu kỳ, quyết toán tạm ứng, hợp đồng…) nhận phép CỘNG: gõ `120.000+35.000+8.500`.
- Đang gõ: nổi nút **+** ở mép phải ô (bàn phím số iPhone không có dấu +) và nhãn "= 163.500 đ" ngay dưới ô (`#amt-help`, `_amtHelpShow`). Rời ô / Enter → `_amtSettle` thay phép cộng bằng tổng và bắn `input` (các ô xem trước như mã QR tự tính lại); `title` của ô giữ phép cộng vừa gõ.
- Mọi chỗ đọc số tiền đi qua `amtVal()` (cộng các số): `parseAmountInput` + 14 chỗ trước đây bỏ ký tự không phải số (nếu không, "10.000+2.000" sẽ bị ghép thành 100.002.000). `saveAcctOpen` (đầu kỳ, có thể âm) cũng dùng `amtVal`. Chỉ CỘNG, không trừ / nhân.
- Thử: `smoke31.js` (điện thoại giả lập: nút +, tổng nổi, rời ô ra tổng, lưu đúng; lưu khi ô còn phép cộng vẫn đúng; phiếu chi); hồi quy smoke12–14, 23–27, 29, 30.

## v55 (D 28/11/2026 "sắp xếp những tài khoản đang có tiền lên trên, xong đến TK MSB, TP rồi đến các TK đang 0 đồng khác")
- Sổ quỹ, khung số dư: trong từng công ty `_bookAcctSort()` xếp TK có số dư khác 0 (nhiều tiền trước) → MSB → TP (TP / TPBank / Tiên Phong, so tên không dấu) → các TK 0 đồng còn lại theo thứ tự cài đặt. TK MSB / TP đang có tiền thì nằm ở nhóm đầu theo số tiền. Chỉ đổi thứ tự hiển thị, không đổi `order` trong `meta/accounts`.
- Thử: `smoke30.js` thêm ca thứ tự.

## v54 (D 28/11/2026 "sổ quỹ: bỏ phần nhập số thực, hiện tài khoản và số dư, bấm vào tài khoản sổ ra chi tiết phía dưới" + "mục ghi chuyển tiền giữa các tài khoản đổi lên trên cùng")
- Cân đối → Sổ quỹ, khung số dư (`renderCashBook` → `acctBox`): mỗi tài khoản 1 dòng (tên + số dư sổ tính ra), BỎ ô "Số dư ngân hàng thật" + nút Lưu + dòng khớp / lệch. Bấm dòng → `toggleBookAcct(a)` xổ `_bookAcctDetail(a)` ngay bên dưới (giao dịch của riêng tài khoản, mới nhất trước, có số dư chạy, 40 dòng + "Xem thêm"); bấm lại thu gọn; mở tài khoản khác thì tài khoản cũ thu lại.
- Nút "🔁 Ghi chuyển tiền giữa các tài khoản" chuyển lên TRÊN CÙNG khung số dư.
- Dữ liệu `pva379/bankBalance` + hàm `saveBankBalance` để nguyên (không còn nút gọi), không xoá gì. Danh sách sổ quỹ chung (có ô lọc) bên dưới giữ nguyên.
- Thử: `smoke30.js`; hồi quy smoke12, 24, 26, 28, 29.

## v53 (D 28/11/2026 "cho tất cả mọi người đều nhìn thấy các phiếu đề xuất của cả công ty, không có quyền sửa chữa can thiệp gì vào phiếu của người khác, xem được toàn bộ báo cáo") — THAY quy tắc xem v10 / v14
- `_canSeeP()` luôn đúng: ai đã được duyệt cũng thấy mọi phiếu chi, ứng lương, P.KH, sổ tạm ứng của cả công ty. Sửa / xoá / duyệt / chuyển KHÔNG đổi: vẫn theo `_canEditDelete`, `_canOpenEdit`, nút D / H / T (nhân viên mở phiếu người khác không có nút Sửa / Xoá).
- Báo cáo: tab Công trình có dòng TỔNG và xuất Excel "Tất cả công trình" cho mọi người. Các tab Danh sách / Đã chuyển / Chưa chuyển / Từ chối / Người nhận / Tóm tắt đọc qua `_canSeeP` nên tự đủ.
- Trang P.KH: mọi người thấy nút trang (chỉ xem); nút "Đề xuất chi phí Kế hoạch" (`#kh-new-btn`) và `openKhModal()` vẫn chỉ `_khCanSee()`. Luật: `pva379/khProposals` + `khImages` `.read` mở cho mọi người đã duyệt (ghi giữ nguyên).
- GIỮ hạn chế (D chưa yêu cầu): tab Cân đối (số dư tài khoản, thu, ký quỹ, vay, chi riêng), Thùng rác, nút gửi báo cáo Telegram, ô bảng tính Google, phần sổ quỹ trong Excel tháng — chỉ Dũng / Hiền / thủ quỹ (`_fullView()`).
- Người CHỈ thuộc phòng Kế hoạch: thấy hết phiếu P.KH; phiếu bên kế toán CHƯA mở (luật `proposals` chặn đọc phòng KH, app rút gọn của họ ghi chung một gói nên mở thêm cần sửa riêng).
- Sót ở v51 đã sửa: xoá dòng sổ tạm ứng đã duyệt (`advDeleteItem`) cho Hiền như Dũng.
- Thử: `smoke29.js`; hồi quy smoke14, 23, 25–28. `smoke7` / `smoke15` / `smoke22` còn kiểm quy tắc cũ (nhân viên chỉ thấy phiếu mình, không TỔNG, chờ Dũng duyệt xoá) — đã được thay, không phải lỗi.

## v52 (D 28/11/2026 "ô chọn tên nhân viên, ngân hàng để chế độ gợi ý — gõ vài ký tự là nhảy đến tên cần tìm")
- Mọi `<select>` có từ 8 dòng trở lên (`_CBX_MIN`): bấm / chạm vào → hộp `#cbx-ov` có ô gõ tìm (không dấu, khớp mọi từ, khớp cả từ khoá ngân hàng qua `data-kw`, ví dụ "vcb", "ky thuong"), Enter chọn dòng đầu. Chọn xong ghi `selectedIndex` vào ô gốc + bắn `input` / `change` → mã cũ (onchange, `.value`) chạy y nguyên.
- Bắt sự kiện ở cấp `document` (mousedown / touchend / phím cách, Enter, Alt+↓), nên ô dựng sau (danh sách động) tự có. Vuốt cuộn qua ô không mở. Ô ngắn, ô bị khoá, ô chọn nhiều giữ kiểu cũ; muốn bỏ một ô thì thêm `data-nocbx="1"`.
- Áp dụng thực tế: ngân hàng nhận (lập / sửa phiếu, P.KH), nhân viên ứng lương, người đề xuất (Dũng), các ô lọc theo người / công trình khi danh sách dài.
- Thử: `smoke28.js` (điện thoại chạm + máy tính chuột); hồi quy smoke7, 12, 14, 21, 23–27.

## v51 (D 28/11/2026 "tất cả các lệnh sửa, xoá bỏ yêu cầu Dũng duyệt đi, chỉ cần Hiền duyệt là được") — THAY quyết định v43
- Hiền như Dũng (`_isApprover()`): xoá THẲNG phiếu / P.KH / ứng lương / công trình / đề xuất vật tư / nhân viên / khoản sổ quỹ / ảnh / dòng sổ tạm ứng đã xác nhận; DUYỆT hoặc TỪ CHỐI đề nghị xoá của người khác (`delReqs`, `deleteReq` sổ quỹ). Đề nghị mới báo cả `dung` + `hien`.
- Người khác (thủ quỹ, kế toán, nhân viên, chủ phiếu) vẫn chỉ GỬI đề nghị xoá. Đề nghị SỬA khoản sổ quỹ (`editReq`) đã do Hiền / Dũng duyệt từ v19/v27, không đổi.
- GIỮ chỉ Dũng (lớp đỡ cuối, D chưa yêu cầu đổi): khôi phục / xoá hẳn khỏi thùng rác; cấp vai, sửa danh sách tài khoản ngân hàng, danh sách người đề xuất; xoá sạch nhóm chat.
- Luật: xoá `proposals`, `khProposals`, `plans`, `employees`, `cashflow` thêm `hien`; `delReqs` Hiền gỡ được; `trash` Hiền bỏ vào được (lấy ra vẫn chỉ Dũng).
- Vật tư luân chuyển (`pva379/assets`, v69) vẫn ghi "Dũng duyệt" nhưng nhánh này KHÔNG có luật → mọi ghi đều bị máy chủ chặn từ trước (lỗi có sẵn, chưa sửa).
- Thử: bộ thử luật 189/189; `smoke27.js` (Hiền duyệt / từ chối đề nghị, xoá thẳng, không khôi phục được, Dũng khôi phục được); hồi quy smoke7, 12, 14, 20–26.

## v50 (D 28/11/2026 "làm sao cho an toàn nhất") — gia cố bảo mật đợt 1
- **Mã**: hàm `ejs()` (đặt cạnh `sid()`) dùng cho MỌI dữ liệu ghép vào chuỗi JS trong `onclick="…('…')"` — `esc()` không đủ ở ngữ cảnh đó. Quy ước từ nay: trong thuộc tính `on*` chỉ dùng `ejs()` (chuỗi bất kỳ) hoặc `sid()` (mã phiếu); `esc()` chỉ cho phần chữ hiện ra. `monthLabel()` và các ô chọn tháng đã lọc. Tin chat: khoá thật luôn thắng ô `_k` trong dữ liệu.
- **Luật** (`database.rules.json`): `pva379/cashflow/$id` chỉ thủ quỹ / Hiền / Dũng ghi (nhân viên vẫn đọc cho Báo cáo → Công trình); `transfers/$i/loanId|src` của lần chuyển đã có chỉ 3 vai đó đổi (cả `khProposals`); `trash` chỉ Dũng bỏ vào (từ v43 chỉ Dũng xoá); `proposals/$id/month` phải dạng `2026-11` (cả `duyetchi`); `pva379/online/$uid` chỉ người đã duyệt ghi.
- **Thùng rác**: khôi phục mục không do chính tài khoản Dũng bỏ vào → hỏi lại kèm cảnh báo.
- **Sao lưu**: `scripts/backup-db.ps1` thêm nhánh `/pva379` (file `backup-pva379-<ngày>.json`). Máy đang chạy tác vụ `PVA-Backup` cần lấy bản mới (bấm lại `CAI-BACKUP.bat` nếu tác vụ gọi bản chép ngoài repo).
- Kèm: app Duyệt Chi v189, Hợp đồng v37, Thiết bị v12 sửa cùng kiểu (`ejs()`); luật `thietbi/*/status` chỉ nhận chữ thường ngắn, `hopdong/nhacNho/$id/soLanDaNhac` phải là số.
- Thử: bộ thử luật 179/179 (26 ca mới "BM"); `smoke26.js` nạp sẵn dữ liệu xấu rồi mở app — bản cũ mã chạy, bản mới không; hồi quy smoke7, 12–25.
- Chưa làm trong đợt này (cần D quyết vì đổi cách dùng): quyền ghi ảnh chứng từ, danh sách người dùng riêng cho 3 app phụ, đọc sổ theo từng người. App Gia Bình chưa sửa (chờ D yêu cầu đích danh).

## v49 (D 27/11/2026 "cho mã QR hiện luôn ở form lập phiếu khi nhập tk")
- Ba form có ô Tài khoản nhận (lập phiếu `inp`, P.KH `kh-inp`, sửa phiếu `edit`) có thêm khung `#<prefix>-payqr` ngay dưới ô gợi ý. Chọn ngân hàng + gõ số tài khoản hợp lệ (theo `_payRead`) → `_formQrDraw(prefix)` vẽ mã sau 350 ms kể từ lần gõ cuối; thiếu ngân hàng / số quá ngắn → mã biến mất.
- Gọi từ `_payHint` (gõ, chọn ngân hàng) và `_paySet` (tự điền theo lần chi trước, đọc ảnh, mở form sửa, xoá form) nên mọi đường điền tài khoản đều ra mã.
- Mã ở form **KHÔNG kèm số tiền và nội dung** (thẻ 01 = 11): chỉ để người lập phiếu quét kiểm TÊN chủ tài khoản. Mã kèm số tiền vẫn chỉ ở hộp chuyển tiền / `openPayQr` của thủ quỹ sau khi duyệt — đừng gộp hai chỗ này.
- `_formQrZoom(prefix)` phóng to (kèm tên trên phiếu), `_formQrSave(prefix)` lưu / chia sẻ ảnh (dùng lại `_qrSave`).
- Không đổi luật, không đổi dữ liệu. Thử: `smoke25.js` 15/15 (giải mã mã bằng bộ đọc độc lập), hồi quy smoke7, 14, 23, 24.

## v48 (D 27/11/2026 "nhập tài khoản vào thì tự hiện ra QR chưa")
- Trước: mã QR chỉ hiện khi bấm nút 📲. Nay hộp **Xác nhận chuyển tiền** của phiếu có tài khoản nhận **hiện sẵn mã QR** (`_taQrDraw`), kèm ngân hàng · số TK (nút chép), tên trên phiếu, cảnh báo nếu TK khác lần chi trước; mã tự vẽ lại theo số tiền đang gõ (kể cả nút "Chuyển toàn bộ"); bấm vào mã → hộp phóng to (`openPayQr`); nút "Lưu ảnh QR" (`_qrSave` dùng chung cho cả hai hộp). Nút 📲 QR trên thẻ phiếu giữ nguyên.
- Thử: `smoke23` thêm 2 ca (mã tự hiện, giải mã ra đúng TK + số tiền; đổi số tiền → mã đổi); hồi quy smoke7, 14, 17, 24.

## v47 (D 27/11/2026, ảnh chụp màn hình: QR Techcombank ra tên "TCB" thay vì "NGUYEN THI BAI")
- Nguyên nhân: mã QR Techcombank có thẻ 59 (tên đơn vị) = "TCB"; v46 tin thẻ đó làm tên nên không đọc chữ nữa. Nay thẻ 59 chỉ nhận khi ≥ 2 từ, ≥ 5 ký tự, không phải tên / từ khoá ngân hàng.
- Có mã QR mà chưa có tên (và tài khoản chưa từng chi) → **cắt vùng quanh mã** (2 mức nới: gần rồi rộng), phóng to tới 1800 điểm ảnh (tối đa ×4), che mã, đọc riêng vùng đó (`_scanCropCanvas`; `_scanOcr` nhận thẳng canvas). Ảnh chụp màn hình có thẻ QR nhỏ, chữ tên rất nhỏ vẫn đọc được. Không ra thì mới đọc cả ảnh như cũ.
- `_scanFixUpperName`: tên IN HOA lẫn từ có dấu với không dấu ("NGUYEN THỊ BAI" — bộ chữ tiếng Việt tự thêm dấu) → bỏ dấu về dạng ngân hàng in; tên in hoa có dấu ở đa số từ thì giữ.
- Thử: `unit-scan.js` 18/18; `smoke24` 29/29 (thêm ảnh tái hiện của D ở 3 độ phân giải: ra đúng tài khoản + "NGUYEN THI BAI"); hồi quy smoke7, 22, 23.

## v46 (D 27/11/2026 "đưa QR lên mà không thấy hiện tên người thụ hưởng"; "viết bằng chữ viết tay là không đọc được")
- Mã VietQR KHÔNG chứa tên người thụ hưởng (chỉ BIN + số TK, tuỳ chọn số tiền / nội dung) → tên phải đọc từ chữ in cạnh mã. v45 chỉ nhận tên sau nhãn "chủ tài khoản…" hoặc dòng "Công ty…", còn thẻ QR của app ngân hàng in tên TRƠN.
- `_scanParseText(text, {acct, okLine})`: thêm bước tìm **tên không nhãn** = dòng CHỮ IN HOA 2–7 từ, không số, không phải tên ngân hàng / khẩu hiệu (VietQR, napas, quét mã…), gần dòng số tài khoản nhất (≤ 4 dòng), chỉ lấy từ dòng bộ đọc tin ≥ 60%. Không có thì KHÔNG bịa tên.
- Che vùng mã QR (theo toạ độ jsQR) trước khi đọc chữ — đọc chữ trên hình mã chỉ ra rác. `_scanQrIn` trả `{data, box}`.
- Ảnh chỉ có mã, không in tên → ô tên để trống, giải thích "mã QR không chứa tên… app ngân hàng sẽ hiện tên khi thủ quỹ quét".
- **Chữ viết tay**: bộ đọc trên máy (tesseract) không đọc được — giới hạn của công nghệ, không sửa được bằng mã. Lựa chọn đã nêu với D: gõ tay lần đầu (lần sau app tự điền theo đơn vị), xin mã QR / tin nhắn chữ, hoặc dịch vụ đọc chữ của Google (ảnh gửi sang dịch vụ Google — cần D đồng ý vì trái yêu cầu "ảnh không ra ngoài"). CHƯA làm gì thêm.
- Thử: `unit-scan.js` 17/17 (thêm 4 mẫu tên trơn / rác / không bịa); `smoke24` 23/23 (thêm thẻ QR ngân hàng có tên trơn, ảnh chỉ có mã); hồi quy smoke7, 22, 23; `robust24` không đổi kết luận.

## v45 (D 27/11/2026 "làm tiếp đọc ảnh tự điền") — BƯỚC 2: đọc ảnh NGAY TRÊN MÁY
- Khung "🔎 Đọc ảnh điền giúp" + "📋 Dán chữ có số TK" dưới phần ảnh của form phiếu chi và form P.KH (`scanFill`, `scanPasteText`). Chỉ điền ô đang TRỐNG; kết quả ghi rõ nguồn và mức tin từng ô.
- **Ảnh không rời máy**: thư mục `ocr/` trong repo (jsQR 1.4.0, tesseract.js 5.1.1 + core LSTM, bộ chữ tiếng Việt `vie` best_int — xem `ocr/README.md`), tải về trình duyệt khi bấm nút lần đầu (khoảng 5 MB), chạy tại chỗ; `workerPath` / `corePath` / `langPath` trỏ về `ocr/` nên không gọi CDN (bài thử kiểm không có request ra jsdelivr / unpkg / tessdata).
- **Dùng ẢNH GỐC**: `compressImage` nén ảnh lưu còn 1000 điểm ảnh (quá mờ để đọc chữ) → `_scanKeep(file)` giữ File gốc trong bộ nhớ (`_scanFiles`, tối đa 6, xoá khi bỏ ảnh / gửi phiếu), không lưu đi đâu. Không có ảnh gốc thì đọc ảnh đã nén. File PDF chưa đọc.
- Thứ tự: (1) mã QR chuyển khoản trong ảnh (`_scanQrIn` thử 3 cỡ → `_vietQrParse`) → ngân hàng + số TK + số tiền, chính xác; (2) không có thì đọc chữ (`_scanOcr`, `rotateAuto` tự xoay thẳng) → `_scanParseText`: số TK sau nhãn (STK / số tài khoản / TK…), bỏ MST / điện thoại / hotline; ngân hàng theo `SCAN_BANK_KW` (cụm dài thắng); số tiền CHỈ lấy sau nhãn (tổng thanh toán / tổng cộng / số tiền…); tên sau nhãn chủ TK / thụ hưởng / người nhận, không có thì dòng "Công ty…"; uỷ nhiệm chi chỉ lấy phần từ dòng thụ hưởng trở đi; (3) tên khớp lại đơn vị đã có (theo số TK đã chi, hoặc so tên không dấu); công trình: tên công trình có trong chữ, không thì theo lần chi trước của đơn vị.
- **Chặn đọc sai số tài khoản** (phép thử ảnh xấu dần cho thấy ảnh nghiêng 6° rụng 1 chữ số mà bộ đọc vẫn "chắc"): tự xoay thẳng; ĐỌC 2 LẦN ở 2 cỡ ảnh — khác nhau thì KHÔNG điền vào ô; độ tin của bộ đọc < 80% thì cảnh báo đỏ; số điền từ chữ (ảnh / dán) → lúc bấm Gửi app hỏi "đã so lại từng số chưa", hiện số theo nhóm 4 (`_scanConfirmAcct`). Số từ mã QR không hỏi.
- **Giới hạn đã đo** (ảnh mẫu dựng bằng trình duyệt, CHƯA thử ảnh chụp thật của công ty): chữ in rõ, nghiêng tới ~6°, mờ nhẹ / vừa, chữ nhỏ → số TK, ngân hàng, số tiền đúng; tên hay sai dấu ("CỐ PHẦN", "MIỄN") nên chỉ là gợi ý; mờ nặng / nghiêng 12° → không đọc được, app báo và không điền. Chữ viết tay: không đọc.
- Thử: `unit-scan.js` 13/13 (10 mẫu chữ: Zalo, UNC hai bên, hoá đơn có MST, SHB ≠ SCB, không nhãn…); `smoke24` 20/20 (3 ảnh mẫu + QR + mờ nặng + không đè ô có sẵn + xác nhận lúc gửi + không gọi máy chủ ngoài); `robust24` (8 mức xấu dần); hồi quy smoke7, 17, 21, 22, 23. Luật không đổi.

## v44 (D 27/11/2026 "kế toán gõ lại số tài khoản hay sai… khi có tài khoản thì tự tạo 1 mã QR trên app để thủ quỹ chuyển cho nhanh") — BƯỚC 1
D chốt qua trao đổi: ảnh KHÔNG gửi ra ngoài (không dùng AI bên thứ ba); Trang chuyển bằng app ngân hàng trên điện thoại. Bước 2 (đọc mã QR + chữ trong ảnh tải lên, ngay trên máy) CHƯA làm.
- Phiếu chi / P.KH thêm ô **Tài khoản nhận** (không bắt buộc): `payBank` = mã BIN 6 số (bảng `PAY_BANKS`, 57 ngân hàng, lấy từ gói công khai vietnam-qr-pay 1.5.1 — đọc file như văn bản, bỏ tên cũ trùng BIN và ví MoMo), `payAcctNo` = số tài khoản (chữ số / chữ hoa, 4–30). Tên chủ TK = ô payee sẵn có. Có ở form lập, form P.KH, khung Sửa (chỉ người lập sửa).
- **Tự điền theo lần chi trước**: gõ / chọn đơn vị nhận (so tên không dấu, `_payLast`) mà ô TK trống → điền TK phiếu gần nhất của đơn vị đó, nhắc "kiểm lại". Gõ TK khác lần trước → nhắc ngay tại ô. Không có nhánh dữ liệu mới — suy từ các phiếu.
- **An toàn**: luật khoá `payBank` / `payAcctNo` sau khi có duyệt (như payee; trước duyệt chỉ người lập / Dũng); `contentSnapshot` chụp thêm 2 trường lúc duyệt → `doTransfer` và `openPayQr` chặn + cảnh báo nếu khác lúc duyệt. Thẻ phiếu (người duyệt / thủ quỹ) và hộp QR cảnh báo khi TK khác lần chi trước cho cùng đơn vị (`_payWarn`).
- **Mã QR**: `vietQrPayload(bin, acct, amount, memo)` theo VietQR / EMVCo (00=01 · 01=12 có tiền / 11 không · 38{00 A000000727 · 01{00 BIN · 01 TK} · 02 QRIBFTTA} · 53=704 · 54 · 58=VN · 62{08 nội dung không dấu ≤ 50} · 63 CRC16-CCITT). Vẽ bằng `qrcode-gen.js` (qrcode-generator 2.0.4, MIT, để trong repo, tải khi cần) → PNG viền trắng. Hộp `openPayQr`: số tiền mặc định = còn phải chuyển (sửa được), nhắc đối chiếu TÊN chủ tài khoản app ngân hàng hiện ra, nút Lưu ảnh (chia sẻ / tải) + Chép số TK. Nút 📲 QR trên thẻ phiếu (thủ quỹ, Hiền, Dũng) và trong hộp chuyển tiền.
- Excel tháng thêm cột cuối "Tài khoản nhận".
- **Chưa kiểm được ở đây**: quét bằng app ngân hàng thật. Đã kiểm: CRC theo véc-tơ chuẩn, bố cục thẻ đối chiếu mã nguồn gói công khai, vẽ rồi giải mã lại bằng jsQR. Cần D / Trang quét thử 1 mã thật (xem tên chủ TK hiện ra, không cần chuyển).
- Thử: `unit-qr.js` 11/11; luật 153/153 (thêm 12 ca); `smoke23` (lập phiếu có TK, tự điền, nhắc khác TK, duyệt chụp snapshot, sửa sau duyệt bị chặn, QR giải mã đúng BIN / TK / số tiền / nội dung, đổi số tiền QR đổi theo, sửa TK sau duyệt → chặn chuyển + chặn QR); hồi quy smoke7, 14, 17, 21, 22.

## v43 (D 27/11/2026 "nút sửa bố trí xấu; tất cả nút xoá khi 1 ai đó xoá phải được sự đồng ý của tôi")
- **Thay quyết định v27** (Hiền xoá thẳng): nay MỌI người không phải Dũng, kể cả Hiền, bấm xoá → thành ĐỀ NGHỊ XOÁ, Dũng đồng ý mới xoá thật.
  - Phiếu chi / P.KH / ứng lương (`del`), công trình (`delSite`), đề xuất vật tư (`deletePlan`), nhân viên (`deleteEmp`): đề nghị ghi ở `pva379/delReqs/<loại>_<mã>` {kind p|s|k|n, id, label, amount, by, byName, ts}; `requestDelete` / `approveDelReq` (Dũng, gọi lại hàm xoá với `{force:true}` → không hỏi lại) / `rejectDelReq` (Dũng từ chối hoặc người gửi huỷ). Báo đẩy tới Dũng khi có đề nghị, báo người gửi khi Dũng đồng ý / từ chối.
  - Khoản sổ quỹ: giữ cơ chế `deleteReq` trên khoản, nay chỉ Dũng đồng ý / không đồng ý (bỏ đường "Hiền đồng ý là xoá").
  - Khung "🗑 N đề nghị xoá chờ Dũng duyệt" (`#delreq-panel`) đầu trang Đề xuất: Dũng thấy tất cả (kèm số khoản sổ quỹ chờ xoá, bấm sang Cân đối), người gửi thấy đề nghị của mình + nút huỷ. Công trình đang chờ xoá hiện "⏳ chờ xoá" thay cho nút ×.
  - Không áp: thu hồi tin nhắn của chính mình, bỏ ảnh / dòng kê tạm ứng khi đang soạn, vật tư luân chuyển (đã Dũng duyệt từ v69), các mục vốn chỉ Dũng xoá (tài khoản, người dùng, người đề xuất, thùng rác).
- Luật: xoá `proposals/$id`, `khProposals/$id`, `cashflow/$id` chỉ Dũng (giữ đường thủ quỹ — nay cả Hiền — gỡ khoản ký quỹ tự sinh `p_*` khi hoàn tác chuyển tiền); `plans/$id`, `employees/$id` xoá chỉ Dũng (vẫn sửa được như cũ); xoá node không tồn tại không bị chặn (để lần ghi gộp không vỡ); thêm `delReqs`. Dũng được gỡ lần chuyển trên phiếu (cần khi xoá khoản vay giải ngân thẳng). Danh sách công trình (`meta/sites`) Hiền vẫn ghi được (thêm / sửa tên) — việc chặn Hiền xoá công trình nằm ở app.
- Nút ✏️ và × trong Danh sách công trình gom thành cụm bên phải, cùng cỡ 34px, tên công trình chiếm phần còn lại.
- Thử: luật 141/141 (đổi 3 ca cũ "Hiền xoá thẳng" thành bị chặn, thêm 19 ca); `smoke22` (NV / Hiền đề nghị, Dũng đồng ý / từ chối, thùng rác, khung đề nghị); `smoke17` sửa phần xoá khoản vay sang Dũng; hồi quy smoke7, 8, 14, 20, 21.

## v42 (D 27/11/2026 "mục công trình phải sửa tên được")
- Nút ✏️ cạnh mỗi công trình (Dũng, Hiền) → `renameSite(i)`: hỏi tên mới, chặn trống / trùng (không phân biệt hoa thường), đếm và hỏi xác nhận số phiếu / khoản sổ quỹ / kế hoạch vật tư đang ghi tên cũ, rồi ghi MỘT lần (`db.ref().update`, cả hoặc không): `meta/sites`, `site` của mọi phiếu (`proposals` + `khProposals`, kể cả ứng lương), `contentSnapshot/site` cùng giá trị cho phiếu đã duyệt, `cashflow/*/site`, `plans/*/site`. Báo cáo theo công trình không bị tách hai tên; phiếu đã duyệt vẫn chuyển tiền được (không vấp cảnh báo sửa sau duyệt).
- Luật: `proposals/$id/site` và `khProposals/$id/site` thêm vế Dũng / Hiền đổi được kể cả phiếu đã duyệt, CHỈ khi `contentSnapshot/site` mới = giá trị mới (hoặc phiếu chưa có snapshot) — giữ lớp chống sửa sau duyệt. Hàng Google Sheet đã đồng bộ trước đó vẫn ghi tên cũ (không sửa ngược).
- Gia cố: gợi ý tài khoản khi chuyển tiền không lỗi khi phiếu có loại thuế lạ.
- Thử: luật 123/123 (thêm 5 ca); `smoke21` (đổi "Thép Thương mại Hà Nội" → tên mới: 3 phiếu + 1 khoản đổi, phiếu đã duyệt đổi kèm snapshot, báo cáo gộp, vẫn mở được chuyển tiền, chặn trùng tên); hồi quy smoke7, smoke20.

## v41 (D 27/11/2026 "thêm CT Cầu xã ĐA vẫn chưa được")
- Chưa rõ nguyên nhân trên máy D (v40 đã đúng trên giả lập cho cả Dũng và Hiền) → làm cho chắc và cho biết lỗi: `_saveSites()` ghi THẲNG `pva379/meta/sites` bằng `set()` và chờ máy chủ trả lời; báo "✅ đã lưu lên máy chủ (N công trình)" hoặc "❌ Không lưu được: <mã lỗi>"; đang "xem thử vai" (`_viewAs`) thì báo thoát ra (trước đây `save()` chỉ nhả toast "Đang xem thử" dễ bỏ qua). Thêm trùng tên bị chặn. Thẻ Danh sách công trình ghi "Máy chủ đang có N công trình", lệch với máy thì cảnh báo đỏ.
- Thử: `smoke20` mở rộng (trùng tên, toast đã lưu, dòng số máy chủ).

## v40 (D 27/11/2026 "thêm công trình thấy rồi, quay ra lại mất")
- Lỗi do v39: `pushToFirebase` chỉ ghi gói meta (persons + sites + sheetUrl) khi `currentRole==='dung'` → Hiền thêm công trình chỉ nằm trên máy, tải lại là mất. Nay Hiền ghi RIÊNG `pva379/meta/sites` khi danh sách đổi (luật v39 cho), không kèm persons / sheetUrl.
- `addSite` / `delSite` chặn khi dữ liệu chưa tải xong (`_chuaTaiXong`) — trước đó thêm sớm quá cũng chỉ nằm trên máy.
- Thử: `smoke20` (Hiền thêm → máy chủ có, tải lại còn; Dũng thêm đủ gói; hai bên không ghi đè nhau). Thử luật trực tiếp: Dũng ghi cả gói OK, Hiền cả gói bị chặn, Hiền chỉ sites OK.

## v39 (D 27/11/2026 "cho Hiền quyền giống Dũng để thêm công trình")
- `addSite` / `delSite`: `_isApprover()` (Dũng, Hiền); xoá công trình hỏi trước (phiếu đã ghi công trình đó giữ nguyên). Luật: `pva379/meta/sites` `.write` dung | hien (+ validate tên ≤ 200 ký tự); danh sách người đề xuất (`meta/persons`) vẫn chỉ Dũng. Luật 118/118.

## v38 (D 27/11/2026 "cho cả cái màu bên ngoài thành màu đó luôn")
- Biểu tượng app (ngoài màn hình chính / thông báo / tab): trước manifest trỏ `icon-192.png` / `icon-512.png` dùng chung với Duyệt Chi mà **file không có trong repo** (404 → điện thoại tự sinh chữ cái). Nay có bộ riêng `icon-pva379-512.png` / `-192.png` / `-180.png` (nền cam đỏ, chữ PVA 379; tạo bằng PIL, vùng an toàn maskable). `manifest-pva379.json` icons (any + maskable), `<link rel="apple-touch-icon">` → 180, `<link rel="icon">` → 192, `sw-pva379.js` icon/badge thông báo → 192. Không đụng manifest / icon của Duyệt Chi, Gia Bình.
- Lưu ý: điện thoại đã cài sẵn app phải **gỡ rồi cài lại** (Thêm vào màn hình chính) mới đổi biểu tượng; bản cài mới thấy ngay.

## v37 (D 27/11/2026 "đổi màu thành cam đỏ")
- Màu chủ đạo chàm → CAM ĐỎ: `--blue:#c2410c`, `--blue-light:#ffedd5`, `--blue-dark:#9a3412` (mọi chỗ dùng biến tự đổi); `theme-color` + `manifest-pva379.json` = `#c2410c`; màn vai / màn chặn, ô "Còn được tiêu" (gradient #9a3412→#ea580c), ô "= Trong TK" / "= Tiền trong tài khoản" nền cam nhạt, tiêu đề Sheet Apps Script. Giữ nguyên: ô Tiền mặt (xanh lá), nhãn "NH giải ngân thẳng" (chàm, để phân biệt), nút Sửa (xanh dương), màu trạng thái. Biểu tượng PWA (file ảnh) chưa đổi.

## v36 (27/11/2026) — PHÁT HÀNH (D: "giữ nguyên không thay đổi gì nhé. phát hành")
- `PUSH_TRIAL = false`: bỏ màn chặn thử → 12 nhân viên (vai other, đã có hồ sơ + đã duyệt sẵn bên `pva379/userRoles`) vào được; thông báo đẩy gửi đúng vai, không còn "[Thử]". Không đổi gì khác (D dặn giữ nguyên; lô 40 phiếu ứng lương giữ). `version-pva379.txt` + `sw-pva379.js` = v36.
- Người mới (D nêu 1 nhân viên 27/11): tự Đăng ký trong app → D đọc mã 6 số → D bấm "Cho xem dữ liệu" ở Cài đặt → Duyệt tài khoản.
- Còn việc của D: `firebase deploy --only functions` trên máy D (push379 kiểm thêm `pva379/userRoles`).
- Thử: `smoke19` (nhân viên vào không bị chặn; thấy Đề xuất + Báo cáo, không Cân đối / Thùng rác; thông báo không gắn [Thử]).

## 27/11/2026 — chuẩn bị cho mọi người Duyệt Chi vào PVA-379 (D hỏi "cho toàn bộ những người đã vào được sổ DC cũng đăng nhập vào sổ này")
- `scripts/chep-vai-tu-duyet-chi.js` + tác vụ `chep-vai-tu-duyet-chi.yml` (gõ `CHEP`; trống = chạy thử đếm): chép HỒ SƠ TÀI KHOẢN `duyetchi/userRoles` → `pva379/userRoles` cho uid chưa có (không đè ai đã có), chỉ tài khoản đã duyệt bên DC; vai trang→thuquy, dung/hien/ketoan giữ, còn lại other; dept kehoach/both giữ. KHÔNG chép phiếu / sổ quỹ (sổ mới). Nhật ký chỉ đếm theo vai, không in tên / email. Cùng project nên uid trùng → đăng nhập Google như cũ là vào.
- `functions/push379.js`: người nhận / tên người nhận được kiểm thêm ở `pva379/userRoles` (trước chỉ `duyetchi/userRoles` → người chỉ có hồ sơ PVA-379 không nhận thông báo). **Cần D deploy functions** (`firebase deploy --only functions` trên máy D) — repo không có tác vụ tự deploy functions.
- Chưa đổi `PUSH_TRIAL` — vai `other` vẫn bị chặn tới khi D nói "phát hành" (= `PUSH_TRIAL=false`).

## v35 (D 27/11/2026 "phần vay xếp khoản chưa trả xong trước, khoản đã trả sau")
- `renderLoanList`: khoản còn nợ gốc lên trước (mới → cũ theo ngày), khoản đã trả hết gốc xuống dưới; áp dụng cả mục Nợ tồn đọng cũ (dùng chung danh sách đã xếp). Thử: `smoke18`.

## v34 (D 27/11/2026 "thêm cả ứng lương đã duyệt — giải ngân cũng có thể dùng để trả lương")
- `_allocProps` gồm cả phiếu ỨNG LƯƠNG (kind salary, nằm trong `pva379/proposals`, cùng luồng duyệt / chuyển) đã duyệt còn phải chuyển; nhãn "Lương · tên NV · nhóm · Ứng lương tháng …"; xếp sau phiếu chi. Vẫn bỏ ký quỹ, tạm ứng.
- Nút **➕ Ứng lương cả đợt** (`loanAllocAddSalary`): kê một lúc mọi phiếu ứng lương đã duyệt còn phải chuyển (bỏ phiếu đã có dòng), số tiền = phần còn lại — giải ngân trả lương cả đợt không phải chọn từng người.
- Luật không đổi. Thử: `smoke17` thêm 2 phiếu lương (1 đã duyệt có trong danh sách, 1 chưa duyệt không có; nút cả đợt kê đúng 1 dòng 8tr).

## v33 (D 27/11/2026 "bấm Trả phiếu không hiện phiếu nào")
- Danh sách phiếu cho giải ngân thẳng (`_allocProps`) nay gồm cả **phiếu P.KH** đã duyệt (trả nhà cung cấp phần lớn là phiếu P.KH; v32 lọc nhầm). Vẫn bỏ ứng lương, ký quỹ, tạm ứng. Nhãn có tiền tố "P.KH ·".
- Danh sách trống → ghi rõ "Chưa có phiếu nào ĐÃ DUYỆT còn phải chuyển (N phiếu đang chờ duyệt — duyệt xong mới chọn được)"; có phiếu thì ghi số lượng.
- Thử: luật 114/114 (thêm 2 ca lần chuyển nguồn vay trên khProposals); `smoke17` thêm phiếu P.KH đã duyệt có trong danh sách + câu báo trống.

## v32 (D 27/11/2026 "vay: chọn ngân hàng có sẵn của công ty; giải ngân thẳng cho đơn vị nhận theo phiếu đã duyệt")
D chốt: (1) giải ngân thẳng BẮT BUỘC có phiếu và phiếu đã duyệt; (2) mỗi lần NH giải ngân = 1 khoản vay riêng, hạch toán / trả gốc lãi / lãi suất riêng; (3) thủ quỹ hoặc Hiền ghi; (4) một lần giải ngân chia nhiều dòng (phiếu A, phiếu B, phần còn lại về TK); (5) phí giải ngân NH thu RIÊNG ngoài khoản vay, là chi phí → mục "Trả phí + lãi vay NH".
- Form Vay: "Vay của = Ngân hàng" → ô **Ngân hàng cho vay (theo từng công ty)** chọn từ tài khoản đã khai (`_loanBankOpts`: `379 · TP`, `PVA · Vietin`…, bỏ nhóm Tiền mặt, có "Ngân hàng khác (gõ tên)"); `lenderName` = tên đó → tab Vay gộp nợ đúng theo công ty vay.
- Ô **Giải ngân thẳng** (chỉ thủ quỹ / Hiền thấy — Dũng không ghi được lần chuyển vào phiếu theo luật): ẩn "Tiền về tài khoản", hiện **bảng phân bổ** (`loanAllocAdd`): dòng *Trả phiếu* (chọn trong phiếu đã duyệt còn phải chuyển, không ký quỹ / tạm ứng / lương / P.KH — `_allocProps`; chọn xong tự điền số còn lại) hoặc *Về tài khoản*; tổng phải bằng đúng số vay (`_loanAllocSum`, chặn lưu nếu lệch). Ô **Phí giải ngân** + tài khoản bị trừ.
- Dữ liệu: khoản vay `{direct:true, alloc:[{kind:'acct',acct,amount}|{kind:'prop',pid,amount}]}`, KHÔNG có `acct`. Mỗi dòng prop ghi vào phiếu một lần chuyển `{amount, ts, loanId, src:'loan'}` (không `acct`) qua `_loanApplyDirect` → phiếu "đã chuyển", báo cáo công trình / người nhận / Excel tính đủ. Phí → `bankpay` kind `laiphi`, `bank`=tên NH, `loanId`, trừ TK ngay (chi phí), không duyệt.
- `cashTotals`: `vay` (tiền vào TK) chỉ cộng dòng về TK; lần chuyển có `loanId` không trừ TK, không vào `daChi`, cộng vào `chiTuVay` (dòng riêng ở Tổng quan "NH giải ngân thẳng theo phiếu"); `noVay` đủ cả khoản. Sổ quỹ: khoản vay direct ra từng dòng "phần về TK"; lần chuyển nguồn vay không vào Sổ quỹ. Thẻ phiếu / Excel ghi "NH giải ngân thẳng"; không đổi nguồn, không hoàn tác ở phiếu (`undoTransfer` chặn).
- Thẻ khoản vay: nhãn GIẢI NGÂN THẲNG, liệt kê từng dòng (bấm mở phiếu), phí GN đã ghi, cảnh báo "chưa ghi vào phiếu" + nút 🔁 Ghi lại nếu lần ghi vào phiếu bị rớt. Không có nút Sửa / đổi nguồn (sai thì xoá ghi lại). Tổng tab Vay thêm "NH trả thẳng theo phiếu X".
- Xoá khoản vay direct (Dũng / Hiền): gỡ các lần chuyển `loanId` trên phiếu (chỉ khi là các lần cuối của phiếu — luật không cho dời chỗ lần chuyển cũ; có lần chuyển sau → báo hoàn tác trước), phiếu quay về đã duyệt; phí giải ngân (chi phí thật) giữ nguyên.
- Luật: `cashflow/$id` thêm `direct` (true, không kèm `old`/`acct`), `alloc` (đóng băng với thủ quỹ; từng dòng kind acct phải có TK tồn tại / kind prop phải có pid); `proposals/$id/transfers/$i` thêm `loanId`, `src='loan'`. **Sửa lỗi cũ**: vế "từng chỉ số transfers phải còn" chỉ cho thủ quỹ → thêm Hiền (v17 cho Hiền hoàn tác nhưng phiếu có 2+ lần chuyển Hiền gỡ không được; xoá vay direct cũng cần).
- Sửa kèm: `_cashBusy()` không còn tự khoá 2 giây khi form báo lỗi nhập liệu (trước: sửa lỗi xong bấm Lưu ngay bị "Đang lưu…").
- Thử: luật 112/112 (thêm 19 ca v32); Chromium `smoke17` (Trang: danh sách NH theo công ty; kê 1 tỷ = phiếu A 200 + phiếu B 100 + về TM 700, phí 2tr trừ 379·TP → TM 750, 379·TP 998, tiền TK 1.748, nợ vay 1 tỷ, chi thẳng 300, CT X 200 / CT Y 100, thẻ vay, Tổng quan, Sổ quỹ, chặn hoàn tác; Hiền xoá vay → phiếu về đã duyệt, phí giữ); hồi quy smoke7/8/14 đúng.

## v31 (D 26/11/2026 "Cân đối: tiền mặt đang còn nhìn thấy ngay trên Còn được tiêu; form chuyển tiền hiện số dư TK đi / đến")
- Tổng quan Cân đối: ô xanh lá **💵 TIỀN MẶT ĐANG CÒN** đặt trên ô Còn được tiêu = tổng `byAcct` các tài khoản nhóm Tiền mặt (`icon==='💵'`, bỏ TK đã tắt số dư 0), kèm từng tài khoản (bấm → Sổ quỹ TK đó). Người `_oneAcct()` không thấy.
- Form 🔁 Chuyển tiền: dưới ô Từ / Sang có dòng `Đang có: X` của tài khoản vừa chọn (`_xferBal()` gọi khi mở form, đổi TK, gõ số tiền); đã gõ số tiền thì thêm `Sau khi chuyển: Y` (đỏ + ⚠️ âm nếu < 0); chọn cùng TK → báo đỏ. Chỉ hiển thị, không chặn lưu (giữ kiểm tra cũ trong `submitXfer`).
- Thử: Chromium `smoke16` (Trang: hero 70tr = 50 + 20, thứ tự trước Còn được tiêu; form: Đang có / Sau khi chuyển đúng, báo âm, cùng TK; lưu 30tr rồi mở lại số dư đổi; NV không thấy ô tiền mặt). Luật không đổi.

## v30 (D 26/11/2026 "3 người Trang, Hiền, Dũng thấy toàn bộ sổ; người khác chỉ phiếu mình + từng công trình, không thấy mục khác")
- Rà lại quyền xem: nhân viên vẫn thấy phiếu của mình, Báo cáo → Công trình (thu/chi từng CT, Excel từng CT, không dòng TỔNG — D xác nhận lại 26/11 "từng công trình được, tổng quan toàn bộ không"), Vật tư (D: "vật tư nhìn thấy được"). Các tab Tóm tắt / Danh sách / Đã chuyển / Chưa chuyển / Từ chối / Người nhận và Excel đều đi qua `getFilteredProposals()` → chỉ phiếu `_canSeeP`.
- Lỗ hổng vá: **Thùng rác** (thẻ `#trash-card` ở Cài đặt + ô `#tile-trash` trong menu Thêm) trước đây ai đã duyệt cũng xem, liệt kê phiếu / khoản đã xoá của cả công ty → nay chỉ `_fullView()` (Dũng, Hiền, thủ quỹ); `moreGo('trash')` chặn có báo; `renderTrash()` ngoài nhóm chỉ ra mục chính mình đã xoá (phòng gọi thẳng hàm). Luật `pva379/trash` không đổi (đọc vẫn mở cho người đã duyệt — chỉ là ẩn giao diện, như `cashflow`).
- Thử: Chromium `smoke15` (NV vai other: thẻ + ô Thùng rác ẩn, bấm bị chặn, Cân đối / Telegram / Bảng tính ẩn, Báo cáo → Công trình hiện không TỔNG, Vật tư + Cài đặt vẫn trong menu Thêm; D thấy đủ 2 mục rác). Luật 93/93.

## v29 (D 26/11/2026 "duyệt 1 phần thì số còn lại vẫn ở Chờ duyệt để duyệt tiếp hoặc từ chối")
- `_remainOpen(p)` = còn phần đề xuất chưa duyệt (`remainUnapproved`) và chưa bị đóng. Ô **Chờ duyệt** (`_expenseMatch pending`) gồm cả phiếu duyệt 1 phần (dù đã chuyển phần duyệt); số tiền ô này cộng **phần còn lại** với phiếu đã có duyệt. Ô "Chờ duyệt thêm" (v111) bỏ.
- Người duyệt đã duyệt 1 phần thấy nút **✕ Không duyệt X còn lại** (`rejectRemain` → `p.remainRej {ts, amount, reason, by, name, role}`, bắt buộc lý do, báo người đề xuất). Đóng rồi thì phiếu rời Chờ duyệt / chuông / nhắc việc; thẻ hiện badge đỏ. Người đề xuất "xin duyệt thêm" (askMore mới hơn) hoặc người duyệt duyệt thêm → mở lại (`remainClosed` so ts).
- Nút từ chối lời xin thêm hiện ở mọi trạng thái (trước chỉ khi đã chuyển đủ). Nhắc việc ghi "Duyệt tiếp X còn lại". Luật không đổi (`remainRej` là trường tự do trong proposals pva379).
- Thử: Chromium `smoke14` (H duyệt 6/10tr → ô Chờ duyệt vẫn có, số 4tr; H đóng → rời; NV xin thêm → quay lại).

## v28 (D 26/11/2026 "Tổng quan, Sổ quỹ ghi đúng số tiền, cùng một đơn vị, không làm tròn tr / tỷ")
- Toàn bộ trang Cân đối (Tổng quan: ô lớn, bảng theo công ty, bảng theo công trình, dòng tổng; biểu đồ tháng; Thu / Ký quỹ / Vay / Nợ cũ / Trả NH / Chi riêng / Sổ quỹ) đổi `fmtShortMoney` → `fmtVND` (đủ đơn vị đồng). Bảng công ty hạ cỡ chữ 10.5px, ô lớn 24px, cuộn ngang. Giữ số rút gọn ở trang Đề xuất (ô thống kê) và Báo cáo → Người nhận.

## v27 (D 26/11/2026 "Bỏ các yêu cầu phải Dũng duyệt khi thay đổi, sửa, xoá — mình Hiền duyệt là được")
- `_isApprover()` = dung | hien. Hiền: **xoá thẳng** khoản sổ quỹ (kể cả chuyển nội bộ, khoản vay kèm trả nợ), **sửa thẳng** mọi trường (modal Sửa khoản lưu ngay, không editReq), duyệt đề nghị sửa / xoá của thủ quỹ (đồng ý xoá = xoá ngay), gắn lại trả nợ mồ côi, xoá phiếu chi / P.KH / ứng lương đã duyệt. Không còn trạng thái "chờ Dũng" ở đâu trong sổ quỹ.
- Thủ quỹ vẫn đi đường đề nghị → Hiền duyệt. Luật: cashflow `.write` xoá cho hien; 16 trường (amount, desc, date, principal, interest, lenderName, rate, due, holder, src, who, payee, lender, bank, kind, loanId) cho hien đổi thẳng; `.write` xoá phiếu đã duyệt ở proposals / khProposals / salaryAdvances cho hien.
- Giữ cho Dũng: khôi phục Thùng rác, danh sách tài khoản / người / công trình, cấp vai, hoàn tác lượt duyệt của chính Dũng.
- Thử: luật 93/93 (bỏ 2 mục lỗi thời), smoke10 + smoke8 hồi quy.

## v26 (D 26/11/2026 "khi ấn đổi nên hiện cả nguồn đi và nguồn đến")
- Chuyển nội bộ: nút ✎ đổi (thẻ `cashAcctBtn` và dòng Sổ quỹ) mở `fixXferAccts(id, focus)` — một hộp hiện **cả tài khoản đi và tài khoản đến** (select theo công ty · ngân hàng), dòng tóm tắt A → B, chặn trùng nhau, nút Lưu chỉ sáng khi có đổi; ghi `update({from,to})` một lần. Khoản khác vẫn dùng `pickAcct` một đầu.

## v25 (D 26/11/2026)
- Hộp đề nghị xoá khoản sổ quỹ: Hiền (không phải người đề nghị) / Dũng có thêm nút **✖ Không đồng ý** (`rejectCashDelete`: gỡ deleteReq, báo thủ quỹ). Trước chỉ có "Tôi đồng ý xóa".
- Chi riêng thêm **Trang** (`RIENG_WHO.trang`, luật `who` nhận 'trang'); tổng theo người ở Tổng quan / tab Chi riêng có dòng Trang; nhãn `who` dùng `RIENG_WHO` ở mọi chỗ (sổ quỹ, Sheet, nhãn khoản, form sửa).

## v24 (D 26/11/2026): rà khoản ghi trùng + xoá chuyển nội bộ trong Sổ quỹ
- Sự cố: Trang ghi trùng cặp "TM nộp Vietin 379 40tr (chuyển nội bộ) → Vietin 379 chuyển cào bóc (lần chuyển trên phiếu)".
- Kịch bản `scripts/ra-trung-so-quy.js` + tác vụ **"Ra trung so quy PVA-379"** (`ra-trung-so-quy.yml`, `lenh` = ra | xoa-khoan | bo-lan-chuyen, `ids`): rà nhóm khoản sổ quỹ giống hệt (loại, số tiền, TK, ngày) và phiếu có ≥2 lần chuyển cùng số cùng ngày; xoá khoản theo mã (vào thùng rác); bỏ lần chuyển trên phiếu (bản sao vào `trash/transfer`, tính lại `status` như nút Hoàn tác; từ chối phiếu ký quỹ). Nhật ký in mã + ngày + loại + tên TK + số tiền làm tròn triệu, không in nội dung / người.
- App: dòng chuyển nội bộ trong Sổ quỹ có nút 🗑 (Dũng xoá thẳng / người khác đề nghị xoá) — trước v24 không có chỗ nào xoá được xfer. Tổng quan gom thêm "N đề nghị xoá khoản đang chờ" (`_pendingDelsHtml`) để Hiền duyệt xoá cả xfer.
- Thử: emulator `ratrung-test` 7/7.

## v21 (D 26/11/2026): Trả gốc / trả phí + lãi vay ngân hàng cho khoản vay cũ KHÔNG nhập sổ
Nguyên văn D: "thêm 1 mục trả phí và lãi vay ngân hàng, 1 mục trả gốc vay ngân hàng. Cái này dùng cho những khoản cũ không nhập lại trên sổ".
- `cashflow` type **`bankpay`** `{kind:'goc'|'laiphi', bank, amount, acct, date, desc}`. Thủ quỹ / Hiền ghi (tab Vay: 2 nút 🏦), trừ tài khoản ngay, **không qua duyệt**, **không đụng "Còn nợ vay"** (vì khoản vay không có trong sổ). Sửa sai → đề nghị sửa (v19; trường `bank` thêm vào `changes`).
- `cashTotals`: `bankGoc`, `bankLaiPhi`, `byRow.gocNH` / `laiPhiNH`; `tienTrongTk` trừ cả hai. Tổng quan: 2 hàng trong Tiền ra. Tab Vay: mục "TRẢ NGÂN HÀNG — KHOẢN VAY CŨ KHÔNG NHẬP SỔ" (`renderBankPays`): tổng gốc / phí+lãi, tổng theo từng ngân hàng, danh sách thẻ (đổi TK, sửa, xoá). Sổ quỹ / biểu đồ / Excel tháng / Sheet (`loai`, `src` = ngân hàng) tính là tiền ra.
- Luật: `type` thêm `bankpay`; `kind` ∈ {goc, laiphi} đóng băng; `bank` ≤200 đóng băng (mở qua editReq).
- Thử: luật 92/92 (+6), Chromium `smoke12` 7/7.
- **v22 (D 26/11 "phải chọn đúng ngân hàng công ty thì mới trừ đúng TK")**: lỗi v21 — ô "Trả từ tài khoản" của form trả NH không nằm trong `_refreshAcctSelects` nên TRỐNG, mọi khoản bị trừ vào TK mặc định. Đã thêm `bankpay-inp-acct` vào danh sách; nhãn đổi "Trả từ tài khoản (công ty · ngân hàng)". smoke12 9/9 (chọn TK CT PVA · MSB → trừ đúng TK đó).
- **v23 (D 26/11 "bấm mũi tên ở mục ngân hàng không thấy tài khoản công ty")**: form trả NH đưa ô **Trả từ tài khoản công ty** lên đầu (kèm chú thích), ô "Trả cho ngân hàng nào" xuống dưới và gợi ý sẵn tên các ngân hàng công ty đang có tài khoản (`_bankNames` lấy từ `CASH_ACCT`, bỏ nhóm Tiền mặt) cộng tên đã gõ. smoke12 10/10.

## v20 (D 26/11/2026): trả nợ "mồ côi" + chặn ghi trùng
Sự cố: D ghi khoản vay nhập sai, Trang ghi trả nợ 696,9tr cho nó, D xoá khoản vay → lần trả nợ còn lại (không có khoản vay) vẫn nằm trong Sổ quỹ và trừ tiền; thẻ nợ cũ (khoản vay ghi lại) chỉ có 1 lần trả → "sổ Trang 2 món, nợ cũ 1 món".
- App: `_orphanRepays()` = repay có `loanId` không còn khoản vay. Tab Vay hiện khung đỏ **"N lần trả nợ KHÔNG gắn với khoản vay nào"** (`#cash-orphan-wrap`, `_orphanRepayHtml`) với nút 🔗 Gắn vào khoản vay… (chỉ Dũng — `relinkRepay`, luật `loanId` chỉ Dũng đổi) và 🗑 Xoá / Đề nghị xoá. Tổng quan có dòng cảnh báo đỏ (`_orphanWarnHtml`). Sổ quỹ: dòng trả nợ ghi rõ "vay: …" hoặc "⚠️ KHÔNG gắn khoản vay nào".
- Xoá khoản vay (`deleteCashRec`, Dũng) có lần trả nợ → hỏi: OK = xoá luôn các lần trả nợ (vào thùng rác), Huỷ = giữ (hiện ở khung mồ côi).
- **Chặn bấm đúp**: `_cashBusy()` / `_cashBusySet()` — 5 hàm lưu khoản (thu/ký quỹ, vay, trả nợ, chuyển nội bộ, chi riêng) bỏ qua lần bấm thứ hai trong lúc đang ghi / 2 giây.
- Kịch bản máy chủ `scripts/xoa-tra-no-mo-coi.js` + tác vụ **"Xoa tra no mo coi PVA-379"** (`xoa-tra-no-mo-coi.yml`, gõ `XOA`; trống = đếm): bỏ các repay mồ côi vào `pva379/trash/cashflow/<id>` rồi xoá. Nhật ký chỉ in mã bản ghi + ngày (repo công khai, không in số tiền / nội dung). Đã chạy 26/11 theo yêu cầu D.
- Thử: emulator `mocoi-test` 14/14 (bảng đỏ, kịch bản đếm/xoá, thùng rác, chặn bấm đúp, xoá vay kèm trả nợ). Luật không đổi.

## v19 (D 26/11/2026): Sửa khoản sổ quỹ nhập sai — Trang bấm sửa, Hiền duyệt
Nguyên văn D: "Các khoản nhập sai phải cho sửa, ví dụ Trang đang nhập sai số tiền cần sửa, Trang bấm sửa Hiền duyệt là được".
- Nút **✏️ Sửa** trên mọi thẻ khoản sổ quỹ (thu, ký quỹ, vay / nợ cũ, từng lần trả nợ, chi riêng) và dòng chuyển nội bộ trong Sổ quỹ. Modal `#cash-edit-modal-overlay` (`openCashEdit`) hiện đúng các trường theo loại khoản (`_ceFields`): số tiền (gốc / lãi với trả nợ), nội dung, ngày, nguồn, nơi giữ, người cho vay, lãi suất, hạn trả, của ai, đơn vị nhận. Tài khoản / công trình vẫn đổi thẳng bằng nút trên thẻ như cũ.
- Thủ quỹ / Hiền gửi **`editReq {by, byName, ts, note, changes}`** (chỉ các trường có đổi). Hộp "✏️ Đề nghị sửa" trên thẻ (`cashEditReqBox`) hiện cũ → mới; **Hiền (không phải người đề nghị) hoặc Dũng** bấm Duyệt sửa (`approveCashEdit`: ghi đè đúng các trường + gỡ `editReq` + ghi `edited {by, byName, ts, okBy, okName, fields}` trong một lần `update`) hoặc Từ chối; người đề nghị tự hủy được. Hiền tự đề nghị → chờ Dũng. Dũng mở modal thì sửa thẳng.
- Tổng quan có hộp gom "N đề nghị sửa khoản đang chờ duyệt" (`_pendingEditsHtml`) để Hiền thấy một chỗ. Sau duyệt gọi `syncCashToSheet` với bản mới.
- Luật: từng trường (amount, desc, date, principal, interest, lenderName, rate, due, holder, src, who, payee, lender) chỉ đổi được khi (a) Dũng, hoặc (b) Hiền/Dũng không phải người đề nghị, giá trị mới **bằng đúng** `editReq/changes/<trường>` và `editReq` bị gỡ trong cùng lần ghi; `editReq` chỉ thủ quỹ / Hiền / Dũng tạo, `changes` chỉ nhận đúng các trường trên; gỡ `editReq` chỉ người đề nghị / Hiền / Dũng. Khoản gắn phiếu chi (`fromProposal`) không sửa ở đây (sửa ở phiếu).
- Thử: luật 86/86 (+13), Chromium `smoke10` (Trang đề nghị 5tr→6tr, Hiền duyệt, Cân đối đổi theo; Hiền tự đề nghị không tự duyệt).

## v18 (D 26/11/2026): Đơn vị / người nhận tiền trên mọi mục chi
Nguyên văn D: "ở tất cả các mục chi có thêm tên đơn vị nhận tiền — mục đích là để lọc, ví dụ lọc được trả cho công ty thép bao nhiêu tiền, trả cho cá nhân ai bao nhiêu tiền, người đề xuất sẽ ghi".
- Trường **`payee`** (chuỗi ≤200, không bắt buộc) trên: phiếu chi (form lập `#inp-payee`, modal sửa `#edit-payee`, đóng băng sau duyệt như `site`), phiếu P.KH (`#kh-inp-payee`), chi riêng (`#rieng-inp-payee`, cashflow). Gợi ý tự động từ các tên đã dùng (`<datalist id="payee-list">`, `_fillPayeeList`). `contentSnapshot` có payee.
- Hiển thị: chip 🏢 trên thẻ phiếu + thẻ P.KH + thẻ chi riêng; tìm kiếm trang Đề xuất bắt cả payee.
- Báo cáo: ô lọc **🏢 Tất cả đơn vị nhận** (`#filter-payee`, `getFilteredProposals`) áp cho Tóm tắt / Danh sách / Đã chuyển / Chưa chuyển / Từ chối / Excel; tab con mới **🏢 Người nhận** (`renderReportPayee`): gộp theo đơn vị — số phiếu, đề xuất, đã duyệt, đã chuyển, dòng TỔNG, chạm dòng → lọc danh sách (`_payeeJump`). Chỉ phiếu chi; ứng lương / P.KH / chi riêng không gộp vào.
- Excel: Excel tháng thêm cột cuối "Đơn vị nhận" (không đụng cột I công thức); CSV tổng hợp thêm cột sau Công trình.
- Luật: `payee` ở `proposals/$id`, `khProposals/$id` (cùng điều kiện `site`), `cashflow/$id` (đóng băng như `desc`).
- Google Sheet cột đơn vị nhận: ĐÃ làm ở v106 (cột "Người nhận tiền").
- Thử: luật 73/73 (+5), Chromium `smoke9` (form lưu payee, chip, tìm kiếm, bảng Người nhận, lọc, modal sửa).

## v17 (D 26/11/2026 "Cho H đủ các quyền như thủ quỹ")
- Phần còn lại: **chuyển tiền theo phiếu**. `_isTreasurer()` = thuquy | hien: nút 💸 chuyển / hoàn tác / đính ảnh chuyển khoản trên thẻ phiếu (Hiền thấy nút chuyển sau khi chính mình đã duyệt H), mục "Chờ chuyển tiền" trong nhắc việc + chuông, nhắc thiếu ảnh Zalo. Luật: `transfers` tạo / đổi tài khoản cho hien (proposals, khProposals, salary), `transferred`.
- Vẫn giữ: Hiền chỉ chuyển được khi phiếu đã có duyệt H (như thủ quỹ); kênh thông báo của Hiền vẫn là `hien`.
- Thử: luật 68/68 (+1).

## v16 (D 26/11/2026 "Bạn mở hết các Quyền cho H đi")
- Trong **sổ quỹ (Cân đối)**, Hiền = thủ quỹ: `_cashWriter()` = thuquy | hien | dung dùng cho ghi thu / ký quỹ / vay / nợ cũ / trả nợ / chuyển nội bộ / chi riêng, lấy ký quỹ về, đổi tài khoản khoản đã ghi, nhập số dư ngân hàng thật, đặt ngày + số dư đầu kỳ, xác nhận "nộp lại" trong sổ tạm ứng. Luật mở tương ứng (`type`, `returned`, `acct/from/to/site`, `bankBalance` ghi, `meta/cashStart`, `accounts/$k/open`, `settlement ok/rej` kind ret).
- Hiền ghi trả nợ thì tự duyệt được (D chọn cách 1, chấp nhận không kiểm chéo).
- **Không mở**: chuyển tiền theo PHIẾU (nút T trên phiếu) vẫn chỉ thủ quỹ; xoá khoản vẫn theo luồng đề nghị xoá.
- Thử: luật 67/67 (+7 mục v16).

## v15 (D 26/11/2026 "bật đi và mở")
- **Hiền ghi được khoản THU và KÝ QUỸ** (`cashCanWriteIn` + luật `type` cho hien tạo `in`, `dep`; vẫn không tạo vay / chuyển nội bộ / lấy ký quỹ về / đổi tài khoản khoản đã ghi).
- **Bật tự cập nhật cho nhóm thử**: `version-pva379.txt` = `20261126-v15`, `sw-pva379.js` VERSION `20261126-pv15`. Từ nay mỗi bản mới nếu D muốn nhóm thử tự lên thì bump cả 3 chỗ; người ngoài nhóm thử vẫn bị màn chặn nên không ảnh hưởng. "Phát hành" thật = đổi `PUSH_TRIAL=false`.

## Kế toán chưa được xem toàn bộ — v14 (D 26/11/2026: "kế toán chưa cho xem")
- Kế toán (vai `ketoan`) hạ xuống mức mọi người: `_canSeeP` chỉ phiếu của mình; `_cashCanSee` / `_oneAcct` / `_fullView` = dung, hien, thuquy; `_canSetOpening` = dung, thuquy (thẻ Tài khoản ở Cài đặt ẩn với kế toán). Luật: gỡ `ketoan` khỏi `bankBalance` đọc, `meta/cashStart` + `meta/accounts/$k/open` ghi. `cashflow` đọc vẫn mở chung (v10).
- Giữ nguyên việc của kế toán: nút rà soát thuế / hoá đơn / hợp đồng trên phiếu mà kế toán thấy, duyệt kê tạm ứng (`_settleCan`), kênh thông báo `kt`, vẫn trong `TRIAL_ROLES`.
- Hệ quả: số dư đầu kỳ + khoản vay cũ do **Trang (thủ quỹ) hoặc Dũng** nhập. Muốn mở lại cho kế toán: thêm `'ketoan'` vào 4 hàm trên + 3 dòng luật.
- Thử: luật 59/59 (sửa 3 mục), smoke6 (kế toán không thấy thẻ tài khoản / Cân đối / phiếu người khác), smoke7 hồi quy.

## Nợ tồn đọng cũ + Chi riêng — v11 (D chốt 25/11/2026)
Nguyên văn D: "thêm 1 mục nợ tồn đọng cũ, tức là các khoản đang nợ cũ từ trước chưa vào sổ (vay ngoài - vay cá nhân) và mục này cũng có trả nợ nhưng sẽ đi ra 1 nhánh riêng có tổng hợp riêng để dễ thấy và cuối cùng ở cân đối công ty vẫn có tổng hợp khoản này vào. D và Hiền có các khoản chi riêng - khoản này thì khi Trang chi không cần D và H duyệt, Trang thống kê lại để tổng hợp, gọi là chi riêng; Trang phải kê để cân quỹ."
- **Nợ tồn đọng cũ** = khoản `cashflow` type `loan` có cờ **`old: true`**, KHÔNG có `acct` (tiền đã nhận trước sổ mới, đã nằm trong số dư đầu kỳ). Thủ quỹ / Dũng ghi: tab Vay → nút **📜 Ghi NỢ TỒN ĐỌNG CŨ** (= modal vay với ô tick "Nợ tồn đọng cũ", ẩn chọn tài khoản, nhãn "Số CÒN NỢ hiện tại"). Trả nợ dùng đúng luồng `repay` (trừ tài khoản, Hiền duyệt).
  - `cashTotals`: `vay` (tiền vào) và `byAcct` bỏ qua `old`; `noVay` vẫn gồm tất cả; thêm **`noVayCu`** (nợ cũ còn lại). Sổ quỹ / biểu đồ / Excel tháng không ghi nợ cũ là tiền vào. Tổng quan: dòng "Trong đó nợ tồn đọng cũ" dưới bảng công trình.
  - Tab Vay: danh sách vay mới + tổng như cũ; bên dưới là mục riêng **📜 NỢ TỒN ĐỌNG CŨ** (`renderOldLoans`, `#cash-oldloan-wrap`) với tổng riêng (nợ cũ ghi nhận · đã trả gốc · còn nợ cũ · đang chờ H). Thẻ dùng chung `_loanCardHtml` (nhãn NỢ CŨ, không chip tài khoản, không nút đổi tài khoản).
- **Chi riêng** = `cashflow` type **`rieng`** `{who:'dung'|'hien', amount, acct, date, desc, by, byName, ts}`. Thủ quỹ **hoặc Hiền** (D 26/11: "Hiền vẫn có quyền nhưng Quỹ (Trang)"; Dũng quản trị) ghi, **không có pending / không ai duyệt**, trừ thẳng tài khoản (`tienTrongTk -= chiRieng`, `byRow.chiRieng`). Tab con **👤 Chi riêng** (`renderRiengList`, modal `#rieng-modal-overlay`): tổng · Dũng · Hiền + danh sách (đổi tài khoản, đề nghị xoá như khoản khác). Tổng quan: hàng "Chi riêng D / Hiền" trong Tiền ra + dòng tổng hợp theo người. Sổ quỹ / biểu đồ / Excel tháng / Sheet (`loai` = "Chi riêng", `src` = tên người) đều tính là tiền ra. KHÔNG tính vào `daChi` (chi theo phiếu) và không vào bảng công trình.
- Luật: `type` cho thủ quỹ tạo thêm `'rieng'`, Hiền chỉ tạo được `'rieng'` (không tạo thu/vay/ký quỹ); trường `who` ∈ {dung, hien}, `old` === true; cả hai đóng băng sau khi ghi (trừ Dũng). Thử 56/56 (+8 mục v11); Chromium `smoke8` 17/17 (Trang ghi nợ cũ 200 + vay 100 + chi riêng 5/3 → tiền TK 1.092, nợ 300 trong đó cũ 200; Hiền duyệt trả 50 nợ cũ → cũ 150, TK 1.042).
- 26/11 D "mở cho Trang": `TRIAL_ROLES` thêm `thuquy` (v13) — Trang vào được app, ghi thu / vay / nợ cũ / chi riêng / chuyển tiền phiếu; thông báo thử tới cả kênh thủ quỹ.

## Quyền xem — v10 (D chốt 25/11/2026)
Nguyên văn D: "Tất cả mọi người nhìn được: đề xuất của chính mình, tổng thu chi của từng công trình, nhìn thấy vật tư, thiết bị luân chuyển, xuất ra từng công trình không xuất tổng của công ty. Không nhìn thấy cân đối, không xuất ra cả công ty, không nhìn thấy tổng thu. Chỉ Dũng Hiền Trang thấy được toàn bộ."
- **Người xem toàn bộ** `_fullView()` = `_cashCanSee()` = dung, hien, thuquy (~~ketoan~~ — bỏ ở v14, D 26/11 "kế toán chưa cho xem").
- **Mọi người** (vai other/vattu, không phải P.KH thuần): phiếu của mình (`_canSeeP`, như cũ); tab **Báo cáo → 🏗 Công trình** (`renderReportSite`): bảng thu về / đã chi / thu − chi / ký quỹ treo của TỪNG công trình (`_siteTableHtml({total:false})` — KHÔNG dòng TỔNG), chọn 1 công trình → **⬇️ Excel công trình** (`exportSiteExcel` / `_siteRows`: THU, CHI, ký quỹ; sheet có TỔNG THU / TỔNG CHI / THU − CHI của riêng công trình đó). Vật tư + Ứng lương + app Thiết bị/Hợp đồng/Công nợ trong menu Khác như cũ.
- **Ẩn với mọi người**: nút Cân đối (như cũ), nút 📤 Gửi Telegram (`#btn-tg-report`, `#tile-tg`), 📊 Bảng tính Google (`#btn-sheet-view`, `#tile-sheet-view`), lựa chọn "Tất cả công trình" khi xuất, dòng TỔNG. Nút ⬇️ Tải Excel ở Tóm tắt vẫn còn nhưng chỉ ra phiếu của chính họ (`getFilteredProposals` lọc `_canSeeP`), không phải số công ty.
- **Luật máy chủ**: `pva379/cashflow` `.read` mở cho tài khoản đã duyệt (trừ P.KH thuần) + email D — để máy nhân viên tính được "thu về" theo công trình. `bankBalance` vẫn chỉ 4 vai. **Giới hạn thật thà**: người biết kỹ thuật mở DevTools vẫn đọc được cả `cashflow` (cũng như `proposals` từ trước tới nay) — quyền "chỉ từng công trình" là ở giao diện. Muốn chặn cứng thì phải thêm nhánh tổng hợp theo công trình do máy người xem toàn bộ ghi; chưa làm.
- Thử: luật 48/48 (thêm 3 mục v10); Chromium `smoke7` 18/18 (nhân viên: đọc cashflow, 1/2 phiếu, không TỔNG, không "Tất cả", Excel CT X đúng 2 dòng; D: đủ TỔNG + Tất cả + Cân đối).

## Giai đoạn thử (D chốt 22/11: "1 mình tôi làm app này ngon lành thì mới thông báo cho mọi người")
- `PUSH_TRIAL = true` làm 2 việc: (1) `_trialGate()` — ai không thuộc `TRIAL_ROLES` (D 22/11: `['dung','hien']`, mở thêm cho Hiền; 24/11 thêm `'ketoan'` để nhập đầu kỳ) thì thấy màn "PVA-379 đang chạy thử" + nút mở app Duyệt Chi, không đăng ký thông báo; Dũng "xem thử vai" vẫn dùng được; (2) thông báo đẩy chỉ về máy Dũng, tiêu đề "[Thử]".
- ~~Dữ liệu thử = BẢN CHÉP từ app Duyệt Chi~~ **(hết hiệu lực 25/11 — xem mục SỔ MỚI ở đầu; kịch bản chép đã gỡ)**. Ghi lại để hiểu lịch sử:
  - Kịch bản `scripts/chep-duyetchi-sang-pva379.js`, chạy bằng tác vụ GitHub **"Chep du lieu Duyet Chi sang PVA-379"** (`.github/workflows/chep-du-lieu-pva379.yml`, Run workflow, gõ `CHEP`; để trống = chạy thử chỉ đọc). Dùng cùng chìa khoá FIREBASE_TOKEN với tác vụ đưa luật.
  - Chỉ ĐỌC `duyetchi/`, chỉ GHI `pva379/…` (hàm `kiemDich` chặn). Mỗi nhánh đích XOÁ rồi chép lại = bản chụp lúc chạy; chạy lại bao nhiêu lần cũng được (D muốn số mới thì bảo chép lại; thao tác thử của D trong PVA-379 trên các nhánh đó sẽ mất).
  - Chép: userRoles (role `trang` → `thuquy`), proposals, images, khProposals, khImages, plans, employees, salaryAdvances, groupChat, chatPin, chatRead, khChat, khChatPin, khChatRead, meta/persons, meta/sites. Ghi dấu `meta/copiedFrom {ts, proposals}` (app hiện dòng "bản chép" trong Cài đặt).
  - KHÔNG chép: meta/sheetUrl, sheetViewUrl, telegram* (PVA-379 dùng Sheet riêng), pendingOtp, online. GIỮ NGUYÊN: pva379/meta/accounts, accountsSeeded, cashflow, bankBalance, advPeople, trash.
  - Kho ảnh chia lô ≤12 MB mỗi lệnh ghi. Thử trên emulator (chế độ REST, `FIREBASE_DATABASE_EMULATOR_HOST`): đúng.
- Trong lúc thử, việc thật (duyệt, chuyển) vẫn làm ở app Duyệt Chi. D duyệt trong PVA-379 chỉ là thử, không ai thấy.
- Máy Dũng có 2 service worker (app3 + pva-379) cùng đăng ký kênh `dung` → mỗi thông báo thật hiện 2 lần trên máy D trong giai đoạn thử. Hết khi chuyển hẳn.
- Khi D nói "phát hành": đổi `PUSH_TRIAL=false`, bump version, rồi cho app3 báo người lập phiếu mới sang PVA-379 (25/11: KHÔNG chép dữ liệu nữa).

## Rà soát toàn app 22/11/2026 (5 lượt đọc độc lập + bấm thử 1.740 phiếu giả giống bản chép)
Đã sửa (v2):
- **Nặng:** app huỷ nhầm đăng ký thông báo của app Duyệt Chi trên cùng máy (khối "tự chữa lành" bê từ Gia Bình — Gia Bình có khoá VAPID riêng, ở đây cùng khoá) → bỏ. Excel tháng rò phiếu người khác → lọc `_canSeeP`.
- **Đầu kỳ sổ quỹ** (`_cashStartYmd`, `meta/cashStart`, `meta/accounts/<mã>/open`): thu/chi/chuyển TRƯỚC mốc không vào sổ (1.740 phiếu cũ không làm quỹ âm); mặc định mốc = ngày chép dữ liệu; Dũng / thủ quỹ / kế toán nhập ngày + số dư đầu kỳ từng tài khoản ở Cài đặt → Tài khoản (luật: `meta/cashStart`, `meta/accounts/$k/open` mở cho 3 vai; danh sách tài khoản vẫn chỉ Dũng — 24/11). Chưa khai thì Tổng quan và khung duyệt nhắc "chưa đúng". Cam kết chi ("đã duyệt chưa chuyển") chỉ tính phiếu duyệt từ đầu kỳ; nợ vay tính mọi khoản vay kể cả trước đầu kỳ (kế toán 24/11).
- **Phiếu P.KH đã chuyển tiền TÍNH vào sổ quỹ** (trước Gia Bình loại ra) — kế toán không đọc được P.KH nên sổ trên máy kế toán thiếu phần này; muốn đủ thì D cho kế toán phòng "Cả 2 phòng". (Điểm D cần biết.)
- Phiếu cũ không `createdByUid`: chỉ Dũng sửa/xoá (luật đòi uid; trước app cho người lập bấm rồi máy chủ từ chối → kẹt đồng bộ). Phiếu cũ không có ô thuế: không đòi hóa đơn, không vào "chưa rà soát".
- Chuông thủ quỹ chỉ đếm phiếu đã có Hiền duyệt; vai vật tư/kế toán có mục "đã chuyển xong"; bảng nhắc nhảy đúng phiếu P.KH; 3 chỗ `_zaloJump/chatRemindGo/chatOpenRef` thiếu `else` (phiếu P.KH bị đá về trang chủ).
- Khung sửa giữ công trình cũ không còn trong danh sách; bắt chọn công trường. Chọn phòng 3 giá trị (Kế toán / P.KH / Cả 2). Kế hoạch vật tư chặn khi chưa tải xong. Bỏ nút "Ghi vào Luân chuyển".
- Đối chiếu Sheet hằng ngày chỉ phiếu 60 ngày; "Đồng bộ lại" giãn 1,2 s; hộp chờ gửi lại ≤ 6 mục/lượt. Excel tháng: lần chuyển cũ không ghi tài khoản → để trống (không gán Tiền mặt); sắp xếp sổ quỹ tháng (lệnh `.sort` bị nuốt trong chú thích).
- Thông báo: vai vật tư không đẩy sang cả phòng; chat nhóm so theo kênh máy chủ; Telegram không cho vai vật tư gửi, chỉ phiếu mình thấy.
- Lặt vặt: toast "còn X tr" sai đơn vị; chạm tên trên tiêu đề mở nhầm màn đăng nhập; bộ đếm online dọn khi đăng xuất; chip "chưa rõ nguồn" cho lần chuyển cũ; tài khoản mặc định đang gánh lần chuyển không ghi TK thì không xoá được; TK đã ẩn vẫn chọn được khi trả nợ; hộp đề nghị xoá suy vai từ tên.
- Luật: `bankBalance` thêm vế email Dũng; `lenderName/rate/due/ts` khoản Cân đối đóng băng sau khi ghi (trừ Dũng); `deleteReq/ok/hien1` ≠ người đề nghị.
- Script chép: userRoles đã có bên PVA-379 giữ nguyên (vai/phòng/quyền D cấp riêng), chỉ thêm uid mới; in số phiếu tạo trong PVA-379 sẽ bị thay. Workflow ghim `firebase-tools@13`.
Chưa sửa / để D quyết: token Telegram ở `meta` mọi tài khoản đã duyệt đọc được (kế thừa Duyệt Chi); icon PWA 2 app giống nhau; `syncReconcileToSheet` gửi 1.740 id trong 1 URL (~25 KB, app Duyệt Chi vẫn làm vậy); 2 service worker cùng kênh `dung` → máy D nhận 2 lần.

## Thông báo đẩy
- Đi qua `push-queue` / `push-subs` của 379 (Cloud Function `processPushQueue`). Không dùng trạm `gbRelay`.
- Kênh: `dung`, `hien`, `thuquy`→`trang`, còn lại → `kt` / `kh` theo phòng (`_pushChanOfRole`, `_pushMapTargets`).
- **Người bấm không tự nhận thông báo** (D 22/11): `sendPushNotif` bỏ kênh của chính người bấm khỏi danh sách nhận.
- **`PUSH_TRIAL = true`**: giai đoạn dùng thử, chỉ gửi về máy Dũng NHỮNG GÌ VỐN PHẢI BÁO CHO DŨNG (người khác lập phiếu, nhắc tên…), tiêu đề có "[Thử]"; thao tác của chính Dũng không sinh thông báo nào. **Khi D nói "phát hành" → đổi thành `false`.**
- Hạn chế còn lại: Cloud Function chỉ coi người gửi là "đã duyệt" nếu `duyetchi/userRoles/<uid>/approved` = true. Người chỉ được duyệt ở `pva379` gửi được vào hàng đợi (luật đã mở), nhưng hàm xử lý theo hạng "chưa duyệt". Sau khi chuyển dữ liệu thì hết vướng, vì người dùng có ở cả 2 nhánh. Nếu muốn sửa tận gốc: sửa `functions/push379.js` rồi D deploy functions.

## Luật Firebase
- Nhánh `pva379` trong `database.rules.json`, gốc là nhánh `duyetchi` của `database-giabinh.rules.json`, đã đổi theo các mục ở trên. `push-subs` và `push-queue` chỉ **thêm** điều kiện cho người có vai ở `pva379`. Nhánh `duyetchi` không đổi.
- Đã thử trên emulator: 36/36 mục (gồm 9 mục hồi quy app Duyệt Chi).

## Kho ảnh / PDF
- Ghi thẳng Storage 379 như app Duyệt Chi, đường dẫn `duyetchi/<phiếu>/…`, PDF ở `duyetchi/pdf/…`.
- **Chưa kiểm được luật Storage** (không có trong repo). Nếu đính PDF báo lỗi thì do luật Storage chỉ cho ảnh, cần mở thêm `application/pdf`.

## Google Sheet
- Dùng Sheet **mới, riêng** cho PVA-379. D vào Cài đặt → Kết nối Google Sheets → sao chép mã Apps Script trong app → dán → triển khai → dán link vào app.
- Sheet "Cân đối" có thêm 2 cột Tài khoản, Công trình. Không dùng chung Sheet của app Duyệt Chi.

## Việc còn lại / khi chuyển hẳn
1. D dùng thử, rồi nói "phát hành": đổi `PUSH_TRIAL=false`, bump `APP_VERSION` + `version-pva379.txt` + `VERSION` trong `sw-pva379.js`.
2. ~~Chuyển dữ liệu từ app Duyệt Chi~~ — **BỎ (D chốt 25/11: sổ mới, không chép)**. Dữ liệu Gia Bình càng không đụng (project `so-quy-gia-binh` chạy riêng mãi, D chốt 19/11). Khi phát hành chỉ cần cho `app3.html` báo: phiếu mới lập ở PVA-379, phiếu cũ quyết toán nốt ở Duyệt Chi.
3. Kế toán: D cấp vai `ketoan` trong Cài đặt khi có người.

## Thử nghiệm
Bộ thử nằm ngoài repo (scratchpad phiên 19/11): emulator database + auth, Chromium bấm thử 6 tài khoản. Kết quả:
- luồng 1: 22/22 (lập phiếu → D → H → thủ quỹ chuyển từ 379·TP → thu có công trình → Cân đối → quyền xem);
- luồng 2: 10/10 (vay, trả nợ chờ H duyệt, chuyển nội bộ, đối chiếu NH, xoá khoản).
