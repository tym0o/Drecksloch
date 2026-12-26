/* ---------- Bauhof zum Ausbauen ----------
   S.hof: Liste der Gebäude, die stehen. Die Gebäude aus HOFALT stehen immer (spielstand.js), bauen kann man nur noch die Riesenhalle.
   Gebaut wird alles in bauhof.js, hofTeilen() sortiert es nach der Lage in eigene Gruppen (HOFT). Die Riesenhalle kommt für alle erst durchs Bauen dazu */
const HOF=[{id:'bude',n:'Currywurstbude',c:1500,t:'Mit voller Wampe rennst du schneller',x:-49,z:-38,w:13,d:5},
  {id:'umkleide',n:'Umkleide',c:2500,t:'Helm, Weste, Bart: alles nach Wunsch',x:39,z:-39.4,w:7.4,d:4.5},
  {id:'wasch',n:'Waschplatz',c:4000,t:'Einmal durchrollen, blitzblank',x:-38.8,z:-36,w:8,d:7},
  {id:'buero',n:'Büro',c:8000,t:'Zwei Stockwerke statt Container',x:4,z:-44,w:9.6,d:8.6},
  {id:'werk',n:'Werkstatt',c:12000,t:'Große Halle mit Hebebühne',x:-13,z:-45.5,w:20,d:11.5},
  {id:'haendler',n:'Händler',c:20000,t:'Gläserner Verkaufsraum mit Drehteller',x:18.2,z:-45,w:14,d:10.5},
  {id:'riesen',n:'Riesenhalle',c:80000,t:'Stellplätze für drei Riesenmaschinen. Erst wenn alles andere steht',x:93,z:-38.8,w:31,d:17.4}];
const hofDa=id=>S.hof.includes(id),HOFHUB={Werkstatt:'werk','Händler':'haendler',Umkleide:'umkleide',Currywurst:'bude'},HOFLEUTE=['werk','haendler','buero','bude'],hofZeit=9;
let hofBau=null,hofK=''; // gerade im Bau: {id, t, g Gerüst}
/* Riesenhalle: rechts neben dem Erzankauf, vorn offen */
const HALLE=[84,93,102];
{const g=HOFT.riesen.g,X=93,Z=-38.8,w=31,d=17.4,hh=11.5;klotz(g,w,.08,d,BH.innen,X,-.03,Z);klotz(g,w,hh,.3,BH.wand,X,hh/2,Z-d/2+.15);rippen(g,X-w/2+.4,X+w/2-.4,hh/2,hh-.3,Z-d/2-.04,BH.wand2,.1,1);
 for(const s of [-1,1]){klotz(g,.3,hh,d,BH.wand,X+s*(w/2-.15),hh/2,Z);rippenZ(g,Z-d/2+.3,Z+d/2-.3,hh/2,hh-.3,X+s*(w/2+.02),BH.wand2,.9);for(let i=0;i<4;i++)klotz(g,.12,1.6,2.6,BH.fenster,X+s*(w/2+.03),hh-2.2,Z-6+i*4);klotz(g,.7,hh,.7,BH.gelb,X+s*(w/2-.35),hh/2,Z+d/2-.35)}
 for(const x of [88.5,97.5]){klotz(g,.5,hh-1,.5,M.dk,x,(hh-1)/2,Z+d/2-.4);klotz(g,.56,1.6,.56,BH.gelb,x,.8,Z+d/2-.4);klotz(g,.5,hh-1,.5,M.dk,x,(hh-1)/2,Z-d/2+.6);klotz(g,.3,.4,d-1,M.dk,x,hh-.9,Z)}
 ext([[-w/2-.6,0],[w/2+.6,0],[w/2+.6,.3],[0,2.5],[-w/2-.6,.3]],d+1.4,BH.dach,g,X,hh,Z,.04);klotz(g,w,2,1.2,M.dk,X,hh-.4,Z+d/2+.4);klotz(g,w+.1,.16,1.3,BH.gelb,X,hh-1.45,Z+d/2+.4);schrift(g,'RIESENHALLE',13,1.6,X,hh-.4,Z+d/2+1.03,0,'#ffb700');
 for(const x of HALLE){klotz(g,.3,.12,d-2,BH.licht,x,hh-.3,Z);feldMalen(g,x,Z+.6,7.4,15,BH.weiss)}bodenText(g,'XXL',4,1.6,93,-31.6,'#f3f0e8');
 /* Brückenkran, Werkbank, Regal mit Riesenreifen */
 klotz(g,w-1,.7,.5,M.y,X,hh-2,Z-3);klotz(g,w-1,.7,.5,M.y,X,hh-2,Z-1.6);klotz(g,1.6,.9,2.2,M.dk,X+4.5,hh-1.6,Z-2.3);cyl(.05,3.2,M.ch,g,X+4.5,hh-3.6,Z-2.3,'y',6);klotz(g,.4,.6,.3,M.rd,X+4.5,hh-5.3,Z-2.3);
 for(const x of [88.5,97.5]){klotz(g,1.6,1,2.4,M.rd,x,.5,Z-5.8);klotz(g,1.7,.1,2.5,BH.holz,x,1.05,Z-5.8)}for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(1.15,.5,12,26),BH.reifen);r.rotation.x=1.5708;r.position.set(106.8,.5+i*.95,-40);g.add(r)}
 ext([[-w/2-.6,.3],[0,2.5],[w/2+.6,.3],[w/2+.6,.7],[0,2.9],[-w/2-.6,.7]],d+1.4,BH.schnee,HOFT.riesen.sn,X,hh,Z,.06);
 for(const [x,z,l,b] of [[X-w/2+.15,Z,.15,d/2],[X+w/2-.15,Z,.15,d/2],[X,Z-d/2+.15,w/2,.15],[88.5,Z-5.8,.8,1.3],[97.5,Z-5.8,.8,1.3],[88.5,Z+d/2-.4,.3,.3],[97.5,Z+d/2-.4,.3,.3],[106.8,-40,1.7,1.7]])BAUTEN.push({x,z,yaw:0,l,b,h:x>106?3:hh,hof:'riesen'})}
