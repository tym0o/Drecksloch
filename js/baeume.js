/* ---------- Bäume ----------
   Drei Arten (Tanne, Eiche, Birke), jede in vier Detailstufen. BaumK zeichnet pro Kachel alle Stufen, die gerade nötig sind.
   Zwischen zwei Stufen blendet der Shader pro Baum nach Abstand über (Raster-Dither), deshalb gibt es kein Umspringen.
   Alles ist aus Dreiecken mit Vertexfarben gebaut, es gibt keine Dateien. Höhe der Tanne etwa 10,5, der Laubbäume etwa 9 */
const BA_T=6.283185,BA_FENSTER=[[0,0,24,36],[24,36,60,82],[60,82,125,165],[125,165,1e9,1e9]]; // je Stufe: ein von bis, aus von bis (Meter zur Kamera)
const baMk=h=>new THREE.Color(h);
/* Sammelt Dreiecke mit Farbe und Normale je Ecke */
class BaForm{constructor(){this.p=[];this.c=[];this.n=[]}
  tri(a,b,d,ca,cb,cc,na,nb,nd){this.p.push(...a,...b,...d);for(const q of [ca,cb||ca,cc||ca])this.c.push(q.r,q.g,q.b);nb=nb||na;nd=nd||na;this.n.push(...na,...nb,...nd)}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));return g}
  /* Stamm: Ringe [y, Radius, Versatz x], S Seiten, zwei Rindenfarben im Wechsel */
  stamm(ringe,S,c0,c1,fleck=0){for(let i=0;i<ringe.length-1;i++)for(let k=0;k<S;k++){const a=k/S*BA_T,b=(k+1)/S*BA_T,[y0,r0,x0]=ringe[i],[y1,r1,x1]=ringe[i+1],ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),
      u=(k+i)&1?c0:c1,v=(k+i+1)&1?c0:c1,f=fleck&&hash(k*7+i,3.3)<fleck?baMk(0x2a2622):null,cu=f||u,cv=f||v,
      A=[ca*r0+x0,y0,sa*r0],B=[cb*r0+x0,y0,sb*r0],C=[ca*r1+x1,y1,sa*r1],D=[cb*r1+x1,y1,sb*r1],na=[ca,0,sa],nb=[cb,0,sb];this.tri(A,B,C,cu,cu,cv,na,nb,na);this.tri(B,D,C,cu,cv,cv,nb,nb,na)}}}

/* ---- Tanne ----
   Stufe 0: zwölf Etagen aus einzelnen hängenden Zweigen. Stufe 1: acht Etagen, einfache Zweige. Stufe 2 und 3: gezackte Kegel */
