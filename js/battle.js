/* ---------- Bagger-Battle: eigener Arcade-Modus mit Waffen, Gegnerwellen, Bossen und Ausbau ----------
   Hier stehen Regeln und Ablauf. Aussehen: battlebau.js (wird vorher geladen), Anzeige, Menü und Musik: battlehud.js.
   Läuft auf eigener Karte, ändert kein Gelände und nicht den Spielstand der Baustelle. Gespeichert wird nur dreckspatz-battle (btStand()):
   schr Schrauben, best beste Welle, mod Stufen wie BT_MOD, waf Waffen wie BT_WAFFE, bag Bagger wie BT_BAGGER, mit/bg/ar/st gewählt, abz Abzeichen, z Zähler.
   Alle Listen nur hinten anhängen. Nur allein, nicht im Mehrspieler. Comic mit Rumms, keine echten Waffen */
const BT_MOD=[{k:'Panzerung',t:'Mehr Blech, mehr Leben',m:5},{k:'Nachlader',t:'Alle Waffen feuern schneller',m:5},{k:'Doppelrohr',t:'Mehr Geschosse pro Schuss',m:3},{k:'Sprengkraft',t:'Mehr Schaden, größerer Rumms',m:5},{k:'Rammschaufel',t:'Rammen tut richtig weh',m:5},{k:'Turbolader',t:'Turbo öfter, Bagger flotter',m:5},{k:'Schrottmagnet',t:'Zieht Beute von weiter her, mehr Schrauben',m:5},{k:'Glücksmutter',t:'Mehr Beute, seltenere Karten',m:5}],BT_PREIS=[80,200,450,900,1600];
/* cd Nachladezeit, sp Tempo, t Flugzeit, rad Sprengradius (0: trifft nur einen) */
const BT_WAFFE=[
  {k:'Rakete',i:'🚀',t:'Der Klassiker. Rumms mit Radius',preis:0,cd:.95,dmg:30,sp:44,rad:3.6},
  {k:'Nietenschleuder',i:'🔩',t:'Rattert ohne Ende',preis:0,cd:.12,dmg:5.5,sp:62,rad:0},
  {k:'Schrottflinte',i:'💥',t:'Von nah verheerend, schubst weg',preis:150,cd:.85,dmg:9,sp:48,rad:0},
  {k:'Reifenschleuder',i:'🛞',t:'Hüpft von Wand zu Wand und durch alle durch',preis:350,cd:.8,dmg:30,sp:30,rad:0},
  {k:'Fasswerfer',i:'🛢️',t:'Im Bogen über die Deckung, danach brennt es',preis:700,cd:1.6,dmg:55,sp:0,rad:6},
  {k:'Blitzschweißer',i:'⚡',t:'Der Lichtbogen springt von Blech zu Blech',preis:1200,cd:.65,dmg:21,sp:0,rad:0}];
const BT_BAGGER=[{id:'',k:'Serie 20',t:'Kann alles, meckert nie',preis:0,hp:1,v:1,dmg:1,ram:1},{id:'kuhbota',k:'Kälbchen',t:'Winzig und wuselig, dünnes Blech',preis:400,hp:.75,v:1.3,dmg:1,ram:.7},{id:'liebfrau',k:'Mutti',t:'Dickes Blech, dicker Rumms, gemütlich',preis:1000,hp:1.4,v:.88,dmg:1.15,ram:1.4},{id:'katz-6090',k:'Säbelzahn',t:'Ein Haus auf Ketten. Ausweichen ist was für andere',preis:3000,hp:1.9,v:.78,dmg:1.3,ram:2}];
const BT_STUFE=[{k:'Locker',t:'Gegner weich, halb so viel Ärger',hp:.75,dmg:.6,schr:.7},{k:'Normal',t:'So ist es gedacht',hp:1,dmg:1,schr:1},{k:'Irrsinn',t:'Dickere Gegner, doppelt Schrauben',hp:1.5,dmg:1.5,schr:2}];
/* Karten zwischen den Wellen, gelten nur für diesen Lauf. s Seltenheit 0 bis 2, m Höchstzahl */
const BT_KARTE=[
  {id:'hart',i:'💪',k:'Dicke Berta',t:'+20 % Schaden',s:0,m:9},{id:'flott',i:'☕',k:'Espresso',t:'15 % schneller feuern',s:0,m:7},{id:'leben',i:'🧱',k:'Extrablech',t:'+35 Leben, sofort geflickt',s:0,m:9},{id:'tempo',i:'🏁',k:'Diesel mit Schuss',t:'+12 % Tempo',s:0,m:4},
  {id:'rad',i:'🧨',k:'Großer Rumms',t:'+20 % Sprengradius',s:0,m:5},{id:'dorn',i:'🦔',k:'Igelschaufel',t:'+60 % Rammschaden',s:0,m:5},{id:'mag',i:'🧲',k:'Sammelwut',t:'Beute fliegt von weiter her, +20 % Schrauben',s:0,m:4},{id:'turbo',i:'💨',k:'Zweiter Turbo',t:'Turbo lädt 25 % schneller',s:0,m:4},
  {id:'krit',i:'🔨',k:'Goldener Hammer',t:'+12 % Chance auf mehr als doppelten Schaden',s:1,m:5},{id:'saug',i:'🩹',k:'Altölfilter',t:'Jeder Abschuss flickt 3 Leben',s:1,m:4},{id:'feuer',i:'🔥',k:'Heißes Öl',t:'Treffer setzen Gegner in Brand',s:1,m:4},{id:'split',i:'🎆',k:'Splitterkram',t:'Gegner explodieren beim Verschrotten',s:1,m:4},
  {id:'such',i:'👃',k:'Spürnase',t:'Geschosse biegen zum Gegner ab',s:1,m:3},{id:'schild',i:'🛡️',k:'Schutzblech',t:'Schild, das nach 5 Sekunden Ruhe nachwächst',s:1,m:4},{id:'saege',i:'🪚',k:'Kreiselsäge',t:'Ein Sägeblatt umkreist dich',s:1,m:5},{id:'biene',i:'🐝',k:'Blechbiene',t:'Eine kleine Drohne schießt mit',s:2,m:4},
  {id:'multi',i:'🎯',k:'Noch ein Rohr',t:'Ein Geschoss mehr pro Schuss',s:2,m:3},{id:'tuev',i:'📜',k:'Zweiter TÜV',t:'Einmal wieder aufstehen, mit halbem Leben',s:2,m:1},{id:'regen',i:'🌧️',k:'Schrottwetter',t:'Schrottregen lädt 35 % schneller',s:2,m:3}];
const BT_SELTEN=['Gebraucht','Selten','Legendär'];
/* Gegner. ab Welle, p wie viel er vom Wellenbudget kostet, soll Wunschabstand */
const BT_ART={
  schrott:{ab:1,p:1,hp:1,v:4.6,soll:16,s:1},flitzer:{ab:2,p:1,hp:.65,v:7.5,soll:0,s:.95},fass:{ab:3,p:1,hp:.45,v:7,soll:0,s:.9},walze:{ab:4,p:2.5,hp:2.6,v:3.4,soll:0,s:1.15},moerser:{ab:6,p:2,hp:1.1,v:3.8,soll:27,s:1},werkstatt:{ab:7,p:2,hp:1.2,v:5.5,soll:26,s:1},drohne:{ab:8,p:1.5,hp:.55,v:7,soll:12,s:1,flug:4},
  koenig:{boss:1,hp:8,v:4.2,soll:11,s:1.7},betonella:{boss:1,hp:11,v:4.6,soll:14,s:1.5},birnator:{boss:1,hp:12,v:4.4,soll:7,s:1.5},presse:{boss:1,hp:14,v:3.4,soll:13,s:1.6}};
const BT_BOSS=[{a:'koenig',k:'Der Schrottkönig',t:'Verneigt euch nicht',m:['faecher','faecher','rufen','sturm']},{a:'betonella',k:'Betonella',t:'Sie rührt gerade erst an',m:['beton','faecher','beton','sturm','rufen']},{a:'birnator',k:'Der Abrissbirnator',t:'Bleib aus dem Kreis der Kugel',m:['kreisel','spirale','sturm','kreisel','rufen']},{a:'presse',k:'Professor Presse',t:'Mit Turbo durch die Druckwelle',m:['welle','moerser','welle','spirale','rufen']}];
/* Besondere Wellen */
const BT_LAGE={nacht:{k:'Nachtschicht',t:'Wer hat das Licht ausgemacht?'},gold:{k:'Goldrausch',t:'Doppelt Schrauben'},koffein:{k:'Koffeinschock',t:'Alle rennen'},schrottregen:{k:'Schrottwetter',t:'Es regnet Autos. Achte auf die roten Kreise'},rudel:{k:'Flitzer-Rudel',t:'Klein, schnell, viele'},pulver:{k:'Pulverfass',t:'Überall Böllerkarren'}};
const BT_ABZ=[{id:'erste',k:'Erster Schrott',t:'Verschrotte einen Gegner',l:20,f:z=>z.kills>=1},{id:'hundert',k:'Schrotthändler',t:'100 Gegner insgesamt',l:100,f:z=>z.kills>=100},{id:'tausend',k:'Schrottbaron',t:'1000 Gegner insgesamt',l:600,f:z=>z.kills>=1000},{id:'koenig',k:'Königsmörder',t:'Besieg den Schrottkönig',l:80,f:z=>z.b0>0},{id:'beton',k:'Hart wie Beton',t:'Besieg Betonella',l:150,f:z=>z.b1>0},{id:'birne',k:'Birne weich',t:'Besieg den Abrissbirnator',l:250,f:z=>z.b2>0},{id:'presse',k:'Platt gemacht',t:'Besieg Professor Presse',l:400,f:z=>z.b3>0},
  {id:'kombo',k:'Kettenreaktion',t:'Kombo von 15',l:120,f:z=>z.kombo>=15},{id:'ramm',k:'Rammbock',t:'50 Gegner totgerammt',l:150,f:z=>z.ramm>=50},{id:'fass',k:'Zündler',t:'25 Gegner mit Sprengfässern erwischt',l:150,f:z=>z.fass>=25},{id:'heil',k:'Unberührbar',t:'Eine Welle ohne Kratzer ab Welle 5',l:100,f:z=>z.heil>0},{id:'zwanzig',k:'Dauerbetrieb',t:'Erreiche Welle 20',l:500,f:(z,s)=>s.best>=20}];
