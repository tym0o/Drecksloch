/* ---------- Maschinen ---------- */
function makeTracks(L,r,w,gap,parent){ // Laufwerk mit echten Kettengliedern
  const per=2*L+2*Math.PI*r,n=Math.round(per/.3),im=new THREE.InstancedMesh(new THREE.BoxGeometry(.25,.09,w),M.dkI,n*2);im.castShadow=im.receiveShadow=true;parent.add(im);im.frustumCulled=false;
  for(const s of [-1,1]){const pts=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI;pts.push([L/2+Math.cos(a)*(r-.1),r+Math.sin(a)*(r-.1)])}for(let i=0;i<=8;i++){const a=Math.PI/2+i/8*Math.PI;pts.push([-L/2+Math.cos(a)*(r-.1),r+Math.sin(a)*(r-.1)])}
    ext(pts,w*.6,M.st,parent,0,0,s*gap/2,.02);for(const x of [-L/2,-L/4,0,L/4,L/2]){const R2=Math.abs(x)===L/2?r*.62:r*.42;cyl(R2,w*.78,M.dk,parent,x,Math.abs(x)===L/2?r:r*.6,s*gap/2);cyl(R2*.5,w*.86,M.y,parent,x,Math.abs(x)===L/2?r:r*.6,s*gap/2)}}
  return (a,b)=>{let q=0;for(const [s,o] of [[-1,a],[1,b]])for(let i=0;i<n;i++){let d=((i*per/n-o)%per+per)%per,x,y,t;
    if(d<L){x=-L/2+d;y=0;t=0}else if(d<L+Math.PI*r){t=(d-L)/r;x=L/2+Math.sin(t)*r;y=r-Math.cos(t)*r}else if(d<2*L+Math.PI*r){x=L/2-(d-L-Math.PI*r);y=2*r;t=Math.PI}else{const e=(d-2*L-Math.PI*r)/r;t=Math.PI+e;x=-L/2-Math.sin(e)*r;y=r+Math.cos(e)*r}
    O.position.set(x,y,s*gap/2);O.rotation.set(0,0,t);O.scale.setScalar(1);O.updateMatrix();im.setMatrixAt(q++,O.matrix)}im.instanceMatrix.needsUpdate=true}}
const pistons=[],v1=new THREE.Vector3(),v2=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
function piston(a,pa,b,pb,r=.1){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,12),M.y),i=new THREE.Mesh(new THREE.CylinderGeometry(r*.55,r*.55,1,10),M.ch);o.castShadow=i.castShadow=true;scene.add(o,i);o.von=i.von=a;pistons.push(()=>{v1.fromArray(pa).applyMatrix4(a.matrixWorld);v2.fromArray(pb).applyMatrix4(b.matrixWorld);const l=v1.distanceTo(v2);i.position.copy(v1).add(v2).multiplyScalar(.5);i.scale.y=l;o.position.copy(v1).lerp(v2,.31);o.scale.y=l*.6;v2.sub(v1).normalize();i.quaternion.setFromUnitVectors(UP,v2);o.quaternion.copy(i.quaternion)})}

/* Kleinteile */
const spiegel=(p,x,y,z)=>{cyl(.02,.45,M.dk,p,x,y-.15,z,'y',6);box(.06,.36,.22,M.dk,p,x,y+.16,z)};
const griff=(p,x0,x1,y,z)=>{for(const x of [x0,x1])cyl(.025,.5,M.dk,p,x,y-.25,z,'y',6);cyl(.025,Math.abs(x1-x0),M.dk,p,(x0+x1)/2,y,z,'x',6)};
const schlauch=(p,l,r=.035)=>p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(a=>new THREE.Vector3(...a))),18,r,6),M.dk));
function stollen(g,r,b){const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.17,.1,b),M.dkI,18);for(let i=0;i<18;i++){const a=i/18*6.283;O.position.set(Math.cos(a)*r*.98,Math.sin(a)*r*.98,0);O.rotation.set(0,0,a+1.57);O.scale.setScalar(1);O.updateMatrix();im.setMatrixAt(i,O.matrix)}O.rotation.set(0,0,0);g.add(im);for(let i=0;i<6;i++){const a=i*1.047;cyl(.035,b+.1,M.st,g,Math.cos(a)*r*.34,Math.sin(a)*r*.34,0,'z',6)}}

