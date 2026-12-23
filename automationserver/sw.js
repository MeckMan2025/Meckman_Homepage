// Shows alerts the Jetson sends to this app (claude-remote: bin/webpush.py). No caching.
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data.json(); } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Automation Server', {
    body: d.body || '', icon: '/app-icon-512.png?v=jet'
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(clients.openWindow('/'));
});
