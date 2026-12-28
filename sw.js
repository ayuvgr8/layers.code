/* Layers service worker — offline bonus, never a stale-app risk.
   HTML/JS/CSS: network-first (fresh after every deploy, cache only as
   offline fallback). Icons/images: cache-first. Versioned caches are
   cleaned on activate. */
var VERSION = "layers-v20261229f";
var SHELL = ["./", "index.html", "styles.css", "app.js", "data.js", "content.js",
  "manifest.webmanifest", "icon.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
      return Promise.all(SHELL.map(function (u) {
        return fetch(u, { cache: "no-store" }).then(function (r) { if (r.ok) return c.put(u, r); });
      }));
    })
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
  /* network-first for documents and code: a deploy is never masked.
     NOTE: fetch(navigateRequest, {cache}) throws in browsers, which used to
     drop us into the stale-cache fallback on plain reload — fetch by URL. */
  e.respondWith(fetch(url.href, { cache: "no-store", credentials: "same-origin" }).then(function (res) {
    if (res.ok) {
      var copy = res.clone();
      caches.open(VERSION).then(function (c) { c.put(req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true })
      .then(function (hit) { return hit || caches.match("index.html"); });
  }));
});
