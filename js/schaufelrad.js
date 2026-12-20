/* ---------- Schaufelradbagger ----------
   Das Rad frisst sich mit zwölf Schaufeln durch den Berg, Bänder bringen die Erde nach hinten. Der Abwurf sucht sich allein ein Ziel: Kipper, sonst das Förderband im Tagebau, sonst ein Haufen.
   Kein Kubikmeter geht verloren: Was cut() wegnimmt, liegt in srb.bf, bis es am Abwurf wieder raus ist. W.radM abgebaut, W.radB übers Band verkauft, W.radK volle Kipper */
/* Modelle beim Händler (Kategorie 7). cap: m³ je Sekunde, g: Größe, b: wie breit das Rad ist. Gekaufte kommen in jede Welt mit, S.srad merkt, welcher dasteht */
const SRM=[
  {id:'sr-haps',marke:'Kniffel',name:'SRS 40 Häppchen',preis:35000,text:'Der Kleine. Passt fast überall hin und knabbert sich durch jeden Hügel',lack:0xff7a1a,haus:0x3b4046,cap:13,g:.62,b:1},
  {id:'sr-nimm',marke:'Kniffel & Sohn',name:'SRS 290 Nimmersatt',preis:90000,text:'Der Klassiker aus dem Tagebau. Zwölf Schaufeln und nie satt',lack:0xf0b41c,haus:0x2f6f9f,cap:30,g:1,b:1},
  {id:'sr-berg',marke:'Krauts',name:'SRS 1400 Bergfresser',preis:220000,text:'Morgens Berg, abends Parkplatz',lack:0xd23a22,haus:0xe9e4d8,cap:75,g:1.32,b:1.3},
  {id:'sr-ende',marke:'Krauts',name:'SRS 9999 Weltuntergang',preis:500000,text:'Das größte Ding, das je gefahren ist. Der Mond hat schon Angst',lack:0x2b2f36,haus:0xff5a1f,cap:170,g:1.7,b:1.6}];
const RA_R=3.5,RA_B=1.15,RA_A=17,raG=new THREE.Group(),srb={id:'rad',name:'Schaufelradbagger',root:raG,stoss:[7.2,7.2,4.7,900],get heim(){const m=srHab();if(!m)return null;srAn(m);return srb.g>1.1?[RBAND.x+11*srb.g,160,-1.57]:[RBAND.x+10.8*Math.max(.9,srb.g),186,0]},darf:()=>!!srHab(),nur:8,weit:34,auge:7,knopf:'Ausleger hoch',handK:'Rad an',an:false,sl:0,hb:-.2,sv:0,hv:0,bf:0,mx:[0,0,0],dw:0,druck:0,aw:Math.PI,al:13,voll:0,tl:0,zeigT:0,f:0};
const raO=smGruppe(raG,0,2.9,0),raA=smGruppe(raO,3.2,5.2,0),raR=smGruppe(raA,RA_A-3.2,0,0),raB=smGruppe(raO,0,4.6,0),raT=smGruppe(raB,0,0,0),raSeil=[],raNam=[],raF={};let raX=null;
/* Stab zwischen zwei Punkten und Fachwerk daraus */
const raStab=(p,a,b,r,m)=>{const o=limb3(p,a,b,r);o.material=m;return o};
function raFach(p,x0,x1,y0,y1,h0f,h1f,b,n,m,r=.11){const P=(i,o,s)=>{const u=i/n,x=lerp(x0,x1,u),y=lerp(y0,y1,u);return[x,y+(o?lerp(h0f,h1f,u):0),s*b/2]};for(const s of [-1,1]){for(const o of [0,1])raStab(p,P(0,o,s),P(n,o,s),r,m);for(let i=0;i<=n;i++){raStab(p,P(i,0,s),P(i,1,s),r*.7,m);if(i<n)raStab(p,P(i,i%2,s),P(i+1,(i+1)%2,s),r*.6,m)}}
  for(let i=0;i<=n;i++)for(const o of [0,1])raStab(p,P(i,o,-1),P(i,o,1),r*.6,m)}