/* Leere Plätze: abgesteckt mit Schild. Wo später das Büro steht, steht der Baucontainer */
for(const o of HOF){const g=HOFT[o.id].leer=new THREE.Group();scene.add(g);const {x,z,w,d}=o;
  if(o.id==='buero'){const q=new THREE.Group();q.position.set(3.6,0,-42.2);g.add(q);klotz(q,7,.3,3,M.dk,0,.15,0);klotz(q,6.8,2.5,2.8,BH.weiss,0,1.55,0);rippen(q,-3.3,3.3,1.55,2.3,1.42,BH.weiss);klotz(q,6.9,.16,2.9,M.y,0,2.85,0);klotz(q,6.84,.3,2.84,M.y,0,.5,0);klotz(q,.95,2,.1,M.dk,-2,1.4,1.44);klotz(q,.08,.1,.12,M.ch,-1.65,1.4,1.5);klotz(q,1.4,.25,.8,M.st,-2,.14,1.9);
    for(const a of [.1,2])klotz(q,1.3,1,.1,BH.fenster,a,1.75,1.45),klotz(q,1.45,.08,.2,M.dk,a,1.2,1.48);klotz(q,3.4,.7,.12,M.dk,.4,3.35,1.2);schrift(q,'BAUBÜRO',3,.6,.4,3.35,1.27,0,'#ffb700');for(const a of [-1,1.8])klotz(q,.08,.5,.08,M.dk,a,3,1.15);cyl(.03,1.8,M.st,q,3,3.8,-1,'y',6);klotz(q,.9,.5,.6,M.st,-2.6,3.2,-.6);
    const t=new THREE.Group();t.position.set(9,0,-42.4);g.add(t);klotz(t,1.2,2.2,1.2,BH.blau,0,1.1,0);klotz(t,1.3,.16,1.3,BH.weiss,0,2.26,0);klotz(t,.8,1.8,.06,BH.weiss,0,1.05,.61);klotz(t,.05,.12,.08,M.dk,.28,1.1,.66);klotz(t,.5,.1,.04,M.dk,0,1.75,.66);palette(g,9,-44.6);tonne(g,10,-45.6,M.bl);feldMalen(g,x,z,w,d,BH.gelb);
    HOFT.buero.wl=[{x:3.6,z:-42.2,yaw:0,l:3.5,b:1.5,h:3,leer:'buero'},{x:9,z:-42.4,yaw:0,l:.65,b:.65,h:2.3,leer:'buero'}]}
  else{feldMalen(g,x,z,w,d,BH.gelb);for(const a of [-1,1])for(const b of [-1,1]){klotz(g,.1,.9,.1,M.or,x+a*w/2,.45,z+b*d/2)}const sz=z+d/2-(o.id==='wasch'?.4:.2),sx=x-w/2+1.5;for(const a of [-.9,.9])klotz(g,.1,1.9,.1,BH.holz,sx+a,.95,sz);klotz(g,2.5,1,.08,M.y,sx,1.6,sz+.05);schrift(g,'BAUPLATZ',2.2,.42,sx,1.82,sz+.1);schrift(g,o.n.toUpperCase(),2.2,.36,sx,1.38,sz+.1);
    if(w>7.5&&o.id!=='wasch'){const k=new THREE.Mesh(new THREE.ConeGeometry(1.5,1.2,14),BH.holz);k.position.set(x+w*.28,.55,z-d*.2);g.add(k);palette(g,x-w*.1,z-d*.25);palette(g,x-w*.1,z-d*.25,.13)}}}
