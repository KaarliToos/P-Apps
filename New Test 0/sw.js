/* THE Protocol · New Test 0 — hors connexion (Lot 2, cycle 9)
   Réseau d'abord pour la page (toujours la dernière version), copie gardée pour l'ouvrir sans connexion. */
const C = 'nt0-v2';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.add(new Request('./', { cache: 'reload' }))).catch(() => { })); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put('./', cp)); return res; }).catch(() => caches.match('./', { ignoreSearch: true, ignoreVary: true })));
});
