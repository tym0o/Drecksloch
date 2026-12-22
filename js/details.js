/* ---------- Feinheiten an den Serienmaschinen: Hydraulik, Schläuche, Bolzen, Lampen ----------
   Wird nach den Modellen und vor dem Händler geladen. Alles sitzt in eigenen Gruppen, damit Bündeln, Kanten und Umbauen weiter passen.
   Teile am Aufbau verschwinden bei gekauften Fahrzeugen mit der Serie, Teile an den Armen bleiben */
const teil=(p,f)=>{const g=new THREE.Group();p.add(g);f(g);shade(g);kanten(g);return g};
const bolzen=(g,x,y,b,r=.09)=>{cyl(r,b,M.dk,g,x,y,0,'z',14);cyl(r*.55,b+.06,M.ch,g,x,y,0,'z',6)};
/* Strebe zwischen zwei Teilen, die sich gegeneinander bewegen */
function strebe(a,pa,b,pb,r=.05,m=M.st){const o=new THREE.Mesh(new THREE.BoxGeometry(r*2.4,1,r),m);o.castShadow=true;scene.add(o);o.von=a;pistons.push(()=>{v1.fromArray(pa).applyMatrix4(a.matrixWorld);v2.fromArray(pb).applyMatrix4(b.matrixWorld);o.position.copy(v1).add(v2).multiplyScalar(.5);o.scale.y=v1.distanceTo(v2);v2.sub(v1).normalize();o.quaternion.setFromUnitVectors(UP,v2)})}
/* Lampen: jede Maschine hat eigene Gläser, damit nur die eigene leuchtet. Dazu ein weicher Schein */
const lampGlas=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:.12,roughness:.15,metalness:.1,envMapIntensity:1});
function lampenAn(v,vorn,hinten){v.lv=lampGlas(0xfff8e6,0xffe2a0);v.lh=lampGlas(0xb3200f,0xff2a10);v.schein=[];
  const los=(l,m,c,gr)=>{for(const [p,x,y,z,b=.22,hh=.15,ry=0] of l)teil(p,g=>{const d=m===v.lv?1:-1;box(.05,hh+.06,b+.06,M.dk,g,x-d*.02,y,z);box(.05,hh,b,m,g,x+d*.015,y,z);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dt64,color:c,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.position.set(x+d*.16,y,z);s.scale.setScalar(gr);s.visible=false;p.add(s);v.schein.push(s)})};
  los(vorn,v.lv,0xffe4ae,1.5);los(hinten,v.lh,0xff3a1c,.8)}
/* n: wie dunkel es ist, 0 bis 1 */
function lichtSchein(n){for(const v of V){if(!v.lv)continue;const a=v.licht&&playing?1:0,b=v.be<-1.2||v.hand?1:0;v.lv.emissiveIntensity=.12+a*(1.6+n*1.6);v.lh.emissiveIntensity=.12+Math.max(a*.8,b*1.8);for(const s of v.schein){const r=s.scale.x<1,q=r?Math.max(a*.35,b*.55):a*(.3+n*.5);s.visible=q>0;s.material.opacity=q}}}

/* Bagger */
teil(up,g=>{const d=M.dk,s=M.st;
  griff(g,-2.4,-.7,2.05,1.25);griff(g,-2.4,-.7,2.05,-1.25);for(const z of [1.4,-1.4])for(let i=0;i<3;i++)cyl(.035,.03,M.ch,g,-2.4+i*.85,1.45,z,'z',6); // Geländer, Haubenschrauben
  box(.9,.62,.03,d,g,-1.1,.92,-1.39);for(let i=0;i<5;i++)box(.8,.04,.06,s,g,-1.1,.7+i*.11,-1.4);box(.16,.05,.05,M.ch,g,-.62,.6,1.4); // Kühlergitter, Griff
  for(let i=0;i<3;i++)box(.36,.04,.2,s,g,1.15,.1+i*.28,-1.48);box(.04,.9,.04,d,g,1.37,.5,-1.48); // Trittstufen
  cyl(.11,.5,d,g,-1.5,2.05,.8,'y');cyl(.085,.28,M.ch,g,-1.56,2.42,.8,'y').rotation.z=.6; // Auspuff
  box(.5,.3,.55,d,g,.95,1.42,.95);for(let i=0;i<4;i++)cyl(.045,.22,M.ch,g,.82+i*.1,1.62,.95,'y',8); // Ventilblock
  for(const z of [.72,.86,1])schlauch(g,[[.9,1.6,z],[1.15,1.95,z*.8],[1.2,1.6,.5],[1.1,1.2,.3]],.032);
  box(.5,.03,.03,d,g,1.43,1.72,-.8).rotation.z=1.9;cyl(.13,.08,d,g,-.1,2.28,-.8,'y')});
