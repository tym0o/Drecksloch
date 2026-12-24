/* ---------- Simulation ---------- */
/* Menge ungleich auf n Klumpen verteilen: ein paar dicke Brocken, dazwischen Krümel */
const teilen=n=>{const l=Array.from({length:n},()=>.12+Math.random()**3);let s=0;for(const q of l)s+=q;return l.map(q=>q/s)};
/* Belag unter der Maschine: 0 Acker, 1 Feldweg, 2 Schotterpiste, 3 Teer. BPLUS ist das Tempo-Plus (ersetzt den alten Teer-Bonus) */
const BNAME=["Acker","Feldweg","Schotterpiste","Teer"],BPLUS=[0,.1,.25,.5];
const belag=k=>k<0?0:road[k]||dkN&&dk[k]>-50?3:comp[k]>.7?(gr[k]>.4?2:1):0;
const BT=b=>{const i=Math.min(2,b|0);return 1+BPLUS[i]+(BPLUS[i+1]-BPLUS[i])*(b-i)};
/* Kurz anzeigen, wenn der Belag unter der eigenen Maschine wechselt. Schotter knirscht, Teer summt leise (ueber crunch) */
function belagMeldung(v){if(v!==V[cur]||!playing||paused)return;const b=Math.round(v.bel);if(v.belZ===undefined){v.belZ=b;return}
  v.belZ=b;
  if(Math.abs(v.v)>.5&&v.bel>1.5)crunch=Math.max(crunch,(v.bel<2.5?.14:.05)*Math.min(1,Math.abs(v.v)/3))}
function settleBody(v,hl,hw,dt,k=9){const [fx,fz]=fwd(v.yaw),rx=-fz,rz=fx;const s=(a,b)=>schwimmH(v,v.x+fx*a+rx*b,v.z+fz*a+rz*b,hAt(v.x+fx*a+rx*b,v.z+fz*a+rz*b));
  let so=0,ro=0,bs=0;for(const a of [-hl,0,hl])for(const b of [-hw,hw]){const q=cell(v.x+fx*a+rx*b,v.z+fz*a+rz*b);so+=softK(q)/6;bs+=belag(q)/6;if(q>=0&&road[q])ro+=1/6}so*=1-.6*smooth(1.5,2.5,bs);v.bel=damp(v.bel===undefined?bs:v.bel,bs,4,dt);belagMeldung(v);if(cheat.fest||v.hoch>.3||v.m.schwimmt)so=0;v.soft=damp(v.soft||0,so,3,dt);v.road=ro;
  const fl=s(hl,-hw),fr=s(hl,hw),bl=s(-hl,-hw),br=s(-hl,hw),ml=s(0,-hw),mr=s(0,hw),f=(fl+fr)/2,b=(bl+br)/2,y=Math.max((f+b)/2,(f+b+ml+mr)/4)-(v.soft*v.sink+(v.sunk||0)*v.tief)+(v.hoch||0);
  // gy und hang: ruhige Werte fuer Schild und Steigung. y, pitch und roll federn auf der buckligen Oberflaeche
  if(v.gy===undefined||Math.abs(y-v.gy)>1.5){v.gy=y;v.hang=0}v.gy=damp(v.gy,y,k,dt);v.hang=damp(v.hang||0,Math.atan2(f-b,2*hl),k*.8,dt);feder(v,hl,hw,dt)}
const FED=new Map([[ex,[8.6,.21,.009,.004]],[dz,[9,.23,.009,.004]],[kp,[6.6,.17,.014,.016]],[wz,[10,.26,.007,.005]],[hf,[7.2,.2,.012,.011]],[rl,[7.6,.2,.012,.013]]]); // Haerte, Daempfung, Nicken beim Gasgeben, Neigen in Kurven
/* Wie weit steckt ein Reifen oder eine Kette im Boden, wenn die Maschine so steht (Höhe y, Nicken p, Neigen r)? Negativ heißt Luft darunter */
const STUETZ=[-1,-.5,0,.5,1];
function steckt(v,hl,hw,y,p,r){const [fx,fz]=fwd(v.yaw),tp=Math.tan(p),tr=Math.tan(r);let m=-9;for(const u of STUETZ)for(const w of [-hw,hw]){const a=u*hl;m=Math.max(m,rhAt(v.x+fx*a-fz*w,v.z+fz*a+fx*w)-(y+a*tp-w*tr))}return m}
/* Nase oder Heck vor einer Wand aus Erde? Raupe und Radlader dürfen rein, die schieben ja */
function erdwand(v,hl){if(v===dz||v===rl||v.hoch>.3||!v.v)return false;const s=Math.sign(v.v),L=STOSS[V.indexOf(v)][s>0?1:0]*v.g,[fx,fz]=fwd(v.yaw),y=hAt(v.x+fx*hl*s,v.z+fz*hl*s);let m=-99,j=0;for(const b of [-.9,0,.9]){const p=d=>hAt(v.x+fx*d*s-fz*b*v.g,v.z+fz*d*s+fx*b*v.g),a=p(L+.15);m=Math.max(m,a);j=Math.max(j,a-p(L-.85))}return j>1.4&&m-y>Math.max(.9*v.g,(L-hl)*.95)} // j: nur echte Wände (über 54 Grad) halten auf, Hänge fährt man hoch
/* Kleine Buckel, die im groben Bodenraster fehlen. Hängt am Ort, darum rumpelt dieselbe Stelle immer gleich. v.rau: wie hoch, Teer 0, Acker und Matsch viel, nur beim Fahren */
const RAUH=new Map([[ex,.6],[dz,.6],[kp,1],[wz,.45],[hf,1],[rl,1]]),buckel=(x,z)=>Math.sin(x*1.7+Math.sin(z*1.1)*1.6)*Math.sin(z*1.9+Math.sin(x*.8)*1.9);
function feder(v,hl,hw,dt){const [w0,d0,nick,neig]=FED.get(v),last=v===kp?.18*clamp(kp.load/kp.cap,0,1):0,w=w0*(1-last)/Math.max(1,v.g**.35),d=calm?1:d0,[fx,fz]=fwd(v.yaw),tempo=Math.min(1,Math.abs(v.v)/2.2+Math.abs(v.w)*.7),so=v.soft||0;
  v.rau=damp(v.rau||0,v.hoch>.3?0:RAUH.get(v)*v.g**.5*tempo*(calm?.2:1)*(.12*clamp(1-(v.bel||0)/2.6,0,1)+.1*so),4,dt);const s=(a,b)=>{const x=v.x+fx*a-fz*b,z=v.z+fz*a+fx*b;return schwimmH(v,x,z,rhAt(x,z))+(v.m.schwimmt&&wlAt(x,z)>-90?.05*Math.sin(time*1.7+x*.8+z*.5):0)+(v.rau>.002?v.rau*buckel(x,z):0)};
  const sw=calm?0:so*tempo*(v.hoch>.3?0:1); // Matsch: träges Schwanken, erst eine Seite, dann die andere
  const fl=s(hl,-hw),fr=s(hl,hw),bl=s(-hl,-hw),br=s(-hl,hw),ml=s(0,-hw),mr=s(0,hw),f=(fl+fr)/2,b=(bl+br)/2;v.tiefe=(v.soft*v.sink+(v.sunk||0)*v.tief);
  v.be=damp(v.be||0,clamp((v.v-(v.vA??v.v))/dt,-14,14),9,dt);v.vA=v.v;
  let y=Math.max((f+b)/2,(f+b+ml+mr)/4)-v.tiefe+(v.hoch||0);const pg=Math.atan2(f-b,2*hl),rg=-Math.atan2(fr+mr+br-fl-ml-bl,6*hw),luft=(v===kp?.14:.05)*v.g;
  if(!(v.hoch>.3))y+=clamp(steckt(v,hl,hw,y+v.tiefe,pg,rg)-luft,0,.7*v.g); // auf dem höchsten Punkt aufliegen statt durch den Boden
  const p=Math.atan2(f-b,2*hl)+v.be*nick+(v.lp||0)+sw*.03*Math.sin(time*1.9+v.x*.3),r=-Math.atan2(fr+mr+br-fl-ml-bl,6*hw)+clamp(v.v*v.w,-9,9)*neig+(v.lr||0)+sw*.055*Math.sin(time*1.35+v.z*.3);
  if(Math.abs(y-v.y)>2){v.y=y;v.fy=v.fp=v.fr=0}v.fy=v.fy||0;v.fp=v.fp||0;v.fr=v.fr||0;const q=dt/3,w2=w*w,c=2*w*d;
  for(let i=0;i<3;i++){v.fy+=Math.max(-15,(y-v.y)*w2-c*v.fy)*q;v.y+=v.fy*q;v.fp+=((p-v.pitch)*w2*.8-c*v.fp)*q;v.pitch+=v.fp*q;v.fr+=((r-v.roll)*w2*.8-c*v.fr)*q;v.roll+=v.fr*q}
  v.pitch=clamp(v.pitch,-1.1,1.1);v.roll=clamp(v.roll,-.9,.9);
  if(v.y<y-.2){if(v.fy<-1.2&&v===V[cur]&&playing){shake=Math.max(shake,Math.min(1,-v.fy*.22));crunch=Math.max(crunch,Math.min(.5,-v.fy*.12))}v.y=y-.2;v.fy=Math.max(0,v.fy)}
  if(!(v.hoch>.3)){const t=steckt(v,hl,hw,v.y+v.tiefe,v.pitch,v.roll)-luft-.05;if(t>0){v.y+=Math.min(t,.5);v.fy=Math.max(0,v.fy)}}} // auch beim Federn nie tiefer
