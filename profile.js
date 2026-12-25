/* your profile picture: a small live glass orb with your photo, emoji or initial inside */
const MEO={W:240,H:196,r:64,t:0,wob:.35,bump:0,bv:0,lx:-.6,ly:-.8,gx:-.6,gy:-.8,pr:0,prt:0,px:0,py:0,
init(){const c=this.c=document.createElement('canvas'),d=this.d=Math.min(3,Math.max(2,devicePixelRatio||1));c.width=this.W*d;c.height=this.H*d;c.setAttribute('aria-hidden','true');this.bg=document.createElement('canvas');this.bg.width=c.width;this.bg.height=c.height;
 try{this.gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(this.gl)HERO.prog.call(this)}catch(e){console.warn(e);this.gl=null}
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.gl=null;c.remove();$('.mo')?.classList.add('flat')});
 const at=e=>{const m=e.target.closest?.('.me');if(!m||calm())return null;const b=m.querySelector('.mo').getBoundingClientRect();return[(e.clientX-b.left-this.W/2)/this.r,(e.clientY-b.top-this.r-14)/this.r]};
 const aim=e=>{const a=at(e);if(!a)return;const L=Math.hypot(...a)||1;this.gx=a[0]/L;this.gy=Math.min(-.2,a[1]/L);this.px=a[0];this.py=a[1]};
 view.addEventListener('pointermove',aim);view.addEventListener('pointerdown',e=>{if(at(e)){aim(e);this.prt=1}});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{if(this.prt){this.prt=0;this.pop()}});
 view.addEventListener('pointerout',e=>{if(e.target.closest?.('.me')&&!e.relatedTarget?.closest?.('.me')){this.gx=-.6;this.gy=-.8}})},
/* put the orb into the page that was just drawn */
mount(){const m=$('#view .mo');cancelAnimationFrame(this.raf);this.raf=0;if(!m)return;if(!this.c)this.init();if(!this.gl){m.classList.add('flat');return}
 const p=cfg.av?.p||'',ok=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p);if(p!==this.src){this.src=p;this.img=null;this.paint();if(ok){const i=new Image;i.onload=()=>{if(this.src===p){this.img=i;this.paint();if(!this.raf)this.draw(0)}};i.src=p}}
 m.prepend(this.c);this.last=performance.now();this.draw(0);if(!calm())this.raf=requestAnimationFrame(t=>this.tick(t))},
paint(){const x=this.bg.getContext('2d'),d=this.d,R=this.r*.985;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,this.W,this.H);if(this.img){x.save();x.beginPath();x.arc(this.W/2,this.r+14,R,0,7);x.clip();x.drawImage(this.img,this.W/2-R,this.r+14-R,R*2,R*2);x.restore()}},
pop(){this.bv=1.7;this.wob=1.5},
tick(n){this.raf=0;if(!this.c.isConnected)return;const dt=clamp((n-this.last)/1000,.001,.034);this.last=n;if(!document.hidden&&this.c.getBoundingClientRect().bottom>0)this.draw(dt);this.raf=requestAnimationFrame(t=>this.tick(t))},
draw(dt){const g=this.gl,u=this.u;if(!g)return;this.t+=dt;for(let i=0;i<2&&dt;i++){const h=dt/2;this.bv+=(-300*this.bump-13*this.bv)*h;this.bump+=this.bv*h;this.wob+=(.35-this.wob)*h*2;this.pr+=(this.prt-this.pr)*Math.min(1,h*14);this.lx=lerp(this.lx,this.gx,Math.min(1,h*7));this.ly=lerp(this.ly,this.gy,Math.min(1,h*7))}
 const T=this.t,w=SWS[cfg.av?.ci??6]||SWS[6],a=rgb(w[2]),b=rgb(w[1]),R=this.r*(1-.06*this.pr+clamp(this.bump,-.12,.12));g.viewport(0,0,this.c.width,this.c.height);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,this.bg);
 g.uniform2f(u.R,this.W,this.H);g.uniform1f(u.d,this.d);g.uniform2f(u.c,this.W/2,this.r+14);g.uniform1f(u.r,R);g.uniform2f(u.sq,1,1);g.uniform1f(u.ang,0);g.uniform1f(u.wob,this.wob);g.uniform1f(u.T,T);g.uniform1f(u.pr,this.pr);g.uniform1f(u.dk,isDark()?1:0);g.uniform1f(u.op,this.img?.06:1.25);
 g.uniform2f(u.l,this.lx+Math.sin(T*.5)*.2,this.ly);g.uniform2f(u.tp,this.px,this.py);g.uniform3fv(u.h1,a);g.uniform3fv(u.h2,b);g.uniform3fv(u.h3,b.map(v=>v+(1-v)*.45));g.drawArrays(g.TRIANGLES,0,3);
 const f=$('#view .mo .face');if(f)f.style.scale=1-.06*this.pr+clamp(this.bump,-.12,.12)},
/* a still copy for the page that slides away */
copy(root){const m=root.querySelector('.mo');if(!m||!this.gl)return;this.draw(0);m.querySelector('canvas')?.remove();const c=document.createElement('canvas');c.width=this.c.width;c.height=this.c.height;c.getContext('2d').drawImage(this.c,0,0);m.prepend(c)}};
