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
  box(.5,.03,.03,d,g,1.5,1.3,-.8).rotation.z=1.2;cyl(.13,.08,d,g,-.1,2.28,-.8,'y')});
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
function beschriften(){const aus=new THREE.Group();bm.add(aus);beide(aus,'DRECKSPATZ',1.25,.19,3.4,.42,.25,'#ffc414','',-.36);serienSchild.push(aus);
  for(const [p,t,w,x,y,z] of [[up,'D 22',.85,-1.9,1.42,1.385],[dz.root,'DRECKSPATZ',1.1,-.85,1.68,.735],[wz.root,'DRECKSPATZ',1.5,.3,1.72,1.06]]){const g=new THREE.Group();p.add(g);beide(g,t,w,.22,x,y,z,'#1f1a15')}
  const g=new THREE.Group();kp.root.add(g);beide(g,'DRECKSPATZ',1.3,.24,2.95,1.95,1.265,'#1f1a15');for(const [p,t,w,hh,x,y,z] of [[hf.root,'D 60 H',.9,.24,-1.3,2.62,1.02],[rlHw,'R 55',.62,.3,-3.3,2.35,1.265]]){const q=new THREE.Group();p.add(q);serienSchild.push(q);beide(q,t,w,hh,x,y,z,'#1f1a15')}}
