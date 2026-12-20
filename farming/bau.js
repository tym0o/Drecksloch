/* ---------- Drecksloch-Farming: Bausteine ----------
   Dieselben Werkzeuge, aus denen auch die Bagger im Hauptspiel gebaut sind (maschinen.js, modelle.js, buendel.js, partikel.js).
   Die Dateien selbst stellen beim Laden gleich alle Baumaschinen hin, darum stehen hier nur die Bausteine als Kopie */
const fwd=a=>[Math.cos(a),-Math.sin(a)],BEWEGT=new Set();
const pistons=[],v1=new THREE.Vector3(),v2=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
const spiegel=(p,x,y,z)=>{cyl(.02,.45,M.dk,p,x,y-.15,z,'y',6);box(.06,.36,.22,M.dk,p,x,y+.16,z)};
const griff=(p,x0,x1,y,z)=>{for(const x of [x0,x1])cyl(.025,.5,M.dk,p,x,y-.25,z,'y',6);cyl(.025,Math.abs(x1-x0),M.dk,p,(x0+x1)/2,y,z,'x',6)};
const schlauch=(p,l,r=.035)=>p.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(a=>new THREE.Vector3(...a))),18,r,6),M.dk));
function stollen(g,r,b){const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.17,.1,b),M.dk,18);for(let i=0;i<18;i++){const a=i/18*6.283;O.position.set(Math.cos(a)*r*.98,Math.sin(a)*r*.98,0);O.rotation.set(0,0,a+1.57);O.scale.setScalar(1);O.updateMatrix();im.setMatrixAt(i,O.matrix)}O.rotation.set(0,0,0);g.add(im);for(let i=0;i<6;i++){const a=i*1.047;cyl(.035,b+.1,M.st,g,Math.cos(a)*r*.34,Math.sin(a)*r*.34,0,'z',6)}}
const schilder=[];
function schrift(p,t,w,hh,x,y,z,ry=0,fg='#1f1a15',bg='',rz=0){const c=document.createElement('canvas');c.height=96;c.width=Math.round(96*w/hh);const g=c.getContext('2d'),tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
  let rand=0;const malen=n=>{if(n!==undefined)rand=n;g.clearRect(0,0,c.width,96);if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,96)}g.fillStyle=fg;g.font='900 88px "Saira Extra Condensed",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';if(rand&&!bg){g.lineWidth=13;g.lineJoin='round';g.strokeStyle=tmp.set(fg).getHSL({}).l>.4?'#1b1a19':'#f4f0e6';g.strokeText(t,c.width/2,52,c.width-22)}g.fillText(t,c.width/2,52,c.width-14);tx.needsUpdate=true};malen();schilder.push(malen);
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w,hh,12,1),new THREE.MeshStandardMaterial({map:tx,transparent:!bg,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));o.schild=[w,hh];o.malen=malen;o.neu=(x,f)=>{t=x;fg=f||fg;malen()};o.position.set(x,y,z);o.rotation.set(0,ry,rz);p.add(o);return o}
const beide=(p,t,w,hh,x,y,z,fg,bg,rz=0)=>{schrift(p,t,w,hh,x,y,z,0,fg,bg,rz);schrift(p,t,w,hh,x,y,-z,Math.PI,fg,bg,-rz)};
/* Schilder auf ihre Fläche setzen: Strahlen von vorn messen, wie weit das Blech rausschaut, dann knapp davor. Auf runden Hecks biegt sich das Schild mit */
const schR=new THREE.Raycaster(),schP=new THREE.Vector3(),schN=new THREE.Vector3(),schK=new THREE.Vector3();
function schilderRaus(w){w.updateMatrixWorld(true);const alle=[];w.traverseVisible(o=>{if(o.schild&&!o.sitzt)alle.push(o)});const ziele=new Map();
  for(const o of alle){o.sitzt=true;o.castShadow=false;let t=o.parent;while(t!==w&&t.parent&&!BEWEGT.has(t))t=t.parent;
    if(!ziele.has(t)){const l=[],rein=g=>{for(const c of g.children){if(!c.visible||c!==t&&BEWEGT.has(c))continue;if(c.isMesh&&!c.schild&&!c.isInstancedMesh)l.push(c);rein(c)}};rein(t);ziele.set(t,l)}
    const l=ziele.get(t),s=o.getWorldScale(schK).x,[b,hh]=o.schild,h=[];schN.set(0,0,1).transformDirection(o.matrixWorld);
    for(let i=0;i<=12;i++){let m=-1;for(const q of [-.36,0,.36]){schP.set((i/12-.5)*b*.94,q*hh,.3).applyMatrix4(o.matrixWorld);schR.set(schP,schK.copy(schN).negate());schR.far=.75*s;for(const e of schR.intersectObjects(l,false)){const d=.3-e.distance/s;if(d<.17){m=Math.max(m,d);break}}}h.push(m)}
    const da=h.filter(q=>q>-1);o.treffer=da.length;if(!da.length)continue;const rand=Math.max(h[0],h[12],-.45),bauch=Math.max(0,h[6]-rand),k=bauch>.03&&h[3]<h[6]&&h[9]<h[6]?bauch/(b*b*.22):0;
    let a=-1;h.forEach((q,i)=>{if(q>-1)a=Math.max(a,q+k*((i/12-.5)*b*.94)**2)});if(k){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-k*p.getX(i)**2);o.geometry.computeVertexNormals()}
    o.translateZ(a+.012);o.raus=a;o.updateMatrixWorld(true)}}
