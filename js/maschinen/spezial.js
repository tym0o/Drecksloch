/* ---------- Spezialfahrzeuge: Modelle, die mehr können als die normalen ihrer Art ----------
   Stehen in MODELLE wie alle anderen, dazu ein Feld `art`: quad (Bike), grader (Raupe), mischer und tief (Laster), tele (Radlader), amphi (Bagger, `schwimmt`).
   artAn(i,m) ruft zeig() auf, der Rest hängt in simulation.js, laden.js und stoss.js an den Funktionen hier. m.raeder sind Räder, die artRad() dreht, m.lenkt davon die gelenkten.
   Tieflader: T.auf ist die Maschine obendrauf (Objekt aus V oder PARK), gerechnet nur beim Gastgeber. Gespeichert: W.huck=Platz in V */
const BETON=2; // road[k]===2 ist Beton, 1 ist Teer
const reifen=(p,x,z,r,b,c,l,m)=>{const g=smRad(p,x,r,z,b,c);l.push(g);if(m)m.push(g);return g};
Object.assign(BAU,{
quad(n,c,m){const G=n(bb),s=AN.schwarz;m.raeder=[];m.lenkt=[];
  for(const x of [.74,-.72])for(const z of [-.52,.52]){const g=new THREE.Group();g.position.set(x,.36,z);G.add(g);BEWEGT.add(g);stollen(g,.36,.3);cyl(.36,.28,M.dk,g,0,0,0,'z',20);cyl(.19,.31,c,g,0,0,0,'z',8);cyl(.07,.34,M.ch,g,0,0,0,'z',10);g.rotation.order='YXZ';g.r0=.36;m.raeder.push(g);if(x>0)m.lenkt.push(g);stab(G,[x*.62,.52,z*.25],[x,.38,z*.72],.028,M.st);stab(G,[x*.7,.78,z*.3],[x,.42,z*.66],.03,M.or)}
  box(1.15,.16,.3,s,G,0,.45,0);box(.5,.32,.34,M.st,G,0,.6,0);ext([[-.1,.72],[.42,.78],[.5,1],[.3,1.06],[-.1,.94]],.34,c,G);ext([[-.62,.84],[-.1,.8],[-.06,.94],[-.6,1]],.3,s,G);
  ext([[.42,.8],[1.02,.7],[1.14,.86],[.86,1],[.5,1.02]],.44,c,G);for(const z of [-.5,.5]){ext([[.34,.62],[.42,.8],[1.02,.8],[1.16,.62],[1.06,.9],[.4,.92]],.34,c,G,0,0,z,.02);ext([[-1.16,.7],[-1.02,.84],[-.42,.84],[-.3,.66],[-.38,.94],[-1.08,.95]],.34,c,G,0,0,z,.02);box(.05,.1,.15,AN.licht,G,1.19,.86,z*.3);box(.04,.08,.14,AN.rot,G,-1.12,.86,z*.7);box(.6,.03,.2,s,G,.02,.42,z*.72)}
  for(const [x,y] of [[-.86,1.02],[.84,1.04]]){for(const z of [-.36,-.12,.12,.36])cyl(.014,.5,s,G,x,y,z,'x',6);for(const q of [-.24,.24])cyl(.014,.76,s,G,x+q,y,0,'z',6)}
  stab(G,[.42,.95,0],[.3,1.24,0],.03,s);cyl(.02,.8,s,G,.28,1.25,0,'z',8);for(const z of [-.36,.36])cyl(.032,.14,M.dk,G,.28,1.25,z,'z',10);cyl(.055,.5,M.ch,G,-.86,.62,.2,'x',12);beide(G,'KAWUMMSI',.46,.1,.2,.88,.175,'#ffffff')},

grader(n,c,m){const G=n(dz.root),A=n(arm),s=AN.schwarz,q=AN.grau;m.raeder=[];m.lenkt=[];
  for(const z of [-1.12,1.12]){reifen(G,3.35,z,.72,.5,c,m.raeder,m.lenkt);reifen(G,-1.35,z,.72,.5,c,m.raeder);reifen(G,-2.95,z,.72,.5,c,m.raeder);box(2.3,.32,.18,s,G,-2.15,.75,z*.72)}
  ext([[-.4,1.75],[.8,2.15],[2.3,2.2],[3.55,1.75],[3.75,1.3],[3.45,1.2],[3.15,1.6],[2.2,1.85],[.8,1.8],[-.4,1.35]],.42,c,G,0,0,0,.04);box(.4,.34,1.9,s,G,3.35,.95,0);box(.35,.7,.5,s,G,3.4,1.25,0);box(.22,.5,1.2,c,G,3.85,1.35,0);box(.12,.3,1.7,s,G,4,.95,0);
  ext([[-3.8,1],[-3.75,2.05],[-3.3,2.25],[-1.25,2.25],[-1.25,1]],1.5,c,G,0,0,0,.08);box(.3,.7,1.7,s,G,-3.85,1.25,0);for(const z of [-.79,.79])lamellen(G,-2.7,1.4,z,5,1.2);auspuff(G,-1.9,2.25,.45,.8,M.ch,.08);cyl(.16,.35,s,G,-2.6,2.42,-.4,'y',14);
  kabine(G,c,-.35,1.5,0,1.5,2,1.45,{schraeg:.12,sockel:.14,holm:s,dach:c});cyl(.1,.2,beacon.material,G,-.7,3.68,0,'y');for(const z of [-.55,.55]){strahler(G,.35,3.62,z);spiegel(G,.5,3,z*1.75)}for(let i=0;i<3;i++)box(.36,.05,.22,M.st,G,.1,.75+i*.32,1);
  cyl(.85,.14,s,A,.75,.5,0,'y',28);cyl(.95,.07,q,A,.75,.42,0,'y',28);stab(A,[.75,.45,0],[3.1,.95,0],.08,c);for(const z of [-.6,.6])box(.2,.75,.12,q,A,.72,.1,z);
  const S2=new THREE.Group();S2.position.set(.85,-.08,0);S2.rotation.y=.16;A.add(S2);ext([[.1,-.5],[-.02,-.25],[-.05,.05],[.03,.35],[.12,.42],[.02,.42],[-.1,.3],[-.16,.02],[-.12,-.28],[0,-.5]],4.3,q,S2,0,0,0,.015);box(.08,.12,4.3,M.ch,S2,.08,-.46,0);
  for(const z of [-.4,.4])stab(G,[.9,2,z*.5],[.8,1.3,z],.06,M.ch);beide(G,'RADIESCHEN',1.5,.28,-2.5,2.05,.76,'#ffffff');schrift(G,'G 140',.9,.3,-4.02,1.65,0,-Math.PI/2,'#ffffff');strahler(G,3.98,1.35,-.4);strahler(G,3.98,1.35,.4)},

mischer(n,c,m){const G=n(kp.root),s=AN.schwarz,w=M.wh;ext([[1.95,0],[4.25,0],[4.32,.85],[4.1,2.35],[2.05,2.45]],2.5,c,G,0,1.1,0,.08);scheibe(G,4.32,4.12,2.3,3.2,2.2);seiten(G,2.6,3.95,2.3,3.15);stoss(G,4.4);for(const z of [-1.5,1.5])spiegel(G,4.15,2.9,z);box(.1,.4,1.7,s,G,4.32,1.75,0);for(let i=0;i<4;i++)box(.06,.04,1.6,M.ch,G,4.37,1.62+i*.09,0);cyl(.1,.2,beacon.material,G,3,3.68,0,'y');
  box(5.7,.24,1.5,s,G,-1,1.3,0);for(const z of [-1.3,1.3]){box(3.4,.08,.7,s,G,-1.95,1.5,z*.92);box(1.1,.5,.4,q2(z),G,.6,.95,z*.82)}
  ext([[-.35,0],[.35,0],[.12,1.25],[-.12,1.25]],1.7,c,G,1.35,1.35,0,.03);ext([[-.3,0],[.3,0],[.12,1.7],[-.12,1.7]],.24,c,G,-3.1,1.35,-.8,.03);ext([[-.3,0],[.3,0],[.12,1.7],[-.12,1.7]],.24,c,G,-3.1,1.35,.8,.03);box(.2,.2,1.9,c,G,-3.1,3,0);
  const K=new THREE.Group();K.position.set(-.8,2.75,0);K.rotation.z=-.17;G.add(K);const D=m.trommel=new THREE.Group();BEWEGT.add(D);K.add(D);const lathe=new THREE.LatheGeometry([[0,-2.3],[.62,-2.3],[.8,-2.15],[1.32,-.85],[1.36,-.2],[1.3,.5],[.72,2.15],[.62,2.5],[.55,2.5]].map(p=>new THREE.Vector2(...p)),36);lathe.rotateZ(Math.PI/2);D.add(new THREE.Mesh(lathe,w));
  for(const o of [0,Math.PI]){const P=[];for(let i=0;i<=44;i++){const t=i/44,y=-2.05+t*4.1,r=y<-.85?lerp(.85,1.33,(y+2.05)/1.2):y<.5?1.36:lerp(1.32,.75,(y-.5)/1.55),a=t*7+o;P.push(new THREE.Vector3(-y,Math.cos(a)*r,Math.sin(a)*r))}D.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),60,.1,6),c))}
  const T=new THREE.CylinderGeometry(.75,.32,.7,20,1,true);const t=new THREE.Mesh(T,new THREE.MeshStandardMaterial({color:0x6d6a66,side:THREE.DoubleSide,metalness:.5,roughness:.45}));t.position.set(-3.45,3.75,0);G.add(t);ext([[0,0],[-1.5,-1.35],[-1.42,-1.45],[.12,-.1]],.5,M.st,G,-3.55,2.6,0,.01);for(const z of [-.27,.27])ext([[0,.14],[-1.5,-1.2],[-1.42,-1.45],[.12,-.1]],.05,M.st,G,-3.55,2.6,z,.01);
  leiter(G,-3.25,1.5,3.4,1.15);for(const z of [-.9,.9])box(.08,.16,.36,AN.rot,G,-3.85,1.2,z);cyl(.3,.9,M.ch,G,.75,2,-.95,'x',18);beide(G,'RÜHREI',.95,.32,3,1.55,1.29,'#1f1a15')},

