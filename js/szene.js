/* ---------- Szene ---------- */
const R=new THREE.WebGLRenderer({canvas:$('view'),antialias:G.glatt,stencil:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;
R.debug.checkShaderErrors=!location.hostname||/^(localhost|127\.)/.test(location.hostname); // nachfragen hält beim Laden jedes Mal die Grafikkarte an, darum nur beim Testen
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(48,1,.3,1500),WEIT=2; // WEIT: Umland und Himmel wachsen mit der Karte
scene.matrixAutoUpdate=false; // steht immer im Ursprung. Sonst rechnet three jedes Bild die Lage aller paar tausend festen Teile neu
/* Was im Bild kleiner als ein paar Pixel wäre, wird gar nicht gezeichnet. q ist die Grenze (Radius durch Abstand), 0 heißt aus. Gilt nur für das große Bild, nicht für Händler, Figur und Hofvorschau */
const KLEINS=isTouch?.3:.16,KLEIN={q:0,s:new THREE.Sphere()};let SCHF=null; // SCHF: Blickfeld der Sonne, dort fallen kleine Teile (Griffe, Schrauben) ganz weg
{const F=THREE.Frustum.prototype,alt=F.intersectsObject;F.intersectsObject=function(o){if(o.geometry&&o.geometry.nurSch&&!this.sonne)return false;if(!KLEIN.q)return alt.call(this,o);const s=KLEIN.s;let b=o.boundingSphere;if(b===undefined){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();b=o.geometry.boundingSphere}else if(b===null){o.computeBoundingSphere();b=o.boundingSphere}
  s.copy(b).applyMatrix4(o.matrixWorld);const p=cam.position,dx=s.center.x-p.x,dy=s.center.y-p.y,dz=s.center.z-p.z,r=s.radius/KLEIN.q;if(this===SCHF&&s.radius<KLEINS)return false;return dx*dx+dy*dy+dz*dz<r*r&&this.intersectsSphere(s)}}
function malen3d(c){konTakt();fusTakt();KLEIN.q=cam.fov<30?0:isTouch?.004:.002;try{R.render(scene,c)}finally{KLEIN.q=0}}
const SUNP=new THREE.Vector3(-.62,.62,.55).normalize().toArray();
/* Bild aufhübschen, fast umsonst: Die Bausteine von three ändern, bevor etwas übersetzt wird, dann gilt es für alle Materialien.
   1. Dunst glüht zur Sonne hin (je Eckpunkt gerechnet, passt zum Schein im Himmel, bei schlechtem Wetter ist fogFar klein und der Schein weg)
   2. Farben satter, Schatten etwas kühler, Licht etwas wärmer (ein paar Rechenschritte am Schluss, kein zweiter Durchgang übers Bild) */
{const K=THREE.ShaderChunk,s=`vec3(${SUNP.map(v=>v.toFixed(4)).join()})`;
 K.fog_pars_vertex=K.fog_pars_vertex.replace('varying float vFogDepth;','varying float vFogDepth;varying float vFogG;');
 K.fog_vertex=K.fog_vertex.replace('vFogDepth = - mvPosition.z;',`vFogDepth=-mvPosition.z;vFogG=pow(max(dot(normalize(mvPosition.xyz),(viewMatrix*vec4(${s},0.)).xyz),0.),7.);`);
 K.fog_pars_fragment=K.fog_pars_fragment.replace('varying float vFogDepth;','varying float vFogDepth;varying float vFogG;');
 K.fog_fragment=K.fog_fragment.replace('fogColor, fogFactor','fogColor*(1.+vFogG*smoothstep(130.,215.,fogFar)*vec3(.4,.24,.04)), fogFactor');
 /* Rau genug, dann ist die Spiegelung dasselbe Bild wie das Streulicht: einmal nachsehen statt zweimal. Trifft Boden, Gras, Bäume, Wände */
 K.lights_fragment_maps=K.lights_fragment_maps.replace(/radiance \+= getIBLRadiance\( geometryViewDir, geometryNormal, material\.roughness \);/,m=>`#if defined(STANDARD)&&defined(ENVMAP_TYPE_CUBE_UV)&&!defined(USE_LIGHTMAP)\nif(material.roughness>${isTouch?.55:.93})radiance+=iblIrradiance*RECIPROCAL_PI;else ${m}\n#else\n${m}\n#endif`);
 /* Schatten an Handy und iPad (BasicShadowMap, grafik.js): 4 Proben weich verrechnet statt 17 und mehr. */
 K.shadowmap_pars_fragment=K.shadowmap_pars_fragment.replace('shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );','vec2 sg=shadowMapSize,su=shadowCoord.xy*sg-.5,sf=fract(su),sb=(floor(su)+.5)/sg,se=1./sg;shadow=mix(mix(texture2DCompare(shadowMap,sb,shadowCoord.z),texture2DCompare(shadowMap,sb+vec2(se.x,0.),shadowCoord.z),sf.x),mix(texture2DCompare(shadowMap,sb+vec2(0.,se.y),shadowCoord.z),texture2DCompare(shadowMap,sb+se,shadowCoord.z),sf.x),sf.y);');
 K.tonemapping_fragment=K.tonemapping_fragment.replace('toneMapping( gl_FragColor.rgb );','toneMapping( gl_FragColor.rgb );{vec3 c=gl_FragColor.rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.16),0.);c*=mix(vec3(.94,.98,1.06),vec3(1.03,1.005,.975),smoothstep(0.,.45,l));gl_FragColor.rgb=mix(c,c*c*(3.-2.*c),.14*smoothstep(.01,.12,l));}')}
const HAZE=0xcfe2ee;scene.fog=new THREE.Fog(HAZE,70,300);
const ENV={mt:[]};ENV.hemi=new THREE.HemisphereLight(0xcfe6ff,0x9a6b42,1.25);scene.add(ENV.hemi);
const sun=new THREE.DirectionalLight(0xffdfae,3.3);sun.castShadow=true;
{const c=sun.shadow.camera;c.near=1;c.far=140;sun.shadow.bias=-.0006;sun.shadow.normalBias=.06}
scene.add(sun,sun.target);SCHF=sun.shadow.getFrustum();{const P=Object.getPrototypeOf(Object.getPrototypeOf(sun.shadow)),alt=P.getFrustum;P.getFrustum=function(){const f=alt.call(this);f.sonne=true;return f}} // Schattenbilder erkennt man am Merkmal sonne
const SUN=new THREE.Vector3(...SUNP);
/* Die Sonne wandert mit, aber nur in ganzen Schattenpixeln. Sonst flimmern die Schattenkanten beim Fahren */
const SUNR=new THREE.Vector3(0,1,0).cross(SUN).normalize(),SUNH=SUN.clone().cross(SUNR);
function sonneNach(p){const t=60/sun.shadow.mapSize.x*2,a=Math.round(p.dot(SUNR)/t)*t,b=Math.round(p.dot(SUNH)/t)*t,c=Math.round(p.dot(SUN));
  sun.target.position.copy(SUNR).multiplyScalar(a).addScaledVector(SUNH,b).addScaledVector(SUN,c);sun.position.copy(sun.target.position).addScaledVector(SUN,70)}
const sky=new THREE.Mesh(new THREE.SphereGeometry(1250,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{s:{value:SUN},f:{value:new THREE.Vector3(1,1,1)}},
  vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p;uniform vec3 s,f;void main(){vec3 n=normalize(p);float y=max(n.y,0.);vec3 c=mix(vec3(.81,.89,.94),vec3(.45,.70,.93),smoothstep(0.,.2,y));c=mix(c,vec3(.15,.40,.78),smoothstep(.15,.8,y));c=mix(c,vec3(.34,.27,.2),smoothstep(.05,.4,-n.y));float d=max(dot(n,s),0.);c+=vec3(1.,.75,.4)*(pow(d,400.)*1.5+pow(d,10.)*.25);gl_FragColor=vec4(c*f,1.);}'}));
scene.add(sky);

/* Spiegelung vom Himmel, damit Lack und Scheiben glaenzen */
const PM=new THREE.PMREMGenerator(R);let himmel=null;
function spiegelung(){const s=new THREE.Scene();s.add(sky);const n=PM.fromScene(s,.02,1,1400);scene.add(sky);scene.environment=n.texture;if(himmel)himmel.dispose();himmel=n}
/* Dreck an den Maschinen: fahr = Standort (x, y, z) und wie dreckig (w) je Maschine */
const VZ=7,FAHR={value:Array.from({length:VZ},()=>new THREE.Vector4(0,-99,0,0))},LEHM={value:new THREE.Color(0x7a3a22)},WIND={value:0};
const HANDY=isTouch; // dort (auch am iPad) Flecken aus Sinuswellen statt Rauschen, das läuft pro Bildpunkt vielfach
function dreckig(s){s.uniforms.fahr=FAHR;s.uniforms.lehm=LEHM;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWe,vLo;'+(HANDY?'flat varying vec4 vFa;uniform vec4 fahr[7];':'')).replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvLo=transformed;vWe=(modelMatrix*wq).xyz;'+(HANDY?'vFa=vec4(0.,0.,0.,-1.);float fm=36.;for(int i=0;i<7;i++){vec2 q=vWe.xz-fahr[i].xz;float e=dot(q,q);if(e<fm){fm=e;vFa=fahr[i];}}':''));
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWe,vLo;'+(HANDY?'flat varying vec4 vFa;':'uniform vec4 fahr[7];')+'uniform vec3 lehm;\nfloat feinN,bodenN=9.,schmutz=0.;\nfloat dh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dh(i),dh(i+vec3(1,0,0)),f.x),mix(dh(i+vec3(0,1,0)),dh(i+vec3(1,1,0)),f.x),f.y),mix(mix(dh(i+vec3(0,0,1)),dh(i+vec3(1,0,1)),f.x),mix(dh(i+vec3(0,1,1)),dh(i+vec3(1,1,1)),f.x),f.y),f.z);}'.replace(/float dn\(vec3 p\)\{.*$/,q=>HANDY?'float dn(vec3 p){return .5+.25*sin(p.x*2.1+1.7*sin(p.z*1.3+p.y*.7))+.25*sin(p.y*2.6+p.z*1.9+1.3*sin(p.x*1.1));}':q))
   .replace('#include <color_fragment>','#include <color_fragment>\n'+(HANDY?'float dreckA=0.;if(vFa.w>-.5){float d=distance(vWe.xz,vFa.xz);if(d<4.8){bodenN=vWe.y-vFa.y;schmutz=vFa.w;}if(d<4.&&vFa.w>.01&&vWe.y-vFa.y<4.){float n=dn(vLo*2.7+9.)*2.2+dn(vLo*8.+3.)*.9-1.5;dreckA=vFa.w*(1.-smoothstep(.2,2.3,vWe.y-vFa.y+n*.55))*(1.-smoothstep(3.4,4.,d));}}':'float dreckA=0.;for(int i=0;i<7;i++){vec4 f=fahr[i];float d=distance(vWe.xz,f.xz);if(d<4.8){bodenN=min(bodenN,vWe.y-f.y);schmutz=max(schmutz,f.w);}if(d<4.){float n=dn(vLo*2.7+9.)*2.2+dn(vLo*8.+3.)*.9-1.5;dreckA=max(dreckA,f.w*(1.-smoothstep(.2,2.3,vWe.y-f.y+n*.55))*(1.-smoothstep(3.4,4.,d)));}}')+'\ndiffuseColor.rgb=mix(diffuseColor.rgb,lehm,dreckA*.9);\nfeinN=dn(vLo*1.4+3.);diffuseColor.rgb*=.86+.2*feinN+.08*dn(vLo*vec3(9.,31.,9.));')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 nWe=inverseTransformDirection(normal,viewMatrix);diffuseColor.rgb=mix(diffuseColor.rgb,lehm*1.25+.05,schmutz*.26*smoothstep(.55,1.,nWe.y)*smoothstep(.35,.75,dn(vLo*3.1+5.)));')
   .replace('#include <aomap_fragment>','#include <aomap_fragment>\nfloat unten=smoothstep(-1.,.6,nWe.y)*(.55+.45*smoothstep(.1,1.6,bodenN));reflectedLight.indirectDiffuse*=mix(.42,1.08,unten);reflectedLight.indirectSpecular*=mix(.3,1.,unten);')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(mix(roughnessFactor+(feinN-.5)*.22,1.,dreckA),.05,1.);')}
const mat=(c,o={})=>{const {lack,...q}=o,w=Object.assign({color:c,roughness:.6,metalness:.05,envMapIntensity:.7},q),m=lack&&!schwach?new THREE.MeshPhysicalMaterial({...w,clearcoat:.55,clearcoatRoughness:.18}):new THREE.MeshStandardMaterial(w); // Klarlack nur auf starken Geräten
  m.onBeforeCompile=dreckig;return m};