if(document.fonts)document.fonts.load('900 88px "Saira Extra Condensed"').then(()=>{for(const m of schilder)m()}).catch(()=>{});
const AN={rot:mat(0xd8291b),gruen:mat(0x35e07a,{emissive:0x1fae50,emissiveIntensity:.8}),licht:mat(0xfff6d8,{emissive:0xffe9a8,emissiveIntensity:.5}),grau:mat(0x565b60,{roughness:.55}),schwarz:mat(0x1b1a19,{roughness:.6}),horn:mat(0xb48a58)};
const stab=(p,a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=new THREE.Mesh(new THREE.CapsuleGeometry(r,A.distanceTo(B),4,8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(UP,B.sub(A).normalize());p.add(o)};
function kabine(p,c,x,y,z,l,hh,w,o={}){const s=o.schraeg||0,u=hh*(o.sockel??.36),d=hh-u;
  box(l,u,w,c,p,x,y+u/2,z);if(!o.offen)ext([[-l/2+.04,0],[l/2-.04,0],[l/2-s-.04,d],[-l/2+.04,d]],w-.08,M.gl,p,x,y+u,z,.01);
  for(const q of [-1,1]){const zz=z+q*(w/2-.05);ext([[-l/2,0],[-l/2+.11,0],[-l/2+.11,d],[-l/2,d]],.1,o.holm||c,p,x,y+u,zz,.01);ext([[l/2-.11,0],[l/2,0],[l/2-s,d],[l/2-s-.11,d]],.1,o.holm||c,p,x,y+u,zz,.01);if(l>1.5&&!o.offen)box(.07,d,.06,o.holm||c,p,x-l*.08,y+u+d/2,z+q*(w/2-.02))}
  box(l-s+.2,.12,w+.14,o.dach||c,p,x-s/2,y+hh+.04,z)}
function heck(p,c,x,y,r,hh,sx=1){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,hh,28,1,false,Math.PI,Math.PI),c);o.scale.x=sx;o.position.set(x,y+hh/2,0);p.add(o);return o}
function gelaender(p,x0,x1,y,z,c=M.st){for(let i=0;i<=3;i++)cyl(.03,.6,c,p,lerp(x0,x1,i/3),y+.3,z,'y',8);for(const q of [.32,.6])cyl(.03,Math.abs(x1-x0),c,p,(x0+x1)/2,y+q,z,'x',8)}
const auspuff=(p,x,y,z,l,m=M.dk,r=.08)=>{cyl(r,l,m,p,x,y+l/2,z,'y',12);cyl(r*1.05,.22,m,p,x-.06,y+l+.05,z,'y',12).rotation.z=.7};
const lamellen=(p,x,y,z,n,w,ab=.14)=>{for(let i=0;i<n;i++)box(w,.06,.05,M.dk,p,x,y+i*ab,z)};
const strahler=(p,x,y,z)=>{box(.12,.17,.24,M.dk,p,x,y,z);box(.04,.12,.18,AN.licht,p,x+.07,y,z)};
const bM=new THREE.Matrix4(),bM2=new THREE.Matrix4(),bN=new THREE.Matrix3();
function buendeln(w){w.updateMatrixWorld(true);const weg=[],neu=[];
  const gruppe=g=>{const T=new Map();bM.copy(g.matrixWorld).invert();const inv=bM.clone();
    const rein=o=>{for(const c of [...o.children]){if(!c.visible||c.userData.einzeln||c.isInstancedMesh||c.isSprite)continue;if(BEWEGT.has(c)){gruppe(c);continue}
        if(c.isMesh||c.isLineSegments){if(!T.has(c.material))T.set(c.material,[]);T.get(c.material).push([c,inv.clone().multiply(c.matrixWorld)]);weg.push([o,c])}rein(c)}};rein(g);
    for(const [mat,l] of T){const li=l[0][0].isLineSegments,gs=l.map(([c])=>c.geometry.index?c.geometry.toNonIndexed():c.geometry);let n=0;for(const q of gs)n+=q.attributes.position.count;
      const ps=new Float32Array(n*3),no=li?null:new Float32Array(n*3),uv=li?null:new Float32Array(n*2);let a=0;
      gs.forEach((q,i)=>{const p=q.attributes.position,m=l[i][1];for(let k=0;k<p.count;k++){v1.fromBufferAttribute(p,k).applyMatrix4(m).toArray(ps,(a+k)*3)}
        if(!li){bN.getNormalMatrix(m);const s=q.attributes.normal;for(let k=0;k<p.count;k++)v1.fromBufferAttribute(s,k).applyMatrix3(bN).normalize().toArray(no,(a+k)*3);if(q.attributes.uv)uv.set(q.attributes.uv.array,a*2)}a+=p.count});
      const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.BufferAttribute(ps,3));if(!li){G2.setAttribute('normal',new THREE.BufferAttribute(no,3));G2.setAttribute('uv',new THREE.BufferAttribute(uv,2))}
      const o=li?new THREE.LineSegments(G2,mat):new THREE.Mesh(G2,mat);o.castShadow=!li&&l[0][0].castShadow;o.receiveShadow=!li&&l[0][0].receiveShadow;o.von=g;g.add(o);neu.push(o)}};
  gruppe(w);for(const [p,c] of weg)p.remove(c);w.updateMatrixWorld(true);return{weg,neu}}
