/* ---------- Fotomodus ----------
   Hält die Baustelle an (im Mehrspieler läuft sie weiter, nur du stehst), blendet alles Drumherum aus und gibt die Kamera frei. Taste O oder „Foto“ im Aktionsmenü.
   Der Filter wird zweimal gebraucht: als CSS für die Vorschau und als Farbmatrix fürs fertige Bild, denn nicht jeder Browser kann ctx.filter */
const FOTO_FILTER=[['Ohne',[]],['Knallig',[['saturate',1.45],['contrast',1.1]]],['Kino',[['contrast',1.18],['saturate',.82],['sepia',.14]]],['Alt',[['sepia',.65],['contrast',.92],['brightness',1.06]]],['Schwarzweiß',[['grayscale',1],['contrast',1.22]]],['Staubig',[['sepia',.32],['saturate',1.15],['brightness',1.07]]]],
  FOTO_FORMAT=[['Voll',0],['Quadrat',1],['Hochkant',9/16],['Breit',21/9]],FOTO_LICHT=['Wie es ist','Tag','Abend','Nacht'];
const FO={an:false,x:0,y:0,z:0,yaw:0,pitch:.3,d:15,fov:48,roll:0,fi:0,fo:0,li:0,rand:false,stempel:true,pts:new Map(),alt:null,url:null};
const fotoKasten=document.createElement('div');fotoKasten.id='foto';fotoKasten.hidden=true;document.body.append(fotoKasten);
const fotoReihe=(n,k,l,an)=>`<div class="fRow"><span>${n}</span><div>${l.map((t,i)=>`<button data-k="${k}" data-i="${i}" aria-pressed="${i===an}">${t}</button>`).join('')}</div></div>`;
fotoKasten.innerHTML='<div id="fMaske"><i></i></div><button id="fZu">Zurück</button><button id="fAuf" aria-label="Foto machen"></button><details id="fMehr" open><summary>Einstellungen</summary><div id="fListe"></div></details><p id="fTipp"></p><div id="fFertig" hidden><img alt="Dein Foto"><div><button id="fSpeichern" class="go">Speichern</button><button id="fTeilen">Teilen</button><button id="fNochmal">Noch eins</button></div></div>';
function fotoMalen(){$('fListe').innerHTML=`<label class="fRow"><span>Zoom</span><input type="range" data-r="fov" min="12" max="95" step="1" value="${107-FO.fov}"></label><label class="fRow"><span>Kippen</span><input type="range" data-r="roll" min="-30" max="30" step="1" value="${FO.roll}"></label>`+
  fotoReihe('Licht','li',FOTO_LICHT,FO.li)+fotoReihe('Filter','fi',FOTO_FILTER.map(f=>f[0]),FO.fi)+fotoReihe('Format','fo',FOTO_FORMAT.map(f=>f[0]),FO.fo)+fotoReihe('Extra','ex',['Dunkler Rand','Stempel'],-1);
  const e=$('fListe').querySelectorAll('[data-k=ex]');e[0].setAttribute('aria-pressed',FO.rand);e[1].setAttribute('aria-pressed',FO.stempel);cv.style.filter=FOTO_FILTER[FO.fi][1].map(([k,v])=>`${k}(${v})`).join(' ');fotoMaske()}
/* Der Ausschnitt im Bild: [x, y, Breite, Höhe] in Bildschirmpunkten */
function fotoRahmen(){const w=innerWidth,hh=bild.h,q=FOTO_FORMAT[FO.fo][1];if(!q)return[0,0,w,hh];const b=Math.min(w,hh*q),a=b/q;return[(w-b)/2,(hh-a)/2,b,a]}
function fotoMaske(){const [x,y,b,a]=fotoRahmen(),i=$('fMaske').firstElementChild;i.style.cssText=`left:${x}px;top:${y}px;width:${b}px;height:${a}px`;i.classList.toggle('dunkel',FO.rand)}
const fotoGeht=()=>playing&&!paused&&!FO.an&&!BAT.an&&!kino.T&&!abs.an&&!pinsel.an;
function fotoAuf(){if(!fotoGeht())return toast(BAT.an?'Erst nach dem Kampf':'Gerade geht kein Foto');const v=fuss.an?fuss:V[cur];for(const k in K)K[k]=false;alleLos();joy.x=joy.y=0;
  FO.alt={cab,zeit:G.zeit,strahl:aufStrahl.visible};if(cab){innenZeigen(false);cab=false}Object.assign(FO,{an:true,x:look.x,y:look.y,z:look.z,yaw:orb.yaw,pitch:FO.alt.cab?.25:clamp(orb.pitch,0,1.3),d:clamp(orb.d,3,60),fov:48,roll:0,li:0});if(FO.alt.cab){FO.x=v.x;FO.y=v.y+1.8;FO.z=v.z}
  paused=true;fotoKasten.hidden=false;$('fFertig').hidden=true;document.documentElement.classList.add('imFoto');$('fTipp').textContent=isTouch?'Ein Finger dreht, zwei schieben und zoomen':'Maus dreht, Rad zoomt, W A S D schiebt, Q und E hoch und runter, Leertaste knipst';if(isTouch&&innerHeight<500)$('fMehr').open=false;fotoMalen();beep([740,990],.05)}
