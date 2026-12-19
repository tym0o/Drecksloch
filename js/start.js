let shake=0,time=0,saveT=0,statT=0,zielT=0;
function camera(dt){const v=V[cur];orb.hold-=dt;
  if(K.KeyQ)orb.yaw+=1.8*dt;if(K.KeyE)orb.yaw-=1.8*dt;
  if(playing&&!cab&&orb.hold<0&&Math.abs(v.v)>.5&&!orb.drag&&!(cur===0&&isPro()))orb.yaw+=wrap(v.yaw-orb.yaw)*(1-Math.exp(-(cur===2?3.2:.9)*dt))*(v.v<0?0:1);
  if(!playing)orb.yaw=.12+Math.sin(time*.1)*.25;
  const [fx,fz]=fwd(orb.yaw),ah=cur===2?1.5:3.2;look.x=damp(look.x,v.x+fx*ah,cur===2?14:7,dt);look.z=damp(look.z,v.z+fz*ah,cur===2?14:7,dt);look.y=damp(look.y,(cur===2?v.y:v.gy??v.y)+(cur===2?1.2:1.4),cur===2?9:6,dt);
  const asp=cam.aspect<.8?1.35:1,d=orb.d*asp,cp2=Math.cos(orb.pitch)*d,x=look.x-fx*cp2,z=look.z-fz*cp2;let y=look.y+Math.sin(orb.pitch)*d;y=Math.max(y,(inMap(x,z)?hAt(x,z):0)+.9);
  shake=damp(shake,0,7,dt);const s=calm?0:shake*.07;cam.position.set(x+(Math.random()-.5)*s,y+(Math.random()-.5)*s,z+(Math.random()-.5)*s);cam.lookAt(look);
  if(cab&&playing)kabinensicht(dt);
  const tf=cab&&playing?(cur===2?78:68):cur===2?50+clamp(bi.v,0,19)*.9:48;if(Math.abs(cam.fov-tf)>.05){cam.fov=damp(cam.fov,tf,4,dt);cam.updateProjectionMatrix()}
  sun.target.position.set(Math.round(look.x),0,Math.round(look.z));sun.position.copy(sun.target.position).addScaledVector(SUN,70)}
function step(dt){time+=dt;
  if(!paused){digger(cur===0&&playing,dt);dozer(cur===1&&playing,dt);bike(cur===2&&playing,dt);tipper(cur===3&&playing,dt);roller(cur===4&&playing,dt);lorry(dt);pullRope(dt);leben(dt);baeume(dt);particles(dt);crumbs=cAct<CL*.7?5:0;rumble=0;settle();settle();if(rumble>.6)crunch=Math.max(crunch,Math.min(.35,rumble*.06));
    if(zoneV>0&&(zoneT-=dt)<0){W.sold+=zoneV;earn(zoneV*30,'Geliefert!');zoneV=0}if((statT+=dt)>1){statT=0;stats()}
    if(cur!==0)ring.visible=false;
    for(const f of finds)if(f.got&&f.g.visible){f.t+=dt;f.g.position.y=f.y+smooth(0,1,f.t)*5;f.g.rotation.y+=dt*5;f.g.scale.setScalar(1.4*(1-smooth(1.4,2,f.t)));if(f.t>2)f.g.visible=false}
    for(const g of gates)g.o.position.set(g.x,hAt(g.x,g.z),g.z);
    if(playing){const g=GOALS[map][W.goals];if(g&&g[2]()){W.goals++;earn(g[1],'Geschafft!')}hud()}ziel(dt);if((zielT+=dt)>.2){zielT=0;zielHud();$('bSeil').textContent=rope?'Seil ab':'Seilwinde';$('bSeil').hidden=!rope&&!seilPartner()}if(map===3)LAVT.offset.set(time*.004,Math.sin(time*.1)*.02)
    $('lap').textContent=cur===2&&gates.length>1?(lapT>=0?lapT.toFixed(1).replace('.',',')+' s, ':'')+'Tor '+(gi+1)+' von '+gates.length+(W.best?', Bestzeit '+W.best.toFixed(2).replace('.',',')+' s':''):''}
  remesh();for(const p of pistons)p();drawRope();camera(dt);ladenBild(dt);beacon.material.emissiveIntensity=1+Math.sin(time*7);mix();
  if(tt>0&&(tt-=dt)<=0)$('toast').classList.remove('on');
  if((saveT+=dt)>15){saveT=0;if(changed&&playing&&!ptr.down)save()}}
function size(){R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();addEventListener('pagehide',()=>{if(playing){flushClods();save()}});
dress();ctl();
let last=0,slow=0,pr=R.getPixelRatio();function frame(t){requestAnimationFrame(frame);if(playing&&pr>.8){slow=lerp(slow,t-last>25&&t-last<200?1:0,.015);if(slow>.8){pr=Math.max(.8,pr*.8);R.setPixelRatio(pr);size();slow=0}}const dt=clamp((t-last)/1000,.001,.034);last=t;step(dt);R.render(scene,cam)}requestAnimationFrame(frame);
$('bStart').disabled=false;weltListe();hud(true);
window.game={V,wald,uneb,rhAt,cam,kabineUm,MODELLE,nimm,cp,finds,winde,PORTAL,HOME,get rope(){return rope},get cAct(){return cAct},get S(){return S},get W(){return W},get map(){return map},ST,ex,dz,bi,kp,wz,truck,K,ptr,aim,orb,step,go,save,loadMap,hAt,cell,put,softK,h,loose,gr,comp,road,bio,render:()=>R.render(scene,cam),info:R.info};
