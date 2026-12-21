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
  v.root.add(g);btL1(g);BAT.mods=g}
function btStart(){if(BAT.an)return;if(NET.an)return toast('Bagger-Battle gibt es erst mal nur allein');if(!playing)return;if(fuss.an||smIch)return toast('Erst in eine Maschine steigen');if(cur!==0)go(0);BS=btStand();const w=btWert();btKarte(true);arenaAuf();
  document.documentElement.classList.add('imBattle');Object.assign(BAT,{an:true,ko:0,welle:0,hp:w.hp,max:w.hp,nach:0,schr:0,kills:0,pause:1.5,px:V[0].x,pz:V[0].z});btAnbau();$('battle').hidden=false;toast('Bagger-Battle (Beta)! E feuert Raketen, Rammen geht auch',3.5);beep([330,440,660,880],.08)}
function btEnde(t){if(!BAT.an)return;BAT.an=false;arenaZu();btKarte(false);document.documentElement.classList.remove('imBattle');for(const e of BAT.feinde)scene.remove(e.g);for(const r of BAT.rak)scene.remove(r.m);for(const f of BAT.fx)scene.remove(f.m);BAT.feinde=[];BAT.rak=[];BAT.fx=[];btAnbau();$('battle').hidden=true;
  BS.schr+=BAT.schr;BS.best=Math.max(BS.best,BAT.welle-(BAT.hp>0?1:0));btSpeichern();if(t)toast(t+(BAT.schr?' +'+BAT.schr+' Schrauben':''),4)}
function btWelle(){const n=++BAT.welle,boss=n%5===0,anz=boss?1+(n/5|0):Math.min(6,1+Math.ceil(n*.6)),v=V[0];toast(boss?'Welle '+n+': Der Schrottkönig kommt! Verneigt euch nicht':'Welle '+n+': '+anz+' Schrottbagger. '+BT_ANSAGE[Math.random()*BT_ANSAGE.length|0],3.2);klang(220,110,.6,.25,{typ:'sawtooth'});
  for(let i=0;i<anz;i++){const b=boss&&i===0;let x=0,z=0;for(let k=0;k<12;k++){const a=Math.random()*6.283,d=34+Math.random()*12;if(ARENA.an){const o={x:v.x+Math.cos(a)*(d-12),z:v.z+Math.sin(a)*(d-12)};arenaHalt(o,3);x=o.x;z=o.z;if(Math.hypot(x-v.x,z-v.z)>16)break;continue}x=clamp(v.x+Math.cos(a)*d,-H+20,H-20);z=clamp(v.z+Math.sin(a)*d,Z0+20,Z1-20);if(wlAt(x,z)<-90)break}
    const s=b?1.8:1,max=(55+14*n)*(b?4:1),g=btFeindBau(b,[0x8a3a20,0x6d5a2a,0x7a4a3a,0x5a6070][i%4]);g.scale.setScalar(s);btAdd(g);BAT.feinde.push({name:b?'Der Schrottkönig':BT_NAME[(n*3+i)%BT_NAME.length],x,z,yaw:Math.atan2(-(v.z-z),v.x-x),vx:0,vz:0,hp:max,max,s,boss:b,cd:2+Math.random()*2,g,tot:0,kreis:Math.random()<.5?1:-1})}}
function btFeuer(){if(!BAT.an||BAT.nach>0)return;const w=btWert(),v=V[0],d=new THREE.Vector3();cam.getWorldDirection(d);let a=Math.atan2(d.z,d.x);
  /* Zielhilfe: liegt ein Gegner fast in Blickrichtung, geht die Rakete zu ihm */
  let best=.22;for(const e of BAT.feinde){if(e.tot)continue;const b=Math.atan2(e.z-v.z,e.x-v.x),q=Math.abs(wrap(b-a));if(q<best&&Math.hypot(e.x-v.x,e.z-v.z)<90){best=q;a=b}}
  for(let i=0;i<w.n;i++){const da=(i-(w.n-1)/2)*.07;btRakete(v.x,rhAt(v.x,v.z)+2.6*(v.g||1),v.z,a+da,42,.04,true,w.dmg,w.rad)}BAT.nach=w.nach;rausch(1400,300,.35,.3);shake=Math.max(shake,.15)}
