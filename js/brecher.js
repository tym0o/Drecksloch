/* ---------- Steine und Steinbrecher ----------
   Auf jeder Karte liegen Steine herum. Sie rollen, stoßen aneinander und lassen sich nur als Ganzes aufheben (Bagger, Radlader). Mit einem Stein im Löffel gräbt nichts.
   Der rote Brecher am Bauhof macht Kies daraus. Gespeichert wird nur [x, z, Größe in m³] in W.steine und der Platz des Brechers in W.brPos=[x, z, Richtung].
   Im Mehrspieler rechnet der Gastgeber alle Steine, Gäste bekommen Ort und Zustand */
const STN=(isTouch?100:180),FREI=1,DRAUF=2,DRIN=3,steine=[]; // st: 0 weg, FREI liegt oder rollt, DRAUF auf einer Maschine (von), DRIN im Brecher
const stIM=new THREE.InstancedMesh(gestein(isTouch?2:3,11),mat(0xffffff,{roughness:.95,map:null}),STN),stO=new THREE.Object3D(),stM=new THREE.Matrix4(),stQ=new THREE.Quaternion(),stA=new THREE.Vector3(),stL=new THREE.Vector3(),stF=new THREE.Color();
stIM.castShadow=stIM.receiveShadow=true;stIM.frustumCulled=false;scene.add(stIM);
for(let i=0;i<STN;i++){stIM.setColorAt(i,stF.setHex(0x888888));steine.push({i,st:0,von:0,x:0,y:0,z:0,a:0,b:0,c:0,v:0,r:0,q:new THREE.Quaternion(),lq:new THREE.Quaternion(),w:new THREE.Vector3(),off:0,l:new THREE.Vector3(),ruh:0,gA:0,zu:0,v0:0,f:[.9+hash(i,4)*.35,.72+hash(i,5)*.25,.85+hash(i,6)*.3]})}
const radVon=v=>Math.cbrt(v*.239)*1.12;
let stW=null,felsN=0,stNetz=0,stVoll=0;
const steinLast=o=>{let s=0;const n=V.indexOf(o);for(const q of steine)if(q.st===DRAUF&&q.von===n)s+=q.v;return s};
function stein(x,y,z,v,a=0,b=0,c=0){let s=steine.find(q=>!q.st);if(!s){let bd=70;for(const q of steine)if(q.st===FREI&&!q.art){const d=Math.hypot(q.x-x,q.z-z);if(d>bd){bd=d;s=q}}}if(!s)return null;Object.assign(s,{st:FREI,art:0,x,y,z,a,b,c,v,v0:v,r:radVon(v),ruh:0,gA:-99,zu:0});s.q.setFromEuler(new THREE.Euler(hash(s.i,x)*6,hash(s.i,z)*6,0));return s}
const steinOben=(x,z)=>{let m=felsOben(x,z);for(const s of steine)if(s.st===FREI&&s.y+s.r*.8>m&&Math.hypot(s.x-x,s.z-z)<s.r+.5)m=s.y+s.r*.8;return m}; // damit der Löffel über Steinen schwebt
const steineListe=()=>stW===W?steine.filter(s=>s.st===FREI||s.st===DRAUF).map(s=>s.art?[+s.x.toFixed(2),+s.z.toFixed(2),+s.v.toFixed(2),s.art]:[+s.x.toFixed(2),+s.z.toFixed(2),+s.v.toFixed(2)]):W.steine;

/* Der Platz ist auf jeder Karte flach: links neben dem Bauhof */
const BR={vol:0,mx:[1,0,0],aus:0,lauf:0,y:0},BR_OBEN=3.5,BR_HEIM=[-36,-20,0];
const brOk=p=>Array.isArray(p)&&p.length>2&&p.slice(0,3).every(Number.isFinite)&&inMap(p[0],p[1],-6);
const brLokal=(x,z)=>{const p=W.brPos;if(!p)return[999,999];const [fx,fz]=fwd(p[2]),dx=x-p[0],dz=z-p[1];return[dx*fx+dz*fz,dz*fx-dx*fz]};
const brWelt=(a,b)=>{const p=W.brPos,[fx,fz]=fwd(p[2]);return[p[0]+fx*a-fz*b,p[1]+fz*a+fx*b]};
const brTrichter=(a,b)=>a>-3.1&&a<-.3&&Math.abs(b)<1.6;
/* Oberkante, damit der Arm drüber bleibt. null, wenn dort kein Brecher steht */
function brSurf(x,z){if(!W.brPos)return null;const [a,b]=brLokal(x,z);return a>-3.4&&a<7.4&&Math.abs(b)<1.9?BR.y+(a<.2||a>2.4?BR_OBEN:3.2):null}
function brHoehe(){if(!W.brPos)return;let y=0;for(const [a,b] of [[-3,-1.2],[-3,1.2],[5,-1.2],[5,1.2]]){const [x,z]=brWelt(a,b);y+=hAt(x,z)/4}BR.y=y}

