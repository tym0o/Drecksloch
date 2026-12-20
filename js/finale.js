/* ---------- Finale: die Firmenzentrale im Tiefen Wald, danach der Abspann ----------
   Ein Bauprojekt wie die anderen (projekte.js), nur braucht es alle sieben Maschinen und vorher alle anderen Projekte (braucht).
   Zwei Schritte zählen anders: Mischer füllen geht nur mit dem Radlader, die Einweihungsrunde nur mit dem Bike */
const FIN_RUNDE=[[-11,172],[8,170],[16,188],[8,170],[-11,172]],FIN_M=[-9,163]; // Wegpunkte der Runde, Platz vom Betonmischer
PJ_ZAHL.runde=(r,a,s)=>{const n=FIN_RUNDE.length;if(!NET.gast&&(s.v|0)<n){const p=FIN_RUNDE[s.v|0];if(Math.hypot(bi.x-p[0],bi.z-p[1])<6&&Math.abs(bi.v)>.5){s.v=(s.v|0)+1;changed=true;beep([660,880],.06)}}const p=FIN_RUNDE[Math.min(n-1,s.v|0)];a.ort=[p[0],p[1],0];return[s.v|0,n]};
/* Betonmischer, steht nur solange der Radlader dran ist */
const finMischer=(()=>{const g=new THREE.Group(),t=new THREE.Group();klotz(g,3.4,.3,2.4,M.dk,0,.5,0);for(const x of [-1.3,1.3])for(const z of [-.9,.9])klotz(g,.25,1.2,.25,M.dk,x,0,z);for(const x of [-1.6,1.6])klotz(g,.3,2.4,.5,BH.gelb,x,1.7,0);t.position.set(0,2.5,0);t.rotation.x=-.5;g.add(t);const k=new THREE.Group();t.add(k);const c=new THREE.Mesh(new THREE.CylinderGeometry(.75,1.3,2.2,16,1,true),new THREE.MeshStandardMaterial({color:0xd96a1e,roughness:.6,side:THREE.DoubleSide}));c.position.y=.7;k.add(c);const b=new THREE.Mesh(new THREE.CylinderGeometry(1.3,.8,1,16),M.or);b.position.y=-.85;k.add(b);for(let i=0;i<4;i++)klotz(k,.12,2.6,.12,BH.weiss,Math.cos(i*1.571)*1.22,.1,Math.sin(i*1.571)*1.22);shade(g);g.visible=false;scene.add(g);return{g,k,t:0}})();
{const braucht=['damm','bruecke','raffinerie','pass','holzwerk','zement','mine'];
PROJ.push({id:'zentrale',map:5,name:'Firmenzentrale',titel:'Die Firmenzentrale',giver:'Du selbst',lohn:250000,ruf:20,schild:[-6,181],dreh:.5,mitte:[-28,25,172],r:64,kran:[-44,164],weit:600,zeit:80,kinoT:13,baeume:true,braucht,
  text:'Dein größtes Ding: die eigene Zentrale, mitten im Wald. Hier muss jede deiner sieben Maschinen einmal ran.',
  schritte:[{art:'roden',t:'Wald roden',kurz:'Holzfäller',tipp:'Alle Bäume in der orangen Fläche fällen. Das kann nur der Holzfäller',z:[-26,172,11,7,0,4],einheit:' Bäumen'},
    {art:'tief',t:'Baugrube ausheben',kurz:'Bagger',tipp:'Zwei Meter runter für den Keller. Rot muss raus',z:[-33,172,3.6,3.6,0,2]},
    {art:'liefern',t:'Schotter anliefern',kurz:'Kipper, am grünen Strahl abkippen',tipp:'40 m³ Schotter am Strahl abkippen. Kalle kann das auch',ort:[-18,172,5],menge:40,einheit:' m³',mag:pbKies},
    {art:'liefern',t:'Betonmischer füllen',kurz:'Radlader',tipp:'Schotter vom Haufen mit dem Radlader in den Mischer kippen, 9 m³',ort:[...FIN_M,3.6],menge:9,einheit:' m³',mag:p=>p.g>.3&&Math.hypot(rl.x-FIN_M[0],rl.z-FIN_M[1])<9*rl.g&&!(kp.tilt>.2&&Math.hypot(kp.x-FIN_M[0],kp.z-FIN_M[1])<12),
      malen(){const m=finMischer;m.g.visible=true;m.t=time+1;m.g.position.set(FIN_M[0],rhAt(...FIN_M)+.3,FIN_M[1]);return false}},
    {art:'platt',t:'Vorplatz ebnen',kurz:'Raupe',tipp:'Den Schotter mit der Raupe auf eine Höhe ziehen',z:[-18,172,5,5,0,4.2]},
    {art:'fest',t:'Vorplatz walzen',kurz:'Walze, auf 90 %',tipp:'Mit der Walze drüber, bis alles zu 90 % fest ist',z:[-18,172,5,4.6,0,4.2]},
    {art:'runde',t:'Einweihungsrunde',kurz:'Bike, immer dem grünen Strahl nach',tipp:'Einmal raus zur Straße und zurück, mit dem Bike. Der Strahl zeigt, wohin',einheit:' Punkten'}],
  rodet:[[-36,172,14],[-26,172,14],[-17,172,11],[-30,182,9],[-30,162,9]],sperren:[[-34,172,9.6,9.6,0,4.3],[-18.2,172,6.4,7.4,0,4.3]],trimm:[[-28,172,16.4,10.4,0,4.3]],
  waende:[[-34,172,0,7.1,7.1,60],[-16,177,0,1.9,1.5,7],[-13.4,165.4,0,.3,.3,9],[-16.4,165.4,0,.3,.3,9],[-19.4,165.4,0,.3,.3,9]],
  bau(r){const Y=4.3,X=-34,Z=172,E=3.3,HH=11,b=PB.beton,b2=PB.beton2,glas=new THREE.MeshStandardMaterial({color:0x3f7391,emissive:0xffcf87,emissiveIntensity:.06,roughness:.12,metalness:.55});
    r.teil(0,.1,3,g=>{pbPlatte(g,X,Y,Z,19,19);pbPlatte(g,-18.2,Y,Z,12.8,14.8);for(let i=0;i<6;i++)klotz(g,12.6,.03,.08,b2,-18.2,Y+.05,Z-6.2+i*2.5);for(let i=0;i<5;i++)klotz(g,.08,.03,14.6,b2,-23.4+i*2.6,Y+.05,Z)});
    /* Turm: Stockwerk für Stockwerk, mit Kern, Glas und Streifen in Firmenfarbe */
    for(let i=0;i<HH;i++)r.teil(.06+i*.055,.2+i*.055,4+i*E+2,g=>{const y=Y+i*E,w=i?13.2:14.2;klotz(g,w+.5,.32,w+.5,i%5===4?BH.gelb:b,X,y+E-.1,Z);klotz(g,w-.8,E,w-.8,i?glas:BH.fenster,X,y+E/2,Z);for(const s of [-1,1])for(const t of [-1,1])klotz(g,1.1,E,1.1,b,X+s*(w/2-.4),y+E/2,Z+t*(w/2-.4));for(let k=1;k<6;k++){const q=-w/2+w*k/6;for(const s of [-1,1]){klotz(g,.16,E,.2,M.dk,X+q,y+E/2,Z+s*(w/2-.36));klotz(g,.2,E,.16,M.dk,X+s*(w/2-.36),y+E/2,Z+q)}}});
    /* Eingang mit Vordach */
    r.teil(.3,.5,6,g=>{klotz(g,4.4,.35,7,BH.gelb,X+9,Y+3.6,Z);for(const s of [-1,1])cyl(.16,3.5,M.st,g,X+10.8,Y+1.75,Z+s*3,'y',12);klotz(g,.2,2.9,3.4,M.gl,X+7.1,Y+1.5,Z);klotz(g,.26,3,.16,M.ch,X+7.16,Y+1.5,Z);const o=schrift(g,'ZENTRALE',4.4,.9,X+11.23,Y+4.3,Z,1.5708,'#ffb700','#26302f');klotz(g,.12,1.1,4.8,M.dk,X+11.15,Y+4.3,Z)});
    /* Dach: Schilder auf allen Seiten, Hubschrauberplatz, Antenne */
    const D=Y+HH*E;r.teil(.68,.86,12,g=>{klotz(g,13.7,.5,13.7,b2,X,D+.2,Z);for(let i=0;i<4;i++){const a=i*1.5708,x=X+Math.sin(a)*6.5,z=Z+Math.cos(a)*6.5;klotz(g,12,4.2,.4,M.dk,x,D+2.5,z,a);const o=schrift(g,'DRECKSLOCH',11,2.6,X+Math.sin(a)*6.74,D+2.5,Z+Math.cos(a)*6.74,a,'#ffb700');if(S.firma){g.remove(o);const p=new THREE.Mesh(new THREE.PlaneGeometry(11.4,3.8),fiBild.schild.m);p.position.copy(o.position);p.rotation.y=a;g.add(p)}}
      cyl(4.6,.3,b,g,X,D+4.9,Z,'y',40);const t=new THREE.Mesh(new THREE.TorusGeometry(3.9,.14,6,48),BH.gelb);t.rotation.x=1.5708;t.position.set(X,D+5.08,Z);g.add(t);bodenAuf(g,X,D+5.09,Z);klotz(g,11.6,.3,11.6,b2,X,D+4.6,Z);cyl(.12,9,M.st,g,X-5,D+9,Z-5,'y',8);cyl(.06,4,M.rd,g,X-5,D+15,Z-5,'y',8)});
    /* Goldener Bagger auf dem Sockel */
    r.teil(.8,.94,8,g=>{const o=new THREE.Group();klotz(g,4,1.7,3.2,b,-16,Y+.8,177);klotz(g,4.3,.25,3.5,b2,-16,Y+1.7,177);schrift(g,'AUS DRECK GEMACHT',3.6,.5,-16,Y+.95,178.62,0,'#1f1a15');o.position.set(-16.3,Y+1.8,177);o.rotation.y=.35;g.add(o);const m=M.gold;for(const s of [-1,1]){klotz(o,2.5,.5,.45,m,0,.3,s*.7);cyl(.27,.47,m,o,-1.2,.3,s*.7,'z',12);cyl(.27,.47,m,o,1.2,.3,s*.7,'z',12)}klotz(o,1.9,.75,1.5,m,-.25,1,0);klotz(o,.8,.85,.7,m,.35,1.65,-.35);const a=klotz(o,2.2,.28,.3,m,1.5,2.1,.25);a.rotation.z=.75;const c=klotz(o,1.6,.24,.26,m,2.75,2.25,.25);c.rotation.z=-.95;klotz(o,.6,.55,.75,m,3.2,1.45,.25).rotation.z=.3});
    r.teil(.86,1,9,g=>{for(const [i,x] of [-13.4,-16.4,-19.4].entries()){cyl(.07,8,M.st,g,x,Y+4,165.4,'y',8);const f=new THREE.Mesh(new THREE.PlaneGeometry(2.1,1.3),new THREE.MeshStandardMaterial({color:[0xffb700,0xf3f0e8,0xff7a1a][i],side:THREE.DoubleSide,roughness:.9}));f.position.set(x+1.1,Y+7.2,165.4);g.add(f)}for(const [x,z] of [[-12.6,178.8],[-23.6,178.8],[-23.6,165.2]])pbLampe(g,x,Y,z,z>170?3.14:0);const q=new THREE.Group();q.position.y=Y+.35;g.add(q);for(const z of [167.2,176.8]){klotz(g,4.4,.5,1.5,b2,-21.6,Y+.2,z);for(const x of [-22.8,-21.6,-20.4])busch(q,x,z,1)}});
    r.geruest(g=>{for(const s of [-1,1]){pjGeruest(g,X,Y,Z+s*8.2,14,22);pjGeruest(g,X+s*8.2,Y,Z,14,22,1.5708)}});
    r.tick=(dt,da)=>{glas.emissiveIntensity=.06+nachtN*.9;if(da&&Math.random()<dt*.6&&nachtN>.5)feuerwerk(X,D+14,Z)}},
  danach:()=>abspann()})}
