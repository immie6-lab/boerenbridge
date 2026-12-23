/* Kaarttafel: 3D-entree. Een arena met catwalk, ledscherm (vlag), spotlights, publiek, rook en vonken.
   Een echt 3D-mens (Mixamo, motion capture: loopje, overwinning, dansjes; modellen/) met het eigen hoofd op zijn schouders.
   Lukt het laden van het model niet, dan valt hij terug op de getekende vechter. Een 3D-vechter met het eigen hoofd (foto loopt over in huid- en haarkleur uit die foto) loopt op en danst.
   Wordt geladen door js/entree.js; valt die terug op de 2D-versie als WebGL of Three.js niet werkt. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {EffectComposer} from './vendor/postprocessing/EffectComposer.js';
import {RenderPass} from './vendor/postprocessing/RenderPass.js';
import {UnrealBloomPass} from './vendor/postprocessing/UnrealBloomPass.js';
import {OutputPass} from './vendor/postprocessing/OutputPass.js';
import {RoomEnvironment} from './vendor/environments/RoomEnvironment.js';

const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=x=>1-Math.pow(1-clamp(x,0,1),3),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const hash=s=>{let h=0;for(const c of String(s||''))h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};

export function supported(){try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){return false}}

function loadImg(src,cors){return new Promise(res=>{if(!src)return res(null);const im=new Image();if(cors)im.crossOrigin='anonymous';im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src;setTimeout(()=>res(null),5000)})}
const avg=(d,w,x0,y0,x1,y1)=>{let r=0,g=0,b=0,n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*w+x)*4;if(d[i+3]<200)continue;r+=d[i];g+=d[i+1];b+=d[i+2];n++}return n?[r/n,g/n,b/n]:null};
const rgb=a=>new THREE.Color(a[0]/255,a[1]/255,a[2]/255).convertSRGBToLinear();

/* gezicht: foto met zachte rand, plus huid- en haarkleur uit de foto */
async function prepHead(e){
  const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d');
  let skin=[224,182,150],hair=[45,32,25],hasPhoto=false;
  const im=e.foto?await loadImg(e.foto,false):null;
  if(im){
    x.drawImage(im,0,0,N,N);const id=x.getImageData(0,0,N,N),d=id.data;
    skin=avg(d,N,N*.32|0,N*.56|0,N*.68|0,N*.7|0)||skin;
    const h=avg(d,N,N*.34|0,N*.03|0,N*.66|0,N*.11|0);if(h)hair=h;
    for(let y=0;y<N;y++)for(let xx=0;xx<N;xx++){const dx=(xx-N/2)/(N/2),dy=(y-N/2)/(N/2)*.92,r=Math.sqrt(dx*dx+dy*dy);const a=r<.7?1:r>.97?0:1-smooth((r-.7)/.27);d[(y*N+xx)*4+3]=a*255}
    x.putImageData(id,0,0);hasPhoto=true;
  }else{
    const s=`rgb(${skin})`;x.fillStyle=s;x.fillRect(0,0,N,N);
    x.fillStyle='#1b1b1b';for(const sx of[.36,.64]){x.beginPath();x.ellipse(N*sx,N*.46,N*.045,N*.06,0,0,TAU);x.fill()}
    x.strokeStyle='#7a2b2b';x.lineWidth=N*.03;x.lineCap='round';x.beginPath();x.arc(N/2,N*.56,N*.15,.2*Math.PI,.8*Math.PI);x.stroke();
    x.strokeStyle='#3a2a20';x.lineWidth=N*.025;for(const sx of[.36,.64]){x.beginPath();x.moveTo(N*(sx-.06),N*.37);x.lineTo(N*(sx+.06),N*.35);x.stroke()}
    const id=x.getImageData(0,0,N,N),d=id.data;for(let y=0;y<N;y++)for(let xx=0;xx<N;xx++){const dx=(xx-N/2)/(N/2),dy=(y-N/2)/(N/2),r=Math.sqrt(dx*dx+dy*dy);d[(y*N+xx)*4+3]=(r<.75?1:r>.98?0:1-smooth((r-.75)/.23))*255}x.putImageData(id,0,0);
  }
  if(typeof e.haarkleur==='string'&&/^#[0-9a-f]{6}$/i.test(e.haarkleur)){const n=parseInt(e.haarkleur.slice(1),16);hair=[n>>16&255,n>>8&255,n&255]}
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  return {tex,skin:rgb(skin),hair:rgb(hair),hasPhoto,kapsel:e.kapsel};
}

/* ledscherm: vlag als lichtpuntjes */
async function prepScreen(e,flagUrl){
  const W=1280,H=560,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const sm=document.createElement('canvas');sm.width=128;sm.height=56;const s=sm.getContext('2d');
  let ok=false;const im=e.vlag?await loadImg(flagUrl(e.vlag,640),true):null;
  if(im){try{const r=Math.max(128/im.width,56/im.height);s.drawImage(im,(128-im.width*r)/2,(56-im.height*r)/2,im.width*r,im.height*r);s.getImageData(0,0,1,1);ok=true}catch(err){ok=false}}
  if(!ok){const g=s.createLinearGradient(0,0,128,56);g.addColorStop(0,e.kleur||'#d9233a');g.addColorStop(1,'#101634');s.fillStyle=g;s.fillRect(0,0,128,56);s.fillStyle='#fff';s.font='bold 30px sans-serif';s.textAlign='center';s.textBaseline='middle';s.fillText((e.naam||'').slice(0,8).toUpperCase(),64,29)}
  const d=s.getImageData(0,0,128,56).data;x.fillStyle='#000';x.fillRect(0,0,W,H);const cw=W/128,ch=H/56;
  for(let yy=0;yy<56;yy++)for(let xx=0;xx<128;xx++){const i=(yy*128+xx)*4;x.fillStyle=`rgb(${d[i]},${d[i+1]},${d[i+2]})`;x.beginPath();x.arc(xx*cw+cw/2,yy*ch+ch/2,cw*.42,0,TAU);x.fill()}
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}

function softTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);return t}

