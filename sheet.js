/* a sheet of paper. a grid of weighted points with four real properties:
   - it does not stretch (edges keep their length), but it bends, with a stiffness that resists curving
   - air pushes on whatever part of it faces the wind, with the square of the speed, so it flutters, lifts and curls
   - bent past a limit it creases for good, and a crease is softer than flat paper
   - a rip starts at an edge and only runs from its own tip, while the pull is stronger than the paper. it can be ripped again and again, anywhere
   solved with small steps of a fixed length, see Macklin 2019; creasing after Narain 2013; ripping after Pfaff 2014.
   a note that only hangs there is a light sheet (about 120 points). the one in your hand is a fine one (about 250).
   x is right, y is down, z is toward you. everything is in px, measured from the pin */
class Sheet{
constructor(W,H,side=1,seed=1,fine=true){this.W=W;this.H=H;this.sd=side;this.seed=seed;this.fine=fine;const hf=W/15,nf=Math.max(8,Math.round(H/hf)),hc=side>0?7:8;this.uh=hc*hf;this.vh=H/nf;
 const nx=this.nx=fine?15:10,ny=this.ny=fine?nf:Math.max(6,Math.round(H/(hf*1.5))),hx=fine?hc:5,h=this.h=W/nx,hy=this.hy=H/ny,n=(nx+1)*(ny+1),M=this.M=fine?n*2+80:n,U=i=>fine?i*hf:i<=5?this.uh*i/5:this.uh+(W-this.uh)*(i-5)/5,V=j=>fine?j*this.vh:j?this.vh+(H-this.vh)*(j-1)/(ny-1):0;this.n0=n;this.N=n;
 for(const k of['x','y','z','px','py','pz','vx','vy','vz','ax','ay','az','wx','wz','u','v','dmg'])this[k]=new Float64Array(M);this.w=new Float64Array(M).fill(1);
 const id=this.id=(i,j)=>j*(nx+1)+i;this.hole=id(hx,1);
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=id(i,j);this.u[k]=U(i);this.v[k]=V(j);this.x[k]=this.u[k]-this.uh;this.y[k]=this.v[k]-this.vh;this.z[k]=1.5}
 /* stiffness goes with the fourth power of the spacing, so both kinds of sheet bend the same */
 this.K=Sheet.K*(hf/h)**4;const B=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){if(i>0&&i<nx)B.push(id(i-1,j),id(i,j),id(i+1,j),0);if(j>0&&j<ny)B.push(id(i,j-1),id(i,j),id(i,j+1),1)}
 this.B=B;const nb=B.length/4,sc=(h/hf)**2;this.k0=new Float64Array(nb);this.ks=new Float64Array(nb).fill(1);
 /* paper that has been on a pad is never quite flat: the free end turns up a little */
 for(let b=0;b<nb;b++){const c=B[b*4+1],q=this.v[c]/H,s=this.u[c]/W-.5;this.k0[b]=sc*(B[b*4+3]?hf*(.012+.075*q*q*q):hf*.02*s*side*q)}
 this.diag=new Uint8Array(nx*ny);for(let k=0;k<nx*ny;k++)this.diag[k]=(k%nx+(k/nx|0))&1;
 this.cuts=new Set;this.cutV=new Uint8Array(n);this.jig=new Uint8Array(n);this.gi=new Int16Array(M);for(let i=0;i<n;i++)this.gi[i]=i;this.paths=[];this.path=null;this.pieces=1;
 this.adv=0;this.tick=0;this.t=seed%17;this.grips=[];this.crush=null;this.mode='pin';this.q=[0,0,1.5,0,0,0];this.rough=0;this.heads=fine?new Int32Array(4096):null;this.next=fine?new Int32Array(M):null;this.air=false;this.d0=this.dm=this.th=this.r0=this.pull=this.homeZ=this.t0=0;this.top=[];this.topo();this.ci=this.tv.slice();this.build();this.normals()}
/* the same sheet at the same moment, with finer detail */
finer(){const s=new Sheet(this.W,this.H,this.sd,this.seed,true),n=this.nx+1;let j=0;for(let k=0;k<s.n0;k++){const u=s.u[k],v=s.v[k];let i=0;while(i<this.nx-1&&this.u[i+1]<u)i++;j=0;while(j<this.ny-1&&this.v[(j+1)*n]<v)j++;const a=j*n+i,f=(u-this.u[i])/(this.u[i+1]-this.u[i]),g=(v-this.v[a])/(this.v[a+n]-this.v[a]);for(const A of['x','y','z','vx','vy','vz']){const q=this[A];s[A][k]=(q[a]*(1-f)+q[a+1]*f)*(1-g)+(q[a+n]*(1-f)+q[a+n+1]*f)*g}}s.adv=this.adv;s.t=this.t;s.mode=this.mode;s.w[s.hole]=this.w[this.hole];s.q=[...this.q];s.normals();return s}

