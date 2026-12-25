/* ---------- Haendler: Fahrzeuge ansehen, kaufen, liefern lassen, verkaufen (Lieferung und Sondermaschinen: abholung.js) ---------- */
const PLATZ=['Bagger','Raupen','Bikes','Laster','Walzen','Holzfäller','Radlader','Schaufelräder','Abriss','Helfer'];
const ladL=i=>i>7?SPEZ[i-8]:i===7?SRM:MODELLE[i],ladLack=(i,m)=>i>6?0:lackNr(i,m); // 7 sind die Schaufelradbagger, ab 8 die Sondermaschinen (SPEZ in abholung.js)
const lad={art:0,wahl:null,auf:false,dreh:-.65,zug:null,r:null,fotos:{},sicher:false,tot:false,b:0,hh:0};
const wertung=(m,i)=>{const f=n=>(n>1.001?'+':n<.999?'−':'±')+Math.abs(Math.round((n-1)*100))+' %';
  const matsch=['Matsch',m.bog<.7?'super':m.bog<.95?'gut':m.bog>1?'mies':'normal',1.25-m.bog*.75];
  if(i>7)return m.w();if(i===7)return[['Frisst',m.cap+' m³/s',m.cap/170],['Rad',de(7*m.g)+' m hoch',m.g/1.7],['Reichweite',Math.round(20.5*m.g)+' m',m.g/1.7],['Höhe',Math.round(16*m.g)+' m',m.g/1.7]];
  return i===0?[['Erz bis',erzBis(m),kraftVon(m)/2.9],['Löffel',de(cap()/ex.m.cap*m.cap)+' m³',m.cap/2.5],['Hydraulik',f(m.hyd),m.hyd/1.6],['Tempo',f(m.fahr),m.fahr/1.4],matsch]:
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
  lad.sc.add(new THREE.HemisphereLight(0xdfeeff,0xb08a60,1.25));const l=new THREE.DirectionalLight(0xfff0d8,3);l.position.set(6,11,8);l.castShadow=true;l.shadow.mapSize.setScalar(isTouch?512:1024);l.shadow.normalBias=.05;Object.assign(l.shadow.camera,{left:-9,right:9,top:9,bottom:-9});lad.sc.add(l);lad.licht=l;
  lad.teller=new THREE.Mesh(new THREE.CylinderGeometry(1,1.03,.04,64),mat(0xcdbfa9,{roughness:.9}));lad.teller.receiveShadow=true;lad.sc.add(lad.teller)}
function kopie(i,m){const v=V[i],r=v.root,teile=[up.rotation,bm.rotation,stick.rotation,bucket.rotation,arm.rotation,bed.rotation,kr.rotation,sa1.rotation,sa2.rotation,kf.rotation,rlLa.rotation,rlSch.rotation,rlVw.rotation,rlHw.rotation],alt=teile.map(q=>[q.y,q.z]),f=[fill.visible,kp.fill.visible],p=r.position.clone(),q=r.rotation.clone(),bs=bk.scale.clone();
  const pv=pflug.visible;pflug.visible=false;roh(i);zeig(i,m);r.position.set(0,0,0);r.rotation.set(0,0,0);if(i===0){up.rotation.y=0;bm.rotation.z=.95;stick.rotation.z=-2.05;bucket.rotation.z=-1.3;bk.scale.setScalar(1)}arm.rotation.z=.04;bed.rotation.z=0;if(i===6){rlLa.rotation.z=-.15;rlSch.rotation.z=-.3;rlVw.rotation.y=rlHw.rotation.y=0}if(i===5){kr.rotation.y=0;sa1.rotation.z=1;sa2.rotation.z=-1.7;kf.rotation.z=.7}fill.visible=kp.fill.visible=false;r.updateMatrixWorld(true);for(const k of pistons)k();BUND[i]=buendeln(r);
  const g=new THREE.Group();g.add(r.clone());g.children[0].visible=true;g.eigen=BUND[i].neu.map(o=>o.geometry);/* welches bewegliche Teil zu welchem gehört, für Kopien, die sich rühren (geistPose) */{const o=[],c=[];r.traverse(q=>o.push(q));g.children[0].traverse(q=>c.push(q));g.paar=new Map();o.forEach((q,n)=>{if(BEWEGT.has(q))g.paar.set(q,c[n]);if(q.grob){c[n].grob=q.grob;c[n].onBeforeRender=q.onBeforeRender;c[n].onAfterRender=q.onAfterRender}})}for(const k of KOLBEN[i]){const c=new THREE.Mesh(k.geometry,k.material);c.castShadow=true;c.position.copy(k.position);c.quaternion.copy(k.quaternion);c.scale.copy(k.scale);g.add(c)}
  teile.forEach((t,n)=>{t.y=alt[n][0];t.z=alt[n][1]});fill.visible=f[0];kp.fill.visible=f[1];bk.scale.copy(bs);r.position.copy(p);r.rotation.copy(q);roh(i);zeig(i,v.m);bak(i);pflug.visible=pv;r.updateMatrixWorld(true);for(const k of pistons)k();return g}
