/* ---------- Haendler: Fahrzeuge ansehen, kaufen, hinstellen, verkaufen ---------- */
const PLATZ=['Bagger','Raupen','Bikes','Laster','Walzen','Holzfäller','Radlader'];
const lad={art:0,wahl:null,auf:false,dreh:-.65,zug:null,r:null,fotos:{},sicher:false,tot:false,b:0,hh:0};
const wertung=(m,i)=>{const f=n=>(n>1.001?'+':n<.999?'−':'±')+Math.abs(Math.round((n-1)*100))+' %';
  const matsch=['Matsch',m.bog<.7?'super':m.bog<.95?'gut':m.bog>1?'mies':'normal',1.25-m.bog*.75];
  return i===0?[['Löffel',de(cap()/ex.m.cap*m.cap)+' m³',m.cap/2.5],['Hydraulik',f(m.hyd),m.hyd/1.6],['Tempo',f(m.fahr),m.fahr/1.4],matsch]:
    i===1?[['Schubkraft',f(m.cap),m.cap/2.8],['Schild',de(3.9*m.g)+' m',m.g/1.25],['Tempo',f(m.fahr),m.fahr/1.4],matsch]:
    i===2?[['Antritt',f(m.cap),m.cap/1.8],['Spitze',Math.round(19*3.6*m.fahr)+' km/h',m.fahr/1.32],['Flips',f(m.flip),m.flip/1.4],matsch]:
    i===3?[['Ladung',m.cap+' m³',m.cap/24],['Tempo',f(m.fahr),m.fahr/1.5],['Steigung',m.steig?'super':'normal',m.steig?1:.6],matsch]:
    i===6?[['Schaufel',de(3*m.cap)+' m³',m.cap/2.7],['Tempo',f(m.fahr),m.fahr/1.3],['Größe',de(3.2*m.g)+' m',m.g/1.3],matsch]:
    i===5?[['Säge',f(m.hyd),m.hyd/2.1],['Reichweite',de((HL1+HL2)*m.g)+' m',m.g/1.2],['Tempo',f(m.fahr),m.fahr/1.5],matsch]:
    [['Druck',f(m.cap),m.cap/3],['Breite',de(2.4*m.g)+' m',m.g/1.22],['Tempo',f(m.fahr),m.fahr/1.6],matsch]};

/* Eigene kleine Buehne mit Drehteller. Das Modell ist eine Kopie, die Maschine im Spiel bleibt, wie sie ist */
function buehne(){if(lad.r||lad.tot)return;try{lad.r=new THREE.WebGLRenderer({canvas:$('lBild'),antialias:true,alpha:true})}catch(e){lad.tot=true;$('lBild').hidden=true;return}
  lad.r.toneMapping=THREE.ACESFilmicToneMapping;lad.r.toneMappingExposure=1.1;lad.r.shadowMap.enabled=true;lad.sc=new THREE.Scene();lad.cam=new THREE.PerspectiveCamera(32,1.6,.1,100);
  lad.sc.add(new THREE.HemisphereLight(0xdfeeff,0xb08a60,1.7));const l=new THREE.DirectionalLight(0xfff0d8,3);l.position.set(6,11,8);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.normalBias=.05;Object.assign(l.shadow.camera,{left:-9,right:9,top:9,bottom:-9});lad.sc.add(l);
  lad.teller=new THREE.Mesh(new THREE.CylinderGeometry(1,1.03,.04,64),mat(0xcdbfa9,{roughness:.9}));lad.teller.receiveShadow=true;lad.sc.add(lad.teller)}
function kopie(i,m){const v=V[i],r=v.root,teile=[up.rotation,bm.rotation,stick.rotation,bucket.rotation,arm.rotation,bed.rotation,kr.rotation,sa1.rotation,sa2.rotation,kf.rotation,rlLa.rotation,rlSch.rotation,rlVw.rotation,rlHw.rotation],alt=teile.map(q=>[q.y,q.z]),f=[fill.visible,kp.fill.visible],p=r.position.clone(),q=r.rotation.clone(),bs=bk.scale.clone();
  const pv=pflug.visible;pflug.visible=false;roh(i);zeig(i,m);r.position.set(0,0,0);r.rotation.set(0,0,0);if(i===0){up.rotation.y=0;bm.rotation.z=.95;stick.rotation.z=-2.05;bucket.rotation.z=-1.3;bk.scale.setScalar(1)}arm.rotation.z=.04;bed.rotation.z=0;if(i===6){rlLa.rotation.z=-.15;rlSch.rotation.z=-.3;rlVw.rotation.y=rlHw.rotation.y=0}if(i===5){kr.rotation.y=0;sa1.rotation.z=1;sa2.rotation.z=-1.7;kf.rotation.z=.7}fill.visible=kp.fill.visible=false;r.updateMatrixWorld(true);for(const k of pistons)k();BUND[i]=buendeln(r);
  const g=new THREE.Group();g.add(r.clone());for(const k of KOLBEN[i]){const c=new THREE.Mesh(k.geometry,k.material);c.castShadow=true;c.position.copy(k.position);c.quaternion.copy(k.quaternion);c.scale.copy(k.scale);g.add(c)}
  teile.forEach((t,n)=>{t.y=alt[n][0];t.z=alt[n][1]});fill.visible=f[0];kp.fill.visible=f[1];bk.scale.copy(bs);r.position.copy(p);r.rotation.copy(q);roh(i);zeig(i,v.m);bak(i);pflug.visible=pv;r.updateMatrixWorld(true);for(const k of pistons)k();return g}
