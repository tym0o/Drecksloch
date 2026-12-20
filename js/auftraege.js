/* ---------- Aufträge: Karriere und Knallhart, nebenher zu den Zielen ----------
   Gespeichert: W.auf={id:Sterne} (feste Aufträge), W.jetzt={id,stand,t,x,z,solh,base,paid,gut}, W.autoN (Zähler für zufällige), S.ruf.
   Feste Aufträge haben eine `id`, die sich nie ändert. Orte sind nur Markierungen, das Gelände ändert sich dadurch nicht.
   Sterne: 1 geschafft, 2 sauber gemacht, 3 unter der Wunschzeit. Kein Scheitern, kein Zeitdruck. Im Mehrspieler rechnet der Gastgeber. */
const AUF=[ // je Welt: [id, Art, Auftraggeber, Titel, Menge, Extra, {lohn, ort}]. Menge: Kantenlänge m, Länge m, m³, Anzahl, Prozent oder Sekunden. Extra: Tiefe oder Höhe m, Material, Erzsorte oder Gewässer aus SEEN. Die alten Aufträge (w1 bis b6) gab es auf den kleinen Karten, ihre Nummern nicht neu vergeben
 [['wa1','planieren','Oma Hilde','Bauplatz fürs Gartenhaus planieren',12],['wa2','erz','Töpferei Scherbe','Ton für tausend Blumentöpfe',8,13,{lohn:1500}],['wa3','aushub','Angler Ede','Teich ausheben',10,1.5],['wa4','zuschuetten','Bauer Kuhn','Den Krötentümpel zuschütten',90,'tuempel',{lohn:4000}],['wa5','strasse','Bauer Kuhn','Feldweg bis zum Bach',90,0,{lohn:5000}],['wa6','sprengen','Windkraft Wiese','Felsen vom Weg zum Windrad sprengen',4,0,{lohn:5000}],
  ['wa7','leeren','Müller Korn','Den Mühlteich leerpumpen',90,'muehl',{lohn:9000}],['wa8','wall','Deichverband','Hochwasserdamm am Bach aufschütten',26,2.5,{lohn:12000,ort:[-30,146]}],['wa9','aushub','Schwimmverein','Freibad ausheben',20,3,{lohn:18000,ort:[-28,44]}],['wa10','freilegen','Museum','Den T-Rex komplett ausgraben',96,0,{lohn:15000}]],
 [['sa1','strasse','Straßenmeisterei','Schotterpiste durch das erste Moor',40,0,{lohn:3000}],['sa2','erz','Gärtnerei Grün','Torf für die Gewächshäuser',14,7,{lohn:2500}],['sa3','bergen','Post','Postauto aus dem Sumpf ziehen',1],['sa4','zuschuetten','Gemeinde','Den Altarm zuschütten',90,'altarm',{lohn:7000}],['sa5','planieren','Flugplatz','Landeplatz auf der Moorinsel planieren',26,0,{lohn:11000,ort:[-20,212]}],['sa6','leeren','Moorbauern','Den Moorsee trockenlegen',90,'moor',{lohn:16000}],
  ['sa7','strasse','Straßenmeisterei','Piste quer durchs ganze Moor',200,0,{lohn:22000}],['sa8','erz','Schmuck Schulze','Bernstein für hundert Ketten',6,8,{lohn:20000}],['sa9','wall','Hafenmeister','Deich gegen das große Moor aufschütten',34,2.5,{lohn:20000,ort:[20,122]}],['sa10','freilegen','Reederei Anker','Den Raddampfer aus dem Schlamm holen',96,0,{lohn:25000}]],
 [['ta1','aushub','Baufirma Sand','Baugrube in der Wüste',12,2,{ort:[-24,52]}],['ta2','erz','Streudienst Nord','Salz für den Winter',15,9,{lohn:3500}],['ta3','liefern','Pyramidenbau','Sand für die Pyramide',160,'sand',{lohn:10000}],['ta4','oel','Ölfirma Schmierig','Zwei Ölquellen anbohren',2,0,{lohn:10000}],['ta5','strasse','Karawane GmbH','Piste vom Bauhof bis zur Schlucht',140,0,{lohn:18000}],['ta6','sprengen','Bergwacht','Weg auf den Tafelberg frei sprengen',5,0,{lohn:10000}],
  ['ta7','wall','Straßenbau Wüste','Rampe in der Schlucht aufschütten',24,6,{lohn:26000,ort:[4,156]}],['ta8','leeren','Schatzsucher','Die Oase leerpumpen',90,'oase',{lohn:14000}],['ta9','erz','Sultan Sabbel','Türkis für den Palast',8,10,{lohn:32000}],['ta10','freilegen','Professor Staub','Den Tempel komplett freilegen',96,0,{lohn:40000}]],
 [],
 [['pa1','raeumen','Straßenwacht','Die Passstraße frei räumen',400,0,{lohn:4000}],['pa2','planieren','Gemeinde','Parkplatz planieren',16],['pa3','bergen','Bergrettung','Laster aus der Wehe ziehen',1],['pa4','lawine','Lawinendienst','Das Schneebrett über der Straße absprengen',70,0,{lohn:9000}],['pa5','planieren','Skiclub','Skiarena an der Berghütte planieren',28,0,{lohn:15000,ort:[-6,200]}],['pa6','raeumen','Straßenwacht','Großer Räumdienst',1500,0,{lohn:12000}],
  ['pa7','strasse','Straßenwacht','Straße über den ganzen Pass',220,0,{lohn:30000}],['pa8','erz','Uhrmacher Tick','Silber aus der Nordwand',10,4,{lohn:22000}],['pa9','gipfel','Gipfelbuch e. V.','Mit der Raupe auf den Zuckerhut',42,1,{lohn:22000}],['pa10','erz','Kronleuchter AG','Bergkristall für den Ballsaal',6,11,{lohn:42000}],['pa11','freilegen','Museum','Das Mammut komplett ausgraben',96,0,{lohn:35000}]],
 [['fa1','holz','Sägewerk','Stämme fürs Sägewerk',20,0,{lohn:3000}],['fa2','planieren','Sägewerk','Holzplatz planieren',16],['fa3','strasse','Förster','Schneise mit Weg bis zum Fluss',60,0,{lohn:6000}],['fa4','aushub','Feuerwehr','Löschteich ausheben',16,2.5,{lohn:12000}],['fa5','fluten','Feuerwehr','Das Löschbecken aus dem Fluss fluten',70,'becken',{lohn:15000}],['fa6','leeren','Fischer Karl','Den Karpfenteich ablassen',90,'weiher',{lohn:11000}],
  ['fa7','holz','Sägewerk','Ein ganzer Zug voll Stämme',80,0,{lohn:16000}],['fa8','wall','Biberschutz','Staudamm am Fluss aufschütten',30,3,{lohn:20000,ort:[40,136]}],['fa9','erz','Münzanstalt','Silber vom Eulenhügel',10,4,{lohn:26000}],['fa10','strasse','Förster','Waldstraße vom Bauhof bis zum Forsthaus',210,0,{lohn:32000}],['fa11','freilegen','Eisenbahnfreunde','Die Dampflok komplett ausgraben',96,0,{lohn:36000}]],
 [['ba1','sprengen','Steinbruch AG','Felsen auf dem Weg zum Marmorberg sprengen',5,0,{lohn:8000}],['ba2','liefern','Schotterplatz','Schotter zum Schotterplatz',80,''],['ba3','stunt','Crossclub','Mit dem Bike vom Berg springen',2],['ba4','erz','Bildhauer Meißel','Marmor für ein Denkmal',15,12,{lohn:12000}],['ba5','leeren','Steinbruch AG','Den Grubensee leerpumpen',92,'grube',{lohn:14000}],['ba6','aushub','Steinbruch AG','Neuen Tagebau aufmachen',20,4,{lohn:26000,ort:[-30,150]}],
  ['ba7','wall','Hafen','Kaimauer am Fluss aufschütten',32,3,{lohn:22000,ort:[40,196]}],['ba8','strasse','Steinbruch AG','Serpentine hoch ins Dorf',90,0,{lohn:28000}],['ba9','erz','Dombauhütte','Marmor für den ganzen Dom',45,12,{lohn:38000}],['ba10','gipfel','Gipfelbuch e. V.','Mit der Raupe auf den Marmorberg',32,1,{lohn:18000}],['ba11','freilegen','Geheimdienst','Das Ufo ausgraben, aber leise',96,0,{lohn:50000}]],
 [['e1','planieren','Bergwerk AG','Platz für den Förderturm planieren',20,0,{lohn:5000,ort:[-34,44]}],['e2','erz','Kohlenhandel Ruß','Kohle für den Winter',12,1,{lohn:4000}],['e3','zuschuetten','Gemeinde Talheim','Den Mückentümpel zuschütten',90,'tuempel',{lohn:8000}],
  ['e4','leeren','Denkmalamt','Den Talsee leerpumpen',90,'tal',{lohn:15000}],['e5','sprengen','Bergwacht','Felsen von den Bergwegen sprengen',6,0,{lohn:10000}],['e6','wall','Hochwasserschutz','Schutzdamm vor der Klamm aufschütten',24,2.5,{lohn:14000,ort:[56,112]}],
  ['e7','strasse','Bergwacht','Straße vom Bauhof bis zur Klamm',140,0,{lohn:18000}],['e8','erz','Stahlwerk','Eisen fürs Stahlwerk',25,3,{lohn:20000}],['e9','gipfel','Gipfelbuch e. V.','Rampe bauen und mit der Raupe auf den Eisenspitz',48,1,{lohn:20000}],
  ['e10','fluten','Wasserkraft Süd','Bergsee durchstechen und das Speicherbecken fluten',35,'becken',{lohn:30000}],['e11','aushub','Wasserkraft Süd','Grube fürs Turbinenhaus',20,4,{lohn:28000,ort:[-30,120]}],['e12','leeren','Schatzsucher','Den Bergsee ganz trockenlegen',92,'berg',{lohn:35000}],
  ['e13','erz','Juwelier Klunker','Smaragde für die Krone',5,6,{lohn:60000}]]];
