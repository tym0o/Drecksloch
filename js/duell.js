/* ---------- Schubs-Duell: der kleine Anfang vom Bagger-Battle ----------
   Ring vor der eigenen Maschine, ein Gegner (der Rüpel) mit einfacher KI. Wer den anderen in 60 Sekunden aus dem Ring schiebt, gewinnt.
   Nur Schubsen, keine Waffen. Läuft neben der normalen Welt, ändert kein Gelände und speichert nichts. Nur allein, nicht im Mehrspieler */
const DU={an:false,t:0,x:0,z:0,r:11,g:null,ring:null,n:null,px:0,pz:0,tr:0,sieg:0};
const DU_RUMMS=['Rumms!','Volltreffer!','Das gibt ’ne Beule','Der hat gesessen','Schepper!'];
function duellBau(){const g=new THREE.Group(),m=c=>new THREE.MeshLambertMaterial({color:c}),k=(w,h,d,c,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m(c));b.position.set(x,y,z);b.castShadow=true;g.add(b);return b};
  k(2.6,.7,1.9,0x2b2b2b,0,.35,0);k(2,1,1.6,0xc8341e,-.1,1.2,0);k(.9,.9,1.2,0x30363a,-.5,2.1,0);k(.25,1.1,2.4,0x9aa0a6,1.5,.65,0);k(.5,.12,.5,0xffd400,-.5,2.62,0);return g}
function duellStart(){if(DU.an)return duellEnde('');if(NET.an)return toast('Das Duell gibt es erst mal nur allein');if(fuss.an||smIch)return toast('Erst in eine Maschine steigen');
  const v=V[cur],bx=v.x-cam.position.x,bz=v.z-cam.position.z,bl=Math.hypot(bx,bz)||1,fx=bx/bl,fz=bz/bl,a=Math.atan2(-fz,fx);/* nach vorn heißt: wohin du guckst */DU.x=v.x+fx*7;DU.z=v.z+fz*7;
  DU.ring=new THREE.Mesh(new THREE.RingGeometry(DU.r-.35,DU.r,64),new THREE.MeshBasicMaterial({color:0xff5a1f,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false}));DU.ring.rotation.x=-Math.PI/2;DU.ring.position.set(DU.x,rhAt(DU.x,DU.z)+.25,DU.z);scene.add(DU.ring);
  DU.g=duellBau();scene.add(DU.g);DU.n={x:DU.x+fx*3,z:DU.z+fz*3,yaw:a+Math.PI,vx:0,vz:0,kipp:0,ruhe:1.5};
  Object.assign(DU,{an:true,t:60,px:v.x,pz:v.z,tr:0,sieg:0});$('duell').hidden=false;toast('Schubs-Duell! Schieb den Rüpel aus dem Ring',3.5);beep([440,660,880],.08)}
function duellEnde(t,lohn){if(!DU.an)return;DU.an=false;scene.remove(DU.g);scene.remove(DU.ring);DU.g=DU.ring=null;$('duell').hidden=true;if(lohn)earn(lohn,t);else if(t)toast(t,3)}
function duellTakt(dt){if(!DU.an)return;if(!playing||NET.an||fuss.an||smIch)return duellEnde('Duell abgebrochen');if(paused)return;
  const v=V[cur],n=DU.n,vx=(v.x-DU.px)/dt,vz=(v.z-DU.pz)/dt;DU.px=v.x;DU.pz=v.z;DU.t-=dt;DU.tr=Math.max(0,DU.tr-dt);
  /* Rüpel: dreht sich zu dir und gibt Gas. Umgekippt liegt er kurz und steht dann wieder auf */
  if(n.kipp>0){n.kipp-=dt;if(n.kipp<=0){n.ruhe=1;toast('Der Rüpel rappelt sich auf')}}else if(n.ruhe>0)n.ruhe-=dt;else{const soll=Math.atan2(-(v.z-n.z),v.x-n.x),d=wrap(soll-n.yaw);n.yaw+=clamp(d,-1.3*dt,1.3*dt);const sp=Math.hypot(n.vx,n.vz);if(sp<4.2&&Math.abs(d)<.9){n.vx+=Math.cos(n.yaw)*5*dt;n.vz-=Math.sin(n.yaw)*5*dt}}
  const rb=Math.exp(-1.6*dt);n.vx*=rb;n.vz*=rb;n.x+=n.vx*dt;n.z+=n.vz*dt;
  /* Zusammenstoß: zwei Kreise. Wer schneller kommt, schiebt */
  const rp=1.9*(v.g||1),dx=n.x-v.x,dz=n.z-v.z,d=Math.hypot(dx,dz)||1;if(d<rp+1.6&&n.kipp<=0){const nx=dx/d,nz=dz/d,ueber=rp+1.6-d;n.x+=nx*ueber;n.z+=nz*ueber;
    const ich=vx*nx+vz*nz,er=n.vx*nx+n.vz*nz,stoss=ich-er;if(stoss>0){n.vx+=nx*stoss*1.15/Math.max(.6,(v.g||1)*.8);n.vz+=nz*stoss*1.15/Math.max(.6,(v.g||1)*.8);v.kx=(v.kx||0)-nx*Math.max(0,er)*.9;v.kz=(v.kz||0)-nz*Math.max(0,er)*.9;
      if(stoss>2.5&&DU.tr<=0){DU.tr=1;shake=Math.max(shake||0,.4);rausch(300,120,.25,.35);toast(DU_RUMMS[Math.random()*DU_RUMMS.length|0],1.2)}if(stoss>6.5){n.kipp=2.2;toast('Umgekippt! Der Rüpel liegt auf der Seite',2)}}
    else{v.kx=(v.kx||0)-nx*Math.max(0,er)*.9;v.kz=(v.kz||0)-nz*Math.max(0,er)*.9}}
  const g=DU.g,lie=n.kipp>0?Math.min(1,(2.2-n.kipp)*4,n.kipp*4):0;g.position.set(n.x,rhAt(n.x,n.z),n.z);g.rotation.set(lie*1.45,n.yaw,0,'YXZ');
  const ich=Math.hypot(v.x-DU.x,v.z-DU.z),er=Math.hypot(n.x-DU.x,n.z-DU.z);$('duell').innerHTML=`<b>Schubs-Duell ${Math.ceil(DU.t)} s</b><small>Schieb den Rüpel aus dem Ring</small>`;
  if(er>DU.r+1)return duellEnde('Raus mit ihm! Gewonnen',400);if(ich>DU.r+2)return duellEnde('Du bist draußen. Der Rüpel gewinnt');if(DU.t<=0)return duellEnde('Zeit um. Unentschieden, der Rüpel grinst')}
$('bDuell').onclick=()=>{panel(null);duellStart()};