tief(n,c,m){const G=n(kp.root),D=n(bed),s=AN.schwarz;ext([[1.95,0],[4.3,0],[4.38,.7],[4.15,2.75],[2,2.75]],2.54,c,G,0,1.1,0,.09);scheibe(G,4.4,4.2,2.35,3.4,2.25);seiten(G,2.5,4.05,2.35,3.35);stoss(G,4.44);for(let i=0;i<5;i++)box(.06,.05,1.8,M.ch,G,4.42,1.42+i*.1,0);for(const z of [-1.5,1.5])spiegel(G,4.2,3.1,z);for(const z of [-.8,-.3,.3,.8])strahler(G,3.9,4,z);for(const z of [-.7,.7])cyl(.11,.2,beacon.material,G,2.5,3.98,z,'y');auspuff(G,1.8,1.6,1.05,2.2,M.ch,.11);auspuff(G,1.8,1.6,-1.05,2.2,M.ch,.11);
  m.achse=[];for(const z of [-1.2,1.2])rad(G,.35,.7,z,.7,.6,M.ch,m.achse);box(6.1,.3,1.3,s,G,-.8,1.15,0);
  box(5.7,.16,3,s,D,2.35,.02,0);for(let i=0;i<14;i++)box(.32,.05,2.8,M.horn2,D,-.25+i*.4,.12,0);for(const z of [-1.5,1.5]){box(5.7,.2,.1,c,D,2.35,.02,z);for(let i=0;i<5;i++){cyl(.05,.09,M.or,D,.1+i*1.15,.04,z*1.03,'z',8);const o=new THREE.Mesh(new THREE.TorusGeometry(.09,.02,6,14),M.ch);o.position.set(.6+i*1.15,.13,z*.96);D.add(o)}}
  box(.14,1.1,2.8,c,D,5.12,.6,0);for(let i=0;i<4;i++)box(.18,.9,.1,s,D,5.1,.6,-1.05+i*.7);cyl(.22,.7,M.st,D,4.8,.36,0,'z',18);cyl(.23,.5,s,D,4.8,.36,0,'z',18);
  const R2=m.rampe=new THREE.Group();R2.position.set(-.55,.02,0);BEWEGT.add(R2);D.add(R2);for(const z of [-.95,.95]){box(2.3,.1,.75,s,R2,-1.15,0,z);for(let i=0;i<8;i++)box(.07,.05,.7,M.st,R2,-.2-i*.28,.07,z);for(const k of [-.36,.36])box(2.3,.14,.05,c,R2,-1.15,.03,z+k)}R2.rotation.z=TIEF_ZU;
  schrift(G,'SCHLEPPKOPF',1.7,.3,4.47,2.12,0,Math.PI/2,'#ffffff');beide(G,'ÜBERLÄNGE',1.3,.3,3,1.5,1.33,'#ffc414');box(.05,.4,2,AN.gelb,D,-.53,-.3,0);schrift(D,'ÜBERLÄNGE',1.8,.32,-.57,-.3,0,-Math.PI/2,'#1f1a15')},

