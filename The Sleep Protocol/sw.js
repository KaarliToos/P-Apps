// Hors connexion : le réseau d'abord, la copie gardée ensuite. Changer VERSION à chaque version.
const VERSION='sleep-t3-26478cd3',FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sleep-t3-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 const own=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!own&&!font)return;
 const keep=x=>{if(!x.redirected&&(x.ok||(font&&x.type==='opaque'))){const c=x.clone();e.waitUntil(caches.open(VERSION).then(k=>k.put(r.mode==='navigate'?'./':r,c)))}return x};
 if(font){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(keep)));return}
 e.respondWith(fetch(r).then(keep).catch(()=>caches.match(r.mode==='navigate'?'./':r).then(m=>m||Response.error())))});
