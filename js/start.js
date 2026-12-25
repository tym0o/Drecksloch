let shake=0,time=0,saveT=0,zielT=0,camHoch=0,camNah=1;
let schattenNr=0;R.shadowMap.autoUpdate=false; // Schatten nur in jedem zweiten Bild neu, das spart fast die halbe Schattenarbeit
/* Steht ein Gebäude zwischen Kamera und Maschine, rückt die Kamera bis vor die Wand und schaut dafür steiler von oben. Liefert Neigung und Abstand */
function freieSicht(fx,fz,d,pi,zuFuss){const da=o=>Math.min(o.l,o.b)>.9&&Math.hypot(o.x-look.x,o.z-look.z)<d+o.l+o.b,k=look.z<-18?BAUTEN.filter(o=>o.h>2.5&&da(o)).map(bauKasten):[];
  if(zuFuss){const g=ex.g||1,l=ex.r/2+.5,[ax,az]=fwd(ex.yaw+ex.slew),arm={x:ex.x+ax*l,z:ex.z+az*l,fx:ax,fz:az,l,b:.6*g,oben:ex.y+4.5*g};if(Math.hypot(arm.x-look.x,arm.z-look.z)<d+l)k.push(arm);
    for(const o of stossL)if(da(o))k.push({x:o.x,z:o.z,fx:o.fx,fz:o.fz,l:o.l,b:o.b,oben:o.y+3.6*(o.v.g||1)})} // zu Fuß stören auch Maschinen
  if(!k.length)return[pi,d];
  const weit=p=>{const c=Math.cos(p),s=Math.sin(p);for(let t=2;t<d+.5;t+=.5){const x=look.x-fx*c*t,z=look.z-fz*c*t,y=look.y+s*t;for(const o of k)if(o.oben?y<o.oben&&drinK(o,x,z,.45):y<o.h+6&&drinK(o,x,z,.9))return Math.max(2,t-.5)}return d};
  let p=pi,w=weit(p);const soll=Math.min(d,10);while(w<soll&&p<1.15)w=weit(p+=.05);return[p,w]}
function camera(dt){if(kinoBild(dt)||fotoBild(dt)||bpKamera(dt))return;const v=smIch&&smIch.blick||(fuss.an?fuss:V[cur]);orb.hold-=dt;
  if(K.PageUp)orb.yaw+=1.8*dt;if(K.PageDown)orb.yaw-=1.8*dt;
  if(playing&&!cab&&!fuss.an&&orb.hold<0&&Math.abs(v.v)>.5&&!orb.drag&&!BAT.an&&!(cur===0&&isPro()))orb.yaw+=wrap(v.yaw-orb.yaw)*(1-Math.exp(-(cur===2?3.2:.9)*dt))*(v.v<0?0:1);
  if(!playing)orb.yaw=.5+time*.05;
  const [fx,fz]=fwd(orb.yaw),zf=playing&&fuss.an&&!fuss.auf,ah=!playing?0:zf?.6:cur===2?1.5:3.2;look.x=damp(look.x,v.x+fx*ah,cur===2?14:7,dt);look.z=damp(look.z,v.z+fz*ah,cur===2?14:7,dt);look.y=damp(look.y,(cur===2?v.y:v.gy??v.y)+(zf?1.35:cur===2?1.2:1.4),cur===2?9:6,dt);
  shake=damp(shake,0,7,dt);
  if(cab&&playing)kabinensicht(dt);
  else{const asp=cam.aspect<.8?1.35:1,d0=(playing?orb.d:30)*asp,pi0=playing?orb.pitch:.3,fs=playing&&(look.z<-18||zf)?freieSicht(fx,fz,d0,pi0,zf):[pi0,d0],pi=pi0+(camHoch=damp(camHoch,fs[0]-pi0,5,dt)),d=d0*(camNah=damp(camNah,fs[1]/d0,7,dt)),cp2=Math.cos(pi)*d,x=look.x-fx*cp2,z=look.z-fz*cp2;let y=look.y+Math.sin(pi)*d;y=Math.max(y,(inMap(x,z)?hAt(x,z):0)+.9);
    const s=calm?0:shake*.035*G.wackeln;cam.position.set(x+Math.sin(time*47)*s,y+Math.sin(time*59+1)*s,z+Math.cos(time*41)*s);cam.lookAt(look);
    const tf=cur===2&&playing&&!fuss.an?50+clamp(bi.v,0,19)*.9:48;if(Math.abs(cam.fov-tf)>.05){cam.fov=damp(cam.fov,tf,4,dt);cam.updateProjectionMatrix()}}
  if(cab&&playing&&Math.abs(cam.fov-FELDW[cur])>.05){cam.fov=FELDW[cur];cam.updateProjectionMatrix()}
  sonneNach(look)}
