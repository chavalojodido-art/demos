'use strict';
const CACHE = 'dental-home-cine-v4';
const SHELL = ['./', 'index.html', 'css/styles.css', 'js/app.js', 'manifest.json', 'assets/img/hero-desktop.webp', 'assets/img/hero-mobile.webp', 'assets/img/logo-blanco.png', 'assets/img/c-diente.webp', 'assets/img/c-cepillo.webp', 'assets/img/c-espejo.webp', 'assets/img/c-implante.webp', 'assets/img/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dental-home-cine-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('.mp4')) return;
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))); return; }
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return res; })));
});
