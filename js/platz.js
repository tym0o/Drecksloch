/* ---------- Bauhof, übersichtlich: Platz in der Mitte, Straße, Grünstreifen, Denkmal je Welt und Hofplan ----------
   hofFarbe(x,z) sagt paint() (szene.js), welche Farbe der Hofboden hat. Nichts davon ändert Höhen oder wird gespeichert.
   Frei bleiben müssen die Spur vom Laster (z um -27.6), die Stellplätze (STELLE) und alle Stationen (HUB) */
const PL_X=0,PL_Z=-54,PL_B=25; // Denkmal in der Mitte, halbe Breite vom Platz
{const TEER1=col(0x4d5056),TEER2=col(0x575a60),SAND=col(0x9c8a6c);
 hofFarbe=(x,z)=>{if(z>-30.3&&z<-25)return (Math.floor(x*2.3)+Math.floor(z*2.9))%3?TEER1:TEER2;
  if((x<-55.6||x>56.4)&&z<=-30.3)return SAND;return YD}}
/* Grünstreifen: [x, z vorn, z hinten, Breite] */
const PL_GRUEN=[[-24.2,-71.6,-76.2,1.7],[24.2,-71.6,-76.2,1.7],[-27.6,-46.8,-49.6,2.6],[27.6,-47.6,-51.6,2.6],[-57,-32,-37,1.6]];
const plG=new THREE.Group();scene.add(plG);
{const g=plG,baum=(x,z,s)=>{cyl(.13*s,1.7*s,BH.holz,g,x,.4+.85*s,z,'y',8);for(const [a,b,c,r] of [[0,2.3,0,1],[.45,1.9,.3,.7],[-.4,2,-.35,.75]]){const k=new THREE.Mesh(brocken(1),BH.beet);k.position.set(x+a*s,.4+b*s,z+c*s);k.scale.setScalar(.95*r*s);g.add(k)}};
 for(const [x,a,b,w] of PL_GRUEN){if(!w)continue;const l=a-b,z=(a+b)/2;klotz(g,w,.42,l,BH.boden,x,.21,z);klotz(g,w-.3,.12,l-.3,BH.beet,x,.42,z);wand(x,z,w,l,.9);baum(x,z,1.15);for(const s of [-1,1]){busch(g,x,z+s*(l/2-.75),.8);for(let i=0;i<3;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.11,6,5),[M.rd,BH.gelb,BH.weiss][i]);f.position.set(x-.45+i*.45,.62,z+s*(l/2-1.5));g.add(f)}}}
 /* Denkmal: runder Sockel mit Blumenring */
 cyl(2,.4,BH.boden,g,PL_X,.2,PL_Z,'y',28);cyl(1.75,.14,BH.beet,g,PL_X,.42,PL_Z,'y',28);cyl(1.15,1.1,M.dk,g,PL_X,.75,PL_Z,'y',20);cyl(1.25,.12,BH.gelb,g,PL_X,1.33,PL_Z,'y',20);
 for(let i=0;i<14;i++){const w=i*6.283/14,f=new THREE.Mesh(new THREE.SphereGeometry(.12,6,5),[M.rd,BH.gelb,BH.weiss][i%3]);f.position.set(PL_X+Math.cos(w)*1.5,.6,PL_Z+Math.sin(w)*1.5);g.add(f)}wand(PL_X,PL_Z,3.4,3.4,4);
 for(const [t,x,p] of [['GROSSGERÄT',-68,0],['MATERIAL',57,0]])bodenText(g,t,7,1.2,x,-26.4,'#f3f0e8');
 shade(g);g.traverse(o=>{if(o.schild)o.castShadow=false});fest(g)}