/* Alles, was sich nebenbei bewegt: Raeder einzeln, Auspuff, Dreck am Lack */
const PUFF=[[-1.5,3.5,.8],[.95,3,.45],null,[1.75,3.9,1.1],[-.75,3.2,0],[-1.4,3.6,.65],[-1.2,3.4,.8]];
function leben(dt){WIND.value=time;luefterTakt(dt);for(let i=0;i<V.length;i++){const v=V[i],an=i===cur&&playing,q=cell(v.x,v.z),f=FAHR.value[i],tempo=Math.abs(v.v)+Math.abs(v.w||0);
    if(v.mud===undefined)v.mud=.3;if(q>=0&&!v.air){if(v.y<wlAt(v.x,v.z)&&!(v.soft>.3))v.mud=Math.max(.1,v.mud-dt*.25);else if(!road[q]&&!fix[q])v.mud=Math.min(1,v.mud+tempo*dt*(.003+.02*(v.soft||0)+.012*Math.min(1,loose[q]*4)))}f.set(v.x,v.y,v.z,v.mud);
    if(an&&PUFF[i]&&v.m.ton<2){const last=clamp(Math.abs(v.be||0)/5+(i===0?hydV:0)+(i===1?dz.push*2:0)+(v.dreh?.8:0),0,1);if(Math.random()<dt*(1.5+last*16)){lv.set(...PUFF[i]).applyMatrix4((i?v.root:up).matrixWorld);puff(lv.x,lv.y,lv.z,.35+last*.5,last>.4?0x3b3735:0x8b8681,1.6)}}}
  const r0=kp.m.id==='elch'?.763:.7;for(const w of kp.wh){if(w.rotation.order!=='YXZ')w.rotation.order='YXZ';if(w.position.x>2)w.rotation.y=kp.lenk||0;lv.set(w.position.x,0,w.position.z).applyMatrix4(kp.root.matrixWorld);const d=clamp((rhAt(lv.x,lv.z)-(kp.tiefe||0)-lv.y)/kp.g,-.28,.15);w.position.y=damp(w.position.y,(w.r0||r0)+d,24,dt)}
  const [fx,fz]=fwd(bi.yaw),e=(x,z)=>inMap(x,z,-1)?rhAt(x,z)-hAt(x,z):0,a=bi.air?-.05:e(bi.x+fx*.72,bi.z+fz*.72),b=bi.air?-.05:e(bi.x-fx*.72,bi.z-fz*.72);bb.position.y=damp(bb.position.y,(a+b)/2,28,dt);bb.rotation.z=damp(bb.rotation.z,clamp((a-b)/1.44,-.2,.2),24,dt)}
const place=v=>{if(cab&&playing&&v===V[cur])return ruhigStellen(v);v.root.position.set(v.x,v.y,v.z);const z=v!==bi&&v===V[cur]&&playing&&!calm&&G.wackeln&&v.m.ton<2?.0016:0;v.root.rotation.set(v.roll+z*Math.sin(time*83),v.yaw,v.pitch+z*.6*Math.sin(time*71),'YZX');v.root.updateMatrixWorld(true)};
function crawl(v,on,dt,top,hl,gap,wheel){let t=0,s=0;const only=v===ex&&isPro(),wa=!only||hebelT()&&shiftAn(),pf=!only||pad.an;if(on){t=clamp((wa&&K.KeyW||pf&&K.ArrowUp?1:0)-(wa&&K.KeyS||pf&&K.ArrowDown?1:0)+joy.y,-1,1);s=clamp((wa&&K.KeyA||pf&&K.ArrowLeft?1:0)-(wa&&K.KeyD||pf&&K.ArrowRight?1:0)-joy.x*(Math.abs(joy.x)>.25),-1,1)}
  if(TM.an){t=TM.t;s=TM.s}else if(on&&imBattle())[t,s]=btLenken(v);else if(!wheel&&t<0)s=-s; // Ketten rückwärts: A heißt hinten links, wie bei einem Auto
  hebe(v,on&&!TM.an,dt);const climb=clamp(1-Math.max(0,(v.hang||0)*Math.sign(t||1))*.9,.25,1),so=v.soft||0;top*=climb*(1-v.bog*smooth(.05,.75,so))*BT(v.bel||0)*(tot(v)||v.hand?0:1);
  const steil=t?smooth(v.steig,v.steig+.1,(v.hang||0)*Math.sign(t)):0;top*=1-steil;sink(v,on&&(t||s)?1:.08,dt);v.dreh=0;
  /* Schwung: Wer mit Rädern länger geradeaus auf festem Boden Vollgas gibt, schaltet hoch. Bergab schiebt das Gewicht mit, bei Kurven, Matsch und am Berg ist er gleich wieder weg */
  const ab=clamp(-(v.hang||0)*Math.sign(v.v||t||1),0,.5);v.gang=damp(v.gang||0,on&&wheel&&!TM.an&&!imBattle()&&t>.9&&v.v>top*.75&&so<.15&&(v.hang||0)<.12?1-Math.min(1,Math.abs(s)*1.4):0,v.gang>.02&&(Math.abs(s)>.3||t<.5)?1.6:.45,dt);top*=1+.4*v.gang+(calm?0:.7*ab);
  if(v.fest){top=0;s*=.06}if(t&&(v.fest||steil>.6)){v.dreh=t*6;v.tl+=t*4*dt;v.tr+=t*4*dt;if(v.fest)wuehl(v,t,hl,gap,dt);else if(Math.random()<dt*8)puff(v.x,v.y+.3,v.z,1.2)}
  v.lenk=damp(v.lenk||0,s*.5,6,dt);
  if(wheel)s*=clamp(v.v/3.5,-1,1);if(tot(v)||v.hand)s=0;
  const eis=glatt(v)?.22:1;const schwer=v.g*(v===kp?1+.7*(W.fuhre?.6:kp.load/kp.cap)+kp.holz.length*.02:1),zieh=v.hand?7:t*v.v<-.02?2.2:wheel?(t?.75:.6*(1-1.5*ab)):(t?1.5:2.4); // Masse: zaeh anfahren, lang ausrollen
  v.v=damp(v.v,t*top,(zieh/schwer+(so>.4?4:0)+(wheel?steil*10:steil*4))*eis,dt);if(!t&&Math.abs(v.v)<.04)v.v=0;if(erdwand(v,hl)){const q=Math.abs(v.v);if(q>1.2){const [fx,fz]=fwd(v.yaw),s=Math.sign(v.v)*hl*1.4;kracht(v.x+fx*s,v.z+fz*s,v.y,q,v===V[cur]&&playing)}v.v=0}v.w=damp(v.w,s*(wheel?.85:.72),2.6/v.g*(eis<1?.35:1),dt);v.quer=eis<1?clamp(damp(v.quer||0,-v.w*v.v*.9,1.2,dt),-4,4):damp(v.quer||0,Math.abs(v.v)>.3&&!(v.hoch>.3)?-Math.sign(v.roll)*clamp((Math.abs(v.roll)-.2)*(2.2+3*so),0,1.3):0,4,dt);v.yaw+=v.w*dt;const [fx,fz]=fwd(v.yaw);v.x+=(fx*v.v+fz*v.quer)*dt;v.z+=(fz*v.v-fx*v.quer)*dt;
  v.x=clamp(v.x,-H+4,H-4);v.z=clamp(v.z,hinten(v.x),Z1-4);
  v.tl+=(v.v-v.w*gap/2)*dt;v.tr+=(v.v+v.w*gap/2)*dt;
  settleBody(v,hl,gap/2,dt);
  if(Math.abs(v.v)+Math.abs(v.w)>.15&&!(v.hoch>.3)){const rx=-fz,rz=fx;for(const sd of [-1,1])for(let q=-hl;q<=hl;q+=.4)for(const w of [-.2,.2]){const k=cell(v.x+fx*q+rx*(sd*gap/2+w),v.z+fz*q+rz*(sd*gap/2+w));if(k<0||road[k]||dkN&&dk[k]>-50)continue;
      tint[k]=Math.min(1,tint[k]+dt*1.4);wild[k]=Math.max(0,wild[k]-dt*.9);if(map!==4&&!fix[k]&&comp[k]<.6)comp[k]=Math.min(.6,comp[k]+dt*.3*v.g); // Gewicht verdichtet den Boden
      if(!fix[k]&&loose[k]<.13&&comp[k]<.3&&tint[k]>.25&&(bio[k]===0||bio[k]===6)){if(loose[k]<.02){base(k);gr[k]=CM[0];mu[k]=CM[1];sa[k]=CM[2]}loose[k]+=dt*.22} // fester Boden wird aufgewuehlt
      const cm=map===4?.34:.6;if(loose[k]>.03&&comp[k]<cm&&!fix[k]){ // Spurrillen: Material wird zur Seite gedrueckt
        const p=Math.min(loose[k],dt*.45*(1-comp[k])),o=cell(v.x+fx*q+rx*sd*(gap/2+.65),v.z+fz*q+rz*sd*(gap/2+.65));h[k]-=p;loose[k]-=p;if(o>=0)put(o,p*.7,gr[k],mu[k],sa[k]);comp[k]=Math.min(cm,comp[k]+dt*.9)}wake(k)}
    for(let q=-hl;q<=hl;q+=.4)for(let w=-gap/2;w<=gap/2;w+=.4){const k=cell(v.x+fx*q+rx*w,v.z+fz*q+rz*w);if(k>=0&&wild[k]>.4){wild[k]=.4;wake(k)}}
    const g=Math.sign(v.v||1);
    if(so>.3){if(Math.random()<dt*14*so)clump(v.x-fx*hl+(Math.random()-.5)*gap,v.y+.6,v.z-fz*hl+(Math.random()-.5)*gap,-fx*(1+Math.random()*3)*g,2+Math.random()*2.5,-fz*(1+Math.random()*3)*g,0,.06+Math.random()*.08,0,map===1||map===5?1:0,map===2||map===4?1:0)}
    else if(Math.random()<Math.abs(v.v)*dt*2.2)puff(v.x-fx*hl*g,v.y+.2,v.z-fz*hl*g,1.1)}}

