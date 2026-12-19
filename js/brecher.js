/* ---------- Felsbrocken und Steinbrecher ----------
   Wer festen Fels loest, bekommt Brocken (0,3 bis 1,5 m³). Bagger und Radlader nehmen sie auf, der Brecher macht Schotter daraus.
   Der Brecher steht in W.brPos=[x,z,yaw] (nicht W.brecher, auf der Wiese ist W dasselbe Objekt wie S, und S.brecher ist der Kauf).
   Im Mehrspieler rechnet der Gastgeber die Brocken und den Brecher, Gaeste sehen nur das Modell. */
const BR_MAX=isTouch?30:60,brB=[],brIM=new THREE.InstancedMesh(brocken(0),mat(0x8d8a85,{roughness:1,flatShading:true,map:null}),BR_MAX),brO=new THREE.Object3D();
brIM.castShadow=brIM.receiveShadow=true;brIM.frustumCulled=false;scene.add(brIM);
for(let i=0;i<BR_MAX;i++){brO.scale.setScalar(0);brO.updateMatrix();brIM.setMatrixAt(i,brO.matrix);brB.push({on:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,v:0,s:1,r:0,r2:0,alt:0,nr:0})}
let brN=0,brAcc=0,brNext=.5,brMap=-1,brW=null,brSicher=false,brText0="",brStart=false;
const BR={vol:0,mx:[1,0,0],aus:0,t:0},BR_TOP=3.4,BR_KAP=8,BR_RATE=.5;
/* Modell: roter Brecher auf zwei Achsen, ausgeklappte Stuetzen, Trichter hinten, Foerderband nach vorn */
const brG=new THREE.Group();
{const t=brG,r=mat(0xc8321c,{roughness:.5}),d=M.dk;brG.visible=false;
 box(8.4,.5,2.3,d,t,1.6,1.15,0);for(const x of [2.7,4])for(const z of [-1.2,1.2]){cyl(.62,.5,d,t,x,.62,z,'z',18);cyl(.3,.54,M.st,t,x,.62,z,'z',8)}
 for(const x of [-2.6,5.4])for(const z of [-1.35,1.35]){box(.25,.9,.25,M.st,t,x,.6,z);box(.6,.08,.6,d,t,x,.08,z)}
 // Trichter
 box(2.7,.3,2.6,r,t,-1.7,1.95,0);box(.18,1.8,3.3,r,t,-3.1,2.65,0).rotation.z=-.22;box(.18,1.6,3.3,r,t,-.3,2.6,0).rotation.z=.18;
 for(const z of [-1.6,1.6])box(2.9,1.5,.18,r,t,-1.7,2.7,z);box(2.5,.06,2.4,d,t,-1.7,2.12,0);
 // Brechwerk, Motor und Foerderband
 box(2.3,1.6,2.5,r,t,.9,2.2,0);box(1.5,1.1,1.6,r,t,-.4,1.45,0);box(1.4,1.1,1.5,r,t,3.2,1.9,-.55);cyl(.08,.9,d,t,3.6,2.9,-.9,'y');
 const b=box(6.6,.3,1.2,d,t,3.6,2.5,0);b.rotation.z=.2;for(const z of [-.65,.65]){const s=box(6.6,.2,.1,r,t,3.6,2.62,z);s.rotation.z=.2}
 for(let i=0;i<9;i++){const q=box(.06,.04,1.1,M.st,t,.9+i*.64,2.2+i*.128+.1,0);q.rotation.z=.2}
 shade(t);scene.add(t);kanten(t);t.updateMatrixWorld(true)}
