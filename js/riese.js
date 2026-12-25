/* ---------- Riesenland (Welt 9): eine Karte, die alles vereint ----------
   614 × 614 m statt 416 × 416 m, der Bauhof liegt mittendrin. Die Rastergröße steht beim Laden der Seite fest (RIESE in karte.js), darum lädt die Seite beim Wechsel zwischen dieser und den anderen Welten einmal neu.
   +x und -x gehen vom Hof aus nach links und rechts, +z nach vorn (Fluss, Riesenhorn, Steinbruch, Urwald), -z nach hinten (Zahn, Dünen, Strand, Meer).
   Gespeichert wird nur der Unterschied zum Urgelände. Wer hier Formeln, Wege, Berge oder Adern ändert, verschiebt gespeicherte Löcher.
   W.posten: Nummern der Außenposten, die schon jemand gefunden hat */
const HORN={x:196,z:192,r:92,h:70,p:1.15,s:17},ZAHN={x:-205,z:-168,r:80,h:48,p:1.1,s:44};
const RL_BERGE=[HORN,ZAHN,{x:122,z:236,r:50,h:24,p:1,s:9},{x:62,z:46,r:36,h:12,p:1,s:3},{x:-72,z:54,r:42,h:15,p:1.1,s:61},{x:-246,z:236,r:48,h:19,p:1.1,s:31},{x:12,z:-122,r:44,h:17,p:1,s:73},{x:262,z:40,r:44,h:21,p:1,s:52},{x:-262,z:-44,r:34,h:11,p:1,s:28}];
const rlFluss=x=>104+16*Math.sin(x*.017)+6*Math.sin(x*.045+1),rlBach=z=>-50+16*Math.sin((z+104)*.045),rlKueste=x=>-258+12*Math.sin(x*.02)+5*Math.sin(x*.06+2),RL_LV=-1.1; // Strom, Bach zum Meer, Küste, überall derselbe Wasserstand
const rlHorn=()=>spirale(HORN,-2.98,1,5,57,.16),rlZahn=()=>spirale(ZAHN,1.19,1,5,40,.16);
const KESSEL={x:-38,z:222,r:48};
/* Außenposten: Tanke, kleines Silo, Platz für Maschinen. Der erste ist zugleich das Lager aus erz.js. l und b: halbe Größe vom Platz */
const POSTEN=RIESE?[{name:'Steinhof',x:36,z:186,y:5,l:16,b:10},{name:'Waldhütte',x:-178,z:158,y:4,l:16,b:10},{name:'Bergstation',x:0,z:0,y:30,l:13,b:9},{name:'Südhütte',x:-122,z:-108,y:4,l:16,b:10},{name:'Oase',x:150,z:-150,y:2,l:16,b:10},{name:'Hafen',x:70,z:-226,y:1.7,l:30,b:11}]:[];
if(RIESE){const p=rlHorn().find(q=>q[2]>=30);POSTEN[2].x=+p[0].toFixed(1);POSTEN[2].z=+p[1].toFixed(1)}
/* Brücken: Mitte, halbe Länge, halbe Breite, längs in x oder z, Höhe */
const RL_BRUECKEN=[{x:12,z:113,l:17.6,b:3.6,quer:false,y:2},{x:-64,z:-150,l:17.6,b:3.6,quer:true,y:2}],RL_STEG={x:92,z:-262,l:24,b:2.4,quer:false,y:.5};
/* Wege. Ohne Höhe (null) legen sie sich auf das Gelände, Anfang und Ende jedes Stücks liegen fest */
const RL_WEGE=()=>{const a=rlHorn(),b=rlZahn(),n=null;return[
  [[0,-23,0],[3,8,1.2],[12,40,n]],[[12,40,n],[17,68,n]],[[17,68,n],[12,95,2]],[[12,131,2],[18,150,n]],[[18,150,n],[28,172,n],[36,186,5]],
  [[18,150,n],[62,160,n],a[0]],[[18,150,n],[-20,148,n]],[[-20,148,n],[-84,146,n],[-142,150,n],[-178,158,4]],[[-178,158,4],[-206,164,4.2],[-240,186,n],[-268,214,n]],
  [[-20,148,n],[-2,168,4.5],[4,194,3],[-8,214,-1],[-24,224,-4.5],[-38,226,-6]],
  [[124,-28,0],[148,-58,n],[153,-106,n],[150,-150,2]],[[150,-150,2],[140,-196,n],[112,-222,n],[70,-226,1.7]],
  [[-146,-28,0],[-152,-68,n]],[[-152,-68,n],[-122,-108,4]],[[-122,-108,4],[-98,-138,n],[-82,-150,2]],[[-46,-150,2],[-18,-168,n],[30,-204,n],[70,-226,1.7]],
  [[-152,-68,n],[-172,-90,n],b[0]],[[17,68,n],[62,76,n],[120,62,n],[176,56,n]],[[12,40,n],[-24,30,n],[-120,34,n],[-190,52,n]]].map(rlHoehen).concat([a,b])};
