/* ---------- Bagger-Battle: eigener Arcade-Modus mit Raketen, Gegnerwellen und Ausbau ----------
   Läuft in der aktuellen Welt, ändert kein Gelände und nicht den Spielstand der Baustelle. Gespeichert wird nur dreckspatz-battle:
   {schr: Schrauben, mod: Stufen in der Reihenfolge von BT_MOD (nur hinten anhängen), best: beste Welle}. Nur allein, nicht im Mehrspieler.
   Comic-Raketen mit Rumms, keine echten Waffen. E feuert (extraTaste), Rammen mit der Schaufel tut auch weh */
const BT_MOD=[{k:'Panzerung',t:'Mehr Blech, mehr Leben'},{k:'Nachlader',t:'Schneller nachladen'},{k:'Doppelrohr',t:'Mehr Raketen pro Schuss'},{k:'Sprengkraft',t:'Größerer Rumms'},{k:'Rammschaufel',t:'Rammen tut richtig weh'}],BT_PREIS=[80,200,450];
const BT_NAME=['Rostige Rita','Kalle Kurbelwelle','Die Blechbüchse','Opa Hydraulik','Schrotti McSchrott','Dieselbert','Frau Ölwechsel','Der Bröselbagger','Quietsche-Kurt','Lady Leck'],BT_AUA=['Lack ab!','Au, mein Auspuff!','Das zahlt keine Versicherung','Delle im Dach','Hey, der war neu!','Der Rückspiegel ist weg'],BT_ANSAGE=['Die sind schlecht gelaunt','Frisch vom Schrottplatz','Riecht nach Altöl','Keiner hat TÜV','Die haben Mama dabei','Jetzt mit Rostschutz'];
const BT_SPRUCH=['Rumms!','Volltreffer!','Das gibt ’ne Beule','Schrott in Arbeit','Der hat gesessen','Blech ab!','Ab in die Presse'];
const BAT={an:false,welle:0,hp:0,max:0,nach:0,feinde:[],rak:[],fx:[],schr:0,kills:0,pause:0,px:0,pz:0,mods:null};
const btStand=()=>{const s=rd('dreckspatz-battle')||{};return{schr:Math.max(0,s.schr|0),best:Math.max(0,s.best|0),mod:BT_MOD.map((_,i)=>clamp((s.mod||[])[i]|0,0,3))}};
let BS=btStand();const btSpeichern=()=>wr('dreckspatz-battle',BS);
const btWert=()=>{const m=BS.mod;return{hp:100+50*m[0],nach:Math.max(.42,1.1-.22*m[1]),n:1+m[2],dmg:28+12*m[3],rad:3.5+.7*m[3],ram:8+10*m[4]}};
const btMat=c=>new THREE.MeshLambertMaterial({color:c});
function btKlotz(g,w,h,d,c,x,y,z,rz=0){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),btMat(c));b.position.set(x,y,z);b.rotation.z=rz;b.castShadow=true;g.add(b);return b}
/* Gegner: kleiner Schrottbagger, Front zeigt nach +x wie bei den eigenen Maschinen */
function btFeindBau(boss,farbe){const g=new THREE.Group();btKlotz(g,3,.8,2.2,0x26282a,0,.4,0);btKlotz(g,2.2,1.1,1.9,farbe,-.2,1.35,0);btKlotz(g,1,1.1,1.1,0x333b40,.3,2.45,-.4);btKlotz(g,2.4,.35,.4,farbe,1.4,2.3,.45,-.5);btKlotz(g,1.6,.3,.35,farbe,2.5,1.5,.45,.9);btKlotz(g,.7,.7,.9,0x777d82,2.9,.75,.45);
  const pod=btKlotz(g,.9,.45,.45,0x4a5a2a,-.4,2.2,1.15);pod.add(new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.3,8).rotateZ(Math.PI/2),btMat(0xff5a1f)));pod.children[0].position.x=.5;
  if(boss){for(let i=0;i<5;i++)btKlotz(g,.18,.5,.18,0xffd400,.3+Math.cos(i*1.26)*.4,3.2,-.4+Math.sin(i*1.26)*.4);btKlotz(g,1.2,.2,1.2,0xffd400,.3,2.98,-.4)}
  const bar=new THREE.Group(),hg=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.28),new THREE.MeshBasicMaterial({color:0x1b1410,depthTest:false})),vg=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.2),new THREE.MeshBasicMaterial({color:boss?0xffd400:0xff5a1f,depthTest:false}));
  vg.position.z=.01;hg.renderOrder=vg.renderOrder=9;bar.add(hg,vg);bar.position.y=boss?4.1:3.6;g.add(bar);g.userData={bar,vg};return g}