const brLokal=(x,z)=>{const p=W.brPos,[fx,fz]=fwd(p[2]),dx=x-p[0],dz=z-p[1];return[dx*fx+dz*fz,dz*fx-dx*fz]};
const brWelt=(a,b)=>{const p=W.brPos,[fx,fz]=fwd(p[2]);return[p[0]+fx*a-fz*b,p[1]+fz*a+fx*b]};
const brImTrichter=(x,y,z)=>{if(!W.brPos)return false;const [a,b]=brLokal(x,z);return a>-3&&a<-.4&&Math.abs(b)<1.5&&y<BR_TOP+(W.brPos.y||0)};
/* in den Trichter fallen lassen. Gibt true zurueck, wenn er es genommen hat */
function brAuf(vol,g,m,q){if(BR.vol+vol>BR_KAP+.5)return false;const a=Math.min(1,vol/(BR.vol+vol));BR.mx[0]=lerp(BR.mx[0],g,a);BR.mx[1]=lerp(BR.mx[1],m,a);BR.mx[2]=lerp(BR.mx[2],q,a);BR.vol+=vol;return true}
/* Klumpen aus dem Bagger oder Radlader, die in den Trichter fallen (aus partikel.js) */
function brKlumpen(p){if(!p.v||NET.gast||!W.brPos||!S||p.y>(W.brPos.y||0)+BR_TOP+1.2)return false;const [a,b]=brLokal(p.x,p.z);if(!(a>-3&&a<-.4&&Math.abs(b)<1.5))return false;return brAuf(p.v,p.g,p.m,p.q)}

/* ---- Brocken ---- */
function brocken0(x,y,z,vol,vx=0,vz=0){if(NET.gast)return;let b=brB.find(q=>!q.on);
  if(!b){b=brB.reduce((m,q)=>q.nr<m.nr?q:m,brB[0]);pour(b.x,b.z,b.v,1,0,0)} // der aelteste zerfaellt zu Schotter
  Object.assign(b,{on:true,x,y,z,vx,vy:1.5,vz,v:vol,s:Math.cbrt(vol*.75)*(.9+Math.random()*.2),r:Math.random()*6,r2:Math.random()*6,nr:++brN})}
/* Aus dem Bagger: festen Fels loesen. Es kommen Brocken statt Schotter */
function felsLoesen(q,x,y,z){W.rock=(W.rock||0)+q;brAcc+=q;if(brAcc>=brNext){brocken0(x,y+.6,z,brAcc,(Math.random()-.5)*1.5,(Math.random()-.5)*1.5);brAcc=0;brNext=.3+Math.random()*1.2}}
function brockenRechnen(dt){let da=false;
  for(let i=0;i<BR_MAX;i++){const b=brB[i];if(!b.on){if(b.alt){brO.scale.setScalar(0);brO.updateMatrix();brIM.setMatrixAt(i,brO.matrix);b.alt=0;da=true}continue}
    const gy=rhAt(b.x,b.z)+b.s*.55;let sl=false;
    if(b.y>gy+.02||b.vy>.1){b.vy-=13*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<=gy){b.y=gy;if(b.vy<-2){b.vy*=-.25;b.vx*=.6;b.vz*=.6}else b.vy=0}}
    else{b.y=gy;const gx=(rhAt(b.x+.4,b.z)-rhAt(b.x-.4,b.z))/.8,gz=(rhAt(b.x,b.z+.4)-rhAt(b.x,b.z-.4))/.8;b.vx+=-gx*7*dt;b.vz+=-gz*7*dt;const f=Math.exp(-2.2*dt);b.vx*=f;b.vz*=f;b.x+=b.vx*dt;b.z+=b.vz*dt;sl=Math.hypot(b.vx,b.vz)>.05}
    // Maschinen schieben die Brocken weg
    for(let j=0;j<V.length;j++){const v=V[j],dx=b.x-v.x,dz=b.z-v.z;if(Math.abs(dx)+Math.abs(dz)>7*v.g||v.air)continue;const [fx,fz]=fwd(v.yaw),a=(dx*fx+dz*fz)/v.g,c=(dz*fx-dx*fz)/v.g;
      if(Math.abs(a)<HULL[j][0]+b.s&&Math.abs(c)<HULL[j][1]+b.s&&Math.abs(v.v)+Math.abs(v.w||0)>.1&&j!==2){const d=Math.hypot(dx,dz)||1,q=Math.max(2,Math.abs(v.v)+1.2);b.vx=dx/d*q;b.vz=dz/d*q;b.x+=dx/d*.05;b.z+=dz/d*.05}}
    // In den Trichter
    if(W.brPos&&!NET.gast&&brImTrichter(b.x,b.y,b.z)){const [a,c]=brLokal(b.x,b.z);if(a>-3&&a<-.4&&Math.abs(c)<1.5&&brAuf(b.v,1,0,0)){b.on=false;continue}}
    if(b.x<-H+2||b.x>H-2||b.z<Z0+2||b.z>Z1-2||b.y<wlAt(b.x,b.z)-.5){b.on=false;continue}
    brO.position.set(b.x,b.y,b.z);brO.rotation.set(b.r+(sl?b.x*.4:0),b.r2,0);brO.scale.set(b.s*1.1,b.s*.85,b.s);brO.updateMatrix();brIM.setMatrixAt(i,brO.matrix);b.alt=1;da=true;if(sl)b.r+=0}
  if(da)brIM.instanceMatrix.needsUpdate=true}
