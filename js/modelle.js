/* ---------- Fahrzeuge vom Haendler ----------
   Jeder der sieben Plaetze (V) hat ein Serienmodell und mehrere Kaufmodelle. Alle Marken sind erfundene Parodien, keine echten Namen oder Logos verwenden.
   g Groesse, cap Ladung oder Kraft (Kipper: m³), hyd Arm, fahr Tempo, bog Einsinken (kleiner ist besser), steig Steigung dazu, flip Drehung in der Luft, ton und laut Motor.
   Gespeichert wird nur `id`, die darf sich nie aendern. */
const SERIE={id:'',marke:'Drecksloch',preis:0,g:1,cap:1,hyd:1,fahr:1,bog:1,steig:0,flip:1,ton:1,laut:1};
const MODELLE=[
[{name:'Serie 20',text:'Dein treuer erster Bagger'},
 {id:'kuhbota',marke:'Kuhbota',name:'KU 8 Kälbchen',preis:1200,text:'Winzig, wuselig und sinkt kaum ein. Schaufelt halt wie ein Kälbchen',lack:0xf6f3ec,g:.72,cap:.65,hyd:1.6,fahr:1.35,bog:.5,ton:1.5,laut:.7},
 {id:'hatschi',marke:'Hatschi',name:'ZX 210 Nieser',preis:3800,text:'Kleine Nase, schneller Arm. Gesundheit!',lack:0xff6410,cap:1.2,hyd:1.5,fahr:1.1,ton:1.08},
 {id:'wolwo-e',marke:'Wolwo',name:'E 300 Steckdose',preis:6500,text:'Fährt mit Strom. Flüsterleise, aber flott',lack:0xf5c400,g:1.06,cap:1.35,hyd:1.45,fahr:1.4,ton:2.6,laut:.3},
 {id:'katz',marke:'Katz',name:'336 Schnurrer',preis:8500,text:'Schnurrt im Leerlauf, kratzt alles weg',lack:0xffc414,g:1.13,cap:1.7,hyd:1.15,bog:1.1,ton:.88},
 {id:'liebfrau',marke:'Liebfrau',name:'R 9000 Mutti',preis:16000,text:'Der dickste Löffel im Angebot. Mutti räumt auf',lack:0xe9e4d6,g:1.28,cap:2.5,fahr:.85,bog:1.2,ton:.68,laut:1.15},
 {id:'katz-6090',marke:'Katz',name:'6090 Säbelzahn',preis:24000,text:'Bergbaubagger mit Zähnen. Ein Hub, und dein Garten ist weg',lack:0xffc414,g:1.7,cap:6,hyd:1.15,fahr:1,bog:1.3,ton:.6,laut:1.25},
 {id:'liebfrau-9800',marke:'Liebfrau',name:'R 9800 Urgroßmutti',preis:32000,text:'Die größte Schaufel, die es gibt. Da passt ein Kuhbota rein',lack:0xe9e4d6,g:2.05,cap:10,hyd:1.15,fahr:.95,bog:1.35,ton:.52,laut:1.35},
 {id:'karat',pass:'karat',glanz:1,marke:'Katz',name:'24 Karat',preis:0,text:'Gibt es nur im Baggerpass. Schwer wie ein Tresor und trotzdem flink',lack:0xffc132,g:1.3,cap:4,hyd:1.7,fahr:1.4,bog:.8,steig:.1,ton:.7,laut:1.1},
 {id:'amphi',art:'amphi',schwimmt:1,marke:'Plantschi',name:'Schwimmbagger',preis:5200,text:'Schwimmt auf dem Wasser und bleibt nie im Matsch stecken. Baggert Flüsse und Seen aus',lack:0x1f8fc4,g:1.02,cap:1.3,hyd:1.2,fahr:1.05,bog:.1,ton:.95}],
[{name:'Schieber',text:'Schiebt, was du ihr vors Schild legst'},
 {id:'kommazu',marke:'Kommazu',name:'D 6,1',preis:2600,text:'Flotte Raupe mit Kabine ganz vorn. Komma schon',lack:0x2b66ad,cap:1.25,fahr:1.4,bog:.85,ton:1.15},
 {id:'liebfrau-pr',marke:'Liebfrau',name:'PR 7 Planierliesel',preis:5500,text:'Breites Schild, breite Ruhe, sinkt wenig ein',lack:0xe9e4d6,g:1.1,cap:1.7,fahr:1.15,bog:.6,steig:.05},
 {id:'kater',marke:'Katz',name:'D 11 Kater',preis:11000,text:'Riesenschild vorn, Krallen hinten',lack:0xffc414,g:1.25,cap:2.8,fahr:1.05,steig:.1,ton:.72,laut:1.15},
 {id:'kommazu-575',marke:'Kommazu',name:'D 575 Ausrufezeichen',preis:30000,text:'Die fetteste Raupe der Welt. Schiebt ganze Hügel vor sich her',lack:0xf2b705,g:1.7,cap:7,fahr:1.1,bog:1.1,steig:.1,ton:.55,laut:1.3},
 {id:'grader',art:'grader',marke:'Radieschen',name:'G 140 Grader',preis:5200,text:'Doppelt so schnell wie jede Raupe. Das Schild sitzt in der Mitte und zieht in einem Rutsch einen fertigen Feldweg',lack:0xd8433a,g:1,cap:1.6,fahr:2.1,bog:.85,ton:.95}],
[{name:'Crosser',text:'Fliegt, wenn die Rampe stimmt'},
 {id:'hundi',marke:'Hundi',name:'CR 250 Wadenbeißer',preis:1500,text:'Zieht an der Leine wie verrückt',lack:0xd9231c,trikot:0xd9231c,cap:1.25,fahr:1.1,ton:1.08},
 {id:'jammerha',marke:'Jammerha',name:'YZ Heulsuse',preis:3000,text:'Heult laut und dreht sich am schnellsten in der Luft',lack:0x1746c8,trikot:0x1746c8,cap:1.3,fahr:1.12,flip:1.4,ton:1.35},
 {id:'surrli',marke:'Surrli',name:'E-Mücke',preis:4500,text:'Elektrisch. Viel Wumms ab Start, kaum Lärm',lack:0x2fbf71,trikot:0x23272b,cap:1.8,fahr:1.05,flip:1.2,bog:.8,ton:3,laut:.35},
 {id:'kathi',marke:'Kathi M',name:'500 Extrem',preis:7500,text:'Das schnellste Bike im Laden. Festhalten',lack:0xff6a00,trikot:0xff6a00,cap:1.65,fahr:1.32,flip:1.15,ton:.85,laut:1.2},
 {id:'harald',marke:'Harald',name:'Fette Elfriede',preis:15000,text:'Reifen wie Baumstämme. Dreht sich langsam, rollt aber über alles',lack:0x7a1420,trikot:0x1b1a19,g:1.35,cap:2,fahr:1.2,flip:.8,bog:.35,ton:.5,laut:1.5},
 {id:'rakete',pass:'rakete',marke:'Silvester',name:'Raketen-Opa',preis:0,text:'Gibt es nur im Baggerpass. Opa hat die Böller vom letzten Jahr gefunden',lack:0x8a1fd0,trikot:0xffc414,g:1.05,cap:2.1,fahr:1.4,flip:1.35,bog:.7,ton:.75,laut:1.4},
 {id:'quad',art:'quad',marke:'Kawummsi',name:'Quad 700 Rumpel',preis:2600,text:'Vier Räder, kaum Sorgen: kippt nicht um, zieht die steilsten Hänge hoch und wühlt sich durch Matsch',lack:0x3fae2a,trikot:0x23272b,cap:1.7,fahr:.95,flip:.6,bog:.4,ton:.8,laut:1.1}],
[{name:'Kipper',text:'12 m³ und kein Gramm Luxus',cap:12},
 {id:'frau',marke:'Frau',name:'TGS Löwin',preis:2800,text:'Das ist kein Mann, das ist eine Frau',lack:0xb9201d,cap:15,fahr:1.15,ton:.95},
 {id:'merzedich',marke:'Merzedich',name:'Arock 33',preis:5200,text:'Edle Schnauze für dreckige Arbeit',lack:0xc3c9ce,cap:18,fahr:1.2,bog:.9,ton:.9},
 {id:'elch',marke:'Wolwo',name:'A 40 Elch',preis:8500,text:'Dicke Reifen, Geweih vorn. Läuft durch Matsch und steile Rampen',lack:0xf5c400,g:1.08,cap:20,fahr:1.05,bog:.45,steig:.14,ton:.8},
 {id:'skandalia',marke:'Skandalia',name:'V8 Skandal',preis:12000,text:'Vier Achsen, acht Zylinder, null Rücksicht',lack:0x146b45,g:1.08,cap:24,fahr:1.5,ton:.65,laut:1.35},
 {id:'katz-797',boden:.8,marke:'Katz',name:'797 Tiger',preis:38000,text:'Muldenkipper aus dem Tagebau. Die Reifen sind höher als du',lack:0xffc414,g:1.65,cap:60,fahr:1.15,bog:.8,steig:.12,ton:.5,laut:1.3},
 {id:'belatz',boden:.8,marke:'Belatz',name:'75 Zar',preis:60000,text:'Acht Riesenräder, 100 m³. Mehr geht nicht, auch nicht in Sibirien',lack:0xf2d21a,g:1.95,cap:100,fahr:1.1,bog:.75,steig:.14,ton:.42,laut:1.4},
 {id:'mischer',art:'mischer',marke:'Rührei',name:'Betonmischer 9',preis:4800,text:'Holt am Silo Beton. Beim Abkippen füllt er Löcher von selbst glatt auf, und die Platte trägt sofort jede Maschine',lack:0xffc414,g:1.05,cap:14,fahr:1.1,bog:.9,ton:.85},
 {id:'tief',art:'tief',marke:'Schleppkopf',name:'Tieflader Überlänge',preis:6500,text:'Nimmt eine ganze Maschine huckepack: danebenstellen, E drücken, losfahren. Lose Ladung geht auch',lack:0x7a3fc0,g:1.12,cap:10,fahr:1.35,bog:.8,steig:.08,ton:.7,laut:1.2}],
[{name:'Walze',text:'Walzt Boden und Schotter fest'},
 {id:'dynapuck',marke:'Dynapuck',name:'Flitzer 90',preis:1800,text:'Klein und schnell wie ein Puck auf Eis',lack:0xff8a00,g:.88,fahr:1.6,cap:1.1,bog:.8,ton:1.3,laut:.8},
 {id:'bommel',marke:'Bommel',name:'BW 213 Brummer',preis:4200,text:'Trommel vorn, dicke Reifen hinten. Kommt auch durch Matsch',lack:0xffd21a,g:1.08,cap:1.9,fahr:1.25,bog:.5,steig:.12,ton:.85},
 {id:'hammel',marke:'Hammel',name:'HD 140 Plattmacher',preis:7500,text:'Schwer, breit, stur. Einmal drüber reicht',lack:0x3f6b3a,g:1.22,cap:3,fahr:1.2,ton:.72,laut:1.1},
 {id:'planet',marke:'Hammel',name:'HD 500 Planet Platt',preis:22000,text:'Wo die war, ist die Erde wirklich eine Scheibe',lack:0x3f6b3a,g:1.65,cap:5,fahr:1.25,bog:.9,steig:.08,ton:.58,laut:1.2}],
[{name:'Holzfäller',text:'Sägt Tannen um und stapelt die Stämme'},
 {id:'ponsel',marke:'Ponsel',name:'Skorpion 8',preis:3600,text:'Kommt aus dem tiefsten Finnland und redet nicht viel. Sägt dafür schnell',lack:0xd8b400,hyd:1.5,fahr:1.15,bog:.75,ton:.95},
 {id:'reh',marke:'John Reh',name:'1270 Bambi',preis:7800,text:'Scheu? Von wegen. Großer Kran, flotte Säge, läuft überall durch',lack:0x2f7d32,g:1.12,hyd:2,fahr:1.35,bog:.5,steig:.1,ton:.85},
 {id:'tigerkatz',marke:'Tigerkatz',name:'X 900 Waldschreck',preis:26000,text:'Die Bäume fallen schon um, wenn er nur hupt',lack:0xf07a12,g:1.5,hyd:2.6,fahr:1.3,bog:.5,steig:.12,ton:.65,laut:1.2}]
,
[{name:'Schaufler',text:'Knicklenker mit großer Schaufel. Nimmt Haufen auf und belädt Kipper und Laster'},
 {id:'weidefrau',marke:'Weidefrau',name:'1160 Hofkatze',preis:1600,text:'Winzig, wendig und sinkt kaum ein',lack:0xc9e0a0,g:.72,cap:.6,hyd:1.3,fahr:1.15,bog:.5,ton:1.4,laut:.7},
 {id:'kommazu-wa',marke:'Kommazu',name:'WA 47 Semikolon',preis:3900,text:'Flotter Allrounder, der nie ein Komma vergisst',lack:0xf2c200,g:1.02,cap:1.27,fahr:1.1,ton:1.05},
 {id:'wolwo-l',marke:'Wolwo',name:'L 120 Elchkuh',preis:6200,text:'Gut in Matsch und an Steigungen',lack:0xf5c400,g:1.08,cap:1.5,fahr:1.05,bog:.5,steig:.14,ton:.9},
 {id:'katz-966',marke:'Katz',name:'966 Kater',preis:9000,text:'Drückt am stärksten in den Haufen',lack:0xffc414,g:1.14,cap:1.83,hyd:1.2,fahr:1.05,ton:.85},
 {id:'liebfrau-l',marke:'Liebfrau',name:'L 586 Oma',preis:15000,text:'Riesig. Füllt den Serienkipper in zwei Schaufeln',lack:0xe9e4d6,g:1.28,cap:2.67,fahr:.9,bog:1.2,ton:.68,laut:1.15},
 {id:'katz-994',marke:'Katz',name:'994 Löwe',preis:30000,text:'Brüllt. Macht den Serienkipper mit einer Schaufel voll',lack:0xffc414,g:1.6,cap:5,hyd:1.1,fahr:1,bog:1,steig:.06,ton:.58,laut:1.25},
 {id:'leturnix',marke:'Le Turnix',name:'L 2350 Goliath',preis:48000,text:'Der größte Radlader der Welt. 27 m³ auf einmal',lack:0x1f5fa8,g:1.9,cap:9,hyd:1.15,fahr:1,bog:1.05,steig:.08,ton:.48,laut:1.4},
 {id:'tele',art:'tele',marke:'Manitulpe',name:'Teleskoplader',preis:5600,text:'Der Arm fährt aus. Kippt höher und weiter als jeder Radlader und lenkt mit allen vier Rädern',lack:0xe8322e,g:1,cap:1.1,hyd:1.25,fahr:1.25,bog:.7,steig:.08,ton:1,laut:.95}]
].map(l=>l.map(m=>Object.assign({},SERIE,m)));
/* Seit dem Erztal sind Fahrzeuge teurer, große Bagger am meisten: oben steht der alte Preis (alt), hier wird daraus der neue. S.bez merkt sich, was neu gekauft wurde, sonst brächte ein alter Bagger beim Verkauf mehr, als er gekostet hat */
MODELLE.forEach((l,i)=>{for(const m of l){m.alt=m.preis;m.preis=Math.round(m.alt*(i?2.5:3+m.alt/4000)/100)*100}});
const rueck=m=>S.bez&&S.bez[m.id]?+S.bez[m.id]||m.preis:m.alt;
const hat=m=>m.pass?passHat(m.pass):!m.id||frei()||S.kauf.includes(m.id),preis=c=>frei()?0:Math.round(c*(hart()?1.5:1));

