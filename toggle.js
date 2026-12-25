/* the switches: a white knob that turns into a glass lens while it is pressed, slid or tapped */
const SWG={W:111,H:76,live:new Map,
FS:`precision highp float;uniform vec2 R;uniform float d,x,g,s,dk;uniform vec3 col;
float cap(vec2 p,vec2 b){vec2 q=abs(p)-b+b.y*1.06;vec2 m=max(q,0.);return pow(pow(m.x,2.12)+pow(m.y,2.12),1./2.12)+min(max(q.x,q.y),0.)-b.y*1.06;}
vec2 dir(vec2 p,vec2 b){vec2 e=vec2(.05,0.);vec2 n=vec2(cap(p+e.xy,b)-cap(p-e.xy,b),cap(p+e.yx,b)-cap(p-e.yx,b));return n/max(length(n),1e-4);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*d-gl_FragCoord.y)/d-R*.5;float aa=.5/d;vec2 tb=vec2(31.5,14.),b=mix(vec2(18.5,12.),vec2(29.4,19.3),s),v=p-vec2(x,0.);
 float dT=cap(p,tb),dL=cap(v,b),G=clamp(g,0.,1.);
 float tr=1.-smoothstep(-aa,aa,dT);vec4 o=vec4(col*tr,tr);
 float sh=G*mix(.16,.12,dk)*exp(-pow(max(cap(v-vec2(0.,3.5),b),0.)/6.,1.3))+(1.-G)*.13*exp(-pow(max(cap(v-vec2(0.,1.),b),0.)/2.,1.4));
 sh+=G*mix(.16,.5,dk)*(1.-smoothstep(.4,1.4,dL));sh=min(sh,1.);o=vec4(o.rgb*(1.-sh),o.a+(1.-o.a)*sh);
 if(dL<aa){vec2 n=dir(v,b);float D=max(0.,-dL)*19.3/b.y,k=(5.5*pow(max(0.,1.-D/19.3),1.1)-14.*exp(-D/1.75))*G;
  float soft=.22+(1.-G)*6.5;float T=1.-smoothstep(-soft,soft,cap(p+n*k,tb)+(1.-G)*6.);
  float base=mix(.55,.085,dk);vec4 y=vec4(vec3(base),base);
  float Q=-cap(v-vec2(0.,4.6),b),in1=mix(.74,1.,smoothstep(1.,10.5,Q));
  in1=mix(1.,in1,.45+.55*smoothstep(0.,6.,D));vec3 tc=min(col*1.04+.012+.045*(1.-smoothstep(.05,.4,col.g-col.r)),vec3(1.))*mix(1.,in1,G);y=mix(y,vec4(tc,1.),T);
  float w=clamp(1.-G*1.22,0.,1.);y=mix(y,vec4(1.),w);
  float rim=(1.-smoothstep(.05,.6,D))*G*(.14+.5*pow(abs(n.y),3.))*(.3+.7*T);y=mix(y,vec4(1.),rim*mix(.9,.62,dk));
  y=mix(y,vec4(0.,0.,0.,1.),(1.-dk)*G*.10*(1.-smoothstep(0.,1.3,D)));
  o=mix(o,y,1.-smoothstep(-aa,aa,dL));}
 gl_FragColor=o;}`,
init(){try{const c=this.c=document.createElement('canvas'),g=this.gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g)return;const P=g.createProgram();
 for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,this.FS]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(P,h)}
 g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
 this.u=new Proxy({},{get:(o,k)=>o[k]??=g.getUniformLocation(P,k)});c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.gl=null;for(const b of[...this.live.keys()])this.drop(b)})}catch(e){console.warn(e);this.gl=null}},