teil(boom,g=>{for(const z of [-.36,.6])bolzen(g,.35,-.6,.02);bolzen(g,0,0,.92,.14)});
teil(bm,g=>{const d=M.dk;bolzen(g,2.2,.75,.86,.11);bolzen(g,2.2,1.35,.4,.1);ext([[1.95,.9],[2.5,.9],[2.32,1.5],[2.08,1.5]],.09,M.y,g,0,0,-.16);ext([[1.95,.9],[2.5,.9],[2.32,1.5],[2.08,1.5]],.09,M.y,g,0,0,.16);
  for(const x of [.7,1.5,3,3.9])box(.1,.1,.62,M.st,g,x,x<2?.35+x*.34:1.45-x*.26,0);
  for(const z of [-.12,.12])schlauch(g,[[2.3,1.32,z],[3.2,1.05,z],[4.1,.62,z],[4.6,.72,z],[4.95,.5,z]],.03)});
teil(stick,g=>{bolzen(g,-.82,.22,.5);bolzen(g,.3,.6,.4);bolzen(g,2.62,.02,.56,.08);for(const z of [-.13,.13])ext([[.1,.35],[.55,.35],[.4,.72],[.2,.72]],.07,M.y,g,0,0,z);for(const z of [-.24,.24]){schlauch(g,[[.1,.45,z],[.9,.4,z],[1.9,.3,z],[2.6,.28,z],[2.95,.4,z*.8]],.028);box(.07,.07,.06,M.st,g,1.4,.33,z)}});
for(const z of [-.24,.24])strebe(stick,[2.62,.02,z],bucket,[-.12,.62,z*.8],.06);
teil(bkT,g=>{for(const z of [-.87,.87])for(let i=0;i<3;i++)cyl(.04,.05,M.ch,g,.2+i*.35,.3,z,'z',6);for(const z of [-.45,0,.45])ext([[.1,.9],[.55,1.04],[1.05,.86],[1.02,.8],[.54,.96],[.14,.82]],.1,M.dk,g,0,.02,z,.01)}); // Verschleißleisten
lampenAn(ex,[[up,1.24,2.15,-1.1],[up,1.24,2.15,-.5],[up,1.4,1.35,.95,.26,.2]],[[up,-2.87,1.02,-1.1,.2,.12],[up,-2.87,1.02,1.1,.2,.12]]);

/* Raupe */
teil(dz.root,g=>{const d=M.dk,s=M.st,t=g;for(const z of [-.76,.76]){box(.9,.5,.03,d,t,-.2,1.2,z);for(let i=0;i<4;i++)box(.84,.04,.05,s,t,-.2,1.05+i*.11,z);for(let i=0;i<3;i++)cyl(.035,.04,M.ch,t,-1.3+i*1.3,1.72,z,'z',6)}
  cyl(.12,.3,d,t,.95,2.1,.45,'y');cyl(.085,.22,M.ch,t,.89,2.86,.45,'y').rotation.z=.6;for(const z of [-.3,.3])cyl(.15,.05,d,t,1.2,1.92,z,'y');box(.35,.24,.3,d,t,1.25,1.98,-.45);
  for(const z of [-.32,-.2,.2,.32])schlauch(t,[[1.5,1.5,z],[1.85,1.75,z],[2.2,1.2,z*1.3],[2.4,.9,z*1.5]],.032);for(const z of [-1.15,1.15]){box(2.7,.05,.6,s,t,0,1.2,z);for(let i=0;i<3;i++)box(.3,.04,.2,s,t,-.9,.55+i*.25,z*1.33)}
  for(const z of [-.45,.45])cyl(.07,.8,M.ch,t,-1.75,1.3,z,'y',10).rotation.z=.7;cyl(.1,.2,beacon.material,t,-.6,3.6,0,'y');bolzen(t,1.5,1.4,1.12,.09)});
