/* ---------- Kabinensicht (C) ----------
   Ruhe ist alles: Die Maschine, in der man sitzt, bekommt eine geglaettete Lage (ruhigStellen), Kamera und Cockpit haengen fest daran.
   So wackelt nichts gegeneinander. Wie viel vom Geruckel durchkommt, steht in G.wackeln */
let ddt=.016;const cabO={y:0,p:0,last:0,neu:true};
const innen=()=>cab&&playing&&cur!==2;
/* Augenpunkt je Platz in Maschinenkoordinaten, Blickneigung, Sichtfeld */
const AUGE=[[.62,1.55,-.8],[-.35,2.95,0],[-.12,1.78,0],[3.05,2.95,-.45],[-.15,3.2,0],[.1,3.02,-.32],[-.05,3.05,0]],NEIG=[.17,.2,.07,.1,.2,.1,.14],FELDW=[66,66,76,66,66,66,66];
const RUHE=[[0,2.6],[.3,6],[.85,13]]; // Anteil der Federung und wie schnell die Lage nachkommt
function ruhigStellen(v){const [a,k]=RUHE[calm?0:G.wackeln],s=v.ruhe||(v.ruhe={}),dt=ddt;
  const y=v===bi?v.y:lerp((v.gy??v.y),v.y,a),p=v===bi?lerp(v.gp,v.pitch,v.air?1:.6):lerp(v.hang||0,v.pitch,a),r=v===bi?v.roll*.6:v.roll*lerp(.5,1,a);
  if(cabO.neu||Math.abs(y-s.y)>3){s.y=s.y1=y;s.p=s.p1=p;s.r=s.r1=r}
  const ky=Math.max(10,k*1.4)*(v===bi?2:1),kp2=v===bi?11:k*1.3;s.y1=damp(s.y1,y,ky,dt);s.y=damp(s.y,s.y1,ky,dt);s.p1=damp(s.p1,p,kp2,dt);s.p=damp(s.p,s.p1,kp2,dt);s.r1=damp(s.r1,r,k,dt);s.r=damp(s.r,s.r1,k,dt);
  v.root.position.set(v.x,s.y,v.z);v.root.rotation.set(s.r,v.yaw,s.p,'YZX');v.root.updateMatrixWorld(true)}
/* Maus in der Kabine: links und rechts dreht wie ein Hebel, hoch und runter stellt die Reichweite. Frueher hing das Ziel am Bild und das Bild am Ziel, daher das Hin und Her */
function kabZiel(v,dt,r0,r1,hx){const aktiv=!isTouch||ptr.down,x=aktiv?ptr.x:0,q=Math.max(0,Math.abs(x)-.14)/.86,rate=-Math.sign(x)*(q*q*1.1+q*.75);
  v.kw=damp(v.kw??(r0+r1)/2,lerp(r0,r1,clamp((ptr.y+.75)/1.15,0,1)),6,dt);const [fx,fz]=fwd(v.yaw),[cx,cz]=fwd(v.yaw+v.slew);aim.set(v.x+fx*hx+cx*v.kw,0,v.z+fz*hx+cz*v.kw);const t=overTruck(aim.x,aim.z);aim.y=t?t.y+2.8*t.g:hAt(aim.x,aim.z);return rate}

