// Raise VERSION whenever you upload changed files.
const VERSION="p2027-v2";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("p2027-")&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Network first (so updates arrive), saved copy when offline or slow
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(VERSION);
    try{const r=await fetch(e.request,{cache:"no-cache",signal:AbortSignal.timeout(4000)});if(r.ok)await c.put(e.request,r.clone());return r}
    catch(err){return await c.match(e.request,{ignoreSearch:true})||(e.request.mode==="navigate"?await c.match("index.html"):Response.error())}
  })());
});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window"}).then(l=>l[0]?l[0].focus():self.clients.openWindow("./")))});
