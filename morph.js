/* the orb becomes the card: one piece of liquid glass that starts as the live orb, pours into the shape of the card and turns into it.
   The orb itself is untouched: this copies its exact state for the first frame, and hands it back on the last. */
const POUR={dir:0,FS:`precision highp float;
uniform sampler2D t,f;uniform vec2 V,R,O,c,sq,l,tp,H,hc,B;uniform float d,r,ang,wob,T,pr,dk,op,e,m,rad;uniform vec3 h1,h2,h3;uniform vec4 bg;
vec4 A4(sampler2D s,vec2 p){vec2 u=(p-O)/R;return texture2D(s,vec2(u.x,1.-u.y))*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
vec4 S(vec2 p){return A4(t,p)*(1.-e);}
float box(vec2 p,vec2 b,float k){vec2 q=abs(p)-b+k;return length(max(q,0.))+min(max(q.x,q.y),0.)-k;}
void main(){vec2 p=vec2(gl_FragCoord.x,V.y*d-gl_FragCoord.y)/d,v=p-c;float cs=cos(ang),sn=sin(ang);
 vec2 w0=vec2(cs*v.x+sn*v.y,-sn*v.x+cs*v.y)/sq;v=vec2(cs*w0.x-sn*w0.y,sn*w0.x+cs*w0.y);
 float a=atan(v.y,v.x),rr=1.+wob*(.026*sin(2.*a+T*1.3)+.018*sin(3.*a-T*1.7)+.010*sin(5.*a+T*2.3));v/=rr;
 float M=min(H.x,H.y),sd=box(v,H,rad),q=max(0.,1.+sd/M);
 vec2 E=vec2(.5,0.),gr=vec2(box(v+E.xy,H,rad)-box(v-E.xy,H,rad),box(v+E.yx,H,rad)-box(v-E.yx,H,rad)),u=gr/max(length(gr),.0001),n=v/H;vec2 z4=n*n;float qs=mix(q,min(1.,pow(dot(z4*z4,vec2(1.)),.25)),smoothstep(0.,.35,e));
 vec4 o=vec4(0.);vec2 g=(p-c-vec2(0.,H.y+r*.16))/vec2(H.x*.98,r*.27);float sh=exp(-dot(g,g)*1.7)*mix(.42,.6,dk)*(1.-e);vec3 sc=mix(h1*.55,h2*1.05,exp(-dot(g,g)*5.)*.75);
 o=vec4(sc*sh,sh);float ds=max(0.,box(v-vec2(0.,16.),H-14.,rad))/34.;float s2=.36*exp(-ds*ds*2.)*e;o+=vec4(0.,0.,0.,s2)*(1.-o.a);
 if(q<1.){float k=.66+.98*pow(q,5.),ca=.055*q*q;
  vec4 a1=S(p+u*q*M*(k-ca-1.)),G=S(p+u*q*M*(k-1.)),Z=S(p+u*q*M*(k+ca-1.));vec4 s=vec4(a1.r,G.g,Z.b,(a1.a+G.a+Z.a)/3.);
  vec2 mm=n*1.35;mm+=.38*vec2(sin(mm.y*2.1+T*.7),cos(mm.x*2.2-T*.6));mm+=.24*vec2(sin(mm.y*3.7-T*.5),cos(mm.x*3.3+T*.8));
  float ff=.5+.5*sin(mm.x*1.8+mm.y*1.2+T*.35),w=.5+.5*sin(mm.y*2.3-mm.x*.9-T*.28);
  vec3 b=mix(mix(h1,h2,ff),h3,w*.55);float ba=mix(mix(.52*op,mix(.6,.93,op),pow(qs,2.2)),.96,e*op);
  vec4 y=vec4(b*ba,ba)+s*(1.-ba*.62);y.a=min(1.,y.a);y.rgb=min(y.rgb,vec3(1.));
  float edge=mix(q,1.+sd/r,e);edge=clamp(edge,0.,1.);
  y.rgb*=1.-.26*smoothstep(.62,.93,edge)*(1.-smoothstep(.93,1.,edge));
  vec2 ld=normalize(l);float al=dot(u,ld),rim=smoothstep(.86,.985,edge),li=0.;
  li+=pow(rim,1.6)*(.16+.95*pow(max(al,0.),2.)+.8*pow(max(-al,0.),3.));
  li+=.62*pow(max(-al,0.),2.2)*smoothstep(.42,.9,edge)*(1.-smoothstep(.9,1.,edge));
  vec2 w1=n-ld*.60;float ph=atan(ld.y,ld.x);w1=vec2(cos(ph)*w1.x+sin(ph)*w1.y,-sin(ph)*w1.x+cos(ph)*w1.y);
  li+=.85*(1.-smoothstep(.35,1.,length(w1/vec2(.135,.36))))*(1.-e);
  vec2 w2=n-ld*.74-vec2(-ld.y,ld.x)*.46;li+=.8*(1.-smoothstep(.3,1.,length(w2)/.058))*(1.-e);
  li+=pr*.55*exp(-dot(n-tp,n-tp)*4.);
  y.rgb=mix(y.rgb,vec3(1.),clamp(li,0.,1.)*.96);y.a=max(y.a,clamp(li,0.,1.));
  float far=length((p-hc)/B),k2=smoothstep(0.,1.,clamp(m*2.07-far*.75,0.,1.));y=mix(y,vec4(bg.rgb*bg.a,bg.a),k2);
  o=mix(o,y,1.-smoothstep(1.-1.7/M,1.,q));}
 vec4 fr=A4(f,p)*(1.-smoothstep(0.,.3,e));o=fr+o*(1.-fr.a);gl_FragColor=o;}`,
init(){try{const c=this.c=document.createElement('canvas');c.className='pour';const g=this.gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return;const P=g.createProgram();
 for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,this.FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(P,h)}
 g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
 this.tx=[0,1].map(i=>{const x=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);return x});
 g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);this.u=new Proxy({},{get:(o,k)=>o[k]??=g.getUniformLocation(P,k)});g.uniform1i(this.u.t,0);g.uniform1i(this.u.f,1);
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.gl=null;this.stop(true)})}catch(x){console.warn(x);this.gl=null}},
/* only when the live orb is really there to pour from */
can(){const H=HERO,r=H.el.isConnected&&H.w&&H.el.getBoundingClientRect();return!!(this.gl&&H.gl&&!calm()&&!page&&r&&r.top+H.cy>-H.r*.5&&r.top+H.cy<innerHeight+H.r*.5&&r.left>-40&&r.left<40)},
orb(){const b=HERO.el.getBoundingClientRect();return{ox:b.left,oy:b.top,x:b.left+HERO.ox,y:b.top+HERO.oy,r:HERO.or}},
start(dir,sheet,done){this.unland();this.sheet=sheet;this.done=done;this.fresh=!this.dir;this.dir=dir;const d=this.d=Math.min(2,devicePixelRatio||1);
 if(this.fresh){const c=this.c;c.width=Math.round(innerWidth*d);c.height=Math.round(innerHeight*d);this.s=dir>0?{p:0,w:0,h:0,m:0}:{p:1,w:1,h:1,m:1};this.v={p:0,w:0,h:0};dlg.insertBefore(c,sheet);
  const i=this.ico=document.createElement('div');i.className='pico';i.innerHTML=ic('M12 4.5v15M4.5 12h15');dlg.append(i)}
 const bg=(getComputedStyle(document.documentElement).getPropertyValue('--sheet')||'').trim(),t=document.createElement('i');t.style.color=bg;dlg.append(t);const m=getComputedStyle(t).color.match(/[\d.]+/g).map(Number);t.remove();this.bg=[m[0]/255,m[1]/255,m[2]/255,m[3]??1];
 HERO.poured=true;HERO.el.classList.add('poured');const x=sheet.querySelector('.x');if(x)x.style.visibility='hidden';this.xb=x;this.t0=this.last=performance.now();HERO.wake();cancelAnimationFrame(this.raf);this.frame(this.last)},