tele(n,c,m){const G=n(rlVw),A=n(rlLa),s=AN.schwarz;ext([[-3.2,.75],[-3.2,1.75],[-2.9,1.95],[-.2,1.95],[1.2,1.55],[2.7,1.5],[2.7,.75]],1.5,c,G,0,0,0,.08);box(5.9,.35,1.1,s,G,-.2,.85,0);for(const z of [-1.3,1.3])for(const x of [-1.75,1.75])ext([[-.98,-.28],[-.86,-.3],[-.62,.02],[.62,.02],[.86,-.3],[.98,-.28],[.72,.14],[-.72,.14]],.95,s,G,x,1.98,z,.02);
  ext([[-2.7,0],[-.9,0],[-.9,.7],[-2.5,.62],[-2.7,.4]],.72,c,G,0,1.85,-.72,.06);lamellen(G,-1.7,1.98,-1.1,4,1.1,.13);auspuff(G,-2.4,2.45,-.8,.5);kabine(G,c,.05,1.5,-.3,1.7,2.3,1.15,{schraeg:.3,sockel:.18,holm:s,dach:c});cyl(.1,.2,beacon.material,G,-.4,3.95,-.3,'y');strahler(G,.62,3.9,-.65);strahler(G,.62,3.9,.05);spiegel(G,.9,3,-1.2);for(let i=0;i<3;i++)box(.4,.05,.22,M.st,G,.2,.7+i*.3,-1);
  box(3.9,.5,.44,c,A,1.25,.02,.62);for(const z of [.4,.84])box(3.7,.08,.03,s,A,1.25,.02,z);box(.3,.62,.56,s,A,3.05,.02,.62);cyl(.2,.8,M.st,A,-.55,0,.62);const I=m.innen=new THREE.Group();BEWEGT.add(I);A.add(I);box(3.4,.36,.32,AN.grau,I,1.75,.02,.62);box(.3,.5,2.2,s,I,3.4,-.05,0);stab(I,[2.2,.3,.62],[3.35,.25,.62],.05,M.ch);
  beide(A,'MANITULPE',1.7,.32,1.2,.03,.85,'#1f1a15');for(const z of [-.75,.75]){box(.05,.14,.22,rl.lv,G,2.74,1.35,z);box(.05,.14,.24,rl.lh,G,-3.24,1.5,z)}const T=n(rlSch);box(.12,.5,.16,s,T,-.4,.25,.62)},