const rlMittel=(x,z,r=7)=>{let s=0,m=0;feld(x,z,r,k=>{s+=h0[k];m++});return m?s/m:0};
/* Ein Weg alle zehn Meter ein Punkt, Höhe wie das Gelände, nirgends steiler als 14 % */
function rlHoehen(w){const P=[];w.forEach((p,i)=>{if(i){const q=w[i-1],n=Math.max(1,Math.round(Math.hypot(p[0]-q[0],p[1]-q[1])/10));for(let t=1;t<n;t++)P.push([lerp(q[0],p[0],t/n),lerp(q[1],p[1],t/n),q[2]!==null&&p[2]!==null?lerp(q[2],p[2],t/n):null])}P.push(p.slice())});
  if(P.every(p=>p[2]!==null))return P;for(const p of P)if(p[2]===null)p[2]=rlMittel(p[0],p[1]);const L=P.length-1,d=i=>Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])*.14;
  for(let q=0;q<3;q++)for(let i=1;i<L;i++)P[i][2]=(P[i-1][2]+2*P[i][2]+P[i+1][2])/4;
  for(let q=0;q<4;q++){for(let i=1;i<L;i++)P[i][2]=clamp(P[i][2],P[i-1][2]-d(i),P[i-1][2]+d(i));for(let i=L-1;i>0;i--)P[i][2]=clamp(P[i][2],P[i+1][2]-d(i+1),P[i+1][2]+d(i+1))}return P}
/* Felsriegel quer über den Bergstraßen: Stein, den man wegmeißeln muss */
const RL_RIEGEL=()=>[[rlHorn(),[15,24,40,50]],[rlZahn(),[14,30]]].flatMap(([l,y])=>y.map(h=>{const i=l.findIndex(p=>p[2]>=h),p=l[i],q=l[i+2],m=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return{x:p[0],z:p[1],y:p[2],tx:(q[0]-p[0])/m,tz:(q[1]-p[1])/m}}));
const RL_BROCKEN=()=>{const a=rlHorn(),b=rlZahn();return[aufWeg(a,19,2.4),aufWeg(a,36,2.6),aufWeg(a,46,2.3),aufWeg(b,22,2.4),aufWeg(b,37,2.6),[-60,226,2.2],[-112,-66,2.3],[118,68,2.2]]};
WD[9]={s:280,rand:9,berge:RL_BERGE,gipfel:HORN,seen:{waldsee:{x:-232,z:126+8,rx:0,rz:0,lv:-99,bett:-99,v0:0},oase:{x:117,z:-150,rx:13,rz:10,lv:.9,bett:-1.4,v0:0},quell:{x:-50,z:-102,rx:16,rz:12,lv:RL_LV,bett:-3.4,v0:0}},lager:POSTEN[0]||{x:0,z:0,y:0,name:''},
  saege:{x:-216,z:146,y:4.2},wege:RL_WEGE,brocken:RL_BROCKEN,oel:[[212,-92],[262,-86],[92,-120]],
  adern:[{art:13,x:-84,z:12,r:8,c:.3,d:4,wo:'Lehmkuhle am Hof'},{art:1,x:-64,z:206,r:8,c:.5,d:4,wo:'Steinbruch, Westwand'},{art:12,x:-66,z:240,r:7,c:.5,d:4,wo:'Steinbruch, hinten'},{art:3,x:-28,z:250,r:6.5,c:.6,d:3.6,wo:'Steinbruch, Nordwand'},{art:1,x:176,z:70,r:8,c:.5,d:4,wo:'Hügelkohle'},{art:7,x:-268,z:62,r:9,c:.2,d:3,wo:'Urwaldboden'},
    {art:2,x:128,z:150,r:6.5,c:.6,d:3.5,wo:'Fuß vom Riesenhorn'},{art:4,x:226,z:222,r:6,c:.7,d:3,wo:'Rückseite vom Riesenhorn'},{art:5,x:196,z:192,r:5.5,c:1,d:3,wo:'Gipfel vom Riesenhorn'},{art:11,x:-205,z:-168,r:5.5,c:.8,d:3,wo:'Gipfel vom Zahn'},{art:6,x:-236,z:-196,r:4.5,c:.8,d:2.6,wo:'Rückseite vom Zahn'},
    {art:10,x:274,z:-150,r:6,c:.6,d:3,wo:'Dünen ganz außen'},{art:9,x:104,z:-190,r:9,c:.2,d:3,wo:'Salzpfanne'},{art:8,x:-14,z:-238,r:5,c:1.6,d:2.4,wo:'Strand'}],
  grab:{x:-136,z:-226,y:-2,hoch:4.6,l:10,b:4,yaw:.15,name:'Dampfer',was:'ein versunkener Raddampfer'}};
