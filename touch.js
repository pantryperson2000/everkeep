/* one set of gestures for a finger and a mouse */
const ctx=$('#ctx');let swiped=0,hand=null,openRow=null;
const PRESS='.btn,.pst,.ty,.bub,#nic,.chip,.pin,.story,.kind,.x,.qa,.sw12,.look,.gly,.pf,.link,.item,button.row,a.row,.cd,.th,.mst button,.switch,.segc,.vid,#plus,#back';
/* pressed look: at once for buttons, a beat later for rows so a scroll does not flash them, and never too short to see */
let pr=null;function letgo(now0){if(!pr)return;const p=pr;pr=null;clearTimeout(p.t);if(now0&&!p.on){p.el.classList.add('dn')}const w=now0?Math.max(0,110-(performance.now()-(p.on||performance.now()))):0;setTimeout(()=>p.el.classList.remove('dn'),w)}
function pressOn(el,touch){letgo();const p=pr={el,on:0},f=()=>{p.on=performance.now();el.classList.add('dn')};if(touch&&el.matches('.item,.row,.pin,.story,.kind'))p.t=setTimeout(f,70);else f()}
const shutRow=()=>{if(!openRow)return;const r=openRow;openRow=null;slideRow(r,0,true)};
function slideRow(r,x,spring){const it=r.querySelector('.item'),was=it.style.transform||'none';it.style.transform=x?`translateX(${x}px)`:'';const s=r.querySelector('.sa');if(x)s.style.visibility='visible';const k=clamp(-x/124,0,1);[...s.children].forEach((b,n)=>{const q=clamp(k*1.700-(1-n)*.5,.3,1);b.style.transform=`scale(${q})`;b.style.opacity=q});
 if(spring){const a=move(it,[{transform:was},{transform:x?`translateX(${x}px)`:'none'}],SP.soft);if(!x)a.finished.then(()=>{if(openRow!==r&&!it.style.transform)s.style.visibility=''},()=>{})}}
document.addEventListener('pointerdown',e=>{if(HANG.held){HANG.second(e);return}if(hand&&!hand.mode&&!e.button&&HANG.live()&&e.pointerId!==hand.id){const n=hand.el.closest?.('.nt');if(n&&e.target.closest?.('.nt')===n&&HANG.grab(n,hand.x,hand.y,hand.id)){clearTimeout(hand.hold);hand.mode='note';hand.r=n;hand.mv=1;letgo();swiped=performance.now()+4e3;HANG.second(e);return}}
 if(e.button||hand||ctx.open)return;const t=e.target;if(!t.closest||t.closest('#bar,.orb')){shutRow();return}
 const el=t.closest(PRESS);if(openRow&&!openRow.contains(t)){shutRow();swiped=performance.now()+150}
 if(el&&!el.disabled)pressOn(el,e.pointerType==='touch');const sg=t.closest('.switch');if(sg){SWG.press(sg);buzz(5)}
 const G=hand={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),el:t,mouse:e.pointerType==='mouse',mode:'',v:0,lx:e.clientX,lt:performance.now()};
 const h=!dlg.open&&t.closest('.swrow[data-id],.pin,.story,.card[data-id]');if(h&&h.matches('.nt')&&HANG.live()){if(!G.mouse)G.hold=setTimeout(()=>{if(hand===G&&!G.mode&&HANG.grab(h,G.x,G.y,G.id)){G.mode='note';G.r=h;letgo();swiped=performance.now()+4e3}},170)}else if(h&&!t.closest('.btn,.sa'))G.hold=setTimeout(()=>{if(hand===G&&!G.mode){G.mode='menu';letgo();popMenu(h)}},430)});
