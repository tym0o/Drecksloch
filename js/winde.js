/* ---------- Versinken und Seilwinde ---------- */
const NAME=['Bagger','Raupe','Bike','Kipper','Walze','Holzfäller','Radlader'],DIE=['den Bagger','die Raupe','das Bike','den Kipper','die Walze','den Holzfäller','den Radlader'];
const FEST=.55,REICH=32; // ab wann nichts mehr geht, Seillaenge in Metern
let rope=null,ropeMsg=0;
function sink(v,rate,dt){ // rate 0 bis 1: wie heftig gerade gewuehlt wird
  if(cheat.fest||v.hoch>.3){v.sunk=0;v.fest=false;return}const so=v.soft||0,was=v.fest;
  if(so>.4&&!seilAn(v))v.sunk=Math.min(1,(v.sunk||0)+dt*(so-.25)*v.wuehl*rate*HART[map]*(hart()?2:1)*(map===1?1+wetter.st*.8:1));
  else if(so<.25&&!v.zu)v.sunk=Math.max(0,(v.sunk||0)-dt*.5); // fester Boden drunter: sie kommt von allein wieder hoch
  v.fest=v.sunk>FEST||!!(was&&v.sunk>.08);
  if(v.fest&&!was&&playing){if(V[cur]===v){toast('Festgefahren!',2.2);beep([160,110,75],.15,'sawtooth')}hud(true)}}
function wuehl(v,t,hl,gap,dt){ // Raeder drehen durch, Matsch fliegt
  if(v.zu){v.sunk=Math.max(0,v.sunk-dt*(hart()?.08:.16));v.zu.gas=true}
  const [fx,fz]=fwd(v.yaw),g=Math.sign(t)||1;if(V[cur]===v){shake=Math.max(shake,.3);crunch=Math.max(crunch,.35)}
  if(Math.random()<dt*34){const s=(Math.random()<.5?-1:1)*gap/2,x=v.x-fx*hl*g-fz*s,z=v.z-fz*hl*g+fx*s,y=hAt(x,z)+.25;
    clump(x,y,z,-fx*g*(2+Math.random()*4)+(Math.random()-.5)*2,3+Math.random()*3.5,-fz*g*(2+Math.random()*4)+(Math.random()-.5)*2,0,.07+Math.random()*.13,0,map===1||map===5?1:0,map===2||map===4?1:0);
    if(Math.random()<.3)puff(v.x-fx*hl*g,v.y+1.6,v.z-fz*hl*g,1.3,0x6b6560,1.4)}}
const seilAn=v=>!!(rope&&rope.b===v||NET.an&&NET.seil&&NET.seil[1]===NET.mid[V.indexOf(v)]);
const seilPartner=()=>{ // steckst du fest, hilft die naechste freie Maschine. Sonst ziehst du
  const v=V[cur],hilf=v.fest||cur===2;let best=null,bd=1e9;
  for(const o of [...V,...PARK]){if(o===v||flArt(o)===2&&hilf||o.air||o.traeg)continue;const d=Math.hypot(o.x-v.x,o.z-v.z);if(d>REICH||hilf&&(o.fest||(o.soft||0)>.4))continue;const w=d-(o.fest&&!hilf?1000:0);if(w<bd){bd=w;best=o}}
  return best&&(hilf?{a:best,b:v}:{a:v,b:best})};
const winde=()=>{if(!flDarf())return;if(rope){rope=null;beep([300,200],.06);toast('Seil ab');return hud(true)}
  if(V[cur].air)return;const p=seilPartner();
  if(!p)return toast(V[cur].fest||cur===2?'Stell eine andere Maschine auf festen Boden in die Nähe':'Keine Maschine nah genug für das Seil',2.6);
  rope=p;rope.len=Math.hypot(p.a.x-p.b.x,p.a.z-p.b.z);rope.was=p.b.fest;beep([200,300,420],.06);toast(NAME[flArt(p.a)]+' zieht '+DIE[flArt(p.b)]);hud(true)};
function pullRope(dt){if(!rope)return;for(const o of [rope.a,rope.b])if(o.traeg||o.park&&!PARK.includes(o)){rope=null;return hud(true)} // was an fremden Maschinen zieht, geht als Schubs uebers Netz
  const alt=NET.an&&[rope.a,rope.b].map(v=>[v,v.x,v.z,v.yaw,v.sunk||0,v.fest]);ziehen(dt);
  if(alt)for(const [v,x,z,y,s,f] of alt)if(!flMein(v))netzSag({t:'schub',i:flMid(v),d:[v.x-x,v.z-z,wrap(v.yaw-y),(v.sunk||0)-s],frei:f&&!v.fest})}
