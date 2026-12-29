/* links that come from other apps: Android's Share button, an iPhone shortcut, or whatever was copied */
const IPH=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const linkIn=s=>(String(s||'').match(/https?:\/\/[^\s<>"']+/i)||[''])[0].replace(/[.,;:!)\]>]+$/,'');
/* open the add card already filled in. nothing is saved until you tap the check */
function bringIn(t){t=(linkIn(t)||String(t||'')).trim().slice(0,2000);if(!t)return false;const go1=()=>{if(dlg.open){shut();return setTimeout(go1,500)}A.add({dataset:{}});dr.ctx='save';dr.raw=t;const r=$('#raw');if(r){r.value=t;r.blur()}typed();linkOut();const u=$('#f-url');if(u?.value&&!calm()){u.closest('.urlb').classList.add('pouring');dr.pz=performance.now()+9e3;setTimeout(()=>{const n=$('#f-url');if(n)spell(n)},460)}};
 const wait=()=>document.getElementById('intro')?setTimeout(wait,120):(tab==='save'&&!page?go1():(go('save'),setTimeout(go1,calm()?60:520)));wait();return true}
function arrive(){const p=new URLSearchParams(location.search),h=location.hash.match(/^#add=(.*)$/);let t='';if(h){try{t=decodeURIComponent(h[1])}catch{t=h[1]}}else t=[p.get('add'),p.get('url'),p.get('text'),p.get('title')].filter(Boolean).find(linkIn)||p.get('add')||p.get('text')||'';
 if(!t&&!h)return;history.replaceState(null,'',location.pathname+(h?'#save':location.hash));bringIn(t)}
addEventListener('load',()=>setTimeout(arrive,0));addEventListener('hashchange',()=>{if(/^#add=/.test(location.hash))arrive()});
A.paste=async e=>{let t='';e?.classList?.add('wait');try{t=await navigator.clipboard.readText()}catch{e?.classList?.remove('wait');A.add({dataset:{}});return}e?.classList?.remove('wait');if(!t.trim())return toast('Nothing copied yet. Copy a link first.');bringIn(t)};
const save0=V.save;V.save=()=>save0().replace('<div id="slot"></div>',`<div id="slot"></div>${navigator.clipboard?.readText?`<div class="pasteR r"><button class="chip pasteB" data-a="paste">${ic(GLY.link||'M9 4h6v3H9zM8 5.500H6v15h12v-15h-2')}Paste a Link</button></div>`:''}`);
/* how to set it up */
const DEEP='webapp://'+location.host+location.pathname.replace(/index\.html$/,'');
A.deep=async()=>{try{await navigator.clipboard.writeText(DEEP);toast('Address copied',null,1)}catch{toast('Your browser blocked copying')}};
const steps=l=>`<ol class="box steps">${l.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>`;
P.share=['Save from Other Apps',()=>IPH?GP('','<div class="row plain"><span>In YouTube, TikTok or Safari, tap Share, then Save to Everkeep. Set it up once and it stays.</span></div>')+
 `<section class="r">${HD('Set It Up')}${steps(['Open Apple\'s <b>Shortcuts</b> app and tap <b>+</b>.','Tap the <b>i</b> at the bottom, turn on <b>Show in Share Sheet</b>, then go back.','Add the action <b>Copy to Clipboard</b>. It should say Copy Shortcut Input.','Add the action <b>Open URLs</b>, and paste the address below into it.','Name it <b>Save to Everkeep</b> and tap <b>Done</b>.'])}</section>`+
 GP('Address',`<div class="row plain"><span style="overflow-wrap:anywhere">${esc(DEEP)}</span></div><button class="row plain act" data-a="deep"><span>Copy Address</span></button>`)+
 `<section class="r">${HD('Use It')}${steps(['Tap <b>Share</b> on a video. You may need More to see everything.','Tap <b>Save to Everkeep</b>. It copies the link and opens the app.','In <b>Save</b>, tap <b>Paste a Link</b>, then the check.'])}<p class="foot">iPhone doesn't let home screen apps show up in Share by themselves, so the shortcut does it.</p></section>`
 :GP('',`<div class="row plain"><span>${HOME?'Tap Share in any app and pick Everkeep. The link opens here, ready to save.':'Add Everkeep to your home screen first. On Android, it then shows up when you tap Share in other apps.'}</span></div>`,'On a computer, copy the link, then tap Paste a Link in Save.')];
const home0=home;V.account=()=>page?`<header class="lt"><h1>${P[page][0]}</h1></header>`+P[page][1]():home0().replace('<button class="row two" data-a="page" data-p="data">',m=>nav('share',3,IC.save||GLY.link||IC.plus,'Save from Other Apps','Use the Share button in YouTube and more')+m);
