let shake=0,time=0,saveT=0,zielT=0;
function camera(dt){const v=fuss.an?fuss:V[cur];orb.hold-=dt;
  if(K.KeyQ)orb.yaw+=1.8*dt;if(K.KeyE)orb.yaw-=1.8*dt;
  if(playing&&!cab&&!fuss.an&&orb.hold<0&&Math.abs(v.v)>.5&&!orb.drag&&!(cur===0&&isPro()))orb.yaw+=wrap(v.yaw-orb.yaw)*(1-Math.exp(-(cur===2?3.2:.9)*dt))*(v.v<0?0:1);
  if(!playing)orb.yaw=.5+time*.05;
  const [fx,fz]=fwd(orb.yaw),ah=!playing?0:cur===2?1.5:3.2;look.x=damp(look.x,v.x+fx*ah,cur===2?14:7,dt);look.z=damp(look.z,v.z+fz*ah,cur===2?14:7,dt);look.y=damp(look.y,(cur===2?v.y:v.gy??v.y)+(cur===2?1.2:1.4),cur===2?9:6,dt);
  shake=damp(shake,0,7,dt);
  if(cab&&playing)kabinensicht(dt);
  else{const asp=cam.aspect<.8?1.35:1,d=(playing?orb.d:30)*asp,pi=playing?orb.pitch:.3,cp2=Math.cos(pi)*d,x=look.x-fx*cp2,z=look.z-fz*cp2;let y=look.y+Math.sin(pi)*d;y=Math.max(y,(inMap(x,z)?hAt(x,z):0)+.9);
    const s=calm?0:shake*.035*G.wackeln;cam.position.set(x+Math.sin(time*47)*s,y+Math.sin(time*59+1)*s,z+Math.cos(time*41)*s);cam.lookAt(look);
    const tf=cur===2&&playing?50+clamp(bi.v,0,19)*.9:48;if(Math.abs(cam.fov-tf)>.05){cam.fov=damp(cam.fov,tf,4,dt);cam.updateProjectionMatrix()}}
  if(cab&&playing&&Math.abs(cam.fov-FELDW[cur])>.05){cam.fov=FELDW[cur];cam.updateProjectionMatrix()}
  sonneNach(look)}
/* Jede Maschine rechnet der, der sie faehrt. Fremde werden nur gezeigt */
const FAHRT=[digger,dozer,bike,tipper,roller,holzer,lader];
function step(dt){ddt=dt;padLesen(dt);hebelLesen(dt);
  if(!paused||NET.an){time+=dt;const on=playing&&!paused&&!fuss.an&&(!NET.an||NET.sitze[cur]===NET.nr);
    for(let i=0;i<V.length;i++)if(netzMein(V[i]))FAHRT[i](on&&i===cur,dt);else netzZeig(i,dt);
    tanken(dt);trasse(dt);auftrag(dt);gehen(dt);wachsen(dt);lorry(dt);pullRope(dt);leben(dt);baeume(dt);staemme(dt);brecher(dt);sprengen(dt);teerer(dt);erzTakt(dt);wechselHud(dt);particles(dt);pinseln(dt);crumbs=cAct<CL*.7?5:0;rumble=0;settle();settle();wasser(dt);if(rumble>.6)crunch=Math.max(crunch,Math.min(.35,rumble*.06));
    if(zoneV>0&&(zoneT-=dt)<0){W.sold+=zoneV;earn(zoneV*30,'Geliefert!');zoneV=0}stats(GROSS?9000:NN/50|0);
    if(cur!==0&&cur!==5)ring.visible=false;
    for(const f of finds)if(f.got&&f.g.visible){f.t+=dt;f.g.position.y=f.y+smooth(0,1,f.t)*5;f.g.rotation.y+=dt*5;f.g.scale.setScalar(1.4*(1-smooth(1.4,2,f.t)));if(f.t>2)f.g.visible=false}
    for(const g of gates)g.o.position.set(g.x,hAt(g.x,g.z),g.z);
    if(playing){const g=GOALS[map][W.goals];if(!frei()&&!NET.gast&&g&&g[2]()){W.goals++;earn(g[1],'Geschafft!');if(NET.an)netzSag({t:'toast',x:'Geschafft! +'+eur(g[1])})}hud()}
    ziel(dt);if((zielT+=dt)>.2){zielT=0;zielHud();for(const f of finds)if(!f.got)f.g.visible=h[cell(f.x,f.z)]<f.y+1.4;$('bSeil').textContent=rope?'Seil ab':'Seilwinde';$('bSeil').hidden=!rope&&!seilPartner();$('bSeil').classList.toggle('jetzt',!!rope||V[cur].fest||!!seilPartner()?.fest)}if(map===3)LAVT.offset.set(time*.004,Math.sin(time*.1)*.02);
    const lt=cur===2&&gates.length>1?(lapT>=0?lapT.toFixed(1).replace('.',',')+' s, ':'')+'Tor '+(gi+1)+' von '+gates.length+(W.best?', Bestzeit '+W.best.toFixed(2).replace('.',',')+' s':''):'';if($('lap').textContent!==lt)$('lap').textContent=lt}
  netz(dt);remesh();for(const p of pistons)p();drawRope();camera(dt);bodenStufen();karteBild(dt);if(GROSS)for(let i=0;i<V.length;i++)if(i!==cur)V[i].root.visible=Math.hypot(V[i].x-cam.position.x,V[i].z-cam.position.z)<150;loeffelBild(dt);LUECKE.value=playing&&!cab?Math.max(0,cam.position.distanceTo(look)-2.5):0;ladenBild(dt);tageszeit();beacon.material.emissiveIntensity=1+Math.sin(time*7);mix();schneien();
  const gw=GRASW[G.gras]*(playing?1:1.3);tuft.sicht(gw);blume.sicht(gw*.8);clod.sicht(G.sicht?80:50);ENV.baum.sicht(G.sicht?260:140);ENV.busch.sicht(G.sicht?120:70);if(waldK)waldK.sicht(G.sicht?200:120);
  if(tt>0&&(tt-=dt)<=0)$('toast').classList.remove('on');
  sparen();if((saveT+=dt)>(GROSS?30:15)&&playing&&changed&&!ptr.down){saveT=0;saveSanft()}}