for(const o of HOF){const v=HOFV[o.id];o.ring=hofOrt(o.id,o.x,o.z+o.d/2+2.4);if(!v)continue;hofHin(o.id,HOFT[o.id].leer);[o.x,o.z]=hofOrt(o.id,o.x,o.z);if(v[2])[o.w,o.d]=[o.d,o.w];for(const w of HOFT[o.id].wl||[])hofKasten(o.id,w)}
for(const o of HOF){const t=HOFT[o.id];for(const g of [t.g,t.sn,t.leer]){if(g===t.leer)kanten(g);shade(g);g.traverse(q=>{if(q.material===BH.schein||q.material===BH.glas||q.schild){q.castShadow=false;q.receiveShadow=q.material!==BH.schein}});fest(g);g.matrixAutoUpdate=true}}
/* Was steht, was nicht: Gruppen, Wände, Stationen, Leute */
function hofDress(){hofBau&&hofGeruest(false);hofBau=null;hofZeigen()}
function hofZeigen(){hofK=S.hof.join();for(let i=BAUTEN.length-1;i>=0;i--)if(BAUTEN[i].hof||BAUTEN[i].leer){const b=BAUTEN.splice(i,1)[0],t=HOFT[b.hof||b.leer];if(b.hof&&!(t.wd=t.wd||[]).includes(b))t.wd.push(b)}
  for(const o of HOF){const t=HOFT[o.id],da=hofDa(o.id);t.g.visible=da;t.g.position.y=t.sn.position.y=0;t.leer.visible=!da&&(o.id!=='riesen'||HOF.every(q=>q===o||hofDa(q.id)));BAUTEN.push(...(da?t.wd||[]:t.wl||[]))}
  for(const s of HUB){const id=HOFHUB[s.n];if(id)s.an=hofDa(id);if(s.hof)s.an=HOFT[s.hof].leer.visible}hubT=0}
const hofPreis=o=>preis(o.c),hofGeht=o=>!hofDa(o.id)&&(o.id!=='riesen'||HOF.every(q=>q===o||hofDa(q.id)));
function hofBauen(id){const o=HOF.find(q=>q.id===id);if(!o||!hofGeht(o))return toast('Erst muss alles andere stehen',2.4);if(NET.gast)return toast('Das macht der Gastgeber');if(hofBau)return toast('Eins nach dem anderen, die bauen noch');const c=hofPreis(o);if(S.cash<c)return toast('Dafür fehlen noch '+eur(c-S.cash),2.4);
  S.cash-=c;S.hof.push(id);if(!frei())S.ruf=(S.ruf||0)+1;hofZeigen();hofLos(id);toast(o.n+' wird gebaut. Platz da!',2.6);beep([392,494,587,784],.09);hud(true);save();return true}
