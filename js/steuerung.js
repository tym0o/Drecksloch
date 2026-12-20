/* ---------- Steuerung ---------- */
const V=[ex,dz,bi,kp,wz,hf,rl];Object.assign(ex,{sink:.45,bog:.5,wuehl:.15,steig:.72,tief:.95});Object.assign(dz,{sink:.4,bog:.45,wuehl:.12,steig:.78,tief:.8});Object.assign(kp,{wuehl:.42,steig:.46,tief:.75});Object.assign(wz,{wuehl:.36,steig:.46,tief:.75});Object.assign(bi,{wuehl:.6,tief:.4});const pad={an:false,sl:0,st:0,au:0,lo:0,kipp:0},isPro=()=>S.pro||pad.an,hebelT=()=>isPro()&&!pad.an,touchHebel=()=>isTouch&&S.pro&&!pad.an&&cur===0&&!fuss.an,shiftAn=()=>!!(K.ShiftLeft||K.ShiftRight); /* hebelT: Hebel mit der Tastatur, dann fährt der Bagger mit Shift + W A S D */
let cur=0,playing=false,paused=false,cab=false;
const K={},ptr={x:0,y:.1,down:false,alt:false,fresh:false},orb={yaw:.12,pitch:.5,d:15,hold:0},joy={x:0,y:0},aim=new THREE.Vector3(6,0,-17),look=new THREE.Vector3(3,1,-20);
const cv=$('view'),pts=new Map();let gest=null;
const setPtr=e=>{ptr.x=e.clientX/innerWidth*2-1;ptr.y=1-e.clientY/innerHeight*2};
cv.addEventListener('contextmenu',e=>e.preventDefault());
for(const id of ['view','joy','joy2','bAct'])document.getElementById(id).addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
for(const t of ['contextmenu','selectstart'])document.addEventListener(t,e=>{if(!(e.target.closest&&e.target.closest('input')))e.preventDefault()});
cv.addEventListener('pointerdown',e=>{audio();if(AC&&AC.state==='suspended')AC.resume();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  pts.set(e.pointerId,[e.clientX,e.clientY]);if(e.pointerType==='mouse'&&cur===0&&isPro()&&e.button!==1){K[e.button?'KeyL':'KeyJ']=true;return}if(e.pointerType==='mouse'&&e.button||touchHebel()&&pts.size===1){orb.drag=true;return}
  if(pts.size>=2){ptr.down=orb.drag=false;gest=null;return}setPtr(e);ptr.down=ptr.fresh=true});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);
  if(pts.size>=2&&o){pts.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;if(gest){orb.yaw-=(x-gest[1])*.007;orb.pitch=clamp(orb.pitch+(y-gest[2])*.005,.12,1.35);orb.d=clamp(orb.d*gest[0]/d,fuss.an?2.6:6,fern());orb.hold=3}gest=[d,x,y];return}
  if(orb.drag&&o){orb.yaw-=(e.clientX-o[0])*.006;orb.pitch=clamp(orb.pitch+(e.clientY-o[1])*.005,.12,1.35);orb.hold=3;pts.set(e.pointerId,[e.clientX,e.clientY]);return}
  setPtr(e)});
const upP=e=>{if(isPro()&&e.pointerType==='mouse')K.KeyL=K.KeyJ=false;pts.delete(e.pointerId);gest=null;orb.drag=false;if(!pts.size)ptr.down=false};cv.addEventListener('pointerup',upP);cv.addEventListener('pointercancel',upP);
cv.addEventListener('wheel',e=>{e.preventDefault();orb.d=clamp(orb.d*(1+Math.sign(e.deltaY)*.1),fuss.an?2.6:6,fern())},{passive:false});
const fern=()=>34*Math.max(1,fuss.an?1:V[cur].g*.9); // so weit darf die Kamera weg, bei Riesen weiter
const go=n=>{if(NET.an&&!netzSitz(n))return;if(cab)innenZeigen(false);cur=n;if(cab)innenZeigen(true);cabO.neu=true;ptr.down=false;orb.hold=0;document.querySelectorAll('#cars button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));$('bAct').textContent=['Kippen','Ebnen','Gas','Abkippen','Teeren','Ablegen','Auskippen'][n];$('bGate').hidden=$('bNoGate').hidden=n!==2&&!W.gates.length;orb.d=[15,15,9,17,13,17,17][n]*V[n].g;orb.pitch=n===2?.28:.5;einsteigen();knoepfe();hud(true)};
addEventListener('keydown',()=>{if(AC&&AC.state==='suspended')AC.resume()});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||!playing||/INPUT|TEXTAREA/.test(e.target.tagName))return;const c=e.code;
  if(c==='Escape'){if(paused)panel(null);else panel('menu');return}if(paused)return;
  if(/^(Arrow|Space)/.test(c))e.preventDefault();K[c]=true;if(e.repeat)return;
  if(/^(Digit|Numpad)[1-7]$/.test(c))wechsel(+c.slice(-1)-1);if(c==='Digit9'||c==='Numpad9')shiftAn()?zuenden():dynamit();if(c==='Digit0'||c==='Numpad0')karteUm();if(c==='Tab'&&playing&&!paused){e.preventDefault();flott()?go((cur+1)%V.length):umsteigen()}if(c==='KeyR')right();if(c==='KeyG')fuss.an?winken():gate();if(c==='KeyF')winde();if(c==='KeyC')kabineUm();if(c==='KeyB'&&frei())pinselUm();if(c==='KeyT'&&frei())hierher();if(c==='Enter'&&playing&&!paused&&hubDa){e.preventDefault();return hubTaste()}if(c==='Enter'&&NET.an){e.preventDefault();return chatAuf()}if(c==='KeyN')motor();if(c==='KeyH')handbremse();if(c==='KeyV')licht();if(c==='KeyU')ausEin();if(c==="KeyP")pflock();if(c==="Period")pflockHoch(.25);if(c==="Comma")pflockHoch(-.25);if(c==='KeyM')$('bSnd').click()});