const AUFART={liefern:'Liefern',planieren:'Planieren',aushub:'Aushub',strasse:'Straße',bergen:'Bergen',stunt:'Stunt',holz:'Holz',erz:'Erz verkaufen',leeren:'See leeren',fluten:'Fluten',zuschuetten:'Zuschütten',wall:'Damm',sprengen:'Sprengen',gipfel:'Gipfelfahrt',freilegen:'Ausgrabung',raeumen:'Schnee räumen',lawine:'Lawine',oel:'Ölbohrung'};
const WALL_B=5,aufWo=a=>a.tp==='leeren'||a.tp==='fluten'||a.tp==='zuschuetten'?SEEN[a.extra]:a.tp==='gipfel'?GIPFEL:a.tp==='freilegen'?GRAB:a.tp==='lawine'?LAWINE:a.tp==='erz'?ANKAUF:null; // Breite vom Damm, feste Orte
const aufInfo=(id,w)=>{ // Auftrag zu einer id
  for(let m=0;m<AUF.length;m++){const a=AUF[m].findIndex(q=>q[0]===id);if(a>=0){const q=AUF[m][a];return{id,tp:q[1],giver:q[2],titel:q[3],menge:q[4],extra:q[5],lohn:q[6]?.lohn,ort:q[6]?.ort,idx:a,fest:true}}}
  const n=+id.slice(1)||0,tps=['liefern','planieren','strasse'],tp=tps[Math.floor(hash(n,1.3)*3)],f=1.2+(w||map)*.15,r=hash(n,2.7);
  if(tp==='liefern')return{id,tp,giver:'Baustelle',titel:'Sand liefern',menge:Math.round((20+r*40)*f/5)*5,extra:'sand',idx:2,fest:false};
  if(tp==='planieren')return{id,tp,giver:'Bauamt',titel:'Platz planieren',menge:Math.round(10+r*6),idx:2,fest:false};
  return{id,tp,giver:'Straßenbau',titel:'Straße bauen',menge:Math.round((30+r*30)*f/5)*5,idx:2,fest:false}};