document.addEventListener('pointermove',e=>{const G=hand;if(!G||e.pointerId!==G.id)return;const dx=e.clientX-G.x,dy=e.clientY-G.y,n=performance.now();if(n>G.lt+4){G.v=lerp(G.v,(e.clientX-G.lx)/(n-G.lt),.5);G.lx=e.clientX;G.lt=n}
 if(G.mode==='menu'){const o=document.elementFromPoint(e.clientX,e.clientY)?.closest('.menu button,.menu a');if(Math.hypot(dx,dy)>10&&o!==G.hot){G.hot?.classList.remove('hot');G.hot=o;o?.classList.add('hot');if(o)buzz(5)}return}
 if(G.mode==='note'){if(Math.hypot(dx,dy)>7)G.mv=1;return}
 if(!G.mode){if(Math.hypot(dx,dy)<8)return;clearTimeout(G.hold);const H=Math.abs(dx)>Math.abs(dy)*1.1,t=G.el,q=s=>t.closest?.(s);
  G.mode=q('input[type=range]')?'off':(H||G.mouse)&&HANG.live()&&!dlg.open&&(G.r=q('.nt'))&&HANG.grab(G.r,G.x,G.y,G.id)?'note':H&&(G.r=q('.switch'))?'switch':H&&(G.r=q('.segc'))?'seg':G.mouse&&(G.r=q('.chips'))?'chips':H&&(G.r=q('.calb'))?'cal':H&&(G.r=q('.swrow[data-id]'))&&(dx<0||openRow===G.r)?'row':H&&dx>0&&page&&!dlg.open&&view.contains(t)&&!q('.chips,input,select')?'back':'off';
  if(!/switch|seg/.test(G.mode))letgo();if(G.mode==='off')return;swiped=n+4e3;if(G.mode==='note')G.mv=1;if(G.mouse||G.mode!=='row')try{G.r?.setPointerCapture(e.pointerId)}catch{}
  if(G.mode==='chips')G.s=G.r.scrollLeft;if(G.mode==='row'){G.b=openRow===G.r?-124:0;openRow=G.r}if(G.mode==='back')G.k=peel();if(G.mode==='seg')G.n=-1}
 if(G.mode==='switch')SWG.slide(G.r,dx);
 if(G.mode==='chips')G.r.scrollLeft=G.s-dx;
 if(G.mode==='seg'){const b=G.r.getBoundingClientRect(),c=G.r.children.length,k=clamp(Math.floor((e.clientX-b.left)/b.width*c),0,c-1);if(k!==G.n){if(G.n>=0)buzz(5);G.n=k;G.r.style.setProperty('--at',k)}}
 if(G.mode==='row'){let x=Math.min(0,G.b+dx);const w=G.r.offsetWidth,far=-x>w*.58;if(far!==!!G.far){G.far=far;buzz(12)}slideRow(G.r,x)}
 if(G.mode==='cal')G.r.lastElementChild.style.transform=`translateX(${dx}px)`;
 if(G.mode==='back'){const x=Math.max(0,dx);G.k.g.style.transform=`translateX(${x}px)`;view.style.transform=`translateX(${-28*(1-x/innerWidth)}%)`}});
function done(e,yes){const G=hand;if(!G||e.pointerId!==G.id)return;hand=null;clearTimeout(G.hold);letgo(yes&&!G.mode);const dx=e.clientX-G.x,m=G.mode,sg=G.el.closest?.('.switch');if(sg)setTimeout(()=>SWG.free(sg));if(!m||m==='off')return;swiped=performance.now();
 if(m==='note'){const one=!HANG.held?.two;HANG.drop(G.id);if(yes&&one&&!G.mv&&performance.now()-G.t<480&&G.r.isConnected)A.open(G.r);return}
 if(m==='menu'){if(G.hot&&yes){swiped=0;const h=G.hot;h.click();swiped=performance.now()}return}
 if(m==='switch'){const was=G.r.getAttribute('aria-checked')==='true',S=SWG.live.get(G.r),on=S?S.on:dx>0;if(S)S.on=yes?on:was;if(yes&&on!==was)A[G.r.dataset.a](G.r)}
 if(m==='seg'){const b=G.r.children[yes?G.n:[...G.r.children].findIndex(x=>x.getAttribute('aria-pressed')==='true')];if(b)A[b.dataset.a](b)}
 if(m==='chips'&&Math.abs(G.v)>.1){let v=-G.v*16;const f=()=>{G.r.scrollLeft+=v;v*=.94;if(Math.abs(v)>.4&&G.r.isConnected)requestAnimationFrame(f)};f()}
 if(m==='row'){const x=G.b+dx,w=G.r.offsetWidth;if(yes&&-x>w*.58){const b=G.r.querySelector('.sa button'),it=G.r.querySelector('.item');openRow=null;const run=()=>A[b.dataset.a](b);if(calm())run();else it.animate([{transform:`translateX(${x}px)`},{transform:`translateX(${-w}px)`}],{duration:160,easing:'ease-out',fill:'forwards'}).finished.then(()=>{run();if(/planit|edit/.test(b.dataset.a))it.getAnimations().forEach(a=>a.cancel()),slideRow(G.r,0)},()=>{})}
  else if(yes&&(x<-58||G.v<-.5)&&G.v<.4)slideRow(G.r,-124,true);else shutRow()}
 if(m==='cal'){const g=G.r.lastElementChild;if(yes&&(Math.abs(dx)>70||Math.abs(G.v)>.4&&Math.abs(dx)>16))calGo(dx<0?1:-1,dx);else{g.style.transform='';move(g,[{transform:`translateX(${dx}px)`},{transform:'none'}],SP.pop)}}
 if(m==='back')settle(G.k,Math.max(0,dx),yes&&(dx>innerWidth*.36||G.v>.45&&dx>24))}
