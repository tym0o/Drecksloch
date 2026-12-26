/* ---------- Holz machen: Saegekopf, Staemme, Verladen ----------
   Ein Klick auf einen Baum faellt ihn und saegt ihn in Stuecke. Ein Klick auf Staemme nimmt bis zu drei, der naechste legt sie ab, auch auf den Kipper */
const LGN=240,LG=Array.from({length:LGN},()=>({st:0,x:0,y:0,z:0,yaw:0,vy:0,rest:false,hoch:0})); // st: 0 frei, 1 liegt oder faellt, 2 im Kopf, 3 auf dem Kipper
const stammM=(()=>{const g=new THREE.CylinderGeometry(.19,.2,2.6,10).rotateZ(Math.PI/2).toNonIndexed(),p=g.attributes.normal,c=[],f=new THREE.Color();for(let i=0;i<p.count;i++){f.setHex(Math.abs(p.getX(i))>.5?0xd9ac72:0x6a4229);c.push(f.r,f.g,f.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  const m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.4}),LGN);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);return m})();
const stammListe=()=>{const a=[];LG.forEach(l=>{if(l.st===1)a.push([+l.x.toFixed(1),+l.z.toFixed(1),+l.yaw.toFixed(2)]);else if(l.st===3)a.push([+(kp.x+Math.random()*5-2.5).toFixed(1),+(kp.z+4).toFixed(1),+kp.yaw.toFixed(2)])});return a};
function dressHolz(){for(const l of LG)l.st=0;hf.hat=[];kp.holz=[];hf.st=0;hf.ziel=null;hf.baum=-1;for(const [x,z,y] of W.staemme||[])if([x,z,y].every(Number.isFinite)&&inMap(x,z,-2))neuStamm(x,hAt(x,z)+.5,z,y,true)}
function neuStamm(x,y,z,yaw,still){const p=NET.an?LGN/NPLATZ|0:LGN,a=NET.an?NET.nr*p:0;let n=-1;for(let i=a;i<a+p;i++)if(!LG[i].st){n=i;break}if(n<0)for(let i=a;i<a+p;i++)if(LG[i].st===1){n=i;break}if(n<0)return-1; // alles belegt: ein alter Stamm verschwindet
  Object.assign(LG[n],{st:1,x,y,z,yaw,vy:0,rest:false,neu:!still});return n}
