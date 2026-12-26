/* ---------- Sondermaschinen und der Mobilkran ----------
   Sondermaschinen (SM) stehen neben den sieben Plätzen aus V: hinlaufen, U drücken, losfahren. Jede hat fahr, takt und hint.
   Gespeichert: W.sm={id:[x,z,Richtung]}, fehlt der Eintrag, steht sie auf ihrem Heimplatz (heim) oder gar nicht da. Im Mehrspieler hat sie nur der Gastgeber, die vier Abrissmaschinen dürfen auch Gäste fahren (abnetz.js): m.fahrer ist dann seine Nummer, m.ein seine Eingaben */
let smMap=-1,smW=null;
const smNeu=o=>{SM.push(Object.assign(o,{sm:1,g:1,x:-999,z:0,yaw:0,y:0,v:0,w:0,kx:0,kz:0,p:0,r:0,dr:0,neu:true,da:false,fahrer:null,ein:null,soll:null}));o.root.visible=false;scene.add(o.root);return o};
const smFern=f=>{let b=null,bd=99;for(const m of SM)if(m.da){const k=kasten(m,m.stoss),u=(f.x-k.x)*k.fx+(f.z-k.z)*k.fz,w=(f.z-k.z)*k.fx-(f.x-k.x)*k.fz,d=Math.hypot(Math.max(0,Math.abs(u)-k.l),Math.max(0,Math.abs(w)-k.b));if(d<2.2&&d<bd){bd=d;b=m}}return b};
const smMerk=m=>{if(!W.sm||typeof W.sm!=='object')W.sm={};W.sm[m.id]=[+m.x.toFixed(2),+m.z.toFixed(2),+m.yaw.toFixed(3)];changed=true};
const smSichern=()=>{if(NET.gast||smMap!==map||smW!==W)return;const c=changed;for(const m of SM)if(m.da&&!m.fest)smMerk(m);changed=c}; // ruft merke() beim Speichern
const smRunter=()=>K.ShiftLeft||K.ShiftRight||ptr.runter; // Ausleger oder Haken runter: nur Shift oder der Knopf, nie ein Klick ins Bild
/* Eingaben einer Maschine: vom eigenen Fahrer, beim Gastgeber auch vom Gast, sonst nichts */
const SE0={an:false,t:0,s:0,los:false,auf:false,runter:false,z:null},smEin=(m,ich2)=>{if(!ich2)return m.fahrer!=null&&m.ein&&time-m.ein.zeit<.8?m.ein:SE0;const an=playing&&!paused,[t,s]=smTasten();return{an,t,s,los:an&&!!ptr.down,auf:an&&!!(K.Space||ptr.alt),runter:an&&!!smRunter(),z:null}};
/* Rechne ich diese Sondermaschine? */
const smMein=m=>NET.gast?smIch===m:m.fahrer==null;
function smAuf(m,ok){if(!ok){if(m.voll&&m.voll())return;if(m.fahrer!=null)return toast('Da sitzt schon '+(NET.leute.find(l=>l.nr===m.fahrer)?.name||'jemand'));if(NET.gast&&!m.fest)return anEin(m)}smIch=m;m.v=0;fuss.auf=true;fuss.v=0;ich.visible=false;orb.d=m.weit;orb.pitch=.4;beep([60,90,70,110],.09,'sawtooth');if(m.auf)m.auf();schalter();hud(true);toast(isTouch||m.fest?m.name:m.name+': '+m.hint(),isTouch||m.fest?2:4)}
function smAb(still){const m=smIch;if(!m)return;if(m.ab&&!still&&m.ab()===false)return;smIch=null;m.v=0;fuss.auf=false;if(!m.fest)NET.gast?anAus():smMerk(m);const [fx,fz]=fwd(m.yaw),s=m.stoss[2]*m.g+1;fuss.x=clamp(m.x-fz*s,-H+2,H-2);fuss.z=clamp(m.z+fx*s,hinten(fuss.x)+1,Z1-2);fuss.yaw=m.yaw;fuss.y=fuss.gy=rhAt(fuss.x,fuss.z);fuss.luft=fuss.vy=0;ich.visible=fuss.an;orb.d=6;orb.pitch=.28;if(!still){schalter();hud(true)}}
const smTasten=()=>{const ok=playing&&!paused;return ok?[clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+joy.y,-1,1),clamp((K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0)-joy.x,-1,1)]:[0,0]};
/* Fahren: t Gas, s Lenkung, top Tempo, dreh Wendigkeit, kette: dreht auch im Stand */
/* Hinter der Kartenkante liegt auf normalen Karten noch der Bauhof: Pflaster und Betonstreifen */
const hofPflaster=(x,z)=>!RIESE&&Math.abs(x)<88&&z<Z0+3&&z>hinten(x),smHinten=(x,L)=>!RIESE&&Math.abs(x)<88?hinten(x)+L*.7:Z0+L;
function smFahr(m,t,s,dt,top,dreh,kette){const L=m.stoss[1]*m.g,vor=Math.sign(m.v||t)*L;let [fx,fz]=fwd(m.yaw);const k=cell(m.x+fx*vor,m.z+fz*vor),zu=(k<0&&!hofPflaster(m.x+fx*vor,m.z+fz*vor)||wd[k]>.9||rhAt(m.x+fx*vor,m.z+fz*vor)-rhAt(m.x,m.z)>L*.62)&&vor;
  const q=zu&&t*vor>0?0:t*top*(t<0?.6:1)*clamp(1-Math.max(0,m.p*Math.sign(t))*1.4,.2,1);m.be=damp(m.be||0,(q-m.v)*.5,5,dt);m.v=damp(m.v,q,t?1:2,dt);if(zu&&m.v*vor>0)m.v*=.6;if(!t&&Math.abs(m.v)<.04)m.v=0;
  m.lenk=damp(m.lenk||0,s*.45,6,dt);m.dr=damp(m.dr,s*dreh*(kette?1:clamp(m.v/3,-1,1)),3,dt);m.yaw+=m.dr*dt;[fx,fz]=fwd(m.yaw);const e=Math.exp(-5*dt);m.x=clamp(m.x+(fx*m.v+m.kx)*dt,-H+L,H-L);m.z=clamp(m.z+(fz*m.v+m.kz)*dt,smHinten(m.x,L),Z1-L);m.kx*=e;m.kz*=e;
  const raus=(x,z,r)=>{const dx=m.x-x,dz2=m.z-z,d=Math.hypot(dx,dz2)||1,n=r+m.stoss[2]*m.g+.6;if(d<n){m.x=x+dx/d*n;m.z=z+dz2/d*n;m.v*=.7}};for(const f of felsen)if(felsDa(f))raus(f.x,f.z,f.r);for(const o of HARTE)raus(o.x,o.z,o.r);m.steht=Math.abs(m.v)+Math.abs(m.kx)+Math.abs(m.kz)>.001?0:(m.steht||0)+1;if(m.steht<20)for(const b of wald)if(!b.st)raus(b.x,b.z,0)}