const aufTiefe=a=>a.extra||2;
const aufZiel=a=>a.tp==='planieren'?100:a.tp==='aushub'?a.menge*a.menge*aufTiefe(a)*.8:a.tp==='wall'?a.menge*WALL_B*a.extra*.7:a.menge; // planieren in Prozent
const aufLohn=a=>a.lohn?Math.round(a.lohn*.014)*100:Math.round(4.2*{liefern:a.menge*45,planieren:a.menge*a.menge*4,aushub:a.menge*a.menge*aufTiefe(a)*.8*25,strasse:200+a.menge*12,bergen:500*a.menge,stunt:400,holz:200+a.menge*60}[a.tp]/5)*5;
const aufSterne=a=>Math.min(3,1+Math.floor(aufLohn(a)/700));
const aufWunsch=a=>({liefern:a.menge*7+120,planieren:420,aushub:a.menge*a.menge*aufTiefe(a)+150,strasse:a.menge*8+200,bergen:420,stunt:300,holz:a.menge*30+200,erz:a.menge*60+600,leeren:1500,fluten:1200,zuschuetten:1200,wall:aufZiel(a)*6+300,sprengen:a.menge*90+300,gipfel:1500,freilegen:2400,raeumen:a.menge*1.2+200,lawine:600,oel:a.menge*400+300})[a.tp];
const aufEinheit=a=>({liefern:' m³',planieren:' %',aushub:' m³',strasse:' m',bergen:'',stunt:' s',holz:'',erz:' m³',leeren:' %',fluten:' %',zuschuetten:' %',wall:' m³',sprengen:' Felsen',gipfel:' m',freilegen:' %',raeumen:' m²',lawine:' %',oel:' Quellen'})[a.tp];
const aufZahl=n=>(Math.round(n*10)/10).toLocaleString('de-DE');
const aufStrahl=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,90,16,1,true),new THREE.MeshBasicMaterial({color:0x7fd4ff,transparent:true,opacity:.22,depthWrite:false,fog:false,side:THREE.DoubleSide}));aufStrahl.visible=false;scene.add(aufStrahl);
let aufT=0,aufM=0,aufMap=-1;
const aufAn=()=>!frei()&&!NET.gast;
/* Trockenen, ebenen Platz in der Nähe eines Wunschortes suchen */
function aufOrt(id,a){const w=a.ort?{x:a.ort[0],z:a.ort[1]}:aufWo(a);if(w)return[w.x,w.z,w.lv!==undefined?w.lv:+hAt(w.x,w.z).toFixed(2)];const n=[...id].reduce((s,c)=>s+c.charCodeAt(0),0);let x0=(hash(n,5.1)*2-1)*45,z0=YARD+30+hash(n,9.3)*(Z1-YARD-90);
  for(let r=0;r<80;r+=5)for(let q=0;q<8;q++){const x=clamp(x0+Math.cos(q*.785)*r,-H+16,H-16),z=clamp(z0+Math.sin(q*.785)*r,YARD+12,Z1-16),k=cell(x,z);if(k<0||bio[k]===1||bio[k]===5||bio[k]>5)continue;const y=hAt(x,z);
    if(y<wl0At(x,z)+.5||Math.abs(hAt(x+3,z)-hAt(x-3,z))>1.6||Math.abs(hAt(x,z+3)-hAt(x,z-3))>1.6)continue;return[+x.toFixed(1),+z.toFixed(1),+y.toFixed(2)]}
  return[0,YARD+40,hAt(0,YARD+40)]}
