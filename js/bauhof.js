/* ---------- Bauhof: Hallen, Büro, Händler, Pausenbude, Waschplatz und die Leute dort ----------
   Steht in jeder Welt gleich hinter der Laderampe (z kleiner als YARD). Feste Wände stehen in BAUTEN (stoss.js).
   Stationen (HUB): hinlaufen oder hinfahren, dann Enter oder der Knopf unten rechts. Die Fahrspur vom Laster (z um -27.6) bleibt frei */
const bhG=new THREE.Group(),bhSchnee=new THREE.Group();scene.add(bhG);
const BH={wand:mat(0xd9d5cb,{roughness:.85}),wand2:mat(0xb9b4a8,{roughness:.9}),dach:mat(0x3b4147,{roughness:.7}),boden:mat(0x8d8981,{roughness:1}),innen:mat(0x6f6b64,{roughness:1}),weiss:mat(0xf3f0e8,{roughness:.8}),gelb:mat(0xffb700,{roughness:.6}),blau:mat(0x2b76c4,{roughness:.6}),gruen:mat(0x3f7d45,{roughness:.8}),holz:mat(0x9c7446,{roughness:.9}),reifen:mat(0x1c1b1a,{roughness:1}),beet:mat(0x4b7f35,{roughness:1}),
  glas:new THREE.MeshStandardMaterial({color:0x9fd0e6,transparent:true,opacity:.26,roughness:.08,metalness:.2,envMapIntensity:1.3,depthWrite:false}),fenster:new THREE.MeshStandardMaterial({color:0x35505f,emissive:0xffcf87,emissiveIntensity:0,roughness:.12,metalness:.2}),licht:new THREE.MeshStandardMaterial({color:0xfff7e0,emissive:0xffe6ae,emissiveIntensity:.25,roughness:.4}),
  schein:new THREE.MeshBasicMaterial({map:dt64,color:0xffd48a,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),schnee:mat(0xf4f8fc,{roughness:.9})};
/* Klotz ohne Fase, spart Dreiecke. wand() trägt ihn gleich als Hindernis ein */
const klotz=(p,w,hh,d,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),m);o.position.set(x,y,z);o.rotation.y=ry;p.add(o);return o};
const wand=(x,z,l,b,h=9)=>BAUTEN.push({x,z,yaw:0,l:l/2,b:b/2,h});
const rippen=(p,x0,x1,y,hh,z,m,d=.06,s=.62)=>{const n=Math.round((x1-x0)/s);for(let i=0;i<=n;i++)klotz(p,.12,hh,d,m,x0+(x1-x0)*i/n,y,z)};
const rippenZ=(p,z0,z1,y,hh,x,m,s=.62)=>{const n=Math.round((z1-z0)/s);for(let i=0;i<=n;i++)klotz(p,.06,hh,.12,m,x,y,z0+(z1-z0)*i/n)};
const tonne=(p,x,z,m,y=0)=>{cyl(.29,.86,m,p,x,y+.43,z,'y',16);for(const q of [.06,.3,.58,.82])cyl(.305,.035,m,p,x,y+q,z,'y',16)};
const palette=(p,x,z,y=0,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);for(const q of [-.36,0,.36])klotz(g,1.2,.09,.1,BH.holz,0,.05,q);for(let i=0;i<5;i++)klotz(g,.14,.025,.82,BH.holz,-.5+i*.25,.11,0);return g};
const kegel=(p,x,z)=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.22,.7,12),M.or);c.position.set(x,.4,z);p.add(c);klotz(p,.5,.06,.5,M.dk,x,.04,z);const w=new THREE.Mesh(new THREE.CylinderGeometry(.1,.145,.15,12),M.wh);w.position.set(x,.44,z);p.add(w)};
const busch=(p,x,z,s=1)=>{const k=new THREE.Mesh(brocken(1),BH.beet);k.position.set(x,.35*s,z);k.scale.set(.55*s,.5*s,.55*s);p.add(k)};
const strich=(p,x0,z0,x1,z1,m=BH.weiss,b=.14)=>{const l=Math.hypot(x1-x0,z1-z0);klotz(p,l,.03,b,m,(x0+x1)/2,.012,(z0+z1)/2,-Math.atan2(z1-z0,x1-x0))};
const feldMalen=(p,x,z,w,d,m)=>{const a=w/2,b=d/2;strich(p,x-a,z-b,x+a,z-b,m,.2);strich(p,x-a,z+b,x+a,z+b,m,.2);strich(p,x-a,z-b,x-a,z+b,m,.2);strich(p,x+a,z-b,x+a,z+b,m,.2)};
const bodenText=(p,t,w,hh,x,z,fg='#ffb700')=>{const o=schrift(p,t,w,hh,x,.035,z,0,fg);o.rotation.x=-Math.PI/2;return o};
const bhLampen=[];
function bhLaterne(x,z,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.userData.bleibt=true;bhG.add(g);klotz(g,.5,.4,.5,BH.boden,0,.2,0);cyl(.08,6.6,M.dk,g,0,3.5,0,'y',10);klotz(g,.09,.09,1.5,M.dk,0,6.7,.65);klotz(g,.34,.1,.8,M.dk,0,6.68,1.4);klotz(g,.26,.04,.68,BH.licht,0,6.61,1.4);const [fx,fz]=[Math.sin(ry),Math.cos(ry)];bhLampen.push([x+fx*1.4,6.5,z+fz*1.4]);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(11,11),BH.schein);s.rotation.x=-Math.PI/2;s.position.set(x+fx*2,.05,z+fz*2);s.renderOrder=1;s.userData.flach=s.userData.bleibt=true;bhG.add(s);BAUTEN.push({x,z,yaw:0,l:.25,b:.25,h:7})}
/* Halle mit Satteldach. f baut die Vorderseite */
function bhHalle(x,z,w,d,hh,m,m2,f){const g=new THREE.Group();g.position.set(x,0,z);bhG.add(g);klotz(g,w,.06,d,BH.innen,0,.0,0);klotz(g,w,hh,.25,m,0,hh/2,-d/2+.12);for(const s of [-1,1]){klotz(g,.25,hh,d,m,s*(w/2-.12),hh/2,0);rippenZ(g,-d/2+.2,d/2-.2,hh/2,hh-.2,s*(w/2+.02),m2)}
  const dach=ext([[-w/2-.5,0],[w/2+.5,0],[w/2+.5,.22],[0,1.75],[-w/2-.5,.22]],d+1,BH.dach,g,0,hh,0,.03);for(let i=0;i<9;i++)for(const s of [-1,1]){const r=klotz(g,w/2+.5,.07,.1,M.dk,s*(w/4+.25),hh+1.02,-d/2+i*d/8);r.rotation.z=-s*Math.atan2(1.53,w/2+.5)}
  const sn=ext([[-w/2-.5,.22],[0,1.77],[w/2+.5,.22],[w/2+.5,.5],[0,2.1],[-w/2-.5,.5]],d+1,BH.schnee,bhSchnee,x,hh,z,.06);f(g);wand(x,z,w,d,hh+2);return g}