function baTanne(stufe,schnee){const F=new BaForm(),sd0=7;
  const dunkel=schnee?baMk(0x5d7d6e):baMk(0x1d5628),hell=schnee?baMk(0xe4ecf0):baMk(0x5cae4c),spitze=schnee?baMk(0xf0f5f8):baMk(0x6fbf55);
  const farbe=(t,u,sd)=>{const c=dunkel.clone().lerp(hell,t);return c.multiplyScalar(.86+.28*hash(sd,5.1)).lerp(spitze,u*.25)};
  F.stamm(stufe<2?[[0,.36,0],[.5,.24,0],[2.8,.15,0],[6.8,.085,0],[10.6,.03,0]]:[[0,.3,0],[3,.14,0],[10.5,.03,0]],stufe<2?7:stufe===2?5:4,baMk(0x3a2416),baMk(0x57371f));
  if(stufe<2){const TI=stufe?8:12,ringe=stufe?1:2;let sd=sd0;
    for(let t=0;t<TI;t++){const u=t/(TI-1),y=2.0+u*7.4,R=Math.max(.6,2.3*Math.pow(1-u,.85)+.3),n=Math.round((stufe?10:13)-u*(stufe?4:6)),droop=.5+.32*(1-u);
      for(let rg=0;rg<ringe;rg++){const m=rg?Math.max(5,n-2):n,L=R*(rg?.64:1),yy=y+(rg?.28:0),off=rg?.5:0;
        for(let i=0;i<m;i++,sd++){const th=(i+off+(hash(sd,1.7)-.5)*.4)/m*BA_T+t*.7,Ln=L*(.82+.3*hash(sd,2.2)),w=Ln*(.2+.1*hash(sd,3.9)),ct=Math.cos(th),st=Math.sin(th),tx=-st,tz=ct,dr=droop*Ln/R*(.8+.4*hash(sd,7.7)),r0=.14,
          P=(r,yy2,s)=>[ct*r+tx*s,yy2,st*r+tz*s],n3=[ct*.5,.88,st*.5],lift=.05+.1*hash(sd,3.3),
          s0=P(r0,yy,0),l1=P(r0+Ln*.32,yy-dr*.18,-w*.55),r1=P(r0+Ln*.32,yy-dr*.18,w*.55),l2=P(r0+Ln*.68,yy-dr*.55+lift,-w),r2=P(r0+Ln*.68,yy-dr*.55+lift,w),tip=P(r0+Ln,yy-dr,0);
          const c0=farbe(.05,u,sd),c1=farbe(.45,u,sd),c2=farbe(.95,u,sd);
          if(stufe){F.tri(s0,l2,r2,c0,c1,c1,n3);F.tri(l2,tip,r2,c1,c2,c1,n3)}else{F.tri(s0,l1,r1,c0,c0,c0,n3);F.tri(l1,l2,r1,c0,c1,c0,n3);F.tri(r1,l2,r2,c0,c1,c1,n3);F.tri(l2,tip,r2,c1,c2,c1,n3)}}}}
    const top=[0,10.9,0];for(let k=0;k<5;k++){const a=k/5*BA_T,b=(k+1)/5*BA_T,A=[Math.cos(a)*.32,9.5,Math.sin(a)*.32],B=[Math.cos(b)*.32,9.5,Math.sin(b)*.32],n=[Math.cos((a+b)/2)*.5,.85,Math.sin((a+b)/2)*.5];F.tri(A,B,top,farbe(.2,0,k),farbe(.2,0,k),spitze,n)}}
  else{const TI=stufe===2?6:3,S=stufe===2?9:7;
    for(let t=0;t<TI;t++){const u=t/(TI-1||1),y0=stufe===2?2+t*1.4:2.2+t*2.9,hh=stufe===2?2.5-u*.4:3.9-u*.9,R=Math.max(.7,(stufe===2?2.15:2.2)*(1-u*.85)),apex=[0,y0+hh,0];
      for(let k=0;k<S;k++){const a=k/S*BA_T,b=(k+1)/S*BA_T,m=(a+b)/2,ra=R*(k&1?.78:1.02),rb=R*(k&1?1.02:.78),ya=y0-(k&1?.1:.3),yb=y0-(k&1?.3:.1),
          A=[Math.cos(a)*ra,ya,Math.sin(a)*ra],B=[Math.cos(b)*rb,yb,Math.sin(b)*rb],n=[Math.cos(m)*.55,.8,Math.sin(m)*.55],sd=t*13+k;F.tri(A,B,apex,farbe(.9,u,sd),farbe(.9,u,sd+1),farbe(.1,u,sd),n)}}}
  return F.geo()}

/* ---- Laubbaum (Eiche und Birke) ----
   Krone aus verbeulten Kugeln. Die Normalen zeigen halb von der Kugel und halb von der Kronenmitte weg, so wirkt sie weich wie ein Busch.
   p: Kronenhöhe cy, Höhe ch, Radius cr, Anzahl Kugeln je Stufe, Farben, Stamm */
