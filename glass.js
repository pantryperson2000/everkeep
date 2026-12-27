/* springs, the glass tab bar and the glass orb */
const RM=matchMedia('(prefers-reduced-motion:reduce)'), calm=()=>RM.matches||cfg.mot==='off', clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
/* a tap you can feel: vibration on Android, the system switch tick on iPhone where the browser gives one */
const buzz=n=>{if(cfg.hap===false)return;try{if(navigator.vibrate)navigator.vibrate(n);else if(/iP(hone|ad)|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints){const l=document.createElement('label');l.style.display='none';l.innerHTML='<input type="checkbox" switch>';document.head.append(l);l.click();l.remove()}}catch{}};
/* light or dark: the person's choice first, then the viewer's theme, then the phone's */
const DM=matchMedia('(prefers-color-scheme:dark)'), isDark=()=>{const v=/^(light|dark)$/.test(cfg.look)?cfg.look:document.documentElement.dataset.theme;return v?v==='dark':DM.matches};
const LIN=CSS.supports('transition-timing-function','linear(0,1)');
/* a real spring, sampled into an easing the browser can run off the main thread */
function spring(k,c){let x=0,v=0,t=0,p=[0];while(t<1.6){for(let i=0;i<4;i++){v+=(k*(1-x)-c*v)/240;x+=v/240}t+=1/60;p.push(x);if(Math.abs(1-x)<.0015&&Math.abs(v)<.02)break}
 const q=p.filter((_,i)=>i%2===0||i===p.length-1);q[q.length-1]=1;return{duration:t*1000,easing:LIN?`linear(${q.map(n=>+n.toFixed(4)).join(',')})`:'cubic-bezier(.3,1.3,.5,1)'}}
const SP={};function setSprings(){const f={calm:1.55,bouncy:.68}[cfg.spring]||1;SP.soft=spring(170,21*f);SP.pop=spring(330,19*f);SP.snap=spring(430,36);SP.sheet=spring(250,25*f)}setSprings();
const move=(el,fr,sp=SP.soft,o={})=>calm()?el.animate([{opacity:0},{opacity:1}],{duration:1}):el.animate(fr,{...sp,fill:'backwards',...o});

