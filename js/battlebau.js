/* ---------- Bagger-Battle, das Aussehen: Gegner, Bosse, Geschosse, Arenen ----------
   Die Regeln stehen in battle.js, Anzeige und Menü in battlehud.js. Feste Teile werden mit btGiessen() zu einem Mesh je Sorte verschmolzen */
const BT_GEO={},BT_MATS={},BT_GUSS={};
const btMat=c=>BT_MATS[c]||(BT_MATS[c]=new THREE.MeshLambertMaterial({color:c}));
/* Leuchtet auch nachts */
const btGlut=(c,o=1)=>BT_MATS['g'+c+o]||(BT_MATS['g'+c+o]=new THREE.MeshBasicMaterial({color:c,toneMapped:false,transparent:o<1,opacity:o,depthWrite:o>=1}));
const btForm=(k,f)=>BT_GEO[k]||(BT_GEO[k]=f());
function btKlotz(g,w,h,d,c,x,y,z,rz=0){const b=new THREE.Mesh(btForm('k'+[w,h,d],()=>new THREE.BoxGeometry(w,h,d)),btMat(c));b.position.set(x,y,z);b.rotation.z=rz;b.castShadow=true;g.add(b);return b}
/* Zylinder längs einer Achse */
function btRohr(g,r1,r2,l,c,x,y,z,ax='y',n=14){const b=new THREE.Mesh(btForm('r'+[r1,r2,l,ax,n],()=>{const q=new THREE.CylinderGeometry(r1,r2,l,n);if(ax==='x')q.rotateZ(-Math.PI/2);if(ax==='z')q.rotateX(Math.PI/2);return q}),btMat(c));b.position.set(x,y,z);b.castShadow=true;g.add(b);return b}
const BT_FARB=new THREE.MeshLambertMaterial({vertexColors:true});
/* Alles in g zu einem Mesh mit Farben je Ecke verschmelzen, je Schlüssel nur einmal */
function btGiessen(key,bau){let geo=BT_GUSS[key];if(!geo){const g=new THREE.Group(),P=[],N=[],F=[];bau(g);g.updateMatrixWorld(true);g.traverse(m=>{if(!m.isMesh)return;const q=(m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()).applyMatrix4(m.matrixWorld),c=m.material.color,n=q.attributes.position.count;for(const v of q.attributes.position.array)P.push(v);for(const v of q.attributes.normal.array)N.push(v);for(let i=0;i<n;i++)F.push(c.r,c.g,c.b);q.dispose()});
    geo=BT_GUSS[key]=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(F,3))}
  const m=new THREE.Mesh(geo,BT_FARB);m.castShadow=true;return m}