/* the triangles, and which edges they share */
topo(){const{nx,ny,id,diag}=this,T=[],m=new Map;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const A=id(i,j),C=id(i+1,j),D=id(i+1,j+1),F=id(i,j+1);if(diag[j*nx+i])T.push(A,C,F,C,D,F);else T.push(A,C,D,A,D,F)}
 this.tv=Int16Array.from(T);const E=[];for(let t=0;t<T.length;t+=3)for(let e=0;e<3;e++){let p=t+e,q=t+(e+1)%3;if(T[p]>T[q])[p,q]=[q,p];const k=T[p]*4096+T[q],o=m.get(k);if(o!==undefined){E[o+4]=p;E[o+5]=q}else{m.set(k,E.length);E.push(T[p],T[q],p,q,-1,-1)}}this.eg=E}
/* what is joined to what: a point is one point for as long as the triangles round it hang together. wherever they do not, it comes apart */
build(){const{eg,cuts,tv,ci,u,v,gi,nx,ny,n0,diag,B}=this,nc=tv.length,up=new Int16Array(nc),find=(p,c)=>{while(p[c]!==c)c=p[c]=p[p[c]];return c},K=cuts.size;for(let c=0;c<nc;c++)up[c]=c;
 if(K){for(let e=0;e<eg.length;e+=6)if(eg[e+4]>=0&&!cuts.has(eg[e]*4096+eg[e+1])){up[find(up,eg[e+4])]=find(up,eg[e+2]);up[find(up,eg[e+5])]=find(up,eg[e+3])}
  const ri=new Int16Array(nc).fill(-1),used=new Uint8Array(this.M);for(let c=0;c<nc;c++){const r=find(up,c);if(ri[r]<0){const o=ci[c];if(!used[o])ri[r]=o;else if(this.N<this.M){const n=this.N++;for(const A of Sheet.P)this[A][n]=this[A][o];gi[n]=gi[o];ri[r]=n}else ri[r]=o;used[ri[r]]=1}ci[c]=ri[r]}}
 const a=[],b=[],l=[],sl=new Int16Array(n0*8).fill(-1),put=(p,q)=>{a.push(p);b.push(q);l.push(Math.hypot(u[p]-u[q],v[p]-v[q]))};
 for(let e=0;e<eg.length;e+=6){const p=ci[eg[e+2]],q=ci[eg[e+3]],d=eg[e+1]-eg[e],s=d===1?eg[e]*8:d===nx+1?eg[e]*8+4:-1;put(p,q);if(s>=0){sl[s]=p;sl[s+1]=q}if(K&&eg[e+4]>=0){const r=ci[eg[e+4]],t=ci[eg[e+5]];if(r!==p||t!==q){put(r,t);if(s>=0){sl[s+2]=r;sl[s+3]=t}}}}
 for(let k=0;k<nx*ny;k++){const c=k*6,d=diag[k],x=d?tv[c+1]:tv[c],y=d?tv[c+2]:tv[c+2];if(K&&cuts.has(Math.min(x,y)*4096+Math.max(x,y)))continue;d?put(ci[c],ci[c+4]):put(ci[c+1],ci[c+5])}
 const q=[],o=[];for(let e=0,g=0;e<B.length;e+=4,g++){const p=B[e],c=B[e+1],d=B[e+3],s=p*8+d*4,t=c*8+d*4,r=B[e+2],ou=u[p]+u[r]-2*u[c],ov=v[p]+v[r]-2*v[c];for(let i=0;i<4;i+=2)if(sl[s+i]>=0)for(let j=0;j<4;j+=2)if(sl[t+j]>=0&&sl[s+i+1]===sl[t+j]){q.push(sl[s+i],sl[t+j],sl[t+j+1],d,g);o.push(ou,ov)}}
 this.ea=Int16Array.from(a);this.eb=Int16Array.from(b);this.el=Float64Array.from(l);this.tri=Uint16Array.from(ci);this.nb=q.length/5;this.bi=Int16Array.from(q);this.bo=Float64Array.from(o);this.dirty=true;
 const N=this.N,cp=this.comp=new Int16Array(N);for(let i=0;i<N;i++)cp[i]=i;if(K){for(let e=0;e<a.length;e++)cp[find(cp,a[e])]=find(cp,b[e]);let n=0;for(let i=0;i<N;i++){cp[i]=find(cp,i);if(cp[i]===i)n++}this.pieces=n}else{cp.fill(0);this.pieces=1}
 for(const g of this.grips){const L=g.list.filter(e=>cp[e[0]]===cp[g.k]);if(L.length)g.list=L}
 const R=this.reach=new Float64Array(this.M),h=this.hole;for(let k=0;k<N;k++)if(cp[k]===cp[h])R[k]=Math.hypot(u[k]-u[h],v[k]-v[h])*1.004}