document.addEventListener('pointerup',e=>done(e,true));document.addEventListener('pointercancel',e=>done(e,false));
/* once a gesture owns the finger, the page must not scroll under it */
document.addEventListener('touchmove',e=>{if((HANG.held||hand&&/menu|row|back|switch|seg|cal|note/.test(hand.mode))&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('dragstart',e=>e.preventDefault());
addEventListener('scroll',()=>{if(openRow&&!hand)shutRow()},{passive:true});

/* press and hold, or right-click: the thing lifts and its menu springs out of it */
function popMenu(h){const i=byId(h.dataset.id);if(!i||ctx.open)return;buzz(18);const b=h.getBoundingClientRect(),n=h.cloneNode(true),up=b.top+b.height/2>innerHeight*.55;n.removeAttribute('data-f');const pp=n.querySelector('.paper');if(pp){pp.style.transform='';pp.style.visibility=''}n.querySelectorAll('.sa,.stamp').forEach(x=>x.remove());n.classList.remove('dn');n.querySelectorAll('.dn').forEach(x=>x.classList.remove('dn'));
 const it=can(i).filter(a=>!(DL&&/^https:\/\/calendar\./.test(a[0]))).slice(0,6).map(doit(i,'')).join('');ctx.innerHTML=`<div class="veil"></div><div class="lift"></div><div class="menu" tabindex="-1" autofocus>${it}<button data-a="edit" data-id="${esc(i.id)}">${ic(IC.edit)}<span>Edit</span></button><hr><button class="bad" data-a="del" data-id="${esc(i.id)}">${ic(IC.trash)}<span>Delete</span></button></div>`;
 const l=ctx.querySelector('.lift'),m=ctx.querySelector('.menu');l.inert=true;l.append(n);ctx.showModal();const mh=m.offsetHeight,H=Math.min(b.height,innerHeight-mh-60);
 let y=clamp(b.top,16,innerHeight-H-16);if(up)y=Math.max(y,mh+28);else y=Math.min(y,innerHeight-mh-28-H);y=clamp(y,16,Math.max(16,innerHeight-H-16));
 Object.assign(l.style,{left:b.left+'px',top:y+'px',width:b.width+'px',height:H+'px'});if(h.matches('.card'))l.style.background='none',l.style.borderRadius='26px';const mx=clamp(b.left+b.width/2-125<b.left?b.left:b.width>300?b.left:b.left+b.width/2-125,12,innerWidth-262);m.style.left=mx+'px';m.style.top=(up?y-mh-12:y+H+12)+'px';m.style.transformOrigin=`${clamp(b.left+b.width/2-mx,30,220)}px ${up?'100%':'0'}`;
 if(calm())return;ctx.querySelector('.veil').animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'});l.animate([{transform:`translateY(${b.top-y}px) scale(.97)`},{transform:'none'}],SP.pop);m.animate([{transform:'scale(.2)',opacity:0},{opacity:1,offset:.3},{transform:'none',opacity:1}],SP.pop);[...m.children].forEach((c,k)=>move(c,[{opacity:0,transform:`translateY(${up?10:-10}px)`},{opacity:1,transform:'none'}],SP.soft,{delay:50+k*22}))}
function shutMenu(){if(!ctx.open||ctx.dataset.out)return;const end=()=>{delete ctx.dataset.out;ctx.close();ctx.innerHTML=''};if(calm())return end();ctx.dataset.out=1;ctx.querySelector('.menu').animate([{},{transform:'scale(.3)',opacity:0}],{duration:170,easing:'ease-in',fill:'forwards'});ctx.querySelector('.lift').animate([{},{opacity:0}],{duration:190,fill:'forwards'});ctx.querySelector('.veil').animate([{},{opacity:0}],{duration:190,fill:'forwards'}).finished.then(end,end)}
ctx.addEventListener('cancel',e=>{e.preventDefault();shutMenu()});
document.addEventListener('contextmenu',e=>{const h=e.target.closest?.('.swrow[data-id],.pin,.story,.card[data-id]');if(ctx.open||e.target.closest?.('.menu')){if(!e.target.closest('a'))e.preventDefault();return}if(h?.matches('.nt')&&hand&&!hand.mouse&&HANG.live()){e.preventDefault();return}if(h&&view.contains(h)){e.preventDefault();if(hand){clearTimeout(hand.hold);hand.mode='menu'}letgo();popMenu(h)}else if(e.target.closest?.('button,canvas,.hero'))e.preventDefault()});

/* swipe the front card */

view.addEventListener('pointerdown',e=>{const c=e.target.closest('.card.full');if(!c||e.button||busyCard)return;const x0=e.clientX,y0=e.clientY,s1=c.querySelector('[data-s1]'),s2=c.querySelector('[data-s2]');let dx=0,on=false,lx=x0,lt=performance.now(),v=0;
 const mv=x=>{dx=x.clientX-x0;if(ctx.open){up(x);return}if(!on){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(x.clientY-y0))return;on=true;letgo();try{c.setPointerCapture(e.pointerId)}catch{}}
  const t=performance.now();if(t>lt+4){v=lerp(v,(x.clientX-lx)/(t-lt),.5);lx=x.clientX;lt=t}c.style.transform=`translate(${dx}px,${-Math.abs(dx)*.06}px) rotate(${dx/24}deg)`;s1.style.opacity=clamp((dx-24)/90,0,1);s2.style.opacity=clamp((-dx-24)/90,0,1);c.style.setProperty('--st',clamp((Math.abs(dx)-24)/90,0,1))};
 const up=x=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!on)return;swiped=performance.now();try{localStorage.setItem('everkeep.swiped',1)}catch{}
  if(x.type==='pointerup'&&(Math.abs(dx)>105||Math.abs(v)>.55&&Math.abs(dx)>30&&Math.sign(v)===Math.sign(dx))){const k=byId(c.dataset.id)?.kind;dx>0?A.ok(c,null,1):k==='sub'?A.cancel(c):A.snooze(c);return}
  const w=c.style.transform;c.style.transform='';s1.style.opacity=s2.style.opacity=0;c.style.removeProperty('--st');move(c,[{transform:w},{transform:'none'}],SP.pop)};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
/* glass lights up under the finger */
for(const id of['#plus','#back'])$(id).addEventListener('pointerdown',e=>{const r=e.currentTarget.getBoundingClientRect(),s=e.currentTarget.style;s.setProperty('--px',e.clientX-r.left+'px');s.setProperty('--py',e.clientY-r.top+'px');s.setProperty('--glow',1)});
for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{for(const id of['#plus','#back'])$(id).style.setProperty('--glow',0)});
/* flick the message pill away */
$('#toast').addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const y=e.clientY,t=$('#toast'),mv=x=>{const d=x.clientY-y;t.style.transform=`translateY(${d<0?d:d/6}px)`},up=x=>{removeEventListener('pointermove',mv);t.style.transform='';if(x.clientY-y<-14)hush();else move(t,[{transform:`translateY(${(x.clientY-y)/6}px)`},{transform:'none'}],SP.pop)};addEventListener('pointermove',mv);addEventListener('pointerup',up,{once:true});addEventListener('pointercancel',up,{once:true})});