function baLaub(stufe,p){const F=new BaForm(),n=[p.n,Math.ceil(p.n*.65),4,2][stufe],det=1,cy=p.cy,ch=p.ch,cr=p.cr,mitte=[0,cy,0];
  F.stamm(stufe<2?[[0,.34,0],[.6,.22,0],[2.5,.17,.12],[cy-.6,.1,0]]:[[0,.3,0],[cy-.5,.12,0]],stufe<2?7:5,baMk(p.rinde[0]),baMk(p.rinde[1]),p.fleck||0);
  if(stufe<2)for(let i=0;i<3;i++){const a=hash(i,p.s)*BA_T,r0=.1;F.stamm([[2.6+i*.7,.1,0],[cy-.2+i*.3,.06,Math.cos(a)*.7]],4,baMk(p.rinde[0]),baMk(p.rinde[1]))} // grobe Äste unter der Krone
  const dk=baMk(p.dunkel),hl=baMk(p.hell);
  for(let b=0;b<n;b++){const top=b===0,a=hash(b,p.s+1.3)*BA_T,rr=top?0:cr*Math.sqrt(.25+.75*hash(b,p.s+2.1)),y=top?cy+ch*.38:cy+(hash(b,p.s+3.7)-.5)*ch*.9*(1-.5*rr/cr),rho=cr*(top?.5:.4+.25*hash(b,p.s+4.9))*(stufe>1?1.35:1),bx=Math.cos(a)*rr,bz=Math.sin(a)*rr,
      g=new THREE.IcosahedronGeometry(1,det).toNonIndexed(),pos=g.attributes.position,seed=hash(b,p.s+5.5)*40;
    for(let i=0;i<pos.count;i+=3){const v=[];for(let q=0;q<3;q++){let x=pos.getX(i+q),yy=pos.getY(i+q),z=pos.getZ(i+q);const m=1/Math.hypot(x,yy,z);x*=m;yy*=m;z*=m;const w=.78+.38*noise(x*1.7+seed,z*1.7+yy*1.3+seed);v.push([x,yy,z,w])}
      const Q=[];const cols=[],nrm=[];for(const [x,yy,z,w] of v){const X=bx+x*rho*w,Y=y+yy*rho*w*.85,Z=bz+z*rho*w;Q.push([X,Y,Z]);
        const lit=clamp((Y-(cy-ch*.55))/(ch*1.1),0,1),c=dk.clone().lerp(hl,clamp(.15+.75*lit+.22*(hash(b,p.s+7.7)-.5)+.1*(w-.9),0,1));cols.push(c);
        const mx=X-mitte[0],my=Y-mitte[1],mz=Z-mitte[2],ml=1/Math.hypot(mx,my,mz),nx=x*.55+mx*ml*.45,ny=yy*.55+my*ml*.45+.12,nz=z*.55+mz*ml*.45,nl=1/Math.hypot(nx,ny,nz);nrm.push([nx*nl,ny*nl,nz*nl])}
      F.tri(Q[0],Q[1],Q[2],cols[0],cols[1],cols[2],nrm[0],nrm[1],nrm[2])}}
  return F.geo()}
const BA_EICHE={n:10,cy:6.1,ch:3.6,cr:2.5,s:3.1,rinde:[0x4a3a2c,0x65503c],dunkel:0x2f7430,hell:0x86c04e},BA_BIRKE={n:8,cy:6.9,ch:4.4,cr:1.55,s:8.3,rinde:[0xe6e3d8,0xcfcabc],fleck:.28,dunkel:0x5ea03a,hell:0xb4d868};

/* Eine Art = vier Geometrien. Material je Stufe mit eigenem Bereich zum Überblenden */
function baMat(f){const U={value:new THREE.Vector4(...f)},m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,envMapIntensity:.45});
  m.onBeforeCompile=s=>{s.uniforms.luecke=LUECKE;s.uniforms.lod=U;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vLd;').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 ip=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vLd=distance(ip.xyz,cameraPosition);}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float luecke;uniform vec4 lod;varying float vLd;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat pd=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));{float f=(lod.y>lod.x?smoothstep(lod.x,lod.y,vLd):1.)*(lod.w>lod.z?1.-smoothstep(lod.z,lod.w,vLd):1.);if(pd>=f)discard;}\nif(vViewPosition.z<luecke){float w=length(vViewPosition.xy-vec2(0.,.4)*vViewPosition.z/max(luecke,1.))/(1.1+2.4*vViewPosition.z/luecke);if(w<.75+pd*.4&&pd>.1)discard;}')};
  return m}
