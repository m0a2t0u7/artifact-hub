const key='mono-clock-1'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','clock.js','manifest.webmanifest','icon180.png','icon192.png','icon512.png'])))
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(fetch(e.request).catch(async()=>{const c=await caches.open(key);return await c.match(e.request,{ignoreSearch:true})||Response.error()}))
}