delete WD[9].seen.waldsee;
/* Wie dicht der Wald steht: 2 Urwald (nur der Holzfäller schafft das), 1 Mischwald, 0 einzelne Bäume */
const rlWald=(x,z)=>x<-92+14*(nz(z*.05,4)-.5)&&z>16?2:z<-64&&x<74&&z>rlKueste(x)+34&&nz(x*.03+70,z*.03)>.4||z>128&&x>-92&&x<112&&nz(x*.035+20,z*.035+3)>.56?1:0;

function genesisRiese(){const w=WD[9];
  for(let j=0;j<N;j++){const z=Z0+j*C;for(let i=0;i<N;i++){const k=j*N+i,x=-H+i*C,hd=hofD(x,z);wl[k]=-99;if(hd<0){h0[k]=0;continue}
    const rand=Math.min(x+H,H-x,z-Z0,Z1-z),n1=nz(x*.03+9+w.s,z*.03),n2=nz(x*.085+31,z*.085+7+w.s),gr0=nz(x*.012+60,z*.012+9),mi=nz(x*.022+5,z*.022+77),meer=z-rlKueste(x);
    let y=.6+11*smooth(.42,.9,gr0)+5*mi*mi+3.2*n1+1.6*n2; // große Hügel, mittlere Buckel, kleine Wellen
    const dw=smooth(82,112,x+10*(n1-.5))*smooth(-66,-92,z+8*(n2-.5));if(dw>0){const q=1-Math.abs(2*nz(x*.021+z*.008+20,z*.034)-1);y=lerp(y,1+n1*2+q*q*6.5,dw);if(dw>.5)bio[k]=2} // Dünen
    y+=smooth(56,20,rand)*smooth(30,70,meer)*w.rand*(.5+n1);
    {const t=Math.min(Math.abs(z-rlFluss(x)),z>-280?Math.hypot(x-rlBach(Math.min(z,-104)),Math.max(0,z+104))+4:999);if(t<62)y=lerp(Math.min(y,1.4+2.2*n1+n2),y,smooth(14,62,t))} // weite Flusstäler
    for(const b of RL_BERGE){const e=berg(b,x,z,b.s);if(e>y)y=e}
    y*=smooth(1,46,hd);const st=Math.abs(z+28);if(st<56)y*=smooth(5.5,56,st); // ums Hofgelände und an der Bundesstraße flach
    y*=lerp(1,smooth(0,24,rand),smooth(10,40,meer));
    if(meer<60){const b=meer<0?Math.max(-7,-.9+meer*.11):-.9+meer*.11;y=lerp(b,y,smooth(16,60,meer));if(meer<24+6*(n2-.5))bio[k]=2;if(meer<-1){wl[k]=RL_LV;if((i<8||i>N-9)&&y<RL_LV-.2)bio[k]=1}}
    h0[k]=y}}
  /* Steinbruch: Kessel mit drei Stufen */
  feld(KESSEL.x,KESSEL.z,64,(k,x,z)=>{const d=Math.hypot(x-KESSEL.x,z-KESSEL.z)+(nz(x*.06+3,z*.06)-.5)*9,b=clamp((KESSEL.r-d)/9,0,3);if(d<KESSEL.r+16)h0[k]=lerp(4.5,h0[k],smooth(KESSEL.r-4,KESSEL.r+16,d));if(b<=0)return;const f=Math.floor(b);h0[k]-=3.5*(Math.min(3,f)+(f<3?smooth(.7,.98,b-f):0));bio[k]=3});
  {const s=SAEGE;feld(s.x,s.z,30,(k,x,z)=>{const d=Math.max(Math.abs(x-s.x)-13,Math.abs(z-s.z)-11);h0[k]=lerp(s.y,h0[k],smooth(0,9,d));if(d<3)pfad[k]=1})}
  for(const r of RL_BRUECKEN)feld(r.x,r.z,r.l+16,(k,x,z)=>{const u=Math.max(Math.abs(r.quer?z-r.z:x-r.x)-8,Math.abs(r.quer?x-r.x:z-r.z)-r.l-5);h0[k]=lerp(1.9,h0[k],smooth(0,9,u))}); // Ufer an den Brücken auf Höhe der Fahrbahn
  feld(ZONE.x,ZONE.z,34,(k,x,z)=>{h0[k]=lerp(1,h0[k],smooth(4.5,32,Math.hypot(Math.max(0,Math.abs(x-ZONE.x)-4)+4,Math.max(0,Math.abs(z-ZONE.z)-4))))});
  seenBauen();wegeBauen(w.wege(),3.6,13);
  for(const p of POSTEN)feld(p.x,p.z,p.l+16,(k,x,z)=>{const d=Math.max(Math.abs(x-p.x)-p.l,Math.abs(z-p.z)-p.b);h0[k]=lerp(p.y,h0[k],smooth(0,p.y>20?6:9,d));if(d<0){pfad[k]=2;bio[k]=p.name==='Hafen'||p.y>20?4:0}});
  flussBauen({m:rlFluss,b:6,u:12,bett:-3,lv:RL_LV,furt:[-120,62]});
  /* Der Bach läuft vom Quellsee bis ins Meer */
  for(let j=0;j<N;j++){const z=Z0+j*C;if(z>-106||z<rlKueste(rlBach(z))-14)continue;const m=rlBach(z);for(let i=Math.floor((m-13+H)/C);i<=(m+13+H)/C;i++){const k=j*N+i,x=-H+i*C,d=Math.abs(x-m),n=(nz(x*.1,z*.2+5)-.5)*1.6;h0[k]=Math.min(h0[k],lerp(-2.7,h0[k],smooth(3.4,12+n,d)));if(d<5.5)wl[k]=RL_LV;if(d<4.4)bio[k]=1}}
  /* Felsriegel auf den Bergstraßen */
  for(const r of RL_RIEGEL())feld(r.x,r.z,10,(k,x,z)=>{const u=Math.abs((x-r.x)*r.tx+(z-r.z)*r.tz),v=Math.abs((x-r.x)*r.tz-(z-r.z)*r.tx);if(v>6.5)return;const e=r.y+2.3+.9*nz(x*.7,z*.7)-Math.max(0,u-.9)*2.6-Math.max(0,v-4)*1.2;if(e>h0[k]){h0[k]=e;bio[k]=3;if(u<3)pfad[k]=0}});
  /* Ebene Plätze: Abladeplatz, Brecher, Ölfelder */
  feld(ZONE.x,ZONE.z,4,(k,x,z)=>{const d=Math.max(Math.abs(x-ZONE.x),Math.abs(z-ZONE.z));if(d<3.8){bio[k]=4;fix[k]=1}});
  for(const [a,b] of OEL)feld(a,b,14,(k,x,z)=>{h0[k]=lerp(1.4,h0[k],smooth(5,13,Math.hypot(x-a,z-b)))});
  mxBahn=mxBauen();mxLegen();
  {const g=GRAB,cs=Math.cos(g.yaw),sn=Math.sin(g.yaw);feld(g.x,g.z,g.l+18,(k,x,z)=>{const u=(x-g.x)*cs-(z-g.z)*sn,v=(x-g.x)*sn+(z-g.z)*cs,e=Math.hypot(Math.max(0,Math.abs(u)-g.l),Math.max(0,Math.abs(v)-g.b));h0[k]=Math.max(h0[k],g.y+g.hoch+.7+.5*nz(x*.2,z*.2)-e*.48);if(e<9)wl[k]=-99;if(!e)grT[k]=g.y})}
  hangGrenze(k=>bio[k]===2?.62:bio[k]===1?1:3.3);hangGrenze(k=>bio[k]===2?.62:bio[k]===1?1:3.3);
  /* Boden und Bewuchs */
  for(let j=0;j<N;j++){const z=Z0+j*C;for(let i=0;i<N;i++){const k=j*N+i,x=-H+i*C,a=i>1?k-2:k,b=i<N-2?k+2:k,c=j>1?k-2*N:k,d=j<N-2?k+2*N:k,y=h0[k],st=Math.hypot(h0[b]-h0[a],h0[d]-h0[c])/(4*C),n=nz(x*.13+50,z*.13+20),hd=hofD(x,z);let g=1;
    if(hd<0){fix[k]=1;h0[k]=0;g=0}else if(fix[k]||bio[k]===4)g=0;else if(bio[k]===1){g=0;if(st>.8)bio[k]=3}else if(bio[k])g=0;else if(wl[k]>-50&&y<wl[k]-.3&&st<.7){bio[k]=1;g=0}else if(st>.62+.2*n||y>30+9*n){bio[k]=3;g=0}
    if(pfad[k]&&!fix[k]&&(pfad[k]===2||pdW[k]<3.6)){g=0;comp[k]=pfad[k]===2?.6:.85;if(bio[k]===1)bio[k]=0}
    if(hd>=0&&Math.abs(z+28)<4){road[k]=1;comp[k]=1;g=0} // Bundesstraße
    g*=1-smooth(23,29,y);mb[k]=bio[k]===1?h0[k]-1.1:999;wild[k]=g;grain[k]=255*(nz(x*.9,z*.9)*.6+hash(i,j)*.4);
    uneb[k]=fix[k]||road[k]?0:1.7*((nz(x*.3+5,z*.3)-.5)*.6+(nz(x*.85,z*.85+9)-.5)*.34)*smooth(0,6,Math.min(x+H,H-x,z-Z0,Z1-z))*smooth(0,5,hd)*(pfad[k]?.5:1);h[k]=h0[k]}}
  adernLegen();{let v=0;feld(GRAB.x,GRAB.z,GRAB.l+12,k=>{if(grT[k]>-50)v+=(h[k]-grT[k])*C*C});GRAB.v0=v}
  dkN=1;for(const r of [...RL_BRUECKEN,RL_STEG])feld(r.x,r.z,r.l+2,(k,x,z)=>{const u=r.quer?x-r.x:z-r.z,v=r.quer?z-r.z:x-r.x;if(Math.abs(u)<=r.l&&Math.abs(v)<=r.b+.8)wild[k]=0;if(Math.abs(u)<=r.l&&Math.abs(v)<=r.b)dk[k]=r.y+(r===RL_STEG?0:.55*(1-(u/r.l)**2))});
  seenMessen();genesisEnde()}