const raPlatten=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,.13,1.5),new THREE.MeshStandardMaterial({color:0x35312d,roughness:.85,metalness:.2}),6*30),raKlump=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.34,0),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),46),raErde=[];
{const t=raG,g=mat(0xf0b41c,{roughness:.45,lack:true}),b=mat(0x2f6f9f,{roughness:.5}),d=M.dk,s=M.st,w=M.wh,gl=M.gl;raF.g=g;raF.b=b;
 const gel=(p,x0,x1,y,z)=>{griff(p,x0,x1,y,z);raStab(p,[x0,y-.25,z],[x1,y-.25,z],.02,d)};
 // Drei Raupenpaare und der Unterwagen
 for(const [x,z] of [[4.2,-3.3],[4.2,3.3],[-4.2,-3.3],[-4.2,3.3],[0,-3.9],[0,3.9]]){ext([[-2.55,.2],[-2.15,-.02],[2.15,-.02],[2.55,.2],[2.55,.75],[2.1,1.06],[-2.1,1.06],[-2.55,.75]],1.15,d,t,x,.16,z,.04);for(let i=0;i<6;i++)cyl(.24,1.25,s,t,x-1.75+i*.7,.36,z,'z',14);for(const q of [-2.1,2.1])cyl(.46,1.3,g,t,x+q,.66,z,'z',18);box(3,.5,1.3,g,t,x,1.2,z)}
 for(const x of [-4.2,4.2])box(1.5,.9,7.4,g,t,x,1.65,0);box(9.4,.8,3.4,g,t,0,1.85,0);box(1.5,.7,8.4,g,t,0,1.7,0);cyl(2.9,.5,s,t,0,2.5,0,'y',40);for(let i=0;i<36;i++)cyl(.07,.14,M.ch,t,Math.cos(i*.1745)*2.65,2.8,Math.sin(i*.1745)*2.65,'y',6);
 for(const z of [-1,1]){for(let i=0;i<5;i++)box(.5,.06,.9,s,t,-5.6-i*.16,.5+i*.42,z*1.2);gel(t,-5,5,3,z*2.2)}
 // Oberwagen: Plattform, Maschinenhaus, Geländer
 box(11.5,.5,5.4,g,raO,-1.4,.35,0);cyl(2.8,.2,d,raO,0,.05,0,'y',40);for(const z of [-2.75,2.75])gel(raO,-7,4.2,1.55,z);
 ext([[-3.2,0],[2.2,0],[2.2,2.4],[1.8,2.75],[-3.2,2.75]],2,b,raO,-3.4,.6,1.5,.06);for(let i=0;i<4;i++)box(.75,.65,.05,gl,raO,-5.9+i*1.25,2.35,2.52);for(let i=0;i<6;i++)box(.1,1,.05,d,raO,-1.9+i*.22,1.4,2.52);ext([[-2.6,0],[2,0],[2,2],[-2.6,2]],1.7,b,raO,-3.4,.6,-1.6,.06);for(const x of [-5,-3.8]){cyl(.17,1.5,d,raO,x,3.2,-1.6,'y',14);cyl(.2,.2,M.ch,raO,x,3.9,-1.6,'y',14)}for(let i=0;i<3;i++)cyl(.42,.2,d,raO,-4.6+i*1.4,2.68,-1.6,'y',18);
 for(const m of SRM){const n=smGruppe(raO,0,0,0),f=m.id==='sr-berg'?'#b3261a':'#ffffff';schrift(n,m.marke.toUpperCase(),4.2,.55,-3.9,1.15,2.53,0,f);schrift(n,m.name.toUpperCase(),4.4,.48,-3.6,1.6,-2.48,Math.PI,f);raNam.push(n)}
 // Aufbauten der ganz Großen: zweites Stockwerk, Schlote, Kran und Flutlicht
 {const x=raX=smGruppe(raO,0,0,0);ext([[-2.4,0],[1.6,0],[1.6,1.7],[1.3,2],[-2.4,2]],1.9,b,x,-3.6,3.35,1.5,.06);for(let i=0;i<4;i++)box(.6,.7,.05,gl,x,-5.4+i*.95,4.6,2.47);for(let i=0;i<4;i++){cyl(.2,2.4,d,x,-6.2+i*.62,4.2,-1.6,'y',16);cyl(.25,.24,M.ch,x,-6.2+i*.62,5.4,-1.6,'y',16)}gel(x,-6,-2.1,5.9,2.4);gel(x,-6,-2.1,5.9,.6);
  for(const z of [-2.6,2.6]){raStab(x,[4,.6,z],[4,5.6,z],.08,d);box(.3,.5,1.1,w,x,4.1,5.7,z)}raStab(x,[-6.6,.6,2.2],[-6.6,8,2.2],.14,g);raStab(x,[-6.6,7.8,2.2],[-3,9,2.2],.1,g);raStab(x,[-3,9,2.2],[-3,7.4,2.2],.02,d);for(const z of [-1.95,1.95])ext([[-1.6,-1.1],[1.2,-1.1],[1.2,.9],[-1.6,.9]],.5,s,x,-12.5,7.3,z,.06)}
 // Turm mit Seilen und Gegenausleger mit Ballast
 for(const z of [-1.9,1.9]){raStab(raO,[2.6,.6,z],[-1.2,13.4,z*.45],.2,g);raStab(raO,[-4.2,.6,z],[-1.2,13.4,z*.45],.16,g);for(let i=1;i<6;i++){const u=i/6,v=1-.55*u;raStab(raO,[lerp(2.6,-1.2,u),lerp(.6,13.4,u),z*v],[lerp(-4.2,-1.2,u),lerp(.6,13.4,u),z*v],.07,g);raStab(raO,[lerp(2.6,-1.2,u),lerp(.6,13.4,u),z*v],[lerp(-4.2,-1.2,u-1/6),lerp(.6,13.4,u-1/6),z*(1-.55*(u-1/6))],.05,g)}}
 for(let i=1;i<7;i++){const u=i/6.5,q=1.9*(1-.55*u);raStab(raO,[lerp(2.6,-1.2,u),lerp(.6,13.4,u),-q],[lerp(2.6,-1.2,u),lerp(.6,13.4,u),q],.08,g)}cyl(.3,2.2,s,raO,-1.2,13.5,0,'z',18);for(const z of [-.6,0,.6])cyl(.5,.1,d,raO,-1.2,13.5,z,'z',22);{const l=cyl(.13,.3,M.or,raO,-1.2,14.1,0,'y',12);raStab(raO,[-1.2,14,.5],[-1.2,16,.5],.04,s)}
 raFach(raO,-3,-13,6.6,7.6,1.5,1.5,2.6,7,g,.13);raStab(raO,[-4.2,.8,-1.3],[-4.4,6.8,-1.3],.18,g);raStab(raO,[-4.2,.8,1.3],[-4.4,6.8,1.3],.18,g);ext([[-1.5,-1.6],[1.4,-1.6],[1.6,1.1],[-1.5,1.1]],3.4,s,raO,-12.6,7.3,0,.1);for(let i=0;i<4;i++)box(.06,1.8,.36,i%2?w:M.rd,raO,-14.15,7.1,-1.2+i*.8);gel(raO,-11,-4,9.9,1.4);gel(raO,-11,-4,9.9,-1.4);for(const z of [-.8,.8])raStab(raO,[-1.2,13.5,z],[-11.8,8.9,z],.055,d);
 // Radausleger: Fachwerk, Band, Kabine
 raFach(raA,0,RA_A-5.2,-.7,-.45,1.9,1.1,2.1,9,g,.13);box(RA_A-4.6,.16,1.25,d,raA,(RA_A-5)/2,.1,0);for(let i=0;i<14;i++)cyl(.12,1.3,s,raA,.4+i*.88,-.02,0,'z',10);for(const z of [-1.18,1.18])gel(raA,.4,RA_A-6,1.95,z);cyl(.45,2.6,s,raA,0,0,0,'z',22);
 for(const z of [-1.5,1.5]){ext([[-2.3,-.5],[.5,-.42],[.55,.42],[-2.3,.75]],.3,g,raA,RA_A-3.2,0,z,.04);cyl(.62,.4,s,raA,RA_A-3.2,0,z*1.08,'z',24)}ext([[-.9,-.6],[.9,-.6],[.9,.6],[-.9,.6]],.9,b,raA,RA_A-4.9,.2,2.05,.06);cyl(.38,1.1,d,raA,RA_A-4.9,.95,2.05,'x',18);
 {const k=smGruppe(raA,RA_A-8.2,1.2,-2);ext([[-1,0],[.9,0],[1.25,.7],[1,1.9],[-1,2]],1.5,w,k,0,0,0,.06);ext([[.86,.45],[1.27,.72],[1.04,1.8],[.8,1.8]],1.3,gl,k,0,0,0,.02);ext([[-.7,.7],[1,.7],[.85,1.75],[-.7,1.75]],1.54,gl,k,0,0,0,.02);box(2.2,.12,1.7,g,k,0,2.05,0);box(2.4,.12,1.9,s,k,0,-.06,0)}
 for(const z of [-.9,.9])for(const x of [2,6])box(.2,.26,.34,w,raA,RA_A-6.2+x*.1,1.35,z);
 // Das Rad: Scheibe, Speichen, zwölf Schaufeln mit Zähnen
 {const r=raR;for(const z of [-.5,.5]){const o=new THREE.Mesh(new THREE.TorusGeometry(2.45,.2,12,48),g);o.position.z=z;r.add(o);cyl(1.1,.12,g,r,0,0,z,'z',30)}cyl(2.4,.5,d,r,0,0,0,'z',40);cyl(.5,2.6,s,r,0,0,0,'z',22);for(let i=0;i<12;i++){const a=i*.5236,q=new THREE.Group();q.rotation.z=a;r.add(q);box(1.7,.2,.16,g,q,1.6,0,.56);box(1.7,.2,.16,g,q,1.6,0,-.56);
   ext([[2.4,-.62],[3.3,-.72],[3.48,-.5],[3.36,.1],[2.5,.42]],.1,g,q,0,0,.86,.015);ext([[2.4,-.62],[3.3,-.72],[3.48,-.5],[3.36,.1],[2.5,.42]],.1,g,q,0,0,-.86,.015);ext([[2.42,.4],[2.5,.46],[3.4,.12],[3.36,.04]],1.8,g,q,0,0,0,.01);ext([[3.3,.08],[3.42,.1],[3.5,-.5],[3.38,-.52]],1.84,s,q,0,0,0,.01);for(let j=-2;j<=2;j++)ext([[3.34,-.4],[3.52,-.42],[3.5,-.92],[3.42,-.92]],.15,M.ch,q,0,0,j*.4,.01)}
   for(let i=0;i<14;i++)cyl(.06,.1,M.ch,r,Math.cos(i*.449)*.85,Math.sin(i*.449)*.85,.6,'z',6)}
 // Abwurfausleger, der vordere Teil fährt aus
 box(.9,.5,2.2,g,raB,.2,-.3,0);cyl(.8,.5,s,raB,0,-.4,0,'y',24);raFach(raB,.6,9,0,.6,1.2,1,1.7,6,g,.1);box(8.8,.14,1.1,d,raB,4.8,.75,0).rotation.z=.07;for(const z of [-.95,.95])gel(raB,1,8.6,2.2,z);raFach(raT,2,10,.2,.8,.8,.7,1.25,6,w,.08);box(8.2,.12,.95,d,raT,6,.95,0).rotation.z=.07;cyl(.34,1.2,s,raT,10,1.2,0,'z',18);ext([[-.5,.5],[.5,.7],[.36,-1.2],[-.36,-1.2]],1.2,b,raT,10.3,1,0,.04);for(const z of [-.5,.5])box(.16,.2,.2,M.rd,raT,10.7,1.5,z);
 shade(t);kanten(t);schilderRaus(t);buendeln(t);raPlatten.castShadow=true;raPlatten.frustumCulled=raKlump.frustumCulled=false;t.add(raPlatten);raKlump.castShadow=false;t.add(raKlump);for(let i=0;i<46;i++)raErde.push([Math.random()-.5,Math.random()*6,.6+Math.random()*.7]);
 for(let i=0;i<4;i++){const o=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,1,8),d);o.castShadow=true;o.frustumCulled=false;raO.add(o);raSeil.push(o)}}