function steineNeu(){for(const s of steine)s.st=0;stW=W;felsN=0;BR.vol=BR.aus=BR.lauf=0;if(!NET.gast&&(!spHat('br')||spHalle('br')))W.brPos=null;else if(!brOk(W.brPos))W.brPos=NET.gast?null:dpHeim(DPARK[3]);brHoehe();if(NET.gast)return;
  if(Array.isArray(W.steine)){for(const q of W.steine)if(Array.isArray(q)&&q.length>2&&q.every(Number.isFinite)&&inMap(q[0],q[1],-2)){const v=clamp(q[2],.08,2),s=stein(q[0],rhAt(q[0],q[1])+radVon(v)*.8,q[1],v);if(s&&ERZ[q[3]])s.art=q[3]}return}
  const mal=(x,z,v)=>{const k=cell(x,z);if(map===10&&z>-10&&inStadt(x,z)||k<0||fix[k]||bio[k]===1||bio[k]===5||bio[k]===7||bio[k]===8||hAt(x,z)<wlAt(x,z)+.3||Math.hypot(hAt(x+1,z)-hAt(x-1,z),hAt(x,z+1)-hAt(x,z-1))>1.1)return false;return !!stein(x,rhAt(x,z)+radVon(v)*.8,z,v)}; // verstreuen mit hash(), damit rnd() gleich bleibt
  for(const [x,z,v] of [[-27,-15.5,.7],[-24.5,-17,.35],[-25,-13.5,1],[-29.5,-13.5,.5],[-21,-14.5,.25]])mal(x,z,v);
  const n=Math.min(isTouch?26:52,map===6||map===9?52:34);for(let i=0,c=5;i<n*8&&c<n;i++){const x=(hash(i,7.3+map)*2-1)*(H-18),z=YV+12+hash(i,13.1+map)*(Z1-YV-34);if(mal(x,z,.15+hash(i,3.7)**1.6*1.35))c++}}

/* ---- Modell: Trichter mit zwei Zahnwalzen, Motor, Förderband ---- */
const brG=new THREE.Group(),brWalz=[],brBand=new THREE.InstancedMesh(new THREE.BoxGeometry(.07,.05,1.1),M.st,14);
{const t=brG,r=mat(0xc8321c,{roughness:.42}),d=M.dk,s=M.st;brG.visible=false;
 box(8.4,.45,2.2,d,t,1.6,1.1,0);for(const x of [2.7,4])for(const z of [-1.2,1.2]){cyl(.62,.5,d,t,x,.62,z,'z',20);cyl(.3,.54,s,t,x,.62,z,'z',8)}
 for(const x of [-2.7,5.4])for(const z of [-1.4,1.4]){box(.24,1,.24,s,t,x,.6,z);box(.7,.08,.7,d,t,x,.06,z);cyl(.07,.7,M.ch,t,x,1.15,z,'y',10)}
 // Trichter: vier schräge Wände mit Rippen und Rand, unten offen für die Walzen
 for(const z of [-1,1]){const w=box(3,1.45,.12,r,t,-1.7,2.75,z*1.5);w.rotation.x=z*.26;box(3.3,.13,.2,r,t,-1.7,3.46,z*1.72);for(let i=0;i<4;i++)box(.1,1.2,.14,r,t,-2.9+i*.8,2.72,z*1.62).rotation.x=z*.26}
 box(.12,1.45,3.1,r,t,-3.1,2.75,0).rotation.z=.2;box(.12,1.45,3.1,r,t,-.32,2.75,0).rotation.z=-.16;for(const x of [-3.28,-.16])box(.2,.13,3.6,r,t,x,3.46,0);
 box(3,.9,2.5,r,t,-1.7,1.7,0);box(2.5,.05,2.3,M.dk,t,-1.7,2.16,0);
 for(const z of [-.52,.52]){const g=new THREE.Group();g.position.set(-1.7,2.4,z);t.add(g);BEWEGT.add(g);brWalz.push(g);cyl(.34,2.5,s,g,0,0,0,'x',16);for(let i=0;i<7;i++)for(let j=0;j<6;j++){const a=j*1.047+i*.4,o=box(.16,.2,.16,M.ch,g,-1.08+i*.36,Math.cos(a)*.4,Math.sin(a)*.4);o.rotation.x=a}} // Zahnwalzen
 cyl(.5,.2,d,t,-.02,2.2,-1.25,'x',20);cyl(.26,.24,r,t,0,2.2,-1.25,'x',12);
 // Motor, Auspuff, Schaltkasten, Leiter
 box(1.7,1.15,1.9,r,t,1.05,1.95,-.2);for(let i=0;i<5;i++)box(1.2,.06,.05,d,t,1.05,1.6+i*.16,-1.17);cyl(.09,1,d,t,1.5,2.95,-.8,'y');cyl(.1,.2,d,t,1.45,3.45,-.8,'y').rotation.z=.7;box(.6,.8,.3,s,t,.9,1.9,1);box(.12,.12,.04,AN.gruen,t,.75,2.1,1.16);box(.12,.12,.04,AN.rot,t,1,2.1,1.16);
 for(const z of [-.25,.25])cyl(.025,2,s,t,-3.6,1.5,z,'y',6);for(let i=0;i<6;i++)cyl(.02,.5,s,t,-3.6,.65+i*.33,0,'z',6);
 // Band mit Stützen und Zylinder
 const b=box(7,.22,1.15,d,t,4.2,2.75,0);b.rotation.z=.2;for(const z of [-.66,.66]){box(7,.24,.1,r,t,4.2,2.87,z).rotation.z=.2;cyl(.06,1.9,M.ch,t,5.2,2.1,z,'y').rotation.z=.25}for(const x of [.75,7.62])cyl(.17,1.2,s,t,x,2.75+(x-4.2)*.2027,0,'z',12);
 schrift(t,'KRÜMEL',1.5,.34,-1.7,1.72,1.28,0,'#ffffff');schrift(t,'KRÜMEL',1.5,.34,-1.7,1.72,-1.28,Math.PI,'#ffffff');const l=cyl(.1,.2,new THREE.MeshStandardMaterial({color:0xff7a00,emissive:0xff6a00,emissiveIntensity:.15}),t,-.16,3.65,1.6,'y');l.userData.einzeln=true;BR.lampe=l.material;
 shade(t);kanten(t);schilderRaus(t);brBand.castShadow=true;brBand.userData.einzeln=true;t.add(brBand);buendeln(t);scene.add(t)}