amphi(n,c){const G=n(up),B=n(bm),U=n(ex.root),s=AN.schwarz;ext([[-2.5,.1],[-2.3,0],[1.3,0],[1.3,.6],[-.5,.75],[-.6,1.45],[-2.3,1.45],[-2.5,1.2]],2.6,c,G,0,.3,0,.09);kabine(G,M.wh,.5,.3,-.8,1.75,1.95,1.14,{schraeg:.1,sockel:.28,holm:c});for(const z of [-1.32,1.32])lamellen(G,-1.6,.8,z,5,1);auspuff(G,-1.6,1.75,.6,.55,M.ch);gelaender(G,-2.2,-.8,1.75,1.2,M.wh);
  for(const z of [-1.62,1.62]){ext([[-2.9,.35],[-2.35,0],[2.35,0],[2.9,.35],[2.9,.85],[2.45,1.12],[-2.45,1.12],[-2.9,.85]],1.35,c,U,0,-.02,z,.06);for(let i=0;i<15;i++)box(.12,.1,1.42,s,U,-2.3+i*.33,1.14,z);for(let i=0;i<4;i++)box(.1,.7,1.42,M.wh,U,-1.8+i*1.2,.55,z);box(4.6,.12,.05,M.or,U,0,.8,z+Math.sign(z)*.7)}
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.32,.09,10,26),M.or);ring.position.set(-1.5,1.25,1.42);G.add(ring);for(let i=0;i<4;i++){const w=i*1.571+.785;box(.2,.2,.2,M.wh,G,-1.5+Math.cos(w)*.32,1.25+Math.sin(w)*.32,1.42).rotation.z=w}cyl(.03,1.6,M.ch,G,-2.2,2.4,-.9,'y',8);box(.5,.3,.03,M.or,G,-1.95,3.05,-.9);
  beide(B,'PLANTSCHI',1.7,.4,3.35,.46,.236,'#ffffff','',-.36);schrift(G,'BLUBB',1.4,.45,-2.6,.95,0,-Math.PI/2,'#ffffff')}
});
M.horn2=mat(0x9a7146,{roughness:.9});function q2(z){return z<0?M.st:AN.grau}
const TIEF_ZU=-1.35,TIEF_AUF=.62;