normals(){SHK.face(this.x,this.y,this.z,this.ax,this.ay,this.az,this.tri,this.N)}

/* one small step. S: how fast the page is scrolling (the air runs past the wall that fast), dS: how much that just changed */
sub(dt,S,dS){const{x,y,z,px,py,pz,vx,vy,vz,ax,ay,az,wx,wz,u,v,w,N,ea,eb,el}=this,G=Sheet.G,kn=G/(Sheet.VT*Sheet.VT)*dt;this.t+=dt;this.adv+=S*dt;const A=Math.abs(S)*.42,air=A>1,ad=this.adv,ph=this.seed;
 /* which way it faces, and the swirls in the air, change slowly. looking at them 200 times a second is plenty */
 if(this.tick++%(this.fine?3:2)===0){this.normals();if(air)SHK.swirl(x,y,wx,wz,N,A,ad,ph,/* and some of it gets in behind the paper and lifts it off the wall */S>0?A*.6:0);else if(this.air){wx.fill(0);wz.fill(0)}this.air=air}
 const cap=9e4*dt,hv=this.hole,kt=.5*dt,gd=G*dt+dS,off=this.mode==='off';
 SHK.move(x,y,z,px,py,pz,vx,vy,vz,ax,ay,az,wx,wz,w,N,S,kn,cap,kt,gd,dt);
 if(!off){const q=this.q;if(this.mode==='home'){for(let c=0;c<3;c++){q[c+3]+=(-(q[c]-(c===2?this.homeZ:0))*150-19*q[c+3])*dt;q[c]+=q[c+3]*dt}}x[hv]=q[0];y[hv]=q[1];z[hv]=q[2];/* carried back by the top edge, the right way round */if(this.mode==='home'){const k=1-Math.exp(-77*dt);for(const[i,du,dv]of this.top){x[i]+=(q[0]+du-x[i])*k;y[i]+=(q[1]+dv-y[i])*k;z[i]+=(q[2]-z[i])*k}}
  /* a rip closes again on the way back to the pin */if(N>this.n0)for(let i=this.n0;i<N;i++){const g=this.gi[i],p=(x[i]-x[g])*.035,q=(y[i]-y[g])*.035,r=(z[i]-z[g])*.035;x[i]-=p;y[i]-=q;z[i]-=r;if(w[g]){x[g]+=p;y[g]+=q;z[g]+=r}}}
 /* two fingers can only pull so hard. paper does not stretch, so once it is taut they slip a little, until it rips */
 const gs=this.grips;for(const g of gs){g.tx=g.x;g.ty=g.y}if(gs.length===2&&this.comp[gs[0].k]===this.comp[gs[1].k]){const[a,b]=gs,X=b.x-a.x,Y=b.y-a.y,d=Math.sqrt(X*X+Y*Y),da=Math.hypot(b.px-a.px,b.py-a.py)+Sheet.HOLD;if(d>da){const k=(1-da/d)/2;a.tx+=X*k;a.ty+=Y*k;b.tx-=X*k;b.ty-=Y*k}}
 for(const g of gs)this.grip(g,dt);
 if(this.crush){const c=this.crush,R=c.R,cp=this.comp,me=c.c;SHK.squeeze(x,y,z,cp,me,N,c.x,c.y,c.z,R)}
 /* it keeps its length */
 SHK.length(x,y,z,w,ea,eb,el);
 /* no part of it can be further from the pin than the paper between them is long */
 if(!off)SHK.reach(x,y,z,w,this.reach,hv,N);
 /* and it does not like to bend */
 const soft=1/(this.K*dt*dt),{bi,bo,nb,k0,ks}=this;SHK.bend(x,y,z,w,ax,ay,az,bi,bo,nb,k0,ks,soft);
 if(this.rough>.02&&this.fine&&this.tick%3===0)this.apart();
 if(this.mode==='pin'){const n=this.nx+1;if(z[hv-1]>3.5)z[hv-1]=3.5;if(z[hv+1]>3.5)z[hv+1]=3.5;if(z[hv-n]>3.5)z[hv-n]=3.5;if(z[hv+n]>3.5)z[hv+n]=3.5}
 SHK.speed(x,y,z,px,py,pz,vx,vy,vz,w,N,dt,Sheet.FLOOR);
 /* fibres rub as it flexes, so a flutter dies out. this takes nothing from the swing of the whole sheet */
 if(this.tick&1||!this.fine)SHK.rub(x,y,z,vx,vy,vz,w,ea,eb,bi,nb)}
