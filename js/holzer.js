/* ---------- Holzfaeller: sechs Raeder, Kran vorne, Saegekopf dran ---------- */
const HL1=4.2,HL2=3.7,HX=2.35,HY=2.2; // Kranlaengen und wo der Kran auf der Maschine sitzt
const hf={root:new THREE.Group(),x:-4,z:-33.5,y:0,yaw:0,pitch:0,roll:0,v:0,w:0,tl:0,tr:0,rad:2.7,slew:0,sv:0,r:4,y2:1,kipp:0,zu:0,st:0,t:0,ziel:null,baum:-1,hat:[],wh:[],sink:.6,bog:.75,wuehl:.3,steig:.62,tief:.7,yard:true};
const kr=new THREE.Group(),sa1=new THREE.Group(),sa2=new THREE.Group(),kf=new THREE.Group(),krallen=[new THREE.Group(),new THREE.Group()],HFTEILE=[kr,sa1,sa2,kf,...krallen,...hf.wh];
{const t=hf.root,y=M.y,d=M.dk;for(const x of [2.3,-1.15,-2.6])for(const z of [-1.15,1.15]){const g=new THREE.Group();g.position.set(x,.74,z);t.add(g);stollen(g,.74,.62);cyl(.74,.62,d,g,0,0,0,'z',20);cyl(.4,.66,y,g,0,0,0,'z',8);hf.wh.push(g);HFTEILE.push(g)}
 box(6.6,.4,1.3,d,t,-.2,1.05,0);box(1.9,.5,2,y,t,2.35,1.35,0);for(const z of [-1.15,1.15]){box(1.5,.1,.66,d,t,2.3,1.58,z);box(3,.1,.66,d,t,-1.9,1.58,z)}
 ext([[-3.5,0],[-.85,0],[-.85,1.25],[-2.7,1.25],[-3.5,.75]],2,y,t,0,1.5,0,.1);for(const z of [-1.02,1.02])for(let i=0;i<5;i++)box(1.1,.06,.05,d,t,-1.9,1.75+i*.16,z);cyl(.09,.9,d,t,-1.4,3.1,.65,'y');box(.08,.9,1.4,d,t,-3.5,1.85,0);
 box(1.75,.6,1.7,y,t,.1,1.75,0);ext([[-.8,0],[.85,0],[.6,1.35],[-.8,1.35]],1.6,M.gl,t,.1,2.05,0,.03);for(const z of [-.8,.8])for(const x of [-.66,.82])box(.1,1.4,.1,d,t,x,2.75,z).rotation.z=x>0?.18:0;box(1.75,.14,1.8,y,t,0,3.47,0);
 for(const z of [-.6,-.2,.2,.6])box(.1,.16,.24,M.wh,t,.85,3.65,z);cyl(.1,.2,M.or,t,-.5,3.65,0,'y');for(let i=0;i<7;i++)cyl(.02,1.2,d,t,.98,2.15+i*.18,0,'z',6);for(const z of [-1,1]){spiegel(t,.9,3,z);box(.5,.06,.25,d,t,.1,1.2,z*1.1)}for(const z of [-.7,.7])box(.1,.2,.3,M.wh,t,3.35,1.4,z);
 // Kran
 kr.position.set(HX,1.6,0);t.add(kr);cyl(.5,.3,d,kr,0,.1,0,'y',20);box(.6,.7,.7,y,kr,0,.5,0);sa1.position.y=.6;kr.add(sa1);ext([[-.2,-.2],[HL1+.1,-.14],[HL1+.1,.16],[1.6,.36],[-.2,.24]],.36,y,sa1);
 sa2.position.x=HL1;sa1.add(sa2);ext([[-.5,-.05],[-.45,.28],[HL2,.12],[HL2,-.1],[0,-.2]],.28,y,sa2);cyl(.13,.5,M.st,sa2,0,0,0);for(const z of [-.2,.2]){schlauch(sa1,[[.2,.3,z],[1.6,.5,z],[3,.35,z],[4.2,.35,z]]);schlauch(sa2,[[0,.3,z],[1.8,.3,z],[3.4,.2,z],[3.75,-.2,z]])}
 // Saegekopf: greift den Stamm bei x=.42
 kf.position.x=HL2;sa2.add(kf);cyl(.14,.35,M.st,kf,0,-.15,0,'y');box(.34,1.05,.6,y,kf,-.08,-.82,0);box(.5,.2,.5,d,kf,.05,-.3,0);for(const z of [-.3,.3])cyl(.14,.34,d,kf,.16,-.85,z,'y',10);box(.75,.05,.12,M.ch,kf,.3,-1.4,0);box(.4,.2,.5,d,kf,0,-1.34,0);
 krallen.forEach((k,i)=>{const s=i?1:-1;k.position.set(.05,0,s*.3);kf.add(k);for(const y0 of [-.6,-1.1]){const a=ext([[0,0],[.35,.16],[.72,.1],[.86,-.12],[.74,-.04],[.36,.04]],.09,M.st,k,0,y0,0,.01);a.rotation.x=s>0?Math.PI/2:-Math.PI/2}});
 shade(t);scene.add(t);kanten(t);t.updateMatrixWorld(true);
 piston(kr,[.35,.2,0],sa1,[1.7,-.12,0],.11);piston(sa1,[1.9,.36,0],sa2,[-.4,.22,0],.09)}