/* Was zeig() je nach Bauart umstellt */
const ARM_Y=arm.position.y,serieAus=(g,m,weg)=>{const mein=new Set([rlSch]);for(const k in gebaut)for(const o of gebaut[k])mein.add(o);for(const o of g.children)if(!mein.has(o)&&(weg||o.serieWeg)){if(weg&&!o.serieWeg&&o.visible)o.serieWeg=1;o.visible=!weg;if(!weg)o.serieWeg=0}}; // alles am Arm, was nicht zum Modell gehört
function artAn(i,m){const a=m.art;if(i===1){for(const o of dz.lauf)o.visible=a!=='grader';for(const o of KOLBEN[1])o.visible=a!=='grader';serieAus(arm,m,a==='grader');arm.position.y=ARM_Y}
  if(i===2){for(const w of wheels)w.visible=a!=='quad'}
  if(i===3)for(const o of KOLBEN[3])o.visible=a!=='mischer'&&a!=='tief';
  if(i===6){serieAus(rlLa,m,a==='tele');if(a!=='tele'){rlSch.position.x=3.55;for(const w of rl.wh)w.rotation.y=0}else for(const w of rl.wh)w.rotation.order='YXZ'}}
/* Räder drehen und lenken */
function artRad(v,m,weg){if(!m.raeder)return;for(const w of m.raeder)w.rotation.z-=weg/w.r0;const l=clamp((v===bi?bi.st*.45:(v.lenk||0)*1.1),-.6,.6);for(const w of m.lenkt)w.rotation.y=l}

/* ---- Beton gießen: läuft hinten raus, verteilt sich von selbst auf eine Höhe und ist sofort fest ---- */
let betonT=0;
function betonAus(on,low,dt){const v=kp,g=v.g,m=v.m;m.trommel.rotation.x+=dt*(low&&v.load>0?-3.4:v.load>0?1.3:.25);if(!low||v.load<=0)return;const [fx,fz]=fwd(v.yaw),rx=-fz,rz=fx,b=2*g,y0=v.gy-(v.pitch||0)*0,ks=[];
  for(let a=4.4;a<=6.2;a+=C*.8)for(let s=-b;s<=b;s+=C*.8){const k=cell(v.x-fx*a*g+rx*s,v.z-fz*a*g+rz*s);if(k>=0&&!fix[k]&&!ks.includes(k)&&h[k]<y0+.14)ks.push(k)}
  if(!ks.length)return;let out=Math.min(v.load,v.cap*.16*dt+.02),weg=0;const je=Math.max(.012,out/(ks.length*C*C)*3);
  for(const k of ks){const soll=y0+.02,d=Math.min(soll-h[k],je);if(d>.004){if(weg+d*C*C>out)break;h[k]+=d;if(loose[k]>0)loose[k]=Math.max(0,loose[k]+d);weg+=d*C*C;wd[k]=Math.max(0,wd[k]-d)}else if(d<-.004)h[k]=Math.max(soll,h[k]-.01);if(soll-h[k]<.12){if(road[k]!==BETON)weg+=.05*C*C;road[k]=BETON;comp[k]=1;wild[k]=0;mob[k]=0}else{comp[k]=.8;wild[k]=0;mob[k]=0}wake(k)}
  v.load=Math.max(0,v.load-Math.max(weg,out*.12));if(v.load<.03)v.load=0;changed=true;crunch=Math.max(crunch,.25);if(on&&v.load===0)toast('Trommel leer. Nachschub gibt es am Silo',2.4);
  lv.set(-5,1.1,(Math.random()-.5)*.4).applyMatrix4(v.root.matrixWorld);if(Math.random()<dt*24)clump(lv.x,lv.y,lv.z,-fx*.8,-1,-fz*.8,0,.08+Math.random()*.08,1,0,0);if((betonT-=dt)<0){betonT=9;hinweis('Beton füllt Löcher von selbst auf. Langsam vorwärts fahren')}}