const BT_NAME={schrott:['Rostige Rita','Kalle Kurbelwelle','Die Blechbüchse','Opa Hydraulik','Schrotti McSchrott','Dieselbert','Frau Ölwechsel','Der Bröselbagger','Quietsche-Kurt','Lady Leck'],flitzer:['Flitze-Fritz','Raser-Renate','Blitz-Birgit','Turbo-Torsten'],fass:['Böller-Bernd','Zündschnur-Uschi','Knall-Karl'],walze:['Platte Petra','Walzer-Willi','Dampf-Detlef'],moerser:['Weitwurf-Wilma','Bogen-Bodo'],werkstatt:['Schrauber-Schorsch','Pannen-Paula'],drohne:['Summ-Susi','Brumm-Bruno','Surr-Sören']},BT_AUA=['Lack ab!','Au, mein Auspuff!','Das zahlt keine Versicherung','Delle im Dach','Hey, der war neu!','Der Rückspiegel ist weg'],BT_ANSAGE=['Die sind schlecht gelaunt','Frisch vom Schrottplatz','Riecht nach Altöl','Keiner hat TÜV','Die haben Mama dabei','Jetzt mit Rostschutz'];
const BT_KOMBO={3:'Dreierpack!',5:'Schrottparade!',8:'Altmetall-Alarm!',12:'Abrissfirma!',16:'Schrottgott!',25:'Bist du noch ganz dicht?!'},BT_KIPP=['Liegt auf dem Rücken wie ein Käfer','Umgekippt! Peinlich','Räder nach oben, Würde weg','Der macht kurz Pause'];
const wahl1=l=>l[Math.random()*l.length|0];
const BAT={an:false,welle:0,hp:0,max:0,feinde:[],rak:[],fx:[],drop:[],mark:[],pf:[],ringe:[],fass:[],regen:[],kamer:[],zahl:[],bolzen:[],cd:[],p:{},schr:0,kills:0,pause:0,px:0,pz:0,w:0,mods:null,wahl:null,erg:null};
const btZahl=(v,a=0,b=1e9)=>clamp(Number.isFinite(+v)?+v|0:a,a,b);
function btStand(){const s=rd('dreckspatz-battle')||{},l=(q,n,f)=>Array.from({length:n},(_,i)=>f((Array.isArray(q)?q:[])[i],i)),z=s.z||{},o={schr:btZahl(s.schr),best:btZahl(s.best),mod:l(s.mod,BT_MOD.length,(q,i)=>btZahl(q,0,BT_MOD[i].m)),waf:l(s.waf,BT_WAFFE.length,(q,i)=>q||!BT_WAFFE[i].preis?1:0),bag:l(s.bag,BT_BAGGER.length,(q,i)=>q||!i?1:0),bg:btZahl(s.bg,0,BT_BAGGER.length-1),ar:btZahl(s.ar,0,BT_ARENA.length-1),st:s.st===undefined?1:btZahl(s.st,0,2),mus:s.mus===0?0:1,abz:s.abz&&typeof s.abz==='object'?s.abz:{},z:{}};
  for(const k of ['kills','b0','b1','b2','b3','kombo','ramm','fass','heil','laeufe'])o.z[k]=btZahl(z[k]);if(!o.bag[o.bg])o.bg=0;if(BT_ARENA[o.ar].ab>o.best)o.ar=0;return o}
let BS=btStand();const btSpeichern=()=>wr('dreckspatz-battle',BS);
/* ---- Werte aus Ausbau, Bagger und Karten ---- */
const bp=k=>BAT.p[k]||0,btBag=()=>BT_BAGGER[BS.bg],btMax=()=>Math.round((100+40*BS.mod[0])*btBag().hp)+35*bp('leben'),btAnzahl=()=>1+BS.mod[2]+bp('multi'),btTempo=()=>6.6*btBag().v*(1+.03*BS.mod[5])*(1+.12*bp('tempo'))*(BAT.klebt>0?.45:1)*(BAT.kaffee>0?1.2:1),btSchaden=()=>btBag().dmg*(1+.12*BS.mod[3])*(1+.2*bp('hart'))*(BAT.doppel>0?2:1),btRadius=()=>(1+.07*BS.mod[3])*(1+.2*bp('rad')),btLaden=()=>1/((1+.13*BS.mod[1])*(1+.15*bp('flott'))*(BAT.kaffee>0?1.6:1)),btRamm=()=>btBag().ram*(1+.35*BS.mod[4])*(1+.6*bp('dorn')),btTurboZeit=()=>Math.max(1.1,3.6-.35*BS.mod[5])*.75**bp('turbo'),btRegenMax=()=>(320+75*BAT.welle)*.65**bp('regen');
const btWert=()=>({hp:btMax(),n:btAnzahl()});
/* ---- Anfang und Ende ---- */
function btStart(){if(BAT.an)return;if(NET.an)return toast('Bagger-Battle gibt es erst mal nur allein');if(!playing)return;if(fuss.an||smIch)return toast('Erst in eine Maschine steigen');const heim=[cur,cab];if(cab)kabineUm();if(cur!==0)go(0);BS=btStand();
  Object.assign(BAT,{an:true,ko:0,welle:0,schr:0,kills:0,ramm:0,pause:2,w:0,p:{},cd:BT_WAFFE.map(()=>0),turbo:0,turboT:0,sicher:1,schild:0,ruhe:9,regenL:0,kombo:0,komboT:0,komboM:0,klebt:0,kaffee:0,doppel:0,lage:null,warte:[],boss:null,wahl:null,neu:0,tot:0,zeit:1,zeitT:0,jubel:0,rueck:false,rot:0,za:0,zx:0,zz:0,ziel:null,stick:null,auto:isTouch,schaden:0,dauer:0,tuev:0,ende:0,leih:BS.waf.slice(),heim,aufT:0,erg:null});
  btKarte(true);arenaAuf();btTeileAn(true);document.documentElement.classList.add('imBattle');BAT.max=BAT.hp=btMax();BAT.px=V[0].x;BAT.pz=V[0].z;btFaesser();btAnbau();btHudAn(true);orb.d=(isTouch?27:32)*Math.max(1,btBag().id==="katz-6090"?1.25:1);orb.pitch=.8;orb.yaw=0;orb.hold=0;griffe.fahr=true;
  toast(isTouch?'Linker Stick fährt, rechter zielt und feuert':'W A S D fahren, Maus halten feuert, Leertaste Turbo',4);beep([330,440,660,880],.08)}
const btWeg=l=>{for(const o of l)if(o.m)scene.remove(o.m);l.length=0};
function btEnde(t){if(!BAT.an)return;BAT.an=false;for(const d of BAT.drop)if(d.a==='schraube')BAT.schr+=d.n;
  for(const e of BAT.feinde)btFeindWeg(e);BAT.feinde=[];for(const l of [BAT.rak,BAT.fx,BAT.drop,BAT.mark,BAT.pf,BAT.ringe,BAT.fass,BAT.regen,BAT.kamer])btWeg(l);BAT.zahl=[];BAT.bolzen=[];btTeileAn(false);btAnbau();/* vor btKarte(), sonst verschmilzt der Werfer mit dem eigenen Bagger */arenaZu();btKarte(false);document.documentElement.classList.remove('imBattle');btHudAn(false);/* zurück ins Fahrzeug von vorher */if(playing&&!NET.an){if(cab)kabineUm();if(BAT.heim[0]!==cur)go(BAT.heim[0]);if(BAT.heim[1])kabineUm()}
  BAT.schr=Math.round(BAT.schr);const w=BAT.welle-(BAT.hp>0?1:0),rek=w>BS.best;BS.schr+=BAT.schr;BS.best=Math.max(BS.best,w);BS.z.kills+=BAT.kills;BS.z.ramm+=BAT.ramm;BS.z.laeufe++;BS.z.kombo=Math.max(BS.z.kombo,BAT.komboM);const neu=btAbzeichen();btSpeichern();
  BAT.erg={welle:Math.max(0,BAT.welle),schr:BAT.schr,kills:BAT.kills,kombo:BAT.komboM,schaden:Math.round(BAT.schaden),dauer:BAT.dauer,rek,neu};if(t)toast(t+(BAT.schr?' +'+BAT.schr+' Schrauben':''),4)}
/* Neue Abzeichen gutschreiben, liefert ihre Namen */
function btAbzeichen(){const neu=[];for(const a of BT_ABZ)if(!BS.abz[a.id]&&a.f(BS.z,BS)){BS.abz[a.id]=1;BS.schr+=a.l;neu.push(a.k)}return neu}
function btSchluss(t){btEnde(t);if(playing)$('bHaupt').click();zeigSeite('battle')}
const btZaehl=k=>{BS.z[k]=(BS.z[k]||0)+1};
/* ---- Wellen ---- */
function btWelle(){const n=++BAT.welle,boss=n%5===0;BAT.heil=true;BAT.neu=0;btFaesser();BAT.lage=null;
  let geld=2.2+n*1.05+n*n*.018;const l=[];if(boss){const b=BT_BOSS[(n/5-1)%4];l.push(b.a);geld*=.3}
  else if(n>2&&Math.random()<.42){const k=wahl1(Object.keys(BT_LAGE).filter(k=>k!==BAT.lageAlt&&(k!=='schrottregen'||n>4)));BAT.lage=BAT.lageAlt=k}
  const da=Object.keys(BT_ART).filter(k=>!BT_ART[k].boss&&BT_ART[k].ab<=n);if(BAT.lage==='rudel')geld*=1.15;
  while(geld>.4&&l.length<34){let k=wahl1(da);if(BAT.lage==='rudel'&&Math.random()<.8)k='flitzer';if(BAT.lage==='pulver'&&Math.random()<.65)k='fass';if(BT_ART[k].p>geld+.6)k='schrott';if(k==='werkstatt'&&l.filter(q=>q===k).length>1)k='schrott';/* Neues gleich vorstellen */if(!boss&&l.length===0){const f=da.find(q=>BT_ART[q].ab===n);if(f)k=f}l.push(k);geld-=BT_ART[k].p}
  BAT.warte=l;BAT.gesamt=l.length;btLicht();const L=BAT.lage&&BT_LAGE[BAT.lage],b=boss&&BT_BOSS[(n/5-1)%4];
  toast(b?'Boss: '+b.k+'! '+b.t:L?L.k+'! '+L.t:'Welle '+n+'. '+wahl1(BT_ANSAGE),3.2);klang(220,110,.6,.25,{typ:'sawtooth'});if(b){klang(82,41,1.6,.5,{typ:'sawtooth'});shake=Math.max(shake,.7)}}
function btPlatz(min=17){const v=V[0],o={x:0,z:0};for(let k=0;k<24;k++){const m=ARENA.r-5;o.x=ARENA.x+(Math.random()*2-1)*m;o.z=ARENA.z+(Math.random()*2-1)*m;arenaHalt(o,3);if(Math.hypot(o.x-v.x,o.z-v.z)>min&&!ARENA.a.glut.some(g=>Math.hypot(o.x-ARENA.x-g[0],o.z-ARENA.z-g[1])<g[2]+2))break}return o}
/* Gegner fallen vom Himmel, vorher zeigt ein Kreis, wohin */
function btNeu(art,o){const d=BT_ART[art],n=BAT.welle,boss=d.boss?BT_BOSS.findIndex(b=>b.a===art):-1,gold=!d.boss&&Math.random()<.05+.01*BS.mod[7],runde=d.boss?1+.35*Math.floor((n-1)/20):1,farbe=Math.random()*5|0;o=o||btPlatz(d.boss?20:15);
  const max=42*(1+.15*n+.009*n*n)*1.05**Math.max(0,n-12)*d.hp*(gold?2.2:1)*runde*BT_STUFE[BS.st].hp,g=btFeindBau(art,farbe,gold),s=d.s*(gold?1.12:1);g.scale.setScalar(s);btAdd(g);const v=V[0];
  const e={art,d,g,s,x:o.x,z:o.z,yaw:Math.atan2(-(v.z-o.z),v.x-o.x),vx:0,vz:0,hp:max,max,hpS:max,gold,boss:d.boss?1:0,bi:boss,name:d.boss?BT_BOSS[boss].k:(gold?'Goldene Nase: ':'')+wahl1(BT_NAME[art]),cd:1.2+Math.random()*2,tot:0,kreis:Math.random()<.5?1:-1,fall:.95,kipp:0,ks:1,brand:0,ph:Math.random()*6,z1:0,zt:0,bt:0,auaT:0,mt:2.2,mu:'',mi:0,ba:0,br:6,blitz:0,qu:0};
  g.position.set(o.x,rhAt(o.x,o.z)+60,o.z);BAT.feinde.push(e);btMarke(o.x,o.z,2.4*s,.95,0xffb700);if(d.boss)BAT.boss=e;return e}