/* Details für Waschplatz und Werkstatt: Lack, Schläuche, Regale und Werkzeug, mit Kanten wie bei den Maschinen */
function bhWaschDetail(q){const bl=BH.blau,gb=BH.gelb,blank=mat(0x4a8fc0,{roughness:.3,metalness:.2}),borste=mat(0x2a6f9e,{roughness:1}),nass=new THREE.MeshStandardMaterial({color:0x6fb1d6,transparent:true,opacity:.35,roughness:.05,depthWrite:false});
  // Bürsten an den Säulen, Walze oben, Düsenbalken, Rohre
  for(const z of [-1.9,1.9])for(const s of [-1,1]){const x=s*3.1;for(let i=0;i<14;i++)cyl(.62-.012*(i%2),.14,i%2?borste:blank,q,x,.6+i*.2,z,'y',18);cyl(.16,3.2,M.ch,q,x,2.1,z,'y',10)}
  cyl(.42,6.2,borste,q,0,4.15,-1.9,'x',20);for(let i=0;i<12;i++)cyl(.46,.04,blank,q,-2.9+i*.53,4.15,-1.9,'x',20);for(const s of [-1,1])box(.4,.7,.5,M.dk,q,s*3.4,4.15,-1.9);
  for(const z of [-1.9,1.9]){box(7.5,.12,.7,gb,q,0,5.93,z);for(let i=0;i<15;i++)box(.3,.06,.72,i%2?M.dk:gb,q,-3.5+i*.5,6.0,z);cyl(.07,6.4,M.ch,q,0,5.15,z+.35,'x',10);for(let i=0;i<9;i++){cyl(.035,.22,M.dk,q,-3+i*.75,4.95,z+.35,'y',8);box(.12,.025,.18,M.st,q,-3+i*.75,4.82,z+.35)}}
  for(const s of [-1,1]){cyl(.06,5.4,M.st,q,s*3.78,2.8,-1.9,'y',10);for(const y of [1,2.4,3.8])box(.14,.14,.2,M.st,q,s*3.78,y,-1.9)}
  // Bedienkasten mit Münzschlitz, Wasseranschluss, Schlauchtrommel, Lanze
  box(.9,1.6,.5,bl,q,-4.1,1.0,-2.9);box(.72,.5,.04,M.dk,q,-4.1,1.5,-2.63);box(.55,.16,.05,mat(0x7ef0a0,{roughness:.3,emissive:0x1d7a42,emissiveIntensity:.8}),q,-4.1,1.55,-2.61);for(let i=0;i<3;i++)box(.14,.1,.05,[M.rd,BH.gruen,gb][i],q,-4.35+i*.25,1.15,-2.62);box(.2,.28,.05,M.st,q,-4.1,.8,-2.62);box(.05,.14,.06,M.dk,q,-4.1,.85,-2.6);
  cyl(.38,.2,M.dk,q,-4.1,1.95,-2.9,'z',20);cyl(.24,.24,gb,q,-4.1,1.95,-2.9,'z',20);schlauch(q,[[-3.8,1.95,-2.7],[-3.5,1.2,-2.2],[-3.2,.4,-1.7],[-3.5,.12,-1.2]],.04);cyl(.03,.9,M.ch,q,-3.5,.34,-1.2,'y',8);box(.1,.14,.1,M.rd,q,-3.5,.84,-1.2);
  box(.25,2,.25,bl,q,4.1,1,-2.9);box(.9,.7,.5,M.wh,q,4.1,2.25,-2.9);box(.8,.22,.52,bl,q,4.1,2.6,-2.9);
  for(const x of [3.2,4.2]){cyl(.24,.5,mat(x<3.7?0xd8391b:0x2b76c4,{roughness:.6}),q,x,.28,-2.4,'y',14);cyl(.26,.06,M.dk,q,x,.55,-2.4,'y',14)}box(.5,.32,.04,M.dk,q,3.7,.9,-2.6);
  // Abflussrinnen, Pfützen, Warnschild, Schlammspuren, Poller
  for(const s of [-1,1]){box(.35,.04,6.6,M.dk,q,s*2.9,.04,0);for(let i=0;i<20;i++)box(.3,.02,.04,M.st,q,s*2.9,.07,-3.1+i*.33)}box(5.4,.02,.7,M.dk,q,0,.04,0);
  for(const [x,z,r] of [[-1,1.2,.8],[1.4,-.6,.6],[0,2.6,.9],[-1.7,-2.2,.5]]){const p=new THREE.Mesh(new THREE.CircleGeometry(r,18),nass);p.rotation.x=-Math.PI/2;p.position.set(x,.075,z);q.add(p)}
  for(const [x,z] of [[-3.3,3.2],[3.3,3.2]]){cyl(.13,.95,gb,q,x,.5,z,'y',14);cyl(.135,.12,M.dk,q,x,.6,z,'y',14)}
  box(1,1.25,.06,gb,q,-3.4,.9,3.3);box(.8,.8,.04,M.wh,q,-3.4,1.1,3.34);cyl(.28,.03,M.rd,q,-3.4,1.12,3.37,'z',20)}