/* Bagger */
const L1=4.7,L2=3.2,LB=1.45;
const ex={root:new THREE.Group(),mx:[0,0,0],x:0,z:-20.3,y:0,yaw:.15,pitch:0,roll:0,v:0,w:0,tl:0,tr:0,slew:0,sv:0,r:5,y2:3,phi:-3,load:0,p:-1,wait:0,act:'',rad:2.6};
ex.spin=makeTracks(3.1,.48,.75,2.7,ex.root);
box(2.6,.4,2.1,M.dk,ex.root,0,.7,0);cyl(.95,.35,M.st,ex.root,0,1,0,'y');
const up=new THREE.Group();up.position.y=1.15;ex.root.add(up);
box(4,.3,2.7,M.dk,up,-.5,.15,0);
ext([[-2.75,.25],[-2.55,0],[-.5,0],[-.5,1.35],[-2.35,1.35],[-2.75,1]],2.75,M.y,up,0,.25,0,.1);
box(1.9,1,.85,M.y,up,.4,.8,.9);for(let i=0;i<5;i++)box(.05,.5,.7,M.dk,up,-2.3+i*.3,1.63-.2,0);for(let i=0;i<4;i++)box(1.1,.06,.06,M.dk,up,-1.5,.65+i*.17,1.38);
cyl(.08,.8,M.dk,up,-1.5,1.95,.8,'y');box(2.4,.2,.05,M.dk,up,-1.5,.4,-1.38);
ext([[-.75,0],[.95,0],[1.05,.9],[.72,1.85],[-.7,1.85]],1.12,M.y,up,.45,.3,-.8,.06);
ext([[-.55,.75],[.96,.75],[.99,.92],[.68,1.7],[-.55,1.7]],1.16,M.gl,up,.45,.3,-.8,.02);
ext([[.965,1.0],[1.085,1.0],[.814,1.78],[.694,1.78]],.98,M.gl,up,.45,.3,-.8,.02);
box(1.6,.1,1.2,M.dk,up,.4,2.2,-.8);const beacon=cyl(.11,.2,new THREE.MeshStandardMaterial({color:0xff7a00,emissive:0xff6a00,emissiveIntensity:1}),up,-.1,2.35,-.8,'y');
for(const z of [-1.1,-.5])box(.14,.18,.26,M.wh,up,1.15,2.15,z);
spiegel(up,1.2,1.75,-1.5);spiegel(up,1.1,1.75,1.4);griff(up,-.35,1.2,1.75,1.28);for(let i=0;i<6;i++)box(.04,.28,.34,i%2?M.wh:M.rd,up,-2.84,.55,-.95+i*.38);box(.03,.7,.03,M.dk,up,1.46,1.6,-.7).rotation.z=.2;cyl(.22,.5,M.st,up,-.15,1.45,.9,'x');for(const z of [-.6,.6])cyl(.2,.06,M.dk,up,-1.9,1.64,z,'y');
const boom=new THREE.Group();boom.position.set(1.15,.85,.12);up.add(boom);
for(const z of [-.32,.32])ext([[-1,-.6],[.35,-.6],[.25,.2],[-.2,.2]],.12,M.dk,boom,0,0,z);
const bm=new THREE.Group();boom.add(bm);ext([[-.28,-.22],[2.1,.5],[4.55,-.2],[4.85,0],[4.7,.28],[2.45,1.2],[1.9,1.2],[-.25,.28]],.46,M.y,bm);box(1.4,.2,.48,M.dk,bm,3.4,.42,0).rotation.z=-.36;
for(const z of [-.27,-.2,.27])schlauch(bm,[[.1,.4,z],[1.2,.95,z],[2.2,1.3,z],[3.6,.75,z],[4.4,.42,z],[4.75,.05,z*.8]]);
const stick=new THREE.Group();stick.position.x=L1;bm.add(stick);ext([[-.95,.08],[-.9,.34],[.1,.44],[3.15,.17],[3.3,0],[3.15,-.16],[.1,-.26]],.38,M.y,stick);cyl(.13,.62,M.st,stick,0,0,0);cyl(.11,.55,M.st,stick,L2,0,0);
const bucket=new THREE.Group();stick.add(bucket);bucket.position.x=L2;
const bk=new THREE.Group(),bkT=new THREE.Group(),bkP=new THREE.Group();bucket.add(bk);bk.add(bkT,bkP); // bkT Tieflöffel, bkP Planierlöffel
const BP=[[-.08,.02],[-.12,.5],[.12,.86],[.55,1],[1.02,.82],[1.3,.42],[LB,0]];
ext([...BP,...[[1.2,.36],[.97,.73],[.54,.9],[.18,.78],[0,.48],[.02,.02]]],1.7,M.st,bkT,0,0,0,.01);
for(const z of [-.83,.83])ext([...BP.slice(0,-1),[1.36,.1],[.02,.02]],.07,M.dk,bkT,0,0,z,.01);
for(let i=0;i<5;i++)ext([[1.28,.18],[1.34,.22],[1.66,-.12]],.16,M.ch,bkT,0,0,-.7+i*.35,.01);
for(const z of [-.3,.3])ext([[-.2,-.12],[.15,-.12],[.15,.1],[-.05,.62],[-.22,.5]],.08,M.dk,bkT,0,0,z,.01);
/* Planierlöffel: breit, flach, glatte Schneide. Darüber der Tiltrotator mit Drehkranz und zwei Zylindern */
ext([[.12,.3],[.16,.56],[.5,.74],[1,.6],[1.32,.22],[LB,0],[1.26,.16],[.95,.5],[.5,.63],[.25,.5],[.2,.3]],2.5,M.st,bkP,0,0,0,.01);for(const z of [-1.23,1.23])ext([[.12,.3],[.16,.56],[.5,.74],[1,.6],[1.32,.22],[LB,0],[.4,.12]],.06,M.dk,bkP,0,0,z,.01);
ext([[1.22,.24],[1.28,.26],[LB+.03,-.02],[LB-.04,-.02]],2.52,M.ch,bkP,0,0,0,.01);box(.34,.2,.62,M.dk,bkP,.16,.24,0);cyl(.27,.16,M.st,bkP,.06,.16,0,'y',24);
box(.36,.26,.36,M.y,bucket,0,.06,0).userData.tilt=true;for(const z of [-.27,.27])cyl(.06,.4,M.ch,bkP,.02,.2,z,'y',10);
const fill=new THREE.Mesh(new THREE.IcosahedronGeometry(1,7),M.dirt.clone());{const p=fill.geometry.attributes.position;for(let i=0;i<p.count;i++){const q=.8+.16*noise(p.getX(i)*3+5,p.getY(i)*3+p.getZ(i)*4)+.2*noise(p.getX(i)*8+p.getY(i)*5+30,p.getZ(i)*8+30);p.setXYZ(i,p.getX(i)*q,p.getY(i)*q,p.getZ(i)*q)}fill.geometry.computeVertexNormals()}bk.add(fill);
shade(ex.root);scene.add(ex.root);
for(const z of [-.36,.6])piston(up,[1.5,.25,z],bm,[2.2,.75,z-.12],.11);
piston(bm,[2.2,1.35,0],stick,[-.82,.22,0],.11);piston(stick,[.3,.6,0],bucket,[-.12,.62,0],.09);

