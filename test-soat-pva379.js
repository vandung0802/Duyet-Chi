// Thử bộ soát hằng ngày (scripts/soat-hang-ngay-pva379.js) bằng số liệu BỊA: sổ đúng thì im, mỗi lỗi cài vào phải bị bắt đúng nhóm.
//   node test-soat-pva379.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const { napApp, soat, soSanh } = require('./scripts/soat-hang-ngay-pva379.js');
const { c, loi } = napApp(fs.readFileSync(path.join(__dirname, 'pva-379.html'), 'utf8'));
assert.deepStrictEqual(loi, [], 'mã app phải chạy được ngoài trình duyệt');

const T = Date.UTC(2027, 0, 2, 5), N = 864e5, ban = o => JSON.parse(JSON.stringify(o));
const phieu = (o) => ({ amount: 100, amountUnit: 'dong', desc: 'Mua cát', person: 'A', site: 'CT1', createdByUid: 'u1', costType: 'vattu', ts: T - 3 * N, status: 'transferred',
  approvedH: T - 2 * N, approvedHAmount: 100, approvedHHistory: [{ amount: 100, ts: T - 2 * N }], transfers: [{ amount: 100, ts: T - N, acct: 'a' }], ...o });
const dung = { meta: { accounts: { a: { name: 'MSB', group: 'CT 379', order: 1, open: 1000 }, b: { name: 'MB', group: 'CT 379', order: 2 } } },
  cashflow: { l1: { type: 'loan', amount: 500, acct: 'a', date: '2027-01-01', desc: 'Vay', lender: 'nh', ts: T - 2 * N }, r1: { type: 'repay', amount: 110, principal: 100, interest: 10, loanId: 'l1', acct: 'a', date: '2027-01-02', desc: 'Trả', ts: T - N },
    x1: { type: 'xfer', amount: 200, from: 'a', to: 'b', date: '2027-01-02', desc: 'Nộp', ts: T - N }, i1: { type: 'in', amount: 300, src: 'cdt', site: 'CT1', acct: 'b', date: '2027-01-02', desc: 'Thu', ts: T - N } },
  proposals: { p1: phieu({}) }, khProposals: {}, trash: {} };
assert.deepStrictEqual(soat(c, dung, T), [], 'sổ đúng không được báo gì');
assert.deepStrictEqual(soSanh(dung, dung), []);

let n = 0;
const bat = (nhom, sua, ham) => { const d = ban(dung); sua(d); const L = ham ? ham(d) : soat(c, d, T); assert(L.some(x => x.n.startsWith(nhom)), 'không bắt được: ' + nhom + ' — ra ' + JSON.stringify(L.map(x => x.n))); n++; };
bat('Tài khoản âm', d => { d.cashflow.x1.amount = 5000; });
bat('Khoản sổ quỹ giống hệt nhau', d => { d.cashflow.x2 = { ...d.cashflow.x1, ts: T }; });
bat('Hai khoản giống hệt nhau ghi cách nhau chưa tới 1 phút', d => { d.cashflow.x2 = { ...d.cashflow.x1, ts: T - N + 3000 }; });
bat('Khoản ghi vào tài khoản không có', d => { d.cashflow.i1.acct = 'mat'; });
bat('Trả nợ: gốc + lãi', d => { d.cashflow.r1.amount = 999; });
bat('Trả nợ không còn khoản vay', d => { delete d.cashflow.l1; });
bat('Trả gốc nhiều hơn', d => { Object.assign(d.cashflow.r1, { principal: 600, amount: 610 }); });
bat('Ký quỹ lấy về nhiều hơn', d => { d.cashflow.k = { type: 'dep', amount: 50, acct: 'a', date: '2027-01-02', ts: T, returned: [{ amount: 60, date: '2027-01-02', ts: T }] }; });
bat('Phiếu bị từ chối sau khi', d => { d.proposals.p1.status = 'rejected'; });
bat('Chuyển tiền khi GĐ chưa duyệt', d => { delete d.proposals.p1.approvedHHistory; d.proposals.p1.approvedHAmount = 0; });
bat('Chuyển nhiều hơn số GĐ duyệt', d => { d.proposals.p1.transfers[0].amount = 150; });
bat('Duyệt nhiều hơn số đề xuất', d => { d.proposals.p1.amount = 80; });
bat('Phiếu báo "đã chuyển" mà còn thiếu', d => { d.proposals.p1.transfers[0].amount = 40; });
bat('Đã chuyển đủ mà phiếu chưa đóng', d => { d.proposals.p1.status = 'approved'; });
bat('Một phiếu chuyển 2 lần', d => { const p = d.proposals.p1; p.transfers = [{ amount: 50, ts: T - N, acct: 'a' }, { amount: 50, ts: T - N + 1000, acct: 'a' }]; });
bat('Lần chuyển không rõ tài khoản', d => { delete d.proposals.p1.transfers[0].acct; });
bat('Giải ngân từ khoản vay không còn', d => { d.proposals.p1.transfers[0].loanId = 'mat'; });
bat('Ký quỹ đã chuyển mà thiếu', d => { d.proposals.p1.costType = 'kyquy'; });
bat('Phiếu có lịch sử hỏng', d => { d.proposals.p1.transfers = { 1: { amount: 100, ts: T, acct: 'a' } }; });
bat('Hai phiếu giống nhau', d => { d.proposals.p1.payAcctNo = '123'; d.proposals.p2 = ban(d.proposals.p1); });
bat('Chờ duyệt quá', d => { d.proposals.p2 = { ...phieu({ ts: T - 20 * N, status: 'pending' }), approvedH: undefined, approvedHAmount: 0, approvedHHistory: undefined, transfers: undefined }; });
bat('Duyệt rồi chưa chuyển hết', d => { Object.assign(d.proposals.p1, { status: 'approved', transfers: [], approvedHHistory: [{ amount: 100, ts: T - 20 * N }] }); });
bat('Mất khỏi sổ', d => { delete d.proposals.p1; }, d => soSanh(d, dung));
bat('Khoản sổ quỹ bị đổi số tiền', d => { d.cashflow.i1.amount = 1; }, d => soSanh(d, dung));
bat('Lần chuyển cũ bị đổi', d => { d.proposals.p1.transfers[0].amount = 1; }, d => soSanh(d, dung));
bat('Số GĐ đã duyệt bị đổi', d => { d.proposals.p1.approvedHHistory[0].amount = 1; }, d => soSanh(d, dung));
{ const d = ban(dung); delete d.proposals.p1; d.trash = { proposals: { p1: { rec: {} } } }; assert.deepStrictEqual(soSanh(d, dung), [], 'xoá qua Thùng rác không phải lỗi'); }
{ const d = ban(dung); Object.assign(d.proposals.p1, { status: 'approved', approvedDHistory: [{ amount: 100, ts: T }] }); assert.deepStrictEqual(soat(c, d, T), [], 'CT duyệt sau khi chuyển: không báo'); }
console.log('OK — sổ đúng thì im, bắt đủ ' + n + ' loại lỗi cài vào');