/* Merged Teile einer Kopie gehören nur ihr: wieder freigeben, sonst läuft der Grafikspeicher voll */
const kopieWeg=g=>{if(g&&g.eigen){for(const q of g.eigen)q.dispose();g.eigen=null}};
const ladKopie=(i,m)=>i===7?srKopie(m):i>7?spKopie(m):kopie(i,m),ladMass=(i,m)=>i>7?m.cam:[[17.5,13,5.2,17,12.5,16.5,18,64][i]*m.g,[2.1,1.6,.95,1.7,1.8,2.2,2,6.5][i]*m.g,[-1.2,-.4,0,-.3,0,-1,-.8,-2][i]*m.g,[5.2,3.8,1.4,5,3.6,5,5.4,14][i]*m.g,i===7?m.g*2.6:Math.max(1,m.g/1.2)]; // Abstand, Höhe, Versatz, Teller, Schatten
function tellerMass(i,m){const [,,,t,f]=ladMass(i,m),c=lad.licht.shadow.camera,q=9*f;lad.teller.scale.set(t,1,t);Object.assign(c,{left:-q,right:q,top:q,bottom:-q,far:Math.max(60,f*62)});c.updateProjectionMatrix();lad.licht.position.set(6,11,8).multiplyScalar(f);lad.teller.position.y=-.03}
function aufTeller(i,m){if(lad.dreher){lad.sc.remove(lad.dreher);kopieWeg(lad.dreher.kopie)}const k=ladKopie(i,m),d=lad.dreher=new THREE.Group();d.kopie=k;k.position.x=ladMass(i,m)[2];d.add(k);lad.sc.add(d);tellerMass(i,m)}
function knips(i,m,w,hh,dreh){const [d0,y]=ladMass(i,m),d=d0*Math.max(1,1.5/(w/hh));lad.cam.far=d>50?400:100;lad.cam.aspect=w/hh;lad.cam.updateProjectionMatrix();lad.cam.position.set(0,y+d*.3,d);lad.cam.lookAt(0,y,0);lad.dreher.rotation.y=dreh;lad.r.render(lad.sc,lad.cam)}
const fotoKey=(i,m)=>i+m.id+'-'+ladLack(i,m)+(i<7&&S.tun&&S.tun[lackKey(i,m)]||[]).join('');
/* Ein Foto machen, ohne die Bühne zu stören: Das Modell dort bleibt stehen und ist danach wieder dran */
function fotoMach(i,m,k,w,hh,dreh,teller){const alt=lad.dreher;if(alt)lad.sc.remove(alt);lad.dreher=null;lad.r.setPixelRatio(1);lad.r.setSize(w,hh,false);aufTeller(i,m);lad.teller.visible=teller;knips(i,m,w,hh,dreh);lad.fotos[k]=$('lBild').toDataURL();lad.teller.visible=true;lad.sc.remove(lad.dreher);kopieWeg(lad.dreher.kopie);lad.dreher=alt;if(alt){lad.sc.add(alt);tellerMass(lad.art,lad.wahl)}lad.b=0;if(lad.auf&&alt)ladenBild(0)}
/* Fotos nacheinander, eins je Bild, damit der Händler sofort aufgeht. Erst die Liste, dann je Art eins für die Leiste */
let fotoT=0;function fotos(i){buehne();clearTimeout(fotoT);if(lad.tot)return;const weiter=()=>{if(!lad.auf)return;let j=lad.art,m=ladL(j).find(m=>!lad.fotos[fotoKey(j,m)]);if(!m){j=PLATZ.findIndex((_,n)=>!lad.fotos[fotoKey(n,ladL(n)[0])]);if(j<0)return;m=ladL(j)[0]}const k=fotoKey(j,m);fotoMach(j,m,k,264,160,-.65,true);document.querySelectorAll(`#laden img[data-f="${CSS.escape(k)}"]`).forEach(o=>{o.src=lad.fotos[k];o.className=''});fotoT=setTimeout(weiter,24)};fotoT=setTimeout(weiter,30)}
const fotoImg=k=>lad.fotos[k]?`<img alt="" src="${lad.fotos[k]}">`:`<img alt="" class="leer" data-f="${k}">`;
/* Kleine Bilder fuer die Maschinenauswahl, immer vom Modell, das gerade dasteht */
let bildT=0;const bildKlein=(i,m)=>{buehne();const k='k'+fotoKey(i,m);if(!lad.tot&&!lad.fotos[k])fotoMach(i,m,k,168,108,-.5,false);return lad.fotos[k]};
/* einzeln: nur ein neues Bild pro Aufruf, der Rest kommt kurz danach. Sonst hängt das Spiel direkt nach dem Laden */
function bildchen(einzeln){if(einzeln===undefined&&!playing)einzeln=true;clearTimeout(bildT);buehne();if(lad.tot)return;let n=0;document.querySelectorAll('#cars button').forEach((b,i)=>{const m=V[i].m,k='k'+fotoKey(i,m);if(b.dataset.bild===k)return;if(einzeln&&!lad.fotos[k]&&n++)return;
  b.dataset.bild=k;b.innerHTML=`<img alt="" src="${bildKlein(i,m)}">`});if(n>1)bildT=setTimeout(()=>bildchen(true),180)}