/* Jede Maschine rechnet der, der sie faehrt. Fremde werden nur gezeigt */
const FAHRT=[digger,dozer,bike,tipper,roller,holzer,lader];
function step(dt){ddt=dt;padLesen(dt);hebelLesen(dt);
  if(!paused&&!hochkant()||NET.an){time+=dt;const on=playing&&!paused&&!fuss.an&&(!NET.an||NET.duell||NET.sitze[cur]===NET.nr);
    passTakt(dt);btTakt(dt);for(let i=0;i<V.length;i++)if(netzMein(V[i])){if(!teamFahr(i,dt))FAHRT[i](on&&i===cur,dt)}else netzZeig(i,dt);tiefTakt(dt);
    stossen();gehen(dt);pullRope(dt);leben(dt);sprengen(dt);
    /* Im Bagger-Battle ruht die Baustelle, sonst löst die Arena darüber Ziele und Aufträge aus */
    if(!BAT.an){tanken(dt);trasse(dt);auftrag(dt);wachsen(dt);lorry(dt);baeume(dt);staemme(dt);brecher(dt);depot(dt);werkzeug(dt);teerer(dt);smTakt(dt);bandTakt(dt);fuhrpark(dt);erzTakt(dt);extras(dt);rutschTakt(dt);riesenTakt(dt);projekt(dt);teamBild(dt);finale(dt);bauhof(dt);hof(dt);raub(dt);abTakt(dt);bpTakt(dt);muTakt(dt);recTakt(dt);rnTakt(dt);neubauTakt(dt);abNetz(dt);wechselHud(dt);abhTakt(dt);leisteTakt()}particles(dt);pinseln(dt);crumbs=cAct<CL*.7?5:0;rumble=0;settle();settle();wasser(dt);if(rumble>.6)crunch=Math.max(crunch,Math.min(.35,rumble*.06));
    if(zoneV>0&&(zoneT-=dt)<0){W.sold+=zoneV;earn(zoneV*45,'Geliefert!');zoneV=0}stats(9000);
    if(cur!==0&&cur!==5)ring.visible=false;
    for(const f of finds)if(f.got&&f.g.visible){f.t+=dt;f.g.position.y=f.y+smooth(0,1,f.t)*5;f.g.rotation.y+=dt*5;f.g.scale.setScalar(1.4*(1-smooth(1.4,2,f.t)));if(f.t>2)f.g.visible=false}
    for(const g of gates)g.o.position.set(g.x,hAt(g.x,g.z),g.z);
    if(playing){const g=GOALS[map][W.goals];if(!BAT.an&&!frei()&&!NET.gast&&g&&g[2]()){W.goals++;earn(g[1],'Geschafft!');if(NET.an)netzSag({t:'toast',x:'Geschafft! +'+eur(g[1])})}hud()}
    if(!BAT.an)ziel(dt);if(!BAT.an&&(zielT+=dt)>.2){zielT=0;zielHud();for(const f of finds)if(!f.got)f.g.visible=h[cell(f.x,f.z)]<f.y+1.4;$('bSeil').textContent=rope?'Seil ab':'Seilwinde';$('bSeil').hidden=!rope&&!seilPartner();$('bSeil').classList.toggle('jetzt',!!rope||V[cur].fest||!!seilPartner()?.fest)}
    const lt=mxText()||(cur===2&&gates.length>1?(lapT>=0?lapT.toFixed(1).replace('.',',')+' s, ':'')+'Tor '+(gi+1)+' von '+gates.length+(W.best?', Bestzeit '+W.best.toFixed(2).replace('.',',')+' s':''):'');if($('lap').textContent!==lt)$('lap').textContent=lt}
  netz(dt);remesh();for(const p of pistons)p();drawRope();camera(dt);bodenStufen();wasserStufen();karteBild(dt);for(let i=0;i<V.length;i++){const d=i===cur?0:Math.hypot(V[i].x-cam.position.x,V[i].z-cam.position.z);V[i].root.visible=d<150;if((i!==cur||!cab)&&BUND[i])for(const o of BUND[i].neu)if(o.isLineSegments)o.visible=d<45}standTakt(dt);R.shadowMap.needsUpdate=(schattenNr=1-schattenNr)>0;loeffelBild(dt);LUECKE.value=playing&&!cab?Math.max(0,cam.position.distanceTo(look)-2.5):0;ladenBild(dt);umkBild(dt);tageszeit();beacon.material.emissiveIntensity=1+Math.sin(time*7);mix();flTon();schneien();wetterBild(dt);
  const gw=GRASW[G.gras]*(playing?sparGras():1.3),sw=sparWeit();tuft.sicht(gw);blume.sicht(gw*.8);clod.sicht(G.sicht?80:50);ENV.baum.sicht((G.sicht?260:140)*sw);ENV.busch.sicht((G.sicht?120:70)*sw);if(waldK)waldK.sicht((G.sicht?200:120)*sw);
  if(tt>0&&(tt-=dt)<=0)$('toast').classList.remove('on');
  sparen();if((saveT+=dt)>30&&playing&&changed&&!ptr.down){saveT=0;saveSanft()}}