function btFeindWeg(e){scene.remove(e.g);const u=e.g.userData;if(u.birne)scene.remove(u.birne,u.kette)}
function btMarke(x,z,r,t,c=0xff3b2f){const m=new THREE.Group(),a=btRing(c,.9,.9),b=btScheibe(c,.28);m.add(a,b);m.position.set(x,rhAt(x,z)+.12,z);m.scale.setScalar(r);btAdd(m);const o={m,b,t,t0:t};BAT.mark.push(o);return o}
/* ---- Schaden ---- */
function btTreff(e,dmg,o={}){if(e.tot||e.fall>0)return;let k=false;if(o.krit!==0&&Math.random()<.04+.12*bp('krit')){dmg*=2.3;k=true}
  /* Walze: vorn Stahl, hinten Blech */
  if(e.art==='walze'&&o.x!==undefined&&!o.durch){const dx=o.x-e.x,dz=o.z-e.z,q=Math.hypot(dx,dz)||1;if((dx*Math.cos(e.yaw)-dz*Math.sin(e.yaw))/q>.45){dmg*=.3;klack(.5,e.x,e.z,true);if(Math.random()<.2)btText(e.x,4,e.z,'Pling! Von hinten!','#cfd6da')}}
  e.hp-=dmg;e.bt=.12;BAT.schaden+=dmg;if(!o.regen)BAT.regenL=Math.min(btRegenMax(),BAT.regenL+dmg);
  if(o.still){e.sum=(e.sum||0)+dmg;if(e.sum>6){btText(e.x,3.4,e.z,Math.round(e.sum),'#ff9a3c',.8);e.sum=0}}else btText(e.x+(Math.random()-.5)*1.5,3.2*e.s+(e.d.flug||0)*.6,e.z,Math.round(dmg)+(k?'!':''),k?'#ffd400':'#fff',k?1.5:1);
  if(bp('feuer')&&!o.still)e.brand=Math.max(e.brand,2.5);if(o.kraft&&!e.boss){const dx=e.x-o.x,dz=e.z-o.z,q=Math.hypot(dx,dz)||1;e.vx+=dx/q*o.kraft/e.s;e.vz+=dz/q*o.kraft/e.s}
  if(e.hp<=0)btSchrott(e,o);else if(o.kipp&&dmg>e.max*.3&&!e.kipp&&!e.boss&&!e.d.flug)btKipp(e)}
function btKipp(e){e.kipp=2.2;e.ks=Math.random()<.5?1:-1;e.cd=Math.max(e.cd,2.4);e.z1=0;if(Math.random()<.5)toast(e.name+': '+wahl1(BT_KIPP),1.6);rausch(180,60,.5,.4)}
function btSchrott(e,o={}){e.tot=e.boss?1.8:.75;e.fy=e.boss?6:9+Math.random()*5;e.y0=0;e.dreh=(Math.random()-.5)*14;BAT.kills++;BAT.jubel=Math.min(1,BAT.jubel+(e.boss?1:.35));if(o.ramm)BAT.ramm++;if(o.fass)btZaehl('fass');
  BAT.kombo++;BAT.komboT=4.2;BAT.komboM=Math.max(BAT.komboM,BAT.kombo);if(BT_KOMBO[BAT.kombo]){toast(BAT.kombo+'x '+BT_KOMBO[BAT.kombo],1.6);beep([440,554,659,880].map(f=>f*(1+BAT.kombo*.02)),.05,'square',.12)}
  const w=(e.boss?60+7*BAT.welle:(4+.7*BAT.welle)*Math.max(.8,e.d.p*.8)*(e.gold?4:1))*btSchrMal()*(1+Math.min(1,.04*BAT.kombo)),n=e.boss?16:e.gold?8:clamp(Math.ceil(w/5),2,5);for(let i=0;i<n;i++)btDrop('schraube',e.x,e.z,w/n);
  const gl=.09+.02*BS.mod[7];if(e.boss){btDrop('kiste',e.x,e.z);btDrop('wunder',e.x,e.z);BAT.zeit=.25;BAT.zeitT=.9;BAT.boss=null;btZaehl('b'+e.bi);toast(e.name+' ist Schrott! Lang lebe der Bagger',3.5);klang(660,1320,.9,.25,{typ:'square'});for(const q of BAT.feinde)if(q!==e&&!q.tot)q.hp=Math.min(q.hp,q.max*.5)}else if(Math.random()<gl)btDrop(wahl1(['kiste','kiste','kaffee','doppel','schild','wunder']),e.x,e.z);
  if(bp('saug'))btHeil(3*bp('saug'));if(bp('split')&&!o.split)BAT.bolzen.push({t:.12,x:e.x,z:e.z,f:()=>btRumms(e.x,rhAt(e.x,e.z)+1,e.z,(10+2*BAT.welle)*(1+.5*bp('split')),4.5,'ich',{split:1,klein:1})});if(e.art==='fass')BAT.bolzen.push({t:.05,f:()=>btRumms(e.x,rhAt(e.x,e.z)+1,e.z,30+7*BAT.welle,6,'alle')});klang(660,330,.25,.14,{typ:'square'})}
const btSchrMal=()=>BT_STUFE[BS.st].schr*(1+.08*BS.mod[6])*(1+.2*bp('mag'))*(BAT.lage==='gold'?2:1);
const btHeil=n=>{const a=BAT.hp;BAT.hp=Math.min(BAT.max,BAT.hp+n);if(BAT.hp-a>4)btText(V[0].x,5,V[0].z,'+'+Math.round(BAT.hp-a),'#5fe07a',1.3)};
/* Autsch. Beim Turbo ist man kurz unverwundbar */
function btAua(dmg,x,z,kraft=5){if(BAT.sicher>0||BAT.ko||BAT.wahl)return false;const v=V[0];dmg*=BT_STUFE[BS.st].dmg;BAT.ruhe=0;BAT.heil=false;if(BAT.schild>0){const q=Math.min(BAT.schild,dmg);BAT.schild-=q;dmg-=q;klang(900,500,.12,.15,{typ:'triangle'})}
  if(dmg>.5){BAT.hp-=dmg;if(dmg>5)BAT.sicher=.3;/* sonst trifft ein ganzer Fächer auf einmal */BAT.rot=Math.min(1,BAT.rot+.25+dmg/BAT.max*2);BAT.auaA=Math.atan2(z-v.z,x-v.x);beep([180,120],.06,'square');shake=Math.max(shake,clamp(dmg/30,.2,.8));if(dmg>8&&Math.random()<.25)toast(wahl1(BT_AUA),1.2)}
  if(kraft){const dx=v.x-x,dz=v.z-z,q=Math.hypot(dx,dz)||1;v.kx=(v.kx||0)+dx/q*kraft/btBag().hp;v.kz=(v.kz||0)+dz/q*kraft/btBag().hp}return true}
function btText(x,y,z,t,c='#fff',g=1){if(BAT.zahl.length>50)BAT.zahl.shift();BAT.zahl.push({x,y:rhAt(x,z)+y,z,t,c,g,l:.9})}
/* ---- Rumms ---- */
function btFx(x,y,z,r,c,t,glut=1){const m=new THREE.Mesh(btForm('fx',()=>new THREE.SphereGeometry(1,12,8)),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,depthWrite:false,toneMapped:!glut}));m.position.set(x,y,z);btAdd(m);BAT.fx.push({m,r,t,t0:t})}
/* wer: 'ich' trifft Gegner, 'sie' trifft mich, 'alle' beide */
function btRumms(x,y,z,dmg,rad,wer,o={}){btFx(x,y,z,rad*1.05,0xff8a20,.42);btFx(x,y,z,rad*.6,0xfff2a0,.24);btTeile(1,o.klein?6:12,x,y,z,[0xffd400,0xff7a1f,0xfff2a0],10,.32);for(let i=0;i<(o.klein?2:4);i++)puff(x+(Math.random()-.5)*rad,y,z+(Math.random()-.5)*rad,rad*.45,0x4a4038);
  const v=V[0],dv=Math.hypot(v.x-x,v.z-z),l=clamp(1.15-dv/80,.2,1);rausch(o.klein?700:320,60,o.klein?.25:.55,.4*l);klang(120,34,.4,(o.klein?.2:.5)*l);shake=Math.max(shake,clamp(1-dv/40,0,1)*Math.min(.9,rad*.11));
  if(wer!=='sie'&&dmg>0)for(const e of BAT.feinde){if(e.tot)continue;const d=Math.max(0,Math.hypot(e.x-x,e.z-z)-1.5*e.s);if(d<rad)btTreff(e,dmg*(1-d/rad*.55),{x,z,kraft:6,kipp:1,split:o.split,fass:o.fass,regen:o.regen})}
  if(wer!=='ich'&&dmg>0){const d=Math.max(0,dv-1.4*(v.g||1));if(d<rad)btAua(dmg*(1-d/rad*.5)*(wer==='alle'?.45:1),x,z,7)}
  for(const f of BAT.fass)if(!f.weg&&Math.hypot(f.x-x,f.z-z)<rad+1)btZuend(f,.1+Math.random()*.15)}
function btZuend(f,t=0){if(f.weg)return;f.weg=1;BAT.bolzen.push({t,f:()=>{scene.remove(f.m);btRumms(f.x,rhAt(f.x,f.z)+1,f.z,50+9*BAT.welle,7,'alle',{fass:1});btPfuetze(f.x,f.z,3,4,'feuer','alle')}})}
function btFaesser(){BAT.fass=BAT.fass.filter(f=>!f.weg);for(const [x,z] of ARENA.a.fass){const X=ARENA.x+x,Z=ARENA.z+z;if(BAT.fass.some(f=>f.x===X&&f.z===Z)||Math.hypot(V[0].x-X,V[0].z-Z)<5)continue;const m=BT_DING.sprengfass();m.position.set(X,rhAt(X,Z),Z);btAdd(m);BAT.fass.push({m,x:X,z:Z,hp:14})}}
function btPfuetze(x,z,r,t,art,wer,dps=10){const m=btScheibe(art==='feuer'?0xff6a1a:0x8f8f8a,art==='feuer'?.55:.85);m.position.set(x,rhAt(x,z)+.09+BAT.pf.length%7*.008,z);m.scale.setScalar(r);btAdd(m);BAT.pf.push({m,x,z,r,t,t0:t,art,wer,dps,q:0})}
/* ---- Geschosse ---- */
function btSchuss(o){const m=BT_DING[o.form]();m.position.set(o.x,o.y,o.z);if(o.gr)m.scale.setScalar(o.gr);btAdd(m);o.m=m;o.g=o.g||0;o.qt=0;o.alt=new Set();BAT.rak.push(o);return o}
const btGerade=(e,a,sp,dmg,form='feind',rad=2.6)=>{const y=rhAt(e.x,e.z)+(e.d.flug||0)+2*Math.min(1.2,e.s),v=V[0],d=Math.max(6,Math.hypot(v.x-e.x,v.z-e.z)),ty=rhAt(v.x,v.z)+1.5;btSchuss({form,x:e.x+Math.cos(a)*2*e.s,y,z:e.z+Math.sin(a)*2*e.s,vx:Math.cos(a)*sp,vy:clamp((ty-y)/d,-.4,.4)*sp,vz:Math.sin(a)*sp,t:form==='kugel'?4:3,ich:false,dmg,rad})};
/* Im Bogen auf eine Stelle werfen, die Flugzeit steht fest */
function btWurf(x,y,z,tx,tz,T,o){const g=16;return btSchuss({x,y,z,vx:(tx-x)/T,vz:(tz-z)/T,vy:(rhAt(tx,tz)+.3-y+.5*g*T*T)/T,g,t:T+.6,bogen:1,...o})}
/* ---- Zielen und Feuern ----
   Maus: auf den Punkt am Boden. Rechter Stick: Richtung zur Kamera, rastet am Gegner ein. Ohne beides: der nächste Gegner */
