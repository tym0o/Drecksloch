/* ---------- Klumpen: fliegen, plumpsen hin, bleiben liegen, stapeln sich und zerfallen dann zu Gelaende ---------- */
const CL=isTouch?700:1500;
/* Erdklumpen: ein dicker, verbeulter Brocken, an dem Krümel hängen */
const erdGeo=(()=>{const v=[],add=(g,s,x,y,z)=>{const p=(g.index?g.toNonIndexed():g).attributes.position;for(let i=0;i<p.count;i++)v.push(p.getX(i)*s*(x?1:1.05)+x,p.getY(i)*s*(x?1:.85)+y,p.getZ(i)*s+z)};add(brocken(isTouch?0:1),.86,0,0,0);for(let i=0;i<6;i++){const a=i*2.4+.5,y=hash(i,2.2)*1.3-.75,r=.72+.4*hash(i,6.1);add(new THREE.OctahedronGeometry(1,0).rotateX(i*1.3).rotateZ(i*2.1),.16+.16*hash(i,9.4),Math.cos(a)*r,y,Math.sin(a)*r)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g})();
const clumps=new THREE.InstancedMesh(erdGeo,mat(0xffffff,{roughness:1,flatShading:true,map:null}),CL),cp=[];clumps.castShadow=clumps.receiveShadow=true;clumps.frustumCulled=false;scene.add(clumps);
O.scale.setScalar(0);O.updateMatrix();for(let i=0;i<CL;i++){clumps.setMatrixAt(i,O.matrix);clumps.setColorAt(i,tmp.setHex(0x8a5730));cp.push({on:false,v:0,st:0,f:[1,1,1]})}clumps.count=0;
/* Kies fliegt nicht als Klumpen, sondern als Schwall kleiner Steine: ein Teilchen zeigt zehn kantige Splitter. Zusammen so viele Dreiecke wie ein Erdklumpen */
const schwallGeo=(()=>{const v=[],o=new THREE.OctahedronGeometry(1,0).attributes.position,e=new THREE.Euler(),q=new THREE.Vector3();for(let i=0;i<10;i++){const a=i*2.4,y=1-(i+.5)/5,r=Math.sqrt(1-y*y),w=.62+.45*hash(i,3.7),s=.22+.15*hash(i,8.3);e.set(i*1.7,i*2.9,i*.8);for(let k=0;k<o.count;k++){q.set(o.getX(k)*s*1.25,o.getY(k)*s*.6,o.getZ(k)*s*.95).applyEuler(e);v.push(q.x+Math.cos(a)*r*w,q.y+y*w*.9,q.z+Math.sin(a)*r*w)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g})();
const schwall=new THREE.InstancedMesh(schwallGeo,clumps.material,CL);schwall.castShadow=schwall.receiveShadow=true;schwall.frustumCulled=false;scene.add(schwall);schwall.setColorAt(0,tmp.setHex(0xffffff));schwall.count=0;
const pile=new Float32Array(NN); // wie hoch liegende Klumpen in jeder Zelle gestapelt sind
let cn=0,cAct=0;
const FLUG=0,LIEGT=1,WEG=2;
const sizeOf=v=>clamp(Math.cbrt(v*.239)*1.12,.08,.42);
function clump(x,y,z,a,b,c,vol,s,g=0,m=0,q=0,fremd=false){if(NET.an&&!fremd)netzKlumpen(x,y,z,a,b,c,vol?sizeOf(vol):s,g,m,q);for(let n=0;n<CL;n++){cn=(cn+1)%CL;const p=cp[cn];if(p.on&&(p.v||!vol))continue;
  if(p.on)lift(p);if(vol)s=sizeOf(vol);const r=Math.random;
  Object.assign(p,{on:true,st:FLUG,x,y,z,a,b,c,v:vol,s,r:r()*6,r2:r()*6,g,m,q,age:0,gr:0,hit:false,ph:0,k:-1,t:0,sx:.85+r()*.4,sy:.7+r()*.3,sz:.85+r()*.4});
  mixCol(tmp,g,m,q).multiplyScalar((.75+r()*.45)*(1-.2*g)).toArray(p.f);return}if(vol)pour(x,z,vol,g,m,q)}
const lift=p=>{if(p.ph){pile[p.k]=Math.max(0,pile[p.k]-p.ph);p.ph=0}};
const bedCh=(x,z)=>{const k=cell(x,z);return rhAt(x,z)+(k<0?0:Math.min(.9,pile[k]))};
function melt(p){lift(p);if(p.v)pour(p.x,p.z,p.v,p.g,p.m,p.q);p.v=0;p.st=WEG;p.t=.35}
function flushClods(){for(const p of cp)if(p.on){if(p.v)pour(p.x,p.z,p.v,p.g,p.m,p.q);p.v=0;p.st=WEG;p.t=0}pile.fill(0)}
const fillUp=(o,v,g,m,s)=>{o.load+=v;const a=Math.min(1,v/o.load);o.mx[0]=lerp(o.mx[0],g,a);o.mx[1]=lerp(o.mx[1],m,a);o.mx[2]=lerp(o.mx[2],s,a)};
// Ladung fuer eine Maschine, die ein Mitspieler faehrt, geht uebers Netz
const ladeAuf=(o,v,g,m,s)=>{fillUp(o,v,g,m,s);if(NET.an&&!o.park&&!netzMein(o))NET.fuell.push([o===truck?9:V.indexOf(o),v,g,m,s])};
let zoneV=0,zoneT=0;
const dt64=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const dust=[];for(let i=0;i<70;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dt64,color:0xffffff,transparent:true,depthWrite:false,opacity:0}));s.visible=false;scene.add(s);dust.push({s,t:0,l:1,g:1,u:0})}let dn=0;
function puff(x,y,z,g=1,c=STAUB,u=.5){const d=dust[dn=(dn+1)%70];d.s.visible=true;d.s.position.set(x,y,z);d.s.material.color.setHex(c);d.t=0;d.l=.7+Math.random()*.6;d.g=g;d.u=u}
const HULL=[[1.9,1.8],[1.8,1.6],[.9,.3],[3.6,1.6],[2.7,1.4],[2.9,1.5],[3.6,1.6]]; // halbe Laenge und Breite der Fahrwerke
function press(p){ // Maschinen druecken liegende Klumpen platt, Schild schiebt, Loeffel nimmt mit
  for(let i=0;i<V.length;i++){const v=V[i],dx=p.x-v.x,dz2=p.z-v.z;if(Math.abs(dx)+Math.abs(dz2)>7*v.g||v.air)continue;const [fx,fz]=fwd(v.yaw),a=(dx*fx+dz2*fz)/v.g,b=(dz2*fx-dx*fz)/v.g;
    if(i===1&&dz.blade<.6&&dz.v>.2&&a>2.3&&a<3.5&&Math.abs(b)<2.1){const q=dz.v*1.25+.5;lift(p);p.st=FLUG;p.hit=true;p.age=0;p.a=fx*q;p.c=fz*q;p.b=.9;return true}
    if(Math.abs(a)<HULL[i][0]&&Math.abs(b)<HULL[i][1]&&Math.abs(v.v)+Math.abs(v.w||0)>.1){melt(p);return true}}
  if(ex.tip&&netzMein(ex)&&ex.load<cap()&&Math.hypot(p.x-ex.tip[0],p.y-ex.tip[1],p.z-ex.tip[2])<Math.max(1,ex.g)&&p.v){fillUp(ex,p.v,p.g,p.m,p.q);lift(p);p.v=0;p.st=WEG;p.t=0;return true}
  return false}