/* ---------- Cockpit: Auge im Ursprung, +x nach vorn, +z nach rechts ---------- */
const cock=new THREE.Group();cock.visible=false;scene.add(cock);
const cM=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:.05,envMapIntensity:.45},o));
const CI={dunkel:cM(0x33383e),mittel:cM(0x515860),hell:cM(0x6f757b,{roughness:.5}),stoff:cM(0x8a8378,{roughness:1}),chrom:cM(0xd8d8d8,{roughness:.25,metalness:.8}),rot:cM(0xd8391b),gelb:cM(0xffb700),weiss:cM(0xf1ede4),glas:cM(0x1b2a33,{roughness:.1,metalness:.5}),lack:cM(0xffa800,{roughness:.42}),haut:cM(0x2a2825)};
const tafel=document.createElement('canvas');tafel.width=320;tafel.height=200;const tafelT=new THREE.CanvasTexture(tafel);tafelT.colorSpace=THREE.SRGBColorSpace;
const schirmM=new THREE.MeshBasicMaterial({map:tafelT,toneMapped:false});
const CB=[],lenk=[],hebel=[],wuerfel=new THREE.Group();let wA=0,wV=0,wB=0,wW=0;
const cockTeil=n=>{const g=new THREE.Group();g.visible=false;cock.add(g);CB[n]=g;return g};
const balken=(p,a,b,d,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),l=A.distanceTo(B),o=new THREE.Mesh(new THREE.BoxGeometry(d,l,d*.8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(UP,B.sub(A).normalize());p.add(o);return o};
const schirm=(p,x,y,z,ry,rz=0,s=1)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.set(0,ry,rz,'YZX');p.add(g);box(.05,.25*s,.38*s,CI.dunkel,g,0,0,0);const q=new THREE.Mesh(new THREE.PlaneGeometry(.34*s,.2125*s),schirmM);q.rotation.y=-Math.PI/2;q.position.x=-.042*Math.max(1,s);g.add(q);return g};
/* Rahmen mit Dach, Saeulen und Himmel. b halbe Breite, v wie weit die Scheibe vorne steht, o und u Ober- und Unterkante */
function rahmenInnen(p,b,v,o,u,schraeg=.18){for(const s of [-1,1]){balken(p,[v,u,s*b],[v-schraeg,o,s*b],.07,CI.dunkel);balken(p,[-.55,u,s*b],[-.55,o,s*b],.09,CI.dunkel);balken(p,[v-schraeg,o,s*b],[-.55,o,s*b],.07,CI.dunkel);balken(p,[v,u,s*b],[-.55,u,s*b],.08,CI.mittel);box(1.35,.5,.05,CI.mittel,p,.1,u-.27,s*b)}
  balken(p,[v-schraeg,o,-b],[v-schraeg,o,b],.07,CI.dunkel);balken(p,[v,u,-b],[v,u,b],.07,CI.dunkel);box(v+.5,.05,b*2,CI.stoff,p,(v-schraeg-.55)/2,o+.06,0);box(.3,.03,b*1.5,CI.dunkel,p,v-schraeg-.2,o+.02,0).rotation.z=-.12;
  box(v+.6,.05,b*2,CI.dunkel,p,(v-.6)/2,-1.25,0)}
