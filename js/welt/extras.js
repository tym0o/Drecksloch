/* ---------- Eigenheiten der Welten ----------
   Jede Welt: eine Ausgrabung (GRAB). Wiese: Crossstrecke mit Zeiten, Windrad. Sumpf: Unwetter. Wüste: Sandsturm, Ölquellen, Palmen. Schneepass: Neuschnee, Lawine. Wald: Sägewerk. Wetter gibt es überall (WETTER, WPLAN). Steinbruch: Zündung in Reihe, Dorf.
   Wege, Plätze und Maße stehen in welten.js. Gespeichert: W.grab (1, wenn bezahlt), W.mx (beste Runde in s), W.mxM (Medaille 0 bis 3), W.oel (Quellen als Bits), W.feg (geräumte m²) */
const HARTE=[]; // feste Hindernisse [{x,z,r,dyn}], da fährt keiner durch. dyn: kommt erst im Spiel dazu
const exG=new THREE.Group();scene.add(exG);
const exBau=new Map(); // Teile der aktuellen Welt, werden beim Wechsel weggeworfen
function exWeg(){for(const g of [...exG.children]){exG.remove(g);g.traverse(o=>{if(o.geometry&&!o.geteilt)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()})}exBau.clear();HARTE.length=0}
const exNeu=(name,x,z,yaw=0,y=hAt(x,z))=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;exG.add(g);exBau.set(name,g);return g};
const rohr=(l,r,m,p,n=20)=>{const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(a=>new THREE.Vector3(...a))),n,r,7),m);p.add(o);return o};
const kugel=(r,m,p,x,y,z,a=1,b=1,c=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.scale.set(a,b,c);p.add(o);return o};