function bhWerkDetail(q,v){const bl=BH.blau,rot=M.rd,gb=BH.gelb,fass=mat(0x2b76c4,{roughness:.6});
  // Hallenkran: Schiene, Laufkatze, Kettenzug
  box(20,.3,.36,M.st,q,0,5.2,-.8);box(20,.08,.5,gb,q,0,5.4,-.8);for(const x of [-9.7,9.7])box(.25,5.2,.3,M.st,q,x,2.6,-.8);box(1.1,.5,.9,gb,q,1.5,4.8,-.8);cyl(.14,.6,M.dk,q,1.5,4.3,-.8,'y',10);for(let i=0;i<9;i++)cyl(.05,.07,M.ch,q,1.5,4.0-i*.07,-.8,'y',6);cyl(.04,.55,M.dk,q,1.5,3.35,-.8,'y',6);box(.28,.12,.2,M.rd,q,1.5,3.05,-.8);
  // Rohre und Kabelwanne unter dem Dach
  cyl(.1,19,M.st,q,0,5.55,-5.2,'x',10);cyl(.07,19,M.rd,q,0,5.35,-5.25,'x',10);box(19,.08,.34,M.dk,q,0,5.8,-5);for(let i=0;i<10;i++)box(.08,.5,.1,M.st,q,-9+i*2,5.5,-5.2);
  // Werkbank mit Schraubstock, Amboss, Schleifbock, Lampe, Werkzeugwand
  box(5,.14,.9,BH.holz,q,5.2,1.0,-4.9);for(const x of [2.8,7.6])box(.2,1,.8,M.dk,q,x,.5,-4.9);box(4.6,.6,.85,M.st,q,5.2,.45,-4.9);for(let i=0;i<3;i++)box(1.4,.5,.04,M.dk,q,3.9+i*1.3,.45,-4.46);for(let i=0;i<3;i++)box(.2,.04,.05,M.ch,q,3.9+i*1.3,.45,-4.43);
  box(.3,.3,.25,M.st,q,3.4,1.25,-4.7);box(.12,.2,.2,M.dk,q,3.4,1.45,-4.7);cyl(.025,.3,M.ch,q,3.55,1.35,-4.55,'x',8);box(.5,.28,.34,M.dk,q,7.0,1.2,-4.8);box(.3,.16,.5,M.dk,q,7.0,1.4,-4.8);cyl(.14,.07,M.st,q,6.7,1.45,-4.8,'z',14);cyl(.14,.07,M.st,q,7.3,1.45,-4.8,'z',14);
  cyl(.03,.9,M.st,q,6.2,1.7,-5.1,'y',8);cyl(.03,.7,M.st,q,6.55,2.1,-5.1,'x',8).rotation.z=.4;const cone=new THREE.Mesh(new THREE.ConeGeometry(.2,.28,12,1,true),M.gl);cone.position.set(6.8,2.2,-5.05);cone.rotation.z=Math.PI+.5;q.add(cone);
  box(4.8,1.5,.07,mat(0x5b6b73,{roughness:1}),q,5.2,2.55,-5.43);for(let i=0;i<8;i++)box(.05,.7+(i%3)*.15,.04,i%2?M.ch:M.dk,q,3.2+i*.55,2.5,-5.5);for(let i=0;i<4;i++)box(.3,.18,.04,[rot,gb,bl,M.or][i],q,3.5+i*1.1,3.1,-5.5);
  // Regal mit Kisten und Ölkannen, Reifenständer, Druckluft, Fässer, Schweißwagen
  
  for(const [x,z] of [[7.2,-3.1],[9.3,-3.1],[7.2,-3.9],[9.3,-3.9]])box(.07,2.8,.07,M.st,q,x,1.4,z);for(const y of [.2,1,1.8,2.6]){box(2.2,.06,.9,M.st,q,8.25,y,-3.5);for(let i=0;i<3;i++){const h=.3+((i*7+Math.round(y*10))%3)*.08;box(.55,h,.5,[BH.holz,M.rd,bl][(i+Math.round(y*5))%3],q,7.6+i*.6,y+.03+h/2,-3.5);}}
  for(let i=0;i<4;i++){cyl(.09,.26,[gb,rot,bl,gb][i],q,7.5+i*.45,3.0,-3.5,'y',12);cyl(.04,.08,M.ch,q,7.5+i*.45,3.2,-3.5,'y',8)}
  for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.5,.2,10,20),BH.reifen);r.rotation.x=1.5708;r.position.set(-9,.22+i*.4,-1.3);q.add(r)}box(.06,1.4,.06,M.st,q,-9.7,.7,-2);box(.06,1.4,.06,M.st,q,-9.7,.7,-.7);box(.06,.06,1.4,M.st,q,-9.7,1.4,-1.3);
  cyl(.45,1.4,M.rd,q,9.2,.75,1.2,'x',20);for(const z of [.6,1.8])box(.1,.55,.1,M.dk,q,9.2,.3,z);cyl(.08,.2,M.ch,q,9.2,1.28,1.2,'y',10);cyl(.2,.1,M.dk,q,9.2,1.4,1.0,'y',12);schlauch(q,[[9.0,1.3,1.2],[8.4,1.6,1.4],[7.9,.6,1.6],[8.3,.1,1.9]],.035);
  for(const [x,z,m] of [[9.3,3.2,fass],[8.5,3.4,rot],[9.35,4.1,M.dk]]){cyl(.36,.9,m,q,x,.45,z,'y',16);for(const y of [.12,.45,.78])cyl(.375,.04,M.st,q,x,y,z,'y',16);cyl(.14,.06,M.ch,q,x,.93,z,'y',10)}cyl(.15,.18,M.st,q,9.3,1.0,3.2,'y',10);
  box(.9,.5,.7,M.dk,q,-9,.3,3.2);cyl(.13,1.4,M.rd,q,-8.85,1.2,3.2,'y',10);cyl(.13,1.4,mat(0x3a7a9a,{roughness:.4}),q,-9.2,1.2,3.2,'y',10);cyl(.05,.12,M.ch,q,-8.85,1.95,3.2,'y',8);cyl(.05,.12,M.ch,q,-9.2,1.95,3.2,'y',8);schlauch(q,[[-8.9,1.8,3.2],[-8.4,1.5,3.5],[-8.2,.7,3.8],[-8.5,.2,4.1]],.03);
  // Feuerlöscher, Erste-Hilfe, Wanduhr, Kalender
  cyl(.1,.5,M.rd,q,-9.55,1.2,-5.1,'y',12);box(.3,.08,.2,M.dk,q,-9.55,.95,-5.38);box(.5,.5,.14,M.wh,q,-9.4,1.9,-5.43);box(.34,.1,.15,BH.gruen,q,-9.4,1.9,-5.43);box(.1,.34,.15,BH.gruen,q,-9.4,1.9,-5.43);
  cyl(.38,.07,M.wh,q,-1.9,4.2,-5.43,'z',24);cyl(.4,.04,M.dk,q,-1.9,4.2,-5.45,'z',24);box(.04,.25,.03,M.dk,q,-1.9,4.3,-5.5);box(.03,.2,.03,M.dk,q,-1.8,4.2,-5.5).rotation.z=1.2;
  // Bodenmarkierungen um die Hebebühne, Ölflecken, Bodenablauf
  for(const [x,z,w,d] of [[-5.3,-.3,5.6,3.8]]){box(w,.02,.12,gb,q,x,.04,z-d/2);box(w,.02,.12,gb,q,x,.04,z+d/2);box(.12,.02,d,gb,q,x-w/2,.04,z);box(.12,.02,d,gb,q,x+w/2,.04,z)}
  for(const [x,z,r] of [[-3,3.3,.7],[2,2.5,.5],[-7.5,.5,.45]]){const p=new THREE.Mesh(new THREE.CircleGeometry(r,16),mat(0x1a1816,{roughness:.2,metalness:.2}));p.rotation.x=-Math.PI/2;p.position.set(x,.075,z);q.add(p)}box(.6,.02,.6,M.dk,q,3,.04,1);for(let i=0;i<6;i++)box(.5,.02,.04,M.st,q,3,.07,.8+i*.08);
  // Außen: Fallrohre, Wandlampen, Seitenfenster, Dachlüfter, Hausnummer, Regenrinne
  for(const x of [-10.05,10.05])cyl(.09,6,M.st,q,x,3,v,'y',10);for(const x of [-8.2,8.2]){box(.4,.22,.3,M.dk,q,x,4.5,v+.25);box(.3,.08,.2,BH.licht,q,x,4.38,v+.3)}
  for(const s of [-1,1])for(const z of [-3,0,3]){box(.14,1.3,2.0,M.dk,q,s*10.05,3.6,z);box(.06,1.1,1.8,BH.fenster,q,s*10.08,3.6,z);box(.07,.06,1.9,M.wh,q,s*10.1,3.0,z)}
  for(const x of [-6,0,6]){cyl(.45,.5,M.st,q,x,6.8,0,'y',16);cyl(.5,.08,M.dk,q,x,7.08,0,'y',16)}box(21.4,.14,.2,M.st,q,0,6.15,6.0);schrift(q,'12',.8,.9,9.2,3.4,v+.17,0,'#1f1a15');}