/* ---- Bauten: Außenposten, Brücken, Steg, Leuchtturm, Gipfelkreuz. Entstehen einmal, weil es sie nur in dieser Welt gibt ---- */
const rlG=RIESE?new THREE.Group():null,rlTurm={o:null};
function riesenDress(){if(!RIESE||map!==9)return;if(!Array.isArray(W.posten))W.posten=[];if(rlG.parent)return;const d=M.dk,s=M.st,beton=mat(0xa9a59d,{roughness:1}),holz=M.wood;
  POSTEN.forEach((p,i)=>{const g=new THREE.Group();g.position.set(p.x,p.y,p.z);rlG.add(g);if(i){ // Steinhof hat Container und Tanke schon aus erz.js
      seebox(g,{w:6,h:2.6,d:2.5,farbe:[0,0x2f6f3e,0x9fb3c4,0xb4601f,0xd8a548,0x2767a8][i],x:-9,y:.05,z:7.4,ry:Math.PI,tuer:1.9,nr:'AP '+(i+1)+' 2000'});cyl(1,3.6,M.wh,g,-2,1.25,7.4,'x',20);for(const x of [-3.2,-.8])box(.3,.6,1.6,d,g,x,.3,7.4);box(.9,1.9,.7,M.rd,g,1,1.1,6.6);box(.92,.45,.74,M.wh,g,1,1.9,6.6);
      const n=sign(p.name,-9,3.5,6.2,1.1);n.rotation.y=Math.PI;g.add(n);const t=sign('Tanke',-.5,3.1,6.2,.7);t.rotation.y=Math.PI;g.add(t)}
    /* Kleines Silo: Kipper rückwärts unter die Schurre */
    {const q=new THREE.Group();q.position.set(9,0,6.4);g.add(q);for(const a of [-1.5,1.5])for(const b of [-1.2,1.2]){box(.24,3.6,.24,s,q,a,1.8,b);box(.6,.3,.6,beton,q,a,.15,b)}cyl(1.9,3,blechMat(0xb7bec2,2.4,'h',.3),q,0,5.1,0,'y',22);const k=new THREE.Mesh(new THREE.ConeGeometry(2,.8,22),blechMat(0x6c8676,2,'h',.4));k.position.y=7;q.add(k);const r=new THREE.Mesh(new THREE.CylinderGeometry(1.9,.5,1.1,22),s);r.position.y=3.1;q.add(r);const f=box(.8,.2,4.2,s,q,0,3.25,-2.4);f.rotation.x=.12;const t=sign('Schotter',0,5.2,-2,.75);t.rotation.y=Math.PI;q.add(t)}
    cyl(.07,7,s,g,-13+(i===2?1.5:0),3.5,6.4,'y',8);p.fahne=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.1,8,1).translate(.95,0,0),new THREE.MeshStandardMaterial({color:0xffb700,side:THREE.DoubleSide,roughness:.8}));p.fahne.position.set(-13+(i===2?1.5:0),6.4,6.4);p.fahne.userData.einzeln=true;g.add(p.fahne);
    const pk=mat(0xd9d2c0,{roughness:1});for(let x=0;x<4;x++)box(.12,.03,4.6,pk,g,-12.4+x*6.5+(i===2?1.6:0),.03,-3).userData.einzeln=false;p.wem='';p.g=g});
  /* Hafen: zweiter Erzankauf am Schiff */
  {const p=POSTEN[5],g=new THREE.Group();g.position.set(ANKAUF2.x,p.y,ANKAUF2.z);rlG.add(g);for(const q of [-1,1]){box(13,.16,.35,M.gold,g,0,.08,q*4);box(.35,.16,8.3,M.gold,g,q*6.4,.08,0)}const t=sign('Erzverladung',0,4.4,4.7,1.5);t.rotation.y=Math.PI;g.add(t);for(const q of [-2.4,2.4])cyl(.1,4,d,g,q,2,4.8,'y',8)
    const f=new THREE.Group();f.position.set(RL_STEG.x-9,-.9,RL_STEG.z-10);f.rotation.y=1.5708;rlG.add(f);const rot=mat(0x8e2c1e,{roughness:.6}),blau=mat(0x23405a,{roughness:.6});ext([[-13,0],[12,0],[15.5,3.4],[-13.5,3.4]],7,rot,f,0,-.6,0,.12);ext([[-13.4,2.9],[15.4,2.9],[16.4,4.2],[-13.6,4.2]],7.2,blau,f,0,-.6,0,.1);box(16,.5,5.2,d,f,2.5,3.6,0);box(5,4.6,5.8,M.wh,f,-10,5.6,0);box(5.4,.3,6.2,rot,f,-10,8,0);box(.2,1.1,5,M.gl,f,-7.45,6.6,0);cyl(.8,3,M.y,f,-11,9.4,0,'y',16);cyl(.82,.6,d,f,-11,10.7,0,'y',16);for(const x of [-1,5])cyl(.12,7,M.y,f,x,7,0,'y',8);schrift(f,'DRECKSPATZ',7,1.1,4,2.8,3.72,0,'#f4f0e8')}
  /* Brücken: Fahrbahn, Bögen, Pfeiler, Geländer */
  for(const r of [...RL_BRUECKEN,RL_STEG]){const g=new THREE.Group(),steg=r===RL_STEG;g.position.set(r.x,r.y,r.z);if(!r.quer)g.rotation.y=-Math.PI/2;rlG.add(g);const L=r.l,n=12;
    if(steg){for(let x=-L;x<L;x+=.62)box(.52,.12,r.b*2,holz,g,x+.3,-.08,0);for(let x=-L+1;x<L;x+=5.4)for(const z of [-r.b+.2,r.b-.2])cyl(.2,8,holz,g,x,-3.4,z,'y',8);for(let x=-L+1;x<L-6;x+=5.4)for(const z of [-r.b+.2,r.b-.2])cyl(.12,1.1,holz,g,x,.4,z,'y',8);continue}
    for(let q=0;q<n;q++){const x0=-L+q*2*L/n,x1=x0+2*L/n,f=x=>.55*(1-(x/L)**2),m=(x0+x1)/2,w=Math.atan2(f(x1)-f(x0),x1-x0),b=box(2*L/n+.05,.4,r.b*2+.5,beton,g,m,f(m)-.24,0);b.rotation.z=w;for(const z of [-1,1]){const e=box(2*L/n+.05,.12,.14,M.rd,g,m,f(m)+1.05,z*(r.b+.1));e.rotation.z=w;const e2=box(2*L/n+.05,.08,.08,s,g,m,f(m)+.6,z*(r.b+.1));e2.rotation.z=w;box(.14,1.2,.14,M.rd,g,x0,f(x0)+.5,z*(r.b+.1));
        const by=x=>4.4*(1-(x/L)**2)-.4,by0=by(x0),by1=by(x1),bl=box(Math.hypot(x1-x0,by1-by0)+.1,.4,.34,M.rd,g,m,(by0+by1)/2+.2,z*(r.b+.45));bl.rotation.z=Math.atan2(by1-by0,x1-x0);if(q)box(.09,Math.max(.1,by0-f(x0)+.2),.09,s,g,x0,(by0+f(x0))/2,z*(r.b+.45))}}
    for(const x of [-L+.8,L-.8])box(1.6,3.4,r.b*2+1.4,beton,g,x,-2.1,0);
    }
  /* Leuchtturm am Strand */
  {const x=-196,z=rlKueste(-196)+15,g=new THREE.Group();g.position.set(x,h0[cell(x,z)]-.2,z);rlG.add(g);cyl(3.4,.8,beton,g,0,.4,0,'y',28);for(let i=0;i<6;i++){const r=new THREE.Mesh(new THREE.CylinderGeometry(2.1-i*.17,2.27-i*.17,3.2,26),i%2?M.rd:M.wh);r.position.y=2.4+i*3.2;g.add(r)}cyl(2,.3,d,g,0,20.2,0,'y',24);cyl(1,2,M.gl,g,0,21.4,0,'y',16);const k=new THREE.Mesh(new THREE.ConeGeometry(1.4,1.2,20),M.rd);k.position.y=23;g.add(k);for(let i=0;i<12;i++){const a=i*.5236;box(.06,.9,.06,s,g,Math.cos(a)*1.9,20.8,Math.sin(a)*1.9)}box(.9,2,.2,holz,g,0,1.8,2.2);
    const l=rlTurm.o=new THREE.Group();l.position.y=21.4;l.userData.einzeln=true;g.add(l);for(const q of [-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(2.6,30,18,1,true).translate(0,-15,0).rotateZ(q*Math.PI/2),new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide,fog:false}));c.userData.bleibt=true;l.add(c)}RL_HART.push({x,z,r:3.2})}
  /* Gipfelkreuze */
  for(const b of [HORN,ZAHN]){const x=b.x+4,z=b.z+2,g=new THREE.Group();g.position.set(x,h0[cell(x,z)]-.2,z);g.rotation.y=.6;rlG.add(g);box(.36,5,.36,holz,g,0,2.5,0);box(2.8,.32,.32,holz,g,0,3.8,0);const t=sign(b===HORN?'Riesenhorn 70 m':'Zahn 48 m',0,1.6,.25,.42);g.add(t);RL_HART.push({x,z,r:.5})}
  /* Strandkörbe und Sonnenschirme */
  for(let i=0;i<16;i++){const x=-110+i*13+hash(i,3)*7;if(Math.abs(x-RL_STEG.x)<8||Math.abs(x-rlBach(-250))<12)continue;const z=rlKueste(x)+9+hash(i,8)*7,g=new THREE.Group();g.position.set(x,h0[cell(x,z)],z);g.rotation.y=hash(i,5)*.8-.4;rlG.add(g);const f=[M.rd,M.y,M.bl,M.wh][i%4];if(i%3){cyl(.04,2.2,holz,g,0,1.1,0,'y',6);const c=new THREE.Mesh(new THREE.ConeGeometry(1.35,.55,10),f);c.position.y=2.2;c.rotation.z=.12;g.add(c);box(.7,.04,1.7,f,g,.9,.05,0)}else{box(1.3,1.6,.12,holz,g,0,.85,.45);for(const q of [-.65,.65])box(.1,1.4,.9,holz,g,q,.75,0);box(1.2,.16,.8,f,g,0,.5,0);const c=box(1.4,.1,.9,f,g,0,1.65,.1);c.rotation.x=.2}}
  shade(rlG);fest(rlG);scene.add(rlG)}