function aufAnnehmen(id){const a=aufInfo(id,map);if(!aufAn())return;const [x,z,y]=aufOrt(id,a);
  const base=a.tp==='strasse'?(W.trassen||[]).reduce((s,t)=>s+(t.bez||0),0):a.tp==='bergen'?(W.zug||0):a.tp==='holz'?(W.holz||0):a.tp==='erz'?erzListe()[a.extra]:a.tp==='sprengen'?feWeg().length:a.tp==='raeumen'?(W.feg||0):a.tp==='oel'?oelZahl():0;
  W.jetzt={id,stand:0,t:0,x,z,solh:y,base,paid:0,gut:0};aufMalen();aufHud(true);toast('Auftrag angenommen: '+a.titel,2.2);beep([520,700,880],.06);changed=true}
function aufAbbrechen(){W.jetzt=null;aufStrahl.visible=false;aufMalen();aufHud(true);changed=true}
/* Messen, einmal pro Sekunde (Liefern kommt aus den Klumpen) */
function aufMessen(a,j){const k0=cell(j.x,j.z);
  if(a.tp==='planieren'||a.tp==='aushub'){const n=a.menge/2;let ok=0,all=0,vol=0;for(let dx=-n;dx<=n;dx+=C)for(let dz=-n;dz<=n;dz+=C){const k=cell(j.x+dx,j.z+dz);if(k<0)continue;all++;const d=h[k]-j.solh;if(Math.abs(d)<.15)ok++;vol+=clamp(-d,0,aufTiefe(a))*C*C}
    if(a.tp==='planieren'){j.stand=all?ok/all*100:0;j.gut=j.stand>=95?1:0}else{j.stand=vol;j.gut=vol>=aufZiel(a)*1.15?1:0}}
  else if(a.tp==='strasse'){j.stand=(W.trassen||[]).reduce((s,t)=>s+(t.bez||0),0)-j.base;let b=0;if(typeof trVis!=='undefined')for(const [,v] of trVis)b=Math.max(b,v.score||0);j.gut=b>=.9?1:0}
  else if(a.tp==='bergen')j.stand=(W.zug||0)-j.base;
  else if(a.tp==='holz')j.stand=(W.holz||0)-j.base;
  else if(a.tp==='erz')j.stand=erzListe()[a.extra]-j.base;
  else if(a.tp==='sprengen')j.stand=feWeg().length-j.base;
  else if(a.tp==='raeumen'){if((W.feg||0)<j.base)j.base=(W.feg||0)-j.stand;j.stand=(W.feg||0)-j.base}
  else if(a.tp==='oel')j.stand=a.fest?oelZahl():0;
  else if(a.tp==='freilegen')j.stand=grabFrei();
  else if(a.tp==='lawine')j.stand=lawineAb();
  else if(a.tp==='leeren')j.stand=clamp(100-seeMessen(a.extra)/SEEN[a.extra].v0*100,0,100);
  else if(a.tp==='fluten')j.stand=clamp(seeMessen(a.extra)/SEEN[a.extra].platz*100,0,100);
  else if(a.tp==='zuschuetten')j.stand=seeMessen(a.extra,true);
  else if(a.tp==='gipfel')j.stand=Math.max(0,V[a.extra].y);
  else if(a.tp==='wall'){let vol=0;for(let dx=-a.menge/2;dx<=a.menge/2;dx+=C)for(let dz=-WALL_B/2;dz<=WALL_B/2;dz+=C){const k=cell(j.x+dx,j.z+dz);if(k>=0)vol+=clamp(h[k]-h0[k],0,a.extra)*C*C}j.stand=vol;j.gut=vol>=aufZiel(a)*1.15?1:0}
  else if(a.tp==='stunt'){j.stand=Math.max(j.stand,bi.air||0);j.gut=j.stand>=a.menge*1.3?1:0}}
