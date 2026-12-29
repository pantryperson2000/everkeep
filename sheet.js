/* a sheet of paper. a grid of about 250 weighted points with four real properties:
   - it does not stretch (edges keep their length), but it bends, with a stiffness that resists curving
   - air pushes on whatever part of it faces the wind, with the square of the speed, so it flutters, lifts and curls
   - bent past a limit it creases for good, and a crease is softer than flat paper
   - a rip starts at an edge and only runs from its own tip, while the pull is stronger than the paper
   solved with small steps (one pass per 1/600 s), see Macklin 2019; creasing after Narain 2013; ripping after Pfaff 2014.
   x is right, y is down, z is toward you. everything is in px, measured from the pin */
class Sheet{
constructor(W,H,side=1,seed=1){this.W=W;this.H=H;const nx=this.nx=15,h=this.h=W/nx,ny=this.ny=Math.max(8,Math.round(H/h)),hy=this.hy=H/ny,n=(nx+1)*(ny+1),M=this.M=n+nx+ny+8;this.n0=n;this.N=n;this.seed=seed;
 for(const k of['x','y','z','px','py','pz','vx','vy','vz','ax','ay','az','u','v','dmg'])this[k]=new Float32Array(M);this.w=new Float32Array(M).fill(1);
 const id=this.id=(i,j)=>j*(nx+1)+i;this.hole=id(side>0?7:8,1);this.uh=(side>0?7:8)*h;this.vh=hy;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=id(i,j);this.u[k]=i*h;this.v[k]=j*hy;this.x[k]=i*h-this.uh;this.y[k]=j*hy-this.vh;this.z[k]=1.5}
 const E=[],B=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){if(i<nx)E.push(id(i,j),id(i+1,j));if(j<ny)E.push(id(i,j),id(i,j+1));if(i<nx&&j<ny)E.push(id(i,j),id(i+1,j+1),id(i+1,j),id(i,j+1));if(i>0&&i<nx)B.push(id(i-1,j),id(i,j),id(i+1,j),0);if(j>0&&j<ny)B.push(id(i,j-1),id(i,j),id(i,j+1),1)}
 this.E=E;this.B=B;const nb=B.length/4;this.k0=new Float32Array(nb);this.ks=new Float32Array(nb).fill(1);
 /* paper that has been on a pad is never quite flat: the free end turns up a little */
 for(let b=0;b<nb;b++){const c=B[b*4+1],q=this.v[c]/H,s=this.u[c]/W-.5;this.k0[b]=B[b*4+3]?h*(.012+.075*q*q*q):h*.02*s*side*q}
 this.diag=new Uint8Array(nx*ny);for(let k=0;k<nx*ny;k++)this.diag[k]=(k%nx+(k/nx|0))&1;this.path=null;this.open=0;this.done=false;this.pi=new Int16Array(M).fill(-1);
 this.adv=0;this.tick=0;this.t=seed%17;this.grips=[];this.crush=null;this.mode='pin';this.q=[0,0,1.5,0,0,0];this.rough=0;this.heads=new Int32Array(4096);this.next=new Int32Array(M);this.build();this.normals()}

