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

/* Flache Fläche: eine Farbe und eine Normale pro Dreieck, so entsteht der kantige Kristall-Look. out ist ein Punkt innerhalb des Körpers, die Normale zeigt von ihm weg */
BaForm.prototype.fl=function(A,B,C,col,out){let ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const mx=(A[0]+B[0]+C[0])/3-out[0],my=(A[1]+B[1]+C[1])/3-out[1],mz=(A[2]+B[2]+C[2])/3-out[2];if(nx*mx+ny*my+nz*mz<0){nx=-nx;ny=-ny;nz=-nz}
  const n=[nx,ny,nz];this.tri(A,B,C,col,col,col,n,n,n);return n};
/* Farbe einer Fläche: oben hell, unten dunkel, dazu etwas Zufall pro Fläche. pal = [dunkel, mittel, hell] */
const baFarbe=(pal,ny,j)=>{const t=clamp(.52+.55*ny+.3*(j-.5),0,1);return t<.5?pal[0].clone().lerp(pal[1],t*2):pal[1].clone().lerp(pal[2],(t-.5)*2)};
const BA_GRUEN=[baMk(0x0a3018),baMk(0x1a5a28),baMk(0x2f8038)],BA_SCHNEE=[baMk(0x6f9486),baMk(0xc3d6d0),baMk(0xf4f8fa)],BA_UNTEN=baMk(0x1c5a24),BA_UNTENS=baMk(0x5a7f72);

/* ---- Tanne ----
   Gestufte Röcke wie auf Zeichnungen: jede Etage hat Spitze, Wulst und einen unregelmäßig gezackten Rand, darunter eine dunkle Unterseite.
   Stufe 0 bis 3 haben 10, 8, 7 und 6 Segmente je Etage */
function baTanne(stufe,schnee){const F=new BaForm(),pal=schnee?BA_SCHNEE:BA_GRUEN,
    S=[14,10,8,6][stufe],T=[6,5,5,4][stufe],mitte=stufe<2,H=10.4,y00=1.7,sp=(H-1.5-y00)/T;
  F.stamm([[0,.34,0],[1.5,.2,0],[9.6,.04,0]],stufe<2?7:5,baMk(0x5b3a22),baMk(0x73492b));
  /* Eine geschlossene Form: Profil aus Ringen von unten nach oben, Rand der Etage, Kehle zur nächsten Etage, usw. Jeder Ring hat je Seite eine Abweichung, damit es nicht wie gedreht aussieht */
  const prof=[]; // [Radius, Höhe, Streuung, Zeilenart]
  for(let t=0;t<T;t++){const u=t/(T-1),R=2.15*Math.pow(1-u,.8)+.5,yr=y00+t*sp;
    prof.push([R,yr,.2,1]);                              // Rand der Etage, hängt etwas
    if(mitte)prof.push([R*.74,yr+sp*.55,.16,0]);          // Wölbung der Oberseite
    prof.push([R*.42,yr+sp*.95,.08,2])}                   // Kehle, hier setzt die nächste Etage an
  const ring=prof.map((p,i)=>{const pts=[];for(let k=0;k<S;k++){const a=(k+(hash(i*17+k,1.3)-.5)*.45)/S*BA_T,r=p[0]*(1+(hash(i*13+k,2.7)-.5)*2*p[2]),y=p[1]+(hash(i*11+k,4.1)-.5)*.3*(p[3]===1?1:.4)-(p[3]===1&&k&1?.15:0);pts.push([Math.cos(a)*r,y,Math.sin(a)*r])}return pts});
  const flaeche=(A,B2,C2,tint)=>{const out=[0,(A[1]+B2[1]+C2[1])/3,0],n=F.fl(A,B2,C2,baMk(0),out),c=baFarbe(pal,n[1],hash(A[0]*7+B2[2]*5+C2[1]*3,6.1)).multiplyScalar(tint);F.p.length-=9;F.c.length-=9;F.n.length-=9;F.tri(A,B2,C2,c,c,c,n,n,n)};
  // Boden: Fächer von unten
  const unten=ring[0],c0=[0,prof[0][1]+.55,0];for(let k=0;k<S;k++)flaeche(c0,unten[(k+1)%S],unten[k],.5);
  for(let i=0;i<ring.length-1;i++){const A=ring[i],B=ring[i+1],ob=prof[i+1][3]===1; // ob: von der Kehle zum nächsten Rand = Unterseite der Etage
    for(let k=0;k<S;k++){const k2=(k+1)%S,ti=ob?.55:1;flaeche(A[k],A[k2],B[k],ti);flaeche(A[k2],B[k2],B[k],ti)}}
  // Spitze
  {const L=ring[ring.length-1],top=[0,H,0];for(let k=0;k<S;k++)flaeche(L[k],L[(k+1)%S],top,1.05)}
  return F.geo()}