function btRakete(x,y,z,a,sp,auf,ich,dmg,rad){const m=new THREE.Group(),k=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.9,8).rotateZ(Math.PI/2),btMat(ich?0xeeeeee:0x553322)),s=new THREE.Mesh(new THREE.ConeGeometry(.14,.35,8).rotateZ(-Math.PI/2),btMat(ich?0xff5a1f:0xffd400));s.position.x=.6;m.add(k,s);m.position.set(x,y,z);btAdd(m);
  BAT.rak.push({m,x,y,z,vx:Math.cos(a)*sp,vy:sp*auf,vz:Math.sin(a)*sp,t:2.6,ich,dmg,rad,qt:0})}
function btFx(x,y,z,r,c,t){const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,depthWrite:false}));m.position.set(x,y,z);btAdd(m);BAT.fx.push({m,r,t,t0:t})}
function btRumms(x,y,z,dmg,rad,ich){btFx(x,y,z,rad*1.1,0xffa020,.45);btFx(x,y,z,rad*.6,0xfff2a0,.25);for(let i=0;i<5;i++)puff(x+(Math.random()-.5)*rad,y,z+(Math.random()-.5)*rad,1.5);rausch(260,70,.5,.45);const v=V[0],dv=Math.hypot(v.x-x,v.z-z);shake=Math.max(shake,clamp(1-dv/40,0,1)*.6);
  if(ich){for(const e of BAT.feinde){if(e.tot)continue;const d=Math.hypot(e.x-x,e.z-z)-e.s;if(d<rad){const sch=dmg*(1-Math.max(0,d)/rad*.6);e.hp-=sch;if(sch>e.max*.3&&e.hp>0&&!e.kipp)btKipp(e);const k=4/e.s;e.vx+=(e.x-x)/(d+1.5)*k;e.vz+=(e.z-z)/(d+1.5)*k;if(Math.random()<.35)toast(BT_SPRUCH[Math.random()*BT_SPRUCH.length|0],1)}}}
  else if(dv<rad+1){BAT.hp-=dmg*(1-dv/(rad+1)*.5);v.kx=(v.kx||0)+(v.x-x)/(dv+1)*5;v.kz=(v.kz||0)+(v.z-z)/(dv+1)*5;beep([180,120],.06,'square');if(Math.random()<.4)toast(BT_AUA[Math.random()*BT_AUA.length|0],1.2)}}
