const C='msk-spotter-v5';
const SCOPE='/msk-spotter/';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys();
  const old=ks.filter(k=>k!==C);
  await Promise.all(old.map(k=>caches.delete(k)));
  await self.clients.claim();
  if(old.length){
    const cs=await self.clients.matchAll({type:'window'});
    for(const c of cs){ try{ c.navigate(c.url); }catch(_){} }
  }
})())});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin||!u.pathname.startsWith(SCOPE))return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{
      if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('./index.html',cp))}
      return r;
    }).catch(()=>caches.match('./index.html').then(h=>h||new Response('offline',{status:503,headers:{'Content-Type':'text/plain'}}))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
    if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}
    return r;
  })));
});
