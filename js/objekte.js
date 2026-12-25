/* Fundstuecke */
const KIND=[['Dino-Knochen',250,g=>{cyl(.1,1.1,M.bone,g,0,0,0,'x');for(const x of [-.6,.6])for(const z of [-.12,.12]){const s=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),M.bone);s.position.set(x,0,z);g.add(s)}}],
 ['Schatztruhe',500,g=>{box(1,.5,.65,M.wood,g,0,0,0);const c=cyl(.33,1,M.wood,g,0,.26,0,'x');c.scale.y=1;for(const x of [-.35,.35])box(.1,.62,.72,M.gold,g,x,.06,0);box(.2,.25,.1,M.gold,g,0,.1,.36)}],
 ['Goldklumpen',400,g=>{const s=new THREE.Mesh(new THREE.IcosahedronGeometry(.42,0),M.gold);s.scale.set(1.2,.8,1);g.add(s)}],
 ['Quietscheente',150,g=>{const a=new THREE.Mesh(new THREE.SphereGeometry(.38,14,10),M.gold);a.scale.set(1.25,.8,1);const b=new THREE.Mesh(new THREE.SphereGeometry(.25,14,10),M.gold);b.position.set(.3,.42,0);g.add(a,b);box(.2,.07,.2,M.or,g,.56,.4,0)}],
 ['Oma ihr Klo',200,g=>{cyl(.3,.4,M.wh,g,.1,-.1,0,'y');const t=new THREE.Mesh(new THREE.TorusGeometry(.26,.08,8,16),M.wh);t.rotation.x=1.57;t.position.set(.1,.14,0);g.add(t);box(.25,.6,.6,M.wh,g,-.35,.35,0)}]];
const finds=[];
for(let i=0;i<64;i++){const k=KIND[i%5],g=new THREE.Group();k[2](g);shade(g);scene.add(g);finds.push({i,g,k,got:false,t:0})}
function dressFinds(){seed=[4242,977,3131,8087,5519,6257,2718,7411,6841,9203,4711][map];for(const f of finds){let x=(rnd()*2-1)*38,z=YARD+6+rnd()*60;if(f.i===0){x=8;z=-12}if(f.i>23)z=44+rnd()*30;if(f.i>31){x=(rnd()*2-1)*(H-12);z=YV+8+rnd()*(Z1-YV-24)}/* In Grauhausen nie unter Straßen, Bauplätzen und Wasser */if(map===10)for(let n=1;n<30&&(fix[cell(x,z)]||wl[cell(x,z)]>-50&&h0[cell(x,z)]<wl[cell(x,z)]+.3||Object.values(PLAETZE).some(p=>Math.abs(x-p[0])<p[2]+1&&Math.abs(z-p[1])<p[3]+1)||bpAuf0(x,z,1));n++){x=(hash(f.i,n)*2-1)*(f.i>31?H-14:70);z=6+hash(n,f.i+9)*(f.i>31?Z1-24:110)}const y=h0[cell(x,z)]-1-rnd()*2.6;f.g.rotation.set(rnd()-.5,rnd()*6,rnd()-.5);f.g.position.set(x,y,z);f.g.scale.setScalar(1);const got=W.found.includes(f.i);Object.assign(f,{x,y,z,got,t:0});f.g.visible=!got}}

/* Tore */
let gates=[],gi=0,lapT=-1;
function drawGates(){for(const g of gates)scene.remove(g.o);gates=W.gates.map((q,n)=>{const o=new THREE.Group();for(const s of [-2.6,2.6]){cyl(.07,3.4,M.wh,o,0,1.7,s,'y');const f=ext([[0,0],[0,.8],[-1.1,.4]],.04,n?M.or:M.gold,o,0,2.5,s,.005);f.rotation.y=.2}shade(o);o.rotation.y=q[2];scene.add(o);return{o,x:q[0],z:q[1]}});gi=0;lapT=-1}
