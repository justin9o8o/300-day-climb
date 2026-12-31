// Works offline: fresh files when online, the saved copy otherwise.
const NAME='climb300-v1',FILES=['./','store.js','manifest.webmanifest','fredoka.woff2','nunito.woff2','icon-180.png','icon-192.png','icon-512.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('climb300-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(NAME),old=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!old)return net;
    net.catch(()=>{});
    return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),1500))])})())});
