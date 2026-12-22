/* ---------- Haendler: Fahrzeuge ansehen, kaufen, hinstellen, verkaufen ---------- */
const PLATZ=['Bagger','Raupen','Bikes','Laster','Walzen','Holzfäller','Radlader','Schaufelräder'];
const ladL=i=>i===7?SRM:MODELLE[i],ladM=i=>i===7?srb.da?srb.m:null:V[i].m,ladLack=(i,m)=>i===7?0:lackNr(i,m); // Kategorie 7 sind die Schaufelradbagger
const lad={art:0,wahl:null,auf:false,dreh:-.65,zug:null,r:null,fotos:{},sicher:false,tot:false,b:0,hh:0};
const wertung=(m,i)=>{const f=n=>(n>1.001?'+':n<.999?'−':'±')+Math.abs(Math.round((n-1)*100))+' %';
  const matsch=['Matsch',m.bog<.7?'super':m.bog<.95?'gut':m.bog>1?'mies':'normal',1.25-m.bog*.75];
  if(i===7)return[['Frisst',m.cap+' m³/s',m.cap/170],['Rad',de(7*m.g)+' m hoch',m.g/1.7],['Reichweite',Math.round(20.5*m.g)+' m',m.g/1.7],['Höhe',Math.round(16*m.g)+' m',m.g/1.7]];
  return i===0?[['Schafft Erz bis',erzBis(m),kraftVon(m)/2.9],['Löffel',de(cap()/ex.m.cap*m.cap)+' m³',m.cap/2.5],['Hydraulik',f(m.hyd),m.hyd/1.6],['Tempo',f(m.fahr),m.fahr/1.4],matsch]:
    i===1?[['Schubkraft',f(m.cap),m.cap/2.8],['Schild',de(3.9*m.g)+' m',m.g/1.25],['Tempo',f(m.fahr),m.fahr/1.4],matsch]:
    i===2?[['Antritt',f(m.cap),m.cap/1.8],['Spitze',Math.round(19*3.6*m.fahr)+' km/h',m.fahr/1.32],['Flips',f(m.flip),m.flip/1.4],matsch]:
    i===3?[['Ladung',m.cap+' m³',m.cap/24],['Tempo',f(m.fahr),m.fahr/1.5],['Steigung',m.steig?'super':'normal',m.steig?1:.6],matsch]:
    i===6?[['Schaufel',de(3*m.cap)+' m³',m.cap/2.7],['Tempo',f(m.fahr),m.fahr/1.3],['Größe',de(3.2*m.g)+' m',m.g/1.3],matsch]:
    i===5?[['Säge',f(m.hyd),m.hyd/2.1],['Reichweite',de((HL1+HL2)*m.g)+' m',m.g/1.2],['Tempo',f(m.fahr),m.fahr/1.5],matsch]:
    [['Druck',f(m.cap),m.cap/3],['Breite',de(2.4*m.g)+' m',m.g/1.22],['Tempo',f(m.fahr),m.fahr/1.6],matsch]};

