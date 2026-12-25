/* ---------- Tannen ----------
   Wiese, Sumpftal, Schneepass, Steinbruch und Erztal: schwere Maschinen fahren sie um, das Bike knallt dagegen. Nichts davon wird gespeichert, eine Tanne steht nur, wo noch Gras waechst.
   Tiefer Wald: dicke Staemme (dick), da hilft nur der Holzfaeller. Alle paar Meter steht ein Riese (riese), der gibt doppelt so viele Staemme. Gefaellte stehen in W.weg, deshalb muss die Reihenfolge immer gleich bleiben */
const WN=isTouch?320:760,WR=84,WZ=80,wald=[];let waldK=null;
const waQ=new THREE.Quaternion(),waV=new THREE.Vector3(),waM=new THREE.Matrix4();
const stumpf=new THREE.InstancedMesh(new THREE.CylinderGeometry(.27,.36,.5,9),new THREE.MeshStandardMaterial({color:0x8a5c38,roughness:1}),WR*WZ);stumpf.castShadow=stumpf.receiveShadow=true;stumpf.frustumCulled=false;stumpf.count=0;scene.add(stumpf);
function stell(i){const t=wald[i]; // st: 0 steht, 1 faellt oder liegt, 2 weg, 3 im Saegekopf
  if(t.st===2)O.scale.setScalar(0);
  else if(t.st===3){O.position.set(.42,-1.45,0);O.rotation.set(0,t.r,0);const q=clamp(1-t.zug,0,1);O.scale.set(t.s*(.35+.65*q),t.s*q,t.s*(.35+.65*q));O.updateMatrix();waM.copy(kf.matrixWorld).multiply(O.matrix);O.rotation.set(0,0,0);return waldK.ort(i,waM)}
  else{O.position.set(t.x,t.y,t.z);O.quaternion.setFromAxisAngle(waV.set(t.st?t.dz:1,0,t.st?-t.dx:0),t.w).multiply(waQ.setFromAxisAngle(UP,t.r));O.scale.setScalar(t.s*(t.st===1?clamp(t.t,0,1):1))}
  O.updateMatrix();O.rotation.set(0,0,0);waldK.ort(i,O.matrix)}
