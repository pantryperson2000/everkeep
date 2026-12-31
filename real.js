/* things that look like the real thing: a recipe card, a snapshot, a price tag, a store receipt, a paper bill, a ticket, a member card, a folder.
   each one can be switched off by itself here (put a 0): that kind then looks exactly as it did before */
const REAL={recipe:1,place:1,product:1,war:1,bill:1,plan:1,sub:1,doc:1};
const RL={
on:i=>!!REAL[i?.kind]&&!!BASE[i.kind],
ink:(t,c,x='')=>`<i class="inks${x}" style="--k:${c}">${t}</i>`,
/* a small steady tilt that belongs to the thing, so the page looks laid out by hand */
lean:(i,m=1.5)=>`--tl:${((hashOf(i.id||'x')%200/100-1)*m).toFixed(2)}deg`,
bars(i){let h=hashOf(i.id||i.title||'x'),x=0,r='';while(x<150){h=(h*1103515245+12345)>>>0;const w=1+(h>>>16)%3,g=1+(h>>>20)%3;r+=`<rect x="${x}" width="${w}" height="34"/>`;x+=w+g}return`<svg class="bars" viewBox="0 0 150 34" preserveAspectRatio="none" aria-hidden="true">${r}</svg>`},
/* how tall a tile is next to its width, for sharing them out over the columns */
high(i){const w=i.title.length>16?.14:0;return i.kind==='recipe'?(this.shot(i)?.98+Math.min(2,lines(i.ing).length)*.15:.36+Math.min(5,lines(i.ing).length)*.15)+w+.12:i.kind==='place'?1.42+w:1.72+w},
wide:i=>i.amt&&money(i.amt).length>8?' wid':'',
shot:i=>!!(picOf(i)||i.url||!lines(i.ing).length),

/* ---------- on the Save page ---------- */
tile(i){const t=esc(i.title),id=esc(i.id),g=lines(i.ing),open=`class="pin rlt rlt-${i.kind}" data-f="p${id}" data-a="open" data-id="${id}"`,city=placePic(i)?.city?'Photo of '+esc(placePic(i).from):'';
 if(i.kind==='recipe')return`<button ${open} style="${this.lean(i)}" aria-label="${t}, recipe"><span class="ob rcard"><span class="rtw"><b class="rt">${t}</b></span>${this.shot(i)?`<div class="pic">${cover(i)}</div>`:''}${g.length?`<span class="rl3">${g.slice(0,this.shot(i)?2:5).map(x=>`<span>${esc(x)}</span>`).join('')}</span>`:''}</span></button>`;
 if(i.kind==='place')return`<button ${open} style="${this.lean(i,1.9)}" aria-label="${t}, place"><span class="ob polar"><i class="wash"></i><div class="pic">${cover(i)}</div><b class="pcap">${t}</b><small>${esc(i.place&&!i.title.toLowerCase().includes(i.place.toLowerCase())?i.place:'')}${city&&i.place?'. ':''}${city}</small></span></button>`;
 return`<button ${open} aria-label="${t}, want to buy${i.amt?', '+money(i.amt):''}${i.got?', bought':''}"><span class="swing">${this.str}<span class="ob ptag">${this.tagIn(i,`<b class="tt">${t}</b>`)}</span></span></button>`},
str:'<svg class="str" viewBox="0 0 60 44" aria-hidden="true"><path d="M30 1C20 14 26 30 29.500 42M30 1c10 13 4 29 .500 41" fill="none" stroke="#b79b6c" stroke-width="1.700" stroke-linecap="round"/><circle cx="30" cy="3" r="2.600" fill="#8d9098"/></svg>',
tagIn(i,h){return`<i class="hole"></i><div class="pic">${cover(i)}</div>${h}<span class="pr${this.wide(i)}">${i.amt?money(i.amt):''}</span>${i.got?this.ink('Got it','#14803c'):''}`},

/* ---------- when it is open, and while it is being typed ---------- */
hero(i){const t=esc(i.title||'Name'),view=dr?.mode==='view',id=i.id||'x',d=i.date?D(i.date):null,n=left(i);
 switch(i.kind){
 case'recipe':{const vd=vidOf(i);return`<div class="h2s"><div class="ob rcard lg${view?'':' ed'}" style="${this.lean(i,.7)}"><div class="rh"><h2>${t}</h2></div>${vd||!this.shot(i)&&view||!view&&!picOf(i)?'':`<div class="pic">${cover(i)}</div>`}${view?this.cook(i):''}<p class="frm">${first()&&view?'From the kitchen of '+esc(first()):'Recipe'}${i.created&&view?'<span>'+cap(ago(i.created))+'</span>':''}</p></div></div>`}
 case'place':return`<div class="h2s"><div class="ob polar lg${view?'':' ed'}" style="${this.lean(i,1.3)}"><i class="wash"></i><div class="pic">${cover(i)}</div><h2>${t}</h2>${i.place?`<p class="wh">${esc(i.place)}</p>`:''}</div>${i.created&&view?`<p class="sub ct">Saved ${ago(i.created)}</p>`:''}<p class="cred">${credit(placePic(i))}</p><div class="spots" data-sp="${esc(picKey(i))}">${spotRows(i)}</div></div>`;
 case'product':return`<div class="h2s tgw${view?'':' ed'}"><div class="swing">${this.str}<div class="ob ptag lg">${this.tagIn(i,`<h2>${t}</h2>`)}</div></div>${i.created&&view?`<p class="sub ct">Saved ${ago(i.created)}</p>`:''}</div>`;
 case'war':return`<div class="rcw${view?'':' ed'}"><div class="prn"><div class="ob rcpt"><h2>${t}</h2><p class="wt">${/warranty/i.test(i.title||'')?'':'Warranty'}</p><dl>${i.amt?`<div><dt>Price paid</dt><dd>${money(i.amt,1)}</dd></div>`:''}${i.created?`<div><dt>Added</dt><dd>${fmt(iso(new Date(i.created)),{month:'short',day:'numeric',year:'numeric'})}</dd></div>`:''}<div><dt>Covered until</dt><dd>${d?fmt(i.date,{month:'short',day:'numeric',year:'numeric'}):'No date'}</dd></div></dl><p class="tl"><span>${n==null?'Time left':n<0?'Ended':'Time left'}</span><b>${n==null?'?':n<0?span(n)+' ago':n<1?'Last day':span(n)}</b></p>${this.bars(i)}${n!=null&&n<0?this.ink('Ended','#6b7080'):''}</div></div><i class="prslot"></i></div>`;
 case'bill':{const late=!i.done&&n!=null&&n<0&&!auto(i),L=i.lp||i.pd?.at(-1)?.[0];return`<div class="ob pbill${i.done?' pd1':''}" ${kc('bill')}><div class="bh"><span class="bub">${ic(icoOf(i))}</span><h2>${t}</h2>${late?this.ink('Late','#fff',' sm'):auto(i)&&!i.done?this.ink('Autopay','#fff',' sm'):''}</div><div class="bb"><div><small>${vary(i)?'Usually about':'Amount'}</small><b class="am${this.wide(i)}">${i.amt?money(i.amt):'Not set'}</b></div><div class="du">${i.done?this.ink('Paid','#c8102e',' sm'):''}<small>${auto(i)?'Pays itself on':n!=null&&n<0?'Was due':'Due'}</small><b>${d?fmt(i.date,{month:'short',day:'numeric'}):'No date'}</b></div></div><div class="bs"><span>${i.every?EV[i.every]:'One time'}</span><span>${L?'Last paid '+fmt(L):''}</span></div></div>`}
 case'plan':return`<div class="ob tkt${i.done?' torn':''}" ${kc('plan')}><div class="tm"><small>Plan</small><h2>${t}</h2><p>${[i.time&&clock(i.time),i.place&&esc(i.place),i.amt&&money(i.amt)].filter(Boolean).map(x=>`<span>${x}</span>`).join('')||`<span>${i.every?EV[i.every]:n==null?'No date yet':cap(inN(n))}</span>`}</p></div><div class="ts">${d?`<small>${d.toLocaleDateString('en-US',{month:'short'})}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-US',{weekday:'short'})}</small>`:'<b>?</b><small>Date</small>'}</div></div>`;
 case'sub':{const face=`<i class="sheen"></i>${ic(icoOf(i),'ic ghost')}<div class="mt"><button class="bub" ${view?'data-a="edit" data-f="icon"':'data-a="icq"'} aria-label="Change icon">${ic(icoOf(i))}<i>${ic(IC.edit)}</i></button><small>${trial(i)?'Free trial':i.done&&i.gone?'Cancelled':'Member'}</small></div><h2>${t}</h2><div class="mb"><span>${i.amt?money(i.amt)+(i.every?' '+EV[i.every].toLowerCase():''):i.every?EV[i.every]:'Subscription'}</span>${i.created?`<span>Since ${new Date(i.created).toLocaleDateString('en-US',{month:'short',year:'numeric'})}</span>`:''}</div>`;return`<div class="mcw${i.done&&i.gone?' snip':''}"><div class="ob mcard" ${kc('sub')}>${face}</div>${i.done&&i.gone?`<div class="ob mcard half2" ${kc('sub')} inert aria-hidden="true">${face}</div>`:''}</div>`}
 case'doc':return`<div class="ob fold"><i class="fb"></i><i class="fp"></i><div class="ff"><span class="ft">Document</span><div class="fl"><h2>${t}</h2><p>${d?(n<0?'Expired ':'Expires ')+fmt(i.date,{month:'long',day:'numeric',year:'numeric'}):'No date yet'}</p></div>${n!=null&&n<0?this.ink('Expired','#c8102e'):''}</div></div>`}
 return''},
/* the ingredients are ticked off with a pen, right on the card */
cook(i){const g=lines(i.ing),s=lines(i.steps),t=i.tk||[];return(g.length?`<h3>Ingredients</h3><div class="ingr2">${g.map((x,n)=>`<button role="checkbox" aria-checked="${t.includes(n)}" data-a="tick" data-n="${n}"><i>${ic(IC.check)}</i><span><u>${esc(x)}</u></span></button>`).join('')}</div><button class="link untick" data-a="untick" ${t.length?'':'hidden'}>Clear Ticks</button>`:'')+(s.length?`<h3>Steps</h3><ol class="cook2">${s.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:'')},

/* ---------- each one has a single move of its own ---------- */
enter(root){const o=root?.querySelector('#pre .ob');if(!o||calm())return;const at=300;
 if(o.matches('.polar')){const p=o.querySelector('.pic');p.animate([{filter:'brightness(1.9) contrast(.35) sepia(.7) saturate(.4)'},{filter:'brightness(1.35) contrast(.7) sepia(.35) saturate(.8)',offset:.45},{filter:'none'}],{duration:1700,delay:at-120,easing:'ease-out',fill:'backwards'})}
 else if(o.matches('.rcpt')){const w=o.closest('.prn'),sl=root.querySelector('.prslot');w.classList.add('prgo');const k=[],N=9;for(let n=0;n<=N;n++){const y=-104*(1-n/N);k.push({transform:`translateY(${y}%)`,offset:Math.min(1,n/N)});if(n<N)k.push({transform:`translateY(${y}%)`,offset:(n+.42)/N})}
  const a=o.animate(k,{duration:1050,delay:at,fill:'backwards',easing:'linear'});sl.animate([{opacity:0,transform:'scaleX(.8)'},{opacity:1,transform:'none',offset:.12},{opacity:1,offset:.85},{opacity:0}],{duration:at+1250,fill:'both'});const end=()=>w.classList.remove('prgo');a.finished.then(()=>{end();move(o,[{transform:'translateY(7px)'},{transform:'none'}],SP.pop)},end)}
 else if(o.matches('.ptag'))setTimeout(()=>TAGS.hit(o.closest('.swing'),1),at);
 else if(o.matches('.fold'))move(o.querySelector('.fp'),[{transform:'translateY(58px)'},{transform:'none'}],SP.pop,{delay:at});
 else if(o.matches('.mcard'))o.querySelectorAll('.sheen').forEach(s=>s.animate([{transform:'translateX(-130%) skewX(-18deg)'},{transform:'translateX(230%) skewX(-18deg)'}],{duration:1150,delay:at+80,easing:'cubic-bezier(.4,0,.3,1)'}));
 else if(o.matches('.tkt'))move(o.querySelector('.ts'),[{transform:'rotate(7deg)'},{transform:'none'}],SP.pop,{delay:at+60});
 else if(o.matches('.rcard'))move(o,[{transform:'rotate(-3deg) translateY(16px)'},{transform:'rotate(var(--tl,0deg))'}],SP.pop,{delay:at-160});
 const st=o.querySelector('.inks');if(st)this.slam(st,at+(o.matches('.rcpt')?1150:260),1)},
/* a rubber stamp comes down, and what it hits gives a little */
slam(st,delay=0,soft){const r=getComputedStyle(st).rotate;st.animate([{scale:2.7,opacity:0,rotate:r==='none'?'0deg':r},{scale:.93,opacity:1,offset:.62},{scale:1}],{duration:300,delay,fill:'backwards',easing:'cubic-bezier(.5,0,.9,.6)'});
 const o=st.closest('.ob');if(o)o.animate([{translate:'0 0'},{translate:'0 5px',offset:.3},{translate:'0 -1px',offset:.65},{translate:'0 0'}],{duration:260,delay:delay+185});if(!soft)setTimeout(()=>buzz([22,30,10]),delay+185)},
/* pay it, do it, cancel it, buy it: shown on the thing itself before the card goes away */
can:(i,ks)=>ks.includes(i?.kind)&&RL.on(i)&&dlg.open&&!shutting&&dr?.mode==='view'&&dr.i?.id===i.id&&!!$('#pre .ob')&&!calm(),
async act(i,then){if(this.busy)return;this.busy=1;const s=$('.sheet'),o=$('#pre .ob');s.inert=true;const wait=t=>new Promise(r=>setTimeout(r,t));
 try{if(s.scrollTop>30){s.scrollTo({top:0,behavior:'smooth'});await wait(320)}let t=760;
  if(i.kind==='bill'){o.insertAdjacentHTML('beforeend',this.ink('Paid','#c8102e'));this.slam(o.lastElementChild);t=950}
  else if(i.kind==='product'){o.querySelector('.inks')?.remove();o.insertAdjacentHTML('beforeend',this.ink('Got it','#14803c'));this.slam(o.querySelector('.inks'));t=950;setTimeout(()=>TAGS.hit(o.closest('.swing'),1.25),190)}
  else if(i.kind==='plan'){const p=o.querySelector('.ts');buzz(6);setTimeout(()=>buzz([5,40,5,40,14]),120);p.animate([{transform:'none',easing:'cubic-bezier(.4,0,.6,1)'},{transform:'rotate(9deg) translateX(3px)',offset:.24},{transform:'rotate(13deg) translateX(9px)',offset:.36,easing:'cubic-bezier(.45,0,.9,.5)'},{transform:'rotate(38deg) translate(70px,300px)',opacity:0}],{duration:900,fill:'forwards'});o.querySelector('.tm').animate([{translate:'0 0'},{translate:'2px 0',offset:.3},{translate:'-5px 0',offset:.42},{translate:'0 0'}],{duration:620});t=880}
  else if(i.kind==='sub'){const w=o.parentElement,c=o.cloneNode(true);c.classList.add('half2');c.inert=true;buzz(10);const sc=document.createElement('i');sc.className='scz';sc.innerHTML=ic('M7 4l8.500 12M17 4L8.500 16M6 15.500a3 3 0 1 0 0 6 3 3 0 1 0 0-6M18 15.500a3 3 0 1 0 0 6 3 3 0 1 0 0-6');w.append(sc);const H=w.offsetHeight;sc.animate([{transform:`translate(-50%,${H+10}px)`},{transform:`translate(-50%,-34px)`}],{duration:430,easing:'cubic-bezier(.4,0,.5,1)',fill:'both'});[...Array(4)].forEach((_,n)=>sc.firstChild.animate([{transform:'scaleX(1)'},{transform:'scaleX(.5)'},{transform:'scaleX(1)'}],{duration:108,delay:n*108}));
   await wait(400);w.append(c);w.classList.add('snip','snapn');buzz(16);const f=(e,x,r)=>e.animate([{transform:'none',opacity:1,easing:'cubic-bezier(.2,.7,.4,1)'},{transform:`translateX(${x*9}px) rotate(${r*3}deg)`,opacity:1,offset:.3,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${x*46}px,340px) rotate(${r*26}deg)`,opacity:0}],{duration:760,fill:'forwards'});f(o,-1,-1);f(c,1,1);t=600}
  await wait(t)}catch{}finally{this.busy=0;if(s.isConnected)s.inert=false}then()}};