/* ---------- tab bar ---------- */
const TABS=[
['today','Today','<circle cx="12" cy="12" r="4.2"/><g class="ray"><path d="M12 2.300v2.200M12 19.500v2.200M2.300 12h2.200M19.500 12h2.200M5.150 5.150l1.550 1.550M17.300 17.300l1.550 1.550M18.850 5.150l-1.550 1.550M6.700 17.300l-1.550 1.550"/></g>'],
['track','Track','<circle cx="12" cy="12" r="9.200"/><path class="hand" fill="none" d="M12 6.800V12l3.400 2.200"/>'],
['save','Save','<path class="pk" d="M3.200 13.200v3.300a4.700 4.700 0 0 0 4.700 4.700h8.200a4.700 4.700 0 0 0 4.700-4.700v-3.300"/><g class="slip" fill="none"><path d="M12 2.800v11.700M7.300 10l4.700 4.700L16.700 10"/></g>'],
['search','Search','<g class="mag"><circle cx="10.700" cy="10.700" r="6.900"/><path d="M15.800 15.800L21 21"/></g>'],
['account','Account','<circle class="hdd" cx="12" cy="7.800" r="4.300"/><path d="M3.800 21.200c.600-4.200 3.900-6.400 8.200-6.400s7.600 2.200 8.200 6.400z"/>']];
const bar=$('#bar'), rowA=$('#bar>.tabs'), lens=$('.lens'), rowB=$('.lens .tabs');
rowA.innerHTML=TABS.map(([t,n,i])=>`<button class="tab" data-t="${t}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${i}</svg><span>${n}</span></button>`).join('');
rowB.innerHTML=TABS.map(([t,n,i])=>`<div class="tab" style="--a:var(--${t})"><svg class="ic" viewBox="0 0 24 24">${i}</svg><span>${n}</span></div>`).join('');
const B={p:0,v:0,to:0,l:0,lt:0,k:0,kv:0,kt:0,s:0,sv:0,raf:0,last:0,drag:false,on:-1};
function layBar(){
 const W=lerp(Math.min(innerWidth-28,430),274,B.k),H=lerp(cfg.labels===false?58:66,52,B.k),iw=W-8,tw=iw/5,lw=tw+2,lh=H-8,cx=(B.p+.5)*tw;
 const st=clamp(Math.abs(B.v)*tw/3000,0,.34),sx=1+st+.17*B.l,sy=1-st*.5+.2*B.l,m=1+.2*B.l;
 bar.style.cssText=`width:${W}px;height:${H}px;--r:${H/2}px;--k:${B.k};--bs:${1+.025*B.l+B.s};--glow:${B.l};--px:${cx+4}px;--py:50%;--h1:${cx-lw/2*sx+2}px;--h2:${cx+lw/2*sx-2}px;--l:${B.l};--ang:${135+scrollY*.12+(B.p-2)*14}deg`;
 lens.style.width=lw+'px';lens.style.height=lh+'px';lens.style.transform=`translateX(${4+cx-lw/2}px) scale(${sx},${sy})`;
 rowB.style.width=iw+'px';rowB.style.height=H+'px';
 rowB.style.transform=`translate(${lw/2-cx*m/sx}px,${lh/2-H/2*m/sy}px) scale(${m/sx},${m/sy})`;
}
function tickBar(ts){const dt=clamp((ts-B.last)/1000||.016,.004,.034)/3;B.last=ts;
 for(let i=0;i<3;i++){const k=B.drag?1100:300,c=B.drag?58:24;B.v+=(k*(B.to-B.p)-c*B.v)*dt;B.p+=B.v*dt;B.l+=(B.lt-B.l)*Math.min(1,dt*(B.lt>B.l?20:11));B.kv+=(300*(B.kt-B.k)-29*B.kv)*dt;B.k+=B.kv*dt;B.sv+=(-420*B.s-20*B.sv)*dt;B.s+=B.sv*dt}
 if(!B.drag&&B.lt&&Math.abs(B.to-B.p)<.12)B.lt=0;
 layBar();
 const still=!B.drag&&Math.abs(B.to-B.p)<.001&&Math.abs(B.v)<.01&&B.l<.004&&!B.lt&&Math.abs(B.kt-B.k)<.002&&Math.abs(B.kv)<.02&&Math.abs(B.s)<.0005;
 if(still){B.p=B.to;B.v=B.l=B.s=B.sv=B.kv=0;B.k=B.kt;layBar();B.raf=0}else B.raf=requestAnimationFrame(tickBar)}
