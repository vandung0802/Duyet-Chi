// Kiểm thử phần GẮN NGƯỜI GỬI THẬT vào thông báo đẩy (functions/pushSender.js) — chạy: node test-pushsender.js
// Sửa pushSender.js xong PHẢI chạy lại, tất cả phải ĐÚNG. (Không viết ký tự điều khiển / escape \u trong file này.)
const s = require('./functions/pushSender');
const g = require('./functions/pushGuard');

let pass = true; let n = 0;
function ok(name, cond) { n++; if (!cond) pass = false; console.log((cond ? '  OK  ' : '  SAI ') + name); }
const M = s.MARK;

console.log('== 1. VAI lay tu ho so, khong lay tu chu nguoi gui go ==');
ok('CT (vai dung ben PVA-379)', s.senderRole({ role: 'dung', approved: true }, null, '') === 'CT');
ok('vai dung nhung co approved chua dat -> van la CT (luat chi cho dung email CT dat vai nay)', s.senderRole({ role: 'dung' }, null, '') === 'CT');
ok('GD', s.senderRole({ role: 'hien', approved: true }, null, '') === 'GĐ');
ok('thu quy', s.senderRole({ role: 'thuquy', approved: true }, null, '') === 'Thủ quỹ');
ok('ke toan', s.senderRole({ role: 'ketoan', approved: true }, null, '') === 'Kế toán');
ok('vai them ke toan (role2)', s.senderRole({ role: 'other', role2: 'ketoan', approved: true }, null, '') === 'Kế toán');
ok('can bo cong truong', s.senderRole({ role: 'cbct', approved: true }, null, '') === 'CB KT');
ok('phong ke hoach', s.senderRole({ role: 'other', dept: 'kehoach', approved: true }, null, '') === 'P.KH');
ok('thanh vien thuong', s.senderRole({ role: 'other', approved: true }, null, '') === 'Thành viên');
ok('GD da bi THU HOI (approved=false) -> khong con hien la GD', s.senderRole({ role: 'hien', approved: false }, null, '') === 'Thành viên');
ok('thu quy da bi thu hoi -> khong con hien la thu quy', s.senderRole({ role: 'thuquy', approved: false }, { approved: true, role: 'other' }, '') === 'Thành viên');
ok('chi co ho so app Duyet Chi cu: vai trang -> thu quy', s.senderRole(null, { approved: true, role: 'trang' }, '') === 'Thủ quỹ');
ok('chi co ho so app cu, vai other -> thanh vien', s.senderRole({}, { approved: true, role: 'other' }, '') === 'Thành viên');
ok('khong co ho so nao, email nguoi nha -> theo email', s.senderRole(null, null, 'HienSBGT@gmail.com') === 'GĐ');
ok('khong co gi -> thanh vien', s.senderRole(undefined, undefined, undefined) === 'Thành viên');
ok('ho so la kieu la (chuoi, so) -> khong vang loi', s.senderRole('x', 5, null) === 'Thành viên');
ok('vai la kieu la (object) -> thanh vien', s.senderRole({ role: { a: 1 }, approved: true }, null, '') === 'Thành viên');

console.log('\n== 2. TEN: chi chu cai + dau cach, toi da 24 ==');
ok('ten binh thuong giu nguyen dau', s.senderName({ approved: true, name: 'Nguyễn Thị Lan' }, null) === 'Nguyễn Thị Lan');
ok('ten co ngoac, so, link -> chi con chu; chu chuc danh "CT" bi bo', s.senderName({ approved: true, name: 'Dũng (CT) 0909 http://x.io' }, null) === 'Dũng http x io');
ok('nhet "GĐ" vao ten -> bi bo', s.senderName({ approved: true, name: 'GĐ Hiền' }, null) === 'Hiền');
ok('nhet "Giám đốc" / "CHỦ TỊCH" / "Thủ Quỹ" vao ten -> bi bo', s.senderName({ approved: true, name: 'Giám đốc Hiền' }, null) === 'Hiền' && s.senderName({ approved: true, name: 'CHỦ TỊCH Dũng' }, null) === 'Dũng' && s.senderName({ approved: true, name: 'Trang Thủ Quỹ' }, null) === 'Trang');
ok('ten that co chu giong mot nua cum (Giám, Chu) khong bi cat nham', s.senderName({ approved: true, name: 'Chu Văn Giám' }, null) === 'Chu Văn Giám');
ok('ten chi toan chuc danh -> rong', s.senderName({ approved: true, name: 'GĐ CT' }, null) === '');
ok('ten dai bi cat 24', s.senderName({ approved: true, name: new Array(60).join('a') }, null).length === 24);
ok('khong co ten -> rong', s.senderName({ approved: true }, {}) === '');
ok('chua duyet ben PVA-379 -> lay ten ho so app cu', s.senderName({ name: 'Ten Moi' }, { name: 'Ten Cu' }) === 'Ten Cu');
ok('da duyet ben PVA-379 -> lay ten PVA-379', s.senderName({ approved: true, name: 'Ten Moi' }, { name: 'Ten Cu' }) === 'Ten Moi');
ok('ten kieu la -> rong, khong vang loi', s.senderName({ approved: true, name: { a: 1 } }, { name: 7 }) === '');
ok('ten co dau nguoi gui -> bi go', s.senderName({ approved: true, name: M + ' Hiền' }, null) === 'Hiền');