const BHSCHILD={}; // Schilder, die die eigene Firma ändert (firma.js)
{const g=bhG;bhG.add(bhSchnee);
 klotz(g,176,.5,12,BH.boden,0,-.235,-53.6); // Betonplatte hinter der Kartenkante
 /* Werkstatt */
 bhHalle(-13,-45.5,20,11.5,6,BH.wand,BH.wand2,q=>{const v=5.75;klotz(q,20,1.6,.3,BH.gelb,0,5.25,v);klotz(q,20,.12,.36,M.dk,0,4.42,v);for(const x of [-9.4,-1.2,1.2,9.4])klotz(q,1.2,4.5,.3,BH.wand,x,2.25,v);klotz(q,1.4,4.5,.3,BH.wand,0,2.25,v);BHSCHILD.werk=schrift(q,'WERKSTATT',7.6,1.15,0,5.25,v+.17,0,'#1f1a15');
   for(let i=0;i<7;i++)klotz(q,6.9,.5,.08,i%2?BH.wand2:BH.weiss,5.3,.3+i*.56,v-.02);klotz(q,2.2,.5,.1,BH.fenster,5.3,2.55,v+.02);klotz(q,7,.5,.5,BH.wand2,-5.3,4.35,v-.1); // rechtes Tor zu, linkes offen
   for(const x of [-8,-5.3,-2.6])klotz(q,.25,.1,7,BH.licht,x,5.7,0);klotz(q,4.2,.95,.8,M.dk,-6,.5,-4.9);klotz(q,4.4,.08,.9,BH.holz,-6,1,-4.9);klotz(q,1,.3,.4,M.st,-7,1.2,-4.9);klotz(q,4.2,1.5,.06,BH.blau,-6,2.4,-5.5);for(let i=0;i<9;i++)klotz(q,.09,.5+(i%3)*.16,.05,i%2?M.ch:M.rd,-7.7+i*.42,2.4,-5.44);
   klotz(q,1.1,1.5,.65,M.rd,-1.7,.78,-4.8);for(let i=0;i<5;i++)klotz(q,1,.03,.68,M.ch,-1.7,.35+i*.26,-4.79);for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.5,.21,10,20),BH.reifen);r.rotation.x=1.5708;r.position.set(-9,.22+i*.4,-2.6);q.add(r)}
   for(const x of [-7,-3.6])for(const z of [-1.8,1.2])klotz(q,.3,2.1,.3,BH.gelb,x,1.05,z);klotz(q,4,.14,.5,M.st,-5.3,1.62,-1.8);klotz(q,4,.14,.5,M.st,-5.3,1.62,1.2);ext([[-1.5,0],[1.4,0],[1.6,.7],[.6,.85],[.35,1.6],[-1.5,1.6]],1.9,M.rd,q,-5.3,1.75,-.3,.06);klotz(q,1.2,.55,1.95,M.gl,-5.6,2.95,-.3); // Auto auf der Bühne
   klotz(q,.9,.7,.5,M.st,-9,3.3,v+.4);cyl(.16,1.3,M.st,q,8.2,7.3,-2,'y',12);cyl(.22,.12,M.dk,q,8.2,8,-2,'y',12);bhWerkDetail(q,v);kanten(q)});
 for(const [x,z,m] of [[-23.7,-40.3,M.bl],[-23.7,-41,M.rd],[-24.3,-40.6,M.bl]])tonne(g,x,z,m);palette(g,-24.2,-43);palette(g,-24.2,-43,.13);palette(g,-24.2,-43,.26,.1);wand(-24.1,-41.6,1.4,4,1.2);
 /* Büro, zwei Stockwerke */
 {const q=new THREE.Group();q.position.set(4,0,-44);g.add(q);klotz(q,9,6.2,8,BH.weiss,0,3.1,0);klotz(q,9.3,.3,8.3,M.dk,0,6.3,0);klotz(q,9.1,.35,8.1,BH.gelb,0,3.15,0);klotz(q,9.1,.5,8.1,BH.boden,0,.25,0);for(const y of [1.85,4.7])for(const x of [-3.1,-.95,1.2,3.3])if(y>2||x<0||x>3){klotz(q,1.5,1.3,.1,BH.fenster,x,y,4.02);klotz(q,1.66,.09,.18,M.dk,x,y-.7,4.05);klotz(q,.06,1.3,.14,M.dk,x,y,4.03)}for(const s of [-1,1])for(const y of [1.85,4.7])for(const z of [-2,1.2])klotz(q,.1,1.2,1.7,BH.fenster,s*4.52,y,z);
  klotz(q,1.3,2.3,.14,M.gl,1.25,1.65,4.03);klotz(q,2.4,.5,1.3,BH.boden,1.25,.25,4.6);klotz(q,2.4,.12,1.5,BH.gelb,1.25,3,4.7);for(const x of [.15,2.35])klotz(q,.08,.9,.08,M.dk,x,2.6,5.35).rotation.x=.5;klotz(q,1.5,.8,1.2,M.st,-2.5,6.85,-1);cyl(.35,.06,M.dk,q,-2.5,7.28,-1,'y',16);cyl(.04,2.6,M.st,q,3.4,7.7,-2,'y',8);for(const y of [8.2,8.6])klotz(q,1,.03,.03,M.st,3.4,y,-2);klotz(q,6.4,1.15,.2,M.dk,0,7.1,3.4);schrift(q,'BAUHOF',5.6,1,0,7.1,3.52,0,'#ffb700');for(const x of [-2.4,2.4])klotz(q,.1,.8,.1,M.dk,x,6.6,3.2);
  klotz(bhSchnee,9.2,.2,8.2,BH.schnee,4,6.52,-44);wand(4,-44,9,8,8)}
 {const q=new THREE.Group();q.position.set(-1.9,0,-39.2);g.add(q);for(const x of [-1.1,1.1])klotz(q,.1,2.3,.1,BH.holz,x,1.15,0);klotz(q,2.5,1.4,.08,BH.holz,0,1.65,0);for(const [x,y,w,hh,m] of [[-.8,1.85,.5,.65,BH.weiss],[-.15,1.8,.55,.75,BH.gelb],[.6,1.9,.6,.5,BH.weiss],[.55,1.3,.7,.4,BH.weiss],[-.5,1.25,.8,.32,BH.weiss]])klotz(q,w,hh,.03,m,x,y,.05);klotz(q,2.7,.1,.4,M.dk,0,2.4,.05);schrift(q,'AUFTRÄGE',1.5,.24,0,2.62,.1,0,'#1f1a15','#ffb700');wand(-1.9,-39.2,2.5,.3,2.6)}
 for(const x of [7.2,.2,6.4])busch(g,x,-39.3,1.05);klotz(g,2.4,.35,.8,BH.boden,6.8,.12,-39.3);klotz(g,1.6,.35,.8,BH.boden,.4,.12,-39.3);
 /* Händler: gläserner Verkaufsraum */
 {const q=new THREE.Group();q.position.set(18.2,0,-45);g.add(q);const w=14,d=10.5,hh=5;klotz(q,w,.12,d,BH.weiss,0,.0,0);klotz(q,w,hh,.25,BH.wand2,0,hh/2,-d/2+.1);klotz(q,w+.8,.55,d+1,BH.dach,0,hh+.28,.2);klotz(q,w+.9,.14,d+1.1,BH.blau,0,hh+.02,.2);for(const s of [-1,1]){klotz(q,.06,hh,d-.2,BH.glas,s*(w/2-.1),hh/2,0);for(const z of [-d/2+.1,0,d/2-.1])klotz(q,.16,hh,.16,M.dk,s*(w/2-.1),hh/2,z)}for(const a of [-1,1])klotz(q,w/2-1.2,hh,.06,BH.glas,a*(w/4+.6),hh/2,d/2-.1);for(const x of [-6.9,-4.1,-1.2,1.2,4.1,6.9])klotz(q,.14,hh,.16,M.dk,x,hh/2,d/2-.1);klotz(q,2.4,.14,.2,M.dk,0,2.6,d/2-.1);klotz(q,2.4,hh-2.6,.06,BH.glas,0,(hh+2.6)/2,d/2-.1);
  for(const x of [-4.5,0,4.5])klotz(q,.3,.06,8,BH.licht,x,hh-.06,0);klotz(q,2.6,1,.8,BH.blau,4.6,.55,-3.7);klotz(q,2.8,.08,1,BH.weiss,4.6,1.1,-3.7);klotz(q,.6,.4,.05,M.gl,4.3,1.4,-3.7);cyl(2.1,.18,M.st,q,-3.5,.12,-.4,'y',40);cyl(2.15,.06,BH.gelb,q,-3.5,.06,-.4,'y',40);klotz(q,w-1,1.35,.22,BH.blau,0,hh+1.2,4.6);schrift(q,'HÄNDLER',6,1.1,0,hh+1.2,4.73,0,'#ffffff');for(const x of [-5,5])klotz(q,.14,.8,.14,M.dk,x,hh+.8,4.5);
  for(let i=0;i<3;i++)klotz(q,1.4,1.9,.05,[M.rd,BH.gelb,BH.gruen][i],-3+i*2.4,2.6,-d/2+.26);klotz(bhSchnee,w+.8,.22,d+1,BH.schnee,18.2,hh+.66,-44.8);wand(18.2,-45,w,d,7)}
 /* Umkleide: zwei Container */
 {const q=new THREE.Group();q.position.set(39,0,-42.5);g.add(q);for(const [y,m] of [[1.35,M.or],[4.02,BH.weiss]]){klotz(q,6.4,2.6,3,m,0,y,0);rippen(q,-3.1,3.1,y,2.4,1.52,m);klotz(q,6.5,.12,3.1,M.dk,0,y+1.3,0)}klotz(q,1,2.05,.1,M.dk,-1.5,1.1,1.56);klotz(q,.8,.8,.12,BH.fenster,-1.5,1.5,1.58);klotz(q,2.2,1,.12,BH.fenster,1.3,1.6,1.56);for(const x of [-2,0,2])klotz(q,1.2,.9,.12,BH.fenster,x,4.1,1.56);klotz(q,3.6,.8,.12,M.dk,0,2.72,1.66);schrift(q,'UMKLEIDE',3.2,.66,0,2.72,1.74,0,'#ffb700');
  for(let i=0;i<9;i++)klotz(q,.24,.05,.9,M.st,3.4+i*.02,.3+i*.28,1.05-i*.26);klotz(q,1.9,.4,.42,BH.holz,1.3,.28,2.05);wand(39,-42.5,6.5,3.1,5.4);klotz(bhSchnee,6.6,.2,3.2,BH.schnee,39,5.5,-42.5)}
 /* Bushaltestelle in die anderen Welten */
 {const q=new THREE.Group();q.position.set(52,0,-40.5);g.add(q);for(const x of [-1.9,1.9])for(const z of [-.6,.6])klotz(q,.1,2.5,.1,M.dk,x,1.25,z);klotz(q,4.2,.12,1.7,BH.gruen,0,2.55,0);klotz(q,3.8,1.9,.05,BH.glas,0,1.35,-.6);klotz(q,2.8,.09,.45,BH.holz,-.2,.5,-.35);for(const x of [-1.3,.9])klotz(q,.08,.5,.4,M.dk,x,.25,-.35);cyl(.05,3,M.dk,q,2.7,1.5,.6,'y',8);cyl(.42,.07,BH.gruen,q,2.7,3.1,.6,'z',24);cyl(.34,.08,BH.gelb,q,2.7,3.1,.6,'z',24);schrift(q,'H',.4,.5,2.7,3.1,.65,0,'#2c6a35');schrift(q,'WELTENBUS',2.4,.34,0,2.86,.6,0,'#ffffff','#3f7d45');wand(52,-40.8,4,.9,2.7);klotz(bhSchnee,4.3,.16,1.8,BH.schnee,52,2.68,-40.5)}
 /* Pausenbude */
 {const q=new THREE.Group();q.position.set(-49,0,-41);g.add(q);klotz(q,4.6,1.05,2.4,M.rd,0,.7,0);klotz(q,4.6,1.5,.1,BH.weiss,0,1.95,-1.15);for(const s of [-1,1])klotz(q,.1,1.5,2.4,BH.weiss,s*2.25,1.95,0);klotz(q,4.8,.14,2.6,M.dk,0,2.76,0);klotz(q,4.8,.08,.5,BH.holz,0,1.26,1.35);for(let i=0;i<8;i++){const a=klotz(q,.6,.05,1.3,i%2?M.rd:BH.weiss,-2.1+i*.6,2.6,1.75);a.rotation.x=.32}klotz(q,1.2,.14,.7,M.st,-1.2,1.36,.4);for(let i=0;i<5;i++){const w=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.28,4,8),mat(0x9a4a22,{roughness:.5}));w.rotation.x=1.5708;w.position.set(-1.6+i*.2,1.48,.4);q.add(w)}
  klotz(q,3.6,.75,.14,M.y,0,3.25,1);schrift(q,'CURRYWURST',3.3,.6,0,3.25,1.09,0,'#b3200f');for(const z of [-.9,.9])for(const x of [-1.6,1.6])cyl(.28,.2,BH.reifen,q,x,.28,z*1.05,'z',16);wand(-49,-41,4.8,2.9,3.6);
  for(const [x,z] of [[-44.5,-38.6],[-53.6,-38.8]]){klotz(g,1.9,.07,.8,BH.holz,x,.8,z);for(const s of [-1,1]){klotz(g,1.9,.06,.3,BH.holz,x,.46,z+s*.72);klotz(g,.08,.8,1.5,BH.holz,x+s*.7,.4,z)}cyl(.03,2.5,M.dk,g,x,1.3,z,'y',8);const s=new THREE.Mesh(new THREE.ConeGeometry(1.5,.6,8),x>-50?M.rd:BH.gelb);s.position.set(x,2.6,z);g.add(s);wand(x,z,1.9,1.5,1)}}
 /* Waschplatz */
 {const q=new THREE.Group();q.position.set(-38.8,0,-36);g.add(q);klotz(q,7.4,.05,6.6,mat(0x5d7f93,{roughness:.35}),0,0,0);for(const z of [-1.9,1.9]){for(const s of [-1,1]){klotz(q,.35,5.6,.35,BH.blau,s*3.6,2.8,z);klotz(q,.5,.3,.5,BH.gelb,s*3.6,.15,z);cyl(.34,3.6,BH.blau,q,s*3.1,2.3,z,'y',14);wand(-38.8+s*3.6,-36+z,.5,.5,6)}klotz(q,7.5,.4,.5,BH.blau,0,5.6,z);for(let i=0;i<6;i++)cyl(.05,.18,M.ch,q,-2.5+i,5.32,z,'y',8)}klotz(q,4.2,.8,.14,BH.weiss,0,6.25,2);schrift(q,'WASCHPLATZ',3.8,.62,0,6.25,2.09,0,'#1f5f9e');for(let i=0;i<9;i++)klotz(q,.06,.02,6,M.dk,-.4+i*.1,.03,0);bhWaschDetail(q);kanten(q)}
 /* Lagerplatz ganz links, Rohre, Container */
 for(const [x,y,z,m,r] of [[-66,1.35,-43,M.bl,0],[-66,1.35,-40.1,M.rd,0],[-66,4,-42,BH.gruen,.1],[-74,1.35,-42.4,M.or,.25]]){const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=r;g.add(q);klotz(q,6.2,2.6,2.5,m,0,0,0);rippen(q,-3,3,0,2.3,1.27,m);rippen(q,-3,3,0,2.3,-1.27,m);klotz(q,6.3,.12,2.6,M.dk,0,1.28,0);if(y<2)BAUTEN.push({x,z,yaw:r,l:3.1,b:1.27,h:y*2})}
 for(let i=0;i<4;i++)for(let q=0;q<4-i;q++){cyl(.5,5,M.st,g,-59.5+q*1.05+i*.52,.5+i*.9,-41.5,'z',16);cyl(.42,5.02,M.dk,g,-59.5+q*1.05+i*.52,.5+i*.9,-41.5,'z',16)}wand(-57.9,-41.5,4.3,5,3);
 for(let i=0;i<3;i++)palette(g,24.4,-42.4,i*.13,i*.06);klotz(g,1.1,.7,.8,BH.holz,24.4,.78,-42.4);
 /* Zaun hinten, Parkplätze, Fahrspur, Stationsfelder */
 for(let x=-86;x<=86;x+=4){if(x>-25&&x<26)continue;klotz(g,.09,2,.09,M.st,x,1,-47.6);if(x<84)for(const y of [.35,1.1,1.85])klotz(g,4,.05,.05,M.st,x+2,y,-47.6)}BAUTEN.push({x:-55,z:-47.7,yaw:0,l:31,b:.15,h:2},{x:56,z:-47.7,yaw:0,l:30.5,b:.15,h:2});
 for(let x=-90;x<90;x+=3)for(const z of [-25.5,-29.7])strich(g,x,z,x+1.7,z,BH.weiss,.13);for(const x of [-70,-24,20,74]){const a=klotz(g,1.8,.03,.16,BH.weiss,x,.012,-27.6);for(const s of [-1,1]){const b=klotz(g,.9,.03,.16,BH.weiss,x+.6,.012,-27.6+s*.28);b.rotation.y=s*.75}}
 for(const [x,z,b,t] of STELLE){const z0=t==='BIKE'?-34.6:-38.1,z1=t==='BIKE'?-31.4:-30.3;for(const s of [-1,1])strich(g,x+s*b,z0,x+s*b,z1);strich(g,x-b,z0,x+b,z0);bodenText(g,t,Math.min(3.2,b*1.7),b<1?.45:.75,x,z1+.15,'#f3f0e8')} /* Stellplätze mit Namen */ 
 /* Tor zur Baustelle und Schranke */
 for(const s of [-1,1]){klotz(g,.8,7.4,.8,M.dk,s*8,3.7,-24.1);for(let i=0;i<5;i++)klotz(g,.84,.6,.84,BH.gelb,s*8,.7+i*1.5,-24.1);klotz(g,1.5,.4,1.5,BH.boden,s*8,.2,-24.1);BAUTEN.push({x:s*8,z:-24.1,yaw:0,l:.75,b:.75,h:8})}klotz(g,17.6,1.5,.5,M.dk,0,8,-24.1);klotz(g,17.8,.14,.6,BH.gelb,0,7.25,-24.1);klotz(g,17.8,.14,.6,BH.gelb,0,8.75,-24.1);BHSCHILD.tor=schrift(g,'DRECKSLOCH BAU',8.4,1.15,0,8,-23.83,0,'#ffb700');schrift(g,'GUTE FAHRT',6,1.15,0,8,-24.37,Math.PI,'#ffb700');
 for(const x of [-34,-20,20,34,60,-60])kegel(g,x,-24.7);for(const x of [-13.5,16.8])for(let i=0;i<2;i++){const z=-24.4,u=x+(x<0?-1:1)*i*2.1;klotz(g,1.9,.16,.06,M.rd,u,.95,z);for(let k=0;k<4;k++)klotz(g,.24,.17,.07,M.wh,u-.7+k*.47,.95,z);for(const s of [-.75,.75])klotz(g,.07,1,.4,M.dk,u+s,.5,z);BAUTEN.push({x:u,z,yaw:0,l:.95,b:.2,h:1.1})}
 for(const [x,z,r] of [[-24.9,-38.9,0],[-2.6,-40.4,0],[10,-39.6,0],[34.6,-39.6,0],[-44.6,-41.6,0],[47.6,-41.4,0],[-31,-23.9,Math.PI],[38.6,-23.9,Math.PI],[-60,-37.6,0],[75,-39,0]])bhLaterne(x,z,r)}