smNeu(srb);
/* ---- Förderband auf der Sohle: hier landet der Abraum, bezahlt wird je m³ ---- */
const RBAND={x:3.2,z0:150,z1:232},RB_LOHN=2,rbG=new THREE.Group(),rbKl=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.4,0),raKlump.material,60);let rbT=0,rbF=0,rbGeld=0,rbM=0;
{const g=rbG,L=RBAND.z1-RBAND.z0,zm=(RBAND.z0+RBAND.z1)/2;for(let i=0;i<=14;i++){const z=RBAND.z0+i*L/14;for(const s of [-1,1]){klotz(g,.14,1.5,.14,M.st,s*.85,.55,z);klotz(g,.5,.12,.5,BH.boden,s*.85,-.16,z)}klotz(g,1.8,.12,.12,M.st,0,1.1,z)}for(const s of [-1,1]){klotz(g,.14,.24,L,BH.gelb,s*.95,1.3,zm)}klotz(g,1.5,.08,L,M.dk,0,1.34,zm);
 klotz(g,4,4.6,4.4,BH.gelb,0,2.1,RBAND.z1+2.6);klotz(g,4.3,.3,4.8,M.dk,0,4.5,RBAND.z1+2.6);klotz(g,2,1.3,.1,BH.fenster,0,3,RBAND.z1+4.85);klotz(g,3.4,2.2,.2,M.dk,0,1.6,RBAND.z0-.5);schrift(g,'ABRAUM',3.2,.8,0,3.7,RBAND.z1+.36,Math.PI,'#1f1a15');shade(g);fest(g);rbKl.frustumCulled=false;g.add(rbKl);g.visible=false;scene.add(g);
 BAUTEN.push({x:RBAND.x,z:-999,yaw:0,l:1.1,b:L/2+1,h:4,band:1},{x:RBAND.x,z:-999,yaw:0,l:2.2,b:2.4,h:8.4,band:2})}