/* Schriftzuege. Werden neu gemalt, sobald die Schrift geladen ist */
const schilder=[];
function schrift(p,t,w,hh,x,y,z,ry=0,fg='#1f1a15',bg='',rz=0){const c=document.createElement('canvas');c.height=96;c.width=Math.round(96*w/hh);const g=c.getContext('2d'),tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
  let rand=0;const malen=n=>{if(n!==undefined)rand=n;g.clearRect(0,0,c.width,96);if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,96)}g.fillStyle=fg;g.font='900 88px "Saira Extra Condensed",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';if(rand&&!bg){g.lineWidth=13;g.lineJoin='round';g.strokeStyle=tmp.set(fg).getHSL({}).l>.4?'#1b1a19':'#f4f0e6';g.strokeText(t,c.width/2,52,c.width-22)}g.fillText(t,c.width/2,52,c.width-14);tx.needsUpdate=true};malen();schilder.push(malen);
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w,hh,12,1),new THREE.MeshStandardMaterial({map:tx,transparent:!bg,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));o.schild=[w,hh];o.malen=malen;o.neu=(x,f)=>{t=x;fg=f||fg;malen()};o.position.set(x,y,z);o.rotation.set(0,ry,rz);p.add(o);return o}
const beide=(p,t,w,hh,x,y,z,fg,bg,rz=0)=>{schrift(p,t,w,hh,x,y,z,0,fg,bg,rz);schrift(p,t,w,hh,x,y,-z,Math.PI,fg,bg,-rz)};
/* Schilder auf ihre Fläche setzen: Strahlen von vorn messen, wie weit das Blech rausschaut, dann knapp davor. Auf runden Hecks biegt sich das Schild mit */
const schR=new THREE.Raycaster(),schP=new THREE.Vector3(),schN=new THREE.Vector3(),schK=new THREE.Vector3();
function schilderRaus(w){w.updateMatrixWorld(true);const alle=[];w.traverseVisible(o=>{if(o.schild&&!o.sitzt)alle.push(o)});const ziele=new Map();
  for(const o of alle){o.sitzt=true;o.castShadow=false;let t=o.parent;while(t!==w&&t.parent&&!BEWEGT.has(t))t=t.parent;
    if(!ziele.has(t)){const l=[],rein=g=>{for(const c of g.children){if(!c.visible||c!==t&&BEWEGT.has(c))continue;if(c.isMesh&&!c.schild&&!c.isInstancedMesh)l.push(c);rein(c)}};rein(t);ziele.set(t,l)}
    const l=ziele.get(t),s=o.getWorldScale(schK).x,[b,hh]=o.schild,h=[];schN.set(0,0,1).transformDirection(o.matrixWorld);
    for(let i=0;i<=12;i++){let m=-1;for(const q of [-.36,0,.36]){schP.set((i/12-.5)*b*.94,q*hh,.3).applyMatrix4(o.matrixWorld);schR.set(schP,schK.copy(schN).negate());schR.far=.75*s;for(const e of schR.intersectObjects(l,false)){const d=.3-e.distance/s;if(d<.17){m=Math.max(m,d);break}}}h.push(m)}
    const da=h.filter(q=>q>-1);o.treffer=da.length;if(!da.length)continue;const rand=Math.max(h[0],h[12],-.45),bauch=Math.max(0,h[6]-rand),k=bauch>.03&&h[3]<h[6]&&h[9]<h[6]?bauch/(b*b*.22):0;
    let a=-1;h.forEach((q,i)=>{if(q>-1)a=Math.max(a,q+k*((i/12-.5)*b*.94)**2)});if(k){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-k*p.getX(i)**2);o.geometry.computeVertexNormals()}
    o.translateZ(a+.012);o.raus=a;o.updateMatrixWorld(true)}}