/* kapsels: alles in de maat van de schedel (straal .15) */
export const KAPSELS=[['kort','Kort'],['fade','Fade'],['kuif','Kuif'],['krullen','Krullen'],['afro','Afro'],['halflang','Halflang'],['lang','Lang'],['staart','Staart'],['knot','Knot'],['dreads','Dreads'],['kaal','Kaal']];
function rnd(seed){let x=seed||1;return()=>{x=(x*16807)%2147483647;return x/2147483647}}
function onHead(r,th,ph,tilt,sc){const v=new THREE.Vector3(Math.sin(th)*Math.sin(ph),Math.cos(th),Math.sin(th)*Math.cos(ph)).multiplyScalar(r);v.applyAxisAngle(new THREE.Vector3(1,0,0),tilt);return v.multiply(sc)}
function addHair(g,style,hm,M,sc){
  hm.side=THREE.DoubleSide;
  const R=rnd(7),cap=(r,th,tilt=-.5)=>{const m=M(new THREE.SphereGeometry(r,36,18,0,TAU,0,th),hm);m.scale.copy(sc);m.rotation.x=tilt;g.add(m);return m};
  const back=(r,thEnd,open=1.0)=>{const m=M(new THREE.SphereGeometry(r,36,22,Math.PI/2+open,TAU-2*open,0,thEnd),hm);m.scale.copy(sc);g.add(m);return m};
  const bumpy=(geo,amt)=>{const p=geo.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(1+(R()-.5)*amt);p.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();return geo};
  switch(style){
    case 'kaal':break;
    case 'fade':{cap(.1545,.72,-.42);const f=new THREE.Mesh(new THREE.SphereGeometry(.1522,36,18,Math.PI/2+.85,TAU-1.7,.35,1.25),new THREE.MeshStandardMaterial({color:hm.color,roughness:.95,transparent:true,opacity:.42,depthWrite:false}));f.scale.copy(sc);g.add(f);break}
    case 'kuif':{cap(.156,1.0,-.5);const q=M(new THREE.SphereGeometry(.085,24,16),hm);q.position.set(0,.165,.06);q.scale.set(1.35,.62,1.15);q.rotation.x=-.45;g.add(q);break}
    case 'krullen':{cap(.152,1.05,-.5);const geo=new THREE.IcosahedronGeometry(1,1);
      for(let i=0;i<95;i++){const th=R()*1.45,ph=R()*TAU;if(th>.72&&Math.cos(ph)>.2)continue;const m=M(geo,hm);m.position.copy(onHead(.158,th,ph,-.35,sc));m.scale.setScalar(.028+R()*.016);g.add(m)}break}
    case 'afro':{const top=M(bumpy(new THREE.SphereGeometry(.235,40,24,0,TAU,0,.95),.06),hm);top.position.set(0,.06,-.035);g.add(top);
      const bk=M(bumpy(new THREE.SphereGeometry(.235,40,24,Math.PI/2+.85,TAU-1.7,.95,1.25),.06),hm);bk.position.copy(top.position);g.add(bk);break}
    case 'halflang':{cap(.157,1.02,-.5);back(.164,2.0,1.32);break}
    case 'lang':{cap(.157,1.02,-.5);back(.166,2.25,1.32);const p=M(new THREE.CylinderGeometry(.165,.2,.42,28,1,true,1.35,TAU-2.7),hm);p.position.set(0,-.27,-.005);g.add(p);break}
    case 'staart':{cap(.157,1.08,-.5);const t=M(new THREE.CapsuleGeometry(.045,.24,6,12),hm);t.position.set(0,-.06,-.205);t.rotation.x=.45;g.add(t);
      const tie=M(new THREE.TorusGeometry(.035,.012,8,16),new THREE.MeshStandardMaterial({color:0xd9233a,roughness:.5}));tie.position.set(0,.07,-.17);tie.rotation.x=-1.1;g.add(tie);break}
    case 'knot':{cap(.157,1.08,-.5);const b=M(new THREE.SphereGeometry(.068,24,16),hm);b.position.set(0,.17,-.1);g.add(b);break}
    case 'dreads':{cap(.157,1.05,-.5);const geo=new THREE.CapsuleGeometry(.022,.26,4,8);
      for(let i=0;i<26;i++){const ph=Math.PI*.42+i/25*Math.PI*1.16+(R()-.5)*.08,base=onHead(.162,1.2,ph,-.3,sc);const m=M(geo,hm);m.position.set(base.x*1.08,base.y-.1,base.z*1.08);m.rotation.z=-base.x*1.6;m.rotation.x=base.z*1.6;g.add(m)}break}
    default:cap(.156,1.05,-.5);
  }
}
/* klein voorbeeld van het hoofd, voor 'Mijn entree' */
export function preview(canvas){
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(canvas.clientWidth||180,canvas.clientHeight||180,false);
  r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.05,20);cam.position.set(0,1.8,2.0);cam.lookAt(0,1.72,0);
  sc.add(new THREE.HemisphereLight(0xdfe6ff,0x302020,1.4));const k=new THREE.DirectionalLight(0xffffff,2.2);k.position.set(1.5,3,2.5);sc.add(k);const b=new THREE.DirectionalLight(0x9fb8ff,1.2);b.position.set(-2,2,-2);sc.add(b);
  let f=null,raf=0,gen=0,dead=false;const t0=performance.now();
  const loop=now=>{if(dead)return;raf=requestAnimationFrame(loop);if(f){f.root.rotation.y=Math.sin((now-t0)/1000*.9)*.9}r.render(sc,cam)};raf=requestAnimationFrame(loop);
  return {async set(e){const my=++gen,h=await prepHead(e);if(dead||my!==gen){h.tex.dispose();return}if(f){sc.remove(f.root);f.root.traverse(o=>{if(o.geometry)o.geometry.dispose()})}f=makeFighter(new THREE.Color(e.kleur||'#d9233a'),h);rest(f);f.root.position.y=0;sc.add(f.root)},
    dispose(){dead=true;cancelAnimationFrame(raf);r.dispose()}};
}

