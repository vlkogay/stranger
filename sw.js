// Сгенерировано scripts/build-sw.mjs, не править руками
const CACHE = 'chuzhak-19c4a824d1ff';
const FILES = [
  "./",
  "assets/index-Bz3CHErX.css",
  "assets/index-CJj-BQid.js",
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
      // Мимо HTTP-кэша браузера (2.44.47): иначе после выкладки в новый кэш могла попасть прежняя страница,
      // которая просит файлы прежней сборки, а их уже нет ни в кэше, ни на сервере
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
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
    // Страницу сначала берём из сети, чтобы обновления приходили сразу, а без сети — из кэша этой же сборки.
    // Ответ сети в кэш не кладём (2.44.47): раньше туда как страница игры попадало всё подряд — политика
    // конфиденциальности, ошибка 404, страница новой сборки без её файлов, — и без сети игра не запускалась
    event.respondWith(
      fetch(request).catch(() =>
        caches
          .match(request, MATCH)
          .then((hit) => hit || caches.match('./', MATCH))
          .then((hit) => hit || caches.match('index.html', MATCH)),
      ),
    );
    return;
  }
  // Файлы с хешем в имени не меняются: кэш, а если файла там нет — сеть
  event.respondWith(caches.match(request, MATCH).then((hit) => hit || fetch(request)));
});
