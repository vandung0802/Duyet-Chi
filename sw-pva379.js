const VERSION = '20261211-pv150';
// v136: số trên biểu tượng app = số món mới chờ mình do app đặt (SET_BADGE); app đóng mà có thông báo đẩy thì cộng thêm 1
async function _bGet(){ try{ const c=await caches.open('pv-badge'); const r=await c.match('n'); return r ? (parseInt(await r.text())||0) : 0; }catch(e){ return 0; } }
async function _bPut(n){ try{ const c=await caches.open('pv-badge'); await c.put('n', new Response(String(n))); }catch(e){} }
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim().then(() => {
    return self.clients.matchAll({ type: 'window' }).then(all => {
      all.forEach(c => c.postMessage('SW_RELOAD'));
    });
  }));
});

self.addEventListener('push', function(event) {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch(e) {}
  const title = data.title || 'PVA-379';
  const body = data.body || '';
  event.waitUntil((async () => {
    const count = (await _bGet()) + 1;
    await _bPut(count);
    try { if (navigator.setAppBadge) await navigator.setAppBadge(count); } catch(e) {}
    await self.registration.showNotification(title, {
      body: body,
      icon: 'https://vandung0802.github.io/Duyet-Chi/icon-pva379-192.png',
      badge: 'https://vandung0802.github.io/Duyet-Chi/icon-pva379-192.png',
      data: { url: 'https://vandung0802.github.io/Duyet-Chi/pva-379.html' }
    });
  })());
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url)
    || 'https://vandung0802.github.io/Duyet-Chi/pva-379.html';
  event.waitUntil((async () => {
    // v136: không tự trừ số — mở app sẽ đặt lại đúng số món mới chờ mình
    // Thử focus window đang mở, nếu không có thì mở mới
    const allClients = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    // Phải khớp ĐÚNG pva-379.html: cả 2 app cùng nằm trong /Duyet-Chi/ nên nếu chỉ
    // khớp thư mục thì bấm thông báo Sổ Quỹ sẽ nhảy nhầm vào app 379 đang mở.
    const dcClient = allClients.find(c => c.url.includes('/Duyet-Chi/pva-379.html'));
    if (dcClient) { await dcClient.focus(); }
    else { await clients.openWindow(targetUrl); }
  })());
});

self.addEventListener('message', function(event) {
  if (event.data === 'CLEAR_BADGE') {
    if (navigator.clearAppBadge) navigator.clearAppBadge();
    _bPut(0);
    // Đóng hết notification đang hiện
    self.registration.getNotifications().then(notifs => notifs.forEach(n => n.close()));
  }
  if (event.data === 'SW_RELOAD') return; // handled in app
  if (event.data && event.data.type === 'SET_BADGE') {
    const n = event.data.count || 0;
    _bPut(n);
    if (n > 0) { if (navigator.setAppBadge) navigator.setAppBadge(n); }
    else { if (navigator.clearAppBadge) navigator.clearAppBadge(); }
  }
});