const kopfOrt=o=>o.set(.42,-1.2,0).applyMatrix4(kf.matrixWorld);
function staemme(dt){let n=0;const M4=waM,leg=m=>stammM.setMatrixAt(n++,m);O.scale.setScalar(1);
  LG.forEach((l,i)=>{if(l.st!==1)return;const g=rhAt(l.x,l.z)+.2+l.hoch;
    if(!l.rest){l.vy-=(cheat.mond?4:13)*dt;l.y+=l.vy*dt;if(l.y<=g||l.vy===0){let u=0;for(const q of LG)if(q!==l&&q.st===1&&q.rest&&Math.abs(q.x-l.x)<1.6&&Math.abs(q.z-l.z)<1.6&&Math.hypot(q.x-l.x,q.z-l.z)<.45)u++;l.hoch=Math.min(3,u)*.34;l.y=rhAt(l.x,l.z)+.2+l.hoch;l.vy=0;l.rest=true;if(Math.abs(l.x-V[cur].x)<20)crunch=Math.max(crunch,.3);puff(l.x,l.y,l.z,.9)}}
    else{if(l.y>g+.12){l.rest=false;l.hoch=0}else l.y=damp(l.y,g,10,dt);
      for(const v of V){if(Math.abs(v.v)+Math.abs(v.w||0)<.15||v===bi||v===hf)continue;const dx=l.x-v.x,dz2=l.z-v.z,d=Math.hypot(dx,dz2)||1;if(d<v.rad*.9&&netzMein(v)){l.x+=dx/d*3*dt;l.z+=dz2/d*3*dt;l.yaw+=dt;l.hoch=0;l.neu=true}}
      const saege=SAEGE&&Math.abs(l.x-SAEGE.x)<4.6&&Math.abs(l.z-SAEGE.z)<4.1;if(!NET.gast&&playing&&(saege||Math.abs(l.x-ZONE.x)<4.2&&Math.abs(l.z-ZONE.z)<4.2)){l.st=0;W.holz=(W.holz||0)+1;if(saege)saegen(l);earn(saege?140:60,saege?'Stamm gesägt!':'Stamm verkauft!');if(NET.an)netzSag({t:'stamm',l:[[i,0,0,0,0,0]]});return}}
    const [fx,fz]=fwd(l.yaw),s=(rhAt(l.x+fx,l.z+fz)-rhAt(l.x-fx,l.z-fz))/2;O.position.set(l.x,l.y,l.z);O.rotation.set(0,l.yaw,l.rest&&!l.hoch?Math.atan(s):0,'YZX');O.updateMatrix();leg(O.matrix)});
  O.rotation.set(0,Math.PI/2,0,'XYZ');hf.hat.forEach((q,j)=>{O.position.set(.42+(j>1?.2:0),-1.15-(j>1?.3:0),0);O.position.x+=j===1?.36:0;O.updateMatrix();leg(M4.copy(kf.matrixWorld).multiply(O.matrix))});
  O.rotation.set(0,0,0);kp.holz.forEach((q,j)=>{O.position.set(j&1?3.8:1.05,.38+.37*(j/10|0),((j>>1)%5-2)*.5);O.updateMatrix();leg(M4.copy(bed.matrixWorld).multiply(O.matrix))});
  /* Stämme auf und in den Kopien */
  for(const p of PARK)if(p.holz&&p.holz.length&&p.root.visible){const b=p.root.paar.get(p.i===3?bed:kf);if(!b)continue;p.holz.forEach((q,j)=>{if(p.i===3){O.rotation.set(0,0,0);O.position.set(j&1?3.8:1.05,.38+.37*(j/10|0),((j>>1)%5-2)*.5)}else{O.rotation.set(0,Math.PI/2,0);O.position.set(.42+(j===1?.36:j>1?.2:0),-1.15-(j>1?.3:0),0)}O.updateMatrix();if(n<LGN)leg(M4.copy(b.matrixWorld).multiply(O.matrix))})}O.rotation.set(0,0,0);
  stammM.count=n;stammM.instanceMatrix.needsUpdate=true}
/* Kipper kippt Staemme hinten runter */
function holzAb(dt){if(!kp.holz.length||kp.tilt<.4)return;kp.ht=(kp.ht||0)-dt;if(kp.ht>0)return;kp.ht=.2;const l=LG[kp.holz.pop()],[fx,fz]=fwd(kp.yaw),a=4.6*kp.g,s=(Math.random()-.5)*2;if(!l)return;
  Object.assign(l,{st:1,x:kp.x-fx*a-fz*s,z:kp.z-fz*a+fx*s,y:kp.y+1.2,yaw:kp.yaw+(Math.random()-.5)*.5,vy:-.1,rest:false,hoch:0,neu:true});crunch=Math.max(crunch,.5)}