addEventListener('keyup',e=>{K[e.code]=false});addEventListener('blur',()=>{for(const k in K)K[k]=false;ptr.down=false});
/* Zwei Joysticks für den Finger. griffe.l und griffe.r gehen nur in der Hebelsteuerung an den Bagger, sonst fährt der linke */
const griffe={l:{x:0,y:0},r:{x:0,y:0},fahr:false};
function stick2(id,o){const j=$(id),n=j.firstElementChild;let an=null;const mv=e=>{const r=j.getBoundingClientRect(),c=r.width/2,q=c*.74;let x=(e.clientX-r.left-c)/q,y=(e.clientY-r.top-c)/q;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}n.style.transform=`translate(${x*c*.58}px,${y*c*.58}px)`;o(x,-y)},z=e=>{if(e&&e.pointerId!==an)return;an=null;o(0,0);n.style.transform=''};
 j.addEventListener('pointerdown',e=>{audio();if(AC&&AC.state==='suspended')AC.resume();if(an!==null)return;an=e.pointerId;try{j.setPointerCapture(an)}catch(_){}mv(e)});j.addEventListener('pointermove',e=>{if(e.pointerId===an)mv(e)});for(const t of ['pointerup','pointercancel','lostpointercapture'])j.addEventListener(t,z)}
stick2('joy',(x,y)=>{const h=touchHebel()&&!griffe.fahr;joy.x=h?0:x;joy.y=h?0:y;griffe.l.x=h?x:0;griffe.l.y=h?y:0});stick2('joy2',(x,y)=>{griffe.r.x=x;griffe.r.y=y});
/* Kurve wie am echten Hebel: in der Mitte fein, außen voll. Läuft nach padLesen(), das setzt pad jedes Bild zurück */
function hebelLesen(dt){const an=touchHebel();document.body.classList.toggle('hebel',an);if(!an){griffe.l.x=griffe.l.y=griffe.r.x=griffe.r.y=0;return}
  const k=v=>{const a=Math.max(0,Math.abs(v)-.1)/.9;return Math.sign(v)*(a*.45+a*a*.55)},q=Math.abs(griffe.r.x)>Math.abs(griffe.r.y)*2.2?[1,0]:Math.abs(griffe.r.y)>Math.abs(griffe.r.x)*2.2?[0,1]:[1,1]; // fast gerade gedrückt bewegt nur ein Gelenk
  pad.sl=-k(griffe.l.x);pad.st=k(griffe.l.y);pad.au=-k(griffe.r.y)*q[1];pad.lo=k(griffe.r.x)*q[0];
  if(!cab&&!orb.drag&&orb.hold<0)orb.yaw+=wrap(ex.yaw+ex.slew-orb.yaw)*(1-Math.exp(-1.6*dt))}
$('bFahr').onclick=e=>{griffe.fahr=!griffe.fahr;joy.x=joy.y=griffe.l.x=griffe.l.y=0;e.currentTarget.setAttribute('aria-pressed',griffe.fahr);document.body.classList.toggle('fahrt',griffe.fahr)};
{const b=$('bAct');b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);ptr.alt=true});for(const t of ['pointerup','pointercancel'])b.addEventListener(t,()=>{ptr.alt=false})}
const right=()=>{const v=V[cur];if(leer0(v)&&!v.fest)return tankwagen();v.v=0;if(v.fest||cur>2&&v.soft>.25){const p=HOME()[cur],c=frei()?0:Math.min(S.cash,hart()?500:150);v.x=p[0];v.z=p[1];v.yaw=p[2];v.soft=v.sunk=0;v.fest=false;v.y=hAt(v.x,v.z)+.4;if(cur===2){v.air=v.vy=v.pitch=0}if(rope&&(rope.a===v||rope.b===v))rope=null;S.cash-=c;toast('Abgeschleppt zum Bauhof'+(c?', '+eur(c)+' weg':''),2.2);return hud(true)}if(cur===2){v.pitch=v.gp;v.vy=0;v.air=0;v.y=hAt(v.x,v.z);v.dead=0}else v.y=hAt(v.x,v.z)+.4};
const gate=()=>{const v=V[cur];if(W.gates.length>=12)return toast('Mehr Tore hab ich nicht');W.gates.push([+v.x.toFixed(2),+v.z.toFixed(2),+v.yaw.toFixed(3)]);drawGates();$('bGate').hidden=$('bNoGate').hidden=false;W.best=0;toast(W.gates.length===1?'Startlinie steht':'Tor '+W.gates.length);save()};