if(document.fonts)document.fonts.load('900 88px "Saira Extra Condensed"').then(()=>{for(const m of schilder)m()}).catch(()=>{});

beschriften();

/* Bausteine */
const AN={rot:mat(0xd8291b),gruen:mat(0x35e07a,{emissive:0x1fae50,emissiveIntensity:.8}),licht:mat(0xfff6d8,{emissive:0xffe9a8,emissiveIntensity:.5}),grau:mat(0x565b60,{roughness:.55}),schwarz:mat(0x1b1a19,{roughness:.6}),horn:mat(0xb48a58)};
const stab=(p,a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),o=new THREE.Mesh(new THREE.CapsuleGeometry(r,A.distanceTo(B),4,8),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(UP,B.sub(A).normalize());p.add(o)};
function kabine(p,c,x,y,z,l,hh,w,o={}){const s=o.schraeg||0,u=hh*(o.sockel??.36),d=hh-u;
  box(l,u,w,c,p,x,y+u/2,z);if(!o.offen)ext([[-l/2+.04,0],[l/2-.04,0],[l/2-s-.04,d],[-l/2+.04,d]],w-.08,M.gl,p,x,y+u,z,.01);
  for(const q of [-1,1]){const zz=z+q*(w/2-.05);ext([[-l/2,0],[-l/2+.11,0],[-l/2+.11,d],[-l/2,d]],.1,o.holm||c,p,x,y+u,zz,.01);ext([[l/2-.11,0],[l/2,0],[l/2-s,d],[l/2-s-.11,d]],.1,o.holm||c,p,x,y+u,zz,.01);if(l>1.5&&!o.offen)box(.07,d,.06,o.holm||c,p,x-l*.08,y+u+d/2,z+q*(w/2-.02))}
  box(l-s+.2,.12,w+.14,o.dach||c,p,x-s/2,y+hh+.04,z)}
function heck(p,c,x,y,r,hh,sx=1){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,hh,28,1,false,Math.PI,Math.PI),c);o.scale.x=sx;o.position.set(x,y+hh/2,0);p.add(o);return o}
function gelaender(p,x0,x1,y,z,c=M.st){for(let i=0;i<=3;i++)cyl(.03,.6,c,p,lerp(x0,x1,i/3),y+.3,z,'y',8);for(const q of [.32,.6])cyl(.03,Math.abs(x1-x0),c,p,(x0+x1)/2,y+q,z,'x',8)}
const auspuff=(p,x,y,z,l,m=M.dk,r=.08)=>{cyl(r,l,m,p,x,y+l/2,z,'y',12);cyl(r*1.05,.22,m,p,x-.06,y+l+.05,z,'y',12).rotation.z=.7};
const lamellen=(p,x,y,z,n,w,ab=.14)=>{for(let i=0;i<n;i++)box(w,.06,.05,M.dk,p,x,y+i*ab,z)};
const ohren=(p,c,x,y,z,s=.28)=>{for(const q of [-1,1]){ext([[-s*.7,0],[s*.7,0],[0,s*1.3]],.1,c,p,x,y,z+q*s*1.35,.01).rotation.y=Math.PI/2;ext([[-s*.35,.02],[s*.35,.02],[0,s*.8]],.04,M.or,p,x+.06,y+.02,z+q*s*1.35,.005).rotation.y=Math.PI/2}};
const strahler=(p,x,y,z)=>{box(.12,.17,.24,M.dk,p,x,y,z);box(.04,.12,.18,AN.licht,p,x+.07,y,z)};
function rad(p,x,y,z,r,b,c,liste){const g=new THREE.Group();BEWEGT.add(g);g.position.set(x,y,z);p.add(g);cyl(r,b,M.dk,g,0,0,0,'z',24);cyl(r*.52,b+.05,c,g,0,0,0,'z',6);cyl(r*.16,b+.1,M.st,g,0,0,0);for(let i=0;i<14;i++){const a=i/14*6.283;box(.16,.09,b+.02,M.dk,g,Math.cos(a)*r*.97,Math.sin(a)*r*.97,0).rotation.z=a+1.57}liste.push(g);return g}
function scheibe(p,x0,x1,y0,y1,w){ext([[x0-.12,y0],[x0+.03,y0],[x1+.03,y1],[x1-.12,y1]],w,M.gl,p,0,0,0,.02)}
function seiten(p,x0,x1,y0,y1){ext([[x0,y0],[x1,y0],[x1-.12,y1],[x0,y1]],2.56,M.gl,p,0,0,0,.02);for(const z of [-1.28,1.28]){box(.16,.05,.04,M.ch,p,x0+.1,y0-.25,z);box(.1,.5,.22,AN.schwarz,p,x1+.15,y0+.6,z*1.12)}}
function stoss(p,x){box(.24,.42,2.5,AN.schwarz,p,x-.05,1.05,0);for(const z of [-.95,.95])box(.08,.2,.42,AN.licht,p,x+.08,1.08,z)}
function mulde(p,c,hh,spitz){box(5.5,.2,2.9,c,p,2.4,.05,0);const w=spitz?[[-.45,.35],[0,0],[5.15,0],[5.5,hh+.25],[-.45,hh]]:[[-.35,0],[5.15,0],[5.15,hh],[-.35,hh]];
  for(const z of [-1.5,1.5]){ext(w,.14,c,p,0,.05,z,.02);box(5.4,.14,.24,c,p,2.45,hh+.05,z);if(!spitz)for(const x of [-.25,5])box(.14,hh,.26,c,p,x,hh/2+.05,z)}
  box(.14,hh+.25,3,c,p,5.15,hh/2+.15,0);box(1,.12,2.9,c,p,5.6,hh+.28,0)}
