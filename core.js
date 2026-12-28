/* data, dates, storage, illustrated covers and the one-line reader */
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ic=(p,c='ic')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
/* kinds: name, plural, icon, colour, text */
const K={
sub:{g:'track',n:'Subscription',p:'Subscriptions',i:'M4 11a8 8 0 0 1 14-4.5L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.5L4 15M4 20v-5h5',c:'#2583f5',d:'#0059d9',t:'#fff'},
bill:{g:'track',n:'Bill',p:'Bills',i:'M5 3v18l2.3-1.6L9.7 21l2.3-1.6 2.3 1.6 2.4-1.6L19 21V3zM9 8h6M9 12h6',c:'#1496a3',d:'#00717e',t:'#fff'},
war:{g:'track',n:'Warranty',p:'Warranties',i:'M12 3l7.5 2.8V11c0 5-3.3 8.3-7.5 10-4.200-1.700-7.500-5-7.500-10V5.800zM8.500 11.800l2.500 2.500 4.500-4.800',c:'#ffd54a',d:'#ffb800',t:'#3a2600'},
plan:{g:'track',n:'Plan',p:'Plans',i:'M4 6h16v14H4zM4 10.500h16M8 3v4M16 3v4M8 15h3',c:'#f0483d',d:'#c81e16',t:'#fff'},
doc:{g:'track',n:'Document',p:'Documents',i:'M5 3h14v18H5zM12 7a3.500 3.500 0 1 0 0 7 3.500 3.500 0 1 0 0-7M9 17.500h6',c:'#6a707d',d:'#3b3f48',t:'#fff'},
oth:{g:'track',n:'Reminder',p:'Reminders',i:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7.500V12l3 2',c:'#6f68f5',d:'#493fd2',t:'#fff'},
video:{g:'save',n:'Video',p:'Videos',i:'M3 5h18v14H3zM10 9v6l5-3z',c:'#f03a70',d:'#c4104a',t:'#fff'},
place:{g:'save',n:'Place',p:'Places',i:'M12 21s7-6.300 7-11.500a7 7 0 1 0-14 0C5 14.700 12 21 12 21M12 7a2.500 2.500 0 1 0 0 5 2.500 2.500 0 1 0 0-5',c:'#23a763',d:'#0a7c41',t:'#fff'},
recipe:{g:'save',n:'Recipe',p:'Recipes',i:'M3 11h18a9 9 0 0 1-5 8H8a9 9 0 0 1-5-8M9 7c0-2 1.500-2 1.500-4M14 7c0-2 1.500-2 1.500-4',c:'#ffa347',d:'#f57a05',t:'#3b1700'},
article:{g:'save',n:'Link',p:'Links',i:'M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1.200 1.200M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1.200-1.200',c:'#1593d2',d:'#0069a3',t:'#fff'},
product:{g:'save',n:'Want to buy',p:'Want to buy',i:'M5 8h14l1 13H4zM8.500 10V7a3.500 3.500 0 0 1 7 0v3',c:'#ff94c4',d:'#f45d9f',t:'#4a0525'},
note:{g:'save',n:'Note',p:'Notes and ideas',i:'M4 4h16v11l-5 5H4zM20 15h-5v5M8 9h8M8 13h4',c:'#ffe26b',d:'#ffcf1f',t:'#3a2a00'}};
/* the person's own categories, names, icons and colours sit on top of the built-in ones */
const SWS=[['Blue','#2583f5','#0059d9','#fff'],['Indigo','#6f68f5','#493fd2','#fff'],['Purple','#b45cf0','#8a2bd0','#fff'],['Pink','#ff94c4','#f45d9f','#4a0525'],['Rose','#f03a70','#c4104a','#fff'],['Red','#f0483d','#c81e16','#fff'],['Orange','#ffa347','#f57a05','#3b1700'],['Yellow','#ffd54a','#ffb800','#3a2600'],['Green','#23a763','#0a7c41','#fff'],['Teal','#1496a3','#00717e','#fff'],['Sky','#1593d2','#0069a3','#fff'],['Graphite','#6a707d','#3b3f48','#fff']];
const GLY={heart:'M12 20.500S3.500 15.300 3.500 9.300A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.500 2.500c0 6-8.500 11.200-8.500 11.200',star:'M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.800z',home:'M4 11l8-7 8 7v9.500h-5.500v-6h-5v6H4z',car:'M4 16.500v-4l2-6h12l2 6v4zM4 12.500h16M6.500 16.500v2.500M17.500 16.500v2.500',plane:'M21 3L3 10.500l7 3.500 3.500 7zM10 14L21 3',pill:'M8.500 20.500a5 5 0 0 1-5-5 5 5 0 0 1 1.500-3.500l7-7a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-3.500 1.500M8.500 8.500l7 7',paw:'M12 12c-3 0-5.500 3-5.500 5.500 0 3 3 2.500 5.500 2.500s5.500.500 5.500-2.500C17.500 15 15 12 12 12M5 9v1.500M9 4.500V7M15 4.500V7M19 9v1.500',book:'M12 6c-2-1.500-5-2-8.500-1.500v14c3.500-.500 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500v-14C17 4 14 4.500 12 6M12 6v14',music:'M9 18V5l11-2v13M9 18a2.750 2.750 0 1 1-5.500 0 2.750 2.750 0 0 1 5.500 0M20 16a2.750 2.750 0 1 1-5.500 0 2.750 2.750 0 0 1 5.500 0',game:'M8 7h8a5.500 5.500 0 0 1 5.300 7l-.800 2.700a2.500 2.500 0 0 1-4.300.900L14.500 15.500h-5L7.800 17.600a2.500 2.500 0 0 1-4.300-.900L2.700 14A5.500 5.500 0 0 1 8 7M8 10v3M6.500 11.500h3M16 11.500h.010',gift:'M4 9h16v4H4zM5.500 13v7.500h13V13M12 9v11.500M12 9S7 8.500 7 5.700 11.500 3.500 12 9c.500-5.500 5-6 5-3.300S12 9 12 9',bag:'M4 8h16v12H4zM9 8V4.500h6V8M4 13h16',cup:'M5 8h12v7a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h1.500a2.500 2.500 0 0 1 0 5H17M9 2.500V5M13 2.500V5',leaf:'M5 19C4 9 10 4.500 20 4c.500 10-4 16-13 15M5 21c1-5 4-8.500 9-11',dumb:'M7 7v10M4 9.500v5M17 7v10M20 9.500v5M7 12h10',key:'M14.500 3.500a6 6 0 1 1-4 10.500L4 20.500H3.500V17l6.200-6.200a6 6 0 0 1 4.800-7.300M16 8h.010',camera:'M4 7.500h3.500l1.500-3h6l1.500 3H20v12H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7',money:'M3 6h18v12H3zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M6 12h.010M18 12h.010',phone:'M7 2.500h10v19H7zM11 18.500h2',user:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.500 20.500c.500-4 3.500-6 7.500-6s7 2 7.500 6',box:'M12 3l8.500 4.500v9L12 21l-8.500-4.500v-9zM3.500 7.500L12 12l8.500-4.500M12 12v9',tool:'M14.500 6.500a4.500 4.500 0 0 1 5.700-3l-3 3 .300 2 2 .300 3-3a4.500 4.500 0 0 1-6 5.700L8 20a2.500 2.500 0 0 1-3.500-3.500l8.500-8.500',bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900V15.500h7v-1.600A6 6 0 0 0 12 3',flag:'M5 21V4M5 4.500c5-2.500 8 2.500 14 0v9.500c-6 2.500-9-2.500-14 0'};
const BASE=structuredClone(K);
function applyKinds(){for(const k in K)if(!BASE[k])delete K[k];for(const k in BASE)K[k]={...BASE[k]};
 for(const[k,o]of Object.entries(cfg.kinds||{})){if(!K[k]&&!(o.x&&/^x[a-z0-9]+$/.test(k)))continue;const b=K[k]||{g:o.g==='save'?'save':'track',x:1,i:GLY.star,c:SWS[0][1],d:SWS[0][2],t:SWS[0][3]};
  if(o.n){b.n=o.n;b.p=o.n}if(GLY[o.ic]){b.i=GLY[o.ic];b.own=1}const w=SWS[o.ci];if(w)[,b.c,b.d,b.t]=w;b.hid=!!o.hid;K[k]=b}}
/* how the app looks before anyone picks a theme: clear glass on a plain background */
const LOOK={accent:'graphite',orb_track:'clear',orb_save:'clear',sky:'none'}, lkOf=k=>cfg[k]??LOOK[k], myC=()=>cfg.av?.ci??11;
const getc=(p,d)=>p.split('.').reduce((o,k)=>o?.[k],cfg)??d;
function setc(p,v,later){const c=structuredClone(cfg),ks=p.split('.');let o=c;ks.slice(0,-1).forEach(k=>o=o[k]??={});if(v===undefined)delete o[ks.at(-1)];else o[ks.at(-1)]=v;c.at=Date.now();cfg=c;if(!later){out.settings=cfg;keep();flush()}}
const kc=k=>`style="--c:${K[k].c};--d:${K[k].d};--t:${K[k].t}"`;
/* how often: five common words, or any number of days, weeks, months or years written like d90, w2, m4, y2 */
const UN={d:'day',w:'week',m:'month',y:'year'}, evN=e=>{const m=/^([dwmy])([1-9]\d{0,2})$/.exec(e||'');return m&&[m[1],+m[2]]}, evS=e=>{const[u,n]=evN(e);return n===1?UN[u]:n+' '+UN[u]+'s'};
const evC=(u,n)=>({w1:'week',m1:'month',m3:'quarter',m6:'half',m12:'year',y1:'year',d7:'week'})[u+n]||(n>0&&n<1000?u+n:'');
const more=(o,f)=>new Proxy(o,{get:(t,k)=>k in t?t[k]:typeof k==='string'&&evN(k)?f(k):undefined});
const EV=more({'':'Never',week:'Every week',month:'Every month',quarter:'Every 3 months',half:'Every 6 months',year:'Every year'},e=>'Every '+evS(e)), MO=more({week:12/52,month:1,quarter:3,half:6,year:12},e=>{const[u,n]=evN(e);return n*{d:12/365.25,w:12/52,m:1,y:12}[u]});
const RR=more({week:'WEEKLY',month:'MONTHLY',quarter:'MONTHLY;INTERVAL=3',half:'MONTHLY;INTERVAL=6',year:'YEARLY'},e=>{const[u,n]=evN(e);return{d:'DAILY',w:'WEEKLY',m:'MONTHLY',y:'YEARLY'}[u]+(n>1?';INTERVAL='+n:'')});

/* dates, always local */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const D=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const now=()=>D(iso(new Date())), plus=(n,d=now())=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const addM=(d,m,dom=d.getDate())=>{const r=new Date(d.getFullYear(),d.getMonth()+m,1);r.setDate(Math.min(dom,new Date(r.getFullYear(),r.getMonth()+1,0).getDate()));return r};
const left=i=>i.date?Math.round((D(i.date)-now())/864e5):null;
const step=(i,k,s=D(i.date))=>{const c=evN(i.every);return i.every==='week'?plus(7*k,s):c&&/[dw]/.test(c[0])?plus((c[0]==='w'?7:1)*c[1]*k,s):addM(s,Math.round(MO[i.every])*k,+i.dom||s.getDate())};
const next=(i,from=plus(1))=>{let k=0,d;do d=step(i,++k);while(d<from);return iso(d)};
const fmt=(s,o={month:'short',day:'numeric'})=>{const d=D(s);if(Math.abs(d-now())>300*864e5)o={...o,year:'numeric'};return d.toLocaleDateString(cfg.df==='dmy'?'en-GB':'en-US',o)};
const when=i=>{const n=left(i);return n==null?'No date':n<-1?`${-n} days late`:n===-1?'1 day late':n===0?'Today':n===1?'Tomorrow':n<7?D(i.date).toLocaleDateString('en-US',{weekday:'long'}):fmt(i.date)};
const clock=t=>{if(!t)return'';const[h,m]=t.split(':').map(Number);if(cfg.h24)return t;return`${h%12||12}${m?':'+String(m).padStart(2,'0'):''} ${h<12?'am':'pm'}`};
const ago=ms=>{const n=Math.round((Date.now()-ms)/864e5);return n<1?'today':n<2?'yesterday':n<14?n+' days ago':n<60?Math.round(n/7)+' weeks ago':Math.round(n/30)+' months ago'};

/* state */
const T0=Date.now(), s=(id,kind,title,day,o={})=>({id:'eg-'+id,kind,title,date:day==null?'':iso(plus(day)),created:T0-(o.age??30)*864e5,...o});
let samples=[
s(1,'sub','Photo editor free trial',1,{amt:12.99,every:'month',note:'Charges start when the trial ends.'}),s(2,'plan','Dinner with Maya',2,{time:'19:00'}),s(3,'bill','Electricity',4,{amt:84.2,every:'month',vary:true}),s(4,'sub','Netflix',6,{amt:15.99,every:'month'}),
s(5,'sub','Gym',9,{amt:34,every:'month'}),s(6,'sub','Spotify',11,{amt:11.99,every:'month'}),s(7,'oth','Change water filter',13,{every:'half'}),s(8,'sub','Cloud storage',18,{amt:2.99,every:'month'}),s(9,'war','Laptop warranty',24,{amt:1149,note:'Get the hinge checked while it is still covered.'}),
s(10,'plan','Beach weekend',38),s(11,'doc','Passport',171,{note:'Renewals can take a couple of months.'}),s(12,'war','Washing machine warranty',410,{amt:620}),
s(20,'video','15-minute garlic noodles',null,{url:'https://www.youtube.com/watch?v=OSE-lrQEcHQ',age:63}),s(21,'place','National Tile Museum, Lisbon',null,{place:'Lisbon, Portugal',age:20}),s(22,'recipe','Sunday lemon chicken',null,{age:9,ing:'8 chicken thighs\n2 lemons\n6 cloves of garlic\nOlive oil\nA handful of thyme',steps:'Heat the oven to 200°C.\nToss everything in a big tray with oil and salt.\nRoast for 50 minutes, until the skin is crisp.\nSqueeze the soft garlic over the top.'}),s(23,'product','Arc floor lamp',null,{amt:129,age:15}),
s(24,'place','Cinque Terre coast trail',null,{place:'Cinque Terre, Italy',age:95}),s(25,'note','Gift ideas for Mum',null,{age:41,note:'Pottery class, the one by the river\nThat blue scarf she liked\nA framed photo from the beach',pp:'lined',pc:'butter',st:'heart'}),s(26,'video','How to fold a fitted sheet',null,{url:'https://youtube.com/shorts/6QHI4wUwLuo',age:4}),s(27,'article','How to sleep well on a long flight',null,{age:33})];
let own=[], cfg={}, out={}, uid='', col=null, sync='Connecting…';
let tab='today', fT='', fS='', q='', pick=0, dr=null, scr={}, tt=0, arm=0;
const LS='everkeep.v1', keep=()=>{try{localStorage.setItem(LS,JSON.stringify({own,cfg,out:LOCAL?{}:out,uid}))}catch(e){if(/quota/i.test(e?.name)&&Date.now()-full>15e3){full=Date.now();setTimeout(()=>toast("This device is out of space for Everkeep. Remove a few pictures, or new changes won't be kept."),400)}}};
let LOCAL=false,full=0;
try{const c=JSON.parse(localStorage.getItem(LS)||'{}');own=c.own||[];cfg=c.cfg||{};out=c.out||{};uid=c.uid||''}catch{}
/* a subscription renews by itself, so a payment date that has passed moves on to the next one */
const auto=i=>i.kind==='bill'&&!!i.auto, vary=i=>i.kind==='bill'&&!!i.vary;
/* so does a bill on autopay; one that is only paid once is finished */
const rolled=i=>(i.kind==='sub'&&i.every||auto(i))&&i.date&&!i.done&&i.date<iso(now())?i.every?{...i,date:next(i,now()),dom:i.dom||D(i.date).getDate(),paid:1}:{...i,done:true}:i;
const known=i=>rolled(K[i.kind]?i:{...i,kind:i.date||i.amt?'oth':'note'}), all=()=>(cfg.hide?own:[...own,...samples]).map(known);
const money=(n,r)=>new Intl.NumberFormat('en-US',{style:'currency',currency:cfg.cur||'USD',minimumFractionDigits:r||n%1===0?0:2,maximumFractionDigits:r?0:2}).format(n);
/* a price as you would say it: an amount that changes is only "about" */
const cost=(i,c)=>vary(i)?(c?'About ':'about ')+money(i.amt,i.amt>=10):money(i.amt);
const mon=i=>i.amt&&i.every?i.amt/MO[i.every]:0;
const tr=()=>all().filter(i=>K[i.kind]?.g==='track'), sv=()=>all().filter(i=>K[i.kind]?.g==='save').sort((a,b)=>b.created-a.created);
const live=()=>tr().filter(i=>!i.done).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')||a.title.localeCompare(b.title));
const soon=()=>live().filter(i=>i.date&&!auto(i)&&left(i)<=getc('lead.'+i.kind,7)&&i.seen!==i.date&&!(i.snooze>iso(now())));

/* storing: one private document per item, sent one at a time */
let busy=false;
async function flush(){if(!col||busy)return;busy=true;
 try{for(let id;(id=Object.keys(out)[0]);){const v=out[id],r=col.doc(id);if(v)await r.set(v);else await r.delete();if(out[id]===v)delete out[id];keep()}sync='Saved privately to your account'}
 catch{sync='Some changes are waiting to save';setTimeout(flush,15e3)}
 busy=false;const e=$('#sync');if(e)e.textContent=sync}
function put(i){if(i.id.startsWith('eg-')){samples=samples.map(x=>x.id===i.id?i:x);return}
 own=own.some(x=>x.id===i.id)?own.map(x=>x.id===i.id?i:x):[...own,i];out[i.id]=i;keep();flush()}
function del(i){if(i.id.startsWith('eg-'))samples=samples.filter(x=>x.id!==i.id);else{own=own.filter(x=>x.id!==i.id);out[i.id]=null;keep();flush()}}
const back=i=>i.id.startsWith('eg-')&&!samples.some(x=>x.id===i.id)?samples.push(i):put(i);
function conf(o){cfg={...cfg,...o,at:Date.now()};out.settings=cfg;keep();flush()}
/* same content, whatever order the keys come back in */
const same=()=>JSON.stringify([[...own].sort((a,b)=>a.id<b.id?-1:1),cfg],(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort()):v);
/* optional extras: saving files, and Claude reading a photo */
let DL=null,AI=null;
function extras(c){c.use('downloads').then(d=>{DL=d;document.documentElement.toggleAttribute('data-dl',!!d)},()=>{});
 c.use('sample').then(async s=>{if(s&&(await s.limits()).images){AI=s;document.documentElement.toggleAttribute('data-ai',true)}}).catch(()=>{})}
async function connect(){
 const c=window.claude;if(!c?.use){sync='Saved in this browser only';const e=$('#sync');if(e)e.textContent=sync;return}
 const slow=setTimeout(()=>{if(!col){sync='Saved in this browser for now';const e=$('#sync');if(e)e.textContent=sync}},10e3);
 try{const[db,user]=await Promise.all([c.use('db'),c.use('user')]),id=await user?.id();
  if(!db||!id){sync='Saved in this browser only. Sign in to keep it everywhere.';clearTimeout(slow);const e=$('#sync');if(e)e.textContent=sync;return}
  if(uid&&uid!==id){own=[];cfg={};out={}}uid=id;keep();col=db.collection('data/users/'+id);extras(c);
  col.onSnapshot(n=>{clearTimeout(slow);if(n.metadata?.fromCache)return;
   const was=same(),got=n.docs.map(d=>({...d.data(),id:d.id})),st=got.find(d=>d.id==='settings');
   if(st&&!out.settings&&(st.at||0)>=(cfg.at||0)){cfg={...st};delete cfg.id}
   own=[...got.filter(d=>d.id!=='settings'&&d.kind&&!(d.id in out)),...Object.entries(out).filter(([k,v])=>v&&k!=='settings').map(([,v])=>v)];
   sync='Saved privately to your account';keep();flush();if(same()!==was){applyCfg();if(!dlg.open&&!hand&&!/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName||''))redraw()}else{const e=$('#sync');if(e)e.textContent=sync}
  },()=>{sync='Saved in this browser for now';clearTimeout(slow)})
 }catch{sync='Saved in this browser for now';clearTimeout(slow)}
}