/* H auf dem Dach, flach liegend */
function bodenAuf(p,x,y,z){for(const s of [-1,1])klotz(p,.5,.04,3.2,BH.weiss,x+s*1,y,z);klotz(p,1.6,.04,.5,BH.weiss,x,y,z)}
function feuerwerk(x,y,z){const c=[0xff5a3c,0xffd23c,0x58b8ff,0x8cff7a,0xff8ae0][Math.random()*5|0],a=x+(Math.random()-.5)*36,b=y+Math.random()*14,d=z+(Math.random()-.5)*36;for(let i=0;i<14;i++){const w=i*.449;puff(a+Math.cos(w)*3.4*Math.random(),b+Math.random()*3,d+Math.sin(w)*3.4*Math.random(),1.5,c,-.6)}rausch(900,200,.5,.12)}

/* ---- Abspann ---- */
const abs={an:false,t:0,T:38,f:0};
function abspannText(){const z=(a,b)=>`<p><b>${a}</b><span>${b}</span></p>`,n=S.firma?S.firma.name.replace(/&/g,'&amp;').replace(/</g,'&lt;'):'Deine Baufirma',c=FI_LOGO.length;
  return`<h2>${n}</h2><p class="gross">Aus einem Loch wurde eine Baufirma.</p>`+PROJ.filter(d=>pjFertig(d.id)).map(d=>z(d.name,WELT[d.map])).join('')+`<h3>Am Steuer</h3>`+z('Bagger, Raupe, Bike','du')+z('Kipper, Walze','du')+z('Holzfäller, Radlader','auch du')+`<h3>Die Mannschaft</h3>`+TL.map(t=>z(t.wer,t.n)).join('')+z('Betonmischer','hat sich sehr gedreht')+z('Catering','Currywurstbude')
  +`<h3>In Zahlen</h3>`+z('Bewegter Dreck',Math.round(S.dug||0).toLocaleString('de-DE')+' m³')+z('Volle Laster',S.loads|0)+z('Ruf',S.ruf|0)+z('Bauprojekte',PROJ.filter(d=>pjFertig(d.id)).length+' von '+PROJ.length)+`<h3>Niemand wurde verletzt</h3><p>Außer ein paar Tannen.</p><h2>Drecksloch</h2><p class="gross">Danke fürs Spielen! Und jetzt: weitergraben.</p>`}
