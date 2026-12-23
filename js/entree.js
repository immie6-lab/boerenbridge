/* Kaarttafel: entree van spelers, zoals een kickbokser die de ring in loopt.
   Elke speler maakt zijn eigen entree in zijn profiel (foto, vlag, bijnaam, muziekje).
   Opslag: Firebase Realtime Database, pad entree/<profielkey>, beveiligd met de pincode-hash van het profiel.
   Gebruikt door index.html (maken en voorbeeld) en boerenbridge.html (afspelen aan het begin van een spel). */
(function(){
'use strict';
if(window.KTE)return;
const BASE=(document.currentScript&&document.currentScript.src)||location.href;
const KTE_V='7';
/* dansjes (zelfde sleutels als in entree3d.js) */
const DANSEN=[['shimmy','Hiphop-shimmy'],['dak','Raise the roof'],['moonwalk','Moonwalk'],['kip','Kippendans'],['slang','Slangendans'],['golf','Golfje'],['tut','Tutting'],['winkelkar','Winkelkarretje'],['ymca','YMCA']]; /* verhoog dit (en ?v= in index.html en boerenbridge.html) na een wijziging, zodat browsers de nieuwe versie laden */
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';');
const clean=(s,n)=>String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e]/g,'').trim().slice(0,n||24);
const COUNTRIES=[['af','Afghanistan'],['al','Albanië'],['dz','Algerije'],['ao','Angola'],['ar','Argentinië'],['aw','Aruba'],['au','Australië'],['ba','Bosnië en Herzegovina'],['be','België'],['br','Brazilië'],['bg','Bulgarije'],['ca','Canada'],['cv','Kaapverdië'],['cn','China'],['co','Colombia'],['cw','Curaçao'],['hr','Kroatië'],['cz','Tsjechië'],['dk','Denemarken'],['de','Duitsland'],['eg','Egypte'],['er','Eritrea'],['et','Ethiopië'],['fi','Finland'],['fr','Frankrijk'],['gh','Ghana'],['gr','Griekenland'],['hu','Hongarije'],['in','India'],['id','Indonesië'],['iq','Irak'],['ir','Iran'],['ie','Ierland'],['it','Italië'],['jp','Japan'],['jo','Jordanië'],['xk','Kosovo'],['lb','Libanon'],['ly','Libië'],['ma','Marokko'],['mx','Mexico'],['nl','Nederland'],['ng','Nigeria'],['no','Noorwegen'],['at','Oostenrijk'],['pk','Pakistan'],['ps','Palestina'],['ph','Filipijnen'],['pl','Polen'],['pt','Portugal'],['qa','Qatar'],['ro','Roemenië'],['ru','Rusland'],['sa','Saoedi-Arabië'],['rs','Servië'],['so','Somalië'],['es','Spanje'],['sr','Suriname'],['sy','Syrië'],['th','Thailand'],['tn','Tunesië'],['tr','Turkije'],['gb','Verenigd Koninkrijk'],['ua','Oekraïne'],['ae','Verenigde Arabische Emiraten'],['us','Verenigde Staten'],['ve','Venezuela'],['vn','Vietnam'],['za','Zuid-Afrika'],['kr','Zuid-Korea'],['se','Zweden'],['ch','Zwitserland']].sort((a,b)=>a[1].localeCompare(b[1],'nl'));
const flagUrl=(c,w)=>/^[a-z]{2}$/.test(c||'')?`https://flagcdn.com/w${w||1280}/${c}.png`:'';
const okImg=u=>typeof u==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
const okAud=u=>typeof u==='string'&&/^data:audio\/(mpeg|mp3|webm|ogg|wav);base64,[A-Za-z0-9+/=]+$/.test(u);
const cache={};
function load(DB,keys){
  DB=String(DB||'').replace(/\/$/,'');
  const ks=[...new Set((keys||[]).filter(k=>typeof k==='string'&&/^[a-z0-9-]{1,16}$/.test(k)))];
  if(!DB||!ks.length)return Promise.resolve({});
  return Promise.all(ks.map(k=>{
    if(cache[k]&&Date.now()-cache[k].at<60000)return Promise.resolve([k,cache[k].v]);
    return Promise.race([fetch(DB+'/entree/'+k+'.json').then(r=>r.ok?r.json():null),new Promise(r=>setTimeout(()=>r(null),3500))])
      .then(v=>{v=v&&typeof v==='object'?v:null;cache[k]={at:Date.now(),v};return [k,v]}).catch(()=>[k,null]);
  })).then(a=>Object.fromEntries(a));
}