function knueppel(p,x,y,z){box(.5,.1,.17,CI.mittel,p,x-.2,y-.14,z);box(.14,.16,.15,CI.dunkel,p,x,y-.08,z);const g=new THREE.Group();g.position.set(x,y,z);p.add(g);BEWEGT.add(g);cyl(.016,.16,CI.hell,g,0,.07,0,'y',8);const k=new THREE.Mesh(new THREE.CapsuleGeometry(.033,.1,4,10),CI.dunkel);k.position.y=.19;k.rotation.z=-.15;g.add(k);cyl(.011,.02,CI.rot,g,-.02,.28,.012,'y',8);cyl(.011,.02,CI.gelb,g,-.02,.28,-.014,'y',8);hebel.push([g,z>0?1:-1]);return g}
function steuer(p,x,y,r,neig){const a=new THREE.Group();a.position.set(x,y,0);a.rotation.z=neig;p.add(a);cyl(.035,.5,CI.dunkel,a,0,-.26,0,'y',10);const g=new THREE.Group();a.add(g);BEWEGT.add(g);const t=new THREE.Mesh(new THREE.TorusGeometry(r,.019,10,36),CI.dunkel);t.rotation.x=Math.PI/2;g.add(t);for(let i=0;i<3;i++){const w=i*2.094+Math.PI;const s=box(r,.018,.035,CI.hell,g,Math.cos(w)*r/2,0,Math.sin(w)*r/2);s.rotation.y=-w}cyl(.055,.04,CI.mittel,g,0,.01,0,'y',16);cyl(.028,.045,CI.gelb,g,0,.013,0,'y',16);lenk.push(g)}
function tacho(p,x,y,z,r=.07){cyl(r,.03,CI.chrom,p,x,y,z,'x',20);cyl(r*.86,.034,CI.weiss,p,x,y,z,'x',20);box(.006,r*.8,.008,CI.rot,p,x-.02,y+r*.25,z).rotation.x=.6}
function bordspiegel(p,x,y,z,s){balken(p,[x-.1,y+.1,z-s*.18],[x,y,z],.02,CI.dunkel);box(.04,.34,.2,CI.dunkel,p,x,y,z);box(.02,.29,.16,CI.glas,p,x-.02,y,z)}
{ // 0 Bagger und 5 Holzfaeller: Sitz mit zwei Hebeln
 for(const n of [0,5]){const p=cockTeil(n),b=n?.78:.56;rahmenInnen(p,b,.78,.52,-.62,n?.22:.16);knueppel(p,.34,-.5,-.33);knueppel(p,.34,-.5,.33);
  for(const z of [-.12,.12]){const g=box(.03,.26,.09,CI.dunkel,p,.62,-.98,z);g.rotation.z=.35;balken(p,[.66,-.86,z],[.56,-.6,z],.022,CI.hell)}
  schirm(p,.68,n?-.3:-.26,n?b-.13:b-.22,-.6,0,n?.72:.9);box(.03,.3,.03,CI.dunkel,p,.71,-.5,b-.12);balken(p,[.79,-.55,-.34],[.785,-.5,.16],.014,CI.dunkel);for(const z of [-b*.6,b*.6])bordspiegel(p,1.02,.14,z*1.9,Math.sign(z));
  for(let i=0;i<5;i++)cyl(.012,.02,i%2?CI.gelb:CI.weiss,p,.2+i*.045,-.585,b-.05,'y',8);if(n)for(const y of [-.42,.34])balken(p,[.93,y,-.74],[.93,y,.74],.012,CI.dunkel)}
 // 1 Raupe: Motorhaube vorne, Auspuff daneben
 {const p=cockTeil(1);rahmenInnen(p,.72,.75,.5,-.66,.12);box(1.35,.42,1.35,CI.lack,p,1.55,-.98,0);box(1.1,.06,.9,CI.dunkel,p,1.55,-.76,0);for(let i=0;i<5;i++)box(.05,.02,.8,CI.mittel,p,1.2+i*.17,-.72,0);cyl(.06,.75,CI.chrom,p,1.75,-.4,.42,'y',14);cyl(.066,.16,CI.chrom,p,1.72,0,.42,'y',14).rotation.z=.6;cyl(.1,.22,CI.dunkel,p,1.35,-.62,-.4,'y',14);
  knueppel(p,.36,-.52,-.36);knueppel(p,.36,-.52,.36);box(.2,.24,.75,CI.dunkel,p,.7,-.62,0);tacho(p,.585,-.58,-.22);tacho(p,.585,-.58,-.05);schirm(p,.6,-.36,.3,-.3,-.2,.66)}
 // 3 Kipper: grosses Armaturenbrett, Lenkrad, weite Scheibe
 {const p=cockTeil(3);const q=new THREE.Group();q.position.z=.45;p.add(q);rahmenInnen(q,1.12,1.02,.56,-.6,.3);box(.46,.2,2.2,CI.dunkel,q,.86,-.62,0);box(.1,.26,.62,CI.mittel,p,.62,-.56,0).rotation.z=.35;box(.3,.34,.4,CI.dunkel,q,.66,-.74,.1);steuer(p,.42,-.5,.235,.75);
  tacho(p,.585,-.47,-.2,.075);tacho(p,.585,-.47,.2,.075);schirm(p,.62,-.33,.5,-.45,-.1,.8);for(let i=0;i<6;i++)box(.02,.035,.045,[CI.rot,CI.weiss,CI.gelb][i%3],q,.63,-.68,.2+i*.07);
  for(const z of [-.75,.35])balken(q,[1.02,-.5,z],[1,-.43,z+.62],.016,CI.dunkel);for(const s of [-1,1])bordspiegel(p,1.08,.08,s>0?1.75:-.88,s);cyl(.025,.4,CI.hell,p,.4,-.75,.42,'y',8);const k=new THREE.Mesh(new THREE.SphereGeometry(.045,14,10),CI.dunkel);k.position.set(.4,-.54,.42);p.add(k);box(.5,.5,.5,CI.stoff,q,-.1,-.95,.55)}
 // 4 Walze: offener Stand mit Sonnendach, Haube bis zur Trommel
 {const p=cockTeil(4);for(const s of [-1,1]){balken(p,[.95,-1,s*.9],[.95,.75,s*.9],.07,CI.dunkel);balken(p,[-.8,-1,s*.9],[-.8,.75,s*.9],.07,CI.dunkel);balken(p,[.95,-.35,s*.9],[-.8,-.35,s*.9],.04,CI.gelb)}box(2.1,.07,2.05,CI.lack,p,.05,.8,0);box(1.5,.34,1.75,CI.lack,p,1.75,-1.02,0);box(1.2,.05,1.2,CI.dunkel,p,1.7,-.84,0);box(1.8,.06,2,CI.dunkel,p,0,-1.25,0);
  box(.22,.5,.6,CI.mittel,p,.66,-.8,0);steuer(p,.45,-.48,.2,.6);tacho(p,.56,-.6,-.2,.055);schirm(p,.64,-.34,.4,-.4,-.15,.68)}
 // 2 Bike: Lenker mit Haenden und Tacho
 {const p=cockTeil(2);const g=new THREE.Group();g.position.set(.56,-.36,0);p.add(g);BEWEGT.add(g);lenk.push(g);g.userData.bike=true;cyl(.019,.84,CI.hell,g,0,0,0,'z',12);cyl(.014,.36,CI.hell,g,.02,.07,0,'z',8);for(const s of [-1,1]){cyl(.027,.15,CI.dunkel,g,0,0,s*.36,'z',12);const h1=new THREE.Mesh(new THREE.CapsuleGeometry(.048,.07,5,10),CI.haut);h1.rotation.x=Math.PI/2;h1.position.set(.005,.015,s*.35);g.add(h1);balken(g,[.03,.03,s*.35],[-.42,-.02,s*.52],.085,CI.lack);balken(g,[.04,-.01,s*.29],[.1,.02,s*.42],.012,CI.chrom);balken(g,[.02,.02,s*.3],[0,.22,s*.42],.012,CI.dunkel);box(.02,.09,.14,CI.glas,g,0,.26,s*.44)}
  box(.1,.05,.12,CI.dunkel,g,.05,.1,0);box(.3,.16,.2,CI.lack,g,.18,-.04,0).rotation.z=-.5;box(.02,.2,.26,CI.weiss,g,.26,.06,0).rotation.z=.35;schirm(g,.03,.17,0,0,-.5,.42)}}
{ // 6 Radlader: Sitz mit zwei Hebeln, Lenkrad und Anzeige
 const p=cockTeil(6);rahmenInnen(p,.85,.9,.6,-.62,.15);knueppel(p,.34,-.5,-.38);knueppel(p,.34,-.5,.38);steuer(p,.45,-.48,.23,.6);tacho(p,.585,-.55,-.28,.06);schirm(p,.68,-.3,.5,-.5,-.1,.7);for(const z of [-.8,.8])bordspiegel(p,1.05,.1,z*1.9,Math.sign(z))}
