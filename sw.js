const CACHE='camino-v1.1.1'
const files=['./','./index.html','./style.css','./story.js','./game.js','./world.js','./puzzles.js','./reading.js','./moments.js','./scenes.png','./dusk.png','./portraits.png','./manifest.webmanifest','./icon.png','./small.png']
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async jar=>{await jar.addAll(files);await self.skipWaiting()})))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('camino-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin)return
 const path=files.find(f=>new URL(f,self.registration.scope).pathname===u.pathname)
 if(path)e.respondWith(caches.open(CACHE).then(async jar=>(await jar.match(path))||fetch(e.request)))
})