const SPAN=0xe2bd86,holzMax=()=>Math.round(kp.cap*1.25);
function holzer(on,dt){const g=hf.g,sp=(1+S.lv[1]*.28)*hf.m.hyd*cheat.arm*(tot(hf)?.05:1),los=on&&!pinsel.an;crawl(hf,on,dt,4*moS()*hf.m.fahr*(hf.st?.02:1),2.3*g,2.3*g,true);place(hf);for(const w of hf.wh)w.rotation.z-=(hf.v+(hf.dreh||0))*dt/.74/g;
  const kab=on&&innen(),rate=kab?kabZiel(hf,dt,3*g,7.4*g,HX*g):0;if(on&&!kab)pick();
  const [bx,bz]=(()=>{lv.set(HX,HY,0).applyMatrix4(hf.root.matrixWorld);return[lv.x,lv.z]})(),weit=(x,z)=>Math.hypot(x-bx,z-bz),R1=(HL1+HL2)*g;
  // Was liegt unter dem Zeiger?
  let bn=-1,sn=-1,bd=1.9,sd=1.7;if(on&&!hf.st){wald.forEach((t,i)=>{if(t.st)return;const d=Math.hypot(t.x-aim.x,t.z-aim.z);if(d<bd&&weit(t.x,t.z)<R1){bd=d;bn=i}});if(bn<0)LG.forEach((l,i)=>{if(l.st!==1||!l.rest)return;const d=Math.hypot(l.x-aim.x,l.z-aim.z);if(d<sd&&weit(l.x,l.z)<R1){sd=d;sn=i}})}
  if(los&&ptr.fresh&&!hf.st){ptr.fresh=false;hf.ziel=hf.hat.length?{typ:'ab',x:aim.x,z:aim.z}:bn>=0?{typ:'baum',i:bn}:sn>=0?{typ:'hol',i:sn}:null;hf.warte=0;
    if(!hf.ziel&&playing)toast(wald.some(t=>!t.st&&Math.hypot(t.x-aim.x,t.z-aim.z)<1.9)?'Zu weit weg, fahr näher ran':'Klick auf einen Baum oder einen Stamm')}
  if(los&&(K.Space||ptr.alt)&&!hf.st&&hf.hat.length&&!hf.ziel)hf.ziel={typ:'ab',x:aim.x,z:aim.z};
  let z=hf.ziel,tx=aim.x,tz=aim.z,ty=0,ab=0;
  if(z){if(z.typ==='baum'){const t=wald[z.i];if(!t||t.st&&t.st!==3)z=hf.ziel=null;else{tx=t.x;tz=t.z;ty=t.y+.15+1.5*g;ab=.42*g}}else if(z.typ==='hol'){const l=LG[z.i];if(l.st!==1)z=hf.ziel=null;else{tx=l.x;tz=l.z;ty=l.y+1.25*g;ab=.42*g}}else{tx=z.x;tz=z.z;ty=surf(tx,tz)+1.9*g;ab=.42*g}
    if(z&&!hf.st&&((hf.warte+=dt)>6||weit(tx,tz)>R1+.6)){z=hf.ziel=null;if(on)toast('Da komm ich nicht ran')}}
  if(!z)ty=on?surf(tx,tz)+2.5*g:0;
  let R0=hf.r,Y0=hf.y2,e=0;
  if(hf.st===2){Y0=1.1;R0=Math.min(hf.r,5)}
  else if(on||z){lv.set(tx,ty,tz);hf.root.worldToLocal(lv);lv.x-=HX;const w=clamp(Math.atan2(-lv.z,lv.x),-2.5,2.5);e=kab&&!z?0:w-hf.slew;R0=clamp(Math.hypot(lv.x,lv.z)-ab/g,1.9,HL1+HL2-.1);Y0=lv.y-HY}
  else{e=-hf.slew;R0=3.6;Y0=.6}
  hf.sv=damp(hf.sv,kab&&!z&&!hf.st?rate:clamp(e*4,-1.5*sp,1.5*sp),8,dt);hf.slew=clamp(hf.slew+hf.sv*dt,-2.5,2.5);
  const ea=(n,vn,t)=>{hf[vn]=damp(hf[vn]||0,clamp((t-hf[n])*5,-4.5*sp,4.5*sp),12,dt);hf[n]+=hf[vn]*dt};ea('r','vr',R0);ea('y2','vy',Y0);
  let kw=0,zu=z||hf.hat.length?(hf.hat.length||hf.st?.9:0):0;
  const da=z&&Math.abs(e)*R0<.3&&Math.abs(hf.r-R0)<.3&&Math.abs(hf.y2-Y0)<.35;
  if(hf.st===1){zu=1;hf.t+=dt*sp;shake=Math.max(shake,on?.2:0);crunch=Math.max(crunch,.6);const t=wald[hf.baum];if(Math.random()<dt*40)puff(t.x+(Math.random()-.5)*.6,t.y+.35,t.z+(Math.random()-.5)*.6,.6,SPAN,.2);
    if(hf.t>1.1){t.st=3;t.zug=0;hf.st=2;hf.t=0;hf.n=0;t.stumpf=true;stuempfe();beep([170,110,70],.07,'sawtooth',.14)}}
  else if(hf.st===2){zu=.9;hf.t+=dt*sp;const p=hf.t/3,t=wald[hf.baum],f=clamp((p-.35)/.65,0,1),soll=t.riese?6:t.s>.85?3:2;kw=smooth(0,.36,p)*1.5;t.zug=f;hydV=Math.max(hydV,.7);if(f>0){crunch=Math.max(crunch,.45);if(Math.random()<dt*25){kopfOrt(lv);puff(lv.x,lv.y,lv.z,.8,0x3f6b35,.2)}}
    while(hf.n<soll&&f>=(hf.n+1)/soll-.001){hf.n++;kopfOrt(lv);const a=hf.yaw+hf.slew,[fx,fz]=fwd(a);neuStamm(lv.x+fx*(hf.n*.5-.4),lv.y,lv.z+fz*(hf.n*.5-.4),a+(Math.random()-.5)*.5)}
    if(p>=1){baumWeg(hf.baum);hf.baum=-1;hf.st=0;hf.ziel=null;W.faell=(W.faell||0)+1;changed=true;if(on)earn(soll>3?300:25,soll>3?'Urwaldriese gefällt!':'Baum gefällt!')}}
  else if(da){if(z.typ==='baum'){hf.st=1;hf.t=0;hf.baum=z.i}
    else if(z.typ==='hol'){const l=LG[z.i];for(let i=0;i<LGN&&hf.hat.length<3;i++){const q=LG[i];if(q.st===1&&Math.hypot(q.x-l.x,q.z-l.z)<1.5){hf.hat.push(i)}}for(const i of hf.hat)LG[i].st=2;hf.ziel=null;beep([240,180],.05)}
    else{const b=bedOf(z.x,z.z,.4),[fx,fz]=fwd(hf.yaw+hf.slew+Math.PI/2);for(const i of hf.hat){if(b===kp&&kp.holz.length<holzMax()){LG[i].st=3;kp.holz.push(i);if(NET.an&&!netzMein(kp))NET.fuell.push([8,i,NET.mid[3],0,0])}
        else{kopfOrt(lv);Object.assign(LG[i],{st:1,x:lv.x-fz*(Math.random()-.5)*.8,z:lv.z+fx*(Math.random()-.5)*.8,y:lv.y,yaw:hf.yaw+hf.slew+Math.PI/2,vy:-.1,rest:false,hoch:0,neu:true})}}
      if(b===kp&&kp.holz.length>=holzMax()&&on)toast('Kipper ist voll mit Holz');hf.hat=[];hf.ziel=null;crunch=Math.max(crunch,.5)}}
  if(hf.st)hf.v*=Math.exp(-8*dt);hf.kipp=damp(hf.kipp,kw,10,dt);hf.zu=damp(hf.zu,zu,9,dt);
  if(on)hydV=damp(hydV,clamp(Math.abs(hf.vr)/4+Math.abs(hf.vy)/4+Math.abs(hf.sv)/2,0,1),8,dt);zeigHolzer();if(hf.st===2)stell(hf.baum);
  if(on){const ok=hf.hat.length||bn>=0||sn>=0,q=bn>=0?wald[bn]:sn>=0?LG[sn]:aim;ring.visible=playing&&!isTouch&&!hf.st&&!pinsel.an;ring.position.set(q.x,surf(q.x,q.z)+.1,q.z);ring.material.color.setHex(ok?0x8dff5a:0xffffff)}}
/* Gelenke aus Reichweite und Hoehe, auch fuer Mitspieler */
function zeigHolzer(){let r=Math.max(1.2,hf.r),y=hf.y2,d=Math.hypot(r,y);const mx=HL1+HL2-.05;if(d>mx){r*=mx/d;y*=mx/d;d=mx}if(d<1.6){r*=1.6/d;y*=1.6/d;d=1.6}
  const a1=Math.atan2(y,r)+Math.acos(clamp((HL1*HL1+d*d-HL2*HL2)/(2*HL1*d),-1,1)),a2=-(Math.PI-Math.acos(clamp((HL1*HL1+HL2*HL2-d*d)/(2*HL1*HL2),-1,1)));
  kr.rotation.y=hf.slew;sa1.rotation.z=a1;sa2.rotation.z=a2;kf.rotation.z=-a1-a2-hf.pitch*Math.cos(hf.slew)-hf.kipp;krallen.forEach((k,i)=>{k.rotation.y=(i?-1:1)*(.75-hf.zu*.85)});hf.root.updateMatrixWorld(true)}
