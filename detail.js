/* the detail screen: says in plain words what a thing is, what happens next and what you can do */
const N=(n,w)=>`${n} ${w}${n===1?'':'s'}`, cap=s=>s.charAt(0).toUpperCase()+s.slice(1), low=s=>s.charAt(0).toLowerCase()+s.slice(1);
const span=n=>{n=Math.abs(n);if(n<45)return N(n,'day');const m=Math.round(n/30.44);if(m<12)return N(m,'month');const y=Math.floor(m/12),r=m%12;return N(y,'year')+(r?' '+N(r,'month'):'')};
const inN=n=>n===0?'today':n===1?'tomorrow':n===-1?'yesterday':n<0?span(n)+' ago':'in '+span(n);
const long=s=>fmt(s,{weekday:'long',month:'long',day:'numeric'}), day=s=>fmt(s,{month:'long',day:'numeric'});
/* cents matter on small totals, not on big ones */
const tot=v=>money(v,v>=100);
const trial=i=>i.kind==='sub'&&!i.paid&&(i.tri??/\btrial\b/i.test(i.title)), endsV=i=>/\btrial\b/i.test(i.title)?['Ends','Ended']:['Trial ends','Trial ended'], isSoon=i=>soon().some(x=>x.id===i.id), host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return''}};
const VB={sub:['Renews','Renewed'],bill:['Due','Was due'],war:['Ends','Ended'],doc:['Expires','Expired'],plan:['','']};
/* short, for lists and cards: "Renews Thursday" */
const whenL=(i,time)=>{const n=left(i);if(n==null)return'No date yet';const v=(trial(i)?endsV(i):auto(i)?['Autopay','Paid']:i.kind==='sub'&&!i.every?['Ends','Ended']:VB[i.kind]||['Due','Was due'])[n<0?1:0],d=n>=2&&n<7?D(i.date).toLocaleDateString('en-US',{weekday:'long'}):n>-2&&n<2?inN(n):n<0?inN(n):fmt(i.date);return(v?v+' '+d:cap(d))+(time&&i.time?', '+clock(i.time):'')};
/* a headline and one sentence that explains it */
function say(i){const n=left(i),m=i.amt?cost(i):'',ev=i.every?EV[i.every].toLowerCase():'',at=i.time?' at '+clock(i.time):'';
 if(i.done)return i.gone?['Cancelled',mon(i)?`You're keeping ${money(mon(i)*12,1)} a year that you used to spend.`:'You stopped this one.']:['Finished','It moved to the end of your Track list.'];
 if(n==null)return['No date yet',i.kind==='sub'?'Add the next payment date, and it shows up on Today before you pay.':'Add a date, and it shows up on Today in time.'];
 if(trial(i))return n<0?['Free trial ended',m?`It now costs ${m}${ev?' '+ev:''}.`:`It ended on ${long(i.date)}.`]:[`Free trial ends ${inN(n)}`,m?`Cancel before ${n<2?'then':day(i.date)}, or you'll pay ${m}${ev?' '+ev:''}.`:`Cancel before ${day(i.date)} if you don't want it.`];
 switch(i.kind){
 case'sub':return n<0?[`Ended ${inN(n)}`,`It ended on ${long(i.date)}.`]:i.every?[`Renews ${inN(n)}`,m?`You'll pay ${m} on ${long(i.date)}.`:`The next payment is on ${long(i.date)}.`]:[`Ends ${inN(n)}`,`On ${long(i.date)}.`];
 case'bill':if(auto(i))return[`Pays itself ${inN(n)}`,`${m?cap(m)+' comes out':'It gets paid'} on ${long(i.date)}. You don't have to do anything.`];return n<0?[span(n)+' overdue',`${cap(m||'it')} was due on ${long(i.date)}.`]:[`Due ${inN(n)}`,`Pay ${m||'it'} by ${long(i.date)}${at}.`];
 case'war':return n<0?['No longer covered',`The warranty ended on ${day(i.date)}.`]:[n<1?'Last day of cover':`Covered for ${span(n)}`,`The warranty ends on ${day(i.date)}. Get anything fixed before then.`];
 case'doc':return n<0?[`Expired ${inN(n)}`,`It ran out on ${day(i.date)}.`]:[`Expires ${inN(n)}`,`It's valid until ${day(i.date)}. Renewing can take weeks, so start early.`];
 case'plan':return n<0?[`This was ${inN(n)}`,`On ${long(i.date)}${at}.`]:[cap(inN(n)),`${long(i.date)}${at}.`];
 default:return n<0?[span(n)+' overdue',`It was due on ${long(i.date)}.`]:[`Due ${inN(n)}`,`${long(i.date)}${at}${ev?', then '+ev:''}.`]}}