/* Bagger nimmt einen Brocken pro Schaufel, der Radlader zwei */
function brockenNehmen(dt){if(NET.gast)return;BR.t-=dt;if(BR.t>0)return;
  let o=null,pos=null,max=1;
  if(netzMein(ex)&&ex.act==="dig"&&ex.load<cap()*.98){lv.set(1.3,.1,0).applyMatrix4(bk.matrixWorld);o=ex;pos=[lv.x,lv.y,lv.z];max=1}
  else if(rl.act==='dig'&&netzMein(rl)&&rl.v>.05&&rl.load<rl.cap*.98){lv.set(1.5,-.4,0).applyMatrix4(rlSch.matrixWorld);o=rl;pos=[lv.x,lv.y,lv.z];max=2}
  if(!o)return;let n=0;
  for(const b of brB){if(!b.on||n>=max)continue;if(Math.hypot(b.x-pos[0],b.y-pos[1],b.z-pos[2])<(o===rl?2.4:2.3)*Math.max(1,o.g)&&b.v<=(o===ex?cap()-o.load:o.cap-o.load)+.6){fillUp(o,b.v,1,0,0);b.on=false;n++;BR.t=.45;beep([300,260],.04)}}}

/* ---- Brecher ---- */
function brechen(dt){const p=W.brPos;if(!p)return;
  let hy=0;for(const [a,b] of [[-3,-1.2],[-3,1.2],[5,-1.2],[5,1.2]]){const [x,z]=brWelt(a,b);hy+=hAt(x,z)/4}p.y=hy;brG.position.set(p[0],hy-.05,p[1]);brG.rotation.set(0,p[2],0);brG.visible=playing;
  if(NET.gast)return;
  if(BR.vol>.001){const nimm=Math.min(BR.vol,BR_RATE*dt);BR.vol-=nimm;BR.aus+=nimm;if(BR.vol<.001)BR.vol=0;
    brG.position.y+=Math.sin(time*47)*.012;brG.rotation.z=Math.sin(time*31)*.004;
    if(Math.random()<dt*9){const [x,z]=brWelt(-1.7,(Math.random()-.5)*2);puff(x,hy+BR_TOP,z,1.1,0xb9b2a6,1.2)}
    if(BR.aus>=.05){const [x,z]=brWelt(6.8,(Math.random()-.5)*.4),[fx,fz]=fwd(p[2]);clump(x,hy+2.7,z,fx*1.6,-.3,fz*1.6,BR.aus,.1,BR.mx[0],BR.mx[1],BR.mx[2]);BR.aus=0}
    if(Math.hypot(V[cur].x-p[0],V[cur].z-p[1])<35)crunch=Math.max(crunch,.35)}}