/* Am eigenen Bagger: Raketenwerfer, Bleche und Dornen, je nach Ausbau */
function btAnbau(){const v=V[0];if(BAT.mods){BAT.mods.parent?.remove(BAT.mods);BAT.mods=null}if(!BAT.an||!v.root)return;const g=new THREE.Group(),m=BS.mod;
  for(let i=0;i<1+m[2];i++){const s=i%2?-1:1,z=s*(1.45+(i>>1)*.5),p=btKlotz(g,1.4,.5,.5,0x4a5a2a,-.6,2.75,z);for(let r=-1;r<=1;r+=2){const c=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.1,8).rotateZ(Math.PI/2),btMat(0xff5a1f));c.position.set(.71,r*.11,0);p.add(c)}}
  for(let i=0;i<m[0];i++)for(const s of [-1,1])btKlotz(g,1.6-i*.2,.7,.12,0x55595c,-.6+i*.3,1.3+i*.2,s*(1.25+i*.08));
  for(let i=0;i<m[4]*2;i++){const d=new THREE.Mesh(new THREE.ConeGeometry(.15,.6,6).rotateZ(-Math.PI/2),btMat(0xc9ccd0));d.position.set(2.1,.45,-.9+i*(1.8/Math.max(1,m[4]*2-1)));g.add(d)}
  v.root.add(g);BAT.mods=g}
function btStart(){if(NET.an)return toast('Bagger-Battle gibt es erst mal nur allein');if(!playing)return;if(fuss.an||smIch)return toast('Erst in eine Maschine steigen');if(cur!==0)go(0);BS=btStand();const w=btWert();
  Object.assign(BAT,{an:true,ko:0,welle:0,hp:w.hp,max:w.hp,nach:0,schr:0,kills:0,pause:1.5,px:V[0].x,pz:V[0].z});btAnbau();$('battle').hidden=false;toast('Bagger-Battle! E feuert Raketen, Rammen geht auch',3.5);beep([330,440,660,880],.08)}
function btEnde(t){if(!BAT.an)return;BAT.an=false;for(const e of BAT.feinde)scene.remove(e.g);for(const r of BAT.rak)scene.remove(r.m);for(const f of BAT.fx)scene.remove(f.m);BAT.feinde=[];BAT.rak=[];BAT.fx=[];btAnbau();$('battle').hidden=true;
  BS.schr+=BAT.schr;BS.best=Math.max(BS.best,BAT.welle-(BAT.hp>0?1:0));btSpeichern();if(t)toast(t+(BAT.schr?' +'+BAT.schr+' Schrauben':''),4)}
function btWelle(){const n=++BAT.welle,boss=n%5===0,anz=boss?1+(n/5|0):Math.min(6,1+Math.ceil(n*.6)),v=V[0];toast(boss?'Welle '+n+': Der Schrottkönig kommt! Verneigt euch nicht':'Welle '+n+': '+anz+' Schrottbagger. '+BT_ANSAGE[Math.random()*BT_ANSAGE.length|0],3.2);klang(220,110,.6,.25,{typ:'sawtooth'});
  for(let i=0;i<anz;i++){const b=boss&&i===0;let x=0,z=0;for(let k=0;k<12;k++){const a=Math.random()*6.283,d=34+Math.random()*12;x=clamp(v.x+Math.cos(a)*d,-H+20,H-20);z=clamp(v.z+Math.sin(a)*d,Z0+20,Z1-20);if(wlAt(x,z)<-90)break}
    const s=b?1.8:1,max=(55+14*n)*(b?4:1),g=btFeindBau(b,[0x8a3a20,0x6d5a2a,0x7a4a3a,0x5a6070][i%4]);g.scale.setScalar(s);scene.add(g);BAT.feinde.push({name:b?'Der Schrottkönig':BT_NAME[(n*3+i)%BT_NAME.length],x,z,yaw:Math.atan2(-(v.z-z),v.x-x),vx:0,vz:0,hp:max,max,s,boss:b,cd:2+Math.random()*2,g,tot:0,kreis:Math.random()<.5?1:-1})}}