function stuempfe(){let n=0;O.rotation.set(0,0,0);for(const t of wald)if(t.stumpf){O.position.set(t.x,hAt(t.x,t.z)+.12,t.z);O.scale.setScalar(t.s);O.updateMatrix();stumpf.setMatrixAt(n++,O.matrix)}stumpf.count=n;stumpf.instanceMatrix.needsUpdate=true}
function dressWald(){if(waldK)waldK.weg();waldK=null;wald.length=0;const tief=map===5,R9=map===9,UW=54*55,n=tief?WR*WZ:R9?UW+2600:map===2?0:WN,weg=new Set(tief||R9?W.weg||[]:[]),fern=(p,x,z)=>Math.max(Math.abs(x-p.x),Math.abs(z-p.z));
  for(let i=0;i<n;i++){let x,z,s;const dick=tief||R9&&i<UW; // im Riesenland kommen erst die dicken Urwaldbäume, dann alle anderen
    if(R9){if(dick){x=-H+6+(i%54+.5)*4+(hash(i,51)-.5)*2.4;z=18+(i/54|0)*4.7+(hash(i,62)-.5)*2.6;s=hash(i,99.5)<.006?1.8+hash(i,73)*.4:.72+hash(i,73)*.45}else{x=(hash(i,60)*2-1)*(H-5);z=Z0+72+hash(i,71)*(2*H-78);s=.6+hash(i,73)*.75}}
    else if(tief){x=-H+3+(i%WR+.5)*((2*H-6)/WR)+(hash(i,51)-.5)*2.6;z=-9+(i/WR|0)*4.5+(hash(i,62)-.5)*2.4;s=hash(i,99.5)<.005?1.8+hash(i,73)*.4:.72+hash(i,73)*.42}
    else{x=(hash(i,51+map)*2-1)*(H-5);z=-14+hash(i,62+map)*(Z1+8);s=.6+hash(i,73)*.75}
    const k=cell(x,z),t={x,z,k,y:k<0?0:hAt(x,z)-.15,s,r:hash(i,84)*6,w:0,dw:0,t:5,st:0,dick,schnee:map===4,riese:dick&&s>1.5,zug:0};wald.push(t);
    if(projFrei(x,z)||map===10&&(platzBei(x,z,4)||bpAuf0(x,z,2)||strasseBei(x,z,4.5)||typeof SB_HAUS!=='undefined'&&SB_HAUS.some(q=>Math.abs(x-q[0])<7.5&&Math.abs(z-q[1])<7)||inStadt(x,z)&&hash(i,41)<.7))t.st=2;else if(R9&&(rlWald(x,z)!==2)===dick||R9&&(hofD(x,z)<6||Math.abs(z+28)<9||h0[k]>31||POSTEN.some(p=>Math.abs(x-p.x)<p.l+3&&Math.abs(z-p.z)<p.b+3)||SAEGE&&Math.abs(x-SAEGE.x)<17&&Math.abs(z-SAEGE.z)<14))t.st=2;else if(dick){t.stumpf=weg.has(i);if(t.stumpf||k<0||h[k]<h0[k]-.5||wl[k]>-50||bio[k]===1||pfad[k]||ea[k]||fern(PORTAL,x,z)<12||fern(ZONE,x,z)<8||HARTE.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+2)||fern(GRAB,x,z)<13||Math.abs(x-LAGER.x)<18&&Math.abs(z-LAGER.z)<12||Math.hypot(x-60,z-122)<20||x<-20&&z<-8||noise(x*.09+12,z*.09)>.74)t.st=2}
    else if((R9?rlWald(x,z)!==1&&(hash(i,33)<.62||noise(x*.045+8,z*.045)<.42):noise(x*.045+8,z*.045)<.42)||k<0||(map===4?bio[k]||pfad[k]||Math.abs(hAt(x+1,z)-hAt(x-1,z))+Math.abs(hAt(x,z+1)-hAt(x,z-1))>1.7||h[k]-loose[k]<h0[k]-.5:wild[k]<.45)||map!==7&&map!==8&&(pfad[k]||HARTE.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+2.5)||mxBahn&&mxNah({x,z})<8||GRAB&&fern(GRAB,x,z)<14||Math.abs(x-LAGER.x)<18&&Math.abs(z-LAGER.z)<12)||h[k]<wl[k]+.35||bio[k]===1||z>Z1-6||Math.abs(x)<16&&hash(i,95)<.6||fern(PORTAL,x,z)<13||fern(ZONE,x,z)<9||V.some(v=>Math.hypot(v.x-x,v.z-z)<6))t.st=2}
  if(!tief){const g=new Map();for(const t of wald){if(t.st===2||t.dick)continue;let ok=true;const gx=Math.floor(t.x/5),gz=Math.floor(t.z/5);
      for(let a=-1;a<=1&&ok;a++)for(let b=-1;b<=1&&ok;b++)for(const q of g.get((gx+a)+','+(gz+b))||[])if(Math.hypot(q.x-t.x,q.z-t.z)<3.4*(q.s+t.s)*.9+.6)ok=false;
      if(ok){const key=gx+','+gz;if(!g.has(key))g.set(key,[]);g.get(key).push(t)}else t.st=2}} // Bäume stehen nicht ineinander
  if(!n)return stuempfe();
  waldK=new BaumK([map===4?BAUM_ARTS:BAUM_ART],wald,{weite:16,schatten:true,hoch:12});wald.forEach((t,i)=>{stell(i);waldK.farbe(i,tmp.setRGB((t.dick?.62:.68)+hash(i,77)*.62,0,0).setRGB(tmp.r*(.92+hash(i,78)*.2),tmp.r*(.96+hash(i,78)*.1),tmp.r*(.88+hash(i,79)*.28)))});stuempfe()}