const ring=new THREE.Mesh(new THREE.RingGeometry(.62,.8,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthTest:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.renderOrder=9;scene.add(ring);
const rc=new THREE.Raycaster(),lv=new THREE.Vector3();
function pick(){rc.setFromCamera(ptr,cam);const o=rc.ray.origin,d=rc.ray.direction;let t=1;for(;t<90;t+=.35)if(o.y+d.y*t<surf(o.x+d.x*t,o.z+d.z*t))break;let a=t-.35,b=t;for(let i=0;i<7;i++){const m=(a+b)/2;if(o.y+d.y*m<surf(o.x+d.x*m,o.z+d.z*m))b=m;else a=m}aim.set(o.x+d.x*b,0,o.z+d.z*b);const T=overTruck(aim.x,aim.z);if(T){const [fx,fz]=fwd(T.yaw),u=clamp(BO.a,-1.7,1.7)-1.1,w=clamp(BO.b,-.5,.5);aim.x=T.x+fx*u-fz*w;aim.z=T.z+fz*u+fx*w}aim.y=surf(aim.x,aim.z)}

function digger(on,dt){
  const g=ex.g,mc=ex.m.cap;crawl(ex,on,dt,2.3*moS()*ex.m.fahr,1.6*g,2.7*g);place(ex);ex.spin(ex.tl/g,ex.tr/g);
  const sp=hyS(),pro=isPro()&&Number.isFinite(ex.a1)/* nach dem Laden fehlen die Winkel noch, sonst verschwindet der Arm */,ht=hebelT(),arm=!(ht&&shiftAn()),pfa=ht&&(arm||!ex.loe);const kab=on&&!pro&&innen(),rate=kab?kabZiel(ex,dt,3.6*g,9*g,0):0,los=on&&!pinsel.an&&!imBattle();if(on&&!pro&&!kab&&!imBattle())pick();
  // Ziel in Maschinenkoordinaten
  lv.copy(aim);ex.root.worldToLocal(lv);let want=ex.slew,ra=(V[cur]===ex&&!fuss.an?5:3.9)*g,ay=aim.y; // geparkt: Arm eingezogen
  if(on){want=kab?ex.slew:Math.atan2(-lv.z,lv.x);ra=clamp(Math.hypot(lv.x,lv.z),3.6,9)*g}
  const sU=map===10?sbLast(ex):0,sL=steinLast(ex)||(sU>cap()*.6?sU:0),plan0=ex.loe||langsam();if(ex.hz&&(pro||ex.loe||!on||K.Space||ptr.alt||sL))ex.hz=null;if(los&&ptr.fresh&&!ex.hz){ptr.fresh=false;ex.merk=time+2.5;ex.stein=pro||sL||ex.load>cap()*.45||ex.loe?null:steinZiel();ex.act=ex.stein?'stein':(sL||(ex.loe?ex.load>cap()*.15&&overTruck(aim.x,aim.z):ex.load>cap()*.75))?'dump':'dig';ex.p=-1;ex.wait=0}
  if(!los||!ptr.down&&ex.act!=='stein'&&!(ex.act==='dig'&&!plan0&&time<ex.merk))ex.act='';if(on&&!imBattle()&&(K.Space||ptr.alt))ex.act='dump';
  if(pro){want=ex.slew;ex.act='';ex.p=-1}if(ex.act==='stein'&&ex.stein){lv.set(ex.stein.x,ex.stein.y,ex.stein.z);ex.root.worldToLocal(lv);want=Math.atan2(-lv.z,lv.x);ra=Math.hypot(lv.x,lv.z)*g}if(ex.hz)want=ex.slew;const e=wrap(want-ex.slew),was=[ex.slew,ex.a1,ex.a2,ex.a3];ex.sv=pro?damp(ex.sv,on?clamp((arm&&K.KeyA?1:0)-(arm&&K.KeyD?1:0)+pad.sl,-1,1)*1.15*sp:0,4,dt):kab?damp(ex.sv,ex.p>=0||ex.hz?0:rate*sp,7,dt):damp(ex.sv,clamp(e*2.8,-1.35*sp,1.35*sp),6,dt);ex.slew+=ex.sv*dt;
  const plan=ex.loe===1,bs=(1+Math.min(3,S.lv[0])*.09)*(1+(cheat.loeffel-1)*.14);const ws=ex.yaw+ex.slew,[cx,cz]=fwd(ws),at=r=>[ex.x+cx*r,ex.z+cz*r];
  let phi=-3.05,tr=ra+.65*g,ty,dig=false;const lined=Math.abs(e)<.3;
  const hov=(r,q)=>{let m=-99;for(const d of [-.8,0,.8]){const [x,z]=at(r+d*g);m=Math.max(m,surf(x,z),steinOben(x,z))}return m+q*g};
  if(!ex.hz&&!pro&&!plan&&!langsam()&&ex.act==='dig'&&!sL&&ex.load<cap()*.8&&lined&&(ex.wait-=dt)<=0){ex.p=-1;ex.merk=0;zugStart(ra,at)}
  if(ex.hz){dig=ex.hz.da>0;[tr,ty,phi]=zugBahn(dt,sp,bs)}
  else if(ex.act==='dig'&&!sL&&(plan||langsam()&&ex.load<cap()*.98)&&(lined||ex.p>=0)){
    if(ex.p<0){ex.wait-=dt;if(ex.wait<=0){ex.p=0;ex.r0=ra;ex.tw=0;const [x,z]=at(ra);ex.planY=hAt(x,z)-.05*g;ex.tR=ra+.3*g;ex.zug=ex.vM=ex.kor=0;ex.rM=ra;ex.prof=Array.from({length:40},(_,i)=>{const [x,z]=at((2+i*.25)*g);return hAt(x,z)});ex.pS=ws}}
    if(ex.p>=0&&plan){dig=true;phi=-1.95;const tipR=lerp(ex.r0+.3*g,Math.min(ex.r0,3.1*g),ex.p),[x,z]=at(tipR),zi=sollHier(x,z)??ex.planY,l=LB*bs*g; // Planieren: Schneide auf einer Höhe ranziehen
      tr=tipR-l*Math.cos(phi);ty=zi-l*Math.sin(phi)+smooth(.94,1,ex.p)*.7*g;if(ex.p>0||Math.abs((ex.y2+2)*g+ex.y-ty)<.12*g||(ex.tw+=dt)>1.2)ex.p+=dt*.42*sp;if(ex.p>=1){ex.p=-1;ex.wait=.35/sp}}
    else if(ex.p>=0){dig=true; // Abziehen: eine dünne Schicht nach der anderen. Maus zum Bagger ziehen nimmt den Löffel mit, stillhalten zieht ihn langsam von allein, Maus weg hebt ihn an
      ex.vM=damp(ex.vM,clamp((ra-ex.rM)/dt,-12,12),9,dt);ex.rM=ra;phi=lerp(-1.6,-2.4,clamp(ex.load/cap(),0,1));const l=LB*bs*g,bo=ex.prof[clamp(Math.round((ex.tR/g-2)*4),0,39)],dep=(.24+.04*S.lv[0])*g;
      tr=ex.tR-l*Math.cos(phi);lv.set(LB,0,0).applyMatrix4(bk.matrixWorld);const ti=ex.prof[clamp(Math.round((Math.hypot(lv.x-ex.x,lv.z-ex.z)/g-2)*4),0,39)]-dep;ex.zT=damp(ex.zT??ti,ti,18,dt);if(!ex.p)ex.zT=ti;else ex.kor=clamp(ex.kor+(ex.zT-lv.y)*dt*1.6,-.35*g,.35*g);ty=bo-dep-l*Math.sin(phi)+ex.kor;
      if(ex.p>0||lv.y<ex.zT+.2*g&&ex.phi>-1.95-clamp(ex.load/cap(),0,1)*.8||(ex.tw=(ex.tw||0)+dt)>.9){if(ex.vM>-.5)ex.zug+=1.15*sp*g*dt;const zi=Math.max(2.9*g,Math.min(ra+.3*g,ex.r0+.3*g)-ex.zug),a=ex.tR;ex.tR=Math.max(zi,ex.tR-3*sp*g*dt);ex.p=Math.max(.001,ex.p+(a-ex.tR)/(3*g))}
      if(ex.p>=1||ex.tR<=2.95*g||Math.abs(wrap(ws-ex.pS))>.2||ex.vM>1.5&&ex.p>.05){ex.p=-1;ex.wait=.22/sp}}
  }else if(ex.act==='dig')ex.p=-1;
  const gr=ex.act==='stein'?steinGriff(dt,sp,LB*bs*g,ra,e):null;if(gr){phi=gr[2];tr=gr[0]-LB*bs*g*Math.cos(phi);ty=gr[1]-LB*bs*g*Math.sin(phi)}else
  if(!dig&&!ex.hz){if(ex.act==='dump'){phi=-.25;tr=ra-g;ty=hov(ra,2.45)}else ty=hov(ra+.2*g,ex.act==='dig'?1.7:1.75)}
  // Weltziel -> Armhebel (Neigung der Maschine wird ausgeglichen)
  const [tx,tz]=at(tr);lv.set(tx,ty,tz);ex.root.worldToLocal(lv);
  const R0=Math.hypot(lv.x,lv.z)-1.15,Y0=lv.y-2;
  const ease=(c,t,vn,m,a)=>{ex[vn]=damp(ex[vn]||0,clamp((t-c)*7,-m,m),a,dt);return c+ex[vn]*dt};
  if(ex.hz&&ex.hz.da){const f=(c,t,v)=>{const n=damp(c,t,24,dt);ex[v]=clamp((n-c)/Math.max(dt,.001),-6,6);return n};ex.r=f(ex.r,R0,'vr');ex.y2=f(ex.y2,Y0,'vy2');ex.phi=f(ex.phi,phi,'vp')} // im Hub folgt der Arm genau der Bahn
  else{ex.r=ease(ex.r,R0,'vr',6.5*sp,14);ex.y2=ease(ex.y2,Y0,'vy2',6.5*sp,14);ex.phi=ease(ex.phi,phi,'vp',4.6*sp,14)}
  if(pro){const j=(n,a,b,m,lo,hi,key,ax)=>{ex[n]=damp(ex[n]||0,on?clamp((a?1:0)-(b?1:0)+ax,-1,1)*m*sp:0,6,dt);const q=ex[key]+ex[n]*dt;ex[key]=clamp(q,lo,hi);if(q!==ex[key])ex[n]=0};
    j('j1',K.KeyK||pfa&&K.ArrowDown,K.KeyI||pfa&&K.ArrowUp,.62,-.45,1.35,'a1',pad.au);j('j2',arm&&K.KeyW,arm&&K.KeyS,.95,-2.65,-.4,'a2',pad.st);j('j3',K.KeyL||pfa&&K.ArrowRight,K.KeyJ||pfa&&K.ArrowLeft,1.9,-2.6,1.5,'a3',pad.lo);
    ex.r=L1*Math.cos(ex.a1)+L2*Math.cos(ex.a1+ex.a2);ex.y2=L1*Math.sin(ex.a1)+L2*Math.sin(ex.a1+ex.a2);ex.phi=ex.a1+ex.a2+ex.a3}
  let r=Math.max(1.3,ex.r),y=ex.y2,d=Math.hypot(r,y);const mx=L1+L2-.06,mn=2.1;if(d>mx){r*=mx/d;y*=mx/d;d=mx}if(d<mn){r*=mn/d;y*=mn/d;d=mn}
  up.rotation.y=ex.slew;const a1=Math.atan2(y,r)+Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),a2=-(Math.PI-Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1)));
  if(!pro||ex.a1===undefined){ex.a1=a1;ex.a2=a2;ex.a3=ex.phi-a1-a2}bm.rotation.z=ex.a1;stick.rotation.z=ex.a2;bucket.rotation.z=ex.a3;
  bk.scale.set(bs,bs,1+S.lv[0]*.2);tiltrotator(on,dt);ex.root.updateMatrixWorld(true);
  if(map===10&&typeof abBaggerarm==='function')abBaggerarm(dt); // Hauswände halten den Arm auf
  if(pro){const deep=()=>{let m=-9;for(const p of plan?[[LB,0],[1,.6],[.5,.7]]:[[1.6,0],[1.1,.7],[.5,1],[-.1,.5]]){lv.set(p[0],p[1],0).applyMatrix4(bk.matrixWorld);m=Math.max(m,surf(lv.x,lv.z)-lv.y)}return m};let d=deep();
    const stell=w=>{[ex.slew,ex.a1,ex.a2,ex.a3]=w;up.rotation.y=ex.slew;bm.rotation.z=ex.a1;stick.rotation.z=ex.a2;bucket.rotation.z=ex.a3;ex.root.updateMatrixWorld(true)},voll=ex.load>=cap()*.98;
    /* Setzt der Löffel zu flach oder ganz zugedreht auf, drückt ihn der Boden in den Grabwinkel. Sonst klemmt er nur und nichts geht kaputt */
    let hilf=false;if(!plan&&!voll&&d>.03&&on){const zu=(K.KeyL||pfa&&K.ArrowRight?1:0)-(K.KeyJ||pfa&&K.ArrowLeft?1:0)+pad.lo,runter=(K.KeyI||pfa&&K.ArrowUp)||pad.au<-.05||arm&&K.KeyS||pad.st<-.05,w=ex.phi>-1&&ex.phi<1.6&&zu<.15?-1:ex.phi<-2.8&&ex.load<cap()*.4&&runter&&zu>-.15?1:0;
      if(w&&(runter||w<0&&zu<-.05)){stell([ex.slew,ex.a1,ex.a2,clamp(ex.a3+w*2.4*sp*dt,-2.6,1.5)]);ex.j3=0;was[3]=ex.a3;d=deep();hilf=true}}
    /* Zu tief: nur das Gelenk anhalten, das weiter reindrückt. Der Rest bewegt sich weiter und gräbt sich frei */
    const grenz=Math.max((plan||!voll)&&(ex.phi<-.8||hilf)?plan?.55:.85*g:.1,(ex.pen||0)+.0005);
    if(d>grenz){const neu=[ex.slew,ex.a1,ex.a2,ex.a3];let ok=false;for(const s of [[1],[2],[0],[1,2],[3],[0,1,2],[1,2,3]]){stell(neu.map((v,i)=>s.includes(i)?was[i]:v));if(deep()<=grenz){for(const i of s)ex[['sv','j1','j2','j3'][i]]=0;ok=true;break}}
      if(!ok){stell(was);ex.sv=ex.j1=ex.j2=ex.j3=0}}
    ex.pen=deep();dig=ex.pen>(plan?-.15:.02)&&(hilf||ex.phi<-.8&&ex.phi>-3.05);ex.hilf=hilf;ex.vr=(ex.j2||0)*4;ex.vy2=(ex.j1||0)*6;ex.vp=(ex.j3||0)*2}
  hydV=damp(hydV,clamp(Math.abs(ex.vr)/6+Math.abs(ex.vy2)/6+Math.abs(ex.vp)/5+Math.abs(ex.sv)/3,0,1),10,dt);
  // Arm und Ladung druecken den Bagger auf den Ketten hin und her
  {const c=Math.cos(ex.slew),s=Math.sin(ex.slew),l=.004+.022*Math.min(1,ex.load/cap())*clamp(ex.r/6,.4,1.2);ex.lp=-l*c;ex.lr=-l*s;const q=clamp(((ex.vy2||0)-(ex.vyA||0))*.035+((ex.vr||0)-(ex.vrA||0))*.02,-.12,.12);ex.vyA=ex.vy2;ex.vrA=ex.vr;ex.fp-=q*c;ex.fr-=q*s}
  // Schneiden
  let got=0;ex.tip=null;if(dig){lv.set(1.2,.3,0).applyMatrix4(bk.matrixWorld);ex.tip=[lv.x,lv.y,lv.z]}if(plan&&dig){got=planSchnitt(!pro);if(got>0){S.dug+=got;ESK.m+=got;if(Math.random()<.2)puff(ex.tip[0],ex.tip[1]+.5,ex.tip[2],.9);shake=Math.max(shake,.15)}}
    else if(dig&&(ex.hz||!sL&&ex.load<cap())){if(ex.hz)got=zugSchnitt(cx,cz);else if(pro)got=hebelSchnitt(cx,cz,dt,sp);else{const n=Math.ceil((8+S.lv[0]*2)*Math.max(1,g)),w=.8;let rest=cap()*.42*sp*dt/(C*C);for(const bp of [[1.6,0],[1.35,.25]])for(let i=0;i<=n;i++){lv.set(bp[0],bp[1],-w+2*w*i/n).applyMatrix4(bk.matrixWorld);const k=cell(lv.x,lv.z);if(k<0)continue;const oz=erzHier(k,h[k]),hard=oz?erzHart(oz):bio[k]===3&&loose[k]<.02?3.2:1+Math.max(0,h0[k]-h[k])*.12;
      const room=Math.min(rest,(cap()-ex.load)/(C*C));if(room<=0)break;const q=cut(k,Math.max(lv.y,ex.zT??-99),Math.min(.02*sp*Math.max(1,Math.sqrt(mc))/hard,room));if(q>0){got+=q;rest-=q/(C*C);if(bio[k]===3){W.rock=(W.rock||0)+q;if(hard>3&&!oz)felsStein(q,lv.x,lv.y,lv.z)}fillUp(ex,oz?q*.5:q,CM[0],CM[1],CM[2])}depth=Math.max(depth,h0[k]-h[k]);if(bio[k]!==1&&h[k]<wl[k]-.2)hitW=true}}
    if(got>0){const q=(Math.random()*1.6-.1)*dt*4;ex.fp-=q*Math.cos(ex.slew);ex.fr-=q*Math.sin(ex.slew);S.dug+=got;ESK.m+=got;lv.set(1.5,0,0).applyMatrix4(bk.matrixWorld);for(let i=0;i<2;i++)if(Math.random()<.2)clump(lv.x+(Math.random()-.5),lv.y+.5,lv.z+(Math.random()-.5),(Math.random()-.5)*2.5,1.5+Math.random()*2,(Math.random()-.5)*2.5,0,.05+Math.random()*.09,...ex.mx);if(Math.random()<.2)puff(lv.x,lv.y+.6,lv.z,1);shake=Math.max(shake,.35);if(Math.random()<(isTouch?.25:.5)){const a=bk.matrixWorld.elements;lv.set(1.45,.02,(Math.random()-.5)*1.5).applyMatrix4(bk.matrixWorld);clump(lv.x,lv.y+.12,lv.z,-a[0]*1.6,-a[1]*1.6+1,-a[2]*1.6,0,.07+Math.random()*.1,...ex.mx)}}
    if(ex.load>=cap()*.98&&!plan)ex.p=-1;if(ex.load>=cap()*.98&&!ex.full){ex.full=true;beep([520,780],.07)}}
  if(ex.load<cap()*.7)ex.full=false;
  crunch=damp(crunch,got>0?.55:0,got>0?20:7,dt);
  // Auskippen
  if(ex.load>cap()*.8&&Math.abs(ex.sv)>.9&&Math.random()<dt*16){lv.set(.6+Math.random()*.6,-.1,(Math.random()-.5)*1.7).applyMatrix4(bk.matrixWorld);clump(lv.x,lv.y,lv.z,0,0,0,0,.04+Math.random()*.06,...ex.mx)}
  if(ex.load>0&&(pro?ex.phi>-.75&&!ex.hilf:ex.act==='dump'&&ex.phi>-1.45&&Math.abs(e)<.5)){const out=Math.min(ex.load,cap()*dt*1.7*sp);ex.load-=out;const n=Math.min(8,Math.ceil((2+(Math.random()*2|0))*Math.max(1,mc))),tl=teilen(n);for(let i=0;i<n;i++){lv.set(.35+Math.random()*1,.1+Math.random()*.3,(Math.random()-.5)*1.5).applyMatrix4(bk.matrixWorld);clump(lv.x,lv.y,lv.z,cx*.6+(Math.random()-.5)*.6,-1,cz*.6+(Math.random()-.5)*.6,out*tl[i],.1+Math.random()*.13,...ex.mx)}if(ex.load<.01)ex.load=0;crunch=Math.max(crunch,.3)}
  zeigLoeffel();
  // Fundstuecke
  if(got>0||ex.act==='dig'||pro){lv.set(1.2,.3,0).applyMatrix4(bk.matrixWorld);for(const q of finds)if(!q.got&&Math.hypot(q.x-lv.x,q.y-lv.y,q.z-lv.z)<1.35*Math.max(1,g)&&hAt(q.x,q.z)<q.y+.45){q.got=true;W.found.push(q.i);earn(q.k[1],q.k[0]+' gefunden!')}}
  const [rx,rz]=at(ra);ring.visible=on&&playing&&!isTouch&&!pro&&!pinsel.an;ring.position.set(rx,surf(rx,rz)+.08,rz);ring.material.color.setHex(overTruck(rx,rz)?0x8dff5a:ex.full?0xff6a2a:0xffffff)}