/* Auf den Boden stellen, dabei nie mit den Rädern drinstecken */
function smStellen(m,dt,hl,hw,eben=0){const [fx,fz]=fwd(m.yaw),s=(a,b)=>rhAt(m.x+fx*a-fz*b,m.z+fz*a+fx*b),f=(s(hl,-hw)+s(hl,hw))/2,b=(s(-hl,-hw)+s(-hl,hw))/2,l=(s(hl,-hw)+s(-hl,-hw))/2,r=(s(hl,hw)+s(-hl,hw))/2,p=Math.atan2(f-b,2*hl)*(1-eben),q=-Math.atan2(r-l,2*hw)*(1-eben);let y=(f+b)/2;y+=clamp(steckt(m,hl,hw,y,p,q)-.06*(1-eben),0,1.5);
  const n=m.neu||Math.abs(m.y-y)>2.5;m.y=n?y:damp(m.y,y,9,dt);m.p=n?p:damp(m.p,p+(m.be||0)*.008,7,dt);m.r=n?q:damp(m.r,q,7,dt);m.neu=false;m.root.position.set(m.x,m.y,m.z);m.root.rotation.set(m.r,m.yaw,m.p,'YZX');m.root.updateMatrixWorld(true)}
function smTakt(dt){if(smMap!==map||smW!==W){if(smIch)smAb(true);smMap=map;smW=W;schalter();/* Bis 2.5.9 klemmten große Schaufelräder auf dem alten Stellplatz fest */{const p=W.sm&&W.sm.rad;if(p&&map!==8&&!NET.gast&&Math.hypot(p[0]+124,p[1]+38.6)<9)delete W.sm.rad}for(const m of SM){const p=spHalle(m.id)?null:W.sm&&tePOk(W.sm[m.id])?W.sm[m.id]:m.heim&&(m.nur===undefined||m.nur===map)?m.heim:null;m.da=!!p&&!NET.gast&&(!m.darf||m.darf());m.fahrer=m.ein=m.soll=null;if(p)[m.x,m.z,m.yaw]=p;m.v=0;m.neu=true;if(m.stand)m.stand()}}
  for(const m of SM){if(m.fest){}else if(NET.gast){m.da=anDa(m);if(m.da&&smIch!==m)continue}else if(m.fahrer!=null)anZieh(m,dt);m.root.visible=m.da;if(!m.da){if(m.weg)m.weg();continue}m.takt(dt,smIch===m);
    if(smIch===m){fuss.x=m.x;fuss.z=m.z;fuss.y=fuss.gy=m.y+m.auge;fuss.yaw=m.yaw;fuss.v=0;ich.visible=false;if(!orb.drag&&orb.hold<0&&Math.abs(m.v)>.6)orb.yaw+=wrap(m.yaw-orb.yaw)*(1-Math.exp(-1.2*dt))}}}