/* Raupe */
const dz={root:new THREE.Group(),x:-9,z:-17,y:0,yaw:-.7,pitch:0,roll:0,v:0,w:0,tl:0,tr:0,blade:.7,sl:0,push:0,rad:2.6};
dz.spin=makeTracks(2.9,.55,.7,2.3,dz.root);dz.lauf=[...dz.root.children];
ext([[-1.6,0],[1.7,0],[1.7,.95],[.3,1.15],[-1.6,1.1]],1.45,M.y,dz.root,0,.75,0,.08);for(let i=0;i<5;i++)box(.05,.09,1.1,M.dk,dz.root,1.72,1.05+i*.15,0);
ext([[-1.35,0],[.25,0],[.05,1.5],[-1.2,1.5]],1.4,M.gl,dz.root,0,1.85,0,.04);for(const x of [-1.25,.12])for(const z of [-.68,.68])box(.12,1.5,.12,M.y,dz.root,x,2.6,z);box(1.75,.14,1.65,M.y,dz.root,-.57,3.42,0);cyl(.09,1,M.dk,dz.root,.95,2.3,.45,'y');
box(.5,.22,1.3,M.st,dz.root,-1.85,.95,0);for(const z of [-.45,0,.45])ext([[-.1,.4],[.1,.4],[.08,-.35],[.28,-.6],[.02,-.52],[-.1,-.3]],.12,M.st,dz.root,-2.15,.75,z,.015);for(const z of [-.5,.5])for(const x of [.36,-1.48])box(.1,.16,.26,M.wh,dz.root,x,3.3,z);griff(dz.root,.4,1.5,2.3,-.68);spiegel(dz.root,.2,2.9,-.95);spiegel(dz.root,.2,2.9,.95);cyl(.17,.4,M.dk,dz.root,.6,2.1,-.35,'y');for(const z of [-.77,.77])for(let i=0;i<4;i++)box(.6,.05,.04,M.dk,dz.root,.95,1.05+i*.16,z);
const arm=new THREE.Group();arm.position.set(0,.6,0);dz.root.add(arm);for(const z of [-1.62,1.62])box(2.9,.26,.2,M.y,arm,1.3,0,z);
ext([[.1,-.6],[-.05,-.3],[-.1,.1],[.02,.55],[.14,.78],[.02,.8],[-.14,.55],[-.26,.1],[-.2,-.35],[0,-.62]],3.9,M.y,arm,2.95,.05,0,.02);box(.1,.16,3.9,M.ch,arm,3.04,-.56,0);
shade(dz.root);scene.add(dz.root);for(const z of [-.5,.5])piston(dz.root,[1.5,1.4,z],arm,[2.75,.25,z],.08);