/* Eigene kleine Buehne mit Drehteller. Das Modell ist eine Kopie, die Maschine im Spiel bleibt, wie sie ist */
/* Kleine Halle nur zum Spiegeln, sonst sind Chrom und Gold im Laden schwarz */
let LAD_UMGEBUNG=null;function ladUmgebung(r){const s=new THREE.Scene(),f=(c,w,hh,d,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));o.position.set(x,y,z);s.add(o)};f(0x8d8a86,20,12,20,0,4,0);f(0x5a5148,19,.2,19,0,-1.8,0);for(const x of [-5,0,5])f(0xffffff,2,.2,15,x,9,0);f(0xfff2dc,.2,5,12,9.5,4,0);f(0xdcecff,12,5,.2,0,4,-9.5);const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,.03,.1,60).texture;p.dispose();return t}
function buehne(){if(lad.r||lad.tot)return;try{lad.r=new THREE.WebGLRenderer({canvas:$('lBild'),antialias:true,alpha:true})}catch(e){lad.tot=true;$('lBild').hidden=true;return}
  lad.r.toneMapping=THREE.ACESFilmicToneMapping;lad.r.toneMappingExposure=1.1;lad.r.shadowMap.enabled=true;lad.sc=new THREE.Scene();lad.cam=new THREE.PerspectiveCamera(32,1.6,.1,100);lad.sc.environment=LAD_UMGEBUNG=ladUmgebung(lad.r);
  lad.sc.add(new THREE.HemisphereLight(0xdfeeff,0xb08a60,1.25));const l=new THREE.DirectionalLight(0xfff0d8,3);l.position.set(6,11,8);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.05;Object.assign(l.shadow.camera,{left:-9,right:9,top:9,bottom:-9});lad.sc.add(l);lad.licht=l;
  lad.teller=new THREE.Mesh(new THREE.CylinderGeometry(1,1.03,.04,64),mat(0xcdbfa9,{roughness:.9}));lad.teller.receiveShadow=true;lad.sc.add(lad.teller)}
function kopie(i,m){const v=V[i],r=v.root,teile=[up.rotation,bm.rotation,stick.rotation,bucket.rotation,arm.rotation,bed.rotation,kr.rotation,sa1.rotation,sa2.rotation,kf.rotation,rlLa.rotation,rlSch.rotation,rlVw.rotation,rlHw.rotation],alt=teile.map(q=>[q.y,q.z]),f=[fill.visible,kp.fill.visible],p=r.position.clone(),q=r.rotation.clone(),bs=bk.scale.clone();
  const pv=pflug.visible;pflug.visible=false;roh(i);zeig(i,m);r.position.set(0,0,0);r.rotation.set(0,0,0);if(i===0){up.rotation.y=0;bm.rotation.z=.95;stick.rotation.z=-2.05;bucket.rotation.z=-1.3;bk.scale.setScalar(1)}arm.rotation.z=.04;bed.rotation.z=0;if(i===6){rlLa.rotation.z=-.15;rlSch.rotation.z=-.3;rlVw.rotation.y=rlHw.rotation.y=0}if(i===5){kr.rotation.y=0;sa1.rotation.z=1;sa2.rotation.z=-1.7;kf.rotation.z=.7}fill.visible=kp.fill.visible=false;r.updateMatrixWorld(true);for(const k of pistons)k();BUND[i]=buendeln(r);
  const g=new THREE.Group();g.add(r.clone());g.children[0].visible=true;/* welches bewegliche Teil zu welchem gehört, für Kopien, die sich rühren (geistPose) */{const o=[],c=[];r.traverse(q=>o.push(q));g.children[0].traverse(q=>c.push(q));g.paar=new Map();o.forEach((q,n)=>{if(BEWEGT.has(q))g.paar.set(q,c[n])})}for(const k of KOLBEN[i]){const c=new THREE.Mesh(k.geometry,k.material);c.castShadow=true;c.position.copy(k.position);c.quaternion.copy(k.quaternion);c.scale.copy(k.scale);g.add(c)}
  teile.forEach((t,n)=>{t.y=alt[n][0];t.z=alt[n][1]});fill.visible=f[0];kp.fill.visible=f[1];bk.scale.copy(bs);r.position.copy(p);r.rotation.copy(q);roh(i);zeig(i,v.m);bak(i);pflug.visible=pv;r.updateMatrixWorld(true);for(const k of pistons)k();return g}