const wakeBar=()=>{if(calm()){B.p=B.to;B.k=B.kt;B.l=B.v=0;layBar();return}if(!B.raf){B.last=performance.now();B.raf=requestAnimationFrame(tickBar)}};
function aim(i,first){B.to=i;if(first){B.p=i;layBar()}rowA.querySelectorAll('.tab').forEach((b,n)=>n===i?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 if(!first)[rowA,rowB].forEach(r=>{const e=r.children[i];e.classList.remove('go');void e.offsetWidth;e.classList.add('go')});if(!first&&!calm())B.lt=1;wakeBar()}
const slot=e=>{const r=rowA.getBoundingClientRect();return clamp((e.clientX-r.left)/r.width*5-.5,-.18,4.180)};
bar.addEventListener('pointerdown',e=>{if(e.button)return;bar.setPointerCapture(e.pointerId);B.drag=true;B.lt=1;B.to=slot(e);B.on=Math.round(B.to);buzz(8);wakeBar()});
bar.addEventListener('pointermove',e=>{if(!B.drag)return;B.to=slot(e);const n=Math.round(clamp(B.to,0,4));if(n!==B.on){B.on=n;buzz(6)}wakeBar()});
const drop=(e,yes)=>{if(!B.drag)return;B.drag=false;const n=yes?Math.round(clamp(slot(e),0,4)):TABS.findIndex(t=>t[0]===tab);B.sv=.35;if(TABS[n][0]===tab){aim(n);go(tab)}else go(TABS[n][0])};
bar.addEventListener('pointerup',e=>drop(e,true));bar.addEventListener('pointercancel',e=>drop(e,false));
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail===0)go(b.dataset.t)});
/* the bar gets out of the way going down and comes back going up */
let sy0=0;addEventListener('scroll',()=>{const y=Math.max(0,scrollY),d=y-sy0,end=innerHeight+y>document.documentElement.scrollHeight-40;
 if(y<40)B.kt=0;else if(d>7&&!end&&cfg.shrink!==false)B.kt=1;else if(d<-7)B.kt=0;if(Math.abs(d)>7||y<40)sy0=y;
 topbar();wakeBar();if(!B.raf)layBar();HERO.ly2=clamp(y/500,0,1);$('#plus').style.setProperty('--ang',135+y*.2+'deg');const m=$('.memo .pic');if(m){const r=m.getBoundingClientRect();m.style.setProperty('--sy',clamp((r.top+r.height/2-innerHeight/2)/innerHeight*-14,-6,6)+'%')}},{passive:true});
addEventListener('resize',()=>{layBar();bend()});
/* Chromium can bend the page behind the bar with a displacement map; Safari and Firefox keep the soft version */
function bend(){if(!(window.chrome||navigator.userAgentData))return;const w=Math.round(Math.min(innerWidth-28,430)),h=66,r=33,b=20,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const qx=i+.5-clamp(i+.5,r,w-r),qy=j+.5-h/2,L=Math.hypot(qx,qy)||1,e=r-L,f=e<b?Math.pow(1-Math.max(0,e)/b,2.2):0,o=(j*w+i)*4;im.data[o]=128-127*f*qx/L;im.data[o+1]=128-127*f*qy/L;im.data[o+2]=128;im.data[o+3]=255}
 x.putImageData(im,0,0);const f=$('#bmap');f.setAttribute('href',c.toDataURL());f.setAttribute('width',w);f.setAttribute('height',h);bar.classList.add('bends')}
bend();