/* ---- Ausgrabung: was unter dem Hügel liegt. Mitte unten ist der Nullpunkt, l und b sind halbe Maße ---- */
const ROSTIG=mat(0x8a4a2c,{roughness:.95}),FELL=mat(0x5f3d26,{roughness:1}),SSTEIN=mat(0xc9a468,{roughness:1}),HOLZALT=mat(0x7a5a3c,{roughness:1});
const FUND={
 'T-Rex'(g){const b=M.bone,ruck=[];for(let i=0;i<=26;i++){const u=i/26,x=-7+u*11.2,y=1.3+1.5*Math.sin(u*2.6)+(u>.8?(u-.8)*5:0),r=.13+.2*Math.sin(u*3.1);ruck.push([x,y,Math.sin(u*5)*.35]);kugel(r,b,g,...ruck[i],.8,1.1,1.1);box(.09,.3+r,.07,b,g,x,y+r+.12,ruck[i][2])}rohr(ruck,.09,b,g,40);
  for(let i=0;i<9;i++){const x=-1.1+i*.42,y=2.75-.05*i,w=1.15-Math.abs(i-4)*.12;for(const s of [-1,1])rohr([[x,y,0],[x+.1,y-.25,s*w*.8],[x+.25,y-1.1,s*w],[x+.35,y-1.85,s*w*.45]],.07,b,g,10)}
  for(const s of [-1,1]){rohr([[-1.6,2.5,s*.5],[-.9,1.5,s*1],[-1.9,.8,s*1.1],[-1.2,.12,s*1.1]],.17,b,g,14);for(const t of [-.3,0,.3])rohr([[-1.3,.14,s*1.1],[-.5,.1,s*1.1+t]],.07,b,g,4);rohr([[2.2,2.3,s*.7],[2.5,1.7,s*.9],[2.9,1.75,s*.8]],.07,b,g,8)}
  box(1.9,.75,.95,b,g,5.4,3.75,0);box(1.1,.5,.8,b,g,6.6,3.55,0);const u=box(2.3,.26,.8,b,g,5.8,2.85,0);u.rotation.z=-.16;for(const s of [-1,1]){kugel(.2,M.dk,g,5.1,3.9,s*.42);for(let i=0;i<7;i++){const z=new THREE.Mesh(new THREE.ConeGeometry(.07,.32,6),M.wh);z.position.set(5+i*.32,3.2,s*.36);z.rotation.x=Math.PI;g.add(z)}}},
 Dampfer(g){const w=M.wh,r=ROSTIG;ext([[-9,.9],[-9.6,2],[9.4,2.1],[10,2.3],[8.4,.5],[6.5,0],[-7.5,0]],4.6,r,g,0,0,0,.08);box(18.6,.14,5,HOLZALT,g,0,2.16,0);box(11,1.2,3.6,w,g,-1.4,2.8,0);box(12,.12,4.4,HOLZALT,g,-1.4,3.45,0);box(3,1,2.4,w,g,2.6,3.95,0);box(3.1,.4,2.5,M.gl,g,2.6,4,0);
  for(let i=0;i<8;i++)for(const s of [-1,1])box(.6,.5,.06,M.gl,g,-6+i*1.3,2.85,s*1.82);for(const x of [-1.2,-3.4])cyl(.34,1.9,M.dk,g,x,4.3,0,'y',16);for(const s of [-1,1]){const q=new THREE.Group();q.position.set(-3,1.6,s*2.9);g.add(q);for(const z of [-.5,.5]){const t=new THREE.Mesh(new THREE.TorusGeometry(1.45,.09,6,24),M.rd);t.position.z=z;q.add(t)}for(let i=0;i<10;i++){const a=i*.628,p=box(.5,.08,1.1,HOLZALT,q,Math.cos(a)*1.35,Math.sin(a)*1.35,0);p.rotation.z=a;const e=box(1.4,.07,.07,r,q,Math.cos(a)*.7,Math.sin(a)*.7,0);e.rotation.z=a}}
  for(let i=0;i<14;i++)for(const s of [-1,1])cyl(.03,.6,w,g,-8.6+i*1.3,2.5,s*2.4,'y',5)},
 Tempel(g){const s=SSTEIN;for(let i=0;i<3;i++)box(14.4-i*2.6,.8,14.4-i*2.6,s,g,0,.4+i*.8,0);for(let i=0;i<6;i++)box(3.2,.4*(i+1),.45,s,g,0,.2*(i+1),7.2-i*.42);for(const x of [-3.2,-1.15,1.15,3.2])for(const z of [-3,3]){cyl(.36,1.9,s,g,x,3.35,z,'y',12);box(.95,.2,.95,s,g,x,4.3,z)}box(8,.4,7.4,s,g,0,4.55,0);
  box(1.5,1,1,M.gold,g,0,2.9,0);kugel(.55,M.gold,g,0,3.7,0,1,1.15,.8);for(const x of [-.22,.22])kugel(.1,M.dk,g,x,3.8,.42);for(const x of [-6,6])for(const z of [-6,6]){box(.9,1.5,.9,s,g,x,1.2,z);const o=new THREE.Mesh(new THREE.ConeGeometry(.7,.9,4),s);o.position.set(x,2.4,z);o.rotation.y=.785;g.add(o)}},
 Mammut(g){const f=FELL;kugel(1.7,f,g,-.8,2.2,0,1.5,.95,.95);kugel(1.1,f,g,1.2,2.7,0,1.2,1.1,.95);kugel(.95,f,g,2.8,2.7,0,1,1.15,.9);kugel(.5,f,g,2.7,3.6,0);for(const s of [-1,1]){for(const x of [-2.4,.9])cyl(.48,2,f,g,x,1,s*.85,'y',12);kugel(.5,f,g,2.4,2.8,s*.95,.25,1.2,1);rohr([[3.4,2.3,s*.4],[4.3,1.4,s*.9],[5.5,1.5,s*.9],[5.9,2.6,s*.35]],.15,M.bone,g,18);kugel(.08,M.dk,g,3.6,2.95,s*.5)}rohr([[3.6,2.5,0],[4.3,1.7,0],[4.4,.7,0],[4.9,.35,0]],.26,f,g,14);rohr([[-3.2,2.4,0],[-3.7,1.6,0],[-3.6,1,0]],.09,f,g,8)},
 Dampflok(g){const d=M.dk,r=M.rd;for(const z of [-.75,.75])box(15,.16,.12,ROSTIG,g,0,.1,z);for(let i=0;i<14;i++)box(.3,.1,2.6,HOLZALT,g,-6.8+i*1.05,.03,0);cyl(.95,5.2,d,g,1.3,2,0,'x',24);cyl(1,.5,ROSTIG,g,4.1,2,0,'x',24);for(const x of [-.6,.8,2.2])cyl(.99,.1,M.gold,g,x,2,0,'x',24);cyl(.26,1.2,d,g,3.4,3.3,0,'y',14);cyl(.42,.3,d,g,3.4,3.95,0,'y',14);kugel(.4,M.gold,g,1.6,2.95,0);kugel(.34,d,g,.2,2.95,0);
  box(2.2,2.1,2.4,r,g,-2.2,2.4,0);box(2.7,.16,2.8,d,g,-2.2,3.55,0);for(const s of [-1,1])box(.9,.8,.06,M.gl,g,-2.1,2.75,s*1.23);box(3,1.3,2.2,r,g,-5.4,1.75,0);box(2.6,.3,1.8,d,g,-5.4,2.45,0);box(8,.35,1.7,d,g,.8,.95,0);for(const s of [-1,1]){for(const x of [-.9,.8,2.5])cyl(.62,.16,r,g,x,.75,s*.85,'z',20);for(const x of [3.9,-4.6,-6.2])cyl(.4,.16,r,g,x,.55,s*.85,'z',16);box(3.8,.12,.08,M.ch,g,.8,.75,s*1)}ext([[0,0],[1.1,0],[0,.9]],2.1,r,g,4.5,.2,0,.02);cyl(.28,.3,M.wh,g,4.6,2.9,0,'x',14)},
 Ufo(g){const s=M.ch;kugel(5.6,s,g,0,1.7,0,1.2,.2,1.2);kugel(2.4,M.gl,g,0,2.1,0,1,.75,1);cyl(2.7,.3,M.st,g,0,2.45,0,'y',28);const l=new THREE.MeshStandardMaterial({color:0x37ff9a,emissive:0x22ee77,emissiveIntensity:1.6});for(let i=0;i<14;i++){const a=i*.4488,o=new THREE.Mesh(new THREE.SphereGeometry(.24,8,6),l);o.position.set(Math.cos(a)*6.7,1.7,Math.sin(a)*6.7);g.add(o)}for(let i=0;i<3;i++){const a=i*2.094;rohr([[Math.cos(a)*3,1,Math.sin(a)*3],[Math.cos(a)*4.2,.1,Math.sin(a)*4.2]],.16,M.st,g,4);cyl(.5,.12,M.st,g,Math.cos(a)*4.2,.08,Math.sin(a)*4.2,'y',12)}kugel(.5,mat(0x7ed957,{roughness:.5}),g,0,3,0,.8,1,.8)}};
const GRABGELD=[3000,4000,6000,0,6000,7000,10000,0,0,8000,0];
let grabW=0;
/* Wie viel ist freigelegt, in Prozent. Ein Rest von einem Viertel der Erde darf liegen bleiben */
function grabFrei(){if(!GRAB||!GRAB.v0)return 0;let v=0;const g=GRAB,n=Math.ceil((g.l+g.b)/C),m=cell(g.x,g.z);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const k=m+j*N+i;if(grT[k]>-50)v+=Math.max(0,h[k]-grT[k])}return clamp((1-v*C*C/g.v0)/.75*100,0,100)}