/* Was schon woanders gebaut ist: Tanksäule, Silobeine, Erzankauf, Kran */
wand(SAEULE.x,SAEULE.z,2.6,1,3);wand(SAEULE.x,SAEULE.z-4.2,4.4,2,3);for(const x of [-3,3])for(const z of [-2.5,2.5])wand(SILO.x+x,SILO.z-6+z,.9,.9,6);wand(ANKAUF.x,ANKAUF.z-8.2,11.4,4.4,4);
/* Fahnen wehen, darum eigene Gruppe */
const bhFahnen=[M.y,BH.weiss,M.or].map((m,i)=>{const x=10.6+i*1.1;cyl(.05,8,M.st,bhG,x-.2,4,-38.4,'y',8);const f=new THREE.Group();f.position.set(x-.15,7.1,-38.4);scene.add(f);const t=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.2,10,1).translate(.95,0,0),new THREE.MeshStandardMaterial({color:m.color,side:THREE.DoubleSide,roughness:.9}));t.castShadow=true;f.add(t);return t});
BAUTEN.push({x:11.5,z:-38.4,yaw:0,l:1.3,b:.15,h:8});
/* Gebäude in eigene Gruppen, damit man sie einzeln bauen kann (hof.js): Kasten je Gebäude [x0,x1,z0,z1] */
const HOFT={};{bhG.updateMatrixWorld(true);const B=new THREE.Box3(),m=new THREE.Vector3(),T={werk:[-26,-2.95,-60,-39.6],buero:[-.6,9,-60,-39],haendler:[10.8,25.8,-60,-39],umkleide:[35.4,43,-60,-40.2],bude:[-56,-43,-46,-36.5],wasch:[-43.2,-34.4,-41,-31]},wo=(x,z)=>Object.keys(T).find(id=>{const t=T[id];return x>t[0]&&x<t[1]&&z>t[2]&&z<t[3]});
 for(const id of [...Object.keys(T),'riesen']){const t=HOFT[id]={g:new THREE.Group(),sn:new THREE.Group()};scene.add(t.g,t.sn)}
 for(const [p,a] of [[bhG,'g'],[bhSchnee,'sn']])for(const o of [...p.children]){if(o===bhSchnee||o.userData.bleibt)continue;B.setFromObject(o).getCenter(m);if(B.max.x-B.min.x>40)continue;const id=wo(m.x,m.z);if(id)HOFT[id][a].add(o)}
 for(const o of BAUTEN){const id=o.l<.3&&o.h===7?null:wo(o.x,o.z);if(id)o.hof=id}}