/* de vechter */
function makeFighter(color,head){
  const robe=new THREE.MeshStandardMaterial({color,roughness:.42,metalness:.15});
  const gold=new THREE.MeshStandardMaterial({color:0xf2b632,roughness:.3,metalness:.8,emissive:0x3a2400});
  const skinM=new THREE.MeshStandardMaterial({color:head.skin,roughness:.62});
  const black=new THREE.MeshStandardMaterial({color:0x121212,roughness:.5});
  const glove=new THREE.MeshPhysicalMaterial({color:0xc8102e,roughness:.25,clearcoat:1,clearcoatRoughness:.15});
  const white=new THREE.MeshStandardMaterial({color:0xf4f4f4,roughness:.5});
  const M=(g,m,cast=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;return o};
  const root=new THREE.Group(),hips=new THREE.Group();hips.position.y=.98;root.add(hips);
  const torso=M(new THREE.CapsuleGeometry(.2,.3,8,20),robe);torso.position.y=.34;torso.scale.set(1.1,1,.82);hips.add(torso);
  const lap=M(new THREE.CylinderGeometry(.215,.25,.26,24,1,true),robe);lap.position.y=.14;hips.add(lap);
  const shorts=M(new THREE.CylinderGeometry(.22,.24,.24,24),black);shorts.position.y=-.03;hips.add(shorts);
  const band=M(new THREE.TorusGeometry(.222,.022,8,32),gold);band.rotation.x=Math.PI/2;band.position.y=.08;hips.add(band);
  const collar=M(new THREE.TorusGeometry(.1,.03,8,24),gold);collar.rotation.x=Math.PI/2;collar.position.y=.6;hips.add(collar);
  const neck=M(new THREE.CylinderGeometry(.06,.07,.12,16),skinM);neck.position.y=.66;hips.add(neck);
  const headG=new THREE.Group();headG.position.y=.82;headG.scale.setScalar(1.2);hips.add(headG);
  const skull=M(new THREE.SphereGeometry(.15,40,28),skinM);skull.scale.set(.95,1.08,1);headG.add(skull);
  const faceM=new THREE.MeshStandardMaterial({map:head.tex,transparent:true,roughness:.6,depthWrite:false});
  const face=M(new THREE.SphereGeometry(.1515,48,32,Math.PI/2-1.25,2.5,.28,2.15),faceM,false);face.scale.copy(skull.scale);face.renderOrder=2;headG.add(face);
  addHair(headG,head.kapsel||'kort',new THREE.MeshStandardMaterial({color:head.hair,roughness:.82}),M,skull.scale);
  for(const s of[-1,1]){const ear=M(new THREE.SphereGeometry(.032,12,10),skinM);ear.position.set(s*.142,-.005,-.01);ear.scale.set(.55,1,.8);headG.add(ear)}
  const arm=s=>{const sh=new THREE.Group();sh.position.set(s*.29,.55,0);hips.add(sh);
    const ball=M(new THREE.SphereGeometry(.085,16,12),robe);sh.add(ball);
    const up=M(new THREE.CapsuleGeometry(.065,.2,6,12),robe);up.position.y=-.15;sh.add(up);
    const el=new THREE.Group();el.position.y=-.3;sh.add(el);
    const lo=M(new THREE.CapsuleGeometry(.054,.17,6,12),skinM);lo.position.y=-.11;el.add(lo);
    const cuff=M(new THREE.CylinderGeometry(.07,.07,.05,16),white);cuff.position.y=-.22;el.add(cuff);
    const gl=M(new THREE.SphereGeometry(.1,24,16),glove);gl.position.y=-.3;gl.scale.set(1,1.1,1.15);el.add(gl);
    return {sh,el}};
  const leg=s=>{const hp=new THREE.Group();hp.position.set(s*.11,-.1,0);hips.add(hp);
    const th=M(new THREE.CapsuleGeometry(.078,.28,6,12),skinM);th.position.y=-.2;hp.add(th);
    const kn=new THREE.Group();kn.position.y=-.42;hp.add(kn);
    const sk=M(new THREE.CapsuleGeometry(.066,.28,6,12),skinM);sk.position.y=-.19;kn.add(sk);
    const sock=M(new THREE.CylinderGeometry(.07,.072,.08,14),white);sock.position.y=-.36;kn.add(sock);
    const sh=M(new THREE.BoxGeometry(.13,.08,.26),black);sh.position.set(0,-.43,.05);kn.add(sh);
    return {hp,kn}};
  const L=arm(1),R=arm(-1),LL=leg(1),RL=leg(-1);
  return {root,hips,head:headG,L,R,LL,RL,torso};
}
function rest(f){for(const a of[f.L,f.R]){a.sh.rotation.set(0,0,0);a.el.rotation.set(0,0,0)}for(const l of[f.LL,f.RL]){l.hp.rotation.set(0,0,0);l.kn.rotation.set(0,0,0)}f.hips.rotation.set(0,0,0);f.head.rotation.set(0,0,0);f.hips.position.set(0,.98,0)}
function poseWalk(f,t){const w=t*7.2,s=Math.sin(w);rest(f);
  f.LL.hp.rotation.x=-s*.55;f.RL.hp.rotation.x=s*.55;f.LL.kn.rotation.x=Math.max(0,Math.sin(w+1.7))*.9;f.RL.kn.rotation.x=Math.max(0,Math.sin(w+1.7+Math.PI))*.9;
  f.L.sh.rotation.x=s*.55;f.R.sh.rotation.x=-s*.55;f.L.sh.rotation.z=.12;f.R.sh.rotation.z=-.12;f.L.el.rotation.x=-.5;f.R.el.rotation.x=-.5;
  f.hips.position.y=.98+Math.abs(Math.cos(w))*.035;f.hips.rotation.y=s*.12;f.head.rotation.y=-s*.08}