function btTakt(dt){if(!BAT.an)return;if(!playing||NET.an)return btEnde('Battle abgebrochen.');if(paused||BAT.ko)return;const v=V[0],w=btWert();
  if(cur!==0||fuss.an){if(cur!==0)go(0)}const pvx=(v.x-BAT.px)/dt,pvz=(v.z-BAT.pz)/dt;BAT.px=v.x;BAT.pz=v.z;BAT.nach=Math.max(0,BAT.nach-dt);arenaHalt(v,2*(v.g||1));
  if(BAT.pause>0&&(BAT.pause-=dt)<=0)btWelle();
  for(const e of BAT.feinde){const g=e.g;
    if(e.tot){e.tot-=dt;g.rotation.set(Math.min(1.5,(1.4-e.tot)*3),e.yaw,0,'YXZ');g.position.y-=dt*.6;if(e.tot<=0){btRumms(e.x,rhAt(e.x,e.z)+1,e.z,0,3.5*e.s,true);scene.remove(g)}continue}
    if(e.kipp>0){e.kipp-=dt;const q=e.kipp>.6?Math.min(1,(2.4-e.kipp)*4):e.kipp/.6;e.x+=e.vx*dt;e.z+=e.vz*dt;e.vx*=.95;e.vz*=.95;arenaHalt(e,1.6*e.s);g.position.set(e.x,rhAt(e.x,e.z)+q*.8*e.s,e.z);g.rotation.set(q*1.75*e.ks,e.yaw,0,'YXZ');if(e.kipp<=0){e.kipp=0;puff(e.x,rhAt(e.x,e.z),e.z,2)}continue}
    /* Abstand halten und kreisen, aus der Ferne schießen. Der König kommt näher */
    const dx=v.x-e.x,dz=v.z-e.z,d=Math.hypot(dx,dz)||1,soll=e.boss?10:16,an=Math.atan2(dz,dx),ziel=d>soll+6?an:d<soll-4?an+Math.PI:an+e.kreis*1.4,sp=(3+.25*BAT.welle)/(e.boss?1.3:1);
    const yw=Math.atan2(-Math.sin(ziel),Math.cos(ziel));e.yaw+=clamp(wrap(yw-e.yaw),-1.6*dt,1.6*dt);if(Math.hypot(e.vx,e.vz)<sp){e.vx+=Math.cos(e.yaw)*5*dt;e.vz-=Math.sin(e.yaw)*5*dt}
    const rb=Math.exp(-1.4*dt);e.vx*=rb;e.vz*=rb;e.x=clamp(e.x+e.vx*dt,-H+5,H-5);e.z=clamp(e.z+e.vz*dt,Z0+5,Z1-5);if(arenaHalt(e,1.6*e.s))e.kreis=-e.kreis;
    if((e.cd-=dt)<=0&&d<60){e.cd=Math.max(1.4,4.2-.22*BAT.welle)*(e.boss?.6:1)+Math.random();const t=d/24,ax=v.x+pvx*t*.6,az=v.z+pvz*t*.6;btRakete(e.x,rhAt(e.x,e.z)+2.4*e.s,e.z,Math.atan2(az-e.z,ax-e.x),24,.02+d*.0012,false,(8+2*BAT.welle)*(e.boss?2:1),3)}
    /* Rammen: zwei Kreise, wer schneller kommt, schiebt */
    const rp=2*(v.g||1),rr=rp+1.5*e.s;if(d<rr){const nx=-dx/d,nz=-dz/d;e.x+=nx*(rr-d);e.z+=nz*(rr-d);const st=pvx*nx+pvz*nz-(e.vx*nx+e.vz*nz);if(st>1.5){e.hp-=w.ram*st/3;if(st>5&&e.hp>0&&!e.kipp)btKipp(e);e.vx+=nx*st/e.s;e.vz+=nz*st/e.s;shake=Math.max(shake,.3);rausch(300,120,.2,.3);if(st>4)toast(BT_SPRUCH[Math.random()*BT_SPRUCH.length|0],1)}}
    if(e.hp<=0){e.tot=1.4;BAT.kills++;const s=e.boss?60:8+2*BAT.welle;BAT.schr+=s;toast((e.boss?'Der Schrottkönig ist Schrott! Lang lebe der Bagger':e.name+' ist Schrott!')+' +'+s+' Schrauben',1.8);klang(660,330,.35,.2,{typ:'square'})}
    g.position.set(e.x,rhAt(e.x,e.z),e.z);g.rotation.set(0,e.yaw,0);const u=g.userData;u.bar.quaternion.copy(g.quaternion).invert().multiply(cam.quaternion);u.vg.scale.x=Math.max(.01,e.hp/e.max);u.vg.position.x=-1.15*(1-u.vg.scale.x)}
  BAT.feinde=BAT.feinde.filter(e=>!(e.tot<0));
  if(!BAT.feinde.some(e=>e.hp>0)&&BAT.pause<=0&&BAT.welle){BAT.feinde=BAT.feinde.filter(e=>e.tot>0);if(!BAT.feinde.length){const s=15*BAT.welle;BAT.schr+=s;toast('Welle '+BAT.welle+' geschafft! '+['Feierabendbier verdient','Der Schrottplatz dankt','Sauber weggeräumt'][BAT.welle%3]+' +'+s+' Schrauben',2.8);klang(520,1040,.5,.2);BAT.hp=Math.min(BAT.max,BAT.hp+BAT.max*.25);BAT.pause=3.5}}
  for(const r of BAT.rak){r.t-=dt;r.vy-=3.2*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;r.m.position.set(r.x,r.y,r.z);r.m.rotation.set(0,Math.atan2(-r.vz,r.vx),Math.atan2(r.vy,Math.hypot(r.vx,r.vz)),'YZX');if((r.qt-=dt)<=0){r.qt=.05;puff(r.x,r.y,r.z,.5)}
    let platt=r.t<=0||r.y<rhAt(r.x,r.z)+.2||arenaTrifft(r.x,r.y,r.z);if(!platt)if(r.ich){for(const e of BAT.feinde)if(!e.tot&&Math.hypot(e.x-r.x,e.z-r.z)<2.3*e.s&&r.y<rhAt(e.x,e.z)+4.5*e.s){platt=true;break}}else if(Math.hypot(v.x-r.x,v.z-r.z)<2.4*(v.g||1)&&r.y<rhAt(v.x,v.z)+4*(v.g||1))platt=true;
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
/* ---------- Arena: Plattform hoch über der Kartenmitte ----------
   Läuft über die Brücken-Fahrbahn dk (hAt/rhAt liefern dort die Plattform). Vorher werden dk und grT gemerkt und danach zurückgelegt,
   grT=h sperrt das Graben, damit die Welt darunter heil bleibt. Der Bagger kommt hinterher an seinen alten Platz */
const ARENA={an:false,x:0,z:0,r:48,y:0,g:null,alt:null,k:null,box:[[-14,8,6,2.4,0],[14,-8,6,2.4,0],[0,22,2.4,6,0],[0,-22,2.4,6,0],[-30,-6,6,2.4,0],[30,6,6,2.4,0],[-22,-30,2.4,6,0],[22,30,2.4,6,0]],ramp:[[-28,26,1],[28,-26,-1]],heim:null};
function arenaHoehe(x,z){let y=0;for(const [rx,rz,s] of ARENA.ramp){const lx=(x-rx)*s,lz=Math.abs(z-rz);if(lz<5){if(lx>-6&&lx<6)y=Math.max(y,3.2);else if(lx>=6&&lx<14)y=Math.max(y,3.2*(14-lx)/8)}}return y}
function arenaAuf(){const v=V[0];ARENA.x=0;ARENA.z=(Z0+Z1)/2;const R=ARENA.r+4,ks=[];let top=-99;for(let z=ARENA.z-R;z<=ARENA.z+R;z+=C)for(let x=-R;x<=R;x+=C){const k=cell(x,z);if(k<0)continue;ks.push(k);top=Math.max(top,h[k])}
  ARENA.y=top+35;ARENA.k=ks;ARENA.alt=[Float32Array.from(ks,k=>dk[k]),Float32Array.from(ks,k=>grT[k]),dkN];
  for(const k of ks){const i=k%N,j=k/N|0,x=i*C-H,z=j*C+Z0;dk[k]=ARENA.y+arenaHoehe(x-ARENA.x,z-ARENA.z);grT[k]=Math.max(grT[k],h[k])}dkN=1;
  /* Bild: Boden mit Rampen, Wände mit Warnstreifen, Container als Deckung */
  const g=new THREE.Group(),S=ARENA.r+4,pg=new THREE.PlaneGeometry(2*S,2*S,96,96).rotateX(-Math.PI/2),p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,arenaHoehe(p.getX(i),p.getZ(i))+.03);pg.computeVertexNormals();
  const boden=new THREE.Mesh(pg,arenaBoden(pg));boden.receiveShadow=true;g.add(boden);const ring=new THREE.Mesh(new THREE.RingGeometry(7,7.6,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffb700}));ring.position.y=.06;g.add(ring);
  const cv=document.createElement('canvas');cv.width=64;cv.height=16;const cx=cv.getContext('2d');for(let i=0;i<8;i++){cx.fillStyle=i%2?'#1f1a15':'#ffb700';cx.beginPath();cx.moveTo(i*8,16);cx.lineTo(i*8+8,16);cx.lineTo(i*8+16,0);cx.lineTo(i*8+8,0);cx.fill()}const tx=new THREE.CanvasTexture(cv);tx.wrapS=THREE.RepeatWrapping;tx.repeat.set(12,1);
  arenaWaende(g,S,tx);
  const farben=[0xb3402a,0x2c6fb3,0x37622b,0xc98a1e];ARENA.box.forEach(([bx,bz,w,d],i)=>{const c=btKlotz(g,w,2.6,d,farben[i%4],bx,1.3,bz);for(let r=-2;r<=2;r++)btKlotz(c,w>d?.06:w+.04,2.2,w>d?d+.04:.06,0x222222,w>d?r*w/5:0,0,w>d?0:r*d/5).scale.set(1,1,1)});
  arenaUmgebung(g,S);g.position.set(ARENA.x,ARENA.y,ARENA.z);btAdd(g);ARENA.g=g;if(btUnten)btUnten.position.set(ARENA.x,ARENA.y-60,ARENA.z);ARENA.heim=[v.x,v.z,v.yaw];btSetz(v,ARENA.x-30,ARENA.z,0);ARENA.an=true}
