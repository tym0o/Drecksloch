/* ---------- Standbilder: was steht, wird ein einziges Stück ----------
   Eine Maschine besteht aus 20 bis 60 Teilen, weil sich Arm, Räder und Zylinder bewegen. Steht sie eine Weile still, baut standBau() daraus ein festes Modell mit wenigen Teilen (STB), das Original wird über die Ebenen (layers) nicht mehr gezeichnet.
   standMerk() rechnet eine Prüfzahl aus Lage und Sichtbarkeit aller Teile. Rührt sich etwas, ist das Original sofort wieder da. Das Standbild hängt in der Szene, nicht an der Maschine, und folgt nur ihrer Lage.
   Wer Teile einer Maschine umbaut oder kopiert, ruft vorher standWeg(root) */
const STB=new Map(),STW=new WeakMap(),STB_MAX=isTouch&&!istTablet?10:22,STB_WEIT=isTouch?75:110,standI=new THREE.Matrix4(),standN=new THREE.Matrix3();let stNr=0,stBau=0,stRund=0,stJob=null,stEnde=0; // stJob: was gerade zusammengebaut wird, höchstens 2 ms je Bild
const standFrei=o=>o.isInstancedMesh||o.isSprite||o.isPoints||o.isSkinnedMesh||o.userData.einzeln||Array.isArray(o.material)||o.isMesh&&Object.hasOwn(o,'onBeforeRender')&&o.onBeforeRender!==grobAn;
function standMerk(r){let h=stNr;const q=x=>{h=Math.imul(h,31)+(x*4096|0)|0},geh=o=>{for(const c of o.children){if(c.isLight||standFrei(c))continue;const p=c.position,w=c.quaternion,s=c.scale;if(!c.isLineSegments)h=Math.imul(h,31)+(c.visible?7:3)|0;q(p.x);q(p.y);q(p.z);q(w.x);q(w.y);q(w.z);q(w.w);q(s.x);q(s.y);q(s.z);if(c.material)h=Math.imul(h,31)+c.material.id|0;if(c.children.length)geh(c)}};geh(r);return h}
/* Alles einsammeln, nach Material sortiert, große Stücke zuerst (grob, siehe szene.js).
   Ein großer Bagger braucht am Stück 10 bis 20 ms, darum hält standBau() an jedem yield an und standTakt() macht im nächsten Bild weiter. Bis zum Schluss bleibt das Original zu sehen */