srb.m=SRM[1];const raDa=()=>map===8;
srb.hint=()=>!srb.an?(isTouch?'Rad an startet das Schaufelrad':'H startet das Schaufelrad'):isTouch?'Joystick: fahren und schwenken. Knöpfe: Ausleger runter und hoch':'W S fahren, A D schwenken, Maustaste Ausleger runter, Leertaste hoch';
srb.hand2=()=>{srb.an=!srb.an;beep(srb.an?[90,120,160,220]:[200,140,90],.14,'sawtooth');toast(srb.an?'Schaufelrad läuft an':'Schaufelrad aus');schalter();hud(true)};
srb.stand=()=>{Object.assign(srb,{an:false,sl:0,hb:-.2,v:0,bf:0,aw:Math.PI,druck:0,f:0});const m=srHab();if(m)srAn(m)};
/* Modell anziehen: Größe, Farben, Schrift */
function srAn(m){srb.m=m;srb.g=m.g;srb.name=m.id==='sr-nimm'?'Schaufelradbagger':m.name;srb.auge=7*m.g;srb.weit=Math.min(54,34*m.g);raG.scale.setScalar(m.g);raR.scale.z=m.b;raF.g.color.setHex(m.lack);raF.b.color.setHex(m.haus);SRM.forEach((q,i)=>{raNam[i].visible=q===m});raX.visible=m.g>1.2;srb.tlA=undefined;srb.neu=true}
/* Welcher gehört mir und steht gerade da? Große stehen im Tagebau längs zur Wand (heim), damit das Band in Reichweite bleibt */
function srHab(){return SRM.find(m=>m.id===S.srad&&hat(m))||(frei()?SRM[1]:SRM.filter(hat).pop())}
/* Vom Händler: hinstellen, im Tagebau auf den Heimplatz, sonst vor einen hin */
function srHin(m){if(NET.gast)return toast('Das macht der Gastgeber');if(smIch===srb)smAb(true);S.srad=m.id;Object.assign(srb,{an:false,sl:0,hb:-.2,v:0,bf:0,aw:Math.PI,druck:0});srAn(m);if(map===8){if(W.sm)delete W.sm.rad;[srb.x,srb.z,srb.yaw]=srb.heim;srb.neu=true;srb.da=true;smMerk(srb);toast(m.name+' steht an der Wand im Tagebau',3)}else smHolen(srb)}
/* Für den Händler: Kopie mit eigenen Farben */
function srKopie(m){const alt=srb.m,p=raG.position.clone(),r=raG.rotation.clone(),q=[raO.rotation.y,raA.rotation.z,raB.rotation.y,raT.position.x],sv=raG.visible;srAn(m);raG.visible=true;raG.position.set(0,0,0);raG.rotation.set(0,0,0);raO.rotation.y=0;raA.rotation.z=-.1;raB.rotation.y=2.7;raT.position.x=2.5;srb.f=0;raG.updateMatrixWorld(true);raBild(0);const k=raG.clone(),a=raF.g.clone(),b=raF.b.clone();k.traverse(o=>{if(o.material===raF.g)o.material=a;else if(o.material===raF.b)o.material=b});
  srAn(alt);srb.neu=false;raG.visible=sv;raG.position.copy(p);raG.rotation.copy(r);[raO.rotation.y,raA.rotation.z,raB.rotation.y,raT.position.x]=q;raG.updateMatrixWorld(true);return k}
