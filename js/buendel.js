/* ---------- Buendeln: hunderte Einzelteile zu wenigen Stuecken zusammenfassen ----------
   Teile mit gleichem Material, die sich nie gegeneinander bewegen, werden ein einziges Mesh. Bewegliche Gruppen stehen in BEWEGT.
   Was userData.einzeln hat, bleibt, wie es ist. entbuendeln() macht alles wieder rueckgaengig, das braucht der Haendler */
const BEWEGT=new Set([up,bm,stick,bucket,bk,bkT,bkP,bed,arm,rider,bb,...wheels,...kp.wh,...drums,...truck.wh,...HFTEILE,...RLTEILE]);
for(const o of [fill,truck.fill,kp.fill])o.userData.einzeln=true;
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
for(const g of ENV.still)fest(g);buendeln(truck.root);