/* Dunkle Kanten wie getuscht */
const KANTE=new THREE.LineBasicMaterial({color:0x120d09,transparent:true,opacity:.6}),KANTE2=new THREE.LineBasicMaterial({color:0x080504,transparent:true,opacity:.95});
function kanten(o){const l=[];o.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&/Extrude|Cylinder|Box/.test(m.geometry.type)&&!m.children.some(c=>c.isLineSegments))l.push(m)});for(const m of l){m.geometry.computeBoundingSphere();const r=m.geometry.boundingSphere.radius,p=m.geometry.parameters;if(r>.3&&r<40&&!(p&&p.width&&Math.min(p.width,p.height,p.depth)<.09))m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,40),p&&p.width?KANTE2:KANTE))}}
const M={y:mat(0xffa800,{roughness:.42,lack:true}),dk:mat(0x2a2825,{roughness:.8}),st:mat(0x6d6a66,{roughness:.45,metalness:.5}),ch:mat(0xdcdcdc,{roughness:.2,metalness:.8}),gl:mat(0x2c4653,{roughness:.08,metalness:.4}),rd:mat(0xd8391b,{lack:true}),wh:mat(0xf4f0e8),or:mat(0xff5a1f),bl:mat(0x2767a8),dirt:mat(0x96492a,{roughness:1,envMapIntensity:.3}),wood:mat(0x6b4427,{roughness:1}),gold:mat(0xffc83a,{metalness:.7,roughness:.25}),bone:mat(0xefe3c4),dkI:mat(0x2a2825,{roughness:.8})}; // dkI: wie dk, nur für InstancedMesh. Teilen sich beide Sorten ein Material, sucht three in jedem Bild den Shader neu
const shade=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o};
/* Wellblech per Code: Streifen, Kratzer, Rost. art 'v' = senkrechte Wellen (Container), 'h' = waagerechte Ringe (Silo) */
const BLECH={};
function blechMat(farbe,rep,art='v',rost=1){const k=farbe+'_'+rep+art+rost;if(BLECH[k])return BLECH[k];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),h=art==='h';g.fillStyle='#fff';g.fillRect(0,0,128,128);
  for(let i=0;i<8;i++){const p=i*16,gr=h?g.createLinearGradient(0,p,0,p+16):g.createLinearGradient(p,0,p+16,0);gr.addColorStop(0,'rgba(0,0,0,.3)');gr.addColorStop(.45,'rgba(255,255,255,0)');gr.addColorStop(.75,'rgba(255,255,255,.2)');gr.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=gr;h?g.fillRect(0,p,128,16):g.fillRect(p,0,16,128)}
  let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<70;i++){g.fillStyle='rgba('+(110+r()*40|0)+','+(55+r()*20|0)+',25,'+(.03+r()*.09*rost)+')';const a=2+r()*9,b=4+r()*26;g.fillRect(r()*128,r()*128,h?b:a,h?a:b)}
  for(let i=0;i<16;i++){g.strokeStyle='rgba(255,255,255,'+(.06+r()*.1)+')';g.beginPath();const x=r()*128,y=r()*128;g.moveTo(x,y);g.lineTo(x+(r()-.5)*40,y+(r()-.5)*12);g.stroke()}
  const gr=g.createLinearGradient(0,h?0:96,0,128);gr.addColorStop(0,'rgba(100,50,20,0)');gr.addColorStop(1,'rgba(100,50,20,'+.3*rost+')');g.fillStyle=gr;if(!h)g.fillRect(0,96,128,32);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=isTouch?2:4;t.repeat.set(h?1:rep,h?rep:1);
  return BLECH[k]=mat(farbe,{map:t,roughness:.5,metalness:.55})}
function ext(pts,d,m,p,x=0,y=0,z=0,bev=.04){const s=new THREE.Shape(pts.map(a=>new THREE.Vector2(a[0],a[1])));const g=new THREE.ExtrudeGeometry(s,{depth:d-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:8});g.translate(0,0,-d/2+bev);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
const box=(w,hh,d,m,p,x,y,z)=>ext([[-w/2,-hh/2],[w/2,-hh/2],[w/2,hh/2],[-w/2,hh/2]],d,m,p,x,y,z,Math.min(.05,w/5,hh/5,d/5));
/* Je dünner, desto gröber: Ein Zinken von 6 mm braucht drei Seiten, kein rundes Ende. Ein Schneidwerk hat Hunderte davon. Für stab() in modelle.js und farming/bau.js */
const stabForm=(r,l)=>r<.013?new THREE.CylinderGeometry(r*1.1,r*1.1,l,3,1,true):r<.026?new THREE.CapsuleGeometry(r,l,1,5):r<.05?new THREE.CapsuleGeometry(r,l,1,7):new THREE.CapsuleGeometry(r,l,3,r<.09?8:10);
const cyl=(r,l,m,p,x,y,z,ax='z',n=18)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,n),m);if(ax==='z')o.rotation.x=Math.PI/2;if(ax==='x')o.rotation.z=Math.PI/2;o.position.set(x,y,z);p.add(o);return o};

/* ---------- Bündeln: viele Einzelteile werden wenige Meshes, denn jedes Mesh ist ein eigener Auftrag an die Grafikkarte ----------
   Alles, was sich nicht gegeneinander bewegt (BEWEGT) und sich nur in Farbe und Glanz unterscheidet, wird ein Stück: Farbe, Rauheit und Metall stehen dann je Eckpunkt.
   Schatten wirft je Gruppe ein eigenes Stück ohne Farbe (geometry.nurSch), das im Bild selbst nie gezeichnet wird.
   Ändert sich später die Farbe eines Materials (Firmenfarbe, Lack), trägt fusTakt() sie nach. Bekommt ein Material später Leuchten oder Durchsicht, braucht es userData.eigen=true */
const FUS=new Map(),FUSW=new Map(),NURSCH=new THREE.MeshBasicMaterial();
const fusKey=m=>m.type==='MeshStandardMaterial'&&!['map','alphaMap','normalMap','bumpMap','roughnessMap','metalnessMap','emissiveMap','aoMap','envMap','transparent','alphaTest','vertexColors','polygonOffset','wireframe'].some(k=>m[k])&&m.opacity===1&&m.depthWrite&&m.depthTest&&m.visible&&m.colorWrite&&!m.userData.eigen&&!m.emissive.getHex()&&(m.onBeforeCompile===dreckig||!Object.hasOwn(m,'onBeforeCompile'))?[m.side,m.shadowSide,+m.flatShading,m.envMapIntensity,+m.fog,+m.dithering,m.onBeforeCompile===dreckig?1:0].join():'';
function fusMat(m){const k=fusKey(m);if(!k)return null;let f=FUS.get(k);if(!f){const d=m.onBeforeCompile===dreckig;f=new THREE.MeshStandardMaterial({vertexColors:true,side:m.side,shadowSide:m.shadowSide,flatShading:m.flatShading,envMapIntensity:m.envMapIntensity,fog:m.fog,dithering:m.dithering});
  f.onBeforeCompile=s=>{if(d)dreckig(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 rm;varying vec2 vRm;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRm=rm.xy;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRm;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vRm.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRm.y;')};
  f.customProgramCacheKey=()=>'fus'+(d?1:0);FUS.set(k,f)}return f}
const fusStand=m=>m.color.getHex()+m.roughness*1e8+m.metalness*1e11;
function fusFarbe(g,m,a,n){const c=g.attributes.color,r=g.attributes.rm,q=v=>Math.round(clamp(v,0,1)*65535),x=q(m.color.r),y=q(m.color.g),z=q(m.color.b),u=Math.round(m.roughness*255),w=Math.round(m.metalness*255);for(let i=a;i<a+n;i++){c.array[i*4]=x;c.array[i*4+1]=y;c.array[i*4+2]=z;r.array[i*4]=u;r.array[i*4+1]=w}c.needsUpdate=r.needsUpdate=true}
function fusTakt(){for(const [m,e] of FUSW){const s=fusStand(m);if(s===e.s)continue;e.s=s;e.g=e.g.filter(([r,a,n])=>{const g=r.deref();if(g)fusFarbe(g,m,a,n);return!!g});if(!e.g.length)FUSW.delete(m);fusTakt.neu=1}}
/* Verschmolzene Stücke haben ihre großen Teile vorn (grob: Halbmesser und Ende je Teil). Aus der Ferne wird nur der vordere Teil gezeichnet, Griffe und Schrauben sind dort kleiner als ein paar Pixel.
   onAfterRender macht es wieder ganz, denn Kopien teilen sich die Geometrie */
const grobV=new THREE.Vector3();
function grobAn(r,s,c,geo){const g=this.grob;if(!KLEIN.q||c!==cam)return;if(!geo.boundingSphere)geo.computeBoundingSphere();const b=geo.boundingSphere,d=grobV.copy(b.center).applyMatrix4(this.matrixWorld).distanceTo(c.position)-b.radius,q=d*KLEIN.q;if(q<=g.r[g.r.length-1])return;
  let a=0,e=g.r.length-1;while(a<e){const m=a+e>>1;if(g.r[m]<q)e=m;else a=m+1}geo.drawRange.count=a?g.n[a-1]:g.n[0]}
const grobAus=(r,s,c,geo)=>{geo.drawRange.count=Infinity};
/* Dreiecke als Liste von Eckpunkten: Ecken, die sich Dreiecke teilen, liegen nur einmal im Speicher und werden nur einmal gerechnet. Darum nie toNonIndexed() ohne Not.
   Bei grob zählt n in dieser Liste, v zählt die Eckpunkte. teile (Farben) zählt immer Eckpunkte */
const dreiListe=(n,m)=>m<65536?new Uint16Array(n):new Uint32Array(n);
const buM=new THREE.Matrix4(),buN=new THREE.Matrix3(),buV=new THREE.Vector3();
function buendeln(w){w.updateMatrixWorld(true);const weg=[],neu=[];
  const gruppe=g=>{const T=new Map(),inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
    const rein=o=>{for(const c of [...o.children]){if(!c.visible||c.userData.einzeln||c.isInstancedMesh||c.isSprite)continue;if(BEWEGT.has(c)){gruppe(c);continue}
        if(c.isMesh&&c.geometry.nurSch){weg.push([o,c]);continue}
        if(c.isMesh||c.isLineSegments){const wirft=c.castShadow||!!c.wirft,f=c.isMesh?c.geometry.teile?c.material:fusMat(c.material):null,k=f?f.uuid+wirft+c.receiveShadow:c.material;let e=T.get(k);if(!e)T.set(k,e={mat:f||c.material,fus:!!f,li:!!c.isLineSegments,wirft,emp:c.receiveShadow,l:[]});e.l.push([c,inv.clone().multiply(c.matrixWorld)]);weg.push([o,c])}rein(c)}};rein(g);
    const wirft=[];
    for(const {mat,fus,li,wirft:wf,emp,l} of T.values()){const gro=new Map();if(!li){for(const e of l){const q=e[0].geometry;if(!q.boundingSphere)q.computeBoundingSphere();gro.set(e,q.boundingSphere.radius*e[1].getMaxScaleOnAxis())}l.sort((a,b)=>gro.get(b)-gro.get(a))}const gs=l.map(([c])=>li&&c.geometry.index?c.geometry.toNonIndexed():c.geometry);let n=0,nd=0;for(const q of gs){n+=q.attributes.position.count;nd+=(q.index||q.attributes.position).count}
      const enden=[],vEnd=[],ix=gs.some(q=>q.index)?dreiListe(nd,n):null;let d=0;const ps=new Float32Array(n*3),no=li?null:new Float32Array(n*3),uv=li||fus?null:new Float32Array(n*2),teile=[];let a=0;
      gs.forEach((q,i)=>{const p=q.attributes.position,m=l[i][1],alt=l[i][0].geometry.teile;for(let k=0;k<p.count;k++){buV.fromBufferAttribute(p,k).applyMatrix4(m).toArray(ps,(a+k)*3)}
        if(!li){buN.getNormalMatrix(m);const s=q.attributes.normal;for(let k=0;k<p.count;k++)buV.fromBufferAttribute(s,k).applyMatrix3(buN).normalize().toArray(no,(a+k)*3);if(uv&&q.attributes.uv)uv.set(q.attributes.uv.array,a*2)}if(fus)for(const [m2,a2,n2] of alt||[[l[i][0].material,0,p.count]])teile.push([m2,a+a2,n2]);if(ix){if(q.index){const s=q.index.array;for(let k=0;k<s.length;k++)ix[d++]=a+s[k]}else for(let k=0;k<p.count;k++)ix[d++]=a+k}a+=p.count;vEnd.push(a);enden.push(ix?d:a)});
      const G2=new THREE.BufferGeometry();if(ix)G2.setIndex(new THREE.BufferAttribute(ix,1));G2.setAttribute('position',new THREE.BufferAttribute(ps,3));if(!li)G2.setAttribute('normal',new THREE.BufferAttribute(no,3));if(uv)G2.setAttribute('uv',new THREE.BufferAttribute(uv,2));
      if(fus){G2.setAttribute('color',new THREE.BufferAttribute(new Uint16Array(n*4).fill(65535),4,true));G2.setAttribute('rm',new THREE.BufferAttribute(new Uint8Array(n*4),4,true));G2.teile=teile;const r=new WeakRef(G2);for(const [m,a2,n2] of teile){fusFarbe(G2,m,a2,n2);let e=FUSW.get(m);if(!e)FUSW.set(m,e={s:fusStand(m),g:[]});e.g.push([r,a2,n2]);if(e.g.length>200&&e.g.length%64===0)e.g=e.g.filter(q=>q[0].deref())}}
      const o=li?new THREE.LineSegments(G2,mat):new THREE.Mesh(G2,mat);o.castShadow=!li&&(fus?wf:l[0][0].castShadow||!!l[0][0].wirft);o.receiveShadow=!li&&(fus?emp:l[0][0].receiveShadow);if(!li&&l.length>3){o.grob={r:Float32Array.from(l,e=>gro.get(e)),n:Uint32Array.from(enden),v:Uint32Array.from(vEnd)};o.onBeforeRender=grobAn;o.onAfterRender=grobAus}o.von=g;g.add(o);neu.push(o);if(o.castShadow&&mat.side===THREE.FrontSide&&!mat.alphaTest)wirft.push(o)}
    if(wirft.length>1){let n=0,d=0;const gross=o=>{const G=o.geometry,p=G.attributes.position.array,x=G.index&&G.index.array,g=o.grob;if(!g)return[p,x];let e=g.r.length;while(e>1&&g.r[e-1]<KLEINS)e--;return[p.subarray(0,g.v[e-1]*3),x&&x.subarray(0,g.n[e-1])]},l=wirft.map(gross);for(const [p,x] of l){n+=p.length;d+=x?x.length:p.length/3}const ps=new Float32Array(n),ix=dreiListe(d,n/3);n=d=0;for(const [p,x] of l){const a=n/3;ps.set(p,n);n+=p.length;if(x)for(let k=0;k<x.length;k++)ix[d++]=a+x[k];else for(let k=a;k<n/3;k++)ix[d++]=k}for(const o of wirft){o.castShadow=false;o.wirft=true}
      const G3=new THREE.BufferGeometry();G3.setIndex(new THREE.BufferAttribute(ix,1));G3.setAttribute('position',new THREE.BufferAttribute(ps,3));G3.nurSch=true;const o=new THREE.Mesh(G3,NURSCH);o.castShadow=true;o.von=g;g.add(o);neu.push(o)}};
  gruppe(w);for(const [p,c] of weg)p.remove(c);w.updateMatrixWorld(true);return{weg,neu}}
/* Erd-Textur */
const tex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#dcdcdc';g.fillRect(0,0,256,256);
  for(let i=0;i<5200;i++){const v=150+Math.random()*105|0,r=Math.random()**3*4+.6;g.fillStyle=`rgba(${v},${v},${v},.55)`;g.beginPath();g.arc(Math.random()*256,Math.random()*256,r,0,7);g.fill()}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=isTouch?2:8;return t})();
