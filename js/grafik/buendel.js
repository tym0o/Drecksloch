/* ---------- Buendeln: hunderte Einzelteile zu wenigen Stuecken zusammenfassen ----------
   Teile mit gleichem Material, die sich nie gegeneinander bewegen, werden ein einziges Mesh. Bewegliche Gruppen stehen in BEWEGT.
   buendeln() selbst steht in szene.js, der Hof nutzt es auch. Was userData.einzeln hat, bleibt, wie es ist. entbuendeln() macht alles wieder rueckgaengig, das braucht der Haendler */
const BEWEGT=new Set([up,bm,stick,bucket,bk,bkT,bkP,bed,arm,rider,bb,...wheels,...kp.wh,...drums,...truck.wh,...HFTEILE,...RLTEILE]);
for(const o of [fill,truck.fill,kp.fill])o.userData.einzeln=true;
function entbuendeln(b){for(const o of b.neu){o.parent.remove(o);o.geometry.dispose()}for(let i=b.weg.length-1;i>=0;i--)b.weg[i][0].add(b.weg[i][1])}
/* Feste Sachen wie der Bauhof: buendeln und nie wieder anfassen */
const fest=g=>{buendeln(g);g.updateMatrixWorld(true);g.traverse(o=>{o.matrixAutoUpdate=false})};
for(const g of ENV.still)fest(g);buendeln(truck.root);