konListe=stossAlle; // weiche Schatten unter allem, was herumsteht (szene.js)
let bildB=0,bildI=0;const sizePruefen=()=>{if(bildB!==innerWidth||bildI!==bildHoehe())size()};setInterval(sizePruefen,700);
function size(){hochRollen();bildB=innerWidth;bildI=bild.h=bildHoehe();cv.style.height=bild.h>innerHeight?bild.h+'px':'';document.documentElement.style.setProperty('--luft',bild.h-innerHeight+'px');R.setPixelRatio(bildDichte());R.setSize(innerWidth,bild.h,false);cam.aspect=innerWidth/bild.h;cam.updateProjectionMatrix()}
addEventListener('resize',size);grafikAn();const weglegen=()=>{if(playing&&!NET.gast){flushClods();save()}};addEventListener('pagehide',weglegen);document.addEventListener('visibilitychange',()=>{if(document.hidden&&isTouch&&!NET.an)weglegen()}); // iPads werfen Seiten im Hintergrund einfach weg
firmaAn();dress();ctl();
/* Hauptschleife. Die Zeit pro Bild wird leicht geglaettet, sonst ruckeln Bewegungen bei schwankender Bildrate doppelt */
R.shadowMap.autoUpdate=false;// einfache Schatten nur jedes zweite Bild neu, das spart rund ein Viertel der Zeichenzeit
let last=0,letztesBild=0,dtS=.016,bilder=0,fpsT=0;
const RUHF=['menu','laden','shop','figur','hofplan']; // Fenster, hinter denen die Welt nur ab und zu gezeichnet wird (bildRuht)
function frame(t){requestAnimationFrame(frame);if(LT.an){last=t;return}const roh0=t-last;if(bildAus(roh0,!playing||paused&&!NET.an))return;last=t;letztesBild=performance.now();
  const dt=clamp(roh0/1000,.001,.034);dtS=Math.abs(dt-dtS)>.012?dt:lerp(dtS,dt,.25);step(dtS);if(!bildRuht(t,playing&&paused&&!NET.an&&RUHF.some(p=>!$(p).hidden)?500:0)){R.shadowMap.needsUpdate=schattenJetzt();malBild(dtS)}
  bilder++;if(t-fpsT>1000){if(G.fps)$('fps').textContent=Math.round(bilder*1000/(t-fpsT))+' FPS, '+R.info.render.calls+' Aufrufe, Dichte '+bildDichte().toFixed(2)+', Spar '+sparSt;bilder=0;fpsT=t}
  if(playing&&!paused)drosseln(t,roh0)}
shaderVor();requestAnimationFrame(frame);setTimeout(()=>bildchen(true),400);
$('bStart').disabled=false;hud(true);cheatsMalen();zeigSeite('haupt');
{let g='';try{g=sessionStorage.getItem('dreckspatz-grund')||'';sessionStorage.removeItem('dreckspatz-grund')}catch(e){}const gc=holSitz('dreckspatz-gast');if(!wechselt)merkSitz('dreckspatz-dreh',null);if(gc){merkSitz('dreckspatz-gast',null);$('nText').value=gc;$('nName').value=holSitz('dreckspatz-gname')||$('nName').value;zeigSeite('netz');setTimeout(()=>netzBeitreten(gc),300)}else if(holSitz('dreckspatz-weiter')&&!wechselt){merkSitz('dreckspatz-weiter',null);begin();toast(WELT[map]);addEventListener('pointerdown',()=>AC&&AC.state==='suspended'&&AC.resume(),{once:true});addEventListener('keydown',()=>AC&&AC.state==='suspended'&&AC.resume(),{once:true})}
 const c=location.hash.slice(1);if(c==='wahl'||c==='sicherung'){/* vom Hof: gleich auf die richtige Seite */zeigSeite(c==='wahl'?'spiel':'konto');try{history.replaceState(null,'',location.pathname)}catch(e){}}

 if(/^[A-Z0-9]{5}$/i.test(c)){$('nText').value=c.toUpperCase();zeigSeite('netz')}else if(g){zeigSeite('netz');netzStatus(g)}}
window.game={abspann,abspannEnde,HOF,HOFT,hofBauen,TM,team,leute,get tRun(){return tRun},teamWeg,PROJ,get pjL(){return pjL},pjSt,pjGehtLos,pjBoden,pjSofort,pjWeiter,kino,steine,BR,get gel(){return gel},wd,wl,trock,wAn,pad,pumpe,loeffelUm,V,wald,uneb,rhAt,cam,kabineUm,MODELLE,nimm,cp,finds,winde,PORTAL,HOME,NET,G,LG,cheat:()=>cheat,get rope(){return rope},get cAct(){return cAct},get S(){return S},get W(){return W},get map(){return map},get modus(){return modus},ST,ex,dz,bi,kp,wz,hf,rl,truck,K,ptr,aim,orb,step,go,save,loadMap,hAt,cell,put,softK,h,loose,gr,sa,comp,road,bio,render:()=>R.render(scene,cam),info:R.info};