/* fingertips hold a patch, not a point, so the paper keeps the angle you took it at. a hard enough twist slips */
grip(g){const{x,y,z}=this,L=g.list,c=Math.cos(g.a),s=Math.sin(g.a),k=this.crush?.07:.3;let gx=0,gy=0,tq=0,ii=0;for(const[i,du,dv]of L){const X=c*du-s*dv,Y=s*du+c*dv,ex=g.tx+X-x[i],ey=g.ty+Y-y[i];gx+=ex;gy+=ey;tq-=X*ey-Y*ex;ii+=X*X+Y*Y;x[i]+=ex*k;y[i]+=ey*k;z[i]+=(g.z-z[i])*k*.6}
 gx/=L.length;gy/=L.length;g.px=g.tx-gx*(1-k);g.py=g.ty-gy*(1-k);g.gx+=(g.x-g.px-g.gx)*.1;g.gy+=(g.y-g.py-g.gy)*.1;if(g.free){const e=ii?tq/ii:0;if(Math.abs(e)>.09)g.a+=(e-Math.sign(e)*.09)*.3}}
/* layers of paper cannot share the same space */
apart(){const{x,y,z,w,N,heads,next,gi}=this,n1=this.nx+1;SHK.apart(x,y,z,w,N,heads,next,gi,n1)}
/* bent too far, it keeps the crease */
crease(){if(!this.fine)return 0;const{x,y,z,ax,ay,az,k0,ks,dmg,h}=this,Y=h*(this.crush?.2:this.grips.length?.8:1.35),mx=h*1.5;let big=0;for(let e=0;e<this.nb;e++){const a=this.bi[e*5],c=this.bi[e*5+1],b=this.bi[e*5+2],g=this.bi[e*5+4],cur=(x[a]+x[b]-2*x[c])*ax[c]+(y[a]+y[b]-2*y[c])*ay[c]+(z[a]+z[b]-2*z[c])*az[c],d=cur-k0[g];if(Math.abs(d)>Y){k0[g]=Math.max(-mx,Math.min(mx,k0[g]+Math.sign(d)*(Math.abs(d)-Y)*(this.crush?.7:.55)));ks[g]=Math.max(.3,ks[g]*.95);const q=Math.min(1,dmg[c]+.09);dmg[c]=q;dmg[a]=Math.max(dmg[a],q*.75);dmg[b]=Math.max(dmg[b],q*.75);big++}}
 let s=0;for(let i=0;i<this.n0;i++)s+=dmg[i];this.rough=Math.max(this.crush?1:0,s/this.n0);return big}

take(gx,gy,id){/* gx,gy: where the finger is, from the pin */const{x,y,z,u,v,comp,ea,eb,N}=this;let k=0,m=1e9;for(let i=0;i<N;i++){const d=Math.hypot(x[i]-gx,y[i]-gy)-z[i]*.05;if(d<m){m=d;k=i}}
 /* the patch under the fingertip: only paper that hangs together there */
 const on=new Uint8Array(N),r=this.h*1.55,near=i=>Math.hypot(u[i]-u[k],v[i]-v[k])<r,list=[],g={id,k,x:gx,y:gy,z:z[k],gx:0,gy:0,tx:gx,ty:gy,px:x[k],py:y[k],u:u[k],v:v[k],free:true,a:0,list,near:m};on[k]=1;for(let t=0;t<4;t++)for(let e=0;e<ea.length;e++){const a=ea[e],b=eb[e];if(on[a]!==on[b]&&near(a)&&near(b))on[a]=on[b]=1}for(let i=0;i<N;i++)if(on[i])list.push([i,u[i]-g.u,v[i]-g.v]);
 let c=0,q=0;for(const[i,du,dv]of list){const X=x[i]-x[k],Y=y[i]-y[k];c+=X*du+Y*dv;q+=Y*du-X*dv}g.a=Math.atan2(q,c);this.grips.push(g);if(this.grips.length===2)this.pair();return g}