teil(arm,g=>{for(const z of [-1.2,-.4,.4,1.2])ext([[2.45,-.5],[2.78,-.5],[2.68,.1],[2.82,.55],[2.6,.3]],.09,M.y,g,0,.05,z,.01);bolzen(g,2.75,.25,1.16,.08);for(let i=0;i<9;i++)cyl(.035,.04,M.dk,g,3.1,-.52,-1.7+i*.425,'x',6);box(.5,.32,.34,M.y,g,2.55,0,0)});
lampenAn(dz,[[dz.root,.43,3.3,-.5],[dz.root,.43,3.3,.5],[dz.root,1.74,1.75,-.5,.2,.14],[dz.root,1.74,1.75,.5,.2,.14]],[[dz.root,-1.55,3.3,-.5,.22,.12],[dz.root,-1.55,3.3,.5,.22,.12]]);

/* Crossbike */
teil(bb,g=>{for(const x of [-.72,.72]){cyl(.14,.02,M.ch,g,x,.38,-.12,'z',18);box(.1,.08,.05,M.rd,g,x+(x>0?-.12:.12),.46,-.13)}for(const z of [.1])for(const y of [.32,.48])box(.62,.025,.02,M.dk,g,-.38,y,z);cyl(.09,.04,M.st,g,-.06,.42,.12,'z',12);for(let i=0;i<4;i++)box(.28,.02,.3,M.ch,g,.02,.66+i*.035,0);cyl(.05,.3,M.y,g,-.34,.66,0,'z').rotation.z=.4;schlauch(g,[[.46,1.2,-.2],[.62,1.1,-.16],[.68,.8,-.14],[.7,.5,-.13]],.012)});
lampenAn(bi,[[bb,.74,1,0,.16,.13]],[[bb,-.93,1,0,.12,.05]]);

/* Kipper */
teil(kp.root,g=>{const d=M.dk,s=M.st,t=g;ext([[4.14,1.28],[4.32,1.28],[3.82,2.2],[3.64,2.2]],2.15,M.gl,t,0,1.1,0,.02);for(const z of [-.5,.45])box(.03,.5,.03,d,t,4.3,2.65,z).rotation.z=.5; // Frontscheibe
  for(let i=0;i<5;i++)box(.05,.05,1.5,M.ch,t,4.33,1.35+i*.11,0);box(.2,.16,2.2,d,t,3.75,3.52,0);for(let i=0;i<4;i++)box(.04,.1,.3,M.wh,t,3.86,3.52,-.75+i*.5);
  for(const z of [-1.27,1.27]){box(.16,.05,.05,M.ch,t,2.75,2.35,z);box(.8,.03,.02,d,t,3,2.22,z);for(let i=0;i<5;i++)box(.1,.07,.05,M.or,t,1.4-i*1,1.16,z*.5)}
  for(const z of [-1.2,1.2])for(const x of [-1.2,-2.75])ext([[-.85,0],[-.6,.28],[.6,.28],[.85,0],[.75,0],[.52,.2],[-.52,.2],[-.75,0]],.66,d,t,x,1.42,z,.01); // Kotflügel
  cyl(.16,.7,d,t,1.6,2.3,-.95,'y');cyl(.2,.12,d,t,1.6,2.72,-.95,'y');cyl(.11,1.1,M.ch,t,1.75,3.1,1.1,'y');for(const x of [.3,.75,1.2])box(.05,.74,.05,s,t,x,.9,-1.32);for(const z of [-.14,0,.14])schlauch(t,[[1.85,1.9,z],[1.6,1.5,z],[1.3,1.35,z],[.9,1.15,z*.6]],.03)});