const baMats=BA_FENSTER.map(f=>baMat(isTouch?f.map(x=>x>1e8?x:x*.72):f));
const BAUM_ART=[0,1,2,3].map(i=>baTanne(i,false)),BAUM_ARTS=[0,1,2,3].map(i=>baTanne(i,true));
const BAUM_EICHE=[0,1,2,3].map(i=>baLaub(i,BA_EICHE)),BAUM_BIRKE=[0,1,2,3].map(i=>baLaub(i,BA_BIRKE));

/* Viele Bäume, nach Ort und Art in Gruppen geteilt. orte[t].a ist die Art (0 Tanne, 1 Eiche, 2 Birke). sets[a] ist die Geometrieliste der Art oder null (ausgeblendet) */
class BaumK{
  constructor(sets,orte,{weite=18,schatten=true,hoch=14}={}){Object.assign(this,{m:[],von:[],nr:[],gr:[],an:sets.map(s=>!!s),aus:false});const K=new Map();
    orte.forEach((o,t)=>{const a=o.a||0,s=a+':'+Math.floor(o.x/weite)+','+Math.floor(o.z/weite);if(!K.has(s))K.set(s,[]);K.get(s).push(t)});
    for(const [key,l] of K){const a=+key[0];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const t of l){const o=orte[t];x0=Math.min(x0,o.x);x1=Math.max(x1,o.x);z0=Math.min(z0,o.z);z1=Math.max(z1,o.z)}
      const gr={art:a,m:[],c:new THREE.Vector3((x0+x1)/2,hoch/2-1,(z0+z1)/2),r:Math.hypot(x1-x0,z1-z0)/2+hoch};
      for(let li=0;li<4;li++){const m=new THREE.InstancedMesh((sets[a]||sets[0])[li],baMats[li],l.length);m.boundingSphere=new THREE.Sphere(gr.c.clone(),gr.r);m.castShadow=schatten&&li<2;m.receiveShadow=true;m.matrixAutoUpdate=false;m.frustumCulled=true;m.visible=false;scene.add(m);gr.m.push(m);this.m.push(m)}
      l.forEach((t,i)=>{this.von[t]=gr;this.nr[t]=i});this.gr.push(gr)}}
  ort(t,M){const g=this.von[t],i=this.nr[t];for(const m of g.m){m.setMatrixAt(i,M);m.instanceMatrix.needsUpdate=true}}
  farbe(t,c){const g=this.von[t],i=this.nr[t];for(const m of g.m){m.setColorAt(i,c);m.instanceColor.needsUpdate=true}}
  zeig(an){this.aus=!an;if(!an)for(const m of this.m)m.visible=false}
  form(sets){for(const g of this.gr){const s=sets[g.art];this.an[g.art]=!!s;if(s)g.m.forEach((m,li)=>m.geometry=s[li])}}
  /* Pro Gruppe und Stufe: sichtbar nur, wenn die Gruppe im Bereich der Stufe liegt */
  sicht(max){if(this.aus)return;for(const g of this.gr){const d=kSicht.copy(g.c).distanceTo(cam.position),lo=d-g.r,hi=d+g.r,ok=this.an[g.art]&&lo<max;
      g.m.forEach((m,li)=>{const f=BA_FENSTER[li],k=isTouch?.72:1;m.visible=ok&&hi>=(f[0]>0?f[0]*k:0)&&lo<=(f[3]>1e8?1e9:f[3]*k)})}}
  weg(){for(const m of this.m){scene.remove(m);m.dispose()}}}