/* illustrated covers */
const PAL=[['#ffc9dc','#f0325f','#4a0a2a','#ffd24a'],['#a9dcff','#2a5bff','#0a1c4d','#ffd84d'],['#ffdc6e','#f4512c','#4d1408','#fff6d8'],['#ffb892','#1f7ae0','#3a1030','#ffe9d6']];
const hash=t=>[...t].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
function art(i){const h=hash(i.title||i.kind),w=(i.title||'').toLowerCase();let[a,b,c,d]=PAL[h%4],v=(h>>3)%3,g='';
 if(i.kind==='place'){v=/trail|mount|hik|park|forest|hill/.test(w)&&!/coast|sea|beach/.test(w)?1:/coast|sea|beach|island|lagoon|lake/.test(w)?0:/caf|bar|museum|restaurant|shop|street|hotel|ramen|store/.test(w)?2:v;
  g=v===0?`<circle cx="142" cy="46" r="24" fill="${d}"/><path d="M0 84c20-10 38-13 60-6s34 6 50 6H0z" fill="${b}" opacity=".45"/><path d="M0 84h200v66H0z" fill="${b}"/><path d="M118 94h48M126 104h34M112 114h52M132 124h26" stroke="${d}" stroke-width="4" stroke-linecap="round"/><path d="M0 62c18 2 30 12 38 28s26 20 34 60H0z" fill="${c}"/><path d="M0 62c18 2 30 12 38 28-14-4-26-6-38-6z" fill="${a}" opacity=".35"/><path d="M12 28h14l3 38H9z" fill="#fff"/><path d="M11 44h17l1 10H10z" fill="#d0300e"/><path d="M12 28l7-12 7 12z" fill="${c}"/>`
  :v===1?`<circle cx="52" cy="42" r="20" fill="${d}"/><path d="M40 150L122 32l78 104v14z" fill="${b}"/><path d="M122 32l26 35-14 7-12-9-14 10-7-10z" fill="#fff"/><path d="M122 32l78 104v14h-56z" fill="${c}" opacity=".25"/><path d="M0 104c40-22 74-8 104 8s64 14 96 2v36H0z" fill="${c}"/><path d="M96 150c-4-16 26-16 14-28" stroke="${a}" stroke-width="7" fill="none" stroke-linecap="round"/>`
  :`<circle cx="168" cy="30" r="15" fill="${d}"/><path d="M0 132h200v18H0z" fill="${c}"/><path d="M34 30h118v102H34z" fill="${b}"/><path d="M152 30h14v102h-14z" fill="${c}" opacity=".6"/><path d="M34 22h132v9H34z" fill="${c}"/>${[48,83,118].map(x=>`<path d="M${x} 58V50a10 10 0 0 1 20 0v8z" fill="${d}"/>`).join('')}<path d="M46 92h52v40H46z" fill="${d}"/><path d="M112 88h26v44h-26z" fill="${c}"/><circle cx="133" cy="112" r="2" fill="${d}"/>${[0,1,2,3,4,5,6].map(n=>`<path d="M${40+n*16} 70h16v12a8 8 0 0 1-16 0z" fill="${n%2?'#fff':'#d0300e'}"/>`).join('')}<path d="M60 116h24M72 116v16" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`}
 else if(i.kind==='recipe'||(i.kind==='video'&&/noodle|cook|recipe|pasta|cake|bread|chicken|soup/.test(w))){const meat=/chicken|turkey|roast|wings|bbq|meat/.test(w),pan=v===1&&i.kind==='recipe'||/egg|pan/.test(w),leg=`<path d="M58 62c-22 10-30 40-10 52 20 11 40-4 46-22l22-16-10-14-20 8c-8-10-18-13-28-8z" fill="#e8871e"/><path d="M48 114c20 11 40-4 46-22l22-16-5-7c-20 12-24 34-63 45z" fill="#a84a0c" opacity=".55"/><path d="M106 62l22-15c1-9 13-9 13-1 8 2 6 13-3 12l-22 18z" fill="#fff"/><path d="M50 84c2-6 6-10 12-12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>`;
  g=meat?`<ellipse cx="104" cy="92" rx="88" ry="54" fill="${c}" opacity=".2"/><ellipse cx="100" cy="84" rx="88" ry="54" fill="#fff"/><ellipse cx="100" cy="84" rx="72" ry="42" fill="${a}" opacity=".45"/><circle cx="150" cy="92" r="17" fill="#ffd24a"/><circle cx="150" cy="92" r="12.500" fill="#fff6d8"/><path d="M150 81v22M140.500 86.500l19 11M140.500 97.500l19-11" stroke="#ffd24a" stroke-width="2.500"/><g transform="translate(4 0)">${leg}</g>`:pan?`<circle cx="92" cy="82" r="58" fill="${c}" opacity=".18"/><path d="M128 60l56-34 8 12-58 40z" fill="${c}"/><circle cx="88" cy="74" r="54" fill="${c}"/><circle cx="88" cy="74" r="45" fill="${b}"/><path d="M58 70c4-18 22-14 30-20s28 0 30 16-6 32-26 32-38-8-34-28z" fill="#fff"/><circle cx="92" cy="74" r="13" fill="#ffd24a"/><path d="M84 70c2-4 5-5 8-5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="60" cy="50" r="4" fill="${d}"/><circle cx="118" cy="104" r="4" fill="${d}"/><circle cx="66" cy="106" r="4" fill="${d}"/>`
  :`<ellipse cx="100" cy="136" rx="62" ry="8" fill="${c}" opacity=".25"/><path d="M70 36c-7-9 7-13 0-24M100 32c-7-9 7-13 0-24M130 36c-7-9 7-13 0-24" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M116 68L178 18M128 70l58-42" stroke="${c}" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="74" rx="66" ry="16" fill="${c}"/><path d="M44 74c8-14 20-14 28-4 8-14 22-14 30-2 8-12 24-10 30 2 8-8 18-6 24 4-20 12-92 12-112 0z" fill="#ffd24a"/><path d="M54 74c8-7 14-6 20 2M86 72c8-8 16-6 20 3M118 73c7-6 14-5 18 1" stroke="${b}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 74c20 14 112 14 132 0 0 32-20 58-44 60H78c-24-2-44-28-44-60z" fill="${b}"/><path d="M134 82c12-2 22-4 32-8 0 32-20 58-44 60 14-10 18-30 12-52z" fill="${c}" opacity=".3"/>`}
 else if(i.kind==='product'){g=/lamp|light/.test(w)?`<path d="M0 118h200v32H0z" fill="${c}"/><path d="M60 62h64l36 88H22z" fill="${d}" opacity=".55"/><path d="M92 62h6v68h-6z" fill="${c}"/><ellipse cx="95" cy="131" rx="26" ry="6" fill="${b}"/><path d="M76 20h38l16 44H60z" fill="${b}"/><path d="M102 20h12l16 44h-16z" fill="${c}" opacity=".25"/><path d="M144 96h40v7h-40zM150 103h5v34h-5zM174 103h5v34h-5z" fill="${b}"/><path d="M156 82h16l-2 14h-12z" fill="#fff"/><path d="M164 82c-8-10-10-16-6-22 6 4 8 12 6 22zm0 0c2-12 8-16 14-14 0 8-6 12-14 14z" fill="${b}"/>`
  :`<ellipse cx="100" cy="134" rx="66" ry="8" fill="${c}" opacity=".25"/><path d="M46 66h108v66H46z" fill="${b}"/><path d="M126 66h28v66h-28z" fill="${c}" opacity=".25"/><path d="M38 48h124v22H38z" fill="${b}"/><path d="M38 66h124v5H38z" fill="${c}" opacity=".35"/><path d="M91 48h18v84H91z" fill="${d}"/><path d="M100 48C80 48 58 38 66 24s30 4 34 24c4-20 26-38 34-24s-14 24-34 24z" fill="none" stroke="${d}" stroke-width="9" stroke-linejoin="round"/>`}
 else if(i.kind==='article')g=`<g transform="rotate(-4 100 78)"><rect x="34" y="26" width="138" height="112" rx="12" fill="${c}" opacity=".22"/><rect x="28" y="20" width="138" height="112" rx="12" fill="#fff"/><path d="M28 32a12 12 0 0 1 12-12h114a12 12 0 0 1 12 12v10H28z" fill="${b}"/><circle cx="41" cy="31" r="3.500" fill="#fff"/><circle cx="52" cy="31" r="3.500" fill="${d}"/><rect x="64" y="26" width="90" height="10" rx="5" fill="#fff" opacity=".85"/><rect x="40" y="54" width="52" height="42" rx="6" fill="${a}"/><circle cx="78" cy="66" r="6" fill="${d}"/><path d="M40 96l17-20 13 12 8-7 14 15z" fill="${b}"/><path d="M104 60h48M104 74h48M104 88h32M40 110h112M40 121h70" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity=".75"/></g>`;
 else if(i.kind==='note')g=`<g transform="rotate(-4 100 75)"><path d="M46 24h108v84l-26 26H46z" fill="#fff"/><path d="M154 108l-26 26v-26z" fill="${c}" opacity=".35"/><path d="M62 52c8-12 14 10 22 0s14 8 22-1 14 8 28-1M62 72c10-10 14 8 24 0s14 6 24-1 12 4 24-1M62 92c8-8 12 6 20 0s10 4 22-1" stroke="${b}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M80 14h42v18H80z" fill="${d}" opacity=".9"/></g>`;
 else if(K[i.kind].own||K[i.kind].x)return`<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h200v150H0z" fill="${K[i.kind].d}"/><circle cx="62" cy="34" r="96" fill="${K[i.kind].c}"/><g transform="translate(58 33) scale(3.500)" fill="none" stroke="${K[i.kind].t}" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><path d="${K[i.kind].i}"/></g></svg>`;
 else g=`<circle cx="146" cy="44" r="54" fill="${d}"/><path d="M0 96c36-26 70-18 100-2s70 10 100-12v68H0z" fill="${b}"/><path d="M0 122c50-20 120-8 200-14v42H0z" fill="${c}"/>`;
 if(i.kind==='video')g+=`<circle cx="100" cy="75" r="25" fill="#fff"/><path d="M93 62.500v25a1.500 1.500 0 0 0 2.300 1.200l19-12.500a1.500 1.500 0 0 0 0-2.400l-19-12.500a1.500 1.500 0 0 0-2.300 1.200z" fill="#2a0a14"/>`;
 return`<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h200v150H0z" fill="${a}"/>${g}</svg>`}