const btLebt=e=>!e.tot&&!(e.fall>0);
function btZielen(){const v=V[0];let a=BAT.za,d=18,z=null;const st=BAT.stick;
  if(st){const [fx,fz]=fwd(orb.yaw);a=Math.atan2(fz*st.y+fx*st.x,fx*st.y-fz*st.x);let bd=.42;for(const e of BAT.feinde)if(btLebt(e)){const D=Math.hypot(e.x-v.x,e.z-v.z),q=Math.abs(wrap(Math.atan2(e.z-v.z,e.x-v.x)-a))+D*.002;if(D<62&&q<bd){bd=q;z=e}}}
  else if(cab){const w=btO.position;cam.getWorldDirection(w);a=Math.atan2(w.z,w.x);let bd=.25;for(const e of BAT.feinde)if(btLebt(e)){const q=Math.abs(wrap(Math.atan2(e.z-v.z,e.x-v.x)-a));if(q<bd){bd=q;z=e}}}
  else if(BAT.auto&&!ptr.down){let bd=60;for(const e of BAT.feinde)if(btLebt(e)){const D=Math.hypot(e.x-v.x,e.z-v.z);if(D<bd){bd=D;z=e}}}
  else{pick();a=Math.atan2(aim.z-v.z,aim.x-v.x);d=Math.hypot(aim.x-v.x,aim.z-v.z);let bd=isTouch?5:3.2;for(const e of BAT.feinde)if(btLebt(e)){const D=Math.hypot(e.x-aim.x,e.z-aim.z)-e.s;if(D<bd){bd=D;z=e}}}
  if(z){a=Math.atan2(z.z-v.z,z.x-v.x);d=Math.hypot(z.x-v.x,z.z-v.z)}d=clamp(d,4,60);BAT.ziel=z;BAT.za=a;BAT.zx=v.x+Math.cos(a)*d;BAT.zz=v.z+Math.sin(a)*d;aim.set(BAT.zx,0,BAT.zz);aim.y=rhAt(aim.x,aim.z)+.5}
function btWaffe(i){if(!BAT.an||!BAT.leih[i]||BAT.w===i)return;BAT.w=i;btAnbau();klang(500,900,.06,.12,{typ:'square'});btText(V[0].x,5.5,V[0].z,BT_WAFFE[i].k,'#ffd400',1.3)}
const btWaffeWeiter=(d=1)=>{let i=BAT.w;do i=(i+d+BT_WAFFE.length)%BT_WAFFE.length;while(!BAT.leih[i]);btWaffe(i)};
function btFeuer(){if(!BAT.an||BAT.ko||BAT.wahl||BAT.cd[BAT.w]>0)return;const i=BAT.w,W=BT_WAFFE[i],v=V[0],gr=v.g||1,n=btAnzahl(),dm=btSchaden(),y=rhAt(v.x,v.z)+2.3*gr,z=BAT.ziel,ty=z?rhAt(z.x,z.z)+(z.d.flug||0)+1.3*z.s:rhAt(BAT.zx,BAT.zz)+1.2,D=Math.max(5,Math.hypot(BAT.zx-v.x,BAT.zz-v.z));
  /* etwas vorhalten */
  let a=BAT.za;if(z&&W.sp){const t=D/W.sp;a=Math.atan2(z.z+z.vz*t-v.z,z.x+z.vx*t-v.x)}const hoch=clamp((ty-y)/D,-.4,.6),mx=v.x+Math.cos(a)*2.2*gr,mz=v.z+Math.sin(a)*2.2*gr;
  const los=(b,o)=>btSchuss({x:mx,y,z:mz,vx:Math.cos(b)*W.sp,vy:hoch*W.sp,vz:Math.sin(b)*W.sp,ich:true,rad:W.rad*btRadius(),...o});BAT.cd[i]=W.cd*btLaden();
  if(i===0){for(let k=0;k<n;k++)los(a+(k-(n-1)/2)*.08,{form:'rakete',t:1.9,dmg:W.dmg*dm*(1+.4*(n-1))/n*(n>1?1.1:1)});rausch(1400,300,.35,.3);shake=Math.max(shake,.15)}
  else if(i===1){for(let k=0;k<n;k++)los(a+(k-(n-1)/2)*.05+(Math.random()-.5)*.06,{form:'niete',t:.95,dmg:W.dmg*dm*(1+.5*(n-1))/n});rausch(2600,900,.05,.16);klang(240,120,.04,.12,{typ:'square'})}
  else if(i===2){const m=7+2*n;for(let k=0;k<m;k++)los(a+(Math.random()-.5)*.55,{form:'blech',t:.32+Math.random()*.1,dmg:W.dmg*dm,kraft:3.4});rausch(900,120,.3,.5);klang(140,45,.2,.4);shake=Math.max(shake,.3);v.kx=(v.kx||0)-Math.cos(a)*2.5;v.kz=(v.kz||0)-Math.sin(a)*2.5}
  else if(i===3){for(let k=0;k<n;k++)los(a+(k-(n-1)/2)*.2,{form:'reifen',t:4.2,vy:3,g:18,huepf:7,durch:1,dmg:W.dmg*dm*(1+.5*(n-1))/n,kraft:7});klang(160,320,.16,.3,{typ:'triangle'})}
  else if(i===4){for(let k=0;k<n;k++){const q=k?3.5:0,b=k*2.4,tx=BAT.zx+Math.cos(b)*q,tz=BAT.zz+Math.sin(b)*q;btWurf(mx,y,mz,tx,tz,.55+D*.014,{form:'fass',ich:true,dmg:W.dmg*dm*(1+.4*(n-1))/n,rad:W.rad*btRadius(),pf:1})}klang(110,60,.25,.45);rausch(500,200,.2,.25)}
  else btBlitz(mx,y,mz,a,W.dmg*dm,2+n);
  btTeile(1,i===1?1:4,mx,y,mz,[0xffd400,0xfff2a0],4,.22)}
/* Lichtbogen: springt vom ersten Ziel zum nächsten */
function btBlitz(x,y,z,a,dmg,n){const da=new Set();let first=true,ax=x,ay=y,az=z;for(let k=0;k<n;k++){let b=null,bd=first?27:13;for(const e of BAT.feinde){if(!btLebt(e)||da.has(e))continue;const D=Math.hypot(e.x-ax,e.z-az);if(first&&Math.abs(wrap(Math.atan2(e.z-z,e.x-x)-a))>.55)continue;if(D<bd){bd=D;b=e}}if(!b)break;first=false;da.add(b);const by=rhAt(b.x,b.z)+(b.d.flug||0)+1.4*b.s;btBogen(ax,ay,az,b.x,by,b.z,0x7fe0ff);btTreff(b,dmg*.88**k,{x,z,durch:1});btTeile(1,5,b.x,by,b.z,[0x7fe0ff,0xffffff],7,.2);ax=b.x;ay=by;az=b.z}
  if(first)btBogen(x,y,z,x+Math.cos(a)*9,y-1,z+Math.sin(a)*9,0x7fe0ff);rausch(4200,1800,.14,.28);klang(1400,300,.1,.12,{typ:'sawtooth'})}
function btBogen(ax,ay,az,bx,by,bz,c){const n=7,p=[];for(let i=0;i<=n;i++){const q=i/n,w=i&&i<n?1.1:0;p.push(new THREE.Vector3(lerp(ax,bx,q)+(Math.random()-.5)*w,lerp(ay,by,q)+(Math.random()-.5)*w,lerp(az,bz,q)+(Math.random()-.5)*w))}const g=new THREE.Group();for(let i=0;i<n;i++){const l=p[i].distanceTo(p[i+1]),m=new THREE.Mesh(btForm('bogen',()=>new THREE.BoxGeometry(.16,.16,1)),btGlut(c));m.position.copy(p[i]).lerp(p[i+1],.5);m.scale.z=l;m.lookAt(p[i+1]);g.add(m)}btAdd(g);BAT.fx.push({m:g,r:0,t:.13,t0:.13})}
/* W A S D oder linker Stick gelten zur Kamera: hoch heißt vom Betrachter weg. Der Bagger dreht sich selbst dahin, nach hinten setzt er zurück */
function btWunsch(){const y=clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+joy.y,-1,1),x=clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+joy.x,-1,1),m=Math.min(1,Math.hypot(x,y));if(m<.15)return null;const [fx,fz]=fwd(orb.yaw);return{a:Math.atan2(fz*y+fx*x,fx*y-fz*x),m}}
function btLenken(v){const w=BAT.ko||BAT.wahl?null:btWunsch();if(!w)return[0,clamp(-v.w,-1,1)];let q=wrap(-w.a-v.yaw);BAT.rueck=Math.abs(q)>(BAT.rueck?1.5:2.1);if(BAT.rueck)q=wrap(q+Math.PI);return[(BAT.rueck?-1:1)*w.m*clamp(1.25-Math.abs(q)*.75,.15,1),clamp(q*2.2-v.w*1.1,-1,1)]}
/* Turbo: Satz in Fahrtrichtung, kurz unverwundbar, rammt doppelt */
function btTurbo(){if(!BAT.an||BAT.ko||BAT.wahl||BAT.turbo>0)return;const v=V[0],w=btWunsch(),a=w?w.a:-v.yaw,fx=Math.cos(a),fz=Math.sin(a);BAT.turbo=btTurboZeit();BAT.turboT=.42;BAT.sicher=Math.max(BAT.sicher,.5);BAT.klebt=0;const k=34;v.kx=fx*k;v.kz=fz*k;rausch(500,2600,.4,.4);klang(90,260,.35,.35,{typ:'sawtooth'});shake=Math.max(shake,.25)}
/* Schrottregen: lauter Autowracks auf alles, was lebt */
function btRegen(){if(!BAT.an||BAT.ko||BAT.wahl||BAT.regenL<btRegenMax())return;BAT.regenL=0;const l=BAT.feinde.filter(btLebt),v=V[0];toast('Schrottregen!',1.6);klang(400,60,1.2,.4,{typ:'sawtooth'});shake=.6;BAT.jubel=1;for(let i=0;i<16;i++){const e=l.length?l[i%l.length]:null,x=e?e.x+(Math.random()-.5)*(i<l.length?1:7):v.x+(Math.random()-.5)*50,z=e?e.z+(Math.random()-.5)*(i<l.length?1:7):v.z+(Math.random()-.5)*50;btWrack(x,z,.35+i*.11,'ich',(26+5*BAT.welle)*btSchaden(),5)}}
function btWrack(x,z,t,wer,dmg,rad){const o={x,z},T=t+.55;arenaHalt(o,1);btMarke(o.x,o.z,rad*.8,T,wer==='ich'?0x5ad1ff:0xff3b2f);const m=BT_DING.wrack();m.position.set(o.x,-9999,o.z);m.rotation.set(Math.random()*3,Math.random()*6,0);btAdd(m);BAT.regen.push({m,x:o.x,z:o.z,t:T,wer,dmg,rad})}
/* ---- Beute ---- */
function btDrop(a,x,z,n=0){if(a==='schraube'&&BAT.drop.length>70){BAT.schr+=n;return}const m=BT_DING[a](),r=Math.random()*6.283,o={x:x+Math.cos(r)*1.5,z:z+Math.sin(r)*1.5};btAdd(m);if(a!=='schraube')m.scale.setScalar(1.25);BAT.drop.push({a,m,n,x:o.x,z:o.z,vx:Math.cos(r)*6,vz:Math.sin(r)*6,h:1,vy:8,t:a==='schraube'?99:16,ph:Math.random()*6})}
function btNimm(d){const v=V[0],t=(x,c='#ffd400')=>btText(v.x,5.5,v.z,x,c,1.3);if(d.a==='schraube'){BAT.schr+=d.n;klang(1200+Math.random()*500,1900,.06,.07,{typ:'triangle'});return}beep([523,659,784],.05);
  if(d.a==='kiste')btHeil(BAT.max*.3);else if(d.a==='kaffee'){BAT.kaffee=9;t('Espresso! Alles schneller')}else if(d.a==='doppel'){BAT.doppel=9;t('Doppelter Schaden!')}else if(d.a==='schild'){BAT.schild+=40+5*BAT.welle;t('Schild!','#6cc6ff')}
  else{const l=BAT.leih.map((q,i)=>q?-1:i).filter(i=>i>=0);if(l.length){const i=wahl1(l);BAT.leih[i]=1;btWaffe(i);toast('Wundertüte: '+BT_WAFFE[i].k+' für diesen Lauf!',2.6)}else{BAT.regenL=btRegenMax();toast('Wundertüte: Schrottregen ist voll!',2.2)}}}