teil(bed,g=>{for(const z of [-1.6,1.6]){box(5.5,.1,.1,M.y,g,2.4,1.42,z);for(let i=0;i<4;i++)box(.2,.08,.03,i%2?M.wh:M.rd,g,.2+i*1.4,.2,z)}for(const z of [-.8,.8])cyl(.09,.24,M.st,g,-.2,-.1,z);box(.08,1,2.7,M.st,g,-.38,.62,0);for(const z of [-1,0,1])box(.12,.95,.12,M.dk,g,-.44,.62,z)});
lampenAn(kp,[[kp.root,4.45,1.65,-.9,.36,.2],[kp.root,4.45,1.65,.9,.36,.2]],[[kp.root,-3.92,1.15,-1.1,.36,.12],[kp.root,-3.92,1.15,1.1,.36,.12]]);

/* Walze */
teil(wz.root,g=>{const d=M.dk,s=M.st,t=g;for(const z of [-1.07,1.07]){for(let i=0;i<4;i++)box(.8,.05,.05,d,t,-1.5,1.65+i*.1,z);box(.16,.05,.05,M.ch,t,1.5,1.75,z);for(let i=0;i<3;i++)box(.34,.04,.2,s,t,.15,.75+i*.3,z*1.12)}
  for(const x of [1.75,-1.75]){box(.12,.1,2.2,s,t,x-.75,1.5,0);for(const z of [-.7,0,.7])cyl(.05,.12,M.ch,t,x-.75,1.4,z,'y',8)}cyl(.08,.7,d,t,-1.9,2.4,.6,'y');cyl(.085,.2,M.ch,t,-1.96,2.78,.6,'y').rotation.z=.6;cyl(.1,.2,beacon.material,t,-1,4.28,0,'y');
  for(const z of [-.35,.35])cyl(.07,1.2,M.ch,t,0,1.25,z,'x',10);for(const z of [-.2,-.08,.08,.2])schlauch(t,[[-.6,1.5,z],[-.2,1.1,z*1.5],[.3,1.1,z*1.5],[.7,1.5,z]],.03);box(.5,.3,.2,d,t,.62,2.7,0);box(.02,.2,.5,M.gl,t,.47,2.72,0)});
lampenAn(wz,[[wz.root,2.6,1.85,-.75],[wz.root,2.6,1.85,.75],[wz.root,1.16,4.1,-.7],[wz.root,1.16,4.1,.7]],[[wz.root,-2.6,1.85,-.75],[wz.root,-2.6,1.85,.75]]);

/* Holzfäller */
teil(hf.root,g=>{const d=M.dk,s=M.st,t=g;griff(t,-3.1,-1.2,3.2,.95);griff(t,-3.1,-1.2,3.2,-.95);for(let i=0;i<3;i++)box(.36,.04,.2,s,t,.1,.75+i*.28,-1.12);for(const z of [-1.03,1.03])for(let i=0;i<3;i++)cyl(.04,.04,M.ch,t,-3.1+i*.9,2.6,z,'z',6);cyl(.08,.25,M.ch,t,-1.46,3.6,.65,'y').rotation.z=.6;cyl(.1,.2,beacon.material,t,-.5,3.66,0,'y');
  for(const z of [-.2,0,.2])schlauch(t,[[.9,1.9,z],[1.5,2.2,z],[2,1.9,z],[2.3,1.8,z]],.035);for(const z of [-.4,.4])cyl(.08,1,M.ch,t,1.35,1.1,z,'x',10)});
teil(sa1,g=>{bolzen(g,1.7,-.12,.5);bolzen(g,1.9,.36,.5);bolzen(g,0,0,.5,.13)});teil(sa2,g=>{bolzen(g,-.4,.22,.44);bolzen(g,HL2,0,.44,.1)});teil(kf,g=>{for(const z of [-.2,.2])schlauch(g,[[-.1,-.2,z],[-.45,-.4,z],[-.4,-.8,z],[-.2,-1,z]],.03);cyl(.07,.5,M.ch,g,-.3,-.75,0,'y',10)});
lampenAn(hf,[[hf.root,3.41,1.4,-.7],[hf.root,3.41,1.4,.7],[hf.root,.91,3.65,-.6],[hf.root,.91,3.65,.6]],[[hf.root,-3.56,2.2,-.75,.2,.12],[hf.root,-3.56,2.2,.75,.2,.12]]);

