// Сгенерировано scripts/build-sw.mjs, не править руками
const CACHE = 'chuzhak-fba624a4f389';
const FILES = [
  "./",
  "assets/index-CgVUompv.js",
  "assets/index-DZJ0_eCy.css",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-32.png",
  "icons/icon-512.png",
  "icons/icon.svg",
  "index.html",
  "manifest.webmanifest",
  "privacy.html"
];
// Скрипт страницы грузится с crossorigin, а сервер может ответить Vary: Origin; без ignoreVary кэш бы его не узнал
const MATCH = { ignoreVary: true };

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('chuzhak-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    // Страницу сначала берём из сети, чтобы обновления приходили сразу, а без сети — из кэша
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('./', copy));
          return response;
        })
        .catch(() => caches.match('./', MATCH).then((hit) => hit || caches.match('index.html', MATCH))),
    );
    return;
  }
  // Файлы с хешем в имени не меняются: кэш, а если файла там нет — сеть
  event.respondWith(caches.match(request, MATCH).then((hit) => hit || fetch(request)));
});