/* ---- Karten nach der Welle ---- */
function btKarten(){const l=[],glueck=.05*BS.mod[7]+BAT.welle*.006;while(l.length<3){const r=Math.random(),s=r<.07+glueck*.5?2:r<.38+glueck?1:0;let p=BT_KARTE.filter(k=>k.s===s&&bp(k.id)<k.m&&!l.includes(k)&&!(k.id==='tuev'&&BAT.tuev));if(!p.length)p=BT_KARTE.filter(k=>bp(k.id)<k.m&&!l.includes(k)&&k.id!=='tuev');if(!p.length)break;l.push(wahl1(p))}if(!l.length){BAT.pause=2;return}BAT.wahl=l;btWahlMalen();beep([392,523,659],.07)}
function btKarteNimm(i){const k=BAT.wahl&&BAT.wahl[i];if(!k)return;BAT.wahl=null;BAT.p[k.id]=bp(k.id)+1;if(k.id==='leben'){BAT.max=btMax();btHeil(BAT.max)}if(k.id==='schild')BAT.schild=Math.max(BAT.schild,30*bp('schild'));if(k.id==='multi')btAnbau();btKamerad();BAT.pause=2.2;ptr.down=false;btWahlMalen();beep([523,784,1047],.06);toast(k.k+'!',1.4)}
/* Sägeblätter und Blechbienen */
function btKamerad(){btWeg(BAT.kamer);for(const [k,f] of [['saege','saege'],['biene','biene']])for(let i=0;i<bp(k);i++){const m=BT_DING[f]();if(f==='saege')m.scale.setScalar(1.25);btAdd(m);BAT.kamer.push({m,f,i,n:bp(k),cd:i*.2,hit:new Map()})}}
/* ---- Ein Bild ---- */
function btTakt(dt){if(!BAT.an)return;if(!playing||NET.an)return btEnde('Battle abgebrochen.');if(paused)return;const v=V[0];if(cur!==0||fuss.an){if(fuss.an)ausEin();if(cur!==0)go(0)}if(v.aus||v.hand)v.aus=v.hand=false;S.tank[0]=1;
  if((BAT.zeitT-=dt)<=0)BAT.zeit=1;const rdt=dt;dt*=BAT.zeit;BAT.dauer+=dt;
  /* Fahren: v.m ist im Battle eine eigene Kopie, Tempo unabhängig von den Upgrades der Baustelle */
  v.m.fahr=btTempo()/(2.3*moS());if(!BAT.ko){v.yaw+=v.w*dt*2.4}const pvx=(v.x-BAT.px)/rdt,pvz=(v.z-BAT.pz)/rdt;BAT.px=v.x;BAT.pz=v.z;arenaHalt(v,2*(v.g||1));
  for(let i=0;i<BAT.cd.length;i++)BAT.cd[i]=Math.max(0,BAT.cd[i]-dt);for(const k of ['turbo','turboT','sicher','klebt','kaffee','doppel','komboT'])BAT[k]=Math.max(0,BAT[k]-dt);if(!BAT.komboT)BAT.kombo=0;BAT.ruhe+=dt;BAT.rot=Math.max(0,BAT.rot-rdt*1.4);BAT.jubel=Math.max(0,BAT.jubel-rdt*.35);
  if(bp('schild')&&BAT.ruhe>5&&BAT.schild<30*bp('schild'))BAT.schild=Math.min(30*bp('schild'),BAT.schild+18*dt);if(BAT.turboT>0){puff(v.x,rhAt(v.x,v.z)+.6,v.z,1.6,0x8a7a66);btTeile(1,2,v.x,rhAt(v.x,v.z)+1,v.z,[0xff7a1f,0xffd400],4,.3)}
  if(!BAT.ko){btZielen();if(!BAT.wahl&&(K.KeyE||ptr.down||BAT.feuer||BAT.stick&&Math.hypot(BAT.stick.x,BAT.stick.y)>.35))btFeuer()}
  /* Welle: Nachschub fällt in Häppchen */
  if(!BAT.wahl&&!BAT.ko&&BAT.pause>0&&(BAT.pause-=dt)<=0)btWelle();
  const lebt=BAT.feinde.filter(e=>!e.tot).length;if(BAT.warte.length&&(BAT.neu-=dt)<=0&&lebt<Math.min(13,4+BAT.welle*.7)){btNeu(BAT.warte.shift());BAT.neu=BAT.boss?.9:lebt<3?.25:.7}
  if(BAT.lage==='schrottregen'&&BAT.pause<=0&&lebt&&Math.random()<dt*1.1){const q=Math.random()<.45?{x:v.x+pvx*.8,z:v.z+pvz*.8}:btPlatz(0);btWrack(q.x,q.z,1.1,'alle',22+2*BAT.welle,4.5)}
  btStau();for(const e of BAT.feinde)btFeind(e,dt,pvx,pvz);BAT.feinde=BAT.feinde.filter(e=>!e.raus);
  if(BAT.welle&&BAT.pause<=0&&!BAT.wahl&&!BAT.ko&&!BAT.warte.length&&!BAT.feinde.length)btGeschafft();
  btFlug(dt);btUmfeld(dt);btKameraden(dt);btTeileTakt(dt);btFans(BAT.jubel);
  for(const b of BAT.bolzen)if((b.t-=dt)<=0){b.weg=1;b.f()}BAT.bolzen=BAT.bolzen.filter(b=>!b.weg);for(const z of BAT.zahl){z.l-=rdt;z.y+=rdt*2.2}BAT.zahl=BAT.zahl.filter(z=>z.l>0);
  if(BAT.nacht)R.toneMappingExposure=BAT.nacht;
  if(BAT.hp<=0&&!BAT.ko){if(bp('tuev')&&!BAT.tuev){BAT.tuev=1;BAT.p.tuev=0;BAT.hp=BAT.max*.5;BAT.sicher=3;toast('Zweiter TÜV! Weiter geht’s',2.5);beep([392,523,659,784],.07);for(const e of BAT.feinde)if(!e.tot&&!e.boss&&!e.d.flug&&Math.hypot(e.x-v.x,e.z-v.z)<16)btKipp(e);btRing2(v.x,v.z,16)}
    else{BAT.ko=1;BAT.hp=0;BAT.zeit=.3;BAT.zeitT=1.3;BAT.ende=2.2;btRumms(v.x,rhAt(v.x,v.z)+1.5,v.z,0,7,'ich');toast(wahl1(['Dein Bagger ist Schrott! Der Schrottplatz ruft','Totalschaden. Die Versicherung lacht','Aus die Maus. Der Bagger braucht Urlaub']),3);rausch(200,60,1.2,.5)}}
  if(BAT.ko&&(BAT.ende-=rdt)<=0)return btSchluss('');btHud(rdt);btMusik()}
function btGeschafft(){const w=BAT.welle,s=Math.round((10+5*w)*btSchrMal());BAT.schr+=s;for(const d of BAT.drop)d.zu=1;if(BAT.heil&&w>=5)btZaehl('heil');BAT.lage=null;btLicht();
  btHeil(BAT.max*.2);const ab=btAbzeichen();toast(ab.length?'Abzeichen: '+ab.join(', ')+'!':'Welle '+w+' geschafft! '+['Feierabendbier verdient','Der Schrottplatz dankt','Sauber weggeräumt'][w%3]+' +'+s+' Schrauben',2.8);klang(520,1040,.5,.2);BAT.jubel=1;BAT.pause=0;BAT.bolzen.push({t:1.3,f:()=>{if(!BAT.ko)btKarten()}});BAT.pause=99}