/* ---------- stijl ---------- */
const css=`
.kte{position:fixed;inset:0;z-index:9000;overflow:hidden;background:#05070d;color:#fff;font-family:'DM Sans',system-ui,sans-serif;display:flex;align-items:center;justify-content:center}
.kte-bg{position:absolute;inset:-4%;background-size:cover;background-position:center;filter:saturate(1.2) brightness(.55);animation:kteWave 6s ease-in-out infinite alternate;transform-origin:50% 50%}
.kte-bg.none{background:radial-gradient(ellipse at 50% 40%,#2a3a6e,#0b1024 70%)}
@keyframes kteWave{from{transform:scale(1.06) skewY(-1.5deg)}to{transform:scale(1.1) skewY(1.5deg)}}
.kte-vig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,transparent 30%,#000c 85%)}
.kte-beam{position:absolute;top:-20%;width:34vmax;height:140%;background:linear-gradient(#ffffff40,transparent 75%);filter:blur(6px);mix-blend-mode:screen;transform-origin:50% 0;opacity:.7}
.kte-beam.l{left:8%;animation:kteBeamL 3.2s ease-in-out infinite alternate}.kte-beam.r{right:8%;animation:kteBeamR 3.6s ease-in-out infinite alternate}
@keyframes kteBeamL{from{rotate:-28deg}to{rotate:6deg}}@keyframes kteBeamR{from{rotate:28deg}to{rotate:-6deg}}
.kte-flash{position:absolute;inset:0;background:#fff;opacity:0;animation:kteFlash 1.2s ease-out}
@keyframes kteFlash{0%{opacity:.85}100%{opacity:0}}
.kte-corner{position:absolute;top:max(18px,env(safe-area-inset-top));left:50%;translate:-50% 0;font-weight:800;letter-spacing:.02em;font-size:clamp(14px,2.4vw,20px);background:#000a;border:1px solid #ffffff40;border-radius:999px;padding:6px 16px;white-space:nowrap;animation:kteDrop .5s .2s both}
@keyframes kteDrop{from{translate:-50% -40px;opacity:0}}
.kte-stage{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;width:100%;height:100%;justify-content:center;padding:60px 16px 90px}
.kte-walk{height:min(56vh,440px);aspect-ratio:200/330;animation:kteIn 1.3s cubic-bezier(.2,.9,.3,1.05) both}
@keyframes kteIn{0%{translate:-75vw 0;rotate:-10deg}70%{translate:3vw 0;rotate:4deg}100%{translate:0 0;rotate:0deg}}
.kte-fig{overflow:visible;width:100%;height:100%;animation:kteBounce .46s 1.2s infinite alternate ease-in-out}
@keyframes kteBounce{from{translate:0 0;rotate:-5deg}to{translate:0 -4%;rotate:5deg}}
.kte-armL{transform-box:fill-box;transform-origin:85% 10%;animation:kteArmL .46s 1.2s infinite alternate ease-in-out}
.kte-armR{transform-box:fill-box;transform-origin:15% 10%;animation:kteArmR .46s 1.2s infinite alternate ease-in-out}
@keyframes kteArmL{from{rotate:25deg}to{rotate:150deg}}@keyframes kteArmR{from{rotate:-150deg}to{rotate:-25deg}}
.kte-head{transform-box:fill-box;transform-origin:50% 90%;animation:kteHead .46s 1.2s infinite alternate ease-in-out}
@keyframes kteHead{from{rotate:8deg}to{rotate:-8deg}}
.kte-name{font-family:'DM Serif Display',Georgia,serif;font-size:clamp(44px,10vw,104px);line-height:.95;text-align:center;text-shadow:0 6px 30px #000,0 0 2px #000;animation:kteSlam .55s 1s both;display:flex;align-items:center;gap:.25em}
.kte-name img{height:.6em;border-radius:6px;box-shadow:0 4px 12px #000a}
@keyframes kteSlam{0%{scale:3;opacity:0}60%{scale:.92;opacity:1}100%{scale:1}}
.kte-nick{font-size:clamp(20px,4vw,34px);font-weight:800;color:#f2b632;font-style:italic;text-shadow:0 3px 14px #000;animation:kteDrop2 .5s 1.4s both}
@keyframes kteDrop2{from{translate:0 20px;opacity:0}}
.kte-dots{position:absolute;bottom:max(26px,env(safe-area-inset-bottom));left:50%;translate:-50% 0;display:flex;gap:8px}
.kte-dots i{width:10px;height:10px;border-radius:50%;background:#ffffff40}.kte-dots i.on{background:#f2b632}
.kte-skip{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));border:1px solid #ffffff60;background:#000a;color:#fff;border-radius:999px;padding:10px 18px;min-height:44px;font:700 15px 'DM Sans',sans-serif;cursor:pointer}
.kte-final{display:flex;flex-direction:column;align-items:center;gap:22px;animation:kteSlam .5s both}
.kte-final h2{font-family:'DM Serif Display',serif;font-weight:400;font-size:clamp(34px,7vw,72px);margin:0;text-align:center;text-shadow:0 6px 24px #000}
.kte-faces{display:flex;gap:clamp(10px,3vw,28px);flex-wrap:wrap;justify-content:center}
.kte-face{display:flex;flex-direction:column;align-items:center;gap:6px;font-weight:800}
.kte-face span{width:clamp(64px,14vw,110px);aspect-ratio:1;border-radius:50%;border:4px solid #fff;background:var(--c) center/cover;display:grid;place-items:center;font:700 clamp(26px,6vw,44px) 'DM Serif Display',serif;box-shadow:0 8px 24px #000a;animation:kteBounce .5s infinite alternate}
.kte-face:nth-child(2n) span{animation-delay:.25s}
@media (prefers-reduced-motion:reduce){.kte *{animation:none!important}}
.kte-load{font:700 18px 'DM Sans',sans-serif;color:#c6d4f7;animation:kteDrop2 .6s both}
.kte-ed{position:fixed;inset:0;z-index:8000;background:#000b;display:flex;align-items:center;justify-content:center;padding:14px;font-family:'DM Sans',system-ui,sans-serif}
.kte-box{background:#1b2438;color:#eef2fb;border:1px solid #2c3854;border-radius:20px;width:min(560px,100%);max-height:100%;overflow:auto;padding:20px;box-shadow:0 30px 60px #000c}
.kte-box h2{font-family:'DM Serif Display',serif;font-weight:400;font-size:32px;margin:0 0 2px}
.kte-box>p{margin:0 0 14px;color:#a9b4cc;font-size:14px}
.kte-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
@media(max-width:560px){.kte-row{grid-template-columns:minmax(0,1fr)}}
.kte-box label{display:block;font-weight:700;font-size:14px;margin:12px 0 6px}
.kte-box input[type=text],.kte-box select{width:100%;font:inherit;font-size:16px;padding:10px 12px;border-radius:12px;border:1px solid #2c3854;background:#0f1626;color:#eef2fb;min-height:44px}
.kte-box input[type=range]{width:100%}
.kte-file{display:inline-flex;align-items:center;gap:8px;border-radius:12px;padding:10px 14px;background:#ffffff14;cursor:pointer;font-weight:700;min-height:44px}
.kte-file input{display:none}
.kte-crop{position:relative;width:220px;height:220px;margin:6px auto 0;border-radius:50%;overflow:hidden;background:#0f1626;touch-action:none;cursor:grab;box-shadow:0 0 0 4px #fff}
.kte-crop canvas{width:100%;height:100%;display:block}
.kte-crop .ph[hidden]{display:none}
.kte-crop .ph{position:absolute;inset:0;display:grid;place-items:center;color:#a9b4cc;font-size:14px;text-align:center;padding:20px}
.kte-prev{display:flex;align-items:center;gap:10px;margin-top:8px}
.kte-prev img{width:44px;height:30px;object-fit:cover;border-radius:4px}
.kte-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.kte-btn{border:0;border-radius:12px;padding:10px 16px;min-height:44px;font:700 15px 'DM Sans',sans-serif;cursor:pointer;background:#f2b632;color:#2a1d00}
.kte-btn.alt{background:#ffffff1a;color:#fff}.kte-btn.del{background:transparent;color:#ff9aa6;margin-left:auto}
.kte-msg{margin-top:10px;font-size:14px;color:#a9b4cc;min-height:1.2em}.kte-msg.err{color:#ff9aa6;font-weight:700}.kte-msg.ok{color:#7ee2a8;font-weight:700}
.kte-hair{display:flex;flex-wrap:wrap;gap:6px}
.kte-hair button{border:1px solid #2c3854;background:#0f1626;color:#eef2fb;border-radius:999px;padding:7px 12px;min-height:38px;font:600 14px 'DM Sans',sans-serif;cursor:pointer}
.kte-hair button.on{background:#f2b632;color:#2a1d00;border-color:#f2b632}
.kte-hc{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:14px;color:#a9b4cc}
.kte-dz{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.kte-dz select{min-width:0;width:100%}.kte-dz select:disabled{opacity:.45}
@media (max-width:520px){.kte-dz{grid-template-columns:1fr}}
.kte-hc input{width:44px;height:36px;border:0;background:none;padding:0}
.kte-pv{display:flex;align-items:center;gap:14px;margin-top:10px}
.kte-pv canvas{width:150px;height:150px;border-radius:16px;background:radial-gradient(#2a3a6e,#0f1626);flex:none}
.kte-pv small{color:#a9b4cc;font-size:13px}
.kte-mini{display:flex;align-items:center;gap:10px;font-size:13px;color:#a9b4cc;margin-top:6px}
`;
function addCss(){if(document.getElementById('kte-css'))return;const st=document.createElement('style');st.id='kte-css';st.textContent=css;document.head.appendChild(st)}

