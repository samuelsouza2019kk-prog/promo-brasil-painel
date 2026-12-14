// Service worker do Painel PROMO BRASIL — guarda a casca do app para
// abrir rápido e funcionar a tela mesmo com internet fraca. Os dados
// (configuração e status) sempre vêm da API do GitHub, nunca do cache.
var CACHE = "promo-brasil-painel-v1";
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
  if (url.hostname === "api.github.com") return; // dados sempre ao vivo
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
