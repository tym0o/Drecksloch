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
/* Fenster mit Rahmen, Sprossen, Sims, Sturz und je nach Art Vorhang, Jalousie, Läden oder Blumenkasten */
function bhFenster(p,x,y,z,w,h,ry=0,typ=0,vh=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);const dk=M.dk;
  klotz(g,w+.2,h+.2,.12,dk,0,0,.02);klotz(g,w,h,.08,BH.fenster,0,0,.06);
  if(typ===1)klotz(g,.06,h,.1,dk,0,0,.1);if(typ===2)for(const s of [-1,1])klotz(g,.06,h,.1,dk,s*w/6,0,.1);if(typ===3){klotz(g,.06,h,.1,dk,0,0,.1);klotz(g,w,.06,.1,dk,0,h*.22,.1)}if(typ===4){for(let i=1;i<3;i++)klotz(g,w,.04,.1,dk,0,-h/2+i*h/3,.1);for(const s of [-1,0,1])klotz(g,.05,h,.1,dk,s*w/4,0,.1)}
  klotz(g,w+.34,.08,.26,BH.boden,0,-h/2-.14,.12);klotz(g,w+.24,.1,.16,BH.boden,0,h/2+.14,.08);
  if(vh===1){klotz(g,w*.42,h*.86,.03,M.rd,-w*.27,0,.13);klotz(g,w*.3,h*.86,.03,M.rd,w*.33,0,.13)}
  if(vh===2){klotz(g,w-.1,h*.4,.03,BH.weiss,0,h*.28,.13);for(let i=0;i<4;i++)klotz(g,w-.1,.015,.04,M.ch,0,h*.1+i*.1,.14)}
  if(vh===3)for(const s of [-1,1])klotz(g,w*.5,h+.1,.05,BH.gruen,s*(w/2+w*.27),0,.04);
  if(vh===4){klotz(g,w+.12,.22,.3,BH.holz,0,-h/2-.34,.26);for(let i=0;i<6;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.11,6,5),i%2?BH.beet:[M.rd,BH.gelb,BH.weiss][i%3]);b.position.set(-w/2+.15+i*(w-.3)/5,-h/2-.18,.3);g.add(b)}}
  return g}
function bhBueroFassade(q){const z=4.02,y2=4.7;
  bhFenster(q,-3.0,1.75,z,2.3,1.5,0,4,2);bhFenster(q,-.75,1.9,z,.8,1.7,0,1,1);bhFenster(q,3.5,1.9,z,1.2,1.3,0,2,4);
  bhFenster(q,-3.1,y2,z,1.5,1.3,0,2,3);bhFenster(q,-.8,y2,z,1.0,1.7,0,1,1);bhFenster(q,3.6,y2,z,1.0,.9,0,3,2);
  for(const s of [-1,1]){const x=s*4.52,r=s*Math.PI/2;bhFenster(q,x,1.9,-2,1.0,1.0,r,3,0);bhFenster(q,x,1.9,1.2,1.6,1.2,r,4,1);bhFenster(q,x,y2,-2,1.2,1.4,r,2,3);bhFenster(q,x,y2,1.2,1.0,1.4,r,1,2)}
  for(const x of [-2.8,0,2.8])bhFenster(q,x,y2,-4.02,1.1,1.1,Math.PI,x?1:3,x?0:2);bhFenster(q,-2.8,1.9,-4.02,1.3,1.1,Math.PI,4,0);klotz(q,1.1,2.2,.12,M.dk,2.2,1.15,-4.02);klotz(q,.9,2.05,.1,BH.weiss,2.2,1.08,-4.06);klotz(q,.06,.2,.12,M.ch,2.55,1.1,-4.1)}
function bhBueroDetail(q){const gb=BH.gelb,dk=M.dk;
  // Balkon auf dem Vordach: Pfosten, Geländer, Glastür mit Rahmen, Griff und Lampe
  for(const x of [.15,2.35])cyl(.06,3,dk,q,x,1.5,5.38,'y',8);
  for(const yy of [3.55,4.05])klotz(q,2.4,.05,.05,gb,1.25,yy,5.43);for(const s of [-1,1])for(const yy of [3.55,4.05])klotz(q,.05,.05,1.5,gb,1.25+s*1.18,yy,4.7);for(const x of [.1,.7,1.3,1.9,2.4])klotz(q,.05,1,.05,gb,x,3.55,5.43);klotz(q,2.5,.12,.1,gb,1.25,3.0,5.5);
  klotz(q,1.1,2.1,.12,dk,1.25,4.15,4.02);klotz(q,.95,1.95,.08,BH.fenster,1.25,4.15,4.08);klotz(q,.05,1.95,.1,dk,1.25,4.15,4.12);klotz(q,.95,.05,.1,dk,1.25,4.4,4.12);klotz(q,.05,.22,.06,M.ch,1.55,4.1,4.15);klotz(q,.3,.15,.2,dk,1.25,5.4,4.12);klotz(q,.22,.06,.14,BH.licht,1.25,5.31,4.14);
  // Dachrinne, Fallrohre, Wandlampen, Hausnummer, Briefkasten, Infotafel
  klotz(q,9.5,.12,.16,dk,0,6.1,4.1);for(const x of [-4.62,4.62])cyl(.07,6,M.st,q,x,3.1,4.1,'y',10);for(const x of [-.3,2.8]){klotz(q,.26,.16,.2,dk,x,2.9,4.1);klotz(q,.2,.05,.14,BH.licht,x,2.8,4.12)}
  klotz(q,.5,.7,.12,gb,-1.9,1.5,4.05);klotz(q,.4,.04,.14,dk,-1.9,1.78,4.06);klotz(q,.5,.5,.06,dk,-1.9,2.3,4.05);schrift(q,'12',.4,.4,-1.9,2.3,4.1,0,'#ffb700');
  klotz(q,.9,.7,.08,BH.holz,-1.3,2.7,4.05);for(let i=0;i<3;i++)klotz(q,.22,.28,.02,[BH.weiss,M.rd,BH.gelb][i],-1.55+i*.25,2.7,4.1);
  // Rampe und Fahrradständer
  klotz(q,1.4,.12,1.2,BH.boden,-2.9,.06,4.65);for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.28,.025,6,12,3.1416),M.st);t.position.set(3.4+i*.5,.04,5.8);q.add(t)}
  // Dach: Brüstung, Solarmodule, Schüssel, Klimageräte, Aufstiegsleiter
  for(const [x,z,w,d] of [[0,4.1,9.3,.14],[0,-4.1,9.3,.14],[4.6,0,.14,8.2],[-4.6,0,.14,8.2]])klotz(q,w,.45,d,BH.wand2,x,6.6,z);
  for(let i=0;i<3;i++){const p=klotz(q,1.3,.05,.85,mat(0x1d3552,{roughness:.3,metalness:.4}),.2+i*1.5,6.62,-2.6);p.rotation.x=-.4;klotz(q,1.3,.05,.06,M.ch,.2+i*1.5,6.5,-2.2).rotation.x=-.4;for(const k of [-.3,.3])klotz(q,.02,.06,.86,M.ch,.2+i*1.5+k,6.62,-2.6).rotation.x=-.4}
  cyl(.04,.7,M.st,q,3.2,6.95,1.5,'y',6);const sc=new THREE.Mesh(new THREE.SphereGeometry(.45,12,6,0,6.283,0,1.2),M.wh);sc.position.set(3.2,7.35,1.5);sc.rotation.x=.6;sc.rotation.z=-.3;q.add(sc);klotz(q,.04,.5,.04,M.st,3.3,7.2,1.9).rotation.x=.6;
  for(const x of [1.2,2.2]){klotz(q,.8,.55,.7,M.st,x+.8,6.9,.2);cyl(.24,.05,dk,q,x+.8,7.2,.2,'y',14)}
  for(const z of [-3.3,-2.7]){cyl(.045,6.4,M.st,q,4.64,3.2,z,'y',6)}for(let i=0;i<20;i++)klotz(q,.04,.04,.6,M.st,4.64,.5+i*.3,-3.0);for(let i=0;i<5;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.4,.02,6,12),M.st);t.rotation.x=Math.PI/2;t.position.set(4.64,3.0+i*.6,-3.0);q.add(t)}
  klotz(q,.5,.5,.4,M.wh,4.75,2.6,.4);cyl(.17,.05,dk,q,4.98,2.6,.4,'x',12)}
