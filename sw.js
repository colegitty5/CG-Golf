/* Pocket Range offline helper. Keep this file next to index.html. */
const CACHE = 'pocket-range';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.add('./')).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE && n.startsWith('pocket-range')).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate' || e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), saved = () => cache.match('./');
    const net = fetch(e.request).then(r => { if (r && r.ok) e.waitUntil(cache.put('./', r.clone())); return r; });
    // newest version when there is a signal, the saved one when there is not (or it is too slow)
    const slow = new Promise(res => setTimeout(res, 6000)).then(saved).then(r => r || net);
    try { const r = await Promise.race([net, slow]); return r && r.ok ? r : (await saved()) || r; } catch (q) { return (await saved()) || Response.error(); }
  })());
});