/* Boden: Kacheln von 64 mal 64 Feldern. remesh() schreibt direkt hinein, eine zweite Kopie der ganzen Karte gibt es nicht (Handys werfen die Seite sonst aus dem Speicher).
   Eng gepackt: Normale als x und z (y rechnet der Shader), Farbe als Wurzel in 8 Bit (FMAX ist die hellste), Belag 0 bis 2 in 8 Bit, die Texturlage kommt aus dem Ort */
const TKB=4,TK=CH*TKB,TKR=TK*C*.7072,TN2=Math.ceil((N-1)/TK),FMAX=1.5,boden=[];
/* Splitt: kantige Steine, dicht gepackt. Jeder Stein ist eine schräge Platte. R und G: Neigung, B: Höhe (zur Fuge hin tiefer), A: Helligkeit. Eine Kachel ist 4,2 m breit */
const SPLITT=(()=>{const S=512,Q=24,d=new Uint8Array(S*S*4),px=[],w=(i,j)=>((j+Q)%Q)*Q+(i+Q)%Q;for(let j=0;j<Q;j++)for(let i=0;i<Q;i++)px.push([.08+hash(i+.3,j+51)*.84,.08+hash(i+77,j+.7)*.84,hash(i+5,j+133)*6.283,.35+.65*hash(i+201,j+9),hash(i+31,j+301),.75+.5*hash(i+400,j+12)]);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S*Q,v=y/S*Q,ci=u|0,cj=v|0;let a=9,b=9,p=null,dx=0,dz=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=px[w(ci+i,cj+j)],ex=u-ci-i-q[0],ez=v-cj-j-q[1],m=(Math.abs(ex*Math.cos(q[2])+ez*Math.sin(q[2]))*q[5]+Math.hypot(ex,ez))*.55;if(m<a){b=a;a=m;p=q;dx=ex;dz=ez}else if(m<b)b=m}
    const c=Math.cos(p[2]),s=Math.sin(p[2]),knick=dx*s-dz*c>.1?-.55:1,rand=clamp((b-a)/.11,0,1),o=(y*S+x)*4,hoch=clamp(.3+.45*p[4]+(dx*c+dz*s)*p[3]*.5,0,1)*(.35+.65*rand);
    d[o]=127.5+127*c*p[3]*knick;d[o+1]=127.5+127*s*p[3]*knick;d[o+2]=255*hoch;d[o+3]=255*(.25+.75*p[4])*(.55+.45*rand)}
  const t=new THREE.DataTexture(d,S,S,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=isTouch?2:8;t.needsUpdate=true;return t})();
const bodenMat=new THREE.MeshStandardMaterial({vertexColors:true,map:tex,bumpScale:3,roughness:1,envMapIntensity:.35}),BELN={value:1};
/* Weicher Schatten unter den Maschinen, je Eckpunkt vom Boden gerechnet, darum auch am Handy ohne echte Schatten drin.
   KON.a: x, z und Blickrichtung, KON.b: halbe Länge, halbe Breite, Höhe, Stärke. Die Liste liefert konListe (start.js) mit Kästen {x,z,fx,fz,l,b,y} */
const KONN=8,KON={a:{value:Array.from({length:KONN},()=>new THREE.Vector4(0,0,1,0))},b:{value:Array.from({length:KONN},()=>new THREE.Vector4(1,1,-99,0))}};
let konListe=()=>[];
function konTakt(){const p=cam.position,s=G.schatten?.42:.8,l=konListe().map(k=>[(k.x-p.x)**2+(k.z-p.z)**2,k]).filter(q=>q[0]<10000).sort((a,b)=>a[0]-b[0]);for(let i=0;i<KONN;i++){const k=l[i]&&l[i][1];if(!k){KON.b.value[i].w=0;continue}KON.a.value[i].set(k.x,k.z,k.fx,k.fz);KON.b.value[i].set(k.l,k.b,k.y,s*(1-smooth(65,100,Math.sqrt(l[i][0]))))}}
/* Belag (Teer, Schotter, Feldweg) wird im Shader ueber die Erde gemischt: scharfe Kanten, Koernung, Steine */
bodenMat.onBeforeCompile=s=>{s.uniforms.beln=BELN;s.uniforms.splitt={value:SPLITT};s.uniforms.konA=KON.a;s.uniforms.konB=KON.b;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 belag;varying vec4 vBel;varying vec2 vWp;varying float vKon;uniform vec4 konA['+KONN+'],konB['+KONN+'];').replace('#include <begin_vertex>','#include <begin_vertex>\nvBel=belag*2.;vWp=position.xz;vKon=1.;vec2 kw=position.xz-cameraPosition.xz;if(dot(kw,kw)<12100.)for(int i=0;i<'+KONN+';i++){vec4 a=konA[i],b=konB[i];if(b.w>0.){vec2 d=position.xz-a.xy;d=abs(vec2(dot(d,a.zw),dot(d,vec2(-a.w,a.z))))-b.xy;float e=length(max(d,0.))+min(max(d.x,d.y),0.);vKon*=1.-b.w*smoothstep(1.,-.45,e)*smoothstep(2.6,.4,abs(b.z-position.y));}}')
   .replace('#include <uv_vertex>',`vec2 bUv=vec2(position.x+${H.toFixed(3)},position.z-(${Z0.toFixed(3)}))/3.;\n#ifdef USE_MAP\nvMapUv=bUv;\n#endif\n#ifdef USE_BUMPMAP\nvBumpMapUv=bUv;\n#endif`)
   .replace('#include <color_vertex>',`#include <color_vertex>\nvColor.rgb*=vColor.rgb*${FMAX.toFixed(2)};`)
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal.x,sqrt(max(0.,1.-dot(normal.xy,normal.xy))),normal.y);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vBel;varying vec2 vWp;varying float vKon;uniform float beln;uniform sampler2D splitt;vec2 kipp=vec2(0.);')
   .replace('#include <color_fragment>','#include <color_fragment>\nfloat mTe=0.;\nif(vBel.x+vBel.y+vBel.z+vBel.w>.02){float nzA=beln>.5?texture2D(map,vWp*1.7).r:.5;float nzB=beln>.5?texture2D(map,vWp*mix(2.6,4.6,vBel.z)+.37).r:.5;\nmTe=smoothstep(.42,.58,vBel.x+(nzA-.5)*.5);float mSc=0.,mFe=smoothstep(.55,.8,vBel.z)*(1.-mTe)*(1.-mSc)*(1.-smoothstep(.2,.6,vBel.y));\nvec4 sp=texture2D(splitt,vWp*.238),sq=texture2D(splitt,vWp.yx*.091+.31);\nmSc=smoothstep(-.05,.05,vBel.y*1.3-.12-(1.-sp.b)*.95)*step(.03,vBel.y)*(1.-mTe);\nfloat lo=smoothstep(-.08,.08,vBel.w*1.35-.1-(1.-sq.b)*.95)*step(.03,vBel.w)*(1.-mSc)*(1.-mTe)*(1.-smoothstep(.45,.75,vBel.z));\nkipp=(sp.rg*2.-1.)*mSc*mix(.95,.2,smoothstep(.55,.95,vBel.z))+(sq.rg*2.-1.)*lo*.85+(sp.gr*2.-1.)*lo*.16;\ndiffuseColor.rgb*=1.-lo*(.5-.8*sq.a*(.55+.45*sq.b));\nvec3 cSc=mix(vec3(.36,.355,.345),vec3(.33,.33,.325),vBel.z)*(.45+.95*sp.a)*(.9+.2*nzB);\n\nfloat bt=smoothstep(1.3,1.8,vBel.w);vec2 fu=abs(fract(vWp*.25)-.5);vec3 cTe=mix(vec3(.065,.068,.075)*(.8+.5*nzB),vec3(.42,.41,.385)*(.86+.28*nzB)*(1.-.35*smoothstep(.487,.495,max(fu.x,fu.y))),bt);\ndiffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.1,1.03,.9),mFe*.7);diffuseColor.rgb=mix(diffuseColor.rgb,cSc,mSc);diffuseColor.rgb=mix(diffuseColor.rgb,cTe,mTe);}')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(kipp.x,0.,kipp.y,0.)).xyz);')
   .replace('#include <roughnessmap_fragment>','diffuseColor.rgb*=vKon;\n#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,mix(.5,.85,smoothstep(1.3,1.8,vBel.w)),mTe);')};
/* Ferne Kacheln mit weniger Dreiecken. Innen das Raster der Stufe (2, 4 oder 8 Felder), am Rand gilt die feinere Stufe der beiden Nachbarn, darum passt es immer aneinander.
   Die Eckpunkte bleiben dieselben, nur die Liste der Dreiecke wechselt. Das Wasser (wasser.js) hat dieselben Kacheln und nimmt dieselben Listen */