frame(now){const dt=clamp((now-this.last)/1000,0,.034),s=this.s,v=this.v,to=this.dir>0?1:0,age=(now-this.t0)/1000,sf={calm:1.35,bouncy:.74}[cfg.spring]||1;this.last=now;
 /* it leans the way it is going first, then spreads out: height follows place, width follows height */
 const sp=to?[[ 'p',150,19.5],['h',165,20],['w',120,17]]:[['w',300,29],['h',250,26],['p',210,23]];
 for(let i=0;i<4;i++){const h=dt/4;for(const[k,K0,C]of sp){v[k]+=(K0*(to-s[k])-C*sf*v[k])*h;s[k]+=v[k]*h}}
 s.m=clamp(to?Math.max(s.m,(age-.13)/.34):Math.min(s.m,1-(age-.02)/.26),0,1);
 const sh=this.sheet.getBoundingClientRect(),q=this.orb(),e=clamp((s.p+s.w+s.h)/3,0,1),cx=lerp(q.x,sh.left+sh.width/2,s.p),cy=lerp(q.y,sh.top+sh.height/2,s.p),
  speed=clamp(Math.abs(v.p)*.035,0,.22)*(1-Math.abs(2*e-1)*.4),hx=Math.max(8,lerp(q.r,sh.width/2,s.w)*(1-speed*.55*(1-s.w))),hy=Math.max(8,lerp(q.r,sh.height/2,s.h)*(1+speed*(1-s.h*.6))),rad=Math.min(hx,hy,lerp(q.r,36,clamp(e,0,1)**1.4+0)*(1+.5*Math.sin(Math.PI*e)));
 if(this.fin)return this.settle(now,sh,q,cx,cy,hx,hy,rad,e);
 this.draw(q,cx,cy,hx,hy,rad,e,s.m);
 this.sheet.style.clipPath=`inset(${cy-hy-sh.top}px ${sh.right-cx-hx}px ${sh.bottom-cy-hy}px ${cx-hx-sh.left}px round ${rad}px)`;
 /* the plus rides along and turns into the X */
 const xr=this.xb?.getBoundingClientRect(),k=clamp(to?s.p:s.p,-.2,1.15),I=this.ico;if(xr){const X=lerp(q.x,xr.left+xr.width/2,k),Y=lerp(q.y,xr.top+xr.height/2,k),z=lerp(44*(HERO.isz??1),24,clamp(k,0,1));I.style.transform=`translate(${X-22}px,${Y-22}px) rotate(${k*135}deg) scale(${z/44})`;I.style.setProperty('--ink2',s.m);I.style.opacity=1}
 const T=Math.abs(to-s.p)+Math.abs(to-s.w)+Math.abs(to-s.h)<(to?.012:.03)&&Math.abs(v.p)+Math.abs(v.w)+Math.abs(v.h)<(to?.1:.5)&&(to?s.m>=1:s.m<=0);
 if(to&&(T||age>1.3))this.land0(now,sh);else if(T||age>1.3||!to&&!this.can()){this.stop();return}
 this.raf=requestAnimationFrame(t=>this.frame(t))},
