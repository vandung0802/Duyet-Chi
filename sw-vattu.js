// Service worker tối giản cho app Vật tư PVA 379 (vattu.html) — chỉ để cài lên điện thoại; không lưu đệm dữ liệu (luôn lấy bản mới từ mạng).
const VERSION = '20261228-vt1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