/* ---- Crossstrecke ---- */
const mx={an:false,t:0,i:0,aus:0,cp:[],zeit:[0,0,0]},MXN=['','Bronze','Silber','Gold'],MXGELD=[0,500,1500,4000];
function mxNah(v){if(!mxBahn)return 999;let d=1e9;for(let i=0;i<mxBahn.length;i+=2){const p=mxBahn[i],a=(p.x-v.x)**2+(p.z-v.z)**2;if(a<d)d=a}return Math.sqrt(d)}
const sek=t=>t.toFixed(1).replace('.',',')+' s';
function mxDress(){mx.an=false;mx.i=0;mx.cp=[];if(!mxBahn)return;const L=mxBahn.length;mx.zeit=[Math.round(L/7.5),Math.round(L/10),Math.round(L/13)];for(let i=0;i<10;i++)mx.cp.push(mxBahn[Math.floor(i*L/10)]);
  const n=Math.floor(L/6)*2,im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.11,.9,6),new THREE.MeshStandardMaterial({roughness:.7}),n);let q=0;for(let i=0;q<n;i+=6){const p=mxBahn[i%L];for(const s of [-1,1]){const x=p.x-p.tz*4.5*s,z=p.z+p.tx*4.5*s;O.position.set(x,hAt(x,z)+.35,z);O.rotation.set(0,0,0);O.scale.setScalar(1);O.updateMatrix();im.setMatrixAt(q,O.matrix);im.setColorAt(q++,tmp.setHex(i%12?0xf4f0e8:0xd8391b))}}im.castShadow=true;im.frustumCulled=false;exG.add(im);
  mx.cp.forEach((p,i)=>{const g=exNeu('mx'+i,p.x,p.z,Math.atan2(-p.tz,p.tx));if(i){for(const s of [-1,1]){cyl(.06,2.8,M.wh,g,0,1.4,s*4.6,'y',6);ext([[0,0],[0,.7],[-1,.35]],.04,M.or,g,0,2.05,s*4.6,.005)}}else{for(const s of [-1,1])box(.5,5,.5,M.rd,g,0,2.5,s*5);for(const s of [-1,1]){const t=sign('Crossstrecke',s*.07,5,0,2.5);t.rotation.y=s*1.57;g.add(t)}}shade(g);fest(g)})}
function mxTakt(dt){if(!mxBahn)return;if(!playing||cur!==2||!netzMein(bi)){mx.an=false;mx.i=0;return}if(mx.an)mx.t+=dt;const p=mx.cp[mx.i],da=Math.hypot(bi.x-p.x,bi.z-p.z)<5.2;
  if(mx.an){mx.aus=mxNah(bi)>16?mx.aus+dt:0;if(mx.aus>2.5){mx.an=false;mx.i=0;return toast('Runde abgebrochen. Zurück zum Start',2)}}
  if(!da)return;if(mx.i===0){if(mx.an)mxZiel(mx.t);else toast('Los! Gold bis '+mx.zeit[2]+' s',1.8);mx.an=true;mx.t=0;mx.i=1;mx.aus=0;beep([880,1320],.07)}else{mx.i=(mx.i+1)%mx.cp.length;beep([740],.06)}}
function mxZiel(t){const m=t<=mx.zeit[2]?3:t<=mx.zeit[1]?2:t<=mx.zeit[0]?1:0,alt=NET.gast?3:W.mxM||0;let geld=80;for(let i=alt+1;i<=m;i++)geld+=MXGELD[i];if(m>alt)W.mxM=m;const neu=!W.mx||t<W.mx;if(neu)W.mx=+t.toFixed(2);changed=true;earn(geld,(m>alt?MXN[m]+'! ':neu?'Bestzeit! ':'Runde: ')+sek(t))}
const mxText=()=>!mx.an||cur!==2?'':sek(mx.t)+', Punkt '+mx.i+' von '+mx.cp.length+(W.mx?', Bestzeit '+sek(W.mx):'');

/* ---- Wetter: läuft nach der Uhr, damit im Mehrspieler alle dasselbe sehen. Alle sieben Minuten kommt etwas, was genau, steht in WPLAN (reihum).
   wetter.test (0 bis 1) stellt es zum Ausprobieren fest, wetter.testArt die Sorte. Je Sorte in WETTER:
   an, aus: Ansagen. f: Nebelfarbe, h: Himmel mal, w: Sichtweite, n: wo der Nebel anfängt (Anteil), s: Sonne mal, r: Teilchen [Farbe, Wind], blitz, nass: der Boden wird nass und glänzt, sauber: Regen wäscht die Maschinen, laut: Grollen, zisch: Regenrauschen, dreck: Staub setzt sich fest */
const wetter={st:0,an:false,art:'',blitz:0,bt:4,neu:[],nb:0,nt:0,nass:0,bogen:0},WZYK=420,WVON=290,WDAU=95,WF=c=>new THREE.Color(c),WREGEN=[0xb8c8d4,[3,-22,1.5]];
const WETTER={unwetter:{an:'Unwetter! Der Moorboden wird noch weicher',aus:'Das Unwetter ist durch',f:WF(0x59646b),h:[.42,.44,.48],w:150,n:.15,s:.45,r:WREGEN,blitz:1,nass:1,sauber:1,laut:1,zisch:1},
  sandsturm:{an:'Sandsturm! Man sieht kaum die Schaufel',aus:'Der Sandsturm ist vorbei',f:WF(0xc08a48),h:[1.05,.78,.5],w:62,n:.03,s:.45,r:[0xf0c483,[26,-1.5,9]],laut:1,dreck:1},
  neuschnee:{an:'Neuschnee! Die Wege schneien zu',aus:'Es klart auf. Zeit zum Räumen',f:WF(0xd2dbe4),h:[.85,.88,.92],w:130,n:.15,s:.8,laut:1},
  schauer:{an:'Regenschauer! Wenigstens wird die Maschine sauber',aus:'Der Schauer ist durch',f:WF(0x8b9aa3),h:[.88,.76,.68],w:240,n:.2,s:.55,r:WREGEN,nass:1,sauber:1,laut:.25,zisch:.8,bogen:1},
  gewitter:{an:'Gewitter zieht auf!',aus:'Das Gewitter ist weg',f:WF(0x556068),h:[.56,.48,.43],w:190,n:.15,s:.42,r:WREGEN,blitz:1,nass:1,sauber:1,laut:1,zisch:1,bogen:1},
  nebel:{an:'Nebel zieht auf. Fahr mit Licht!',aus:'Der Nebel lichtet sich',f:WF(0xc3ccd0),h:[1.35,1.06,.86],w:78,n:.05,s:.5,nass:.35,laut:0},
  staubsturm:{an:'Staubsturm aus der Grube!',aus:'Der Staub legt sich',f:WF(0xa8957c),h:[.95,.85,.72],w:95,n:.05,s:.55,r:[0xd9c7ab,[21,-1,-7]],laut:.7,dreck:1}},
  WPLAN={0:['schauer','nebel','gewitter'],1:['unwetter'],2:['sandsturm'],4:['neuschnee'],5:['nebel','gewitter','schauer'],6:['staubsturm','schauer'],7:['nebel','gewitter','schauer'],8:['staubsturm','gewitter'],9:['schauer','nebel','gewitter','schauer'],10:['schauer','nebel','staubsturm','gewitter']};