function faell(i,dx,dz2){const t=wald[i],l=Math.hypot(dx,dz2)||1;t.st=1;t.dx=dx/l;t.dz=dz2/l;t.dw=.5;wurzel(t);if(t.dick){merkWeg(i)}
  for(let n=0;n<6;n++)clump(t.x+Math.random()-.5,t.y+.4,t.z+Math.random()-.5,t.dx*2+Math.random()*2-1,2+Math.random()*2,t.dz*2+Math.random()*2-1,0,.08+Math.random()*.1,0,0,0,true);beep([140,95,60],.06,'sawtooth',.14)}
const wurzel=t=>{for(const [a,b] of KER){const k=t.k+a+b*N;wild[k]=0;tint[k]=1;wake(k)}};
const merkWeg=i=>{W.weg=W.weg||[];if(!W.weg.includes(i)){W.weg.push(i);changed=true}};
/* Der Holzfaeller ist durch: Stumpf bleibt, Baum ist weg */
function baumWeg(i,netz){const t=wald[i];if(!t||t.st===2)return;t.st=2;t.stumpf=true;wurzel(t);if(t.dick)merkWeg(i);stell(i);stuempfe();if(!netz&&NET.an)netzSag({t:'baum',i})}
/* Stehende Bäume prüfen nur Maschinen, die sich seit dem letzten Bild bewegt haben, und den Boden reihum alle vier Bilder. Im Wald stehen tausende */
let waldNr=0;const waldV=[];
function baeume(dt){if(!waldK)return;waldNr=(waldNr+1)%4;waldV.length=0;for(const v of V){if(v===V[cur]||v.wx!==v.x||v.wz!==v.z||Math.abs(v.v)+Math.abs(v.w)>.01)waldV.push(v);v.wx=v.x;v.wz=v.z}for(let i=0;i<wald.length;i++){const t=wald[i];if(t.st===2||t.st===3)continue;
    if(t.st===0){if(i%4===waldNr&&(!t.dick&&!t.schnee&&wild[t.k]<.05||h[t.k]<t.y-.35)){faell(i,hash(i,1)-.5,hash(i,2)-.5);continue}
      if(!t.dick&&ex.tip&&Math.hypot(ex.tip[0]-t.x,ex.tip[2]-t.z)<1){faell(i,t.x-ex.x,t.z-ex.z);continue}
      for(const v of waldV){const dx=t.x-v.x,dz2=t.z-v.z;if(Math.abs(dx)>4||Math.abs(dz2)>4||v.hoch>4)continue;const d=Math.hypot(dx,dz2)||1;
        if(v===bi){if(d<.8&&v.y<t.y+3){v.x=t.x-dx/d*.85;v.z=t.z-dz2/d*.85;if(Math.abs(v.v)>6&&!(v.dead>0)){v.dead=1;shake=1;if(V[cur]===v&&playing)toast('Baum!')}v.v*=-.25}continue}
        if(t.dick){const m=v.rad*.62+.35;if(d<m&&netzMein(v)){v.x=t.x-dx/d*m;v.z=t.z-dz2/d*m;if(Math.abs(v.v)>1.5&&V[cur]===v){shake=Math.max(shake,.6);crunch=.5;if(!W.faell&&tt<=0)toast('Zu dick! Da muss der Holzfäller ran',2.2)}v.v*=.4}continue}
        if(d<v.rad*.85&&Math.abs(v.v)+Math.abs(v.w)>.25){const [fx,fz]=fwd(v.yaw),g=Math.sign(v.v)||1;v.v*=.55;v.fp=(v.fp||0)+.35*g;if(V[cur]===v)shake=Math.max(shake,.7);faell(i,fx*g+dx/d*.5,fz*g+dz2/d*.5);if(playing&&V[cur]===v)earn(15,'Baum fällt!');break}}}
    else{const was=t.w;t.dw+=(.3+Math.sin(t.w)*3.2)*dt;t.w=Math.min(1.5,t.w+t.dw*dt);
      if(t.w>=1.5){if(was<1.5){for(let n=1;n<7;n++)puff(t.x+t.dx*n*1.4*t.s,t.y+.5,t.z+t.dz*n*1.4*t.s,1.6);shake=Math.max(shake,.4);crunch=Math.max(crunch,.5)}t.t-=dt;if(t.t<=0)t.st=2}stell(i)}}}