/* Werkstatt, mehr Zeug: Werkstattwagen, Motorkran mit Motor, Reifenmontage, Unterstellböcke, Ölwanne, Warnstreifen, Ampel, Poller, Plakate */
function bhWerkDetail2(q,v){const rot=M.rd,gb=BH.gelb,dk=M.dk;
  // Werkstattwagen
  box(1.1,.9,.55,rot,q,1.6,.8,1.9);for(let i=0;i<4;i++)box(1.0,.03,.03,M.ch,q,1.6,.5+i*.2,2.2);box(1.15,.05,.6,M.dk,q,1.6,1.28,1.9);for(const a of [-.45,.45])for(const b of [-.2,.2])cyl(.07,.05,dk,q,1.6+a,.2,1.9+b,'x',8);for(const [x,c] of [[1.3,M.ch],[1.6,gb],[1.9,M.ch]])box(.1,.12,.2,c,q,x,1.36,1.85);
  // Motorkran mit Motorblock
  box(.1,.1,1.6,gb,q,-1.2,.25,2.3);box(.1,.1,1.6,gb,q,-.1,.25,2.3);box(1.2,.1,.1,gb,q,-.65,.25,1.55);box(.12,2.0,.12,gb,q,-.65,1.3,1.55);box(.1,.1,1.3,gb,q,-.65,2.28,2.15).rotation.x=.25;cyl(.015,.9,M.ch,q,-.65,1.75,2.7,'y',4);cyl(.12,.5,M.st,q,-.65,1.2,2.7,'y',10);box(.5,.4,.4,M.dk,q,-.65,1.0,2.7);for(let i=0;i<4;i++)cyl(.07,.3,M.st,q,-.84+i*.12,1.28,2.7,'y',8);
  for(const [x,z] of [[-1.2,3.0],[-.1,3.0]])cyl(.05,.05,dk,q,x,.05,z,'x',6);
  // Reifenmontiermaschine
  box(1.0,.6,.9,M.st,q,3.5,.3,3.8);cyl(.45,.1,M.dk,q,3.5,.68,3.8,'y',16);cyl(.3,.1,BH.reifen,q,3.5,.78,3.8,'y',16);box(.18,1.5,.18,M.st,q,4.0,1.1,3.6);box(.7,.1,.1,M.st,q,3.65,1.85,3.6);box(.06,.5,.06,M.ch,q,3.4,1.6,3.6);box(.3,.2,.25,rot,q,4.1,.55,3.1);
  // Unterstellböcke, Ölwanne, Rollbrett, Ölflasche
  for(const x of [-8.4,-7.9])for(const s of [-1,1]){const b=box(.05,.5,.05,rot,q,x+s*.08,.3,2.4);b.rotation.z=s*.2}box(.4,.06,.4,rot,q,-8.15,.55,2.4);
  box(1.1,.12,.7,M.dk,q,-5.3,.06,-.3).visible=true;box(.9,.03,.5,mat(0x1a1713,{roughness:.1}),q,-5.3,.13,-.3);box(.8,.06,.3,BH.holz,q,-2.4,.1,.9).rotation.y=.6;for(const a of [-1,1])cyl(.04,.04,dk,q,-2.4+a*.3,.04,.9,'x',6);
  // Warnstreifen vor den Toren, Ampel, Poller, Reifenstapel, Schilder, Plakate
  for(let i=0;i<28;i++)box(.35,.02,.4,i%2?dk:gb,q,-9.5+i*.7,.04,v-.35);
  for(const x of [1.2,9.4])for(const [s,c] of [[0,M.rd],[.2,BH.gruen]]){}
  box(.4,.9,.25,dk,q,2.9,4.6,v+.35);cyl(.1,.06,M.rd,q,2.9,4.9,v+.5,'z',12);cyl(.1,.06,BH.gruen,q,2.9,4.55,v+.5,'z',12);
  for(const x of [-9.8,-.7,.7,9.8])cyl(.13,1,gb,q,x,.5,v+.9,'y',12);
  for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.5,.21,10,20),BH.reifen);r.rotation.x=1.5708;r.position.set(-9.1,.22+i*.4,v+1.1);q.add(r)}
  box(1.1,.7,.06,BH.blau,q,-9.35,2.2,v+.2);schrift(q,'HU & AU',.9,.28,-9.35,2.3,v+.25,0,'#ffffff');schrift(q,'ÖL · REIFEN · BREMSE',.9,.14,-9.35,2.05,v+.25,0,'#ffd75a');
  plakat(q,9.86,2.6,-1.5,1.3,1.7,-Math.PI/2,3,'#c0392b');plakat(q,9.86,2.6,1.6,1.3,1.7,-Math.PI/2,0);plakat(q,-9.86,2.6,.4,1.3,1.7,Math.PI/2,1,'#2b76c4');
  // Torführung und Antrieb am rechten Tor
  for(const x of [1.9,8.7])box(.12,4.4,.2,M.st,q,x,2.25,v-.05);box(.5,.4,.3,dk,q,8.2,4.3,v-.1)}
/* Hebebühne mit Fahrschienen, Säulen und Auto darauf */
function bhLift(q){const X=-5.3,Z=-.3,gb=BH.gelb,y0=1.55;
  for(const sx of [-1,1])for(const sz of [-1,1]){const x=X+sx*2.15,z=Z+sz*1.45;box(.8,.08,.8,M.dk,q,x,.04,z);box(.28,2.6,.28,gb,q,x,1.38,z);for(let i=0;i<5;i++)box(.3,.18,.3,M.dk,q,x,.4+i*.5,z);box(.36,.16,.36,M.dk,q,x,2.74,z);for(const a of [-.28,.28])for(const b of [-.28,.28])cyl(.04,.1,M.ch,q,x+a,.1,z+b,'y',6)}
  for(const sz of [-1,1])box(4.7,.2,.22,gb,q,X,2.74,Z+sz*1.45);box(.22,.2,3.1,gb,q,X-2.15,2.74,Z);
  for(const sz of [-1,1]){const z=Z+sz*.85;box(4.3,.2,.62,M.st,q,X,y0,z);box(4.3,.05,.64,M.dk,q,X,y0+.12,z);for(let i=0;i<8;i++)box(.14,.02,.5,M.ch,q,X-1.85+i*.53,y0+.15,z);box(.8,.12,.62,M.st,q,X+2.5,y0-.04,z).rotation.z=.18;box(.1,.14,.62,M.rd,q,X-1.95,y0+.22,z)}
  box(.3,.2,2.4,M.dk,q,X-1.6,y0-.15,Z);box(.3,.2,2.4,M.dk,q,X+1.6,y0-.15,Z);cyl(.08,1.4,M.ch,q,X-2.15,.9,Z-1.45,'y',8);cyl(.05,1.5,M.ch,q,X-2.15,1.0,Z-1.45,'y',8).position.x+=.18;
  box(.4,.7,.28,M.rd,q,X-2.15,1.2,Z+1.85);box(.3,.2,.02,M.wh,q,X-2.15,1.35,Z+1.99);for(let i=0;i<2;i++)box(.07,.07,.03,i?BH.gruen:M.rd,q,X-2.25+i*.2,1.1,Z+2.0);schlauch(q,[[X-2.15,.9,Z+1.75],[X-2.6,.5,Z+2.3],[X-3.6,.1,Z+2.5]],.03);
  const car=autoBauen(0xb62f2a);car.position.set(X,y0+.14,Z);q.add(car);
  }
