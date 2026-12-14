const prefix = 'edc-thailand-' + self.registration.scope + '-';
const version = prefix + '2';
const files = [
  './', './index.html', './style.css', './lineup.js', './app.js', './app.webmanifest',
  './assets/icon.png', './assets/icon-512.webp', './assets/night.webp', './assets/ubuntu-sans.woff2',
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    return await cache.match(event.request, {ignoreSearch: true}) || fetch(event.request);
  })());
});