function aufTeller(i,m){if(lad.dreher)lad.sc.remove(lad.dreher);const k=i===7?srKopie(m):kopie(i,m),d=lad.dreher=new THREE.Group();k.position.x=[-1.2,-.4,0,-.3,0,-1,-.8,-2][i]*m.g;d.add(k);lad.sc.add(d);const t=[5.2,3.8,1.4,5,3.6,5,5.4,14][i]*m.g;lad.teller.scale.set(t,1,t);{const f=i===7?m.g*2.6:Math.max(1,m.g/1.2),c=lad.licht.shadow.camera,q=9*f;Object.assign(c,{left:-q,right:q,top:q,bottom:-q,far:i===7?160:60});c.updateProjectionMatrix();lad.licht.position.set(6,11,8).multiplyScalar(f)}lad.teller.position.y=-.03}
function knips(i,m,w,hh,dreh){const k=m.g,d=[17.5,13,5.2,17,12.5,16.5,18,64][i]*k*Math.max(1,1.5/(w/hh)),y=[2.1,1.6,.95,1.7,1.8,2.2,2,6.5][i]*k;lad.cam.far=i===7?400:100;lad.cam.aspect=w/hh;lad.cam.updateProjectionMatrix();lad.cam.position.set(0,y+d*.3,d);lad.cam.lookAt(0,y,0);lad.dreher.rotation.y=dreh;lad.r.render(lad.sc,lad.cam)}
const fotoKey=(i,m)=>i+m.id+'-'+ladLack(i,m)+(i<7&&S.tun&&S.tun[lackKey(i,m)]||[]).join('');
function fotos(i){buehne();if(lad.tot)return;lad.r.setPixelRatio(1);for(const m of ladL(i)){const k=fotoKey(i,m);if(lad.fotos[k])continue;lad.r.setSize(264,160,false);aufTeller(i,m);knips(i,m,264,160,-.65);lad.fotos[k]=$('lBild').toDataURL()}lad.b=0}
/* Kleine Bilder fuer die Maschinenauswahl, immer vom Modell, das gerade dasteht */
let bildT=0;
/* einzeln: nur ein neues Bild pro Aufruf, der Rest kommt kurz danach. Sonst hängt das Spiel direkt nach dem Laden */
function bildchen(einzeln){if(einzeln===undefined&&!playing)einzeln=true;clearTimeout(bildT);buehne();if(lad.tot)return;let n=0;document.querySelectorAll('#cars button').forEach((b,i)=>{const m=V[i].m,k='k'+fotoKey(i,m);if(b.dataset.bild===k)return;if(einzeln&&!lad.fotos[k]&&n++)return;
  if(!lad.fotos[k]){lad.r.setPixelRatio(1);lad.r.setSize(168,108,false);aufTeller(i,m);lad.teller.visible=false;knips(i,m,168,108,-.5);lad.fotos[k]=$('lBild').toDataURL();lad.teller.visible=true;lad.b=0}
  b.dataset.bild=k;b.innerHTML=`<img alt="" src="${lad.fotos[k]}">`});if(n>1)bildT=setTimeout(()=>bildchen(true),180)}
function ladenBild(dt){if(!lad.auf||!lad.r)return;const c=$('lBild'),w=c.clientWidth,hh=c.clientHeight;if(!w)return;if(lad.b!==w||lad.hh!==hh){lad.b=w;lad.hh=hh;lad.r.setPixelRatio(Math.min(devicePixelRatio,2));lad.r.setSize(w,hh,false)}
  if(lad.zug===null&&!calm)lad.dreh+=dt*.45;knips(lad.art,lad.wahl,w,hh,lad.dreh)}