pair(){const[a,b]=this.grips;this.d0=Math.max(24,Math.hypot(b.x-a.x,b.y-a.y));this.dm=Math.hypot(b.u-a.u,b.v-a.v);this.th=Math.atan2(b.y-a.y,b.x-a.x);a.a0=a.a;b.a0=b.a;a.free=b.free=false;this.path=null;this.r0=0;for(let i=0;i<this.N;i++)if(this.comp[i]===this.comp[a.k])this.r0=Math.max(this.r0,Math.hypot(this.x[i]-(a.x+b.x)/2,this.y[i]-(a.y+b.y)/2))}
drop(id){this.grips=this.grips.filter(g=>g.id!==id);for(const g of this.grips)g.free=true;this.crush=null;this.path=null}
/* once a frame: two fingers squeeze or pull. returns what happened */
hands(dt){for(const g of this.grips)g.z+=(30-g.z)*(1-Math.exp(-9*dt));if(this.grips.length<2)return'';const[a,b]=this.grips,X=b.x-a.x,Y=b.y-a.y,d=Math.hypot(X,Y),one=this.comp[a.k]===this.comp[b.k];let r=Math.atan2(Y,X)-this.th;r=Math.atan2(Math.sin(r),Math.cos(r));if(d>18){a.a=a.a0+r;b.a=b.a0+r}
 const q=d/this.d0;if(q<.86&&one){if(!this.crush){for(let i=0;i<this.N;i++)this.vz[i]+=(Math.sin(i*12.9898+this.seed)*43758.5453%1)*420}const R=Math.max(27,this.r0*Math.pow(q,1.15));this.crush={c:this.comp[a.k],x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:Math.max(24,R*.75),R:this.crush?this.crush.R+(R-this.crush.R)*(1-Math.exp(-14*dt)):this.r0};return'crush'}
 this.crush=null;const pull=((b.gx-a.gx)*X+(b.gy-a.gy)*Y)/(2*(d||1));this.pull=pull;if(!one||this.dm<this.h*3||this.N>this.M-6)return'';
 /* a rip needs a stronger pull to start than to keep going */
 if(!this.path){if(pull<Sheet.RIP*1.9||q<1.02||!this.line(a,b))return'';this.path.d=d;this.path.o=this.path.open+2}
 /* it runs as far as the fingers take it, so it can be ripped just a little */
 const p=this.path;let n=0;while(p.open<p.P.length-1&&p.open<p.o+(d-p.d)/7&&n<Math.min(3,1+(pull/Sheet.RIP-1)*1.2)&&pull>Sheet.RIP){const i=p.P[p.open],j=p.P[++p.open];this.cuts.add(Math.min(i,j)*4096+Math.max(i,j));this.cutV[i]++;this.cutV[j]++;n++}
 if(!n)return'';this.build();return this.comp[a.k]!==this.comp[b.k]?'torn':'rip'}
/* where it rips: on from the tip of a rip that is already between the fingers, or a new one */
line(a,b){const X=b.u-a.u,Y=b.v-a.v,l=Math.hypot(X,Y),cr=(p,q,r,s)=>p*s-q*r;for(const p of this.paths){if(p.open>=p.P.length-1)continue;const t=p.pts,e=t[t.length-1],s=t[0];if(Math.abs(cr(X/l,Y/l,e[0]-s[0],e[1]-s[1]))<.72*Math.hypot(e[0]-s[0],e[1]-s[1]))continue;for(let k=1;k<t.length;k++){const[c,d]=t[k-1],[f,g]=t[k];if(cr(X,Y,c-a.u,d-a.v)*cr(X,Y,f-a.u,g-a.v)<=0&&cr(f-c,g-d,a.u-c,a.v-d)*cr(f-c,g-d,b.u-c,b.v-d)<=0){this.path=p;return true}}}return this.score(a,b)}
/* the line a new rip will follow: across the pull, from the nearer edge, wandering the way fibres do. it ends at the edge of the paper, and an older rip is an edge too */
score(a,b){const{nx,ny,h,vh:hy,id,cuts,cutV,comp,diag}=this,no=this.paths.length*13.7+this.seed;let du=b.u-a.u,dv=b.v-a.v;const l=Math.hypot(du,dv);du/=l;dv/=l;const mu=(a.u+b.u)/2,mv=(a.v+b.v)/2,row=Math.abs(du)>=Math.abs(dv),n=row?ny:nx,m=row?nx:ny,hs=row?hy:h,hc=row?h:hy,sl=row?-dv/du:-du/dv,s0=row?mu-mv*sl:mv-mu*sl,rnd=k=>Math.sin(k*1.9+no*7.1)*.5+Math.sin(k*.83+no*3.3)*.5+(Math.sin(k*91.7+no)*.5),at=(q,c)=>row?id(c,q):id(q,c),quad=(q,c)=>row?q*nx+c:c*nx+q,X=q=>(s0+q*hs*sl)/hc;
 let mid=-1,c0=0,best=1e9;const qm=(row?mv:mu)/hs;for(let q=Math.max(0,Math.floor(qm)-1);q<=Math.min(n,Math.ceil(qm)+1);q++)for(let c=1;c<m;c++){const i=at(q,c),d=Math.abs(q-qm)+Math.abs(c-X(q));if(d<best&&d<3.2&&!cutV[i]&&i!==this.hole&&comp[i]===comp[a.k]){best=d;mid=q;c0=c}}if(mid<0)return false;
 /* a slanted step needs the slant of that square to run its way, and a slant that is already ripped cannot turn */
 const slant=(q0,p0,q,c)=>{const k=quad(Math.min(q0,q),Math.min(p0,c)),want=(c>p0)===(q>q0)?0:1;if(diag[k]===want)return true;const o=k*6,v=this.tv,p=v[o+(diag[k]?1:0)],r=v[o+2];return!cuts.has(Math.min(p,r)*4096+Math.max(p,r))};
 const walk=d=>{const o=[];let c=c0;for(let q=mid+d;q>=0&&q<=n;q+=d){let t=Math.max(0,Math.min(m,Math.max(c-1,Math.min(c+1,Math.round(X(q)+rnd(q)*.55)))));if(at(q,t)===this.hole)t=t===c?c+1:c;if(t!==c&&!slant(q-d,c,q,t))t=c;c=t;o.push([q,c,X(q)+rnd(q)*.55]);if(c===0||c===m||cutV[at(q,c)])break}return o};
 const L=[...walk(-1).reverse(),[mid,c0,X(mid)],...walk(1)];if(L.length<3)return false;
 L.forEach(([q,c,x],k)=>{const i=at(q,c);if(c>0&&c<m&&!cutV[i]&&!this.jig[i]){const p=at(q,c-1),r=at(q,c+1),e=Math.max(-.4,Math.min(.4,x-c))*hc;if(!cutV[p]&&!cutV[r]&&!this.jig[p]&&!this.jig[r]&&i!==this.hole){this.jig[i]=1;const f=e/(2*hc);for(const A of['x','y','z'])this[A][i]+=(this[A][r]-this[A][p])*f;(row?this.u:this.v)[i]+=e}}
  if(k){const[q0,p0]=L[k-1];if(p0!==c){const o=quad(Math.min(q0,q),Math.min(p0,c)),want=(c>p0)===(q>q0)?0:1;if(diag[o]!==want){const s=o*6,C=this.ci,g=diag[o]?[C[s],C[s+1],C[s+4],C[s+2]]:[C[s],C[s+1],C[s+2],C[s+5]],[A,B,D,F]=g;C.set(want?[A,B,F,B,D,F]:[A,B,D,A,D,F],s);diag[o]=want}}}});this.topo();
 const P=L.map(([q,c])=>at(q,c));if(mid-L[0][0]>L[L.length-1][0]-mid)P.reverse();this.path={P,open:0,pts:P.map(i=>[this.u[i],this.v[i]])};this.paths.push(this.path);return true}