/* Reifen mit Stollen, Felge und Muttern */
function smRad(p,x,r,z,b,felge){const g=new THREE.Group();g.position.set(x,r,z);p.add(g);stollen(g,r,b);cyl(r,b,M.dk,g,0,0,0,'z',26);const s=Math.sign(z);cyl(r*.62,.05,M.st,g,0,0,s*b*.5,'z',22);cyl(r*.5,.08,felge,g,0,0,s*b*.5,'z',22);cyl(r*.2,.16,M.ch,g,0,0,s*b*.5,'z',14);for(let i=0;i<10;i++){const a=i*.628;cyl(.03,.12,M.ch,g,Math.cos(a)*r*.38,Math.sin(a)*r*.38,s*b*.5,'z',6)}g.rotation.order='YXZ';g.r0=r;BEWEGT.add(g);return g}
const smGruppe=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);BEWEGT.add(g);return g};
/* Zylinder zwischen zwei Punkten, jeder in seiner Gruppe: Rohr und blanke Stange */
const smHeber=(a,pa,b,pb,r,l)=>{const g=smGruppe(a,...pa);cyl(r,l,M.dk,g,l/2,0,0,'x',16);cyl(r*1.15,.14,M.st,g,l,0,0,'x',16);const q=smGruppe(g,0,0,0),s=cyl(r*.62,1,M.ch,q,.5,0,0,'x',14);const A=new THREE.Vector3(),B=new THREE.Vector3();return()=>{A.set(...pa);B.set(...pb);b.localToWorld(B);a.worldToLocal(B);const d=Math.hypot(B.x-A.x,B.y-A.y);g.rotation.z=Math.atan2(B.y-A.y,B.x-A.x);q.scale.x=d}};