function fotoZu(){if(!FO.an)return;FO.an=false;paused=false;G.zeit=FO.alt.zeit;tagK='';aufStrahl.visible=FO.alt.strahl;cab=FO.alt.cab;if(cab){innenZeigen(true);cabO.neu=true}cam.up.set(0,1,0);cam.fov=48;cam.updateProjectionMatrix();cv.style.filter='';fotoKasten.hidden=true;document.documentElement.classList.remove('imFoto');for(const k in K)K[k]=false;FO.pts.clear();fotoWeg()}
const fotoWeg=()=>{if(FO.url)URL.revokeObjectURL(FO.url);FO.url=FO.blob=null;$('fFertig').hidden=true};
/* Läuft anstelle der normalen Kamera */
function fotoBild(dt){if(!FO.an)return false;if(!playing||BAT.an||kino.T){fotoZu();return false}const [fx,fz]=fwd(FO.yaw),t=Math.max(2,FO.d*.6)*dt,q=(a,b)=>(K[a]?1:0)-(K[b]?1:0),vor=q('KeyW','KeyS')*t,seit=q('KeyD','KeyA')*t;
  FO.x=clamp(FO.x+fx*vor-fz*seit,-H+4,H-4);FO.z=clamp(FO.z+fz*vor+fx*seit,Z0-20,Z1-4);FO.y=clamp(FO.y+q('KeyE','KeyQ')*t,(inMap(FO.x,FO.z)?hAt(FO.x,FO.z):0)-1,70);
  const c=Math.cos(FO.pitch)*FO.d,x=FO.x-fx*c,z=FO.z-fz*c,y=Math.max(FO.y+Math.sin(FO.pitch)*FO.d,(inMap(x,z)?hAt(x,z):0)+.25),r=FO.roll*Math.PI/180;cam.position.set(x,y,z);look.set(FO.x,FO.y,FO.z);
  cam.up.set(0,1,0);cam.lookAt(look);if(r)cam.rotateZ(r);if(cam.fov!==FO.fov){cam.fov=FO.fov;cam.updateProjectionMatrix()}ring.visible=false;aufStrahl.visible=false;
  const l=FO.li?FO.li-1:FO.alt.zeit;if(G.zeit!==l){G.zeit=l;tagK=''}sonneNach(look);return true}
/* Dieselben Rechenregeln wie CSS filter, als 3x4-Matrix */
function fotoMatrix(l){let m=[1,0,0,0,0,1,0,0,0,0,1,0];const mal=(a,b)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<4;j++)r.push(a[i*4]*b[j]+a[i*4+1]*b[4+j]+a[i*4+2]*b[8+j]+(j===3?a[i*4+3]:0));return r},L=[.2126,.7152,.0722],satt=s=>[0,1,2].flatMap(i=>[...[0,1,2].map(j=>L[j]*(1-s)+(i===j?s:0)),0]);
  const SE=[.393,.769,.189,.349,.686,.168,.272,.534,.131];for(const [k,v] of l)m=mal(k==='saturate'?satt(v):k==='grayscale'?satt(1-v):k==='sepia'?[0,1,2].flatMap(i=>[...[0,1,2].map(j=>SE[i*3+j]*v+(i===j?1-v:0)),0]):k==='contrast'?[v,0,0,127.5*(1-v),0,v,0,127.5*(1-v),0,0,v,127.5*(1-v)]:[v,0,0,0,0,v,0,0,0,0,v,0],m);return m}