/* Farbe ansehen kostet nichts: lad.lack ist nur die Vorschau, erst Lackieren schreibt sie fest */
function lackZu(){if(lad.tun){lad.tun=null;tunTeller()}if(lad.lack!=null){lad.lack=null;lackAn(lad.art,lad.wahl)}}
function lackSehen(j){lad.lack=j;if(!lad.wahl.id&&!lad.wahl.mat!==!j&&lad.r){const s=S.lack;S.lack={...s,[lackKey(lad.art,lad.wahl)]:j};aufTeller(lad.art,lad.wahl);S.lack=s;if(j)lad.wahl.mat=SERIENLACK[lad.art]}lackAn(lad.art,lad.wahl,j);ladenMalen()}
function lackKaufen(){const i=lad.art,m=lad.wahl,j=lad.lack;if(j==null||j===lackNr(i,m)||!lackFrei(j)||!hat(m)||S.cash<preis(LACK_PREIS))return;S.cash-=preis(LACK_PREIS);S.lack={...S.lack,[lackKey(i,m)]:j};lad.lack=null;if(V[i].m===m)nimm(i,m.id);fotos(i);bildchen();lad.b=0;aufTeller(i,m);beep([520,660,780,1040],.07);rausch(2600,1500,.5,.25);toast(j?'Frisch lackiert!':'Wieder wie ab Werk')}
function waehl(m){lackZu();lad.wahl=m;lad.sicher=false;if(lad.r)aufTeller(lad.art,m);ladenMalen()}
function ladenMalen(){const i=lad.art,m=lad.wahl,da=ladM(i)===m&&hat(m),mein=hat(m),fehlt=preis(m.preis)-S.cash,x=$('lListe').scrollLeft;$('lCash').textContent=kasse();
  $('lArt').innerHTML=PLATZ.map((p,n)=>`<button data-a="${n}" aria-pressed="${n===i}">${p}</button>`).join('');
  $('lInfo').innerHTML=`<h3>${m.marke} <span>${m.name}</span></h3><p>${m.text}</p>`+wertung(m,i).map(([a,b,c])=>`<div class="lw"><span>${a}</span><i><u style="width:${clamp(c,.06,1)*100}%"></u></i><b>${b}</b></div>`).join('')+
    (i!==7&&lackGeht(i,m)?`<div class="lw lack"><span>Lack</span><div class="farben">${LACKE.map((c,j)=>`<button data-l="${j}" ${lackFrei(j)?'':`class="zu" title="Baggerpass Stufe ${passWo(PASS_LACK[j][0])}"`} aria-pressed="${j===(lad.lack??lackNr(i,m))}" aria-label="${j?'Farbe '+j:'Ab Werk'}" style="background:#${(c??m.lack??0xffb700).toString(16).padStart(6,'0')}">${j?'':'×'}</button>`).join('')}</div></div>`:'')+
    tunHtml(i,m)+`<div class="lk">${da?'<button disabled>Steht auf der Baustelle</button>':mein?'<button class="go" data-tu="nimm">Hinstellen</button>':m.pass?`<button disabled>Baggerpass Stufe ${passWo(m.pass)}</button>`:`<button class="go" data-tu="kauf" ${fehlt>0?'disabled':''}>${fehlt>0?'Dir fehlen '+eur(Math.ceil(fehlt)):'Kaufen für '+eur(preis(m.preis))}</button>`}${mein&&i!==7&&lad.lack!=null&&lad.lack!==lackNr(i,m)?`<button class="go" data-tu="lack" ${NET.gast||!lackFrei(lad.lack)||S.cash<preis(LACK_PREIS)?'disabled':''}>${NET.gast?'Lackieren darf der Gastgeber':!lackFrei(lad.lack)?'Lack: Baggerpass Stufe '+passWo(PASS_LACK[lad.lack][0]):'Lackieren'+(frei()?'':', '+eur(preis(LACK_PREIS)))}</button>`:''}${tunKnopf(i,m)}${mein&&m.id&&!m.pass&&!frei()&&(i===7||!pkMehr(i,m))?`<button data-tu="weg">${lad.sicher?'Echt jetzt?':'Verkaufen, '+eur(preis(rueck(m))/2)}</button>`:''}${pkKnoepfe(i,m)}</div>`;
  $('lListe').innerHTML=ladL(i).map((q,n)=>`<button data-m="${n}" aria-pressed="${q===m}">${lad.fotos[fotoKey(i,q)]?`<img alt="" src="${lad.fotos[fotoKey(i,q)]}">`:''}<b>${q.marke}</b><small>${ladM(i)===q&&hat(q)?'Im Einsatz':hat(q)?'Gehört dir':q.pass?'Pass, Stufe '+passWo(q.pass):eur(preis(q.preis))}</small></button>`).join('');$('lListe').scrollLeft=x}