function poseVictory(f,t){rest(f);const k=smooth(t/.35),j=Math.max(0,Math.sin(Math.min(t,.6)/.6*Math.PI));
  f.L.sh.rotation.z=2.7*k;f.R.sh.rotation.z=-2.7*k;f.L.el.rotation.z=.3*k;f.R.el.rotation.z=-.3*k;f.hips.position.y=.98+j*.16;f.LL.kn.rotation.x=f.RL.kn.rotation.x=(1-j)*.25*k;f.head.rotation.x=-.25*k}
function poseDance(f,t,style){rest(f);const b=Math.abs(Math.sin(t*6.2));f.hips.position.y=.98-.06+b*.07;f.LL.kn.rotation.x=f.RL.kn.rotation.x=.25+(1-b)*.25;f.LL.hp.rotation.x=f.RL.hp.rotation.x=-.12-(1-b)*.12;
  if(style===0){/* bokserswiebel met stoten */const sway=Math.sin(t*3.1);f.hips.position.x=sway*.12;f.hips.rotation.y=sway*.25;
    for(const[i,a]of[[0,f.L],[1,f.R]]){const p=Math.pow(Math.max(0,Math.sin(t*6.2+i*Math.PI)),3);a.sh.rotation.x=-1.25-p*.35;a.el.rotation.x=-1.7*(1-p);a.sh.rotation.z=(i?-1:1)*(.25-p*.2)}
    f.head.rotation.z=-sway*.15}
  else if(style===1){/* handen in de lucht */const w=Math.sin(t*6.2);f.L.sh.rotation.z=2.35+w*.3;f.R.sh.rotation.z=-2.35+w*.3;f.L.el.rotation.z=.5+w*.4;f.R.el.rotation.z=-.5+w*.4;f.hips.rotation.z=Math.sin(t*3.1)*.12;f.head.rotation.z=Math.sin(t*3.1)*.18}
  else{/* zwaaien van links naar rechts */const s=Math.sin(t*5);f.L.sh.rotation.z=.5+s*.9;f.R.sh.rotation.z=-.5+s*.9;f.L.sh.rotation.x=f.R.sh.rotation.x=Math.cos(t*10)*.5;f.hips.rotation.y=-s*.35;f.hips.position.x=-s*.08;f.head.rotation.y=s*.25}
  f.head.rotation.x=Math.sin(t*12.4)*.06}


/* ---------- het echte 3D-mens (Mixamo) ---------- */
const MODELS=new URL('../modellen/',import.meta.url);
/* de dansjes: sleutel (opgeslagen in de entree), naam, bestand in modellen/ */
export const DANSEN=[['shimmy','Hiphop-shimmy','dans1'],['dak','Raise the roof','dans2'],['moonwalk','Moonwalk','dans3'],['kip','Kippendans','kip'],['slang','Slangendans','slang'],['golf','Golfje','golf'],['tut','Tutting','tut'],['winkelkar','Winkelkarretje','winkelkar'],['ymca','YMCA','ymca']];
const bare=n=>n.replace(/^mixamorig\d*/,'');
const loader=()=>new GLTFLoader();
const getGlb=f=>loader().loadAsync(new URL(f+'.glb?v=1',MODELS).href);
function prepClip(a,name){const c=a.animations[0];c.name=name;c.tracks.forEach(t=>{const k=t.name.lastIndexOf('.');t.name=bare(t.name.slice(0,k))+t.name.slice(k)});
  /* geen wegdrijven: de heupen blijven (bijna) boven hun beginpunt; alleen de hoogte beweegt vrij */
  const hp=c.tracks.find(t=>t.name==='Hips.position');if(hp){const v=hp.values,x0=v[0],z0=v[2],f=name==='walk'?0:.25;for(let j=0;j<v.length;j+=3){v[j]=x0+(v[j]-x0)*f;v[j+2]=z0+(v[j+2]-z0)*f}}
  return c}
let RIG=null;const DCACHE={};
export function loadRig(){
  if(RIG)return RIG;
  RIG=(async()=>{
    const [m,w,v]=await Promise.all(['james','walk','victory'].map(getGlb));
    m.scene.traverse(o=>{o.name=bare(o.name)});
    return {scene:m.scene,clips:{walk:prepClip(w,'walk'),victory:prepClip(v,'victory')}};
  })();
  RIG.catch(()=>{RIG=null});return RIG;
}
function loadDance(key){const d=DANSEN.find(x=>x[0]===key)||DANSEN[0];
  if(!DCACHE[d[0]]){DCACHE[d[0]]=getGlb(d[2]).then(a=>prepClip(a,d[0]));DCACHE[d[0]].catch(()=>{delete DCACHE[d[0]]})}
  return DCACHE[d[0]]}