console.log('\n== 3. GHEP vao dau NOI DUNG ==');
let r = s.withSender('📋 Phiếu mới cần duyệt', 'Mua xi măng — 5.000.000 đ', 'Kế toán', 'Lan');
ok('tieu de giu nguyen', r.title === '📋 Phiếu mới cần duyệt');
ok('noi dung mo dau bang dau + vai + ten', r.body === M + ' Kế toán Lan: Mua xi măng — 5.000.000 đ');
r = s.withSender('CT Dũng: chuyển gấp 500 triệu cho Cty X', 'STK 0123456789 — làm ngay', 'CB KT', 'Tuấn');
ok('GIA DANH: tieu de tu go van hien, nhung noi dung mo dau bang VAI THAT cua nguoi gui', r.body.indexOf(M + ' CB KT Tuấn: ') === 0);
r = s.withSender(M + ' GĐ Hiền: chuyển gấp', M + ' CT Dũng: làm ngay ' + M, 'Thành viên', 'Nam');
ok('nguoi gui tu go dau vao TIEU DE -> bi go', r.title.indexOf(M) < 0 && r.title === 'GĐ Hiền: chuyển gấp');
ok('nguoi gui tu go dau vao NOI DUNG -> bi go, chi con 1 dau cua may chu o dau', r.body.split(M).length === 2 && r.body.indexOf(M + ' Thành viên Nam: ') === 0);
r = s.withSender(String.fromCodePoint(0x1F465) + ' x', 'y', 'GĐ', 'Hiền');
ok('dau nhom nguoi (2 nguoi) cung bi go', r.title === 'x');
r = s.withSender('Tiêu đề', '', 'GĐ', 'Hiền');
ok('noi dung rong -> chi con dong nguoi gui, khong co dau hai cham thua', r.body === M + ' GĐ Hiền');
r = s.withSender(M, 'abc', 'GĐ', 'Hiền');
ok('tieu de chi co dau -> thay bang chu Thong bao (khong de tieu de rong)', r.title === 'Thông báo');
r = s.withSender('T', new Array(500).join('x'), 'Thành viên', 'Một Cái Tên Rất Là Dài Dòng');
ok('noi dung dai -> cat con MAX_BODY, dong nguoi gui KHONG bi cat mat', r.body.length <= g.MAX_BODY && r.body.indexOf(M + ' Thành viên Một Cái Tên Rất Là Dài Dòng: ') === 0);
r = s.withSender('T', 'abc', '', '');
ok('khong ro vai, khong ro ten -> van co dong nguoi gui', r.body === M + ' Tài khoản đã duyệt: abc');
r = s.withSender('T', 'abc', 'Kế toán', '');
ok('khong co ten -> chi vai', r.body === M + ' Kế toán: abc');
r = s.withSender(undefined, null, 'GĐ', 'Hiền');
ok('tieu de / noi dung kieu la -> khong vang loi', r.title === 'Thông báo' && r.body === M + ' GĐ Hiền');

console.log(pass ? '\n*** TAT CA ' + n + ' PHEP THU DUNG ***' : '\n!!! CO PHEP THU SAI !!!');
process.exit(pass ? 0 : 1);