/* a good short name: leave out the words that only say what to do, how often or how much.
   \u0001 marks a place where a date, price or repeat was taken out, so the little words that led up to it go too */
const BR=[['disney ?(?:plus|\\+)','Disney+'],['hbo ?max','HBO Max'],['youtube premium','YouTube Premium'],['youtube music','YouTube Music'],['youtube tv','YouTube TV'],['youtube','YouTube'],['apple music','Apple Music'],['apple tv','Apple TV'],['apple one','Apple One'],['icloud','iCloud'],['amazon prime','Amazon Prime'],['prime video','Prime Video'],['chat ?gpt','ChatGPT'],['netflix','Netflix'],['spotify','Spotify'],['hulu','Hulu'],['paramount ?(?:plus|\\+)','Paramount+'],['peacock','Peacock'],['audible','Audible'],['linkedin','LinkedIn'],['playstation plus|ps ?plus','PlayStation Plus'],['xbox game ?pass','Xbox Game Pass'],['tiktok','TikTok'],['iphone','iPhone'],['ipad','iPad'],['macbook pro','MacBook Pro'],['macbook air','MacBook Air'],['macbook','MacBook'],['canva','Canva'],['adobe','Adobe'],['dropbox','Dropbox'],['duolingo','Duolingo'],['claude','Claude'],['costco','Costco'],['google one','Google One']].map(([a,b])=>[RegExp('(?<![\\w])(?:'+a+')(?![\\w])','gi'),b]);
const brand=s=>BR.some(([r])=>{r.lastIndex=0;return r.test(s)});
const SV="and it|that it|that|which|and|then|but|so|it's|its|is|are|was|will|be|costs? me|costs?|costing|repeats?|repeating|repeated|renews?|renewing|recurs?|recurring|charges? me|charge[sd]?|charging|bills me|billed|billing|paid|pays?|paying|due|expires?|expiring|ends?|ending|starts?|starting|beginning|happens?|happening|comes out|goes out|coming up|every|automatically|again|please", SP1="for|on|by|at|from|to|with|about|around|only|just|of|the|a|an|i|i'm|my|or|in|until";
const LEAD1=/^(?:(?:hey|hi|ok|okay|so|um|please|can you|could you|we|also|and)\s+|i(?:'m| am|'d)?\s+(?=(?:want|need|have|got|gotta|would|like|pay|paid|paying|was|should|must|bought|signed)\b)|(?:want|need|have|got|would like|gotta|should|must)(?:\s+to)?\s+|was thinking(?:\s+(?:that|about|of))?\s+|(?:remember|remind me|don't forget|dont forget|don't let me forget)(?:\s+(?:to|about|that|of))?\s+|(?:add|track|save|keep track of|note down|write down)\s+(?!the date)(?=(?:a|an|my|the|this|new|our)\s|\S+ (?:subscription|bill|membership))|(?:pay(?:ing)?|paid)\s+for\s+|(?:my|our)\s+)/i, ART=/^(?:[Aa]n?|[Tt]he|[Tt]his|[Tt]hat)\s+(?=[a-z0-9])/;
function nameOf(t){const E=RegExp("(?:^|[\\s,])(?:"+SV+"|"+SP1+")$",'i'),B=RegExp("^(?:"+SV+"|it)(?=[\\s,]|$)",'i'),P=RegExp("^(?:"+SP1+")(?=[\\s,]|$)",'i'),only=RegExp("^(?:(?:"+SV+"|"+SP1+"|it)(?:[\\s,]+|$))+$",'i');
 const g=t.trim().split('\u0001'),n=g.length,out=[];g.forEach((s,k)=>{for(let p='';p!==s;){p=s;s=s.replace(/^[\s,:;.–-]+|[\s,:;–-]+$/g,'');if(n>1&&only.test(s)){s='';break}if(k<n-1||/\b(?:on|for|by|at|due|every|with)$/i.test(s))s=s.replace(E,'');if(k){s=s.replace(B,'').trim();if(!out.length)s=s.replace(P,'')}}if(s)out.push(s)});
 return out.join(' ').replace(/\s+/g,' ').trim()||t.replace(/[\u0001\s]+/g,' ').trim()}