/* Currywurstbude: Karte, Grill, Fritteuse, Flaschen, Lichterkette */
function bhWurstDetail(q){const gb=BH.gelb,rot=M.rd,tafel=document.createElement('canvas');tafel.width=256;tafel.height=320;const mal=()=>{const g=tafel.getContext('2d');g.fillStyle='#24302a';g.fillRect(0,0,256,320);g.fillStyle='#f3efe2';g.font='700 34px '+TITEL;g.textAlign='center';g.fillText('KARTE',128,46);g.fillRect(40,58,176,3);g.textAlign='left';[['Currywurst','4,00'],['Bratwurst','3,50'],['Pommes','3,00'],['Rot-Weiß','4,50'],['Cola','2,00'],['Bier','2,50']].forEach((a,i)=>{g.font='600 26px '+TITEL;g.fillStyle=i%2?'#f3efe2':'#ffd75a';g.fillText(a[0],26,100+i*40);g.textAlign='right';g.fillText(a[1],232,100+i*40);g.textAlign='left'})};mal();
  const tt=new THREE.CanvasTexture(tafel);schriftNach(()=>{mal();tt.needsUpdate=true});tt.colorSpace=THREE.SRGBColorSpace;const tf=new THREE.Mesh(new THREE.PlaneGeometry(.8,1),new THREE.MeshStandardMaterial({map:tt,roughness:.8}));tf.position.set(-1.9,1.95,1.22);q.add(tf);box(.9,1.1,.06,BH.holz,q,-1.9,1.95,1.19);
  // Fensterrahmen, Dachluke, Lüfter, Schornstein
  for(const x of [-1.2,1.2])box(.1,1.5,.1,M.dk,q,x,1.95,1.18);box(2.5,.1,.1,M.dk,q,0,2.65,1.18);box(2.5,.07,.1,M.dk,q,0,1.3,1.2);
  cyl(.14,.9,M.st,q,1.5,3.1,-.5,'y',10);cyl(.2,.1,M.dk,q,1.5,3.6,-.5,'y',10);cyl(.3,.1,M.dk,q,-.9,2.82,-.5,'y',14);box(.7,.18,.7,M.st,q,-.9,2.9,-.5);
  // Gerät auf der Theke und dahinter
  box(.8,.34,.6,M.ch,q,.6,1.5,.5);box(.7,.04,.5,M.dk,q,.6,1.69,.5);for(let i=0;i<5;i++){const w=new THREE.Mesh(new THREE.CapsuleGeometry(.04,.26,4,8),mat(i%2?0x9a4a22:0xb5602b,{roughness:.5}));w.rotation.z=1.5708;w.position.set(.4+i*.08,1.74,.45+(i%2)*.1);q.add(w)}
  box(.55,.45,.5,M.wh,q,-.4,1.5,.4);box(.5,.04,.4,M.ch,q,-.4,1.73,.4);for(const x of [-.5,-.3])cyl(.1,.2,M.dk,q,x,1.84,.4,'y',8);
  for(const [x,m] of [[-.95,rot],[-.8,gb],[1.2,rot],[1.35,gb]]){cyl(.045,.22,m,q,x,1.41,.92,'y',10);cyl(.02,.07,m,q,x,1.56,.92,'y',6)}
  box(.3,.2,.2,M.wh,q,1.7,1.4,.95);box(.32,.04,.22,M.rd,q,1.7,1.52,.95);box(.26,.14,.04,M.dk,q,1.0,1.72,.2);for(let i=0;i<3;i++)box(.3,.03,.22,i%2?BH.weiss:M.y,q,.2,1.36+i*.03,.95);
  cyl(.12,.5,M.rd,q,2.0,.75,-.6,'y',12);cyl(.05,.12,M.ch,q,2.0,1.06,-.6,'y',8);
  // Rückwand innen: Regal, Werkzeug, Uhr
  box(2.4,.05,.3,BH.holz,q,0,1.9,-1.02);box(2.4,.05,.3,BH.holz,q,0,2.3,-1.02);for(let i=0;i<7;i++)box(.2,.28,.2,[rot,gb,BH.weiss,M.bl][i%4],q,-1+i*.33,2.06,-1.02);for(let i=0;i<5;i++)cyl(.05,.2,[BH.gruen,rot,gb,M.ch,BH.blau][i],q,-.8+i*.4,2.46,-1.02,'y',10);
  for(let i=0;i<4;i++){cyl(.01,.5,M.ch,q,-1.1+i*.12,2.55,-1.1,'y',4);box(.08,.12,.02,M.dk,q,-1.1+i*.12,2.3,-1.1)}
  // Lichterkette unterm Vordach
  for(let i=0;i<13;i++){const x=-2.2+i*.37,y=2.52-Math.sin(i/12*Math.PI)*.12;const l=new THREE.Mesh(new THREE.SphereGeometry(.05,6,5),i%3===0?BH.gelb:i%3===1?BH.licht:M.rd);l.position.set(x,y,1.95);q.add(l)}
  // Seitentür, Gasflasche, Kabel, Mülleimer
  box(.06,1.8,.9,M.dk,q,2.33,1.15,.2);box(.04,1.7,.8,BH.weiss,q,2.36,1.15,.2);cyl(.03,.14,M.ch,q,2.4,1.1,-.1,'x',6);box(.05,.2,.6,gb,q,2.38,2.4,.2);box(.5,.03,.8,M.dk,q,2.7,.02,.2);
  cyl(.2,.9,mat(0x2b76c4,{roughness:.5}),q,2.9,.45,-.9,'y',12);cyl(.07,.1,M.ch,q,2.9,.95,-.9,'y',8);schlauch(q,[[2.9,.9,-.9],[2.6,.7,-.9],[2.2,1.2,-1.1]],.03);
  cyl(.28,.7,M.st,q,-2.9,.35,1.1,'y',12);cyl(.3,.05,M.dk,q,-2.9,.72,1.1,'y',12);
  // Schirm und Stehtisch vor der Bude
  cyl(.5,.05,BH.holz,q,-3.3,1.1,2.4,'y',14);cyl(.04,1.1,M.dk,q,-3.3,.55,2.4,'y',8);cyl(.25,.04,M.dk,q,-3.3,.02,2.4,'y',12)}