/* which side of the rip a point is on */
side(k){if(!this.path)return -1;if(this.pi[k]>=0)return 0;return this.sideAt(this.u[k],this.v[k])}
sideAt(u,v){const P=this.path,r=P.row,q=r?v/this.hy:u/this.h,c=r?u:v,a=P.at;let X;if(q<=P.lo)X=q<P.lo-1e-4?P.loX:a[0];else if(q>=P.hi)X=q>P.hi+1e-4?P.hiX:a[a.length-1];else{const f=q-P.lo,i=Math.min(a.length-2,Math.floor(f));X=a[i]+(a[i+1]-a[i])*(f-i)}return c>X?1:-1}
K(u,v){const P=this.path,q=P.row?v/this.hy:u/this.h;return P.rev?P.hi-q:q-P.lo}
/* what is joined to what, given how far the rip has run */
build(){const{nx,ny,id,E,B,u,v,path,open}=this,a=[],b=[],l=[],T=[],q=[],m=(o,s)=>{const k=this.pi[o];return k>=0&&s>0&&k<open?this.dup[k]:o};
 const S=path?Int8Array.from({length:this.n0},(_,k)=>this.side(k)):null,put=(p,r)=>{a.push(p);b.push(r);l.push(Math.hypot(u[p]-u[r],v[p]-v[r]))};
 for(let e=0;e<E.length;e+=2){const p=E[e],r=E[e+1];if(!path){put(p,r);continue}const s=S[p],t=S[r];if(s*t<0){if(this.K((u[p]+u[r])/2,(v[p]+v[r])/2)>open-.01)put(p,r);continue}const o=s||t;if(o)put(m(p,o),m(r,o));else{put(p,r);if(this.pi[p]<open||this.pi[r]<open)put(m(p,1),m(r,1))}}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const A=id(i,j),C=id(i+1,j),D=id(i+1,j+1),F=id(i,j+1);for(const t of this.diag[j*nx+i]?[[A,C,F],[C,D,F]]:[[A,C,D],[A,D,F]]){if(!path){T.push(...t);continue}const s=this.sideAt((u[t[0]]+u[t[1]]+u[t[2]])/3,(v[t[0]]+v[t[1]]+v[t[2]])/3);T.push(m(t[0],s),m(t[1],s),m(t[2],s))}}
 for(let e=0,g=0;e<B.length;e+=4,g++){let p=B[e],c=B[e+1],r=B[e+2],d=B[e+3];const ou=u[p]+u[r]-2*u[c],ov=v[p]+v[r]-2*v[c];if(path){const s=[S[p],S[c],S[r]],lo=Math.min(...s),hi=Math.max(...s);if(lo<0&&hi>0){if(this.K(u[c],v[c])<open+.6)continue}else{const o=lo+hi;if(o){p=m(p,Math.sign(o));c=m(c,Math.sign(o));r=m(r,Math.sign(o))}}}q.push([p,c,r,d,g,ou,ov])}
 this.ea=Int16Array.from(a);this.eb=Int16Array.from(b);this.el=Float32Array.from(l);this.tri=Uint16Array.from(T);this.nb=q.length;this.bi=Int16Array.from(q.flatMap(e=>e.slice(0,5)));this.bo=Float32Array.from(q.flatMap(e=>e.slice(5)));this.dirty=true;
 const hs=path?S[this.hole]:0,R=this.reach=new Float32Array(this.M);for(let k=0;k<this.N;k++)if(!path||k<this.n0&&S[k]===hs)R[k]=Math.hypot(u[k]-u[this.hole],v[k]-v[this.hole])*1.004}
normals(){const{x,y,z,ax,ay,az,tri,N}=this;ax.fill(0);ay.fill(0);az.fill(0);for(let t=0;t<tri.length;t+=3){const a=tri[t],b=tri[t+1],c=tri[t+2],p=x[b]-x[a],q=y[b]-y[a],r=z[b]-z[a],s=x[c]-x[a],u=y[c]-y[a],v=z[c]-z[a],X=q*v-r*u,Y=r*s-p*v,Z=p*u-q*s;ax[a]+=X;ay[a]+=Y;az[a]+=Z;ax[b]+=X;ay[b]+=Y;az[b]+=Z;ax[c]+=X;ay[c]+=Y;az[c]+=Z}
 for(let i=0;i<N;i++){const l=1/(Math.hypot(ax[i],ay[i],az[i])||1);ax[i]*=l;ay[i]*=l;az[i]*=l}}

