/* ---------- Baumaterial: holen, hinfahren, Stück für Stück verbauen ----------
   Nach den Erdarbeiten braucht jedes Bauprojekt Fuhren: am Baustofflager laden, an der Baustelle auskippen, dann setzen Kran und Bauarbeiter daraus das nächste Stück zusammen.
   FUHREN[Projekt] = Liste aus [Material, was daraus wird, wie viele r.teil() aus bau() dazugehören]. Die Summe muss zur Anzahl der Teile passen. Reihenfolge nie ändern, W.proj[id].l zählt die gelieferten.
   W.fuhre = {id, i, n, p}: liegt gerade auf einem Kipper (Projekt, Nummer der ersten Fuhre, Anzahl). p fehlt: auf dem in V, sonst auf der Kopie mit PARK-Nummer n===p. Gäste bekommen stattdessen m, die Maschinennummer. Welcher es ist, sagen fuTraeger() und fuAuf(o). Der Gastgeber rechnet, Gäste sehen W.fuhre über netzInfo() */
const MAT={beton:'Betonteile',stahl:'Stahlträger',holz:'Holz',rohre:'Rohre',glas:'Glasscheiben',ziegel:'Ziegel',technik:'Technik',gold:'Was Goldenes'};
const FUHREN={
  damm:[['beton','die Wassertreppe',1],['beton','die Staumauer',1],['stahl','die Krone',1],['beton','die Entnahmetürme',2],['ziegel','das Krafthaus',1],['technik','den Strommast',1],['rohre','den Einlauf',2]],
  bruecke:[['beton','die Widerlager',1],['beton','die Pfeiler',2],['stahl','die Fahrbahn',1],['stahl','den Stahlbogen',1],['technik','Lampen und Schild',1]],
  raffinerie:[['beton','die Fundamente',1],['stahl','die Tanks',3],['stahl','die Kolonnen',1],['technik','den Kugeltank',1],['ziegel','das Betriebshaus',1],['rohre','die Rohrbrücke',1],['technik','die Fackel',1]],
  pass:[['beton','die Bergwand',1],['beton','die Stützen',5],['beton','das Dach',1],['stahl','Geländer und Licht',1],['technik','das Schild',1]],
  holzwerk:[['beton','die Bodenplatte',1],['holz','die Halle',1],['stahl','das Spänesilo',1],['technik','die Säge',1],['holz','den Holzplatz',1]],
  zement:[['beton','die Fundamente',1],['beton','die Silos',2],['stahl','den Turm',1],['rohre','den Drehofen',1],['ziegel','Haus und Schlot',1],['technik','Brecher und Bänder',1],['technik','den Rest',1]],
  mine:[['beton','die Bodenplatte',1],['stahl','den Förderturm',1],['technik','die Seilscheiben',1],['ziegel','das Maschinenhaus',1],['stahl','den Erzbunker',1],['holz','die Grubenbahn',1],['technik','Licht und Halde',1]],
  zentrale:[['beton','die Bodenplatte',1],['stahl','Stockwerk 1 bis 4',4],['glas','Stockwerk 5 bis 8',4],['glas','Stockwerk 9 bis 11',3],['stahl','den Eingang',1],['technik','das Dach',1],['gold','den goldenen Bagger',1],['technik','Fahnen und Licht',1]]};
