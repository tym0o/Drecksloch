/* ---------- Kabinensicht (C): Auge sitzt in der Maschine und wackelt mit ---------- */
let cab=false;const cabO={y:0,p:0,last:0,neu:true};scene.add(cam);
const AUGE=[[.75,1.85,-.8],[-.35,3,0],[0,2.15,0],[3.05,2.95,-.5],[-.2,3.55,0]],AUGE2={kommazu:[.55,2.95,0],bommel:[.1,3.1,0],dynapuck:[-.6,3.2,0]};
const cock=new THREE.Group(),cockT=[],lenkrad=new THREE.Group();cock.visible=false;cam.add(cock);
{const s=AN.schwarz,g=AN.grau,schirm=mat(0x16242a,{emissive:0xffa000,emissiveIntensity:.35,roughness:.3}),a=new THREE.Group(),b=new THREE.Group();
 for(const q of [-1,1])box(.07,2.2,.09,s,cock,q*1.02,0,-1.05).rotation.z=q*.1;box(2.6,.16,.3,s,cock,0,.74,-1);cock.add(a,b);cockT.push(a,b); // a: Hebel, b: Lenkrad und Armaturen
 for(const q of [-1,1]){box(.22,.12,.5,g,a,q*.62,-.66,-.85);cyl(.018,.24,M.st,a,q*.62,-.52,-.95,'y',8);const k=new THREE.Mesh(new THREE.SphereGeometry(.045,12,8),s);k.scale.y=1.5;k.position.set(q*.62,-.4,-.95);a.add(k)}
 box(.26,.34,.05,s,a,.84,-.2,-1).rotation.y=-.4;box(.21,.27,.02,schirm,a,.83,-.2,-.965).rotation.y=-.4;
 box(1.7,.26,.34,s,b,0,-.72,-1.02);box(.34,.15,.03,schirm,b,.36,-.57,-.9).rotation.x=-.5;for(let i=0;i<4;i++)box(.05,.05,.02,i%2?M.or:M.wh,b,-.5+i*.09,-.585,-.9);
 lenkrad.position.set(0,-.52,-.78);lenkrad.rotation.x=-.75;lenkrad.add(new THREE.Mesh(new THREE.TorusGeometry(.2,.018,8,28),s));for(let i=0;i<3;i++){const w=i*2.09+1.57;box(.2,.03,.015,g,lenkrad,Math.cos(w)*.1,Math.sin(w)*.1,0).rotation.z=w}b.add(lenkrad)}
const cq=new THREE.Quaternion(),cq2=new THREE.Quaternion(),ce=new THREE.Euler(0,0,0,'YXZ'),cs=new THREE.Vector3();
function kabinensicht(dt){const v=V[cur],o=cur===0?up:cur===2?bb:v.root,a=AUGE2[v.m.id]||AUGE[cur];
  if(cabO.neu){cabO.y=cabO.p=0;cabO.last=orb.yaw}
  if(orb.drag||K.KeyQ||K.KeyE||orb.hold>0)cabO.y=clamp(cabO.y+wrap(orb.yaw-cabO.last),-2.8,2.8);else if(Math.abs(v.v)>.4)cabO.y=damp(cabO.y,0,2,dt);
  cabO.last=orb.yaw;cabO.p=damp(cabO.p,(orb.pitch-(cur===2?.28:.5))*.9,12,dt);
  o.updateWorldMatrix(true,false);o.matrixWorld.decompose(cam.position,cq,cs);cam.position.set(...a).applyMatrix4(o.matrixWorld);
  ce.set(-cabO.p-[.2,.1,.03,.03,.15][cur],-Math.PI/2+cabO.y,0);cq.multiply(cq2.setFromEuler(ce));if(cabO.neu)cam.quaternion.copy(cq);else cam.quaternion.slerp(cq,1-Math.exp(-16*dt));cabO.neu=false;
  if(!calm){cam.position.x+=(Math.random()-.5)*shake*.035;cam.position.y+=(Math.random()-.5)*shake*.035}
  cock.visible=cur!==2;cockT[0].visible=cur<2;cockT[1].visible=cur>2;lenkrad.rotation.z=(v.lenk||0)*3.5}
/* Von innen muss man durch die Scheiben gucken koennen */
const glas=an=>{Object.assign(M.gl,{transparent:an,opacity:an?.12:1,depthWrite:!an,needsUpdate:true});KANTE.visible=!an};
const kabineUm=()=>{cab=!cab;glas(cab);cabO.neu=true;if(!cab){cock.visible=false;orb.yaw=V[cur].yaw+(cur===0?ex.slew:0)}$('bCab').textContent=cab?'Außensicht':'Kabine'};
$('bCab').onclick=e=>{kabineUm();e.target.blur()};
