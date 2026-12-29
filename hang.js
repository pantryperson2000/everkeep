/* notes on the Save page hang from a pin. each one is a real sheet of paper: a body with weight that swings,
   flutters when the page moves, comes off the wall when pulled hard enough, and flies back to its pin when let go */
const NAILS={butter:['#ff6b5e','#c81e14'],blush:['#5aa9ff','#0a5fd0'],sky:['#ffb54a','#d97200'],mint:['#c98bff','#7a35c9'],snow:['#ff6b5e','#c81e14'],night:['#ffe270','#d9a400']};
const hashOf=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
function notePin(i){const pc=own1(PAPER,i.pc,'butter'),[a,b]=NAILS[pc],t=i.note||'',pic=mine(i),r=t.length>90||t.split('\n').length>5?'4/5':t.length<28?'1/.86':'1/1';
 return`<button class="pin nt" data-f="p${esc(i.id)}" data-a="open" data-id="${esc(i.id)}" aria-label="${esc(i.title)}, note"><span class="paper${pic?' pola':''}" ${padA(i)}><span class="face1" style="aspect-ratio:${pic?'1/1.14':r}">${pic?`<i class="shot">${IMG(pic)}</i><em>${esc(i.title)}</em>`:padS(i)}</span><i class="curl"></i></span><i class="nail" style="--n1:${a};--n2:${b}"></i></button>`}
/* the grid, in real columns: a swinging note has to be able to cross into the next one */
const WQ=[matchMedia('(min-width:1040px)'),matchMedia('(min-width:760px)')], cols=()=>WQ[0].matches?4:WQ[1].matches?3:2;
const tallness=i=>i.kind==='note'?(mine(i)?1.14:(i.note||'').length>90||(i.note||'').split('\n').length>5?1.25:(i.note||'').length<28?.86:1)+.16:(tallOf(i)?4/3:({place:1.25,recipe:1,article:1.25,product:1})[i.kind]||.75)+.4+(i.title.length>20?.13:0);
function wallOf(l){const n=cols(),h=l.map(tallness);let lo=Math.max(...h),hi=h.reduce((a,b)=>a+b,0);const fit=m=>{let c=1,s=0;for(const x of h){if(s+x>m){c++;s=0}s+=x}return c<=n};for(let k=0;k<24;k++){const m=(lo+hi)/2;if(fit(m))hi=m;else lo=m}
 const out=[[]];let s=0;l.forEach((i,k)=>{if(s+h[k]>hi+1e-6&&out.length<n){out.push([]);s=0}out.at(-1).push(i);s+=h[k]});while(out.length<n)out.push([]);
 return`<div class="wall">${out.map(c=>`<div>${c.map(i=>pin(i).replace('class="pin','class="pin r')).join('')}</div>`).join('')}</div>`}
for(const m of WQ)m.addEventListener('change',()=>{if(tab==='save')redraw()});