const FU_ORT={damm:[-79,160,4.5],zentrale:[-17,172,5]},FU_ZEIT=13; // Abladestelle, sonst die vom letzten Schritt „liefern“
const LAGERP=[-73.6,-31.2]; // hier steht der Kipper zum Laden
const fuZahl=d=>(FUHREN[d.id]||[]).length,fuZeit=d=>fuZahl(d)*(d.id==='zentrale'?17:FU_ZEIT),fuLohn=d=>Math.round(d.lohn*.02/10)*10;
const fuOrt=d=>FU_ORT[d.id]||d.schritte.filter(a=>a.art==='liefern').pop()?.ort||[...d.schild,4.5];
const fuWill=r=>{const s=r&&pjSt(r);return!!s&&!s.f&&s.s===r.d.schritte.length&&s.l!==undefined&&s.l<fuZahl(r.d)};
const fuLies=o=>{const d=o&&typeof o==='object'&&PROJ.find(q=>q.id===o.id&&q.map===map);return d&&Number.isInteger(o.i)&&o.i>=0&&o.i<fuZahl(d)?{id:d.id,i:o.i,n:clamp(o.n|0,1,3),...(Number.isInteger(o.p)?{p:o.p}:{}),...(Number.isInteger(o.m)?{m:o.m}:{})}:null};
const fuTraeger=()=>{const w=W.fuhre;if(!w)return null;if(NET.gast){const o=flObj(w.m);return o&&flArt(o)===3?o:null}return w.p===undefined?kp:PARK.find(p=>p.i===3&&p.n===w.p)||null},fuAuf=o=>!!W.fuhre&&fuTraeger()===o;
const fuProj=()=>W.fuhre?pjL.find(r=>r.d.id===W.fuhre.id)||null:null;

/* ---- So sieht das Material aus: auf dem Kipper, im Lager und als Stapel auf der Baustelle. 4,4 m lang, 2,2 m breit, steht auf 0 ---- */
const fuG=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const MATBAU={
  beton(p){for(let i=0;i<4;i++){const g=fuG(p,0,.1+i*.34,0);klotz(g,4.3,.24,2.1,PB.beton,0,.12,0);for(const s of [-1.4,1.4])klotz(g,.12,.1,2.1,BH.holz,s,-.05,0);for(const a of [-1.5,1.5])for(const b of [-.7,.7])klotz(g,.16,.1,.05,M.st,a,.27,b)}},
  stahl(p){for(const [i,[y,z]] of [[0,-.8],[0,0],[0,.8],[.56,-.4],[.56,.4]].entries()){const g=fuG(p,(i%2)*.12,y+.06,z);for(const q of [0,.44])klotz(g,4.4,.07,.42,i<3?PB2.rost:M.rd,0,q,0);klotz(g,4.4,.4,.07,i<3?PB2.rost:M.rd,0,.22,0)}for(const s of [-1.3,1.3])klotz(p,.06,1.12,2.3,M.y,s,.58,0).scale.set(1,1,1)},
  holz(p){for(let y=0;y<4;y++){const g=fuG(p,0,.08+y*.3,0);for(let i=0;i<5;i++)klotz(g,4.3-(i*7+y*3)%4*.07,.22,.36,(i+y)%2?PB2.brett:BH.holz,0,.11,-.86+i*.43);for(const s of [-1.4,1.4])klotz(g,.1,.07,2,PB2.braun,s,-.04,0)}},
  rohre(p){for(const [y,z] of [[0,-.76],[0,0],[0,.76],[.64,-.38],[.64,.38],[1.28,0]]){const g=fuG(p,0,y+.38,z);cyl(.37,4.3,PB2.alu,g,0,0,0,'x',18);cyl(.3,4.34,M.dk,g,0,0,0,'x',18);for(const s of [-1.9,1.9])cyl(.4,.14,BH.blau,g,s,0,0,'x',18)}},
  glas(p){const m=FUM.glas;klotz(p,4.3,.14,2,BH.holz,0,.08,0);for(const s of [-1.9,1.9])klotz(p,.1,1.5,.1,BH.holz,s,.85,0);klotz(p,4,.1,.1,BH.holz,0,1.6,0);for(const s of [-1,1])for(let i=0;i<3;i++){const g=fuG(p,0,.85,s*(.28+i*.18));const o=klotz(g,3.7,1.45,.06,m,0,0,0);o.rotation.x=-s*.14;klotz(g,3.8,.06,.1,M.st,0,-.72,s*.1)}},
  ziegel(p){for(const [x,z] of [[-1.45,-.52],[-1.45,.52],[0,-.52],[0,.52],[1.45,-.52],[1.45,.52]]){const g=fuG(p,x,0,z);klotz(g,1.3,.14,.95,BH.holz,0,.07,0);for(let i=0;i<4;i++)klotz(g,1.22-(i%2)*.05,.22,.88,i%2?PB2.ziegel:FUM.ziegel2,0,.27+i*.24,0);klotz(g,.06,1,.92,M.wh,0,.62,0)}},
  technik(p){const k=(x,z,w,hh,d,m)=>{const g=fuG(p,x,0,z);klotz(g,w,hh,d,m,0,hh/2+.08,0);for(const s of [-1,1]){klotz(g,.09,hh+.04,d+.06,PB2.braun,s*(w/2-.08),hh/2+.08,0);klotz(g,w+.04,.09,d+.06,PB2.braun,0,hh/2+.08+s*(hh/2-.06),0)}};k(-1.4,-.3,1.4,1.2,1.5,PB2.brett);k(.1,.45,1.3,.9,1.1,BH.blau);k(.1,-.62,1.2,.7,.8,PB2.brett);
    const g=fuG(p,1.5,.72,0);for(const s of [-.5,.5])cyl(.7,.1,BH.holz,g,0,0,s,'z',22);cyl(.42,.95,M.rd,g,0,0,0,'z',20)},
  gold(p){klotz(p,3.4,.2,2.1,BH.holz,0,.1,0);const g=fuG(p,0,.2,0),m=M.gold;for(const s of [-1,1])klotz(g,2.2,.4,.4,m,0,.2,s*.6);klotz(g,1.6,.6,1.2,m,-.2,.75,0);klotz(g,.7,.7,.6,m,.25,1.3,-.3);klotz(g,1.5,.22,.24,m,1,1.35,.2).rotation.z=-.5;for(const s of [-1.2,1.2])klotz(g,.07,1.2,2.1,M.rd,s*.6,.6,0).scale.y=.95}};