const SCHATZ=(()=>{const g=new THREE.Group();KIND[1][2](g);shade(g);g.scale.setScalar(1.5);g.visible=false;scene.add(g);return g})();
function wetterTakt(dt){const u=Date.now()/1000,t=u%WZYK-WVON,plan=WPLAN[map];if(plan&&wetter.st<.02)wetter.art=wetter.testArt||plan[Math.floor(u/WZYK)%plan.length];const a=WETTER[wetter.art],soll=a&&plan&&playing&&G.wetter?wetter.test??smooth(0,9,t)*smooth(WDAU,WDAU-9,t):0;wetter.st=damp(wetter.st,soll,1.2,dt);if(wetter.st<.004)wetter.st=0;
  const an=soll>.25;if(an!==wetter.an){wetter.an=an;if(a&&playing&&G.wetter){toast(an?a.an:a.aus,3);if(!an&&a.bogen&&nachtN<.3)wetter.bogen=45;if(!an&&map===2&&!NET.gast)schatzNeu()}}
  wetter.nass=a&&a.nass&&wetter.st>.3?Math.min(a.nass,wetter.nass+dt/14):Math.max(0,wetter.nass-dt/75);wetter.bogen=Math.max(0,wetter.bogen-dt);
  if(a&&wetter.st>.4)for(const v of V)if(v.mud!==undefined){if(a.sauber)v.mud=Math.max(.05,v.mud-dt*.02);else if(a.dreck)v.mud=Math.min(1,v.mud+dt*.008)}
  if(a&&a.blitz&&wetter.st>.6&&(wetter.bt-=dt)<0){wetter.bt=5+Math.random()*9;wetter.blitz=1;if(AC&&hoer())knall(90+Math.random()*120)}
  /* Neuschnee bleibt nur auf Wegen liegen, auf Teer nicht. Immer ein Block auf einmal */
  if(map===4&&!NET.gast&&wetter.st>.3&&wetter.neu.length&&!paused){wetter.nt+=dt*wetter.neu.length/4;while(wetter.nt>1){wetter.nt--;const c=wetter.neu[wetter.nb=(wetter.nb+1)%wetter.neu.length],ci=c%CN*CH,cj=(c/CN|0)*CH;for(let j=Math.max(3,cj);j<Math.min(N-3,cj+CH);j++)for(let i=Math.max(3,ci);i<Math.min(N-3,ci+CH);i++){const k=j*N+i;if(pfad[k]&&!road[k]&&!fix[k]&&loose[k]<.42&&wd[k]<.02)put(k,.02,0,0,1)}}}
  if(SCHATZ.visible){SCHATZ.position.y=hAt(SCHATZ.position.x,SCHATZ.position.z)+.5;SCHATZ.rotation.y+=dt;const v=fuss.an?fuss:V[cur];if(Math.hypot(v.x-SCHATZ.position.x,v.z-SCHATZ.position.z)<3.6&&playing){SCHATZ.visible=false;earn(800,'Vom Sturm freigeweht!')}}}
function schatzNeu(){const v=V[cur];for(let i=0;i<40;i++){const a=Math.random()*6.283,r=25+Math.random()*40,x=v.x+Math.cos(a)*r,z=v.z+Math.sin(a)*r,k=cell(x,z);if(k<0||z<YARD+8||fix[k]||bio[k]!==2||wd[k]>.02)continue;SCHATZ.position.set(x,hAt(x,z)+.5,z);SCHATZ.visible=true;return toast('Der Sturm hat eine Truhe freigeweht. Schau auf die Karte!',4)}}
let wetterAlt=0,nassAlt=0;
/* Läuft nach tageszeit(): die rechnet bei leerem tagK jedes Bild vom Grundwert aus, darum darf hier malgenommen werden */
function wetterBild(dt){const s=BAT.an?0:wetter.st,k=WETTER[wetter.art],[a,b]=SICHT[G.sicht];regen.visible=s>.02&&!!k.r;
  const ns=Math.round(wetter.nass*40)/40;if(ns!==nassAlt){nassAlt=ns;bodenMat.roughness=1-.5*ns;bodenMat.color.setScalar(1-.26*ns)}
  const bg=BAT.an?0:Math.min(1,wetter.bogen/8,(45-wetter.bogen)/6)*(1-nachtN);bogenBild(bg);
  if(!s||!k){if(wetterAlt){scene.fog.near=a;scene.fog.far=b;wetterAlt=0;tagK=''}return}
  wetterAlt=1;const w=Math.min(b,k.w);scene.fog.near=lerp(a,w*k.n,s);scene.fog.far=lerp(b,w,s);
  const nacht=R.toneMappingExposure<.9;scene.fog.color.lerp(tmp.copy(k.f).multiplyScalar(nacht?.16:1),s*.85);const f=sky.material.uniforms.f.value,q=k.h;f.set(f.x*lerp(1,q[0],s),f.y*lerp(1,q[1],s),f.z*lerp(1,q[2],s));sun.intensity*=lerp(1,k.s,s);tagK='';
  wetter.blitz=Math.max(0,wetter.blitz-dt*3.2);if(wetter.blitz>0)R.toneMappingExposure*=1+wetter.blitz*1.6*(Math.sin(wetter.blitz*30)>-.3?1:.2);
  if(regen.visible)regenBild(s,k.r,dt)}
