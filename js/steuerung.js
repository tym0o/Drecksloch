/* ---------- Steuerung ---------- */
const V=[ex,dz,bi,kp,wz,hf,rl];Object.assign(ex,{sink:.45,bog:.5,wuehl:.15,steig:.72,tief:.95});Object.assign(dz,{sink:.4,bog:.45,wuehl:.12,steig:.78,tief:.8});Object.assign(kp,{wuehl:.42,steig:.46,tief:.75});Object.assign(wz,{wuehl:.36,steig:.46,tief:.75});Object.assign(bi,{wuehl:.6,tief:.4});const isPro=()=>S.pro&&!isTouch;let cur=0,playing=false,paused=false,cab=false;
const K={},ptr={x:0,y:.1,down:false,alt:false,fresh:false},orb={yaw:.12,pitch:.5,d:15,hold:0},joy={x:0,y:0},aim=new THREE.Vector3(6,0,-17),look=new THREE.Vector3(3,1,-20);
const cv=$('view'),pts=new Map();let gest=null;
const setPtr=e=>{ptr.x=e.clientX/innerWidth*2-1;ptr.y=1-e.clientY/innerHeight*2};
cv.addEventListener('contextmenu',e=>e.preventDefault());
for(const id of ['view','joy','bAct'])document.getElementById(id).addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
for(const t of ['contextmenu','selectstart'])document.addEventListener(t,e=>{if(!(e.target.closest&&e.target.closest('input')))e.preventDefault()});
cv.addEventListener('pointerdown',e=>{audio();if(AC&&AC.state==='suspended')AC.resume();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  pts.set(e.pointerId,[e.clientX,e.clientY]);if(e.pointerType==='mouse'&&cur===0&&isPro()&&e.button!==1){K[e.button?'KeyL':'KeyJ']=true;return}if(e.pointerType==='mouse'&&e.button){orb.drag=true;return}
  if(pts.size===2){ptr.down=false;gest=null;return}setPtr(e);ptr.down=ptr.fresh=true});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);
  if(pts.size>=2&&o){pts.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;if(gest){orb.yaw-=(x-gest[1])*.007;orb.pitch=clamp(orb.pitch+(y-gest[2])*.005,.12,1.35);orb.d=clamp(orb.d*gest[0]/d,6,34);orb.hold=3}gest=[d,x,y];return}
  if(orb.drag&&o){orb.yaw-=(e.clientX-o[0])*.006;orb.pitch=clamp(orb.pitch+(e.clientY-o[1])*.005,.12,1.35);orb.hold=3;pts.set(e.pointerId,[e.clientX,e.clientY]);return}
  setPtr(e)});
const upP=e=>{if(isPro()&&e.pointerType==='mouse')K.KeyL=K.KeyJ=false;pts.delete(e.pointerId);gest=null;orb.drag=false;if(!pts.size)ptr.down=false};cv.addEventListener('pointerup',upP);cv.addEventListener('pointercancel',upP);
cv.addEventListener('wheel',e=>{e.preventDefault();orb.d=clamp(orb.d*(1+Math.sign(e.deltaY)*.1),6,34)},{passive:false});
const go=n=>{if(NET.an&&!netzSitz(n))return;if(cab)innenZeigen(false);cur=n;if(cab)innenZeigen(true);cabO.neu=true;ptr.down=false;orb.hold=0;document.querySelectorAll('#cars button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));$('bAct').textContent=['Kippen','Ebnen','Gas','Abkippen','Teeren','Ablegen','Auskippen'][n];$('bGate').hidden=$('bNoGate').hidden=n!==2&&!W.gates.length;orb.d=[15,15,9,17,13,17,17][n]*V[n].g;orb.pitch=n===2?.28:.5;einsteigen();hud(true)};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||!playing||/INPUT|TEXTAREA/.test(e.target.tagName))return;const c=e.code;
  if(c==='Escape'){if(paused)panel(null);else panel('menu');return}if(paused)return;
  if(/^(Arrow|Space)/.test(c))e.preventDefault();K[c]=true;if(e.repeat)return;
  if(/^(Digit|Numpad)[1-7]$/.test(c))go(+c.slice(-1)-1);if(c==='KeyR')right();if(c==='KeyG')gate();if(c==='KeyF')winde();if(c==='KeyC')kabineUm();if(c==='KeyB'&&frei())pinselUm();if(c==='KeyT'&&frei())hierher();if(c==='Enter'&&NET.an){e.preventDefault();return chatAuf()}if(c==='KeyN')motor();if(c==='KeyH')handbremse();if(c==='KeyV')licht();if(c==='KeyU')ausEin();if(c==="KeyP")pflock();if(c==="Period")pflockHoch(.25);if(c==="Comma")pflockHoch(-.25);if(c==='KeyM')$('bSnd').click()});
addEventListener('keyup',e=>{K[e.code]=false});addEventListener('blur',()=>{for(const k in K)K[k]=false;ptr.down=false});
{const j=$('joy'),n=j.firstElementChild,mv=e=>{const r=j.getBoundingClientRect();const c=r.width/2,q=c*.74;let x=(e.clientX-r.left-c)/q,y=(e.clientY-r.top-c)/q;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=-y;n.style.transform=`translate(${x*36}px,${y*36}px)`},z=()=>{joy.x=joy.y=0;n.style.transform=''};
 j.addEventListener('pointerdown',e=>{audio();j.setPointerCapture(e.pointerId);mv(e)});j.addEventListener('pointermove',e=>{if(e.pressure||e.buttons)mv(e)});j.addEventListener('pointerup',z);j.addEventListener('pointercancel',z);
 const b=$('bAct');b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);ptr.alt=true});for(const t of ['pointerup','pointercancel'])b.addEventListener(t,()=>{ptr.alt=false})}
const right=()=>{const v=V[cur];if(leer0(v)&&!v.fest)return tankwagen();v.v=0;if(v.fest||cur>2&&v.soft>.25){const p=HOME()[cur],c=frei()?0:Math.min(S.cash,hart()?500:150);v.x=p[0];v.z=p[1];v.yaw=p[2];v.soft=v.sunk=0;v.fest=false;v.y=hAt(v.x,v.z)+.4;if(cur===2){v.air=v.vy=v.pitch=0}if(rope&&(rope.a===v||rope.b===v))rope=null;S.cash-=c;toast('Abgeschleppt zum Bauhof'+(c?', '+eur(c)+' weg':''),2.2);return hud(true)}if(cur===2){v.pitch=v.gp;v.vy=0;v.air=0;v.y=hAt(v.x,v.z);v.dead=0}else v.y=hAt(v.x,v.z)+.4};
const gate=()=>{const v=V[cur];if(W.gates.length>=12)return toast('Mehr Tore hab ich nicht');W.gates.push([+v.x.toFixed(2),+v.z.toFixed(2),+v.yaw.toFixed(3)]);drawGates();$('bGate').hidden=$('bNoGate').hidden=false;W.best=0;toast(W.gates.length===1?'Startlinie steht':'Tor '+W.gates.length);save()};