/* ---- Was gerade wo mitfährt ---- */
const stTrag=n=>n===0?bk:n===6?rlSch:bed;
/* Steine liegen lose drin: Schwerkraft, Wände, Reibung und Nachbarn, alles im System von Löffel, Schaufel oder Mulde (s.l Ort, s.w Tempo).
   raus: gekippt genug, die offene Seite hält nicht mehr. Wände schieben mit begrenztem Tempo, damit nichts springt */
const stG=new THREE.Vector3(),stN=new THREE.Vector3();
function stWand(s,x,y,z,t,dt,r){if(t<=0)return false;const w=s.w,m=Math.min(t,3.2*dt);s.l.x+=x*m;s.l.y+=y*m;s.l.z+=z*m;const vn=w.x*x+w.y*y+w.z*z;if(vn>=0)return true;if(vn<-1.6)klack(clamp(-vn*.08+s.v*.25,.05,.8),s.x,s.z);const e=vn<-1.6?1.18:1;w.x-=e*vn*x;w.y-=e*vn*y;w.z-=e*vn*z;
  const v=w.length(),b=Math.max(-vn*.5,.6*dt);if(v<=b){w.set(0,0,0);return true}w.multiplyScalar(1-b/v);stN.set(y*w.z-z*w.y,z*w.x-x*w.z,x*w.y-y*w.x);const l=stN.length();if(l>.03)s.lq.premultiply(stQ.setFromAxisAngle(stN.divideScalar(l),l/r*dt));return true}
function stLiegen(s,n,raus,dt){const g=V[n].g,r=s.r/g,k=r*.84,l=s.l,w=s.w;stTrag(n).getWorldQuaternion(stQ);stG.set(0,-(cheat.mond?4:13)/g,0).applyQuaternion(stQ.invert());w.addScaledVector(stG,dt).clampLength(0,7);l.addScaledVector(w,dt);
  if(n===0){const a=Math.max(.05,.64-k),b=Math.max(.05,.86-k-(ex.zf||0)*.3),dx=l.x-.62,dy=l.y-.05;stWand(s,0,0,-Math.sign(l.z),Math.abs(l.z)-Math.max(0,.8-k),dt,r);
    if(dy>0){const q=Math.hypot(dx/a,dy/b);if(q>1){const nx=dx/a/a,ny=dy/b/b,m=Math.hypot(nx,ny);stWand(s,-nx/m,-ny/m,0,Math.hypot(dx,dy)*(1-1/q),dt,r)}}else if(!raus)stWand(s,-Math.sign(dx),0,0,Math.abs(dx)-a-.1,dt,r);if(!raus)stWand(s,0,1,0,-.1-k*.4-l.y,dt,r)}
  else if(n===6){stWand(s,.4,.917,0,(.16-.437*l.x-l.y)*.917+k,dt,r);stWand(s,1,0,0,.3+k-l.x,dt,r);if(!raus)stWand(s,-1,0,0,l.x-Math.max(.32+k,1.5-k*.5),dt,r);if(!raus||l.x<1.4)stWand(s,0,0,-Math.sign(l.z),Math.abs(l.z)-Math.max(0,1.36-k),dt,r)}
  else{stWand(s,0,1,0,.17+(kp.m.boden||0)+clamp(kp.load/kp.cap,0,1)*.7+k-l.y,dt,r);stWand(s,-1,0,0,l.x-5.05+k,dt,r);if(!raus)stWand(s,1,0,0,k-.3-l.x,dt,r);stWand(s,0,0,-Math.sign(l.z),Math.abs(l.z)-Math.max(0,1.42-k),dt,r)}
  for(const q of steine){if(q===s||q.st!==DRAUF||q.von!==n)continue;const x=l.x-q.l.x,y=l.y-q.l.y,z=l.z-q.l.z,m=(s.r+q.r)/g*.84,d=Math.hypot(x,y,z);if(d>=m||d<1e-4)continue;stWand(s,x/d,y/d,z/d,(m-d)*q.v/(s.v+q.v),dt,r);stWand(q,-x/d,-y/d,-z/d,(m-d)*s.v/(s.v+q.v),dt,q.r/g)}}
