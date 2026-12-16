// Offline support for the 5 Senses Reset. The page is checked online first (so updates arrive), with the saved copy as backup.
// Voice clips have the content in their name, so a saved clip never goes stale.
const V='0d5c7f0e01', PAGE='nnc-reset-page-'+V, CLIPS='nnc-reset-clips';
self.addEventListener('install',e=>{ e.waitUntil(caches.open(PAGE).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png'])).catch(()=>{})); self.skipWaiting(); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('nnc-reset-page-')&&k!==PAGE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ const r=e.request; if(r.method!=='GET') return; const u=new URL(r.url); if(u.origin!==location.origin) return;
  if(u.pathname.includes('/clips/')){ e.respondWith(caches.open(CLIPS).then(async c=>{ const hit=await c.match(r); if(hit) return hit; const res=await fetch(r); if(res.ok) c.put(r,res.clone()); return res; })); return; }
  if(r.mode==='navigate'){ e.respondWith((async()=>{ const c=await caches.open(PAGE);
    try{ const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),4000); const res=await fetch(r.url,{signal:ctl.signal,credentials:'same-origin'}); clearTimeout(t); if(res.ok) c.put('./',res.clone()); return res; }
    catch(err){ return (await c.match('./'))||Response.error(); } })()); return; }
  e.respondWith(caches.open(PAGE).then(async c=>(await c.match(r))||fetch(r)));
});
