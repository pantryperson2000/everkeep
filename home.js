/* home screen version: everything stays on this device */
const HOME=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
connect=async()=>{out={};keep();sync='Saved on this device';const e=$('#sync');if(e)e.textContent=sync;navigator.storage?.persist?.().catch(()=>{})};
/* saved videos play inside the card here */
EMBED=true;LOCAL=true;
/* files go to the share sheet on a phone, or download on a computer */
DL={async save({filename,data}){const type=/\.ics$/.test(filename)?'text/calendar':/\.csv$/.test(filename)?'text/csv':'application/json',f=new File([data],filename,{type});
 if(PHONE.matches&&navigator.canShare?.({files:[f]})){try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')throw{code:'declined'}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}};
document.documentElement.toggleAttribute('data-dl',true);
/* a copy to keep somewhere safe, and a way back from it */
const data0=P.data[1];P.data[1]=()=>GP('Backup',`<button class="row plain" data-a="bsave"><span>Back Up<small>Saves a file with all your things and settings</small></span></button><button class="row plain" data-a="bload"><span>Restore a Backup<small>Adds back everything from that file</small></span></button>`,'Your things are only on this device. Back up now and then, because deleting the app can erase them. To find a photo of a place you save, the app looks up its name and city on Wikipedia, and its name and address on OpenStreetMap. Mapillary gets only the spot on the map.')+data0()+GP('',`<div class="row plain"><span>App Version</span><span class="val">28</span></div>`,'To get the newest version, close the app fully and open it again with internet.');
A.bsave=()=>saveFile(`Everkeep backup ${iso(now())}.json`,JSON.stringify({everkeep:1,own,cfg}),'Backup saved');
A.bload=()=>$('#bfile').click();
$('#bfile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let b;try{b=JSON.parse(await f.text());if(b.everkeep!==1||!Array.isArray(b.own))throw 0}catch{return toast("That isn't an Everkeep backup")}
 const T=['id','kind','title','date','every','time','url','place','note'],got=b.own.filter(i=>i&&typeof i==='object'&&T.every(k=>i[k]==null||typeof i[k]==='string')&&i.id&&i.kind&&i.title&&!i.id.startsWith('eg-')),was=[own,cfg];
 const m=new Map(own.map(i=>[i.id,i]));got.forEach(i=>m.set(i.id,i));own=[...m.values()];if(b.cfg&&typeof b.cfg==='object'&&!Array.isArray(b.cfg))cfg={...b.cfg,at:Date.now()};keep();applyCfg();redraw();
 toast(`${N(got.length,'thing')} restored`,()=>{[own,cfg]=was;keep();applyCfg();redraw()},1)});
/* the strip behind the clock follows light and dark */
const mode0=setMode;setMode=()=>{mode0();$('meta[name=theme-color]').content=isDark()?'#000000':'#f2f2f7'};
/* in a phone browser, say how to install it; the installed app keeps its own list */
if(!HOME&&PHONE.matches)addEventListener('load',()=>setTimeout(()=>{const d=document.createElement('div');d.id='inst';d.innerHTML=`<img src="icon-192.png" alt=""><div><b>Add to Home Screen</b><span>${/iPhone|iPad|iPod/.test(navigator.userAgent)?'Tap Share, then Add to Home Screen.':'Open the browser menu, then Add to Home screen.'}</span></div><button aria-label="Close">${ic('M7 7l10 10M17 7L7 17')}</button>`;d.querySelector('button').onclick=()=>d.remove();document.body.append(d);move(d,[{transform:'translateY(60px)',opacity:0},{transform:'none',opacity:1}],SP.soft)},900));
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='127.0.0.1')navigator.serviceWorker.register('sw.js').catch(()=>{});
