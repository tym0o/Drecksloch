/* ---------- Radlader: Verhalten ----------
   Halten: Schaufel runter, vorwaerts in einen Haufen fahren fuellt sie. Loslassen: Schaufel in Fahrhoehe.
   Aktionsknopf oder Leertaste: Arm hoch, dann kippen. Leer, Schaufel unten und rueckwaerts: glatt ziehen. Fels geht nicht, fester Boden nur duenn. */
const RL_AB=-.47,RL_FAHR=-.28,RL_OBEN=.8;
function lader(on,dt){const g=rl.g,m=rl.m,sp=(1+S.lv[1]*.28)*cheat.arm*(tot(rl)?.05:1);
  const los=on&&!pinsel.an&&ptr.down&&!ptr.alt,aus=on&&(K.Space||ptr.alt);rl.act=aus?'dump':los?'dig':'';
  crawl(rl,on,dt,5.5*moS()*m.fahr*(1-rl.load/rl.cap*.08)*(rl.act==='dig'?.7:1),1.9*g,2.3*g,true);place(rl);
  rl.cap=3*m.cap*(1+S.lv[0]*.08)*cheat.loeffel;const tele=m.art==='tele';rl.knick=damp(rl.knick,tele?0:clamp((rl.lenk||0)*1.2,-.61,.61),6,dt);if(tele)rl.wh.forEach((w,n)=>{w.rotation.y=(n<2?1:-1)*(rl.lenk||0)*.9});rlVw.rotation.y=rl.knick/2;rlHw.rotation.y=-rl.knick/2;
  for(const w of rl.wh)w.rotation.z-=(rl.v+(rl.dreh||0))*dt/(.9*g);
  // Arm und Schaufel
  let ta=RL_FAHR,tt=rl.load>.05?-.55:-.3;if(rl.act==='dig'){ta=RL_AB;tt=0}else if(rl.act==='dump'){ta=RL_OBEN;tt=rl.arm>.5?.9:-.5}
  const a0=rl.arm,t0=rl.tilt;rl.arm=damp(rl.arm,ta,3.4*sp,dt);rl.tilt=damp(rl.tilt,tt,4*sp,dt);rlLa.rotation.z=rl.arm;if(tele)teleAus();rlSch.rotation.z=rl.tilt-rl.arm;rl.root.updateMatrixWorld(true);
  {const f=clamp(rl.load/rl.cap,0,1);rl.fill.visible=f>.02;mixCol(rl.fill.material.color,...rl.mx);rl.fill.position.set(.7,-.45+f*.3,0);rl.fill.scale.set(.75,.12+f*.5,1.3)}
  hydV=damp(hydV,clamp((Math.abs(rl.arm-a0)+Math.abs(rl.tilt-t0))/dt/1.5,0,1),10,dt);
  const [fx,fz]=fwd(rl.yaw);let got=0;
  // Fuellen: vorwaerts in lockeres Material fahren
  if(rl.act==='dig'&&rl.v>.15&&rl.load<rl.cap*.99&&rl.arm<-.3&&!tot(rl)){const n=Math.ceil(8*Math.max(1,g));
    for(let i=0;i<=n;i++){lv.set(1.5,-.5,-1.4+2.8*i/n).applyMatrix4(rlSch.matrixWorld);const k=cell(lv.x,lv.z);if(k<0)continue;
      if(bio[k]===3&&loose[k]<.02)continue; // Fels geht nicht
      const dick=loose[k]>.02?.07:.028,room=(rl.cap-rl.load)/(C*C),q=cut(k,lv.y-(loose[k]>.02?.03:.07),Math.min(dick,room));if(q>0){got+=q;fillUp(rl,q,CM[0],CM[1],CM[2])}}
    if(got>0){S.dug+=got;ESK.m+=got;crunch=damp(crunch,.5,20,dt);lv.set(1.6,-.4,0).applyMatrix4(rlSch.matrixWorld);if(Math.random()<dt*10)clump(lv.x+(Math.random()-.5),lv.y+.4,lv.z+(Math.random()-.5),(Math.random()-.5)*2,1+Math.random()*1.5,(Math.random()-.5)*2,0,.05+Math.random()*.08,...rl.mx);if(Math.random()<dt*4)puff(lv.x,lv.y+.5,lv.z,1);shake=Math.max(shake,.2)}}
  // Leer und unten rueckwaerts: Flaeche glatt ziehen
  else if(rl.act==='dig'&&rl.load<.05&&rl.v<-.3){for(let i=0,n=Math.ceil(8*Math.max(1,g));i<=n;i++){lv.set(1.5,-.5,-1.4+2.8*i/n).applyMatrix4(rlSch.matrixWorld);const k=cell(lv.x,lv.z);if(k<0||road[k]||fix[k])continue;const d=clamp(lv.y-h[k],-.02,.02);if(Math.abs(lv.y-h[k])<.15){h[k]+=d;if(loose[k]>0)loose[k]=Math.max(0,loose[k]+d);comp[k]=Math.min(1,comp[k]+dt*.8);wake(k)}}}
  if(rl.load>=rl.cap*.98&&!rl.full){rl.full=true;beep([520,780],.07)}if(rl.load<rl.cap*.7)rl.full=false;
  // Auskippen: Arm oben und Schaufel gekippt
  if(rl.load>0&&rl.act==='dump'&&rl.arm>.35&&rl.tilt>.2){const out=Math.min(rl.load,rl.cap*dt*.8*Math.max(.4,sp)),n=Math.min(9,Math.ceil(3*Math.max(1,rl.cap/3))),tl=teilen(n);rl.load-=out;
    for(let i=0;i<n;i++){lv.set(1.1+Math.random()*.4,.1+Math.random()*.3,(Math.random()-.5)*2.6).applyMatrix4(rlSch.matrixWorld);clump(lv.x,lv.y,lv.z,fx*.7+(Math.random()-.5)*.6,-1,fz*.7+(Math.random()-.5)*.6,out*tl[i],.1+Math.random()*.13,...rl.mx)}
    if(rl.load<.01)rl.load=0;crunch=Math.max(crunch,.3)}
  // Fundstuecke
  if(got>0){lv.set(1.5,-.5,0).applyMatrix4(rlSch.matrixWorld);for(const q of finds)if(!q.got&&Math.hypot(q.x-lv.x,q.y-lv.y,q.z-lv.z)<1.6*Math.max(1,g)&&hAt(q.x,q.z)<q.y+.45){q.got=true;W.found.push(q.i);earn(q.k[1],q.k[0]+' gefunden!')}}
  if(on&&got<=0&&rl.act!=='dig')crunch=damp(crunch,0,6,dt);if(on)hydV=Math.max(hydV,0)}