/* Böse Augen: machen aus jedem Blechhaufen einen Charakter. Vorne ist +x */
function btAugen(g,x,y,z,s=1,wimpern=0){for(const q of [-1,1]){btKlotz(g,.08*s,.42*s,.42*s,0xffffff,x,y,z+q*.3*s);btKlotz(g,.1*s,.2*s,.18*s,0x141210,x+.03*s,y-.05*s,z+q*.22*s);const b=btKlotz(g,.14*s,.13*s,.56*s,0x141210,x+.04*s,y+.27*s,z+q*.3*s);b.rotation.x=q*.42;if(wimpern)for(let i=0;i<3;i++)btKlotz(g,.05*s,.22*s,.05*s,0x141210,x+.05*s,y+.42*s,z+q*(.15+i*.16)*s)}}
const btKette=(g,l,b,h=.8)=>{for(const q of [-1,1]){btKlotz(g,l,h,.6,0x232527,0,h/2,q*b);btKlotz(g,l*.8,h*.3,.66,0x55595c,0,h/2,q*b);for(let i=-1;i<=1;i++)btRohr(g,h*.3,h*.3,.7,0x7d8287,i*l*.32,h*.45,q*b,'z',8)}};
const btRad=(g,r,x,z,c=0x1b1b1b)=>{btRohr(g,r,r,.5,c,x,r,z,'z');btRohr(g,r*.5,r*.5,.54,0xb9bdc0,x,r,z,'z',8)};
const BT_LACK=[0x8a3a20,0x6d5a2a,0x3f6a72,0x7b3f5c,0x4f6b35];
const BT_MODELL={
  schrott(g,c){btKette(g,3,.85);btKlotz(g,2.2,1.1,1.9,c,-.2,1.35,0);btKlotz(g,.7,.5,1.7,0x3a3d40,-1.3,1.5,0);btKlotz(g,1.1,1.1,1.1,c,.3,2.45,-.4);btAugen(g,.87,2.5,-.4);btKlotz(g,2.4,.35,.4,c,1.4,2.3,.55,-.5);btKlotz(g,1.6,.3,.35,c,2.5,1.5,.55,.9);btKlotz(g,.7,.7,1,0x777d82,2.9,.75,.55);for(let i=-1;i<=1;i++)btKlotz(g,.35,.12,.14,0xd5d8da,3.3,.45,.55+i*.35);btRohr(g,.12,.12,.8,0x55595c,-1,2.2,.6);
    btKlotz(g,.9,.45,.45,0x4a5a2a,-.4,2.2,1.15);btRohr(g,.12,.12,.3,0xff5a1f,.1,2.2,1.15,'x',8)},
  flitzer(g,c){for(const x of [-1,1.1])for(const z of [-.95,.95])btRad(g,.55,x,z);btKlotz(g,3.1,.5,1.5,c,0,.9,0);btKlotz(g,1.1,.8,1.4,0xffb700,.5,1.5,0);btAugen(g,1.07,1.5,0,1.05);btKlotz(g,1.3,.4,1.6,c,-1,1.35,0,.12);for(let i=-1;i<=1;i++){const d=new THREE.Mesh(btForm('dorn',()=>new THREE.ConeGeometry(.16,.7,6).rotateZ(-Math.PI/2)),btMat(0xdfe3e6));d.position.set(1.9,.85,i*.5);g.add(d)}for(const z of [-.4,.4]){btRohr(g,.13,.17,.7,0x8b9095,-1.7,1.1,z,'x',8);btRohr(g,.1,.02,.6,0xff7a1f,-2.25,1.1,z,'x',8)}btKlotz(g,.1,.5,1.7,0x141210,-1.6,1.85,0)},
  fass(g){for(const z of [-.8,.8]){btRad(g,.45,.7,z);btRad(g,.45,-.7,z)}btKlotz(g,2,.25,1.3,0x5a5f63,0,.75,0);btRohr(g,.85,.85,1.9,0xd02a1c,0,1.85,0);btRohr(g,.88,.88,.14,0x7a1610,0,1.35,0);btRohr(g,.88,.88,.14,0x7a1610,0,2.35,0);btAugen(g,.86,1.9,0,1.1);btRohr(g,.06,.06,.6,0x2b2622,0,3.05,0);btKlotz(g,.24,.24,.24,0xffd400,0,3.4,0)},
  walze(g,c){btRohr(g,1.25,1.25,2.9,0x8e959b,1.7,1.25,0,'z',20);for(let i=0;i<8;i++){const a=i*.785;btKlotz(g,.3,.3,2.8,0x5d6368,1.7+Math.cos(a)*1.2,1.25+Math.sin(a)*1.2,0,a)}btKlotz(g,2.8,.4,.3,c,.9,1.6,1.6);btKlotz(g,2.8,.4,.3,c,.9,1.6,-1.6);btKlotz(g,2.3,1.5,2.4,c,-1.2,1.6,0);for(const z of [-1.25,1.25])btRad(g,.95,-1.5,z);btKlotz(g,1.3,1.2,1.6,c,-1,2.9,0);btAugen(g,-.32,2.95,0,1.25);btKlotz(g,1.6,.18,1.9,0x2b2d30,-1,3.55,0)},
  moerser(g,c){btKette(g,2.8,1);btKlotz(g,2.4,.9,2,c,0,1.25,0);btKlotz(g,.9,.9,1,c,.6,2.1,-.55);btAugen(g,1.07,2.15,-.55,.9);const r=btRohr(g,.55,.45,2.4,0x3a3f44,.1,2.6,.5,'x');r.rotation.z=.95;const m=btRohr(g,.66,.66,.3,0xffb700,.75,3.5,.5,'x');m.rotation.z=.95;for(let i=0;i<3;i++)btRohr(g,.55,.55,.35,0x1b1b1b,-1.2,1.9+i*.37,-.4)},
  werkstatt(g){for(const x of [-1,1.1])for(const z of [-.9,.9])btRad(g,.5,x,z);btKlotz(g,3.6,1.5,1.8,0xf3efe4,0,1.45,0);btKlotz(g,.9,.8,1.7,0x9fd3e6,1.45,1.9,0);btAugen(g,1.93,1.5,0,.95);btKlotz(g,3.62,.25,1.84,0x2f9e4a,0,1,0);for(const z of [-.93,.93]){btKlotz(g,1,.3,.06,0x2f9e4a,-.5,1.75,z);btKlotz(g,.3,1,.06,0x2f9e4a,-.5,1.75,z)}btKlotz(g,.5,.3,.9,0x43e06a,.2,2.35,0);btKlotz(g,1.6,.18,.25,0xc9ccd0,-.8,2.4,0,.2)},
  drohne(g,c){btKlotz(g,1.3,.6,1,c,0,0,0);btKlotz(g,.5,.5,.6,0xffb700,.7,-.05,0);btAugen(g,.97,0,0,.75);for(const x of [-1,1])for(const z of [-1,1]){const a=btKlotz(g,1.5,.14,.14,0x3a3f44,x*.6,.2,z*.6);a.rotation.y=-x*z*.785;btRohr(g,.1,.1,.35,0x3a3f44,x*1.1,.35,z*1.1)}btKlotz(g,.7,.16,.16,0x55595c,.5,-.4,0)},
  koenig(g){btKette(g,3.4,1.05,1);btKlotz(g,2.7,1.4,2.3,0x8a3a20,-.2,1.7,0);btKlotz(g,1.3,1.4,1.4,0xa8482a,.3,3.05,-.4);btAugen(g,.98,3.1,-.4,1.35);btKlotz(g,.12,.16,.9,0x141210,.98,2.62,-.4);btKlotz(g,1.6,.24,1.6,0xffd400,.3,3.85,-.4);for(let i=0;i<6;i++){const a=i*1.047;btKlotz(g,.24,.6,.24,0xffd400,.3+Math.cos(a)*.62,4.2,-.4+Math.sin(a)*.62);btKlotz(g,.14,.14,.14,0xe5463a,.3+Math.cos(a)*.62,4.55,-.4+Math.sin(a)*.62)}
    btKlotz(g,2.8,.5,.55,0xffb700,1.6,2.9,.7,-.45);btKlotz(g,1.9,.42,.48,0xffb700,2.9,2,.7,.9);btKlotz(g,1,1,1.4,0x777d82,3.4,1,.7);for(let i=-1;i<=1;i++)btKlotz(g,.5,.16,.2,0xffd400,3.95,.6,.7+i*.45);for(const z of [-1.45,1.55]){btKlotz(g,1.4,.9,.6,0x4a5a2a,-.5,2.9,z);for(const y of [2.7,3.1])btRohr(g,.17,.17,.3,0xff5a1f,.25,y,z,'x',8)}btKlotz(g,.1,1.8,2,0xb3202a,-1.65,2,0,.18)},
  betonella(g){for(const x of [-1.5,0,1.6])for(const z of [-1.1,1.1])btRad(g,.65,x,z);btKlotz(g,4.6,.5,1.9,0x4a4d52,0,1.2,0);btKlotz(g,1.3,1.8,2.1,0xe0569a,1.8,2.2,0);btAugen(g,2.47,2.5,0,1.3,1);btKlotz(g,.1,.26,.8,0xc4122f,2.48,1.75,0);btKlotz(g,.9,.4,.5,0xffd6e8,1.8,3.35,.35).rotation.x=.4;btKlotz(g,.9,.4,.5,0xffd6e8,1.8,3.35,-.35).rotation.x=-.4;btKlotz(g,.4,.4,.3,0xc4122f,1.8,3.35,0);btKlotz(g,.5,.2,1.2,0x4a4d52,-2.4,1.9,0,-.5)},
  birnator(g){btKette(g,3.6,1.2,1);btKlotz(g,3,1.3,2.5,0xffb700,-.2,1.7,0);btKlotz(g,1.2,1.3,2.52,0x1f1a15,-1.3,1.7,0);btKlotz(g,1.4,1.4,1.4,0x33383c,.6,3,-.5);btAugen(g,1.32,3.1,-.5,1.3);btKlotz(g,.12,.3,.7,0xe5463a,1.3,2.6,-.5);for(const z of [.3,.9])btKlotz(g,5,.22,.22,0xe5463a,1,4.4,z,.75);for(let i=0;i<5;i++)btKlotz(g,.2,.2,.7,0xe5463a,-.5+i*.75,3+i*.7,.6)},
  presse(g){btKette(g,4,1.5,1);btKlotz(g,3.6,.7,3.2,0x4a4d52,0,1.35,0);for(const x of [-1.5,1.5])for(const z of [-1.3,1.3])btKlotz(g,.4,3.6,.4,0xffb700,x,3.4,z);btKlotz(g,3.6,.9,3.2,0x37506b,0,5.4,0);btAugen(g,1.84,5.45,0,1.7);for(let i=0;i<6;i++)btKlotz(g,.06,.35,.35,i%2?0x1f1a15:0xffb700,1.82,1.35,-1.35+i*.54);btRohr(g,.35,.35,1.4,0xc9ccd0,0,6.3,0)}};