function rahmen(p,c,c2,o={}){const s=AN.schwarz; // Crossbike ohne Raeder und Fahrer
  if(o.strom){box(.55,.42,.27,s,p,0,.55,0);box(.4,.05,.29,AN.gruen,p,0,.72,0);ext([[-.2,.8],[.4,.75],[.48,.98],[-.1,.95]],.16,c,p)}
  else{box(.42,.36,.26,M.st,p,0,.5,0);for(let i=0;i<4;i++)box(.24,.025,.3,M.ch,p,.04,.6+i*.05,0);for(const z of o.doppel?[-.17,.17]:[.17]){cyl(.07,.65,M.ch,p,-.48,.8,z,'x').rotation.z=1.78;cyl(.035,.5,M.ch,p,.05,.55,z,'x').rotation.z=1.2}
    ext([[-.35,.8],[.3,.7],[.48,.95],[.22,1.1],[-.1,.96],[-.35,.98]],.25,c,p)}
  ext(o.spitz?[[-.3,.84],[-.35,.74],[-.9,1.02],[-.95,1.16]]:[[-.25,.82],[-.3,.74],[-.86,.96],[-.9,1.08]],.22,c2===M.wh?c2:c,p);ext([[-.95,o.spitz?1.14:1.08],[-.2,.98],[.15,1.06],[.1,1.1],[-.25,1.06],[-.9,o.spitz?1.2:1.14]],.2,s,p);
  ext(o.spitz?[[.42,.84],[1.2,.9],[.55,.98]]:[[.4,.82],[1.05,.82],[.95,.9],[.5,.95]],.17,c,p);box(.05,.26,.22,c2,p,.66,1.05,0).rotation.z=.3;
  for(const z of [-.12,.12]){box(.06,.8,.06,o.doppel?M.gold:M.ch,p,.6,.74,z).rotation.z=.3;box(.07,.4,.075,c,p,.67,.52,z).rotation.z=.3;box(.75,.07,.05,M.st,p,-.36,.42,z)}box(.06,.06,.75,s,p,.46,1.18,0);for(const z of [-.4,.4])box(.1,.14,.05,c,p,.5,1.2,z)}

