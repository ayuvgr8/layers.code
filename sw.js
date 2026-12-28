/* Layers service worker — offline bonus, never a stale-app risk.
   HTML/JS/CSS: network-first (fresh after every deploy, cache only as
   offline fallback). Icons/images: cache-first. Versioned caches are
   cleaned on activate. */
var VERSION = "layers-v20261229e";
var SHELL = ["./", "index.html", "styles.css", "app.js", "data.js", "content.js",
  "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* CDN libs: straight to network */
  var isIcon = /\.(svg|png|jpg|jpeg|webp|ico)$/.test(url.pathname);
  if (isIcon) {
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
        return res;
      });
    }));
    return;
  }
  /* network-first for documents and code: a deploy is never masked */
  e.respondWith(fetch(req, { cache: "no-store" }).then(function (res) {
    var copy = res.clone();
    caches.open(VERSION).then(function (c) { c.put(req, copy); });
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true })
      .then(function (hit) { return hit || caches.match("index.html"); });
  }));
});