function btSetz(v,x,z,yaw){Object.assign(v,{x,z,yaw,v:0,w:0,kx:0,kz:0});v.y=v.gy=rhAt(x,z)}
function arenaZu(){if(!ARENA.an)return;ARENA.an=false;const [d,g,n]=ARENA.alt;ARENA.k.forEach((k,i)=>{dk[k]=d[i];grT[k]=g[i]});dkN=n;scene.remove(ARENA.g);ARENA.g=null;const v=V[0];if(ARENA.heim)btSetz(v,...ARENA.heim)}
/* Wände und Container halten alles drin oder draußen */
function arenaHalt(o,r){if(!ARENA.an)return false;const m=ARENA.r-r,lx=o.x-ARENA.x,lz=o.z-ARENA.z;let hit=false;if(Math.abs(lx)>m){o.x=ARENA.x+Math.sign(lx)*m;hit=true}if(Math.abs(lz)>m){o.z=ARENA.z+Math.sign(lz)*m;hit=true}
  for(const [bx,bz,w,d] of ARENA.box){const qx=o.x-ARENA.x-bx,qz=o.z-ARENA.z-bz,ex=w/2+r-Math.abs(qx),ez=d/2+r-Math.abs(qz);if(ex>0&&ez>0){if(ex<ez)o.x+=Math.sign(qx)*ex;else o.z+=Math.sign(qz)*ez;hit=true}}return hit}
