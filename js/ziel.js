/* ---------- Zieltor: alle Maschinen hinbringen schaltet die naechste Welt frei ---------- */
const tor=new THREE.Group(),lampen=[],torSign=[];scene.add(tor);
{for(const s of [-1,1]){box(1,7,1,M.dk,tor,s*7,3.5,8.6);for(let i=0;i<4;i++)box(1.06,.5,1.06,M.y,tor,s*7,1+i*1.7,8.6);box(16.6,.14,.3,M.gold,tor,0,.07,s*8.2);box(.3,.14,16.6,M.gold,tor,s*8.2,.07,0)}
 box(15.4,1,1.1,M.y,tor,0,7.2,8.6);
 for(let i=0;i<6;i++){const m=new THREE.MeshStandardMaterial({color:0x5a2018,emissive:0x000000}),o=new THREE.Mesh(new THREE.SphereGeometry(.34,14,10),m);o.position.set(4-i*2,7.2,7.95);o.userData.einzeln=true;tor.add(o);lampen.push(o)}
 for(const i of REIHE){const n=naechsteWelt(i),s=sign(n?'Zu: '+WELT[n]:'Geschafft',0,8.5,8.6,1.7);s.userData.welt=i;s.rotation.y=Math.PI;s.userData.einzeln=true;tor.add(s);torSign.push(s)}
 shade(tor)}
const glow=new THREE.Mesh(new THREE.PlaneGeometry(13,6.7),new THREE.MeshBasicMaterial({color:0xffb700,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}));glow.position.set(0,3.35,8.6);
const strahl=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,90,16,1,true),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.2,depthWrite:false,fog:false,side:THREE.DoubleSide}));strahl.position.set(0,52,8.6);
buendeln(tor);buendeln(padG);tor.add(glow,strahl);
const torHin=()=>{tor.position.set(PORTAL.x,PORTAL.y,PORTAL.z);for(const s of torSign)s.visible=s.userData.welt===map};torHin();
const soll=()=>map===5?6:5; // im tiefen Wald muss auch der Holzfaeller mit
const amZiel=v=>!v.fest&&Math.abs(v.x-PORTAL.x)<8.2&&Math.abs(v.z-PORTAL.z)<8.2;
let daN=0;
function ziel(dt){tor.visible=!frei()&&REIHE.includes(map);if(!tor.visible)return;const so=soll(),da=V.slice(0,so).map(amZiel),n=da.filter(Boolean).length;
  lampen.forEach((o,i)=>{o.visible=i<so;const on=da[i]||W.fertig;o.material.color.setHex(on?0x49d13a:0x5a2018);o.material.emissive.setHex(on?0x2fae20:0)});
  glow.material.opacity=.2+.08*Math.sin(time*2.5)+(W.fertig?.25:n*.04);
  if(playing&&n>daN){beep([520,780],.08);if(n<so)toast(n+' von '+so+' am Tor')}daN=n;
  if(n===so&&!W.fertig&&playing&&!NET.gast){W.fertig=true;const neu=naechsteWelt(map);if(neu)S.frei=Math.max(S.frei,neu);earn(1000*(map+1),'Welt geschafft!');beep([523,659,784,1047,1319],.14);save();if(NET.an)netzSag({t:'toast',x:WELT[map]+' geschafft!'});
    $('wonT').textContent=WELT[map]+' geschafft!';$('wonP').textContent=neu?'Alle Maschinen sind am Tor. '+(hart()?'Der Weg '+NACH[neu]+' ist frei, da wird es schwerer.':'Weiter geht es zum Beispiel '+NACH[neu]+'.'):'Alle Maschinen durch alle Welten. Mehr Dreck gibt es nicht, Respekt!';
    $('bNext').hidden=!neu;if(neu)$('bNext').textContent='Ab '+NACH[neu];panel('won')}}
function zielHud(){const v=V[cur];document.querySelectorAll('#cars button').forEach((b,i)=>{b.classList.toggle('da',!frei()&&amZiel(V[i]));b.classList.toggle('fest',!!V[i].fest);b.classList.toggle('besetzt',NET.an&&!!netzWer(i))});
  if(frei()||!REIHE.includes(map)){$("ziel").hidden=true;return}const d=Math.max(0,Math.hypot(PORTAL.x-v.x,PORTAL.z-v.z)-8);
  const t=W.fertig?(naechsteWelt(map)?(hart()?'Weg frei: ':'Geschafft! Weiter: ')+WELT[naechsteWelt(map)]+' im Menü':'Alle Welten geschafft'):'Tor: '+daN+' von '+soll()+' Maschinen'+(amZiel(v)?'':', noch '+Math.round(d)+' m');
  $('ziel').hidden=!daN&&d>45&&!W.fertig;if($('ziel').textContent!==t)$('ziel').textContent=t}
function weltListe(){$('welten').innerHTML=WELT.map((w,i)=>!w?'':`<button data-w="${i}" ${i===map?'class="hier" ':''}${!offen(i)||i===map||NET.gast?'disabled':''}>${offen(i)?'':'Gesperrt: '}${w}${weltOf(i).fertig?' ✓':''}</button>`).join('')}