/* ---------- poppetje ---------- */
let uid=0;
function figure(e){
  const id='kteh'+(++uid),c=/^#[0-9a-f]{6}$/i.test(e.kleur||'')?e.kleur:'#d9233a';
  const head=okImg(e.foto)?`<image href="${e.foto}" x="48" y="10" width="104" height="104" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>`
    :`<circle cx="100" cy="62" r="52" fill="${c}"/><text x="100" y="80" text-anchor="middle" font-family="DM Serif Display,Georgia,serif" font-size="52" fill="#fff">${esc((e.naam||'?').slice(0,1).toUpperCase())}</text>`;
  return `<svg class="kte-fig" viewBox="0 0 200 330" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="100" cy="62" r="52"/></clipPath></defs>
  <ellipse cx="100" cy="318" rx="58" ry="9" fill="#000" opacity=".45"/>
  <g class="kte-armL"><rect x="26" y="128" width="22" height="70" rx="11" fill="${c}"/><circle cx="37" cy="204" r="18" fill="#d9233a" stroke="#fff" stroke-width="3"/></g>
  <g class="kte-armR"><rect x="152" y="128" width="22" height="70" rx="11" fill="${c}"/><circle cx="163" cy="204" r="18" fill="#d9233a" stroke="#fff" stroke-width="3"/></g>
  <rect x="72" y="238" width="22" height="70" rx="9" fill="#f1c9a5"/><rect x="106" y="238" width="22" height="70" rx="9" fill="#f1c9a5"/>
  <rect x="64" y="300" width="36" height="14" rx="7" fill="#111"/><rect x="100" y="300" width="36" height="14" rx="7" fill="#111"/>
  <path d="M58 120 Q100 104 142 120 L156 236 Q100 252 44 236 Z" fill="${c}"/>
  <path d="M100 112 L84 236 M100 112 L116 236" stroke="#f2b632" stroke-width="5" fill="none"/>
  <rect x="62" y="214" width="76" height="40" rx="10" fill="#111"/><rect x="62" y="214" width="76" height="8" fill="#f2b632"/>
  <g class="kte-head"><circle cx="100" cy="62" r="56" fill="#fff"/>${head}</g></svg>`;
}