function fotoMachen(){if(!FO.an||!$('fFertig').hidden)return;const alt=R.getPixelRatio(),[x,y,b,a]=fotoRahmen(),pr=Math.max(alt,Math.min(4,(isTouch?2048:2880)/Math.max(b,a))),c=document.createElement('canvas'),g=c.getContext('2d');
  R.setPixelRatio(pr);R.shadowMap.needsUpdate=true;R.render(scene,cam);const k=R.domElement.width/innerWidth;c.width=Math.round(b*k);c.height=Math.round(a*k);g.drawImage(R.domElement,x*k,y*k,b*k,a*k,0,0,c.width,c.height);size();R.shadowMap.needsUpdate=true;R.render(scene,cam);
  const f=FOTO_FILTER[FO.fi][1],W2=c.width,H2=c.height;if(f.length){const d=g.getImageData(0,0,W2,H2),p=d.data,m=fotoMatrix(f);for(let i=0;i<p.length;i+=4){const r=p[i],q=p[i+1],s=p[i+2];p[i]=m[0]*r+m[1]*q+m[2]*s+m[3];p[i+1]=m[4]*r+m[5]*q+m[6]*s+m[7];p[i+2]=m[8]*r+m[9]*q+m[10]*s+m[11]}g.putImageData(d,0,0)}
  if(FO.rand){const v=g.createRadialGradient(W2/2,H2/2,Math.hypot(W2,H2)*.28,W2/2,H2/2,Math.hypot(W2,H2)*.52);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.62)');g.fillStyle=v;g.fillRect(0,0,W2,H2)}
  if(FO.stempel){const s=Math.min(W2,H2)*.05;g.font=`900 ${s}px "Saira Extra Condensed",Impact,sans-serif`;g.textAlign='right';g.textBaseline='alphabetic';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=s*.25;g.fillStyle='#ffb700';g.fillText('DRECKSLOCH',W2-s*.7,H2-s*.7);if(S.firma){g.font=`700 ${s*.55}px "Saira Extra Condensed",Impact,sans-serif`;g.fillStyle='#fff';g.fillText(S.firma.name,W2-s*.7,H2-s*1.65)}g.shadowBlur=0}
  rausch(3200,1800,.05,.3);setTimeout(()=>rausch(2400,1200,.06,.25),70);fotoKasten.classList.remove('blitz');void fotoKasten.offsetWidth;fotoKasten.classList.add('blitz');
  c.toBlob(o=>{if(!o||!FO.an)return;fotoWeg();FO.blob=o;passFotos++;FO.url=URL.createObjectURL(o);FO.name='drecksloch-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.jpg';$('fFertig').querySelector('img').src=FO.url;const t=fotoDatei();$('fTeilen').hidden=!(navigator.canShare&&navigator.canShare({files:[t]}));$('fFertig').hidden=false},'image/jpeg',.92)}
const fotoDatei=()=>new File([FO.blob],FO.name,{type:'image/jpeg'});
$('fAuf').onclick=e=>{fotoMachen();e.currentTarget.blur()};$('fZu').onclick=()=>fotoZu();$('fNochmal').onclick=()=>fotoWeg();
$('fSpeichern').onclick=()=>{if(!FO.url)return;const a=document.createElement('a');a.href=FO.url;a.download=FO.name;document.body.append(a);a.click();a.remove()};
$('fTeilen').onclick=()=>{if(FO.blob)navigator.share({files:[fotoDatei()]}).catch(()=>{})};
$('fListe').oninput=e=>{const r=e.target.dataset.r;if(r==='fov')FO.fov=107-e.target.value;else if(r)FO.roll=+e.target.value};
$('fListe').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const {k,i}=b.dataset;if(k==='ex')FO[i==='0'?'rand':'stempel']=!FO[i==='0'?'rand':'stempel'];else FO[k]=+i;fotoMalen()};
/* Finger und Maus liegen auf der eigenen Fläche, das Spiel darunter merkt davon nichts */
{const m=$('fMaske');m.addEventListener('pointerdown',e=>{try{m.setPointerCapture(e.pointerId)}catch(_){}FO.pts.set(e.pointerId,[e.clientX,e.clientY,e.button===2||e.button===1])});
  const los=e=>FO.pts.delete(e.pointerId);m.addEventListener('pointerup',los);m.addEventListener('pointercancel',los);
  const schieb=(dx,dy)=>{const s=FO.d*Math.tan(FO.fov*Math.PI/360)*2/innerHeight,[fx,fz]=fwd(FO.yaw);FO.x+=(-dx*-fz)*s+fx*dy*s*.5;FO.z+=(-dx*fx)*s+fz*dy*s*.5;FO.y+=dy*s*.7};
  m.addEventListener('pointermove',e=>{const o=FO.pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];if(FO.pts.size>=2){const [a,b]=[...FO.pts.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]);o[0]=e.clientX;o[1]=e.clientY;const d1=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d1>20)FO.d=clamp(FO.d*d0/d1,1.5,90);schieb(dx/2,dy/2)}
    else{o[0]=e.clientX;o[1]=e.clientY;if(o[2])schieb(dx,dy);else{FO.yaw-=dx*.005;FO.pitch=clamp(FO.pitch+dy*.004,-.5,1.5)}}});
  m.addEventListener('wheel',e=>{e.preventDefault();FO.d=clamp(FO.d*(1+Math.sign(e.deltaY)*.09),1.5,90)},{passive:false});m.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})}
addEventListener('keydown',e=>{if(!FO.an||e.ctrlKey||e.metaKey)return;e.stopImmediatePropagation();const c=e.code;if(c==='Escape'||c==='KeyO'){e.preventDefault();$('fFertig').hidden?fotoZu():fotoWeg()}else if(c==='Space'||c==='Enter'){if(e.target.closest&&e.target.closest('button')&&c==='Enter')return;e.preventDefault();if(!e.repeat)fotoMachen()}else if(!/INPUT/.test(e.target.tagName))K[c]=true},true);
addEventListener('resize',()=>{if(FO.an)fotoMaske()});
$('bFoto').onclick=e=>{e.currentTarget.blur();panel(null);fotoAuf()};