function ziehen(dt){const {a,b}=rope,dx=a.x-b.x,dzz=a.z-b.z,d=Math.hypot(dx,dzz)||1,ux=dx/d,uz=dzz/d,min=a.rad+b.rad+1.3;ropeMsg-=dt;
  if(d>REICH+8||a.air||b.air){rope=null;toast('Seil gerissen!');beep([700,180],.08,'sawtooth');return hud(true)}
  if(a.fest||a.soft>.45){if(ropeMsg<0){ropeMsg=4;toast('Die Winde braucht festen Boden',2)}rope.len=d;return}
  let mv=0;
  if(b.sunk>.04){b.sunk=Math.max(0,b.sunk-dt*.17);mv=.45*dt;rope.len=d;shake=Math.max(shake,.22);crunch=Math.max(crunch,.4);hydV=Math.max(hydV,.8);
    if(d>min+1&&d>rope.max){a.x-=ux*(d-rope.max);a.z-=uz*(d-rope.max)}else rope.max=Math.max(min,d);
    if(Math.random()<dt*12){const q=Math.random()*6.28;clump(b.x+Math.cos(q)*2,hAt(b.x,b.z)+.2,b.z+Math.sin(q)*1.6,ux*2,2+Math.random()*2,uz*2,0,.08+Math.random()*.1,0,map===1||map===5?1:0,map===2||map===4?1:0)}
    if(b.sunk<=.04){b.sunk=0;b.fest=false;if(rope.was){rope.was=false;W.zug=(W.zug||0)+1;changed=true;toast(NAME[flArt(b)]+' ist frei!');beep([440,660,880])}hud(true)}}
  else{rope.max=d;rope.len=Math.max(min,Math.min(rope.len,d+.02)-1.7*dt);mv=Math.min(Math.max(0,d-rope.len),5*dt);if(mv>.005)hydV=Math.max(hydV,.45)}
  if(mv>0&&d>min-.5){b.x+=ux*mv;b.z+=uz*mv;const w=Math.atan2(-uz,ux),e=wrap(w-b.yaw),vor=Math.abs(e)<1.57;b.yaw+=wrap(vor?e:e+Math.PI)*Math.min(1,mv*.35);
    const r=vor?mv:-mv;if(b.wh&&b.wh.length)for(const q of b.wh)q.rotation.z-=r/.7;if(b.tl!==undefined){b.tl+=r;b.tr+=r}}}
/* Seil als Kette kurzer Stuecke, haengt durch wenn es locker ist */
const RS=18,seil=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.05,1,6),mat(0x1d1c1b,{metalness:.5,roughness:.5}),RS);seil.castShadow=true;seil.frustumCulled=false;seil.visible=false;scene.add(seil);
const r1=new THREE.Vector3(),r2=new THREE.Vector3(),r3=new THREE.Vector3();
function drawRope(){const s=rope||NET.an&&NET.seil&&{a:flObj(NET.seil[0]),b:flObj(NET.seil[1]),len:NET.seil[2]};seil.visible=!!(s&&s.a&&s.b);if(!seil.visible)return;const {a,b}=s,d=Math.hypot(a.x-b.x,a.z-b.z)||1,ux=(a.x-b.x)/d,uz=(a.z-b.z)/d,sag=clamp((d-s.len)<.01&&b.sunk<.04?.35:.08,0,1);
  const at=(t,o)=>{const x=lerp(b.x+ux*b.rad*.7,a.x-ux*a.rad*.7,t),z=lerp(b.z+uz*b.rad*.7,a.z-uz*a.rad*.7,t);return o.set(x,Math.max(lerp(b.y+1.2,a.y+1.2,t)-sag*4*t*(1-t),hAt(x,z)+.06),z)};
  for(let i=0;i<RS;i++){at(i/RS,r1);at((i+1)/RS,r2);r3.copy(r2).sub(r1);const l=r3.length()||.01;O.position.copy(r1).add(r2).multiplyScalar(.5);O.quaternion.setFromUnitVectors(UP,r3.divideScalar(l));O.scale.set(1,l*1.04,1);O.updateMatrix();seil.setMatrixAt(i,O.matrix)}
  O.rotation.set(0,0,0);seil.instanceMatrix.needsUpdate=true}