const HANG={m:new Map,raf:0,last:0,sy:0,V:0,on:false,held:null,G:2900,HY:11,
io:new IntersectionObserver(l=>{for(const e of l){const s=HANG.m.get(e.target.dataset.id);if(s)s.vis=e.isIntersecting}HANG.wake()},{rootMargin:'120px'}),
mount(){this.io.disconnect();const els=tab==='save'?view.querySelectorAll('.nt'):[],back=!this.on;this.on=els.length>0;if(!this.on){this.held=null;return}
 if(back){this.sy=scrollY;this.V=0}
 for(const el of els){const id=el.dataset.id,h=hashOf(id);let s=this.m.get(id);const i=byId(id),fresh=!s&&i?.created&&Date.now()-i.created<6e3;
  if(!s){s={id,sg:h&1?1:-1,a0:((h>>3)%100/100*2+1)*(h&1?1:-1)*Math.PI/180,ph:h%63/10,mode:'pin',x:0,y:0,vx:0,vy:0,a:0,w:0,b:0,bv:0,l:0,lt:0,vis:true,t:0};this.m.set(id,s);s.new=true}
  if(s.el!==el&&s.mode==='held'){if(this.held===s)this.held=null;s.mode='home';s.t=0;s.lt=0}
  s.el=el;s.paper=el.querySelector('.paper');s.nail=el.querySelector('.nail');s.W=s.paper.offsetWidth;s.H=s.paper.offsetHeight;s.I=(s.W*s.W+s.H*s.H)/12;s.r=s.H/2-this.HY;
  if(s.new||back){s.mode='pin';s.a=s.a0;s.b=s.bv=s.l=s.lt=0;s.vx=s.vy=0;s.w=s.new||back?s.sg*(1.1+s.ph*.12):0;this.seat(s);if(fresh){s.mode='home';s.t=0;s.l=1;s.y-=150;s.x+=s.sg*26;s.a+=s.sg*.35}s.new=false}
  if(calm()){s.a=s.a0;s.b=s.l=0;s.mode='pin';this.seat(s)}
  s.paper.style.visibility=s.up?'hidden':'';this.put(s);this.io.observe(el)}
 this.wake()},
/* where the paper hangs when its hole is on the pin */
seat(s){s.x=-Math.sin(s.a)*s.r;s.y=Math.cos(s.a)*s.r},
hole(s){return[s.x+Math.sin(s.a)*s.r,s.y-Math.cos(s.a)*s.r]},
put(s){const[x,y]=this.hole(s),z=1+.055*s.l;s.paper.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) perspective(620px) rotate(${s.a.toFixed(4)}rad) rotateX(${Math.max(0,s.b).toFixed(3)}rad) scale(${z.toFixed(4)})`;const L=s.l.toFixed(2);if(L!==s.L){s.L=L;s.paper.style.setProperty('--l',L)}},
wake(){if(this.raf||!this.on||calm())return;this.last=performance.now()-17;this.raf=requestAnimationFrame(t=>this.frame(t))},
/* push on one point of the paper */
push(s,rx,ry,fx,fy,dt){s.vx+=fx*dt;s.vy+=fy*dt;s.w+=(rx*fy-ry*fx)/s.I*dt},
step(s,dt,Vn,t){const G=this.G,gx=-Math.sin(s.a0)*G,gy=Math.cos(s.a0)*G,sn=Math.sin(s.a),cs=Math.cos(s.a);s.vx+=gx*dt;s.vy+=gy*dt;
 const at=(lx,ly)=>{const rx=cs*lx-sn*ly,ry=sn*lx+cs*ly;return[rx,ry,s.x+rx,s.y+ry,s.vx-s.w*ry,s.vy+s.w*rx]};
 const tie=(lx,ly,tx,ty,k,c,tv=[0,0])=>{const[rx,ry,px,py,qx,qy]=at(lx,ly);this.push(s,rx,ry,(tx-px)*k-(qx-tv[0])*c,(ty-py)*k-(qy-tv[1])*c,dt)};
 if(s.mode==='pin'){tie(0,-s.r,-gx/6000,-gy/6000,6000,90);s.w+=s.sg*Math.sin(t*7.3+s.ph)*Vn*5*dt;s.w*=Math.exp(-1.45*dt)}
 if(s.mode==='held'){s.w+=(-42*s.a-5*s.w)*dt;s.vx*=Math.exp(-1.5*dt);s.vy*=Math.exp(-1.5*dt)}
 if(s.mode==='home'){tie(0,-s.r,-gx/170,-gy/170,170,15);s.w+=(-34*s.a-4*s.w)*dt}
 if(this.held===s&&s.f)s.mode==='pin'?tie(s.gx,s.gy,s.f[0],s.f[1],420,26):tie(s.gx,s.gy,s.f[0],s.f[1],2100,70);
 s.w=clamp(s.w,-26,26);s.x+=s.vx*dt;s.y+=s.vy*dt;s.a+=s.w*dt},
frame(now){this.raf=0;if(!this.on)return;const dt=clamp((now-this.last)/1000,.007,.034);this.last=now;
 const y=scrollY,v=(y-this.sy)/dt;this.sy=y;const V0=this.V;this.V=lerp(this.V,Math.abs(v)>9e3?0:v,.35);if(Math.abs(this.V)<3)this.V=0;const T=x=>Math.tanh(x/1700),Vn=T(this.V),dV=Vn-T(V0),n=Math.ceil(dt*480),h=dt/n;let busy=this.V!==0||!!this.held;
 for(const s of this.m.values()){if(!s.el?.isConnected||s.up||dlg.open&&s!==this.held)continue;
  if(s.mode==='pin'){s.w-=s.sg*dV*2.9*(.8+s.ph*.06);s.bv+=Math.abs(dV)*3.2}
  if(this.held===s){const r=s.nail.getBoundingClientRect();s.f=[this.px-r.left-r.width/2,this.py-r.top-r.height/2]}
  for(let k=0;k<n;k++)this.step(s,h,Vn,now/1000);
  if(!Number.isFinite(s.x+s.y+s.a+s.w)){s.mode='pin';s.a=s.a0;s.w=s.vx=s.vy=0;this.seat(s)}
  const tb=s.mode==='pin'?Math.abs(Vn)*.34:clamp(Math.abs(s.vy)/5200,0,.4);s.bv+=(150*(tb-s.b)-11*s.bv)*dt;s.b+=s.bv*dt;if(s.b<0){s.b=0;s.bv*=-.3}s.b=Math.min(s.b,.7);
  s.l+=(s.lt-s.l)*(1-Math.exp(-dt*13));
  if(this.held===s&&s.mode==='pin'){const c=Math.cos(s.a),q=Math.sin(s.a);if(Math.hypot(s.f[0]-s.x-c*s.gx+q*s.gy,s.f[1]-s.y-q*s.gx-c*s.gy)>30){s.mode='held';s.el.classList.add('off');buzz(12);if(s.nail.animate)s.nail.animate([{transform:'none'},{transform:'translate(2px,-7px) rotate(14deg) scale(1.16)',offset:.35},{transform:'none'}],SP.pop)}}
  if(s.mode==='home'){s.t+=dt;const[hx,hy]=this.hole(s);if(Math.hypot(hx,hy)<5&&s.t>.08||s.t>1.1)this.nailIt(s)}
  const still=s.mode==='pin'&&this.held!==s&&!this.V&&Math.abs(s.w)<.018&&Math.abs(s.a-s.a0)<.004&&s.b<.004&&Math.abs(s.l-s.lt)<.01;
  if(still){s.a=s.a0;s.w=s.b=s.bv=s.vx=s.vy=0;s.l=s.lt;this.seat(s)}else busy=busy||s.vis||s.mode!=='pin';
  if(s.vis||s.mode!=='pin')this.put(s)}
 if(busy)this.raf=requestAnimationFrame(t=>this.frame(t))},
/* back on the wall: the pin goes in, the paper keeps the swing it came with */
nailIt(s){s.mode='pin';s.lt=0;s.a=Math.atan2(Math.sin(s.a),Math.cos(s.a));const w=clamp(s.w+clamp(-s.vx/s.r*.55,-3,3),-4.5,4.5);this.seat(s);s.w=Math.abs(w)<.8?s.sg*1.2:w;s.vx=-s.w*(s.y);s.vy=s.w*s.x;s.bv+=1.6;s.el.classList.remove('off');buzz(9);s.nail.animate?.([{transform:'translate(3px,-16px) scale(1.4)'},{transform:'none'}],SP.pop)},
grab(el,x,y){const s=this.m.get(el.dataset.id);if(!s||s.up)return false;const r=s.nail.getBoundingClientRect(),dx=x-r.left-r.width/2-s.x,dy=y-r.top-r.height/2-s.y,c=Math.cos(s.a),q=Math.sin(s.a);s.gx=clamp(c*dx+q*dy,-s.W/2,s.W/2);s.gy=clamp(-q*dx+c*dy,-s.H/2,s.H/2);if(s.mode==='home')s.mode='held';s.lt=1;this.held=s;this.px=x;this.py=y;el.classList.add('held');buzz(10);this.wake();return true},
to(x,y){this.px=x;this.py=y},
drop(){const s=this.held;if(!s)return;this.held=null;s.el.classList.remove('held');s.lt=0;if(s.mode==='held'){s.mode='home';s.t=0;s.a=Math.atan2(Math.sin(s.a),Math.cos(s.a));const v=Math.hypot(s.vx,s.vy),k=v>1900?1900/v:1;s.vx*=k;s.vy*=k}this.wake()},
/* the paper on the wall and the paper in the card are the same sheet: it flies between the two */
of(e){return e?.classList?.contains('paper')&&e.isConnected?this.m.get(e.closest('.nt')?.dataset.id):null},
wing(s,pad,F){const P=pad.getBoundingClientRect(),W=pad.offsetWidth,H=pad.offsetHeight,B=s.paper.getBoundingClientRect(),k=s.W/W,q=document.createElement('div'),a=pad.cloneNode(true),b=s.paper.cloneNode(true);q.className='wing';q.setAttribute('aria-hidden','true');q.inert=true;a.style.visibility=b.style.visibility='';a.removeAttribute('data-a');b.style.transform=`scale(${1/k})`;b.style.width=s.W+'px';
 Object.assign(q.style,{left:P.left+'px',top:P.top+'px',width:W+'px',height:H+'px'});q.append(a,b);const cx=B.left+B.width/2,cy=B.top+B.height/2,tx=cx+Math.sin(s.a)*s.H/2,ty=cy-Math.cos(s.a)*s.H/2,cut=(v)=>`inset(-40px -40px ${v}px -40px)`;
 return{q,a,b,wall:{transform:`translate(${tx-P.left-W/2}px,${ty-P.top}px) rotate(${s.a}rad) scale(${k})`,clipPath:cut(Math.max(0,H-s.H/k)-(H>s.H/k?0:40))},card:{transform:'none',clipPath:cut(P.bottom>F.bottom?P.bottom-F.bottom:-40)}}},
rise(from,s0){const s=this.of(from),pad=s0.querySelector('.pad[data-a=edit]');if(!s||!pad)return;const w=this.wing(s,pad,s0.getBoundingClientRect());return()=>{dlg.append(w.q);s.up=true;s.paper.style.visibility=pad.style.visibility='hidden';let live=true;
 w.b.animate([{opacity:1},{opacity:0,offset:.3},{opacity:0}],{duration:SP.open.duration,fill:'both'});
 const an=w.q.animate([w.wall,w.card],{...SP.open,fill:'both'}),end=()=>{if(!live)return;live=false;w.q.remove();pad.getAnimations().forEach(a=>a.cancel());pad.style.visibility=''};an.finished.then(end,end);const f=()=>{if(!live)return;if(!pad.isConnected||shutting)return end();requestAnimationFrame(f)};requestAnimationFrame(f)}},
/* returns true when the paper flies home by itself */
sink(from,s0,go){const s=this.of(from)||[...this.m.values()].find(x=>x.up);if(!s)return;const pad=s0.querySelector('.pad[data-a=edit]');if(!go||!pad||!s.paper.isConnected||!seen(s.paper)){this.down(s);return}
 const w=this.wing(s,pad,s0.getBoundingClientRect());dlg.append(w.q);pad.style.visibility='hidden';w.b.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:350,fill:'both'});w.q.animate([w.card,w.wall],{duration:350,easing:'cubic-bezier(.35,.7,.25,1)',fill:'both'});return s},
down(s){s.up=false;s.mode='pin';this.seat(s);if(s.paper)s.paper.style.visibility='';if(s.el?.isConnected&&!calm())this.nailIt(s);this.wake()},
};
addEventListener('scroll',()=>{if(HANG.on&&!dlg.open)HANG.wake()},{passive:true});
