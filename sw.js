/* حملة — عامل الخدمة: التطبيق يفتح ويشتغل من غير نت */
var CACHE = 'hamla-v2';
var ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.svg'];

self.addEventListener('install', function (ev) {
  ev.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (ev) {
  var req = ev.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  /* فتح التطبيق بيتخزن مرة واحدة، من غير ما يتكرر مع كل لينك */
  var isNav = req.mode === 'navigate';
  var key = isNav ? './index.html' : req;
  ev.respondWith(caches.match(key).then(function (hit) {
    if (hit) {
      if (!isNav) {
        fetch(req).then(function (res) {
          if (res && res.ok) caches.open(CACHE).then(function (c) { c.put(key, res.clone()); });
        }).catch(function () {});
      }
      return hit;
    }
    return fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(key, copy); });
      }
      return res;
    }).catch(function () { return caches.match('./index.html'); });
  }));
});