const FUM={glas:new THREE.MeshStandardMaterial({color:0x8fd3ee,transparent:true,opacity:.55,roughness:.08,metalness:.3,depthWrite:false}),ziegel2:mat(0xb9603f,{roughness:.95})};FUM.glas.userData.ohneSchatten=true;
const fuBau=m=>{const g=new THREE.Group();MATBAU[m](g);shade(g);return g};

/* ---- Baustofflager links auf dem Bauhof: Dach auf Stützen, darunter von allem ein Stapel ---- */
const lagerHub=hubNeu({n:'Baustoffe',k:'Baustoffe laden',x:LAGERP[0],z:LAGERP[1],r:3.4,an:false,tu:()=>fuLaden()});
/* Lagerhalle: Rückwand aus Wellblech, Streben, Pfetten, Trennwände, Lampen, Schilder je Fach, Hubwagen */
function lagerDetail(g,X,Z){const wb=blechMat(0x7c878c,17),wb2=blechMat(0x5e6a70,3),zb=Z-2.15,dk=M.dk;
  const wall=new THREE.Mesh(new THREE.BoxGeometry(27,4.3,.14),wb);wall.position.set(X,2.25,zb);g.add(wall);
  box(27,.12,5,BH.boden,g,X,.04,Z);for(let i=0;i<6;i++)box(.1,.02,4.8,BH.gelb,g,X-13+i*5.2,.12,Z);
  for(let i=0;i<5;i++){const c=X-10.4+i*5.2;box(.2,1.7,3.6,BH.boden,g,c-2.6,.9,Z-.2);box(.3,.12,3.7,M.st,g,c-2.6,1.8,Z-.2)}box(.2,1.7,3.6,BH.boden,g,X+13,.9,Z-.2);
  // Querstreben (Kreuz) zwischen den hinteren Pfosten und Dachbinder
  for(let i=0;i<3;i++){const x0=X-12.9+i*8.6,L=Math.hypot(8.6,3.9),w=Math.atan2(3.9,8.6);for(const sg of [-1,1]){const d=box(.14,.14,.14,BH.gelb,g,x0+4.3,2.1,Z-1.75);d.scale.set(L/.14,1,1);d.rotation.z=sg*w}}
  for(let i=0;i<4;i++){const x=X-12.9+i*8.6;box(.16,.22,4.2,M.st,g,x,4.3,Z).rotation.x=-.14;for(const s of [-1,1])box(.2,.5,.2,dk,g,x,4.0,Z+s*1.75)}
  for(let i=0;i<7;i++)box(27,.12,.12,M.dk,g,X,4.08+i*.05,Z-1.6+i*.55).rotation.x=-.14;
  // Lampen, Schilder, Kabelrinne, Feuerlöscher, Hubwagen
  for(let i=0;i<6;i++){const x=X-12+i*4.8;cyl(.04,.8,M.dk,g,x,3.95,Z,'y',6);cyl(.35,.1,M.dk,g,x,3.5,Z,'y',14);cyl(.3,.03,BH.licht,g,x,3.44,Z,'y',14)}
  ['HOLZ','ROHRE','STAHL','BETON','ZIEGEL'].forEach((t,i)=>{const x=X-10.4+i*5.2;box(1.6,.5,.06,BH.blau,g,x,3.4,zb+.12);schrift(g,t,1.4,.38,x,3.4,zb+.17,0,'#ffffff')});
  box(26.5,.1,.3,M.dk,g,X,3.9,zb+.25);cyl(.1,.5,M.rd,g,X+12.7,.9,zb+.3,'y',10);box(.2,.04,.3,dk,g,X+12.7,.62,zb+.3);
  {const h=new THREE.Group();h.position.set(X+8.5,0,Z+2.9);g.add(h);box(.55,.1,1.5,M.rd,h,0,.12,.0);for(const s of [-1,1])box(.12,.1,1.1,M.rd,h,s*.2,.12,.5);box(.6,.1,.1,dk,h,0,.15,-.7);cyl(.07,1.1,M.st,h,0,.7,-.7,'y',6);box(.3,.08,.08,dk,h,0,1.25,-.7);for(const s of [-1,1])cyl(.07,.05,BH.reifen,h,s*.2,.07,-.7,'x',10)}}
{const g=new THREE.Group(),X=-73.6,Z=-36.4;['holz','rohre','stahl','beton','ziegel'].forEach((m,i)=>{const q=fuBau(m);q.position.set(X-10.4+i*5.2,.02,Z);g.add(q)});
  for(let i=0;i<4;i++)for(const s of [-1,1]){const x=X-12.9+i*8.6;klotz(g,.26,s>0?4.4:3.9,.26,BH.gelb,x,s>0?2.2:1.95,Z+s*1.75);klotz(g,.6,.2,.6,BH.boden,x,.1,Z+s*1.75)}
  const d=klotz(g,27,.14,4.7,BH.dach,0,0,0);d.position.set(X,4.36,Z);d.rotation.x=-.14;for(const s of [-1,1]){const o=klotz(g,27,.2,.2,BH.gelb,X,s>0?4.48:3.95,Z+s*1.75)}for(let i=0;i<13;i++){const o=klotz(g,.1,.08,4.7,M.dk,X-12.9+i*2.15,4.46,Z);o.rotation.x=-.14}
  klotz(g,9.4,1.15,.16,M.dk,X,5.1,Z+2.1);schrift(g,'BAUSTOFFE',8.4,.92,X,5.1,Z+2.2,0,'#ffb700');lagerDetail(g,X,Z);kanten(g);shade(g);fest(g);scene.add(g);BAUTEN.push({x:X,z:Z,yaw:0,l:13.1,b:1.9,h:5})}