/* Bewegliche Teile extra: Rotoren, Betontrommel, Presse */
function btFeindBau(art,farbe,gold){const g=new THREE.Group(),m=btGiessen(art+farbe+(gold?'g':''),q=>BT_MODELL[art](q,gold?0xffd034:BT_LACK[farbe%5]));g.add(m);const u=g.userData;
  if(art==='drohne'){u.rotor=[];for(const x of [-1,1])for(const z of [-1,1]){const r=new THREE.Mesh(btForm('rotor',()=>new THREE.BoxGeometry(1.5,.04,.16)),btMat(0xd5d8da));r.position.set(x*1.1,.55,z*1.1);g.add(r);u.rotor.push(r)}}
  if(art==='betonella'){u.trommel=btGiessen('trommel',q=>{btRohr(q,1.25,.8,1.6,0xf3efe4,.8,0,0,'x');btRohr(q,.6,1.25,1.5,0xe0569a,-.75,0,0,'x');for(let i=0;i<5;i++)btKlotz(q,2.2,.12,.25,0xe0569a,.1,Math.cos(i*1.257)*1.16,Math.sin(i*1.257)*1.16).rotation.x=i*1.257});u.trommel.position.set(-.9,2.75,0);g.add(u.trommel)}
  if(art==='presse'){u.stempel=btGiessen('stempel',q=>{btKlotz(q,2.6,.7,2.2,0x8e959b,0,0,0);btKlotz(q,2.7,.18,2.3,0xe5463a,0,-.4,0)});u.stempel.position.y=4.2;g.add(u.stempel)}
  if(art==='birnator'){u.birne=btGiessen('birne',q=>{const b=new THREE.Mesh(new THREE.SphereGeometry(1.15,14,10),btMat(0x2f3338));q.add(b);for(let i=0;i<8;i++){const a=i*.785;const d=new THREE.Mesh(new THREE.ConeGeometry(.22,.6,6),btMat(0xc9ccd0));d.position.set(Math.cos(a)*1.3,0,Math.sin(a)*1.3);d.rotation.set(0,-a,-Math.PI/2,'YXZ');q.add(d)}});btAdd(u.birne);u.kette=btAdd(new THREE.Mesh(btForm('seil',()=>new THREE.BoxGeometry(1,.14,.14).translate(.5,0,0)),btMat(0x7d8287)))}
  return g}