/* Aufbauten. n(traeger) liefert eine leere Gruppe, die nur bei diesem Modell sichtbar ist, c ist der Lack */
const BAU={
kuhbota(n,c){const G=n(up),B=n(bm),U=n(ex.root);heck(G,c,-.75,.3,1.36,1.15,1.05);box(1.5,1.15,2.72,c,G,-.1,.88,0);box(1.15,.5,.9,c,G,.9,.6,.85);heck(G,M.dk,-.8,.2,1.4,.22,1.06);
  for(const [x,y,w,hh] of [[-.55,1.15,.6,.5],[.3,.7,.45,.6],[-.25,.6,.35,.3]])for(const z of [-1.37,1.37])cyl(.5,.02,AN.schwarz,G,x,y,z).scale.set(w,1,hh);
  for(const [a,y,r] of [[2.5,1.1,.3],[3.3,.75,.25],[3.9,1.15,.22]]){const o=cyl(r,.06,AN.schwarz,G,-.75+Math.cos(a)*1.4,y,Math.sin(a)*1.34,'y');o.quaternion.setFromUnitVectors(UP,v1.set(Math.cos(a),0,Math.sin(a)))}
  kabine(G,c,.45,.3,-.8,1.6,1.95,1.1,{offen:true,sockel:.12,holm:M.dk});box(.5,.15,.6,M.dk,G,.1,.95,-.8);box(.14,.65,.6,M.dk,G,-.15,1.3,-.8);for(const z of [-1.1,-.5])cyl(.03,.5,M.ch,G,.85,.95,z,'y',8);
  for(const z of [-1,1])box(1.5,.16,.14,c,U,2.2,.55,z);ext([[0,-.45],[.1,-.45],[.16,0],[.1,.4],[0,.4]],2.9,c,U,2.95,.55,0,.02);schrift(G,'KUHBOTA',1.4,.3,-2.23,.7,0,-Math.PI/2,'#d8291b');beide(B,'KU 8',.9,.34,3.35,.46,.236,'#1f1a15','',-.36)},
hatschi(n,c){const G=n(up),B=n(bm);heck(G,M.dk,-1.5,.25,1.38,1.1,.72);ext([[-1.5,0],[-.45,0],[-.45,1.45],[-1.3,1.45],[-1.5,1.2]],2.74,c,G,0,.28,0,.08);heck(G,c,-1.45,1.3,1.3,.22,.7);box(1.7,.85,.9,c,G,.4,.75,.92);box(1,.14,.9,M.dk,G,.3,1.22,.92);
  for(const z of [-1.39,1.39])lamellen(G,-.95,.6,z,5,.75);auspuff(G,-1.1,1.6,.75,.45);kabine(G,c,.5,.3,-.8,1.75,1.92,1.12,{schraeg:.32,holm:AN.schwarz,dach:AN.schwarz});strahler(G,1.1,2.42,-1.1);strahler(G,1.1,2.42,-.5);
  beide(B,'HATSCHI',1.5,.36,3.35,.46,.236,'#ffffff','',-.36);schrift(G,'HATSCHI',1.5,.34,-2.51,.85,0,-Math.PI/2,'#ffffff')},
'wolwo-e'(n,c){const G=n(up),B=n(bm),b=AN.grau;ext([[-2.7,.1],[-2.5,0],[-.5,0],[-.5,1.3],[-2.2,1.3],[-2.7,.85]],2.74,b,G,0,.28,0,.1);box(1.9,.5,2.2,c,G,-1.45,1.62,0);for(let i=0;i<4;i++)box(.34,.12,1.9,M.dk,G,-2.1+i*.44,1.9,0);box(1.7,.95,.88,c,G,.4,.8,.92);
  for(const z of [-1.42,1.42])box(1.5,.08,.05,AN.gruen,G,-1.45,.75,z);cyl(.16,.06,AN.gruen,G,.9,.95,1.38);for(const x of [-.05,.05])cyl(.03,.03,M.dk,G,.9+x,.95,1.42);kabine(G,b,.5,.3,-.8,1.75,1.95,1.14,{schraeg:.18,sockel:.25,dach:c});box(.07,.07,1,AN.gruen,G,1.33,2.36,-.8);strahler(G,1.2,2.42,-1.1);
  beide(G,'WOLWO',1.4,.34,-1.5,1.08,1.42,'#ffffff');beide(B,'E 300',1.2,.36,3.35,.46,.236,'#1f1a15','',-.36);schrift(G,'STECKDOSE',1.7,.3,-2.82,.75,0,-Math.PI/2,'#35e07a')},
katz(n,c){const G=n(up),B=n(bm),s=AN.schwarz;heck(G,s,-1.75,.2,1.42,1.3,.8);box(1.5,1.35,2.76,c,G,-1.05,.98,0);box(1.5,.2,2.5,s,G,-1.05,1.72,0);box(1.9,.95,.88,c,G,.4,.8,.93);box(.9,.2,.8,s,G,.8,1.35,.93);for(const z of [-1.4,1.4])lamellen(G,-1,.55,z,4,1,.16);auspuff(G,-1.4,1.8,.8,.7,M.ch,.1);
  kabine(G,s,.5,.3,-.8,1.75,1.98,1.14,{schraeg:.1,sockel:.3});ohren(G,c,.55,2.36,-.8);gelaender(G,-.3,1.2,1.3,1.32,c);strahler(G,1.3,2.15,-.8);
  beide(B,'KATZ',1.25,.42,3.35,.46,.236,'#ffffff','#1b1a19',-.36);schrift(G,'KATZ',1.1,.5,-2.92,.85,0,-Math.PI/2,'#ffc414');},
liebfrau(n,c){const G=n(up),B=n(bm),U=n(ex.root),q=AN.grau;ext([[-3.1,.3],[-2.9,0],[-.45,0],[-.45,1.7],[-2.6,1.7],[-3.1,1.2]],2.8,c,G,0,.25,0,.12);box(1.1,1.4,2.5,q,G,-2.75,1,0);box(2,1.15,.95,c,G,.4,.88,.95);for(const z of [-.55,.55]){auspuff(G,-1.3,1.9,z,.75,M.ch,.11);cyl(.5,.1,M.dk,G,-2.1,1.98,z,'y')}for(const z of [-1.5,1.5])lamellen(G,-1.3,.6,z,7,1.3);
  kabine(G,c,.5,.3,-.82,1.8,2,1.16,{sockel:.3,holm:q,dach:q});for(let i=0;i<5;i++)box(.05,.05,1.1,M.dk,G,.2+i*.28,2.48,-.82);for(let i=0;i<6;i++)cyl(.025,1.1,M.dk,G,1.44,.95+i*.22,-.82,'z',8);
  for(const z of [-1.3,1.3])gelaender(G,-2.7,-.6,1.95,z);gelaender(G,-.4,1.3,1.46,1.35);for(const z of [-1.72,1.72])for(let i=0;i<3;i++)box(.7,.05,.22,q,U,0,.4+i*.28,z);for(const z of [-1.1,-.5])strahler(G,1.38,2.42,z);
  beide(B,'LIEBFRAU',1.9,.42,3.35,.46,.236,'#1f1a15','',-.36);schrift(G,'LIEBFRAU',2.1,.5,-3.32,1.05,0,-Math.PI/2,'#f5c400')},

karat(n,c){BAU.katz(n,c);const G=n(up);for(let i=0;i<9;i++){const w=i*.698;cyl(.05,.34,M.gold,G,-1.05+Math.cos(w)*.42,2.05,Math.sin(w)*.42,'y',8);const o=new THREE.Mesh(new THREE.IcosahedronGeometry(.075,1),i%2?AN.rot:AN.gruen);o.position.set(-1.05+Math.cos(w)*.42,2.27,Math.sin(w)*.42);G.add(o)}cyl(.48,.14,M.gold,G,-1.05,1.9,0,'y',24);beide(G,'24 KARAT',1.5,.36,-1.05,1,1.4,'#1f1a15')},
kommazu(n,c){const G=n(dz.root),A=n(arm);ext([[-1.75,0],[.4,0],[.4,1.2],[-1.6,1.05]],1.5,c,G,0,.75,0,.08);ext([[.35,0],[1.65,0],[1.5,.75],[.35,.95]],1.4,c,G,0,.75,0,.06);kabine(G,c,.45,1.65,0,1.45,1.6,1.5,{schraeg:.3,sockel:.15,holm:AN.schwarz,dach:M.wh});auspuff(G,-.9,1.9,.45,.7);for(const z of [-.84,.84])lamellen(G,-.9,1,z,4,1);cyl(.32,1.2,M.dk,G,-1.75,1.3,0);strahler(G,1,3.45,-.5);strahler(G,1,3.45,.5);
  beide(G,'KOMMAZU',1.15,.3,-.85,1.68,.85,'#ffffff');schrift(A,'D 6,1',1.5,.45,2.96,.05,0,Math.PI/2,'#ffffff')},
'liebfrau-pr'(n,c){const G=n(dz.root),A=n(arm),q=AN.grau;ext([[-1.6,0],[1.85,0],[1.75,.75],[.3,1.3],[-1.6,1.3]],1.5,c,G,0,.75,0,.12);box(.1,.7,1.1,q,G,1.98,1.1,0);kabine(G,c,-.5,2,0,1.7,1.65,1.55,{schraeg:.12,sockel:.12,holm:q,dach:q});auspuff(G,.9,1.7,-.45,.8,M.ch);for(const z of [-1.15,1.15])box(2.6,.1,.65,q,G,-.2,1.28,z);for(const z of [-1.42,1.42])gelaender(G,-1.4,.2,1.3,z);box(.5,1,1.5,q,G,-1.85,1.2,0);
  beide(G,'LIEBFRAU',1.35,.3,.85,1.2,.89,'#1f1a15');schrift(A,'LIESEL',1.7,.45,2.96,.05,0,Math.PI/2,'#1f1a15')},
kater(n,c){const G=n(dz.root),A=n(arm),s=AN.schwarz;ext([[-1.5,0],[1.8,0],[1.8,1.25],[.2,1.35],[-1.5,1.35]],1.5,c,G,0,.75,0,.07);box(.08,1,1.2,s,G,1.9,1.4,0);for(let i=0;i<6;i++)box(.04,.04,1.25,M.st,G,1.95,1+i*.16,0);kabine(G,c,-.55,2.05,0,1.65,1.6,1.5,{sockel:.14,holm:s});ohren(G,c,-.1,3.74,0,.32);for(const z of [-.5,.5])auspuff(G,.95,2.05,z,1,M.ch,.1);
  for(const z of [-1.15,1.15]){cyl(.52,.5,s,G,-1.05,1.35,z,'z',12);cyl(.3,.56,c,G,-1.05,1.35,z);for(let i=0;i<10;i++){const a=i/10*6.283;box(.12,.16,.5,M.st,G,-1.05+Math.cos(a)*.55,1.35+Math.sin(a)*.55,z).rotation.z=a}}
  box(.9,.35,1.7,c,G,-1.95,1.15,0);for(const z of [-.6,0,.6])ext([[-.12,.5],[.12,.5],[.1,-.5],[.35,-.85],[.05,-.75],[-.12,-.4]],.16,M.st,G,-2.4,.95,z,.02);for(let i=-1;i<2;i++)for(const z of [-1,1])box(.03,.04,.7,M.wh,A,2.96,.05+i*.17,z*1.25).rotation.x=-i*.25*z;
  beide(G,'KATZ',.8,.34,.95,1.45,.83,'#ffffff','#1b1a19');schrift(A,'KATER',1.4,.45,2.96,.05,0,Math.PI/2,'#1b1a19')},

hundi(n,c){const G=n(bb);rahmen(G,c,M.wh);beide(G,'HUNDI',.4,.13,.04,.88,.17,'#ffffff');for(const z of [-.13,.13])ext([[0,0],[.14,0],[.02,-.24]],.04,AN.schwarz,G,.84,.9,z,.005)},
jammerha(n,c){const G=n(bb);rahmen(G,c,M.wh,{spitz:true});beide(G,'JAMMERHA',.42,.12,.04,.88,.17,'#ffffff')},
surrli(n,c){const G=n(bb);rahmen(G,c,AN.schwarz,{strom:true});beide(G,'SURRLI',.42,.15,0,.55,.18,'#35e07a')},
kathi(n,c){const G=n(bb);rahmen(G,c,AN.schwarz,{spitz:true,doppel:true});beide(G,'KATHI M',.42,.13,.04,.88,.17,'#ffffff')},

rakete(n,c){const G=n(bb);rahmen(G,c,M.gold,{spitz:true,doppel:true});beide(G,'RAKETEN-OPA',.44,.11,.04,.88,.17,'#ffc414');for(const z of [-.24,.24]){cyl(.085,.62,AN.rot,G,-.72,.86,z,'x',16);const k=new THREE.Mesh(new THREE.ConeGeometry(.085,.18,16),M.gold);k.rotation.z=-Math.PI/2;k.position.set(-.32,.86,z);G.add(k);cyl(.1,.05,M.dk,G,-1.04,.86,z,'x',16);cyl(.06,.03,AN.licht,G,-1.07,.86,z,'x',12);for(const w of [0,2.09,4.19])box(.16,.01,.09,M.gold,G,-.92,.86+Math.cos(w)*.11,z+Math.sin(w)*.11).rotation.x=w+1.57}},
frau(n,c){const G=n(kp.root),D=n(bed);ext([[1.95,0],[4.25,0],[4.3,.9],[4.15,2.35],[1.95,2.35]],2.5,c,G,0,1.1,0,.07);scheibe(G,4.36,4.22,2.35,3.25,2.2);seiten(G,2.6,4,2.2,3.2);box(.08,.75,2.1,AN.schwarz,G,4.38,1.6,0);for(let i=0;i<3;i++)box(.05,.05,2,M.ch,G,4.43,1.35+i*.16,0);stoss(G,4.42);box(.35,.12,2.4,c,G,3.95,3.52,0);
  const o=new THREE.Mesh(new THREE.TorusGeometry(.17,.07,8,18),M.gold);o.position.set(4.44,1.85,-.75);o.rotation.y=Math.PI/2;G.add(o);const k=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),M.gold);k.position.set(4.44,1.85,-.75);k.scale.x=.4;G.add(k); // Loewenmaehne
  mulde(D,AN.grau,1.35);schrift(G,'FRAU',1.1,.32,4.45,1.83,.1,Math.PI/2,'#ffffff');beide(D,'FRAU',1.8,.7,2.4,.75,1.6,'#ffffff')},
