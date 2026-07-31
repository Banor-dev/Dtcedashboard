const CACHE_NAME = 'dtce-sos-cache-v1';
const APP_SHELL = [
  './',
  './index.html',
  './dashboard.html',
  './freesound_community-loud-emergency-alarm-54635.mp3',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        const copy = response.clone();
        const shouldCache = event.request.url.startsWith(self.location.origin) ||
          event.request.url.startsWith('https://www.gstatic.com/firebasejs/');

        if (shouldCache && response.ok) {
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }

        return response;
      }).catch(() => {
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return caches.match('./dashboard.html');
      });
    })
  );
});