/* ---- Tieflader: Maschinen aufladen ---- */
const tiefDa=T=>(T.park?T.m:V[3].m)?.art==='tief',tiefLaster=()=>[kp,...PARK.filter(p=>p.i===3)],tiefFahrer=o=>NET.an?flFahrer(o)!==null:o===V[cur]&&!fuss.an;
const tiefWer=T=>{let b=null,bd=11*T.g;for(const o of [...V,...PARK]){const i=flArt(o);if(o===T||i===3||tiefFahrer(o)||o.traeg||o.air||(o.g||1)>1.4)continue;const d=Math.hypot(o.x-T.x,o.z-T.z);if(d<bd){bd=d;b=o}}return b};
function tiefTaste(T=kp){if(NET.gast)return netzSag({t:'tief'});const sag=(x,s)=>T===kp&&(!NET.an||NET.sitze[3]===NET.nr)?toast(x,s):0;if(T.auf)return tiefLos(T,true);if(Math.abs(T.v)>1)return sag('Erst anhalten');if(T.load>.5)return sag('Erst die Ladung abkippen');if(T.holz&&T.holz.length)return sag('Erst die Stämme abladen');const o=tiefWer(T);if(!o)return sag('Stell eine Maschine in die Nähe. Riesen passen nicht drauf',2.8);
  if(rope&&(rope.a===o||rope.b===o))rope=null;T.auf=o;T.aufT=0;T.aufVon=[o.x,o.y,o.z,o.yaw];o.traeg=T;beep([260,320,400],.07);sag(NAME[flArt(o)]+' wird aufgeladen',2.4);changed=true;hud(true)}
function tiefLos(T,sag){const o=T.auf;if(!o)return;T.auf=null;o.traeg=null;const [fx,fz]=fwd(T.yaw),d=4.4*T.g+(o.rad||2.5)+1;o.x=clamp(T.x-fx*d,-H+5,H-5);o.z=clamp(T.z-fz*d,Z0+4,Z1-5);o.v=o.w=o.kx=o.kz=0;o.gy=undefined;o.sunk=0;o.fest=false;o.neu=true;if(!o.park){o.y=hAt(o.x,o.z)+.3;o.fy=0}T.rampT=1.6;if(sag){beep([400,320,260],.07);if(T===kp)toast('Abgeladen')}changed=true;hud(true)}
let tiefW=null;
function tiefTakt(dt){const m=V[3].m;if(m.rampe){kp.rampT=Math.max(0,(kp.rampT||0)-dt);const auf=kp.rampT>0||kp.auf&&kp.aufT<1;m.rampe.rotation.z=damp(m.rampe.rotation.z,auf?TIEF_AUF:TIEF_ZU,auf?7:4,dt)}
  if(NET.gast||BAT.an)return;if(tiefW!==W){tiefW=W;for(const o of [...V,...PARK])o.traeg=null;kp.auf=null;const o=V[W.huck];if(o&&o!==kp&&tiefDa(kp)&&Math.hypot(o.x-kp.x,o.z-kp.z)<8){kp.auf=o;kp.aufT=1;o.traeg=kp}}
  for(const T of tiefLaster()){const o=T.auf;if(!o)continue;if(!tiefDa(T)||!(V.includes(o)||PARK.includes(o))||o.traeg!==T){T.auf=null;if(o.traeg===T)o.traeg=null;continue}if(tiefFahrer(o)){tiefLos(T,true);continue}
    T.aufT=Math.min(1,T.aufT+dt/2.2);const t=T.aufT,g=T.g;T.root.updateMatrixWorld(true);lv.set(-1,1.56,0).applyMatrix4(T.root.matrixWorld);let x=lv.x,y=lv.y,z=lv.z,w=T.yaw;
    if(t<1){const [a,,b,c]=T.aufVon,[fx,fz]=fwd(T.yaw),hx=T.x-fx*(6.4*g+1),hz=T.z-fz*(6.4*g+1),p=smooth(0,.5,t),q=smooth(.45,1,t);x=lerp(lerp(a,hx,p),x,q);z=lerp(lerp(b,hz,p),z,q);w=c+wrap(T.yaw-c)*smooth(.05,.5,t);y=lerp(rhAt(x,z),y,smooth(.62,.9,t))}
    const n=T.park?[T.p,T.r]:[T.pitch,T.roll],k=smooth(.9,1,t);Object.assign(o,{x,y,z,yaw:w,v:0,w:0,kx:0,kz:0,sunk:0,fest:false,soft:0,hoch:0});
    if(o.park){o.p=n[0]*k;o.r=n[1]*k;o.root.position.set(x,y,z);o.root.rotation.set(o.r,w,o.p,'YZX');o.root.updateMatrixWorld(true)}else{o.gy=y;o.fy=o.fp=o.fr=0;o.pitch=n[0]*k;o.roll=n[1]*k;place(o)}}
  const j=V.indexOf(kp.auf),alt=W.huck;if(j>=0)W.huck=j;else if(alt!==undefined)delete W.huck}