const RL_HART=[],ANKAUF2={x:47,z:-226};
/* Ladestellen für Schotter: das große Silo und die kleinen an den Außenposten */
const SILOS=()=>RIESE&&map===9?[SILO,...POSTEN.map(p=>({x:p.x+9,z:p.z+2.6,y:p.y}))]:[SILO];
const postenNah=(v,r)=>map===9?POSTEN.findIndex(p=>Math.abs(v.x-p.x)<p.l+r&&Math.abs(v.z-p.z)<p.b+r&&Math.abs(v.y-p.y)<5):-1;
let rlT=0;
function riesenTakt(dt){if(!RIESE||map!==9)return;if(rlTurm.o)rlTurm.o.rotation.y+=dt*.7;for(const p of POSTEN)if(p.fahne){const a=p.fahne.geometry.attributes.position;if(Math.hypot(p.x-cam.position.x,p.z-cam.position.z)<90){for(let i=0;i<a.count;i++){const x=a.getX(i);a.setZ(i,Math.sin(time*5-x*3)*.14*x)}a.needsUpdate=true}}
  if((rlT-=dt)>0)return;rlT=.6;
  if(playing){const v=fuss.an?fuss:V[cur],i=postenNah(v,4);if(i>=0&&!W.posten.includes(i)){W.posten.push(i);changed=true;if(!i)W.lager=1;if(NET.gast)toast('Außenposten entdeckt: '+POSTEN[i].name,3);else earn(800,'Außenposten entdeckt: '+POSTEN[i].name);beep([392,523,659,784],.1);toast(POSTEN[i].name+' entdeckt! Tieflader und Schnellreise gehen jetzt hierher (Menü, Erz)',4)}}
  /* Im Mehrspieler gehört jedem Mitspieler ein Außenposten */
  POSTEN.forEach((p,i)=>{if(!p.g)return;const l=NET.an?NET.leute.find(q=>q.nr===i+1):null,k=l?l.name+l.nr:'';if(k===p.wem)return;p.wem=k;p.fahne.material.color.set(l?NFARBE[l.nr]:'#ffb700');if(p.schild){p.g.remove(p.schild);p.schild.geometry.dispose();p.schild.material.map.dispose();p.schild.material.dispose();p.schild=null}
    if(l){p.schild=sign('Hof: '+l.name,-9,4.7,6.2,1.1);p.schild.rotation.y=Math.PI;p.g.add(p.schild)}})}
