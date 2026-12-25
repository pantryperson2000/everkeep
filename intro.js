/* the opening: the logo pops in, your things fly into it, then it opens up into the app. Tap to skip */
(()=>{const s=document.getElementById('intro');if(!s)return;let c={};try{c=JSON.parse(localStorage.getItem('everkeep.v1')||'{}').cfg||{}}catch{}
 const still=c.mot==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches,t0=performance.now();let gone=false,ready=false;if(still)s.classList.add('still');
 const out=()=>{if(gone)return;gone=true;s.classList.add('out');const end=()=>{s.remove();document.documentElement.classList.remove('intro')};document.documentElement.classList.remove('intro');if(!still)try{enter(0)}catch{}setTimeout(end,still?260:640)};
 const go=()=>{ready=true;setTimeout(out,Math.max(0,(still?900:1950)-(performance.now()-t0)))};
 s.addEventListener('pointerdown',e=>{e.preventDefault();if(ready)out()});
 document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go();setTimeout(out,4500)})();