/* ---------- geluid ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC}
function defaultWalkout(muted){
  const a=ac();if(!a||muted)return;const t0=a.currentTime+.05;
  const kick=t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.18);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.25)};
  const horn=(f,t,d)=>{const o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.03);g.gain.setValueAtTime(.09,t+d-.08);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d)};
  for(let i=0;i<8;i++)kick(t0+i*.42);
  [[196,0,.3],[196,.42,.3],[262,.84,.6],[233,1.68,.3],[262,2.1,.3],[311,2.52,1.1]].forEach(([f,t,d])=>{horn(f,t0+t,d);horn(f*1.5,t0+t,d)});
}

/* ---------- entree afspelen: 3D waar het kan, anders 2D ---------- */
function finalInto(root,items,cb){
  root.innerHTML=`<div class="kte-bg none"></div><div class="kte-beam l"></div><div class="kte-beam r"></div><div class="kte-vig"></div><div class="kte-flash"></div>
  <div class="kte-final"><h2>Laat het spel beginnen!</h2><div class="kte-faces">${items.map(e=>`<div class="kte-face"><span style="--c:${esc(e.kleur||'#d9233a')};${okImg(e.foto)?`background-image:url('${e.foto}')`:''}">${okImg(e.foto)?'':esc((e.naam||'?')[0])}</span>${esc(e.naam)}</div>`).join('')}</div></div>`;
  setTimeout(cb,2200);
}
function want3d(){try{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return false;const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}}
function play(list,opt){
  opt=opt||{};
  if(opt.flat||!want3d())return play2d(list,opt);
  addCss();const items=(list||[]).filter(Boolean);
  const root=document.createElement('div');root.className='kte';root.innerHTML='<div class="kte-load">De zaal gaat open…</div>';document.body.appendChild(root);
  let inner=null,ended=false,fell=false;
  const end=()=>{if(ended)return;ended=true;clearTimeout(to);root.remove();opt.onEnd&&opt.onEnd()};
  const fallback=()=>{if(ended||fell)return;fell=true;root.__dead=true;clearTimeout(to);root.remove();inner=play2d(items,{...opt,onEnd:()=>{if(!ended){ended=true;opt.onEnd&&opt.onEnd()}}})};
  const ctx={esc,flagUrl,okAud,defaultWalkout,final:(it,cb)=>finalInto(root,it,cb)};
  const to=setTimeout(()=>{if(!inner)fallback()},10000);
  import(new URL('entree3d.js?v='+KTE_V,BASE).href).then(m=>{if(!m.supported())throw new Error('geen webgl');return m.play3d(root,items,{...opt,onEnd:end},ctx)})
    .then(c=>{if(c&&!fell){inner=c;clearTimeout(to)}else if(!c)fallback()}).catch(()=>fallback());
  return {skip(){if(inner)inner.skip();else if(!fell){root.__dead=true;end()}},get done(){return ended}};
}
function play2d(list,opt){
  opt=opt||{};addCss();
  const items=(list||[]).filter(Boolean);
  const root=document.createElement('div');root.className='kte';root.setAttribute('role','dialog');root.setAttribute('aria-label','Entree van de spelers');
  document.body.appendChild(root);
  let i=-1,timer=null,audio=null,done=false,fadeT=null;
  const corners=['In de rode hoek','In de blauwe hoek','In de gouden hoek','In de groene hoek','In de paarse hoek','In de oranje hoek'];
  const stopAudio=()=>{clearInterval(fadeT);if(audio){const au=audio;audio=null;let v=au.volume;fadeT=setInterval(()=>{v-=.1;if(v<=0){clearInterval(fadeT);au.pause()}else au.volume=Math.max(0,v)},40)}};
  function finish(){if(done)return;done=true;clearTimeout(timer);stopAudio();root.remove();opt.onEnd&&opt.onEnd()}
  function final(){
    stopAudio();
    root.innerHTML=`<div class="kte-bg none"></div><div class="kte-beam l"></div><div class="kte-beam r"></div><div class="kte-vig"></div><div class="kte-flash"></div>
    <div class="kte-final"><h2>${esc(opt.title||'Laat het spel beginnen!')}</h2><div class="kte-faces">${items.map(e=>`<div class="kte-face"><span style="--c:${esc(e.kleur||'#d9233a')};${okImg(e.foto)?`background-image:url('${e.foto}')`:''}">${okImg(e.foto)?'':esc((e.naam||'?')[0])}</span>${esc(e.naam)}</div>`).join('')}</div></div>`;
    timer=setTimeout(finish,2200);
  }
  function next(){
    clearTimeout(timer);stopAudio();i++;
    if(i>=items.length){if(items.length>1&&!opt.noFinal)return final();return finish()}
    const e=items[i],fl=flagUrl(e.vlag,1280),fs=flagUrl(e.vlag,80);
    root.innerHTML=`<div class="kte-bg ${fl?'':'none'}" style="${fl?`background-image:url('${fl}')`:''}"></div><div class="kte-beam l"></div><div class="kte-beam r"></div><div class="kte-vig"></div><div class="kte-flash"></div>
      <div class="kte-corner">${esc(opt.single?'Daar is hij!':corners[i%corners.length])}</div>
      <div class="kte-stage"><div class="kte-walk">${figure(e)}</div><div class="kte-name">${fs?`<img src="${fs}" alt="">`:''}${esc(e.naam)}</div>${e.bijnaam?`<div class="kte-nick">"${esc(e.bijnaam)}"</div>`:''}</div>
      ${items.length>1?`<div class="kte-dots">${items.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>`:''}
      ${opt.canSkip===false?'':`<button class="kte-skip" type="button">${esc(opt.skipText||'Overslaan')}</button>`}`;
    const sk=root.querySelector('.kte-skip');if(sk)sk.onclick=()=>{opt.onSkip?opt.onSkip():finish()};
    let dur=4300;
    if(!opt.muted&&okAud(e.lied)){try{audio=new Audio(e.lied);audio.volume=.9;audio.play().catch(()=>{});dur=10000}catch(x){defaultWalkout(opt.muted)}}
    else defaultWalkout(opt.muted);
    timer=setTimeout(next,dur);
  }
  next();
  return {skip:finish,get done(){return done}};
}

/* ---------- kapsel raden uit de foto (een ruwe gok, de speler kan het aanpassen) ---------- */
const HAIR=[['kort','Kort'],['fade','Fade'],['kuif','Kuif'],['krullen','Krullen'],['afro','Afro'],['halflang','Halflang'],['lang','Lang'],['staart','Staart'],['knot','Knot'],['dreads','Dreads'],['kaal','Kaal']];
function guessHair(cv){
  const N=cv.width,x=cv.getContext('2d'),d=x.getImageData(0,0,N,N).data,px=(a,b)=>{const i=((b|0)*N+(a|0))*4;return [d[i],d[i+1],d[i+2]]};
  const mean=(x0,y0,x1,y1)=>{let r=0,g=0,b=0,n=0;for(let yy=y0*N;yy<y1*N;yy+=2)for(let xx=x0*N;xx<x1*N;xx+=2){const p=px(xx,yy);r+=p[0];g+=p[1];b+=p[2];n++}return [r/n,g/n,b/n]};
  const skin=mean(.38,.55,.62,.68),hair=mean(.38,.04,.62,.13),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  const frac=(x0,y0,x1,y1)=>{let h=0,n=0;for(let yy=y0*N;yy<y1*N;yy+=2)for(let xx=x0*N;xx<x1*N;xx+=2){const p=px(xx,yy);n++;if(dist(p,hair)<48&&dist(p,skin)>40)h++}return n?h/n:0};
  const top=frac(.3,.03,.7,.16),sideHigh=(frac(.06,.3,.2,.55)+frac(.8,.3,.94,.55))/2,sideLow=(frac(.06,.6,.22,.9)+frac(.78,.6,.94,.9))/2,wide=(frac(.02,.05,.12,.3)+frac(.88,.05,.98,.3))/2;
  let tex=0,tn=0;for(let yy=.04*N;yy<.16*N;yy+=3)for(let xx=.35*N;xx<.65*N;xx+=3){const a=px(xx,yy),b=px(xx+2,yy+2);tex+=dist(a,b);tn++}tex/=tn||1;
  let k='kort';
  if(dist(hair,skin)<35||top<.18)k='kaal';
  else if(wide>.45&&top>.5)k='afro';
  else if(sideLow>.4)k='lang';
  else if(sideLow>.22||sideHigh>.5)k='halflang';
  else if(tex>26&&top>.45)k='krullen';
  else if(sideHigh<.12&&top>.35)k='fade';
  const hex='#'+hair.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
  return {kapsel:k,kleur:hex};
}

/* ---------- entree maken (in het profiel) ---------- */
function editor(DB,prof,onSaved){
  addCss();DB=String(DB||'').replace(/\/$/,'');
  if(!DB||!prof||!prof.key||!prof.pin){alert('Kies eerst je profiel.');return}
  const st={foto:null,vlag:'',bijnaam:'',lied:null,img:null,zoom:1,ox:0,oy:0,buf:null,start:0,fotoChanged:false,liedChanged:false,kapsel:'kort',haarkleur:'',dans:'',hcManual:false,kManual:false};
  const wrap=document.createElement('div');wrap.className='kte-ed';
  wrap.innerHTML=`<div class="kte-box" role="dialog" aria-label="Mijn entree">
    <h2>Mijn entree</h2><p>Zo kom je binnen aan het begin van een potje: dansend, met je vlag en je eigen muziek.</p>
    <div class="kte-row">
      <div><label>Foto van je hoofd</label>
        <label class="kte-file">Foto kiezen<input type="file" accept="image/*" id="kte-fi"></label>
        <div class="kte-crop" id="kte-crop"><canvas width="320" height="320"></canvas><div class="ph">Nog geen foto</div></div>
        <label for="kte-zoom">Inzoomen (sleep de foto om te verschuiven)</label><input type="range" id="kte-zoom" min="1" max="4" step="0.01" value="1">
      </div>
      <div>
        <label for="kte-land">Land (vlag)</label><select id="kte-land"><option value="">Geen vlag</option>${COUNTRIES.map(([c,n])=>`<option value="${c}">${esc(n)}</option>`).join('')}</select>
        <div class="kte-prev"><img id="kte-flag" alt="" hidden></div>
        <label for="kte-nick">Bijnaam</label><input type="text" id="kte-nick" maxlength="24" placeholder="Bijvoorbeeld De Dief">
        <label>Walk-out-muziekje (mp3)</label>
        <label class="kte-file">Muziek kiezen<input type="file" accept="audio/*" id="kte-ai"></label>
        <div class="kte-mini" id="kte-ainfo">Geen muziekje: dan klinkt er een standaard-entree.</div>
        <div id="kte-astart" hidden><label for="kte-st">Begin op <b id="kte-stv">0</b> s (10 seconden)</label><input type="range" id="kte-st" min="0" max="0" step="0.5" value="0">
        <button class="kte-btn alt" type="button" id="kte-listen">Luister</button></div>
      </div>
    </div>
    <label>Kapsel <small id="kte-guess" style="font-weight:400;color:#a9b4cc"></small></label>
    <div class="kte-hair" id="kte-hair">${HAIR.map(([k,n])=>`<button type="button" data-k="${k}">${n}</button>`).join('')}</div>
    <div class="kte-hc"><label for="kte-hcol" style="margin:0">Haarkleur</label><input type="color" id="kte-hcol" value="#2d2019"><button class="kte-btn alt" type="button" id="kte-hauto" style="min-height:36px;padding:6px 12px">Kleur uit foto</button></div>
    <label>Dansjes <small style="font-weight:400;color:#a9b4cc">(kies er 1 tot 3; ze komen achter elkaar)</small></label>
    <div class="kte-dz"><select id="kte-dans1" aria-label="Dansje 1"><option value="">1: Verrassing</option>${DANSEN.map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('')}</select><select id="kte-dans2" aria-label="Dansje 2"><option value="">2: geen</option>${DANSEN.map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('')}</select><select id="kte-dans3" aria-label="Dansje 3"><option value="">3: geen</option>${DANSEN.map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('')}</select></div>
    <div class="kte-pv"><canvas id="kte-pvc" width="300" height="300"></canvas><small id="kte-pvt">Zo ziet je hoofd eruit in de arena. Het voorbeeld laadt…</small></div>
    <div class="kte-btns"><button class="kte-btn alt" type="button" id="kte-try">Voorbeeld</button><button class="kte-btn" type="button" id="kte-save">Opslaan</button><button class="kte-btn alt" type="button" id="kte-close">Sluiten</button><button class="kte-btn del" type="button" id="kte-del">Entree wissen</button></div>
    <div class="kte-msg" id="kte-msg">Laden…</div></div>`;
  document.body.appendChild(wrap);
  const $=s=>wrap.querySelector(s),msg=(t,k)=>{const m=$('#kte-msg');m.textContent=t||'';m.className='kte-msg '+(k||'')};
  const cv=$('#kte-crop canvas'),cx=cv.getContext('2d');
  function draw(){
    cx.fillStyle='#0f1626';cx.fillRect(0,0,320,320);
    if(st.img){const s=Math.max(320/st.img.width,320/st.img.height)*st.zoom,w=st.img.width*s,h=st.img.height*s;
      st.ox=Math.min(0,Math.max(320-w,st.ox));st.oy=Math.min(0,Math.max(320-h,st.oy));cx.drawImage(st.img,st.ox,st.oy,w,h);$('#kte-crop .ph').hidden=true}
    else $('#kte-crop .ph').hidden=false;
  }
  function setImg(src,center,isNew){const im=new Image();im.onload=()=>{st.img=im;if(center){const s=Math.max(320/im.width,320/im.height)*st.zoom;st.ox=(320-im.width*s)/2;st.oy=(320-im.height*s)/2}draw();if(isNew)autoGuess();refresh()};im.src=src}
  const setHair=k=>{st.kapsel=k;wrap.querySelectorAll('#kte-hair button').forEach(b=>b.classList.toggle('on',b.dataset.k===k))};
  function autoGuess(){const g=guessHair(cv);if(!st.kManual)setHair(g.kapsel);if(!st.hcManual){st.haarkleur=g.kleur;$('#kte-hcol').value=g.kleur}
    $('#kte-guess').textContent=`(gok uit je foto: ${(HAIR.find(h=>h[0]===g.kapsel)||[0,'Kort'])[1]}; klik om aan te passen)`}
  let pv=null,pvT=null;
  function refresh(){clearTimeout(pvT);pvT=setTimeout(()=>{if(pv)pv.set({foto:fotoNow(),kapsel:st.kapsel,haarkleur:st.haarkleur,kleur:'#d9233a',naam:prof.naam})},250)}
  $('#kte-fi').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{st.zoom=1;$('#kte-zoom').value=1;st.fotoChanged=true;setImg(r.result,true,true)};r.readAsDataURL(f)};
  $('#kte-zoom').oninput=e=>{if(!st.img)return;const old=st.zoom,nz=+e.target.value;st.ox=160-(160-st.ox)*nz/old;st.oy=160-(160-st.oy)*nz/old;st.zoom=nz;st.fotoChanged=true;draw();refresh()};
  let drag=null;const crop=$('#kte-crop');
  crop.onpointerdown=e=>{if(!st.img)return;drag={x:e.clientX,y:e.clientY,ox:st.ox,oy:st.oy};crop.setPointerCapture(e.pointerId)};
  crop.onpointermove=e=>{if(!drag)return;const k=320/crop.clientWidth;st.ox=drag.ox+(e.clientX-drag.x)*k;st.oy=drag.oy+(e.clientY-drag.y)*k;st.fotoChanged=true;draw()};
  crop.onpointerup=crop.onpointercancel=()=>{if(drag){drag=null;refresh()}};
  wrap.querySelector('#kte-hair').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;st.kManual=true;setHair(b.dataset.k);refresh()};
  $('#kte-hcol').oninput=e=>{st.hcManual=true;st.haarkleur=e.target.value;refresh()};
  $('#kte-hauto').onclick=()=>{st.hcManual=false;if(st.img){st.haarkleur=guessHair(cv).kleur;$('#kte-hcol').value=st.haarkleur}refresh()};
  setHair(st.kapsel);
  const dz=['#kte-dans1','#kte-dans2','#kte-dans3'];
  const readDans=()=>{const l=dz.map(i=>$(i).value).filter(Boolean);st.dans=[...new Set(l)].join(',');$('#kte-dans2').disabled=$('#kte-dans3').disabled=!$('#kte-dans1').value};
  const setDans=v=>{const l=String(v||'').split(',').filter(k=>DANSEN.some(d=>d[0]===k)).slice(0,3);dz.forEach((i,j)=>{$(i).value=l[j]||''});readDans()};
  dz.forEach(i=>{$(i).onchange=readDans});setDans('');
  import(new URL('entree3d.js?v='+KTE_V,BASE).href).then(m=>{if(!m.supported()||!wrap.isConnected)throw 0;pv=m.preview($('#kte-pvc'));$('#kte-pvt').textContent='Zo ziet je hoofd eruit in de arena. Klik een kapsel of kies een kleur.';refresh()}).catch(()=>{$('#kte-pv')&&0;$('#kte-pvc').hidden=true;$('#kte-pvt').textContent='Het 3D-voorbeeld werkt niet in deze browser; de keuze wordt wel opgeslagen.'});
  const fotoNow=()=>st.img&&st.fotoChanged?cv.toDataURL('image/jpeg',.82):st.foto;
  $('#kte-land').onchange=e=>{st.vlag=e.target.value;const im=$('#kte-flag');im.hidden=!st.vlag;if(st.vlag)im.src=flagUrl(st.vlag,80)};
  $('#kte-nick').oninput=e=>{st.bijnaam=clean(e.target.value,24)};
  let prevAudio=null;
  $('#kte-ai').onchange=e=>{const f=e.target.files[0];if(!f)return;msg('Muziek laden…');
    f.arrayBuffer().then(b=>ac().decodeAudioData(b)).then(buf=>{st.buf=buf;st.liedChanged=true;const mx=Math.max(0,Math.floor((buf.duration-10)*2)/2);
      $('#kte-st').max=mx;$('#kte-st').value=0;st.start=0;$('#kte-stv').textContent='0';$('#kte-astart').hidden=false;
      $('#kte-ainfo').textContent=`${clean(f.name,40)} (${Math.round(buf.duration)} s). Kies waar je 10 seconden beginnen.`;msg('')})
      .catch(()=>msg('Dit bestand kon niet worden gelezen. Probeer een mp3.','err'))};
  $('#kte-st').oninput=e=>{st.start=+e.target.value;$('#kte-stv').textContent=st.start;st.liedChanged=true};
  $('#kte-listen').onclick=()=>{if(!st.buf)return;try{prevAudio&&prevAudio.stop()}catch(x){}const a=ac(),s=a.createBufferSource(),g=a.createGain();s.buffer=st.buf;s.connect(g).connect(a.destination);g.gain.setValueAtTime(.9,a.currentTime+9.4);g.gain.linearRampToValueAtTime(0,a.currentTime+10);s.start(0,st.start,10);prevAudio=s};
  function loadLame(){return window.lamejs?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
  async function encode(){
    const SR=32000,len=Math.floor(SR*Math.min(10,st.buf.duration-st.start));
    const off=new OfflineAudioContext(1,len,SR),src=off.createBufferSource(),g=off.createGain();src.buffer=st.buf;src.connect(g).connect(off.destination);
    g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(1,.05);g.gain.setValueAtTime(1,len/SR-.6);g.gain.linearRampToValueAtTime(0,len/SR);src.start(0,st.start);
    const out=await off.startRendering(),f=out.getChannelData(0),pcm=new Int16Array(f.length);for(let i=0;i<f.length;i++)pcm[i]=Math.max(-32768,Math.min(32767,f[i]*32767));
    await loadLame();const enc=new lamejs.Mp3Encoder(1,SR,80),parts=[];for(let i=0;i<pcm.length;i+=1152){const b=enc.encodeBuffer(pcm.subarray(i,i+1152));if(b.length)parts.push(b)}const e=enc.flush();if(e.length)parts.push(e);
    const blob=new Blob(parts,{type:'audio/mpeg'});return await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).replace(/^data:[^;]*;/,'data:audio/mpeg;'));fr.readAsDataURL(blob)});
  }
  async function liedNow(){if(st.buf&&st.liedChanged){st.lied=await encode();st.liedChanged=false}return st.lied}
  $('#kte-try').onclick=async()=>{try{msg('Voorbeeld klaarmaken…');const lied=await liedNow();msg('');
    play([{naam:prof.naam,bijnaam:st.bijnaam,vlag:st.vlag,foto:fotoNow(),lied,kleur:'#d9233a',kapsel:st.kapsel,haarkleur:st.haarkleur,dans:st.dans}],{single:true,skipText:'Sluiten'})}catch(x){msg('Het muziekje kon niet worden omgezet. Controleer je internet.','err')}};
  $('#kte-close').onclick=()=>{try{prevAudio&&prevAudio.stop()}catch(x){}if(pv)pv.dispose();wrap.remove()};
  async function save(data,label){
    const r=await fetch(DB+'/entree/'+prof.key+'.json',{method:'PUT',body:JSON.stringify(data)});
    if(!r.ok){if(r.status===401||r.status===403)throw 'rules';throw 'net'}
    cache[prof.key]={at:Date.now(),v:data};msg(label,'ok');onSaved&&onSaved(data);
  }
  $('#kte-save').onclick=async()=>{const b=$('#kte-save');b.disabled=true;msg('Opslaan…');
    try{const lied=await liedNow(),foto=fotoNow();const data={pin:prof.pin,t:Date.now(),vlag:st.vlag||'',bijnaam:st.bijnaam||'',kapsel:HAIR.some(h=>h[0]===st.kapsel)?st.kapsel:'kort'};if(/^#[0-9a-f]{6}$/i.test(st.haarkleur||''))data.haarkleur=st.haarkleur;if(st.dans)data.dans=st.dans;
      if(okImg(foto))data.foto=foto;if(okAud(lied))data.lied=lied;
      if((data.lied||'').length>=260000){msg('Het muziekje is te groot. Kies een kortere of zachtere mp3.','err');b.disabled=false;return}
      await save(data,'Opgeslagen! Je entree is klaar.');st.foto=data.foto||null;st.fotoChanged=false}
    catch(x){msg(x==='rules'?'De database staat entrees nog niet toe. De beheerder moet de Firebase-regels bijwerken (zie LEESMIJ).':'Opslaan lukte niet. Controleer je internet en probeer het opnieuw.','err')}
    b.disabled=false};
  $('#kte-del').onclick=async()=>{if(!confirm('Je entree wissen?'))return;
    try{await save({pin:prof.pin,t:Date.now(),vlag:'',bijnaam:''},'Je entree is gewist.');st.foto=null;st.lied=null;st.buf=null;st.img=null;$('#kte-land').value='';$('#kte-nick').value='';$('#kte-flag').hidden=true;$('#kte-astart').hidden=true;$('#kte-ainfo').textContent='Geen muziekje: dan klinkt er een standaard-entree.';draw()}
    catch(x){msg(x==='rules'?'De database staat entrees nog niet toe (zie LEESMIJ).':'Wissen lukte niet.','err')}};
  draw();
  delete cache[prof.key];
  load(DB,[prof.key]).then(r=>{const v=r[prof.key];msg('');if(!v)return;
    if(typeof v.kapsel==='string'&&HAIR.some(h=>h[0]===v.kapsel)){st.kManual=true;setHair(v.kapsel)}
    if(typeof v.dans==='string')setDans(v.dans);
    if(typeof v.haarkleur==='string'&&/^#[0-9a-f]{6}$/i.test(v.haarkleur)){st.hcManual=true;st.haarkleur=v.haarkleur;$('#kte-hcol').value=v.haarkleur}
    if(okImg(v.foto)){st.foto=v.foto;setImg(v.foto,true)}
    if(v.vlag&&/^[a-z]{2}$/.test(v.vlag)){st.vlag=v.vlag;$('#kte-land').value=v.vlag;$('#kte-flag').hidden=false;$('#kte-flag').src=flagUrl(v.vlag,80)}
    if(v.bijnaam){st.bijnaam=clean(v.bijnaam,24);$('#kte-nick').value=st.bijnaam}
    if(okAud(v.lied)){st.lied=v.lied;$('#kte-ainfo').textContent='Je huidige muziekje is opgeslagen. Kies een nieuw bestand om het te vervangen.'}});
}

window.KTE={load,play,editor,figure,flagUrl,COUNTRIES,okImg,okAud};
})();