/* "gym membership that renews ..." names itself: stop at the word that says what it is.
   whatever else was said goes to the note, so nothing is lost */
const NOUN='subscriptions?|memberships?|free trials?|trials?|warrant(?:y|ies)|guarantees?|bills?|insurance|mortgage|rent|loan|lease|tax(?:es)?|passport|licen[cs]e|visa|registration|appointment|reservation|checkup|check-up';
const CLAUSE="runs? out|ran out|running out|comes?|that|which|and|but|it|it's|costs?|repeats?|repeating|renews?|renewing|starts?|starting|lasts?|expires?|ends?|due|is|are|was|gets?|automatically|paid|billed|charged|every|each|per|a month|a year|a week|with a price|for the price";
const FILL=/\b(?:this much|so much|some|money|dollars?|bucks|cents?|usd|euros?|pounds?|the price|price[ds]?|cost(?:s|ing)?|total|gets?|got|last(?:s|ing)?|auto(?:matically)?|per|month(?:ly)?|year(?:ly)?|week(?:ly)?|days?|months|years|weeks|each|also|will|be|long|good|valid|next|payment|date|time|day|has|have|there|then|when|that's|it'?s?|thing|on|at|i|me|my|we|us|really|about|around|the|a|an|and|that|which|is|are|was|of|for|to|in|with|every|starts?|starting|repeats?|repeating|renews?|renewing|recurring|recurs?|ends?|ending|expires?|expiring|due|charge[sd]?|charging|billed|bills?|paid|pay|pays|paying|until|from|or|so|but|please)\b/gi;
function split1(t){const C='(?=\\s*(?:$|[,.;\\u0001]|(?:'+CLAUSE+')\\b))',trim=x=>nameOf(x).replace(/^(?:(?:\d+|one|two|three|five|ten)[ -](?:year|yr|month)s?)\s+/i,'');let m=new RegExp('^([^,;\\u0001]*?[^\\s,;\\u0001][^,;\\u0001]*?)\\s+('+NOUN+')\\b(\\s+(?:for|on|to|at|with|of)\\s+(?!\\s*\\u0001)[^,;\\u0001]*?)?'+C,'i').exec(t.trim());
 if(m){let a=m[1];for(let p='';p!==a;){p=a;a=a.replace(LEAD1,'').replace(ART,'').replace(/^(?:a|an|the|my|our|this|new|had|has|bought|got|paid|start(?:ed)?|signed up for)$/i,'').replace(/^(?:bought|got|signed up for|started|start)\s+/i,'').trim()}
  if(a&&!/^free$/i.test(a)&&!new RegExp('\\b(?:that|which|costs?|repeats?|renews?)\\b','i').test(a)&&!/^(?:renew|pay|cancel|get|call|find|book|check|change|return|sign|update)\b/i.test(a))return[a+' '+m[2]+(m[3]||''),t.trim().slice(m[0].length)]}
 m=new RegExp('^(?:(?!free trial).*?\\s)?('+NOUN+')\\s+(?:for|on|to|of|with)\\s+((?:my|the|our|a|an)\\s+)?([^,;\\u0001]+?)'+C,'i').exec(t.trim());if(m&&/^(?:sub|mem|war|gua|free|tri)/i.test(m[1])&&!/^\d/.test(m[3]))return[(/^[A-Z]/.test(m[3])&&/^the/i.test(m[2]||'')&&/^(?:sub|mem)/i.test(m[1])?'':'')+m[3]+' '+m[1].replace(/ies$/i,'y').toLowerCase(),t.trim().slice(m[0].length)];
 m=new RegExp('^(.{3,}?)\\s+(?:that(?:\'s)?|which|and it|it|and)\\s+(?=(?:[a-z]+ly\\s+)?(?:costs?|repeats?|renews?|recurs?|is|lasts?|expires?|ends?|gets|starts?|happens|charges|bills)\\b)','i').exec(t.trim());if(m&&/\u0001/.test(t))return[m[1],t.trim().slice(m[0].length)];
 return null}
