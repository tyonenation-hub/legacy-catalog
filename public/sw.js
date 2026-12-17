// Cache público de imágenes y recursos estáticos. No almacenar API ni autenticación.
const CACHE='legacy-assets-v2';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('legacy-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET')return;
 const publicImage=r.destination==='image'&&(u.origin===self.location.origin||u.pathname.includes('/storage/v1/object/public/catalog-products/'));
 const localAsset=u.origin===self.location.origin&&u.pathname.includes('/assets/');
 if(!publicImage&&!localAsset)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r);if(hit)return hit;const response=await fetch(r);if(response.ok||response.type==='opaque'){try{await c.put(r,response.clone());const keys=await c.keys();for(const k of keys.slice(0,Math.max(0,keys.length-180)))await c.delete(k)}catch{}}return response})());
});