/* ---- Laubbaum (Eiche, Birke) ----
   Krone aus verbeulten Eiskugeln mit klaren Flächen. Hauptkugel breit (Eiche) oder hochoval (Birke), dazu kleinere Lappen.
   p.k: Lappen [x,y,z,Radius], p.sk: Streckung der Hauptkugel [x,y,z] */
function baLaub(stufe,p){const F=new BaForm(),pal=p.pal,det=[2,1,1,1][stufe],cy=p.cy;
  F.stamm(stufe<2?[[0,.3,0],[.8,.2,.03],[2.4,.14,.1],[cy-.7,.09,.05]]:[[0,.26,0],[cy-.7,.09,.05]],stufe<2?6:5,baMk(p.rinde[0]),baMk(p.rinde[1]),p.fleck||0);
  const blob=(c,rx,ry,rz,d,sd)=>{const g=new THREE.IcosahedronGeometry(1,d).toNonIndexed(),pos=g.attributes.position,P=[];
    for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);const m=1/Math.hypot(x,y,z);x*=m;y*=m;z*=m;const w=.84+.3*noise(x*1.9+sd,z*1.9+y*1.5+sd)+.12*noise(x*4.1-sd,z*4.1+y*3.3);P.push([c[0]+x*rx*w,c[1]+y*ry*w,c[2]+z*rz*w])}
    for(let i=0;i<pos.count;i+=3){const col=(()=>{const a=P[i],b=P[i+1],d2=P[i+2],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d2[0]-a[0],vy=d2[1]-a[1],vz=d2[2]-a[2],ny=(uz*vx-ux*vz),nl=Math.hypot(uy*vz-uz*vy,ny,ux*vy-uy*vx)||1;
        const my=((a[1]+b[1]+d2[1])/3-c[1])/ry;return baFarbe(pal,clamp(my*.8+ny/nl*.2,-1,1),hash(i/3+sd*7,3.1))})();
      F.fl(P[i],P[i+1],P[i+2],col,c)}};
  const lappen=stufe===0?p.k:stufe===1?p.k.slice(0,2):stufe===2?p.k.slice(0,1):[];
  blob([0,cy,0],p.sk[0]*p.r,p.sk[1]*p.r,p.sk[2]*p.r,det,p.s);
  lappen.forEach((q,i)=>blob([q[0],cy+q[1],q[2]],q[3]*p.r,q[3]*p.r*p.sk[1]/Math.max(.1,p.sk[0])*.9,q[3]*p.r,Math.max(1,det-(stufe?0:1)),p.s+3+i));
  return F.geo()}
const BA_EICHE={cy:5.9,r:2.3,sk:[1.25,.86,1.2],k:[[1.6,.5,.4,.7],[-1.4,.25,-.9,.68],[.2,-.2,1.6,.62],[-.5,.9,.3,.6]],s:3.1,rinde:[0x6d4a30,0x84593a],pal:[baMk(0x2a7a2a),baMk(0x57aa2e),baMk(0x93d03e)]},
  BA_BIRKE={cy:6.9,r:1.7,sk:[.8,1.32,.8],k:[[.55,1.1,.2,.55],[-.5,-.7,.5,.5],[.1,.2,-.7,.48]],s:8.3,rinde:[0xeceadf,0xd6d2c4],fleck:.3,pal:[baMk(0x3a8a30),baMk(0x70b936),baMk(0xa8d94c)]};

/* Eine Art = vier Geometrien. Jeder Baum hat einen weichen Stufenwert aLv (0 bis 3). Er läuft nach dem Wechsel in ca. 0,3 s zum Ziel,
   danach ist die Stufe ganz da. Der Shader blendet die Stufe li mit Raster-Dither ein, wenn aLv nahe li liegt */
const BA_GRENZE=[45,100,175],BA_ZEIT=.3;
function baMat(li){const U={value:li},m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,envMapIntensity:.45});
  m.onBeforeCompile=s=>{s.uniforms.luecke=LUECKE;s.uniforms.lvl=U;if(isTouch){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float luecke,lvl;attribute float aLv;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+baumSchr+'if(abs(floor(aLv+.5)-lvl)>.25)transformed=vec3(0.);');return}
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aLv;varying float vLv;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLv=aLv;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float luecke;uniform float lvl;varying float vLv;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat pd=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));{float f=clamp(1.-abs(lvl-vLv),0.,1.);if(pd>=f)discard;}\nif(vViewPosition.z<luecke){float w=length(vViewPosition.xy-vec2(0.,.4)*vViewPosition.z/max(luecke,1.))/(1.1+2.4*vViewPosition.z/luecke);if(w<.75+pd*.4&&pd>.1)discard;}')};
  return m}
const baMats=[0,1,2,3].map(baMat);
const BAUM_ART=[0,1,2,3].map(i=>baTanne(i,false)),BAUM_ARTS=[0,1,2,3].map(i=>baTanne(i,true));
const BAUM_EICHE=[0,1,2,3].map(i=>baLaub(i,BA_EICHE)),BAUM_BIRKE=[0,1,2,3].map(i=>baLaub(i,BA_BIRKE));
/* Geometrie teilt Daten mit dem Original, bekommt aber das eigene Stufenfeld der Gruppe */
function baHuelle(geo,attr){const g=new THREE.BufferGeometry();for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);if(geo.index)g.setIndex(geo.index);g.setAttribute('aLv',attr);return g}