function auf(s,n){const t=stTrag(n);s.st=DRAUF;s.von=n;t.updateWorldMatrix(true,false);s.l.set(s.x,s.y,s.z);t.worldToLocal(s.l);t.getWorldQuaternion(stQ);s.lq.copy(stQ.invert()).multiply(s.q);s.w.set(0,0,0);if(n===3)s.w.set(s.a,s.b,s.c).applyQuaternion(stQ).divideScalar(V[3].g);s.off=0;if(n===cur&&playing){klack(clamp(.3+s.v*.4,0,1),s.x,s.z,true);shake=Math.max(shake,.3)}changed=true}
function ab(s,a,b,c){s.st=FREI;s.a=a;s.b=b;s.c=c;s.ruh=0;s.gA=-99;s.zu=time+.8;changed=true}
const stPlatz=(o,s,max)=>{const l=steinLast(o);return !l&&o.load<max*.45||l+o.load+s.v<=max*1.1};
/* Passt der Stein gerade in die Öffnung? Zählt nur, wo Löffel und Schaufel wirklich sind. So geht es mit Maus, Hebeln, Controller und für Mitspieler gleich */
function aufnehmen(s){if(s.zu>time)return;
  if(ex.phi<-1.2&&!ex.loe&&Math.abs(s.x-ex.x)+Math.abs(s.z-ex.z)<14*ex.g){stL.set(s.x,s.y,s.z);bk.worldToLocal(stL);const r=s.r/ex.g;if(stL.x>-.1&&stL.x<1.5+r*.5&&stL.y>-.12-r*.35&&stL.y<.9&&Math.abs(stL.z)<.85&&stPlatz(ex,s,cap()))return auf(s,0)}
  if(rl.tilt<.15&&rl.arm<.1&&Math.abs(s.x-rl.x)+Math.abs(s.z-rl.z)<11*rl.g){stL.set(s.x,s.y,s.z);rlSch.worldToLocal(stL);const r=s.r/rl.g;if(stL.x>.1&&stL.x<1.5+r*.3&&stL.y>-.6&&stL.y<.75+r&&Math.abs(stL.z)<1.4&&stPlatz(rl,s,rl.cap))return auf(s,6)}}
function tragen(s,dt){const n=s.von,t=stTrag(n),raus=n===0?ex.phi>-1.1:n===6?rl.tilt>.25:kp.tilt>.3;for(let i=0;i<2;i++)stLiegen(s,n,raus,Math.min(dt,.05)/2);stA.copy(s.l).applyMatrix4(t.matrixWorld);s.x=stA.x;s.y=stA.y;s.z=stA.z;t.getWorldQuaternion(stQ);s.q.copy(stQ).multiply(s.lq);if(NET.gast)return;
  s.off=raus?s.off+dt:0;if(!raus)return;const o=V[n],weg=n===0?s.l.y<-.2-s.r/o.g*.5:n===6?s.l.x>1.55:s.l.x<-.45;if(!weg&&s.off<(n===3?kp.tilt>.6?5:99:1.3))return;
  if(!weg&&n===3){stA.set(-.7,.5,s.l.z).applyMatrix4(bed.matrixWorld);s.x=stA.x;s.y=stA.y;s.z=stA.z}const [fx,fz]=fwd(o.yaw);stL.copy(s.w).applyQuaternion(stQ).multiplyScalar(o.g);ab(s,fx*o.v+stL.x,Math.min(stL.y,0)-.2,fz*o.v+stL.z)}

/* ---- Rollen und Stoßen ---- */
const stW3=new THREE.Vector3();
function rollen(s,dt){const n=Math.hypot(s.a,s.b,s.c)>6?3:1;dt/=n;for(let i=0;i<n;i++){
    s.b-=(cheat.mond?4:13)*dt;const nass=wlAt(s.x,s.z);if(s.y<nass){const f=Math.exp(-2.5*dt);s.a*=f;s.b*=f;s.c*=f}
    s.x+=s.a*dt;s.y+=s.b*dt;s.z+=s.c*dt;if(!inMap(s.x,s.z,-2)){s.x=clamp(s.x,-H+2,H-2);s.z=clamp(s.z,Z0+2,Z1-2);s.a*=-.3;s.c*=-.3}
    const e=.35,gy=rhAt(s.x,s.z),gx=(rhAt(s.x+e,s.z)-rhAt(s.x-e,s.z))/(2*e),gz=(rhAt(s.x,s.z+e)-rhAt(s.x,s.z-e))/(2*e),l=1/Math.sqrt(1+gx*gx+gz*gz),nx=-gx*l,nz=-gz*l,ab0=(s.y-gy)*l-s.r*.82;
    if(ab0<0){s.x-=nx*ab0;s.y-=l*ab0;s.z-=nz*ab0;const vn=s.a*nx+s.b*l+s.c*nz;if(vn<0){const re=(vn<-2?1.22:1)*vn;s.a-=re*nx;s.b-=re*l;s.c-=re*nz;
        if(vn<-1.4)klack(clamp(-vn*.09+s.v*.25,.05,1),s.x,s.z);if(vn<-2.5){const w=Math.min(1,-vn*s.v*.12);if(Math.hypot(s.x-look.x,s.z-look.z)<28){shake=Math.max(shake,w*.6)}puff(s.x,gy+.2,s.z,.8+w);const k=cell(s.x,s.z);if(k>=0&&!fix[k]&&loose[k]>.06&&w>.2)delle(k,Math.min(.05,loose[k]*.3))}}
      const so=softK(cell(s.x,s.z)),sp=Math.hypot(s.a,s.b,s.c),br=(4.4+so*14)*dt;if(sp>br){const f=1-br/sp;s.a*=f;s.b*=f;s.c*=f}else s.a=s.b=s.c=0; // kantig: rollt erst ab etwa 20 Grad
      stW3.set(s.c,0,-s.a);const w=stW3.length();if(w>.01)s.q.premultiply(stQ.setFromAxisAngle(stW3.divideScalar(w),w/s.r*dt));
      if(sp<.16){if((s.ruh+=dt)>.35){s.a=s.b=s.c=0;s.gA=gy}}else s.ruh=0}
    else{s.ruh=0;s.gA=-99;s.q.premultiply(stQ.setFromAxisAngle(stW3.set(.6,0,.8),dt*(1+Math.abs(s.a)+Math.abs(s.c))))}}}