function hofLos(id){hofBau={id,t:0};hofGeruest(true)}
function hofGeruest(an){const b=hofBau;if(!b)return;if(an){const o=HOF.find(q=>q.id===b.id),g=b.g=new THREE.Group();pjGeruest(g,o.x,0,o.z+o.d/2+.7,o.w,o.id==='riesen'?10:o.id==='wasch'||o.id==='bude'?3:5);scene.add(g)}else if(b.g){scene.remove(b.g);b.g.traverse(q=>{if(q.geometry)q.geometry.dispose()});b.g=null}}
function hof(dt){if(S.hof.join()!==hofK){const neu=S.hof.find(id=>!hofK.split(',').includes(id));hofGeruest(false);hofBau=null;hofZeigen();if(neu&&NET.gast)hofLos(neu)}
  for(const o of HOF)HOFT[o.id].sn.visible=map===4&&HOFT[o.id].g.visible;BHLEUTE.forEach((p,i)=>{if(!hofDa(HOFLEUTE[i]))p.g.visible=false,p.rf=null});if(bhTeller&&!hofDa('haendler'))bhTeller.visible=false;
  const b=hofBau;if(!b)return;b.t+=dt;const o=HOF.find(q=>q.id===b.id),t=HOFT[b.id],q=clamp(b.t/hofZeit,0,1),y=-14*(1-smooth(0,1,q));t.g.position.y=t.sn.position.y=y;if(Math.random()<dt*20)puff(o.x+(Math.random()-.5)*o.w,.5,o.z+(Math.random()-.5)*o.d,2.2,0xd8d0c2,1);if((b.k=(b.k||0)-dt)<0){b.k=.35+Math.random()*.4;klang(700+Math.random()*500,260,.07,.1*nah(o.x,o.z,60),{typ:'square'})}
  if(q>=1){hofGeruest(false);hofBau=null;t.g.position.y=t.sn.position.y=0;toast(o.n+' steht!',2.4);beep([523,659,784,1047],.12);firmaMalenSanft()}}
for(const o of HOF)if(o.id!=='buero')hubNeu({n:o.n,k:'',x:o.ring[0],z:o.ring[1],r:2.2,klein:1,hof:o.id,tu:()=>hofBauen(o.id)});
for(const s of HUB)if(s.hof)Object.defineProperty(s,'k',{get:()=>{const o=HOF.find(q=>q.id===s.hof);return o.n+' bauen, '+eur(hofPreis(o))}});
/* Seite „Firma“, Abschnitt Bauhof */
FI_TEILE.push(()=>{const l=HOF.filter(o=>!hofDa(o.id));return'<h3>Bauhof</h3>'+(l.length?l.map(o=>`<div class="row"><span><b>${o.n}</b><small>${o.t}</small></span><button class="go" data-tu="hof" data-id="${o.id}" ${hofGeht(o)&&S.cash>=hofPreis(o)&&!hofBau?'':'disabled'}>${eur(hofPreis(o))}</button></div>`).join('')+'<p class="foot">Händler und Werkstatt gehen auch ohne Gebäude, hier im Menü.</p>':'<p class="foot">Alles steht. Schöner wird’s nicht.</p>')});
FI_TU.hof=b=>{if(hofBauen(b.dataset.id)){const o=HOF.find(q=>q.id===b.dataset.id);panel(null);if(Math.hypot(V[cur].x-o.x,V[cur].z-o.z)>45)toast('Auf dem Bauhof wird gehämmert',2.4)}};
/* Riesen parken in der Halle, solange Platz ist: die ersten drei */
const hofPlatz=i=>{if(!S.hof.includes('riesen'))return null;const l=V.map((v,q)=>q).filter(q=>V[q].g>1.35),n=l.indexOf(i);return n>=0&&n<3?[HALLE[n],-38.6-(i===3?.6:0)]:null};