const BLISTE=new Map();
function bodenListe(w,d,st,r){const key=[w,d,st,...r].join();let l=BLISTE.get(key);if(l)return l;const W=w-1,D=d-1,s=1<<st,ix=[],k=(i,j)=>j*w+i;
  for(let j=s;j<D-s;j+=s)for(let i=s;i<W-s;i+=s)ix.push(k(i,j),k(i,j+s),k(i+s,j),k(i+s,j),k(i,j+s),k(i+s,j+s));
  for(let e=0;e<4;e++){const L=e&1?D:W,q=1<<r[e],p=(u,v)=>e===0?k(u,v):e===1?k(W-v,u):e===2?k(W-u,D-v):k(v,D-u);let a=0,b=s;while(a<L||b<L-s){if(b>=L-s||a<L&&a+q-b<=b+s-a){ix.push(p(a,0),p(b,s),p(a+q,0));a+=q}else{ix.push(p(a,0),p(b,s),p(b+s,s));b+=s}}}
  l=new THREE.BufferAttribute(new Uint16Array(ix),1);BLISTE.set(key,l);return l}
let bodenVoll=null; // volle Kacheln teilen sich eine Dreiecksliste
for(let b=0;b<TN2;b++)for(let a=0;a<TN2;a++){const i0=a*TK,j0=b*TK,w=Math.min(TK,N-1-i0)+1,d=Math.min(TK,N-1-j0)+1,g=new THREE.BufferGeometry(),ps=new Float32Array(w*d*3),ix=[];
  for(let j=0;j<d;j++)for(let i=0;i<w;i++){const k=j*w+i;ps[k*3]=-H+(i0+i)*C;ps[k*3+2]=Z0+(j0+j)*C;if(i<w-1&&j<d-1)ix.push(k,k+w,k+1,k+1,k+w,k+w+1)}
  if(w<=TK||d<=TK)g.setIndex(ix);else if(bodenVoll)g.setIndex(bodenVoll);else{g.setIndex(ix);bodenVoll=g.index}const t={g,i0,j0,w,d,st:0,key:0,ix:g.index,a0:1e9,a1:-1,da:false};
  t.position=new THREE.BufferAttribute(ps,3);t.normal=new THREE.BufferAttribute(new Int16Array(w*d*2),2,true);t.color=new THREE.BufferAttribute(new Uint8Array(w*d*4).fill(255),4,true);t.belag=new THREE.BufferAttribute(new Uint8Array(w*d*4),4,true);
  t.at=[t.position,t.normal,t.color,t.belag];for(const n of ['position','normal','color','belag'])g.setAttribute(n,t[n].setUsage(THREE.DynamicDrawUsage));t.position.onUpload(()=>t.da=true);
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(-H+(i0+w/2)*C,1,Z0+(j0+d/2)*C),TKR+6);const m=new THREE.Mesh(g,bodenMat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=m.matrixWorldAutoUpdate=false;scene.add(m);t.m=m;boden.push(t);
  /* Schatten wirft auf schwachen Geräten ein gröberes Stück mit denselben Eckpunkten, ein Viertel der Dreiecke. Im Bild wird es nie gezeichnet (nurSch) */
  if(schwach){const q=new THREE.BufferGeometry();q.setAttribute('position',t.position);q.setIndex(bodenListe(w,d,1,[0,0,0,0]));q.boundingSphere=g.boundingSphere;q.nurSch=true;const s=new THREE.Mesh(q,NURSCH);s.castShadow=true;m.castShadow=false;s.matrixAutoUpdate=s.matrixWorldAutoUpdate=false;scene.add(s);t.sch=s}}
/* Boden in der Ferne: Kacheln, die samt allen Nachbarn auf der gröbsten Stufe sind, brauchen nur jeden achten Punkt. Diese Punkte liegen noch einmal in FB (klein), gezeichnet werden je vier mal vier Kacheln mit einem Auftrag.
   bodenFeld() schreibt mit hinein, die Dreiecke eines Stücks werden nur neu gelegt, wenn eine seiner Kacheln dazukommt oder wegfällt */
const FBS=8,FBN=(N-1)/FBS+1,FBK=4,FBZ=Math.ceil(TN2/FBK),FB={p:new Float32Array(FBN*FBN*3),n:new Int16Array(FBN*FBN*2),c:new Uint8Array(FBN*FBN*4),b:new Uint8Array(FBN*FBN*4),a0:1e9,a1:-1,da:false,m:[]};
for(let j=0,o=0;j<FBN;j++)for(let i=0;i<FBN;i++,o+=3){FB.p[o]=-H+i*FBS*C;FB.p[o+2]=Z0+j*FBS*C}
FB.at=[new THREE.BufferAttribute(FB.p,3),new THREE.BufferAttribute(FB.n,2,true),new THREE.BufferAttribute(FB.c,4,true),new THREE.BufferAttribute(FB.b,4,true)];FB.at.forEach(a=>a.setUsage(THREE.DynamicDrawUsage));FB.at[0].onUpload(()=>FB.da=true);
for(let n=0;n<FBZ*FBZ;n++){const g=new THREE.BufferGeometry();['position','normal','color','belag'].forEach((k,i)=>g.setAttribute(k,FB.at[i]));g.boundingSphere=new THREE.Sphere();const m=new THREE.Mesh(g,bodenMat);m.matrixAutoUpdate=m.matrixWorldAutoUpdate=m.visible=false;m.stand='';scene.add(m);FB.m.push(m)}
function bodenFern(){for(let n=0;n<FB.m.length;n++){const m=FB.m[n],a0=n%FBZ*FBK,b0=(n/FBZ|0)*FBK,l=[];for(let b=b0;b<Math.min(TN2,b0+FBK);b++)for(let a=a0;a<Math.min(TN2,a0+FBK);a++)if(boden[b*TN2+a].fern)l.push(b*TN2+a);
    m.visible=l.length>0;if(!l.length)continue;let lo=1e9,hi=-1e9;for(const q of l){const u=boden[q].g.boundingSphere;lo=Math.min(lo,u.center.y-u.radius+TKR);hi=Math.max(hi,u.center.y+u.radius-TKR)}m.geometry.boundingSphere.set(tmpV.set(-H+(a0+FBK/2)*TK*C,(lo+hi)/2,Z0+(b0+FBK/2)*TK*C),TKR*FBK+(hi-lo)/2+1);
    const k=l.join();if(k===m.stand)continue;m.stand=k;const ix=[];for(const q of l){const t=boden[q],i0=t.i0/FBS,j0=t.j0/FBS,i1=i0+(t.w-1)/FBS,j1=j0+(t.d-1)/FBS;for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const e=j*FBN+i;ix.push(e,e+FBN,e+1,e+1,e+FBN,e+FBN+1)}}
    const alt=m.geometry.index;if(alt&&alt.array.length>=ix.length){alt.array.set(ix);alt.needsUpdate=true}else m.geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(FBK*FBK*(TK/FBS)**2*6),1).setUsage(THREE.DynamicDrawUsage)),m.geometry.index.array.set(ix);m.geometry.setDrawRange(0,ix.length)}}
const tmpV=new THREE.Vector3();
const BFERN=schwach?[34,70,135]:[52,105,200],bRand=[0,0,0,0];
function bodenStufen(){const weg=scene.fog.far+14,p=cam.position;for(const t of boden){const c=t.g.boundingSphere.center,d=Math.hypot(c.x-p.x,c.y-p.y,c.z-p.z)-TKR;t.nah=d<weg;let s=0;while(s<3&&d>BFERN[s]+(t.st>s?-3:3))s++;t.st=s}
  for(let n=0;n<boden.length;n++){const t=boden[n];t.fern=false;t.m.visible=t.nah;if(!t.nah)continue;const a=n%TN2,b=n/TN2|0,s=t.st,f=(da,q)=>da?Math.min(s,boden[q].st):s;
    if(s){bRand[0]=f(b>0,n-TN2);bRand[1]=f(a<TN2-1,n+1);bRand[2]=f(b<TN2-1,n+TN2);bRand[3]=f(a>0,n-1)}const key=s?1+s+4*(bRand[0]+4*(bRand[1]+4*(bRand[2]+4*bRand[3]))):0;
    if(key!==t.key){t.key=key;t.g.setIndex(s?bodenListe(t.w,t.d,s,bRand):t.ix)}
    if(s===3&&bRand[0]+bRand[1]+bRand[2]+bRand[3]===12){t.fern=true;t.m.visible=false}}bodenFern()}
/* Nur die Zeilen zur Grafikkarte schicken, die sich geändert haben. Steht noch eine alte Meldung aus (Kachel war nicht im Bild), kommen beide zusammen. three setzt count nach dem Hochladen auf -1 */
function bodenKacheln(){if(FB.a1>=0){for(const a of FB.at){if(FB.da){const u=a.updateRange,z=FBN*a.itemSize;let o=FB.a0*z,e=(FB.a1+1)*z;if(u.count>=0){o=Math.min(o,u.offset);e=Math.max(e,u.offset+u.count)}u.offset=o;u.count=e-o}a.needsUpdate=true}FB.a0=1e9;FB.a1=-1}
  for(const t of boden){if(t.a1<0)continue;const Y=t.position.array;let lo=1e9,hi=-1e9;for(let y=1,e=Y.length;y<e;y+=3){const v=Y[y];if(v<lo)lo=v;if(v>hi)hi=v}
    for(const a of t.at){if(t.da){const u=a.updateRange,z=t.w*a.itemSize;let o=t.a0*z,e=(t.a1+1)*z;if(u.count>=0){o=Math.min(o,u.offset);e=Math.max(e,u.offset+u.count)}u.offset=o;u.count=e-o}a.needsUpdate=true}
    t.a0=1e9;t.a1=-1;const b=t.g.boundingSphere;b.center.y=(lo+hi)/2;b.radius=TKR+.15+(hi-lo)/2}}
/* Ein Feld in seine Kachel schreiben: Höhe y, Normale (nx, nz), Farbe aus tmp und Belag aus wgT (beides von paint) */
function bodenFeld(t,i,j,y,nx,nz){const q=(j-t.j0)*t.w+i-t.i0,c=t.color.array,b=t.belag.array,n=t.normal.array;t.position.array[q*3+1]=y;n[q*2]=nx*32767;n[q*2+1]=nz*32767;
  for(let e=0;e<4;e++)b[q*4+e]=Math.min(255,wgT[e]*127.5+.5);c[q*4]=Math.min(255,Math.sqrt(tmp.r/FMAX)*255+.5);c[q*4+1]=Math.min(255,Math.sqrt(tmp.g/FMAX)*255+.5);c[q*4+2]=Math.min(255,Math.sqrt(tmp.b/FMAX)*255+.5);if(j-t.j0<t.a0)t.a0=j-t.j0;if(j-t.j0>t.a1)t.a1=j-t.j0;
  if(!(i%FBS||j%FBS)){const J=j/FBS,f=J*FBN+i/FBS;FB.p[f*3+1]=y;FB.n[f*2]=n[q*2];FB.n[f*2+1]=n[q*2+1];for(let e=0;e<4;e++){FB.b[f*4+e]=b[q*4+e];FB.c[f*4+e]=c[q*4+e]}if(J<FB.a0)FB.a0=J;if(J>FB.a1)FB.a1=J}}