function wetterDress(){wetter.neu.length=0;wetter.st=0;wetter.an=false;wetter.nass=wetter.bogen=0;SCHATZ.visible=false;tagK='';if(map===4){const da=new Set();for(let k=0;k<NN;k++)if(pfad[k])da.add(((k/N|0)/CH|0)*CN+(k%N/CH|0));wetter.neu.push(...da)}}

/* ---- Schneeräumen und Lawine ---- */
let raeumG=0,raeumT=0;
function geraeumt(k,v){if(v<.02*C*C)return;W.feg=(W.feg||0)+C*C;if(pfad[k]){raeumG+=C*C*1.1;raeumT=1.5}} // ruft der Schneepflug
const lawine={t:0,m:0,stand:0};
const lawineAb=()=>lawine.stand;
/* Dynamit in der Nähe löst das Schneebrett: Der Schnee fließt den Hang runter, bis er liegen bleibt */
function lawineLos(x,z){if(map!==4||Math.hypot(x-LAWINE.x,z-LAWINE.z)>30||lawine.stand>85)return;lawine.t=9;toast('Lawine! Weg da unten!',2.6);if(AC&&hoer())rausch(160,60,8,1.2,{typ:'lowpass',q:.6})}
function lawineTakt(dt){if(map!==4)return;if((lawine.m-=dt)<0){lawine.m=.5;lawine.stand=lawineVoll?clamp((1-lawVol()/lawineVoll)*100,0,100):0}if(lawine.t<=0||NET.gast)return;lawine.t-=dt;shake=Math.max(shake,.5*clamp(1.5-Math.hypot(V[cur].x-LAWINE.x,V[cur].z-LAWINE.z)/70,0,1));
  const i0=Math.round((LAWINE.x-26+H)/C),i1=Math.round((LAWINE.x+62+H)/C),j0=Math.round((LAWINE.z-36-Z0)/C),j1=Math.round((LAWINE.z+36-Z0)/C);let wol=0;
  for(let n=0;n<2;n++)for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const k=j*N+i,l=loose[k]*sa[k];if(l<.12)continue;let q=k,m=h[k];for(const e of [1,-1,N,-N,N+1,N-1,1-N,-N-1])if(h[k+e]<m){m=h[k+e];q=k+e}const d=h[k]-m;if(d<.14)continue;const w=Math.min(l*.5,d*.6);h[k]-=w;loose[k]-=w;put(q,w,0,0,1);wake(k);if(l>.4&&Math.random()<.0007&&wol++<3)puff(-H+i*C,h[k]+.6,Z0+j*C,4,0xf6f9fc,1.4)}
  for(const v of V){const k=cell(v.x,v.z);if(!netzMein(v)||v.air||k<0||i0>k%N||i1<k%N||loose[k]*sa[k]<.5)continue;const gx=h[k-2]-h[k+2],gz=h[k-2*N]-h[k+2*N],g=Math.hypot(gx,gz)||1;v.kx=(v.kx||0)+gx/g*9*dt;v.kz=(v.kz||0)+gz/g*9*dt}}

/* ---- Ölquellen: tief genug graben, dann sprudelt es. Danach verdient eine Pumpe mit ---- */
const OEL_TIEF=4,OEL_GELD=5000,OEL_PUMPE=250,oelF=[];let oelT=0,oelG=0;
const oelZahl=()=>[0,1,2].filter(i=>(W.oel||0)>>i&1).length;
function oelBau(i){const [x,z]=OEL[i],g=exNeu('oel'+i,x+9,z+2,.4),d=M.dk;box(4.4,.3,1.8,M.st,g,0,.15,0);for(const s of [-1,1]){const a=box(.22,3.1,.22,d,g,-.35,1.7,s*.5);a.rotation.z=-.2;const b=box(.22,3.1,.22,d,g,.35,1.7,s*.5);b.rotation.z=.2}box(1.2,1,1,M.y,g,1.6,.8,0);rohr([[-2.6,.5,0],[-4,.2,-.4],[-7,.15,-1.6]],.12,M.st,g,10);shade(g);fest(g);
  const w=new THREE.Group();w.position.y=3.2;g.add(w);box(5,.34,.4,M.rd,w,-.2,0,0);ext([[0,-.8],[.5,-.8],[.5,.8],[0,.8],[-.35,0]],.5,M.rd,w,-2.9,0,0,.03);box(.8,.7,.7,d,w,2,-.1,0);shade(w);g.wippe=w;oelF[i]=0;HARTE.push({x:x+9,z:z+2,r:2.2,dyn:true})}
function oelTakt(dt){if(!OEL.length)return;let neu=false;if((oelT-=dt)<0){oelT=.5;neu=true}
  OEL.forEach(([x,z],i)=>{const da=(W.oel||0)>>i&1;if(da&&!exBau.has('oel'+i))oelBau(i);if(da){const g=exBau.get('oel'+i);g.wippe.rotation.z=Math.sin(time*1.6+i)*.28;if(neu){const y=hAt(g.position.x,g.position.z);if(Math.abs(y-g.position.y)>.05){g.position.y=y;g.updateMatrix();g.updateMatrixWorld(true)}}}
    else if(neu&&playing&&!NET.gast){let tief=0;for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const k=cell(x+a*1.2,z+b*1.2);tief=Math.max(tief,h0[k]-h[k])}if(tief>=OEL_TIEF){W.oel=(W.oel||0)|1<<i;oelBau(i);oelF[i]=14;changed=true;shake=1.6;earn(OEL_GELD,'Öl! Die Quelle sprudelt');beep([300,420,600,840],.09)}}
    if(oelF[i]>0){oelF[i]-=dt;const y=hAt(x,z);for(let q=0;q<2;q++)puff(x+(Math.random()-.5),y+1+Math.random()*9,z+(Math.random()-.5),1.6+Math.random()*1.6,0x14110e,3.5);if(Math.random()<.5)clump(x,y+3,z,(Math.random()-.5)*7,9+Math.random()*5,(Math.random()-.5)*7,0,.09+Math.random()*.1,0,1,0);crunch=Math.max(crunch,.3)}});
  if(playing&&!paused&&!NET.gast&&oelZahl()&&(oelG+=dt)>90){oelG=0;earn(OEL_PUMPE*oelZahl(),'Öl verkauft!')}}

