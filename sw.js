// Rafkuşu servis çalışanı: çevrimdışı açılış, taze fiyat, arka planda ucuzlama kontrolü
const SURUM='rk-113ba1b3',AYAR='rk-ayar',KABUK=['./','index.html','manifest.webmanifest','yazi/jersey-latin.woff2','yazi/jersey-latin-ext.woff2','yazi/figtree-latin.woff2','yazi/figtree-latin-ext.woff2','ikon/192.png','ikon/rozet.png','veri/yer.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(SURUM).then(c=>c.addAll(KABUK)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==SURUM&&x!==AYAR).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const agdan=async(q,anahtar)=>{const c=await caches.open(SURUM);try{const y=await fetch(q);if(y.ok)c.put(anahtar||q,y.clone());return y}catch(e){const y=await c.match(anahtar||q,{ignoreSearch:true});if(y)return y;throw e}};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(e.request.mode==='navigate')e.respondWith(agdan(e.request,u.pathname.endsWith('.html')?undefined:'./'));
 else if(u.pathname.includes('/veri/')&&!u.pathname.endsWith('yer.json'))e.respondWith(agdan(e.request));
 else e.respondWith(caches.match(e.request).then(y=>y||agdan(e.request)))});
const gun=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul'}).format(new Date());
async function bakFiyat(){const c=await caches.open(AYAR),y=await c.match('ayar.json');if(!y)return;const a=await y.json();if(!a.bildirim||!a.fav?.length||Notification.permission!=='granted')return;
 const[m,k]=await Promise.all(['veri/market.json','veri/marketler.json'].map(f=>fetch(f,{cache:'no-cache'}).then(r=>r.json()))),t=gun(),il=a.ilce||'',mk=new Map(k.items.map(x=>[x.s,x.i])),haber=[];
 for(const g of a.fav){let b=null;for(const r of m.items){if(r.g!==g||!(r.p>0&&r.q>0)||(r.f&&r.f>t)||(r.u?r.u<t:(Date.parse(t)-Date.parse(r.d))/864e5>10))continue;const i=mk.get(r.s);if(il&&i&&i.length&&!i.includes(il))continue;const v=r.p/r.q;if(!b||v<b.v)b={v,r}}
  if(!b)continue;const eski=a.gorulen?.[g],v=Math.round(b.v*100)/100;if(typeof eski==='number'&&eski-v>.005)haber.push(`${g} ${v.toLocaleString('tr-TR',{minimumFractionDigits:2})} TL/${b.r.un}, ${b.r.s} (önce ${eski.toLocaleString('tr-TR',{minimumFractionDigits:2})})`);(a.gorulen??={})[g]=v}
 await c.put('ayar.json',new Response(JSON.stringify(a)));
 if(haber.length)await self.registration.showNotification(haber.length>1?`Kuş ${haber.length} ucuz ürün buldu`:'Kuş ucuzunu buldu',{body:haber.slice(0,4).join('\n'),icon:'ikon/192.png',badge:'ikon/rozet.png',tag:'ucuzladi',lang:'tr'})}
self.addEventListener('periodicsync',e=>{if(e.tag==='fiyat')e.waitUntil(bakFiyat())});
self.addEventListener('message',e=>{if(e.data==='bak')e.waitUntil(bakFiyat())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./?t=fav')))});