/* wie welke dansjes doet: een eigen keuze (1 tot 3 dansjes, achter elkaar) blijft; 'verrassing' krijgt dansjes die nog niemand in deze entree doet */
const dansList=e=>[...new Set(String(e.dans||'').split(',').filter(k=>DANSEN.some(d=>d[0]===k)))].slice(0,3);
function planDances(items){
  let seed=hash(items.map(e=>e.naam).join('|')+Math.floor(Date.now()/120000));const rnd=()=>{seed=(seed*16807+11)%2147483647;return seed/2147483647};
  const keys=DANSEN.map(d=>d[0]),used=new Set(items.flatMap(dansList));
  const pick=(not)=>{let free=keys.filter(k=>!used.has(k)&&k!==not);if(!free.length)free=keys.filter(k=>k!==not);const k=free[Math.floor(rnd()*free.length)];used.add(k);return k};
  return items.map(e=>{const l=dansList(e);if(l.length)return {list:l,chosen:true};const a=pick();return {list:[a,pick(a)],chosen:false}});
}
function tintMaterial(mat,u){
  mat.onBeforeCompile=sh=>{sh.uniforms.uTint=u.tint;sh.uniforms.uTintAmt=u.amt;
    sh.fragmentShader='uniform vec3 uTint;uniform float uTintAmt;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {float l=dot(diffuseColor.rgb,vec3(.299,.587,.114));float mx=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b),mn=min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);
       float ch=mx-mn;float k=uTintAmt*(1.-smoothstep(.03,.07,ch))*(1.-smoothstep(.08,.22,l));
       diffuseColor.rgb=mix(diffuseColor.rgb,uTint*(.26+l*3.6),k*.9);}`)};
  mat.customProgramCacheKey=()=>'kte-tint';mat.needsUpdate=true;
}
function setupRig(rig){
  if(rig.ready)return rig;
  const root=new THREE.Group();root.add(rig.scene);
  const u={tint:{value:new THREE.Color(1,0,0)},amt:{value:1}};
  rig.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
    const mats=Array.isArray(o.material)?o.material:[o.material];
    mats.forEach(m=>{if(/eyelash/i.test(m.name)){o.visible=false;return}m.transparent=false;m.depthWrite=true;m.alphaTest=0;m.envMapIntensity=.6;if(m.roughness!==undefined)m.roughness=Math.max(m.roughness,.5);tintMaterial(m,u)})}});
  rig.scene.updateMatrixWorld(true);
  const head=rig.scene.getObjectByName('Head'),top=rig.scene.getObjectByName('HeadTop_End');
  const hp=new THREE.Vector3(),tp=new THREE.Vector3(),q0=new THREE.Quaternion();
  head.getWorldPosition(hp);top.getWorldPosition(tp);head.getWorldQuaternion(q0);
  const len=hp.distanceTo(tp);
  head.scale.setScalar(.0005); /* het Mixamo-hoofd (met pet en koptelefoon) verdwijnt; ons eigen hoofd komt ervoor in de plaats */
  const mixer=new THREE.AnimationMixer(rig.scene),acts={};
  for(const k of['walk','victory'])acts[k]=mixer.clipAction(rig.clips[k]);
  acts.victory.setLoop(THREE.LoopOnce,1);acts.victory.clampWhenFinished=true;
  Object.assign(rig,{ready:true,root,u,head,len,q0inv:q0.clone().invert(),mixer,acts,height:tp.y});
  return rig;
}
function rigHead(h,len){
  const g=new THREE.Group();const M=(geo,m)=>{const o=new THREE.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;return o};
  const skinM=new THREE.MeshStandardMaterial({color:h.skin,roughness:.55});
  const inner=new THREE.Group();inner.scale.setScalar(len/.235);g.add(inner);
  const skull=M(new THREE.SphereGeometry(.15,48,32),skinM);skull.scale.set(.92,1.08,1);inner.add(skull);
  const faceM=new THREE.MeshStandardMaterial({map:h.tex,transparent:true,roughness:.55,depthWrite:false});
  const face=M(new THREE.SphereGeometry(.1515,64,40,Math.PI/2-1.25,2.5,.28,2.15),faceM);face.castShadow=false;face.scale.copy(skull.scale);face.renderOrder=2;inner.add(face);
  addHair(inner,h.kapsel||'kort',new THREE.MeshStandardMaterial({color:h.hair,roughness:.8}),M,skull.scale);
  for(const s of[-1,1]){const ear=M(new THREE.SphereGeometry(.032,14,10),skinM);ear.position.set(s*.138,-.005,-.01);ear.scale.set(.55,1,.8);inner.add(ear)}
  const neck=M(new THREE.CylinderGeometry(.06,.07,.16,20),skinM);neck.position.y=-.16;inner.add(neck);
  return g;
}

/* ---------- afspelen ---------- */
export async function play3d(root,items,opt,ctx){
  const {esc,flagUrl,okAud,defaultWalkout}=ctx;
  const plan=planDances(items),need=[...new Set(plan.flatMap(p=>p.list))];
  const rigP=Promise.race([Promise.all([loadRig().then(setupRig),...need.map(loadDance)]).then(([r,...cl])=>{r.dance={};cl.forEach(c=>{r.dance[c.name]=r.mixer.clipAction(c)});return r}).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),8000))]);
  const heads=await Promise.all(items.map(prepHead)),screens=await Promise.all(items.map(e=>prepScreen(e,flagUrl))),rig=await rigP;
  if(root.__dead)return null;
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(innerWidth,innerHeight);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  root.innerHTML='';renderer.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%';root.appendChild(renderer.domElement);
  const ui=document.createElement('div');ui.style.cssText='position:absolute;inset:0;pointer-events:none';root.appendChild(ui);
  const pmrem=new THREE.PMREMGenerator(renderer),envRT=pmrem.fromScene(new RoomEnvironment(),.04);pmrem.dispose();
  const scene=new THREE.Scene();scene.environment=envRT.texture;scene.environmentIntensity=.35;scene.background=new THREE.Color(0x04050b);scene.fog=new THREE.FogExp2(0x04050b,.028);
  const cam=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.05,80);
  scene.add(new THREE.HemisphereLight(0x6f7cff,0x150808,.55));scene.add(new THREE.AmbientLight(0x30364f,.5));
  const key=new THREE.SpotLight(0xffffff,260,0,.42,.55,2);key.position.set(2.5,7.5,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0004;scene.add(key,key.target);
  const rim=new THREE.DirectionalLight(0x8fb0ff,1.6);rim.position.set(-3,4,-6);scene.add(rim);
  const front=new THREE.PointLight(0xffd9b0,6,9,2);front.position.set(0,1.8,3.2);scene.add(front);
  /* vloer, podium, catwalk */
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:0x0a0c15,roughness:.32,metalness:.55,envMapIntensity:.12}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const stageM=new THREE.MeshStandardMaterial({color:0x151a2c,roughness:.38,metalness:.35,envMapIntensity:.2});
  const stage=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.4,.35,64),stageM);stage.position.y=.175;stage.receiveShadow=true;scene.add(stage);
  const ringM=new THREE.MeshStandardMaterial({color:0x000000,emissive:new THREE.Color(0xf2b632),emissiveIntensity:2});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.32,.035,8,96),ringM);ring.rotation.x=Math.PI/2;ring.position.y=.36;scene.add(ring);
  const run=new THREE.Mesh(new THREE.BoxGeometry(1.9,.35,7.2),stageM);run.position.set(0,.175,-4.7);run.receiveShadow=true;scene.add(run);
  const strips=[];for(let i=0;i<24;i++)for(const s of[-1,1]){const m=new THREE.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveIntensity:.5});const b=new THREE.Mesh(new THREE.BoxGeometry(.06,.03,.2),m);b.position.set(s*.98,.36,-8.1+i*.3);scene.add(b);strips.push({m,i})}
  /* ledscherm + truss */
  const scrM=new THREE.MeshBasicMaterial({map:screens[0],toneMapped:false});scrM.color.setScalar(.92);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(16,7),scrM);scr.position.set(0,4.1,-9.2);scene.add(scr);
  const frameM=new THREE.MeshStandardMaterial({color:0x22252f,roughness:.5,metalness:.7});
  const fr=(w,h,d,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),frameM);m.position.set(x,y,z);scene.add(m)};
  fr(16.6,.25,.3,0,7.7,-9.2);fr(16.6,.25,.3,0,.55,-9.2);fr(.3,7.4,.3,-8.3,4.1,-9.2);fr(.3,7.4,.3,8.3,4.1,-9.2);fr(12,.2,.2,0,7.2,-1.5);fr(.2,7.2,.2,-6,3.6,-1.5);fr(.2,7.2,.2,6,3.6,-1.5);
  /* lichtbundels */
  const soft=softTex(),beams=[];
  const beamCol=[0xffffff,new THREE.Color(items[0].kleur||'#d9233a').getHex(),0x6fa8ff,0xffffff];
  [-4.5,-1.5,1.5,4.5].forEach((x,i)=>{const g=new THREE.ConeGeometry(1.25,8,32,1,true);g.translate(0,-4,0);
    const m=new THREE.MeshBasicMaterial({color:beamCol[i],transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const c=new THREE.Mesh(g,m);c.position.set(x,7.1,-1.5);scene.add(c);beams.push({c,m,i})});
  /* tribunes rond het podium, met publiek */
  const GAP=.62,tierM=new THREE.MeshStandardMaterial({color:0x111522,roughness:.7,metalness:.2}),seats=[];
  for(let row=0;row<4;row++){const r=5.4+row*1.05,y=.25+row*.48;
    const top=new THREE.Mesh(new THREE.RingGeometry(r-.52,r+.52,96,1,Math.PI/2+GAP,TAU-2*GAP),tierM);top.rotation.x=-Math.PI/2;top.position.y=y;top.receiveShadow=true;scene.add(top);
    const rise=new THREE.Mesh(new THREE.CylinderGeometry(r-.52,r-.52,y,96,1,true,Math.PI+GAP,TAU-2*GAP),tierM);rise.position.y=y/2;scene.add(rise);
    const lip=new THREE.Mesh(new THREE.TorusGeometry(r-.52,.015,6,120,TAU-2*GAP),new THREE.MeshStandardMaterial({color:0,emissive:0x3a6bff,emissiveIntensity:1.2}));lip.rotation.x=Math.PI/2;lip.rotation.z=-Math.PI/2+GAP;lip.position.y=y+.01;scene.add(lip);
    const n=Math.floor(TAU*r/.6);for(let i=0;i<n;i++){const a=(i+(row%2)*.5)/n*TAU;if(Math.abs(a-Math.PI)<GAP+.05)continue;
      seats.push({x:Math.sin(a)*r,z:Math.cos(a)*r,y,a,p:Math.random()*TAU,s:.92+Math.random()*.18,cheer:.6+Math.random()*.8})}}
  const dm=new THREE.Object3D(),NB=seats.length,bodyG=new THREE.CapsuleGeometry(.17,.36,4,10),headGm=new THREE.SphereGeometry(.115,12,10);
  const bodies=new THREE.InstancedMesh(bodyG,new THREE.MeshStandardMaterial({roughness:.8}),NB),headsI=new THREE.InstancedMesh(headGm,new THREE.MeshStandardMaterial({roughness:.7}),NB);
  const shirts=[0x2b3a67,0x6b1f2a,0x1f4d3a,0x3d3d46,0x5a4a1f,0x24506b,0x4b2d5e,0x7a3b1d,0x1c1c22,0xdcdcdc],skins=[0xf1c9a5,0xd9a37a,0xb07a50,0x8a5a3a,0x5e3b25,0xe8b892];
  const col=new THREE.Color();for(let i=0;i<NB;i++){bodies.setColorAt(i,col.setHex(shirts[i*7%shirts.length]));headsI.setColorAt(i,col.setHex(skins[i*5%skins.length]))}
  bodies.castShadow=false;scene.add(bodies,headsI);
  const NP=Math.min(90,NB),phones=new THREE.BufferGeometry(),pp=new Float32Array(NP*3);phones.setAttribute('position',new THREE.BufferAttribute(pp,3));
  const phoneM=new THREE.PointsMaterial({color:0xcfe3ff,size:.1,map:soft,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});const phonePts=new THREE.Points(phones,phoneM);phonePts.frustumCulled=false;scene.add(phonePts);
  /* rook */
  const smokeM=new THREE.SpriteMaterial({map:soft,color:0x8090c0,transparent:true,opacity:.18,depthWrite:false});const smoke=[];
  for(let i=0;i<14;i++){const s=new THREE.Sprite(smokeM.clone());const sc=2.5+Math.random()*2.5;s.scale.set(sc,sc*.6,1);s.position.set((Math.random()*2-1)*4,.5+Math.random()*.6,-8+Math.random()*9);scene.add(s);smoke.push({s,v:(Math.random()-.5)*.25})}
  /* vonken */
  const SP=420,spG=new THREE.BufferGeometry(),spP=new Float32Array(SP*3),spV=new Float32Array(SP*3),spL=new Float32Array(SP);spG.setAttribute('position',new THREE.BufferAttribute(spP,3));
  const spM=new THREE.PointsMaterial({color:0xffc861,size:.07,map:soft,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});const sparks=new THREE.Points(spG,spM);sparks.frustumCulled=false;scene.add(sparks);
  for(let i=0;i<SP;i++)spP[i*3+1]=-10;
  const burst=()=>{for(let i=0;i<SP;i++){const s=i%4,x=[-2.9,2.9,-1.2,1.2][s],z=[1.6,1.6,2.9,2.9][s];spP[i*3]=x;spP[i*3+1]=.4;spP[i*3+2]=z;spV[i*3]=(Math.random()-.5)*1.4;spV[i*3+1]=4+Math.random()*4;spV[i*3+2]=(Math.random()-.5)*1.4;spL[i]=1+Math.random()*.8}};
  const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,cam));
  const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.5,.45,.86);composer.addPass(bloom);composer.addPass(new OutputPass());
  const resize=()=>{renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',resize);

  let idx=-1,t0=0,fighter=null,audio=null,raf=0,done=false,burstDone=false,dur=7000,timer=null,last=performance.now(),fadeT=null;
  const corners=['In de rode hoek','In de blauwe hoek','In de gouden hoek','In de groene hoek','In de paarse hoek','In de oranje hoek'];
  const stopAudio=()=>{clearInterval(fadeT);if(audio){const au=audio;audio=null;let v=au.volume;fadeT=setInterval(()=>{v-=.08;if(v<=0){clearInterval(fadeT);au.pause()}else au.volume=Math.max(0,v)},40)}};
  function cleanup(){done=true;cancelAnimationFrame(raf);clearTimeout(timer);stopAudio();removeEventListener('resize',resize);
    if(rig){rig.mixer.stopAllAction();scene.remove(rig.root)}
    scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});
    heads.forEach(h=>h.tex.dispose());envRT.dispose();composer.dispose();screens.forEach(s=>s.dispose());renderer.dispose();try{renderer.forceContextLoss()}catch(e){}renderer.domElement.remove()}
  function showUI(e,i){
    const fs=flagUrl(e.vlag,80);
    ui.innerHTML=`<div class="kte-corner">${esc(opt.single?'Daar is hij!':corners[i%corners.length])}</div>
      <div style="position:absolute;left:0;right:0;bottom:max(64px,9vh);display:flex;flex-direction:column;align-items:center;gap:4px">
      <div class="kte-name" style="animation-delay:3.05s">${fs?`<img src="${fs}" alt="">`:''}${esc(e.naam)}</div>${e.bijnaam?`<div class="kte-nick" style="animation-delay:3.4s">"${esc(e.bijnaam)}"</div>`:''}</div>
      ${items.length>1?`<div class="kte-dots">${items.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>`:''}
      <div class="kte-flash" style="animation-delay:3s;animation-fill-mode:none"></div>
      ${opt.canSkip===false?'':`<button class="kte-skip" type="button" style="pointer-events:auto">${esc(opt.skipText||'Overslaan')}</button>`}`;
    const sk=ui.querySelector('.kte-skip');if(sk)sk.onclick=()=>opt.onSkip?opt.onSkip():ctl.skip();
  }
  function next(){
    clearTimeout(timer);stopAudio();idx++;
    if(fighter){scene.remove(fighter.root);if(fighter.headG){scene.remove(fighter.headG);fighter.headG.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}fighter=null}
    if(idx>=items.length){cleanup();if(items.length>1&&!opt.noFinal&&ctx.final)ctx.final(items,()=>ctl.end());else ctl.end();return}
    const e=items[idx];
    if(rig){rig.u.tint.value.set(e.kleur||'#d9233a');const headG=rigHead(heads[idx],rig.len);scene.add(rig.root,headG);
      rig.mixer.stopAllAction();rig.acts.walk.reset().setEffectiveTimeScale(1.3).setEffectiveWeight(1).play();
      fighter={root:rig.root,headG,rig:true,phase:0,di:0,dances:plan[idx].list.map(k=>rig.dance[k]),chosen:plan[idx].chosen};}
    else{fighter=makeFighter(new THREE.Color(e.kleur||'#d9233a'),heads[idx]);scene.add(fighter.root)}
    scrM.map=screens[idx];scrM.needsUpdate=true;ringM.emissive.set(e.kleur||'#f2b632');beams[1].m.color.set(e.kleur||'#d9233a');
    showUI(e,idx);t0=performance.now();burstDone=false;
    if(!opt.muted&&okAud(e.lied)){try{audio=new Audio(e.lied);audio.volume=.9;audio.play().catch(()=>{});dur=10600}catch(x){dur=7400;defaultWalkout(opt.muted)}}
    else{dur=7400;defaultWalkout(opt.muted);setTimeout(()=>{if(!done&&fighter)defaultWalkout(opt.muted)},3300)}
    if(rig&&plan[idx].chosen&&plan[idx].list.length>1&&dur<9000)dur=10600; /* meer dansjes: iets langere opkomst */
    timer=setTimeout(next,dur);
  }
  const style=i=>hash(items[i].naam)%3;
  function frame(now){
    if(done)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000,T=now/1000;
    if(fighter&&fighter.rig){
      const W=3.2,f=fighter,A=rig.acts,n=f.chosen?f.dances.length:(dur>9000?2:1),vd=n>1?1.4:Math.min(2.6,A.victory.getClip().duration),seg=(dur/1000-W-vd)/n,swap=(a,b,s)=>{b.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();a.crossFadeTo(b,s,true)};
      if(f.phase===0&&t>=W){f.phase=1;swap(A.walk,A.victory,.35);burst()}
      else if(f.phase===1&&t>=W+vd){f.phase=2;swap(A.victory,f.dances[0],.45)}
      else if(f.phase===2&&f.di<n-1&&t>=W+vd+seg*(f.di+1)){swap(f.dances[f.di],f.dances[f.di+1],.45);f.di++}
      f.root.position.set(0,.35,t<W?-5.6+ease(t/W*1.08)*5.6:0);if(f.root.position.z>0)f.root.position.z=0;
      rig.mixer.update(dt);f.root.updateMatrixWorld(true);
      const q=new THREE.Quaternion(),p=new THREE.Vector3();rig.head.getWorldQuaternion(q);rig.head.getWorldPosition(p);
      f.headG.quaternion.copy(q).multiply(rig.q0inv);f.headG.position.copy(p).add(new THREE.Vector3(0,rig.len*.36,0).applyQuaternion(f.headG.quaternion));
      const fz=f.root.position.z;
      if(t<.8){const k=smooth(t/.8);cam.position.set(Math.sin(T*.3)*1.2,4.2-k*1.8,11-k*3.2);cam.lookAt(0,2.2-k*.9,-4+k*2)}
      else if(t<W){cam.position.set(Math.sin(t*.6)*1.3,1.75+Math.sin(t)*.12,fz+4.4);cam.lookAt(0,1.45,fz)}
      else if(t<W+.75){const k=ease((t-W)/.6);cam.position.set(Math.sin(t*.6)*1.3*(1-k),1.7-.1*k,4.2-.4*k);cam.lookAt(0,1.45,0)}
      else{const a=Math.sin((t-W-.75)*.45)*1.0,r=3.9;cam.position.set(Math.sin(a)*r,1.55+Math.sin(t*.8)*.15,Math.cos(a)*r);cam.lookAt(0,1.35,0)}
    }
    else if(fighter){
      const W=3.0;
      if(t<W){const k=ease(t/W);fighter.root.position.set(0,.35,-7.8+k*7.8);poseWalk(fighter,t)}
      else if(t<W+.75){fighter.root.position.set(0,.35,0);poseVictory(fighter,t-W);if(!burstDone){burstDone=true;burst()}}
      else{fighter.root.position.set(0,.35,0);poseDance(fighter,t-W-.75,(style(idx)+(t>W+3.2?1:0))%3)}
      const fz=fighter.root.position.z;
      if(t<.8){const k=smooth(t/.8);cam.position.set(Math.sin(T*.3)*1.2,4.2-k*1.6,11-k*3.2);cam.lookAt(0,2.4-k*.9,-5+k*2)}
      else if(t<W){cam.position.set(Math.sin(t*.6)*1.4,1.8+Math.sin(t)*.15,fz+5);cam.lookAt(0,1.4,fz)}
      else if(t<W+.75){const k=ease((t-W)/.6);cam.position.set(Math.sin(t*.6)*1.4*(1-k),1.75-.1*k,4.6-.3*k);cam.lookAt(0,1.5,0)}
      else{const a=Math.sin((t-W-.75)*.45)*1.0,r=4.3;cam.position.set(Math.sin(a)*r,1.6+Math.sin(t*.8)*.15,Math.cos(a)*r);cam.lookAt(0,1.45,0)}
    }
    key.target.position.set(0,1,fighter?fighter.root.position.z:0);
    beams.forEach(({c,m,i})=>{c.rotation.z=Math.sin(T*.9+i*1.7)*.45;c.rotation.x=.25+Math.sin(T*.7+i)*.25;m.opacity=.07+.05*Math.max(0,Math.sin(T*2+i))});
    strips.forEach(({m,i})=>{m.emissiveIntensity=.3+2.2*Math.max(0,Math.sin(T*9-i*.5))});
    ringM.emissiveIntensity=1.5+Math.sin(T*4)*.7;
    const hype=fighter?(t<3?.35:t<3.8?1.6:1):.4;
    for(let i=0;i<NB;i++){const c=seats[i],j=Math.max(0,Math.sin(T*6*c.cheer+c.p))*.07*hype*c.cheer,y=c.y+.38*c.s+j;
      dm.position.set(c.x,y,c.z);dm.rotation.set(0,0,0);dm.scale.setScalar(c.s);dm.updateMatrix();bodies.setMatrixAt(i,dm.matrix);
      dm.position.set(c.x,y+.36*c.s,c.z);dm.updateMatrix();headsI.setMatrixAt(i,dm.matrix);
      if(i<NP){const k=i*3;pp[k]=c.x*.98;pp[k+1]=y+.62*c.s+Math.sin(T*2+c.p)*.05;pp[k+2]=c.z*.98}}
    bodies.instanceMatrix.needsUpdate=true;headsI.instanceMatrix.needsUpdate=true;phones.attributes.position.needsUpdate=true;
    phoneM.opacity=.55+.45*Math.sin(T*3);
    smoke.forEach(o=>{o.s.position.x+=o.v*dt;if(Math.abs(o.s.position.x)>5)o.v*=-1});
    let alive=false;for(let i=0;i<SP;i++){if(spL[i]<=0)continue;alive=true;spL[i]-=dt;spV[i*3+1]-=9.8*dt;spP[i*3]+=spV[i*3]*dt;spP[i*3+1]+=spV[i*3+1]*dt;spP[i*3+2]+=spV[i*3+2]*dt;if(spL[i]<=0)spP[i*3+1]=-10}
    if(alive)spG.attributes.position.needsUpdate=true;
    composer.render(dt);
  }
  const ctl={ended:false,end(){if(ctl.ended)return;ctl.ended=true;opt.onEnd&&opt.onEnd()},skip(){if(!done)cleanup();ctl.end()}};
  next();raf=requestAnimationFrame(frame);
  return ctl;
}
