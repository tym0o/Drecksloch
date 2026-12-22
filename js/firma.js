/* ---------- Eigene Firma: Name, Logo und Farbe. Freiwillig, ohne Firma sieht alles aus wie immer ----------
   Gespeichert: S.firma=null oder {name, logo (Nummer in FI_LOGO), farbe (Nummer in LACKE), lack:1 wenn die Maschinen die Farbe tragen}. Logos nur hinten anhängen.
   Alle Schilder teilen sich drei Bilder (fiBild). Ändert sich die Firma, wird nur neu gemalt. Im Mehrspieler gilt die Firma des Gastgebers */
const FI_LOGO=[['Bagger',g=>{g.fillRect(14,70,44,14);g.fillRect(22,56,30,12);g.fillRect(24,36,18,18);g.lineWidth=8;g.beginPath();g.moveTo(46,52);g.lineTo(66,20);g.lineTo(84,42);g.stroke();g.beginPath();g.moveTo(76,42);g.lineTo(94,42);g.lineTo(88,62);g.lineTo(72,56);g.fill()}],
  ['Schaufel',g=>{g.save();g.translate(50,50);g.rotate(.7);g.fillRect(-4,-44,8,48);g.fillRect(-13,-48,26,8);g.beginPath();g.moveTo(-17,2);g.lineTo(17,2);g.lineTo(15,30);g.quadraticCurveTo(0,56,-15,30);g.fill();g.restore()}],
  ['Berg',g=>{g.beginPath();g.moveTo(4,84);g.lineTo(38,22);g.lineTo(56,54);g.lineTo(66,40);g.lineTo(96,84);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(38,16);g.lineTo(52,46);g.lineTo(42,40);g.lineTo(36,50);g.lineTo(30,40);g.lineTo(23,46);g.fill();g.globalCompositeOperation='source-over';g.lineWidth=4;g.beginPath();g.moveTo(24,46);g.lineTo(38,21);g.lineTo(52,46);g.stroke()}],
  ['Krone',g=>{g.beginPath();g.moveTo(12,74);g.lineTo(8,30);g.lineTo(30,52);g.lineTo(50,18);g.lineTo(70,52);g.lineTo(92,30);g.lineTo(88,74);g.fill();g.fillRect(12,79,76,9);for(const [x,y] of [[8,26],[50,14],[92,26]]){g.beginPath();g.arc(x,y,6,0,7);g.fill()}}],
  ['Stern',g=>{g.beginPath();for(let i=0;i<10;i++){const r=i%2?19:46,a=i*Math.PI/5-Math.PI/2;g.lineTo(50+Math.cos(a)*r,53+Math.sin(a)*r)}g.fill()}],
  ['Blitz',g=>{g.beginPath();for(const p of [[60,4],[20,56],[46,56],[36,96],[80,40],[54,40]])g.lineTo(...p);g.fill()}],
  ['Tatze',g=>{g.beginPath();g.ellipse(50,68,25,20,0,0,7);g.fill();for(const [x,y,r] of [[20,46,-.4],[38,26,-.15],[62,26,.15],[80,46,.4]]){g.beginPath();g.ellipse(x,y,10,14,r,0,7);g.fill()}}],
  ['Zahnrad',g=>{g.save();g.translate(50,50);for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.fillRect(-9,-46,18,18)}g.beginPath();g.arc(0,0,33,0,7);g.arc(0,0,14,0,7,true);g.fill();g.restore()}]];