function abspann(){if(!playing)return;panel(null);abs.an=true;abs.t=0;$('absText').innerHTML=abspannText();$('abspann').hidden=false;document.body.classList.add('kino');const d=PROJ.find(q=>q.id==='zentrale');if(map===d.map)kinoLos(d,abs.T+2);beep([392,523,659,784,1047],.2)}
function abspannEnde(){if(!abs.an)return;abs.an=false;$('abspann').hidden=true;if(kino.T)kinoEnde();document.body.classList.remove('kino');toast('Frei weiterbaggern! Es gibt immer was zu graben',3.4)}
$('absWeg').onclick=()=>abspannEnde();addEventListener('keydown',e=>{if(abs.an&&abs.t>1&&/^(Enter|Escape|Space)$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();abspannEnde()}},true);
function finale(dt){const m=finMischer;if(m.g.visible){m.k.rotation.y+=dt*1.6;if(time>m.t)m.g.visible=false}
  if(!abs.an)return;abs.t+=dt;const el=$('absText'),q=abs.t/abs.T;el.style.transform=`translateY(${lerp(innerHeight*.75,-el.scrollHeight-40,q)}px)`;if((abs.f-=dt)<0&&map===5){abs.f=.7;feuerwerk(-34,52,172)}if(q>=1)abspannEnde()}
FI_TEILE.push(()=>pjFertig('zentrale')?'<div class="row"><span><b>Abspann</b><small>Nochmal anschauen</small></span><button data-tu="abspann">Abspielen</button></div>':'');FI_TU.abspann=()=>abspann();