function particles(dt){const eng=1+Math.max(0,cAct/CL-.35)*14;cAct=0;let n=0,ns=0;const FA=clumps.instanceColor.array,FS=schwall.instanceColor.array; // viel los: Klumpen zerfallen schneller
  for(let i=0;i<CL;i++){const p=cp[i];if(!p.on)continue;cAct++;let sc=p.s;
    if(p.st===FLUG){p.age+=dt;p.b-=(cheat.mond?4:13)*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;const sp=Math.hypot(p.a,p.c);p.r+=dt*(p.hit?sp/p.s*.8:4);p.r2+=dt*(p.hit?sp*.6:2.5);
      const t=p.v&&p.b<0&&!p.hit?bedOf(p.x,p.z):null,gy=bedCh(p.x,p.z);
      if(t&&t.load<t.cap+.5&&p.y<t.y+1.5+1.5*Math.min(1,t.load/t.cap)){ladeAuf(t,p.v,p.g,p.m,p.q);p.v=0;p.st=WEG;p.t=0}
      else if(p.y-p.s*.45<gy){
        if(p.v&&(aufKlumpen(p)||pjL.length&&projKlumpen(p)))p.v=0;if(p.v&&brKlumpen(p)){p.v=0;p.st=WEG;p.t=0;continue}
        if(p.v&&Math.abs(p.x-ZONE.x)<3.9&&Math.abs(p.z-ZONE.z)<3.9){zoneV+=p.v;zoneT=.8;p.v=0}
        if(p.y<wlAt(p.x,p.z)){puff(p.x,p.y+.5,p.z,.7,0xbcd6cf,1.4);melt(p)}
        else{const e=.25,gx=(bedCh(p.x+e,p.z)-bedCh(p.x-e,p.z))/(2*e),gz=(bedCh(p.x,p.z+e)-bedCh(p.x,p.z-e))/(2*e),l=1/Math.sqrt(1+gx*gx+gz*gz),nx=-gx*l,nz=-gz*l,vn=p.a*nx+p.b*l+p.c*nz;
          if(vn<0){const re=(1+(vn<-1.5?.06*p.g:0))*vn;p.a-=re*nx;p.b-=re*l;p.c-=re*nz;
            if(vn<-2.5){if(Math.random()<.16)puff(p.x,gy+.2,p.z,.9,p.g>.5?0xc9c4ba:STAUB);if(p.v>.02&&Math.abs(p.x-look.x)+Math.abs(p.z-look.z)<25)crunch=Math.max(crunch,.22);
              if(vn<-5&&p.v>.025&&cAct<CL*.6&&Math.random()<.55-p.m*.4){const r=p.v*(.3+Math.random()*.2);p.v-=r;p.s=sizeOf(p.v);clump(p.x,p.y+.05,p.z,p.a+(Math.random()-.5),.5,p.c+(Math.random()-.5),r,.1,p.g,p.m,p.q)}}}
          const hg=Math.hypot(gx,gz),rollt=p.g>.5&&hg>.42; // Kies kullert den Hang runter und bleibt erst unten liegen, Erde klebt
          p.hit=true;p.y=Math.max(p.y,gy+p.s*.45);const f=Math.exp(-dt*(rollt?2.6:14+6*p.m));p.a*=f;p.c*=f;
          p.gr=(p.gr||0)+dt; // kurz setzen, dann liegen bleiben, auch am Hang
          if(p.gr>(rollt?1.3:.35)||!rollt&&Math.hypot(p.a,p.c)<.5&&gx*gx+gz*gz<1.2){p.gr=0;const k=cell(p.x,p.z);
            if(k<0)melt(p);else{p.st=LIEGT;p.k=k;p.off=Math.min(.9,pile[k]);p.ph=p.v?p.s*.75:0;pile[k]+=p.ph;p.t=(p.v?lerp(.9,.12,p.g)+Math.random()*lerp(1.5,.35,p.g):4+Math.random()*12)}}}}
      if(p.y<-12)melt(p)}
    else if(p.st===LIEGT){p.t-=dt*eng;p.off*=1-Math.min(1,dt*.25);const y=rhAt(p.x,p.z)+p.off+p.s*.35;
      if(!press(p)){if(p.y-y>.3){lift(p);p.st=FLUG;p.a=p.b=p.c=0;p.age=0}else{p.y=damp(p.y,y,12,dt);if(p.t<=0)melt(p)}}}
    else{p.t-=dt;sc=p.s*clamp(p.t/.35,0,1);p.y-=dt*.25;if(p.t<=0)p.on=false}
    if(p.on){O.position.set(p.x,p.y,p.z);O.rotation.set(p.r,p.r2,p.r*.7);O.scale.set(sc*p.sx,sc*p.sy,sc*p.sz);if(p.g>.5)O.scale.multiplyScalar(1.15);O.updateMatrix();if(p.g>.5){schwall.setMatrixAt(ns,O.matrix);FS.set(p.f,ns++*3)}else{clumps.setMatrixAt(n,O.matrix);FA.set(p.f,n++*3)}}}
  for(const [c,z] of [[clumps,n],[schwall,ns]]){c.count=z;if(z){const a=c.instanceMatrix,b=c.instanceColor;a.updateRange.count=z*16;b.updateRange.count=z*3;a.needsUpdate=b.needsUpdate=true}}
  for(const d of dust)if(d.s.visible){d.t+=dt;const q=d.t/d.l;if(q>=1)d.s.visible=false;else{d.s.position.y+=d.u*dt;d.s.scale.setScalar(d.g*(.7+q*2));d.s.material.opacity=.42*(1-q)}}}