function ladenBild(dt){if(!lad.auf||!lad.r||!lad.dreher)return;const c=$('lBild'),w=c.clientWidth,hh=c.clientHeight;if(!w)return;if(lad.b!==w||lad.hh!==hh){lad.b=w;lad.hh=hh;lad.r.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.6:2));lad.r.setSize(w,hh,false)}
  if(lad.zug===null&&!calm)lad.dreh+=dt*.45;knips(lad.art,lad.wahl,w,hh,lad.dreh)}

/* Farbe ansehen kostet nichts: lad.lack ist nur die Vorschau, erst Lackieren schreibt sie fest */
function lackZu(){if(lad.tun){lad.tun=null;tunTeller()}if(lad.lack!=null){lad.lack=null;lackAn(lad.art,lad.wahl)}}
function lackSehen(j){lad.lack=j;if(!lad.wahl.id&&!lad.wahl.mat!==!j&&lad.r){const s=S.lack;S.lack={...s,[lackKey(lad.art,lad.wahl)]:j};aufTeller(lad.art,lad.wahl);S.lack=s;if(j)lad.wahl.mat=SERIENLACK[lad.art]}lackAn(lad.art,lad.wahl,j);ladenMalen()}
function lackKaufen(){const i=lad.art,m=lad.wahl,j=lad.lack;if(j==null||j===lackNr(i,m)||!lackFrei(j)||!hat(m)||S.cash<preis(LACK_PREIS))return;S.cash-=preis(LACK_PREIS);S.lack={...S.lack,[lackKey(i,m)]:j};lad.lack=null;if(V[i].m===m)nimm(i,m.id);fotos(i);bildchen();lad.b=0;aufTeller(i,m);beep([520,660,780,1040],.07);rausch(2600,1500,.5,.25);toast(j?'Frisch lackiert!':'Wieder wie ab Werk')}
function waehl(m){lackZu();lad.wahl=m;lad.sicher=false;if(lad.r)aufTeller(lad.art,m);ladenMalen()}
/* Was steht unter dem Preis? */
const ladStatus=(i,m)=>{const o=abhObj(i,m);return!ladHat(i,m)?m.pass?'Pass, Stufe '+passWo(m.pass):eur(preis(m.preis)):abhDrin(o)?'Da sitzt du drin':o?'Steht draußen':frei()?'Gehört dir':'In der Halle'};
function ladKnoepfe(i,m){const mein=ladHat(i,m),o=abhObj(i,m),fehlt=preis(m.preis)-S.cash,k=[],b=(w,t,go,aus)=>k.push(`<button ${go?'class="go"':''} data-tu="${w}" ${aus?'disabled':''}>${t}</button>`);
  if(!mein)m.pass?b('','Baggerpass Stufe '+passWo(m.pass),0,1):b('kauf',fehlt>0?'Dir fehlen '+eur(Math.ceil(fehlt)):'Kaufen für '+eur(preis(m.preis)),1,fehlt>0);
  else if(abhDrin(o))b('','Da sitzt du gerade drin',0,1);
  else if(o){hart()?b('','Steht draußen',0,1):b(direkt()?'rein':'hin',direkt()?'Einsteigen':'Hinfahren',1)}
  else{b('bring','Herbringen',1);if(direkt()&&i<7)b('rein','Direkt einsteigen')}
  if(mein&&i<7&&lad.lack!=null&&lad.lack!==lackNr(i,m))b('lack',NET.gast?'Lackieren darf der Gastgeber':!lackFrei(lad.lack)?'Lack: Baggerpass Stufe '+passWo(PASS_LACK[lad.lack][0]):'Lackieren'+(frei()?'':', '+eur(preis(LACK_PREIS))),1,NET.gast||!lackFrei(lad.lack)||S.cash<preis(LACK_PREIS));
  k.push(tunKnopf(i,m));if(!mein)return k.join('');const n=i<7?pkHab(i,m):1,st=i<7?pkSteht(i,m):0,halle=i<7?PARK.some(p=>p.i===i&&p.id===m.id&&!p.leih):i>7&&!!o;
  if(o&&i<7&&!frei()&&n>st)b('bring','Noch eine herbringen');if(i<7)b('noch',frei()?'Noch eine dazu':'Noch eine, '+eur(pkPreis(i,m)),0,S.cash<pkPreis(i,m));if(halle)b('halle','In die Halle');
  if(!frei()&&!m.pass&&(m.id||pkMehr(i,m)))b('weg',lad.sicher?'Echt jetzt?':'Verkaufen, '+eur(i>7?preis(m.preis)/2:pkMehr(i,m)?pkPreis(i,m)/2:preis(rueck(m))/2));
  if(i<7&&!frei()&&n>1)k.push(`<small>Du hast ${n}, ${st} ${st===1?'steht':'stehen'} draußen</small>`);return k.join('')}