/* Händler: Plakate statt Vierecke, Theke mit Rechner, zwei Mini-Autos, Helme, Reifen, Sitzecke, Spots */
function bhHaendlerDetail(q,w,d,hh){const bz=-d/2+.26;
  plakat(q,-3,2.7,bz,1.4,1.9,0,0);plakat(q,-.6,2.7,bz,1.4,1.9,0,1);plakat(q,1.8,2.7,bz,1.4,1.9,0,2);plakat(q,-5.6,2.7,bz,1.2,1.7,0,3,'#2b76c4');plakat(q,-6.8,2.5,-1.5,1.4,1.1,Math.PI/2,4,'#3f7d45').position.x=-w/2+.35;
  // Theke: Schreibtisch mit Monitor, Tastatur, Telefon, Klingel, Prospektständer, Pflanze, Schlüsselbrett
  box(2.9,.1,.95,M.dk,q,4.6,1.12,-3.7);box(2.7,.06,.7,M.wh,q,4.6,1.17,-3.7);box(.5,.35,.04,M.dk,q,3.9,1.55,-3.85);box(.08,.2,.08,M.st,q,3.9,1.3,-3.85);const sc=box(.45,.28,.02,BH.licht,q,3.9,1.55,-3.82);box(.42,.03,.18,M.dk,q,3.9,1.22,-3.5);box(.2,.08,.16,M.st,q,5.2,1.24,-3.6);cyl(.07,.05,M.ch,q,5.5,1.23,-3.45,'y',10);cyl(.02,.04,M.rd,q,5.5,1.27,-3.45,'y',6);
  box(.4,.5,.12,M.ch,q,4.4,1.45,-3.35);for(let i=0;i<3;i++)box(.3,.1,.02,[M.rd,BH.gelb,BH.blau][i],q,4.4,1.3+i*.15,-3.28);cyl(.15,.3,BH.holz,q,6.0,1.33,-3.5,'y',10);for(let i=0;i<5;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.16,6,5),BH.beet);l.position.set(6+Math.sin(i*1.3)*.1,1.6+i*.05,-3.5+Math.cos(i*1.3)*.1);q.add(l)}
  box(.9,.7,.05,BH.holz,q,6.2,2.1,-d/2+.32);for(let i=0;i<6;i++){cyl(.012,.12,M.ch,q,5.95+(i%3)*.25,2.28-(i/3|0)*.28,-d/2+.38,'z',4);box(.06,.14,.02,[M.rd,BH.gelb,BH.gruen][i%3],q,5.95+(i%3)*.25,2.12-(i/3|0)*.28,-d/2+.4)}
  const uhr=cyl(.4,.06,M.wh,q,2.9,3.9,-d/2+.32,'z',24);cyl(.43,.04,M.dk,q,2.9,3.9,-d/2+.3,'z',24);box(.04,.28,.03,M.dk,q,2.9,3.99,-d/2+.37);box(.03,.2,.03,M.dk,q,3.0,3.9,-d/2+.37).rotation.z=1.2;
  // zwei kleine Ausstellungsautos auf Sockeln
  for(const [x,z,ry,f,s] of [[.9,1.9,-.5,0x2b76c4,.55],[6.4,.8,.45,0xd9a400,.55]]){cyl(1.45,.28,BH.weiss,q,x,.14,z,'y',26);cyl(1.5,.06,BH.gelb,q,x,.03,z,'y',26);cyl(1.42,.03,BH.licht,q,x,.3,z,'y',26);const a=autoBauen(f,s);a.position.set(x,.3,z);a.rotation.y=ry;q.add(a);cyl(.025,.8,M.dk,q,x+.4,.4,z+2.1,'y',6);box(.7,.5,.05,M.dk,q,x+.4,.95,z+2.1);box(.6,.3,.02,BH.licht,q,x+.4,.95,z+2.13)}
  // Helmregal links
  for(const y of [1.0,1.7,2.4])box(.5,.05,2.4,BH.holz,q,-w/2+.5,y,3.3);box(.06,2.6,.06,M.dk,q,-w/2+.28,1.3,2.1);box(.06,2.6,.06,M.dk,q,-w/2+.28,1.3,4.5);for(let r=0;r<3;r++)for(let i=0;i<5;i++){const h=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6,0,6.283,0,1.9),mat([0xd9a400,0xc0392b,0x2b76c4,0xf3efe2,0x3f7d45][(i+r)%5],{roughness:.4,lack:true}));h.position.set(-w/2+.5,1.07+r*.7+.17,2.45+i*.45);q.add(h)}
  // Reifen und Felgen an der Rückwand
  for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.42,.17,10,20),BH.reifen);r.position.set(-6.2+i*.02,.2+i*.36,-d/2+.9);r.rotation.x=Math.PI/2;q.add(r);cyl(.28,.05,M.ch,q,-6.2,.2+i*.36,-d/2+.9,'y',12)}
  // Sitzecke mit Tischchen und Zeitschriften
  const sg=new THREE.Group();sg.position.set(0,0,.9);q.add(sg);
  for(const [x,rz] of [[-1.4,0],[1.6,0]])box(.7,.45,.7,BH.blau,sg,x+5.3,.23,2.7);box(.7,.45,.7,BH.blau,sg,3.9,.23,2.7);box(.7,.8,.15,BH.blau,sg,3.9,.7,3.0);box(.7,.8,.15,BH.blau,sg,6.6,.7,3.0);cyl(.4,.05,BH.holz,sg,5.25,.5,2.9,'y',14);cyl(.04,.45,M.dk,sg,5.25,.25,2.9,'y',6);box(.3,.02,.22,M.rd,sg,5.15,.54,2.9);box(.26,.02,.2,BH.gelb,sg,5.3,.56,2.95).rotation.y=.4;cyl(.06,.1,M.wh,sg,5.4,.58,2.8,'y',8);
  // Spots unter der Decke und Teppich
  for(const [x,z] of [[-5,-2],[-5,2],[0,-2],[0,2],[5,-2],[5,2]]){cyl(.14,.2,M.dk,q,x,hh-.18,z,'y',10);cyl(.11,.02,BH.licht,q,x,hh-.29,z,'y',10)}box(3.2,.02,1.8,mat(0x3a4a58,{roughness:1}),sg,5.25,.08,2.7);
  // Wasserspender
  box(.4,1.1,.4,BH.weiss,q,-6.4,.55,-1.2);cyl(.14,.4,BH.glas,q,-6.4,1.3,-1.2,'y',10);box(.2,.04,.1,BH.blau,q,-6.4,.9,-.98)}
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
 const bhPlatte=mat(0xc3a982,{roughness:1,envMapIntensity:0,map:tex.clone()});bhPlatte.map.repeat.set(70,5);bhPlatte.map.needsUpdate=true;klotz(g,176,.5,12,bhPlatte,0,-.235,-53.6);klotz(g,PLATZ_X*2+2,.5,-59.6-PLATZ_Z+1,bhPlatte,0,-.235,(PLATZ_Z-60.6)/2); // Betonplatte hinter der Kartenkante
 /* Werkstatt */
 bhHalle(-13,-45.5,20,11.5,6,BH.wand,BH.wand2,q=>{const v=5.75;klotz(q,20,1.6,.3,BH.gelb,0,5.25,v);klotz(q,20,.12,.36,M.dk,0,4.42,v);for(const x of [-9.4,-1.2,1.2,9.4])klotz(q,1.2,4.5,.3,BH.wand,x,2.25,v);klotz(q,1.4,4.5,.3,BH.wand,0,2.25,v);BHSCHILD.werk=schrift(q,'WERKSTATT',7.6,1.15,0,5.25,v+.17,0,'#1f1a15');
   for(let i=0;i<7;i++)klotz(q,6.9,.5,.08,i%2?BH.wand2:BH.weiss,5.3,.3+i*.56,v-.02);klotz(q,2.2,.5,.1,BH.fenster,5.3,2.55,v+.02);klotz(q,7,.5,.5,BH.wand2,-5.3,4.35,v-.1); // rechtes Tor zu, linkes offen
   for(const x of [-8,-5.3,-2.6])klotz(q,.25,.1,7,BH.licht,x,5.7,0);klotz(q,4.2,.95,.8,M.dk,-6,.5,-4.9);klotz(q,4.4,.08,.9,BH.holz,-6,1,-4.9);klotz(q,1,.3,.4,M.st,-7,1.2,-4.9);klotz(q,4.2,1.5,.06,BH.blau,-6,2.4,-5.5);for(let i=0;i<9;i++)klotz(q,.09,.5+(i%3)*.16,.05,i%2?M.ch:M.rd,-7.7+i*.42,2.4,-5.44);
   klotz(q,1.1,1.5,.65,M.rd,-1.7,.78,-4.8);for(let i=0;i<5;i++)klotz(q,1,.03,.68,M.ch,-1.7,.35+i*.26,-4.79);for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.5,.21,10,20),BH.reifen);r.rotation.x=1.5708;r.position.set(-9,.22+i*.4,-2.6);q.add(r)}
   
   klotz(q,.9,.7,.5,M.st,-9,3.3,v+.4);cyl(.16,1.3,M.st,q,8.2,7.3,-2,'y',12);cyl(.22,.12,M.dk,q,8.2,8,-2,'y',12);bhWerkDetail(q,v);bhLift(q);bhWerkDetail2(q,v);kanten(q)});
 for(const [x,z,m] of [[-23.7,-40.3,M.bl],[-23.7,-41,M.rd],[-24.3,-40.6,M.bl]])tonne(g,x,z,m);palette(g,-24.2,-43);palette(g,-24.2,-43,.13);palette(g,-24.2,-43,.26,.1);wand(-24.1,-41.6,1.4,4,1.2);
 /* Büro, zwei Stockwerke */
 {const q=new THREE.Group();q.position.set(4,0,-44);g.add(q);klotz(q,9,6.2,8,BH.weiss,0,3.1,0);klotz(q,9.3,.3,8.3,M.dk,0,6.3,0);klotz(q,9.1,.35,8.1,BH.gelb,0,3.15,0);klotz(q,9.1,.5,8.1,BH.boden,0,.25,0);bhBueroFassade(q);
  klotz(q,1.3,2.3,.14,M.gl,1.25,1.65,4.03);klotz(q,2.4,.5,1.3,BH.boden,1.25,.25,4.6);klotz(q,2.4,.12,1.5,BH.gelb,1.25,3,4.7);klotz(q,1.5,.8,1.2,M.st,-2.5,6.85,-1);cyl(.35,.06,M.dk,q,-2.5,7.28,-1,'y',16);cyl(.04,2.6,M.st,q,3.4,7.7,-2,'y',8);for(const y of [8.2,8.6])klotz(q,1,.03,.03,M.st,3.4,y,-2);klotz(q,6.4,1.15,.2,M.dk,0,7.1,3.4);schrift(q,'BAUHOF',5.6,1,0,7.1,3.52,0,'#ffb700');for(const x of [-2.4,2.4])klotz(q,.1,.8,.1,M.dk,x,6.6,3.2);
  bhBueroDetail(q);kanten(q);klotz(bhSchnee,9.2,.2,8.2,BH.schnee,4,6.52,-44);wand(4,-44,9,8,8)}
 {const q=new THREE.Group();q.position.set(-7,0,-75.6);g.add(q);for(const x of [-1.1,1.1])klotz(q,.1,2.3,.1,BH.holz,x,1.15,0);klotz(q,2.5,1.4,.08,BH.holz,0,1.65,0);for(const [x,y,w,hh,m] of [[-.8,1.85,.5,.65,BH.weiss],[-.15,1.8,.55,.75,BH.gelb],[.6,1.9,.6,.5,BH.weiss],[.55,1.3,.7,.4,BH.weiss],[-.5,1.25,.8,.32,BH.weiss]])klotz(q,w,hh,.03,m,x,y,.05);klotz(q,2.7,.1,.4,M.dk,0,2.4,.05);schrift(q,'AUFTRÄGE',1.5,.24,0,2.62,.1,0,'#1f1a15','#ffb700');wand(-7,-75.6,2.5,.3,2.6)}
 for(const x of [7.2,.2,6.4])busch(g,x,-39.3,1.05);klotz(g,2.4,.35,.8,BH.boden,6.8,.12,-39.3);klotz(g,1.6,.35,.8,BH.boden,.4,.12,-39.3);
 /* Händler: gläserner Verkaufsraum */
 {const q=new THREE.Group();q.position.set(18.2,0,-45);g.add(q);const w=14,d=10.5,hh=5;klotz(q,w,.12,d,BH.weiss,0,.0,0);klotz(q,w,hh,.25,BH.wand2,0,hh/2,-d/2+.1);klotz(q,w+.8,.55,d+1,BH.dach,0,hh+.28,.2);klotz(q,w+.9,.14,d+1.1,BH.blau,0,hh+.02,.2);for(const s of [-1,1]){klotz(q,.06,hh,d-.2,BH.glas,s*(w/2-.1),hh/2,0);for(const z of [-d/2+.1,0,d/2-.1])klotz(q,.16,hh,.16,M.dk,s*(w/2-.1),hh/2,z)}for(const a of [-1,1])klotz(q,w/2-1.2,hh,.06,BH.glas,a*(w/4+.6),hh/2,d/2-.1);for(const x of [-6.9,-4.1,-1.2,1.2,4.1,6.9])klotz(q,.14,hh,.16,M.dk,x,hh/2,d/2-.1);klotz(q,2.4,.14,.2,M.dk,0,2.6,d/2-.1);klotz(q,2.4,hh-2.6,.06,BH.glas,0,(hh+2.6)/2,d/2-.1);
  for(const x of [-4.5,0,4.5])klotz(q,.3,.06,8,BH.licht,x,hh-.06,0);klotz(q,2.6,1,.8,BH.blau,4.6,.55,-3.7);klotz(q,2.8,.08,1,BH.weiss,4.6,1.1,-3.7);klotz(q,.6,.4,.05,M.gl,4.3,1.4,-3.7);cyl(2.1,.18,M.st,q,-3.5,.12,-.4,'y',40);cyl(2.15,.06,BH.gelb,q,-3.5,.06,-.4,'y',40);klotz(q,w-1,1.35,.22,BH.blau,0,hh+1.2,4.6);schrift(q,'HÄNDLER',6,1.1,0,hh+1.2,4.73,0,'#ffffff');for(const x of [-5,5])klotz(q,.14,.8,.14,M.dk,x,hh+.8,4.5);
  bhHaendlerDetail(q,w,d,hh);kanten(q);klotz(bhSchnee,w+.8,.22,d+1,BH.schnee,18.2,hh+.66,-44.8);wand(18.2,-45,w,d,7)}
 /* Umkleide: zwei Container */
 {const q=new THREE.Group();q.position.set(39,0,-42.5);g.add(q);const W=9,Hh=2.7,D=3.3;
  seebox(q,{w:W,h:Hh,d:D,farbe:0xb25a1e,tuer:-2.6,fenster:[.6,3.1],nr:'UMK 2014 7'});seebox(q,{w:W,h:Hh,d:D,farbe:0x5f7580,y:Hh+.02,tuer:3.4,fenster:[-3.3,-1.1,1.1],nr:'UMK 2015 1'});
  klotz(q,4.2,.7,.14,M.dk,-.8,Hh+.02,D/2+.1);schrift(q,'UMKLEIDE',3.8,.6,-.8,Hh+.02,D/2+.19,0,'#ffb700');
  // Galerie vor der oberen Tür mit Treppe
  const gy=Hh+.02,gz=D/2+.55;box(4,.1,1.1,M.st,q,2.6,gy,gz);for(let i=0;i<9;i++)box(3.9,.03,.06,M.dk,q,2.6,gy+.07,gz-.45+i*.11);for(const x of [.7,4.5]){box(.12,gy,.12,M.dk,q,x,gy/2,gz+.4);box(.1,1,.1,BH.gelb,q,x,gy+.5,gz+.5)}box(4,.06,.06,BH.gelb,q,2.6,gy+1,gz+.5);box(4,.06,.06,BH.gelb,q,2.6,gy+.55,gz+.5);for(const x of [1.3,2.6,3.9])box(.07,1,.07,BH.gelb,q,x,gy+.5,gz+.5);box(.06,1,1.1,BH.gelb,q,4.6,gy+.5,gz);box(.06,.06,1.1,BH.gelb,q,4.6,gy+1,gz);
  const st=9;for(let i=0;i<st;i++){box(.9,.05,.27,M.st,q,5.1,.22+i*.28,D/2+2.9-i*.27);for(const s of [-1,1])box(.05,.08,.27,M.dk,q,5.1+s*.45,.22+i*.28,D/2+2.9-i*.27)}for(const s of [-1,1]){const r=box(.05,.2,3.5,M.dk,q,5.1+s*.46,1.25,D/2+1.65);r.rotation.x=.8;const h=box(.05,.05,3.5,BH.gelb,q,5.1+s*.46,2.2,D/2+1.65);h.rotation.x=.8}
  box(1.1,.04,.8,M.dk,q,-2.6,.02,D/2+.5);
  // Bank, Schuhregal, Mülleimer, Lampen, Klimagerät und Schornstein auf dem Dach
  box(2.4,.08,.5,BH.holz,q,.3,.5,D/2+.5);for(const x of [-.7,1.3])box(.08,.5,.45,M.dk,q,x,.25,D/2+.5);cyl(.3,.8,M.st,q,-4.9,.4,D/2+.6,'y',12);cyl(.32,.05,M.dk,q,-4.9,.82,D/2+.6,'y',12);
  for(const x of [-2.6,3.4]){const y=x<0?2.3:gy+2.3;box(.3,.12,.2,M.dk,q,x,y,D/2+.2);box(.22,.06,.14,BH.licht,q,x,y-.08,D/2+.22)}
  box(.9,.6,.7,M.st,q,-2.5,2*Hh+.35,0);cyl(.28,.05,M.dk,q,-2.5,2*Hh+.68,0,'y',16);cyl(.12,.7,M.st,q,3,2*Hh+.4,-.9,'y',10);cyl(.17,.06,M.dk,q,3,2*Hh+.8,-.9,'y',10);
  kanten(q);wand(39,-42.5,9.2,3.4,5.6);klotz(bhSchnee,9.2,.2,3.4,BH.schnee,39,5.5,-42.5)}
 /* Bushaltestelle in die anderen Welten */
 {const q=new THREE.Group();q.position.set(52,0,-40.5);g.add(q);for(const x of [-1.9,1.9])for(const z of [-.6,.6])klotz(q,.1,2.5,.1,M.dk,x,1.25,z);klotz(q,4.2,.12,1.7,BH.gruen,0,2.55,0);klotz(q,3.8,1.9,.05,BH.glas,0,1.35,-.6);klotz(q,2.8,.09,.45,BH.holz,-.2,.5,-.35);for(const x of [-1.3,.9])klotz(q,.08,.5,.4,M.dk,x,.25,-.35);cyl(.05,3,M.dk,q,2.7,1.5,.6,'y',8);cyl(.42,.07,BH.gruen,q,2.7,3.1,.6,'z',24);cyl(.34,.08,BH.gelb,q,2.7,3.1,.6,'z',24);schrift(q,'H',.4,.5,2.7,3.1,.65,0,'#2c6a35');schrift(q,'WELTENBUS',2.4,.34,0,2.86,.6,0,'#ffffff','#3f7d45');wand(52,-40.8,4,.9,2.7);klotz(bhSchnee,4.3,.16,1.8,BH.schnee,52,2.68,-40.5)}
 /* Pausenbude */
 {const q=new THREE.Group();q.position.set(-49,0,-41);g.add(q);klotz(q,4.6,1.05,2.4,M.rd,0,.7,0);klotz(q,4.6,1.5,.1,BH.weiss,0,1.95,-1.15);for(const s of [-1,1])klotz(q,.1,1.5,2.4,BH.weiss,s*2.25,1.95,0);klotz(q,4.8,.14,2.6,M.dk,0,2.76,0);klotz(q,4.8,.08,.5,BH.holz,0,1.26,1.35);for(let i=0;i<8;i++){const a=klotz(q,.6,.05,1.3,i%2?M.rd:BH.weiss,-2.1+i*.6,2.6,1.75);a.rotation.x=.32}klotz(q,1.2,.14,.7,M.st,-1.2,1.36,.4);for(let i=0;i<5;i++){const w=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.28,4,8),mat(0x9a4a22,{roughness:.5}));w.rotation.x=1.5708;w.position.set(-1.6+i*.2,1.48,.4);q.add(w)}
  klotz(q,3.6,.75,.14,M.y,0,3.25,1);schrift(q,'CURRYWURST',3.3,.6,0,3.25,1.09,0,'#b3200f');for(const z of [-.9,.9])for(const x of [-1.6,1.6])cyl(.28,.2,BH.reifen,q,x,.28,z*1.05,'z',16);wand(-49,-41,4.8,2.9,3.6);bhWurstDetail(q);kanten(q);
  for(const [x,z] of [[-44.5,-38.6],[-53.6,-38.8]]){klotz(g,1.9,.07,.8,BH.holz,x,.8,z);for(const s of [-1,1]){klotz(g,1.9,.06,.3,BH.holz,x,.46,z+s*.72);klotz(g,.08,.8,1.5,BH.holz,x+s*.7,.4,z)}cyl(.03,2.5,M.dk,g,x,1.3,z,'y',8);const s=new THREE.Mesh(new THREE.ConeGeometry(1.5,.6,8),x>-50?M.rd:BH.gelb);s.position.set(x,2.6,z);g.add(s);wand(x,z,1.9,1.5,1)}}
 /* Waschplatz */
 {const q=new THREE.Group();q.position.set(-38.8,0,-36);g.add(q);klotz(q,7.4,.05,6.6,mat(0x5d7f93,{roughness:.35}),0,0,0);for(const z of [-1.9,1.9]){for(const s of [-1,1]){klotz(q,.35,5.6,.35,BH.blau,s*3.6,2.8,z);klotz(q,.5,.3,.5,BH.gelb,s*3.6,.15,z);cyl(.34,3.6,BH.blau,q,s*3.1,2.3,z,'y',14);wand(-38.8+s*3.6,-36+z,.5,.5,6)}klotz(q,7.5,.4,.5,BH.blau,0,5.6,z);for(let i=0;i<6;i++)cyl(.05,.18,M.ch,q,-2.5+i,5.32,z,'y',8)}klotz(q,4.2,.8,.14,BH.weiss,0,6.25,2);schrift(q,'WASCHPLATZ',3.8,.62,0,6.25,2.09,0,'#1f5f9e');for(let i=0;i<9;i++)klotz(q,.06,.02,6,M.dk,-.4+i*.1,.03,0);bhWaschDetail(q);kanten(q)}
 /* Lagerplatz ganz links, Rohre, Container */
 for(const [x,y,z,f,r,o] of [[-66,0,-43,0x2f5d8a,0,{tuer:-1.5,fenster:[1.4]}],[-66,0,-40.1,0x8e2f26,0,{tuer:1.6}],[-66,2.7,-42,0x3f6a49,.1,{tuer:-2,fenster:[1.6]}],[-74,0,-42.4,0xb15a1c,.25,{tuer:1.8}]]){seebox(g,{x,y,z,ry:r,w:6.2,h:2.6,d:2.5,farbe:f,...o});if(y<1)BAUTEN.push({x,z,yaw:r,l:3.1,b:1.27,h:2.7})}
 for(let i=0;i<4;i++)for(let q=0;q<4-i;q++){cyl(.5,5,M.st,g,-59.5+q*1.05+i*.52,.5+i*.9,-41.5,'z',16);cyl(.42,5.02,M.dk,g,-59.5+q*1.05+i*.52,.5+i*.9,-41.5,'z',16)}wand(-57.9,-41.5,4.3,5,3);
 for(let i=0;i<3;i++)palette(g,35,-43.5,i*.13,i*.06);klotz(g,1.1,.7,.8,BH.holz,35,.78,-43.5);
 /* Zaun hinten, Parkplätze, Fahrspur, Stationsfelder */
 for(let x=-86;x<=86;x+=4){if(Math.abs(x)<PLATZ_X-1)continue;klotz(g,.09,2,.09,M.st,x,1,-59.6);if(x<84&&x!==-46)for(const y of [.35,1.1,1.85])klotz(g,4,.05,.05,M.st,x+2,y,-59.6)}for(const s of [-1,1])BAUTEN.push({x:s*66,z:-59.7,yaw:0,l:20,b:.15,h:2});
 /* Zaun um den Platz */
 {const hi=PLATZ_Z+.4,pf=(x,z)=>klotz(g,.09,2,.09,M.st,x,1,z);for(let x=-PLATZ_X;x<=PLATZ_X;x+=4){pf(x,hi);if(x<PLATZ_X)for(const y of [.35,1.1,1.85])klotz(g,4,.05,.05,M.st,x+2,y,hi)}for(const s of [-1,1]){for(let z=hi;z<-59;z+=4){pf(s*PLATZ_X,z);const l=Math.min(4,-59.6-z);for(const y of [.35,1.1,1.85])klotz(g,.05,.05,l,M.st,s*PLATZ_X,y,z+l/2)}BAUTEN.push({x:s*PLATZ_X,z:(hi-59.6)/2,yaw:0,l:.15,b:(-59.6-hi)/2,h:2})}BAUTEN.push({x:0,z:hi,yaw:0,l:PLATZ_X,b:.15,h:2})}
 for(let x=-90;x<90;x+=3)for(const z of [-25.5,-29.7])strich(g,x,z,x+1.7,z,BH.weiss,.13);for(const x of [-70,-24,20,74]){const a=klotz(g,1.8,.03,.16,BH.weiss,x,.012,-27.6);for(const s of [-1,1]){const b=klotz(g,.9,.03,.16,BH.weiss,x+.6,.012,-27.6+s*.28);b.rotation.y=s*.75}}
 for(const [x,z,b,t] of STELLE){const z0=t==='BIKE'?-34.6:-38.1,z1=t==='BIKE'?-31.4:-30.3;for(const s of [-1,1])strich(g,x+s*b,z0,x+s*b,z1);strich(g,x-b,z0,x+b,z0);bodenText(g,t,Math.min(3.2,b*1.7),b<1?.45:.75,x,z1+.15,'#f3f0e8')} /* Stellplätze mit Namen */ 
 /* Tor zur Baustelle und Schranke */
 for(const s of [-1,1]){klotz(g,.8,7.4,.8,M.dk,s*8,3.7,-24.1);for(let i=0;i<5;i++)klotz(g,.84,.6,.84,BH.gelb,s*8,.7+i*1.5,-24.1);klotz(g,1.5,.4,1.5,BH.boden,s*8,.2,-24.1);BAUTEN.push({x:s*8,z:-24.1,yaw:0,l:.75,b:.75,h:8})}klotz(g,17.6,1.5,.5,M.dk,0,8,-24.1);klotz(g,17.8,.14,.6,BH.gelb,0,7.25,-24.1);klotz(g,17.8,.14,.6,BH.gelb,0,8.75,-24.1);BHSCHILD.tor=schrift(g,'DRECKSLOCH BAU',8.4,1.15,0,8,-23.83,0,'#ffb700');schrift(g,'GUTE FAHRT',6,1.15,0,8,-24.37,Math.PI,'#ffb700');
 for(const x of [-34,-27,27,34,60,-60])kegel(g,x,-24.7);/* Absperrungen. Rechts nur in der Lücke zwischen Walze und Holzfäller: Vor dem Silo (x 30) und vor den Stellplätzen muss frei bleiben */for(const u of [-28.5,-30.6,38.4]){const z=-24.4;klotz(g,1.9,.16,.06,M.rd,u,.95,z);for(let k=0;k<4;k++)klotz(g,.24,.17,.07,M.wh,u-.7+k*.47,.95,z);for(const s of [-.75,.75])klotz(g,.07,1,.4,M.dk,u+s,.5,z);BAUTEN.push({x:u,z,yaw:0,l:.95,b:.2,h:1.1})}
 for(const [x,z,r] of [[-25.2,-46.4,0],[-9.2,-76.4,0],[9.4,-76.4,0],[25.2,-46.4,0],[34.6,-39.6,0],[-47.8,-39,0],[47.6,-39.6,0],[-31,-23.9,Math.PI],[38.6,-23.9,Math.PI],[-60,-37.6,0],[75,-39,0]])bhLaterne(x,z,r)}
