'use strict';

const scope = new URL(self.registration.scope);
const cachePrefix = 'dental-home-demo-' + scope.pathname + ':';
const cacheName = cachePrefix + 'v2';
const shell = [
  'index.html', 'css/styles.css', 'js/app.js', 'manifest.json',
  'assets/img/logo.png', 'assets/img/logo-blanco.png',
  'assets/img/icon-192.png', 'assets/img/icon-512.png', 'assets/img/apple-touch-icon.png',
  'assets/img/hero-clinica.webp', 'assets/img/sonrisa-ortodoncia.webp',
  'assets/img/poster-recorrido.webp', 'assets/img/poster-testimonio.webp'
].map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(cachePrefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

async function networkFirst(request) {
  const cache = await caches.open(cacheName);
  const index = new URL('index.html', scope);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(index, response.clone());
    return response;
  } catch {
    return (await cache.match(index)) || Response.error();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range') || !request.url.startsWith(scope.href)) return;
  const path = new URL(request.url).pathname.slice(scope.pathname.length);
  if (path === '' || path === 'index.html') {
    event.respondWith(networkFirst(request));
  } else if (/^(?:css\/|js\/|assets\/img\/|manifest\.json$)/.test(path)) {
    event.respondWith(cacheFirst(request));
  }
});