/* Farbe (linear) und Normale von Feld k zurücklesen, für die Übersichtskarte */
const bodenLies=[0,0,0,0,0,0];function bodenWert(k){const i=k%N,j=k/N|0,t=boden[Math.min(TN2-1,j/TK|0)*TN2+Math.min(TN2-1,i/TK|0)],q=(j-t.j0)*t.w+i-t.i0,c=t.color.array,n=t.normal.array,L=bodenLies;for(let e=0;e<3;e++)L[e]=(c[q*4+e]/255)**2*FMAX;L[3]=n[q*2]/32767;L[5]=n[q*2+1]/32767;L[4]=Math.sqrt(Math.max(0,1-L[3]*L[3]-L[5]*L[5]));return L}
const col=x=>new THREE.Color(x);
const SILO={x:30,z:-34.5};
const G1=col(0x5c9a34),G2=col(0x93b94a),LAY=[[0,col(0x5c2c1b)],[.6,col(0x96492a)],[2,col(0xb25a2f)],[3.6,col(0xc2733f)],[4.8,col(0x8f8981)],[12,col(0x77726d)]],LO=col(0x9b6636),YD=col(0xb5a48c);
const tmp=new THREE.Color(),wgT=[0,0,0,0]; // wgT: Teer, Kies, fest, lockere Erde
const GRAV=col(0xa3a19c),MUD=col(0x47291a),SAND=col(0xe0b970),STONE=col(0x98918a),STON2=col(0x746d68),CONC=col(0xb9b5ac),TAR=col(0x2f3033),ICE=col(0x9cc7dc),ICE2=col(0xd6ecf4),LINE=col(0xf6f2e6),SW1=col(0x646a2e),SW2=col(0x4d4526);
const mixCol=(o,g,m,s)=>o.copy(LO).lerp(GRAV,g).lerp(MUD,m).lerp(SAND,s);
const SCHNEEH=RIESE?26:33; // ab hier liegt oben auf den Bergen Schnee
const tmp2=new THREE.Color(),FIRN=col(0xeef3f8);
let hofFarbe=()=>YD; // Farbe vom Hofboden, platz.js malt Straße und Platz hinein
function paint(k){const g=grain[k]*B8,z=Z0+(k/N|0)*C,d=h0[k]-h[k]+loose[k]+(g-.5)*.5,b=bio[k],L=loose[k];
  if(b===4)tmp.copy(CONC);else if(b===2){tmp.copy(SAND);if(pfad[k]&&h[k]>h0[k]-.3)tmp.lerp(LO,.3+.3*g)}else if(b===5)tmp.copy(SAND).multiplyScalar(.62+.1*Math.sin(h0[k]*60+g*4));else if(b===8)tmp.copy(ICE).lerp(ICE2,smooth(.45,.7,g));else if(b===3)tmp.copy(STONE).lerp(STON2,.5+.5*Math.sin(h[k]*5+g*2.5));
  else{let a=LAY[0],q=LAY[1];for(let i=1;i<LAY.length-1&&d>LAY[i][0];i++){a=LAY[i];q=LAY[i+1]}
    tmp.copy(a[1]).lerp(q[1],clamp((d-a[0])/(q[0]-a[0]),0,1));if(b===1&&h[k]-L>mb[k])tmp.lerp(MUD,.85-.5*B8*trock[k])}
  if(map===10&&pfad[k]===2&&(d<.8||fix[k]&&h[k]>=1))tmp.lerp(tmp2.setHex(0xa39884).multiplyScalar(.82+.3*Math.sin(g*9)*.5),.86*(fix[k]&&h[k]>=1?1:smooth(.8,.3,d))); // Bauplätze in der Stadt: grauer, festgefahrener Schotterboden
  if(L>.02)tmp.lerp(mixCol(tmp2,gr[k]*.2,mu[k],sa[k]),clamp(L*(gr[k]>.4?9:5),0,gr[k]+mu[k]+sa[k]>.3?.96:.65));
  const hd=hofD(-H+k%N*C,z);if(hd<1)tmp.lerp(hofFarbe(-H+k%N*C,z),smooth(1,-.5,hd+g)*clamp(1-L*5,0,1));
  const wv=(ww[k]*.7*B8+wild[k]*.3)*(b===1?1:1-wn[k]*B8*.97); // unter Wasser kein Gras, sondern Erde oder Sand
  if(wv>.05&&b!==2&&b!==4){if(b===1)tmp2.copy(SW2).lerp(SW1,g);else tmp2.copy(G1).lerp(G2,g);tmp.lerp(tmp2,clamp(wv*1.2,0,1)*(b===3?smooth(.5,.62,g)*.8:1))}
  const wet=Math.max(smooth(0,.12,wd[k]),smooth(wl[k]+.55,wl[k]+.05,h[k])*(1-trock[k]*B8));tmp.multiplyScalar((.8+g*.38)*(1-.35*B8*tw[k]*(1-gr[k]*.7))*(1-.5*wet)*(1-.1*comp[k]));
  {const e=erzHier(k,h[k]);if(e&&L<.05)tmp.lerp(tmp2.setHex(ERZ[e].farbe),smooth(.3,.6,g)*.85+.1);else if(h[k]>SCHNEEH&&L<.3&&b!==1)tmp.lerp(FIRN,smooth(SCHNEEH,SCHNEEH+8,h[k]+g*7)*(h[k]>h0[k]-.15?.92:0))} // Erz schimmert durch, oben liegt Schnee
  wgT[0]=rw[k]*B8;wgT[1]=gw[k]*B8;wgT[2]=cb[k]*B8;wgT[3]=road[k]===2||rw[k]>51&&(road[k-1]===2||road[k+1]===2||road[k-N]===2||road[k+N]===2)?2:b===4?0:clamp(L*6,0,1)*(1-.75*sa[k])*(1-.5*mu[k])}

/* Grasbueschel */
const TN0=isTouch?9000:15000,TN=(isTouch?85000:380800)*(RIESE?1.4:1)|0,tufts=Array.from({length:CN*CN},()=>[]),halme=[];
const tuftGeo=(()=>{const v=[];for(let i=0;i<7;i++){const a=i*2.4,q=.05+i*.022,x=Math.cos(a)*q,z=Math.sin(a)*q;v.push(x-.04*Math.sin(a),0,z+.04*Math.cos(a),x+.04*Math.sin(a),0,z-.04*Math.cos(a),x*2.6,.4+.09*(i%3),z*2.6)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));return g})();
const tuftMat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1,envMapIntensity:.4});
tuftMat.onBeforeCompile=s=>{s.uniforms.wind=WIND;s.uniforms.fahr=FAHR; // Halme wiegen im Wind und legen sich unter Maschinen flach
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float wind;uniform vec4 fahr[7];varying float vHo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHo=position.y;vec2 ip=instanceMatrix[3].xz;float bo=position.y*position.y*1.6;'+(G.wehen?'transformed.x+=bo*(.22*sin(wind*1.7+ip.x*.35+ip.y*.2)+.07*sin(wind*4.3+ip.x*2.));transformed.z+=bo*.14*sin(wind*1.3+ip.y*.4);':'transformed.x+=bo*.12;')+'if(position.y>0.)for(int i=0;i<7;i++){vec2 d=ip-fahr[i].xz;transformed.y*=clamp(dot(d,d)*.13-.05,.25,1.);}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vHo;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.5+vHo*1.5;').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
tuftMat.customProgramCacheKey=()=>'halm'+G.wehen; // ohne Wind ein eigenes, kürzeres Programm
const O=new THREE.Object3D();
const blOrt=[]; // Blumen sitzen an jedem 12. Halm. Die Zufallszahl kommt aus hash(), damit rnd() in Reihe bleibt
const halm=(x,z,s,r)=>{const k=cell(x,z);if(k<0)return;const nest=noise(x*.055+11,z*.055-7),bl=hash(halme.length,5.5)<(nest>.66?.5*smooth(.66,.74,nest):.012)?blOrt.length:-1; // Blumen wachsen in Nestern, dazwischen nur ganz vereinzelt
    if(bl>=0)blOrt.push({x,z});tufts[((k/N|0)/CH|0)*CN+((k%N)/CH|0)].push({t:halme.length,x,z,k,s,r,on:true,bl});halme.push({x,z})};
for(let t=0;t<TN0;t++){let x,z,n=0;do{x=(rnd()*2-1)*(H-2);z=YV+2+rnd()*(Z1-YV-4)}while(noise(x*.14,z*.14)<.42&&n++<6);if(cell(x,z)<0)continue;const s=.6+rnd()*1.1,r=rnd()*6;rnd();rnd();halm(x,z,s,r)} // rnd() bleibt in Reihe
for(let t=TN0;t<TN;t++)halm((hash(t,3.1)*2-1)*(H-1.5),YV+1.5+hash(t,7.7)*(Z1-YV-3),.55+hash(t,1.3)*1.15,hash(t,9.2)*6);
const tuft=new Kacheln(tuftGeo,tuftMat,halme,{weite:20,hoch:3,duenn:true});
/* Blumen: dünner Stiel und ein Kranz aus Blütenblättern, die Farbe kommt je Blume aus der Instanzfarbe */
const blumeGeo=(()=>{const v=[],nv=[],T=6.283,tri=(a,b,c,n)=>{v.push(...a,...b,...c);for(let i=0;i<3;i++)nv.push(...n)};
  // Stiel (leicht gebogen) und zwei Blätter
  tri([-.012,0,0],[.012,0,0],[.02,.2,0],[0,0,1]);tri([-.012,0,0],[.02,.2,0],[.0,.37,0],[0,0,1]);tri([.0,0,-.012],[.0,0,.012],[.02,.2,.0],[1,0,0]);
  for(const w of [0,3.1]){const c=Math.cos(w),s=Math.sin(w);tri([0,.03,0],[c*.09-s*.018,.13,s*.09+c*.018],[c*.09+s*.018,.12,s*.09-c*.018],[0,1,0])}
  // Blüte: fünf Blütenblätter wie ein flacher Kelch, jedes mit Spitze, dazu eine dunkle Mitte
  for(let i=0;i<5;i++){const a=i/5*T,b=(i+.5)/5*T,c=(i-.5)/5*T,ca=Math.cos(a),sa=Math.sin(a),n=[ca*.6,.75,sa*.6];
    const base=[ca*.012,.375,sa*.012],tip=[ca*.085,.405,sa*.085],l=[Math.cos(c)*.052,.392,Math.sin(c)*.052],r=[Math.cos(b)*.052,.392,Math.sin(b)*.052];
    tri(base,l,tip,n);tri(base,tip,r,n)}
  for(let i=0;i<5;i++){const a=i/5*T,b=(i+1)/5*T;tri([0,.395,0],[Math.cos(a)*.02,.385,Math.sin(a)*.02],[Math.cos(b)*.02,.385,Math.sin(b)*.02],[0,1,0])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nv,3));return g})();
const blumeMat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:1,envMapIntensity:.25});
blumeMat.onBeforeCompile=s=>{tuftMat.onBeforeCompile(s);s.vertexShader=s.vertexShader.replace('varying float vHo;','varying float vHo;varying float vR;').replace('vHo=position.y;','vHo=position.y;vR=length(position.xz);');
  s.fragmentShader=s.fragmentShader.replace('varying float vHo;','varying float vHo;varying float vR;').replace('diffuseColor.rgb*=.5+vHo*1.5;','vec3 bl=diffuseColor.rgb*(.62+vHo*.5);diffuseColor.rgb=vHo<.37&&vR<.12?vec3(.09,.2,.045)*(.6+vHo*1.5):(vHo>.38&&vR<.022?vec3(.32,.2,.04):bl);')};
blumeMat.customProgramCacheKey=()=>'blume'+G.wehen;
const blume=new Kacheln(blumeGeo,blumeMat,blOrt.length?blOrt:[{x:0,z:0}],{weite:20,hoch:3,duenn:true});
const BLUMEN=[0xd8d3c4,0xd8c05c,0xc9788f,0x9a88c4,0xb85a46,0x7490c8,0xe0d8b8].map(c=>new THREE.Color(c));