/* Was schon woanders gebaut ist: Tanksäule, Silobeine, Erzankauf, Kran */
wand(SAEULE.x,SAEULE.z,2.6,1,3);wand(SAEULE.x,SAEULE.z-4.2,4.4,2,3);for(const x of [-3,3])for(const z of [-2.5,2.5])wand(SILO.x+x,SILO.z-6+z,.9,.9,6);wand(ANKAUF.x,ANKAUF.z-8.2,11.4,4.4,4);
/* Fahnen wehen, darum eigene Gruppe */
const bhFahnen=[M.y,BH.weiss,M.or].map((m,i)=>{const x=6.4+i*1.1;cyl(.05,8,M.st,bhG,x-.2,4,-75.8,'y',8);const f=new THREE.Group();f.position.set(x-.15,7.1,-75.8);scene.add(f);const t=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.2,10,1).translate(.95,0,0),new THREE.MeshStandardMaterial({color:m.color,side:THREE.DoubleSide,roughness:.9}));t.castShadow=true;f.add(t);return t});
BAUTEN.push({x:7.3,z:-75.8,yaw:0,l:1.3,b:.15,h:8});
/* Gebäude in eigene Gruppen, damit man sie einzeln bauen kann (hof.js): Kasten je Gebäude [x0,x1,z0,z1] */
kanten(bhG);
/* Wo die Gebäude stehen: gebaut sind sie weiter oben alle in einer Reihe, hier kommen sie rund um den Platz. [Mitte beim Bauen x, z, Drehung in Viertelkreisen, Mitte auf dem Hof x, z]. hofOrt() rechnet eine Stelle von der Reihe auf den Hof um */
const HOFV={werk:[-13,-45.5,1,-31.6,-60],buero:[4,-44,0,0,-81.2],haendler:[18.2,-45,-1,31.2,-61],umkleide:[39,-39.4,0,17.5,-79.6],bude:[-49,-38,0,-18,-79],wasch:[-38.8,-36,0,-42.8,-41]};
const hofOrt=(id,x,z)=>{const v=HOFV[id];if(!v)return[x,z];const a=x-v[0],b=z-v[1],r=v[2];return r?[v[3]+b*r,v[4]-a*r]:[v[3]+a,v[4]+b]};
const hofHin=(id,g)=>{const v=HOFV[id],[x,z]=hofOrt(id,0,0);g.position.set(x,0,z);g.rotation.y=v[2]*Math.PI/2},hofKasten=(id,o)=>{[o.x,o.z]=hofOrt(id,o.x,o.z);if(HOFV[id][2])[o.l,o.b]=[o.b,o.l]};
const HOFT={};{bhG.updateMatrixWorld(true);const B=new THREE.Box3(),m=new THREE.Vector3(),T={werk:[-26,-2.95,-60,-39.6],buero:[-.6,9,-60,-39],haendler:[10.8,25.8,-60,-39],umkleide:[35.4,43,-60,-40.2],bude:[-56,-43,-46,-36.5],wasch:[-43.2,-34.4,-41,-31]},wo=(x,z)=>Object.keys(T).find(id=>{const t=T[id];return x>t[0]&&x<t[1]&&z>t[2]&&z<t[3]});
 for(const id of [...Object.keys(T),'riesen']){const t=HOFT[id]={g:new THREE.Group(),sn:new THREE.Group()};scene.add(t.g,t.sn)}
 for(const [p,a] of [[bhG,'g'],[bhSchnee,'sn']])for(const o of [...p.children]){if(o===bhSchnee||o.userData.bleibt)continue;B.setFromObject(o).getCenter(m);if(B.max.x-B.min.x>40)continue;const id=wo(m.x,m.z);if(id)HOFT[id][a].add(o)}
 for(const o of BAUTEN){const id=o.l<.3&&o.h===7?null:wo(o.x,o.z);if(id)o.hof=id}
 for(const id in HOFV)for(const a of ['g','sn'])hofHin(id,HOFT[id][a]);for(const o of BAUTEN)if(o.hof&&HOFV[o.hof])hofKasten(o.hof,o)}
