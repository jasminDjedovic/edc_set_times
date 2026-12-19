const prefix = 'edc-thailand-' + self.registration.scope + '-';
const version = prefix + '4';
const mapCache = 'edc-map-2026-' + self.registration.scope;
const files = [
  './', './index.html', './style.css', './lineup.js', './app.js', './map.js', './app.webmanifest',
  './assets/icon.png', './assets/icon-512.webp', './assets/night.webp', './assets/ubuntu-sans.woff2',
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    // Refresh unchanged filenames even when an earlier HTTP response is still fresh.
    await cache.addAll(files.map(path => new Request(path, {cache: 'reload'})));
    await self.skipWaiting();
  })());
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
  if (event.request.method !== 'GET') return;
  // Cache the map independently. A failed download must never block a schedule update.
  if (event.request.destination === 'image' &&
      url.href.startsWith('https://media.festiplannr.com/festivals/edc-thailand-2026/map/')) {
    event.respondWith((async () => {
      const cache = await caches.open(mapCache).catch(() => null);
      const saved = await cache?.match(event.request).catch(() => null);
      if (saved) return saved;
      const response = await fetch(event.request);
      // Cross-origin images are opaque. The image element checks decoding and evicts failures.
      if (cache && (response.ok || response.type === 'opaque')) {
        await cache.put(event.request, response.clone()).catch(() => {});
      }
      return response;
    })());
    return;
  }
  if (!url.href.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    return await cache.match(event.request, {ignoreSearch: true}) || fetch(event.request);
  })());
});
