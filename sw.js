/* Service worker do Painel Labs. Muda VERSAO quando mudar arquivos do app (não precisa mudar para trocar só data.json). */
var VERSAO = "painel-v1";
var SHELL = ["./", "index.html", "css/style.css", "js/app.js", "js/charts.js", "js/vault.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/mark.svg", "icons/favicon-32.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSAO; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  var dados = /data\.json$|money\.enc\.json$/.test(url.pathname);
  if (dados) {
    e.respondWith(fetch(req, { cache: "no-store" }).then(function (r) {
      var cp = r.clone(); caches.open(VERSAO).then(function (c) { c.put(req, cp); }); return r;
    }).catch(function () { return caches.match(req); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (r) {
      if (r && r.ok) { var cp = r.clone(); caches.open(VERSAO).then(function (c) { c.put(req, cp); }); }
      return r;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