function entbuendeln(b){for(const o of b.neu){o.parent.remove(o);o.geometry.dispose()}for(let i=b.weg.length-1;i>=0;i--)b.weg[i][0].add(b.weg[i][1])}
/* Feste Sachen wie der Bauhof: buendeln und nie wieder anfassen */
const fest=g=>{buendeln(g);g.updateMatrixWorld(true);g.traverse(o=>{o.matrixAutoUpdate=false})};
const dt64=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const eur=n=>Math.round(n).toLocaleString('de-DE')+' €';let tt=0;
let umleit=null; // Gastgeber erledigt etwas für einen Gast: Dann gehen die Meldungen an den
const toast=(t,s=1.7)=>{if(umleit)return umleit(t);$('toast').textContent=t;$('toast').classList.add('on');tt=s};

/* ---- Eigene Bausteine fürs DLC ---- */
const GLAS=new THREE.MeshStandardMaterial({color:0x9cc3d0,transparent:true,opacity:.24,roughness:.06,metalness:.35,envMapIntensity:1.4,depthWrite:false});
const bew=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);BEWEGT.add(g);p.add(g);return g}; // bewegliche Gruppe, wird nicht mit dem Rest verschmolzen
const klotz=(p,w,hh,d,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),m);o.position.set(x,y,z);o.rotation.y=ry;p.add(o);return o};
const bogen=(r0,r1,a0,a1,n=12)=>{const l=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);l.push([Math.cos(a)*r1,Math.sin(a)*r1])}for(let i=n;i>=0;i--){const a=lerp(a0,a1,i/n);l.push([Math.cos(a)*r0,Math.sin(a)*r0])}return l};
/* Mehrere Geometrien zu einer, jede mit Matrix */
function schmelz(l){const p=[],n=[],a=new THREE.Vector3(),nm=new THREE.Matrix3();for(const [g0,m] of l){const g=g0.index?g0.toNonIndexed():g0,P0=g.attributes.position,N0=g.attributes.normal;nm.getNormalMatrix(m);for(let i=0;i<P0.count;i++){a.fromBufferAttribute(P0,i).applyMatrix4(m);p.push(a.x,a.y,a.z);a.fromBufferAttribute(N0,i).applyMatrix3(nm).normalize();n.push(a.x,a.y,a.z)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));return g}
/* Ackerreifen: runde Flanke, schräge Stollen im Pfeil, tiefe Felge mit Schrauben. Liefert die Gruppe, die sich dreht */
const REIFEN=new Map(),gummi=mat(0x242220,{roughness:.95,envMapIntensity:.35});
function reifenGeo(r,b,glatt){const k=[r,b,glatt].join();if(REIFEN.has(k))return REIFEN.get(k);const f=r*.56,pr=[[f,-b*.4],[f+.02,-b*.48],[r*.8,-b*.5],[r*.93,-b*.44],[r*.955,-b*.2],[r*.96,0],[r*.955,b*.2],[r*.93,b*.44],[r*.8,b*.5],[f+.02,b*.48],[f,b*.4]].map(q=>new THREE.Vector2(...q)),
  l=[[new THREE.LatheGeometry(pr,26).rotateX(Math.PI/2),new THREE.Matrix4()]],n=glatt?0:Math.round(r*18+4);for(let i=0;i<n;i++)for(const s of [-1,1]){const a=(i+(s>0?.5:0))/n*6.2832;O.position.set(Math.cos(a)*r*.955,Math.sin(a)*r*.955,s*b*.235);O.rotation.order='ZYX';O.rotation.set(0,s*.72,a-1.5708);O.scale.setScalar(1);O.updateMatrix();l.push([new THREE.BoxGeometry(r*.075,r*.1,b*.62),O.matrix.clone()])}
  O.rotation.order='XYZ';O.rotation.set(0,0,0);const g=schmelz(l);REIFEN.set(k,g);return g}