const arenaTrifft=(x,y,z)=>ARENA.an&&(Math.abs(x-ARENA.x)>ARENA.r+3.5||Math.abs(z-ARENA.z)>ARENA.r+3.5||y<ARENA.y+6&&Math.abs(x-ARENA.x)>ARENA.r+.5||y<ARENA.y+6&&Math.abs(z-ARENA.z)>ARENA.r+.5||y<ARENA.y+2.6&&ARENA.box.some(([bx,bz,w,d])=>Math.abs(x-ARENA.x-bx)<w/2&&Math.abs(z-ARENA.z-bz)<d/2));
addEventListener('pagehide',()=>{if(BAT.an)btEnde('')},{capture:true});
const BT_KIPP=['Liegt auf dem Rücken wie ein Käfer','Umgekippt! Peinlich','Räder nach oben, Würde weg','Der macht kurz Pause'];
function btKipp(e){e.kipp=2.4;e.ks=Math.random()<.5?1:-1;e.cd=Math.max(e.cd,2.6);toast((e.name||'Der')+': '+BT_KIPP[Math.random()*BT_KIPP.length|0],1.6);rausch(180,60,.5,.4)}
/* ---------- Eigene Battle-Karte ----------
   Die Kamera sieht im Battle nur Ebene 1: Arena, Battle-Bagger, Gegner, Himmel, Licht, Staub und ein Boden tief unten. Die Baustelle bleibt unsichtbar stehen.
   Gefahren wird ein schlichter Serienbagger, der eigene kommt danach samt Auswahl (S.wahl) zurück. Gespeichert wird im Battle nichts (save() fragt BAT.an) */
const btL1=o=>o.traverse(q=>q.layers.enable(1));
function btAdd(o){scene.add(o);btL1(o);return o}
let btUnten=null;
function btKarte(an){const v=V[0];
  if(an){BAT.alt={id:v.m.id,wahl:S.wahl[0]};nimm(0,MODELLE[0][0].id,true);btL1(v.root);btL1(sky);scene.traverse(q=>{if(q.isLight)q.layers.enable(1)});for(const d of dust)btL1(d.s);
    if(!btUnten){btUnten=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000).rotateX(-Math.PI/2),btMat(0x3a332c));btUnten.layers.set(1)}btUnten.position.set(0,-9999,0);scene.add(btUnten);cam.layers.set(1)}
  else{cam.layers.set(0);if(btUnten)scene.remove(btUnten);if(BAT.alt){nimm(0,BAT.alt.id,true);S.wahl[0]=BAT.alt.wahl;BAT.alt=null}}}