function size(){R.setPixelRatio(Math.min(devicePixelRatio,isTouch?1.5:2)*G.aufl*drossel);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',size);grafikAn();const weglegen=()=>{if(playing&&!NET.gast){flushClods();save()}};addEventListener('pagehide',weglegen);document.addEventListener('visibilitychange',()=>{if(document.hidden&&isTouch&&!NET.an)weglegen()}); // iPads werfen Seiten im Hintergrund einfach weg
dress();ctl();
/* Hauptschleife. Die Zeit pro Bild wird leicht geglaettet, sonst ruckeln Bewegungen bei schwankender Bildrate doppelt */
R.shadowMap.autoUpdate=false;let schTakt=false; // einfache Schatten nur jedes zweite Bild neu, das spart rund ein Viertel der Zeichenzeit
let last=0,letztesBild=0,dtS=.016,lang=0,bilder=0,fpsT=0;
function frame(t){requestAnimationFrame(frame);const roh0=t-last;if(G.bild&&roh0<1000/G.bild-3)return;last=t;letztesBild=performance.now();
  const dt=clamp(roh0/1000,.001,.034);dtS=Math.abs(dt-dtS)>.012?dt:lerp(dtS,dt,.25);step(dtS);R.shadowMap.needsUpdate=G.schatten>1||(schTakt=!schTakt);R.render(scene,cam);
  bilder++;if(t-fpsT>1000){if(G.fps)$('fps').textContent=Math.round(bilder*1000/(t-fpsT))+' FPS, '+R.info.render.calls+' Aufrufe';bilder=0;fpsT=t}
  // dauerhaft zu langsam? Dann in wenigen grossen Schritten runter mit der Aufloesung
  if(G.auto&&playing&&roh0<200){const soll=Math.max(22,1000/(G.bild||60)*1.35);lang=lerp(lang,roh0>soll?1:0,.01);if(lang>.75&&drossel>.5){drossel=Math.max(.5,drossel-.2);lang=0;size()}}}
requestAnimationFrame(frame);setTimeout(bildchen,400);
$('bStart').disabled=false;hud(true);cheatsMalen();zeigSeite('haupt');
{let g='';try{g=sessionStorage.getItem('dreckspatz-grund')||'';sessionStorage.removeItem('dreckspatz-grund')}catch(e){}const c=location.hash.slice(1);let weiter='',code='';try{weiter=sessionStorage.getItem('dreckspatz-weiter')||'';code=sessionStorage.getItem('dreckspatz-code')||'';sessionStorage.removeItem('dreckspatz-weiter');sessionStorage.removeItem('dreckspatz-code')}catch(e){}
 if(code){$('nText').value=code;zeigSeite('netz');netzBeitreten(code)}else if(weiter==='los'){begin();toast(WELT[map],2.4)}else if(weiter==='spiel')zeigSeite('spiel');else if(/^[A-Z0-9]{5}$/i.test(c)){$('nText').value=c.toUpperCase();zeigSeite('netz')}else if(g){zeigSeite('netz');netzStatus(g)}}
window.game={steine,BR,get gel(){return gel},wd,wl,trock,wAn,pad,pumpe,loeffelUm,V,wald,uneb,rhAt,cam,kabineUm,MODELLE,nimm,cp,finds,winde,PORTAL,HOME,NET,G,LG,cheat:()=>cheat,get rope(){return rope},get cAct(){return cAct},get S(){return S},get W(){return W},get map(){return map},get modus(){return modus},ST,ex,dz,bi,kp,wz,hf,rl,truck,K,ptr,aim,orb,step,go,save,loadMap,hAt,cell,put,softK,h,loose,gr,sa,comp,road,bio,render:()=>R.render(scene,cam),info:R.info};