/* Was das Rad unten wegnimmt, bricht oben nach: steile Kanten neben dem Rad kippen in Brocken ab und rutschen vor die Wand. Jeder Kubikmeter landet unten */
let brT=0;function raBruch(dt){if((brT-=dt)>0)return;const g=srb.g,P=raP;for(let n=0;n<14;n++){const a=Math.random()*6.283,d=(RA_R*.5+Math.random()*(RA_R+2.5))*g,x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d,k=cell(x,z);if(k<0||fix[k])continue;const ux=-Math.cos(a),uz=-Math.sin(a),f=cell(x+ux*1.8,z+uz*1.8);if(f<0||fix[f])continue;const fuss0=h[f],hoch=h[k]-fuss0;if(hoch<2.6)continue;
    const r=(1.1+Math.random()*1.5)*Math.sqrt(g),q=Math.min(hoch*.6,.8+Math.random()*1.6);let v=0;const mi=[0,0,0];feld(x,z,r,(c,X,Z)=>{const e=1-((X-x)**2+(Z-z)**2)/(r*r);if(e<=0||fix[c]||h[c]-fuss0<1.6)return;const t=Math.min(q*(.35+.65*e)*(.8+.4*hash(c,n)),h[c]-fuss0-1),w=cut(c,h[c]-t,t);if(w>0){v+=w;for(let i=0;i<3;i++)mi[i]+=(CM[i]-mi[i])*w/v;wild[c]=0;wake(c)}});if(v<.2)continue;
    for(let i=0;i<5;i++)pour(x+ux*(1.6+Math.random()*1.8)+(Math.random()-.5)*r*1.6,z+uz*(1.6+Math.random()*1.8)+(Math.random()-.5)*r*1.6,v/5,...mi);const y=fuss0+hoch;for(let i=0;i<12;i++)clump(x+(Math.random()-.5)*r*1.6,y-Math.random()*q,z+(Math.random()-.5)*r*1.6,ux*(1.5+Math.random()*2.5),Math.random(),uz*(1.5+Math.random()*2.5),0,.16+Math.random()*.34,...mi);for(let i=0;i<5;i++)puff(x+ux*(i*.5)+(Math.random()-.5)*r,lerp(y,fuss0,i/5)+.4,z+uz*(i*.5)+(Math.random()-.5)*r,2.6+Math.random()*1.5);
    const l=nah(x,z,80);rausch(260,60,.55,.35*l*Math.min(1.5,.5+v*.12),{q:.5});if(smIch===srb)shake=Math.max(shake,Math.min(.7,.2+v*.05));brT=.18+Math.random()*.4;return}brT=.1}