function zeigLoeffel(){const f=ex.zf=damp(ex.zf||0,clamp(ex.load/cap(),0,1),9,ddt);fill.visible=f>.02;mixCol(fill.material.color,...ex.mx);fill.position.set(.66,.5-f*.32,0);fill.scale.set(.42+f*.16,.2+f*.32,.6+f*.2);}
function zeigMulde(){const f=clamp(kp.load/kp.cap,0,1);kp.fill.visible=f>.01&&kp.m.art!=='mischer';mixCol(kp.fill.material.color,...kp.mx);kp.fill.position.set(2.4-kp.tilt*.8,.15+f*.7+(kp.m.boden||0),0);kp.fill.scale.set(2.6,.2+f*.8,1.36)}
function dozer(on,dt){const g=dz.g,gra=dz.m.art==='grader',sb=gra?.95:3,ab=TM.an?TM.low:on&&ptr.down&&!ptr.alt&&!pinsel.an,[px,pz]=fwd(dz.yaw),plan=ab&&trasseHoehe(dz.x+px*3*g,dz.z+pz*3*g)!==null,low=ab&&!plan,spread=TM.an?plan:on&&(K.Space||ptr.alt||plan)||gra&&low,fein=gra&&low&&!K.Space&&!ptr.alt; // auf einer Trasse hält das Schild von allein die Sollhöhe

  crawl(dz,on,dt,(3.1*moS()*dz.m.fahr)*(1-clamp(dz.push*1.6,0,.55)),(gra?2.6:1.5)*g,2.3*g,gra);place(dz);if(gra)artRad(dz,dz.m,(dz.v+(dz.dreh||0))*dt/g);else dz.spin(dz.tl/g,dz.tr/g);
  if(!spread)dz.grade=dz.gy+.03;else if(fein)dz.grade=damp(dz.grade??dz.gy,dz.gy+.01,2.6,dt); // der Grader zieht glatt und gräbt sich nicht ein
  if(!spread){}else{const [gx,gz]=fwd(dz.yaw),ty=trasseHoehe(dz.x+gx*3*g,dz.z+gz*3*g);if(ty!==null)dz.grade=ty}dz.blade=damp(dz.blade,low?0:spread?clamp(dz.grade-dz.gy,-.2,.55):.85*g*(gra?.55:1),7,dt);if(gra){arm.rotation.z=0;arm.position.y=ARM_Y+clamp(dz.blade/g-.02,-.15,.5)}else arm.rotation.z=Math.asin(clamp((dz.blade-.05)/3/g,-.2,.5));dz.root.updateMatrixWorld(true);
  dz.sl=damp(dz.sl,dz.hang,1.2,dt);let mv=0;const [fx,fz]=fwd(dz.yaw),rx=-fz,rz=fx;
  if(dz.blade<.6&&dz.v>.05){const by=spread?Math.max(dz.grade,dz.gy-.8):dz.gy+Math.sin(dz.sl)*sb*g+dz.blade-.05;
    const bb2=1.95*g;if(gra)mv=graderSchild(by,dt);else for(let s=-bb2;s<=bb2;s+=.2){let v=0;const A=[0,0,0];for(const a of [sb-.4,sb-.2,sb,sb+.2]){const k=cell(dz.x+fx*a*g+rx*s,dz.z+fz*a*g+rz*s);if(k<0)continue;const q=cut(k,by,bio[k]===3&&loose[k]<.02?.01:.4);if(q>0){v+=q;comp[k]=.4;for(let i=0;i<3;i++)A[i]+=(CM[i]-A[i])*q/v}}if(v>0){mv+=v;v*=plan?.68:.86;dz.sp=(dz.sp||0)+v*.163;const q=cell(dz.x+fx*(sb+.75)*g+rx*s,dz.z+fz*(sb+.75)*g+rz*s);if(q<0)continue;for(const [o,w] of [[0,.5],[1,.15],[-1,.15],[N,.1],[-N,.1]]){const d=v*w/(C*C);put(q+o,d,A[0],A[1],A[2]);mob[q+o]=12}}}
    while(dz.sp>.03){const v=Math.min(dz.sp,.03+Math.random()*.04),s=(Math.random()*3.6-1.8)*g,x=dz.x+fx*(sb+.5)*g+rx*s,z=dz.z+fz*(sb+.5)*g+rz*s,k=Math.max(0,cell(x,z));dz.sp-=v;clump(x,hAt(x,z)+.35,z,fx*(dz.v+1.2),1.4,fz*(dz.v+1.2),v,0,gr[k],mu[k],sa[k])}
    if(mv>0&&Math.random()<.3)puff(dz.x+fx*(sb+.6)+rx*(Math.random()*4-2),dz.y+.6,dz.z+fz*3.6+rz*(Math.random()*4-2),1.2);
    if(mv>0)for(const q of finds)if(!q.got&&Math.hypot(q.x-dz.x-fx*sb*g,q.z-dz.z-fz*sb*g)<1.8*g&&hAt(q.x,q.z)<q.y+.3){q.got=true;W.found.push(q.i);earn(q.k[1],q.k[0]+' gefunden!')}}
  if(mv>0)dz.fp-=(Math.random()*1.4-.2)*dt*3;
  dz.push=damp(dz.push,mv*2.2/dz.m.cap,6,dt);if(on){crunch=damp(crunch,clamp(dz.push*1.5,0,.6),8,dt);hydV=0}}

