/* Cinq sur cinq : service worker.
   Réseau d'abord (une mise à jour du jeu arrive tout de suite) ; sans réseau, la dernière version vue est servie.
   Seules les requêtes GET vers le site lui-même passent par ici : les comptes et la progression (Firebase) ne sont jamais mis en cache. */
const CACHE='cinq-sur-cinq-v1';
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','manifest.json','icon-192.png'])).catch(()=>{})); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin) return;
  e.respondWith(fetch(r).then(rep=>{ if(rep.ok){ const copie=rep.clone(); caches.open(CACHE).then(c=>c.put(r,copie)); } return rep; })
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./'):Response.error())))); });
