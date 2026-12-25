/* real pictures for saved things: your own photo first, then the video's own thumbnail, then a drawing.
   thumbnails are asked for from the video's own site and kept on this device, so they show offline too */
const PICS={m:new Map,busy:new Set,bad:new Map,db:null,
open(){return this.db??=new Promise((ok,no)=>{const r=indexedDB.open('everkeep-pics',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})},
async load(){if(!EMBED)return;try{const s=(await this.open()).transaction('p').objectStore('p'),g=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no()}),[k,v]=await Promise.all([g(s.getAllKeys()),g(s.getAll())]);const used=new Set([...own,...samples].map(i=>i.url));k.forEach((u,n)=>{if(used.has(u)){this.m.set(u,v[n]);this.show(u)}else this.keep(u)});this.orb()}catch{}this.scan();addEventListener('online',()=>{this.bad.clear();this.scan()})},
async keep(u,v){try{const s=(await this.open()).transaction('p','readwrite').objectStore('p');v?s.put(v,u):s.delete(u)}catch{}},
scan(){if(!EMBED)return;for(const i of all())if(i.url)this.get(i.url)},
async get(u){if(!EMBED||this.m.has(u)||this.busy.has(u)||Date.now()-(this.bad.get(u)||0)<3e5)return;const v=clip(u);if(!v||v.file)return;const ask=ASK(u,v);if(!ask)return;this.busy.add(u);
 try{let o={};try{const r=await fetch(ask,{signal:AbortSignal.timeout(9e3),credentials:'omit',referrerPolicy:'no-referrer'});if(r.ok)o=await r.json()}catch{}
  const t=String(o.title||'').replace(/\s+/g,' ').trim().slice(0,140),tall=!!(v.tall||+o.height>+o.width),yt=(v.pic||'').match(/\/vi\/([\w-]+)\//);let d='';
  for(const s of yt?[`https://i.ytimg.com/vi/${yt[1]}/hq720.jpg`,v.pic]:[o.thumbnail_url||o.thumbnail_720_url||'']){if(!/^https:/.test(s))continue;try{const r=await fetch(s,{signal:AbortSignal.timeout(9e3),credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)continue;d=await this.fit(await r.blob(),tall);break}catch{}}
  if(d||t){const v={d,t,tall};this.m.set(u,v);if(d)this.keep(u,v);else this.bad.set(u,Date.now());this.show(u);this.orb();this.name(u,t)}else this.bad.set(u,Date.now())}
 finally{this.busy.delete(u)}},
/* cut off the bars a site adds around a tall or wide video, and make it small enough to keep */
async fit(b,tall){const u=URL.createObjectURL(b);try{const m=new Image;m.src=u;await m.decode();let w=m.naturalWidth,h=m.naturalHeight,W=w,H=h;if(w<200)throw 0;if(tall&&w>h)W=h*9/16;else if(!tall&&w/h<1.4)H=w*9/16;const k=Math.min(1,640/Math.max(W,H)),c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.round(W*k);c.height=Math.round(H*k);x.imageSmoothingQuality='high';x.drawImage(m,(w-W)/2,(h-H)/2,W,H,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}finally{URL.revokeObjectURL(u)}},
show(u){const v=this.m.get(u);if(!v?.d)return;document.querySelectorAll('.cv').forEach(e=>{if(e.dataset.cv!==u||e.querySelector('img'))return;e.innerHTML=IMG(v.d);const p=e.closest('.pin .pic');if(p&&v.tall)p.style.aspectRatio='3/4';if(!calm())e.firstChild.animate([{opacity:0,transform:'scale(1.12)'},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'})})},
orb(){if(tab==='save'&&!page&&HERO.el?.isConnected)HERO.set('save',heroItems('save'))},
/* the real title, unless you typed your own */
name(u,t){if(!t)return;if(dlg.open&&dr?.mode==='new'&&dr.i.url===u&&!dr.man.title&&bare(dr.raw)){typed();return}
 const l=own.filter(i=>i.url===u&&/^(YouTube|TikTok) video$/.test(i.title));l.forEach(i=>put({...i,title:t}));if(l.length&&!dlg.open&&!hand)redraw()}};
const bare=s=>/^\S+$/.test((s||'').trim());
const ASK=(u,v)=>{const e=encodeURIComponent(/^\w+:/.test(u)?u:'https://'+u);return v.n==='YouTube'?`https://www.youtube.com/oembed?format=json&url=${e}`:v.n==='TikTok'?`https://www.tiktok.com/oembed?url=${e}`:v.n==='Vimeo'?`https://vimeo.com/api/oembed.json?width=640&url=${e}`:v.n==='Dailymotion'?`https://api.dailymotion.com/video/${v.src.split('=').pop()}?fields=title,thumbnail_720_url`:''};
const DATA=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/, mine=i=>DATA.test(i.img||'')?i.img:'';
const picOf=i=>mine(i)||(i.url&&PICS.m.get(i.url)?.d)||'', IMG=d=>`<img src="${esc(d)}" alt="" draggable="false">`;
const tallOf=i=>!mine(i)&&!!PICS.m.get(i.url)?.d&&PICS.m.get(i.url).tall;
const cover=i=>{const p=picOf(i);return`<i class="cv${i.kind==='video'?' pl':''}" data-cv="${esc(i.url||'')}">${p?IMG(p):art(i)}</i>`};