/* ---- Sägewerk ---- */
const saege={v:0};
function saegeBau(){const s=SAEGE,g=exNeu('saege',s.x,s.z,0,s.y),d=M.dk;for(const q of [-1,1]){box(9.6,.14,.3,M.gold,g,0,.07,q*4.3);box(.3,.14,8.6,M.gold,g,q*4.8,.07,0)}
  for(const x of [-13,-6.6])for(const z of [-5,0,5])box(.36,4.4,.36,M.wood,g,x,2.2,z);for(const q of [-1,1]){const r=box(4.4,.18,12,M.rd,g,-9.8+q*2,5,0);r.rotation.z=-q*.42}for(const z of [-5.2,5.2])ext([[-3.2,0],[3.2,0],[0,1.5]],.15,M.wood,g,-9.8,4.4,z,0);box(.15,3.4,10,HOLZALT,g,-13,1.8,0);
  box(2,.9,9,M.st,g,-8.6,.55,0);box(1.4,1.2,1.4,M.bl,g,-11.2,.6,-2.6);const t=sign('Sägewerk',-6.4,4.6,0,1.5);t.rotation.y=1.57;g.add(t);for(let i=0;i<3;i++)for(let q=0;q<4-i;q++)cyl(.42,4,M.wood,g,-9.6+q*.9+i*.45,.42+i*.76,8.6,'z',10);shade(g);fest(g);
  const b=new THREE.Group();b.position.set(-8.6,1.1,0);g.add(b);cyl(.9,.06,M.ch,b,0,0,0,'z',28);for(let i=0;i<14;i++){const z=box(.2,.12,.05,M.ch,b,Math.cos(i*.4488)*.95,Math.sin(i*.4488)*.95,0);z.rotation.z=i*.4488}shade(b);g.blatt=b;
  const hell=mat(0xc99a5c,{roughness:.9});g.bretter=[];for(let i=0;i<20;i++){const r=box(.5,.09,4,hell,g,-11.6+(i%4)*.55,.1+(i/4|0)*.12,-9.4);r.castShadow=true;g.bretter.push(r)}g.neu=-1;
  HARTE.push({x:s.x-9.8,z:s.z-3.4,r:3.6},{x:s.x-9.8,z:s.z+3.4,r:3.6},{x:s.x-8.5,z:s.z+8.6,r:1.8},{x:s.x-10.8,z:s.z-9.4,r:2})}
function saegen(l){saege.v=26;for(let i=0;i<5;i++)puff(l.x,l.y+.5,l.z,1.2,0xd9b27a,1);if(AC&&hoer()){const v=nah(SAEGE.x,SAEGE.z,70);rausch(2400,3400,1.5,.35*v,{q:3});klang(520,760,1.4,.12*v,{typ:'sawtooth'})}}
function saegeTakt(dt){const g=exBau.get('saege');if(!g)return;saege.v=damp(saege.v,2,.7,dt);g.blatt.rotation.z-=saege.v*dt;const n=Math.min(20,W.holz||0);if(g.neu!==n){g.neu=n;g.bretter.forEach((b,i)=>b.visible=i<n)}if(saege.v>9&&Math.random()<.4)puff(g.position.x-8.6,g.position.y+1.6,g.position.z,.9,0xd9b27a,1.6)}