/* Am eigenen Bagger: Werfer, Bleche und Dornen, je nach Ausbau */
function btAnbau(){const v=V[0];if(BAT.mods){BAT.mods.parent?.remove(BAT.mods);BAT.mods=null}if(!BAT.an||!v.root)return;const g=new THREE.Group(),m=BS.mod,lauf=[0xff5a1f,0xc9ccd0,0x8a5a32,0x1b1b1b,0xd02a1c,0x5ad1ff][BAT.w];
  for(let i=0;i<Math.min(5,btAnzahl());i++){const s=i%2?-1:1,z=s*(1.45+(i>>1)*.5);btKlotz(g,1.4,.5,.5,0x4a5a2a,-.6,2.75,z);for(let r=-1;r<=1;r+=2)btRohr(g,.11,.11,.14,lauf,.12,2.75+r*.11,z,'x',8)}
  for(let i=0;i<Math.min(3,m[0]);i++)for(const s of [-1,1])btKlotz(g,1.6-i*.2,.7,.12,0x55595c,-.6+i*.3,1.3+i*.2,s*(1.25+i*.08));
  const dn=m[4]*2;for(let i=0;i<dn;i++){const d=new THREE.Mesh(btForm('dornI',()=>new THREE.ConeGeometry(.15,.6,6).rotateZ(-Math.PI/2)),btMat(0xc9ccd0));d.position.set(2.1,.45,-.9+i*(1.8/Math.max(1,dn-1)));g.add(d)}
  v.root.add(g);btL1(g);BAT.mods=g}