draw(q,cx,cy,hx,hy,rad,e,m){const g=this.gl,H=HERO,u=this.u,d=this.d;if(!g)return;const c=this.c,P=H.now||{};g.viewport(0,0,c.width,c.height);[H.cb,H.cf].forEach((s,i)=>{g.activeTexture(g.TEXTURE0+i);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,s)});
 const dark=isDark(),h=hue(H.mode).slice(1).map(rgb),f=1-e;g.uniform2f(u.V,innerWidth,innerHeight);g.uniform2f(u.R,H.w,H.h);g.uniform2f(u.O,q.ox,q.oy);g.uniform1f(u.d,d);g.uniform2f(u.c,cx,cy);g.uniform1f(u.r,q.r);g.uniform2f(u.H,hx,hy);g.uniform1f(u.rad,rad);
 g.uniform2f(u.hc,cx,cy);g.uniform2f(u.B,Math.max(hx,1),Math.max(hy,1));g.uniform2f(u.sq,1+(P.st||0)*f,1-(P.st||0)*.7*f);g.uniform1f(u.ang,P.ang||0);g.uniform1f(u.wob,H.wob*f*f);g.uniform1f(u.T,H.t);g.uniform1f(u.pr,H.pr*f);g.uniform1f(u.dk,+dark);g.uniform1f(u.op,isClear(H.mode)?.25:1);
 g.uniform2f(u.l,...(P.l||[H.lx,H.ly]));g.uniform2f(u.tp,H.px,H.py);g.uniform1f(u.e,e);g.uniform1f(u.m,m);g.uniform4f(u.bg,...this.bg);g.uniform3fv(u.h1,h[0]);g.uniform3fv(u.h2,h[1]);g.uniform3fv(u.h3,h[2]);g.drawArrays(g.TRIANGLES,0,3)},