/* ---- Mobilkran: vier Achsen, vier Teleskopstufen, Stützen, Haken am Seil ---- */
const KR_L0=9.6,KR_L1=31,krG=new THREE.Group(),kran={id:'kran',name:'Mobilkran',root:krG,stoss:[5.9,6.1,1.5,40],heim:[58,-15,3.14],weit:17,auge:2.4,wh:[],sl:0,rad:8,seil:2,st:0,an:false,lu:.04,ext:0,sv:0,rv:0,hv:0,h:null,last:null,halt:0};
const krO=smGruppe(krG,-1.5,1.72,0),krA=smGruppe(krO,-1.7,1.5,0),krS=[1,2,3].map(i=>smGruppe(krA,0,0,0)),krF=[],krHaken=new THREE.Group(),krSeile=[];
{const t=krG,c=mat(0xffc21c,{roughness:.38,lack:true}),c2=mat(0x2d3338,{roughness:.6}),w=M.wh,d=M.dk;
 // Fahrgestell
 box(11.4,.42,1.5,d,t,0,1.05,0);ext([[-5.7,0],[5.2,0],[5.2,.34],[-5.7,.34]],2.7,c,t,0,1.32,0,.05);for(let i=0;i<9;i++)box(.9,.03,2.5,c2,t,-5+i*.98,1.68,0);
 for(const z of [-1.28,1.28])for(const x of [3.9,2.35,-2.2,-3.75]){kran.wh.push(smRad(t,x,.74,z*.86,.52,w));ext([[-.86,0],[-.72,.36],[.72,.36],[.86,0],[.76,0],[.64,.26],[-.64,.26],[-.76,0]],.6,d,t,x,1.2,z*.9,.015)}
 for(const z of [-1.36,1.36]){box(1.7,.62,.34,c2,t,.35,1.05,z*.92);for(let i=0;i<3;i++)box(.5,.04,.12,M.ch,t,.35-.5+i*.5,1.38,z);box(1,.5,.32,c,t,-.95,1.08,z*.92);for(let i=0;i<14;i++)box(.36,.09,.02,i%2?M.rd:w,t,-5.4+i*.78,1.46,z*1.004)}
 // Fahrerhaus vorn, tief und breit
 ext([[0,0],[1.5,0],[1.72,.25],[1.66,.9],[1.22,1.72],[0,1.78]],2.6,c,t,4.1,.78,0,.09);ext([[1.5,.96],[1.71,.96],[1.3,1.64],[1.1,1.64]],2.3,M.gl,t,4.1,.78,0,.02);ext([[.22,.95],[1.36,.95],[1.04,1.6],[.22,1.6]],2.64,M.gl,t,4.1,.78,0,.02);box(.12,.34,2.5,d,t,5.82,1,0);box(.16,.16,2.1,c2,t,5.8,.76,0);schrift(t,'LIEBFRAU',1.5,.24,5.89,1.25,0,1.5708,'#1f1a15');
 for(const z of [-.95,.95]){box(.08,.2,.42,w,t,5.87,1.02,z);box(.06,.12,.4,M.rd,t,-5.72,1.2,z);box(.07,.5,.25,d,t,5.3,2.1,z*1.5);limb3(t,[5.2,2.35,z*1.36],[5.3,2.3,z*1.5],.025)}for(const z of [-.6,.6])cyl(.09,.2,M.or,t,4.5,2.64,z,'y',12);
 cyl(.13,.9,c2,t,3.6,2.15,-.95,'y',12);cyl(.1,.3,M.ch,t,3.6,2.7,-.95,'y',12);griff(t,3.6,4,2.3,.9);
 // Stützen: Arme fahren seitlich raus, Teller nach unten
 for(const x of [1.35,-5.1])for(const s of [-1,1]){box(.44,.4,1.36,d,t,x,.98,s*.66);const a=smGruppe(t,x,.98,0),f=smGruppe(a,0,0,s*1.28);box(.34,.28,1.7,c,a,0,0,s*.5);box(.46,.6,.3,c2,a,0,0,s*1.3);cyl(.1,.85,M.ch,f,0,-.32,0,'y',14);cyl(.36,.1,M.st,f,0,-.74,0,'y',20);cyl(.46,.06,M.or,f,0,-.8,0,'y',20);krF.push([a,f,s])}
 // Oberwagen mit Drehkranz, Kabine, Winden und Ballast
 cyl(1.05,.24,M.st,krO,0,.05,0,'y',30);for(let i=0;i<20;i++)cyl(.04,.08,M.ch,krO,Math.cos(i*.314)*.95,.19,Math.sin(i*.314)*.95,'y',6);
 box(4.5,.3,1.9,d,krO,-.7,.3,0);for(const z of [-.62,.62])ext([[-2.9,0],[.9,0],[.5,.5],[-1.1,1.55],[-2.1,1.55],[-2.9,.8]],.16,c,krO,0,.4,z,.02);
 {const k=smGruppe(krO,.55,.42,1.12);ext([[-.95,0],[.75,0],[.95,.5],[.6,1.55],[-.95,1.6]],.95,c,k,0,0,0,.06);ext([[.68,.35],[.97,.52],[.64,1.48],[.5,1.48]],.82,M.gl,k,0,0,0,.02);ext([[-.6,.55],[.66,.55],[.46,1.45],[-.6,1.45]],.99,M.gl,k,0,0,0,.02);ext([[-.7,1.6],[.5,1.6],[.5,1.68],[-.7,1.68]],.8,c2,k,0,0,0,.02);cyl(.07,.16,M.or,k,-.5,1.74,0,'y',10)}
 for(const x of [-2.35,-1.55]){cyl(.34,1,M.ch,krO,x,.95,0,'z',20);for(let i=0;i<9;i++)cyl(.37,.05,d,krO,x,.95,-.42+i*.105,'z',20);for(const z of [-.52,.52])cyl(.46,.06,c2,krO,x,.95,z,'z',20)}
 for(let i=0;i<4;i++)ext([[-.55,0],[.5,0],[.5,.3],[-.55,.3]],2.64-(i%2)*.05,i%2?c2:M.st,krO,-3.35,.35+i*.32,0,.04);box(.06,.5,1.7,c,krO,-3.94,.95,0);schrift(krO,'STORCH 90',1.5,.36,-3.98,.95,0,-1.5708,'#1f1a15');for(const z of [-.8,.8])for(let i=0;i<4;i++)box(.04,.3,.16,i%2?w:M.rd,krO,-3.96,.5,z*(.6+i*.18));
 griff(krO,-2.6,.2,1.25,-1.05);
 // Ausleger: vier Kästen ineinander, unten rund wie beim echten
 const stufe=(g,l,b,hh,m)=>{ext([[-b/2,-hh*.22],[-b*.34,-hh*.42],[-b*.12,-hh*.5],[b*.12,-hh*.5],[b*.34,-hh*.42],[b/2,-hh*.22],[b/2,hh*.5],[-b/2,hh*.5]],l,m,g,l/2,0,0,.03).rotation.y=1.5708;ext([[-b*.58,-hh*.56],[b*.58,-hh*.56],[b*.58,hh*.58],[-b*.58,hh*.58]],.2,c2,g,l-.1,0,0,.02).rotation.y=1.5708;for(let i=0;i<4;i++)for(const s of [-1,1])box(.5,.05,.02,c2,g,1.4+i*l/5,hh*.2,s*(b/2+.01))};
 stufe(krA,9.2,.92,.98,c);cyl(.22,1.5,M.st,krA,0,0,0,'z',18);schrift(krA,'LIEBFRAU',3.6,.5,4.6,.08,.48,0,'#1f1a15');schrift(krA,'LIEBFRAU',3.6,.5,4.6,.08,-.48,Math.PI,'#1f1a15');
 [[.78,.84],[.65,.7],[.53,.57]].forEach(([b,hh],i)=>stufe(krS[i],9.2,b,hh,i===1?c:w));
 const k=krS[2];ext([[-.2,-.3],[.5,-.75],[.85,-.6],[.6,.35],[-.2,.35]],.5,c,k,9.2,0,0,.03);for(const [x,y] of [[9.75,-.42],[9.5,.38]]){cyl(.24,.34,M.st,k,x,y,0,'z',18);cyl(.28,.04,d,k,x,y,.16,'z',18);cyl(.28,.04,d,k,x,y,-.16,'z',18)}cyl(.05,.5,M.rd,k,9.2,.6,0,'y',8);
 kran.heb=smHeber(krO,[.75,.62,0],krA,[3.3,-.5,0],.24,2.5);
 // Haken: Flasche mit gelb-schwarzen Streifen, Rollen und Haken
 const f=krHaken;for(const z of [-.17,.17]){ext([[-.3,-.35],[.3,-.35],[.36,.2],[.16,.42],[-.16,.42],[-.36,.2]],.06,c,f,0,.5,z,.01);for(let i=0;i<3;i++)box(.5,.07,.02,d,f,0,.32+i*.17,z*1.2).rotation.z=.5}cyl(.25,.2,M.st,f,0,.6,0,'z',18);cyl(.07,.34,M.st,f,0,.06,0,'y',12);const b=new THREE.Mesh(new THREE.TorusGeometry(.2,.065,10,22,4.4),M.st);b.position.set(0,-.26,0);b.rotation.z=-2.6;f.add(b);
 shade(t);kanten(t);schilderRaus(t);buendeln(t);shade(f);buendeln(f);f.visible=false;scene.add(f);for(let i=0;i<2;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,1,6),d);s.visible=false;s.frustumCulled=false;scene.add(s);krSeile.push(s)}}
