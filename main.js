import * as THREE from 'three';
import { books, categories } from './books.js';

const host=document.querySelector('#world');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x9b8b72); scene.fog=new THREE.FogExp2(0xb9a98e,.010);
const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,100); camera.position.set(0,1.65,7);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.15; host.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xfff2d8,0x78644b,2.0));
const warm=new THREE.PointLight(0xffe0a6,58,34,1.5);warm.position.set(0,5.4,0);warm.castShadow=true;scene.add(warm);
const fill=new THREE.PointLight(0xffe5bd,28,24,1.6);fill.position.set(0,3.6,-8);scene.add(fill);
const mat=(color,rough=.7,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const wood=mat(0x795333),wood2=mat(0xa87945),dark=mat(0x392719),gold=mat(0xd0ad70,.32,.45),floorMat=mat(0x9b7951,.48),ceilingMat=mat(0x806746);
function cube(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;}
// Grand room shell
cube(22,.35,34,floorMat,0,-.2,-7);cube(22,.35,34,ceilingMat,0,6.2,-7);cube(.35,6.4,34,wood,-11,3,-7);cube(.35,6.4,34,wood,11,3,-7);cube(22,6.4,.35,wood,0,3,-24);cube(22,6.4,.35,wood,0,3,10);
// floor inlay runner and borders
cube(4,.025,31,mat(0x5b4027,.45,.25),0,-.015,-7);for(const x of [-2.1,2.1])cube(.035,.03,31,gold,x,.005,-7);
// tall windows and wall pilasters
for(const side of [-1,1]){for(let z=-21;z<=5;z+=6){cube(.16,5.2,.2,gold,side*10.78,3,z);cube(.16,5.2,.2,gold,side*10.78,3,z+2.7);const win=cube(.08,3.3,1.7,mat(0x28313a,.25,.2),side*10.76,3.8,z+1.35);win.material.emissive=new THREE.Color(0x18212b);win.material.emissiveIntensity=.25;}}
// ornate ceiling beams
for(let z=-22;z<=8;z+=5){cube(21,.18,.22,wood2,0,5.85,z);cube(21,.05,.06,gold,0,5.72,z);}
// chandeliers: layered gold rings + candle bulbs
function chandelier(x,y,z){const group=new THREE.Group();group.position.set(x,y,z);scene.add(group);const chain=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.1,8),gold);chain.position.y=.65;group.add(chain);for(let j=0;j<3;j++){const r=1.05-j*.22;const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.035,8,48),gold);ring.rotation.x=Math.PI/2;ring.position.y=.05-j*.23;group.add(ring);}for(let i=0;i<8;i++){const a=i*Math.PI/4;const c=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.35,8),gold);c.position.set(Math.cos(a)*.85,.18,Math.sin(a)*.85);group.add(c);const bulb=new THREE.PointLight(0xffc879,4,5,2);bulb.position.set(Math.cos(a)*.85,.42,Math.sin(a)*.85);group.add(bulb);}const core=new THREE.PointLight(0xffc879,12,13,1.5);core.position.y=0;group.add(core);}
chandelier(0,5.3,-4);chandelier(0,5.3,-15);
// Bookshelf bays, spines, and brass labels
const bookMeshes=[];const palette=[0x9b4c3c,0x42685c,0xb58a4e,0x435b7b,0x80618a,0xa96d3d,0x597553,0xb65b4b,0x665344];
function shelf(side,z,idx){const x=side*8.65;cube(4.25,5.15,.35,wood,x,2.65,z);cube(4.05,4.9,.18,mat(0x21150e),x,2.65,z+.2);for(let level=0;level<5;level++){const y=.65+level*.98;cube(4.1,.13,.75,wood2,x,y,z+.45);cube(4.1,.035,.035,gold,x,y+.09,z+.08);let bx=x-1.85;for(let k=0;k<15;k++){const w=.16+Math.random()*.1,h=.56+Math.random()*.28;const b=cube(w,h,.28,mat(palette[(k+idx*3+level)%palette.length],.62),bx+w/2,y+.12+h/2,z+.23);b.userData.bookId=books[(idx*11+level*15+k)%books.length]?.id;bookMeshes.push(b);bx+=w+.045;}const plaque=cube(.55,.16,.025,gold,x,y+.26,z-.03);plaque.userData.noBook=true;}}
for(let i=0;i<4;i++){const z=-20+i*7;shelf(-1,z,i);shelf(1,z,i+4);}
// side reading tables, chairs and lamps
for(const z of [-3,-12,-19]){cube(2.4,.16,1.25,wood2,-5.1,.95,z);for(const x of [-6.1,-4.1])for(const zz of [z-.45,z+.45])cube(.12,.95,.12,wood,x,.45,zz);cube(.09,.65,.09,gold,-5.1,1.35,z);const lamp=new THREE.PointLight(0xffbd70,2.4,4);lamp.position.set(-5.1,1.8,z);scene.add(lamp);}
// Decorative arches / columns framing the aisle
for(const z of [-22,-16,-10,-4,2,8])for(const x of [-7,7]){const p=cube(.32,5.2,.32,wood2,x,2.6,z);cube(.52,.2,.52,gold,x,5.25,z);cube(.5,.2,.5,gold,x,.12,z);}
// ceiling medallion
const med=new THREE.Mesh(new THREE.TorusGeometry(1.5,.045,10,80),gold);med.rotation.x=Math.PI/2;med.position.set(0,5.95,-4);scene.add(med);
// Movement and camera look
let yaw=0,pitch=0,keys={},joy={x:0,y:0},drag=null,entered=false;const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
function look(dx,dy){yaw-=dx*.004;pitch=Math.max(-.9,Math.min(.9,pitch-dy*.003));}
renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,moved:false};renderer.domElement.setPointerCapture(e.pointerId);});renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=true;look(dx,dy);drag.x=e.clientX;drag.y=e.clientY;});renderer.domElement.addEventListener('pointerup',e=>{if(!drag)return;if(!drag.moved){pointer.x=e.clientX/innerWidth*2-1;pointer.y=-(e.clientY/innerHeight)*2+1;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(bookMeshes)[0];if(hit?.object.userData.bookId)openBook(hit.object.userData.bookId);}drag=null;});
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault();});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const joyEl=document.querySelector('#joystick'),knob=document.querySelector('#joyKnob');let joyPointer=null;joyEl.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joyEl.setPointerCapture(e.pointerId);updateJoy(e);});joyEl.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)updateJoy(e);});function updateJoy(e){const r=joyEl.querySelector('.joy-ring').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let x=e.clientX-cx,y=e.clientY-cy;const max=31,d=Math.hypot(x,y);if(d>max){x=x/d*max;y=y/d*max;}joy.x=x/max;joy.y=y/max;knob.style.transform=`translate(${x}px,${y}px)`;}function resetJoy(){joyPointer=null;joy.x=joy.y=0;knob.style.transform='translate(0,0)';}joyEl.addEventListener('pointerup',resetJoy);joyEl.addEventListener('pointercancel',resetJoy);
let last=performance.now();function animate(t){requestAnimationFrame(animate);const dt=Math.min((t-last)/1000,.04);last=t;if(entered){const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y;const s=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x;const dir=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));camera.position.addScaledVector(dir,f*dt*3.1);camera.position.addScaledVector(right,s*dt*3.1);camera.position.x=THREE.MathUtils.clamp(camera.position.x,-9.7,9.7);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-22.5,8.5);camera.position.y=1.65;camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;}renderer.render(scene,camera);}requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
// Original royalty-free chill instrumental + soft library room tone, generated in-browser.
let audioCtx=null,soundOn=false,soundNodes=[],musicTimer=null,musicStep=0;
function startSound(){
 if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
 audioCtx.resume(); soundOn=true;
 const master=audioCtx.createGain(); master.gain.value=.24; master.connect(audioCtx.destination); soundNodes.push(master);
 // Quiet room ambience.
 const buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*2,audioCtx.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.12;
 const noise=audioCtx.createBufferSource();noise.buffer=buffer;noise.loop=true;
 const low=audioCtx.createBiquadFilter();low.type='lowpass';low.frequency.value=300;
 const ng=audioCtx.createGain();ng.gain.value=.035;noise.connect(low);low.connect(ng);ng.connect(master);noise.start();soundNodes.push(noise,low,ng);
 // Warm original lo-fi chord progression. No commercial recording or copyrighted song.
 const chords=[[220,261.63,329.63],[196,246.94,293.66],[174.61,220,261.63],[196,246.94,329.63]];
 const playChord=()=>{if(!soundOn)return;const now=audioCtx.currentTime, chord=chords[musicStep%chords.length];
  chord.forEach((hz,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain(),f=audioCtx.createBiquadFilter();o.type=i===0?'triangle':'sine';o.frequency.value=hz/2;f.type='lowpass';f.frequency.value=720;g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(i===0?.045:.022,now+.5);g.gain.exponentialRampToValueAtTime(.0001,now+3.6);o.connect(f);f.connect(g);g.connect(master);o.start(now);o.stop(now+3.7);});
  // A soft bell-like top note, spaced out for a relaxed cinematic feel.
  const melody=[659.25,587.33,523.25,587.33,493.88,440,493.88,587.33];const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=melody[musicStep%melody.length];g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.025,now+.025);g.gain.exponentialRampToValueAtTime(.0001,now+1.4);o.connect(g);g.connect(master);o.start(now);o.stop(now+1.45);musicStep++;
 };
 playChord();musicTimer=setInterval(playChord,3600);
 $('soundBtn').querySelector('span').textContent='Music on';$('soundBtn').classList.add('active');
}
function stopSound(){soundOn=false;if(musicTimer)clearInterval(musicTimer);soundNodes.forEach(n=>{try{n.stop?.();n.disconnect?.()}catch{}});soundNodes=[];document.querySelector('#soundBtn span').textContent='Music off';document.querySelector('#soundBtn').classList.remove('active');}
document.querySelector('#soundBtn').addEventListener('click',()=>soundOn?stopSound():startSound());
// UI / reading experience
const $=id=>document.getElementById(id);function showToast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),1800)}
function openPanel(id){$(id).classList.remove('hidden')}function closePanel(id){$(id).classList.add('hidden')}
$('enterBtn').addEventListener('click',()=>{entered=true;$('welcome').classList.add('dismissed');$('loading').classList.add('done');startSound();showToast('Welcome. Take your time and explore.');});
$('catalogueBtn').onclick=()=>openPanel('catalogue');$('mobileCatalogue').onclick=()=>openPanel('catalogue');$('dedicationBtn').onclick=()=>openPanel('dedication');$('anannaBtn').onclick=()=>openPanel('anannaCorner');$('mobileAnanna').onclick=()=>openPanel('anannaCorner');document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closePanel(b.dataset.close));
let activeCategory='All';function renderCatalogue(){const list=$('categoryList');list.innerHTML='';categories.forEach(c=>{const b=document.createElement('button');b.className='category-chip'+(c===activeCategory?' active':'');b.textContent=c;b.onclick=()=>{activeCategory=c;renderCatalogue();};list.appendChild(b);});const grid=$('bookGrid');grid.innerHTML='';books.filter(b=>activeCategory==='All'||b.category===activeCategory).forEach(b=>{const el=document.createElement('button');el.className='book-card';el.innerHTML=`<span class="mini-cover"></span><span><b>${b.title}</b><small>${b.category} · ${b.author}</small></span>`;el.onclick=()=>openBook(b.id);grid.appendChild(el);});}renderCatalogue();
let currentBook=null,pageIndex=0;
function openBook(id){const b=books.find(x=>x.id===id);if(!b)return;currentBook=b;pageIndex=0;$('modalTitle').textContent=b.title;$('modalCategory').textContent=b.category;$('modalAuthor').textContent=b.author||'From the library';renderPage(false);$('catalogue').classList.add('hidden');openPanel('bookModal');}
function pageMarkup(content){return (Array.isArray(content)?content:[content]).filter(Boolean).map(p=>`<p>${p}</p>`).join('')||'<p>Turn the page to begin your story.</p>';}
function renderPage(animate=true){const pages=currentBook.pages||[];const left=pages[pageIndex]||[];const right=pages[pageIndex+1]||[];$('leftPageText').innerHTML=pageMarkup(left);$('rightPageText').innerHTML=pageMarkup(right);$('leftPageNo').textContent=String(pageIndex+1).padStart(2,'0');$('rightPageNo').textContent=String(Math.min(pageIndex+2,pages.length)).padStart(2,'0');$('rightPage').style.visibility=right.length?'visible':'hidden';$('pageNumber').textContent=`PAGES ${pageIndex+1}–${Math.min(pageIndex+2,pages.length)} OF ${pages.length}`;$('prevPage').disabled=pageIndex===0;$('nextPage').disabled=pageIndex+2>=pages.length;if(animate){const spread=$('openBookSpread');spread.classList.remove('turn-forward','turn-back');void spread.offsetWidth;spread.classList.add('turn-forward');}}
$('prevPage').onclick=()=>{if(pageIndex>0){pageIndex=Math.max(0,pageIndex-2);renderPage(true);}};
$('nextPage').onclick=()=>{if(currentBook&&pageIndex+2<currentBook.pages.length){pageIndex+=2;renderPage(true);}};
$('loading').classList.add('done');