function btFeuer(){if(!BAT.an||BAT.nach>0)return;const w=btWert(),v=V[0],d=new THREE.Vector3();cam.getWorldDirection(d);let a=Math.atan2(d.z,d.x);
  /* Zielhilfe: liegt ein Gegner fast in Blickrichtung, geht die Rakete zu ihm */
  let best=.22;for(const e of BAT.feinde){if(e.tot)continue;const b=Math.atan2(e.z-v.z,e.x-v.x),q=Math.abs(wrap(b-a));if(q<best&&Math.hypot(e.x-v.x,e.z-v.z)<90){best=q;a=b}}
  for(let i=0;i<w.n;i++){const da=(i-(w.n-1)/2)*.07;btRakete(v.x,rhAt(v.x,v.z)+2.6*(v.g||1),v.z,a+da,42,.04,true,w.dmg,w.rad)}BAT.nach=w.nach;rausch(1400,300,.35,.3);shake=Math.max(shake,.15)}
function btRakete(x,y,z,a,sp,auf,ich,dmg,rad){const m=new THREE.Group(),k=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.9,8).rotateZ(Math.PI/2),btMat(ich?0xeeeeee:0x553322)),s=new THREE.Mesh(new THREE.ConeGeometry(.14,.35,8).rotateZ(-Math.PI/2),btMat(ich?0xff5a1f:0xffd400));s.position.x=.6;m.add(k,s);m.position.set(x,y,z);scene.add(m);
  BAT.rak.push({m,x,y,z,vx:Math.cos(a)*sp,vy:sp*auf,vz:Math.sin(a)*sp,t:2.6,ich,dmg,rad,qt:0})}
function btFx(x,y,z,r,c,t){const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,depthWrite:false}));m.position.set(x,y,z);scene.add(m);BAT.fx.push({m,r,t,t0:t})}
function btRumms(x,y,z,dmg,rad,ich){btFx(x,y,z,rad*1.1,0xffa020,.45);btFx(x,y,z,rad*.6,0xfff2a0,.25);for(let i=0;i<5;i++)puff(x+(Math.random()-.5)*rad,y,z+(Math.random()-.5)*rad,1.5);rausch(260,70,.5,.45);const v=V[0],dv=Math.hypot(v.x-x,v.z-z);shake=Math.max(shake,clamp(1-dv/40,0,1)*.6);
  if(ich){for(const e of BAT.feinde){if(e.tot)continue;const d=Math.hypot(e.x-x,e.z-z)-e.s;if(d<rad){e.hp-=dmg*(1-Math.max(0,d)/rad*.6);const k=4/e.s;e.vx+=(e.x-x)/(d+1.5)*k;e.vz+=(e.z-z)/(d+1.5)*k;if(Math.random()<.35)toast(BT_SPRUCH[Math.random()*BT_SPRUCH.length|0],1)}}}
  else if(dv<rad+1){BAT.hp-=dmg*(1-dv/(rad+1)*.5);v.kx=(v.kx||0)+(v.x-x)/(dv+1)*5;v.kz=(v.kz||0)+(v.z-z)/(dv+1)*5;beep([180,120],.06,'square');if(Math.random()<.4)toast(BT_AUA[Math.random()*BT_AUA.length|0],1.2)}}