shade(bhG);bhG.traverse(o=>{if(o.material===BH.schein||o.material===BH.glas||o.schild){o.castShadow=false;o.receiveShadow=o.material!==BH.schein}});for(const o of [...bhG.children])if(o.userData.flach)o.userData.einzeln=true;bhSchnee.traverse(o=>{o.userData.einzeln=true});
BEWEGT.add(bhSchnee);{const q=bhSchnee;bhG.remove(q);fest(bhG);scene.add(q);q.traverse(o=>{o.userData.einzeln=false});fest(q)}

/* ---- Leute auf dem Bauhof ---- */
const BHLEUTE=[{x:-17.2,z:-38.6,yaw:-1.4,aus:[2,2,1,0,1,0,1,6,3,5,1],t:['Moin! Klappert was?','Dickerer Löffel gefällig?','Nicht auf den Lack fassen','Läuft wie geschmiert'],n:'Werkstatt'},{x:13.2,z:-38.2,yaw:-1.5,aus:[5,0,2,1,0,1,4,5,5,5,0],t:['Schauen kostet nix!','Die Liebfrau steht dir','Heute Sonderpreis, wie immer','Probefahrt? Klar!'],n:'Händler'},{x:8.9,z:-38.7,yaw:-1.6,aus:[1,6,0,3,0,3,0,0,11,5,0],t:['Papierkram ist auch Arbeit','Neuer Auftrag liegt am Brett','Helm auf, Kollege!','Der Chef ist Kaffee holen'],n:'Büro'},{x:-48.2,z:-40.9,yaw:-1.57,y:.35,aus:[2,6,1,0,2,0,2,2,6,5,0],t:['Mit Pommes oder ohne?','Scharf, schärfer, Baustelle','Eine geht noch!','Frisch vom Grill'],n:'Bude'}];
for(const p of BHLEUTE){p.g=figurBauen(p.aus);p.g.position.set(p.x,p.y||0,p.z);p.g.rotation.y=p.y0=p.yaw;p.g.visible=false;p.wink=0;p.da=false;p.nr=Math.random()*4|0;scene.add(p.g)}
const bhBlase=(()=>{const c=document.createElement('canvas');c.width=512;c.height=112;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,fog:false,toneMapped:false}));s.renderOrder=8;s.visible=false;scene.add(s);return{c,t,s,zeit:0}})();
function blase(x,y,z,t){const g=bhBlase.c.getContext('2d');g.clearRect(0,0,512,112);g.font='700 34px Saira,sans-serif';const w=Math.min(500,g.measureText(t).width+44);g.fillStyle='#fff';g.beginPath();g.roundRect(256-w/2,6,w,68,18);g.fill();g.beginPath();g.moveTo(240,72);g.lineTo(272,72);g.lineTo(256,98);g.closePath();g.fill();g.fillStyle='#1f1a15';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,42,480);bhBlase.t.needsUpdate=true;bhBlase.s.position.set(x,y,z);bhBlase.zeit=3.4}