/* Radlader: zwei Hubzylinder, ein Kippzylinder mit Umlenkung */
for(const z of [-.72,.72])piston(rlVw,[1.35,1.3,z],rlLa,[1.75,-.14,z],.11);piston(rlLa,[.75,.55,0],rlSch,[-.36,.62,0],.1);
teil(rlLa,g=>{box(.2,.6,.5,M.y,g,.7,.35,0);for(const z of [-.72,.72])ext([[1.5,-.3],[2,-.3],[1.9,.1],[1.6,.1]],.12,M.y,g,0,0,z*1.12);bolzen(g,1.75,-.14,1.9,.09);bolzen(g,.75,.55,.6,.09);box(1.1,.14,2,M.y,g,1.6,.02,0);for(const z of [-.2,.2])schlauch(g,[[.2,.2,z],[1,.2,z],[2,.22,z],[3,.35,z],[3.4,.5,z*.6]],.032)});
teil(rlSch,g=>{for(const z of [-1.1,-.35,.35,1.1])ext([[-.5,-.3],[-.2,-.5],[-.25,.6],[-.42,.8],[-.55,.4]],.1,M.y,g,0,0,z,.01);bolzen(g,-.36,.62,.5,.09)});
teil(rlHw,g=>{const d=M.dk,s=M.st,t=g;griff(t,-2.9,-.6,2.95,1.1);griff(t,-2.9,-.6,2.95,-1.1);for(const z of [-1.22,1.22]){box(1.3,.55,.03,d,t,-2.1,2.05,z);for(let i=0;i<5;i++)box(1.2,.04,.05,s,t,-2.1,1.86+i*.1,z)}for(let i=0;i<6;i++)box(.04,.22,.34,i%2?M.wh:M.rd,t,-3.75,1.3,-.95+i*.38);cyl(.1,.24,M.ch,t,-.96,3.92,.8,'y').rotation.z=.6});
teil(rlVw,g=>{for(const z of [-1.15,1.15])for(let i=0;i<4;i++)box(.36,.05,.24,M.st,g,-.1,.6+i*.3,z);for(const z of [-.4,.4])cyl(.08,1,M.ch,g,-.5,1.15,z,'x',10);for(const z of [-.25,-.1,.1,.25])schlauch(g,[[-.7,1.3,z],[-.1,1.5,z*1.4],[.6,1.5,z],[1,1.8,z]],.03);cyl(.1,.2,beacon.material,g,-.4,3.64,0,'y')});
lampenAn(rl,[[rlVw,1.02,3.5,-.7],[rlVw,1.02,3.5,.7],[rlVw,2.62,1.55,-.95,.26,.18],[rlVw,2.62,1.55,.95,.26,.18]],[[rlHw,-3.74,2.45,-.95,.24,.14],[rlHw,-3.74,2.45,.95,.24,.14]]);

/* Manschette am Zylinderende, dort wo die Stange rauskommt */
for(const r of [...scene.children].filter(o=>o.von&&o.material===M.y&&o.geometry.type==='CylinderGeometry')){const q=r.geometry.parameters.radiusTop,k=new THREE.Mesh(new THREE.CylinderGeometry(q*1.2,q*1.2,.13,12),M.dk);k.castShadow=true;k.von=r.von;scene.add(k);pistons.push(()=>{v1.set(0,r.scale.y/2-.05,0).applyQuaternion(r.quaternion);k.position.copy(r.position).add(v1);k.quaternion.copy(r.quaternion)})}
/* Markennamen der Serie, wird aus modelle.js gerufen, sobald es Schilder gibt */
const serienSchild=[]; // Bagger-Ausleger, Holzfäller, Radlader: verschwindet bei gekauften
function beschriften(){const aus=new THREE.Group();bm.add(aus);beide(aus,'DRECKSLOCH',1.25,.19,3.4,.42,.25,'#ffc414','',-.36);serienSchild.push(aus);
  for(const [p,t,w,x,y,z] of [[up,'D 22',.85,-1.9,1.42,1.385],[dz.root,'DRECKSLOCH',1.1,-.85,1.68,.735],[wz.root,'DRECKSLOCH',1.5,.3,1.72,1.06]]){const g=new THREE.Group();p.add(g);beide(g,t,w,.22,x,y,z,'#1f1a15')}
  const g=new THREE.Group();kp.root.add(g);beide(g,'DRECKSLOCH',1.3,.24,2.95,1.95,1.265,'#1f1a15');for(const [p,t,w,hh,x,y,z] of [[hf.root,'D 60 H',.9,.24,-1.3,2.62,1.02],[rlHw,'R 55',.62,.3,-3.3,2.35,1.265]]){const q=new THREE.Group();p.add(q);serienSchild.push(q);beide(q,t,w,hh,x,y,z,'#1f1a15')}}