function aufFertig(a,j){const ziel=aufZiel(a),lohn=aufLohn(a);let st=1+(j.gut?1:0)+(j.t<=aufWunsch(a)?1:0);
  const rest=Math.max(0,lohn-j.paid)+st*50;earn(rest,a.titel+' geschafft! '+'★'.repeat(st)+'☆'.repeat(3-st));
  if(a.fest){const alt=W.auf[a.id]||0;if(st>alt){W.auf[a.id]=st;if(!hart()||st>=2)S.ruf=(S.ruf||0)+st-alt}}else{W.autoN=(W.autoN||0)+1;if(!hart()||st>=2)S.ruf=(S.ruf||0)+1}
  beep([523,659,784,1047],.1);W.jetzt=null;aufStrahl.visible=false;changed=true;save();aufMalen();aufHud(true)}
/* Klumpen, die im Zielfeld landen (aus partikel.js) */
function aufKlumpen(p){const j=W.jetzt;if(!j||NET.gast||frei())return false;const a=aufInfo(j.id,map);if(a.tp!=='liefern'||Math.hypot(p.x-j.x,p.z-j.z)>4.5)return false;
  if(a.extra==='sand'&&p.q<.5||a.extra==='schotter'&&p.g<.5)return false;j.stand+=p.v;return true}
function auftrag(dt){if(!Array.isArray(W.trassen))W.trassen=[];if(!W.auf)W.auf={};if(W.jetzt===undefined)W.jetzt=null;
  if(aufMap!==map){aufMap=map;if(!W.jetzt)aufStrahl.visible=false}
  const j=W.jetzt;if(!j||!aufAn()){aufStrahl.visible=false;if(!aufAn())aufHud(false);else if((aufT-=dt)<0){aufT=.3;aufHud(false)}return}
  const a=aufInfo(j.id,map);if(playing&&!paused)j.t+=dt;
  aufStrahl.visible=playing&&a.tp!=='bergen'&&a.tp!=='stunt'&&!['holz','sprengen','raeumen','oel'].includes(a.tp);aufStrahl.position.set(j.x,j.solh+45,j.z);
  if((aufM-=dt)<0){aufM=1;if(playing&&!paused)aufMessen(a,j)}
  const ziel=aufZiel(a),f=clamp(j.stand/ziel,0,1),lohn=aufLohn(a);if(f*.7*lohn>j.paid+1){const d=f*.7*lohn-j.paid;j.paid+=d;earn(d,null);changed=true}
  if(j.stand>=ziel&&playing&&!paused)return aufFertig(a,j);
  if((aufT-=dt)<0){aufT=.3;aufHud(false)}}