/* Streuen: beim Kippen und Vorwaertsfahren (ueber 0,5 m/s) legt der Kipper eine gleichmaessige Schicht von 15 cm, so breit wie die Mulde */
let streuTipp=0;
function streuen(dt){const g=kp.g,out=Math.min(kp.load,.15*3.2*g*kp.v*dt,kp.cap*.417*dt);if(out<=0)return;kp.load-=out;if(kp.load<.02)kp.load=0;bed.updateMatrixWorld(true);lv.set(-.3,0,0).applyMatrix4(bed.matrixWorld);
  const [fx,fz]=fwd(kp.yaw),rx=-fz,rz=fx,ks=[];for(let s=-1.6*g;s<=1.61*g;s+=C){const k=cell(lv.x+rx*s,lv.z+rz*s);if(k>=0)ks.push(k)}
  if(ks.length){const d=out/(ks.length*C*C);for(const k of ks){put(k,d,kp.mx[0],kp.mx[1],kp.mx[2]);mob[k]=6}}
  if(Math.random()<dt*10)clump(lv.x,lv.y+.3,lv.z,-fx*.5,-.5,-fz*.5,0,.08+Math.random()*.08,...kp.mx);crunch=Math.max(crunch,.4)}
/* Verschleiss: ein voller Kipper faehrt Feldweg und Schotter ausserhalb von Teer langsam kaputt, Walzen repariert es */
function verschleiss(v,dt){if(v.load<v.cap*.5||Math.abs(v.v)<.5)return;const [fx,fz]=fwd(v.yaw),rx=-fz,rz=fx,dist=Math.abs(v.v)*dt;for(const s of [-.9*v.g,.9*v.g]){const k=cell(v.x+rx*s,v.z+rz*s),b=belag(k);if(b===1||b===2){comp[k]=Math.max(0,comp[k]-(b===1?.05:.01)*dist);wake(k)}}}
function tipper(on,dt){const art=kp.m.art,low=TM.an?TM.low:!(art==='tief'&&kp.auf)&&on&&(ptr.down&&!pinsel.an||K.Space||ptr.alt),[fx,fz]=fwd(kp.yaw);
  crawl(kp,on,dt,7*moS()*kp.m.fahr*(1-kp.load/kp.cap*.24)*(low?.45:1)*(1-clamp(kp.push||0,0,.6)),2.3*kp.g,2.4*kp.g,true);place(kp);verschleiss(kp,dt);pfluegen(dt);holzAb(dt);
  kp.tilt=damp(kp.tilt,low&&art!=='mischer'?.92:0,low?2.4:2.2,dt);bed.rotation.z=kp.tilt+(kp.tilt<.05?clamp(Math.abs(kp.fy||0)*.025,0,.04)*(1-kp.load/kp.cap*.7):0);
  if(kp.load>kp.cap*.7&&(kp.fy||0)>.9&&Math.random()<dt*14){lv.set(Math.random()*4.5,1.6,Math.random()<.5?-1.6:1.6).applyMatrix4(bed.matrixWorld);clump(lv.x,lv.y,lv.z,fx*kp.v*.6,1.2,fz*kp.v*.6,0,.06+Math.random()*.08,...kp.mx)} // Ladung huepft ueber die Bordwand
  for(const w of kp.wh)w.rotation.z-=(kp.v+(kp.dreh||0))*dt/(w.r0||.7)/kp.g;
  if(art==='mischer')betonAus(on,low,dt);
  else if(low&&kp.tilt>.35&&kp.load>0&&kp.v>.5)streuen(dt);
  else if(low&&kp.tilt>.35&&kp.load>0){if(Math.abs(kp.v)<.3&&!streuTipp&&!TM.an){streuTipp=1;hinweis("Beim Kippen losfahren streut gleichmäßig")}const out=Math.min(kp.load,kp.cap*.417*dt),nk=clamp(Math.round(kp.cap/7),3,9),tl=teilen(nk);kp.load-=out;bed.updateMatrixWorld(true);for(let i=0;i<nk;i++){lv.set(-.3+Math.random()*.4,.35+Math.random()*.4,(Math.random()-.5)*2.4).applyMatrix4(bed.matrixWorld);clump(lv.x,lv.y,lv.z,-fx*1.4+kp.v*fx,-.8,-fz*1.4+kp.v*fz,out*tl[i],.1+Math.random()*.12,...kp.mx)}if(kp.load<.02)kp.load=0;crunch=Math.max(crunch,.4)}
  else if(on)crunch=damp(crunch,0,6,dt);
  const sl=SILOS().find(q=>Math.hypot(kp.x-fx*1.1*kp.g-q.x,kp.z-fz*1.1*kp.g-q.z)<(kp.g>1.4?18:3.4));if(sl&&kp.load<kp.cap&&!low&&!kp.holz.length&&!W.fuhre){fillUp(kp,Math.min(kp.cap*.75*dt,kp.cap-kp.load),1,0,0);crunch=.5;const dick=kp.g>1.4,sx=dick?kp.x-fx*1.1*kp.g:sl.x,sz=dick?kp.z-fz*1.1*kp.g:sl.z; /* Riesen passen nicht drunter, denen reicht es, davor zu stehen */for(let i=0;i<2;i++)clump(sx+(Math.random()-.5)*.8,dick?kp.y+4.6*kp.g:(sl.y===undefined?4:sl.y+3),sz+(Math.random()-.5)*.8,0,-3,0,0,.08+Math.random()*.1,1,0,0);if(kp.load>=kp.cap-.01&&on&&!TM.an){beep([520,780],.07);toast(art==='mischer'?'Voll mit Beton':'Voll mit Schotter')}}
  zeigMulde();if(on)hydV=damp(hydV,low?.7:0,6,dt)}