/* Geschosse, Beute und Kleinkram: je Art eine Form */
const BT_DING={
  rakete:()=>btGiessen('rakete',g=>{btRohr(g,.15,.15,.95,0xf4f4f4,0,0,0,'x',8);btRohr(g,.01,.16,.38,0xff5a1f,.66,0,0,'x',8);btKlotz(g,.3,.5,.06,0xff5a1f,-.4,0,0);btKlotz(g,.3,.06,.5,0xff5a1f,-.4,0,0)}),
  feind:()=>btGiessen('feindrak',g=>{btRohr(g,.17,.17,.9,0x553322,0,0,0,'x',8);btRohr(g,.01,.18,.4,0xffd400,.65,0,0,'x',8)}),
  niete:()=>new THREE.Mesh(btForm('niete',()=>new THREE.BoxGeometry(1,.14,.14)),btGlut(0xffe27a)),
  blech:()=>new THREE.Mesh(btForm('blech',()=>new THREE.BoxGeometry(.34,.12,.3)),btGlut(0xffc27a)),
  kugel:()=>new THREE.Mesh(btForm('kugel',()=>new THREE.SphereGeometry(.42,10,8)),btGlut(0xff3b2f)),
  reifen:()=>new THREE.Mesh(btForm('reifen',()=>new THREE.TorusGeometry(.62,.27,8,14)),btMat(0x1b1b1b)),
  fass:()=>btGiessen('fassG',g=>{btRohr(g,.42,.42,1.1,0xd02a1c,0,0,0);btRohr(g,.45,.45,.1,0xffd400,0,0,0)}),
  beton:()=>new THREE.Mesh(btForm('beton',()=>new THREE.IcosahedronGeometry(.75,0)),btMat(0x9a9a95)),
  wrack:()=>btGiessen('wrack'+(Math.random()*3|0),function(g){const c=[0x9b2d20,0x2a5a8a,0xd0c8b0][Math.random()*3|0];btKlotz(g,4,1,1.8,c,0,0,0);btKlotz(g,2.2,.8,1.6,c,-.3,.8,0);for(const x of [-1.2,1.2])for(const z of [-.9,.9])btRohr(g,.4,.4,.3,0x1b1b1b,x,-.4,z,'z',10)}),
  saege:()=>btGiessen('saege',g=>{btRohr(g,.85,.85,.1,0xd5d8da,0,0,0,'y',16);for(let i=0;i<10;i++){const a=i*.628;const k=btKlotz(g,.34,.1,.22,0xeef0f1,Math.cos(a)*.9,0,Math.sin(a)*.9);k.rotation.y=-a+.5}btRohr(g,.25,.25,.16,0xe5463a,0,0,0)}),
  biene:()=>btGiessen('biene',g=>{btKlotz(g,.9,.5,.6,0xffb700,0,0,0);btKlotz(g,.2,.52,.62,0x1f1a15,-.1,0,0);btKlotz(g,.3,.3,.4,0x33383c,.55,0,0);for(const z of [-.55,.55])btKlotz(g,.5,.05,.6,0xeaf6ff,0,.3,z)}),
  /* Beute */
  schraube:()=>btGiessen('mutter',g=>{btRohr(g,.36,.36,.24,0xffc21a,0,0,0,'z',6);btRohr(g,.17,.17,.26,0x7a5200,0,0,0,'z',8)}),
  kiste:()=>btGiessen('kiste',g=>{btKlotz(g,1.2,.8,.8,0xe5463a,0,0,0);btKlotz(g,.7,.16,.2,0x33383c,0,.55,0);btKlotz(g,.6,.2,.84,0xffffff,0,0,0);btKlotz(g,.2,.6,.84,0xffffff,0,0,0)}),
  kaffee:()=>btGiessen('kaffee',g=>{btRohr(g,.42,.32,.8,0xf3efe4,0,0,0);btRohr(g,.36,.36,.06,0x4b2b17,0,.4,0);btKlotz(g,.35,.4,.12,0xf3efe4,.5,0,0)}),
  doppel:()=>btGiessen('doppel',g=>{btRohr(g,.4,.4,.9,0xff5a1f,0,0,0);btRohr(g,.42,.42,.16,0xffd400,0,.2,0);btRohr(g,.12,.12,.3,0x33383c,0,.6,0)}),
  schild:()=>btGiessen('schildB',g=>{btKlotz(g,.9,.8,.2,0x3fa9f5,0,.15,0);const k=btKlotz(g,.63,.63,.2,0x3fa9f5,0,-.25,0,.785);k.scale.y=1;btKlotz(g,.18,.9,.26,0xffffff,0,0,0)}),
  wunder:()=>btGiessen('wunder',g=>{btKlotz(g,.9,.9,.9,0x8b3fd9,0,0,0);btKlotz(g,.94,.2,.94,0xffd400,0,0,0);btKlotz(g,.2,.94,.94,0xffd400,0,0,0)}),
  sprengfass:()=>btGiessen('sprengfass',g=>{btRohr(g,.7,.7,1.8,0xd02a1c,0,.9,0);for(const y of [.3,1.5])btRohr(g,.74,.74,.12,0x7a1610,0,y,0);btKlotz(g,.7,.5,1.42,0xffd400,0,.9,0);btKlotz(g,1.42,.5,.7,0xffd400,0,.9,0)})};
const btRing=(c,o=.8,i=.93)=>{const m=new THREE.Mesh(btForm('ring'+i,()=>new THREE.RingGeometry(i,1,48).rotateX(-Math.PI/2)),btGlut(c,o));m.renderOrder=3;return m};
const btScheibe=(c,o)=>{const m=new THREE.Mesh(btForm('scheibe',()=>new THREE.CircleGeometry(1,36).rotateX(-Math.PI/2)),btGlut(c,o));m.renderOrder=2;return m};
/* Funken und Trümmer: zwei InstancedMeshes für alles, kostet nur zwei Aufrufe */
const BTT={l:[[],[]],im:null};
function btTeileAn(an){if(!BTT.im){const g=new THREE.BoxGeometry(1,1,1);BTT.im=[new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:0xffffff}),140),new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),220)];for(const m of BTT.im){m.frustumCulled=false;m.count=0;m.setColorAt(0,new THREE.Color(1,1,1))}}for(const m of BTT.im)an?btAdd(m):scene.remove(m);BTT.l=[[],[]]}
function btTeile(art,n,x,y,z,c,sp=8,gr=.3){const l=BTT.l[art],max=art?220:140;for(let i=0;i<n;i++){if(l.length>=max)l.shift();const a=Math.random()*6.283,s=sp*(.3+Math.random()*.9),t=art?.25+Math.random()*.4:1+Math.random()*1.2;l.push({x,y,z,vx:Math.cos(a)*s,vy:sp*(.3+Math.random()*.9),vz:Math.sin(a)*s,t,t0:t,g:gr*(.5+Math.random()),c:Array.isArray(c)?c[Math.random()*c.length|0]:c,r:Math.random()*6})}}
const btO=new THREE.Object3D(),btC=new THREE.Color();
function btTeileTakt(dt){BTT.l.forEach((l,art)=>{const m=BTT.im[art];let n=0;for(const p of l){p.t-=dt;if(p.t<=0)continue;p.vy-=22*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const b=ARENA.y+.12;if(p.y<b){p.y=b;p.vy*=-.4;p.vx*=.6;p.vz*=.6}p.r+=dt*8;btO.position.set(p.x,p.y,p.z);btO.rotation.set(p.r,p.r*.7,0);const q=Math.min(1,p.t/p.t0*2);btO.scale.set(p.g*q,p.g*q*(art?1:.5),p.g*q*(art?1:1.4));btO.updateMatrix();m.setMatrixAt(n,btO.matrix);m.setColorAt(n,btC.setHex(p.c));l[n++]=p}l.length=n;m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true})}