merzedich(n,c){const G=n(kp.root),D=n(bed);ext([[1.95,0],[4.35,0],[4.4,.75],[4.05,1.25],[3.75,2.4],[2.15,2.4],[1.95,2.1]],2.5,c,G,0,1.1,0,.09);scheibe(G,4.17,3.88,2.38,3.35,2.2);seiten(G,2.6,3.75,2.25,3.2);for(let i=0;i<4;i++)box(.1,.07,2-i*.12,AN.schwarz,G,4.5,1.35+i*.15,0);stoss(G,4.5);
  for(let i=0;i<4;i++)cyl(.09,.06,M.ch,G,4.57,1.6+Math.sin(i*1.571+.785)*.12,Math.cos(i*1.571+.785)*.12,'x',12);box(1,.35,2.3,c,G,2.6,3.6,0);mulde(D,M.bl,1.4);beide(D,'MERZEDICH',2.9,.65,2.4,.78,1.6,'#ffffff')},
elch(n,c){const G=n(kp.root),D=n(bed),q=AN.grau;box(2.2,.6,1.5,q,G,3.1,1.35,0);ext([[3,0],[4.4,0],[4.35,.75],[3,1]],2,c,G,0,1.5,0,.08);kabine(G,c,2.35,1.5,0,1.5,1.85,1.7,{sockel:.2,holm:AN.schwarz});for(const z of [-1.2,1.2])ext([[1.5,0],[3.6,0],[3.3,.22],[1.7,.22]],.7,q,G,0,1.58,z,.03);box(.08,.55,1.5,AN.schwarz,G,4.47,1.85,0);
  for(const s of [-1,1]){for(const [y0,z0,y1,z1,r] of [[2.3,.2,2.6,.8,.07],[2.6,.8,3,1.15,.07],[2.5,.6,2.95,.6,.05],[2.62,.85,3.05,.85,.05],[2.6,.8,2.72,1.3,.05]])stab(G,[4.2,y0,z0*s],[4.3,y1,z1*s],r,AN.horn);strahler(G,4.5,1.85,s*.87)}
  mulde(D,c,1.3,true);beide(D,'ELCH',1.6,.7,2.4,.75,1.62,'#1f1a15');schrift(G,'WOLWO',1.2,.34,4.53,1.85,0,Math.PI/2,'#ffffff')},
skandalia(n,c,m){const G=n(kp.root),D=n(bed);ext([[1.95,0],[4.3,0],[4.38,.7],[4.2,1.3],[3.95,2.45],[1.95,2.6]],2.54,c,G,0,1.1,0,.09);scheibe(G,4.32,4.09,2.5,3.4,2.2);seiten(G,2.6,3.95,2.35,3.3);for(let i=0;i<6;i++)box(.09,.06,2.1,M.ch,G,4.48,1.3+i*.13,0);stoss(G,4.5);box(.1,.12,2.5,M.ch,G,3.95,3.72,0);for(let i=0;i<5;i++){cyl(.15,.12,AN.licht,G,4.04,3.85,-.9+i*.45,'x');cyl(.18,.08,M.ch,G,3.98,3.85,-.9+i*.45,'x')}
  for(const z of [-1.05,1.05])auspuff(G,1.78,1.6,z,2,M.ch,.12);m.achse=[];for(const z of [-1.2,1.2]){rad(G,.95,.7,z,.7,.6,M.ch,m.achse);cyl(.36,.9,M.ch,G,-.15,.95,z,'x')}mulde(D,AN.schwarz,1.5);beide(D,'SKANDALIA',3,.75,2.4,.82,1.6,'#ffc414');schrift(G,'V8',.5,.32,4.5,2.12,.8,Math.PI/2,'#ffc414')},

dynapuck(n,c){const G=n(wz.root);ext([[-2.4,0],[2.4,0],[2.3,.35],[1,.6],[-1,.6],[-2.3,.35]],1.9,c,G,0,1.6,0,.1);box(.5,.35,1.2,AN.schwarz,G,-.4,2.4,0);box(.14,.6,1.2,AN.schwarz,G,-.65,2.75,0);cyl(.22,.05,M.dk,G,.45,2.85,.3,'x').rotation.z=1.1;cyl(.04,.7,M.st,G,.62,2.5,.3,'y');for(const z of [-.8,.8])cyl(.05,1.7,AN.schwarz,G,-1,3,z,'y');cyl(.05,1.7,AN.schwarz,G,-1,3.85,0);beide(G,'DYNAPUCK',1.6,.32,0,1.85,1.06,'#ffffff');strahler(G,2.4,2.1,.6);strahler(G,2.4,2.1,-.6);cyl(.45,.2,AN.schwarz,G,-1.75,2.15,0,'y',24)},
bommel(n,c){const G=n(wz.root);for(const z of [-.85,.85])rad(G,-1.75,.8,z,.8,.6,c,drums);ext([[-2.75,.2],[-.5,.2],[-.5,.9],[-1.2,1.05],[-2.6,.85],[-2.75,.6]],1.75,c,G,0,1.35,0,.1);for(const z of [-.99,.99])lamellen(G,-2.15,1.72,z,3,.6);kabine(G,c,.05,1.35,0,1.4,2.05,1.65,{schraeg:.15,sockel:.25,holm:AN.schwarz});box(1.1,.3,.5,AN.grau,G,.4,1.1,0);for(const z of [-1.28,1.28])box(2.1,.26,.14,c,G,1.7,1.2,z);for(const x of [.72,2.7])box(.16,.35,2.6,c,G,x,1.2,0);auspuff(G,-1.7,2.35,-.5,.5);
  const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.3,2),AN.rot);p.position.set(-.1,3.78,0);G.add(p);beide(G,'BOMMEL',.9,.32,-1.2,1.85,.99,'#1f1a15');strahler(G,.8,3.3,-.6);strahler(G,.8,3.3,.6)},
hammel(n,c){const G=n(wz.root);ext([[-2.75,0],[2.75,0],[2.75,.5],[2.1,.8],[-2.1,.8],[-2.75,.5]],2.15,c,G,0,1.6,0,.1);kabine(G,M.wh,0,2.4,0,2.1,1.65,2,{sockel:.2,holm:M.dk,dach:c});for(const x of [-2.85,2.85])box(.16,.4,2.4,AN.grau,G,x,1.5,0);auspuff(G,-1.7,2.4,.6,.6);
  for(const s of [-1,1]){const t=new THREE.Mesh(new THREE.TorusGeometry(.28,.1,8,18,5),M.bone);t.position.set(2.5,2.45,s*.75);t.rotation.y=s*.5;G.add(t)} // Widderhoerner
  beide(G,'HAMMEL',1.9,.42,0,2,1.19,'#ffffff');strahler(G,1.15,3.85,-.7);strahler(G,1.15,3.85,.7)},