/* ---- Windrad, Palmen, Dorf ---- */
function windrad(){const x=WINDB.x+5,z=WINDB.z+4,g=exNeu('wind',x,z,2.4),t=new THREE.Mesh(new THREE.CylinderGeometry(.55,1.25,30,20),M.wh);t.position.y=15;g.add(t);box(4,1.7,1.7,M.wh,g,-.4,30.5,0);cyl(2.4,.8,M.st,g,0,.2,0,'y',24);shade(g);fest(g);const r=new THREE.Group();r.position.set(1.9,30.5,0);g.add(r);kugel(.75,M.rd,r,0,0,0);for(let i=0;i<3;i++){const b=new THREE.Group();b.rotation.x=i*2.094;r.add(b);ext([[0,0],[.5,1.6],[.16,12.5],[-.08,12.5],[-.45,1.4]],.14,M.wh,b,.2,0,0,.02).rotation.y=1.2}shade(r);g.rad=r;HARTE.push({x,z,r:1.9})}
const palmeGeo=(()=>{const v=[],c=[],tri=(a,b,d,f)=>{v.push(...a,...b,...d);for(let i=0;i<3;i++)c.push(...f)},br=[.36,.23,.12],gn=[.16,.36,.09],ring=(y,r,x)=>Array.from({length:7},(_,i)=>[x+Math.cos(i*1.0472)*r,y,Math.sin(i*1.0472)*r]);let a=ring(0,.32,0);for(let s=1;s<=6;s++){const b=ring(s*1.05,.32-.024*s,.04*s*s);for(let i=0;i<6;i++){tri(a[i],b[i],a[i+1],br);tri(a[i+1],b[i],b[i+1],br)}a=b}
  for(let i=0;i<9;i++){const w=i*.698+.2,cx=Math.cos(w),sz=Math.sin(w),p=(r,y,s)=>[1.44+cx*r-sz*s,6.3+y,sz*r+cx*s],l=[[0,0,.12],[1.1,.55,.42],[2.2,.2,.4],[3.1,-.75,.04]];for(let q=0;q<3;q++){const [r,y,s]=l[q],[r2,y2,s2]=l[q+1];for(const e of [-1,1]){tri(p(r,y,0),p(r2,y2,0),p(r,y-.14,e*s),gn);tri(p(r,y-.14,e*s),p(r2,y2,0),p(r2,y2-.14,e*s2),gn)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g})(),palmeMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1,flatShading:true,envMapIntensity:.4});
let palmen=[];
function palmenBau(){const o=SEEN.oase;palmen=[];const R9=map===9;for(let i=0;i<(R9?190:90)&&palmen.length<(R9?130:52);i++){const an=i<56,w=hash(i,3.3)*6.283,r=an?1.14+hash(i,4.4)*.5:0,x=an?o.x+Math.cos(w)*o.rx*r:R9?(hash(i,5.5)*2-1)*(H-20):LAGER.x+(hash(i,5.5)*2-1)*26,z=an?o.z+Math.sin(w)*o.rz*r:R9?rlKueste(x)+12+hash(i,6.6)*16:LAGER.z+(hash(i,6.6)*2-1)*20,k=cell(x,z);if(k<0||pfad[k]||wl[k]>-50&&h0[k]<wl[k]+.2||bio[k]===5||!an&&Math.abs(x-LAGER.x)<17&&Math.abs(z-LAGER.z)<11||palmen.some(p=>Math.hypot(p.x-x,p.z-z)<2.4))continue;palmen.push({x,z,s:.8+hash(i,7.7)*.55,w:hash(i,8.8)*6});HARTE.push({x,z,r:.4})}
  const im=new THREE.InstancedMesh(palmeGeo,palmeMat,palmen.length);im.geteilt=true;im.castShadow=im.receiveShadow=true;im.frustumCulled=false;exG.add(im);exBau.set('palmen',im);palmenStellen()}
function palmenStellen(){const im=exBau.get('palmen');palmen.forEach((p,i)=>{O.position.set(p.x,hAt(p.x,p.z)-.15,p.z);O.rotation.set(0,p.w,0);O.scale.setScalar(p.s);O.updateMatrix();im.setMatrixAt(i,O.matrix)});im.instanceMatrix.needsUpdate=true}
const DORF=[[-26,312,.2,0xe8d9b8],[-46,316,-.3,0xd98c6a],[-66,312,.5,0xe6e1d4],[-38,331,2.9,0xb9c9a8],[28,312,-.2,0xe2c27c],[50,317,.4,0xe8d9b8],[72,311,-.5,0xc9d4dc],[44,332,3.4,0xd98c6a]];
function dorfBau(){const hs=DORF.map(([x,z,w,f])=>[x,z,w,f,8,6]);hs.push([24,330,0,0xf2ede0,10,6.4]);hs.forEach(([x,z,w,f,l,b],i)=>{let y=1e9;for(const a of [-5,5])for(const c of [-4,4])y=Math.min(y,hAt(x+a,z+c));const g=exNeu('haus'+i,x,z,w,y),m=mat(f,{roughness:.9});box(l,4.4,b,m,g,0,1.4,0);box(l+.3,1.6,b+.3,M.st,g,0,-.4,0);ext([[-b/2-.5,0],[b/2+.5,0],[0,2.9]],l+.8,ROSTIG,g,0,3.6,0,.04).rotation.y=1.5708;box(1.1,2,.12,M.wood,g,-1,1.4,b/2+.02);for(const q of [-l*.36,l*.2,l*.38])for(const s of [-1,1])box(.95,.95,.1,M.gl,g,q,2.3,s*(b/2+.02));box(.7,1.6,.7,M.st,g,l*.25,6,.9);if(l>9){box(3.6,11,3.6,m,g,-6.4,4.4,0);const t=new THREE.Mesh(new THREE.ConeGeometry(2.9,5,4),ROSTIG);t.position.set(-6.4,12.4,0);t.rotation.y=.785;g.add(t);box(.12,1.3,.12,M.gold,g,-6.4,15.4,0);box(.7,.12,.12,M.gold,g,-6.4,15.5,0);HARTE.push({x:x-6.4,z,r:2.6})}shade(g);fest(g);const c=Math.cos(w)*2,s=-Math.sin(w)*2;HARTE.push({x:x+c,z:z+s,r:3.4},{x:x-c,z:z-s,r:3.4})})}

/* Stangen am Wegrand, sonst findet man die Wege in Sand und Schnee nicht */
let stangen=[];
function stangenBau(){stangen=[];for(const w of WEGW){let rest=0;for(let i=1;i<w.length;i++){const [x0,z0]=w[i-1],[x1,z1]=w[i],l=Math.hypot(x1-x0,z1-z0)||1,tx=(x1-x0)/l,tz=(z1-z0)/l;for(let s=rest;s<l;s+=11)for(const q of [-4.6,4.6]){const x=x0+tx*s-tz*q,z=z0+tz*s+tx*q,k=cell(x,z);if(k>=0&&pdW[k]>4&&!fix[k]&&z>YARD+3)stangen.push([x,z,k])}rest=(rest-l)%11;if(rest<0)rest+=11}}
  const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.06,2.1,6),new THREE.MeshStandardMaterial({color:map===4?0xff5a1f:0xf4f0e8,roughness:.6}),stangen.length);im.castShadow=true;im.frustumCulled=false;exG.add(im);exBau.set('stangen',im);stangenStellen()}
function stangenStellen(){const im=exBau.get('stangen');O.rotation.set(0,0,0);O.scale.setScalar(1);stangen.forEach(([x,z,k],i)=>{O.position.set(x,h[k]-loose[k]+.95,z);O.updateMatrix();im.setMatrixAt(i,O.matrix)});im.instanceMatrix.needsUpdate=true}

/* Feste Hindernisse schieben Maschinen und Fußgänger raus */
function harte(){const schieb=(v,r)=>{for(const o of HARTE){const dx=v.x-o.x,dz=v.z-o.z,m=o.r+r;if(dx>m||dx<-m||dz>m||dz<-m)continue;const d=Math.hypot(dx,dz)||1;if(d<m){v.x=o.x+dx/d*m;v.z=o.z+dz/d*m;if(v.v)v.v*=.8}}};for(const v of V)if(netzMein(v)&&!(v.hoch>2.5))schieb(v,v.rad*.62);if(fuss.an)schieb(fuss,.35)}