/* ---------- Die Arenen ----------
   ab: so weit muss man schon gekommen sein. box: Container [x,z,Breite,Tiefe], ramp: [x,z,Richtung], glut: Lavabecken [x,z,Radius], fass: Sprengfässer. Reihenfolge wird gespeichert */
const BT_ARENA=[
  {k:'Schrottplatz',t:'Der Klassiker: Rampen, Container, Öl',ab:0,boden:'#7a6650',drum:0x5b4c3c,himmel:null,
    box:[[-14,8,6,2.4],[14,-8,6,2.4],[0,22,2.4,6],[0,-22,2.4,6],[-30,-6,6,2.4],[30,6,6,2.4],[-22,-30,2.4,6],[22,30,2.4,6]],ramp:[[-28,26,1],[28,-26,-1]],glut:[],fass:[[-14,12],[14,-12],[6,24],[-6,-24],[36,-6],[-36,6],[0,38],[0,-38]]},
  {k:'Hochofen',t:'Glutbecken überall. Schubs sie rein',ab:5,boden:'#4e4642',drum:0x2e2724,himmel:[1.5,.55,.35],nebel:0x5a2a1c,
    box:[[-20,20,6,2.4],[20,-20,6,2.4],[-20,-20,2.4,6],[20,20,2.4,6],[-38,0,2.4,8],[38,0,2.4,8]],ramp:[[0,34,1],[0,-34,-1]],glut:[[0,0,7],[-26,4,4],[26,-4,4],[-6,-20,3.4],[6,20,3.4]],fass:[[-20,24],[20,-24],[-34,-34],[34,34],[12,0],[-12,0]]},
  {k:'Containerhafen',t:'Enge Gassen, tote Winkel, Seeluft',ab:10,boden:'#6b7278',drum:0x2f5a6e,himmel:[.8,.95,1.1],nebel:0x9db4bf,
    box:[[-32,16,12,2.6],[-32,-16,12,2.6],[32,16,12,2.6],[32,-16,12,2.6],[-12,30,2.6,12],[12,30,2.6,12],[-12,-30,2.6,12],[12,-30,2.6,12],[-13,0,2.6,10],[13,0,2.6,10],[0,14,8,2.6],[0,-14,8,2.6]],ramp:[],glut:[],fass:[[-22,0],[22,0],[0,40],[0,-40],[-40,30],[40,-30],[-24,30],[24,-30]]}];
/* ---------- Aussehen der Arena: Schrottplatz-Stadion ----------
   Alles nur Bild, fest per Zufallszahl mit Startwert, damit die Arena immer gleich aussieht */