/* ---- Laden und Abliefern ---- */
function fuLaden(r,t=kp){if(!r&&(cur!==3||fuss.an))return toast('Komm mit dem Kipper wieder, der muss das tragen',2.4);
  if(!r){const a=pjAktiv();r=fuWill(a)?a:pjL.find(fuWill)}if(W.fuhre)return toast(fuAuf(t)?'Schon geladen. Ab zur Baustelle!':'Die letzte Fuhre liegt noch auf einem anderen Kipper',2.4);if(!r)return toast('Grad braucht keine Baustelle was');
  if(t.holz.length||t.load>.01)return toast('Erst die Mulde leer machen',2.2);if(NET.gast)return netzSag({t:'proj',id:r.d.id,a:'lade'});
  const s=pjSt(r),f=FUHREN[r.d.id],n=Math.min(f.length-s.l,t.cap>=40?3:t.cap>=20?2:1);W.fuhre={id:r.d.id,i:s.l,n,...(t.park?{p:t.n}:{})};changed=true;t.load=0;beep([330,440,554],.07);rausch(500,160,.5,.3*nah(t.x,t.z,60));if(t===kp)shake=Math.max(shake,.4);for(let i=0;i<6;i++)puff(t.x+(Math.random()-.5)*4,t.y+2.6,t.z+(Math.random()-.5)*3,1.2);
  const x=MAT[f[s.l][0]]+' geladen'+(n>1?', gleich für '+n+' Fuhren':'')+'. Ab zur Baustelle!';if(!TM.an)toast(x,2.8);hud(true)}