function reifen(p,x,y,z,r,b,c,o={}){const g=bew(p,x,y,z),t=new THREE.Mesh(reifenGeo(r,b,o.glatt),gummi);g.add(t);const s=Math.sign(z)||1,f=r*.57,schale=new THREE.Mesh(new THREE.LatheGeometry([[f,b*.42],[f*.93,b*.4],[f*.86,b*.16],[f*.5,b*.1],[f*.42,b*.2],[.001,b*.2]].map(q=>new THREE.Vector2(...q)),22).rotateX(Math.PI/2),o.ds||(o.ds=c.ds||(c.ds=(()=>{const m=c.clone();m.side=THREE.DoubleSide;m.onBeforeCompile=dreckig;return m})())));
  if(s<0)schale.rotation.y=Math.PI;g.add(schale);const in2=schale.clone();in2.rotation.y+=Math.PI;g.add(in2);for(let i=0;i<8;i++){const a=i*.7854;cyl(r*.028,.05,M.ch,g,Math.cos(a)*f*.34,Math.sin(a)*f*.34,s*b*.21,'z',6)}cyl(f*.22,b*.16,M.st,g,0,0,s*b*.2,'z',14);g.r=r;return g}
/* Gelenkwelle, Blinker, Warntafel, Nummernschild */
const warn=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#f4f0e8';g.fillRect(0,0,64,64);g.fillStyle='#d8291b';for(let i=-4;i<5;i++){g.beginPath();g.moveTo(i*32,64);g.lineTo(i*32+16,64);g.lineTo(i*32+80,0);g.lineTo(i*32+64,0);g.fill()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.5})})();
const warntafel=(p,x,y,z,ry=-Math.PI/2)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(.42,.42,.03),warn);o.position.set(x,y,z);o.rotation.y=ry;p.add(o)};
const RLICHT=new THREE.MeshStandardMaterial({color:0xa81c10,emissive:0xff2a10,emissiveIntensity:.25,roughness:.3}),BLINK=mat(0xff8c1a,{emissive:0xff7a00,emissiveIntensity:.35}),WLICHT=new THREE.MeshStandardMaterial({color:0xfff6dc,emissive:0xffe9b0,emissiveIntensity:.35,roughness:.2});
const lichtHinten=(p,x,y,z)=>{for(const s of [-1,1]){klotz(p,.06,.16,.4,M.dk,x,y,s*z);klotz(p,.04,.11,.2,RLICHT,x-.03,y,s*(z-.08));klotz(p,.04,.11,.1,BLINK,x-.03,y,s*(z+.1))}};

