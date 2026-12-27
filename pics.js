/* real pictures for saved things: your own photo first, then the video's own thumbnail, then a drawing.
   thumbnails are asked for from the video's own site and kept on this device, so they show offline too */
const PICS={m:new Map,busy:new Set,bad:new Map,db:null,
open(){return this.db??=new Promise((ok,no)=>{const r=indexedDB.open('everkeep-pics',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})},
async load(){if(!EMBED)return;try{const s=(await this.open()).transaction('p').objectStore('p'),g=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no()}),[k,v]=await Promise.all([g(s.getAllKeys()),g(s.getAll())]);const used=new Set([...own,...samples].map(picKey));k.forEach((u,n)=>{if(used.has(u)&&!(v[n].no&&Date.now()-v[n].no>2.6e9)){this.m.set(u,v[n]);this.show(u)}else this.keep(u)});this.orb()}catch{}this.scan();addEventListener('online',()=>{this.bad.clear();this.scan()})},
async keep(u,v){try{const s=(await this.open()).transaction('p','readwrite').objectStore('p');v?s.put(v,u):s.delete(u)}catch{}},
scan(){if(!EMBED)return;for(const i of all()){const u=!mine(i)&&picKey(i);if(u)this.get(u)}},
async get(u){if(!EMBED||this.m.has(u)||this.busy.has(u)||Date.now()-(this.bad.get(u)||0)<3e5)return;if(u.startsWith('spots:'))return this.spot(u);const v=clip(u);if(!v||v.file)return;const ask=ASK(u,v);if(!ask)return;this.busy.add(u);
 try{let o={};try{const r=await fetch(ask,{signal:AbortSignal.timeout(9e3),credentials:'omit',referrerPolicy:'no-referrer'});if(r.ok)o=await r.json()}catch{}
  const t=String(o.title||'').replace(/\s+/g,' ').trim().slice(0,140),tall=!!(v.tall||+o.height>+o.width),yt=(v.pic||'').match(/\/vi\/([\w-]+)\//);let d='';
  for(const s of yt?[`https://i.ytimg.com/vi/${yt[1]}/hq720.jpg`,v.pic]:[o.thumbnail_url||o.thumbnail_720_url||'']){if(!/^https:/.test(s))continue;try{const r=await fetch(s,{signal:AbortSignal.timeout(9e3),credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)continue;d=await this.fit(await r.blob(),tall);break}catch{}}
  if(d||t){const v={d,t,tall};this.m.set(u,v);if(d)this.keep(u,v);else this.bad.set(u,Date.now());this.show(u);this.orb();this.name(u,t)}else this.bad.set(u,Date.now())}
 finally{this.busy.delete(u)}},
/* cut off the bars a site adds around a tall or wide video, and make it small enough to keep */
async fit(b,tall){const free=tall===null;const u=URL.createObjectURL(b);try{const m=new Image;m.src=u;await m.decode();let w=m.naturalWidth,h=m.naturalHeight,W=w,H=h;if(w<200)throw 0;if(free);else if(tall&&w>h)W=h*9/16;else if(!tall&&w/h<1.4)H=w*9/16;const k=Math.min(1,(free?900:640)/Math.max(W,H)),c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.round(W*k);c.height=Math.round(H*k);x.imageSmoothingQuality='high';x.drawImage(m,(w-W)/2,(h-H)/2,W,H,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}finally{URL.revokeObjectURL(u)}},
/* a saved place gets a real photo: Wikipedia's when it clearly has that exact place, then a street photo of it
   from Mapillary, then a photo of its city. one place is asked about at a time. an address
   you typed goes to OpenStreetMap only, to find the spot */
line:Promise.resolve(),
spot(u){this.busy.add(u);return this.line=this.line.then(()=>this.find(u)).catch(()=>this.bad.set(u,Date.now())).finally(()=>this.busy.delete(u))},
async find(u){const[name,loc,addr]=u.slice(6).split('|'),n=wordsOf(name),l=wordsOf(loc),city=(loc||'').split(',')[0].trim();let hit=null,town=null;if(!name&&!addr)throw 0;
 const ask=async q=>{const r=await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrlimit=6&redirects=1&prop=pageimages%7Ccoordinates&piprop=thumbnail%7Cname&pithumbsize=960&pilimit=max&colimit=max&gsrsearch='+encodeURIComponent(q),{signal:AbortSignal.timeout(9e3),credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw 0;return((await r.json()).query?.pages||[]).sort((a,b)=>a.index-b.index).filter(p=>p.coordinates?.length&&/^https:\/\/upload\.wikimedia\.org\//.test(p.thumbnail?.source||'')&&!NOPIC.test(p.pageimage||''))};
 for(const q of name?[...new Set([loc?name+' '+city:name,name])]:[]){const ps=await ask(q);hit=ps.find(p=>isSpot(p.title,n,l));town??=ps.find(p=>isTown(p.title,l));if(hit)break}
 if(!hit&&city)town??=(await ask(city)).find(p=>isTown(p.title,l));
 if(!hit){const s=await this.street(name,city,addr||'',n,l);if(s){this.m.set(u,s);this.keep(u,s);this.show(u);this.orb();return}}
 const p=hit||town;if(!p){const v={d:'',no:Date.now()};this.m.set(u,v);this.keep(u,v);return}
 const r=await fetch(p.thumbnail.source,{signal:AbortSignal.timeout(15e3),credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw 0;
 const v={d:await this.fit(await r.blob(),null),from:String(p.title).slice(0,80),file:String(p.pageimage).slice(0,240),city:!hit};this.m.set(u,v);this.keep(u,v);this.show(u);this.orb()},
async street(name,city,addr,n,l){if(!MAPKEY||!city&&!addr)return null;const ask=async(u,o)=>{const r=await fetch(u,{signal:AbortSignal.timeout(15e3),credentials:'omit',...o});if(!r.ok)throw 0;return r},
 look=async q=>{const j=await(await ask('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=10&accept-language=en&q='+encodeURIComponent(q))).json();await new Promise(r=>setTimeout(r,1100));return j};
 let at=name&&city?whichSpot(await look(name+', '+city),n,wordsOf(city),addr):null;if(!at&&addr)at=atDoor(await look(addr),addr);if(!at)return null;
 const got=(await(await ask(`https://graph.mapillary.com/images?access_token=${encodeURIComponent(MAPKEY)}&fields=id,thumb_2048_url,computed_geometry,geometry,computed_compass_angle,compass_angle,computed_rotation,is_pano,captured_at,quality_score&lat=${at.lat}&lng=${at.lng}&radius=30&limit=50`,{referrerPolicy:'no-referrer'})).json()).data||[],best=bestShot(got,at);if(!best)return null;
 return{d:await this.turn(await(await ask(best.p.thumb_2048_url,{referrerPolicy:'no-referrer'})).blob(),best),from:at.road||name,mly:String(best.p.id).replace(/\D/g,''),city:false}},
/* a 360 photo, turned to face the place, held level and flattened into a normal picture */
async turn(b,{p,to}){const u=URL.createObjectURL(b);try{const m=new Image;m.src=u;await m.decode();const w=m.naturalWidth,h=m.naturalHeight;if(w<1000||Math.abs(w/h-2)>.1)throw 0;const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});c.width=w;c.height=h;x.drawImage(m,0,0);const S=x.getImageData(0,0,w,h).data;
 const W=720,H=500,f=W/2/Math.tan(39*Math.PI/180),R=spin(p.computed_rotation),yaw=to*Math.PI/180,off=(to-(p.computed_compass_angle??p.compass_angle))*Math.PI/180,cp=Math.cos(.12),sp=Math.sin(.12),o=x.createImageData(W,H),D=o.data;
 for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k+=4){const a=i-W/2,v=H/2-j,F=f*cp-v*sp,U=v*cp+f*sp;let lon,lat;
  if(R){const E=F*Math.sin(yaw)+a*Math.cos(yaw),N=F*Math.cos(yaw)-a*Math.sin(yaw),X=R[0]*E+R[1]*N+R[2]*U,Y=R[3]*E+R[4]*N+R[5]*U,Z=R[6]*E+R[7]*N+R[8]*U;lon=Math.atan2(X,Z);lat=Math.atan2(-Y,Math.hypot(X,Z))}
  else{lon=Math.atan2(a,F)+off;lat=Math.atan2(U,Math.hypot(a,F))}
  const px=(((lon/(2*Math.PI)+.5)%1+1)%1)*w-.5,py=Math.min(h-1.001,Math.max(0,(.5-lat/Math.PI)*h-.5)),x0=Math.floor(px),y0=Math.floor(py),dx=px-x0,dy=py-y0,A=(y0*w+(x0+w)%w)*4,B=(y0*w+(x0+1)%w)*4,L=w*4;
  for(let q=0;q<3;q++)D[k+q]=(S[A+q]*(1-dx)+S[B+q]*dx)*(1-dy)+(S[A+L+q]*(1-dx)+S[B+L+q]*dx)*dy;D[k+3]=255}
 c.width=W;c.height=H;x.putImageData(o,0,0);return c.toDataURL('image/jpeg',.86)}finally{URL.revokeObjectURL(u)}},
show(u){const v=this.m.get(u);if(!v?.d)return;document.querySelectorAll('.cv').forEach(e=>{if(e.dataset.cv!==u||e.querySelector('img'))return;e.innerHTML=IMG(v.d);const p=e.closest('.pin .pic');if(p&&v.tall)p.style.aspectRatio='3/4';if(v.from){const s=e.closest('.pin')?.querySelector('small');if(s&&v.city)s.textContent+=', photo of '+v.from;const c=e.closest('.h2s')?.querySelector('.cred');if(c)c.innerHTML=credit(v)}if(!calm())e.firstChild.animate([{opacity:0,transform:'scale(1.12)'},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'})})},
orb(){if(tab==='save'&&!page&&HERO.el?.isConnected)HERO.set('save',heroItems('save'))},
/* the real title, unless you typed your own */
name(u,t){if(!t)return;if(dlg.open&&dr?.mode==='new'&&dr.i.url===u&&!dr.man.title&&bare(dr.raw)){typed();return}
 const l=own.filter(i=>i.url===u&&/^(YouTube|TikTok) video$/.test(i.title));l.forEach(i=>put({...i,title:t}));if(l.length&&!dlg.open&&!hand)redraw()}};
const bare=s=>/^\S+$/.test((s||'').trim());
const ASK=(u,v)=>{const e=encodeURIComponent(/^\w+:/.test(u)?u:'https://'+u);return v.n==='YouTube'?`https://www.youtube.com/oembed?format=json&url=${e}`:v.n==='TikTok'?`https://www.tiktok.com/oembed?url=${e}`:v.n==='Vimeo'?`https://vimeo.com/api/oembed.json?width=640&url=${e}`:v.n==='Dailymotion'?`https://api.dailymotion.com/video/${v.src.split('=').pop()}?fields=title,thumbnail_720_url`:''};
const DATA=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/, mine=i=>DATA.test(i.img||'')?i.img:'';
/* which picture goes with a thing: its video link, or the name and city of a place */
const SHORT={nyc:'New York',ny:'New York',sf:'San Francisco',la:'Los Angeles',dc:'Washington'};
const DOOR=/^\d+[a-z]?(?:-\d+)?\s+\S+/i;
const spotOf=i=>{const T=(i.title||'').trim(),isA=DOOR.test(T),m=isA?null:/^(.+?)(?:,\s*|\s+(?:in|at|near)\s+)(.+)$/i.exec(T),P=(i.place||'').trim(),one=x=>x.replace(/[|\s]+/g,' ').trim(),clean=s=>String(s||'').split(',').map(one).filter(x=>x&&!/\d/.test(x)).join(', ').slice(0,80),rest=P||m?.[2]||'',door=/\d/.test(rest)?rest:isA?(P?T+', '+P:T):'';
 return[isA?'':one(m?m[1]:T).slice(0,80),(clean(rest)||(isA?clean(T):'')).replace(/^(nyc|sf|la|dc|ny)\b/i,x=>SHORT[x.toLowerCase()]),one(door).slice(0,120)]};
const picKey=i=>{if(i.url&&clip(i.url))return i.url;if(i.kind==='place'){const[n,l,a]=spotOf(i);if(n.length>2||a)return'spots:'+(n+'|'+l+(a?'|'+a:'')).toLowerCase()}return i.url||''};
const NOPIC=/\.svg$|\.gif$|(?:^|[_ -])(?:map|logo|flag|locator|seal|coat|location|icon)(?=[_ .-])/i, SMALL=/^(the|of|and|de|la|le|el|du|da|do|a|an|in|at|my|our|visit|see|go|to|trip)$/;
const wordsOf=s=>inorm(s).split(' ').filter(w=>w&&!SMALL.test(w)), alike=(a,b)=>a===b||a.length>4&&b.length>4&&(slips(a,b,1)<2||a.slice(0,5)===b.slice(0,5));
/* only a page that is clearly the same place counts: most of its words and most of yours have to match, a word like
   zoo or bakery can't be on just one side, and plain words like museum or park are never enough alone */
const SORT=/^(zoo|university|college|school|academy|bakery|bridge|station|hotel|hostel|airport|church|cathedral|mosque|synagogue|temple|cemetery|restaurant|cafe|coffee|diner|grill|bar|pub|pizza|pizzeria|deli|market|mall|store|shop|stadium|arena|theater|theatre|cinema|library|hospital|clinic|gym|spa|garden|gardens|aquarium|gallery|tower|castle|palace|fort|lake|river|island|falls|trail|mountain|mount|beach|bay|street|avenue|square|railway|metro|subway|tunnel|disaster|bombing|attack|fire|film|song|album)$/, PLAIN=/^(national|museum|park|center|centre|city|house|place|big|new|old|great|royal|central|north|south|east|west)$/;
const isSpot=(t,n,l)=>{const p=wordsOf(t.replace(/\(.*?\)/g,'')),inl=w=>l.some(y=>alike(w,y)),inn=w=>n.some(y=>alike(w,y)),inp=w=>p.some(y=>alike(w,y)),x=p.filter(w=>!inl(w)||inn(w));let m=n.filter(w=>inp(w)||!/^(museum|national)$/.test(w)&&!inl(w));if(!m.length||!x.length)return false;
 const a=m.filter(inp),b=x.filter(inn),core=a.filter(w=>!SORT.test(w)&&!PLAIN.test(w));return a.length/m.length>=.6&&b.length/x.length>=.6&&!m.some(w=>!inp(w)&&SORT.test(w))&&!x.some(w=>!inn(w)&&SORT.test(w))&&(core.length>0||a.length>1&&a.length===n.length&&b.length===x.length)};
const isTown=(t,l)=>{const p=wordsOf(t.replace(/\(.*?\)/g,''));return!!p.length&&p.every(w=>w==='city'||l.some(y=>y===w))&&p.some(w=>l.includes(w))};
/* free code from mapillary.com/dashboard/developers. it is the public kind, made to sit inside an app */
const MAPKEY='MLY|29700080679642186|2603bdf584625abb85dc1ba55df90349';
const metres=(a,b)=>{const r=Math.PI/180,x=(b.lng-a.lng)*r*Math.cos((a.lat+b.lat)/2*r),y=(b.lat-a.lat)*r;return Math.hypot(x,y)*6371e3}, bearing=(a,b)=>{const r=Math.PI/180;return(Math.atan2((b.lng-a.lng)*Math.cos(a.lat*r),b.lat-a.lat)/r+360)%360};
/* the one place you meant, or nothing: with several branches it takes your street to know which */
const whichSpot=(all,n,l,addr)=>{let c=(Array.isArray(all)?all:[]).map(x=>({lat:+x.lat,lng:+x.lon,name:x.name||'',num:String(x.address?.house_number||''),road:x.address?.road||'',full:x.display_name||''})).filter(x=>Number.isFinite(x.lat)&&Number.isFinite(x.lng)&&x.name&&isSpot(x.name,n,l));
 if(addr){const a=wordsOf(addr),k=c.filter(x=>x.road&&x.num&&a.includes(inorm(x.num))&&wordsOf(x.road).some(w=>a.includes(w)&&!ROADS.test(w)));c=k}
 else c=c.filter(x=>{const f=wordsOf(x.full);return l.every(w=>f.includes(w))});
 return c.length&&c.every(x=>metres(x,c[0])<150)?c[0]:null};
const ROADS=/^(street|st|avenue|ave|road|rd|lane|ln|drive|dr|boulevard|blvd|way|place|court|square|east|west|north|south|new|old)$/;
/* an address counts only when the exact door was found */
const atDoor=(all,addr)=>{const a=wordsOf(addr),x=(Array.isArray(all)?all:[]).find(x=>x.address?.house_number&&a.includes(inorm(x.address.house_number))&&wordsOf(x.address.road||'').some(w=>!ROADS.test(w)&&a.some(y=>alike(w,y))));return x?{lat:+x.lat,lng:+x.lon,road:x.address.road}:null};
/* the camera's turn, as nine numbers */
const spin=r=>{if(!Array.isArray(r)||r.length!==3||!r.every(Number.isFinite))return null;const t=Math.hypot(...r);if(t<1e-6)return null;const[x,y,z]=r.map(v=>v/t),c=Math.cos(t),s=Math.sin(t),k=1-c;return[c+x*x*k,x*y*k-z*s,x*z*k+y*s,y*x*k+z*s,c+y*y*k,y*z*k-x*s,z*x*k-y*s,z*y*k+x*s,c+z*z*k]};
/* only 360 photos taken close by: they can be turned to face the place, while the rest mostly show road */
const bestShot=(got,at)=>{let best=null,top=0;for(const p of got){const g=(p.computed_geometry||p.geometry)?.coordinates;if(!p.is_pano||!g||(p.computed_compass_angle??p.compass_angle)==null||!/^https:/.test(p.thumb_2048_url||''))continue;
 const c={lng:+g[0],lat:+g[1]},m=metres(c,at);if(m<4||m>30||p.quality_score!=null&&p.quality_score<.3)continue;
 const yrs=(Date.now()-p.captured_at)/3.156e10,s=(p.quality_score??.5)*2+(p.computed_rotation?.length?.6:0)+(1-Math.abs(m-14)/20)*1.5+Math.max(0,1-yrs/10);if(s>top){top=s;best={p,to:bearing(c,at)}}}return best};
const credit=v=>v?.mly?`<a href="https://www.mapillary.com/app/?pKey=${esc(v.mly)}" target="_blank" rel="noopener">Street photo: ${esc(v.from)}, from Mapillary</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Found with OpenStreetMap</a>`:v?.from?`<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(v.file)}" target="_blank" rel="noopener">${v.city?'Photo of':'Photo:'} ${esc(v.from)}, from Wikipedia</a>`:'';
const placePic=i=>i.kind==='place'&&!mine(i)?PICS.m.get(picKey(i)):null;
const picOf=i=>mine(i)||PICS.m.get(picKey(i))?.d||'', IMG=d=>`<img src="${esc(d)}" alt="" draggable="false">`;
const tallOf=i=>!mine(i)&&!!PICS.m.get(picKey(i))?.d&&!!PICS.m.get(picKey(i)).tall;
const cover=i=>{const p=picOf(i);return`<i class="cv${i.kind==='video'?' pl':''}" data-cv="${esc(picKey(i))}">${p?IMG(p):art(i)}</i>`};