/* a price tag hangs on a string. it is a real pendulum: gravity pulls it straight, the string holds it,
   air slows it down, and the page moving under it pushes it around */
const TAGS={m:new Map,raf:0,
seek(){const now=new Set(document.querySelectorAll('.swing'));for(const e of this.m.keys())if(!now.has(e))this.m.delete(e);for(const e of now)if(!this.m.has(e)){const id=e.closest('[data-id]')?.dataset.id||'x',h=hashOf(id),k=this.was?.get(id)||{a:((h%100)/100-.5)*.05,v:0};this.m.set(e,{a:k.a,v:k.v,s:h&1?1:-1,k:.8+(h>>4)%40/100,L:e.closest('.tgw')?1.5:1,id});this.lay(e)}},
lay(e){const s=this.m.get(e);if(s)e.style.transform=Math.abs(s.a)<.0004?'':`rotate(${s.a.toFixed(4)}rad)`},
hit(e,v){if(calm()||!e)return;this.seek();const s=this.m.get(e);if(!s)return;s.v+=v;this.go()},
go(){if(!this.raf&&!calm()){this.last=performance.now();this.raf=requestAnimationFrame(t=>this.step(t))}},
step(t){this.raf=0;const dt=Math.min(.034,(t-this.last)/1000);this.last=t;const y=scrollY;this.sv=lerp(this.sv||0,dt?(y-(this.sy??y))/dt:0,.35);const ay=dt?(this.sv-(this.ov||0))/dt:0;this.sy=y;this.ov=this.sv;let more=Math.abs(this.sv)>4;
 for(const[e,s]of this.m){if(!e.isConnected){this.m.delete(e);continue}if(s.held){this.lay(e);more=true;continue}
  const h=dt/4,g=46/s.L*clamp(1+ay/14000,.35,2.2),wind=e.closest('dialog')?0:clamp(this.sv/1500,-1.6,1.6)*s.s*s.k*9;for(let k=0;k<4;k++){s.v+=(-g*Math.sin(s.a)-1.9*s.v-.25*s.v*Math.abs(s.v)+wind)*h;s.a+=s.v*h}
  s.a=clamp(s.a,-1.1,1.1);if(Math.abs(s.a)+Math.abs(s.v)*.15>.0015)more=true;else if(!wind){s.a=s.v=0}this.lay(e)}
 this.was=new Map([...this.m].map(([,s])=>[s.id,{a:s.a,v:s.v}]));if(more&&this.m.size)this.raf=requestAnimationFrame(t=>this.step(t))},
mount(){this.seek();if([...this.m.values()].some(s=>s.v))this.go()}};
addEventListener('scroll',()=>{if(TAGS.m.size){TAGS.sy??=scrollY;TAGS.go()}},{passive:true});
/* the open tag can be pulled and let go; a member card leans toward the finger and catches the light */
dlg.addEventListener('pointerdown',e=>{if(e.button||calm())return;const w=e.target.closest('.tgw .swing'),c=!w&&e.target.closest('.mcard');if(!w&&!c||e.target.closest('button'))return;const el=w||c;let on=false;const x0=e.clientX,y0=e.clientY;
 if(w)TAGS.seek();const s=w&&TAGS.m.get(w),r=el.getBoundingClientRect(),top=r.top;let px=0,pt=0;const a0=s?s.a-Math.atan2(-(x0-(r.left+r.width/2)),Math.max(60,y0-top)):0;
 const lean=x=>{const X=clamp((x.clientX-r.left)/r.width,0,1),Y=clamp((x.clientY-r.top)/r.height,0,1);c.style.transition='transform .12s';c.style.transform=`perspective(700px) rotateY(${(X-.5)*22}deg) rotateX(${(.5-Y)*18}deg) scale(1.015)`;c.style.setProperty('--sx',X*100+'%');c.style.setProperty('--sy',Y*100+'%');c.classList.add('lits')};
 const mv=x=>{if(x.pointerId!==e.pointerId)return;if(!on){if(Math.hypot(x.clientX-x0,x.clientY-y0)<5)return;if(w&&Math.abs(x.clientY-y0)>Math.abs(x.clientX-x0))return up(x);on=true;try{el.setPointerCapture(e.pointerId)}catch{}buzz(6)}
  if(w){const a=clamp(a0+Math.atan2(-(x.clientX-(r.left+r.width/2)),Math.max(60,x.clientY-top)),-1,1),t=performance.now();if(t>pt+4){s.v=lerp(s.v,(a-px)/((t-pt)/1000),pt?.5:0);px=a;pt=t}s.a=a;s.held=true;TAGS.go()}else lean(x)};
 const up=x=>{if(x.pointerId!==e.pointerId)return;for(const t of['pointermove','pointerup','pointercancel'])removeEventListener(t,t==='pointermove'?mv:up);if(s){s.held=false;if(on){if(performance.now()-pt>90)s.v=0;s.v=clamp(s.v,-9,9);TAGS.go()}}else{const f=c.style.transform;c.style.transition='';c.style.transform='';c.classList.remove('lits');if(f)move(c,[{transform:f},{transform:'none'}],SP.pop)}};
 if(c&&e.pointerType!=='mouse')lean(e);addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