const fiLies=f=>f&&typeof f==='object'&&typeof f.name==='string'?{name:f.name.replace(/[<>"]/g,'').replace(/\s+/g,' ').trim().slice(0,18)||'Drecksloch Bau',logo:FI_LOGO[f.logo]?f.logo|0:0,farbe:LACKE[f.farbe]?f.farbe|0:3,lack:f.lack?1:0}:null;
const fiHex=f=>'#'+LACKE[f.farbe].toString(16).padStart(6,'0'),fiHell=f=>{const c=LACKE[f.farbe];return(c>>16)*.3+(c>>8&255)*.59+(c&255)*.11>125},fiInk=f=>fiHell(f)?'#1f1a15':'#ffffff';
const fiLogo=(g,f,x,y,s,c)=>{const o=document.createElement('canvas');o.width=o.height=200;const q=o.getContext('2d');q.scale(2,2);q.fillStyle=q.strokeStyle=c;q.lineJoin='round';FI_LOGO[f.logo][1](q);g.drawImage(o,x,y,s,s)};
/* logo: rundes Abzeichen, schild: Logo mit Namen, fahne: Logo auf Firmenfarbe */
const fiBild={};for(const [n,w,hh] of [['logo',256,256],['schild',768,256],['fahne',384,240]]){const c=document.createElement('canvas');c.width=w;c.height=hh;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;fiBild[n]={c,g:c.getContext('2d'),t,m:new THREE.MeshStandardMaterial({map:t,transparent:n!=='fahne',roughness:.6,side:n==='fahne'?THREE.DoubleSide:THREE.FrontSide,polygonOffset:true,polygonOffsetFactor:-2,visible:false})}}
function fiMalen(f){const a=fiHex(f),k=fiInk(f);
  {const {g,t}=fiBild.logo;g.clearRect(0,0,256,256);g.fillStyle=k;g.beginPath();g.arc(128,128,126,0,7);g.fill();g.fillStyle=a;g.beginPath();g.arc(128,128,112,0,7);g.fill();fiLogo(g,f,56,56,144,k);t.needsUpdate=true}
  {const {g,t}=fiBild.schild;g.clearRect(0,0,768,256);g.fillStyle=k;g.beginPath();g.roundRect(2,2,764,252,44);g.fill();g.fillStyle=a;g.beginPath();g.roundRect(14,14,740,228,34);g.fill();fiLogo(g,f,34,40,176,k);g.fillStyle=k;g.textBaseline='middle';g.textAlign='center';let s=170;const w=()=>{g.font=`900 ${s}px "Saira Extra Condensed",Impact,sans-serif`;return g.measureText(f.name.toUpperCase()).width};while(s>70&&w()>500)s-=6;w();g.fillText(f.name.toUpperCase(),480,138,510);t.needsUpdate=true}
  {const {g,t}=fiBild.fahne;g.fillStyle=a;g.fillRect(0,0,384,240);fiLogo(g,f,102,30,180,k);t.needsUpdate=true}}

/* ---- Aufkleber auf den Maschinen: sucht auf beiden Seiten die größte glatte Blechfläche ---- */
const KLEB=[up,dz.root,bb,bed,wz.root,hf.root,rlHw],klebOrt={},klebV=new THREE.Vector3(),klebW=new THREE.Vector3(),klebB=new THREE.Box3();
function klebSuchen(T,klein){T.updateMatrixWorld(true);const l=[],B=new THREE.Box3(),inv=new THREE.Matrix4().copy(T.matrixWorld).invert(),m4=new THREE.Matrix4(),rein=g=>{for(const c of g.children){if(!c.visible||BEWEGT.has(c)||c.userData.einzeln)continue;if(c.isMesh&&!c.isInstancedMesh){l.push(c);if(!c.geometry.boundingBox)c.geometry.computeBoundingBox();B.union(klebB.copy(c.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv,c.matrixWorld)))}rein(c)}};rein(T);if(!l.length)return[];
  const st=klein?.045:.16,tol=klein?.06:.03,sch=klein?1:3,nx=Math.min(70,Math.ceil((B.max.x-B.min.x)/st)),ny=Math.min(34,Math.ceil((B.max.y-B.min.y)/st)),sk=T.getWorldScale(klebW).x,orte=[];
  for(const s of [1,-1]){const D=new Float32Array(nx*ny).fill(-99),z0=(s>0?B.max.z:-B.min.z)+.5;klebW.set(0,0,-s).transformDirection(T.matrixWorld);const dir=klebW.clone();
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){klebV.set(B.min.x+(i+.5)*st,B.min.y+(j+.5)*st,s*z0).applyMatrix4(T.matrixWorld);schR.set(klebV,dir);schR.far=(z0+.2)*sk;const e=schR.intersectObjects(l,false)[0];if(!e||e.object.schild||e.object.material===M.gl||e.object.material.transparent||!e.face||klebV.copy(e.face.normal).transformDirection(e.object.matrixWorld).dot(dir)>(klein?-.8:-.97))continue;D[j*nx+i]=z0-e.distance/sk}
    let best=null;for(const w of klein?[.34,.28,.23,.18]:[2.1,1.7,1.35,1.05,.8,.6]){const a=Math.ceil(w/st),b=Math.ceil(w/sch/st);let g=-1e9;for(let j=0;j+b<=ny;j++)for(let i=0;i+a<=nx;i++){let lo=99,hi=-99;for(let v=0;v<b&&hi-lo<tol;v++)for(let u=0;u<a;u++){const d=D[(j+v)*nx+i+u];if(d<lo)lo=d;if(d>hi)hi=d}if(hi-lo>=tol||lo<-50)continue;const n=hi*3+(j+b/2)*st*.4-Math.abs((i+a/2)/nx-.45);if(n>g){g=n;best=[B.min.x+(i+a/2)*st,B.min.y+(j+b/2)*st,s*(hi+.012),s>0?0:Math.PI,w*.94]}}if(best)break}
    if(best)orte.push(best)}return orte}
/* Läuft am Ende von zeig(), die Maschine liegt dann in Einzelteilen da */
function firmaKleben(i,m){const T=KLEB[i];if(!T)return;for(const o of T.children.filter(q=>q.firma))T.remove(o);if(!S.firma)return;for(const [x,y,z,ry,w] of klebOrt[i+m.id]||(klebOrt[i+m.id]=klebSuchen(T,i===2))){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,i===2?w:w/3),i===2?fiBild.logo.m:fiBild.schild.m);o.position.set(x,y,z);o.rotation.y=ry;o.schild=[w,w/3];o.sitzt=o.firma=true;o.malen=()=>{};T.add(o)}}

