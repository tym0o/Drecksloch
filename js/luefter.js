/* ---------- Lüfter: drehende Räder an den Maschinen ----------
   Jeder Rotor ist eine Gruppe in BEWEGT mit userData.rotor. Gebündelt ist das genau ein Zeichenaufruf je Rotor, gerechnet wird nur, was nah ist und läuft.
   LUEFT sagt, wo der Lüfter bei welchem Modell sitzt: 'h' hinten (Blick nach -x) oder 's' rechte Seite (+z), dann x, y, z und Radius im Raum der Gruppe LUEFT_T. Die Riesen (riesen.js) bringen ihre Lüfter selbst mit */
const LUEFT_T=[up,dz.root,null,kp.root,wz.root,hf.root,rlHw];
const LUEFT={'0':['h',-2.87,.91,.01,.36],'0hatschi':['s',-.89,1.3,1.41,.36],'0wolwo-e':['s',.01,.7,1.28,.32],
  '1':['h',-1.68,1.58,-.01,.36],'1liebfrau-pr':['h',-2.15,1.25,0,.42],'1kater':['s',-.02,1.64,.75,.34],'1kommazu':['s',.03,1.64,.75,.26],'1kommazu-575':['s',.94,1.78,.86,.36],
  '4':['h',-2.58,1.92,-.02,.32],'4hammel':['s',-2,1.96,1.07,.32],'4planet':['h',-3.04,2.26,0,.4],'5':['h',-3.6,1.86,.02,.4],'5ponsel':['h',-3.6,1.86,.02,.4],'5reh':['s',-3.19,1.98,1.03,.28],
  '6':['h',-3.75,2.26,-.02,.46],'6kommazu-wa':['h',-3.77,1.63,-.02,.34]};
/* Das Rad: Nabe und sechs schräge Blätter aus einem Stück Material, Achse ist z */
function rotorBau(p,x,y,z,r,s=1){const g=new THREE.Group();g.userData.rotor=s;g.position.set(x,y,z);p.add(g);BEWEGT.add(g);cyl(r*.2,.1,M.st,g,0,0,0,'z',10);for(let i=0;i<6;i++){const b=new THREE.Group();b.rotation.z=i*1.0472;g.add(b);box(r*.68,.02,r*.42,M.st,b,r*.5,0,0).rotation.x=1.05}for(const o of g.children)o.traverse(q=>{q.castShadow=false});return g}
function luefterAn(i,m){const v=V[i];const weg=[];v.root.traverse(o=>{if(o.userData.luft)weg.push(o)});for(const o of weg){o.traverse(q=>BEWEGT.delete(q));o.parent.remove(o)}
  const a=LUEFT[i+m.id];if(a){const [art,x,y,z,r]=a,g=new THREE.Group();g.userData.luft=true;g.position.set(x,y,z);if(art==='h')g.rotation.y=-Math.PI/2;LUEFT_T[i].add(g);
    // Außen +z: Ring, dunkler Grund, Rad und davor ein Gitter
    cyl(r,.03,M.dk,g,0,0,.012,'z',24);const ring=(q,d,t,m2)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(q,d,6,24),m2);o.position.z=t;g.add(o)};ring(r,.035,.05,M.st);ring(r*.62,.009,.13,M.ch);ring(r*.95,.011,.12,M.ch);for(const w of [0,Math.PI/2])box(r*1.9,.016,.012,M.ch,g,0,0,.13).rotation.z=w+.78;shade(g);rotorBau(g,0,0,.075,r*.9)}
  v.rotoren=null}
const rotorenVon=w=>{const l=[],rein=o=>{if(!o.visible)return;if(o.userData.rotor)l.push(o);for(const c of o.children)rein(c)};for(const c of w.children)rein(c);return l};
/* Motor an: schnell, unter Last schneller. Motor aus: läuft langsam aus */
function luefterTakt(dt){const nah=v=>Math.abs(v.x-cam.position.x)+Math.abs(v.z-cam.position.z)<90,dreh=(v,an)=>{const z=an?v.m.ton>=2?7:13+clamp(Math.abs(v.be||0)/5+(v===ex?hydV:0),0,1)*9:0;v.rv=damp(v.rv||0,z,an?1.6:.7,dt);if(v.rv<.05||!nah(v))return;if(!v.rotoren)v.rotoren=rotorenVon(v.root);for(const o of v.rotoren)o.rotation.z+=v.rv*dt*o.userData.rotor};
  V.forEach((v,i)=>dreh(v,playing&&i===cur&&!fuss.an&&!tot(v)||Math.abs(v.v)+Math.abs(v.w||0)>.1));
  for(const p of PARK)if(p.root){if(p.rotW!==p.root){p.rotW=p.root;p.rot=null}dreh(p,NET.an&&flFahrer(p)!==null)}}
V.forEach((v,i)=>{roh(i);zeig(i,v.m);bak(i)}); // beim Laden der Seite standen die Maschinen schon da