/* ---------- Aussehen der Arena: Schrottplatz-Stadion ----------
   Alles nur Bild, fest per Zufallszahl mit Startwert, damit die Arena immer gleich aussieht */
const arenaZufall=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0)>>>0)/4294967296;
function arenaLeinwand(n,mal){const c=document.createElement('canvas');c.width=c.height=n;mal(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}
/* Boden: festgefahrene Erde mit Reifenspuren und Ölflecken, Rampen aus Stahl (Farbe je Ecke) */
function arenaBoden(pg){const r=arenaZufall(7),t=arenaLeinwand(512,(x,n)=>{x.fillStyle='#7a6650';x.fillRect(0,0,n,n);for(let i=0;i<5000;i++){const v=r();x.fillStyle=v<.5?'rgba(40,28,18,.18)':'rgba(190,170,140,.14)';x.fillRect(r()*n,r()*n,1+r()*4,1+r()*4)}
    x.lineCap='round';for(let i=0;i<14;i++){x.strokeStyle='rgba(35,25,15,.35)';x.lineWidth=10+r()*8;x.beginPath();const a=r()*n,b=r()*n;x.moveTo(a,b);x.bezierCurveTo(r()*n,r()*n,r()*n,r()*n,r()*n,r()*n);x.stroke();x.lineWidth=2;x.setLineDash([6,8]);x.strokeStyle='rgba(20,14,8,.4)';x.stroke();x.setLineDash([])}
    for(let i=0;i<6;i++){const g=x.createRadialGradient(0,0,0,0,0,20+r()*30),q=[r()*n,r()*n];x.save();x.translate(...q);g.addColorStop(0,'rgba(15,12,10,.55)');g.addColorStop(1,'rgba(15,12,10,0)');x.fillStyle=g;x.fillRect(-60,-60,120,120);x.restore()}});
  t.repeat.set(5,5);const p=pg.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const s=p.getY(i)>.2,k=s?[.62,.66,.72]:[1,1,1];c.set(k,i*3)}pg.setAttribute('color',new THREE.BufferAttribute(c,3));
  return new THREE.MeshLambertMaterial({map:t,vertexColors:true})}
/* Wände: Betonblöcke, oben Warnstreifen, innen Banner, an den Ecken Flutlicht */
function arenaWaende(g,S,streifen){const beton=arenaLeinwand(256,(x,n)=>{x.fillStyle='#8a857c';x.fillRect(0,0,n,n);x.strokeStyle='#5d5850';x.lineWidth=4;for(let y=0;y<n;y+=64){x.beginPath();x.moveTo(0,y);x.lineTo(n,y);x.stroke();for(let q=(y/64%2)*64;q<n;q+=128){x.beginPath();x.moveTo(q,y);x.lineTo(q,y+64);x.stroke()}}const r=arenaZufall(3);for(let i=0;i<900;i++){x.fillStyle='rgba(50,45,40,.15)';x.fillRect(r()*n,r()*n,2,2)}});
  const mBeton=new THREE.MeshLambertMaterial({map:beton}),mStr=new THREE.MeshLambertMaterial({map:streifen});
  for(const [wx,wz,lang] of [[0,S,1],[0,-S,1],[S,0,0],[-S,0,0]]){const L=2*S+2,b=lang?[L,6,1.2]:[1.2,6,L];const t=mBeton.clone();t.map=beton.clone();t.map.needsUpdate=true;t.map.repeat.set(L/8,1);const m=new THREE.Mesh(new THREE.BoxGeometry(...b),t);m.position.set(wx,3,wz);m.castShadow=m.receiveShadow=true;g.add(m);
    const s=new THREE.Mesh(new THREE.BoxGeometry(lang?L:1.3,.7,lang?1.3:L),mStr);s.position.set(wx,6.3,wz);if(!lang)s.rotation.y=Math.PI/2,s.geometry=new THREE.BoxGeometry(L,.7,1.3);g.add(s)}
  /* Banner auf der Innenseite */
  const ban=arenaLeinwand(512,(x,n)=>{x.fillStyle='#1f1a15';x.fillRect(0,0,n,n);x.fillStyle='#ffb700';x.font='900 92px "Saira Extra Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('DRECKSLOCH',n/2,n*.36);x.fillStyle='#ff5a1f';x.font='900 70px "Saira Extra Condensed",Impact,sans-serif';x.fillText('ARENA',n/2,n*.68)});ban.wrapS=ban.wrapT=THREE.ClampToEdgeWrapping;
  const mBan=new THREE.MeshBasicMaterial({map:ban});for(const [bx,bz,ry] of [[0,S-.65,Math.PI],[0,-S+.65,0],[S-.65,0,-Math.PI/2],[-S+.65,0,Math.PI/2]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(9,4.5),mBan);q.position.set(bx,3.2,bz);q.rotation.y=ry;g.add(q)}
  /* Flutlicht an den Ecken */
  const mMast=btMat(0x4a4d52),mLampe=new THREE.MeshBasicMaterial({color:0xfff3c4});for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const m=new THREE.Group();btKlotz(m,.6,22,.6,0x4a4d52,0,11,0);const k=btKlotz(m,4,2.2,.6,0x2b2d30,0,22.5,0);k.rotation.y=Math.PI/4;for(let i=-1;i<=1;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.9,.7,.1),mLampe);l.position.set(i*1.2,0,-.36);k.add(l)}m.position.set(sx*(S+2),0,sz*(S+2));m.rotation.y=Math.atan2(sx,sz);g.add(m)}}