/* ---- Schilder am Tor und am Büro, Fahnen ---- */
const fiG=new THREE.Group();scene.add(fiG);{const pl=(w,hh,m,x,y,z,ry=0,p=fiG)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),m);o.position.set(x,y,z);o.rotation.y=ry;p.add(o)};for(const x of [-6.6,6.6]){pl(1.9,1.9,fiBild.logo.m,x,8.1,-23.8);pl(1.9,1.9,fiBild.logo.m,x,8.1,-24.4,Math.PI)}pl(4.6,1.53,fiBild.schild.m,-1.35,9,-40.5,0,HOFT.buero.g);pl(1.5,1.5,fiBild.logo.m,-13,7.1,-39.15,0,HOFT.werk.g);fest(fiG)}
const fiFahne=bhFahnen.map(t=>t.material);
let fiAlt='';
/* Firma anzeigen. Nur beim ersten Mal und beim Umlackieren müssen die Maschinen in Einzelteile */
function firmaAn(){const f=S.firma=fiLies(S.firma),k=JSON.stringify(f);if(k===fiAlt)return;const war=fiAlt?JSON.parse(fiAlt):null;fiAlt=k;for(const n in fiBild)fiBild[n].m.visible=!!f;
  if(f)fiMalen(f);BHSCHILD.tor.neu(f?f.name.toUpperCase():'DRECKSLOCH BAU',f?(f.farbe===12?'#f1eee6':fiHex(f)):'#ffb700');BH.gelb.color.setHex(f?LACKE[f.farbe]:0xffb700);BHSCHILD.werk.neu('WERKSTATT',f?fiInk(f):'#1f1a15');bhFahnen.forEach((t,i)=>t.material=f&&i<2?fiBild.fahne.m:fiFahne[i]);
  if(!f!==!war||(f&&f.lack?f.farbe:0)!==(war&&war.lack?war.farbe:0)){for(let i=0;i<V.length;i++){roh(i);zeig(i,V[i].m);bak(i)}if(playing)bildchen()}}
if(document.fonts)document.fonts.load('900 88px "Saira Extra Condensed"').then(()=>{if(S.firma)fiMalen(S.firma)}).catch(()=>{});