/* Sitzt b oben auf dem Tieflader a (oder umgekehrt)? Dann stoßen die beiden nicht zusammen */
const tiefPaar=(a,b)=>{if(a.traeg||b.traeg)return true;for(const [T,o] of [[a,b],[b,a]])if((T===kp||T.i===3&&T.park)&&tiefDa(T)&&o.y>T.y+.9*T.g&&Math.hypot(o.x-T.x,o.z-T.z)<2.5*T.g)return true;return false};
/* Schwimmbagger: liegt auf dem Wasser statt auf dem Grund */
const schwimmH=(v,x,z,y)=>v.m&&v.m.schwimmt?Math.max(y,wlAt(x,z)-.5):y;
/* Teleskoparm: wie weit er ausfährt, steckt schon im Winkel vom Arm. So stimmt es auch bei Mitspielern */
function teleAus(){const a=smooth(.1,.7,rlLa.rotation.z)*2.7;rlSch.position.x=3.55+a;const I=rl.m.innen;if(I)I.position.x=a}
/* Grader: trägt ab, was über der Schneide steht, füllt damit die Löcher in der Spur und legt den Rest als Wall an die rechte Seite. Dahinter ist ein fester Feldweg */
let grRest=[0,[0,0,0]];
function graderSchild(by,dt){const g=dz.g,b=2.15*g,[fx,fz]=fwd(dz.yaw),rx=-fz,rz=fx,spur=new Set();let mv=0;const [,A]=grRest;
  for(let s=-b;s<=b;s+=.2)for(const a of [.6,.8,1,1.2]){const k=cell(dz.x+fx*(a+s*.16)*g+rx*s,dz.z+fz*(a+s*.16)*g+rz*s);if(k<0||spur.has(k))continue;spur.add(k);const q=cut(k,by,bio[k]===3&&loose[k]<.02?.01:.16);if(q>0){mv+=q;grRest[0]+=q;for(let i=0;i<3;i++)A[i]+=(CM[i]-A[i])*Math.min(1,q/grRest[0])}}
  for(let s=-b;s<=b;s+=.2)for(const a of [.1,-.15,-.4]){const k=cell(dz.x+fx*(a+s*.16)*g+rx*s,dz.z+fz*(a+s*.16)*g+rz*s);if(k<0||road[k]||fix[k])continue;const d=Math.min(by-h[k],.05,grRest[0]/(C*C));if(d>.004){put(k,d,A[0],A[1],A[2]);grRest[0]-=d*C*C}
    if(map===4||softK(k)>.45)continue;if(comp[k]<.76){comp[k]=.76;mob[k]=0;wake(k)}if(wild[k]>0){wild[k]=0;wake(k)}}
  if(grRest[0]>.02&&dz.v>.1){const m=Math.min(grRest[0],Math.max(.03,grRest[0]*dt*5));let n=0;const ks=[];for(const w of [.5,.8,1.1,1.4])for(const a of [-.6,-.3,0]){const k=cell(dz.x+fx*a*g+rx*(b+w),dz.z+fz*a*g+rz*(b+w));if(k>=0&&!fix[k]&&!road[k]&&!ks.includes(k))ks.push(k)}n=ks.length;if(n){for(const k of ks){put(k,m/n/(C*C),A[0],A[1],A[2]);mob[k]=6}grRest[0]-=m}else grRest[0]=0;
    if(Math.random()<dt*12)clump(dz.x+rx*b,dz.gy+.5,dz.z+rz*b,rx*1.5+fx*dz.v*.4,1,rz*1.5+fz*dz.v*.4,0,.07+Math.random()*.1,A[0],A[1],A[2])}
  if(grRest[0]>3)grRest[0]=3;return mv}