const arenaZufall=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0)>>>0)/4294967296;
function arenaLeinwand(n,mal){const c=document.createElement('canvas');c.width=c.height=n;mal(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
/* Boden: festgefahrene Erde mit Reifenspuren und Ölflecken, Rampen aus Stahl (Farbe je Ecke) */
function arenaBoden(pg,farbe){const r=arenaZufall(7),t=arenaLeinwand(512,(x,n)=>{x.fillStyle=farbe;x.fillRect(0,0,n,n);for(let i=0;i<5000;i++){const v=r();x.fillStyle=v<.5?'rgba(40,28,18,.18)':'rgba(190,170,140,.14)';x.fillRect(r()*n,r()*n,1+r()*4,1+r()*4)}
    x.lineCap='round';for(let i=0;i<14;i++){x.strokeStyle='rgba(35,25,15,.35)';x.lineWidth=10+r()*8;x.beginPath();const a=r()*n,b=r()*n;x.moveTo(a,b);x.bezierCurveTo(r()*n,r()*n,r()*n,r()*n,r()*n,r()*n);x.stroke();x.lineWidth=2;x.setLineDash([6,8]);x.strokeStyle='rgba(20,14,8,.4)';x.stroke();x.setLineDash([])}
    for(let i=0;i<6;i++){const g=x.createRadialGradient(0,0,0,0,0,20+r()*30),q=[r()*n,r()*n];x.save();x.translate(...q);g.addColorStop(0,'rgba(15,12,10,.55)');g.addColorStop(1,'rgba(15,12,10,0)');x.fillStyle=g;x.fillRect(-60,-60,120,120);x.restore()}});
  t.repeat.set(5,5);const p=pg.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const s=p.getY(i)>.2,k=s?[.62,.66,.72]:[1,1,1];c.set(k,i*3)}pg.setAttribute('color',new THREE.BufferAttribute(c,3));
  return new THREE.MeshLambertMaterial({map:t,vertexColors:true})}
/* Wände: Betonblöcke, oben Warnstreifen, innen Banner, an den Ecken Flutlicht */
function arenaWaende(g,S,streifen){const beton=arenaLeinwand(256,(x,n)=>{x.fillStyle='#8a857c';x.fillRect(0,0,n,n);x.strokeStyle='#5d5850';x.lineWidth=4;for(let y=0;y<n;y+=64){x.beginPath();x.moveTo(0,y);x.lineTo(n,y);x.stroke();for(let q=(y/64%2)*64;q<n;q+=128){x.beginPath();x.moveTo(q,y);x.lineTo(q,y+64);x.stroke()}}const r=arenaZufall(3);for(let i=0;i<900;i++){x.fillStyle='rgba(50,45,40,.15)';x.fillRect(r()*n,r()*n,2,2)}});
  const mBeton=new THREE.MeshLambertMaterial({map:beton}),mStr=new THREE.MeshLambertMaterial({map:streifen});
  for(const [wx,wz,lang] of [[0,S,1],[0,-S,1],[S,0,0],[-S,0,0]]){const L=2*S+2,b=lang?[L,6,1.2]:[1.2,6,L];const t=mBeton.clone();t.map=beton.clone();t.map.needsUpdate=true;t.map.repeat.set(L/8,1);const m=new THREE.Mesh(new THREE.BoxGeometry(...b),t);m.position.set(wx,3,wz);m.castShadow=m.receiveShadow=true;g.add(m);
    const s=new THREE.Mesh(new THREE.BoxGeometry(lang?L:1.3,.7,lang?1.3:L),mStr);s.position.set(wx,6.3,wz);if(!lang)s.rotation.y=Math.PI/2,s.geometry=new THREE.BoxGeometry(L,.7,1.3);g.add(s)}
  /* Banner auf der Innenseite */
  const ban=arenaLeinwand(512,(x,n)=>{x.fillStyle='#1f1a15';x.fillRect(0,0,n,n);x.fillStyle='#ffb700';x.font='900 92px "Saira Extra Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('DRECKSLOCH',n/2,n*.36,n*.9);x.fillStyle='#ff5a1f';x.font='900 70px "Saira Extra Condensed",Impact,sans-serif';x.fillText('ARENA',n/2,n*.68)});ban.wrapS=ban.wrapT=THREE.ClampToEdgeWrapping;
  const mBan=new THREE.MeshBasicMaterial({map:ban});for(const [bx,bz,ry] of [[0,S-.65,Math.PI],[0,-S+.65,0],[S-.65,0,-Math.PI/2],[-S+.65,0,Math.PI/2]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(9,4.5),mBan);q.position.set(bx,3.2,bz);q.rotation.y=ry;g.add(q)}
  /* Flutlicht an den Ecken */
  const mMast=btMat(0x4a4d52),mLampe=new THREE.MeshBasicMaterial({color:0xfff3c4});for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const m=new THREE.Group();btKlotz(m,.6,22,.6,0x4a4d52,0,11,0);const k=btKlotz(m,4,2.2,.6,0x2b2d30,0,22.5,0);k.rotation.y=Math.PI/4;for(let i=-1;i<=1;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.9,.7,.1),mLampe);l.position.set(i*1.2,0,-.36);k.add(l)}m.position.set(sx*(S+2),0,sz*(S+2));m.rotation.y=Math.atan2(sx,sz);g.add(m)}}