/* where it is ripped now: a list of lines, in the note's own coordinates */
rips(){return this.paths.filter(p=>p.open).map(p=>p.pts.slice(0,p.open+1).map(e=>[...e]))}
/* how far apart the two sides of the rips are */
gap(){let m=0;for(let i=this.n0;i<this.N;i++){const g=this.gi[i];m=Math.max(m,Math.hypot(this.x[i]-this.x[g],this.y[i]-this.y[g],this.z[i]-this.z[g]))}return m}
/* closed again, creases and all */
heal(){const{n0,gi}=this,c=new Float64Array(n0).fill(1);for(let i=n0;i<this.N;i++){const g=gi[i];c[g]++;if(g!==this.hole)for(const A of['x','y','z','vx','vy','vz'])this[A][g]+=this[A][i];this.dmg[g]=Math.max(this.dmg[g],this.dmg[i])}for(let g=0;g<n0;g++)if(c[g]>1&&g!==this.hole)for(const A of['x','y','z','vx','vy','vz'])this[A][g]/=c[g];
 this.N=n0;this.cuts.clear();this.cutV.fill(0);this.paths=[];this.path=null;this.ci=this.tv.slice();this.build()}
/* how far it leans from upright */
lean(){const a=this.hole,b=this.id(this.hole%(this.nx+1),this.ny);return Math.atan2(-(this.x[b]-this.x[a]),this.y[b]-this.y[a])}
speed(){let m=0;for(let i=0;i<this.N;i++){const s=this.vx[i]**2+this.vy[i]**2+this.vz[i]**2;if(s>m)m=s}return Math.sqrt(m)}
pin(){this.mode='pin';this.w[this.hole]=0;this.q=[0,0,1.5,0,0,0]}
free(){this.mode='off';this.w[this.hole]=1}
home(z=1.5){const h=this.hole;this.mode='home';this.homeZ=z;this.w[h]=0;const c=(v,m)=>Math.max(-m,Math.min(m,v));this.top=[];for(let i=0;i<this.n0;i++){const du=this.u[i]-this.uh,dv=this.v[i]-this.vh;if(Math.abs(du)<this.h*3.5&&Math.abs(dv)<this.h*2.5&&this.reach[i])this.top.push([i,du,dv])}this.q=[this.x[h],this.y[h],this.z[h],c(this.vx[h],2200),c(this.vy[h],2200),c(this.vz[h],600)]}
}
Sheet.G=7600;Sheet.VT=1250;Sheet.K=2.6e5;Sheet.RIP=9;Sheet.HOLD=5;Sheet.FLOOR=2600;Sheet.P=['x','y','z','px','py','pz','vx','vy','vz','ax','ay','az','wx','wz','u','v','w','dmg'];
/* the heavy sums. plain functions over plain lists of numbers, so the phone can keep running its fastest version of them whatever happens to the sheet */
const SHK={
face(x,y,z,ax,ay,az,tri,N){ax.fill(0,0,N);ay.fill(0,0,N);az.fill(0,0,N);for(let t=0;t<tri.length;t+=3){const a=tri[t],b=tri[t+1],c=tri[t+2],p=x[b]-x[a],q=y[b]-y[a],r=z[b]-z[a],s=x[c]-x[a],u=y[c]-y[a],v=z[c]-z[a],X=q*v-r*u,Y=r*s-p*v,Z=p*u-q*s;ax[a]+=X;ay[a]+=Y;az[a]+=Z;ax[b]+=X;ay[b]+=Y;az[b]+=Z;ax[c]+=X;ay[c]+=Y;az[c]+=Z}
 for(let i=0;i<N;i++){const l=1/(Math.sqrt(ax[i]*ax[i]+ay[i]*ay[i]+az[i]*az[i])+1e-9);ax[i]*=l;ay[i]*=l;az[i]*=l}},
swirl(x,y,wx,wz,N,A,ad,ph,B){for(let i=0;i<N;i++){const Y=y[i]-ad;wz[i]=B+A*(Math.sin(.043*Y+.021*x[i]+ph)+.6*Math.sin(.097*Y-.052*x[i]+ph*2));wx[i]=A*.4*Math.sin(.061*Y+ph*3)}},
move(x,y,z,px,py,pz,vx,vy,vz,ax,ay,az,wx,wz,w,N,S,kn,cap,kt,gd,dt){for(let i=0;i<N;i++){px[i]=x[i];py[i]=y[i];pz[i]=z[i];if(!w[i])continue;const zi=z[i],a=vx[i],b=vy[i],c=vz[i],X=ax[i],Y=ay[i],Z=az[i],rx=wx[i]-a,ry=S*(zi<34?.35+.65*zi/34:1)-b,rz=wz[i]-c,rn=rx*X+ry*Y+rz*Z;let f=kn*(rn<0?-rn:rn)*rn;f=f>cap?cap:f<-cap?-cap:f;
  x[i]+=(vx[i]=a+f*X+rx*kt)*dt;y[i]+=(vy[i]=b+f*Y+ry*kt+gd)*dt;z[i]=zi+(vz[i]=c+f*Z+rz*kt)*dt}},
length(x,y,z,w,ea,eb,el){const E=ea.length;for(let e=0;e<E;e++){const a=ea[e],b=eb[e],wa=w[a],wb=w[b],s=wa+wb;if(s===0)continue;const xa=x[a],ya=y[a],za=z[a],xb=x[b],yb=y[b],zb=z[b],p=xa-xb,q=ya-yb,r=za-zb,d=Math.sqrt(p*p+q*q+r*r)+1e-9,c=(d-el[e])/(d*s),ca=c*wa,cb=c*wb;x[a]=xa-p*ca;y[a]=ya-q*ca;z[a]=za-r*ca;x[b]=xb+p*cb;y[b]=yb+q*cb;z[b]=zb+r*cb}},
reach(x,y,z,w,R,hv,N){const X=x[hv],Yh=y[hv],Z=z[hv];for(let i=0;i<N;i++){const p=x[i]-X,q=y[i]-Yh,r=z[i]-Z,m=R[i],d=p*p+q*q+r*r;if(m&&d>m*m){const k=(1-m/Math.sqrt(d))*w[i];x[i]-=p*k;y[i]-=q*k;z[i]-=r*k}}},
bend(x,y,z,w,ax,ay,az,bi,bo,nb,k0,ks,soft){for(let e=0,m=0,n=0;e<nb;e++,m+=5,n+=2){const a=bi[m],c=bi[m+1],b=bi[m+2],g=bi[m+4],ou=bo[n],ov=bo[n+1],nX=ax[c],nY=ay[c],nZ=az[c],k1=k0[g],xa=x[a],ya=y[a],za=z[a],xb=x[b],yb=y[b],zb=z[b],xc=x[c],yc=y[c],zc=z[c];let X=xa+xb-2*xc-k1*nX,Y=ya+yb-2*yc-k1*nY,Z=za+zb-2*zc-k1*nZ;
  if(ou>1e-6||ou<-1e-6||ov>1e-6||ov<-1e-6){let p=xb-xa,q=yb-ya,r=zb-za;const l=1/(Math.sqrt(p*p+q*q+r*r)+1e-9);p*=l;q*=l;r*=l;if(bi[m+3]){const s=q*nZ-r*nY,t=r*nX-p*nZ,o=p*nY-q*nX;X-=ou*s+ov*p;Y-=ou*t+ov*q;Z-=ou*o+ov*r}else{const s=nY*r-nZ*q,t=nZ*p-nX*r,o=nX*q-nY*p;X-=ou*p+ov*s;Y-=ou*q+ov*t;Z-=ou*r+ov*o}}
  const wa=w[a],wb=w[b],wc=w[c],k=1/(wa+wb+4*wc+soft/ks[g]),ka=k*wa,kb=k*wb,kc=2*k*wc;x[a]=xa-X*ka;y[a]=ya-Y*ka;z[a]=za-Z*ka;x[b]=xb-X*kb;y[b]=yb-Y*kb;z[b]=zb-Z*kb;x[c]=xc+X*kc;y[c]=yc+Y*kc;z[c]=zc+Z*kc}},
speed(x,y,z,px,py,pz,vx,vy,vz,w,N,dt,fl){const i1=1/dt,fr=1-3.2*dt,in1=1-.25*dt;for(let i=0;i<N;i++){if(w[i]===0){vx[i]=vy[i]=vz[i]=0;continue}if(z[i]<.6)z[i]=.6;if(y[i]>fl)y[i]=fl;let a=(x[i]-px[i])*i1,b=(y[i]-py[i])*i1,c=(z[i]-pz[i])*i1;const s=a*a+b*b+c*c;if(s>3.6e7){const k=6e3/Math.sqrt(s);a*=k;b*=k;c*=k}const k=z[i]<=.8?fr:in1;vx[i]=a*k;vy[i]=b*k;vz[i]=c*in1}},
rub(x,y,z,vx,vy,vz,w,ea,eb,bi,nb){const E=ea.length;for(let e=0;e<E;e++){const a=ea[e],b=eb[e],p=x[a]-x[b],q=y[a]-y[b],r=z[a]-z[b],k=((vx[a]-vx[b])*p+(vy[a]-vy[b])*q+(vz[a]-vz[b])*r)/(p*p+q*q+r*r+1e-9)*.16,ka=k*w[a],kb=k*w[b];vx[a]-=p*ka;vy[a]-=q*ka;vz[a]-=r*ka;vx[b]+=p*kb;vy[b]+=q*kb;vz[b]+=r*kb}
  for(let e=0,m=0;e<nb;e++,m+=5){const a=bi[m],c=bi[m+1],b=bi[m+2],X=(vx[a]+vx[b]-2*vx[c])*.012,Y=(vy[a]+vy[b]-2*vy[c])*.012,Z=(vz[a]+vz[b]-2*vz[c])*.012,wa=w[a],wb=w[b],wc=2*w[c];vx[a]-=X*wa;vy[a]-=Y*wa;vz[a]-=Z*wa;vx[b]-=X*wb;vy[b]-=Y*wb;vz[b]-=Z*wb;vx[c]+=X*wc;vy[c]+=Y*wc;vz[c]+=Z*wc}},
squeeze(x,y,z,cp,me,N,X,Y,Z,R){for(let i=0;i<N;i++){if(cp[i]!==me)continue;const p=x[i]-X,q=y[i]-Y,r=(z[i]-Z)*1.25,d=Math.sqrt(p*p+q*q+r*r);if(d>R){const k=(1-R/d)*.22;x[i]-=p*k;y[i]-=q*k;z[i]-=r*k*.8}}},
apart(x,y,z,w,N,heads,next,gi,n1){const q=1/6.2,mm=6.2*6.2;heads.fill(-1);for(let i=0;i<N;i++){const cx=Math.floor(x[i]*q),cy=Math.floor(y[i]*q),cz=Math.floor(z[i]*q),gx=gi[i]%n1,gy=gi[i]/n1|0;
 for(let a=cx-1;a<=cx+1;a++)for(let b=cy-1;b<=cy+1;b++){const hh=Math.imul(a,73856093)^Math.imul(b,19349663);for(let c=cz-1;c<=cz+1;c++)for(let j=heads[(hh^Math.imul(c,83492791))&4095];j>=0;j=next[j]){const p=x[i]-x[j],r=y[i]-y[j],s=z[i]-z[j],d=p*p+r*r+s*s;if(d>=mm||d<1e-6)continue;const ex=gx-gi[j]%n1,ey=gy-(gi[j]/n1|0);if(ex<2&&ex>-2&&ey<2&&ey>-2)continue;const k=(6.2/Math.sqrt(d)-1)*.24,ka=k*w[i],kb=k*w[j];x[i]+=p*ka;y[i]+=r*ka;z[i]+=s*ka;x[j]-=p*kb;y[j]-=r*kb;z[j]-=s*kb}}
 const h=(Math.imul(cx,73856093)^Math.imul(cy,19349663)^Math.imul(cz,83492791))&4095;next[i]=heads[h];heads[h]=i}}
};