/* one small step. S: how fast the page is scrolling (the air runs past the wall that fast), dS: how much that just changed */
sub(dt,S,dS){const{x,y,z,px,py,pz,vx,vy,vz,ax,ay,az,u,v,w,N,ea,eb,el,W}=this,G=Sheet.G,kn=G/(Sheet.VT*Sheet.VT);this.t+=dt;this.adv+=S*dt;if(this.tick++%3===0)this.normals();
 const A=Math.abs(S)*.32,ad=this.adv,ph=this.seed,cap=9e4*dt,hv=this.hole;
 for(let i=0;i<N;i++){px[i]=x[i];py[i]=y[i];pz[i]=z[i];if(!w[i])continue;
  const bl=.35+.65*Math.min(1,z[i]/34),Y=y[i]-ad;let wx=0,wy=S*bl,wz=0;if(A>1){wz=A*(Math.sin(.043*Y+.021*x[i]+ph)+.6*Math.sin(.097*Y-.052*x[i]+ph*2));wx=A*.4*Math.sin(.061*Y+ph*3)}
  const rx=wx-vx[i],ry=wy-vy[i],rz=wz-vz[i],rn=rx*ax[i]+ry*ay[i]+rz*az[i];let f=kn*Math.abs(rn)*rn*dt;f=f>cap?cap:f<-cap?-cap:f;const kt=.5*dt;
  vx[i]+=f*ax[i]+rx*kt;vy[i]+=f*ay[i]+ry*kt+G*dt+dS;vz[i]+=f*az[i]+rz*kt;x[i]+=vx[i]*dt;y[i]+=vy[i]*dt;z[i]+=vz[i]*dt}
 if(this.mode!=='off'){const q=this.q;if(this.mode==='home'){for(let c=0;c<3;c++){q[c+3]+=(-(q[c]-(c===2?this.homeZ:0))*150-19*q[c+3])*dt;q[c]+=q[c+3]*dt}}x[hv]=q[0];y[hv]=q[1];z[hv]=q[2];/* carried back by the top edge, the right way round */if(this.mode==='home')for(const[i,du,dv]of this.top){x[i]+=(q[0]+du-x[i])*.12;y[i]+=(q[1]+dv-y[i])*.12;z[i]+=(q[2]-z[i])*.12}}
 for(const g of this.grips)this.grip(g,dt);
 if(this.crush){const c=this.crush,R=c.R;for(let i=0;i<N;i++){const p=x[i]-c.x,q=y[i]-c.y,r=(z[i]-c.z)*1.25,d=Math.hypot(p,q,r);if(d>R){const k=(1-R/d)*.22;x[i]-=p*k;y[i]-=q*k;z[i]-=r*k*.8}}}
 /* it keeps its length */
 const E=ea.length;for(let k=0;k<E;k++){const e=k,a=ea[e],b=eb[e],wa=w[a],wb=w[b],s=wa+wb;if(!s)continue;const p=x[a]-x[b],q=y[a]-y[b],r=z[a]-z[b],d=Math.sqrt(p*p+q*q+r*r)||1e-4,c=(d-el[e])/(d*s);x[a]-=p*c*wa;y[a]-=q*c*wa;z[a]-=r*c*wa;x[b]+=p*c*wb;y[b]+=q*c*wb;z[b]+=r*c*wb}
 /* no part of it can be further from the pin than the paper between them is long */
 if(this.mode!=='off'){const X=x[hv],Yh=y[hv],Z=z[hv],R=this.reach;for(let i=0;i<N;i++){const p=x[i]-X,q=y[i]-Yh,r=z[i]-Z,m=R[i],d=p*p+q*q+r*r;if(m&&d>m*m){const k=(1-m/Math.sqrt(d))*w[i];x[i]-=p*k;y[i]-=q*k;z[i]-=r*k}}}
 /* and it does not like to bend */
 const soft=1/(Sheet.K*dt*dt),{bi,bo,nb}=this;for(let e=0;e<nb;e++){const a=bi[e*5],c=bi[e*5+1],b=bi[e*5+2],d=bi[e*5+3],g=bi[e*5+4],ou=bo[e*2],ov=bo[e*2+1];const nX=ax[c],nY=ay[c],nZ=az[c],k0=this.k0[g];let X=x[a]+x[b]-2*x[c]-k0*nX,Y=y[a]+y[b]-2*y[c]-k0*nY,Z=z[a]+z[b]-2*z[c]-k0*nZ;
  if(ou||ov){let p=x[b]-x[a],q=y[b]-y[a],r=z[b]-z[a];const l=1/(Math.hypot(p,q,r)||1);p*=l;q*=l;r*=l;if(d){const s=q*nZ-r*nY,t=r*nX-p*nZ,o=p*nY-q*nX;X-=ou*s+ov*p;Y-=ou*t+ov*q;Z-=ou*o+ov*r}else{const s=nY*r-nZ*q,t=nZ*p-nX*r,o=nX*q-nY*p;X-=ou*p+ov*s;Y-=ou*q+ov*t;Z-=ou*r+ov*o}}
  const wa=w[a],wb=w[b],wc=w[c],k=1/(wa+wb+4*wc+soft/this.ks[g]);X*=k;Y*=k;Z*=k;x[a]-=X*wa;y[a]-=Y*wa;z[a]-=Z*wa;x[b]-=X*wb;y[b]-=Y*wb;z[b]-=Z*wb;x[c]+=2*X*wc;y[c]+=2*Y*wc;z[c]+=2*Z*wc}
 if(this.rough>.02&&this.tick&1)this.apart();
 if(this.mode==='pin')for(const k of[hv-1,hv+1,hv-this.nx-1,hv+this.nx+1])if(z[k]>3.5)z[k]=3.5;
 for(let i=0;i<N;i++)if(z[i]<.6)z[i]=.6;
 const i1=1/dt,fr=1-3.2*dt,in1=1-.25*dt;for(let i=0;i<N;i++){if(!w[i]){vx[i]=vy[i]=vz[i]=0;continue}const wall=z[i]<=.8;let a=(x[i]-px[i])*i1,b=(y[i]-py[i])*i1,c=(z[i]-pz[i])*i1;const s=a*a+b*b+c*c;if(s>3.6e7){const k=6e3/Math.sqrt(s);a*=k;b*=k;c*=k}const k=wall?fr:in1;vx[i]=a*k;vy[i]=b*k;vz[i]=c*in1}
 /* fibres rub as it flexes, so a flutter dies out. this takes nothing from the swing of the whole sheet */
 if(this.tick&1){for(let e=0;e<E;e++){const a=ea[e],b=eb[e],wa=w[a],wb=w[b],p=x[a]-x[b],q=y[a]-y[b],r=z[a]-z[b],k=((vx[a]-vx[b])*p+(vy[a]-vy[b])*q+(vz[a]-vz[b])*r)/(p*p+q*q+r*r||1)*.16;vx[a]-=p*k*wa;vy[a]-=q*k*wa;vz[a]-=r*k*wa;vx[b]+=p*k*wb;vy[b]+=q*k*wb;vz[b]+=r*k*wb}
  for(let e=0;e<nb;e++){const a=bi[e*5],c=bi[e*5+1],b=bi[e*5+2],k=.012,X=(vx[a]+vx[b]-2*vx[c])*k,Y=(vy[a]+vy[b]-2*vy[c])*k,Z=(vz[a]+vz[b]-2*vz[c])*k;if(w[a]){vx[a]-=X;vy[a]-=Y;vz[a]-=Z}if(w[b]){vx[b]-=X;vy[b]-=Y;vz[b]-=Z}if(w[c]){vx[c]+=2*X;vy[c]+=2*Y;vz[c]+=2*Z}}}}
