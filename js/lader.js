/* ---------- Radlader: Knicklenker. Vorder- und Hinterwagen drehen in der Mitte gegeneinander, vorne Hubarm und Schaufel ---------- */
const rl={root:new THREE.Group(),mx:[0,0,0],x:5,z:-33.5,y:0,yaw:0,pitch:0,roll:0,v:0,w:0,tl:0,tr:0,rad:3,load:0,cap:3,arm:-.28,tilt:-.45,knick:0,act:'',full:false,wh:[],sink:.5,bog:.6,wuehl:.25,steig:.6,tief:.8,yard:true};
const rlVw=new THREE.Group(),rlHw=new THREE.Group(),rlLa=new THREE.Group(),rlSch=new THREE.Group(),RLTEILE=[rlVw,rlHw,rlLa,rlSch];
{const t=rl.root,y=M.y,d=M.dk;t.add(rlVw,rlHw);
 // Raeder: je zwei vorn (am Vorderwagen) und hinten (am Hinterwagen)
 for(const [p,x] of [[rlVw,1.75],[rlHw,-1.75]])for(const z of [-1.3,1.3]){const g=new THREE.Group();g.position.set(x,.9,z);p.add(g);stollen(g,.9,.85);cyl(.9,.85,d,g,0,0,0,'z',24);cyl(.48,.9,y,g,0,0,0,'z',8);rl.wh.push(g);RLTEILE.push(g)}
 // Hinterwagen: Rahmen, Motorhaube, Gegengewicht, Auspuff
 box(3.6,.5,2.1,d,rlHw,-1.5,1.15,0);box(2.8,1.2,2.4,y,rlHw,-1.7,2.05,0);box(.8,1.6,2.5,y,rlHw,-3.3,1.9,0);for(let i=0;i<5;i++)box(.04,.9,.06,d,rlHw,-3.72,1.9,-.9+i*.45);
 for(const z of [-1.3,1.3])box(1.9,.12,1.1,d,rlHw,-1.75,2,z*1.0);cyl(.09,1.1,d,rlHw,-.9,3.3,.8,'y');for(let i=0;i<4;i++)box(.9,.05,.05,d,rlHw,-1.6,2.5+i*.12,1.22);
 // Vorderwagen: Rahmen, Kabine, Dach, Rundumleuchte
 box(3.2,.5,2.1,d,rlVw,1,1.15,0);box(2,.35,1.9,y,rlVw,.1,1.6,0);ext([[-.95,0],[.95,0],[.7,1.5],[-.95,1.5]],1.7,M.gl,rlVw,.1,1.85,0,.03);
 for(const z of [-.85,.85])for(const x of [-.8,.9])box(.1,1.5,.1,d,rlVw,x,2.65,z).rotation.z=x>0?.15:0;box(1.9,.14,1.95,y,rlVw,.05,3.45,0);cyl(.1,.2,M.or,rlVw,-.4,3.62,0,'y');
 for(const z of [-.7,.7])box(.1,.2,.3,M.wh,rlVw,.95,3.5,z);for(const z of [-1.1,1.1])spiegel(rlVw,.95,3,z);for(const z of [-1.3,1.3])box(1.8,.12,1.1,d,rlVw,1.75,2,z);
 // Hubarm mit zwei Holmen, Querstrebe und Schaufel
 rlLa.position.set(.85,1.9,0);rlVw.add(rlLa);for(const z of [-1.05,1.05])box(3.6,.32,.3,y,rlLa,1.8,0,z);box(.3,.4,2.4,y,rlLa,3.2,0,0);box(.3,.3,2.2,d,rlLa,.2,-.3,0);
 rlSch.position.set(3.55,0,0);rlLa.add(rlSch);
 ext([[-.3,-.55],[1.45,-.55],[1.58,-.4],[1.05,-.3],[.25,.05],[.3,.75],[-.4,.8],[-.45,-.1]],3,d,rlSch,0,0,0,.04);box(.14,.07,3.04,M.ch,rlSch,1.52,-.5,0);for(const z of [-1.2,-.4,.4,1.2])box(.4,.06,.1,M.ch,rlSch,1.66,-.47,z);
 for(const z of [-1.4,1.4])box(1.9,.5,.08,d,rlSch,.45,.1,z);
  rl.fill=fill.clone();rl.fill.material=fill.material.clone();rl.fill.userData.einzeln=true;rlSch.add(rl.fill);rl.fill.visible=false;
 shade(t);scene.add(t);kanten(t);t.updateMatrixWorld(true)}