/* ---- Seite „Firma“ im Pausenmenü: oben die Firma, darunter die Bauprojekte aller Welten ---- */
let fiEnt=null;
function firmaMalen(){const z=$('firmaSeite');if(!z)return;const gast=NET.gast,f=fiEnt||S.firma,wer=S.firma;let t='';
  if(!f)t+='<div class="row"><span><b>Eigene Firma</b><small>Such dir Name, Logo und Farbe aus. Dann steht dein Schild auf Maschinen, Tor, Bauhof und Helm</small></span>'+(gast?'':'<button class="go" data-f="neu">Firma gründen</button>')+'</div>';
  else if(!fiEnt)t+='<div class="row"><canvas id="fiSchild" width="768" height="256" aria-label="Firmenschild"></canvas>'+(gast?'':'<button data-f="neu">Ändern</button>')+'</div>';
  else t+=`<canvas id="fiSchild" width="768" height="256" aria-label="Vorschau vom Firmenschild"></canvas><label class="feld">Firmenname<input id="fiName" maxlength="18" autocomplete="off" value="${f.name.replace(/&/g,'&amp;')}"></label><div class="fz"><span>Logo</span><div class="wahl" id="fiLogos">${FI_LOGO.map(([n],i)=>`<button data-fl="${i}" aria-pressed="${i===f.logo}" aria-label="${n}" title="${n}"><canvas width="96" height="96"></canvas></button>`).join('')}</div></div><div class="fz"><span>Farbe</span><div class="farben">${LACKE.map((c,i)=>c===null||!lackFrei(i)?'':`<button data-ff="${i}" aria-pressed="${i===f.farbe}" aria-label="Farbe ${i}" style="background:#${c.toString(16).padStart(6,'0')}"></button>`).join('')}</div></div>
    <div class="row"><span><b>Maschinen in Firmenfarbe</b><small>Wer beim Händler eigenen Lack bekommen hat, behält ihn</small></span><button data-f="lack" aria-pressed="${!!f.lack}">${f.lack?'An':'Aus'}</button></div><div class="knopfreihe"><button class="go" data-f="ok">${wer?'So bleibt es':'Firma gründen'}</button><button data-f="ab">Doch nicht</button>${wer?'<button data-f="weg">Firma auflösen</button>':''}</div>`;
  if(!fiEnt)t+=firmaListen();z.innerHTML=t;fiSchau();for(const b of z.querySelectorAll('[data-fl]'))fiLogo(b.firstElementChild.getContext('2d'),{logo:+b.dataset.fl},8,8,80,getComputedStyle(b).color)}
function fiSchau(){const c=$('fiSchild'),f=fiEnt||S.firma;if(!c||!f)return;fiMalen(fiLies(f));c.getContext('2d').clearRect(0,0,768,256);c.getContext('2d').drawImage(fiBild.schild.c,0,0)}
/* Was sonst noch auf die Seite gehört: projekt.js, mitarbeiter.js und hof.js hängen sich hier an */
const FI_TEILE=[],firmaListen=()=>FI_TEILE.map(f=>f()).join(''),FI_TU={};
$('firmaSeite').addEventListener('input',e=>{if(e.target.id==='fiName'){fiEnt.name=e.target.value.replace(/[<>"]/g,'');fiSchau()}});
$('firmaSeite').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(d.tu&&FI_TU[d.tu])return FI_TU[d.tu](b);
  if(d.fl)fiEnt.logo=+d.fl;else if(d.ff)fiEnt.farbe=+d.ff;else if(d.f==='neu')fiEnt={name:'',logo:0,farbe:3,lack:0,...S.firma};else if(d.f==='lack')fiEnt.lack=fiEnt.lack?0:1;
  else if(d.f==='ab'){fiEnt=null;if(S.firma)fiMalen(S.firma)}
  else if(d.f==='weg'){if(b.textContent!=='Echt jetzt?'){b.textContent='Echt jetzt?';return}fiEnt=null;S.firma=null;return ladeDann(()=>{firmaAn();firmaMalen();save()})}
  else if(d.f==='ok'){const neu=!S.firma;S.firma=fiLies(fiEnt);fiEnt=null;return ladeDann(()=>{firmaAn();firmaMalen();save();toast(neu?S.firma.name+' ist gegründet!':'Neues Schild hängt',2.4);beep([523,659,784],.1)})}
  if(d.fl||d.ff||d.f)firmaMalen()};