/* fingertips hold a patch, not a point, so the paper keeps the angle you took it at. a hard enough twist slips */
grip(g){const{x,y,z}=this,L=g.list,c=Math.cos(g.a),s=Math.sin(g.a),k=this.crush?.07:.3;let gx=0,gy=0,tq=0,ii=0;for(const[i,du,dv]of L){const X=c*du-s*dv,Y=s*du+c*dv,ex=g.x+X-x[i],ey=g.y+Y-y[i];gx+=ex;gy+=ey;tq-=X*ey-Y*ex;ii+=X*X+Y*Y;x[i]+=ex*k;y[i]+=ey*k;z[i]+=(g.z-z[i])*k*.6}
 g.gx+=(gx/L.length-g.gx)*.1;g.gy+=(gy/L.length-g.gy)*.1;if(g.free){const e=ii?tq/ii:0;if(Math.abs(e)>.09)g.a+=(e-Math.sign(e)*.09)*.3}}
/* layers of paper cannot share the same space */
apart(){const{x,y,z,w,N,heads,next}=this,m=6.2,q=1/m,mm=m*m,n1=this.nx+1,H=(a,b,c)=>((a*73856093)^(b*19349663)^(c*83492791))&4095;heads.fill(-1);for(let i=0;i<N;i++){const h=H(Math.floor(x[i]*q),Math.floor(y[i]*q),Math.floor(z[i]*q));
 const cx=Math.floor(x[i]*q),cy=Math.floor(y[i]*q),cz=Math.floor(z[i]*q);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)for(let j=heads[H(cx+a,cy+b,cz+c)];j>=0;j=next[j]){if(i>=this.n0||Math.abs(i%n1-j%n1)<2&&Math.abs((i/n1|0)-(j/n1|0))<2)continue;const p=x[i]-x[j],r=y[i]-y[j],s=z[i]-z[j],d=p*p+r*r+s*s;if(d<mm&&d>1e-6){const k=(m/Math.sqrt(d)-1)*.22;if(w[i]){x[i]+=p*k;y[i]+=r*k;z[i]+=s*k}if(w[j]){x[j]-=p*k;y[j]-=r*k;z[j]-=s*k}}}
 next[i]=heads[h];heads[h]=i}}
