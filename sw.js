// Service worker do Painel PROMO BRASIL — guarda a casca do app para
// abrir rápido e funcionar a tela mesmo com internet fraca. Os dados
// (configuração e status) e o envio das alterações nunca passam pelo
// cache: leitura e envio são sempre ao vivo.
var CACHE = "promo-brasil-painel-v2";
var SHELL = ["../", "../index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(SHELL); }).catch(function () {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  var url = new URL(event.request.url);
  // dados e envio sempre ao vivo, nunca em cache
  if (url.hostname === "raw.githubusercontent.com" || url.hostname === "docs.google.com") return;
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(function () { return caches.match("../index.html"); })
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then(function (hit) { return hit || fetch(event.request); })
  );
});