function brText(){const t=S.brecher||frei()?(W.brPos?'Brecher herholen':'Brecher aufstellen'):'Brecher kaufen';if(t!==brText0){brText0=t;$('bBr').textContent=t}}
$('bBr').onclick=e=>{e.target.blur();if(!playing||paused)return;if(NET.gast)return toast('Das macht der Gastgeber');
  if(!frei()&&!S.brecher){if(map<1)return toast('Den Brecher gibt es ab dem Sumpftal');const c=preis(3500);
    if(!brSicher){brSicher=true;return toast('Brecher kaufen für '+eur(c)+'? Nochmal drücken',2.4)}
    brSicher=false;if(S.cash<c)return toast('Dir fehlen '+eur(Math.ceil(c-S.cash)));S.cash-=c;S.brecher=true;beep([440,550,660,880]);toast('Kleefrau Krümel gehört dir');hud(true);brText();save();return}
  const o=fuss.an?fuss:V[cur],[fx,fz]=fwd(o.yaw),x=o.x+fx*10,z=o.z+fz*10,yaw=o.yaw,kost=frei()||!W.brPos?0:preis(150);
  let lo=1e9,hi=-1e9,ok=cell(x,z)>=0;for(const a of [-3,0,3,6])for(const b of [-1.5,0,1.5]){const px=x+fx*a-fz*b,pz=z+fz*a+fx*b;if(cell(px,pz)<0){ok=false;break}const y=hAt(px,pz);lo=Math.min(lo,y);hi=Math.max(hi,y);if(y<wlAt(px,pz)+.2)ok=false}
  if(!ok||hi-lo>.7)return toast('Hier ist es zu schief oder zu nass');if(S.cash<kost)return toast('Umzug kostet '+eur(kost));
  S.cash-=kost;W.brPos=[+x.toFixed(2),+z.toFixed(2),+yaw.toFixed(3)];BR.vol=0;changed=true;beep([520,700]);toast(kost?'Brecher steht, '+eur(kost):'Brecher steht');hud(true);brText();save()};
function brecher(dt){if(brMap!==map||brW!==W){brMap=map;brW=W;for(const b of brB)b.on=false;brAcc=0;BR.vol=0;BR.mx=[1,0,0];BR.aus=0;brStart=false;if(W.brPos===undefined)W.brPos=null;brIM.instanceMatrix.needsUpdate=true}
  if(playing&&!brStart&&!NET.gast){brStart=true;brVerteilen();for(let i=0;i<8;i++){const a=i*2.4,r=1+i*.45;brocken0(-26+Math.cos(a)*r,hAt(-26,-24)+6+i*1.2,-24+Math.sin(a)*r,.4+Math.random()*.8,0,0)}} // ein paar Brocken zum Ausprobieren auf dem Bauhof
  if(!W.brPos)brG.visible=false;brText();if(paused&&!NET.an)return;brockenRechnen(dt);brockenNehmen(dt);brechen(dt)}
/* Schottersilo: in Karriere und Knallhart sind je Welt die ersten 30 m³ gratis, danach 8 € pro m³. Wer pleite ist, bekommt Schotter mit einem Viertel Tempo */
function siloMenge(dt,q){if(frei()||q<=0)return q;const fr=Math.max(0,30-(W.siloAb||0)),kost=Math.max(0,q-fr)*8;
  if(kost>0){if(S.cash>=kost){S.cash-=kost;changed=true}else q*=.25;if((W.siloAb||0)<30&&(W.siloAb||0)+q>30)toast('Freier Schotter ist alle. Jetzt 8 € pro m³',2.4)}
  W.siloAb=(W.siloAb||0)+q;return q}
/* Hoehe der Brecher-Oberkante, damit der Arm darueber bleibt (wie beim Laster). null, wenn dort kein Brecher steht */
function brSurf(x,z){const p=W.brPos;if(!p||!brG.visible)return null;const [a,b]=brLokal(x,z);return a>-3.4&&a<7.2&&Math.abs(b)<1.9?(p.y||0)+3.4:null}
/* Brocken liegen auf den Karten herum: fest verteilt, ohne rnd() zu benutzen */
function brVerteilen(){const n=isTouch?12:24;let c=0;for(let i=0;i<n*6&&c<n;i++){const x=(hash(i,7.3)*2-1)*(H-14),z=YARD+10+hash(i,13.1)*(Z1-YARD-26),k=cell(x,z);if(k<0||bio[k]===1||bio[k]===5||bio[k]>5)continue;
  const y=hAt(x,z);if(y<wlAt(x,z)+.4||Math.abs(hAt(x+.6,z)-hAt(x-.6,z))>.5||Math.abs(hAt(x,z+.6)-hAt(x,z-.6))>.5)continue;
  brocken0(x,y+.5,z,.35+hash(i,3.7)*1.1,0,0);brB.find(b=>b.nr===brN).vy=0;c++}}