/* Druckwelle nur fürs Auge */
const btRing2=(x,z,r,c=0xffffff)=>{const m=btRing(c,.8);m.position.set(x,rhAt(x,z)+.4,z);btAdd(m);BAT.ringe.push({m,x,z,r:1,v:r*2.2,max:r,dmg:0})};
/* Gegner nicht ineinander */
function btStau(){const l=BAT.feinde;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];if(a.tot||b.tot||a.fall>0||b.fall>0||!a.d.flug!==!b.d.flug)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,m=1.7*(a.s+b.s);if(d<m){const q=(m-d)/d*.5,wa=b.boss?1:a.boss?0:.5;a.x-=dx*q*wa*2;a.z-=dz*q*wa*2;b.x+=dx*q*(1-wa)*2;b.z+=dz*q*(1-wa)*2}}}
function btFeind(e,dt,pvx,pvz){const v=V[0],g=e.g,u=g.userData,by=rhAt(e.x,e.z);
  if(e.fall>0){e.fall-=dt;const q=Math.max(0,e.fall-.0)/.95;g.position.set(e.x,by+q*q*46+(e.d.flug||0),e.z);g.rotation.set(q*2,e.yaw,q*1.4,'YXZ');if(e.fall<=0){shake=Math.max(shake,e.boss?.9:.18);rausch(260,60,.3,e.boss?.6:.22);klang(90,40,.25,e.boss?.7:.25);for(let i=0;i<(e.boss?8:2);i++)puff(e.x+(Math.random()-.5)*4,by+.3,e.z+(Math.random()-.5)*4,2);if(e.boss)btRing2(e.x,e.z,14,0xffb700)}return btBirne(e,0)}
  if(e.tot){e.tot-=dt;e.fy-=26*dt;e.y0+=e.fy*dt;if(e.y0<0&&e.fy<0){e.y0=0;e.fy=0}e.x+=e.vx*dt;e.z+=e.vz*dt;arenaHalt(e,1);g.position.set(e.x,rhAt(e.x,e.z)+e.y0+(e.d.flug||0)*Math.max(0,e.tot),e.z);g.rotation.set(g.rotation.x+e.dreh*dt,e.yaw,g.rotation.z+e.dreh*.6*dt,'YXZ');if(e.boss&&Math.random()<dt*9)btRumms(e.x+(Math.random()-.5)*5,by+1+Math.random()*4,e.z+(Math.random()-.5)*5,0,2.5,'ich',{klein:1});
    if(e.tot<=0){const y=by+1+e.y0*.5;btRumms(e.x,y,e.z,0,(e.boss?8:3.2)*e.s,'nix',{klein:!e.boss});btTeile(0,e.boss?45:9,e.x,y,e.z,[0x8a3a20,0x55595c,0x26282a,0xffb700,0x777d82],e.boss?16:9,e.boss?.9:.55);e.raus=1;btFeindWeg(e)}return}
  if(e.brand>0){e.brand-=dt;btTreff(e,(3+BAT.welle*.8)*bp('feuer')*dt,{still:1,krit:0,durch:1});if(Math.random()<dt*12)btTeile(1,1,e.x,by+2,e.z,0xff7a1f,3,.3);if(e.tot)return}
  if(e.kipp>0){e.kipp-=dt;const q=e.kipp>.6?Math.min(1,(2.2-e.kipp)*4):e.kipp/.6;e.x+=e.vx*dt;e.z+=e.vz*dt;e.vx*=.95;e.vz*=.95;arenaHalt(e,1.6*e.s);g.position.set(e.x,rhAt(e.x,e.z)+q*.8*e.s,e.z);g.rotation.set(q*1.75*e.ks,e.yaw,0,'YXZ');if(e.kipp<=0){e.kipp=0;puff(e.x,by,e.z,2)}return}
  const dx=v.x-e.x,dz=v.z-e.z,d=Math.hypot(dx,dz)||1,an=Math.atan2(dz,dx),kof=BAT.lage==='koffein'?1.4:1,wut=e.boss&&e.hp<e.max*.5?1.3:1;let sp=e.d.v*(1+Math.min(.5,.018*BAT.welle))*kof*wut,ziel=an,dr=2.4*kof;const D=(5+1.1*BAT.welle+.04*BAT.welle**2)*(e.gold?1.3:1);e.cd-=dt*kof*wut;
  const weit=()=>d>e.d.soll+5?an:d<e.d.soll-4?an+Math.PI:an+e.kreis*1.4;
  if(e.art==='schrott'){ziel=weit();if(e.cd<=0&&d<55){e.cd=Math.max(1.5,3.6-.1*BAT.welle)+Math.random();const t=d/26;btGerade(e,Math.atan2(v.z+pvz*t*.6-e.z,v.x+pvx*t*.6-e.x),26,D)}}
  else if(e.art==='flitzer'){/* anlaufen, durchziehen, abhauen */if(e.z1===0){if(d<17&&e.cd<=0&&Math.abs(wrap(Math.atan2(-Math.sin(e.yaw),Math.cos(e.yaw))-an))<.5){e.z1=1;e.zt=.45;klang(300,700,.4,.12,{typ:'sawtooth'})}}else if(e.z1===1){sp=.5;dr=5;e.zt-=dt;if(e.zt<=0){e.z1=2;e.zt=.95}}else if(e.z1===2){sp*=2.5;dr=.6;e.zt-=dt;puff(e.x,by+.4,e.z,.8);if(e.zt<=0){e.z1=3;e.zt=1.3}}else{ziel=an+Math.PI+e.kreis*.7;e.zt-=dt;if(e.zt<=0){e.z1=0;e.cd=.3}}}
  else if(e.art==='fass'){sp*=1.1;if(Math.random()<dt*14)btTeile(1,1,e.x,by+3.2*e.s,e.z,[0xffd400,0xfff2a0],3,.2);if(d<8&&(e.qu-=dt)<=0){e.qu=.16;klang(1300,1300,.05,.1,{typ:'square'})}if(d<3.2+1.2*(v.g||1)){e.hp=0;e.tot=.01;e.fy=0;e.y0=0;e.dreh=0;btRumms(e.x,by+1,e.z,D*2.4+12,6,'alle');return}}
  else if(e.art==='walze'){dr=1.1;if(d<30&&d>10)sp*=1.25}
  else if(e.art==='moerser'){ziel=weit();if(e.cd<=0){e.cd=Math.max(2.4,4.4-.08*BAT.welle);const t=1.5,tx=clamp(v.x+pvx*t*.7,ARENA.x-ARENA.r+2,ARENA.x+ARENA.r-2),tz=clamp(v.z+pvz*t*.7,ARENA.z-ARENA.r+2,ARENA.z+ARENA.r-2);btMarke(tx,tz,4.2,t);btWurf(e.x,by+3.4,e.z,tx,tz,t,{form:'fass',ich:false,dmg:D*1.6,rad:4.6});klang(120,60,.25,.35)}}
  else if(e.art==='werkstatt'){ziel=weit();if(e.cd<=0){let k=null,m=.97;for(const q of BAT.feinde)if(q!==e&&btLebt(q)&&Math.hypot(q.x-e.x,q.z-e.z)<20&&q.hp/q.max<m){m=q.hp/q.max;k=q}e.cd=k?.9:.3;if(k){const w=k.max*(k.boss?.02:.12);k.hp=Math.min(k.max,k.hp+w);btText(k.x,3.6,k.z,'+'+Math.round(w),'#5fe07a');btBogen(e.x,by+2.6,e.z,k.x,rhAt(k.x,k.z)+2,k.z,0x43e06a)}else{const f=BAT.feinde.filter(q=>q!==e&&btLebt(q)&&q.art!=='werkstatt').sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(f&&d>14)ziel=Math.atan2(f.z-e.z,f.x-e.x)}}}
  else if(e.art==='drohne'){ziel=weit();if(e.cd<=0&&d<34){e.salve=(e.salve||0)+1;e.cd=e.salve%3?.16:2.3+Math.random();btGerade(e,an+(Math.random()-.5)*.12,24,D*.5,'kugel',0)}}
  else [ziel,sp,dr]=btBoss(e,dt,d,an,sp,D,ziel,dr,wut,weit);
  /* Glut meiden, wenn man sie nicht gerade hineinschubst */
  for(const q of ARENA.a.glut){const gx=ARENA.x+q[0]-e.x,gz=ARENA.z+q[1]-e.z,gd=Math.hypot(gx,gz);if(!e.d.flug&&gd<q[2]+3.5){const ga=Math.atan2(gz,gx);if(Math.abs(wrap(ziel-ga))<1.2)ziel=ga+Math.sign(wrap(ziel-ga)||1)*1.5}}
  const yw=Math.atan2(-Math.sin(ziel),Math.cos(ziel));e.yaw+=clamp(wrap(yw-e.yaw),-dr*dt,dr*dt);const rb=Math.exp(-3*dt),tx=Math.cos(e.yaw)*sp,tz=-Math.sin(e.yaw)*sp;e.vx=tx+(e.vx-tx)*rb;e.vz=tz+(e.vz-tz)*rb;const ox=e.x,oz=e.z;e.x+=e.vx*dt;e.z+=e.vz*dt;
  if(arenaHalt(e,1.6*e.s,!!e.d.flug)){if((e.wand=(e.wand||0)+dt)>.35){e.kreis=-e.kreis;e.wand=0;if(!e.d.soll)e.yaw+=e.kreis*.9}if(e.z1===2&&!e.boss&&Math.hypot(e.x-ox,e.z-oz)<sp*dt*.4){btKipp(e);return}}else e.wand=0;
  /* Zusammenstoß: wer schneller kommt, gewinnt */
  if(!e.d.flug){const rp=1.9*(v.g||1),rr=rp+1.45*e.s;if(d<rr){const nx=-dx/d,nz=-dz/d,tu=BAT.turboT>0,st=pvx*nx+pvz*nz,se=-(e.vx*nx+e.vz*nz),k=rr-d;if(e.boss){v.x-=nx*k;v.z-=nz*k}else{e.x+=nx*k;e.z+=nz*k}arenaHalt(e,1.6*e.s);
      if((e.rt||0)<BAT.dauer){if(st>3&&(tu||st>se*.8)){e.rt=BAT.dauer+.45;btTreff(e,(5+1.6*st)*btRamm()*(tu?2:1)*(1+.05*BAT.welle),{x:v.x,z:v.z,kraft:tu?17:9,ramm:1,durch:1,kipp:1});if(tu&&!e.boss&&e.hp>0&&!e.kipp&&!e.tot)btKipp(e);rausch(300,120,.2,.4);klack(1,e.x,e.z,true);shake=Math.max(shake,.4);btTeile(1,8,(v.x+e.x)/2,by+1.4,(v.z+e.z)/2,[0xffd400,0xffffff],9,.22)}
        else if(se>2.5){e.rt=BAT.dauer+.9;const w=e.art==='flitzer'?(e.z1===2?1.7:.7):e.art==='walze'?1.9:e.boss?2:.6;if(btAua(D*w,e.x,e.z,e.art==='walze'||e.boss?15:9)&&e.z1===2){e.z1=3;e.zt=1.4}rausch(300,120,.2,.3)}}if(e.tot)return}}
  e.bt=Math.max(0,e.bt-dt);const q=e.s*(1+e.bt*1.4),fl=e.d.flug?e.d.flug+Math.sin(time*3+e.ph)*.35:0;g.scale.set(q,e.s*(1-e.bt*1.1),q);g.position.set(e.x,rhAt(e.x,e.z)+fl+(e.d.flug?0:Math.abs(Math.sin(time*11+e.ph))*.05*Math.min(6,sp)),e.z);g.rotation.set(e.d.flug?.1*Math.sin(time*4+e.ph):Math.sin(time*13+e.ph)*.02,e.yaw,e.art==='flitzer'&&e.z1===1?.16:0,'YXZ');
  if(u.rotor)for(const r of u.rotor)r.rotation.y+=dt*34;if(u.trommel)u.trommel.rotation.x+=dt*(e.mu==='beton'?9:2.5);btBirne(e,dt);if(e.hp<e.max*.35&&Math.random()<dt*5)puff(e.x,by+2.6*e.s,e.z,1.2,0x2a2624)}
/* Die Kugel vom Abrissbirnator */
function btBirne(e,dt){const u=e.g.userData;if(!u.birne)return;const weg=e.fall>0||e.tot,r=e.mu==='kreisel'?12:6.5;e.br=damp(e.br,r,2.5,dt);e.ba+=dt*(e.mu==='kreisel'?3.1:1.5);const x=e.x+Math.cos(e.ba)*e.br,z=e.z+Math.sin(e.ba)*e.br,y=rhAt(e.x,e.z)+1.5;u.birne.visible=u.kette.visible=!weg;if(weg)return;u.birne.position.set(x,y,z);u.birne.rotation.y-=dt*4;const ty=rhAt(e.x,e.z)+8.5;u.kette.position.set(e.x,ty,e.z);u.kette.scale.x=Math.hypot(e.br,ty-y);u.kette.rotation.set(0,-e.ba,Math.atan2(y-ty,e.br),'YXZ');
  const v=V[0];if((e.auaT-=dt)<=0&&Math.hypot(v.x-x,v.z-z)<1.3+1.7*(v.g||1)&&btAua((9+1.2*BAT.welle)*1.4,x,z,20)){e.auaT=.8;klack(1,x,z,true)}for(const f of BAT.fass)if(!f.weg&&Math.hypot(f.x-x,f.z-z)<1.9)btZuend(f)}
/* Bosse: ein Muster nach dem anderen. Unter der Hälfte werden sie wütend */
function btBoss(e,dt,d,an,sp,D,ziel,dr,wut,weit){const v=V[0],B=BT_BOSS[e.bi],by=rhAt(e.x,e.z),u=e.g.userData;ziel=weit();if(wut>1&&!e.wuetend){e.wuetend=1;toast(e.name+' ist jetzt richtig sauer!',2);klang(70,140,.8,.5,{typ:'sawtooth'});btRing2(e.x,e.z,18,0xff3b2f);shake=.7}
  e.mt-=dt*wut;if(!e.mu){if(e.mt<=0){e.mu=B.m[e.mi++%B.m.length];e.mz=0;e.mt={faecher:1.5,ring:.8,rufen:.8,sturm:2.3,beton:2.2,kreisel:4.2,spirale:2.6,welle:1.9,moerser:2}[e.mu];if(e.mu==='sturm'){btText(e.x,6,e.z,'!','#ff3b2f',3);klang(200,500,.6,.3,{typ:'sawtooth'})}}}
  else{const oft=n=>{e.mz-=dt*wut;if(e.mz<=0){e.mz=n;return true}};
    if(e.mu==='faecher'){sp*=.4;if(oft(.7)){const n=wut>1?7:5;for(let i=0;i<n;i++)btGerade(e,an+(i-(n-1)/2)*.2,20,D*.9);rausch(1200,300,.3,.35)}}
    else if(e.mu==='spirale'){sp=0;if(oft(.11)){e.sa=(e.sa||0)+.42;for(let k=0;k<(wut>1?3:2);k++)btGerade(e,e.sa+k*6.283/(wut>1?3:2),15,D*.6,'kugel',0);klang(500,300,.05,.12,{typ:'square'})}}
    else if(e.mu==='rufen'){sp=0;if(oft(9)){const l=BAT.feinde.filter(q=>!q.tot).length;for(let i=0;i<Math.min(3,10-l);i++)btNeu(wahl1(['flitzer','fass','schrott']));toast(wahl1(['Verstärkung!','Holt ihn euch, Jungs!','Azubis nach vorn!']),1.2)}}
    else if(e.mu==='sturm'){if(e.mt>1.6){sp=0;dr=6;ziel=an;puff(e.x,by+.3,e.z,1.8)}else{sp=19;dr=.5;ziel=an;if(Math.random()<dt*20)puff(e.x,by+.3,e.z,2);for(const f of BAT.fass)if(!f.weg&&Math.hypot(f.x-e.x,f.z-e.z)<3.4)btZuend(f)}}
    else if(e.mu==='beton'){sp*=.5;if(oft(.42)){const r=Math.random()*5,b=Math.random()*6.283,o={x:v.x+Math.cos(b)*r,z:v.z+Math.sin(b)*r};arenaHalt(o,1);btMarke(o.x,o.z,3.4,1.15);btWurf(e.x,by+4.5,e.z,o.x,o.z,1.15,{form:'beton',ich:false,dmg:D*.8,rad:3.4,klebt:1});klang(150,80,.2,.3)}}
    else if(e.mu==='moerser'){sp*=.4;if(oft(.3)){const r=2+Math.random()*9,b=Math.random()*6.283,o={x:v.x+Math.cos(b)*r,z:v.z+Math.sin(b)*r};arenaHalt(o,1);btMarke(o.x,o.z,4,1.3);btWurf(e.x,by+7,e.z,o.x,o.z,1.3,{form:'fass',ich:false,dmg:D*1.3,rad:4.4})}}
    else if(e.mu==='kreisel')ziel=an;
    else if(e.mu==='welle'){sp=0;const q=e.mt;if(u.stempel)u.stempel.position.y=q>1?lerp(3,4.6,Math.min(1,(1.9-q)/.8)):q>.85?lerp(2.3,4.6,(q-.85)/.15):2.3;if(q<.85&&!e.mz){e.mz=1;const m=btRing(0xff7a1f,.95,.93);m.position.set(e.x,by+.5,e.z);btAdd(m);BAT.ringe.push({m,x:e.x,z:e.z,r:2,v:17,max:46,dmg:D*1.6});rausch(200,50,.7,.7);klang(70,30,.8,.9);shake=.9}}
    if(e.mt<=0){e.mu='';e.mt=wut>1?.7:1.2;if(u.stempel)u.stempel.position.y=4.2}}
  return[ziel,sp,dr]}