/* Boeschung: neben der Walze wird der Rand zu einer Schraege von hoechstens 1:1,5 gedrueckt, Material wird nur verschoben */
function boeschung(wz,fx,fz,rx,rz,g,dt){const mv=(k,d)=>{h[k]+=d;if(loose[k]>0)loose[k]=Math.max(0,loose[k]+d);comp[k]=Math.min(1,comp[k]+.01);wake(k)},ok=k=>k>=0&&!road[k]&&!fix[k]&&softK(k)<.6&&h[k]>wlAt(P[k*3],P[k*3+2])+.1,r=Math.min(.04,dt*.25);
  for(const a of [-1.2*g,0,1.2*g])for(const sd of [-1,1]){let kp=cell(wz.x+fx*a+rx*sd*1.2*g,wz.z+fz*a+rz*sd*1.2*g);for(let s=.4;s<=1.21;s+=.4){const k=cell(wz.x+fx*a+rx*sd*(1.2*g+s),wz.z+fz*a+rz*sd*(1.2*g+s));if(k<0||kp<0)break;if(ok(k)&&ok(kp)){const e=Math.abs(h[k]-h[kp])-.267;if(e>0){const d=Math.min(r,e/2)*Math.sign(h[kp]-h[k]);mv(k,d);mv(kp,-d)}}kp=k}}}