function fuAbliefern(r){const s=pjSt(r),w=W.fuhre,d=r.d,F=FUHREN[d.id];W.fuhre=null;changed=true;if(!s||s.f||s.l===undefined||s.l>=F.length)return;const m=F[s.l],n=Math.min(w.n,F.length-s.l),vor=s.l;s.l+=n;
  const neu=Math.max(0,s.l-(s.bl|0));s.bl=Math.max(s.bl|0,s.l);const t=MAT[m[0]]+' da! Jetzt '+(n>1?'geht es richtig los':'kommt '+m[1].replace(/^den /,'der ').replace('goldenen','goldene'));if(neu)earn(fuLohn(d)*neu,t);else toast(t,2.6);if(NET.an)netzSag({t:'toast',x:t});
  const [x,z]=fuOrt(d);rausch(420,90,.7,.6*nah(x,z,60));klang(170,60,.4,.4*nah(x,z,60),{typ:'triangle'});shake=Math.max(shake,.6*nah(x,z,25));for(let i=0;i<14;i++)puff(x+(Math.random()-.5)*5,hAt(x,z)+.4,z+(Math.random()-.5)*4,2);hud(true);saveBald()}

/* ---- Was man davon sieht: Ladung auf der Pritsche, Stapel auf der Baustelle ---- */
let fuLast=null,fuK='',fuSagT=0;const fuLos=()=>{if(fuLast&&fuLast.parent)fuLast.parent.remove(fuLast)}; // abnehmen, bevor ein Kipper kopiert wird. fuhren() hängt es wieder an
function fuhren(dt){const r=fuProj(),w=W.fuhre;if(w&&!NET.gast){if(!r)W.fuhre=null;else if(pkMap===map&&!fuTraeger()){/* Kipper verkauft oder weggeräumt */W.fuhre=null;changed=true;toast('Das Material liegt wieder im Baustofflager',2.4)}}const T=fuTraeger(),b=T&&(T===kp?bed:T.root.paar.get(bed)),m=r&&b?FUHREN[w.id][w.i][0]:'';
  if(m!==fuK){fuK=m;fuLos();fuLast=null;if(m){fuLast=fuBau(m);fuLast.userData.einzeln=true}}
  if(fuLast){if(fuLast.parent!==b)b.add(fuLast);fuLast.position.set(2.4-Math.max(0,T.tilt-.3)*2.4,.32+(T.m.boden||0),0);fuLast.scale.setScalar(.98)}
  if(r&&b&&T.tilt>.66&&!NET.gast){const [x,z,q]=fuOrt(r.d),[fx,fz]=fwd(T.yaw);if(Math.min(Math.hypot(T.x-x,T.z-z),Math.hypot(T.x-fx*5*T.g-x,T.z-fz*5*T.g-z))<q+3*T.g)fuAbliefern(r);else if((fuSagT-=dt)<0){fuSagT=5;toast('Nicht hier! Die Baustelle ist am grünen Strahl',2.2)}}else fuSagT=Math.max(0,fuSagT-dt);
  let will=false;for(const q of pjL){if(fuWill(q)&&!(W.fuhre&&W.fuhre.id===q.d.id))will=true;fuStapel(q)}lagerHub.an=will&&!W.fuhre;trupp(dt)}