/* ---------- Bauhof-Bausteine: Seecontainer, Autos, Plakate ---------- */
/* Seecontainer: Wellblech per Code, Eckbeschläge, Tür am Ende mit Riegelstangen, Seitentür mit Klinke, Fenster. o: x,y,z,ry,w,h,d,farbe,tuer (x der Seitentür),fenster [x..],ende (Tür am +x-Ende offen sichtbar), schild */
const SEE_F=new THREE.MeshStandardMaterial({color:0x35505f,roughness:.12,metalness:.2}),SEE_G=mat(0xffb700,{roughness:.6});
function seebox(p,o){const {w=6.1,h=2.6,d=2.45,farbe=0x2f5f8a,x=0,y=0,z=0,ry=0}=o,g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);
  const kb=(a,b,c,m,px,py,pz)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m);q.position.set(px,py,pz);g.add(q);return q},dk=M.dk,st=M.st,rahmen=mat(0x2a2d30,{roughness:.6,metalness:.5}),bl=blechMat(farbe,w/1.6),tuerM=blechMat(farbe,d/3.2),dachM=blechMat(farbe,w/1.6,'v',1.6);
  const body=kb(w,h,d,bl,0,h/2,0);body.add(new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry),KANTE));
  kb(w-.1,.04,d-.1,dachM,0,h+.005,0);for(let i=0;i<7;i++)kb(w-.3,.03,.1,rahmen,0,h+.03,-d/2+.3+i*(d-.6)/6);
  for(const sx of [-1,1])for(const sz of [-1,1]){kb(.18,h+.04,.18,rahmen,sx*(w/2-.04),h/2,sz*(d/2-.04));for(const yy of [.1,h-.1])kb(.26,.2,.26,rahmen,sx*(w/2-.06),yy,sz*(d/2-.06))}
  for(const sz of [-1,1])for(const yy of [.08,h-.06]){kb(w+.02,.12,.14,rahmen,0,yy,sz*(d/2-.02))}for(const sx of [-1,1])for(const yy of [.08,h-.06])kb(.14,.12,d+.02,rahmen,sx*(w/2-.02),yy,0);
  for(const sx of [-1,1]){kb(.5,.1,d-.3,rahmen,sx*(w/2-1.1),-.02,0);}
  // Tür am Ende (+x): zwei Flügel, Naht, vier Riegelstangen mit Griffen, Scharniere, Dichtung
  for(const sz of [-1,1]){kb(.05,h-.3,d/2-.14,tuerM,w/2+.025,h/2,sz*(d/4-.02));kb(.04,.12,d/2-.12,rahmen,w/2+.05,.18,sz*(d/4-.02));kb(.04,.12,d/2-.12,rahmen,w/2+.05,h-.18,sz*(d/4-.02))}kb(.06,h-.25,.04,dk,w/2+.05,h/2,0);
  for(const zz of [-.78,-.28,.28,.78]){cyl(.028,h-.3,M.ch,g,w/2+.08,h/2,zz,'y',8);for(const yy of [.55,1.9])kb(.06,.16,.06,dk,w/2+.1,yy,zz);kb(.09,.05,.22,M.ch,w/2+.12,1.05,zz>0?zz-.1:zz+.1);for(const yy of [.1,h-.1])kb(.06,.06,.1,dk,w/2+.08,yy,zz)}
  for(const zz of [-d/2+.12,d/2-.12])for(const yy of [.5,h/2,h-.5])kb(.07,.12,.1,dk,w/2+.04,yy,zz);
  // Seitentür (Vorderseite +z): Rahmen, Blatt, Klinke, Schloss, Scharniere, Oberlicht
  if(o.tuer!==undefined){const tx=o.tuer,zf=d/2;kb(1.14,2.14,.07,rahmen,tx,1.12,zf+.02);const bl2=kb(.96,2.0,.05,blechMat(farbe,.6,'v',.5),tx,1.08,zf+.06);bl2.add(new THREE.LineSegments(new THREE.EdgesGeometry(bl2.geometry),KANTE));
    for(const yy of [.4,1.08,1.76])kb(.05,.14,.1,dk,tx-.5,yy,zf+.07);kb(.04,.3,.05,M.ch,tx+.36,1.08,zf+.1);cyl(.03,.12,M.ch,g,tx+.36,1.08,zf+.12,'z',8);kb(.06,.12,.04,dk,tx+.36,.95,zf+.09);kb(.7,.26,.02,M.ch,tx,.2,zf+.09);kb(.5,.12,.02,SEE_G,tx,1.9,zf+.09);kb(1.2,.06,.3,rahmen,tx,2.24,zf+.16).rotation.x=-.25}
  for(const fx of o.fenster||[]){const zf=d/2;kb(1.32,.92,.06,rahmen,fx,1.5,zf+.02);const gl=kb(1.12,.72,.04,SEE_F,fx,1.5,zf+.05);kb(1.3,.07,.2,rahmen,fx,1.0,zf+.1);for(const k of [-.28,0,.28])kb(.03,.74,.03,dk,fx+k,1.5,zf+.08);kb(1.5,.07,.32,rahmen,fx,2.04,zf+.15).rotation.x=-.3;for(const sx of [-1,1])kb(.06,.9,.1,rahmen,fx+sx*.7,1.5,zf+.04)}
  if(o.schild)schrift(g,o.schild,Math.min(w-1,3.2),.5,o.schildX||0,h-.6,d/2+.045,0,o.schildFg||'#f3f0e8');
  schrift(g,o.nr||('DLB '+(1000+Math.round((x*7+z*13)%9000))+' 4'),1.4,.2,-w/2+1.1,h-.25,d/2+.05,0,'#e8e4da');
  return g}
