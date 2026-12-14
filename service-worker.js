const CACHE_NAME = 'pwa-note-v4';
const ASSETS = [
  './', './index.html', './style.css', './app.js', './manifest.json',
  './icon.png', './icon-512.png', './function.wasm'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const old = keys.filter(k => k.startsWith('pwa-note-') && k !== CACHE_NAME);
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(event.request)) || fetch(event.request);
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'version') event.source.postMessage(CACHE_NAME);
});
