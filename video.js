/* videos that play inside the card. Only where the page may show other sites; elsewhere the link opens as before */
let EMBED=false;
function clip(url){let u;try{u=new URL(/^\w+:/.test(url)?url:'https://'+url)}catch{return null}if(u.protocol!=='https:')return null;const h=u.hostname.replace(/^(www|m|music)\./,''),p=u.pathname,s=u.searchParams,id=x=>/^[\w-]{6,20}$/.test(x||'')?x:'';let m;
 if(/^(youtube(-nocookie)?\.com|youtu\.be)$/.test(h)){const v=id(h==='youtu.be'?p.split('/')[1]:p==='/watch'?s.get('v'):(m=p.match(/^\/(?:shorts|live|embed|v)\/([^/]+)/))?m[1]:''),l=s.get('list');const t=/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(s.get('t')||s.get('start')||'');const at=t?(+t[1]||0)*3600+(+t[2]||0)*60+(+t[3]||0):0;
  if(v)return{n:'YouTube',tall:/^\/shorts/.test(p),pic:`https://i.ytimg.com/vi/${v}/hqdefault.jpg`,src:`https://www.youtube.com/embed/${v}?autoplay=1&playsinline=1&rel=0${at?'&start='+at:''}`};
  if(/^[\w-]{10,60}$/.test(l||''))return{n:'YouTube',src:`https://www.youtube.com/embed/videoseries?list=${l}&playsinline=1`};return null}
 if(/(^|\.)tiktok\.com$/.test(h)){if(m=p.match(/\/(?:video|photo|v|embed(?:\/v2)?)\/(\d{8,25})/))return{n:'TikTok',tall:true,src:TT(m[1])};if(/^(vm|vt)\./.test(h)||/^\/t\//.test(p))return{n:'TikTok',tall:true,find:url};return null}
 if(/^(player\.)?vimeo\.com$/.test(h)&&(m=p.match(/\/(\d{6,12})(?:\/([0-9a-f]{6,16}))?/)))return{n:'Vimeo',src:`https://player.vimeo.com/video/${m[1]}?autoplay=1&playsinline=1${m[2]||/^\w{6,16}$/.test(s.get('h')||'')?'&h='+(m[2]||s.get('h')):''}`};
 if(h==='instagram.com'&&(m=p.match(/\/(p|reel|reels|tv)\/([\w-]{6,20})/)))return{n:'Instagram',tall:true,src:`https://www.instagram.com/${m[1]==='p'?'p':'reel'}/${m[2]}/embed/`};
 if(/^(dailymotion\.com|dai\.ly)$/.test(h)&&(m=p.match(/^\/(?:video\/)?(\w{5,12})/)))return{n:'Dailymotion',src:`https://geo.dailymotion.com/player.html?video=${m[1]}`};
 if(h==='loom.com'&&(m=p.match(/\/share\/([0-9a-f]{20,40})/)))return{n:'Loom',src:`https://www.loom.com/embed/${m[1]}?autoplay=1`};
 if(h==='streamable.com'&&(m=p.match(/^\/(\w{4,10})$/)))return{n:'Streamable',src:`https://streamable.com/e/${m[1]}?autoplay=1`};
 if(/^(fb\.watch|facebook\.com)$/.test(h)&&(h==='fb.watch'||/\/(videos|reel|watch)/.test(p)))return{n:'Facebook',tall:/\/reel/.test(p),src:`https://www.facebook.com/plugins/video.php?show_text=0&href=${encodeURIComponent(url)}`};
 if(/\.(mp4|m4v|mov|webm)$/i.test(p))return{n:'',file:url};
 return null}
const TT=id=>`https://www.tiktok.com/player/v1/${id}?autoplay=1&rel=0`;
const vidOf=i=>EMBED&&i.url?clip(i.url):null, PLAY='M8 5.2v13.6L19 12z';
/* the cover, with a play button when there is something to play */
function heroV(i){const v=vidOf(i);if(!v)return hero2(i);const b=`<button class="pic vid${v.tall?' tall':''}" data-a="play" data-id="${esc(i.id)}" aria-label="Play video">${art(i)}${v.pic?`<img src="${esc(v.pic)}" alt="" onerror="this.remove()">`:''}<span class="pbtn">${ic(PLAY)}</span></button>`;
 return T(i)?hero2(i)+`<div class="h2s" style="margin-top:14px">${b}</div>`:hero2(i).replace(/<div class="pic">[\s\S]*?<\/svg><\/div>/,()=>b)}
async function playIn(i){const v=vidOf(i),b=dlg.querySelector('.vid');if(!v||!b||b.dataset.on)return;b.dataset.on=1;buzz(9);
 const a=b.getBoundingClientRect(),s=$('.sheet'),box=document.createElement('div');box.className=b.className+' on';box.innerHTML='<i class="spin"></i>';b.replaceWith(box);s.scrollTop=Math.max(0,s.scrollTop+box.getBoundingClientRect().top-s.getBoundingClientRect().top-66);
 const z=box.getBoundingClientRect();if(!calm()&&Math.abs(z.height-a.height)>2)box.animate([{height:a.height+'px',width:a.width+'px'},{height:z.height+'px',width:z.width+'px'}],SP.sheet);
 let src=v.src;if(v.find){try{const r=await fetch('https://www.tiktok.com/oembed?url='+encodeURIComponent(v.find),{signal:AbortSignal.timeout(6e3)}),o=await r.json(),id=String(o.embed_product_id||'').match(/^\d{8,25}$/);if(id)src=TT(id[0])}catch{}}
 if(!box.isConnected)return;if(!src&&!v.file){box.innerHTML=`<p>This short link can't play here. Use Open in ${v.n} below.</p>`;box.classList.remove('tall');return}
 const f=document.createElement(v.file?'video':'iframe');if(v.file){f.controls=true;f.playsInline=true;f.autoplay=true;f.onerror=()=>{box.innerHTML="<p>This video can't play here. Use the link below.</p>"}}
 else{f.allow='autoplay; fullscreen; encrypted-media; picture-in-picture; accelerometer; gyroscope';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.title='Video'}
 f.onload=f.onloadeddata=()=>box.classList.add('ok');f.src=src||v.file;box.append(f)}