/* Läuft in dress() vor den Bäumen und Felsen, damit die nichts zuwachsen */
/* Kleine Steine am Wegrand */
let randSt=null;
function randSteine(){if(randSt){scene.remove(randSt);randSt.dispose();randSt.geometry.dispose();randSt.material.dispose()}const P=[];let q=0;for(const w of WEGW)for(let i=1;i<w.length;i++){const [x0,z0]=w[i-1],[x1,z1]=w[i],L=Math.hypot(x1-x0,z1-z0)||1,tx=(x1-x0)/L,tz=(z1-z0)/L;for(let s=0;s<L;s+=1.7){q++;const hh=hash(q,6.1);if(hh>.75)continue;const side=hash(q,2.2)<.5?-1:1,d=3.5+hash(q,3.3)*2.6,x=x0+tx*s-tz*d*side+(hash(q,7.7)-.5),z=z0+tz*s+tx*d*side,k=cell(x,z);if(k<0||fix[k]||z<YARD+4||wl[k]>-50)continue;P.push([x,z,.14+hash(q,4.4)**2*.5,hash(q,5.5)*6.28])}}
  const m=new THREE.InstancedMesh(brocken(0),new THREE.MeshStandardMaterial({color:0x8a8478,roughness:1,flatShading:true,envMapIntensity:.3}),Math.max(1,P.length));const o=new THREE.Object3D();P.forEach(([x,z,s,r],i)=>{o.position.set(x,hAt(x,z)+s*.25,z);o.rotation.set(r,r*2,0);o.scale.set(s*1.3,s*.8,s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.count=P.length;m.castShadow=false;m.frustumCulled=false;scene.add(m);randSt=m}
function extrasDress(){exWeg();randSteine();palmen=[];mxDress();wetterDress();oelF.length=0;oelG=0;grabW=-1;
  if(GRAB){const g=exNeu('grab',GRAB.x,GRAB.z,GRAB.yaw,GRAB.y+.06);FUND[GRAB.name](g);shade(g);fest(g);const x=GRAB.x-Math.cos(GRAB.yaw)*(GRAB.l+7),z=GRAB.z+Math.sin(GRAB.yaw)*(GRAB.l+7),t=exNeu('grabS',x,z);for(const q of [-.9,.9])cyl(.07,2.2,M.wood,t,q,1.1,.08,'y',8);const s=sign('Ausgrabung',0,2.2,0,.8);s.rotation.y=Math.PI;t.add(s);shade(t)}
  if(map===0)windrad();if(map===2||map===9){palmenBau();OEL.forEach(([x,z],i)=>{const g=exNeu('oelS'+i,x-5,z-5);cyl(.07,2.2,M.wood,g,0,1.1,.08,'y',8);const s=sign('Öl? 4 m tief',0,2.2,0,.75);s.rotation.y=Math.PI;g.add(s);shade(g)})}
  if(map===2||map===4)stangenBau();if(SAEGE)saegeBau();if(map===6)dorfBau();lawine.t=lawine.m=lawine.stand=0;raeumG=0;zuendMax=0;if(map===9){riesenDress();HARTE.push(...RL_HART)}}
let exT=0,zuendMax=0;
function extras(dt){mxTakt(dt);wetterTakt(dt);lawineTakt(dt);oelTakt(dt);saegeTakt(dt);harte();const w=exBau.get('wind');if(w)w.rad.rotation.x+=dt*.9;
  if(raeumG>0&&(raeumT-=dt)<0){earn(Math.max(1,Math.round(raeumG)),'Weg geräumt');raeumG=0}
  if((exT-=dt)<0){exT=.7;const c=cam.position;for(const [n,g] of exBau){if(g.isInstancedMesh)continue;g.visible=Math.hypot(g.position.x-c.x,g.position.z-c.z)<(n==='wind'?480:n[0]==='h'||n==='saege'?300:190);if(/^(mx|oelS|grabS)/.test(n)){const y=hAt(g.position.x,g.position.z);if(Math.abs(y-g.position.y)>.05){g.position.y=y;g.updateMatrix();g.updateMatrixWorld(true)}}}if(palmen.length)palmenStellen();if(exBau.has('stangen'))stangenStellen();
    if(GRAB&&playing&&!NET.gast){const f=grabFrei();if(!W.grab&&f>=85){W.grab=1;changed=true;earn(GRABGELD[map],GRAB.name+' ausgegraben!');beep([392,523,659,784,1047],.11);for(let i=0;i<14;i++)puff(GRAB.x+(Math.random()-.5)*GRAB.l*2,GRAB.y+2+Math.random()*3,GRAB.z+(Math.random()-.5)*GRAB.b*2,2.4,0xffd98a,2)}else if(!W.grab&&f>=25&&grabW>=0&&grabW<25)toast('Da schaut was raus! Grab weiter',3);grabW=f}}}
/* Auf der Übersichtskarte: Crossstrecke, Ausgrabung, Ölfelder, Truhe */
function karteExtra(punkt,g,X,Y,f){karteProjekt(punkt,g,X,Y,f);karteTeam(punkt);if(mxBahn){g.beginPath();for(let i=0;i<mxBahn.length;i+=4){const p=mxBahn[i];g.lineTo(X(p.x),Y(p.z))}g.closePath();g.lineWidth=2.2*f;g.strokeStyle='#ff5a1f';g.stroke()}
  if(GRAB){punkt(GRAB.x,GRAB.z,6,W.grab?'#8fd16a':'#b98cff');g.font=`900 ${Math.round(10*f)}px ${SCHRIFT}`;g.textAlign='center';g.fillStyle='#1f1a15';g.fillText(W.grab?'✓':'?',X(GRAB.x),Y(GRAB.z)+3.6*f)}OEL.forEach(([x,z],i)=>punkt(x,z,4.5,(W.oel||0)>>i&1?'#111':'#7a5a3c'));if(SCHATZ.visible)punkt(SCHATZ.position.x,SCHATZ.position.z,time%.6<.3?7:5,'#ffd23a')}