function delle(k,t){h[k]-=t;loose[k]=Math.max(0,loose[k]-t);for(const [a,b,w] of KER)if(a||b){const q=k+a+b*N;if(!fix[q]){h[q]+=t*w/12;loose[q]+=t*w/12}}wake(k)}
const wach=s=>{s.ruh=0;s.gA=-99};
function schieben(s,dt){ // Maschinen schieben Steine vor sich her und werden davon langsamer
  for(let j=0;j<V.length;j++){const v=V[j],dx=s.x-v.x,dz2=s.z-v.z;if(Math.abs(dx)+Math.abs(dz2)>7*v.g||v.air||s.y-v.y>2.4*v.g)continue;const [fx,fz]=fwd(v.yaw),a=dx*fx+dz2*fz,c=dz2*fx-dx*fz,g=v.g,vorn=(j===1&&dz.blade<.6?3.3:HULL[j][0])*g+s.r*.8,hin=HULL[j][0]*g+s.r*.8,br=(j===1&&a>1.5?2:HULL[j][1])*g+s.r*.8;
    if(a>vorn||a<-hin||Math.abs(c)>br)continue;const tv=vorn-a,th=a+hin,ts=br-Math.abs(c),m=Math.min(tv,th,ts);wach(s);
    if(j===2){if(Math.abs(bi.v)>7&&s.r>.4&&!bi.dead&&cur===2&&netzMein(bi)){bi.dead=1;toast('Gemault!');beep([180,120,80],.12,'sawtooth')}bi.v*=.25}
    const q=m*Math.min(1,dt*18);if(m===ts){const d=Math.sign(c)||1;s.x+=-fz*d*q;s.z+=fx*d*q;s.a+=-fz*d*dt*9;s.c+=fx*d*dt*9}
    else{const d=m===tv?1:-1,u=v.v*d>0?v.v*1.05:d*.4;s.x+=fx*d*q;s.z+=fz*d*q;s.a=damp(s.a,fx*u-fz*c*.5,14,dt);s.c=damp(s.c,fz*u+fx*c*.5,14,dt);if(netzMein(v))v.v*=Math.exp(-dt*s.v*1.1/g)}}
  // der Löffel drückt von außen dagegen
  if((ex.act==='dig'||isPro())&&Math.abs(s.x-ex.x)+Math.abs(s.z-ex.z)<14*ex.g){stL.set(s.x,s.y,s.z);bk.worldToLocal(stL);const r=s.r/ex.g;if(stL.x>-.3&&stL.x<1.5&&(stL.y>.9&&stL.y<.95+r||Math.abs(stL.z)>.9&&Math.abs(stL.z)<.9+r&&stL.y>-.1&&stL.y<1)){stA.set(.6,.4,0).applyMatrix4(bk.matrixWorld);const dx=s.x-stA.x,dz2=s.z-stA.z,d=Math.hypot(dx,dz2)||1;wach(s);s.a=damp(s.a,dx/d*2.2,10,dt);s.c=damp(s.c,dz2/d*2.2,10,dt)}}}
function brWand(s){const [a,b]=brLokal(s.x,s.z),r=s.r*.8;if(a<-3.4-r||a>5.6+r||Math.abs(b)>1.75+r||s.y>BR.y+3.3+r*.6)return;
  if(brTrichter(a,b)&&s.y>BR.y+2.6){s.st=DRIN;s.l.set(a,s.y-BR.y,b);s.v0=s.v;return}
  wach(s);const m=[a+3.4+r,5.6+r-a,1.75+r-Math.abs(b)],k=m.indexOf(Math.min(...m)),p=k===0?[-3.4-r,b]:k===1?[5.6+r,b]:[a,Math.sign(b||1)*(1.75+r)];[s.x,s.z]=brWelt(...p);const [x,z]=brWelt(0,0),d=Math.hypot(s.x-x,s.z-z)||1;s.a=(s.x-x)/d*.6;s.c=(s.z-z)/d*.6}
