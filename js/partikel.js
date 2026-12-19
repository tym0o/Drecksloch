/* ---------- Partikel ---------- */
const CL=520,clumps=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),mat(0xffffff,{roughness:1,flatShading:true}),CL),cp=[];clumps.castShadow=true;clumps.frustumCulled=false;scene.add(clumps);
O.scale.setScalar(0);O.updateMatrix();for(let i=0;i<CL;i++){clumps.setMatrixAt(i,O.matrix);clumps.setColorAt(i,tmp.setHex([0x8a5730,0x9b6636,0x74482a,0xa97440][i%4]));cp.push({on:false,x:0,y:0,z:0,a:0,b:0,c:0,v:0,s:0,r:0})}
let cn=0;
function clump(x,y,z,a,b,c,vol,s,g=0,m=0,q=0){for(let n=0;n<CL;n++){cn=(cn+1)%CL;const p=cp[cn];if(p.on&&(p.v||!vol))continue;
  Object.assign(p,{on:true,x,y,z,a,b,c,v:vol,s,r:Math.random()*6,g,m,q});clumps.setColorAt(cn,mixCol(tmp,g,m,q).multiplyScalar(.75+Math.random()*.45));clumps.instanceColor.needsUpdate=true;return}if(vol)pour(x,z,vol,g,m,q)}
const fillUp=(o,v,g,m,s)=>{o.load+=v;const a=Math.min(1,v/o.load);o.mx[0]=lerp(o.mx[0],g,a);o.mx[1]=lerp(o.mx[1],m,a);o.mx[2]=lerp(o.mx[2],s,a)};
let zoneV=0,zoneT=0;
const dt64=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const dust=[];for(let i=0;i<70;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:dt64,color:0xc99a68,transparent:true,depthWrite:false,opacity:0}));s.visible=false;scene.add(s);dust.push({s,t:0,l:1,g:1,u:0})}let dn=0;
function puff(x,y,z,g=1,c=0xc99a68,u=.5){const d=dust[dn=(dn+1)%70];d.s.visible=true;d.s.position.set(x,y,z);d.s.material.color.setHex(c);d.t=0;d.l=.7+Math.random()*.6;d.g=g;d.u=u}
function particles(dt){
  for(let i=0;i<CL;i++){const p=cp[i];if(!p.on)continue;p.b-=13*dt;p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;p.r+=dt*5;
    let end=false;const t=p.v&&p.b<0?bedOf(p.x,p.z):null;
    if(t&&t.load<t.cap+.5&&p.y<t.y+1.5+1.5*Math.min(1,t.load/t.cap)){fillUp(t,p.v,p.g,p.m,p.q);end=true}
    else if(p.y<hAt(p.x,p.z)){if(p.v){if(map&&Math.abs(p.x-ZONE.x)<3.9&&Math.abs(p.z-ZONE.z)<3.9){zoneV+=p.v;zoneT=.8}else pour(p.x,p.z,p.v,p.g,p.m,p.q)}
      if(Math.random()<.18){if(p.y<wlAt(p.x,p.z))puff(p.x,p.y+.5,p.z,.7,0xbcd6cf,1.4);else puff(p.x,p.y+.2,p.z,.9,p.g>.5?0xc9c4ba:0xc99a68)}end=true}
    if(end){p.on=false;O.scale.setScalar(0)}else{O.position.set(p.x,p.y,p.z);O.rotation.set(p.r,p.r*.7,0);O.scale.setScalar(p.s)}
    O.updateMatrix();clumps.setMatrixAt(i,O.matrix)}
  clumps.instanceMatrix.needsUpdate=true;
  for(const d of dust)if(d.s.visible){d.t+=dt;const q=d.t/d.l;if(q>=1)d.s.visible=false;else{d.s.position.y+=d.u*dt;d.s.scale.setScalar(d.g*(.7+q*2));d.s.material.opacity=.42*(1-q)}}}