function ladenMalen(){const i=lad.art,m=lad.wahl,x=$('lListe').scrollLeft,y=$('lArt').scrollTop,xa=$('lArt').scrollLeft;$('lCash').textContent=kasse();
  $('lArt').innerHTML=PLATZ.map((p,n)=>`<button data-a="${n}" aria-pressed="${n===i}">${fotoImg(fotoKey(n,ladL(n)[0]))}<span>${p}</span></button>`).join('');$('lArt').scrollTop=y;$('lArt').scrollLeft=xa;
  $('lTitel').innerHTML=`<h3>${m.marke} <span>${m.name}</span></h3><b class="${ladHat(i,m)?'mein':''}">${ladStatus(i,m)}</b>`;
  $('lInfo').innerHTML=`<div id="lText"><p>${m.text}</p>`+wertung(m,i).map(([a,b,c])=>`<div class="lw"><span>${a}</span><i><u style="width:${clamp(c,.06,1)*100}%"></u></i><b>${b}</b></div>`).join('')+
    (i<7&&lackGeht(i,m)?`<div class="lw lack"><span>Lack</span><div class="farben">${LACKE.map((c,j)=>`<button data-l="${j}" ${lackFrei(j)?'':`class="zu" title="Baggerpass Stufe ${passWo(PASS_LACK[j][0])}"`} aria-pressed="${j===(lad.lack??lackNr(i,m))}" aria-label="${j?'Farbe '+j:'Ab Werk'}" style="background:#${(c??m.lack??0xffb700).toString(16).padStart(6,'0')}">${j?'':'×'}</button>`).join('')}</div></div>`:'')+
    tunHtml(i,m)+`</div><div class="lk">${ladKnoepfe(i,m)}</div>`;
  $('lListe').innerHTML=ladL(i).map((q,n)=>`<button data-m="${n}" aria-pressed="${q===m}">${fotoImg(fotoKey(i,q))}<b>${q.marke}</b><small class="${ladHat(i,q)?'mein':''}">${ladStatus(i,q)}</small></button>`).join('');$('lListe').scrollLeft=x}