function btTakt(dt){if(!BAT.an)return;if(!playing||NET.an)return btEnde('Battle abgebrochen.');if(paused||BAT.ko)return;const v=V[0],w=btWert();
  if(cur!==0||fuss.an){if(cur!==0)go(0)}const pvx=(v.x-BAT.px)/dt,pvz=(v.z-BAT.pz)/dt;BAT.px=v.x;BAT.pz=v.z;BAT.nach=Math.max(0,BAT.nach-dt);
  if(BAT.pause>0&&(BAT.pause-=dt)<=0)btWelle();
  for(const e of BAT.feinde){const g=e.g;
    if(e.tot){e.tot-=dt;g.rotation.set(Math.min(1.5,(1.4-e.tot)*3),e.yaw,0,'YXZ');g.position.y-=dt*.6;if(e.tot<=0){btRumms(e.x,rhAt(e.x,e.z)+1,e.z,0,3.5*e.s,true);scene.remove(g)}continue}
    /* Abstand halten und kreisen, aus der Ferne schießen. Der König kommt näher */
    const dx=v.x-e.x,dz=v.z-e.z,d=Math.hypot(dx,dz)||1,soll=e.boss?10:16,an=Math.atan2(dz,dx),ziel=d>soll+6?an:d<soll-4?an+Math.PI:an+e.kreis*1.4,sp=(3+.25*BAT.welle)/(e.boss?1.3:1);
    const yw=Math.atan2(-Math.sin(ziel),Math.cos(ziel));e.yaw+=clamp(wrap(yw-e.yaw),-1.6*dt,1.6*dt);if(Math.hypot(e.vx,e.vz)<sp){e.vx+=Math.cos(e.yaw)*5*dt;e.vz-=Math.sin(e.yaw)*5*dt}
    const rb=Math.exp(-1.4*dt);e.vx*=rb;e.vz*=rb;e.x=clamp(e.x+e.vx*dt,-H+5,H-5);e.z=clamp(e.z+e.vz*dt,Z0+5,Z1-5);
    if((e.cd-=dt)<=0&&d<60){e.cd=Math.max(1.4,4.2-.22*BAT.welle)*(e.boss?.6:1)+Math.random();const t=d/24,ax=v.x+pvx*t*.6,az=v.z+pvz*t*.6;btRakete(e.x,rhAt(e.x,e.z)+2.4*e.s,e.z,Math.atan2(az-e.z,ax-e.x),24,.02+d*.0012,false,(8+2*BAT.welle)*(e.boss?2:1),3)}
    /* Rammen: zwei Kreise, wer schneller kommt, schiebt */
    const rp=2*(v.g||1),rr=rp+1.5*e.s;if(d<rr){const nx=-dx/d,nz=-dz/d;e.x+=nx*(rr-d);e.z+=nz*(rr-d);const st=pvx*nx+pvz*nz-(e.vx*nx+e.vz*nz);if(st>1.5){e.hp-=w.ram*st/3;e.vx+=nx*st/e.s;e.vz+=nz*st/e.s;shake=Math.max(shake,.3);rausch(300,120,.2,.3);if(st>4)toast(BT_SPRUCH[Math.random()*BT_SPRUCH.length|0],1)}}
    if(e.hp<=0){e.tot=1.4;BAT.kills++;const s=e.boss?60:8+2*BAT.welle;BAT.schr+=s;toast((e.boss?'Der Schrottkönig ist Schrott! Lang lebe der Bagger':e.name+' ist Schrott!')+' +'+s+' Schrauben',1.8);klang(660,330,.35,.2,{typ:'square'})}
    g.position.set(e.x,rhAt(e.x,e.z),e.z);g.rotation.set(0,e.yaw,0);const u=g.userData;u.bar.quaternion.copy(g.quaternion).invert().multiply(cam.quaternion);u.vg.scale.x=Math.max(.01,e.hp/e.max);u.vg.position.x=-1.15*(1-u.vg.scale.x)}
  BAT.feinde=BAT.feinde.filter(e=>!(e.tot<0));
  if(!BAT.feinde.some(e=>e.hp>0)&&BAT.pause<=0&&BAT.welle){BAT.feinde=BAT.feinde.filter(e=>e.tot>0);if(!BAT.feinde.length){const s=15*BAT.welle;BAT.schr+=s;toast('Welle '+BAT.welle+' geschafft! '+['Feierabendbier verdient','Der Schrottplatz dankt','Sauber weggeräumt'][BAT.welle%3]+' +'+s+' Schrauben',2.8);klang(520,1040,.5,.2);BAT.hp=Math.min(BAT.max,BAT.hp+BAT.max*.25);BAT.pause=3.5}}
  for(const r of BAT.rak){r.t-=dt;r.vy-=3.2*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;r.m.position.set(r.x,r.y,r.z);r.m.rotation.set(0,Math.atan2(-r.vz,r.vx),Math.atan2(r.vy,Math.hypot(r.vx,r.vz)),'YZX');if((r.qt-=dt)<=0){r.qt=.05;puff(r.x,r.y,r.z,.5)}
    let platt=r.t<=0||r.y<rhAt(r.x,r.z)+.2;if(!platt)if(r.ich){for(const e of BAT.feinde)if(!e.tot&&Math.hypot(e.x-r.x,e.z-r.z)<2.3*e.s&&r.y<rhAt(e.x,e.z)+4.5*e.s){platt=true;break}}else if(Math.hypot(v.x-r.x,v.z-r.z)<2.4*(v.g||1)&&r.y<rhAt(v.x,v.z)+4*(v.g||1))platt=true;
    if(platt){r.t=-1;scene.remove(r.m);btRumms(r.x,r.y,r.z,r.dmg,r.rad,r.ich)}}BAT.rak=BAT.rak.filter(r=>r.t>=0);
  for(const f of BAT.fx){f.t-=dt;const q=1-f.t/f.t0;f.m.scale.setScalar(f.r*(.3+q*.9));f.m.material.opacity=.9*(1-q);if(f.t<=0)scene.remove(f.m)}BAT.fx=BAT.fx.filter(f=>f.t>0);
  const lebt=BAT.feinde.filter(e=>!e.tot).length;$('battle').innerHTML=`<b>Bagger-Battle · Welle ${BAT.welle}</b><small>${lebt?lebt+' Gegner':'Gleich geht’s weiter'} · ${BAT.schr} Schrauben${BAT.nach>0?' · lädt':''}</small><div><i style="width:${Math.max(0,BAT.hp/BAT.max*100)}%"></i></div>`;
  if(BAT.hp<=0){BAT.ko=1;BAT.hp=0;toast(['Dein Bagger ist Schrott! Der Schrottplatz ruft','Totalschaden. Die Versicherung lacht','Aus die Maus. Der Bagger braucht Urlaub'][Math.random()*3|0],3);rausch(200,60,1.2,.5);setTimeout(()=>{btEnde('Welle '+BAT.welle+' erreicht.');if(playing)$('bHaupt').click();zeigSeite('battle')},1500)}}