document.addEventListener('click',e=>{if(performance.now()-swiped<350){if(e.detail){e.preventDefault();return}}const b=e.target.closest('[data-a],.menu a');if(ctx.open){if(b&&ctx.contains(b)&&b.dataset.a){const o={dataset:{...b.dataset},getBoundingClientRect:(r=>()=>r)(ctx.querySelector('.lift').getBoundingClientRect())};shutMenu();A[b.dataset.a]?.(o)}else shutMenu();return}
 if(openRow&&b?.classList.contains('item')&&openRow.contains(b)){shutRow();return}if(b){if(!b.disabled&&b.dataset.a)A[b.dataset.a]?.(b)}else if((e.target.closest('.dim')||e.target===dlg)&&performance.now()-upAt>600)shut()});
const quiet=t=>{const p=t.dataset.p,v=t.type==='range'?+t.value:t.tagName==='SELECT'&&p.startsWith('lead.')?+t.value:t.value;return[p,v]};
let nt;document.addEventListener('input',e=>{const t=e.target,v=t.value;
 if(t.id==='raw'){const far=Math.abs(v.length-dr.raw.length)>4;dr.raw=v;typed();clearTimeout(nmT);if(isLink(v)){if(far||e.inputType==='insertFromPaste')linkOut();else nmT=setTimeout(linkOut,900)}if(PHONE.matches)inView()}else if(t.id==='q'){q=v;$('[data-a=clear]').hidden=!v;$('#res').innerHTML=results()}
 else if(t.id==='name'){clearTimeout(nt);nt=setTimeout(()=>{setc('name',v.trim());if(!cfg.av?.p&&!cfg.av?.e)newFace()},500)}
 else if(t.id==='p-amt'){$('#save').disabled=!(+v.replace(',','.').replace(/[^\d.]/g,'')>0)}
 else if(t.id==='c-name'){dr.c.n=v;$('#save').disabled=!v.trim()}
 else if(t.type==='range'&&t.dataset.p){const[p,n]=quiet(t);t.style.setProperty('--v',pct(n,+t.min,+t.max));setc(p,n,true);applyCfg()}
 else if(/^ev-[nu]$/.test(t.id)&&dr){dr.man.every=1;const n=+$('#ev-n').value.replace(/\D/g,'')||0;dr.i.every=n?($('#ev-u').value+Math.min(n,999)):'';if(asks()&&n)soon1();if($('#f-date'))$('#f-date').value=dr.i.date;live2()}
 else if(t.id==='f-date'&&dr){dr.man.date=1;dr.guess=false;dr.tl=0;dr.i.date=v;segAt($('#f-tlen'),tlAt(dr.i));const s=$('#f-len');if(s){const n=lenAt(dr.i);s.classList.toggle('unset',n<0);s.style.setProperty('--at',Math.max(0,n));[...s.children].forEach((b,m)=>b.setAttribute('aria-pressed',m===n))}live2()}
 else if(t.id.startsWith('f-')&&dr){const k=t.id.slice(2);dr.man[k]=1;dr.i[k]=k==='amt'?v.replace(',','.').replace(/[^\d.]/g,''):v;if(k==='place'||k==='title')dr.i.at='';if(/^(place|title|url)$/.test(k))lookUp();if(/^(note|ing|steps)$/.test(k)&&t.closest('.pad,.tall')){fitT(t);follow(t)}if(k==='url'){urlS(t);clearTimeout(nmT);nmT=setTimeout(autoName,350)}live2()}});
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset?.p)return;const[p,v]=quiet(t);setc(p,v);applyCfg();if(p.startsWith('lead.')&&dr?.mode==='view'){const y=$('.sheet').scrollTop;sheet();$('.sheet').scrollTop=y;redraw()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='f-title'&&$('#pad')){e.preventDefault();$('#f-note').focus({preventScroll:true});return}if(e.key==='Enter'&&dr&&e.target.matches('input')&&dlg.contains(e.target)&&!$('#save')?.disabled){e.preventDefault();A[dr.cat!=null?'catsave':'save']()}if(e.key==='Escape'&&page&&!dlg.open&&!ctx.open)pop()});
const fromHash=()=>{const h=location.hash.slice(1);return h==='saved'?'save':h};
addEventListener('hashchange',()=>{const h=fromHash();if(V[h]&&h!==tab)go(h)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){HERO.wake();if(!dr&&!hand&&!/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName||''))redraw()}});
function start(h={}){setTimeout(()=>PICS.load(),0);const kept=!!h?.tab;({tab=tab,fT=fT,fS=fS,q=q,page=page}=h||{});if(tab==='saved')tab='save';const x=fromHash();if(V[x])tab=x;else if(!kept&&V[cfg.start])tab=cfg.start;if(tab!=='account'||!P[page])page='';if(page)document.body.dataset.sub=1;
 HERO.init();applyCfg();setTimeout(()=>POUR.init(),350);aim(TABS.findIndex(t=>t[0]===tab),true);draw();enter(0);if(h?.dr){dr=h.dr;sheet()}connect()}
window.claude?.hot?.snapshot?.(()=>({tab,fT,fS,q,page,dr}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