function bewegen(dt){for(const s of steine){if(s.st===DRAUF){tragen(s,dt);continue}if(s.st!==FREI||NET.gast)continue;
    if(s.gA>-90){const k=cell(s.x,s.z);if(k>=0&&Math.abs(rhAt(s.x,s.z)-s.gA)>.03)wach(s)}
    if(s.gA<-90){const b=s.b<0?bedOf(s.x,s.z):null;
      if(b&&s.y>b.y+1.2*b.g&&s.y-s.r<b.y+2.4*b.g){if(b===truck){if(truck.load<truck.cap+.5){if(s.art)erzVerkauft(s,ERZ_BRECH);ladeAuf(truck,s.v,1,0,0);s.st=0;for(let i=0;i<4;i++)puff(s.x,s.y+.4,s.z,1.2);crunch=Math.max(crunch,.5);beep([190,140],.07,'triangle');continue}}
        else if(kp.load+steinLast(kp)+s.v<kp.cap+.6){auf(s,3);continue}}
      rollen(s,dt);if(s.st!==FREI)continue}
    brWand(s);if(s.st!==FREI)continue;schieben(s,dt);aufnehmen(s);if(s.st!==FREI)continue;
    if(s.gA<-90)for(const q of steine){if(q===s||q.st!==FREI)continue;const dx=s.x-q.x,dy=s.y-q.y,dz2=s.z-q.z,m=(s.r+q.r)*.84,d2=dx*dx+dy*dy+dz2*dz2;if(d2>=m*m||d2<1e-6)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,nz=dz2/d,t=m-d,A=q.v/(s.v+q.v),B=1-A;
      s.x+=nx*t*A;s.y+=ny*t*A;s.z+=nz*t*A;q.x-=nx*t*B;q.z-=nz*t*B;const vn=(s.a-q.a)*nx+(s.b-q.b)*ny+(s.c-q.c)*nz;if(vn<0){const i=-1.25*vn;s.a+=i*A*nx;s.b+=i*A*ny;s.c+=i*A*nz;q.a-=i*B*nx;q.b-=i*B*ny;q.c-=i*B*nz;if(vn<-.35||t>.04)wach(q);if(vn<-2)crunch=Math.max(crunch,.35)}}}}