/* ---- Ausstellung beim Händler: ein Bike auf dem Drehteller ---- */
let bhTeller=null;function ausstellen(){const l=MODELLE[2].filter(m=>m.id),m=l[new Date().getDate()%l.length],k=kopie(2,m);k.position.set(0,0,0);bhTeller=new THREE.Group();bhTeller.position.set(14.7,.2,-45.4);bhTeller.add(k);scene.add(bhTeller)}

/* ---- Stationen ---- */
const tabAuf=t=>{panel('menu');document.querySelector(`[data-tab=${t}]`).click()};
const HUB=[{n:'Werkstatt',k:'Werkstatt aufmachen',x:-13,z:-35.6,r:3.6,tu:()=>frei()?toast('In der Sandbox schraubt das Menü: Riesenlöffel steht unter Cheats',2.6):panel('shop')},
  {n:'Händler',k:'Zum Händler',x:18.2,z:-35.6,r:3.6,tu:()=>panel('laden')},{n:'Aufträge',k:'Aufträge ansehen',x:-.9,z:-37.2,r:2.2,klein:1,tu:()=>tabAuf('auf')},{n:'Firma',k:'Deine Firma',x:5.2,z:-37.4,r:2,klein:1,tu:()=>tabAuf('firma')},{n:'Umkleide',k:'Umziehen',x:37.5,z:-38.8,r:2.4,klein:1,tu:()=>panel('figur')},
  {n:'Weltenbus',k:'In eine andere Welt',x:52,z:-37.8,r:2.4,klein:1,tu:()=>tabAuf('spiel')},{n:'Currywurst',k:'Currywurst, 4 €',x:-49,z:-38,r:2.4,klein:1,tu:wurst}];
