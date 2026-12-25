/* ---------- Schutt: Brocken aus Beton, Ziegel, Holz und Stahl ----------
   Was beim Abriss zerbröselt, liegt als Brocken herum (sch), rutscht zu Haufen zusammen und wird mit Löffel, Schaufel, Greifer oder Schild weggeschafft. Ein Zeichenaufruf je Sorte.
   Haufen: statt jeden Brocken gegen jeden zu rechnen, merkt sich ein grobes Raster (shH), wie hoch der Schutt liegt. Wer liegt, schläft und kostet nichts.
   Behälter (SBE): Löffel, Schaufel, Mulde, Container, Greifer. Brocken darin bekommen einen festen Platz (l) und fahren mit, bis gekippt wird.
   Gespeichert in W.tr (x, z, Sorte, Größe je vier Zahlen) und W.trL (was gerade auf einer Maschine liegt). Der Gastgeber rechnet */
const SCHN=760,SCHGR=isTouch?320:760,SCH_NAME=['Beton','Ziegel','Holz','Stahl'],SCH_MAX=[.5,.28,.2,.2],SCH_MIN=[.17,.1,.07,.07],SCH_ZOOM=[1.2,1.24,1.65,1.6],sch=[],schRest=[0,0,0,0],schO=new THREE.Object3D(),schV=new THREE.Vector3(),schQ=new THREE.Quaternion(),schA=new THREE.Vector3();
const LIEGEN=1,FAEHRT=2,ANLAGE=3; // st: 0 frei, LIEGEN liegt oder rollt, FAEHRT in einem Behälter, ANLAGE auf dem Band vom Recyclinghof
const SH_C=.8,SH_X=-128,SH_Z=0,SH_W=320,SH_H=410;let shH=null,schW=null,schAnz=0,schNr=0;
const shK=(x,z)=>{const i=Math.floor((x-SH_X)/SH_C),j=Math.floor((z-SH_Z)/SH_C);return i<1||j<1||i>=SH_W-1||j>=SH_H-1?-1:j*SH_W+i};
/* Wie hoch der Schutt über dem Boden liegt, weich zwischen den Feldern */
function schuttHoch(x,z){if(!schAnz||!shH)return 0;const a=(x-SH_X)/SH_C-.5,b=(z-SH_Z)/SH_C-.5,i=Math.floor(a),j=Math.floor(b);if(i<0||j<0||i>=SH_W-1||j>=SH_H-1)return 0;const k=j*SH_W+i,u=a-i,v=b-j;return lerp(lerp(shH[k],shH[k+1],u),lerp(shH[k+SH_W],shH[k+SH_W+1],u),v)}
const schuttOben=(x,z)=>{const q=schuttHoch(x,z);return q>.02?hAt(x,z)+q:-99};
const shPlus=(s,f)=>{const k=s.k;if(k<0)return;const d=s.v*1.9/(SH_C*SH_C)*f;for(const [o,w] of [[0,.4],[1,.15],[-1,.15],[SH_W,.15],[-SH_W,.15]])shH[k+o]=Math.max(0,shH[k+o]+d*w)};