const raP=new THREE.Vector3(),raQ=new THREE.Vector3();
/* Wohin mit der Erde? Liefert [x,z,Art,Ziel] */
function raZiel(){const r=srb,frei2=(x,z,lo,hi)=>{const d=Math.hypot(x-r.x,z-r.z);return d>lo*r.g&&d<hi*r.g&&Math.abs(wrap(Math.atan2(-(z-r.z),x-r.x)-r.yaw-r.sl))>.75};let best=null,bd=99;for(const t of raKipper())if(t.load<t.cap-.05&&Math.abs(t.v)<.8&&t.tilt<.08){const [fx,fz]=fwd(t.yaw),x=t.x-fx*1.1*t.g,z=t.z-fz*1.1*t.g,d=Math.hypot(x-r.x,z-r.z);if(d<bd&&frei2(x,z,8.5,19)){bd=d;best=[x,z,1,t]}}if(best)return best;
  if(raDa()){const z=clamp(r.z,RBAND.z0+1,RBAND.z1-1);if(frei2(RBAND.x,z,8.5,19))return[RBAND.x,z,2];for(const q of [8,-8,14,-14]){const z2=clamp(r.z+q,RBAND.z0+1,RBAND.z1-1);if(frei2(RBAND.x,z2,8.5,19))return[RBAND.x,z2,2]}}
  const a=r.yaw+r.sl+Math.PI,[fx,fz]=fwd(a);return[r.x+fx*18*r.g,r.z+fz*18*r.g,0]}
const raKipper=()=>[...(W.fuhre||kp.holz.length?[]:[kp]),...PARK.filter(p=>p.i===3)];
/* Schneiden: alle Felder unter der Radscheibe, höchstens RA_MAX m³ in der Sekunde */
function raSchnitt(dt){const r=srb,[fx,fz]=fwd(r.yaw+r.sl),P=raP,R=RA_R*r.g,B=RA_B*r.g*r.m.b,max=r.m.cap*dt,tief=5*dt*r.g,M2=Math.ceil(R*5.2),n=Math.floor(Math.random()*M2);let got=0,rest=0,c=0,kohle=0;
  for(let i=0;i<M2;i++){const u=-R+((i+n)%M2+.5)*R*2/M2,yb=P.y-Math.sqrt(Math.max(0,R*R-u*u));for(let w=-B;w<=B+.01;w+=.38){const k=cell(P.x+fx*u-fz*w,P.z+fz*u+fx*w);if(k<0||fix[k]||h[k]<=yb)continue;c++;if(got<max){const oz=erzHier(k,h[k]),v=cut(k,yb,tief);if(v>0){got+=v;if(oz)kohle+=v;const a=v/(r.bf+=v);for(let q=0;q<3;q++)r.mx[q]=lerp(r.mx[q],CM[q],a);wild[k]=0;mob[k]=10}}rest+=Math.max(0,h[k]-yb)}}
  r.druck=damp(r.druck,c?clamp(rest/c/1.6,0,1):0,6,dt);if(got>0){raBruch(dt);W.radM=(W.radM||0)+got;S.dug+=got;changed=true;if(kohle)rbGeld+=kohle*12;const g=r.yaw+r.sl;if(Math.random()<dt*26){const u=(Math.random()-.3)*2.6,x=P.x+fx*u,z=P.z+fz*u;puff(x,hAt(x,z)+.5,z,2.2);clump(x,hAt(x,z)+.6,z,-fx*(1+Math.random()*3),2+Math.random()*3,-fz*(1+Math.random()*3)+(Math.random()-.5)*3,0,.14+Math.random()*.2,CM[0],CM[1],CM[2])}}return got}
