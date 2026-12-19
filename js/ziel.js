/* ---------- Zieltor: alle fuenf Maschinen hinbringen schaltet die naechste Welt frei ---------- */
const tor=new THREE.Group(),lampen=[],torSign=[];scene.add(tor);
{for(const s of [-1,1]){box(1,7,1,M.dk,tor,s*7,3.5,8.6);for(let i=0;i<4;i++)box(1.06,.5,1.06,M.y,tor,s*7,1+i*1.7,8.6);box(16.6,.14,.3,M.gold,tor,0,.07,s*8.2);box(.3,.14,16.6,M.gold,tor,s*8.2,.07,0)}
 box(15.4,1,1.1,M.y,tor,0,7.2,8.6);
 for(let i=0;i<5;i++){const m=new THREE.MeshStandardMaterial({color:0x5a2018,emissive:0x000000}),o=new THREE.Mesh(new THREE.SphereGeometry(.34,14,10),m);o.position.set(4-i*2,7.2,7.95);tor.add(o);lampen.push(m)}
 for(let i=0;i<WELT.length;i++){const s=sign(i<WELT.length-1?'Zu: '+WELT[i+1]:'Geschafft',0,8.5,8.6,1.7);s.rotation.y=Math.PI;tor.add(s);torSign.push(s)}
 shade(tor)}
const glow=new THREE.Mesh(new THREE.PlaneGeometry(13,6.7),new THREE.MeshBasicMaterial({color:0xffb700,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));glow.position.set(0,3.35,8.6);tor.add(glow);
const strahl=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,90,16,1,true),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.2,depthWrite:false,fog:false,side:THREE.DoubleSide}));strahl.position.set(0,52,8.6);tor.add(strahl);
tor.position.set(PORTAL.x,1,PORTAL.z);
const amZiel=v=>!v.fest&&Math.abs(v.x-PORTAL.x)<8.2&&Math.abs(v.z-PORTAL.z)<8.2;
let daN=0;
function ziel(dt){const da=V.map(amZiel),n=da.filter(Boolean).length;
  da.forEach((d,i)=>{const on=d||W.fertig;lampen[i].color.setHex(on?0x49d13a:0x5a2018);lampen[i].emissive.setHex(on?0x2fae20:0)});
  glow.material.opacity=.2+.08*Math.sin(time*2.5)+(W.fertig?.25:n*.04);
  if(playing&&n>daN){beep([520,780],.08);if(n<5)toast(n+' von 5 am Tor')}daN=n;
  if(n===5&&!W.fertig&&playing){W.fertig=true;const neu=map+1<WELT.length;if(neu)S.frei=Math.max(S.frei,map+1);earn(1000*(map+1),'Welt geschafft!');beep([523,659,784,1047,1319],.14);save();
    $('wonT').textContent=WELT[map]+' geschafft!';$('wonP').textContent=neu?'Alle fünf Maschinen sind am Tor. Der Weg '+NACH[map+1]+' ist frei, da wird es schwerer.':'Alle fünf Maschinen durch alle Welten. Mehr Dreck gibt es nicht, Respekt!';
    $('bNext').hidden=!neu;if(neu)$('bNext').textContent='Ab '+NACH[map+1];panel('won')}}
function zielHud(){const v=V[cur],d=Math.max(0,Math.hypot(PORTAL.x-v.x,PORTAL.z-v.z)-8);
  const t=W.fertig?(map+1<WELT.length?'Weg frei: '+WELT[map+1]+' im Menü':'Alle Welten geschafft'):'Tor: '+daN+' von 5 Maschinen'+(amZiel(v)?'':', noch '+Math.round(d)+' m');
  if($('ziel').textContent!==t)$('ziel').textContent=t;
  document.querySelectorAll('#cars button').forEach((b,i)=>{b.classList.toggle('da',amZiel(V[i]));b.classList.toggle('fest',!!V[i].fest)})}
function weltListe(){for(const [id,st] of [['welten',false],['welten0',true]])$(id).innerHTML=WELT.map((w,i)=>st&&i===map?'':`<button data-w="${i}" ${i>S.frei||!st&&i===map?'disabled':''}>${i>S.frei?'Gesperrt: ':''}${w}${weltOf(i).fertig?' ✓':''}</button>`).join('');$('bStart').textContent=known?'Weiter: '+WELT[map]:'Losbaggern'}