/* ---- Aussehen: vier Sorten, am Rechner je zwei Formen. Gebaut mit denselben Helfern wie die Häuser ---- */
const schForm=[()=>{const b=abBau();b.teil({m:'beton',ton:1},()=>{const p=[[-.62,-.4],[-.2,-.5],[.24,-.42],[.6,-.5],[.66,-.05],[.5,.3],[.18,.36],[-.1,.52],[-.5,.4],[-.7,.02]];b.tafel({o:[0,.2,0],u:[1,0,0],v:[0,0,-1],n:[0,1,0]},p,null,.4,[{f:AF.putz,c:0xd9d6cc},{f:AF.beton,c:0xc9c6bd},{f:AF.bruch,c:0xe0dcd2}]);const e={f:AF.rost,c:0xa8623a,k:.3};b.rohr([.4,.02,.1],[.98,.12,.2],.02,e,4);b.rohr([.4,-.04,-.2],[.86,-.2,-.3],.02,e,4);b.rohr([-.5,0,0],[-.94,.16,.06],.02,e,4)});return b},
 ()=>{const b=abBau();b.teil({m:'ziegel',ton:1},()=>{b.tafel({o:[0,.2,0],u:[1,0,0],v:[0,0,-1],n:[0,1,0]},[[-.42,-.44],[.1,-.5],[.4,-.36],[.3,-.1],[.5,.14],[.24,.44],[-.2,.36],[-.3,.5],[-.54,.2],[-.4,-.1]],null,.42,[{f:AF.ziegel,c:0xffffff},{f:AF.putz,c:0xe2d6c0},{f:AF.ziegelbruch,c:0xffffff}]);for(const [p,q] of [[[.3,.1,.34],[.78,.16,.5]],[[-.5,-.14,.42],[-.14,-.1,.74]],[[-.7,-.1,-.3],[-.5,-.02,.12]]])b.balken(p,q,.22,.15,{f:AF.ziegelbruch,c:0xd87a58,r:.9})});return b},
 ()=>{const b=abBau();b.teil({m:'holz',ton:1},()=>{const h2=c=>({f:AF.holz,c,r:.85});b.balken([-.74,-.12,-.1],[.7,.02,.16],.2,.07,h2(0xb8854f));b.balken([-.5,.06,.3],[.56,.1,-.34],.17,.08,h2(0x9a6a3c));b.balken([-.2,-.05,-.52],[.1,.18,.56],.15,.14,h2(0xc99a64));b.balken([.3,-.12,.1],[.8,-.1,.44],.13,.05,h2(0x7a5230))});return b},
 ()=>{const b=abBau();b.teil({m:'stahl',ton:1},()=>{const r={f:AF.rost,c:0xb87a58,r:.7,k:.45},g2={f:AF.rost,c:0x8f979c,r:.5,k:.6};b.balken([-.78,-.08,0],[.7,-.02,.1],.24,.035,r);b.balken([-.78,.16,0],[.7,.22,.1],.24,.035,r);b.balken([-.78,.04,0],[.7,.1,.1],.035,.22,r);b.rohr([-.5,.24,-.3],[.12,.3,.1],.055,g2,7);b.rohr([.12,.3,.1],[.5,.06,.46],.055,g2,7);b.balken([-.2,-.1,-.4],[.5,-.06,-.2],.36,.02,{f:AF.blech,c:0x9aa6ac,r:.5,k:.4})});return b}];