srb.takt=function(dt,ich2){const r=srb,[t,s]=ich2?smTasten():[0,0];r.dw=damp(r.dw,r.an?1.15*(1-.35*r.druck):0,r.an?.8:1.2,dt);
  // Fahren: das Fahrwerk dreht sich langsam dahin, wo der Ausleger zeigt
  const br=1-r.druck;const dy=clamp(r.sl,-.22,.22)*clamp(Math.abs(r.v)/1.2,0,1)*(r.v<0?-.4:1);smFahr(r,t>0?t*br:t,0,dt,1.5,0,true);r.yaw+=dy*dt;r.sl-=dy*dt;r.tl+=r.v*dt;
  r.sv=damp(r.sv,s*.3*Math.max(.12,br),2,dt);r.sl=clamp(r.sl+r.sv*dt,-1.9,1.9);const run=ich2?(K.Space||ptr.alt?1:ptr.down?-1:0):0;r.hv=damp(r.hv,run*.14*(run<0?Math.max(.1,br):1),3,dt);r.hb=clamp(r.hb+r.hv*dt,-.44,.42);
  smStellen(r,dt,5.4*r.g,3.6*r.g);raO.rotation.y=r.sl;raA.rotation.z=r.hb;raR.rotation.z-=r.dw*dt*1.5;raG.updateMatrixWorld(true);raR.getWorldPosition(raP);const b=rhAt(raP.x,raP.z);
  const got=r.dw>.5&&netzMein(kp)?raSchnitt(dt*clamp(r.dw,0,1)):(r.druck=damp(r.druck,0,3,dt),0);
  if(r.dw<=.5||!r.an){let m=-99;const [fx,fz]=fwd(r.yaw+r.sl);for(const u of [-2,0,2])m=Math.max(m,hAt(raP.x+fx*u*r.g,raP.z+fz*u*r.g)+Math.sqrt(RA_R*RA_R-u*u)*r.g);if(raP.y<m)r.hb=Math.min(.42,r.hb+Math.min(.4*dt,(m-raP.y)/RA_A/r.g))} // steht das Rad, drückt der Boden den Ausleger hoch
  // Abwurf: hinschwenken, ausfahren, abwerfen
  const z=raZiel(),dx=z[0]-r.x,dz=z[1]-r.z,so=wrap(Math.atan2(-dz,dx)-r.yaw-r.sl),e=wrap(so-r.aw);r.aw=wrap(r.aw+clamp(e,-.55*dt,.55*dt));r.al=damp(r.al,clamp(Math.hypot(dx,dz)/r.g,10.5,18.5),1.6,dt);raB.rotation.y=r.aw;raT.position.x=r.al-10.3;const da=Math.abs(e)<.12;
  raT.updateWorldMatrix(true,false);raQ.set(10.3,-.3,0).applyMatrix4(raT.matrixWorld);let out=0;
  if(r.bf>0&&(da||r.bf>r.m.cap*1.4)){out=Math.min(r.bf,r.m.cap*1.2*dt);if(da&&z[2]===1){const k=z[3];out=Math.min(out,k.cap-k.load);if(out>0)ladeAuf(k,out,...r.mx);if(k.load>=k.cap-.05&&k.voll2!==1){k.voll2=1;W.radK=(W.radK||0)+1;toast('Kipper ist voll!');beep([440,660],.06)}}else if(da&&z[2]===2){rbM+=out;rbF=1;W.radB=(W.radB||0)+out;rbGeld+=out*RB_LOHN}else pour(raQ.x+(Math.random()-.5)*2,raQ.z+(Math.random()-.5)*2,out,...r.mx);r.bf-=out;if(r.bf<1e-6)r.bf=0;
    if(Math.random()<dt*24)clump(raQ.x,raQ.y,raQ.z,(Math.random()-.5)*1.5,-1,(Math.random()-.5)*1.5,0,.14+Math.random()*.18,...r.mx);if(Math.random()<dt*5)puff(raQ.x,raQ.y-2,raQ.z,1.8)}
  for(const q of [kp,...PARK])if(q.load<q.cap*.5)q.voll2=0;r.f=damp(r.f,r.bf>.2||out>0?1:0,3,dt);
  if(rbGeld>=40&&(rbT-=dt)<0){rbT=5;const g=Math.round(rbGeld);rbGeld=0;if(!frei()){S.cash+=g;toast('Abraum und Kohle verkauft  +'+eur(g),1.8)}}
  raBild(dt);if(ich2||r.an){const d=nah(r.x,r.z,90);crunch=Math.max(crunch,(.1+.1*r.dw+(got>0?.28:0)+Math.abs(r.v)*.08)*d);if(got>0&&ich2)shake=Math.max(shake,.16+.2*r.druck)}};