function ladenArt(i,m){lad.art=i;fotos(i);waehl(m||(i===7?srb.m:i>7?ladL(i)[0]:V[i].m));$('lListe').scrollLeft=0;for(const q of ['lArt','lListe']){const b=$(q).querySelector('[aria-pressed=true]');if(b){const e=$(q);e.scrollLeft=b.offsetLeft-e.clientWidth/2+b.offsetWidth/2;e.scrollTop=b.offsetTop-e.clientHeight/2+b.offsetHeight/2}}}
function ladenAuf(an){if(an&&!lad.auf){lad.auf=true;const v=lad.vor;lad.vor=null;v?ladenArt(...v):ladenArt(cur)}else if(!an&&lad.auf){lackZu();lad.auf=false}}
/* Den Händler gleich bei einem Modell aufmachen, zum Beispiel vom leeren Stellplatz aus */
const ladenBei=id=>{const j=SPEZ.findIndex(l=>l.some(m=>m.id===id));lad.vor=j<0?null:[8+j,spMod(id)];panel('laden')};
$('bLaden').onclick=()=>panel($('laden').hidden?'laden':null);$('ladenX').onclick=()=>panel(null);
$('lArt').onclick=e=>{const b=e.target.closest('[data-a]');if(b)ladenArt(+b.dataset.a)};
$('lListe').onclick=e=>{const b=e.target.closest('[data-m]');if(b)waehl(ladL(lad.art)[+b.dataset.m])};
$('lInfo').onclick=e=>{const f=e.target.closest('[data-l]');if(f){lackSehen(+f.dataset.l);return document.querySelector(`#lInfo [data-l="${f.dataset.l}"]`)?.focus()}const u=e.target.closest('[data-tn]');if(u){tunSehen(...u.dataset.tn.split(',').map(Number));return document.querySelector(`#lInfo [data-tn="${u.dataset.tn}"]`)?.focus()}if(e.target.closest('summary')){lad.tunAuf=!e.target.closest('details').open;return}const b=e.target.closest('[data-tu]');if(!b||b.disabled)return;const m=lad.wahl,i=lad.art,t=b.dataset.tu,o=abhObj(i,m);
  if(t==='lack')lackKaufen();else if(t==='tun')tunKaufen();
  else if(t==='hin')return taxi(o,abhName(o));
  else if(t==='rein'){if(o)return abhRein(o);nimm(i,m.id);ex.load=Math.min(ex.load,cap());go(i);return panel(null)}
  else if(t==='weg'&&!lad.sicher){lad.sicher=true;return ladenMalen()}
  else if(t){lad.sicher=false;abhKlick(t,i,m)}
  hud(true);if(t==='lack'||t==='tun')save();ladenMalen()};
{const c=$('lBild');c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);lad.zug=e.clientX});c.addEventListener('pointermove',e=>{if(lad.zug===null)return;lad.dreh+=(e.clientX-lad.zug)*.01;lad.zug=e.clientX});for(const t of ['pointerup','pointercancel'])c.addEventListener(t,()=>{lad.zug=null})}