for(const g of cock.children)g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});
{const s=new THREE.MeshStandardMaterial({color:0xf2efe6,roughness:.95});for(const q of [-1,1]){const w=box(.044,.044,.044,s,wuerfel,0,-.24+q*.016,q*.03);w.rotation.set(q*.5,.4,.3);cyl(.002,.24,CI.dunkel,wuerfel,0,-.12+q*.01,q*.022,'y',4);for(const [a,b] of [[-.012,-.012],[.012,.012],[0,0]])box(.003,.007,.007,CI.dunkel,w,-.026,a,b)}cock.add(wuerfel)}
for(const g of CB)buendeln(g);buendeln(wuerfel);
const cq=new THREE.Quaternion(),cq2=new THREE.Quaternion(),ce=new THREE.Euler(0,0,0,'YXZ'),cs=new THREE.Vector3();

/* In der Kabine wird der eigene Aufbau nur noch fuer den Schatten gezeichnet, sonst steckt der Kopf im Blech */
const NURSCHATTEN=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),HUELLE=[[up],[dz.root],[rider,bb],[kp.root],[wz.root],[hf.root],[rl.root]];let huelle=[];
function innenZeigen(an){for(const [o,m] of huelle){o.material=m;if(o.isLineSegments)o.visible=true}huelle=[];const im=an&&playing;cock.visible=im;if(!im)return;
  if(BUND[cur])for(const o of BUND[cur].neu)if(HUELLE[cur].includes(o.von)){if(cur===2&&o.von===bb&&o.material!==M.gl)continue;huelle.push([o,o.material]);if(o.isLineSegments)o.visible=false;else o.material=NURSCHATTEN}
  CB.forEach((g,i)=>{g.visible=i===cur});wuerfel.visible=cur!==2;wuerfel.position.set(...[[.62,.36,-.3],[.6,.36,-.34],[0,0,0],[.72,.38,.42],[.85,.46,-.5],[.62,.36,-.3],[.62,.36,-.3]][cur]);CI.lack.color.copy((cur===2?V[2].m.stoff||M.bl:V[cur].m.mat||M.y).color);tafelZeit=0}
