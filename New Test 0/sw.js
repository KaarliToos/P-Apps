// Ouvre tout de suite depuis le cache, vérifie le réseau derrière, prévient s'il y a du nouveau.
const C = 'protocol-v35', CORE = ['./', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('protocol-') && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
async function refresh(req, old) {
  const r = await fetch(req, { cache: 'no-cache' });
  if (!r.ok || r.redirected) return r;
  const c = await caches.open(C), copy = r.clone();
  if (old && req.mode === 'navigate') {
    const [a, b] = await Promise.all([old.text(), r.clone().text()]);
    if (a !== b) for (const w of await self.clients.matchAll()) w.postMessage('maj');
  }
  await c.put(req.mode === 'navigate' ? './' : req, copy);
  return r;
}
self.addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(q.mode === 'navigate' ? './' : q);
    const net = refresh(q, hit && hit.clone());
    if (!hit) return net;
    e.waitUntil(net.catch(() => {}));
    return hit;
  })());
});
