// Netz zuerst, Cache nur als Rückfall: Updates kommen sofort an, und ohne Empfang startet die letzte Version.
const CACHE = 'autodash-v1';
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Schlüssel ohne Query, damit auch der Spotify-Rücksprung (?code=…) die gecachte Seite findet.
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(u.pathname, copy))); }
    return r;
  }).catch(() => caches.match(u.pathname).then(r => r || Response.error())));
});
