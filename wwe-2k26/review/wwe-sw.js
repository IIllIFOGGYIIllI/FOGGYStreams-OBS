const cacheName="ringside-shell-v5-review-1";
const shell=["./","scenes.js","index.html","desk.js","arena.js","production.js","obs-sync.js","roster-generated.js","roster.js","tv.js","remote.js","arena.css","production.css","tv.css","desk.css","ringside-mark.svg","ringside-logo-master.svg","studio.html","studio.js","studio.css","rehearsal.html","manifest.webmanifest"];
self.addEventListener("install",event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell))));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("ringside-shell-")&&key!==cacheName).map(key=>caches.delete(key))))));
self.addEventListener("fetch",event=>{
 const url=new URL(event.request.url),base=new URL(self.registration.scope);
 if(event.request.method!=="GET"||url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return;
 const name=url.pathname.slice(base.pathname.length)||"./";
 if(!shell.includes(name))return;
 event.respondWith(fetch(event.request).catch(async()=>await (await caches.open(cacheName)).match(new URL(name,base))||Response.error()));
});