/* Was geliefert, aber noch nicht verbaut ist, liegt da. Der Stapel schrumpft, während gebaut wird */
function fuStapel(r){const s=pjSt(r),F=FUHREN[r.d.id],n=F.length,an=s&&!s.f&&s.s===r.d.schritte.length&&s.l!==undefined,q=an?(s.b/fuZeit(r.d))*n:0,i=Math.floor(q+1e-4),da=an&&s.l>i,key=da?i+'/'+s.l:'';
  if(key!==(r.stK||'')){r.stK=key;if(r.stG)pjG.remove(r.stG);r.stG=null;if(da){const g=r.stG=new THREE.Group(),[x,z]=fuOrt(r.d);for(let k=i;k<s.l;k++){const o=fuBau(F[k][0]);o.position.set(0,0,(k-i)*2.8);g.add(o)}g.position.set(x,hAt(x,z)+.04,z);if(r.d.frei)g.rotation.y=r.d.dreh;pjG.add(g)}}
  if(r.stG){r.stG.children[0].visible=!(kran.last&&kran.last.r===r);const l=r.stG.children[0].children,k=Math.ceil(l.length*(1-clamp((q-i)*1.15,0,1)));for(let a=0;a<l.length;a++)l[a].visible=a<k}}

/* ---- Aus vielen kleinen Stücken zusammensetzen: Das Teil wird zerlegt, von unten nach oben sortiert, und der Kran lässt Stück für Stück runter ---- */
function pjStuecke(t){const q=new THREE.Group(),l=[],B=new THREE.Box3(),c=new THREE.Vector3(),e=new THREE.Vector3();t.f(q);shade(q);q.updateMatrixWorld(true);q.traverse(o=>{BEWEGT.delete(o);if(o.isMesh)l.push(o)});
  const W0=new THREE.Box3().setFromObject(q);W0.getSize(e);const laengs=e.x>e.z?'x':'z';
  const s=l.map(o=>{o.geometry.boundingBox||o.geometry.computeBoundingBox();B.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);B.getCenter(c);return{o,m:o.matrixWorld.clone(),k:Math.round(B.min.y/1.6)*1000+c[laengs]}}).sort((a,b)=>a.k-b.k);
  const n=clamp(Math.ceil(s.length/3),Math.min(4,s.length),22),r=[];for(let i=0;i<n;i++){const g=new THREE.Group();for(const {o,m} of s.slice(Math.round(i*s.length/n),Math.round((i+1)*s.length/n))){o.removeFromParent();m.decompose(o.position,o.quaternion,o.scale);o.matrixAutoUpdate=true;if(o.schild||o.material.userData.ohneSchatten||o.material===BH.glas)o.castShadow=false;g.add(o)}
    B.setFromObject(g);const w={c:B.getCenter(new THREE.Vector3()),y:B.max.y,u:B.min.y,b:Math.max(B.max.x-B.min.x,B.max.z-B.min.z),g,da:false};fest(g);g.matrixAutoUpdate=true;g.visible=false;pjG.add(g);r.push(w)}return r}
const pjStueckeWeg=t=>{if(!t.st)return;for(const w of t.st){pjG.remove(w.g);w.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}t.st=null};
/* p 0 bis 1: so weit ist dieses Teil. Liefert das Stück, das gerade am Haken hängt */
function pjSetzen(r,t,p,laut){if(!t.st)t.st=pjStuecke(t);let haken=null;const n=t.st.length;t.st.forEach((w,i)=>{const a=clamp((p-i/n*.84)/.16,0,1);w.g.visible=a>0;w.g.position.y=10*(1-a)*(1-a);if(a>0&&a<1)haken=w;
    if(a>=1&&!w.da){w.da=true;if(laut){const v=nah2(r.d);klang(260+Math.random()*240,90,.16,.22*v,{typ:'triangle'});rausch(900,300,.12,.2*v);for(let k=0;k<4;k++)puff(w.c.x+(Math.random()-.5)*Math.min(w.b,6),w.u+.3,w.c.z+(Math.random()-.5)*3,1.5,0xd8d0c2,.8)}}else if(a<1)w.da=false});return haken}