/* Auto: Länge 4,2 m in x (vorn +x), steht mit den Rädern auf y=0 */
function autoBauen(farbe,s=1){const a=new THREE.Group(),lack=mat(farbe,{roughness:.35,metalness:.4,lack:true}),glas=mat(0x24343f,{roughness:.1,metalness:.5}),dk=M.dk;
  ext([[-2.1,.3],[2.08,.3],[2.12,.62],[1.4,.82],[-1.9,.84],[-2.14,.72]],1.76,lack,a,0,0,0,.05);
  ext([[-1.25,.82],[-.9,1.38],[.55,1.38],[1.05,.82]],1.6,glas,a,0,0,0,.04);
  box(1.5,.06,1.64,lack,a,-.2,1.4,0);for(const sz of [-1,1]){box(.06,.54,.06,lack,a,-.18,1.1,sz*.8)}
  for(const sz of [-1,1]){box(.05,.05,3.2,dk,a,0,.58,0);box(3.6,.04,.03,dk,a,0,.5,sz*.89);box(.03,.5,.03,dk,a,-.18,.55,sz*.89);box(.03,.5,.03,dk,a,.9,.55,sz*.89);for(const px of [-.5,.4])box(.18,.04,.03,M.ch,a,px,.77,sz*.9);const sp=box(.18,.1,.1,lack,a,.98,.98,sz*1.0);}
  for(const [x,z] of [[1.3,.8],[1.3,-.8],[-1.3,.8],[-1.3,-.8]]){const sg=z>0?1:-1;cyl(.33,.22,BH.reifen,a,x,.33,z*1.0,'z',18);cyl(.2,.24,M.ch,a,x,.33,z*1.0+sg*.01,'z',10);cyl(.06,.26,dk,a,x,.33,z*1.0+sg*.02,'z',6);cyl(.37,.04,dk,a,x,.33,z*1.0*.78,'z',14);const w=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.05,14),dk);w.rotation.x=Math.PI/2;w.position.set(x,.38,z*.88);a.add(w)}
  box(.05,.16,1.4,M.wh,a,2.14,.5,0).visible=true;box(.05,.12,.4,dk,a,2.15,.4,0);for(const sz of [-1,1]){box(.06,.14,.34,BH.licht,a,2.12,.66,sz*.62);box(.06,.14,.3,M.rd,a,-2.14,.68,sz*.65)}box(.06,.2,.5,M.wh,a,-2.15,.5,0);box(.3,.14,.04,M.ch,a,-2.17,.45,0);
  box(.08,.1,1.8,dk,a,2.14,.31,0);box(.08,.1,1.8,dk,a,-2.16,.31,0);for(const sz of [-1,1]){const sp=box(.14,.1,.2,dk,a,.55,.95,sz*1.05)}
  a.scale.setScalar(s);return a}