/* bent too far, it keeps the crease */
crease(){const{x,y,z,ax,ay,az,k0,ks,dmg,h}=this,Y=h*(this.crush?.2:this.grips.length?.8:1.35),mx=h*1.5;let big=0;for(let e=0;e<this.nb;e++){const a=this.bi[e*5],c=this.bi[e*5+1],b=this.bi[e*5+2],g=this.bi[e*5+4],cur=(x[a]+x[b]-2*x[c])*ax[c]+(y[a]+y[b]-2*y[c])*ay[c]+(z[a]+z[b]-2*z[c])*az[c],d=cur-k0[g];if(Math.abs(d)>Y){k0[g]=Math.max(-mx,Math.min(mx,k0[g]+Math.sign(d)*(Math.abs(d)-Y)*(this.crush?.7:.55)));ks[g]=Math.max(.3,ks[g]*.95);const q=Math.min(1,dmg[c]+.09);dmg[c]=q;dmg[a]=Math.max(dmg[a],q*.75);dmg[b]=Math.max(dmg[b],q*.75);big++}}
 let s=0;for(let i=0;i<this.n0;i++)s+=dmg[i];this.rough=Math.max(this.crush?1:0,s/this.n0);return big}

take(gx,gy,id){/* gx,gy: where the finger is, from the pin */let k=0,m=1e9;for(let i=0;i<this.N;i++){const d=Math.hypot(this.x[i]-gx,this.y[i]-gy)-this.z[i]*.05;if(d<m){m=d;k=i}}
 const U=this.u[k],V=this.v[k],s=this.path?this.side(Math.min(k,this.n0-1)):0,list=[],g={id,x:gx,y:gy,z:this.z[k],gx:0,gy:0,u:U,v:V,free:true,a:0,list,near:m};
 for(let i=0;i<this.n0;i++){const d=Math.hypot(this.u[i]-U,this.v[i]-V);if(d<this.h*1.55&&(!this.path||this.pi[i]<0&&(this.side(i)===s||!s)))list.push([i,this.u[i]-U,this.v[i]-V])}
 if(!list.length)list.push([Math.min(k,this.n0-1),0,0]);
 let c=0,q=0;for(const[i,du,dv]of list){const X=this.x[i]-this.x[k],Y=this.y[i]-this.y[k];c+=X*du+Y*dv;q+=Y*du-X*dv}g.a=Math.atan2(q,c);this.grips.push(g);if(this.grips.length===2)this.pair();return g}
pair(){const[a,b]=this.grips;this.d0=Math.max(24,Math.hypot(b.x-a.x,b.y-a.y));this.dm=Math.hypot(b.u-a.u,b.v-a.v);this.th=Math.atan2(b.y-a.y,b.x-a.x);a.a0=a.a;b.a0=b.a;a.free=b.free=false;this.r0=0;this.small=1;for(let i=0;i<this.N;i++)this.r0=Math.max(this.r0,Math.hypot(this.x[i]-(a.x+b.x)/2,this.y[i]-(a.y+b.y)/2))}
drop(id){this.grips=this.grips.filter(g=>g.id!==id);for(const g of this.grips)g.free=true;this.crush=null}
/* once a frame: two fingers squeeze or pull. returns what happened */
hands(dt){for(const g of this.grips)g.z+=(30-g.z)*(1-Math.exp(-9*dt));if(this.grips.length<2)return'';const[a,b]=this.grips,X=b.x-a.x,Y=b.y-a.y,d=Math.hypot(X,Y);let r=Math.atan2(Y,X)-this.th;r=Math.atan2(Math.sin(r),Math.cos(r));if(d>18){a.a=a.a0+r;b.a=b.a0+r}
 const q=d/this.d0;if(q<.86&&!this.done){if(!this.crush){for(let i=0;i<this.N;i++)this.vz[i]+=(Math.sin(i*12.9898+this.seed)*43758.5453%1)*420}const R=Math.max(27,this.r0*Math.pow(q,1.15));this.crush={x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:Math.max(24,R*.75),R:this.crush?this.crush.R+(R-this.crush.R)*(1-Math.exp(-14*dt)):this.r0};return'crush'}
 this.crush=null;const pull=((b.gx-a.gx)*X+(b.gy-a.gy)*Y)/(2*(d||1));this.pull=pull;if(this.done||this.dm<this.h*4)return'';
 /* a rip needs a stronger pull to start than to keep going */
 if(!this.path){if(pull<Sheet.RIP*1.7||q<1.02)return'';this.score(a,b)}
 let n=0;while(this.open<this.dup.length&&n<Math.min(3,1+(pull/Sheet.RIP-1)*1.2)&&pull>Sheet.RIP){this.run();n++}return n?this.done?'torn':'rip':''}