function roller(on,dt){const tar=false; // Teeren macht nur noch die Teermaschine, die Walze walzt fest
  const g=wz.g;crawl(wz,on,dt,3.2*moS()*wz.m.fahr*(tar?.7:1),1.75*g,2*g,true);place(wz);wz.dist+=wz.v*dt;for(const d of drums)d.rotation.z-=(wz.v+(wz.dreh||0))*dt/.8/g;
  let need=0,cs=0,cnt=0;const [fx,fz]=fwd(wz.yaw),rx=-fz,rz=fx,dash=(Math.floor(wz.dist/1.7)%2)===0;
  for(const a of [-1.75*g,1.55*g,1.95*g]){let m=0,n=0;const ks=[];for(let s=-1.2*g;s<=1.21*g;s+=.2){const k=cell(wz.x+fx*a+rx*s,wz.z+fz*a+rz*s);if(k<0)continue;ks.push([k,s]);m+=h[k];n++;cs+=comp[k];cnt++}
    if(Math.abs(wz.v)<.08||!n)continue;m/=n;for(const [k,s] of ks){if(!road[k]&&!fix[k]&&softK(k)<.6){const d=clamp((m-h[k])*Math.min(1,dt*5),-.03,.03);h[k]+=d;if(loose[k]>0)loose[k]=Math.max(0,loose[k]+d);comp[k]=Math.min(1,comp[k]+dt*1.5*wz.m.cap);mob[k]=0;wild[k]=Math.max(0,wild[k]-dt*2)}
      if(tar){if(road[k]||fix[k]||comp[k]>.5&&softK(k)<.25&&sa[k]*loose[k]<.15)road[k]=Math.abs(s)<.12?(dash?2:1):road[k]===2?2:1;else need++}wake(k)}}
  if(Math.abs(wz.v)>.08)boeschung(wz,fx,fz,rx,rz,g,dt);
  wz.cp=damp(wz.cp,cnt?cs/cnt:0,6,dt);wz.need=tar&&need>9?1:0;if(on){crunch=damp(crunch,Math.abs(wz.v)*.05,6,dt);hydV=0;if(tar&&!wz.need&&Math.abs(wz.v)>.3&&Math.random()<dt*9)puff(wz.x-fx*2.2,wz.y+.5,wz.z-fz*2.2,.9,0xe8e4de,1.2)}}