/* ---- Bautrupp: drei Leute, die rumlaufen, hämmern und schweißen ---- */
const TRUPP=[[2,3,1,2,0,1,1,6,3,5,1],[2,1,4,0,0,2,1,0,5,5,1],[2,5,2,4,1,0,1,3,2,5,1]].map((aus,i)=>({aus,g:null,x:0,z:0,yaw:0,t:i*2,tx:0,tz:0,lauf:0,r:null,arbeit:0}));
function trupp(dt){const r=pjL.find(q=>{const s=pjSt(q);return s&&!s.f&&s.s===q.d.schritte.length}),c=cam.position,an=r&&playing&&Math.hypot(c.x-r.d.mitte[0],c.z-r.d.mitte[2])<110;
  for(const [i,p] of TRUPP.entries()){if(!an){if(p.g)p.g.visible=false;p.r=null;continue}if(!p.g){p.g=figurBauen(p.aus);scene.add(p.g)}p.g.visible=true;const [ox,oz]=fuOrt(r.d),baut=r.haken;
    if(p.r!==r){p.r=r;p.x=p.tx=ox+i*1.6-4;p.z=p.tz=oz+3.4;p.arbeit=0}
    const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);let v=0;if(d>.25&&!p.arbeit){v=Math.min(2.1,d*3);const nx=p.x+dx/d*v*dt,nz=p.z+dz/d*v*dt;if(Math.abs(hAt(nx,nz)-hAt(p.x,p.z))>.4||wlAt(nx,nz)>hAt(nx,nz)+.2||r.d.frei&&bpHier(r.d.p,nx,nz)||BAUTEN.some(b=>Math.abs(b.x-nx)<b.l+.2&&Math.abs(b.z-nz)<b.b+.2&&!b.yaw)){p.tx=p.x;p.tz=p.z}else{p.x=nx;p.z=nz}p.yaw+=wrap(Math.atan2(-dz,dx)-p.yaw)*(1-Math.exp(-8*dt))}
    else{if(!p.arbeit)p.arbeit=2+Math.random()*3;p.yaw+=wrap(Math.atan2(-(r.d.mitte[2]-p.z),r.d.mitte[0]-p.x)-p.yaw)*(1-Math.exp(-5*dt));if((p.arbeit-=dt)<=0){p.arbeit=0;const w=baut&&Math.random()<.6?[baut.c.x,baut.c.z]:[ox,oz],a=Math.random()*6.283,q=2+Math.random()*5;p.tx=w[0]+Math.cos(a)*q;p.tz=w[1]+Math.sin(a)*q}}
    p.lauf+=v*dt*3.2;p.g.position.set(p.x,hAt(p.x,p.z),p.z);p.g.rotation.y=p.yaw;figurLauf(p.g,v,p.lauf,0,p.arbeit&&baut?1:0,dt)}
  /* Schweißfunken am frischen Teil */
  if(an&&r.baut&&r.haken&&Math.random()<dt*9){const w=r.haken;for(let k=0;k<3;k++)puff(w.c.x+(Math.random()-.5)*Math.min(w.b,5),w.u+Math.random()*.6,w.c.z+(Math.random()-.5)*2,.28,Math.random()<.5?0xffe9a0:0xbfe6ff,2.2)}}
/* Für Kalle: will die Baustelle neben seinem Abladepunkt was haben, holt er das Material */
const fuTeam=o=>{if(fuAuf(kp))return fuProj();if(!o.ab)return null;return pjL.find(r=>fuWill(r)&&Math.hypot(o.ab[0]-fuOrt(r.d)[0],o.ab[1]-fuOrt(r.d)[1])<25)||null};