function aufHud(force){const el=$('auftrag');if(!el)return;const j=W.jetzt;let t='';if(j&&aufAn()){const a=aufInfo(j.id,map),ziel=aufZiel(a);t=a.titel+': '+aufZahl(Math.min(j.stand,aufEinheit(a)===' %'?100:1e9))+' von '+aufZahl(ziel)+aufEinheit(a)}
  if(force||el.textContent!==t){el.textContent=t;el.hidden=!t}}
function aufMalen(){const box=$('aufListe');if(!box)return;
  if(frei()){box.innerHTML='<div class="row"><span><b>Keine Aufträge in der Sandbox</b><small>Hier baust du, wie du willst. Aufträge gibt es in Karriere und Knallhart.</small></span></div>';return}
  if(!W.auf)W.auf={};const j=W.jetzt,ruf=S.ruf||0;let h=`<div class="row"><span><b>Ruf: ${ruf}</b><small>Sterne geben Ruf. ${hart()?'Knallhart zählt Ruf erst ab zwei Sterne.':''} Mehr Ruf schaltet die nächsten Aufträge frei.</small></span></div>`;
  if(j){const a=aufInfo(j.id,map);h+=`<div class="row"><span><b>Läuft: ${a.titel}</b><small>${a.giver}: ${aufZahl(Math.min(j.stand,1e9))} von ${aufZahl(aufZiel(a))}${aufEinheit(a)}, ${Math.round(j.t/60)} min</small></span><button data-aa="stop">Abbrechen</button></div>`}
  const fest=(AUF[map]||[]).filter(q=>!W.auf[q[0]]&&q[0]!==j?.id),karten=fest.slice(0,3).map(q=>aufInfo(q[0],map));let n=W.autoN||0;karten.push(...fest.slice(3,6).map(q=>aufInfo(q[0],map)));while(karten.length<3){karten.push(aufInfo('z'+n,map));n++}
  for(const a of karten){const need=a.fest?a.idx:Math.min(4,1+map),sperr=ruf<need,ster='★'.repeat(aufSterne(a))+'☆'.repeat(3-aufSterne(a));
    h+=`<div class="row"><span><b>${a.titel}</b><small>${AUFART[a.tp]} für ${a.giver}. ${aufZahl(aufZiel(a))}${aufEinheit(a)}${a.tp==='planieren'?'. Platz '+a.menge+' mal '+a.menge+' m':a.tp==='aushub'?', '+aufTiefe(a)+' m tief':a.tp==='wall'?'. Damm '+a.menge+' mal '+WALL_B+' m, '+aufZahl(a.extra)+' m hoch':a.tp==='erz'?' '+ERZ[a.extra].name:a.tp==='gipfel'?' Höhe':a.tp==='strasse'?'. Zählt ab 80 % Trasse mit Schotter oder Teer':''}. Lohn ${eur(aufLohn(a))} · Schwierigkeit ${ster} · Wunschzeit ${Math.round(aufWunsch(a)/60)} min</small></span><button data-aa="${a.id}" ${sperr||j?'disabled':''}>${sperr?'Ruf '+need:'Annehmen'}</button></div>`}
  const fertig=Object.keys(W.auf).length;if(fertig)h+=`<div class="row"><span><b>Geschafft</b><small>${fertig} feste Aufträge in dieser Welt</small></span></div>`;box.innerHTML=h}
if($('aufListe'))$('aufListe').onclick=e=>{const b=e.target.closest('[data-aa]');if(!b||b.disabled)return;if(b.dataset.aa==='stop')aufAbbrechen();else aufAnnehmen(b.dataset.aa)};
document.querySelector('[data-tab=auf]')?.addEventListener('click',aufMalen);