const left0=x=>x.replace(/\u0001/g,' ').replace(/[$€£₪]?\d[\d.,]*/g,' ').replace(FILL,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function tidy(s,k){const was=s;for(let p='';p!==s;){p=s;const n=s.replace(LEAD1,'').replace(ART,'');if(n.trim())s=n}
 const drop=r=>{const n=s.replace(r,' ').replace(/\s+/g,' ').trim();if(n.length>1)s=n};
 if(k==='sub'){drop(/^(?:pay(?:ing)?(?: for)?|renew|start|the|my|a|an)\s+/i);if(!/\b(?:subscription|membership|trial|plan|loan|payments?|rental|lease|fees?|dues|tuition|class(?:es)?|lessons?|unit|storage|service|permit|parking|insurance|donation|allowance|savings?|box|pass|installments?|daycare|babysitter|cleaner|gardener|tutor)\b/i.test(s))s+=' subscription'}
 if(k==='bill'){drop(/^pay(?:ing)?(?: for)?\s+(?:the |my |our )?/i)}if(k==='product')drop(/^(?:buy|get|order)\s+(?:a |an |some |the |new )*/i);if(k==='place')drop(/^(?:visit|go to|check out|try)\s+(?:the |a |an )?/i);
 if(k==='war'){drop(/\s(?:has|have|had|came|comes)(?: with)?$/i);drop(/^(?:brand )?new\s+/i)}if(k==='war')drop(/\s(?:i )?(?:bought|got|purchased)$/i);if(/^(?:war|doc)$/.test(k))drop(/^(?:bought|got|purchased)\s+(?:a |an |the |my |new )*/i);
 for(const[r,b]of BR)s=s.replace(r,b);s=s.replace(/^[\s,:;.–-]+|[\s,:;–-]+$/g,'')||was;return/^[a-z][A-Z]/.test(s)?s:s.charAt(0).toUpperCase()+s.slice(1)}
/* a long thought becomes a short name, and every word of it stays in the note */
function brief(s){let a=s.split(/[.!?\n]\s|[,;]\s| (?:because|so that|which|and then|since|but) /i)[0].trim();if(a.length<6)a=s;if(a.length>60)a=a.slice(0,60).replace(/\s+\S*$/,'').replace(/\s+(?:the|a|an|to|of|for|and|in|on|with|my|at|near|we|could)$/i,'');return a}

/* understand one typed line */
const MN='jan feb mar apr may jun jul aug sep oct nov dec'.split(' '), DN='sun mon tue wed thu fri sat'.split(' ');
function parse(raw){let t=' '+raw.trim()+' ',o={title:'',kind:'',date:'',amt:'',every:'',time:'',url:'',place:'',note:''},m;
 const eat=re=>{m=t.match(re);if(m)t=t.replace(m[0],' \u0001 ');return m};
 if(eat(/\bhttps?:\/\/\S+|\bwww\.\S+|\b(?:m\.)?(?:youtube\.com|youtu\.be|(?:vm\.|vt\.)?tiktok\.com|instagram\.com|vimeo\.com|fb\.watch)\/\S+/i))o.url=m[0].replace(/^http:/i,'https:').replace(/^(?!https:)/i,'https://').replace(/[.,;:!)\]>]+$/,'');
 let host='',path='';try{const u=new URL(o.url);host=u.hostname.replace(/^www\./,'');path=decodeURIComponent(u.pathname)}catch{if(o.url)o.url=''}
 const NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
 t=t.replace(/[\u2018\u2019]/g,"'").replace(new RegExp('\\b(?:(a|'+Object.keys(NUM).slice(0,9).join('|')+') hundred(?: and)?\\s*)?((?:'+Object.keys(NUM).join('|')+')(?:[ -](?:one|two|three|four|five|six|seven|eight|nine))?)?(?=\\s+(?:dollars?|bucks|euros|cents))','gi'),(x,h,n)=>!h&&!n?x:String((h?(NUM[h.toLowerCase()]||1)*100:0)+(n?n.toLowerCase().split(/[ -]/).reduce((a,w)=>a+NUM[w],0):0)));
 t=t.replace(/(\d+)\s*(?:dollars?|bucks|euros)\s+(?:and\s+)?(\d{1,2})\s*cents?\b/i,(x,a,b)=>'$'+a+'.'+b.padStart(2,'0')).replace(/\b(\d+(?:\.\d+)?)\s*(?:usd|dollars?)\b/i,'$$$1');
 const low=t.toLowerCase();let warr=null;
 if(eat(/\b(?:with (?:an? )?)?(\d+|one|two|three|five|ten)[ -]?(year|yr|month)s?[ -]?(?:long )?(?:warranty|guarantee)\b/i)){const n={one:1,two:2,three:3,five:5,ten:10}[m[1].toLowerCase()]||+m[1];warr=n*(/^m/i.test(m[2])?1:12)}
 else if(/\b(?:warranty|guarantee)\b/i.test(t)&&(eat(/\b(?:(?:that |which |it )?(?:lasts?|is|good|valid|runs)(?: for)? |for |of )(\d+|a|one|two|three|four|five|six|ten)[ -]?(year|yr|month)s?(?: long)?\b/i)||eat(/\b(\d+|one|two|three|four|five|six|ten)[ -](year|yr|month)s?\b(?=[^\u0001]*\b(?:warranty|guarantee))/i)||eat(/(?<=\b(?:warranty|guarantee)\b.*)\b(\d+|one|two|three|four|five|six|ten)[ -]?(year|yr|month)s?\b/i)))warr=(NUM[m[1].toLowerCase()]||(m[1].toLowerCase()==='a'?1:+m[1]))*(/^m/i.test(m[2])?1:12);
 if(eat(/\b(?:at )?(\d{1,2})(?::(\d\d))?\s?(am|pm)\b/i))o.time=String(m[1]%12+(/p/i.test(m[3])?12:0)).padStart(2,'0')+':'+(m[2]||'00');
 else if(eat(/\bat (\d{1,2}):(\d\d)\b/i)&&+m[1]<24)o.time=m[1].padStart(2,'0')+':'+m[2];
 else if(eat(/\bat (noon|midnight)\b/i))o.time=/n/i.test(m[1][0])?'12:00':'00:00';
 else if(!/\bevery (?:month|year)\b/i.test(t)&&eat(/\bat (\d|1[0-2])(?= *(?:$|,|\.|on\b|with\b|at\b|every\b|tomorrow|today|tonight|this\b|next\b))/i)){const n=+m[1];o.time=String(/\b(?:tonight|night|evening|dinner|movie|concert|party|game|drinks|bar|date)\b/i.test(t)||n<8?n%12+12:n).padStart(2,'0')+':00'}
 const NW={a:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,other:2,second:2,third:3,fourth:4,sixth:6,'couple of':2,'couple':2,'few':3},UW={day:'d',night:'d',morning:'d',evening:'d',week:'w',month:'m',year:'y'};
 if(eat(/\b(?:every|each|once every)\s+(?:(?:a\s+)?(couple(?: of)?|few)\s+|(\d{1,3})(?:st|nd|rd|th)?[\s-]+|(one|two|three|four|five|six|seven|eight|nine|ten|twelve|other|second|third|fourth|sixth)\s+)?(?:single\s+)?(day|night|morning|evening|week|month|year)s?\b/i)||eat(/\bevery()()() (?:blank|x|_+|\.{2,}) (day|week|month|year)s?\b/i))o.every=evC(UW[m[4].toLowerCase()],m[2]?+m[2]:NW[(m[1]||m[3]||'a').toLowerCase()]);
 else if(eat(/\b(once|twice|(?:two|three|four|six|\d{1,2})(?: times|x)) (?:a|per|each|every) (week|month|year)\b/i)){const w=m[1].toLowerCase().replace(/ times|x$/,''),n=({once:1,twice:2})[w]||NW[w]||+w,u=m[2].toLowerCase();o.every=n===1?evC(UW[u],1):u==='year'&&12%n===0?evC('m',12/n):u==='year'&&n===12?'month':u==='month'&&n===2?'w2':''}
 else for(const[k,re]of[['w2',/\b(?:bi-?weekly|fortnightly|every fortnight)\b/i],['m2',/\bbi-?monthly\b/i],['half',/\b(?:semi-?annual(?:ly)?|bi-?annual(?:ly)?|half-?yearly)\b/i],['quarter',/\bquarterly\b/i],['d1',/\bdaily\b/i],['week',/\bweekly\b|\b(?:a|per) week\b|\/w(?:ee)?k\b/i],['month',/\bmonthly\b|\b(?:a|per) month\b|\/mo(?:nth)?\b/i],['year',/\b(?:yearly|annual(?:ly)?)\b|\b(?:a|per) year\b|\/y(?:ea)?r\b/i]])if(eat(re)){o.every=k;break}
 if(o.every)eat(/\b(?:a|per|each|every) (?:month|year|week)\b/i);
 if(!o.every&&eat(/\b(?:every|each) (?=(?:\d{1,2}(?:st|nd|rd|th)|first|last day) (?:day )?of (?:the|each|every) month\b)/i)){o.every='month'}
 if(!o.every&&eat(/\bevery other (?=(?:sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)day)/i))o.every='w2';
 if(!o.every&&new RegExp('\\bevery (?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\b','i').test(t)&&eat(/\bevery (?=[a-z]{3})/i))o.every='year';
 if(!o.every&&eat(/\b(?:on )?(?=(?:sun|mon|tues|wednes|thurs|fri|satur)days\b)/i))o.every='week';
 if(!o.every&&eat(/\bevery (?=(?:sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)day)/i))o.every='week';
 const mk=(y,a,b)=>{const d=new Date(y,a,b);return d.getMonth()===a?d:null},fut=(a,b)=>{let d=mk(now().getFullYear(),a,b);if(d&&d<now())d=mk(now().getFullYear()+1,a,b);return d};let d=null;
 const M='(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?',L='(?:(?:on|by|until|expires?|due|ends?|renews?|starting|starts?|beginning|from)\\s+)*(?:the\\s+)?';
 if(eat(/\b(\d{4})-(\d\d)-(\d\d)\b/))d=mk(+m[1],m[2]-1,+m[3]);
 else if(eat(new RegExp('\\b'+L+M+'\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?\\b','i')))d=m[3]?mk(+m[3],MN.indexOf(m[1].toLowerCase()),+m[2]):fut(MN.indexOf(m[1].toLowerCase()),+m[2]);
 else if(eat(new RegExp('\\b'+L+'(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?'+M+'(?:,?\\s+(\\d{4}))?\\b','i')))d=m[3]?mk(+m[3],MN.indexOf(m[2].toLowerCase()),+m[1]):fut(MN.indexOf(m[2].toLowerCase()),+m[1]);
 else if(eat(new RegExp('\\b'+L+M+'\\s+(\\d{4})\\b','i')))d=mk(+m[2],MN.indexOf(m[1].toLowerCase()),1);
 else if(eat(/\b(?:on |by |due )?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/))d=m[3]?mk(+m[3]<100?2000+ +m[3]:+m[3],m[1]-1,+m[2]):fut(m[1]-1,+m[2]);
 else if(eat(/\b(?:on |by |due |at |starting )*(?:the )?(?:last day|end) of (?:the|each|every|this) month\b/i)||o.every==='month'&&eat(/\b(?:on |by |at )*the (?:last day|end)\b(?: of)?/i))d=new Date(now().getFullYear(),now().getMonth()+1,0),o.dom=31;
 else if(eat(/\b(?:on |by |due |starting )*(?:the )?(?:first|1st)(?: day)? of (?:the|each|every|next) month\b/i)||o.every==='month'&&eat(/\b(?:on |by )*the first\b(?: of)?/i))d=addM(new Date(now().getFullYear(),now().getMonth(),1),1);
 else if(eat(/\b(?:starting |starts |due |by )*next (week|month|year)\b/i))d=/w/i.test(m[1])?plus(7):addM(now(),/m/i.test(m[1])?1:12);
 else if(eat(/\b(?:on |for )?(?:this |the )weekend\b/i))d=plus((6-now().getDay()+7)%7);
 else if(eat(/\bon christmas\b/i))d=fut(11,25);
 else if(eat(/\b(?:on |by )?the (\d{1,2})(?:st|nd|rd|th)?\b|\b(\d{1,2})(?:st|nd|rd|th)\b/i)){const n=+(m[1]||m[2]);if(n>0&&n<32){d=new Date(now().getFullYear(),now().getMonth(),n);if(d<now()||d.getDate()!==n)d=addM(new Date(now().getFullYear(),now().getMonth(),1),1),d.setDate(Math.min(n,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}}
 else if(eat(/\b(?:due |ends? |by |on )*(today|tonight|tomorrow)\b/i))d=plus(/tomorrow/i.test(m[1])?1:0);
 else if(eat(/\b(?:ends? |due )*in (\d+|a|an|one|two|three|four|five|six) (day|week|month|year)s?\b/i)){const n={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6}[m[1].toLowerCase()]||+m[1],u=m[2].toLowerCase();d=u==='day'?plus(n):u==='week'?plus(7*n):addM(now(),n*(u==='year'?12:1))}
 else if(eat(/\b(?:on |by |this |next )?(sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)days?\b/i)){const n=(DN.indexOf(m[1].toLowerCase().slice(0,3))-now().getDay()+7)%7||7;d=plus(n)}
 if(eat(/(?:\bfor )?[$€£₪]\s?(\d[\d,]*(?:\.\d{1,2})?)/i)||eat(/(\d[\d,]*(?:\.\d{1,2})?)\s?(?:[$€£₪]|dollars|euros|bucks)/i)||eat(/\b(\d+\.\d\d)\b/)||eat(/\b(?:costs?|costing|pay(?:ing)?|paid|price(?:d at)?)\s+(?:me\s+)?(?:about\s+)?(\d+)\b/i)||(/\b(?:bill|rent|insurance|mortgage)\b/i.test(t)&&eat(/\b((?!(?:19|20)\d\d\b)\d+)\b(?!\s*(?:st|nd|rd|th|years?|months?|days?|weeks?))/i))||(o.every&&eat(/\b(\d+)\b/)))o.amt=+m[1].replace(/,/g,'');
 if(warr)d=addM(d||now(),warr);
 if(d)o.date=iso(d);if(o.time&&!o.date)o.date=iso(now());
 /* said how often but not when: count from today, and say so on the card */
 if(o.every&&!o.date){o.date=iso(step({...o,date:iso(now())},1));o.guess=true}
 t=t.replace(/^\s*(?:i(?:'m| am| just)?\s+)?(?:subscribed|signed up)\s+(?:to|for)\s+/i,'subscription to ').replace(/\b(?:has|have|comes with|came with|got)(?=\s*(?:an?\s*)?\u0001[^\u0001]*\b(?:warranty|guarantee)\b)/i,' ');
 const named=t.match(/\b(?:called|named|titled)\s+["“']?([^"”,.;\n\u0001]{2,60})/i),cutAt=!named&&!host&&split1(t);o.title=named?nameOf(named[1]+' \u0001'):cutAt?nameOf(cutAt[0]):nameOf(t);if(cutAt&&left0(cutAt[1]))o.note=raw.trim();
 if(!o.title&&host){const p=/youtu|tiktok|instagram/.test(host)?'':path.split('/').filter(x=>/[a-z]{3,}[-_ +][a-z]/i.test(x)).pop();o.title=p?p.replace(/\.\w+$/,'').replace(/[-_+]+/g,' '):/youtu/.test(host)?'YouTube video':/tiktok/.test(host)?'TikTok video':/instagram/.test(host)?'Instagram post':host}
 if(!/^[a-z][A-Z]/.test(o.title))o.title=o.title.charAt(0).toUpperCase()+o.title.slice(1);
 const H=re=>re.test(host+path),W=re=>re.test(low);
 o.kind=warr||W(/\b(warranty|guarantee)\b/)?'war':W(/\b(passport|licen[sc]e|visa|certificate|id card|registration)\b/)?'doc':
 host?(/youtu|tiktok|vimeo|instagram|twitch/.test(host)?'video':H(/maps\.|\/maps|goo\.gl|tripadvisor|airbnb|booking\.com/)?'place':H(/recipe|cook|food/)?'recipe':H(/amazon|etsy|ebay|ikea|shop|store|product/)?'product':'article'):
 (o.every||o.amt||o.date)&&W(/\b(rent|electric\w*|water bill|gas bill|internet|phone bill|insurance|mortgage|bills?|tax)\b/)?'bill':W(/\b(subscriptions?|trials?|memberships?|renews?|subscribed)\b/)||(o.every&&o.amt&&!W(/\b(hair ?cut|barber|nails|massage|vet|dentist|doctor|filter|medicine|vitamins|lessons?|groceries|oil change|clean\w*|tires?)\b/))?'sub':
 o.every?'oth':o.date?(W(/\b(return|change|replace|renew|service|call|clean|check|lent|borrowed|pick up|submit|send|mail|finish|turn in|drop off|order|water|feed|wash|email|text|reply)\b/)?'oth':'plan'):
 W(/\brecipe\b/)?'recipe':W(/\bvideo\b/)?'video':W(/\b(restaurant|caf[eé]|museum|visit|hotel|beach|bar in|park|trail|island)\b/)?'place':o.amt||W(/\bbuy\b|\bwant (?!to\b)/)?'product':'note';
 if(o.kind==='note'&&/\bremind me\b/.test(low))o.kind='oth';if(o.kind==='note'&&brand(o.title)&&o.every)o.kind='sub';
 if(o.title&&!host)o.title=tidy(o.title,o.kind);
 if(o.kind==='note'&&o.title.length>60){o.note=raw.trim();o.title=brief(o.title)}
 if(o.kind==='war'&&!/warranty|guarantee/i.test(o.title))o.title=(o.title+' warranty').trim();
 if(o.kind==='war'&&/^warranty/i.test(o.title)===false)o.title=o.title.replace(/\s+/g,' ');
 return o}