/* Pflaster: ein Bild über den ganzen Platz, liegt knapp über dem Boden */
const PL_V=-30.6,PL_H=-76.8;
{const W=1024,L=PL_V-PL_H,HH=Math.round(W*L/(PL_B*2)),k=W/(PL_B*2),c=document.createElement('canvas');c.width=W;c.height=HH;const g=c.getContext('2d'),X=x=>(x+PL_B)*k,Y=z=>(z-PL_H)*k,Q=1.25;
 for(let j=0;j<L/Q;j++)for(let i=-1;i<PL_B*2/Q+1;i++){const v=hash(i+.5,j+7.5),d=Math.hypot((i+(j%2?.5:0)+.5)*Q-PL_B,(j+.5)*Q+PL_H-PL_Z),ring=d>5.4&&d<7||d>15.4&&d<16.8;g.fillStyle=ring?`hsl(${14+v*6},38%,${47+v*6}%)`:`hsl(${36+v*8},${15+v*6}%,${66+v*9}%)`;g.fillRect((i+(j%2?.5:0))*Q*k+1,j*Q*k+1,Q*k-1.6,Q*k-1.6)}
 g.globalCompositeOperation='destination-over';g.fillStyle='#8d8471';g.fillRect(0,0,W,HH);g.globalCompositeOperation='source-over';
 /* Rand und Weg vom Tor zur Mitte */g.strokeStyle='#8a5a44';g.lineWidth=.9*k;g.strokeRect(.45*k,.45*k,W-.9*k,HH-.9*k);
 for(const s of [-1,1]){g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=.16*k;g.setLineDash([1.6*k,1.1*k]);g.beginPath();g.moveTo(X(s*7.6),Y(PL_V));g.lineTo(X(s*7.6),Y(PL_Z+13.6));g.stroke();g.setLineDash([])}
 for(const [sx,,b] of STELLE)if(Math.abs(sx)<PL_B){g.fillStyle='rgba(60,54,46,.38)';g.fillRect(X(sx-b),Y(-38.1),b*2*k,7.6*k)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=isTouch?2:8;const m=new THREE.Mesh(new THREE.PlaneGeometry(PL_B*2,L),new THREE.MeshStandardMaterial({map:t,roughness:1,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.rotation.x=-Math.PI/2;m.position.set(0,.02,(PL_V+PL_H)/2);m.receiveShadow=true;m.updateMatrix();scene.add(m)}
/* Was auf dem Sockel steht: in jeder Welt etwas anderes */
const PL_GOLD=mat(0xffc02e,{roughness:.28,metalness:.65}),PL_BAU=[
 g=>{box(1.5,.35,.9,PL_GOLD,g,0,.2,0);box(1.1,.6,.9,PL_GOLD,g,-.15,.7,0);box(.5,.7,.5,PL_GOLD,g,.15,1.25,.18);const a=box(1.5,.2,.2,PL_GOLD,g,.95,1.45,-.15);a.rotation.z=.6;const b=box(1.1,.16,.16,PL_GOLD,g,1.85,1.45,-.15);b.rotation.z=-1;box(.45,.4,.5,PL_GOLD,g,2.1,.85,-.15)},
 g=>{const m=mat(0x4f9a3a,{roughness:.6});plKugel(g,m,0,.55,0,.85,.6,.75);plKugel(g,m,.55,1.05,0,.55,.42,.6);for(const s of [-1,1]){plKugel(g,m,.65,1.45,s*.32,.2,.22,.2);plKugel(g,BH.weiss,.76,1.5,s*.33,.13,.14,.12);plKugel(g,M.dk,.86,1.51,s*.34,.06,.07,.06);plKugel(g,m,-.35,.35,s*.75,.6,.3,.3)}cyl(.62,.05,BH.gelb,g,.5,1.62,0,'y',16);cyl(.4,.3,BH.gelb,g,.48,1.78,0,'y',16)},
 g=>{const m=mat(0x4f8a45,{roughness:.8});plKugel(g,m,0,1.2,0,.42,1.25,.42);for(const s of [-1,1]){const y=s>0?1.3:1;box(.6,.24,.24,m,g,s*.55,y,0);plKugel(g,m,s*.85,y+.4,0,.17,.55,.17)}for(const z of [-.2,.2])box(.08,.2,.3,M.dk,g,.4,1.8,z);box(.06,.05,.6,M.dk,g,.4,1.88,0);cyl(.75,.06,BH.holz,g,0,2.35,0,'y',18);cyl(.38,.35,BH.holz,g,0,2.52,0,'y',16)},
 null,
 g=>{plKugel(g,BH.weiss,0,.6,0,.8,.72,.8);plKugel(g,BH.weiss,0,1.55,0,.55,.52,.55);plKugel(g,BH.weiss,0,2.25,0,.38,.37,.38);const n=new THREE.Mesh(new THREE.ConeGeometry(.08,.45,8),M.or);n.rotation.z=-1.57;n.position.set(.55,2.25,0);g.add(n);for(const s of [-1,1])plKugel(g,M.dk,.33,2.36,s*.14,.05,.05,.05);for(const y of [1.4,1.7])plKugel(g,M.dk,.52,y,0,.06,.06,.06);cyl(.45,.05,BH.gelb,g,0,2.5,0,'y',16);cyl(.33,.25,BH.gelb,g,0,2.62,0,'y',16)},
 g=>{for(const [x,z,y] of [[0,-.4,.3],[0,.4,.3],[0,0,1]])cyl(.36,1.9,BH.holz,g,x,y,z,'x',14);const s=box(1.5,.08,.08,M.wood,g,.1,2.05,0);s.rotation.z=.9;const k=box(.5,.4,.08,M.ch,g,-.25,1.55,0);k.rotation.z=.9},
 g=>{const a=box(1.5,1.1,1.2,BH.weiss,g,0,.55,0);a.rotation.y=.3;const b=box(1,.8,.9,BH.weiss,g,.1,1.5,0);b.rotation.y=-.4;const s=box(.1,1.7,.1,BH.holz,g,-.2,2.3,.1);s.rotation.z=.5;const k=box(1,.13,.13,M.dk,g,-.6,3,.1);k.rotation.z=.5},
 g=>{for(const [x,z,hh,r,c,n] of [[0,0,2.3,.42,0x35c46a,0],[.6,.3,1.5,.3,0x3aa0ff,-.35],[-.55,.3,1.7,.3,0xff5a5a,.3],[.1,-.6,1.3,.28,0xb06aff,.1]]){const m=mat(c,{roughness:.15,metalness:.2});const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,hh,6),m);o.position.set(x,hh/2,z);o.rotation.z=n;g.add(o);const t=new THREE.Mesh(new THREE.ConeGeometry(r,r*1.6,6),m);t.position.set(x-Math.sin(n)*(hh/2+r*.8),hh/2+Math.cos(n)*(hh/2+r*.8),z);t.rotation.z=n;g.add(t)}},
 g=>{const r=new THREE.Mesh(new THREE.TorusGeometry(1,.16,10,28),PL_GOLD);r.position.y=1.45;g.add(r);for(let i=0;i<8;i++){const w=i*.7854,e=box(.42,.34,.5,M.rd,g,Math.cos(w)*1.15,1.45+Math.sin(w)*1.15,0);e.rotation.z=w;if(i<4)box(2,.1,.1,M.dk,g,0,1.45,0).rotation.z=w}box(.3,1.4,.3,M.dk,g,0,.7,-.35);box(1,.15,.9,M.dk,g,0,.08,-.1)},
 g=>{const m=mat(0x7a4a2a,{roughness:.7});box(2,.25,.95,M.dk,g,.1,.13,0);box(1.9,.5,.85,m,g,.1,.5,0);plKugel(g,m,.95,.6,0,.45,.4,.44);box(.95,1.7,.85,m,g,-.4,1.5,0);box(1.05,.2,.95,BH.weiss,g,-.4,2.35,0);for(let i=0;i<4;i++)box(.06,.06,.5,BH.gelb,g,.12+i*.02,.95+i*.35,0)},
 g=>{box(1.7,.3,1.2,BH.boden,g,0,.15,0);box(.26,2.9,.26,BH.gelb,g,-.65,1.6,0);const a=box(1.7,.22,.22,BH.gelb,g,.1,2.95,0);a.rotation.z=.08;const s=box(.9,.12,.12,BH.gelb,g,-.35,2.55,0);s.rotation.z=.8;cyl(.03,.9,M.dk,g,.75,2.55,0,'y',6);plKugel(g,M.dk,.75,1.65,0,.52,.52,.52);cyl(.12,.2,M.dk,g,.75,2.15,0,'y',10);for(const [x,z] of [[.5,.35],[-.1,-.4],[.2,.45]]){const b=box(.3,.2,.2,M.rd,g,x,.4,z);b.rotation.y=x*3}}];
function plKugel(p,m,x,y,z,a,b,c){const o=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),m);o.position.set(x,y,z);o.scale.set(a,b,c);p.add(o);return o}
let plDenk=null,plWelt=-1;
function plDress(){if(plWelt===map)return;plWelt=map;if(plDenk){scene.remove(plDenk);plDenk.traverse(o=>{if(o.geometry)o.geometry.dispose()})}const q=plDenk=new THREE.Group(),f=new THREE.Group();PL_BAU[map]?.(f);f.rotation.y=-.75;f.position.y=1.39;q.add(f);
  klotz(q,2.5,.5,.1,M.dk,0,.95,1.2);schrift(q,WELT[map].toUpperCase(),2.3,.4,0,.95,1.27,0,'#ffb700');shade(q);q.traverse(o=>{if(o.schild)o.castShadow=false});fest(q);q.position.set(PL_X,0,PL_Z);q.matrixAutoUpdate=true;scene.add(q)}
