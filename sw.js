const V='cementspeak-v3', PAGE='./CementSpeak-Offline.html';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.allSettled([PAGE,'./manifest.json','./icon-192.png','./icon-512.png'].map(u=>c.add(new Request(u,{cache:'reload'}))))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cementspeak-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
const net=(req,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej('timeout'),ms);fetch(req).then(r=>{clearTimeout(t);res(r)},err=>{clearTimeout(t);rej(err)})});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||!r.url.startsWith(self.location.origin)) return;
  const opt={ignoreVary:true,ignoreSearch:true};
  e.respondWith(net(r,r.mode==='navigate'?3500:8000).then(resp=>{
    if(resp&&resp.status===200){const cp=resp.clone();caches.open(V).then(c=>c.put(r,cp)).catch(()=>{});}
    return resp;
  }).catch(()=>caches.match(r,opt).then(m=>m||(r.mode==='navigate'?caches.match(PAGE,opt):Response.error()))));
});
