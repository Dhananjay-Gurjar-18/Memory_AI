/* Memory App — Service Worker v16 */
const CACHE = 'memory-v16';
const ASSETS = [
  './',
  './index.html',
  './auth.html',
  './styles.css',
  './app.js',
  './auth/supabase-config.js',
  './auth/supabase-session.js',
  './auth/supabase-auth.js',
  './assets/images/favicon.jpg',
  './assets/images/splash_bg.jpg',
  './assets/images/home_botanical.jpg',
  './manifest.json',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) {
    return;
  }
  if (self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1') {
    return;
  }
  const reqUrl = new URL(e.request.url);
  if (reqUrl.searchParams.has('code') || reqUrl.searchParams.has('token_hash') || reqUrl.searchParams.has('error')) {
    return;
  }
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(cached => cached || caches.match('./index.html')))
  );
});