/* ---- Hofplan: alles auf einen Blick, antippen und schon da (in Knallhart läuft man selbst) ---- */
const PL_LISTE=[['Machen lassen',[['Werkstatt','🔧'],['Händler','🚜'],['Umkleide','👕'],['Waschplatz','🫧'],['Currywurst','🌭']]],['Arbeit',[['Aufträge','📋'],['Firma','🏢'],['Baustoffe','🧱'],['Weltenbus','🚌']]],['Material',[['Tanksäule','⛽'],['Schotter','🪨'],['Erzankauf','💎'],['Riesenhalle','🏭']]],['Großgerät',[['Teermaschine','🛣️'],['Tankwagen','🛢️'],['Mobilkran','🏗️'],['Brecher','⚙️'],['Schaufelrad','🎡']]]];
const plOrte=()=>{const fest2={'Tanksäule':[SAEULE.x,SAEULE.z+2.6],Schotter:[SILO.x,SILO.z+4],Erzankauf:[ANKAUF.x,ANKAUF.z+3],Waschplatz:[-42.8,-36.4],Riesenhalle:[93,-29.5]},o={...fest2};for(const s of HUB)if(!s.frei&&s.an!==false&&!s.hof&&!o[s.n])o[s.n]=[s.x,s.z];for(const p of DPARK){const s=HUB.find(q=>q.n===p.n&&!q.hof&&q.x<-80);if(s)o[p.n]=[s.x,s.z]}return o};
/* Vom Tor aus gesehen, mit Blick auf den Platz  */
const plWo=o=>Math.abs(o[0])>40?(o[0]>0?'die Straße rechts runter':'die Straße links runter'):o[1]<-70?'hinten am Platz':o[0]>0?'rechts am Platz':'links am Platz';
function plMalen(){const o=plOrte(),v=fuss.an?fuss:V[cur];$('hofplanX').innerHTML=PL_LISTE.map(([t,l])=>{const k=l.filter(([n])=>o[n]).map(([n,i])=>{const m=Math.round(Math.hypot(o[n][0]-v.x,o[n][1]-v.z));return`<button data-ort="${n}"><i>${i}</i><b>${n}</b><small>${m<8?'gleich hier':m+' m '+plWo(o[n])}</small></button>`}).join('');return k?`<h3>${t}</h3><div class="orte">${k}</div>`:''}).join('')+`<p class="klein">${hart()?'In Knallhart läufst du selbst':'Antippen bringt dich zu Fuß hin. Die Maschine bleibt stehen, wo sie ist'}</p>`}
function plAuf(){if(BAT.an||!playing)return;if(plWeit())return toast('Der Hofplan geht nur auf dem Bauhof',2.2);panel('hofplan')}
const plWeit=()=>{const v=fuss.an?fuss:V[cur];return hofD(v.x,v.z)>18};
function plHin(n){const o=plOrte()[n];if(!o)return;if(hart()){panel(null);return toast(n+': '+plWo(o),3)}
  panel(null);if(smIch||fuss.auf||!fuss.an)ausEin();if(!fuss.an||smIch||fuss.auf)return;Object.assign(fuss,{x:o[0],z:o[1],v:0,vx:0,vz:0,luft:0,vy:0,yaw:Math.PI/2});fuss.y=fuss.gy=rhAt(fuss.x,fuss.z);orb.yaw=Math.PI/2;look.set(fuss.x,fuss.y+1.4,fuss.z);hubT=0;beep([520,780],.05)}
$('hofplanX').onclick=e=>{const b=e.target.closest('[data-ort]');if(b)plHin(b.dataset.ort)};$('hofplanZu').onclick=()=>panel(null);
hubNeu({n:'Hofplan',k:'Hofplan ansehen',x:PL_X,z:PL_Z+4.6,r:1.6,klein:1,tu:plAuf});
{const b=$('bPlan');b.onclick=()=>{b.blur();plAuf()}}