function aufTeller(i,m){if(lad.dreher)lad.sc.remove(lad.dreher);const k=kopie(i,m),d=lad.dreher=new THREE.Group();k.position.x=[-1.2,-.4,0,-.3,0,-1,-.8][i]*m.g;d.add(k);lad.sc.add(d);const t=[5.2,3.8,1.4,5,3.6,5,5.4][i]*m.g;lad.teller.scale.set(t,1,t);lad.teller.position.y=-.03}
function knips(i,m,w,hh,dreh){const k=m.g,d=[17.5,13,5.2,17,12.5,16.5,18][i]*k*Math.max(1,1.5/(w/hh)),y=[2.1,1.6,.95,1.7,1.8,2.2,2][i]*k;lad.cam.aspect=w/hh;lad.cam.updateProjectionMatrix();lad.cam.position.set(0,y+d*.3,d);lad.cam.lookAt(0,y,0);lad.dreher.rotation.y=dreh;lad.r.render(lad.sc,lad.cam)}
function fotos(i){buehne();if(lad.tot)return;lad.r.setPixelRatio(1);for(const m of MODELLE[i]){const k=i+m.id;if(lad.fotos[k])continue;lad.r.setSize(264,160,false);aufTeller(i,m);knips(i,m,264,160,-.65);lad.fotos[k]=$('lBild').toDataURL()}lad.b=0}
/* Kleine Bilder fuer die Maschinenauswahl, immer vom Modell, das gerade dasteht */
function bildchen(){buehne();if(lad.tot)return;document.querySelectorAll('#cars button').forEach((b,i)=>{const m=V[i].m,k='k'+i+m.id;if(b.dataset.bild===k)return;
  if(!lad.fotos[k]){lad.r.setPixelRatio(1);lad.r.setSize(168,108,false);aufTeller(i,m);lad.teller.visible=false;knips(i,m,168,108,-.5);lad.fotos[k]=$('lBild').toDataURL();lad.teller.visible=true;lad.b=0}
  b.dataset.bild=k;b.innerHTML=`<img alt="" src="${lad.fotos[k]}">`})}
function ladenBild(dt){if(!lad.auf||!lad.r||lad.art>=PLATZ.length)return;const c=$('lBild'),w=c.clientWidth,hh=c.clientHeight;if(!w)return;if(lad.b!==w||lad.hh!==hh){lad.b=w;lad.hh=hh;lad.r.setPixelRatio(Math.min(devicePixelRatio,2));lad.r.setSize(w,hh,false)}
  if(lad.zug===null&&!calm)lad.dreh+=dt*.45;knips(lad.art,lad.wahl,w,hh,lad.dreh)}

function waehl(m){lad.wahl=m;lad.sicher=false;if(lad.r)aufTeller(lad.art,m);ladenMalen()}
function ladenMalen(){const i=lad.art,m=lad.wahl,da=V[i].m===m,mein=hat(m),fehlt=preis(m.preis)-S.cash,x=$('lListe').scrollLeft;$('lCash').textContent=kasse();
  $("lArt").innerHTML=[...PLATZ,"Anlagen"].map((p,n)=>`<button data-a="${n}" aria-pressed="${n===i}">${p}</button>`).join('');
  $('lInfo').innerHTML=`<h3>${m.marke} <span>${m.name}</span></h3><p>${m.text}</p>`+wertung(m,i).map(([a,b,c])=>`<div class="lw"><span>${a}</span><i><u style="width:${clamp(c,.06,1)*100}%"></u></i><b>${b}</b></div>`).join('')+
    `<div class="lk">${da?'<button disabled>Steht auf der Baustelle</button>':mein?'<button class="go" data-tu="nimm">Hinstellen</button>':`<button class="go" data-tu="kauf" ${fehlt>0?'disabled':''}>${fehlt>0?'Dir fehlen '+eur(Math.ceil(fehlt)):'Kaufen für '+eur(preis(m.preis))}</button>`}${mein&&m.id&&!frei()?`<button data-tu="weg">${lad.sicher?'Echt jetzt?':'Verkaufen, '+eur(preis(m.preis)/2)}</button>`:''}</div>`;
  $('lListe').innerHTML=MODELLE[i].map((q,n)=>`<button data-m="${n}" aria-pressed="${q===m}">${lad.fotos[i+q.id]?`<img alt="" src="${lad.fotos[i+q.id]}">`:''}<b>${q.marke}</b><small>${V[i].m===q?'Im Einsatz':hat(q)?'Gehört dir':eur(preis(q.preis))}</small></button>`).join('');$('lListe').scrollLeft=x}