function ladenArt(i){lad.art=i;fotos(i);waehl(i===7?srb.m:V[i].m);$('lListe').scrollLeft=0}
function ladenAuf(an){if(an&&!lad.auf){lad.auf=true;ladenArt(cur)}else if(!an&&lad.auf){lackZu();lad.auf=false}}
function hinstellen(m){const i=lad.art;if(i===7){panel(null);return srHin(m)}const war=V[i].g;nimm(i,m.id);if(m.g>1.35&&war<=1.35&&V[i].z<YARD+4&&!NET.gast){const v=V[i],p=HOME()[i];v.x=p[0];v.z=p[1];v.yaw=p[2];v.v=v.w=0;v.gy=undefined;v.y=hAt(v.x,v.z)+.2;toast(m.name+' steht vor dem Bauhof')} // zu dick für den Hof
  ex.load=Math.min(ex.load,cap());go(lad.art)}
$('bLaden').onclick=()=>panel($('laden').hidden?'laden':null);$('ladenX').onclick=()=>panel(null);
$('lArt').onclick=e=>{const b=e.target.closest('[data-a]');if(b)ladenArt(+b.dataset.a)};
$('lListe').onclick=e=>{const b=e.target.closest('[data-m]');if(b)waehl(ladL(lad.art)[+b.dataset.m])};
$('lInfo').onclick=e=>{const f=e.target.closest('[data-l]');if(f){lackSehen(+f.dataset.l);return document.querySelector(`#lInfo [data-l="${f.dataset.l}"]`)?.focus()}const u=e.target.closest('[data-tn]');if(u){tunSehen(...u.dataset.tn.split(',').map(Number));return document.querySelector(`#lInfo [data-tn="${u.dataset.tn}"]`)?.focus()}if(e.target.closest('summary')){lad.tunAuf=!e.target.closest('details').open;return}const b=e.target.closest('[data-tu]');if(!b||b.disabled)return;const m=lad.wahl,t=b.dataset.tu;
  if(t==='kauf'){if(hat(m)||m.pass||S.cash<preis(m.preis))return;S.cash-=preis(m.preis);S.kauf.push(m.id);(S.bez=S.bez||{})[m.id]=m.preis;hinstellen(m);beep([440,550,660,880,1100]);toast(m.marke+' ist da!')}
  else if(t==='dazu'||t==='noch'||t==='wegx')pkTu(t,lad.art,m);
  else if(t==='lack')lackKaufen();
  else if(t==='tun')tunKaufen();
  else if(t==='nimm'){hinstellen(m);beep([440,660])}
  else{if(!m.id||!hat(m))return;if(!lad.sicher){lad.sicher=true;return ladenMalen()}lad.sicher=false;S.kauf=S.kauf.filter(q=>q!==m.id);if(lad.art<7)for(const p of PARK.filter(p=>p.i===lad.art&&p.id===m.id))pkWeg(p);S.cash+=preis(rueck(m))/2;if(S.bez)delete S.bez[m.id];if(lad.art===7){if(srb.m===m){if(smIch===srb)smAb(true);S.srad='';srb.stand();if(map!==8){srb.da=false;if(W.sm)delete W.sm.rad}}}else if(V[lad.art].m===m)hinstellen(MODELLE[lad.art][0]);beep([660,440])}
  hud(true);save();ladenMalen()};
{const c=$('lBild');c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);lad.zug=e.clientX});c.addEventListener('pointermove',e=>{if(lad.zug===null)return;lad.dreh+=(e.clientX-lad.zug)*.01;lad.zug=e.clientX});for(const t of ['pointerup','pointercancel'])c.addEventListener(t,()=>{lad.zug=null})}