let tafelZeit=0;
function tafelMalen(){if(cur===0){profil(tafel);tafelT.needsUpdate=true;return}const v=V[cur],g=tafel.getContext('2d'),w=[ex.load/cap(),dz.push*3,Math.abs(bi.v)/(19*bi.m.fahr),kp.holz.length?kp.holz.length/holzMax():kp.load/kp.cap,wz.cp,hf.hat.length/3,rl.load/rl.cap][cur],t=[de(ex.load)+' m³',dz.blade<.4?'unten':'oben',Math.round(Math.abs(bi.v)*3.6)+'',kp.holz.length?kp.holz.length+' Stämme':de(kp.load)+' m³',Math.round(wz.cp*100)+' %',hf.st===1?'sägt':hf.hat.length?hf.hat.length+' Stämme':'bereit',de(rl.load)+' m³'][cur];
  g.fillStyle='#0e1a1c';g.fillRect(0,0,320,200);g.fillStyle='#ffb700';g.fillRect(0,0,320,34);g.fillStyle='#17130e';g.font='900 27px "Saira Extra Condensed",Impact,sans-serif';g.textBaseline='middle';g.textAlign='left';g.fillText(cur===2?'KM/H':NAME[cur].toUpperCase(),12,19);g.textAlign='right';g.fillText(Math.round(Math.abs(v.v)*3.6)+' km/h',308,19);
  g.fillStyle='#f4f0e4';g.textAlign='left';g.font='900 '+(cur===2?108:66)+'px "Saira Extra Condensed",Impact,sans-serif';g.fillText(t,12,cur===2?96:84);g.fillStyle='#26393c';g.fillRect(12,132,296,22);g.fillStyle=w>.95&&(cur===0||cur===3)?'#ff5a1f':'#49d13a';g.fillRect(12,132,296*clamp(w,0,1),22);
  g.font='700 21px Saira,sans-serif';g.fillStyle=v.fest?'#ff7a48':'#9fc0c2';g.fillText(v.fest?'FESTGEFAHREN':'Neigung '+Math.round((v.hang||0)*57)+'°   Matsch '+Math.round((v.soft||0)*100)+' %',12,180);tafelT.needsUpdate=true}