/* Alles, was fliegt */
function btFlug(dt){const v=V[0],vg=v.g||1,vy=rhAt(v.x,v.z);for(const r of BAT.rak){r.t-=dt;
    if(r.ich&&bp('such')&&!r.bogen){let b=null,bd=24;const a=Math.atan2(r.vz,r.vx);for(const e of BAT.feinde)if(btLebt(e)&&!r.alt.has(e)){const D=Math.hypot(e.x-r.x,e.z-r.z);if(D<bd&&Math.abs(wrap(Math.atan2(e.z-r.z,e.x-r.x)-a))<1){bd=D;b=e}}if(b){const s=Math.hypot(r.vx,r.vz),n=a+clamp(wrap(Math.atan2(b.z-r.z,b.x-r.x)-a),-1.7*bp('such')*dt,1.7*bp('such')*dt);r.vx=Math.cos(n)*s;r.vz=Math.sin(n)*s}}
    r.vy-=r.g*dt;const ox=r.x,oz=r.z;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;const b=inMap(r.x,r.z)?rhAt(r.x,r.z):ARENA.y;let platt=r.t<=0;
    if(r.huepf){if(r.y<b+.6&&r.vy<0){r.y=b+.6;r.vy=5.5}if(arenaTrifft(r.x,r.y,r.z)){if(arenaTrifft(r.x,r.y,oz))r.vx*=-1;else r.vz*=-1;r.x=ox;r.z=oz;r.alt.clear();if(--r.huepf<=0)platt=true;klang(130,220,.1,.2)}}else if(r.y<b+.15||!r.bogen&&arenaTrifft(r.x,r.y,r.z))platt=true;
    r.m.position.set(r.x,r.y,r.z);if(r.form==='reifen'||r.bogen)r.m.rotation.set(0,Math.atan2(-r.vz,r.vx),r.t*-11,'YXZ');else r.m.rotation.set(0,Math.atan2(-r.vz,r.vx),Math.atan2(r.vy,Math.hypot(r.vx,r.vz)),'YZX');
    if((r.form==='rakete'||r.form==='feind')&&(r.qt-=dt)<=0){r.qt=.06;puff(r.x,r.y,r.z,.55);btTeile(1,1,r.x,r.y,r.z,0xff9a3c,1.5,.2)}
    if(!platt&&!r.bogen){for(const f of BAT.fass)if(!f.weg&&(r.ich||r.rad)&&Math.abs(f.x-r.x)<1.2&&Math.abs(f.z-r.z)<1.2&&r.y<b+2.6){if(r.rad||(f.hp-=r.dmg)<=0)btZuend(f);if(!r.durch)platt=true}
      if(r.ich){for(const e of BAT.feinde){if(!btLebt(e)||r.alt.has(e))continue;const D=Math.hypot(e.x-r.x,e.z-r.z),fy=rhAt(e.x,e.z)+(e.d.flug||0);if(D<1.9*e.s+(r.durch?.5:0)&&r.y<fy+4.6*e.s&&r.y>fy-2.8){if(r.rad)platt=true;else{btTreff(e,r.dmg,{x:ox-r.vx*.05,z:oz-r.vz*.05,kraft:r.kraft||.6});btTeile(1,3,r.x,r.y,r.z,[0xffd400,0xffffff],6,.18);if(r.durch){r.alt.add(e);rausch(400,150,.12,.25)}else{platt=true;if(r.form==='niete')klack(.25,e.x,e.z,true)}}if(platt)break}}}
      else if(Math.hypot(v.x-r.x,v.z-r.z)<2*vg&&r.y<vy+4*vg){if(!r.rad){btAua(r.dmg,r.x,r.z,2);r.t=-1;scene.remove(r.m);continue}platt=true}}
    if(platt){r.t=-1;scene.remove(r.m);if(r.rad){if(r.klebt){for(let i=0;i<4;i++)puff(r.x,b+.4,r.z,1.6,0x9a9a95);btTeile(0,6,r.x,b+.5,r.z,0x9a9a95,6,.5);rausch(300,90,.25,.35);if(Math.hypot(v.x-r.x,v.z-r.z)<r.rad+1)btAua(r.dmg,r.x,r.z,0);btPfuetze(r.x,r.z,3.6,6,'beton','sie')}else btRumms(r.x,Math.max(r.y,b+.3),r.z,r.dmg,r.rad,r.ich?'ich':'sie');if(r.pf)btPfuetze(r.x,r.z,r.rad*.62,3.6,'feuer','ich',(9+2*BAT.welle)*btSchaden())}else if(r.t<=0&&r.form!=='kugel')btTeile(1,1,r.x,r.y,r.z,0xffd400,3,.15)}}
  BAT.rak=BAT.rak.filter(r=>r.t>=0);}
/* Marken, Pfützen, Ringe, Regen, Beute, Glut */
function btUmfeld(dt){const v=V[0],vr=1.5*(v.g||1);
  for(const m of BAT.mark){m.t-=dt;m.b.scale.setScalar(Math.max(.01,1-m.t/m.t0));if(m.t<=0)scene.remove(m.m)}BAT.mark=BAT.mark.filter(m=>m.t>0);
  for(const p of BAT.pf){p.t-=dt;p.m.scale.setScalar(p.r*Math.min(1,p.t*1.5,(p.t0-p.t)*6+.2));const nah=Math.hypot(v.x-p.x,v.z-p.z)<p.r+vr*.4;if(p.art==='feuer'){if(Math.random()<dt*p.r*4){const a=Math.random()*6.283,r=Math.random()*p.r;btTeile(1,1,p.x+Math.cos(a)*r,rhAt(p.x,p.z)+.3,p.z+Math.sin(a)*r,[0xff7a1f,0xffd400],3.5,.4)}if((p.q-=dt)<=0){p.q=.3;if(p.wer!=='sie')for(const e of BAT.feinde)if(btLebt(e)&&!e.d.flug&&Math.hypot(e.x-p.x,e.z-p.z)<p.r+e.s)btTreff(e,p.dps*.3,{still:1,krit:0,durch:1});if(p.wer!=='ich'&&nah)btAua(3+.4*BAT.welle,p.x,p.z,0)}}else if(nah&&BAT.turboT<=0)BAT.klebt=.3;if(p.t<=0)scene.remove(p.m)}BAT.pf=BAT.pf.filter(p=>p.t>0);
  for(const r of BAT.ringe){r.r+=r.v*dt;r.m.scale.set(r.r,1,r.r);if(r.dmg&&!r.hit&&Math.abs(Math.hypot(v.x-r.x,v.z-r.z)-r.r)<1.3){if(btAua(r.dmg,r.x,r.z,16))r.hit=1}if(r.r>r.max){scene.remove(r.m);r.weg=1}}BAT.ringe=BAT.ringe.filter(r=>!r.weg);
  for(const w of BAT.regen){w.t-=dt;if(w.t<.55){w.m.position.y=rhAt(w.x,w.z)+Math.max(0,w.t)*85;w.m.rotation.x+=dt*5}if(w.t<=0){scene.remove(w.m);btRumms(w.x,rhAt(w.x,w.z)+1,w.z,w.dmg,w.rad,w.wer,{regen:1});btTeile(0,6,w.x,rhAt(w.x,w.z)+1,w.z,[0x9b2d20,0x2a5a8a,0x55595c],10,.6)}}BAT.regen=BAT.regen.filter(w=>w.t>0);
  const zug=5+1.6*BS.mod[6]+4*bp('mag');for(const d of BAT.drop){d.t-=dt;const dx=v.x-d.x,dz=v.z-d.z,q=Math.hypot(dx,dz)||1;if(d.h>.9||d.vy>0){d.vy-=24*dt;d.h=Math.max(.9,d.h+d.vy*dt);d.x+=d.vx*dt;d.z+=d.vz*dt;arenaHalt(d,.6)}else d.vy=0;if(d.zu||q<zug){const s=(d.zu?34:16+8*(1-q/zug))*dt;d.x+=dx/q*Math.min(s,q);d.z+=dz/q*Math.min(s,q)}d.m.position.set(d.x,rhAt(d.x,d.z)+d.h+Math.sin(time*4+d.ph)*.14,d.z);d.m.rotation.y+=dt*3.4;d.m.visible=d.t>3||(d.t*6|0)%2>0;if(q<1.4+vr){btNimm(d);d.t=-1}if(d.t<=0)scene.remove(d.m)}BAT.drop=BAT.drop.filter(d=>d.t>0);
  for(const f of BAT.fx){f.t-=dt;const q=1-f.t/f.t0;if(f.r){f.m.scale.setScalar(f.r*(.3+q*.9));f.m.material.opacity=.9*(1-q)}if(f.t<=0){scene.remove(f.m);if(f.r)f.m.material.dispose()}}BAT.fx=BAT.fx.filter(f=>f.t>0);
  if((BAT.aufT-=dt)<=0){BAT.aufT=.25;for(const g of ARENA.a.glut){const x=ARENA.x+g[0],z=ARENA.z+g[1];if(Math.random()<.5)btTeile(1,1,x+(Math.random()-.5)*g[2],ARENA.y+.4,z+(Math.random()-.5)*g[2],[0xff7a1f,0xffd400],7,.4);if(Math.hypot(v.x-x,v.z-z)<g[2]-.3)btAua(3+.3*BAT.welle,x,z,0);for(const e of BAT.feinde)if(btLebt(e)&&!e.d.flug&&!e.boss&&Math.hypot(e.x-x,e.z-z)<g[2]-.2)btTreff(e,e.max*.06+4,{still:1,krit:0,durch:1})}}}
function btKameraden(dt){const v=V[0],g=v.g||1,y=rhAt(v.x,v.z);for(const k of BAT.kamer){const a=time*(k.f==='saege'?2.6:1.1)+k.i*6.283/k.n;if(k.f==='saege'){const r=4.6*g+.6,x=v.x+Math.cos(a)*r,z=v.z+Math.sin(a)*r;k.m.position.set(x,y+1.3,z);k.m.rotation.y-=dt*18;for(const e of BAT.feinde)if(btLebt(e)&&Math.hypot(e.x-x,e.z-z)<1+1.5*e.s&&!((k.hit.get(e)||0)>BAT.dauer)){k.hit.set(e,BAT.dauer+.4);btTreff(e,(9+1.4*BAT.welle)*btSchaden(),{x,z,kraft:3,durch:1});rausch(3000,1500,.1,.18)}}
    else{const x=v.x+Math.cos(a)*3.4*g,z=v.z+Math.sin(a)*3.4*g,yy=y+5*g+Math.sin(time*3+k.i)*.4;let b=null,bd=32;for(const e of BAT.feinde)if(btLebt(e)){const D=Math.hypot(e.x-x,e.z-z);if(D<bd){bd=D;b=e}}k.m.position.set(x,yy,z);if(b){const w=Math.atan2(b.z-z,b.x-x);k.m.rotation.y=-w;if((k.cd-=dt)<=0&&!BAT.wahl){k.cd=.5;const s=50,h=rhAt(b.x,b.z)+(b.d.flug||0)+1.2;btSchuss({form:'niete',x,y:yy,z,vx:Math.cos(w)*s,vy:(h-yy)/Math.max(3,bd)*s,vz:Math.sin(w)*s,t:.9,ich:true,rad:0,dmg:(4+.7*BAT.welle)*btSchaden()});klang(900,600,.04,.05,{typ:'square'})}}else k.m.rotation.y=-a-1.57}}}