const standPos=(l,z)=>{let k=0;for(const t of l){const s=t.g.attributes.position.array,e=t.m.elements;for(let i=t.a*3;i<t.b*3;i+=3){const x=s[i],y=s[i+1],w=s[i+2];z[k++]=e[0]*x+e[4]*y+e[8]*w+e[12];z[k++]=e[1]*x+e[5]*y+e[9]*w+e[13];z[k++]=e[2]*x+e[6]*y+e[10]*w+e[14]}}};
const standNor=(l,no)=>{let k=0;for(const t of l){const s=t.g.attributes.normal.array;standN.getNormalMatrix(t.m);const q=standN.elements;for(let i=t.a*3;i<t.b*3;i+=3){const x=s[i],y=s[i+1],w=s[i+2],a=q[0]*x+q[3]*y+q[6]*w,b=q[1]*x+q[4]*y+q[7]*w,c=q[2]*x+q[5]*y+q[8]*w,d=32767/(Math.sqrt(a*a+b*b+c*c)||1);no[k++]=a*d;no[k++]=b*d;no[k++]=c*d;k++}}};
const standFar=(l,co,rm)=>{let k=0;for(const t of l){const m=(t.b-t.a)*4;if(t.f){const f=t.f,u=v=>Math.round(clamp(v,0,1)*65535),x=u(f.color.r),y=u(f.color.g),z=u(f.color.b),a=Math.round(f.roughness*255),b=Math.round(f.metalness*255);for(let i=k;i<k+m;i+=4){co[i]=x;co[i+1]=y;co[i+2]=z;co[i+3]=65535;rm[i]=a;rm[i+1]=b}}else{co.set(t.g.attributes.color.array.subarray(t.a*4,t.b*4),k);rm.set(t.g.attributes.rm.array.subarray(t.a*4,t.b*4),k)}k+=m}};
/* Dreiecke dazu: Jedes Stück t nimmt die Eckpunkte a bis b und die Einträge ia bis ib seiner Liste */
const standDrei=(l,nv)=>{let n=0,k=0,v=0;for(const t of l)n+=t.ib-t.ia;const z=dreiListe(n,nv);for(const t of l){const o=v-t.a,s=t.g.index&&t.g.index.array;if(s)for(let i=t.ia;i<t.ib;i++)z[k++]=s[i]+o;else for(let i=t.a;i<t.b;i++)z[k++]=i+o;v+=t.b-t.a}return new THREE.BufferAttribute(z,1)};
function* standBau(r){r.updateMatrixWorld(true);standI.copy(r.matrixWorld).invert();const T=new Map(),weg=[],lose=[],sch=[];
  const geh=o=>{for(const c of o.children){if(standFrei(c)||c.isLight)continue;if(c.isLineSegments||c.visible){if(c.isMesh||c.isLineSegments)weg.push([c,new THREE.Matrix4().multiplyMatrices(standI,c.matrixWorld)]);if(c.visible)geh(c)}}};geh(r);
  for(const [c,M4] of weg){const g=c.geometry;if(g.nurSch)continue;if(performance.now()>stEnde)yield;
    const m=c.isMesh?g.teile?c.material:fusMat(c.material):null,rein=m||c.isLineSegments||Object.keys(g.attributes).every(k=>/^(position|normal|uv)$/.test(k));
    if(!rein){lose.push([c,M4]);continue}
    const k=(m||c.material).uuid+c.receiveShadow;let e=T.get(k);if(!e)T.set(k,e={mat:m||c.material,fus:!!m,li:!!c.isLineSegments,emp:c.receiveShadow,l:[]});
    const gg=c.isLineSegments&&g.index?g.toNonIndexed():g,n=gg.attributes.position.count,nd=gg.index?gg.index.count:n,s=M4.getMaxScaleOnAxis();if(!g.boundingSphere)g.computeBoundingSphere();const gr=c.grob,w=(c.castShadow||c.wirft)&&c.isMesh&&c.material.side===THREE.FrontSide&&!c.material.alphaTest;if(c.castShadow&&!w)e.wirft=1;
    for(let i=0,a=0,ia=0;i<(gr?gr.r.length:1);i++){const b=gr?gr.v[i]:n,ib=gr?gr.n[i]:nd;if(b>a)e.l.push({g:gg,m:M4,a,b,ia,ib,r:(gr?gr.r[i]:g.boundingSphere.radius)*s,w,f:g.teile?null:c.material});a=b;ia=ib}}
  const g=new THREE.Group();g.matrixAutoUpdate=false;g.kant=[];g.eigen=[];
  const dazu=o=>{o.matrixAutoUpdate=false;g.add(o);return o};
  for(const e of T.values()){e.l.sort((a,b)=>b.r-a.r);let n=0,d=0;const vEnd=e.l.map(t=>n+=t.b-t.a),enden=e.l.map(t=>d+=t.ib-t.ia),G2=new THREE.BufferGeometry(),ps=new Float32Array(n*3);standPos(e.l,ps);if(!e.li&&e.l.some(t=>t.g.index))G2.setIndex(standDrei(e.l,n));G2.setAttribute('position',new THREE.BufferAttribute(ps,3));G2.computeBoundingSphere();if(performance.now()>stEnde)yield;
    if(!e.li){const no=new Int16Array(n*4);standNor(e.l,no);G2.setAttribute('normal',new THREE.BufferAttribute(no,4,true));
      if(e.fus){const co=new Uint16Array(n*4),rm=new Uint8Array(n*4);standFar(e.l,co,rm);G2.setAttribute('color',new THREE.BufferAttribute(co,4,true));G2.setAttribute('rm',new THREE.BufferAttribute(rm,4,true))}
      else if(e.l.every(t=>t.g.attributes.uv)){const uv=new Float32Array(n*2);let k=0;for(const t of e.l){uv.set(t.g.attributes.uv.array.subarray(t.a*2,t.b*2),k);k+=(t.b-t.a)*2}G2.setAttribute('uv',new THREE.BufferAttribute(uv,2))}}
    const o=dazu(e.li?new THREE.LineSegments(G2,e.mat):new THREE.Mesh(G2,e.mat));o.receiveShadow=e.emp;o.castShadow=!!e.wirft;if(e.li)g.kant.push(o);else{for(const t of e.l)if(t.w&&t.r>=KLEINS)sch.push(t);if(e.l.length>3){o.grob={r:Float32Array.from(e.l,t=>t.r),n:Uint32Array.from(enden),v:Uint32Array.from(vEnd)};o.onBeforeRender=grobAn;o.onAfterRender=grobAus}}g.eigen.push(G2);if(performance.now()>stEnde)yield}
  for(const [c,m] of lose){const o=dazu(new THREE.Mesh(c.geometry,c.material));o.matrix.copy(m);o.castShadow=c.castShadow;o.receiveShadow=c.receiveShadow}
  if(sch.length){let n=0;for(const t of sch)n+=t.b-t.a;const ps=new Float32Array(n*3);standPos(sch,ps);const G3=new THREE.BufferGeometry();G3.setIndex(standDrei(sch,n));G3.setAttribute('position',new THREE.BufferAttribute(ps,3));G3.nurSch=true;G3.computeBoundingSphere();const o=dazu(new THREE.Mesh(G3,NURSCH));o.castShadow=true;g.eigen.push(G3)}
  if(performance.now()>stEnde)yield;const st=STW.get(r);if(!st||standMerk(r)!==st.h)return; // inzwischen hat sich etwas gerührt
  /* Auf der Grafikkarte reicht: Die Kopie im Arbeitsspeicher ist nach dem Hochladen weg */
  for(const q of g.eigen){for(const k in q.attributes)q.attributes[k].onUpload(function(){this.array=null});q.index?.onUpload(function(){this.array=null})}
  g.weg=weg.map(([o])=>[o,o.layers.mask]);for(const [o] of weg)o.layers.mask=0;g.fern=SM.some(m=>m.root===r);scene.add(g);STB.set(r,g);standLage(r,g)}