/* Brocken: liegen nur auf lockerem Material und auf Fels */
/* Klumpenform: verbeulte Kugel mit Kanten */
function brocken(d){const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=.72+.5*noise(x*1.7+y*2.1+9,z*1.9-y*1.3+9);p.setXYZ(i,x*q,y*q,z*q)}g.computeVertexNormals();return g}
/* Gestein: Kugel mit vielen Dreiecken, Rauschen und ein paar Schnittflächen, dadurch kantig wie echter Fels, aber mit glatten Normalen */
function gestein(d,seed=0){const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position,n=p.count,pl=[];for(let i=0;i<9;i++){const a=hash(i+seed,1.3)*6.283,b=hash(i+seed,4.7)*2-1,s=Math.sqrt(1-b*b);pl.push([Math.cos(a)*s,b,Math.sin(a)*s,.74+.14*hash(i+seed,8.1)])}
  const R=(x,y,z)=>{const m=1/Math.hypot(x,y,z);x*=m;y*=m;z*=m;let r=.74+.34*(noise(x*1.9+y*1.1+7,z*1.9-y*1.7+7)*.6+noise(x*4.3-y*2.3+3,z*4.3+y*3.1+3)*.3+noise(x*9+y*5,z*9-y*7)*.1);
    for(const q of pl){const c=x*q[0]+y*q[1]+z*q[2],l=c>.05?q[3]/c:9;r=-Math.log(Math.exp(-22*r)+Math.exp(-22*Math.min(l,9)))/22}return r};
  const nr=new Float32Array(n*3),P=new Float32Array(n*3),e=.012;for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),m=1/Math.hypot(x,y,z),dx=x*m,dy=y*m,dz=z*m,r=R(dx,dy,dz);let ux=-dz,uy=0,uz=dx,um=Math.hypot(ux,uz);if(um<1e-4){ux=1;uz=0;um=1}ux/=um;uz/=um;const vx=dy*uz-dz*uy,vy=dz*ux-dx*uz,vz=dx*uy-dy*ux;
    const a=[dx+ux*e,dy+uy*e,dz+uz*e],b=[dx+vx*e,dy+vy*e,dz+vz*e],ra=R(a[0],a[1],a[2]),rb=R(b[0],b[1],b[2]),ma=1/Math.hypot(...a),mb=1/Math.hypot(...b);
    const A=[a[0]*ma*ra-dx*r,a[1]*ma*ra-dy*r,a[2]*ma*ra-dz*r],B=[b[0]*mb*rb-dx*r,b[1]*mb*rb-dy*r,b[2]*mb*rb-dz*r];let cx=A[1]*B[2]-A[2]*B[1],cy=A[2]*B[0]-A[0]*B[2],cz=A[0]*B[1]-A[1]*B[0];const cm=1/Math.hypot(cx,cy,cz);cx*=cm;cy*=cm;cz*=cm;if(cx*dx+cy*dy+cz*dz<0){cx=-cx;cy=-cy;cz=-cz}
    P[i*3]=dx*r;P[i*3+1]=dy*r;P[i*3+2]=dz*r;nr[i*3]=cx;nr[i*3+1]=cy;nr[i*3+2]=cz}
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(nr,3));return g}
const BN=(isTouch?20000:57500),clods=Array.from({length:CN*CN},()=>[]),clodOrt=[];
for(let t=0;t<BN;t++){const x=(rnd()*2-1)*(H-2),z=Z0+2+rnd()*(2*H-4),k=cell(x,z);if(k<0)continue;const i=k%N,j=k/N|0;clods[(j/CH|0)*CN+(i/CH|0)].push({t:clodOrt.length,x,z,k,s:.5+rnd()**2*1.6,r:rnd()*6,big:rnd()<.12,alt:-1});clodOrt.push({x,z})}
const clod=new Kacheln(brocken(0),new THREE.MeshStandardMaterial({roughness:1,flatShading:true,envMapIntensity:.4}),clodOrt,{weite:20,hoch:3});
function dressTufts(){tuft.zeig(map!==2&&map!==4);blume.zeig(map!==2&&map!==4);if(map===2||map===4)return;for(const l of tufts)for(const t of l){const b=bio[t.k];t.on=true;t.b=b===0?(map===5?1.25:1):b===1?1.25:b===3&&t.r<2?.8:0;tmp.copy(G1).lerp(G2,t.r/6).multiplyScalar(.85+(t.s-.6)*.35);if(b===1)tmp.lerp(tmp2.setHex(0xa3843f),.35+t.r*.1);
    // Abwechslung: Flecken mit trockenem, mit dunklem und mit frischem Gras, je nach Ort
    const fl=noise(t.x*.09+3,t.z*.09-5),fl2=noise(t.x*.31-9,t.z*.31+2);if(b!==1&&map!==2&&map!==4){if(fl>.62)tmp.lerp(tmp2.setHex(0xc2b255),smooth(.62,.8,fl)*.55);else if(fl<.3)tmp.multiplyScalar(.78+.22*smooth(.1,.3,fl));if(fl2>.7)tmp.lerp(tmp2.setHex(0x9bd44a),.35)}
    tuft.farbe(t.t,tmp);t.fb=b===0&&(map===0||map===5||map===1)?1:0;if(t.bl>=0){const c=BLUMEN[Math.floor(hash(t.bl,2.9)*BLUMEN.length)];blume.farbe(t.bl,c)}}}
/* Lockere Erde ist im Bild huckelig, gewalzte glatt */
const KL8=.8/254,kl=new Int8Array(NN);for(let k=0;k<NN;k++)kl[k]=Math.round((hash(k%N+3,(k/N|0)+11)-.5)*254); // plus minus 40 cm, beim Lesen mal KL8
/* rh ist die sichtbare Oberflaeche: Hoehenfeld plus Buckel plus Huckel. Walzen und Planieren (comp) machen sie glatt */
/* Teer und Schotter liegen als eigene Schicht auf dem Boden. rw/gw sind die weichgezeichneten Felder (0 bis 1, 5x5), sie entstehen in weichChunk beim Neumalen eines Blocks.
   Farbe und Höhe lesen dasselbe Feld, deshalb sind die Kanten rund statt Treppen. Teer: TEER_DICK hoch mit deutlicher Kante. Schotter: flache Rampe */
/* Gespeichert in 8 Bit (0 bis 255), beim Lesen mit B8 malnehmen */
const B8=1/255,[rw,gw,cw,cb,ww,tw,wn]=[0,1,2,3,4,5,6].map(()=>new Uint8ClampedArray(NN)),TEER_DICK=.12,SCHOT_DICK=.04;
/* Erst waagerecht, dann senkrecht weichzeichnen: dasselbe Ergebnis wie 5 mal 5 auf einmal, nur viel schneller. Felder, die im ganzen Block leer sind, werden uebersprungen */
const B256=255/256,B4096=255/4096,WZ0=CH+6,wzQ=[0,1,2,3,4].map(()=>new Float32Array(WZ0*WZ0)),wzT=new Float32Array(WZ0*WZ0),wzZiel=[rw,gw,cw,cb,ww];
function weichChunk(ci,cj){const j0=Math.max(0,cj*CH-1),j1=Math.min(N,cj*CH+CH+1),i0=Math.max(0,ci*CH-1),i1=Math.min(N,ci*CH+CH+1),B=i1-i0+4,D=j1-j0+4,[A,G,K,F,U]=wzQ;let sa0=0,sg=0,sk=0,sf=0,su=0,eu=0;
  for(let j=0;j<D;j++){const jj=j0-2+j;for(let i=0;i<B;i++){const ii=i0-2+i,o=j*B+i;if(jj<0||ii<0||jj>=N||ii>=N){A[o]=G[o]=K[o]=F[o]=U[o]=0;continue}const q=jj*N+ii,r=road[q],c=comp[q],w=wild[q];
    sa0+=A[o]=r?1:0;sg+=G[o]=!r&&kies[q]>.12&&loose[q]*(map===4?sa[q]*.5:1)<.03+.22*(map===4)&&kiesHier(q)?Math.min(1,kies[q]*1.15):!r&&gr[q]>.12&&(loose[q]>.004||c>.7)?Math.min(1,gr[q]*1.4)*(c>.7?1:Math.min(1,.3+loose[q]*9)):0;sk+=K[o]=!r&&c>.6&&w<.3?1:0;sf+=F[o]=c;su+=U[o]=w;if(w===1)eu++}}
  const summe=[sa0,sg,sk,sf,su];
  for(let f=0;f<5;f++){const Q=wzQ[f],Z=wzZiel[f];if(!summe[f]||f===4&&eu===B*D){for(let j=j0;j<j1;j++)Z.fill(summe[f]?255:0,j*N+i0,j*N+i1);continue}
    for(let j=0;j<D;j++)for(let i=2;i<B-2;i++){const o=j*B+i;wzT[o]=Q[o-2]+Q[o+2]+4*(Q[o-1]+Q[o+1])+6*Q[o]}
    for(let j=2;j<D-2;j++)for(let i=2;i<B-2;i++){const o=j*B+i;Z[(j0+j-2)*N+i0+i-2]=(wzT[o-2*B]+wzT[o+2*B]+4*(wzT[o-B]+wzT[o+B])+6*wzT[o])*B256}}weich7(ci,cj)}
/* Gras (ww), Spurdunkel (tw) und Wasser-Nähe (wn) mit 7 Feldern Breite weichzeichnen: Spuren und Ufer wirken so weniger eckig */
const W7=CH+12,w7Q=[0,1,2].map(()=>new Float32Array(W7*W7)),w7T=new Float32Array(W7*W7),w7Z=[ww,tw,wn];
function weich7(ci,cj){const j0=Math.max(0,cj*CH-3),j1=Math.min(N,cj*CH+CH+3),i0=Math.max(0,ci*CH-3),i1=Math.min(N,ci*CH+CH+3),B=i1-i0+6,D=j1-j0+6,[P,Tn,Nn]=w7Q;let e0=0,n0=0,n1=0,n2=0; // wie viele Felder sind genau 1 oder nicht 0? Gleichmäßige Blöcke müssen nicht gerechnet werden
  for(let j=0;j<D;j++){const jj=j0-3+j;for(let i=0;i<B;i++){const ii=i0-3+i,o=j*B+i;if(jj<0||ii<0||jj>=N||ii>=N){P[o]=Tn[o]=Nn[o]=0;continue}const q=jj*N+ii,p=P[o]=wild[q],t=Tn[o]=tint[q],a=wl[q],w=Nn[o]=wd[q]>.004?1:h[q]>=a+.25?0:smooth(a+.25,a-.05,h[q]);if(p){n0++;if(p===1)e0++}if(t)n1++;if(w)n2++}}
  const leer7=[n0,n1,n2];
  for(let f=0;f<3;f++){const Q=w7Q[f],Z=w7Z[f];if(!leer7[f]||!f&&e0===B*D){for(let j=j0;j<j1;j++)Z.fill(leer7[f]?255:0,j*N+i0,j*N+i1);continue}
    for(let j=0;j<D;j++)for(let i=3;i<B-3;i++){const o=j*B+i;w7T[o]=Q[o-3]+Q[o+3]+6*(Q[o-2]+Q[o+2])+15*(Q[o-1]+Q[o+1])+20*Q[o]}
    for(let j=3;j<D-3;j++)for(let i=3;i<B-3;i++){const o=j*B+i;Z[(j0+j-3)*N+i0+i-3]=(w7T[o-3*B]+w7T[o+3*B]+6*(w7T[o-2*B]+w7T[o+2*B])+15*(w7T[o-B]+w7T[o+B])+20*w7T[o])*B4096}}}