ponsel(n,c){const G=n(hf.root),s=AN.schwarz;box(1.1,.5,1.5,s,G,-2.1,2.95,0);lamellen(G,-2.9,2.3,1.06,3,.5);auspuff(G,-2.6,2.9,-.6,.6);for(const z of [-1.03,1.03])gelaender(G,-3.1,-1.2,2.85,z);beide(G,'PONSEL',1.4,.36,-1.95,2.3,1.07,'#ffd21a','#1b1a19');for(let i=0;i<4;i++)ext([[-.12,0],[.12,0],[.05,.35],[.2,.6]],.12,s,G,-3.3+i*.12,2.7+i*.3,0,.01)},
reh(n,c){const G=n(hf.root);box(1.9,.1,2.06,M.gold,G,-2,2.1,0);auspuff(G,-1.4,2.9,-.6,.8,M.ch);for(const q of [-1,1])for(const [x0,y0,z0,x1,y1,z1] of [[.5,3.5,.3,.35,4.1,.6],[.35,4.1,.6,.6,4.5,.7],[.35,4.1,.6,.05,4.5,.85],[.42,3.85,.48,.75,4.1,.5]])stab(G,[x0,y0,z0*q],[x1,y1,z1*q],.05,AN.horn);beide(G,'JOHN REH',1.6,.34,-1.95,2.35,1.07,'#ffd21a');schrift(G,'BAMBI',1.1,.34,-3.56,1.9,0,-Math.PI/2,'#ffd21a','#1f4d22')},
weidefrau(n,c){const H=n(rlHw),V2=n(rlVw),s=AN.schwarz;heck(H,c,-2.55,1.45,1.12,1.05,1);box(2,1.05,2.24,c,H,-1.6,1.98,0);box(1.5,.1,1.7,s,H,-1.75,2.54,0);heck(H,s,-2.55,1.3,1.16,.2,1.02);rlKoti(H,s,-1.75);for(const z of [-1.13,1.13])lamellen(H,-2,1.75,z,3,.8);
  for(const [x,y,w,hh] of [[-1.15,2.2,.55,.4],[-2.35,1.95,.35,.45]])for(const z of [-1.135,1.135])cyl(.5,.02,M.wh,H,x,y,z).scale.set(w,1,hh);auspuff(H,-1,2.5,.75,.7);
  rlKoti(V2,s,1.75);box(1.9,.35,1.8,c,V2,.1,1.6,0);for(const z of [-.8,.8])for(const x of [-.75,.85])cyl(.055,1.95,s,V2,x,2.7,z,'y');box(2,.12,1.9,c,V2,.05,3.7,0);box(.5,.16,.6,s,V2,-.35,1.95,0);box(.14,.65,.6,s,V2,-.62,2.3,0);cyl(.2,.05,M.dk,V2,.42,2.45,0,'x').rotation.z=1.1;cyl(.04,.7,M.st,V2,.58,2.1,0,'y');
  for(let i=0;i<6;i++)cyl(.09,.04,M.wh,V2,1.07,3.78+Math.sin(i*1.047)*.16,.55+Math.cos(i*1.047)*.16,'x',10);cyl(.1,.07,M.y,V2,1.07,3.78,.55,'x',12); // Gänseblümchen am Dach
  beide(H,'WEIDEFRAU',1.5,.28,-1.55,2.36,1.14,'#1f4d22');rlLicht(V2,H,3.5,1,-3.62)},
'kommazu-wa'(n,c){const H=n(rlHw),V2=n(rlVw),s=AN.grau;ext([[-3.7,0],[-.4,0],[-.4,1.35],[-1.5,1.3],[-3.45,.95],[-3.7,.6]],2.3,c,H,0,1.4,0,.1);ext([[-3.82,0],[-3.2,0],[-3.2,.55],[-3.7,.55]],2.42,s,H,0,1.25,0,.05);rlKoti(H,s,-1.75);for(const z of [-1.17,1.17]){box(1.2,.5,.04,s,H,-2.3,1.95,z);lamellen(H,-2.3,1.78,z*1.02,4,1.1,.12)}auspuff(H,-1,2.7,.55,.6,M.ch);
  rlKoti(V2,s,1.75);rlTritt(V2);kabine(V2,c,.1,1.5,0,1.95,2.15,1.8,{schraeg:.35,sockel:.2,holm:s,dach:s});cyl(.11,.2,beacon.material,V2,-.5,3.85,0,'y');for(const z of [-1.1,1.1])spiegel(V2,.95,3,z);
  for(const z of [-1.18,1.18]){cyl(.13,.03,s,H,-.75,2.45,z);ext([[-.02,.05],[.12,-.02],[-.02,-.32],[-.08,-.3]],.03,s,H,-.75,2.4,z,.004)} // Semikolon auf der Haube
  for(const z of [-1.18,1.18])cyl(.13,.03,s,H,-.75,2.7-.02,z);beide(H,'KOMMAZU',1.25,.28,-1.75,2.46,1.165,'#1f1a15');rlLicht(V2,H,3.5,1,-3.83)},
'wolwo-l'(n,c){const H=n(rlHw),V2=n(rlVw),s=AN.grau;ext([[-3.55,0],[-.4,0],[-.4,1.25],[-2.7,1.2],[-3.35,.95],[-3.6,.4]],2.3,c,H,0,1.4,0,.16);ext([[-3.1,0],[-.5,0],[-.6,.2],[-2.8,.16]],2,s,H,0,2.62,0,.04);box(.3,.7,2.45,s,H,-3.62,1.45,0);rlKoti(H,s,-1.75);for(const z of [-1.2,1.2])for(let i=0;i<3;i++)box(.5,.3,.03,s,H,-1.1-i*.62,1.98,z);auspuff(H,-1.2,2.75,-.6,.55);gelaender(H,-2.6,-.7,2.75,1.05);
  rlKoti(V2,c,1.75);rlTritt(V2);kabine(V2,c,.1,1.5,0,1.9,2.2,1.8,{schraeg:.12,sockel:.16,holm:s,dach:c});box(1.4,.14,1.4,s,V2,0,3.86,0);cyl(.11,.2,beacon.material,V2,-.4,4.03,0,'y');for(const z of [-1.1,1.1])spiegel(V2,1,3,z);
  for(const q of [-1,1]){const o=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),AN.horn);o.scale.set(.5,.55,1.5);o.position.set(.75,3.95,q*.95);o.rotation.x=q*.35;V2.add(o)} // Elchkuh: Ohren, kein Geweih
  box(.06,.2,1.3,s,V2,1.08,3.72,0);beide(H,'WOLWO',1.2,.32,-2.2,2.42,1.17,'#1f1a15');rlLicht(V2,H,3.55,1.02,-3.78)},
'katz-966'(n,c){const H=n(rlHw),V2=n(rlVw),s=AN.schwarz;box(2.9,.85,2.3,c,H,-1.85,1.85,0);ext([[-3.3,0],[-.4,0],[-.4,.5],[-3.1,.4]],2.1,s,H,0,2.28,0,.05);box(.55,1.5,2.5,s,H,-3.45,1.85,0);for(let i=0;i<6;i++)box(.05,.06,1.9,M.st,H,-3.74,1.4+i*.17,0);rlKoti(H,s,-1.75);for(const z of [-1.17,1.17])lamellen(H,-2.5,1.6,z,4,.9);auspuff(H,-1.3,2.7,.5,.9,M.ch,.1);cyl(.16,.5,s,H,-1.3,2.95,-.5,'y');
  stab(H,[-3.7,2.4,.2],[-4.2,2.9,.35],.07,s);stab(H,[-4.2,2.9,.35],[-4.15,3.6,.2],.065,s);stab(H,[-4.15,3.6,.2],[-3.9,3.95,.1],.055,M.wh); // Katerschwanz
  rlKoti(V2,s,1.75);rlTritt(V2);kabine(V2,c,.05,1.5,0,2,2.2,1.85,{schraeg:.2,sockel:.22,holm:s,dach:c});ohren(V2,c,.1,3.8,0,.3);cyl(.11,.2,beacon.material,V2,-.65,3.9,0,'y');for(const z of [-1.1,1.1])spiegel(V2,1,3,z);
  beide(H,'KATZ',1.1,.42,-.95,1.95,1.165,'#1f1a15');schrift(H,'966',.8,.32,-3.79,2.38,0,-Math.PI/2,'#ffc414');rlLicht(V2,H,3.55,1,-3.75)},