const schMat=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:.6,roughness:1,metalness:0});m.onBeforeCompile=s=>{s.uniforms.abF={value:abFlaechen};s.uniforms.abNacht=abNacht;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 uvl;attribute vec3 rm;varying vec3 vUvl;varying vec3 vRm;').replace('#include <color_vertex>','vColor=vec4(color.rgb*color.rgb,1.);\n#ifdef USE_INSTANCING_COLOR\nvColor.xyz*=instanceColor.xyz;\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\nvUvl=uvl;vRm=rm;');abBildpunkt(s)};m.customProgramCacheKey=()=>'schutt';return m})();
const schMesh=schForm.map(f=>{const {G}=f().fertig(),m=new THREE.InstancedMesh(G,schMat,SCHN);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.visible=false;m.setColorAt(0,tmp.setHex(0xffffff));m.liste=[];scene.add(m);return m});
for(let i=0;i<SCHN;i++)sch.push({i,st:0,t:0,x:0,y:0,z:0,a:0,b:0,c:0,v:0,s:1,q:new THREE.Quaternion(),w:new THREE.Vector3(),k:-1,schlaf:false,ruh:0,gy:0,be:null,l:new THREE.Vector3(),lz:new THREE.Vector3(),lq:new THREE.Quaternion(),platz:0,zu:0,nr:0});
function schZeig(s){const m=schMesh[s.t];if(s.st===0)return;schO.position.set(s.x,s.y,s.z);schO.quaternion.copy(s.q);schO.scale.setScalar(s.s);schO.updateMatrix();m.setMatrixAt(s.platz,schO.matrix);m.neu=true}
function schRein(s){const m=schMesh[s.t];s.platz=m.liste.length;m.liste.push(s);const q=.78+.4*hash(s.i,s.nr*.37);m.setColorAt(s.platz,tmp.setRGB(q,q*(.97+.05*hash(s.i,2)),q*(.94+.08*hash(s.i,3))));m.count=m.liste.length;m.instanceColor.needsUpdate=true}
function schRaus(s){const m=schMesh[s.t],l=m.liste.pop();if(l!==s){l.platz=s.platz;m.liste[s.platz]=l;const c=m.instanceColor.array;c.copyWithin(s.platz*3,m.liste.length*3,m.liste.length*3+3);m.instanceColor.needsUpdate=true;schZeig(l)}m.count=m.liste.length;m.neu=true}
const schGroesse=s=>{s.s=Math.cbrt(s.v)*SCH_ZOOM[s.t];s.r=s.s*.42};
/* Ganz weg damit (abgeliefert) */
function schWeg(s){if(!s.st)return;schLoesen(s);if(s.be)schAusBe(s);schRaus(s);s.st=0;schAnz--;netzSch(s)}
function schLoesen(s){if(s.schlaf){shPlus(s,-1);s.schlaf=false;s.k=-1}}
function schNeu(t,x,y,z,v,a=0,b=0,c=0){let s=null;if(schAnz<SCHGR)for(let i=0;i<SCHN;i++){schNr=(schNr+1)%SCHN;if(!sch[schNr].st){s=sch[schNr];break}}
  if(!s){/* voll: der nächste Brocken derselben Sorte wird größer, damit nichts verschwindet */let bd=1e9;for(const q of sch)if(q.st===LIEGEN&&q.t===t&&q.v<1.4){const d=Math.hypot(q.x-x,q.z-z)+q.v*14;if(d<bd){bd=d;s=q}}if(!s)return null;schLoesen(s);s.v+=v;schGroesse(s);s.ruh=0;return s}
  s.st=LIEGEN;s.t=t;s.nr=++schAnz;Object.assign(s,{x,y,z,a,b,c,v,k:-1,schlaf:false,ruh:0,be:null,zu:0,alt:0});schGroesse(s);s.q.set(hash(s.i,x)-.5,hash(s.i,z)-.5,hash(x,z)-.5,hash(s.i,v)-.5).normalize();s.w.set((Math.random()-.5)*7,(Math.random()-.5)*7,(Math.random()-.5)*7);schRein(s);schZeig(s);return s}
/* Ein Bauteil mit Volumen v wird zu Brocken, verteilt über seine Größe */
function schuttAus(t,x,y,z,v,hh,vx,vy,vz){if(t<0)return;if(t===0&&Math.random()<.12){schRest[3]+=v*.5;v*=.5;if(schRest[3]>.12){schNeu(3,x,y,z,schRest[3],vx,vy+1,vz);schRest[3]=0}}v+=schRest[t];schRest[t]=0;if(v<SCH_MIN[t]){schRest[t]=v;return}const n=Math.min(5,Math.ceil(v/SCH_MAX[t]));for(let i=0;i<n;i++){const f=(i+.5)/n*2-1,g=hh[0]>hh[2];schNeu(t,x+(g?f*hh[0]*.8:(Math.random()-.5)*hh[0]),y+(Math.random()-.5)*hh[1],z+(g?(Math.random()-.5)*hh[2]:f*hh[2]*.8),v/n,vx+(Math.random()-.5)*2.4,vy+Math.random()*1.6,vz+(Math.random()-.5)*2.4)}changed=true}

/* ---- Behälter ---- */
/* {id, o Maschine, node(), auf: 1 Haufen wächst nach +y, -1 nach -y, x:[von,bis], z halbe Breite, boden(x) Höhe, max() m³, raus() kippt gerade, kante: [x,y] wo es rausfällt, tempo m³ je Sekunde} */
const SBE=[{id:0,o:ex,node:()=>bk,auf:-1,x:[.16,1.06],z:.7,boden:()=>.62,max:()=>cap()*1.12,raus:()=>ex.phi>-1.1,kante:[.7,-.25],tempo:4,g:()=>ex.g},
  {id:3,o:kp,node:()=>bed,auf:1,x:[.1,4.7],z:1.25,boden:()=>.2+(kp.m.boden||0)+clamp(kp.load/kp.cap,0,1)*.7,max:()=>kp.cap*1.15,raus:()=>kp.tilt>.32,kante:[-.75,.35],tempo:7,g:()=>kp.g},
  {id:6,o:rl,node:()=>rlSch,auf:1,x:[.45,1.35],z:1.2,boden:x=>.2-.437*x,max:()=>rl.cap*1.1,raus:()=>rl.tilt>.25,kante:[1.6,.1],tempo:7,g:()=>rl.g}];
const sbVon=id=>SBE.find(b=>b.id===id),schIn=[];
/* Abgestellte und fremd gefahrene Maschinen (PARK) haben eigene Behälter, id 100+n */
const SBQ=[[0,()=>bk,p=>p.zus?zahl(p.zus[1])+zahl(p.zus[2])+zahl(p.zus[3])>-1.1:false],[3,()=>bed,p=>p.tilt>.32],[6,()=>rlSch,p=>p.zus?zahl(p.zus[1])>.25:false]];
function sbKopie(p){if(p.beh)return p.beh;const q=SBQ.find(q=>q[0]===p.i);if(!q)return null;const a=sbVon(p.i),o=a.o,cap=()=>p.m.cap||o.cap||1;return p.beh={id:100+p.n,art:p.i,o:p,node:()=>p.root.paar.get(q[1]()),auf:a.auf,x:a.x,z:a.z,boden:p.i===3?()=>.2+(p.m.boden||0)+clamp(p.load/(p.cap||1),0,1)*.7:a.boden,max:p.i===3?()=>p.cap*1.15:()=>cap()*1.1,raus:()=>q[2](p),kante:a.kante,tempo:a.tempo,g:()=>p.g}}
/* Beim Umsteigen tauschen zwei Maschinen den Platz (flTausch), der Schutt bleibt, wo er liegt */
function sbTausch(p){const a=sbVon(p.i),b=a&&p.i<9&&sbKopie(p);if(b)for(const s of schIn)s.be=s.be===a?b:s.be===b?a:s.be}
const sbMenge=b=>{let v=0;for(const s of schIn)if(s.be===b)v+=s.v;return v};
const sbLast=o=>{let v=0;for(const s of schIn)if(s.be.o===o)v+=s.v;return v};
const sbPasst=(b,v)=>{const l=sbMenge(b)+(b.o&&b.o.load||0)+(b.id===0||b.id===3||b.id===6?steinLast(b.o):0);return l+v*.5<b.max()&&(l+v<=b.max()*1.15||l<.05)};
/* Platz im Behälter: die niedrigste von ein paar Spalten */
function sbPlatz(b,s){const nx=Math.max(1,Math.round((b.x[1]-b.x[0])/.62)),nz2=Math.max(1,Math.round(b.z*2/.62)),F=new Float32Array(nx*nz2),g=b.g(),zx=(b.x[1]-b.x[0])/nx,zz=b.z*2/nz2;for(const q of schIn)if(q.be===b&&q!==s){F[q.sp]+=q.v/(g*g*g)/(zx*zz)*1.15}let m=0,bh=1e9;for(let i=0;i<F.length;i++){const w=F[i]+hash(i,s.i)*.1+Math.abs(((i%nx)+.5)/nx-.5)*.16;if(w<bh){bh=w;m=i}}
  s.sp=m;const x=b.x[0]+((m%nx)+.5+(hash(s.i,7)-.5)*.5)*zx,z=-b.z+((m/nx|0)+.5+(hash(s.i,8)-.5)*.5)*zz;s.lz.set(x,b.boden(x)+b.auf*(F[m]+s.r/g*.55),z)}
function schAuf(s,b){schLoesen(s);const n=b.node();n.updateWorldMatrix(true,false);s.st=FAEHRT;s.be=b;schIn.push(s);s.l.set(s.x,s.y,s.z);n.worldToLocal(s.l);n.getWorldQuaternion(schQ);s.lq.copy(schQ.invert()).multiply(s.q);sbPlatz(b,s);s.zu=0;changed=true;if(Math.random()<.5)klack(clamp(.15+s.v,0,.8),s.x,s.z,true)}
function schAusBe(s){const i=schIn.indexOf(s);if(i>=0)schIn.splice(i,1);s.be=null}
function schAb(s,a,b,c){schAusBe(s);s.st=LIEGEN;s.schlaf=false;s.a=a;s.b=b;s.c=c;s.ruh=0;s.alt=0;s.zu=time+.7;s.w.set((Math.random()-.5)*5,(Math.random()-.5)*5,(Math.random()-.5)*5);changed=true}
function schFahren(dt){const alle=PARK.some(p=>p.beh)?[...SBE,...PARK.filter(p=>p.beh).map(p=>p.beh)]:SBE;for(const b of alle){b.t=(b.t||0)+dt*(b.raus()?b.tempo*b.g():0);if(!b.raus())b.t=0}
  for(let i=schIn.length-1;i>=0;i--){const s=schIn[i],b=s.be;if(b.o.park&&!PARK.includes(b.o)){if(NET.gast)schWeg(s);else schAb(s,0,0,0);continue}const n=b.node(),r=b.raus()&&!NET.gast;if(r){/* rutscht zur Kante und fällt */const w=b.kante;s.lz.x=damp(s.lz.x,w[0],(b.art??b.id)===3||b.lang?1.1:3,dt);if(Math.abs(s.l.x-w[0])<.3||(b.art??b.id)!==3&&!b.lang&&b.t>s.v)s.lz.y=damp(s.lz.y,w[1],6,dt)}
    s.l.x=damp(s.l.x,s.lz.x,9,dt);s.l.y=damp(s.l.y,s.lz.y,9,dt);s.l.z=damp(s.l.z,s.lz.z,9,dt);schV.copy(s.l).applyMatrix4(n.matrixWorld);s.x=schV.x;s.y=schV.y;s.z=schV.z;n.getWorldQuaternion(schQ);s.q.copy(schQ).multiply(s.lq);schZeig(s);
    if(r&&b.t>s.v*.8&&Math.abs(s.l.x-b.kante[0])<((b.art??b.id)===3||b.lang?.9:.6)){b.t-=s.v*.8;const [fx,fz]=fwd(b.o.yaw||0),v=b.o.v||0;schAb(s,fx*v*.8+(Math.random()-.5)*.8,-.6,fz*v*.8+(Math.random()-.5)*.8)}}}

/* ---- Fliegen, rollen, liegen ---- */
const schMasch=[];
function schuttRoll(s,dt){s.alt+=dt;s.b-=(cheat.mond?4:13)*dt;const nass=wlAt(s.x,s.z);if(s.y<nass){const f=Math.exp(-3*dt);s.a*=f;s.b*=f;s.c*=f}s.x+=s.a*dt;s.y+=s.b*dt;s.z+=s.c*dt;if(!inMap(s.x,s.z,-3)){s.x=clamp(s.x,-H+3,H-3);s.z=clamp(s.z,Z0+3,Z1-3);s.a=s.c=0}
  const e=.45,B=(x,z)=>rhAt(x,z)+schuttHoch(x,z),gy=B(s.x,s.z),u=s.y-s.r*.55-gy;if(s.b<0){const t=bedOf(s.x,s.z);if(t&&t!==truck&&!(t.holz&&t.holz.length)&&(t.park||!W.fuhre)&&s.y>t.y+1.1*t.g&&s.y-s.r<t.y+2.6*t.g&&s.zu<time){const b=t.park?sbKopie(t):SBE[1];if(b&&sbPasst(b,s.v)){schAuf(s,b);if(t===kp)kp.stoss=.3;return}}
    for(let i=3;i<SBE.length;i++){const b=SBE[i];if(!b.fang||s.zu>time)continue;const n=b.node();if(!n)continue;schV.set(s.x,s.y,s.z);n.worldToLocal(schV);if(schV.x>b.x[0]-.3&&schV.x<b.x[1]+.3&&Math.abs(schV.z)<b.z+.25&&schV.y>-.1&&schV.y<b.fang&&sbPasst(b,s.v)){schAuf(s,b);return}}}
  if(typeof recNimm==='function'&&recNimm(s))return;
  if(u<0){s.y-=u*Math.min(1,dt*30+.3);const gx=(B(s.x+e,s.z)-B(s.x-e,s.z))/(2*e),gz=(B(s.x,s.z+e)-B(s.x,s.z-e))/(2*e),l=1/Math.sqrt(1+gx*gx+gz*gz),nx=-gx*l,nz=-gz*l,vn=s.a*nx+s.b*l+s.c*nz;
    if(vn<0){const q=(vn<-2.5?1.18:1)*vn;s.a-=q*nx;s.b-=q*l;s.c-=q*nz;if(vn<-3&&Math.random()<.35){if(Math.random()<.4)puff(s.x,gy+.2,s.z,.8+s.v,0xb0a89c,.4);klack(clamp(-vn*.05+s.v*.5,.05,.9),s.x,s.z,s.t===3)}}
    const sp=Math.hypot(s.a,s.b,s.c),steil=Math.hypot(gx,gz),br=(steil>.9?1.5:steil>.6?6:10)*dt;if(sp>br){const f=1-br/sp;s.a*=f;s.b*=f;s.c*=f}else s.a=s.b=s.c=0;
    schA.set(s.c,0,-s.a);const w=schA.length();if(w>.02)s.q.premultiply(schQ.setFromAxisAngle(schA.divideScalar(w),Math.min(.5,w/Math.max(.15,s.r)*dt)));
    if(sp<.5||s.alt>9){if((s.ruh+=dt)>.12){/* hinlegen */const k=shK(s.x,s.z);s.schlaf=true;s.k=k;s.gy=rhAt(s.x,s.z);s.a=s.b=s.c=0;s.alt=0;if(k>=0)shPlus(s,1);netzSch(s)}}else s.ruh=0}
  else{const w=s.w.length();if(w>.05)s.q.premultiply(schQ.setFromAxisAngle(schA.copy(s.w).divideScalar(w),w*dt))}
  schZeig(s)}
const schWach=(s,a,b,c)=>{schLoesen(s);s.alt=0;s.ruh=0;if(a!==undefined){s.a=a;s.b=Math.max(s.b,b);s.c=c}};
/* Wer lag obendrauf? Der rutscht nach */
function schNach(x,y,z){for(const s of sch)if(s.st===LIEGEN&&s.schlaf&&s.y>y-.05&&Math.abs(s.x-x)<1.1&&Math.abs(s.z-z)<1.1&&s.y-s.r*.55-s.gy-schuttHoch(s.x,s.z)>.1)schWach(s)}
/* Passt der Brocken gerade in Löffel oder Schaufel? */
function schGreifen(s){if(s.zu>time)return false;const n=(o,r)=>Math.abs(s.x-o.x)+Math.abs(s.z-o.z)<r*o.g;
  if(ex.phi<-1.2&&!ex.loe&&n(ex,14)&&!(ex.m&&ex.m.art==='grab')){schV.set(s.x,s.y,s.z);bk.worldToLocal(schV);const r=s.r/ex.g;if(schV.x>-.15&&schV.x<1.55+r&&schV.y>-.35-r&&schV.y<.95&&Math.abs(schV.z)<.95&&sbPasst(SBE[0],s.v)){schAuf(s,SBE[0]);return true}}
  if(rl.tilt<.15&&rl.arm<.1&&n(rl,11)){schV.set(s.x,s.y,s.z);rlSch.worldToLocal(schV);const r=s.r/rl.g;if(schV.x>.1&&schV.x<1.55+r&&schV.y>-.7&&schV.y<.8+r&&Math.abs(schV.z)<1.5&&sbPasst(SBE[2],s.v)){schAuf(s,SBE[2]);return true}}
  if(NET.an)for(const p of PARK){if(p.i!==0&&p.i!==6||!p.zus||flFahrer(p)===null||!n(p,14))continue;const b=sbKopie(p),z=p.zus.map(q=>zahl(q)),k=b.node();if(!k)continue;const r=s.r/p.g;schV.set(s.x,s.y,s.z);k.worldToLocal(schV);if((p.i===0?z[1]+z[2]+z[3]<-1.2&&!p.zus[4]&&p.m.art!=='grab'&&schV.x>-.15&&schV.x<1.55+r&&schV.y>-.35-r&&schV.y<.95&&Math.abs(schV.z)<.95:z[1]<.15&&z[0]<.1&&schV.x>.1&&schV.x<1.55+r&&schV.y>-.7&&schV.y<.8+r&&Math.abs(schV.z)<1.5)&&sbPasst(b,s.v)){schAuf(s,b);return true}}return false}
/* Maschinen schieben Schutt vor sich her. Das Schild der Raupe nimmt richtig was mit, alle anderen drängeln ihn nur weg */
function schSchieben(s,dt){for(const [v,j,mass] of schMasch){const dx=s.x-v.x,dz2=s.z-v.z,g=v.g||1;if(Math.abs(dx)+Math.abs(dz2)>8*g||s.y-v.y>2.2*g)continue;const [fx,fz]=fwd(v.yaw),a=dx*fx+dz2*fz,c=dz2*fx-dx*fz,hu=j<7?HULL[j]:v.stoss?[v.stoss[1],v.stoss[2]]:[2,1.5],schild=j===1&&(v.park?v.zus?zahl(v.zus[0]):9:dz.blade)<.6;
    const vorn=(schild?3.4:hu[0])*g+s.r*.6,hin=(v.stoss?v.stoss[0]:hu[0])*g+s.r*.6,br=(schild&&a>1.5?2.1:hu[1])*g+s.r*.6;if(a>vorn||a<-hin||Math.abs(c)>br)continue;const tv=vorn-a,th=a+hin,ts=br-Math.abs(c),sp=Math.abs(v.v||0),m=Math.min(tv,th,ts);if(sp<.12&&m<.3&&s.schlaf)continue;
    if(j===2){if(Math.abs(bi.v)>7&&s.r>.25&&!bi.dead&&cur===2&&netzMein(bi)){bi.dead=1;toast('Gemault!');beep([180,120,80],.12,'sawtooth')}bi.v*=.5}
    schWach(s);const q=m*Math.min(1,dt*16);if(m===ts&&!(schild&&a>1.6)){const d=Math.sign(c)||1;s.x+=-fz*d*q;s.z+=fx*d*q;s.a+=-fz*d*dt*7;s.c+=fx*d*dt*7}else{const d=tv<=th?1:-1,u=(v.v||0)*d>0?(v.v||0)*1.1:d*.4;s.x+=fx*d*q;s.z+=fz*d*q;s.a=damp(s.a,fx*u,14,dt);s.c=damp(s.c,fz*u,14,dt);if(schild)s.y+=dt*.6}
    if(sp>.2&&(j>6||!v.park&&netzMein(v)))v.v*=Math.exp(-dt*s.v*(schild?.16:1.1)*4/Math.max(1,mass));if(v===V[cur]||v===smIch)crunch=Math.max(crunch,.3);return true}return false}
let schPruef=0,schKugelT=0,schWarn=0;
function schutt(dt){if(schW!==W)return;if(schOffen&&pkMap===map)schLadung();if(!schAnz)return;schFahren(dt);schMasch.length=0;for(let i=0;i<V.length;i++)if(!V[i].air&&V[i].hoch<.6)schMasch.push([V[i],i,STOSS[i][3]*(V[i].g||1)**2]);for(const p of PARK)if(p.root.visible)schMasch.push([p,p.i,STOSS[p.i][3]*p.g**2]);if(typeof SM!=='undefined')for(const m of SM)if(m.da&&m.root&&m.root.visible&&m.stoss)schMasch.push([m,9,m.stoss[3]]);
  if(!NET.gast){for(let i=0;i<24;i++){schPruef=(schPruef+1)%SCHN;const s=sch[schPruef];if(s.st===LIEGEN&&s.schlaf&&Math.abs(rhAt(s.x,s.z)-s.gy)>.06)schWach(s)}
    const nahM=schMasch.filter(m=>Math.abs(m[0].v||0)>.05||m[1]===0||m[1]===6||m[0]===smIch);
    for(let i=0;i<SCHN;i++){const s=sch[i];if(s.st!==LIEGEN)continue;let da=false;for(const m of nahM){const v=m[0],r=(m[1]===0?14:8)*(v.g||1);if(Math.abs(s.x-v.x)<r&&Math.abs(s.z-v.z)<r){da=true;break}}if(da){const x=s.x,y=s.y,z=s.z;if(schGreifen(s)){schNach(x,y,z);continue}schSchieben(s,dt)}if(!s.schlaf)schuttRoll(s,dt)}}
  else for(const s of sch)if(s.st===LIEGEN&&!s.schlaf)schGast(s,dt);
  if((schKugelT-=dt)<0){schKugelT=.5;for(const m of schMesh){m.visible=false;const w=isTouch?150:260;for(const s of m.liste)if(Math.abs(s.x-cam.position.x)<w&&Math.abs(s.z-cam.position.z)<w){m.visible=true;break}}}
  for(const m of schMesh)if(m.neu){m.neu=false;m.instanceMatrix.updateRange.count=m.count*16;m.instanceMatrix.needsUpdate=true}}
const netzSch=s=>{if(typeof NET!=='undefined'&&NET.an&&!NET.gast)NET.sch?.add(s.i)};
/* Wie viel liegt in einem Rechteck, Mitte x,z, halbe Maße a,b */
const schMenge=(x,z,a,b)=>{let v=0;for(const s of sch)if(s.st===LIEGEN&&Math.abs(s.x-x)<a&&Math.abs(s.z-z)<b)v+=s.v;return v};

/* ---- Speichern und Laden ---- */
function schuttMerken(){if(schW!==W||NET.gast)return;const l=[],m=schOffen?schOffen.slice():[];for(const s of sch){if(s.st===LIEGEN||s.st===ANLAGE)l.push(Math.round(s.x*10),Math.round(s.z*10),s.t,Math.round(s.v*1000));else if(s.st===FAEHRT&&s.be.id>99&&s.be.o.n<1)l.push(Math.round(s.be.o.x*10),Math.round(s.be.o.z*10)+30,s.t,Math.round(s.v*1000));else if(s.st===FAEHRT)m.push(s.be.id,s.t,Math.round(s.v*1000))}W.tr=l.length?l:null;W.trL=m.length?m:null}
function schuttLeer(){for(const s of sch){s.st=0;s.be=null;s.schlaf=false;s.k=-1}schIn.length=0;schAnz=0;schRest.fill(0);if(shH)shH.fill(0);for(const m of schMesh){m.liste.length=0;m.count=0;m.visible=false}}
let schOffen=null;/* Ladung vom Spielstand: erst drauflegen, wenn auch die abgestellten Maschinen stehen */
function schLadung(){const l=schOffen;schOffen=null;for(let i=0;i+2<l.length;i+=3){const n=l[i],p=n>99&&PARK.find(q=>q.n===n-100),b=n>99?p&&sbKopie(p):sbVon(n),v=l[i+2]/1000;if(!b||!SCH_NAME[l[i+1]]||!(v>0&&v<9))continue;const o=b.o||V[0],s=schNeu(l[i+1],o.x,(o.y||0)+1.5,o.z,v);if(!s)break;if(!b.node())continue;s.st=FAEHRT;s.be=b;schIn.push(s);sbPlatz(b,s);s.l.copy(s.lz);s.lq.copy(s.q)}}
function schuttDress(){schuttLeer();schOffen=null;schW=W;const t=W.tr,l=W.trL;if((map===10||abL.length||Array.isArray(t))&&!shH)shH=new Float32Array(SH_W*SH_H);if(NET.gast)return;
  if(Array.isArray(t))for(let i=0;i+3<t.length;i+=4){const x=t[i]/10,z=t[i+1]/10,ty=t[i+2],v=t[i+3]/1000;if(!(SCH_NAME[ty]&&inMap(x,z,-2)&&v>0&&v<9))continue;const s=schNeu(ty,x,rhAt(x,z)+schuttHoch(x,z)+.2,z,v);if(!s)break;s.w.set(0,0,0);s.y=rhAt(x,z)+schuttHoch(x,z)+s.r*.55;s.schlaf=true;s.k=shK(x,z);s.gy=rhAt(x,z);if(s.k>=0)shPlus(s,1);schZeig(s)}
  if(Array.isArray(l)&&l.length)schOffen=l.slice();
  schKugelT=0}