/* ---------- orb: a WebGL glass drop that bends the things orbiting behind it ---------- */
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',FS=`precision highp float;
uniform sampler2D t;uniform vec2 R,c,sq,l,tp;uniform float d,r,ang,wob,T,pr,dk,op;uniform vec3 h1,h2,h3;
vec4 S(vec2 p){vec2 u=p/R;return texture2D(t,vec2(u.x,1.-u.y));}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*d-gl_FragCoord.y)/d,v=p-c;float cs=cos(ang),sn=sin(ang);
 vec2 e=vec2(cs*v.x+sn*v.y,-sn*v.x+cs*v.y)/sq;v=vec2(cs*e.x-sn*e.y,sn*e.x+cs*e.y);
 float a=atan(v.y,v.x),rr=r*(1.+wob*(.026*sin(2.*a+T*1.3)+.018*sin(3.*a-T*1.7)+.010*sin(5.*a+T*2.3))),q=length(v)/rr;
 vec4 o=S(p);
 vec2 g=(p-c-vec2(0.,r*1.16))/vec2(r*.98,r*.27);float sh=exp(-dot(g,g)*1.700)*mix(.42,.6,dk);vec3 sc=mix(h1*.55,h2*1.050,exp(-dot(g,g)*5.)*.75);
 o=o+vec4(sc*sh,sh)*(1.-o.a);
 if(q<1.){vec2 n=v/rr,u=n/max(q,.001);float z=sqrt(1.-q*q),k=.66+.98*pow(q,5.),ca=.055*q*q;
  vec4 A=S(c+n*r*(k-ca)),G=S(c+n*r*k),Z=S(c+n*r*(k+ca));vec4 s=vec4(A.r,G.g,Z.b,(A.a+G.a+Z.a)/3.);
  vec2 m=n*1.35;m+=.38*vec2(sin(m.y*2.1+T*.7),cos(m.x*2.2-T*.6));m+=.24*vec2(sin(m.y*3.7-T*.5),cos(m.x*3.3+T*.8));
  float f=.5+.5*sin(m.x*1.8+m.y*1.2+T*.35),w=.5+.5*sin(m.y*2.3-m.x*.9-T*.28);
  vec3 b=mix(mix(h1,h2,f),h3,w*.55);float ba=mix(.52*op,mix(.6,.93,op),pow(q,2.200));
  vec4 y=vec4(b*ba,ba)+s*(1.-ba*.62);y.a=min(1.,y.a);y.rgb=min(y.rgb,vec3(1.));
  y.rgb*=1.-.26*smoothstep(.62,.93,q)*(1.-smoothstep(.93,1.,q));
  vec2 ld=normalize(l);float al=dot(u,ld),rim=smoothstep(.86,.985,q),li=0.;
  li+=pow(rim,1.6)*(.16+.95*pow(max(al,0.),2.)+.8*pow(max(-al,0.),3.));
  li+=.62*pow(max(-al,0.),2.200)*smoothstep(.42,.9,q)*(1.-smoothstep(.9,1.,q));
  vec2 w1=n-ld*.60;float ph=atan(ld.y,ld.x);w1=vec2(cos(ph)*w1.x+sin(ph)*w1.y,-sin(ph)*w1.x+cos(ph)*w1.y);
  li+=.85*(1.-smoothstep(.35,1.,length(w1/vec2(.135,.36))));
  vec2 w2=n-ld*.74-vec2(-ld.y,ld.x)*.46;li+=.8*(1.-smoothstep(.3,1.,length(w2)/.058));
  li+=pr*.55*exp(-dot(n-tp,n-tp)*4.);
  y.rgb=mix(y.rgb,vec3(1.),clamp(li,0.,1.)*.96);y.a=max(y.a,clamp(li,0.,1.));
  o=mix(o,y,1.-smoothstep(1.-1.700/r,1.,q));}
 gl_FragColor=o;}`;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const HUES={ocean:['Ocean','#1f5bff','#2fd9e6','#5a8bff'],sunset:['Sunset','#ff2f6b','#ffa345','#ff6aa8'],mint:['Mint','#00a88a','#8df0b8','#19c9d9'],grape:['Grape','#6a35ff','#ff6ad5','#9b7bff'],lava:['Lava','#e8230c','#ffb01f','#ff5a3c'],gold:['Gold','#e58a00','#ffe07a','#ffb52e'],candy:['Candy','#ff4fa0','#8fd3ff','#ffb3e0'],night:['Night','#1b2150','#6f7dff','#2c3a8c'],clear:['Clear','#b9c6d6','#f3f7fb','#d8e2ee']};
/* one theme colors everything: buttons, background, both orbs and your profile. name, orb, light tint, dark tint, text on the dark tint */
const THM={clear:['Clear','clear','#1c1c1e','#ffffff','#000'],ocean:['Ocean','ocean','#0071e3','#409cff','#fff'],grape:['Grape','grape','#8a35dd','#cf8bff','#000'],candy:['Candy','candy','#d81b67','#ff6ba8','#000'],sunset:['Sunset','sunset','#d4342a','#ff8a5c','#000'],gold:['Gold','gold','#946200','#ffcf40','#000'],mint:['Mint','mint','#007a62','#63e6c4','#000'],lava:['Lava','lava','#c4240f','#ff6f52','#000'],night:['Night','night','#3d48b8','#929cff','#000']};
/* looks chosen before there was one theme still carry over */
const OLDT={blue:'ocean',indigo:'night',purple:'grape',pink:'candy',red:'lava',orange:'sunset',yellow:'gold',brown:'gold',green:'mint',mint:'mint',teal:'mint',graphite:'clear'};
const themeId=()=>Object.hasOwn(THM,cfg.theme||'')?cfg.theme:cfg.orb_track==='clear'||cfg.orb_save==='clear'||cfg.accent==='graphite'?'clear':Object.hasOwn(THM,cfg.orb_track||'')?cfg.orb_track:Object.hasOwn(OLDT,cfg.accent||'')?OLDT[cfg.accent]:'clear';
const hue=()=>HUES[THM[themeId()][1]], isClear=()=>themeId()==='clear';
const HOV=matchMedia('(hover:hover)').matches;
const HERO={el:document.createElement('div'),sats:new Map,mode:'track',x:0,y:0,vx:0,vy:0,tx:0,ty:0,pr:0,prt:0,wob:.5,bump:0,bv:0,lx:-.7,ly:-.8,px:0,py:0,raf:0,see:false,t:0,last:0,
init(){const e=this.el;e.className='hero';e.innerHTML=`<canvas></canvas><canvas></canvas><button class="orb"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.500v15M4.500 12h15"/></svg></button><p class="cap"></p>`;
 [this.cg,this.cf]=e.querySelectorAll('canvas');this.btn=e.querySelector('.orb');this.cb=document.createElement('canvas');this.b2=this.cb.getContext('2d');this.f2=this.cf.getContext('2d');
 try{this.gl=this.cg.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});this.gl&&this.prog()}catch(x){console.warn(x);this.gl=null}if(!this.gl)e.classList.add('nogl');
 this.cg.addEventListener('webglcontextlost',x=>{x.preventDefault();this.gl=null;e.classList.add('nogl')});
 const at=x=>{const b=e.getBoundingClientRect();return[x.clientX-b.left,x.clientY-b.top]};let hold=null,moved=0;
 this.btn.addEventListener('pointerdown',x=>{hold=[x.clientX,x.clientY];moved=0;this.prt=1;const[a,b]=at(x);this.px=(a-this.cx)/this.r;this.py=(b-this.cy)/this.r;try{this.btn.setPointerCapture(x.pointerId)}catch{}buzz(8);this.wake()});
 e.addEventListener('pointermove',x=>{const[a,b]=at(x),w=a-this.cx,h=b-this.cy,L=Math.hypot(w,h)||1;this.lx=lerp(this.lx,w/L,.12);this.ly=lerp(this.ly,Math.min(-.25,h/L),.12);
  if(hold){const dx=x.clientX-hold[0],dy=x.clientY-hold[1],D=Math.hypot(dx,dy);moved=Math.max(moved,D);const k=D?84*(1-Math.exp(-D/150))/D:0;this.tx=dx*k;this.ty=dy*k;this.px=(a-this.cx-this.x)/this.r;this.py=(b-this.cy-this.y)/this.r}});
 const up=()=>{if(!hold)return;hold=null;this.prt=0;this.tx=this.ty=0;this.wob=2.2};this.btn.addEventListener('pointerup',up);this.btn.addEventListener('pointercancel',up);
 e.addEventListener('click',x=>{if(moved>12&&x.detail){moved=0;return}if(x.detail){const[a,b]=at(x),h=this.hit(a,b);if(page){this.gulp();return}if(h&&h.id.startsWith('k:')){A.add({dataset:{k:h.id.slice(2)},getBoundingClientRect:()=>{const q=e.getBoundingClientRect();return new DOMRect(q.left+h.X-h.S,q.top+h.Y-h.S,h.S*2,h.S*2)}});return}if(h){A.open({dataset:{id:h.id},getBoundingClientRect:()=>{const q=e.getBoundingClientRect();return new DOMRect(q.left+h.X-h.S,q.top+h.Y-h.S,h.S*2,h.S*2)}});return}}
  if(x.target.closest('.orb')){this.bv=1.6;if(page)this.gulp();else A.add(this.btn)}});
 this.io=new IntersectionObserver(l=>{this.see=l[l.length-1].isIntersecting;$('#plus').classList.toggle('off',this.see&&l[l.length-1].intersectionRatio>.45||tab==='account');if(this.see)this.wake()},{threshold:[0,.45,.6]});this.io.observe(e);
 this.ro=new ResizeObserver(()=>this.size());this.ro.observe(e)},