shade(bhG);bhG.traverse(o=>{if(o.material===BH.schein||o.material===BH.glas||o.schild){o.castShadow=false;o.receiveShadow=o.material!==BH.schein}});for(const o of [...bhG.children])if(o.userData.flach)o.userData.einzeln=true;bhSchnee.traverse(o=>{o.userData.einzeln=true});
BEWEGT.add(bhSchnee);{const q=bhSchnee;bhG.remove(q);fest(bhG);scene.add(q);q.traverse(o=>{o.userData.einzeln=false});fest(q)}

/* ---- Leute auf dem Bauhof ---- */
const BHLEUTE=[{hof:'werk',x:-17.2,z:-38.6,yaw:-1.4,aus:[2,2,1,0,1,0,1,6,3,5,1],t:['Moin! Klappert was?','Dickerer Löffel gefällig?','Nicht auf den Lack fassen','Läuft wie geschmiert'],n:'Werkstatt'},{hof:'haendler',x:13.2,z:-38.2,yaw:-1.5,aus:[5,0,2,1,0,1,4,5,5,5,0],t:['Schauen kostet nix!','Die Liebfrau steht dir','Heute Sonderpreis, wie immer','Probefahrt? Klar!'],n:'Händler'},{hof:'buero',x:8.9,z:-38.7,yaw:-1.6,aus:[1,6,0,3,0,3,0,0,11,5,0],t:['Papierkram ist auch Arbeit','Neuer Auftrag liegt am Brett','Helm auf, Kollege!','Der Chef ist Kaffee holen'],n:'Büro'},{hof:'bude',x:-48.2,z:-40.9,yaw:-1.57,y:.35,aus:[2,6,1,0,2,0,2,2,6,5,0],t:['Mit Pommes oder ohne?','Scharf, schärfer, Baustelle','Eine geht noch!','Frisch vom Grill'],n:'Bude'}];
for(const p of BHLEUTE){[p.x,p.z]=hofOrt(p.hof,p.x,p.z);p.yaw=wrap(p.yaw+HOFV[p.hof][2]*Math.PI/2);p.g=figurBauen(p.aus);p.g.position.set(p.x,p.y||0,p.z);p.g.rotation.y=p.y0=p.yaw;p.g.visible=false;p.wink=0;p.da=false;p.nr=Math.random()*4|0;scene.add(p.g)}
const bhBlase=(()=>{const c=document.createElement('canvas');c.width=512;c.height=112;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false,fog:false,toneMapped:false}));s.renderOrder=8;s.visible=false;scene.add(s);return{c,t,s,zeit:0}})();
function blase(x,y,z,t){const g=bhBlase.c.getContext('2d');g.clearRect(0,0,512,112);g.font='700 34px '+SCHRIFT;const w=Math.min(500,g.measureText(t).width+44);g.fillStyle='#fff';g.beginPath();g.roundRect(256-w/2,6,w,68,18);g.fill();g.beginPath();g.moveTo(240,72);g.lineTo(272,72);g.lineTo(256,98);g.closePath();g.fill();g.fillStyle='#1f1a15';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,42,480);bhBlase.t.needsUpdate=true;bhBlase.s.position.set(x,y,z);bhBlase.zeit=3.4}