const postenOffen=i=>frei()||NET.gast||Array.isArray(W.posten)&&W.posten.includes(i);
/* Der Tieflader bringt die Maschine zu jedem Außenposten, den man schon kennt. Zu Fuß geht es umsonst */
function postenReise(i){const p=POSTEN[i];if(!p||!playing)return;if(!postenOffen(i))return toast('Da musst du erst mal hinfahren');if(fuss.an){Object.assign(fuss,{x:p.x,z:p.z-3,v:0,luft:0,vy:0});fuss.y=fuss.gy=rhAt(fuss.x,fuss.z);look.set(fuss.x,fuss.y+1.4,fuss.z);panel(null);return toast(p.name,2)}
  const v=V[cur],c=frei()?0:preis(TIEF_PREIS);if(v.fest)return toast('Die steckt fest. Erst rausziehen');if(S.cash<c&&!frei())return toast('Der Tieflader kostet '+eur(c));
  const ort=[...Array(8).keys()].map(q=>[p.x-9.2+(q%4)*6.5+(i===2?1.6:0),p.z-3.4+(q>3?6:0),-1.57]).find(q=>!V.some((o,n)=>o!==v&&kastenStoss(kasten({x:q[0],z:q[1],yaw:q[2],g:v.g},STOSS[cur]),kasten(o,STOSS[n]))));if(!ort)return toast('Da ist gerade alles voll');
  if(rope&&(rope.a===v||rope.b===v))rope=null;v.x=ort[0];v.z=ort[1];v.yaw=ort[2];v.v=v.w=v.soft=v.sunk=0;v.gy=undefined;v.y=hAt(v.x,v.z)+.4;if(cur===2)v.air=v.vy=v.pitch=0;orb.yaw=v.yaw;look.set(v.x,v.y+1.4,v.z);cabO.neu=true;if(c)S.cash-=c;changed=true;panel(null);beep([180,180,240],.2,'sawtooth',.1);toast('Abgeladen: '+p.name,2);hud(true)}
