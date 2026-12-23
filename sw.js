// Netz zuerst, Cache nur als Rückfall: Updates kommen sofort an, und ohne Empfang startet die letzte Version.
const CACHE = 'autodash-v1';
// Neuer Service Worker übernimmt sofort, statt zu warten, bis alle Fenster der App zu sind.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // no-cache: beim Server nachfragen (304 ist billig), statt GitHubs 10-Minuten-Zwischenspeicher zu nutzen.
  // Schlüssel ohne Query, damit auch der Spotify-Rücksprung (?code=…) die gecachte Seite findet.
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(u.pathname, copy))); }
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  const cached = () => caches.match(u.pathname);
  // Hängt das Netz (Tiefgarage), nach 3 s die letzte Version zeigen.
  const slow = new Promise(done => setTimeout(done, 3000)).then(cached).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(() => cached().then(r => r || Response.error())));
});