/* Viele Bäume, nach Ort und Art in Gruppen geteilt. orte[t].a ist die Art (0 Tanne, 1 Eiche, 2 Birke). sets[a] ist die Geometrieliste der Art oder null (ausgeblendet) */
class BaumK{
  constructor(sets,orte,{weite=18,schatten=true,hoch=14}={}){Object.assign(this,{m:[],von:[],nr:[],gr:[],an:sets.map(s=>!!s),aus:false,orte,schatten,zeit:performance.now()});const K=new Map();
    orte.forEach((o,t)=>{const a=o.a||0,s=a+':'+Math.floor(o.x/weite)+','+Math.floor(o.z/weite);if(!K.has(s))K.set(s,[]);K.get(s).push(t)});
    for(const [key,l] of K){const a=+key[0];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const t of l){const o=orte[t];x0=Math.min(x0,o.x);x1=Math.max(x1,o.x);z0=Math.min(z0,o.z);z1=Math.max(z1,o.z)}
      const lv=new THREE.InstancedBufferAttribute(new Float32Array(l.length),1),gr={art:a,m:[],l,lv,tg:new Uint8Array(l.length),neu:true,c:new THREE.Vector3((x0+x1)/2,hoch/2-1,(z0+z1)/2),r:Math.hypot(x1-x0,z1-z0)/2+hoch};
      for(let li=0;li<4;li++){const m=new THREE.InstancedMesh(baHuelle((sets[a]||sets[0])[li],lv),baMats[li],l.length);m.boundingSphere=new THREE.Sphere(gr.c.clone(),gr.r);m.castShadow=schatten&&li<2;m.receiveShadow=true;m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;m.frustumCulled=true;m.visible=false;scene.add(m);gr.m.push(m);this.m.push(m)}
      l.forEach((t,i)=>{this.von[t]=gr;this.nr[t]=i});this.gr.push(gr)}}
  ort(t,M){const g=this.von[t],i=this.nr[t];for(const m of g.m){m.setMatrixAt(i,M);m.instanceMatrix.needsUpdate=true}}
  farbe(t,c){const g=this.von[t],i=this.nr[t];for(const m of g.m){m.setColorAt(i,c);m.instanceColor.needsUpdate=true}}
  zeig(an){this.aus=!an;if(!an)for(const m of this.m)m.visible=false}
  form(sets){for(const g of this.gr){const s=sets[g.art];this.an[g.art]=!!s;if(s)g.m.forEach((m,li)=>{const o=m.geometry;m.geometry=baHuelle(s[li],g.lv);o.dispose()})}}
  /* Jeden Aufruf: Zielstufe je Baum nach Abstand (mit Puffer gegen Flackern), Stufenwert läuft in BA_ZEIT Sekunden hin */
  sicht(max){if(this.aus)return;const now=performance.now(),dt=Math.min(.1,(now-this.zeit)/1000);this.zeit=now;const k=isTouch?.72:1,st=dt/BA_ZEIT,cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;
    for(const g of this.gr){const d=kSicht.copy(g.c).distanceTo(cam.position),ok=this.an[g.art]&&d-g.r<max;
      if(!ok){g.m.forEach(m=>m.visible=false);g.neu=true;continue}
      const l=g.l,v=g.lv.array,tg=g.tg;let ch=false,an=[0,0,0,0];
      for(let i=0;i<l.length;i++){const o=this.orte[l[i]],dx=o.x-cx,dz=o.z-cz,dd=Math.hypot(dx,dz,cy*.5);let z=tg[i];
        for(let q=0;q<3;q++){const b=BA_GRENZE[q]*k;if(z===q&&dd>b+2)z=q+1;else if(z===q+1&&dd<b-2)z=q}
        if(g.neu){z=dd<BA_GRENZE[0]*k?0:dd<BA_GRENZE[1]*k?1:dd<BA_GRENZE[2]*k?2:3;v[i]=z;ch=true}
        tg[i]=z;const w=v[i];if(w!==z){v[i]=w<z?Math.min(z,w+st):Math.max(z,w-st);ch=true}
        const f=Math.floor(v[i]);an[f]++;if(v[i]>f)an[f+1]++}
      g.neu=false;if(ch)g.lv.needsUpdate=true;
      g.m.forEach((m,li)=>m.visible=an[li]>0&&!(m.count===0))}}
  /* Die Hüllen gehören nur dieser Gruppe, die Daten darin teilen sich alle: Die bleiben auf der Grafikkarte, frei wird nur der Rest */
  weg(){for(const m of this.m){const g=m.geometry;scene.remove(m);m.dispose();for(const k in g.attributes)if(k!=='aLv')g.deleteAttribute(k);g.setIndex(null);g.dispose()}}}