/* Crossbike */
const bi={root:new THREE.Group(),x:-16,z:8,y:0,yaw:0,pitch:0,roll:0,v:0,vy:0,air:0,rot:0,gp:0,st:0,rad:1,wh:0,dead:0};
const bb=new THREE.Group();bi.root.add(bb);
const wheels=[-.72,.72].map(x=>{const g=new THREE.Group();g.position.set(x,.38,0);bb.add(g);const t=new THREE.Mesh(new THREE.TorusGeometry(.3,.09,8,22),M.dk);g.add(t);cyl(.07,.2,M.ch,g,0,0,0);for(let i=0;i<14;i++){const a=i/14*6.283,b=box(.07,.05,.2,M.dk,g,Math.cos(a)*.385,Math.sin(a)*.385,0);b.rotation.z=a+1.57}for(let i=0;i<5;i++)box(.56,.015,.015,M.ch,g,0,0,0).rotation.z=i*.628;return g});
box(.5,.34,.26,M.st,bb,0,.5,0);ext([[-.35,.8],[.3,.72],[.45,.95],[.2,1.08],[-.1,.96],[-.85,1.08],[-.8,.98]],.24,M.or,bb);box(.6,.08,.2,M.dk,bb,-.35,1.06,0);ext([[.45,.82],[1.05,.86],[.5,.95]],.16,M.wh,bb);
for(const z of [-.12,.12]){const f=box(.06,.8,.06,M.ch,bb,.6,.74,z);f.rotation.z=.3}for(const z of [-.1,.1])box(.75,.07,.05,M.st,bb,-.36,.42,z);box(.06,.06,.75,M.dk,bb,.46,1.18,0);const ep=cyl(.06,.6,M.ch,bb,-.45,.78,.17,'x');ep.rotation.z=1.75;
const rider=new THREE.Group();bb.add(rider);ext([[-.3,1.08],[-.05,1.05],[.18,1.6],[.02,1.72],[-.2,1.62]],.36,M.bl,rider,0,0,0,.06);{const hd=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),M.wh);hd.position.set(.18,1.88,0);hd.scale.set(1.1,1,.95);rider.add(hd);box(.1,.12,.28,M.gl,rider,.34,1.89,0);box(.2,.04,.26,M.or,rider,.38,2.02,0)}
const limb=(a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=new THREE.Mesh(new THREE.CapsuleGeometry(r,A.distanceTo(B),4,8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(UP,B.sub(A).normalize());rider.add(o)};
for(const s of [-1,1]){limb([.08,1.6,s*.2],[.18,1.32,s*.36],.06,M.bl);limb([.18,1.32,s*.36],[.45,1.2,s*.32],.055,M.wh);limb([-.2,1.12,s*.14],[.22,.95,s*.24],.085,M.wh);limb([.22,.95,s*.24],[-.02,.5,s*.2],.07,M.dk)}
shade(bi.root);scene.add(bi.root);

/* Laster: Fahrerhaus mit Frontscheibe, Seitenscheiben, Spiegeln, Kühlergrill, Scheinwerfern; Ladefläche mit Reling, Leiter, Rücklichtern */
function lasterDetail(t){const gl=mat(0x15232d,{roughness:.08,metalness:.65,envMapIntensity:1.2}),lampe=mat(0xfff3c4,{roughness:.3,emissive:0xffe9a0,emissiveIntensity:.5}),rueck=mat(0xc2201a,{roughness:.4,emissive:0x601010,emissiveIntensity:.5}),orange=mat(0xff9a1a,{roughness:.4,emissive:0x8a4a00,emissiveIntensity:.4}),dk=M.dk,ch=M.ch;
  // Frontscheibe (geneigt wie das Fahrerhaus), Wischer, Sonnenblende
  const ws=box(.06,.92,2.2,gl,t,4.13,2.68,0);ws.rotation.z=.31;for(const z of [-.55,.55]){const w=box(.03,.7,.04,dk,t,4.18,2.5,z);w.rotation.z=.31+.9}box(.08,.9,.08,dk,t,4.1,2.68,-1.14).rotation.z=.31;box(.08,.9,.08,dk,t,4.1,2.68,1.14).rotation.z=.31;box(.5,.07,2.5,M.rd,t,3.92,3.3,0).rotation.z=.1;
  // Seitenscheiben, Türnähte, Griffe, Trittbretter
  for(const s of [-1,1]){box(1.15,.78,.06,gl,t,3.22,2.65,s*1.36);box(1.25,.06,.08,dk,t,3.22,2.2,s*1.36);box(.04,2.0,.08,dk,t,2.4,2.1,s*1.36);box(.04,2.0,.08,dk,t,4.0,2.1,s*1.36);box(.04,.04,.08,dk,t,3.2,2.25,s*1.36);box(.22,.06,.1,ch,t,2.75,2.05,s*1.38);box(.9,.1,.35,dk,t,3.1,.95,s*1.42);box(.9,.1,.35,ch,t,3.1,1.45,s*1.4).visible=false;
    // Spiegel an Armen, dazu ein kleiner Weitwinkel
    cyl(.025,.45,dk,t,3.92,3.0,s*1.45,'z',6);cyl(.025,.4,dk,t,3.92,2.45,s*1.4,'z',6);box(.1,.55,.28,dk,t,3.95,2.95,s*1.72);box(.03,.48,.24,mat(0xaec4cf,{roughness:.05,metalness:.9}),t,4.0,2.95,s*1.72);box(.08,.22,.18,dk,t,3.95,2.35,s*1.62);
    // Scheinwerfer, Blinker, Nebellampen
    box(.1,.28,.45,lampe,t,4.25,1.55,s*.95);box(.06,.14,.2,orange,t,4.24,1.55,s*1.17);box(.08,.14,.22,lampe,t,4.3,.95,s*.9);
    // Rücklichter, Reflektoren, Schmutzfänger
    box(.1,.3,.22,rueck,t,-3.97,1.6,s*1.36);box(.08,.08,.22,orange,t,-3.97,1.95,s*1.36);box(.05,.5,.7,dk,t,-3.35,.62,s*1.1);box(.05,.5,.7,dk,t,1.9,.62,s*1.1)}
  // Kühlergrill mit Streben, Stoßstange, Kennzeichen, Emblem, Dachlampen, Hörner
  box(.07,.55,1.55,dk,t,4.23,1.5,0);for(let i=0;i<7;i++)box(.04,.5,.05,ch,t,4.27,1.5,-.6+i*.2);box(.07,.1,1.6,ch,t,4.27,1.8,0);box(.3,.36,2.7,dk,t,4.3,1.0,0);box(.04,.2,.55,M.wh,t,4.47,.95,0);box(.04,.16,.4,M.y,t,4.26,1.82,0);
  for(let i=0;i<4;i++)box(.18,.14,.22,orange,t,3.75,3.38,-.6+i*.4);cyl(.05,.45,ch,t,3.4,3.45,-.8,'y',8);cyl(.05,.45,ch,t,3.4,3.45,.8,'y',8);
  // Auspuff und Lufteinlass hinter dem Fahrerhaus, Tank und Werkzeugkasten
  for(const z of [-1.0,1.0])cyl(.07,1.5,ch,t,1.8,2.9,z,'y',8);cyl(.1,.16,dk,t,1.8,3.7,1.0,'y',8);cyl(.1,.16,dk,t,1.8,3.7,-1.0,'y',8);box(.3,.3,.3,dk,t,1.8,2.3,0).visible=false;
  cyl(.32,1.3,mat(0x9aa3a8,{roughness:.4,metalness:.5}),t,.7,.9,1.2,'x',14);box(1.0,.42,.42,dk,t,.6,.85,-1.15);cyl(.2,.8,dk,t,-.6,.8,1.15,'x',10);
  // Ladefläche: Reling, Verriegelungen, Reflexstreifen, Leiter, Heckklappe
  for(const s of [-1,1]){box(5.6,.1,.22,ch,t,-1.1,2.68,s*1.5);for(let i=0;i<5;i++)box(.14,.16,.1,dk,t,-3.2+i*1.3,2.2,s*1.58);for(let i=0;i<14;i++)box(.28,.12,.02,i%2?M.rd:M.wh,t,-3.6+i*.4,1.5,s*1.6)}
  box(.1,1.2,2.9,M.wh,t,-3.95,2.0,0).visible=false;for(const z of [-.6,.6])box(.12,.12,.4,ch,t,-3.97,2.1,z);box(.06,.2,.6,M.wh,t,-4.0,1.0,0);
  for(const z of [-.3,.3])box(.06,1.9,.06,ch,t,-3.3,2.0,1.62).position.z=1.62+z*.0;
  box(.06,2.0,.06,ch,t,-3.0,2.0,1.68);box(.06,2.0,.06,ch,t,-2.55,2.0,1.68);for(let i=0;i<6;i++)box(.5,.04,.04,ch,t,-2.77,1.2+i*.3,1.68);
  box(.06,1.1,3.1,dk,t,1.78,2.2,0).visible=false;for(const z of [-1.2,-.4,.4,1.2])box(.06,.1,.06,ch,t,1.8,3.0,z)}
/* Laster */
const truck={g:1,root:new THREE.Group(),mx:[0,0,0],y:0,yaw:0,x:3.5,z:-27.6,v:0,load:0,cap:10,stay:true,wh:[]};
{const t=truck.root;box(8,.3,1.1,M.dk,t,0,.95,0);for(const x of [2.8,-1.3,-2.7])for(const z of [-1.1,1.1]){const g=new THREE.Group();g.position.set(x,.58,z);t.add(g);stollen(g,.58,.5);cyl(.58,.5,M.dk,g,0,0,0);cyl(.3,.54,M.wh,g,0,0,0,'z',6);truck.wh.push(g)}
 ext([[1.95,0],[4.15,0],[4.2,1.1],[3.85,2.2],[1.95,2.2]],2.5,M.rd,t,0,1,0,.08);ext([[3.95,1.15],[4.24,1.15],[3.92,2],[3.7,2]],2.1,M.gl,t,0,1,0,.02);ext([[2.6,1.1],[3.9,1.1],[3.6,1.95],[2.6,1.95]],2.54,M.gl,t,0,1,0,.02);
 box(5.6,.2,2.9,M.wh,t,-1.1,1.3,0);for(const z of [-1.5,1.5]){box(5.6,1.3,.14,M.wh,t,-1.1,2,z);for(let i=0;i<6;i++)box(.12,1.3,.24,M.wh,t,-3.6+i,2,z)}box(.14,1.5,3,M.wh,t,1.7,2.1,0);box(.14,1.2,3,M.wh,t,-3.85,1.95,0);lasterDetail(t)}
truck.fill=fill.clone();truck.fill.material=fill.material.clone();truck.root.add(truck.fill);kanten(truck.root);shade(truck.root);scene.add(truck.root);

/* Kipper */
const kp={root:new THREE.Group(),x:16,z:-34.5,y:0,yaw:0,pitch:0,roll:0,v:0,w:0,tl:0,tr:0,rad:2.9,load:0,cap:12,mx:[1,0,0],tilt:0,stuck:0,wh:[],sink:.8,bog:.97,yard:true},bed=new THREE.Group();
{const t=kp.root;box(7.6,.35,1.2,M.dk,t,0,1.05,0);for(const x of [2.5,-1.2,-2.75])for(const z of [-1.2,1.2]){const g=new THREE.Group();g.position.set(x,.7,z);t.add(g);stollen(g,.7,.6);cyl(.7,.6,M.dk,g,0,0,0);cyl(.36,.64,M.y,g,0,0,0,'z',6);kp.wh.push(g)}
 ext([[1.9,0],[4.1,0],[4.35,.5],[4.2,1.2],[3.6,2.3],[1.9,2.3]],2.5,M.y,t,0,1.1,0,.08);ext([[4.0,1.25],[4.24,1.25],[3.72,2.15],[3.5,2.15]],2.1,M.gl,t,0,1.1,0,.02);ext([[2.5,1.2],[3.85,1.2],[3.45,2.05],[2.5,2.05]],2.54,M.gl,t,0,1.1,0,.02);box(.2,.5,2.5,M.dk,t,4.3,1.2,0);for(const z of [-.9,.9])box(.1,.22,.4,M.wh,t,4.37,1.65,z);cyl(.09,1.5,M.dk,t,1.75,3,1.1,'y');for(const z of [-1.5,1.5]){spiegel(t,4,2.75,z);box(.05,.55,.6,M.dk,t,-3.65,.75,z*.8);box(.08,.14,.4,M.rd,t,-3.85,1.15,z*.75);box(1.5,.09,.35,M.dk,t,2.5,1.62,z*.9)}cyl(.34,1.2,M.ch,t,.75,.9,-.95,'x');cyl(.28,.9,M.dk,t,.7,.9,.95,'x');for(let i=0;i<3;i++)box(.5,.05,.2,M.st,t,3.75,.6+i*.3,-1.35);cyl(.11,.18,M.or,t,2.6,3.55,-.7,'y');for(const z of [-.5,.5])box(.04,.5,.04,M.dk,t,4.02,2.7,z).rotation.z=.5;
 bed.position.set(-3.5,1.4,0);t.add(bed);box(5.5,.2,2.9,M.dk,bed,2.4,.05,0);for(const z of [-1.5,1.5]){box(5.5,1.35,.14,M.dk,bed,2.4,.75,z);for(let i=0;i<6;i++)box(.12,1.35,.24,M.st,bed,-.1+i,.75,z)}box(.14,1.6,3,M.dk,bed,5.15,.85,0);box(1,.12,2.9,M.dk,bed,5.6,1.65,0);
 kp.fill=fill.clone();kp.fill.material=fill.material.clone();bed.add(kp.fill);shade(t);scene.add(t);t.updateMatrixWorld(true);piston(t,[.9,1.15,0],bed,[4.2,.1,0],.12)}

/* Walze und Teermaschine in einem */
const wz={root:new THREE.Group(),x:12,z:-31,y:0,yaw:0,pitch:0,roll:0,v:0,w:0,tl:0,tr:0,rad:2.2,dist:0,need:0,cp:0,sink:.7,bog:.85,yard:true},drums=[];
{const t=wz.root;for(const x of [1.75,-1.75]){const g=new THREE.Group();g.position.set(x,.8,0);t.add(g);cyl(.8,2.3,M.st,g,0,0,0,'z',32);cyl(.45,2.34,M.dk,g,0,0,0);for(let i=0;i<4;i++)box(.5,.08,2.36,M.y,g,0,0,0).rotation.z=i*.785;drums.push(g);for(const z of [-1.28,1.28])box(1.3,.22,.12,M.y,t,x*.82,.95,z)}
 ext([[-2.5,0],[2.5,0],[2.5,.45],[1.1,.75],[-2.5,.75]],2.1,M.y,t,0,1.45,0,.08);box(.5,.5,.5,M.dk,t,-.5,2.4,0);box(.12,.6,.5,M.dk,t,-.75,2.75,0);box(.3,.5,.7,M.dk,t,.45,2.4,0);for(const x of [-1.2,.9])for(const z of [-.95,.95])box(.09,1.9,.09,M.dk,t,x,3.1,z);box(2.6,.12,2.2,M.y,t,-.15,4.1,0);box(.3,.35,2.5,M.dk,t,-2.75,1.25,0);for(const z of [-.75,.75]){box(.08,.18,.26,M.wh,t,2.56,1.85,z);box(.08,.14,.26,M.rd,t,-2.56,1.85,z);griff(t,1.2,2.3,2.75,z*1.25)}for(const z of [-1.2,1.2])spiegel(t,1,3.3,z);cyl(.2,.04,M.dk,t,.3,2.85,0,'x').rotation.z=1.1;shade(t);scene.add(t)}

/* Wer hat gerade eine Ladeflaeche ueber x,z? */
const fwd=a=>[Math.cos(a),-Math.sin(a)],BO={a:0,b:0};
function bedOf(x,z,g=0){for(const t of [truck,kp,...PARK]){if(t.park&&!t.cap||t!==truck&&t.m&&(t.m.art==='mischer'||t.auf))continue;if(t===truck?!t.stay:(t===kp&&!!W.fuhre||Math.abs(t.v)>.8||t.tilt>.08))continue;const [fx,fz]=fwd(t.yaw),dx=x-t.x,dz=z-t.z,a=dx*fx+dz*fz+1.1*t.g,b=dx*-fz+dz*fx;if(Math.abs(a)<2.7*t.g+g&&Math.abs(b)<1.6*t.g+g){BO.a=a;BO.b=b;return t}}return null}
const overTruck=(x,z)=>bedOf(x,z,.3);
const surf=(x,z)=>{const b=bedOf(x,z,.3);if(b)return b.y+2.8*b.g;const r=brSurf(x,z);return r!==null?Math.max(r,hAt(x,z)):hAt(x,z)}; // brSurf: Steinbrecher, aus brecher.js

/* Ladungen sind keine glatten Huegel, obendrauf liegen Brocken */
function lumps(f,n,sx,sy,sz,r){const m=f.material.clone();m.flatShading=true;m.color=f.material.color;const im=new THREE.InstancedMesh(brocken(0),m,n);
  for(let i=0;i<n;i++){const a=hash(i,n)*6.283,q=Math.sqrt(hash(i,n+1))*.86,s=r*(.6+hash(i,n+2)*.8);O.position.set(Math.cos(a)*q,Math.sqrt(1-q*q)*.9,Math.sin(a)*q);O.rotation.set(i,i*2,0);O.scale.set(s/sx,s/sy,s/sz);O.updateMatrix();im.setMatrixAt(i,O.matrix)}O.rotation.set(0,0,0);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;f.add(im)}
for(const o of [ex,dz,bi,truck,kp,wz])kanten(o.root);
bkP.visible=false;lumps(fill,16,.55,.45,.75,.17);lumps(truck.fill,42,2.65,.8,1.36,.24);lumps(kp.fill,42,2.6,.8,1.36,.24);