function bike(on,dt){const G=cheat.mond?4.5:14.5,n=3;dt/=n;for(let q=0;q<n;q++){
  const t=on?clamp((K.KeyW||K.ArrowUp||ptr.alt?1:0)-(K.KeyS||K.ArrowDown?1:0)+joy.y,-1,1):0,s=on?clamp((K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0)-joy.x,-1,1):0;
  if(bi.dead>0){bi.dead-=dt;bi.v=damp(bi.v,0,6,dt)}
  bi.st=damp(bi.st,s,8,dt);const [fx,fz]=fwd(bi.yaw),gr=(a)=>hAt(bi.x+fx*a,bi.z+fz*a);
  if(!bi.air){const q=cell(bi.x,bi.z),so=cheat.fest?0:softK(q),wet=bi.y<wlAt(bi.x,bi.z);bi.soft=damp(bi.soft||0,so,8,dt);bi.v-=bi.v*so*2.2*bi.m.bog*dt;sink(bi,Math.abs(bi.v)<6?(t?1:.3):0,dt);if(bi.fest){bi.v=damp(bi.v,0,9,dt);if(t){bi.wh-=t*22*dt;wuehl(bi,t,.8,.3,dt)}}if(q>=0&&bio[q]===8&&loose[q]<.12&&Math.abs(bi.v)>3)eisZeit+=dt;bi.bel=damp(bi.bel||0,belag(q),6,dt);const vm=19*BT(bi.bel||0)*bi.m.fahr*cheat.tempo,acc=bi.hand?-clamp(bi.v*6,-20,20):bi.dead>0||bi.fest||t>0&&tot(bi)?0:t>0?t*10.5*cheat.tempo*bi.m.cap*(1-bi.v/vm):t<0?(bi.v>.5?-22:bi.v>-4?-6:0):-bi.v*.5;bi.v+=(acc-G*.75*Math.sin(bi.gp)-(wet?bi.v*2:0))*dt;if(!t&&Math.abs(bi.v)<.25&&Math.abs(bi.gp)<.3)bi.v=0;
    bi.yaw+=bi.st*2.5*clamp(bi.v/4,-1,1)*(1-bi.v/38)*dt}else bi.yaw+=bi.st*.7*dt;
  bi.x+=fx*bi.v*dt;bi.z+=fz*bi.v*dt;const lx=clamp(bi.x,-H+2,H-2),lz=clamp(bi.z,hinten(lx),Z1-2);if(lx!==bi.x||lz!==bi.z){bi.x=lx;bi.z=lz;bi.v*=.9}
  const f=gr(.72),b=gr(-.72),g=(f+b)/2-((bi.soft||0)*.22+(bi.sunk||0)*bi.tief);bi.gp=damp(bi.gp,Math.atan2(f-b,1.44),22,dt);
  if(cheat.flug&&on&&K.ShiftLeft){if(!bi.air){bi.air=dt;bi.rot=0;bi.arm=0}bi.vy=Math.min(9,bi.vy+32*dt)}if(bi.air){bi.air+=dt;bi.vy-=G*dt;bi.y+=bi.vy*dt;if(t<=0)bi.arm=1;const dp=t&&(t<0||bi.arm)?-t*7.4*bi.m.flip*dt:wrap(Math.atan2(bi.vy,Math.max(4,bi.v))*.8-bi.pitch)*1.8*dt;bi.pitch+=dp;bi.rot+=dp;
    if(bi.y<=g){const diff=Math.abs(wrap(bi.pitch-bi.gp)),im=bi.vy;bi.y=g;for(let i=0;i<5;i++)puff(bi.x,g+.2,bi.z,1.2);shake=Math.max(shake,clamp(-im/12,0,1));
      if(diff>1.15){bi.dead=1;bi.v*=.15;if(on){toast('Gemault!');beep([180,120,80],.12,'sawtooth')}}
      else if(on){const fl=Math.round(Math.abs(bi.rot)/6.283);bestAir=Math.max(bestAir,bi.air);if(fl){flips+=fl;earn(fl*200+bi.air*50|0,(fl>1?fl+'x ':'')+(bi.rot>0?'Backflip!':'Frontflip!'))}else if(bi.air>.75)earn(bi.air*50|0,bi.air.toFixed(1).replace('.',',')+' s Flug')}
      bi.pitch=bi.gp+wrap(bi.pitch-bi.gp)*(diff>1.15?0:1);bi.air=0;bi.vy=0}}
  else{const sv=(g-bi.y)/dt,yb=bi.y+bi.vy*dt-.5*G*dt*dt;if(yb>g+.01&&bi.v>4&&bi.vy>sv+.5){bi.air=dt;bi.rot=0;bi.arm=0;bi.y=yb}else{bi.y=g;bi.vy=damp(bi.vy,clamp(sv,-20,15),30,dt)}bi.pitch=damp(bi.pitch,bi.gp,18,dt)}
  bi.wh-=bi.v*dt/.38}
  dt*=n;if(bi.m.art==='quad'){const [qx,qz]=fwd(bi.yaw),l=rhAt(bi.x+qz*.52,bi.z-qx*.52),r=rhAt(bi.x-qz*.52,bi.z+qx*.52);bi.roll=damp(bi.roll,bi.air?bi.roll*.9:-Math.atan2(r-l,1.04)+bi.st*clamp(bi.v/12,0,1)*.07,12,dt);artRad(bi,bi.m,bi.v*dt)}else bi.roll=damp(bi.roll,-bi.st*clamp(bi.v/12,0,1)*.65,9,dt);place(bi);for(const w of wheels)w.rotation.z=bi.wh;rider.rotation.x=bi.roll*-.25;rider.position.y=bi.air?.1:0;
  if(!bi.air&&Math.abs(bi.v)>2){const k=cell(bi.x,bi.z);if(k>=0&&tint[k]<.9){tint[k]=Math.min(1,tint[k]+.1);wild[k]=Math.max(0,wild[k]-.06);wake(k)}if(Math.random()<bi.v*dt*1.6){const [fx,fz]=fwd(bi.yaw);puff(bi.x-fx*.9,bi.y+.15,bi.z-fz*.9,.8);clump(bi.x-fx*.8,bi.y+.2,bi.z-fz*.8,-fx*2,2.5,-fz*2,0,.05)}}
  if(on){crunch=damp(crunch,bi.air?0:clamp(bi.v/60,0,.2),8,dt);
    if(gates.length>1){if(lapT>=0)lapT+=dt;const g=gates[gi];if(Math.hypot(bi.x-g.x,bi.z-g.z)<2.9){if(gi===0){if(lapT>0){const nb=!W.best||lapT<W.best;if(nb)W.best=lapT;earn(100,nb?'Bestzeit '+lapT.toFixed(2).replace('.',',')+' s':'Runde '+lapT.toFixed(2).replace('.',',')+' s')}lapT=0}else beep([880],.08);gi=(gi+1)%gates.length}}}}

/* Laster blendet an den Kartenenden langsam aus und ein: eigene Kopien der Materialien, damit nichts anderes mitblass wird */
let lasterM=null,lasterA=1;
function lasterBlass(t){if(!lasterM){const k=new Map(),l=[];t.root.traverse(o=>{if((o.isMesh||o.isLineSegments)&&o!==t.fill){const m=o.material;if(!k.has(m)){const c=m.clone();k.set(m,c);l.push([c,m.opacity,m.transparent])}o.material=k.get(m)}});lasterM=l}
  const a=clamp(Math.min((H-9-t.x)/30,(t.x-(9-H))/30),0,1);if(Math.abs(a-lasterA)<.004&&!(a>=1&&lasterA<1))return;lasterA=a;
  for(const [c,o,tr] of lasterM){const neu=a<.999||tr;if(c.transparent!==neu){c.transparent=neu;c.needsUpdate=true}c.opacity=o*a;c.depthWrite=a>.6||!neu}
  t.fill.material.transparent=a<.999;t.fill.material.opacity=a;t.fill.material.needsUpdate=true}
function lorry(dt){const t=truck;if(NET.gast)netzLaster(dt);else{if(t.stay&&t.load>=t.cap){t.stay=false;t.go=1;S.loads++;earn(500,'Laster voll!');setTimeout(()=>beep([233,233],.22,'sawtooth',.12),350)}
  if(!t.stay){if(t.go){t.v=Math.min(14,t.v+4*dt);t.x+=t.v*dt;if(t.x>H-9){t.go=0;t.x=9-H;t.load=0;t.v=14}}else{t.v=clamp((3.5-t.x)*.55,.4,14);t.x+=t.v*dt;if(t.x>=3.4){t.x=3.5;t.v=0;t.stay=true}}}}
  mixCol(t.fill.material.color,...t.mx);const y=Math.abs(t.x)<H?(hAt(t.x+2.5,t.z)+hAt(t.x-2,t.z))/2:0;t.y=damp(t.y||0,Math.max(0,y)-t.load/t.cap*.09,8,dt);t.root.position.set(t.x,t.y,t.z);t.stoss=damp(t.stoss||0,(t.load-(t.lA||0))/Math.max(dt,.001)*.004,7,dt);t.lA=t.load;t.root.rotation.set(clamp(t.stoss,-.03,.03)*Math.sin(time*17)+Math.sin(time*6)*.008*Math.min(1,t.v/4),0,clamp(t.v/14,0,1)*.006*Math.sin(time*9));for(const w of t.wh)w.rotation.z-=t.v*dt/.58;
  lasterBlass(t);const f=clamp(t.load/t.cap,0,1);t.fill.visible=f>.01;t.fill.position.set(-1.1,1.4+f*.75,0);t.fill.scale.set(2.65,.25+f*.75,1.36)}
