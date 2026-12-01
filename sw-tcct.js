// Service worker tối giản cho app TC CT PVA 379 (tcct.html) — chỉ để cài lên điện thoại; không lưu đệm dữ liệu (luôn lấy bản mới từ mạng).
const VERSION = '20261201-tc11';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