/* ---- Ausstellung beim Händler: ein Bike auf dem Drehteller ---- */
let bhTeller=null;function ausstellen(){const l=MODELLE[2].filter(m=>m.id),m=l[new Date().getDate()%l.length],k=kopie(2,m);k.position.set(0,0,0);bhTeller=new THREE.Group();{const [x,z]=hofOrt('haendler',14.7,-45.4);bhTeller.position.set(x,.2,z)};bhTeller.add(k);scene.add(bhTeller)}

/* ---- Stationen ---- */
const tabAuf=t=>{panel('menu');document.querySelector(`[data-tab=${t}]`).click()};
const HUB=[{n:'Werkstatt',k:'Werkstatt aufmachen',hv:'werk',x:-13,z:-35.6,r:3.6,tu:()=>frei()?toast('In der Sandbox schraubt das Menü: Riesenlöffel steht unter Cheats',2.6):panel('shop')},
  {n:'Händler',k:'Zum Händler',hv:'haendler',x:18.2,z:-35.6,r:3.6,tu:()=>panel('laden')},{n:'Aufträge',k:'Aufträge ansehen',x:-7,z:-73.6,r:2.2,klein:1,tu:()=>tabAuf('auf')},{n:'Firma',k:'Deine Firma',hv:'buero',x:5.2,z:-37.2,r:2,klein:1,tu:()=>tabAuf('firma')},{n:'Umkleide',k:'Umziehen',hv:'umkleide',x:37.5,z:-38.8,r:2.4,klein:1,tu:()=>panel('figur')},
  {n:'Weltenbus',k:'In eine andere Welt',x:52,z:-37.8,r:2.4,klein:1,tu:()=>tabAuf('spiel')},{n:'Currywurst',k:'Currywurst, 4 €',hv:'bude',x:-49,z:-38,r:2.4,klein:1,tu:wurst}];