function standLage(r,g){const p=r.position,d=Math.hypot(p.x-cam.position.x,p.z-cam.position.z);g.visible=r.visible;if(r.visible){g.matrix.compose(p,r.quaternion,r.scale);g.matrixWorldNeedsUpdate=true;for(const o of g.kant)o.visible=g.fern||d<45}return d}
function standWeg(r){if(stJob&&stJob.r===r)stJob=null;const g=STB.get(r);if(!g)return;STB.delete(r);for(const [o,m] of g.weg)o.layers.mask=m;scene.remove(g);for(const q of g.eigen)q.dispose();const s=STW.get(r);if(s)s.t=0}
const standAlle=()=>{stJob=null;for(const r of [...STB.keys()])standWeg(r)};
cv.addEventListener('webglcontextlost',standAlle);
/* Wer gerade stehen könnte. Die eigene Maschine nur, wenn man zu Fuß ist */
function standWer(){const l=[];V.forEach((v,i)=>{if(i!==cur||fuss.an)l.push(v.root)});for(const p of PARK)l.push(p.root);for(const m of SM)if(m.da&&m!==smIch&&m.fahrer==null)l.push(m.root);if(!te.ich)l.push(teG);l.push(brG);return l}
function standTakt(dt){if(fusTakt.neu){fusTakt.neu=0;stNr++}if(BAT.an||G.stand===0){if(STB.size||stJob)standAlle();return}stRund++;const l=standWer(),da=new Set(l);for(const r of [...STB.keys()])if(!da.has(r))standWeg(r);stBau-=dt;
  if(stJob){if(!da.has(stJob.r)||!stJob.r.visible)stJob=null;else{stEnde=performance.now()+2;if(stJob.it.next().done){stJob=null;stBau=.12}}}
  l.forEach((r,n)=>{const g=STB.get(r);if(g){if((stRund+n)%2===0&&standMerk(r)!==STW.get(r).h||standLage(r,g)>150)standWeg(r);return}
    if((stRund+n)%6||!r.visible)return;let s=STW.get(r);if(!s)STW.set(r,s={h:0,t:0});const h=standMerk(r);if(h!==s.h){s.h=h;s.t=0;return}s.t+=dt*6;
    if(s.t>1.2&&stBau<=0&&!stJob&&STB.size<STB_MAX&&Math.hypot(r.position.x-cam.position.x,r.position.z-cam.position.z)<STB_WEIT){const it=standBau(r);stEnde=performance.now()+2;if(it.next().done)stBau=.12;else stJob={r,it}}})}
