const CACHE='rere-office-v1';
const FILES=['./','index.html','style.css','script.js','kantor.webp','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
/* ambil versi terbaru dulu, pakai simpanan kalau offline */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok){const salinan=r.clone();caches.open(CACHE).then(c=>c.put(e.request,salinan))}
    return r;
  }).catch(()=>caches.match(e.request)));
});
