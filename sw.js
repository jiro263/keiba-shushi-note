const CACHE_NAME = 'keiba-shushi-shell-v2';
const BASE_PATH = '/keiba-shushi-note/';
const APP_SHELL = [BASE_PATH, BASE_PATH + 'index.html', BASE_PATH + 'manifest.webmanifest', BASE_PATH + 'icons/icon-192.png', BASE_PATH + 'icons/icon-512.png', BASE_PATH + 'og-image.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('keiba-shushi-shell-') && key !== CACHE_NAME).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      if (response && response.ok) caches.open(CACHE_NAME).then(cache => cache.put(BASE_PATH + 'index.html', response.clone()));
      return response;
    }).catch(() => caches.match(BASE_PATH + 'index.html').then(cached => cached || Response.error())));
    return;
  }
  event.respondWith(caches.match(request).then(cached => {
    const network = fetch(request).then(response => {
      if (response && response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    });
    return cached || network;
  }));
});