/* Plakat mit gemalter Silhouette: art 0 Bagger, 1 Motorrad, 2 Kipper, 3 Angebot, 4 Logo */
function plakat(p,x,y,z,w,hh,ry,art,bg){const c=document.createElement('canvas');c.width=128*Math.max(1,Math.round(w/hh*1.5)||1);c.height=192;const g=c.getContext('2d'),W=c.width,Hc=c.height;
  const gr=g.createLinearGradient(0,0,0,Hc);gr.addColorStop(0,bg||'#f5b800');gr.addColorStop(1,'#d9780a');g.fillStyle=gr;g.fillRect(0,0,W,Hc);g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.arc(W*.7,Hc*.35,Hc*.42,0,7);g.fill();g.fillStyle='#1f1a15';g.strokeStyle='#1f1a15';g.lineWidth=5;g.lineCap='round';
  const u=W/100,v=Hc/100;
  if(art===0){g.fillRect(14*u,60*v,60*u,12*v);g.fillRect(20*u,44*v,26*u,18*v);g.fillRect(48*u,52*v,26*u,10*v);g.beginPath();g.moveTo(44*u,52*v);g.lineTo(60*u,30*v);g.lineTo(86*u,38*v);g.lineWidth=7;g.stroke();g.beginPath();g.moveTo(86*u,38*v);g.lineTo(92*u,56*v);g.lineTo(80*u,56*v);g.closePath();g.fill();for(let i=0;i<5;i++){g.beginPath();g.arc((20+i*11)*u,78*v,5*v,0,7);g.fill()}}
  else if(art===1){for(const cx of [28,76]){g.beginPath();g.arc(cx*u,66*v,13*v,0,7);g.lineWidth=6;g.stroke()}g.beginPath();g.moveTo(28*u,66*v);g.lineTo(48*u,46*v);g.lineTo(66*u,46*v);g.lineTo(76*u,66*v);g.moveTo(48*u,46*v);g.lineTo(44*u,66*v);g.lineWidth=5;g.stroke();g.fillRect(46*u,38*v,22*u,9*v);g.beginPath();g.moveTo(70*u,46*v);g.lineTo(76*u,32*v);g.lineTo(88*u,32*v);g.lineWidth=5;g.stroke()}
  else if(art===2){g.fillRect(12*u,46*v,52*u,20*v);g.fillRect(66*u,52*v,24*u,14*v);g.beginPath();g.moveTo(66*u,52*v);g.lineTo(78*u,40*v);g.lineTo(90*u,52*v);g.closePath();g.fill();for(const cx of [24,42,78]){g.fillStyle='#1f1a15';g.beginPath();g.arc(cx*u,70*v,8*v,0,7);g.fill();g.fillStyle='#f5f2e8';g.beginPath();g.arc(cx*u,70*v,3*v,0,7);g.fill()}g.fillStyle='#1f1a15'}
  else if(art===3){g.font='900 '+36*v+'px Saira Condensed,Impact,sans-serif';g.textAlign='center';g.fillText('-20%',W/2,58*v);g.font='700 '+13*v+'px Saira Condensed,Impact,sans-serif';g.fillText('NUR HEUTE',W/2,78*v)}
  else{g.font='900 '+22*v+'px Saira Condensed,Impact,sans-serif';g.textAlign='center';g.fillText('DRECKS',W/2,48*v);g.fillText('LOCH',W/2,70*v);g.fillRect(20*u,76*v,60*u,4*v)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshStandardMaterial({map:t,roughness:.7}));
  const gp=new THREE.Group();gp.position.set(x,y,z);gp.rotation.y=ry;p.add(gp);m.position.z=.03;gp.add(m);const f=new THREE.Mesh(new THREE.BoxGeometry(w+.1,hh+.1,.05),M.dk);gp.add(f);return gp}