/* ---- Partikel: Staub (Sprites) und Körner, Halme, Erdkrümel (eine Instanz-Wolke) ---- */
const dust=[];for(let i=0;i<90;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dt64,color:0xffffff,transparent:true,depthWrite:false,opacity:0}));s.visible=false;scene.add(s);dust.push({s,t:0,l:1,g:1,u:0,o:.42})}let dn=0;
function puff(x,y,z,g=1,c=STAUB,u=.5,o=.42,l=1){const d=dust[dn=(dn+1)%dust.length];d.s.visible=true;d.s.position.set(x,y,z);d.s.material.color.setHex(c);d.t=0;d.l=(.7+Math.random()*.6)*l;d.g=g;d.u=u;d.o=o}
const KN=isTouch?500:1100,korn=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshStandardMaterial({roughness:.9,envMapIntensity:.4}),KN),kp2=[];korn.frustumCulled=false;korn.castShadow=false;scene.add(korn);for(let i=0;i<KN;i++)kp2.push({on:false});korn.setColorAt(0,tmp.setHex(0xffffff));korn.count=0;let kn2=0;
/* x,y,z,Tempo, Farbe, Größe, Form: 0 Korn, 1 Halm */
function krume(x,y,z,a,b,c,farbe,s=.05,form=0){const p=kp2[kn2=(kn2+1)%KN];Object.assign(p,{on:true,x,y,z,a,b,c,s,form,t:0,r:Math.random()*6,f:farbe,h:.75+Math.random()*.5})}
function partikel(dt){let n=0;for(const p of kp2){if(!p.on)continue;p.t+=dt;p.b-=11*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;if(p.form){p.a*=1-dt*1.5;p.c*=1-dt*1.5;p.b+=4*dt}const y=rhAt(p.x,p.z);if(p.y<y){p.y=y;p.a=p.c=0;p.b=0;p.t+=dt*4}if(p.t>2.2){p.on=false;continue}
    O.position.set(p.x,p.y,p.z);O.rotation.set(p.r+p.t*3*(p.b?1:0),p.r*2,p.r);if(p.form)O.scale.set(p.s*4.5,p.s*.35,p.s*.35);else O.scale.setScalar(p.s);O.updateMatrix();korn.setMatrixAt(n,O.matrix);korn.setColorAt(n++,tmp.setHex(p.f).multiplyScalar(p.h))}
  O.rotation.set(0,0,0);korn.count=n;if(n){korn.instanceMatrix.needsUpdate=korn.instanceColor.needsUpdate=true}
  for(const d of dust)if(d.s.visible){d.t+=dt;const q=d.t/d.l;if(q>=1)d.s.visible=false;else{d.s.position.y+=d.u*dt;d.s.scale.setScalar(d.g*(.7+q*2));d.s.material.opacity=d.o*(1-q)}}}