/* Menüseite: Werkstatt fürs Battle */
function btMalen(){BS=btStand();const w=btWert();$('btStand').textContent=`${BS.schr} Schrauben · beste Welle ${BS.best} · ${w.hp} Leben, ${w.n} ${w.n>1?'Raketen':'Rakete'} pro Schuss`;
  $('btMods').innerHTML=BT_MOD.map((m,i)=>{const s=BS.mod[i],p=BT_PREIS[s];return`<div class="row"><span><b>${m.k} <i class="btPip">${'●'.repeat(s)}${'○'.repeat(3-s)}</i></b><small>${m.t}</small></span><button data-mod="${i}" ${s>=3||BS.schr<p?'disabled':''}>${s>=3?'Voll':p+' Schrauben'}</button></div>`}).join('')}
$('btMods').onclick=e=>{const b=e.target.closest('[data-mod]');if(!b)return;const i=+b.dataset.mod,s=BS.mod[i],p=BT_PREIS[s];if(s>=3||BS.schr<p)return;BS.schr-=p;BS.mod[i]++;btSpeichern();beep([520,780],.06);btMalen()};
$('btLos').onclick=()=>{if(NET.an)return toast('Bagger-Battle gibt es erst mal nur allein');begin();setTimeout(btStart,300)};
$('bBattle').onclick=()=>{panel(null);BAT.an?btEnde('Battle beendet.'):btStart()};