'liebfrau-l'(n,c){const H=n(rlHw),V2=n(rlVw),s=AN.grau;box(2.2,1.35,2.35,c,H,-1.5,2.1,0);heck(H,c,-2.5,1.35,1.2,1.5,1.05);heck(H,M.y,-2.5,1.2,1.23,.26,1.05);heck(H,s,-2.5,2.85,1.05,.12,1.05);box(2,.12,2.1,s,H,-1.5,2.82,0);rlKoti(H,s,-1.75);for(const z of [-1.19,1.19]){box(1.1,.55,.04,s,H,-1.9,1.8,z);lamellen(H,-1.9,1.62,z*1.02,4,1,.12)}for(const z of [-.55,.55])auspuff(H,-1,2.85,z,.6,M.ch,.09);for(const z of [-1.05,1.05])gelaender(H,-2.5,-.5,2.88,z);
  rlKoti(V2,c,1.75);rlTritt(V2);kabine(V2,c,.1,1.5,0,1.95,2.35,1.9,{schraeg:.05,sockel:.14,holm:s,dach:s});box(1.6,.12,1.6,c,V2,0,3.98,0);cyl(.11,.2,beacon.material,V2,-.5,4.14,0,'y');for(const z of [-1.15,1.15])spiegel(V2,1.05,3.1,z);
  for(const z of [-.5,0,.5]){cyl(.12,.14,AN.rot,V2,1,4.11,z,'y',10);for(let i=0;i<5;i++)cyl(.055,.03,M.wh,V2,1+Math.cos(i*1.257)*.09,4.27,z+Math.sin(i*1.257)*.09,'y',8);cyl(.045,.05,M.y,V2,1,4.28,z,'y',8)} // Omas Blumentöpfe
  beide(H,'LIEBFRAU',1.7,.34,-1.35,2.48,1.19,'#1f1a15');rlLicht(V2,H,3.6,1.05,-3.76)}};
/* Bausteine vom Radlader: Kotflügel, Aufstieg, Lampen */
function rlKoti(p,c,x){for(const z of [-1.3,1.3])ext([[-.98,-.28],[-.86,-.3],[-.62,.02],[.62,.02],[.86,-.3],[.98,-.28],[.72,.14],[-.72,.14]],1.05,c,p,x,1.98,z,.02)}
function rlTritt(p){for(const z of [-1.15,1.15])for(let i=0;i<4;i++)box(.36,.05,.24,M.st,p,-.1,.6+i*.3,z);for(const z of [-1.02,1.02])cyl(.025,1.3,M.ch,p,-.35,1.75,z,'y',8)}
function rlLicht(v,hh,y,x,xh){for(const z of [-.7,.7]){box(.1,.2,.3,M.dk,v,x-.02,y,z);box(.05,.14,.22,rl.lv,v,x+.04,y,z)}for(const z of [-.95,.95]){box(.1,.24,.32,M.dk,v,2.6,1.55,z);box(.05,.18,.26,rl.lv,v,2.65,1.55,z);box(.05,.14,.24,rl.lh,hh,xh,2.15,z)}}


/* Welche Teile gehoeren zur Serie (werden ausgeblendet) und welche werden nur umlackiert */
const BASIS=V.map(v=>({bog:v.bog||0,wuehl:v.wuehl,steig:v.steig||0,rad:v.rad}));
const SERIENTEILE=[[bm.children[1],serienSchild[0],...up.children.filter(o=>o!==boom&&o!==beacon)],dz.root.children.filter(o=>o!==arm&&!dz.lauf.includes(o)),bb.children.filter(o=>o!==rider&&!wheels.includes(o)),
  [...kp.root.children.filter((o,i)=>i&&o!==bed&&!kp.wh.includes(o)),...bed.children.filter(o=>o!==kp.fill)],wz.root.children.slice(6),[serienSchild[1]],[...rlHw.children.filter((o,i)=>i!==2&&!rl.wh.includes(o)),...rlVw.children.filter((o,i)=>i!==2&&o!==rlLa&&!rl.wh.includes(o))]];
const KOLBEN=V.map(v=>scene.children.filter(o=>{let w=o.von;if(!w)return false;while(w.parent&&w.parent!==scene)w=w.parent;return w===v.root}));
const LACK=V.map((v,i)=>{const l=[];v.root.traverse(o=>{if(o.isMesh&&o.material===(i===2?M.bl:M.y))l.push(o)});return l.concat(KOLBEN[i].filter(o=>o.material===M.y))});
const kpRad=kp.wh.slice(),gebaut={};
/* Lackieren beim Händler. S.lack={Kürzel oder s0 bis s6 für die Serie: Nummer}. 0 ist ab Werk, neue Farben nur hinten anhängen */
const LACKE=[null,0xd8291b,0xff7a00,0xffc414,0x7ac142,0x146b45,0x27b5c4,0x1f5fc2,0x7a3fc0,0xe85a9c,0xf1eee6,0x8d949b,0x3a3f45,0xd9a520,0x1c2070,0xe4e9ee,0xd23a12,0x6fe01a,0xffc132],LACK_PREIS=400;
const lackKey=(i,m)=>m.id||'s'+i,lackNr=(i,m)=>{const n=S.lack&&S.lack[lackKey(i,m)];return LACKE[n]?n:S.firma&&S.firma.lack&&LACKE[S.firma.farbe]?S.firma.farbe:0},lackGeht=(i,m)=>i!==2||!!m.id;
const lackLies=o=>{const n={};if(o&&typeof o==='object')for(const k in o)if(/^[a-z0-9-]{1,20}$/.test(k)&&Number.isInteger(o[k])&&LACKE[o[k]])n[k]=o[k];return n},SERIENLACK=[];
function lackAn(i,m,j=lackNr(i,m)){if(!m.id){if(j&&!SERIENLACK[i])SERIENLACK[i]=mat(LACKE[j],{roughness:.4,lack:true});m.mat=j&&lackGeht(i,m)?SERIENLACK[i]:null}if(!m.mat)return;m.mat.color.setHex(LACKE[j]||m.lack);const x=PASS_LACK[j]?.[1]||(j===13?{metalness:.6,roughness:.3}:!j&&m.glanz?PASS_LACK[18][1]:{metalness:.05,roughness:.4});m.mat.metalness=x.metalness;m.mat.roughness=x.roughness;m.mat.emissive.setHex(x.emissive||0);
  for(const g of m.id?gebaut[m.id]:[])g.traverse(o=>{if(!o.schild||!!o.rand===!!j)return;o.rand=!!j;o.malen(j)})}
function zeig(i,m){ // nur das Aussehen
  if(m.id&&!gebaut[m.id]){const l=gebaut[m.id]=[];m.mat=mat(m.lack,{roughness:.4,lack:true});if(m.trikot)m.stoff=mat(m.trikot);(BAU[m.id]||(()=>0))(p=>{const g=new THREE.Group();p.add(g);l.push(g);return g},m.mat,m);l.forEach(shade);l.forEach(kanten)}
  lackAn(i,m);
  for(const q of MODELLE[i])if(gebaut[q.id])for(const g of gebaut[q.id])g.visible=q===m;
  for(const o of SERIENTEILE[i])o.visible=!m.id;const c=i===2?m.stoff||M.bl:m.mat||M.y;for(const o of LACK[i])o.material=c;
  if(typeof artAn==='function')artAn(i,m);
  schilderRaus(V[i].root);const tn=typeof tunAn==='function';if(tn)tunWeg(V[i].root);if(typeof luefterAn==='function')luefterAn(i,m);if(typeof firmaKleben==='function')firmaKleben(i,m);if(tn)tunAn(i,m);V[i].root.scale.setScalar(m.g);for(const o of KOLBEN[i])o.scale.x=o.scale.z=m.g;
  if(i===2)for(const w of wheels)w.scale.z=m.id==='harald'?2.4:1;
  if(i===3){const q=m.id==='elch'?1.09:1;for(const w of kpRad){w.scale.set(q,q,q>1?1.25:1);w.position.y=.7*q}for(const w of kpRad)w.visible=!m.boden;kp.wh=m.boden?m.achse:m.achse?kpRad.concat(m.achse):kpRad}
  if(i===4)drums[1].visible=m.id!=='bommel'}
/* Ein Fahrzeug liegt gebuendelt in der Szene. Zum Umbauen kommt es kurz in Einzelteile */
const BUND=[],roh=i=>{if(BUND[i])entbuendeln(BUND[i]);BUND[i]=null},bak=i=>{roh(i);BUND[i]=buendeln(V[i].root);if(cab&&i===cur)innenZeigen(true)};
function nimm(i,id,netz){const m=MODELLE[i].find(q=>q.id===id&&(netz||hat(q)))||MODELLE[i][0],v=V[i],b=BASIS[i];S.wahl[i]=m.id;v.m=m;v.g=m.g;v.rad=b.rad*m.g;v.bog=b.bog*m.bog;v.wuehl=b.wuehl*m.bog;v.steig=b.steig+m.steig;
  if(i===3){v.cap=m.cap;v.load=Math.min(v.load,v.cap)}roh(i);zeig(i,m);bak(i);return m}
