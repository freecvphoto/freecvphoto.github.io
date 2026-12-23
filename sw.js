const CACHE='fcp-v7';
const CORE=['./','index.html','mcq.html','cv.html','passport.html','bg.html','gov-jobs.html','results.html','style.css','common.js','pwa.js','manifest.webmanifest','icon-maskable-512.png','apple-touch-icon.png','icon-192.png','icon-512.png','favicon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  // Network-first for pages and app-critical files so a stale cached
  // manifest/script can never block install or updates.
  const fresh=e.request.mode==='navigate'||/\.(html|webmanifest|js|css)$/.test(url.pathname);
  if(fresh){
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):new Response('',{status:504,statusText:'Offline'})))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}return r;}).catch(()=>hit);
    return hit||net;
  }));
});
