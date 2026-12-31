/* newest version when online, last saved version when offline */
const C='everkeep-36',F=['./','index.html','style.css','home.css','hand.woff2','intro.js','orb.png','core.js','icons.js','glass.js','toggle.js','morph.js','video.js','pics.js','detail.js','calendar.js','profile.js','account.js','sheet.js','hang.js','app.js','real.js','photo.js','home.js','share.js','touch.js','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('everkeep-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),own=u.origin===location.origin;if(e.request.method!=='GET'||!own&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
 const net=()=>fetch(e.request,own?{cache:'no-cache'}:{}).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(own?u.origin+u.pathname:e.request,k)))}return r});
 e.respondWith(own?net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())):caches.match(e.request).then(r=>r||net()))});