/* the line the rip will follow: across the pull, from the nearer edge, wandering the way fibres do */
score(a,b){const{nx,ny,h,hy,id}=this;let du=b.u-a.u,dv=b.v-a.v;const l=Math.hypot(du,dv);du/=l;dv/=l;const mu=(a.u+b.u)/2,mv=(a.v+b.v)/2,row=Math.abs(du)>=Math.abs(dv),n=row?ny:nx,m=row?nx:ny,hs=row?hy:h,hc=row?h:hy,sl=row?-dv/du:-du/dv,s0=row?mu-mv*sl:mv-mu*sl,rnd=k=>Math.sin(k*1.9+this.seed*7.1)*.5+Math.sin(k*.83+this.seed*3.3)*.5+(Math.sin(k*91.7+this.seed)*.5);
 let L=[];const mid=Math.round((row?mv:mu)/hs),c0=Math.max(1,Math.min(m-1,Math.round((s0+mid*hs*sl)/hc)));const walk=d=>{const o=[];let c=c0;for(let q=mid+d;q>=0&&q<=n;q+=d){const X=(s0+q*hs*sl)/hc+rnd(q)*.55,t=Math.max(c-1,Math.min(c+1,Math.round(X)));c=Math.max(0,Math.min(m,t));o.push([q,c,X]);if(c===0||c===m)break}return o};
 L=[...walk(-1).reverse(),[mid,c0,(s0+mid*hs*sl)/hc],...walk(1)];const at=[],P=L.map(([q,c,X],k)=>{const i=row?id(c,q):id(q,c),e=c===0||c===m?0:Math.max(-.4,Math.min(.4,X-c))*hc;if(e){const p=row?id(c-1,q):id(q,c-1),r=row?id(c+1,q):id(q,c+1),f=e/(2*hc);for(const A of['x','y','z'])this[A][i]+=(this[A][r]-this[A][p])*f;if(row)this.u[i]+=e;else this.v[i]+=e}at.push(row?this.u[i]:this.v[i]);
  if(k){const[q0,p0]=L[k-1],lo=Math.min(p0,c);if(p0!==c)this.diag[row?q0*nx+lo:lo*nx+q0]=(c>p0)?0:1}return i});
 const lo=L[0][0],hi=L[L.length-1][0],cl=L[0][1],ch=L[L.length-1][1],rev=mid-lo>hi-mid;this.path={row,at,lo,hi,rev,loX:cl===0?-1e9:cl===m?1e9:at[0],hiX:ch===0?-1e9:ch===m?1e9:at[at.length-1],pts:P.map(i=>[this.u[i],this.v[i]])};if(rev){P.reverse();this.path.pts.reverse()}
 P.forEach((i,k)=>this.pi[i]=k);this.dup=P.map(()=>-1);this.P=P;this.open=0}
/* the rip runs one step */
run(){const k=this.open,i=this.P[k],n=this.N++;for(const A of['x','y','z','px','py','pz','vx','vy','vz','ax','ay','az','u','v','w','dmg'])this[A][n]=this[A][i];this.dup[k]=n;this.open++;if(this.open===this.dup.length)this.done=true;this.build()}
/* how far it leans from upright */
lean(){const a=this.hole,b=this.id(this.hole%(this.nx+1),this.ny);return Math.atan2(-(this.x[b]-this.x[a]),this.y[b]-this.y[a])}
speed(){let m=0;for(let i=0;i<this.N;i++){const s=this.vx[i]**2+this.vy[i]**2+this.vz[i]**2;if(s>m)m=s}return Math.sqrt(m)}
pin(){this.mode='pin';this.w[this.hole]=0;this.q=[0,0,1.5,0,0,0]}
free(){this.mode='off';this.w[this.hole]=1}
home(z=1.5){const h=this.hole;this.mode='home';this.homeZ=z;this.w[h]=0;const c=(v,m)=>Math.max(-m,Math.min(m,v));this.top=[];for(let i=0;i<this.n0;i++){const du=this.u[i]-this.uh,dv=this.v[i]-this.vh;if(Math.abs(du)<this.h*3.5&&Math.abs(dv)<this.h*2.5&&this.reach[i])this.top.push([i,du,dv])}this.q=[this.x[h],this.y[h],this.z[h],c(this.vx[h],2200),c(this.vy[h],2200),c(this.vz[h],600)]}
}
Sheet.G=7600;Sheet.VT=1250;Sheet.K=2.6e5;Sheet.RIP=9;