const postenZeilen=()=>map!==9?'':`<div class="row"><span><b>Außenposten</b><small>${POSTEN.filter((_,i)=>postenOffen(i)).length} von ${POSTEN.length} bekannt. Dort gibt es Sprit und Schotter. ${frei()?'':'Mit Maschine '+eur(preis(TIEF_PREIS))+', '}zu Fuß umsonst</small></span><div class="welten">${POSTEN.map((p,i)=>`<button data-po="${i}" ${postenOffen(i)?'':'disabled'}>${postenOffen(i)?p.name:'Unbekannt'}</button>`).join('')}</div></div>`;

/* ---- Kartengröße wechseln: merken, wohin es geht, und die Seite neu laden ---- */
const merkSitz=(k,v)=>{try{if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){}},holSitz=k=>{try{return sessionStorage.getItem(k)||''}catch(e){return''}};
/* Passt die Größe nicht zur Welt m? Dann neu laden. Liefert true, wenn die Seite gleich weg ist */
let wechselt=false; // die Seite lädt gleich neu, ab jetzt nichts mehr speichern
function groesseWechseln(m,weiter){if((m===9)===RIESE)return false;if(wechselt)return true;const n=+holSitz('dreckspatz-dreh')||0;if(n>3){merkSitz('dreckspatz-dreh',null);return false}merkSitz('dreckspatz-dreh',''+(n+1));merkSitz('dreckspatz-ziel',''+m);if(weiter)merkSitz('dreckspatz-weiter','1');
  try{localStorage.setItem('dreckspatz-riese',m===9?'1':'')}catch(e){return false}wechselt=true;document.body.classList.add('laedt','wechsel');location.reload();return true}