const hubM=new THREE.MeshBasicMaterial({color:0xffb700,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide});
/* frei: steht irgendwo im Gelände und folgt dem Boden. an: gerade benutzbar */
function hubRing(s){const r=new THREE.Group();r.position.set(s.x,.05,s.z);scene.add(r);const a=new THREE.Mesh(new THREE.RingGeometry(s.r-.22,s.r,48),new THREE.MeshBasicMaterial({color:0xffb700,transparent:true,opacity:.9,depthWrite:false}));a.rotation.x=-Math.PI/2;const b=new THREE.Mesh(new THREE.CylinderGeometry(s.r-.11,s.r-.11,.7,48,1,true),hubM);b.position.y=.35;const t=schrift(r,s.n.toUpperCase(),s.klein?2.6:4.4,s.klein?.6:1,0,.01,0,0,'#ffb700');t.rotation.x=-Math.PI/2;r.add(a,b);s.ring=r;s.a=a}
HUB.forEach(hubRing);const hubNeu=s=>{hubRing(s);HUB.push(s);return s},hubWeg=s=>{const i=HUB.indexOf(s);if(i<0)return;HUB.splice(i,1);scene.remove(s.ring);s.ring.traverse(o=>{if(o.geometry)o.geometry.dispose()});if(hubDa===s)hubDa=null};
let hubDa=null,hubT=0,bhRauch=0,waschT=0,satt=0;
function wurst(){if(satt>20)return toast('Du platzt gleich. Erst mal arbeiten');const c=frei()?0:4;if(S.cash<c)return toast('Nicht mal 4 € dabei?');S.cash-=c;satt=90;changed=true;hud(true);beep([392,494,587],.07);toast('Lecker! Du rennst jetzt schneller',2.4);blase(-48.2,3.1,-39.4,'Lass es dir schmecken!');BHLEUTE[3].wink=2}
const hubTaste=()=>{if(!hubDa||paused)return false;hubDa.tu();return true};
$('bHub').onclick=e=>{e.target.blur();hubTaste()};
/* Wer hier in der Nähe ist: Station unter den Füßen, Gruß, Wäsche, Rauch, Licht */
function bauhof(dt){const o=fuss.an?fuss:V[cur],c=cam.position,weit=Math.hypot(c.x,c.z+36),n=nachtN;satt=Math.max(0,satt-dt);
  BH.fenster.emissiveIntensity=n*1.1;BH.licht.emissiveIntensity=.35+n*2;BH.schein.opacity=n*.55;bhSchnee.visible=map===4;
  for(const p of BHLEUTE){const dc=Math.hypot(c.x-p.x,c.z-p.z);p.g.visible=dc<75;if(!p.g.visible)continue;const d=Math.hypot(o.x-p.x,o.z-p.z),da=playing&&d<(fuss.an?6:9);if(da&&!p.da&&time>(p.ab||0)){p.ab=time+25;p.wink=2;p.nr=(p.nr+1)%p.t.length;blase(p.x,(p.y||0)+2.5,p.z,p.t[p.nr])}p.da=da;p.wink=Math.max(0,p.wink-dt);
    const ziel=da?Math.atan2(-(o.z-p.z),o.x-p.x):p.y0;p.yaw+=wrap(ziel-p.yaw)*(1-Math.exp(-4*dt));p.g.rotation.y=p.yaw;figurLauf(p.g,0,0,0,p.wink,dt)}
  if(bhBlase.zeit>0){bhBlase.zeit-=dt;const d=c.distanceTo(bhBlase.s.position),k=clamp(d*.085,.6,4);bhBlase.s.scale.set(k*4.4,k*.96,1);bhBlase.s.center.set(.5,.1);bhBlase.s.material.opacity=Math.min(1,bhBlase.zeit*3)}bhBlase.s.visible=bhBlase.zeit>0&&playing;
  if(weit<130)for(let i=0;i<3;i++){const g=bhFahnen[i].geometry.attributes.position;for(let k=0;k<g.count;k++){const x=g.getX(k);g.setZ(k,Math.sin(x*3.1-time*5.5-i)*.13*x)}g.needsUpdate=true;bhFahnen[i].parent.rotation.y=.35+Math.sin(time*.7+i)*.12}
  if(!bhTeller&&playing&&weit<70&&lad)ausstellen();if(bhTeller){bhTeller.visible=weit<90;bhTeller.rotation.y+=dt*.4}
  if(weit<80&&(bhRauch-=dt)<0){bhRauch=.55;puff(-50.3+Math.random()*.4,1.9,-40.6,.45,0xd9d4cc,1.1)}
  if((hubT-=dt)<0){hubT=.12;let da=null;if(playing&&(!fuss.an||!fuss.auf)&&Math.abs(o.v)<2.2&&!o.air&&!(o.hoch>1))for(const s of HUB)if(s.an!==false&&Math.hypot(o.x-s.x,o.z-s.z)<s.r+(fuss.an?.2:Math.min(2.5,o.rad*.6)))da=s;if(da!==hubDa){hubDa=da;if(da)beep([660],.04)}const b=$('bHub');b.hidden=!hubDa;b.classList.toggle('jetzt',!!hubDa);if(hubDa)b.textContent=hubDa.k}
  for(const s of HUB){s.ring.visible=playing&&Math.hypot(c.x-s.x,c.z-s.z)<70&&s.an!==false&&(s.frei||hAt(s.x,s.z)<.3);if(s.frei&&s.ring.visible)s.ring.position.y=Math.max(hAt(s.x,s.z),hAt(s.x+s.r*.7,s.z),hAt(s.x-s.r*.7,s.z),hAt(s.x,s.z+s.r*.7),hAt(s.x,s.z-s.r*.7))+.12;s.a.material.opacity=s===hubDa?1:.65+.25*Math.sin(time*2.4+s.x);s.ring.scale.setScalar(s===hubDa?1.05:1)}
  // Waschplatz: langsam durchrollen
  const v=V[cur];if(playing&&!fuss.an&&Math.abs(v.x+38.8)<3.4&&Math.abs(v.z+36)<3.6&&!v.air&&(v.mud||0)>.05){v.mud=Math.max(.02,v.mud-dt*.45);v.nass=1;for(let i=0;i<2;i++)puff(v.x+(Math.random()-.5)*4,v.y+.6+Math.random()*2.4,v.z+(Math.random()-.5)*4,.9,0xdcefff,1.2);if((waschT-=dt)<0){waschT=.35;rausch(3200,1800,.5,.2,{q:.5})}if(v.mud<=.05){v.nass=0;toast('Blitzblank!');beep([660,880,1180],.06)}}}