const raC=new THREE.Color();
function raBild(dt){const r=srb,O3=O;
  // Seile vom Turm zum Ausleger
  raSeil.forEach((o,i)=>{const z=i%2?.8:-.8,x=i<2?RA_A-6:RA_A-10.5;lv.set(x,i<2?.75:1,z).applyMatrix4(raA.matrix);raQ.set(-1.2,13.5,z);o.position.copy(lv).add(raQ).multiplyScalar(.5);raQ.sub(lv);o.scale.y=raQ.length();o.quaternion.setFromUnitVectors(KR_OBEN,raQ.normalize())});
  // Kettenplatten laufen ums Laufwerk
  if(r.tlA!==r.tl){r.tlA=r.tl;const U=2*4.4+2*1.72;let n=0;for(const [x,z] of [[4.2,-3.3],[4.2,3.3],[-4.2,-3.3],[-4.2,3.3],[0,-3.9],[0,3.9]])for(let i=0;i<30;i++){let q=((i/30*U-r.tl)%U+U)%U,px,py,a;if(q<4.4){px=-2.2+q;py=.07;a=0}else if(q<4.4+1.72){const w=(q-4.4)/1.72*Math.PI;px=2.2+Math.sin(w)*.56;py=.65-Math.cos(w)*.58;a=w}else if(q<8.8+1.72){px=2.2-(q-6.12);py=1.23;a=Math.PI}else{const w=(q-10.52)/1.72*Math.PI;px=-2.2-Math.sin(w)*.56;py=.65+Math.cos(w)*.58;a=Math.PI+w}O3.position.set(x+px,py,z);O3.rotation.set(0,0,a);O3.scale.setScalar(1);O3.updateMatrix();raPlatten.setMatrixAt(n++,O3.matrix)}raPlatten.instanceMatrix.needsUpdate=true}
  // Erde auf den Bändern: erst über den Radausleger, dann über den Abwurf
  raKlump.visible=r.f>.02;if(raKlump.visible){mixCol(raC,...r.mx);raKlump.material.color.copy(raC);raG.updateMatrixWorld();raErde.forEach((e,i)=>{const u=((i/46+time*.11)%1),A=u<.5;if(A)lv.set(lerp(RA_A-5,.2,u*2),.35,e[0]*.7).applyMatrix4(raA.matrix).applyMatrix4(raO.matrix);else lv.set(lerp(.5,r.al-.3,u*2-1),lerp(.9,1.5,u*2-1),e[0]*.6).applyMatrix4(raB.matrix).applyMatrix4(raO.matrix);O3.position.copy(lv);O3.rotation.set(e[1],e[1]*2,0);O3.scale.setScalar(e[2]*r.f);O3.updateMatrix();raKlump.setMatrixAt(i,O3.matrix)});raKlump.instanceMatrix.needsUpdate=true}
  O3.rotation.set(0,0,0);O3.scale.setScalar(1)}
/* Das Förderband steht nur im Tagebau, auch wenn der Bagger woanders ist */
let rbMap=-1;function bandTakt(dt){if(rbMap!==map){rbMap=map;const an=raDa();rbG.visible=an;rbG.position.set(RBAND.x,SOHLE.y+.1,0);for(const b of BAUTEN)if(b.band)b.z=an?b.band===1?(RBAND.z0+RBAND.z1)/2:RBAND.z1+2.6:-999;if(an)for(const b of BAUTEN)if(b.band)b.y=SOHLE.y}
  if(!raDa())return;rbF=Math.max(0,rbF-dt*.12);rbKl.visible=rbF>0;if(rbKl.visible){for(let i=0;i<60;i++){const u=(i/60+time*.05)%1,z=lerp(clamp(srb.z,RBAND.z0,RBAND.z1-4),RBAND.z1,u),e=raErde[i%46];O.position.set(e[0]*.8,1.5,z);O.rotation.set(e[1],e[1],0);O.scale.setScalar(e[2]*Math.min(1,rbF*2));O.updateMatrix();rbKl.setMatrixAt(i,O.matrix)}O.rotation.set(0,0,0);O.scale.setScalar(1);rbKl.instanceMatrix.needsUpdate=true}}
$('bRad').onclick=e=>{smHolen(srb);e.target.blur()};
