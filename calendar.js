/* month calendar in Track: every date, including the repeats */
let calM='',calD='';
const m1=d=>new Date(d.getFullYear(),d.getMonth(),1), calItems=()=>live().filter(i=>i.date&&(!fT||i.kind===fT));
/* every day a thing falls on between two dates */
function occ(i,a,b){const o=[];if(!i.every){const d=D(i.date);return d>=a&&d<=b?[i.date]:o}for(let k=0;k<6000;k++){const d=step(i,k);if(d>b)break;if(d>=a)o.push(iso(d))}return o}
const byDay=(a,b)=>{const m={};for(const i of calItems())for(const d of occ(i,a,b))(m[d]??=[]).push(i);return m};
const pays=i=>i.amt&&(i.kind==='sub'||i.kind==='bill'||(i.kind!=='war'&&i.kind!=='doc'));
function calGrid(){const f=D(calM),s=(f.getDay()-(cfg.wk==='mon'?1:0)+7)%7,a=plus(-s,f),n=Math.ceil((s+new Date(f.getFullYear(),f.getMonth()+1,0).getDate())/7)*7,by=byDay(a,plus(n-1,a)),td=iso(now()),at=Math.round((D(calD)-a)/864e5);
 return`<div class="calg" style="--rows:${n/7}"><i class="sel${calD===td?' now':''}" style="--x:${at%7};--y:${Math.floor(at/7)}" ${at<0||at>=n?'hidden':''}></i>${Array.from({length:n},(_,k)=>{const d=plus(k,a),q=iso(d),l=by[q]||[];return`<button class="cd${d.getMonth()!==f.getMonth()?' off':''}${q===td?' td':''}" data-a="day" data-d="${q}" aria-pressed="${q===calD}" aria-label="${fmt(q,{month:'long',day:'numeric'})}${l.length?', '+N(l.length,'thing'):''}"><span>${d.getDate()}</span><em>${l.slice(0,3).map(i=>`<i ${kc(i.kind)}></i>`).join('')}</em></button>`}).join('')}</div>`}
const calDay=()=>{const l=(byDay(D(calD),D(calD))[calD]||[]),t=l.filter(pays).reduce((a,i)=>a+i.amt,0);return`<div class="hd2"><h2>${calD===iso(now())?'Today':long(calD)}</h2>${t?`<span>${money(t)} to pay</span>`:''}</div>${l.length?`<div class="box">${l.map(i=>row(i,calD)).join('')}</div>`:`<div class="box none">Nothing on this day</div>`}`};
const calSum=()=>{const f=D(calM),b=new Date(f.getFullYear(),f.getMonth()+1,0),by=byDay(f,b),l=Object.values(by).flat(),t=l.filter(pays).reduce((a,i)=>a+i.amt,0);return l.length?`${N(l.length,'thing')}${t?`, ${money(t,1)} to pay`:''}`:'Nothing this month'};
const calName=()=>D(calM).toLocaleDateString('en-US',{month:'long',year:'numeric'});
function calView(){if(!calD)calD=iso(now());if(!calM)calM=iso(m1(D(calD)));const w=[...'SMTWTFS'];if(cfg.wk==='mon')w.push(w.shift());
 return`<section class="r"><div class="box cal" id="cal"><div class="calh"><div><h2 id="caln">${calName()}</h2><p class="sub" id="cals">${calSum()}</p></div><button class="x" data-a="calgo" data-m="-1" aria-label="Month before">${ic('M14.500 5L7.500 12l7 7')}</button><button class="x" data-a="calgo" data-m="1" aria-label="Month after">${ic('M9.500 5l7 7-7 7')}</button></div><div class="calw" aria-hidden="true">${w.map(x=>`<span>${x}</span>`).join('')}</div><div class="calb">${calGrid()}</div></div></section><section class="r" id="calday">${calDay()}</section>`}
/* months slide past each other, from wherever the finger let go */
function calGo(n,from=0){const f=D(calM);calM=iso(new Date(f.getFullYear(),f.getMonth()+n,1));const t=iso(now());calD=m1(D(t)).getTime()===D(calM).getTime()?t:calM;const b=$('.calb'),old=b.firstElementChild,w=b.offsetWidth,h0=b.offsetHeight;b.insertAdjacentHTML('beforeend',calGrid());const nw=b.lastElementChild,h1=nw.offsetHeight;
 $('#caln').textContent=calName();$('#cals').textContent=calSum();$('#calday').innerHTML=calDay();old.style.transform='';buzz(8);
 if(calm()){old.remove();return}old.classList.add('gone');old.animate([{transform:`translateX(${from}px)`},{transform:`translateX(${-n*w}px)`}],{...SP.snap,fill:'forwards'}).finished.then(()=>old.remove(),()=>{});
 nw.animate([{transform:`translateX(${from+n*w}px)`},{transform:'none'}],SP.snap);if(h0!==h1)b.animate([{height:h0+'px'},{height:h1+'px'}],SP.snap);move($('#caln'),[{opacity:0,transform:`translateX(${n*22}px)`},{opacity:1,transform:'none'}]);
 nw.querySelectorAll('.cd em i').forEach((e,k)=>move(e,[{transform:'scale(0)'},{transform:'none'}],SP.pop,{delay:180+k*14}));dayIn()}
const dayIn=()=>{if(!calm())$('#calday').querySelectorAll('.item,.none').forEach((e,k)=>move(e,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],SP.soft,{delay:k*40}))};
function pickDay(d){const f=D(calM),x=D(d);if(x.getMonth()!==f.getMonth()||x.getFullYear()!==f.getFullYear()){const n=x>f?1:-1;calGo(n);if(calD!==d)pickDay(d);return}
 calD=d;const g=$('.calb').lastElementChild,k=[...g.querySelectorAll('.cd')];k.forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===d));const at=k.findIndex(b=>b.dataset.d===d),s=g.querySelector('.sel');s.hidden=false;s.style.setProperty('--x',at%7);s.style.setProperty('--y',Math.floor(at/7));s.classList.toggle('now',d===iso(now()));
 move(k[at].querySelector('span'),[{transform:'scale(.7)'},{transform:'none'}],SP.pop);buzz(6);$('#calday').innerHTML=calDay();dayIn()}