function limb3(p,a,b,r){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,1,8),M.dk),A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);o.position.copy(A).lerp(B,.5);o.scale.y=A.distanceTo(B);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());p.add(o);return o}
Object.assign(kran,{hand2:()=>krStuetzen(),handK:"Stützen",knopf:"Hoch"});smNeu(kran);
/* Zielkreis unterm Haken und leuchtender Rahmen, wo die Last hin soll */
const krRing=new THREE.Mesh(new THREE.RingGeometry(.5,.66,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthTest:false,side:THREE.DoubleSide}));krRing.rotation.x=-1.5708;krRing.renderOrder=9;krRing.visible=false;scene.add(krRing);
const krZiel=new THREE.Group();{const m=new THREE.MeshBasicMaterial({color:0x5dff7a,transparent:true,opacity:.22,depthWrite:false}),a=new THREE.Mesh(new THREE.BoxGeometry(4.6,1.6,2.4),m);a.position.y=.8;krZiel.add(a);const l=new THREE.LineSegments(new THREE.EdgesGeometry(a.geometry),new THREE.LineBasicMaterial({color:0x8dffa0}));l.position.y=.8;krZiel.add(l);const s=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,30,8),m);s.position.y=16;krZiel.add(s);krZiel.visible=false;scene.add(krZiel)}
const krSpitze=new THREE.Vector3();
kran.stand=()=>{Object.assign(kran,{st:0,an:false,sl:0,h:null,v:0,seil:1.4});krLos()};
kran.weg=()=>{krHaken.visible=krRing.visible=krZiel.visible=false;for(const s of krSeile)s.visible=false};
const krLos=()=>{if(kran.last){scene.remove(kran.last.g);kran.last=null}};
kran.ab=()=>{if(kran.last){toast('Erst die Last absetzen');return false}};
/* Welche Baustelle hat Material liegen, an das der Kran kommt? */
const krBau=()=>pjL.find(r=>{if(!r.stG)return false;const [x,z]=fuOrt(r.d);return Math.hypot(x-kran.x,z-kran.z)<34});
/* Für projekt.js: wie schnell baut die Baustelle gerade? 0 heißt: Sie wartet auf den Kran */
const krTempo=r=>{const s=pjSt(r);if(r.hand>(s.b||0)+1e-3)return 4;return smIch===kran&&kran.an&&krBau()===r?0:1};
const krOrt=r=>{const [x,y,z]=r.d.mitte,b=hAt(x,z);return[x,clamp(y,b,b+8),z]};
kran.hint=()=>{const g=isTouch;if(!kran.an)return(g?'Joystick fährt, Stützen fährt sie aus':'W A S D fahren, E fährt die Stützen aus');if(kran.last)return'Zum grünen Rahmen schwenken und ruhig halten';return(g?'Joystick schwenkt, Knöpfe: Haken runter und hoch':'A D schwenken, W S weiter raus oder rein, Leertaste Haken hoch, Shift runter')+(krBau()?'. Haken ans Material':'')};
function krStuetzen(){const k=kran;if(k.last)return toast('Erst die Last absetzen');if(!k.an){if(Math.abs(k.v)>.4)return toast('Erst anhalten');if(Math.abs(k.p)>.3||Math.abs(k.r)>.3)return toast('Hier ist es zu schief für den Kran')}k.an=!k.an;k.rad=7;k.sl=wrap(k.sl);orb.d=k.an?26:17;beep(k.an?[200,260,330]:[330,260,200],.08);rausch(700,200,.6,.2);schalter();hud(true)}
kran.takt=function(dt,ich2){const k=kran,[t,s]=ich2?smTasten():[0,0];k.st=clamp(k.st+(k.an?1:-1)*dt/1.6,0,1);const steht=k.st>=1;
  smFahr(k,k.st>0?0:t,k.st>0?0:s,dt,7.5,.62);if(k.st>0){k.v=0;k.kx=k.kz=0}smStellen(k,dt,4,1.1,k.st);krG.position.y+=k.st*.16;
  for(const w of k.wh){w.rotation.z-=k.v*dt/w.r0;if(w.position.x>2)w.rotation.y=k.lenk;else if(w.position.x<-3)w.rotation.y=-k.lenk*.5;lv.set(w.position.x,0,w.position.z).applyMatrix4(krG.matrixWorld);w.position.y=damp(w.position.y,w.r0+clamp(rhAt(lv.x,lv.z)-lv.y,-.2,.12),20,dt)}
  const aus=smooth(0,.55,k.st),ab=smooth(.5,1,k.st);for(const [a,f,q] of krF){a.position.z=q*aus*1.5;f.position.y=-ab*.28}
  // Schwenken, Ausladung, Seil. Alles läuft weich an
  const run=ich2&&(K.Space||ptr.alt)?-1:ich2&&smRunter()?1:0;k.sv=damp(k.sv,steht?s*.55*(k.last?.7:1):0,2.2,dt);k.rv=damp(k.rv,steht?t*4:0,2.5,dt);k.hv=damp(k.hv,steht?run*4.5:0,5,dt);
  if(k.an){k.sl+=k.sv*dt;k.rad=clamp(k.rad+k.rv*dt,5,27)}else k.sl=damp(wrap(k.sl),0,2.5,dt);const L=13+18*clamp((k.rad-5)/22,0,1),a2=smooth(.35,1,k.st);k.lu=damp(k.lu,lerp(.035,Math.acos(clamp(k.rad/L,.05,.98)),a2),3,dt);k.ext=damp(k.ext,a2*(L-KR_L0)/(KR_L1-KR_L0),3,dt);
  krO.rotation.y=k.sl;krA.rotation.z=k.lu;krS.forEach((g,i)=>{g.position.x=.18*(i+1)+(i+1)*k.ext*7});krG.updateMatrixWorld(true);k.heb();
  krSpitze.set(9.75,-.7,0).applyMatrix4(krS[2].matrixWorld);const bo=k.last?1.75:.35;k.seil=k.an?clamp(k.seil+k.hv*dt,1.2,60):damp(k.seil,1.2,3,dt);
  /* Pendel: Der Haken hängt am Seil und schwingt nach */
  const T=krSpitze;if(!k.h||Math.hypot(k.h.x-T.x,k.h.z-T.z)>25)k.h={x:T.x,y:T.y-k.seil,z:T.z,a:0,b:0,c:0};const q=k.h,n=3,e=dt/n;for(let i=0;i<n;i++){q.b-=9.8*e;const f=Math.exp(-(k.last?.55:.9)*e);q.a*=f;q.c*=f;q.x+=q.a*e;q.y+=q.b*e;q.z+=q.c*e;const dx=q.x-T.x,dy=q.y-T.y,dz=q.z-T.z,d=Math.hypot(dx,dy,dz)||1;if(d>k.seil){const g=k.seil/d,v=(q.a*dx+q.b*dy+q.c*dz)/d;q.x=T.x+dx*g;q.y=T.y+dy*g;q.z=T.z+dz*g;if(v>0){q.a-=v*dx/d;q.b-=v*dy/d;q.c-=v*dz/d}}
    const u=rhAt(q.x,q.z)+bo;if(q.y<u){q.y=u;q.b=Math.max(0,q.b);q.a*=.9;q.c*=.9}}
  k.seil=Math.min(k.seil,Math.max(1.2,T.y-q.y+.5)); // kein loses Seil abspulen
  krHaken.visible=true;krHaken.position.set(q.x,q.y,q.z);krHaken.rotation.set((q.z-T.z)/k.seil*.8,k.yaw+k.sl,-(q.x-T.x)/k.seil*.8,'YXZ');
  krSeile.forEach((o,i)=>{const w=(i?-1:1)*.14,[fx,fz]=fwd(k.yaw+k.sl),x1=T.x+fx*w,z1=T.z+fz*w,x2=q.x+fx*w,z2=q.z+fz*w,y2=q.y+.75;o.visible=true;o.position.set((x1+x2)/2,(T.y+.2+y2)/2,(z1+z2)/2);lv.set(x1-x2,T.y+.2-y2,z1-z2);o.scale.y=Math.max(.05,lv.length());o.quaternion.setFromUnitVectors(KR_OBEN,lv.normalize())});
  krRing.visible=ich2&&steht;if(krRing.visible)krRing.position.set(q.x,hAt(q.x,q.z)+.12,q.z);
  /* Anhängen und Absetzen */
  const r=k.last?k.last.r:ich2&&steht?krBau():null;krZiel.visible=!!k.last;
  if(k.last){const l=k.last,z=krOrt(r),st=pjSt(r);if(!st||st.f||!pjL.includes(r)){krLos();return}l.g.position.set(q.x,q.y-1.75,q.z);l.g.rotation.y=damp(l.g.rotation.y,0,1,dt);krZiel.position.set(z[0],z[1],z[2]);krZiel.children[0].material.opacity=.2+.1*Math.sin(time*4);
    const d=Math.hypot(q.x-z[0],q.z-z[2]),nah3=d<1.7&&Math.abs(q.y-1.75-z[1])<1.7;k.halt=nah3?k.halt+dt:0;if(k.halt>.8){k.halt=0;const gut=clamp(1-d/1.7,0,1),F=FUHREN[r.d.id].length;r.hand=(l.i+1)*fuZeit(r.d)/F;const g=l.g.position;for(let i=0;i<14;i++)puff(g.x+(Math.random()-.5)*4,g.y+.3,g.z+(Math.random()-.5)*3,1.6);klang(180,60,.4,.5,{typ:'triangle'});shake=Math.max(shake,.4);krLos();earn(Math.round(fuLohn(r.d)*(.5+gut*.5)/10)*10,gut>.65?'Perfekt abgesetzt!':'Sitzt!')}}
  else if(r&&!(r.hand>pjSt(r).b+1e-3)){const g=r.stG.children[0];g.getWorldPosition(lv);if(Math.hypot(q.x-lv.x,q.z-lv.z)<2.2&&q.y-lv.y<2.1){const i=Math.floor(pjSt(r).b/fuZeit(r.d)*FUHREN[r.d.id].length+1e-4),o=fuBau(FUHREN[r.d.id][i][0]);for(const s of [-1,1])for(const w of [-1,1])limb3(o,[0,1.75,0],[s*1.7,.9,w*.9],.02);k.last={r,i,g:o};scene.add(o);q.y=Math.max(q.y,lv.y+1.75);beep([440,660],.06);klang(300,120,.2,.3,{typ:'square'});toast('Hängt! Jetzt zum grünen Rahmen',2.4)}}
  if(ich2){const a=Math.abs(k.v)/7+Math.abs(k.sv)+Math.abs(k.hv)*.1;crunch=Math.max(crunch,.08+Math.min(.2,a*.2));if(Math.random()<dt*3){lv.set(3.6,2.9,-.95).applyMatrix4(krG.matrixWorld);puff(lv.x,lv.y,lv.z,.4,0x77716a,1.2)}}};
const KR_OBEN=new THREE.Vector3(0,1,0);