/* Draußen: Schrottplatz mit Haufen, Reifenstapeln, Autowracks und Kränen bis zum Horizont */
function arenaUmgebung(g,S){const r=arenaZufall(11),boden=new THREE.Mesh(new THREE.PlaneGeometry(900,900).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x5b4c3c}));boden.position.y=-.4;boden.receiveShadow=true;g.add(boden);
  const rost=[0x7a4a2a,0x5e3b25,0x8a5a32,0x4b4a48,0x6e6a62],mRost=rost.map(c=>btMat(c)),haufen=new THREE.ConeGeometry(1,1,6);
  for(let i=0;i<70;i++){const a=r()*6.283,d=S+14+r()*170,s=4+r()*14,m=new THREE.Mesh(haufen,mRost[i%5]);m.scale.set(s,s*(.5+r()*.5),s*(.8+r()*.4));m.rotation.y=r()*6;m.position.set(Math.cos(a)*d,m.scale.y/2-.4,Math.sin(a)*d);g.add(m)}
  const mReifen=btMat(0x1b1b1b),reifen=new THREE.TorusGeometry(.7,.3,6,12).rotateX(Math.PI/2);for(let i=0;i<24;i++){const a=r()*6.283,d=S+5+r()*20,h=2+(r()*4|0);for(let k=0;k<h;k++){const m=new THREE.Mesh(reifen,mReifen);m.position.set(Math.cos(a)*d+(r()-.5)*.2,.3+k*.6-.4,Math.sin(a)*d+(r()-.5)*.2);g.add(m)}}
  const autos=[0x9b2d20,0x2a5a8a,0x6a7a3a,0xd0c8b0,0x444];for(let i=0;i<30;i++){const a=r()*6.283,d=S+8+r()*60,c=new THREE.Group();btKlotz(c,4,1,1.8,autos[i%5],0,.5,0);btKlotz(c,2.2,.8,1.6,autos[i%5],-.3,1.3,0);c.position.set(Math.cos(a)*d,-.4+(r()<.3?1.8:0),Math.sin(a)*d);c.rotation.set(r()<.2?Math.PI:0,r()*6,(r()-.5)*.4);g.add(c)}
  for(const a of [.7,2.6,4.4]){const k=new THREE.Group(),d=S+70;btKlotz(k,1.4,40,1.4,0xd9a21c,0,20,0);btKlotz(k,34,1.2,1.2,0xd9a21c,10,40,0);btKlotz(k,3,3,3,0x3a3a3a,-6,38,0);k.position.set(Math.cos(a)*d,-.4,Math.sin(a)*d);k.rotation.y=r()*6;g.add(k)}}