/* ---- Brecher ---- */
const BR_TEMPO=.22; // m³ Stein pro Sekunde
/* Erde und Kies im Trichter laufen einfach durch (aus partikel.js) */
function brKlumpen(p){if(NET.gast||!W.brPos||p.y>BR.y+BR_OBEN)return false;const [a,b]=brLokal(p.x,p.z);if(!brTrichter(a,b))return false;const q=Math.min(1,p.v/(BR.vol+p.v));BR.mx=BR.mx.map((m,i)=>lerp(m,[p.g,p.m,p.q][i],q));BR.vol+=p.v;return true}
function mahlen(dt){const p=W.brPos;brG.visible=playing&&!!p;if(!p)return;brHoehe();let unten=null;
  for(const s of steine)if(s.st===DRIN&&(!unten||s.l.y<unten.l.y))unten=s;
  if(!NET.gast){for(const s of steine)if(s.st===DRIN){const ich=s===unten;s.l.x=damp(s.l.x,clamp(s.l.x,-2.5,-.9),5,dt);s.l.z=damp(s.l.z,ich?0:clamp(s.l.z,-.8,.8),4,dt);let ziel=ich?2.62+s.r*.35:3.1+s.r*.5;for(const q of steine)if(q!==s&&q.st===DRIN&&q.l.y<s.l.y&&Math.hypot(q.l.x-s.l.x,q.l.z-s.l.z)<(q.r+s.r)*.7)ziel=Math.max(ziel,q.l.y+(q.r+s.r)*.75);
      s.l.y=Math.max(ziel,s.l.y-dt*(s.l.y>ziel+.3?5:1.2));if(s.l.y<ziel+.01)s.l.y=damp(s.l.y,ziel,8,dt);
      if(ich&&s.l.y<ziel+.25){const m=Math.min(s.v,BR_TEMPO*dt);s.v-=m;BR.vol+=m;W.brech=(W.brech||0)+m;BR.mx[0]=lerp(BR.mx[0],1,Math.min(1,m*6/BR.vol));BR.mx[1]*=1-Math.min(1,m*4);BR.mx[2]*=1-Math.min(1,m*4);s.r=radVon(Math.max(s.v,.01));s.l.x+=(Math.random()-.5)*.07;s.l.z+=(Math.random()-.5)*.07;s.q.premultiply(stQ.setFromAxisAngle(stW3.set(1,0,0),(Math.random()-.4)*.16));
        if(s.v<.015){s.st=0;if(s.art)erzVerkauft(s,ERZ_BRECH);else earn(Math.max(5,Math.round(s.v0*60)),'Stein zerbröselt!')}}
      const [x,z]=brWelt(s.l.x,s.l.z);s.x=x;s.z=z;s.y=BR.y+s.l.y}
    if(unten||BR.vol>.004)BR.lauf=1.2;else BR.lauf=Math.max(0,BR.lauf-dt);
    if(BR.vol>.004){const m=Math.min(BR.vol,Math.max(BR_TEMPO*1.2,BR.vol*.3)*dt);BR.vol-=m;BR.aus+=m}
    if(BR.aus>=.03||BR.aus>.002&&BR.vol<.004){const [x,z]=brWelt(7.7,(Math.random()-.5)*.5),[fx,fz]=fwd(p[2]);clump(x,BR.y+3.5,z,fx*.7,-.4,fz*.7,BR.aus,.1,...BR.mx);BR.aus=0}}
  const an=BR.lauf>0;BR.f=damp(BR.f||0,an?1:0,3,dt);BR.t=(BR.t||0)+dt*BR.f;const t=BR.t;
  brG.position.set(p[0],BR.y-.03+(an?Math.sin(time*53)*.012:0),p[1]);brG.rotation.set(an?Math.sin(time*41)*.003:0,p[2],0);brWalz[0].rotation.x=t*2.1;brWalz[1].rotation.x=-t*2.1+.5;BR.lampe.emissiveIntensity=an?1+Math.sin(time*9):.1;
  if(brG.visible){for(let i=0;i<14;i++){const q=((i/14+t*.16)%1)*6.8-3.4;stO.position.set(4.2+q*Math.cos(.2),2.75+q*Math.sin(.2)+.13,0);stO.rotation.set(0,0,.2);stO.scale.setScalar(1);stO.updateMatrix();brBand.setMatrixAt(i,stO.matrix)}brBand.instanceMatrix.needsUpdate=true}
  if(an&&unten){if(Math.random()<dt*8){const [x,z]=brWelt(-1.7+(Math.random()-.5),(Math.random()-.5)*1.6);puff(x,BR.y+3.2,z,1.2,0xb9b2a6,1.3);if(Math.random()<.5)clump(x,BR.y+3.3,z,(Math.random()-.5)*2,2+Math.random()*1.5,(Math.random()-.5)*2,0,.06+Math.random()*.06,1,0,0)}
    if(Math.hypot(V[cur].x-p[0],V[cur].z-p[1])<40)crunch=Math.max(crunch,.5*(1-Math.hypot(V[cur].x-p[0],V[cur].z-p[1])/40))}
  else if(an&&Math.random()<dt*2){const [x,z]=brWelt(1.45,-.8);puff(x,BR.y+3.6,z,.5,0x6b6762,1.5)}
  // niemand fährt durch den Brecher
  for(let i=0;i<V.length;i++){const v=V[i];if(!netzMein(v)||v.air||v.hoch>1)continue;const [a,b]=brLokal(v.x,v.z),r=HULL[i][1]*v.g+.1,da=a<1?a+3.4+r:5.5+r-a,db=1.7+r-Math.abs(b);if(da<=0||db<=0)continue;const n=da<db?[a+(a<1?-da:da),b]:[a,b+Math.sign(b||1)*db];const q=brWelt(...n);v.x=q[0];v.z=q[1];v.v*=.9}}
/* Umstellen: kostet nichts, braucht nur ebenen Boden */
/* ---- Bagger mit der Maus: Stein anklicken, der Löffel greift hinter ihn und rollt ihn ein ---- */
function steinZiel(){rc.setFromCamera(ptr,cam);let best=null,bd=1e9;for(const s of steine){if(s.st!==FREI||s.r<.2)continue;stA.set(s.x,s.y,s.z);const r=s.r*(isTouch?1.35:1.1)+.12,t=stA.clone().sub(rc.ray.origin).dot(rc.ray.direction);if((rc.ray.distanceToPoint(stA)<r&&t<bd||cab&&Math.hypot(s.x-aim.x,s.z-aim.z)<r+.4)){const d=Math.hypot(s.x-ex.x,s.z-ex.z)/ex.g;if(d<9.3&&d>3){best=s;bd=t}}}if(best&&!stPlatz(ex,best,cap()*1.6)){toast('Der ist zu groß für den Löffel');return null}ex.ss=0;ex.sT=0;return best}
/* Liefert Winkel und Zielpunkt der Löffelspitze [Radius, Höhe, phi] oder null, wenn fertig */
function steinGriff(dt,sp,l,ra,e){const s=ex.stein,g=ex.g;ex.sT+=dt;if(!s||s.st!==FREI||ex.sT>7){ex.act='';ex.stein=null;ex.ss=0;return null}
  const [cx,cz]=fwd(ex.yaw+ex.slew),b=r=>hAt(ex.x+cx*r,ex.z+cz*r);let r=ra+s.r+.55*g,y,phi=-1.7;
  if(ex.ss<1)y=s.y+s.r+.5*g;else{const q=Math.min(1,ex.ss-1);r-=q*(s.r*2+.75*g);y=b(r)+.04+smooth(.72,1,q)*(.5+s.r)*g;phi=lerp(-1.7,-2.9,smooth(.25,.95,q))}
  if(ex.ss<1){stA.set(LB,0,0).applyMatrix4(bk.matrixWorld);const tR=Math.hypot(stA.x-ex.x,stA.z-ex.z);if(ex.ss>0||Math.abs(e)<.14&&tR>ra+s.r*.8&&tR<r+.9*g&&Math.abs(ex.phi-phi)<.3||Math.abs(e)<.14&&ex.sT>2)ex.ss+=dt*2.6*sp;if(ex.ss>0)y=lerp(y,b(r)+.04,Math.min(1,ex.ss*1.6))}else ex.ss+=dt*.75*sp;
  if(ex.ss>=2.15){ex.ss=0;ex.sT+=2}return[r,y,phi]}