/* Draußen: Schrottplatz mit Haufen, Reifenstapeln, Autowracks und Kränen bis zum Horizont. Beim Hochofen Schlote, am Hafen Containerstapel */
function arenaUmgebung(g,S,A){btTribuene(g,S);const r=arenaZufall(11),boden=new THREE.Mesh(new THREE.PlaneGeometry(900,900).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:A.drum}));boden.position.y=-.4;boden.receiveShadow=true;g.add(boden);
  const nr=BT_ARENA.indexOf(A);
  if(nr===1)for(let i=0;i<9;i++){const a=i*.698+.3,d=S+34+r()*40,q=new THREE.Group(),hh=34+r()*26;btRohr(q,2.6,4,hh,0x4a3a34,0,hh/2,0);btRohr(q,3,3,1.4,0xe5463a,0,hh-6,0);const f=new THREE.Mesh(new THREE.ConeGeometry(2.2,7,8),btGlut(0xff7a1f));f.position.y=hh+3;q.add(f);q.position.set(Math.cos(a)*d,-.4,Math.sin(a)*d);g.add(q)}
  if(nr===2){const bunt=[0xb3402a,0x2c6fb3,0x37622b,0xc98a1e,0xd8d2c4];for(let i=0;i<60;i++){const a=r()*6.283,d=S+22+r()*70,w=r()<.5?1:0,n=1+(r()*4|0);for(let k=0;k<n;k++)btKlotz(g,w?12:3,3,w?3:12,bunt[r()*5|0],Math.cos(a)*d,1.1+k*3,Math.sin(a)*d)}}
  const rost=[0x7a4a2a,0x5e3b25,0x8a5a32,0x4b4a48,0x6e6a62],mRost=rost.map(c=>btMat(c)),haufen=new THREE.ConeGeometry(1,1,6);
  for(let i=0;i<(nr===2?0:70);i++){const a=r()*6.283,d=S+30+r()*160,s=4+r()*14,m=new THREE.Mesh(haufen,mRost[i%5]);m.scale.set(s,s*(.5+r()*.5),s*(.8+r()*.4));m.rotation.y=r()*6;m.position.set(Math.cos(a)*d,m.scale.y/2-.4,Math.sin(a)*d);g.add(m)}
  const mReifen=btMat(0x1b1b1b),reifen=new THREE.TorusGeometry(.7,.3,6,12).rotateX(Math.PI/2);for(let i=0;i<24;i++){const a=r()*6.283,d=S+26+r()*20,h=2+(r()*4|0);for(let k=0;k<h;k++){const m=new THREE.Mesh(reifen,mReifen);m.position.set(Math.cos(a)*d+(r()-.5)*.2,.3+k*.6-.4,Math.sin(a)*d+(r()-.5)*.2);g.add(m)}}
  const autos=[0x9b2d20,0x2a5a8a,0x6a7a3a,0xd0c8b0,0x444444];for(let i=0;i<30;i++){const a=r()*6.283,d=S+26+r()*50,c=new THREE.Group();btKlotz(c,4,1,1.8,autos[i%5],0,.5,0);btKlotz(c,2.2,.8,1.6,autos[i%5],-.3,1.3,0);c.position.set(Math.cos(a)*d,-.4+(r()<.3?1.8:0),Math.sin(a)*d);c.rotation.set(r()<.2?Math.PI:0,r()*6,(r()-.5)*.4);g.add(c)}
  for(const a of [.7,2.6,4.4]){const k=new THREE.Group(),d=S+70;btKlotz(k,1.4,40,1.4,0xd9a21c,0,20,0);btKlotz(k,34,1.2,1.2,0xd9a21c,10,40,0);btKlotz(k,3,3,3,0x3a3a3a,-6,38,0);k.position.set(Math.cos(a)*d,-.4,Math.sin(a)*d);k.rotation.y=r()*6;g.add(k)}}
/* Tribünen mit Publikum: kleine Klötze, die hüpfen, wenn es kracht */
const BT_FANS={im:null,l:[]};
function btTribuene(g,S){const r=arenaZufall(5),l=[],stufe=btMat(0x6b665e);for(let s=0;s<4;s++)for(let q=0;q<4;q++){const m=btKlotz(g,s%2?1.8:2*S-14,1,s%2?2*S-14:1.8,0x6b665e,s%2?(s===1?1:-1)*(S+2+q*1.8):0,6+q*1.1,s%2?0:(s===0?1:-1)*(S+2+q*1.8));m.castShadow=false;for(let i=0;i<22;i++){const u=(r()*2-1)*(S-9);if(r()<.2)continue;l.push([s%2?m.position.x:u,7.05+q*1.1,s%2?u:m.position.z,r()*6.283,.8+r()*.5])}}
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.7,1.1,.7),new THREE.MeshLambertMaterial({color:0xffffff}),l.length),f=[0xffb700,0xff5a1f,0x2c6fb3,0x37622b,0xe0569a,0xf3efe4,0x8b3fd9];l.forEach((_,i)=>im.setColorAt(i,btC.setHex(f[r()*7|0])));im.frustumCulled=false;g.add(im);BT_FANS.im=im;BT_FANS.l=l;btFans(0)}
function btFans(j){const im=BT_FANS.im;if(!im)return;BT_FANS.l.forEach((p,i)=>{btO.position.set(p[0],p[1]+Math.abs(Math.sin(time*(5+p[4]*2)+p[3]))*(.12+j*1.1),p[2]);btO.rotation.set(0,p[3],0);btO.scale.set(1,p[4],1);btO.updateMatrix();im.setMatrixAt(i,btO.matrix)});im.instanceMatrix.needsUpdate=true}