paint(S,cv,x2){const g=this.gl,d=S.d,c=this.c,u=this.u,w=this.W*d,h=this.H*d;if(c.width!==w||c.height!==h){c.width=w;c.height=h}g.viewport(0,0,w,h);
 const A=S.dark?[80,79,83]:[213,213,218],B=S.dark?[43,202,78]:[52,199,89];g.uniform2f(u.R,this.W,this.H);g.uniform1f(u.d,d);g.uniform1f(u.x,S.x);g.uniform1f(u.g,S.g);g.uniform1f(u.s,S.s);g.uniform1f(u.dk,S.dark?1:0);g.uniform3f(u.col,...A.map((a,i)=>lerp(a,B[i],S.c)/255));
 g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLES,0,3);x2.clearRect(0,0,w,h);x2.drawImage(c,0,0)},
/* take a switch over while it moves; at rest it is plain CSS again */
wake(b){if(!this.gl||calm())return null;let S=this.live.get(b);if(S)return S;const on=b.getAttribute('aria-checked')==='true',d=Math.min(3,Math.max(2,devicePixelRatio||1)),cv=document.createElement('canvas');cv.width=this.W*d;cv.height=this.H*d;
 S={b,cv,d,x2:cv.getContext('2d'),on,x:on?11:-11,v:0,g:0,gv:0,s:0,sv:0,c:+on,held:false,until:0,dx:0,dark:isDark()};this.live.set(b,S);this.paint(S,cv,S.x2);b.append(cv);b.classList.add('gl');if(!this.raf){this.last=performance.now();this.raf=requestAnimationFrame(t=>this.tick(t))}return S},
drop(b){const S=this.live.get(b);if(!S)return;S.cv.remove();b.classList.remove('gl');this.live.delete(b)},
press(b){const S=this.wake(b);if(S){S.held=true;S.from=S.on?11:-11;S.dx=0;S.until=0}},
slide(b,dx){const S=this.live.get(b);if(!S||!S.held)return;S.dx=dx;const x=S.from+dx,on=x>0;if(on!==S.on&&Math.abs(x)>1.5){S.on=on;buzz(9)}},
free(b){const S=this.live.get(b);if(S&&S.held){S.held=false;S.dx=0;S.until=0}},
/* called when the answer changes, by a tap, a slide or the keyboard */
to(b,on){const S=this.wake(b);if(!S)return;S.held=false;S.dx=0;const far=Math.abs(S.x-(on?11:-11));S.on=on;S.until=performance.now()+(far>8?150:40)},
step(S,h,now){const lens=S.held||now<S.until,G=+lens;
 let t=S.on?11:-11;if(S.held&&S.dx){const x=S.from+S.dx,o=Math.abs(x)-11;t=o>0?Math.sign(x)*(11+7*(1-Math.exp(-o/26))):x}
 const[k,c]=S.held&&S.dx?[1500,68]:[620,47];S.v+=(k*(t-S.x)-c*S.v)*h;S.x+=S.v*h;
 const[a,b]=G?[2600,82]:[300,33];S.gv+=(a*(G-S.g)-b*S.gv)*h;S.g+=S.gv*h;
 const[e,f]=G?[1500,58]:[310,33];S.sv+=(e*(G-S.s)-f*S.sv)*h;S.s+=S.sv*h;S.c+=((+S.on)-S.c)*Math.min(1,h*11);
 return S.held||lens||Math.abs(t-S.x)>.04||Math.abs(S.v)>.5||Math.abs(S.g)>.004||Math.abs(S.s)>.004||Math.abs(S.c-S.on)>.01},
tick(now){this.raf=0;const dt=clamp((now-this.last)/1000,.001,.034);this.last=now;for(const[b,S]of[...this.live]){if(!b.isConnected){this.live.delete(b);continue}let go=true;S.dark=isDark();for(let i=0;i<6;i++)go=this.step(S,dt/6,now);if(go)this.paint(S,S.cv,S.x2);else this.drop(b)}
 if(this.live.size)this.raf=requestAnimationFrame(t=>this.tick(t))}};
SWG.init();