function ladenArt(i){if(i>=PLATZ.length)return anlagen();$("lBild").style.visibility="";lad.art=i;fotos(i);waehl(V[i].m);$("lListe").scrollLeft=0}
/* Reiter Anlagen: der Steinbrecher */
function anlagen(){lad.art=PLATZ.length;$("lBild").style.visibility="hidden";const mein=S.brecher||frei(),c=preis(3500),fehlt=c-S.cash,zu=!frei()&&map<1,zeile=(a,b,w)=>`<div class="lw"><span>${a}</span><i><u style="width:${w*100}%"></u></i><b>${b}</b></div>`;
  $("lCash").textContent=kasse();$("lArt").innerHTML=[...PLATZ,"Anlagen"].map((p,n)=>`<button data-a="${n}" aria-pressed="${n===lad.art}">${p}</button>`).join("");
  $("lInfo").innerHTML=`<h3>Kleefrau <span>MR 110 Krümel</span></h3><p>Rote Brechanlage auf zwei Achsen. Fels, Erde oder Sand in den Trichter kippen, hinten kommt Schotter vom Band.</p>`+zeile("Trichter","8 m³",.6)+zeile("Leistung","0,5 m³/s",.5)+zeile("Umzug",eur(preis(150)),.2)+`<div class="lk">${mein?`<button class="go" data-an="holen">${W.brPos?"Herholen für "+eur(frei()?0:preis(150)):"Aufstellen"}</button>`:zu?`<button disabled>Erst ab dem Sumpftal</button>`:`<button class="go" data-an="kauf" ${fehlt>0?"disabled":""}>${fehlt>0?"Dir fehlen "+eur(Math.ceil(fehlt)):"Kaufen für "+eur(c)}</button>`}</div>`;$("lListe").innerHTML=""}
function ladenAuf(an){if(an&&!lad.auf){lad.auf=true;ladenArt(cur)}else if(!an)lad.auf=false}
function hinstellen(m){nimm(lad.art,m.id);ex.load=Math.min(ex.load,cap());go(lad.art)}
$('bLaden').onclick=()=>panel($('laden').hidden?'laden':null);$('ladenX').onclick=()=>panel(null);
$('lArt').onclick=e=>{const b=e.target.closest('[data-a]');if(b)ladenArt(+b.dataset.a)};
$('lListe').onclick=e=>{const b=e.target.closest('[data-m]');if(b)waehl(MODELLE[lad.art][+b.dataset.m])};
$("lInfo").onclick=e=>{const an=e.target.closest("[data-an]");if(an&&!an.disabled){if(an.dataset.an==="kauf"){const c=preis(3500);if(S.cash<c||S.brecher)return;S.cash-=c;S.brecher=true;beep([440,550,660,880]);toast("Kleefrau Krümel gehört dir");hud(true);save();anlagen()}else{panel(null);$("bBr").click()}return}const b=e.target.closest("[data-tu]");if(!b||b.disabled)return;const m=lad.wahl,t=b.dataset.tu;
  if(t==='kauf'){if(hat(m)||S.cash<preis(m.preis))return;S.cash-=preis(m.preis);S.kauf.push(m.id);hinstellen(m);beep([440,550,660,880,1100]);toast(m.marke+' ist da!')}
  else if(t==='nimm'){hinstellen(m);beep([440,660])}
  else{if(!m.id||!hat(m))return;if(!lad.sicher){lad.sicher=true;return ladenMalen()}lad.sicher=false;S.kauf=S.kauf.filter(q=>q!==m.id);S.cash+=preis(m.preis)/2;if(V[lad.art].m===m)hinstellen(MODELLE[lad.art][0]);beep([660,440])}
  hud(true);save();ladenMalen()};
{const c=$('lBild');c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);lad.zug=e.clientX});c.addEventListener('pointermove',e=>{if(lad.zug===null)return;lad.dreh+=(e.clientX-lad.zug)*.01;lad.zug=e.clientX});for(const t of ['pointerup','pointercancel'])c.addEventListener(t,()=>{lad.zug=null})}