prog(){const g=this.gl,P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(P,h)}
 g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
 g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);
 g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);this.u=new Proxy({},{get:(o,k)=>o[k]??=g.getUniformLocation(P,k)})},
size(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;const d=Math.min(2,devicePixelRatio||1);if(this.w===w&&this.h===h&&this.d===d&&this.z===cfg.orbZ)return;this.z=cfg.orbZ;this.w=w;this.h=h;this.d=d;for(const c of[this.cg,this.cf,this.cb]){c.width=Math.round(w*d);c.height=Math.round(h*d)}this.cx=w/2;this.cy=h*.47;this.r=(w>=760?86:80)*(cfg.orbZ||1);this.btn.style.width=this.btn.style.height=this.r*2+'px';this.btn.style.margin=-this.r+'px';this.frame(performance.now(),true);this.wake()},
face(i){const c=document.createElement('canvas');c.width=c.height=132;const x=c.getContext('2d'),k=K[i.kind];x.beginPath();x.arc(66,66,62,0,7);x.save();x.clip();
 const g=x.createLinearGradient(20,0,90,132);g.addColorStop(0,k.c);g.addColorStop(1,k.d);x.fillStyle=g;x.fillRect(0,0,132,132);
 const shine=()=>{x.save();x.beginPath();x.arc(66,66,60.500,0,7);x.lineWidth=4;const s=x.createLinearGradient(20,10,112,122);s.addColorStop(0,'#ffffffe6');s.addColorStop(.45,'#ffffff30');s.addColorStop(1,'#ffffff90');x.strokeStyle=s;x.stroke();x.restore()};
 if(k.g==='track'){x.translate(33,33);x.scale(2.75,2.75);x.strokeStyle=k.t;x.lineWidth=2.1;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(k.i));x.restore();shine()}
 else{const m=new Image,pc=picOf(i);m.onload=()=>{if(pc){const k=132/Math.min(m.width,m.height);x.drawImage(m,66-m.width*k/2,66-m.height*k/2,m.width*k,m.height*k)}else x.drawImage(m,-22,0,176,132);x.restore();shine();if(calm())this.frame(0,true)};m.src=pc||'data:image/svg+xml,'+encodeURIComponent(art(i).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" '))}return c},
set(mode,items){if(mode!==this.mode){this.sats.clear();this.mode=mode}const boot=!this.sats.size,seen=new Set;const hu=hue(mode);this.el.style.setProperty('--o1',hu[1]);this.el.style.setProperty('--o2',hu[2]);this.btn.classList.toggle('ink',isClear(mode));if(cfg.sats===false)items=[];else if(!items.length)items=Object.keys(K).filter(k=>K[k].g===mode&&!K[k].hid).map(k=>({id:'k:'+k,kind:k,title:K[k].n,ghost:1}));
 items.slice(0,9).forEach((i,n)=>{seen.add(i.id);let s=this.sats.get(i.id);const key=i.kind+picOf(i).length+i.title+K[i.kind].c+K[i.kind].i;if(!s){s={id:i.id,g:0,gv:0,wait:boot?n*.07:.38};this.sats.set(i.id,s)}if(s.key!==key){s.key=key;s.im=this.face(i)}s.gt=1;s.n=n;s.size=n<3?25:n<6?21:18});
 for(const[k,s]of this.sats)if(!seen.has(k))s.gt=0;
 const N=[0,0];[...this.sats.values()].filter(s=>s.gt).sort((a,b)=>a.n-b.n).forEach(s=>{s.ring=s.n%2;s.k=N[s.ring]++});this.N=N;for(const s of this.sats.values())if(s.gt&&s.o==null)s.o=s.k/Math.max(1,N[s.ring])*6.283+s.ring*.9;
 this.btn.setAttribute('aria-label',mode==='track'?'Track something new':'Save something new');this.el.querySelector('.cap').textContent=page?'':mode==='track'?'Tap to track something':'Tap to save something';if(calm())this.frame(0,true);this.wake()},
land(quiet){this.wob=Math.max(this.wob,.9);this.bv=quiet?.6:-1.3;this.tx=this.ty=0;this.wake();if(this.w)this.frame(performance.now(),false,true)},
/* a still copy for the page that slides away */
copy(root){const cs=root.querySelectorAll('.hero canvas');if(!cs.length||!this.w)return;this.frame(performance.now(),false,true);[this.cg,this.cf].forEach((c,n)=>{if(cs[n]){cs[n].width=c.width;cs[n].height=c.height;cs[n].getContext('2d').drawImage(c,0,0)}})},
gulp(){this.wob=2.8;this.bv=2.4;this.wake()},
hit(a,b){let h=null;for(const s of this.sats.values()){if(s.g<.5||s.X==null)continue;const inOrb=Math.hypot(s.X-this.cx,s.Y-this.cy)<this.r+4;if(inOrb&&s.z<0)continue;if(Math.hypot(a-s.X,b-s.Y)<Math.max(23,s.S+4)&&(!h||s.z>h.z))h=s}return h},
wake(){if(!this.raf&&this.see&&!document.hidden&&!calm()&&this.el.isConnected){this.last=performance.now();this.raf=requestAnimationFrame(t=>this.frame(t))}},
frame(ts,once,still){if(!this.w)return;const dt=once?0:clamp((ts-this.last)/1000,.001,.034);this.last=ts;this.t+=dt;const T=this.t;
 for(let i=0;i<2&&dt;i++){const h=dt/2,f=this.prt?[420,34]:[210,11];this.vx+=(f[0]*(this.tx-this.x)-f[1]*this.vx)*h;this.vy+=(f[0]*(this.ty-this.y)-f[1]*this.vy)*h;this.x+=this.vx*h;this.y+=this.vy*h;this.pr+=(this.prt-this.pr)*Math.min(1,h*14);this.bv+=(-300*this.bump-13*this.bv)*h;this.bump+=this.bv*h;this.wob+=(.5-this.wob)*h*1.700}
 const d=this.d,b=this.b2,f=this.f2,cx=this.cx+this.x,cy=this.cy+this.y+(calm()?0:Math.sin(T*1.1)*4),rr=this.r*(1-.06*this.pr+clamp(this.bump,-.16,.16)),dark=isDark();this.ox=cx;this.oy=cy;this.or=rr;this.isz=1-.12*this.pr+this.bump*1.4;
 this.pull=clamp((this.pull||0)+((this.poured?1:0)-(this.pull||0))*Math.min(1,dt*(this.poured?16:7)),0,1);if(once&&!this.poured)this.pull=0;const inn=1-this.pull;this.a=(this.a||0)+dt*(cfg.orbV??1);const TT=this.a;
 for(const x of[b,f]){x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,this.w,this.h)}
 const RG=[[Math.min(this.w/2-34,250),this.r*.70,-.20],[Math.min(this.w/2-62,190),this.r*.86,.24]];
 RG.forEach(([A,Bb,ph],j)=>{for(const[x,s,e]of[[b,Math.PI,6.283],[f,0,Math.PI]]){x.beginPath();x.ellipse(this.cx,this.cy,A,Bb,ph,s,e);x.lineWidth=1.300;x.strokeStyle=dark?'#ffffff26':(isClear()?'#8391a540':hue()[1]+'2b');x.stroke()}});
 for(const[id,s]of this.sats){if(s.wait>0&&dt){s.wait-=dt;continue}if(dt){s.gv+=(150*(s.gt-s.g)-15*s.gv)*dt;s.g+=s.gv*dt}else if(once&&calm())s.g=s.gt;if(!s.gt&&s.g<.02){this.sats.delete(id);continue}
  if(s.gt){const want=s.k/Math.max(1,this.N[s.ring])*6.283+s.ring*.9;let q=(want-s.o)%6.283;if(q>3.1416)q-=6.283;if(q<-3.1416)q+=6.283;s.o+=q*Math.min(1,dt*3)}
  const[A,Bb,ph]=RG[s.ring],th=s.o+TT*(s.ring?-.16:.13),X=Math.cos(th)*A*s.g*inn,Y=Math.sin(th)*Bb*s.g*inn;s.z=Math.sin(th);s.X=this.cx+X*Math.cos(ph)-Y*Math.sin(ph)+this.x*.25;s.Y=this.cy+X*Math.sin(ph)+Y*Math.cos(ph)+this.y*.25;s.S=Math.max(0,s.size*(.9+.17*s.z)*clamp(s.g,0,1.2)*Math.min(1,inn*1.25))}
 for(const s of[...this.sats.values()].filter(s=>s.X!=null&&s.wait<=0).sort((p,q)=>p.z-q.z)){const x=s.z<0?b:f;x.save();x.globalAlpha=.86+.14*Math.max(0,s.z);if(s.z>=0){x.shadowColor='#00000040';x.shadowBlur=14*d;x.shadowOffsetY=6*d}x.drawImage(s.im,s.X-s.S,s.Y-s.S,s.S*2,s.S*2);x.restore()}
 const sp0=Math.hypot(this.vx,this.vy);this.now={st:clamp(sp0/1900,0,.24),ang:sp0>1?Math.atan2(this.vy,this.vx):0,l:[this.lx+Math.sin(T*.5)*(HOV?.12:.42)+(this.ly2||0)*1.2,this.ly]};
 const g=this.gl;if(g){g.viewport(0,0,this.cg.width,this.cg.height);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,this.cb);const u=this.u,sp=Math.hypot(this.vx,this.vy),st=clamp(sp/1900,0,.24),h=hue(this.mode).slice(1).map(rgb);g.uniform1f(u.op,isClear(this.mode)?.25:1);
  g.uniform2f(u.R,this.w,this.h);g.uniform1f(u.d,this.cg.width/this.w);g.uniform2f(u.c,cx,cy);g.uniform1f(u.r,this.poured?.01:rr);g.uniform2f(u.sq,1+st,1-st*.7);g.uniform1f(u.ang,sp>1?Math.atan2(this.vy,this.vx):0);g.uniform1f(u.wob,this.wob);g.uniform1f(u.T,T);g.uniform1f(u.pr,this.pr);g.uniform1f(u.dk,dark?1:0);g.uniform2f(u.l,this.lx+Math.sin(T*.5)*(HOV?.12:.42)+(this.ly2||0)*1.2,this.ly);g.uniform2f(u.tp,this.px,this.py);g.uniform3fv(u.h1,h[0]);g.uniform3fv(u.h2,h[1]);g.uniform3fv(u.h3,h[2]);g.drawArrays(g.TRIANGLES,0,3)}
 this.btn.style.transform=`translate(${cx-this.cx}px,${cy-this.cy}px) scale(${1-.12*this.pr+this.bump*1.4}) `;
 if(!once&&!still){this.raf=0;if(this.see&&!document.hidden&&this.el.isConnected)this.raf=requestAnimationFrame(t=>this.frame(t))}}};