/* ---- Tasten ---- Liefert true, wenn die Taste im Battle vergeben ist */
function btTaste(c){const n=/^(?:Digit|Numpad)([1-9])$/.exec(c);if(n){BAT.wahl?btKarteNimm(n[1]-1):btWaffe(n[1]-1);return true}if(c==='Space')btTurbo();else if(c==='KeyR')btRegen();else if(c==='KeyQ')btWaffeWeiter();else if(c==='KeyF')btAufgeben();return c!=='KeyC'}
function btAufgeben(){if(BAT.auf>performance.now())return btSchluss('Aufgegeben. Der Schrottplatz lacht');BAT.auf=performance.now()+2500;toast('Nochmal F zum Aufgeben',2)}
const btTasten=()=>[['Maus','Feuer'],['Q','Waffe'],['F','Aufgeben',btAufgeben]]; // Turbo und Schrottregen tragen ihre Taste selbst
/* Controller: links fahren, rechts zielen und feuern, A Turbo, X Schrottregen, LB und RB Waffe */
function btPad(p,neu){joy.x=p.lx;joy.y=clamp(-p.ly,-1,1);const m=Math.hypot(p.rx,p.ry);BAT.stick=m>.2?{x:p.rx,y:-p.ry}:null;BAT.auto=true;BAT.feuer=p.b[7]>.4;if(BAT.wahl){if(neu(2))btKarteNimm(0);else if(neu(0))btKarteNimm(1);else if(neu(1))btKarteNimm(2);return}if(neu(0))btTurbo();if(neu(2))btRegen();if(neu(5))btWaffeWeiter();if(neu(4))btWaffeWeiter(-1)}
/* ---------- Arena: Plattform hoch über der Kartenmitte ----------
   Läuft über die Brücken-Fahrbahn dk (hAt/rhAt liefern dort die Plattform). Vorher werden dk und grT gemerkt und danach zurückgelegt,
   grT=h sperrt das Graben, damit die Welt darunter heil bleibt. Der Bagger kommt hinterher an seinen alten Platz. Die Arenen stehen in BT_ARENA */
const ARENA={an:false,x:0,z:0,r:48,y:0,g:null,alt:null,k:null,a:BT_ARENA[0],heim:null};
function arenaHoehe(x,z){let y=0;for(const [rx,rz,s] of ARENA.a.ramp){const lx=(x-rx)*s,lz=Math.abs(z-rz);if(lz<5){if(lx>-6&&lx<6)y=Math.max(y,3.2);else if(lx>=6&&lx<14)y=Math.max(y,3.2*(14-lx)/8)}}return y}
function arenaAuf(){const v=V[0],A=ARENA.a=BT_ARENA[BS.ar];ARENA.x=0;ARENA.z=(Z0+Z1)/2;const R=ARENA.r+4,ks=[];let top=-99;for(let z=ARENA.z-R;z<=ARENA.z+R;z+=C)for(let x=-R;x<=R;x+=C){const k=cell(x,z);if(k<0)continue;ks.push(k);top=Math.max(top,h[k])}
  ARENA.y=top+35;ARENA.k=ks;ARENA.alt=[Float32Array.from(ks,k=>dk[k]),Float32Array.from(ks,k=>grT[k]),dkN];
  for(const k of ks){const i=k%N,j=k/N|0,x=i*C-H,z=j*C+Z0;dk[k]=ARENA.y+arenaHoehe(x-ARENA.x,z-ARENA.z);grT[k]=Math.max(grT[k],h[k])}dkN=1;
  /* Bild: Boden mit Rampen, Wände mit Warnstreifen, Container als Deckung */
  const g=new THREE.Group(),S=ARENA.r+4,pg=new THREE.PlaneGeometry(2*S,2*S,96,96).rotateX(-Math.PI/2),p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,arenaHoehe(p.getX(i),p.getZ(i))+.03);pg.computeVertexNormals();
  const boden=new THREE.Mesh(pg,arenaBoden(pg,A.boden));boden.receiveShadow=true;g.add(boden);if(!A.glut.length&&A.ramp.length){const ring=new THREE.Mesh(new THREE.RingGeometry(7,7.6,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffb700}));ring.position.y=.06;g.add(ring)}
  for(const [x,z,r] of A.glut){const a=btScheibe(0xff6a14,1),b=btScheibe(0xffc23c,1),c=new THREE.Mesh(new THREE.TorusGeometry(r+.15,.4,6,32).rotateX(Math.PI/2),btMat(0x2b2523));a.position.set(x,.07,z);a.scale.setScalar(r);b.position.set(x,.09,z);b.scale.setScalar(r*.55);c.position.set(x,.1,z);g.add(a,b,c)}
  const cv=document.createElement('canvas');cv.width=64;cv.height=16;const cx=cv.getContext('2d');for(let i=0;i<8;i++){cx.fillStyle=i%2?'#1f1a15':'#ffb700';cx.beginPath();cx.moveTo(i*8,16);cx.lineTo(i*8+8,16);cx.lineTo(i*8+16,0);cx.lineTo(i*8+8,0);cx.fill()}const tx=new THREE.CanvasTexture(cv);tx.wrapS=THREE.RepeatWrapping;tx.repeat.set(12,1);
  arenaWaende(g,S,tx);
  const farben=[0xb3402a,0x2c6fb3,0x37622b,0xc98a1e];A.box.forEach(([bx,bz,w,d],i)=>{const c=btKlotz(g,w,2.6,d,farben[i%4],bx,1.3,bz),n=Math.max(2,Math.round(Math.max(w,d)/2.4));for(let r=-n;r<=n;r++)btKlotz(c,w>d?.06:w+.04,2.2,w>d?d+.04:.06,0x222222,w>d?r*w/(2*n+1):0,0,w>d?0:r*d/(2*n+1))});
  arenaUmgebung(g,S,A);g.position.set(ARENA.x,ARENA.y,ARENA.z);btAdd(g);ARENA.g=g;if(btUnten)btUnten.position.set(ARENA.x,ARENA.y-60,ARENA.z);ARENA.heim=[v.x,v.z,v.yaw];btSetz(v,ARENA.x-32,ARENA.z+(A.box.some(q=>q[0]<-30&&Math.abs(q[1])<5)?8:0),0);ARENA.an=true}
function btSetz(v,x,z,yaw){Object.assign(v,{x,z,yaw,v:0,w:0,kx:0,kz:0});v.y=v.gy=rhAt(x,z)}
/* Was nur zu dieser Arena gehört, gibt den Grafikspeicher zurück. Geteilte Formen und Farben (BT_GEO, BT_GUSS, BT_MATS) bleiben */
function arenaZu(){if(!ARENA.an)return;ARENA.an=false;const [d,g,n]=ARENA.alt;ARENA.k.forEach((k,i)=>{dk[k]=d[i];grT[k]=g[i]});dkN=n;scene.remove(ARENA.g);const da=new Set([...Object.values(BT_GEO),...Object.values(BT_GUSS),...Object.values(BT_MATS),BT_FARB]);ARENA.g.traverse(o=>{if(!o.isMesh)return;if(!da.has(o.geometry))o.geometry.dispose();if(!da.has(o.material)){o.material.map?.dispose();o.material.dispose()}});BT_FANS.im=null;ARENA.g=null;const v=V[0];if(ARENA.heim)btSetz(v,...ARENA.heim)}
/* Wände und Container halten alles drin oder draußen. hoch: fliegt über Container */
function arenaHalt(o,r,hoch){if(!ARENA.an)return false;const m=ARENA.r-r,lx=o.x-ARENA.x,lz=o.z-ARENA.z;let hit=false;if(Math.abs(lx)>m){o.x=ARENA.x+Math.sign(lx)*m;hit=true}if(Math.abs(lz)>m){o.z=ARENA.z+Math.sign(lz)*m;hit=true}
  if(!hoch)for(const [bx,bz,w,d] of ARENA.a.box){const qx=o.x-ARENA.x-bx,qz=o.z-ARENA.z-bz,ex=w/2+r-Math.abs(qx),ez=d/2+r-Math.abs(qz);if(ex>0&&ez>0){if(ex<ez)o.x+=(Math.sign(qx)||1)*ex;else o.z+=(Math.sign(qz)||1)*ez;hit=true}}return hit}
const arenaTrifft=(x,y,z)=>ARENA.an&&(Math.abs(x-ARENA.x)>ARENA.r+3.5||Math.abs(z-ARENA.z)>ARENA.r+3.5||y<ARENA.y+6&&Math.abs(x-ARENA.x)>ARENA.r+.5||y<ARENA.y+6&&Math.abs(z-ARENA.z)>ARENA.r+.5||y<ARENA.y+2.6&&ARENA.a.box.some(([bx,bz,w,d])=>Math.abs(x-ARENA.x-bx)<w/2&&Math.abs(z-ARENA.z-bz)<d/2));
addEventListener('pagehide',()=>{if(BAT.an)btEnde('')},{capture:true});
/* ---------- Eigene Battle-Karte ----------
   Die Kamera sieht im Battle nur Ebene 1: Arena, Battle-Bagger, Gegner, Himmel, Licht, Staub und ein Boden tief unten. Die Baustelle bleibt unsichtbar stehen.
   Gefahren wird der Bagger aus BT_BAGGER, der eigene kommt danach samt Auswahl (S.wahl) und Tank zurück. Gespeichert wird im Battle nichts (save() fragt BAT.an) */
const btL1=o=>o.traverse(q=>q.layers.enable(1));
function btAdd(o){scene.add(o);btL1(o);return o}
let btUnten=null;
function btKarte(an){const v=V[0],f=sky.material.uniforms.f.value;
  if(an){const A=BT_ARENA[BS.ar];BAT.alt={id:v.m.id,wahl:S.wahl[0],tank:S.tank[0],aus:v.aus,hand:v.hand,f:f.clone(),nebel:scene.fog.color.clone(),exp:R.toneMappingExposure,orb:[orb.yaw,orb.pitch,orb.d]};nimm(0,btBag().id||MODELLE[0][0].id,true);v.m={...v.m,hyd:4};btL1(v.root);btL1(sky);scene.traverse(q=>{if(q.isLight)q.layers.enable(1)});for(const d of dust)btL1(d.s);
    if(A.himmel){f.set(...A.himmel);scene.fog.color.setHex(A.nebel)}if(!btUnten){btUnten=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000).rotateX(-Math.PI/2),btMat(0x3a332c));btUnten.layers.set(1)}btUnten.position.set(0,-9999,0);scene.add(btUnten);cam.layers.set(1);btLicht()}
  else{cam.layers.set(0);if(btUnten)scene.remove(btUnten);const a=BAT.alt;if(a){nimm(0,a.id,true);S.wahl[0]=a.wahl;S.tank[0]=a.tank;v.aus=a.aus;v.hand=a.hand;f.copy(a.f);scene.fog.color.copy(a.nebel);R.toneMappingExposure=a.exp;[orb.yaw,orb.pitch,orb.d]=a.orb;BAT.alt=null;BAT.nacht=0;tagK=''}}}
/* Licht je Arena und Lage */
function btLicht(){const e=BAT.alt?BAT.alt.exp:1.12;BAT.nacht=BAT.lage==='nacht'?.34:BS.ar===1?Math.min(e,.82):Math.max(e,.75);R.toneMappingExposure=BAT.nacht}