const cv3=new THREE.Vector3();
function kabinensicht(dt){const v=V[cur],o=cur===0?up:v.root,a=AUGE[cur];
  if(cabO.neu){cabO.y=cabO.p=0;cabO.last=orb.yaw;wA=wV=wB=wW=0}
  if(orb.drag||K.KeyQ&&!isPro()||K.KeyE||orb.hold>0)cabO.y=clamp(cabO.y+wrap(orb.yaw-cabO.last),-2.6,2.6);else if(Math.abs(v.v)>.4)cabO.y=damp(cabO.y,0,2,dt);
  cabO.last=orb.yaw;cabO.p=damp(cabO.p,(orb.pitch-(cur===2?.28:.5))*.9,12,dt);
  o.matrixWorld.decompose(cs,cq,cv3);cs.set(...a).applyMatrix4(o.matrixWorld);cock.position.copy(cs);cock.quaternion.copy(cq);
  cam.position.copy(cs);if(G.wackeln&&!calm&&shake>.01){const s=shake*.006*G.wackeln;cam.position.y+=Math.sin(time*31)*s;cam.position.x+=Math.sin(time*23)*s*.6}
  ce.set(-cabO.p-NEIG[cur],-Math.PI/2+cabO.y,0);cam.quaternion.copy(cq).multiply(cq2.setFromEuler(ce));cabO.neu=false;
  // Hebel, Lenkrad und Wuerfel machen mit
  const l=v.lenk||0;for(const g of lenk)g.userData.bike?g.rotation.y=bi.st*.4:g.rotation.y=l*3.6;
  for(const [g,s] of hebel){const x=cur===0?(s<0?(ex.vr||0)*.04:(ex.vy2||0)*.04):cur===5?(s<0?(hf.vr||0)*.06:(hf.vy||0)*.06):s<0?clamp(v.v,-3,3)*.07:dz.blade<.4?.25:0,z=cur===0?(s<0?-(ex.sv||0)*.14:(ex.vp||0)*.05):cur===5?(s<0?-(hf.sv||0)*.14:0):s<0?-l*.5:0;g.rotation.z=damp(g.rotation.z,-clamp(x,-.3,.3),12,dt);g.rotation.x=damp(g.rotation.x,clamp(z,-.3,.3),12,dt)}
  const h1=clamp(dt,0,.03);wV+=(-clamp(v.be||0,-8,8)*2.2-wA*42-wV*1.7)*h1;wA=clamp(wA+wV*h1,-.9,.9);wW+=(clamp(v.v*(v.w||0)+(cur===0?ex.sv*2:0),-6,6)*2.2-wB*42-wW*1.7)*h1;wB=clamp(wB+wW*h1,-.9,.9);wuerfel.rotation.set(wB,0,wA-(v.ruhe?v.ruhe.p:0));
  if((tafelZeit-=dt)<0){tafelZeit=cur===0?.08:.15;tafelMalen()}}
const kabineUm=()=>{if(fuss.an)return;if(cab)innenZeigen(false);cab=!cab;cabO.neu=true;V[cur].kw=undefined;if(cab)innenZeigen(true);else orb.yaw=V[cur].yaw+(cur===0?ex.slew:0);cam.near=cab?.09:.2;cam.fov=cab?FELDW[cur]:48;cam.updateProjectionMatrix();$('bCab').textContent=cab?'Außensicht':'Kabine'};
$('bCab').onclick=e=>{kabineUm();e.target.blur()};