const hubM=new THREE.MeshBasicMaterial({color:0xffb700,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide});
/* frei: steht irgendwo im Gelände und folgt dem Boden. an: gerade benutzbar */
function hubRing(s){const r=new THREE.Group();r.position.set(s.x,.05,s.z);scene.add(r);const a=new THREE.Mesh(new THREE.RingGeometry(s.r-.22,s.r,48),new THREE.MeshBasicMaterial({color:0xffb700,transparent:true,opacity:.9,depthWrite:false}));a.rotation.x=-Math.PI/2;const b=new THREE.Mesh(new THREE.CylinderGeometry(s.r-.11,s.r-.11,.7,48,1,true),hubM);b.position.y=.35;const t=schrift(r,s.n.toUpperCase(),s.klein?2.6:4.4,s.klein?.6:1,0,.01,0,0,'#ffb700');t.rotation.x=-Math.PI/2;r.add(a,b);s.ring=r;s.a=a}
for(const s of HUB)if(s.hv)[s.x,s.z]=hofOrt(s.hv,s.x,s.z);HUB.forEach(hubRing);const hubNeu=s=>{hubRing(s);HUB.push(s);return s},hubWeg=s=>{const i=HUB.indexOf(s);if(i<0)return;HUB.splice(i,1);scene.remove(s.ring);s.ring.traverse(o=>{if(o.geometry)o.geometry.dispose()});if(hubDa===s)hubDa=null};
let hubDa=null,hubT=0,bhRauch=0,waschT=0,satt=0;
/* Nach der ersten Wurst wird gewarnt. Wer trotzdem weiterisst, platzt und fängt vor der Bude neu an (raub.js) */
let wurstWarn=false;const BUDE=[HOFV.bude[3],HOFV.bude[4]];
function wurst(){if(platzT>0)return;if(satt>20){if(!fuss.an||!wurstWarn){wurstWarn=fuss.an;return toast(fuss.an?'Noch eine? Du platzt gleich!':'Du platzt gleich. Erst mal arbeiten')}}else wurstWarn=false;const c=frei()?0:4;if(S.cash<c)return toast('Nicht mal 4 € dabei?');S.cash-=c;if(wurstWarn){wurstWarn=false;changed=true;hud(true);return platzen()}satt=90;changed=true;hud(true);beep([392,494,587],.07);toast('Lecker! Du rennst jetzt schneller',2.4);blase(BUDE[0]+.8,3.3,BUDE[1]-1.4,'Lass es dir schmecken!');BHLEUTE[3].wink=2}
const hubTaste=()=>{if(!hubDa||paused)return false;if(raubZu(hubDa))beep([200,160],.05);else hubDa.tu();return true};
$('bHub').onclick=e=>{e.target.blur();hubTaste()};
/* Wer hier in der Nähe ist: Station unter den Füßen, Gruß, Wäsche, Rauch, Licht */
function bauhof(dt){const o=fuss.an?fuss:V[cur],c=cam.position,weit=Math.hypot(c.x,c.z+52),n=nachtN;satt=Math.max(0,satt-dt);
  BH.fenster.emissiveIntensity=n*1.1;BH.licht.emissiveIntensity=.35+n*2;BH.schein.opacity=n*.55;bhSchnee.visible=map===4;
  for(const p of BHLEUTE){if(p.rf){raubFlucht(p,dt);continue}const dc=Math.hypot(c.x-p.x,c.z-p.z);p.g.visible=dc<75;if(!p.g.visible)continue;const d=Math.hypot(o.x-p.x,o.z-p.z),da=playing&&d<(fuss.an?6:9);if(da&&!p.da&&time>(p.ab||0)){p.ab=time+25;p.wink=2;p.nr=(p.nr+1)%p.t.length;blase(p.x,(p.y||0)+2.5,p.z,p.t[p.nr])}p.da=da;p.wink=Math.max(0,p.wink-dt);
    const ziel=da?Math.atan2(-(o.z-p.z),o.x-p.x):p.y0;p.yaw+=wrap(ziel-p.yaw)*(1-Math.exp(-4*dt));p.g.rotation.y=p.yaw;figurLauf(p.g,0,0,0,p.wink,dt)}
  if(bhBlase.zeit>0){bhBlase.zeit-=dt;const d=c.distanceTo(bhBlase.s.position),k=clamp(d*.085,.6,4);bhBlase.s.scale.set(k*4.4,k*.96,1);bhBlase.s.center.set(.5,.1);bhBlase.s.material.opacity=Math.min(1,bhBlase.zeit*3)}bhBlase.s.visible=bhBlase.zeit>0&&playing;
  if(weit<130)for(let i=0;i<3;i++){const g=bhFahnen[i].geometry.attributes.position;for(let k=0;k<g.count;k++){const x=g.getX(k);g.setZ(k,Math.sin(x*3.1-time*5.5-i)*.13*x)}g.needsUpdate=true;bhFahnen[i].parent.rotation.y=.35+Math.sin(time*.7+i)*.12}
  if(!bhTeller&&playing&&weit<70&&lad)ausstellen();if(bhTeller){bhTeller.visible=weit<90;bhTeller.rotation.y+=dt*.4}
  if(weit<80&&(bhRauch-=dt)<0){bhRauch=.55;puff(BUDE[0]-1.3+Math.random()*.4,1.9,BUDE[1]-2.6,.45,0xd9d4cc,1.1)}
  if((hubT-=dt)<0){hubT=.12;let da=null;if(playing&&(!fuss.an||!fuss.auf)&&Math.abs(o.v)<2.2&&!o.air&&!(o.hoch>1))for(const s of HUB)if(s.an!==false&&Math.hypot(o.x-s.x,o.z-s.z)<s.r+(fuss.an?.2:Math.min(2.5,o.rad*.6)))da=s;if(da!==hubDa){hubDa=da;if(da)beep([660],.04)}const b=$('bHub'),zu=hubDa?raubZu(hubDa):'';b.hidden=!hubDa;b.classList.toggle('jetzt',!!hubDa&&!zu);if(hubDa)b.textContent=zu||hubDa.k}
  for(const s of HUB){s.ring.visible=playing&&Math.hypot(c.x-s.x,c.z-s.z)<(s.klein?isTouch?32:55:isTouch?60:75)&&s.an!==false&&(s.frei||hAt(s.x,s.z)<.3);if(s.frei&&s.ring.visible)s.ring.position.y=Math.max(hAt(s.x,s.z),hAt(s.x+s.r*.7,s.z),hAt(s.x-s.r*.7,s.z),hAt(s.x,s.z+s.r*.7),hAt(s.x,s.z-s.r*.7))+.12;s.a.material.opacity=raubZu(s)?.15:s===hubDa?1:.65+.25*Math.sin(time*2.4+s.x);s.ring.scale.setScalar(s===hubDa?1.05:1)}
  // Waschplatz: langsam durchrollen
  const v=V[cur];if(playing&&!fuss.an&&Math.abs(v.x+42.8)<3.4&&Math.abs(v.z+41)<3.6&&!v.air&&(v.mud||0)>.05){v.mud=Math.max(.02,v.mud-dt*.45);v.nass=1;for(let i=0;i<2;i++)puff(v.x+(Math.random()-.5)*4,v.y+.6+Math.random()*2.4,v.z+(Math.random()-.5)*4,.9,0xdcefff,1.2);if((waschT-=dt)<0){waschT=.35;rausch(3200,1800,.5,.2,{q:.5})}if(v.mud<=.05){v.nass=0;toast('Blitzblank!');beep([660,880,1180],.06)}}}