const dicke=k=>Math.max(TEER_DICK*smooth(.4,.62,rw[k]*B8),SCHOT_DICK*smooth(.05,.8,gw[k]*B8));
const rh=k=>{const e=rw[k]>5||gw[k]>5?dicke(k):0;if(road[k]||fix[k]&&loose[k]<.01)return h[k]+e;return e+rh0(k)};
const rh0=k=>{const y=h[k]+uneb[k]*(1-Math.min(1,comp[k]*2.2))*(wd[k]?1-.85*Math.min(1,wd[k]*5):1);return loose[k]<.01?y:y+kl[k]*KL8*Math.min(loose[k],.26)*(1-comp[k])*(1-.6*mu[k])*(1-.7*sa[k])*(1-.6*gr[k])};
const rhAt=(x,z)=>{const u=clamp((x+H)/C,0,N-1.001),v=clamp((z-Z0)/C,0,N-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i,y=lerp(lerp(rh(k),rh(k+1),a),lerp(rh(k+N),rh(k+N+1),a),b);return dkN?Math.max(y,deckY(x,z)):y};
const nahStr=k=>road[k]||road[k-1]||road[k+1]||road[k-N]||road[k+N]; // Teer oder 40 cm daneben: nichts waechst, nichts liegt
const RHB=CH+2,rhB=new Float32Array(RHB*RHB); // Hoehen des Blocks samt Rand, damit rh() je Feld nur einmal laeuft
let malAb=0; // wo es beim naechsten Bild weitergeht
function remesh(max=10){for(let z=0;z<CN*CN&&max;z++){const c=malAb;malAb=(malAb+1)%(CN*CN);if(!dirty[c])continue;dirty[c]=0;max--;const ci=c%CN,cj=c/CN|0,j1=Math.min(N,cj*CH+CH),i1=Math.min(N,ci*CH+CH),ta=Math.min(TN2-1,ci/TKB|0),tb=Math.min(TN2-1,cj/TKB|0),li=!(ci%TKB)&&ta>0,ob=!(cj%TKB)&&tb>0,kach=boden[tb*TN2+ta];weichChunk(ci,cj);
    for(let j=cj*CH-1,o=0;j<=cj*CH+CH;j++)for(let i=ci*CH-1;i<=ci*CH+CH;i++,o++)rhB[o]=rh(clamp(j,0,N-1)*N+clamp(i,0,N-1));
    for(let j=cj*CH;j<j1;j++)for(let i=ci*CH;i<i1;i++){const k=j*N+i,o=(j-cj*CH+1)*RHB+i-ci*CH+1,y=rhB[o];
      const l=rhB[o-1],r=rhB[o+1],u=rhB[o-RHB],d=rhB[o+RHB],nx=l-r,nz=u-d,ny=2*C,m=1/Math.sqrt(nx*nx+ny*ny+nz*nz);
      paint(k);bodenFeld(kach,i,j,y,nx*m,nz*m);
      // der Rand gehoert auch zur Kachel links und oben
      const L=li&&i===kach.i0,U=ob&&j===kach.j0;if(L)bodenFeld(boden[tb*TN2+ta-1],i,j,y,nx*m,nz*m);if(U)bodenFeld(boden[(tb-1)*TN2+ta],i,j,y,nx*m,nz*m);if(L&&U)bodenFeld(boden[(tb-1)*TN2+ta-1],i,j,y,nx*m,nz*m)}
    for(const t of tufts[c]){const on=wild[t.k]>.5&&t.b>0&&!nahStr(t.k)&&gw[t.k]<31&&h[t.k]>wl[t.k]+.1&&wd[t.k]<.02; // nicht auf Schotter, nicht im Wasser
      if(on||t.on){O.position.set(t.x,rhAt(t.x,t.z)-.03,t.z);O.rotation.set(0,t.r,0);const q=on?t.s*t.b:0,fl=smooth(.02,.4,B8*Math.max(cw[t.k],rw[t.k]*.6)),br=1+.8*fl,hh=1-.72*fl; /* am Wegrand flach und dicht */O.scale.set(q*br,(bio[t.k]===1?q*2.5:q)*hh,q*br);O.updateMatrix();tuft.ort(t.t,O.matrix);if(t.bl>=0){const f=on&&t.fb&&fl<.15?1:0;O.scale.set(f*q*1.5,f*q*1.5,f*q*1.5);O.position.y=rhAt(t.x,t.z)-.02;O.updateMatrix();blume.ort(t.bl,O.matrix)}}t.on=on}
    for(const t of clods[c]){const k=t.k;let s=0;if(nahStr(k)){}else if(bio[k]===3&&loose[k]<.06)s=t.big?.35+t.s*.3:t.s*.12;else if(loose[k]>.06&&comp[k]<.55&&!road[k])s=t.s*(gr[k]>.4?.14:.15)*(1-mu[k]*.6)*(1-sa[k]*.75);
      if(!s&&!t.alt)continue;t.alt=s;O.position.set(t.x,rhAt(t.x,t.z)+s*.25,t.z);O.rotation.set(t.r,t.r*2,0);O.scale.set(s,s*.75,s*.9);O.updateMatrix();clod.ort(t.t,O.matrix);if(bio[k]===3&&loose[k]<.06)tmp.copy(STONE);else mixCol(tmp,gr[k],mu[k],sa[k]);clod.farbe(t.t,tmp.multiplyScalar(.72+t.r*.07))}}
  bodenKacheln()}

/* Tanne: Stamm und sechs ausgefranste Etagen in einem Stueck. Mit Schnee liegt auf jeder Etage eine weisse Haube */
const tanne=schnee=>{const p=[],c=[],f=new THREE.Color(),teil=(g,fn)=>{g=g.toNonIndexed();const a=g.attributes.position;for(let i=0;i<a.count;i++){const [x,y,z]=fn(a.getX(i),a.getY(i),a.getZ(i));p.push(x,y,z);c.push(f.r,f.g,f.b)}};
  teil(new THREE.CylinderGeometry(.1,.27,6,6,1,true),(x,y,z)=>{f.setHex(y>0?0x3a2418:0x6a3f28);return[x,y+3,z]});
  for(let i=0;i<6;i++){const r=2-i*.29,hh=2.3-i*.14;teil(new THREE.ConeGeometry(r,hh,10,1,true),(x,y,z)=>{const u=y<0,a=(Math.round(Math.atan2(z,x)/.6283)+10)%10,q=u?.62+.6*hash(a,i+3):1;f.setHex(schnee?(u?0xe6eef6:0x587064):u?0x2b6631:0x0f3019);return[x*q,y+2.6+i*1.3-(u?hash(a,i+9)*.55:0),z*q]})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g};
const tanneGeo=tanne(false),tanneGeoS=tanne(true);
const tanneMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,envMapIntensity:.45});
/* Baeume zwischen Kamera und Maschine werden gepunktet durchsichtig. Wert: wie weit weg die Maschine ist, 0 = aus */
const LUECKE={value:0};
/* Am Handy und iPad ohne discard: Apple-Chips überspringen sonst nichts Verdecktes mehr und rechnen im Wald jeden Baum hinter jedem Baum aus. Darum entscheidet der Eckpunkt: Die Stufe springt um, und Bäume zwischen Kamera und Maschine schrumpfen weg */
const baumSchr='vec4 bm=viewMatrix*modelMatrix*vec4(instanceMatrix[3].xyz,1.);if(-bm.z<luecke&&luecke>0.){float bx=1.6+2.4*max(0.,-bm.z)/luecke;transformed*=smoothstep(bx,bx+1.4,abs(bm.x));}';
tanneMat.onBeforeCompile=s=>{s.uniforms.luecke=LUECKE;if(isTouch){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float luecke;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n'+baumSchr+'\n#endif');return}s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float luecke;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vViewPosition.z<luecke){float w=length(vViewPosition.xy-vec2(0.,.4)*vViewPosition.z/max(luecke,1.))/(1.1+2.4*vViewPosition.z/luecke),p=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));if(w<.75+p*.4&&p>.1)discard;}')};

/* Umgebung */
/* Himmel, Nebel und Umland je Welt */
let STAUB=0xc99a68;
function dressWorld(){ENV.nr=(ENV.nr||0)+1;scene.fog.color.setHex([0xcfe2ee,0xc6d8d4,0xf2cd92,0x6b4038,0xdbe6ee,0xb4c9bd,0xd6d9dc,0xc9dceb,0xdcdcd4,0xcfe2ee,0xd4d3cc][map]);if([0,1,5,7,9,10].includes(map))scene.fog.color.multiplyScalar(.8); // grüne Welten: dunklerer Dunst, die fernen Hügel sollen nicht ausbleichen
 sky.material.uniforms.f.value.set(...[[1,1,1],[.95,.97,.9],[1.25,.97,.68],[.7,.36,.28],[1.02,1,.98],[.86,.95,.88],[1,1,1.02],[.96,1,1.03],[1.06,1,.94],[1,1,1],[1.03,.99,.95]][map]);spiegelung();ENV.hemi.intensity=[.6,.6,.7,.7,.75,.55,.65,.62,.64,.62,.66][map];sun.intensity=[3.3,3,3.6,2.5,2.6,2.8,3.1,3.4,3.4,3.3,3.3][map];sun.color.setHex([0xfff0d4,0xfff0d4,0xffdfae,0xffb48a,0xffe6cc,0xffe9c0,0xfff2e0,0xfff0d4,0xfff0d0,0xfff0d4,0xffedcf][map]);
  for(const f of ENV.fw)f.visible=map!==2;ENV.gm.color.setHex([0x6f9f3c,0x6c8c40,0xd9b26a,0x47403d,0xe4ebf2,0x4d7433,0x7d8a55,0x64903a,0x7f8c48,0x6f9f3c,0x748c40][map]);for(const m of ENV.mt)m.color.setHex([0x8a9ba6,0x8a9b9c,0xb98a5c,0x4b3f3c,0xc8d6e2,0x7c8f88,0x8f9288,0x7f93a6,0x9a8f7c,0x8296a4,0x8b979c][map]);const gruen=map!==2;ENV.baum.zeig(gruen);ENV.baum.form(map===4?[BAUM_ARTS]:[BAUM_ART]);ENV.busch.zeig(gruen&&map!==4);ENV.kaktus.visible=map===2;
  SAND.setHex(map===4?0xf1f5fa:0xe0b970);G1.setHex(map===5?0x3f7a2c:0x5c9a34);G2.setHex(map===5?0x6f9a3a:0x93b94a);STAUB=[0xc99a68,0xa8845c,0xdcb878,0x6f6763,0xf2f6fa,0x9a7650,0xb3aa9c,0xb59a74,0xb8976a,0xc09a6a,0xb9a78e][map];
  LO.setHex([0xa0502c,0x965030,0xb98a50,0x5d524c,0x7a5e4c,0x74462a,0x8a847a,0x8a5634,0x94602e,0x985230,0x94826e][map]);LEHM.value.setHex([0x82402a,0x52321f,0xa87c48,0x3a322f,0xdde5ec,0x4a3020,0x6b6558,0x6a4028,0x5e3f24,0x74422a,0x70604f][map])}
function sign(t,x,y,z,s=1){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d'),mal=()=>{g.fillStyle='#ffb700';g.fillRect(0,0,512,128);g.strokeStyle='#1f1a15';g.lineWidth=10;g.strokeRect(9,9,494,110);g.fillStyle='#1f1a15';g.font='900 76px '+TITEL;g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,68,470)};mal();const m=new THREE.Mesh(new THREE.BoxGeometry(4*s,1*s,.1),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:.6}));m.material.map.colorSpace=THREE.SRGBColorSpace;schriftNach(()=>{mal();m.material.map.needsUpdate=true});m.position.set(x,y,z);return m}
{const gm=new THREE.MeshStandardMaterial({color:0x93a846,roughness:1,map:tex.clone()});gm.map.repeat.set(60,60);gm.map.needsUpdate=true;ENV.gm=gm;
 for(const [w,d,x,z] of [[2000,700,0,Z1+350],...(RIESE?[[792,2*H-66,H+396,Z0+H+33],[792,2*H-66,-H-396,Z0+H+33]]:[[2000,700,0,Z0-350],[792,2*H,H+396,Z0+H],[792,2*H,-H-396,Z0+H]])]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),gm);m.rotation.x=-Math.PI/2;m.position.set(x,-.02,z);m.receiveShadow=true;scene.add(m)}
 if(RIESE){const m=ENV.meer=new THREE.Mesh(new THREE.PlaneGeometry(2400,900),new THREE.MeshStandardMaterial({color:0x17566e,roughness:.12,metalness:.15}));m.rotation.x=-Math.PI/2;m.position.set(0,-1.13,Z0-449.7);m.receiveShadow=true;scene.add(m);for(const s of [-1,1]){const q=new THREE.Mesh(new THREE.PlaneGeometry(900,76),m.material);q.rotation.x=-Math.PI/2;q.position.set(s*(H+449.8),-1.13,Z0+28);scene.add(q)}} // das Meer hinter dem Kartenrand
 for(const s of [-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(250,9),mat(0xb5a48c,{roughness:1,map:tex}));m.rotation.x=-Math.PI/2;m.position.set(s*(H+125),.01,-29);m.receiveShadow=true;scene.add(m)}
 // Baeume und Buesche rundherum
 const aufPlatte=p=>RIESE&&p.z<-248||Math.abs(p.x)<92&&p.z>-64&&p.z<-24||typeof PLATZ_X==='number'&&Math.abs(p.x)<PLATZ_X+6&&p.z>PLATZ_Z-6&&p.z<-24;
 const T0=230,EX=isTouch?260:1000,T=(isTouch?560:1500)+EX,bm=[],bo=[],im=[];
 for(let t=0;t<T;t++){let x,z,s;if(t<T0){do{const a=rnd()*6.283,r=(112+rnd()**1.5*80)*WEIT;x=Math.cos(a)*r;z=Z0+H+Math.sin(a)*r}while(Math.abs(z+29)<9||inMap(x,z,4));s=1+rnd()*1.3;for(let q=0;q<13;q++)rnd()} // rnd() bleibt in Reihe, Berge und Wolken haengen daran
  else if(t>=T-EX){let n=0;do{x=(hash(t,n+31.3)*2-1)*(H+120);z=Z0+H+(hash(t,n+37.7)*2-1)*(H+120);n++}while((Math.abs(z+29)<9||inMap(x,z,6))&&n<40);s=1.5+hash(t,5)*1.5} // Waldgürtel rund um die Karte, damit der Rand nicht nur Wiese ist
  else{let n=0;do{x=(hash(t,n+.3)*2-1)*(H+62);z=Z0-55+hash(t,n+.7)*(2*H+120);n++}while((Math.abs(z+29)<9||inMap(x,z,5.5))&&n<40);s=.9+hash(t,5)*1.1}
  bm.push({x,z});im.push(s);const q=hash(t,11)*4|0,u=(hash(t,12)*2-1)*(H+4),w=H+1+hash(t,13)*5;bo.push({x:q<2?(q?w:-w):u,z:q<2?Z0+H+u:Z0+H+(q>2?w:-w)})}
 const tr=ENV.baum=new BaumK([BAUM_ART],bm,{weite:48,schatten:true,hoch:14}),bu=ENV.busch=new Kacheln(brocken(1),new THREE.MeshStandardMaterial({roughness:1,flatShading:true,envMapIntensity:.4}),bo,{weite:40,hoch:3});
 for(let t=0;t<T;t++){const s=im[t];O.rotation.set((hash(t,6)-.5)*.07,hash(t,7)*6,(hash(t,8)-.5)*.07);O.position.set(bm[t].x,-.2,bm[t].z);O.scale.set(s*.95,s*(.85+hash(t,9)*.4),s*.95);if(aufPlatte(bm[t]))O.scale.setScalar(0);O.updateMatrix();tr.ort(t,O.matrix);tr.farbe(t,tmp.setRGB((.68+hash(t,10)*.62)*(.92+hash(t,17)*.2),(.68+hash(t,10)*.62)*(.96+hash(t,17)*.1),(.68+hash(t,10)*.62)*(.88+hash(t,18)*.28)));
  O.position.set(bo[t].x,.15,bo[t].z);O.scale.setScalar(Math.abs(O.position.z+29)<8||aufPlatte(bo[t])?0:.5+hash(t,14)*1.1);O.scale.y*=.75;O.updateMatrix();bu.ort(t,O.matrix);bu.farbe(t,tmp.setHSL(.27+hash(t,15)*.07,.5,.13+hash(t,16)*.1))}
 {const g=new Map(); // Bäume stehen nicht ineinander: zu nahe Nachbarn werden ganz klein
 for(let t=0;t<T;t++){const gx=Math.floor(bm[t].x/6),gz=Math.floor(bm[t].z/6);let ok=!aufPlatte(bm[t]);for(let a=-1;a<=1&&ok;a++)for(let b=-1;b<=1&&ok;b++)for(const q of g.get((gx+a)+','+(gz+b))||[])if(Math.hypot(bm[q].x-bm[t].x,bm[q].z-bm[t].z)<3.6*(im[q]+im[t])*.5+.8)ok=false;
  if(ok){const key=gx+','+gz;if(!g.has(key))g.set(key,[]);g.get(key).push(t)}else{O.position.set(bm[t].x,-30,bm[t].z);O.scale.setScalar(.001);O.updateMatrix();tr.ort(t,O.matrix)}}}
 O.rotation.set(0,0,0);
 // Kakteen fuer die Wueste
 {const g=ENV.kaktus=new THREE.Group(),n=90,im=new THREE.InstancedMesh(new THREE.CapsuleGeometry(.4,2.6,4,8),mat(0x5f8a45,{roughness:1}),n*3);let q=0;for(let i=0;q<n*3;i++){const x=(hash(i,1)*2-1)*190*WEIT,z=Z0-40+hash(i,2)*300*WEIT;if(inMap(x,z,4)||Math.abs(z+29)<9)continue;const s=1+hash(i,3)*1.2;O.rotation.set(0,0,0);for(const [a,b,c] of [[0,1.5,1],[.75,2,.5],[-.75,1.6,.45]]){O.position.set(x+a*s,b*s,z);O.scale.set(s*Math.sqrt(c),s*c,s*Math.sqrt(c));O.updateMatrix();im.setMatrixAt(q++,O.matrix)}}im.castShadow=true;im.frustumCulled=false;g.add(im);scene.add(g)}
 // Berge
 // Berge: drei Bergketten hintereinander. Je weiter weg, desto flacher, heller und näher an der Dunstfarbe (wie die Luft in echt). Unten laufen sie weich in den Dunst aus.
 for(let i=0;i<130;i++)rnd(); // früher 26 Kegel, die Zufallsfolge bleibt gleich
 {const ridge=x=>{const s=Math.abs(Math.sin(x));return 1-s*s*(3-2*s)*.9},S=[[470,13,.16,5.7],[560,32,.22,1.1],[690,44,.34,2.3],[840,56,.48,4.1]];ENV.fw=[];
  for(const [R,A,k,ph] of S){const n=480,pos=[],idx=[],hs=[];for(let i=0;i<=n;i++){const w=i/n*6.2832;let h=.45*ridge(w*3+ph)+.3*ridge(w*7+ph*2.1)+.18*ridge(w*17+ph*3.3)+.07*ridge(w*41+ph);h=6+A*(Math.pow(h,1.7)*1.7+.08);const x=Math.cos(w)*R,z=Z0+H+Math.sin(w)*R;pos.push(x,-25,z,x,h,z);hs.push(h);if(i<n){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
   const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:false,uniforms:{cB:{value:new THREE.Color(0x7d9a86)},cF:{value:scene.fog.color},k:{value:k},hh:{value:A}},
    vertexShader:'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float y;uniform vec3 cB,cF;uniform float k,hh;void main(){float l=clamp(dot(cF,vec3(.3,.6,.1))*1.25,.12,1.);vec3 c=cB*.8*l;c*=1.+.06*smoothstep(.3,1.,y/hh);c=mix(c,cF,k);c=mix(cF,c,smoothstep(0.,hh*1.1,y+8.));gl_FragColor=linearToOutputTexel(vec4(c,1.));}'});
   m.color=m.uniforms.cB.value;const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=-1;scene.add(me);ENV.mt.push(m);}}
 // Wolken
 const cm=new THREE.MeshBasicMaterial({color:0xffffff,fog:false});for(let i=0;i<13;i++){const g=new THREE.Group();for(let q=0;q<4;q++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),cm);m.position.set(q*9-14,rnd()*3,rnd()*6);m.scale.set(9+rnd()*6,3+rnd()*2.5,6);g.add(m)}const a=rnd()*6.283;g.position.set(Math.cos(a)*300*WEIT,(75+rnd()*70)*1.5,Math.sin(a)*300*WEIT+Z0+H);g.rotation.y=-a+1.57;scene.add(g)}
 // Bauhof: nur Kran und Silo, der Rest steht in bauhof.js
 const y=new THREE.Group();scene.add(y);
 // Kran
 const k=new THREE.Group();typeof PLATZ_X==='number'?k.position.set(41,0,-80):k.position.set(32,0,-56);scene.add(k);for(let i=0;i<14;i++){box(1.5,.12,1.5,M.y,k,0,i*2.2,0)}for(const a of [-.7,.7])for(const b of [-.7,.7])box(.16,31,.16,M.y,k,a,15,b);const jib=new THREE.Group();jib.position.y=31;jib.rotation.y=-2.4;k.add(jib);for(const b of [-.5,.5])box(34,.16,.16,M.y,jib,10,0,b);box(34,.16,.16,M.y,jib,10,1.1,0);for(let i=0;i<22;i++){const s=box(.1,1.5,.1,M.y,jib,-6+i*1.5,.55,0);s.rotation.z=i%2?.75:-.75}box(3,1.8,1.6,M.st,jib,-6,-.6,0);box(1.6,1.8,1.5,M.wh,jib,.5,-1.2,1.3);box(.05,14,.05,M.dk,jib,19,-7,0);
 // Schottersilo: Kipper drunterstellen
 {const s=new THREE.Group();s.position.set(SILO.x,0,SILO.z-6);y.add(s);const zink=blechMat(0xb7bec2,2.4,'h',.3),zink2=blechMat(0x8c969b,1.2,'h',.3),dach=blechMat(0x6c8676,2,'h',.4),beton=mat(0xa9a59d,{roughness:1}),gelb=mat(0xffb700,{roughness:.6});
  box(1.1,.5,5.2,M.st,s,0,5,4.2);cyl(.4,1,M.dk,s,0,4.4,6.2,'y');
  // Beine als Doppel-T mit Betonfuß und Ankerschrauben
  for(const x of [-3,3])for(const z of [-2.5,2.5]){box(.5,5.2,.1,M.st,s,x,2.6,z-.2);box(.5,5.2,.1,M.st,s,x,2.6,z+.2);box(.1,5.2,.3,M.st,s,x,2.6,z);box(.9,.4,.9,beton,s,x,.2,z);box(.7,.1,.7,M.dk,s,x,.45,z);for(const a of [-.28,.28])for(const b of [-.28,.28])cyl(.04,.14,M.ch,s,x+a,.55,z+b,'y',6)}
  // Streben: X zwischen den Beinen an den Längsseiten, Querträger oben
  for(const x of [-3,3]){const L=Math.hypot(5,3.9),w=Math.atan2(3.9,5);for(const sg of [-1,1]){const d=box(.14,.14,L,M.st,s,x+(x<0?-.28:.28),2.7,0);d.rotation.x=sg*w}box(.14,.14,5,M.st,s,x+(x<0?-.28:.28),2.6,0);box(.14,.14,5,M.st,s,x+(x<0?-.28:.28),4.5,0)}
  for(const z of [-2.5,2.5])box(6.6,.22,.22,M.st,s,0,4.75,z);
  // Plattform mit Geländer
  box(6.5,.35,5.5,M.st,s,0,5.1,0);for(let i=0;i<9;i++)box(.1,.04,5.4,M.dk,s,-3+i*.75,5.3,0);
  {const P=[[-3.2,-2.7],[3.2,-2.7],[3.2,2.7],[-3.2,2.7]];for(let i=0;i<4;i++){const [x0,z0]=P[i],[x1,z1]=P[(i+1)%4],n=Math.round(Math.hypot(x1-x0,z1-z0)/1.4);for(let k=0;k<n;k++){const u=k/n;box(.07,1.05,.07,gelb,s,x0+(x1-x0)*u,5.85,z0+(z1-z0)*u)}const l=Math.hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0);for(const yy of [6.35,5.95]){const r=box(.06,.06,l,gelb,s,(x0+x1)/2,yy,(z0+z1)/2);r.rotation.y=ang}const f=box(.03,.18,l,M.dk,s,(x0+x1)/2,5.4,(z0+z1)/2);f.rotation.y=ang}}
  // Trichter, Ringflansche, Behälter mit Wellblech und Schweißbändern
  {const c=new THREE.Mesh(new THREE.CylinderGeometry(2.5,.7,1.3,28),zink2);c.position.y=5.2;s.add(c);for(const [yy,r] of [[5.55,1.9],[5.0,1.35]])cyl(r+.07,.1,M.dk,s,0,yy,0,'y',24);cyl(.55,.5,M.dk,s,0,4.55,0,'y',16);box(.9,.5,.5,M.dk,s,0,4.4,.5);const rad=new THREE.Mesh(new THREE.TorusGeometry(.2,.03,6,14),M.rd);rad.position.set(0,4.4,.8);s.add(rad)}
  cyl(2.5,3.6,zink,s,0,7.6,0,'y',28);for(const yy of [6.4,7.6,8.8])cyl(2.56,.14,zink2,s,0,yy,0,'y',28);for(const yy of [5.85,9.4])cyl(2.64,.16,M.dk,s,0,yy,0,'y',28);
  for(let i=0;i<16;i++){const a=i/16*6.283;cyl(.03,.14,M.ch,s,Math.sin(a)*2.67,9.4,Math.cos(a)*2.67,'y',6)}
  // Dach: Kegel, Kranz, Lüfter, Luke, Blitzableiter
  {const r=new THREE.Mesh(new THREE.ConeGeometry(2.65,1,28),dach);r.position.y=9.9;s.add(r);cyl(.42,.4,M.st,s,0,10.55,0,'y',14);const k=new THREE.Mesh(new THREE.ConeGeometry(.55,.25,14),M.dk);k.position.y=10.88;s.add(k);cyl(.02,1.4,M.ch,s,0,11.5,0,'y',5);box(.8,.12,.8,M.dk,s,1.2,10.12,.2).rotation.z=-.4;for(let i=0;i<14;i++){const a=i/14*6.283,rr=new THREE.Mesh(new THREE.BoxGeometry(.06,.04,1.1),M.dk);rr.position.set(Math.sin(a)*1.3,9.9,Math.cos(a)*1.3);rr.rotation.set(0,a,-.44)}}
  // Leiter mit Rückenschutz, Mannloch, Füllstandsrohr, Schaltkasten
  for(const z of [-.28,.28])box(.06,9.2,.06,M.st,s,2.78,4.9,z);for(let i=0;i<31;i++)box(.04,.04,.6,M.st,s,2.78,.4+i*.3,0);for(let i=0;i<7;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.48,.022,6,14),M.st);t.rotation.x=Math.PI/2;t.position.set(2.78,2.7+i*.9,0);s.add(t)}
  box(.1,.9,.9,M.dk,s,0,6.2,2.55);for(let i=0;i<10;i++){const a=i/10*6.283;cyl(.04,.05,M.ch,s,0+Math.cos(a)*.36,6.2+Math.sin(a)*.36,2.62,'z',6)}box(.04,.1,.5,M.rd,s,0,6.2,2.6);
  cyl(.07,3.4,M.ch,s,-2.7,7.5,1,'y',8);for(const yy of [6,7,8.4])box(.18,.1,.18,M.dk,s,-2.6,yy,1);box(.5,.6,.3,M.wh,s,-3.4,1.5,-2.5);box(.4,.1,.31,M.rd,s,-3.4,1.7,-2.5);
  s.add(sign('Schotter',0,7.2,2.6,1.1));kanten(s)}
 shade(y);shade(k);ENV.still=[y,k]}
const padG=new THREE.Group();scene.add(padG);
{for(const s of [-1,1]){box(7.8,.14,.3,M.gold,padG,0,.07,s*3.8);box(.3,.14,7.8,M.gold,padG,s*3.8,.07,0);cyl(.08,3.2,M.dk,padG,s*1.7,1.6,4.6,'y')}const g=sign('Abladeplatz',0,2.8,4.6);g.rotation.y=Math.PI;padG.add(g);shade(padG);padG.position.set(ZONE.x,1,ZONE.z)}