/* everything you can do: [action or link, label, icon, what it does, colour] */
const GO={sub:['Manage or Cancel'],bill:['Pay Online'],video:['Watch Video','Pick a Time to Watch'],place:['Open Link','Plan a Visit'],recipe:['Open Recipe','Plan to Cook It'],article:['Open Link','Pick a Time to Read'],product:['Open Shop Page','Set a Reminder']};
const GR='#248a3d',RE='#d70015',BL='#0071e3',OR='#c25400',find=(u,i)=>u+encodeURIComponent(i.title);
function can(i){const a=[],t=T(i),s=isSoon(i),nx=i.every&&i.date?day(next(i)):'';
 if(t&&!i.done){
  if(i.kind==='sub'){if(s)a.push(['ok','Keep It',IC.check,`Clears the reminder. ${i.amt?`You'll pay ${money(i.amt)} on ${day(i.date)}.`:`It renews on ${day(i.date)}.`}`,GR]);a.push(['cancel','I Cancelled It',IC.x,mon(i)?`Stops tracking it. That's ${money(mon(i)*12,1)} a year you keep.`:'Stops tracking it.',RE])}
  else if(auto(i));
  else if(i.kind==='bill')a.push(['ok','Mark as Paid',IC.check,nx?`The next one is due ${nx}.`:'Moves it to Finished.',GR]);
  else if(i.kind==='war'||i.kind==='doc'){if(i.kind==='doc')a.push(['renew','I Renewed It',K.sub.i,'Set the new expiry date.',GR]);if(s)a.push(['ok','Got It',IC.check,'Takes it off Today. It stays in Track.',GR])}
  else a.push(['ok','Mark as Done',IC.check,nx?`It comes back on ${nx}.`:'Moves it to Finished.',GR]);
  if(s&&i.kind!=='sub')a.push(['snooze','Remind Me Tomorrow',IC.later,'Takes it off Today until then.',OR]);
  if(!i.date)a.push(['edit','Add a Date',IC.cal,'So it shows up on Today in time.',BL,'date']);
  else{if(DL)a.push(['ics','Add to Phone Calendar',IC.cal,`Saves a calendar file with an alert ${lead(i.kind)}. Open it to add it.`,BL]);a.push([gcal(i),DL?'Add to Google Calendar':'Add to Calendar',IC.cal,'Opens Google Calendar.',BL])}}
 if(t&&i.done)a.push(['reopen','Bring It Back',IC.undo,'Puts it back on your list.',BL]);
 const vd=vidOf(i);if(/^https:\/\//.test(i.url||''))a[t?'push':'unshift']([esc(i.url),vd?(vd.n?'Open in '+vd.n:'Open Link'):GO[i.kind]?.[0]||'Open Link',IC.link,esc(host(i.url)),BL]);
 else if(i.kind==='video')a.unshift([esc(find('https://www.youtube.com/results?search_query=',i)),'Find It on YouTube',IC.find,'There is no link saved yet.',BL]);
 else if(/^(recipe|article|product)$/.test(i.kind))a.unshift([esc(find('https://www.google.com/search?q=',i)),'Search the Web',IC.find,'There is no link saved yet.',BL]);
 if(i.kind==='place')a.unshift([maps(i),'Open in Maps',IC.pin,i.place?esc(i.place):'Finds it by name.',GR]);
 if(EMBED&&!vd&&i.kind==='video')a.unshift(['edit','Paste a Video Link',PLAY,'Then you can watch it right here.',RE,'url']);
 if(!t){if(i.kind==='product')a.push(i.got?['bought','Track Its Warranty',K.war.i,'So you know until when it is covered.',GR]:['bought','I Bought It',K.product.i,'Crosses off the price, then you can track its warranty.',GR],...(i.got?[['unbuy','Not Bought Yet',IC.undo,'Rubs out the pencil.',BL]]:[]));a.push(['planit',GO[i.kind]?.[1]||'Make a Plan',IC.cal,'Shows up on Today when it\'s time.',OR])}
 return a}
const lead=k=>{const v=getc('lead.'+k,7);return low(LEAD.find(l=>l[0]===v)?.[1]||'1 week before')};
const hero2=i=>RL.on(i)?RL.hero(i):i.kind==='note'?`${mine(i)?`<div class="h2s" style="margin-bottom:14px"><div class="pic">${IMG(i.img)}</div></div>`:''}${padV(i)}`:T(i)?`<div class="h2c" ${kc(i.kind)}>${ic(icoOf(i),'ic ghost')}${i.kind==='sub'?`<button class="bub" ${dr?.mode==='view'?'data-a="edit" data-f="icon"':'data-a="icq"'} aria-label="Change icon">${ic(icoOf(i))}<i>${ic(IC.edit)}</i></button>`:`<span class="bub">${ic(icoOf(i))}</span>`}<div><h2>${esc(i.title||'Name')}</h2><p>${i.amt?`${cost(i,1)}${i.every?' '+EV[i.every].toLowerCase():''}`:i.every?EV[i.every]:esc(K[i.kind].n)}</p></div></div>`
 :`<div class="h2s"><div class="pic">${cover(i)}</div><h2>${esc(i.title||'Name')}</h2><p class="sub">${esc(K[i.kind].n)}${i.amt?', '+money(i.amt):''}${i.created?', saved '+ago(i.created):''}</p>${i.kind==='place'?`<p class="cred">${credit(placePic(i))}</p><div class="spots" data-sp="${esc(picKey(i))}">${spotRows(i)}</div>`:''}</div>`;
/* a ring that empties as the date gets closer */
function ring(i){const n=left(i),per=i.every?MO[i.every]*30.44:i.kind==='war'&&i.created?Math.max(n,(D(i.date)-i.created)/864e5):i.kind==='doc'?365:30,f=i.done?1:n==null?0:clamp(n/per,.03,1),[a,b]=i.done||n==null?['','']:n<0?[-n,-n===1?'day late':'days late']:n<100?[n,n===1?'day':'days']:n<730?[Math.round(n/30.44),'months']:[+(n/365).toFixed(1),'years'];
 return`<span class="ring${n<0&&!i.done?' late':''}" ${kc(i.kind)}><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><circle class="arc" cx="40" cy="40" r="35" pathLength="100" style="--f:${(f*100).toFixed(1)}"/></svg>${a===''?ic(i.done?IC.check:IC.cal):`<b>${a}</b><small>${b}</small>`}</span>`}
const nextBox=i=>{if(!T(i))return'';const[h,p]=say(i);return`<div class="box nx">${ring(i)}<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></div>`};
const actRow=i=>([a,l,p,h,c,f])=>{const x=`<span class="dot" style="--b:${c}">${ic(p)}</span><span>${l}<small>${h}</small></span>`;return a.startsWith('https')?`<a class="row do" target="_blank" rel="noopener" href="${a}">${x}<svg class="chev out" viewBox="0 0 14 14" aria-hidden="true"><path d="M4 2h8v8M12 2L2 12"/></svg></a>`:`<button class="row do" data-a="${a}" data-id="${esc(i.id)}" ${f?`data-f="${f}"`:''}>${x}</button>`};
const FL={date:{sub:'Next payment',bill:'Due date',war:'Covered until',doc:'Expires',plan:'Date'},amt:{war:'Price paid',doc:'Cost'},url:{sub:'Where to cancel',bill:'Where to pay'},every:{sub:'How often',bill:'How often',oth:'How often',plan:'How often'}}, fl=(f,k)=>FL[f]?.[k]||{date:'Date',amt:'Price',every:'Repeats',time:'Time',place:'Address',url:'Link',note:'Note',tri:'Free trial',vary:'Amount changes',auto:'Autopay',ing:'Ingredients',steps:'Steps'}[f];
/* the same box can mean something else once a switch is on */
const fi=(f,i)=>f==='date'&&trial(i)?'Trial ends':f==='date'&&auto(i)?'Pays on':f==='amt'&&trial(i)?'Price after':f==='amt'&&vary(i)?'Usual amount':fl(f,i.kind);
/* which facts belong to which kind */
const FS1=k=>K[k].g==='track'?(k==='war'?['date','amt']:k==='doc'?['date']:k==='sub'?['tri','date','every','amt']:k==='bill'?['date','every','amt','vary','auto']:k==='plan'?['date','time','place','every','amt']:['date','time','every','amt']):k==='place'?['place']:k==='product'?['amt']:k==='recipe'?['ing','steps']:[];
function viewSheet(i){const t=T(i),m=mon(i),val={date:i.date&&fmt(i.date,{weekday:'short',month:'short',day:'numeric'}),every:i.every?EV[i.every]:t?'Never':'',amt:i.amt?money(i.amt):'',tri:trial(i)?'On':'Off',vary:i.vary?'On':'Off',auto:i.auto?'On':'Off',time:clock(i.time),place:i.place,url:i.url&&host(i.url),note:''};
 const up=t&&!i.done&&i.every&&i.date?[0,1,2,3].map(k=>iso(step(i,k))):[];
 return bar3(XB,esc(K[i.kind].n),`<button class="x txt" data-a="edit">Edit</button>`)+`<div id="pre">${heroV(i)}</div>${nextBox(i)}${rcRow(i)}
 <div class="box">${can(i).map(actRow(i)).join('')}</div>
 ${m&&!i.done?`<section><h3 class="lab">${i.kind==='bill'?'What it adds up to':trial(i)?'What it costs after the trial':'What it costs you'}</h3><div class="box stats">${[[money(m*12/365.25),'a day'],[money(m,m>=100),'a month'],[money(m*12,1),'a year']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></section>`:''}
 ${up.length?`<section><h3 class="lab">${i.amt?'Next payments':'Coming up'}</h3><div class="box line" ${kc(i.kind)}>${up.map(d=>`<div><i></i><b>${fmt(d,{month:'short',day:'numeric'}).replace(/,? \d{4}$/,'')}</b>${i.amt?`<span>${cost(i,1)}</span>`:''}</div>`).join('')}</div></section>`:''}
 ${vary(i)&&i.pd?.length?`<section><h3 class="lab">What you paid</h3><div class="box line" ${kc(i.kind)}>${i.pd.slice(-6).reverse().map(([d,a])=>`<div><i></i><b>${fmt(d,{month:'short',day:'numeric'})}</b><span>${money(a)}</span></div>`).join('')}</div></section>`:''}
 ${RL.on(i)?'':cookV(i)}
 ${i.note&&i.kind!=='note'?`<section><h3 class="lab">Note</h3><button class="box row plain l" data-a="edit" data-f="note"><span style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(i.note)}</span></button></section>`:''}
 <section><h3 class="lab">Details</h3><div class="box">${[...FS1(i.kind).filter(f=>!/^(ing|steps)$/.test(f)||!lines(i[f]).length),'url',...(i.note||i.kind==='note'?[]:['note'])].map(f=>`<button class="row plain fact" data-a="edit" data-f="${f}"><span>${fi(f,i)}</span><span class="val${val[f]?'':' add'}">${esc(val[f]||'Add')}${CH}</span></button>`).join('')}${t&&!i.done&&i.date&&!auto(i)?sel('lead.'+i.kind,'Shows on Today',LEAD,7):''}<div class="row plain"><span>Added</span><span class="val">${cap(ago(i.created))}</span></div></div>${t&&!i.done&&i.date&&!auto(i)?`<p class="foot">Shows on Today is the same for all your ${esc(low(K[i.kind].p))}.</p>`:''}</section>
 <div class="box"><button class="row plain bad" data-a="del" data-id="${esc(i.id)}"><span>Delete</span></button></div>`}
/* draw the ring and roll the cost numbers when they first appear */
function bring(root){RL.enter(root);if(calm()||!root)return;root.querySelectorAll('.arc').forEach(e=>e.animate([{strokeDasharray:'0 100'},{}],{duration:900,delay:180,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'}));
 root.querySelectorAll('.line>div').forEach((e,n)=>move(e,[{opacity:0,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],SP.soft,{delay:260+n*70}));
 root.querySelectorAll('.do .dot').forEach((e,n)=>move(e,[{transform:'scale(.3) rotate(-40deg)'},{transform:'none'}],SP.pop,{delay:200+n*55}))}

/* calendar files, with an alert at the time chosen in Reminders */
const ICT=s=>String(s).replace(/[\\;,]/g,c=>'\\'+c).replace(/\r?\n/g,'\\n'), fold=l=>l.match(/[\s\S]{1,60}/gu).join('\r\n ');
function icsOf(list){const z=n=>String(n).padStart(2,'0'),u=new Date,st=`${u.getUTCFullYear()}${z(u.getUTCMonth()+1)}${z(u.getUTCDate())}T${z(u.getUTCHours())}${z(u.getUTCMinutes())}00Z`,L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Everkeep//EN','CALSCALE:GREGORIAN'];
 for(const i of list){const d=i.date.replace(/-/g,''),l=getc('lead.'+i.kind,7),r=RR[i.every],[h,p]=say(i);
  L.push('BEGIN:VEVENT','UID:'+i.id+'@everkeep','DTSTAMP:'+st,i.time?`DTSTART:${d}T${i.time.replace(':','')}00`:'DTSTART;VALUE=DATE:'+d,i.time?'DURATION:PT1H':'DTEND;VALUE=DATE:'+iso(plus(1,D(i.date))).replace(/-/g,''));
  if(r)L.push('RRULE:FREQ='+r);const v=trial(i)?endsV(i)[0]:auto(i)?'autopay':VB[i.kind]?.[0];L.push('SUMMARY:'+ICT(i.title+(v?' '+low(v):'')+(i.amt&&i.kind!=='war'?` (${cost(i)})`:'')));if(i.note||i.url)L.push('DESCRIPTION:'+ICT([i.note,i.url].filter(Boolean).join('\n')));if(i.place)L.push('LOCATION:'+ICT(i.place));
  L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+ICT(i.title),'TRIGGER:'+(i.time?(l?`-P${l}D`:'-PT1H'):l?`-PT${l*24-9}H`:'PT9H'),'END:VALARM','END:VEVENT')}
 return[...L,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'}
async function saveFile(filename,data,ok){try{await DL.save({filename,data});toast(ok)}catch(e){if(e?.code==='declined')return;toast(/host_unavailable|unavailable|not_enabled/.test(e?.code||'')?"This app can't save files. Try it in a browser.":e?.code==='rate_limited'?'Wait a moment, then try again.':"The file couldn't be saved.")}}
const fname=s=>(s.replace(/[^\p{L}\p{N} _-]+/gu,'').trim().slice(0,60)||'Everkeep');