/* ---- Takt und Netz ---- */
function steineNetz(dt){stNetz+=dt;if(stNetz<.15)return;stNetz=0;const voll=(stVoll=(stVoll+1)%12)===0,l=[];for(const s of steine){const da=s.st===FREI&&s.gA<-90||s.st===DRIN||s.st!==s.sA;if(!da&&!voll)continue;s.sA=s.st;l.push([s.i,s.st,s.von,auf3(s.x),auf3(s.y),auf3(s.z),auf3(s.v),...s.q.toArray().map(auf3),s.art||0])}if(l.length||voll||teOk(W.teer)&&te.v>.1)netzSag({t:'steine',l,p:W.brPos,tw:teDa()?0:1,n:BR.lauf>0?1:0,f:feWeg(),te:teOk(W.teer)?[...W.teer.map(auf3),te.v>.2?1:0]:0,tp:tePOk(W.teP)?W.teP.map(auf3):0})}
function steineLesen(m){if(Array.isArray(m.f))W.felsweg=m.f.filter(Number.isInteger).slice(0,FE_MAX);if(teOk(m.te)){W.teer=m.te.slice(0,6);W.teer.lauf=m.te[6]}else W.teer=null;if(!te.ich&&te.wer===null)W.teP=tePOk(m.tp)?m.tp:null;W.brPos=brOk(m.p)?m.p.slice(0,3):null;te.weg=m.tw?1:0;BR.lauf=m.n?1:0;if(Array.isArray(m.l))for(const a of m.l){const s=Array.isArray(a)&&a.length===12&&a.every(Number.isFinite)&&steine[a[0]];if(!s)continue;const neu=s.st!==a[1];s.art=ERZ[a[11]]?a[11]:0;
    s.v=clamp(a[6],.01,2);s.r=radVon(s.v);if(a[1]===DRAUF&&[0,3,6].includes(a[2])){if(neu||s.von!==a[2]){if(!s.st){s.x=a[3];s.y=a[4];s.z=a[5]}s.q.fromArray(a,7);auf(s,a[2])}continue}
    s.st=a[1]===FREI||a[1]===DRIN?a[1]:0;s.nx=a[3];s.ny=a[4];s.nz=a[5];(s.nq=s.nq||new THREE.Quaternion()).fromArray(a,7);if(neu&&Math.hypot(s.x-s.nx,s.z-s.nz)>4){s.x=s.nx;s.y=s.ny;s.z=s.nz;s.q.copy(s.nq)}}}
let brTipp=false;
function brecher(dt){if(stW!==W)steineNeu();
  if(NET.gast)for(const s of steine)if((s.st===FREI||s.st===DRIN)&&s.nq){s.x=damp(s.x,s.nx,10,dt);s.y=damp(s.y,s.ny,10,dt);s.z=damp(s.z,s.nz,10,dt);s.q.slerp(s.nq,Math.min(1,dt*9))}
  mahlen(dt);bewegen(dt);if(NET.an&&!NET.gast&&NET.leute.length>1)steineNetz(dt);
  let n=0;for(const s of steine){if(!s.st)continue;stO.position.set(s.x,s.y,s.z);stO.quaternion.copy(s.q);const r=s.r*1.12;stO.scale.set(r*s.f[0],r*s.f[1],r*s.f[2]);stO.updateMatrix();stIM.setMatrixAt(n,stO.matrix);stIM.setColorAt(n++,s.art?stF.setHex(ERZ[s.art].farbe).multiplyScalar(.85+hash(s.i,3)*.4):stF.setHSL(.07+hash(s.i,1)*.05,.04+hash(s.i,2)*.08,(map===4?.2:.24)+hash(s.i,3)*.12))}stIM.count=n;stIM.instanceMatrix.needsUpdate=true;if(stIM.instanceColor)stIM.instanceColor.needsUpdate=true;
  if(!brTipp&&playing&&(cur===0||cur===6)&&steine.some(s=>s.st===FREI&&Math.hypot(s.x-V[cur].x,s.z-V[cur].z)<9)){brTipp=true;toast(cur?'Stein: Schaufel runter und reinfahren. Der rote Brecher macht Kies draus':'Stein anklicken hebt ihn auf. Der rote Brecher macht Kies draus',4)}}
/* Wer festen Fels löst, bekommt ab und zu einen Stein dazu */
function felsStein(q,x,y,z){if(NET.gast)return;felsN+=q;if(felsN>1.6){felsN=0;stein(x,y+.7,z,.12+Math.random()*.35,(Math.random()-.5)*2,2.5,(Math.random()-.5)*2)}}