/* the pour itself is over here. what it drew is a hair off the real card: its edge, its shadow, the X and its circle.
   so instead of swapping one for the other in a single frame, the last bit is blended into the real thing */
land0(now,sh){const S=this.sheet,x=this.xb;this.fin=now;const h=this.shd=document.createElement('div');h.className='pshd';S.classList.remove('m');const cs=getComputedStyle(S);h.style.boxShadow=cs.boxShadow;h.style.borderRadius=cs.borderRadius;S.classList.add('m');h.style.opacity=0;dlg.insertBefore(h,this.c);S.classList.add('landing');
 const g=x?.querySelector('svg');if(g){const c=getComputedStyle(g),w=parseFloat(c.width)||24;this.xz=w*12*Math.SQRT2/15;this.xs=(parseFloat(c.strokeWidth)||2)*15/(12*Math.SQRT2);g.style.visibility='hidden';x.style.opacity=0;x.style.visibility=''}},
settle(now,sh,q,cx,cy,hx,hy,rad,e){const k=clamp((now-this.fin)/260,0,1),z=k*k*(3-2*k),L=(a,b)=>lerp(a,b,z),h=this.shd;if(k>=1){this.stop();return}
 cx=L(cx,sh.left+sh.width/2);cy=L(cy,sh.top+sh.height/2);hx=L(hx,sh.width/2);hy=L(hy,sh.height/2);rad=L(rad,36);this.draw(q,cx,cy,hx,hy,rad,e,1);this.c.style.opacity=1-z;
 h.style.transform=`translate(${sh.left}px,${sh.top}px)`;h.style.width=sh.width+'px';h.style.height=sh.height+'px';h.style.opacity=z;
 this.sheet.style.clipPath=`inset(${cy-hy-sh.top}px ${sh.right-cx-hx}px ${sh.bottom-cy-hy}px ${cx-hx-sh.left}px round ${rad}px)`;
 const x=this.xb,xr=x?.getBoundingClientRect(),I=this.ico,s=this.s;if(xr){const p=clamp(s.p,-.2,1.15),X=L(lerp(q.x,xr.left+xr.width/2,p),xr.left+xr.width/2),Y=L(lerp(q.y,xr.top+xr.height/2,p),xr.top+xr.height/2),w=L(lerp(44*(HERO.isz??1),24,clamp(p,0,1)),this.xz||24);
  I.style.transform=`translate(${X-22}px,${Y-22}px) rotate(${L(p*135,135)}deg) scale(${w/44})`;I.style.filter=`drop-shadow(0 1px 5px rgb(0 0 0/${.18*(1-z)}))`;I.firstElementChild.style.strokeWidth=L(2.1,this.xs||2.1);x.style.opacity=z}
 this.raf=requestAnimationFrame(t=>this.frame(t))},
unland(){if(!this.fin)return;this.fin=0;this.shd?.remove();this.shd=null;this.sheet.classList.remove('landing');this.c.style.opacity='';const x=this.xb,g=x?.querySelector('svg');if(x)x.style.opacity='';if(g)g.style.visibility='';if(this.ico){this.ico.style.filter='';this.ico.firstElementChild.style.strokeWidth=''}},
stop(cut){cancelAnimationFrame(this.raf);this.unland();if(!this.dir)return;const dir=this.dir,x=this.xb;this.dir=0;if(x)x.style.visibility='';this.sheet.style.clipPath='';this.c.remove();this.ico?.remove();if(dir<0||cut){HERO.poured=false;HERO.el.classList.remove('poured');HERO.land();}
 const f=this.done;this.done=null;f?.()},
/* the card went away some other way: put the orb back */
home(){if(this.dir)this.stop(true);else if(HERO.poured){HERO.poured=false;HERO.el.classList.remove('poured');HERO.land(true)}}};
