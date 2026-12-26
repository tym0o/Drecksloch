/* ---------- Freie Bauplätze in Grauhausen ----------
   Sechs Grundstücke. Am Bauschild sucht man aus, was hin soll: Haus, Wandfarbe, Dachfarbe, Garten (Listen in haeuser.js), mit Vorschau in echt.
   Jeder Platz ist ein Bauprojekt mit frei:1 in PROJ: altes Haus weg, Schutt weg, Fundament ausheben, dann die Fuhren. Das Haus ist ein Gebäude wie die Altbauten (abNeu), man kann es also genauso wieder abreißen.
   Gespeichert: W.haus={Platz:{h:[Haus, Wand, Dach, Garten] was steht, n:dasselbe für das, was geplant ist}, s:1 baut man selbst, 0 macht der Bautrupp}, f:1 Straßenfest gefeiert}, Fortschritt in W.proj, kaputte Teile in W.abr.
   Die Plätze selbst (BPL) stehen in stadt.js: id nie ändern, Neues nur hinten anhängen. o.nr im Mehrspieler: 100 + Platz */
/* Wer in welchem Haus wohnt: Name (leer: der vom Platz) und wie er aussieht (figur.js) */
const BP_LEUTE=[['',[2,4,0,1,0,0,3,3,5,10,0]],['',[3,2,1,5,2,3,2,2,10,10,0]],['Die drei Kapitäne',[2,3,2,5,2,0,3,3,6,5,0]],['Bäckermeister Krümel',[3,6,0,2,1,0,1,6,6,5,0]],['Direktorin Knete',[8,5,3,0,0,1,5,5,5,5,0]],['Hotelchef Goldmann',[8,2,1,3,1,0,5,2,5,5,0]],['Müllerin Mehlwurm',[2,6,0,4,0,3,1,3,6,10,2]],['Graf Koks von der Halde',[6,1,0,5,2,0,5,7,7,5,4]]];
const bpWer=p=>BP_LEUTE[bpC(p)[0]][0]||p.wer;
const bpCfg=c=>Array.isArray(c)&&c.length===4&&[HAUS_ART,HAUS_WAND,HAUS_DACH,HAUS_GARTEN].every((l,i)=>Number.isInteger(c[i])&&c[i]>=0&&c[i]<l.length)?c.slice():null;
const bpLies=o=>{const n={};if(o&&typeof o==='object'){for(const p of BPL){const q=o[p.id],a=q&&bpCfg(q.h),b=q&&bpCfg(q.n);if(a||b)n[p.id]={h:a||null,n:b||null,s:q.s===0?0:1}}if(o.f)n.f=1}return n};
const bpE=p=>{if(!W.haus||typeof W.haus!=='object')W.haus={};return W.haus[p.id]||(W.haus[p.id]={h:null,n:null,s:1})};
/* Was gerade gilt: erst das Geplante, sonst das, was steht */
const bpC=p=>{const e=map===10&&W.haus&&W.haus[p.id];return e&&(e.n||e.h)||[BPL.indexOf(p)%HAUS_ART.length,0,0,1]},bpA=p=>HAUS_ART[bpC(p)[0]];
const bpProj=p=>{const s=map===10&&W.proj&&W.proj[p.id];return s&&!s.weg?s:null},bpLaeuft=p=>{const s=bpProj(p);return!!s&&!s.f};
const bpDr=(p,x,z)=>p.dr===1?[z,-x]:p.dr===2?[-x,-z]:p.dr===3?[-z,x]:[x,z],bpOrt=(p,x,z)=>{const [a,b]=bpDr(p,x,z);return[p.x+a,p.z+b]};
const bpSteht=p=>{const e=W.haus&&W.haus[p.id];return!!(e&&e.h&&p.o&&!p.o.bau&&abProz(p.o)<.5)},bpZahl=()=>map===10?BPL.filter(bpSteht).length:0;

/* ---- Jeder Platz als Bauprojekt. Name, Lohn und Fuhren richten sich nach dem Haus, das geplant ist ---- */
for(const p of BPL){const hinten=(a,b)=>bpOrt(p,a,b),d={id:p.id,map:10,frei:1,p,ruf:3,weit:480,kinoT:7,dreh:p.dr*1.5708,schild:hinten(6.6,10.7),kran:p.kran,sperren:[[p.x,p.z,BP_R,BP_R,0,1]],
    get name(){return bpA(p).n},get titel(){return bpA(p).n},get giver(){return bpWer(p)},get lohn(){return bpA(p).lohn},get kranG(){return bpA(p).kran||1.3},get r(){return 15+(bpA(p).hohe||10)*.55},get mitte(){return[p.x,1+(bpA(p).hohe||10)*.42,p.z]},
    get text(){return bpA(p).t+'. '+p.ort+'.'},
    schritte:[nbAb('Altes Haus abreißen','Alles erlaubt, der Garten darf auch weg',[p.x,p.z]),nbSchutt(),{art:'tief',t:'Fundament ausheben',kurz:'Rot muss raus',tipp:'Acht mal sieben Meter, einen halben Meter tief. Den Dreck einfach daneben kippen, der Beton schluckt ihn',z:[p.x,p.z,p.dr%2?3.5:4,p.dr%2?4:3.5,0,.15],an:r=>bpRaus(r),sofort:r=>bpRaus(r)}]};
  PROJ.push(d);Object.defineProperty(FUHREN,p.id,{enumerable:true,get:()=>bpA(p).fuhren});FU_ORT[p.id]=[...bpOrt(p,-4.6,7.2),4.6]}

/* ---- Das Haus hinstellen ---- */
function bpNeu(p,c,schau){const a=HAUS_ART[c[0]],f={w:HAUS_WAND[c[1]][0],d:HAUS_DACH[c[2]][0]},o=abNeu({id:p.id,x:p.x,y:1,z:p.z,schutt:a.schutt,schnitte:a.schnitte,reserve:a.reserve||2.7,dicht:true,schau,bau(b){b.licht=.7;b.sauber=true;b.drehe(p.dr,()=>{a.bau(b,f);b.ph=a.fuhren.length-1;hsGrund(b,a);HAUS_GARTEN[c[3]].bau(b,a.L,a.R)})}});
  o.nr=100+BPL.indexOf(p);o.platz=p;o.a=a;if(a.nabe){const [x,z]=bpDr(p,a.nabe[0],a.nabe[2]),[u,v]=bpDr(p,0,1);o.nabe=[x,a.nabe[1],z];o.achse=[u,0,v]}bpKern(o);return o}
const bpWegO=o=>{scene.remove(o.g);o.G.dispose();o.L.dispose();o.tex.dispose();for(const k of ['m','d','l'])o.M[k].dispose()};
/* Was auf dem Platz stehen soll: {c, bau} oder null */
const bpSoll=p=>{const e=W.haus&&W.haus[p.id],s=bpProj(p);return s&&!s.f&&s.s>=BP_N?{c:bpC(p),bau:true}:e&&e.h?{c:e.h,bau:false}:null};
/* Abgleich: läuft oft, tut aber nur was, wenn sich etwas geändert hat. Beim Gast zieht er nach, was der Gastgeber gebaut hat */
function bpStell(p){const z=bpSoll(p),key=z?z.c.join():'';if(p.o&&p.key!==key){const i=abL.indexOf(p.o);for(const k of abK.slice())if(k.o===p.o)abKWeg(k);if(i>=0)abL.splice(i,1);bpWegO(p.o);p.o=null;if(!z)bpFrei(p)}if(!z)return;
  if(!p.o){const o=p.o=bpNeu(p,z.c);p.key=key;p.aus=0;abL.push(o);scene.add(o.g);o.bau=false;if(z.bau)bpBauAn(o);bpFest(p);if(!z.bau){abLesen(o,NET.gast?bpPost[o.nr]&&bpPost[o.nr][0]===key?bpPost[o.nr][1]:'':W.abr?.[p.id]);p.aus=o.weg>o.n*.08?1:0}}
  else if(p.o.bau!==z.bau){if(z.bau)bpBauAn(p.o);else bpBauAus(p.o)}}
const bpPost={}; // Gast: Schaden, der vor dem Haus ankam
/* Der Boden unter Haus und Garten ist eben und fest, bis alles wieder weg ist */
const bpFlaeche=p=>p.q||(p.q=pjZone([p.x,p.z,BP_R,BP_R,0,1]));
/* Die Baugrube bleibt offen, bis das erste Stück Bodenplatte sitzt */
function bpFest(p){const o=p.o,g=o&&o.bau&&o.pack&&o.pack[0].z<1,a=p.dr%2?4:4.5,b=p.dr%2?4.5:4;p.grube=g;for(const k of bpFlaeche(p).k){fix[k]=comp[k]=1;if(g&&h[k]<.85&&Math.abs(-H+k%N*C-p.x)<a&&Math.abs(Z0+(k/N|0)*C-p.z)<b){grT[k]=h[k];wild[k]=uneb[k]=0;wake(k);continue}loose[k]=wild[k]=gr[k]=mu[k]=sa[k]=mob[k]=uneb[k]=0;if(!NET.gast&&h[k]!==1){h[k]=1;wd[k]=0}grT[k]=1;wake(k)}}
function bpFrei(p){for(const k of bpFlaeche(p).k){if(strasseBei(-H+k%N*C,Z0+(k/N|0)*C,GEHWEG+.8))continue;fix[k]=0;grT[k]=-99;comp[k]=.75;wake(k)}}
/* Nach dem Laden: Haus und Projekt müssen zusammenpassen */
function bpSauber(){if(map!==10)return;W.haus=bpLies(W.haus);if(!NET.gast)for(const p of BPL){const e=W.haus[p.id],s=bpProj(p);if(!e){if(s)delete W.proj[p.id];continue}if(s&&s.f){e.h=e.h||e.n;e.n=null}else if(s){e.n=e.n||e.h;if(s.s>=BP_N)e.h=null}else e.n=null;if(!e.h&&!e.n)delete W.haus[p.id]}}
function bpDress(){for(const p of BPL){p.o=null;p.key='';p.q=null;if(p.fig){scene.remove(p.fig);p.fig=null}}if(map===10)for(const p of BPL)bpStell(p)}

/* ---- Bauen: Der Kran setzt Packen von Teilen ab, Fuhre für Fuhre, von unten nach oben und einmal rundherum. st 3 heißt: noch nicht da ---- */
/* So weit reicht das Haus selbst, ohne Garten: da darf beim Bauen keiner parken */
function bpKern(o){const k=[99,99,-99,-99],F=o.a.fuhren.length;for(const t of o.T)if(t.ph<F-1&&!t.leicht){k[0]=Math.min(k[0],t.a[0]);k[1]=Math.min(k[1],t.a[2]);k[2]=Math.max(k[2],t.e[0]);k[3]=Math.max(k[3],t.e[2])}o.kern=k}
function bpBauAn(o){o.bau=true;o.weg=0;const F=o.a.fuhren.length;o.pack=[];for(let f=0;f<F;f++){const l=o.T.filter(t=>Math.min(t.ph,F-1)===f).map(t=>[Math.round(t.a[1]/1.5)*100+Math.atan2(t.c[2],t.c[0]),t]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]),n=clamp(Math.ceil(l.length/6),Math.min(3,l.length),26);
    for(let i=0;i<n;i++){const T=l.slice(Math.round(i*l.length/n),Math.round((i+1)*l.length/n)),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const t of T)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],t.a[k]);hi[k]=Math.max(hi[k],t.e[k])}o.pack.push({T,f,i,n,a:i/n*.84,z:-1,c:{x:o.x+(lo[0]+hi[0])/2,z:o.z+(lo[2]+hi[2])/2},y:o.y+hi[1],u:o.y+lo[1],b:Math.max(hi[0]-lo[0],hi[2]-lo[2]),g:{position:{y:0}}})}}
  for(const t of o.T){t.st=3;t.k=null;abSetz(o,t.i)}bpKern(o)}
function bpBauAus(o){o.bau=false;bpFest(o.platz);o.pack=null;o.weg=0;o.wach=0;o.gs=null;for(const t of o.T){t.st=0;t.k=null;t.hp=t.hp0;t.knack=0;abSetz(o,t.i)}}
/* q 0 bis 1 über alle Fuhren. Liefert, was am Haken hängt */
function bpWachsen(r,q,dt,nah){const o=r.d.p.o;r.haken=null;if(!o||!o.bau||!o.pack)return;const F=o.a.fuhren.length,sb=bpSelbst(r.d.p),f0=Math.min(F-1,Math.floor(q*F+1e-4));for(const w of o.pack){/* selber gebaut: ganz da oder gar nicht */const a=q>=1?1:sb?+(w.f<f0||w.f===f0&&w.i<sbStand(q*F-f0,w.n)):clamp((q*F-w.f-w.a)/.16,0,1);if(a===w.z)continue;const war=w.z;w.z=a;if(a>0&&a<1){r.haken=w;w.g.position.y=9*(1-a)*(1-a)}
    if(a<=0||a>=1){for(const t of w.T){t.st=a>=1?0:3;abSetz(o,t.i)}if(a>=1&&war>=0&&dt>0&&nah){const v=nah2(r.d);klang(240+Math.random()*260,90,.15,.2*v,{typ:'triangle'});rausch(900,300,.11,.17*v);for(let k=0;k<3;k++)puff(w.c.x+(Math.random()-.5)*Math.min(w.b,6),w.u+.3,w.c.z+(Math.random()-.5)*3,1.3,0xd8d0c2,.8)}}
    else for(const t of w.T){if(t.st!==3)t.st=3;const p=((t.i>>5)*64+(t.i%32)*2)*4,D=o.D;D[p]=t.c[0];D[p+1]=t.c[1]+w.g.position.y;D[p+2]=t.c[2];D[p+3]=1;D[p+4]=D[p+5]=D[p+6]=0;D[p+7]=1;o.neu=true}}}
/* Steht wer im Weg, wartet der Kran. Beim Haus zählt der Umriss, bei der letzten Fuhre das ganze Grundstück */
let bpImT=0,bpImSag=0,bpImW=false;const bpImWeg=r=>{if(time<bpImT)return bpImW;bpImT=time+.4;bpImW=false;const p=r.d.p,o=p.o,s=pjSt(r);if(!o||!o.kern||!s)return false;const F=o.a.fuhren.length,g=s.b/fuZeit(r.d)*F>=F-1-1e-3,k=g?[-9.6,-9.6,9.6,9.6]:o.kern,l=stossAlle();if(fuss.an&&!fuss.auf)l.push({x:fuss.x,z:fuss.z,l:.3,b:.3});
  bpImW=l.some(v=>{const m=Math.min(v.l,v.b)*.8;return v.x-m<o.x+k[2]&&v.x+m>o.x+k[0]&&v.z-m<o.z+k[3]&&v.z+m>o.z+k[1]});if(bpImW&&time>bpImSag){bpImSag=time+7;toast(g?'Alles runter vom Grundstück, jetzt kommt der Garten':'Der Kran wartet: Da steht noch was im Weg',3)}return bpImW};
const bpTempo=r=>bpSelbst(r.d.p)?+(pjSt(r).b>=fuZeit(r.d)-.05):bpImWeg(r)?0:1;
const bpSelbst=p=>{const e=W.haus&&W.haus[p.id];return!!e&&e.s!==0};
/* Ist hier Haus? Für den Bautrupp */
const bpHier=(p,x,z)=>{const o=p.o,k=o&&o.kern;return!!k&&x>o.x+k[0]-.3&&x<o.x+k[2]+.3&&z>o.z+k[1]-.3&&z<o.z+k[3]+.3};

/* ---- Ablauf ---- */
/* Letzter Rest weg, der Platz ist leer */
function bpRaus(r){if(NET.gast)return;const p=r.d.p,e=bpE(p);nbFegen(r);e.h=null;if(W.abr)delete W.abr[p.id];bpStell(p);bpFrei(p);changed=true}
function bpFertig(r){const p=r.d.p,e=bpE(p);e.h=e.n||e.h;e.n=null;if(W.abr)delete W.abr[p.id];p.aus=0;bpStell(p)}
function bpLassen(r){const p=r.d.p;bpE(p).n=null;bpStell(p)}
/* Neues Haus auf den Platz. Was schon erledigt ist, wird übersprungen */
function bpLos(r,c,sb,sofort){const p=r.d.p,e=bpE(p),a=W.proj&&W.proj[p.id];if(bpLaeuft(p))return;pjSt(r);const s0=e.h&&p.o&&abProz(p.o)<.9?0:nbRest(r.d)>.4?1:2,alt=e.h?bpWer(p):'';
  if(a&&a.f)delete W.proj[p.id];pjWeg(r);e.n=c.slice();e.s=sb?1:0;W.proj[p.id]={s:s0,b:0,v:0,f:0,bz:a&&a.weg?a.bz|0:0,bl:a&&a.weg?a.bl|0:0};r.pro=0;r.zahl=null;r.alt=0;changed=true;if(sofort){pjSofort(r);r.alt=null;return}
  const x=(alt&&!p.aus&&s0===0?alt+' zieht aus. ':'')+bpA(p).n+': los geht’s!';toast(x,3);if(NET.an)netzSag({t:'toast',x});beep([392,494,587,784],.09);pjSchrittAn(r);saveBald()}
/* Umgestalten kostet je nach Schaden. Bei zu viel Schaden geht nur noch neu bauen */
const bpSchaden=p=>p.o&&!p.o.bau?p.o.weg/p.o.n:0,bpAnders=(p,c)=>{const e=W.haus&&W.haus[p.id];return!e||!e.h||e.h.some((v,i)=>v!==c[i])};
const bpKosten=(p,c)=>{const l=bpA(p).lohn;return Math.ceil(preis(((bpAnders(p,c)?.07:0)+bpSchaden(p)*.55)*l)/10)*10};
function bpUm(r,c){const p=r.d.p,e=bpE(p);if(!e.h||c[0]!==e.h[0]||bpLaeuft(p)||bpSchaden(p)>.6)return;const k=frei()?0:bpKosten(p,c),kaputt=bpSchaden(p)>0;if(S.cash<k){const x='In der Kasse fehlen '+eur(Math.ceil(k-S.cash));toast(x);return x}S.cash-=k;e.h=c.slice();if(W.abr)delete W.abr[p.id];
  if(kaputt)nbFegen(r);p.key='?';bpStell(p);p.aus=0;changed=true;const x=kaputt?'Wieder wie neu!':'Frisch gestrichen!';toast(x+(k?' (-'+eur(k)+')':''),2.6);if(NET.an)netzSag({t:'toast',x});beep([523,659,784,1047],.1);for(let i=0;i<22;i++){const a=i*2.4,q=4+Math.random()*6;puff(p.x+Math.cos(a)*q,1+Math.random()*7,p.z+Math.sin(a)*q,2,HAUS_WAND[c[1]][0],.6)}hud(true);saveBald()}
/* Wunsch: beim Gast geht er an den Gastgeber */
function bpTu(p,w,c,sofort,sb=1){const r=pjL.find(q=>q.d.p===p);if(!r)return;if(NET.gast){netzSag({t:'proj',id:p.id,a:'haus',w,c,s:sb});return toast('Bescheid gesagt, es geht gleich los')}if(w==='um')bpUm(r,c);else if(sofort)ladeDann(()=>bpLos(r,c,sb,true));else bpLos(r,c,sb)}
/* Mitten im Bau umschalten: selber oder Bautrupp */
function bpWerBaut(r){const p=r.d.p,s=bpSelbst(p)?0:1;if(NET.gast)return netzSag({t:'proj',id:p.id,a:'haus',w:'wer',c:bpC(p),s});bpE(p).s=s;changed=true;toast(s?'Gut, dann ran da!':'Der Bautrupp übernimmt',2)}
function bpVonGast(r,m){const c=bpCfg(m.c);if(!c||!r.d.frei)return;if(m.w==='um')bpUm(r,c);else if(m.w==='wer'){if(bpLaeuft(r.d.p))bpE(r.d.p).s=m.s?1:0}else bpLos(r,c,m.s?1:0)}

/* ---- Leben: Rauch, Windmühle, Bewohner, Straßenfest ---- */
let bpT=0,bpFegT=0;
/* Rieselt Erde ins Haus, ist sie gleich wieder weg */
function bpFegen2(p){const o=p.o,g=o.kern;if(!g||p.grube||o.weg)return;for(const k of bpFlaeche(p).k)if(h[k]>1.02){const x=-H+k%N*C-o.x,z=Z0+(k/N|0)*C-o.z;if(x>g[0]&&x<g[2]&&z>g[1]&&z<g[3]){h[k]=1;loose[k]=mob[k]=0;wake(k)}}}

function bpTakt(dt){if(map!==10||abW!==W){if(bauKr.da||sbGeist.visible){bauKr.da=false;sbGeist.visible=sbLot.visible=false}return}sbTakt(dt);const T=(bpT-=dt)<0;if(T)bpT=.25;const feg=!NET.gast&&(bpFegT-=dt)<0;if(feg)bpFegT=1.7;for(const p of BPL){if(T)bpStell(p);const o=p.o;if(feg&&o)bpFegen2(p);if(p.grube&&(!o||!o.bau||o.pack[0].z>=1))bpFest(p);if(!o||o.bau){if(p.fig)p.fig.visible=false;continue}const d=Math.hypot(cam.position.x-p.x,cam.position.z-p.z);
    if(o.nabe&&d<230)hsFluegel(o,time*.55);
    if(o.a.rauch&&d<120&&!p.aus&&Math.random()<dt*2.2){const [x,z]=bpOrt(p,o.a.rauch[0],o.a.rauch[2]);if(p.schK!==o){p.schK=o;let b=null;for(const t of o.T)if(Math.abs(o.x+t.c[0]-x)<t.h[0]+.25&&Math.abs(o.z+t.c[2]-z)<t.h[2]+.25&&(!b||t.e[1]>b.e[1]))b=t;p.sch=b}if(!p.sch||!p.sch.st)puff(x,1+o.a.rauch[1],z,.75,0xe4e0d8,1.5)}
    bpLeute(p,o,d,dt)}
  if(T&&playing&&!NET.gast&&W.haus&&!W.haus.f&&bpZahl()===BPL.length){W.haus.f=1;changed=true;setTimeout(()=>{beep([523,659,784,1047,1319,1568],.13);earn(50000,'Alle Bauplätze voll: Straßenfest!')},2500)}}
/* Einer wohnt da: läuft zwischen Haustür und Gartentor, winkt, und haut ab, wenn es kracht */
function bpLeute(p,o,d,dt){const ang=o.weg>(p.weg0??0)&&o.wach>0;p.weg0=o.weg;if(o.weg>o.n*.08&&!p.aus){p.aus=1;p.flucht=8;toast(bpWer(p)+' rennt raus: „Spinnst du?!“',2.6)}else if(ang&&!p.aus&&d<60&&time>(p.schimpf||0)){p.schimpf=time+12;toast(bpWer(p)+': „Ey, da wohne ich!“',2.2)}
  if(p.flucht>0)p.flucht-=dt;const da=playing&&d<75&&(!p.aus||p.flucht>0)&&!(kino.T&&kino.t<1);if(!da){if(p.fig)p.fig.visible=false;return}
  if(!p.fig||p.figK!==p.key){if(p.fig)scene.remove(p.fig);p.fig=figurBauen(BP_LEUTE[bpC(p)[0]][1]);p.figK=p.key;scene.add(p.fig);Object.assign(p,{fx:o.a.weg||0,fz:o.a.L[1]+1,ftz:9.2,fw:3,fl:0,fy:0,wk:0})}
  const v=fuss.an?fuss:V[cur],[gx,gz]=bpOrt(p,p.fx,p.fz),nahDran=Math.hypot(v.x-gx,v.z-gz)<13;let tempo=0,soll=p.fy;
  if(p.flucht>0){p.fz+=dt*4.6;tempo=4.6;soll=0}
  else if(p.fw>0){p.fw-=dt;const [a,b]=bpDr({dr:(4-p.dr)%4},v.x-gx,v.z-gz);soll=nahDran?Math.atan2(a,b):p.ftz>7?0:3.14;if(nahDran&&time>p.wk+7){p.wk=time;p.fw=Math.max(p.fw,2.4)}if(p.fw<=0)p.ftz=p.fz>7?o.a.L[1]+1+Math.random():8.4+Math.random()}
  else{const q=p.ftz-p.fz;if(Math.abs(q)<.1)p.fw=2+Math.random()*5;else{tempo=1.2;p.fz+=Math.sign(q)*Math.min(Math.abs(q),dt*1.2);soll=q>0?0:3.14}}
  p.fy+=wrap(soll-p.fy)*(1-Math.exp(-7*dt));p.fl+=tempo*dt*3.2;const g=p.fig;g.visible=true;g.position.set(gx,Math.max(1.05,hAt(gx,gz)),gz);g.rotation.y=p.fy+p.dr*1.5708-1.5708;figurLauf(g,tempo,p.fl,0,time-p.wk<2.2&&p.wk?1:0,dt)}

/* ---- Bauschild: Bauplan auf blauem Grund ---- */
function bpTafel(p){const g=new THREE.Group(),c=document.createElement('canvas');c.width=768;c.height=480;const q=c.getContext('2d'),mal=()=>{q.fillStyle='#1f5fa8';q.fillRect(0,0,768,480);q.strokeStyle='rgba(255,255,255,.16)';q.lineWidth=2;for(let i=0;i<=24;i++){q.beginPath();q.moveTo(i*32,0);q.lineTo(i*32,480);q.moveTo(0,i*32);q.lineTo(768,i*32);q.stroke()}
  q.fillStyle='#ffb700';q.fillRect(0,0,768,118);q.fillStyle='#1f1a15';q.font='900 104px '+TITEL;q.textAlign='center';q.textBaseline='middle';q.fillText('BAUPLATZ FREI',384,64,720);
  q.strokeStyle='#fff';q.lineJoin=q.lineCap='round';q.lineWidth=7;q.beginPath();for(const l of [[[90,400],[90,262],[200,172],[310,262],[310,400],[90,400]],[[70,278],[200,172],[330,278]],[[178,400],[178,320],[224,320],[224,400]],[[116,300],[156,300],[156,344],[116,344],[116,300]],[[246,300],[286,300],[286,344],[246,344],[246,300]],[[262,222],[262,180],[288,180],[288,244]]])l.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.stroke();q.lineWidth=3;q.setLineDash([10,9]);q.beginPath();q.moveTo(40,400);q.lineTo(360,400);q.moveTo(90,436);q.lineTo(310,436);q.stroke();q.setLineDash([]);
  q.fillStyle='#fff';q.textAlign='left';q.font='900 78px '+TITEL;q.fillText('Hier könnte',392,196,356);q.fillText('dein Haus',392,268);q.fillText('stehen',392,340);q.fillStyle='#ffb700';q.font='700 46px '+SCHRIFT;q.fillText(p.ort,392,422,356);q.strokeStyle='#1f1a15';q.lineWidth=12;q.strokeRect(6,6,756,468)};mal();
  const t=new THREE.CanvasTexture(c);schriftNach(()=>{mal();t.needsUpdate=true});t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.MeshStandardMaterial({map:t,roughness:.6}),bl=new THREE.Mesh(new THREE.PlaneGeometry(4,2.5),m);bl.position.set(0,2.55,.055);g.add(bl);klotz(g,4.08,2.58,.1,M.wood,0,2.55,0);for(const s of [-1.7,1.7]){cyl(.1,4,M.wood,g,s,1.9,-.12,'y',10);klotz(g,.5,.22,.5,BH.boden,s,.05,-.12)}klotz(g,4.3,.12,.34,M.rd,0,3.9,-.04);
  for(const s of [-1,1]){const w=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),BH.gelb);w.position.set(s*1.9,4.03,-.04);g.add(w)}/* vier Pflöcke mit Flatterband stecken den Platz ab */const F=[[-9.7,-9.7],[9.7,-9.7],[9.7,9.7],[-9.7,9.7]].map(([x,z])=>[x-6.6,z-10.7]);F.forEach(([x,z],i)=>{klotz(g,.12,1.1,.12,M.wood,x,.45,z);klotz(g,.14,.14,.14,M.rd,x,.98,z);const [a,b]=F[(i+1)%4],l=Math.hypot(a-x,b-z),n=Math.round(l/1.3);for(let k=0;k<n;k++){const u=(k+.5)/n;klotz(g,i%2?.02:l/n,.09,i%2?l/n:.02,k%2?BH.weiss:M.rd,lerp(x,a,u),.86-.16*Math.sin(u*Math.PI),lerp(z,b,u))}});
  shade(g);return g}

/* ---------- Auswahl mit Vorschau ----------
   Das gewünschte Haus steht schon mal auf dem Platz (BPS.o, nicht in abL), die Kamera fährt drumherum. Ziehen dreht, Rad oder zwei Finger zoomen */
const BPS={an:false,s:1,p:null,c:[0,0,0,1],o:null,key:'',yaw:.5,pitch:.24,zoom:1,ruh:0,pts:new Map(),t:0};
const bpHex=n=>'#'+n.toString(16).padStart(6,'0');
/* Kleine Bilder der Häuser in den gewählten Farben */
function bpBild(i,w,d){const H1=bpHex(w),D=bpHex(d),k='stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"',r=(x,y,b,a,f,s=k)=>`<rect x="${x}" y="${y}" width="${b}" height="${a}" fill="${f}" ${s}/>`,v=(p,f,s=k)=>`<path d="${p}" fill="${f}" ${s}/>`,f=(x,y,b=5,a=6)=>r(x,y,b,a,'#9fd4ec','stroke="var(--ink)" stroke-width="1"'),t=(x,y,b=6,a=10)=>r(x,y,b,a,'#7a4a2c','stroke="var(--ink)" stroke-width="1"');
  const B=[()=>r(41,9,5,12,'#b06a4a')+r(14,24,36,18,H1)+v('M10 26 32 8 54 26Z',D)+f(19,29)+f(40,29)+t(29,32)+f(29.5,17),
    ()=>r(16,22,32,20,'#f3ead6')+v('M12 24 32 3 52 24Z',D)+v('M16 32H48M24 22V42M40 22V42M16 42 24 32M48 42 40 32M25 14H39','none','stroke="#6b4226" stroke-width="2.4"')+f(18,25,5,5)+f(41,25,5,5)+t(29,33,6,9)+f(29.5,24,5,6),
    ()=>[[7,'#e8836a'],[24,H1],[41,'#6fb0d8']].map(([x,c],j)=>v(`M${x} 42V18L${x+8} ${j===1?5:8} ${x+16} 18V42Z`,c)+f(x+2.5,20,4.5,6)+f(x+9,20,4.5,6)+f(x+9,31,4.5,5)+t(x+2.5,32,5,10)).join('')+v('M22 19 32 5 42 19','none',`stroke="${D}" stroke-width="3"`),
    ()=>r(12,18,40,24,H1)+v('M12 18 17 8H47L52 18Z',D)+f(20,11,5,5)+f(39,11,5,5)+f(17,21,5,5)+f(29.5,21,5,5)+f(42,21,5,5)+v('M10 29H54L57 34H7Z','#e5483a')+v('M17 29 15 34M27 29 26 34M37 29 38 34M47 29 49 34','none','stroke="#fff" stroke-width="3"')+r(16,35,13,7,'#9fd4ec')+t(36,34,7,8)+`<circle cx="32" cy="5" r="3.4" fill="none" stroke="#c98a3c" stroke-width="2.4"/>`,
    ()=>r(8,28,34,14,H1)+r(20,14,36,14,'#f6f3ec')+r(18,11,40,3,D)+r(6,26,16,2.5,D)+r(25,17,14,8,'#9fd4ec')+r(43,17,9,8,'#9fd4ec')+r(12,31,18,11,'#9fd4ec')+r(34,31,5,11,'#9a6a40')+r(50,28,3,14,'#cfc8ba'),
    ()=>r(18,6,28,36,H1)+[0,1,2,3].map(y=>[0,1,2].map(x=>f(21+x*8,9+y*7,5.5,4)).join('')+r(17,14+y*7,30,1.4,D,'')).join('')+r(14,36,36,6,D)+r(27,37,10,5,'#9fd4ec')+`<circle cx="24" cy="4" r="3" fill="#58a84a"/><circle cx="38" cy="4" r="3.4" fill="#58a84a"/>`,
    ()=>r(40,28,18,14,H1)+v('M37 29 49 19 61 29Z',D)+f(46,32)+v('M14 42 18 17H32L36 42Z',H1)+v('M16 17Q25 5 34 17Z',D)+t(22,33)+v('M25 17 8 3M25 17 42 3M25 17 9 31M25 17 41 31','none','stroke="var(--ink)" stroke-width="4.6"')+v('M25 17 8 3M25 17 42 3M25 17 9 31M25 17 41 31','none','stroke="#fff" stroke-width="2.4"')+`<circle cx="25" cy="17" r="2.4" fill="#c9402e"/>`,
    ()=>r(16,22,32,20,H1)+[0,1,2,3].map(x=>r(18+x*8,18,4.5,5,H1)).join('')+r(6,14,12,28,H1)+r(46,14,12,28,H1)+v('M4 15 12 2 20 15Z',D)+v('M44 15 52 2 60 15Z',D)+v('M27 42V34a5 5 0 0 1 10 0V42Z','#4a3426')+f(10,20,4,6)+f(50,20,4,6)+v('M32 18V8L40 11 32 13','#e5483a')];
  return`<svg viewBox="0 0 64 46" aria-hidden="true"><path d="M2 42.5H62" stroke="var(--ink)" stroke-width="2" stroke-linecap="round"/>${(B[i]||B[0])()}</svg>`}
const bpAuf=r=>{if(bpLaeuft(r.d.p))return pjAuf(r);const p=r.d.p,e=W.haus&&W.haus[p.id],h2=e&&e.h;/* sonst schlägt der Platz was vor, das hier noch keiner hat */BPS.p=p;BPS.war=true;if(h2)BPS.c=h2.slice();else{const da=BPL.map(q=>W.haus?.[q.id]).filter(Boolean).map(q=>(q.n||q.h)[0]),l=HAUS_ART.map((_,i)=>i).filter(i=>!da.includes(i)),i=BPL.indexOf(p);BPS.c=[l.length?l[i%l.length]:i,(i*3+2)%HAUS_WAND.length,(i*2)%HAUS_DACH.length,1+i%5]}Object.assign(BPS,{yaw:.55,pitch:.24,zoom:1,ruh:0});panel('bauplatz')};
function bpSchau(an){if(an===BPS.an)return;if(an&&(!BPS.p||map!==10))return;BPS.an=an;BPS.pts.clear();$('bpGriff').hidden=!an;document.body.classList.toggle('bauwahl',an);if(!an){if(BPS.o){bpWegO(BPS.o);BPS.o=null}BPS.key='';if(BPS.p&&BPS.p.o)BPS.p.o.aus=false;for(const o of abL)abBild(o);cam.clearViewOffset();cam.fov=48;cam.updateProjectionMatrix();return}
  if(cab)kabineUm();bpMalen();bpZeig()}
function bpZeig(){const p=BPS.p,k=BPS.c.join();if(BPS.key===k)return;BPS.key=k;const o=bpNeu(p,BPS.c,true);if(BPS.o)bpWegO(BPS.o);BPS.o=o;o.neu=true;scene.add(o.g);if(p.o)p.o.aus=true}
const bpNach=()=>{clearTimeout(BPS.nach);BPS.nach=setTimeout(()=>{if(BPS.an)bpZeig()},isTouch?90:20)};
function bpMalen(){const p=BPS.p,c=BPS.c,a=HAUS_ART[c[0]],e=W.haus&&W.haus[p.id],h2=e&&e.h,W1=HAUS_WAND[c[1]],D1=HAUS_DACH[c[2]],F=(k,l,j)=>`<div class="bpFarben">${l.map(([x,n],i)=>`<button data-k="${k}" data-i="${i}" aria-pressed="${i===j}" aria-label="${n}" title="${n}" style="--f:${bpHex(x)}"></button>`).join('')}</div>`;$('bpT').textContent=h2?bpWer(p):'Was soll hier hin?';
  const oben=$('bpX').querySelector('.bpArten')?.scrollLeft||0,sch=Math.round(bpSchaden(p)*100);
  $('bpX').innerHTML=`<p class="klein">${p.ort}${h2?', hier steht: '+HAUS_ART[h2[0]].n+(sch>1?', zu '+sch+' % kaputt':''):''}</p><div class="bpArten">${HAUS_ART.map((q,i)=>`<button data-k="0" data-i="${i}" aria-pressed="${i===c[0]}">${bpBild(i,W1[0],D1[0])}<span>${q.n}</span></button>`).join('')}</div><p class="bpText">${a.t}. <b>${eur(a.lohn)}</b>, ${a.fuhren.length} Fuhren.</p>
    <h3>Farbe <small>${W1[1]}</small></h3>${F(1,HAUS_WAND,c[1])}<h3>Dach <small>${D1[1]}</small></h3>${F(2,HAUS_DACH,c[2])}<h3>Garten</h3><div class="bpGarten">${HAUS_GARTEN.map((q,i)=>`<button data-k="3" data-i="${i}" aria-pressed="${i===c[3]}">${q.n}</button>`).join('')}</div><h3>Wer baut?</h3><div class="bpGarten"><button data-k="4" data-i="1" aria-pressed="${BPS.s===1}">Ich selber (+50 %)</button><button data-k="4" data-i="0" aria-pressed="${BPS.s===0}">Bautrupp</button></div><p class="klein">${BPS.s?'Fundament baggern, Material holen, mit dem Baukran setzen, Wände selber mauern':'Du baggerst und holst Material, aufbauen tun die drei anderen'}</p>`;
  $('bpX').querySelector('.bpArten').scrollLeft=oben;
  const gl=h2&&h2[0]===c[0],zu=bpSchaden(p)>.6,k=gl?bpKosten(p,c):0,neu=gl&&!zu&&(bpAnders(p,c)||bpSchaden(p)>.004),arm=!frei()&&S.cash<k;
  $('bpK').innerHTML=(gl&&!zu?`<button class="go" data-b="um" ${neu&&!arm?'':'disabled'}>${!neu?'Steht schon so da':(bpAnders(p,c)?'Umgestalten':'Reparieren')+(frei()||!k?'':' · '+eur(k))}</button><button data-b="neu">Abreißen, neu bauen</button>`:`<button class="go" data-b="neu">${h2?'Abreißen und bauen':'Bauen'}</button>`)+(frei()&&!NET.gast&&!(gl&&!zu)?'<button data-b="sofort">Sofort fertig</button>':'')+'<button data-b="zufall">Würfeln</button>'}
$('bpX').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=+b.dataset.k,i=+b.dataset.i;if(k===4){BPS.s=i;beep([520],.03);bpMalen();return}if(BPS.c[k]===i)return;BPS.c[k]=i;beep([k?700:440+i*40],.03);bpMalen();if(!isTouch)$('bpX').querySelector(`[data-k="${k}"][data-i="${i}"]`)?.focus({preventScroll:true});bpNach()};
$('bpK').onclick=e=>{const b=e.target.closest('[data-b]');if(!b||b.disabled)return;const w=b.dataset.b,p=BPS.p,c=BPS.c.slice();if(w==='zufall'){const z=l=>Math.random()*l.length|0;let n;do n=[z(HAUS_ART),z(HAUS_WAND),z(HAUS_DACH),z(HAUS_GARTEN)];while(n[0]===c[0]);BPS.c=n;beep([523,440,659],.05);bpMalen();bpNach();$('bpX').querySelector('.bpArten [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'});return}
  if(w==='neu'&&W.haus?.[p.id]?.h&&bpSchaden(p)<.5&&b.dataset.s!=='1'){b.dataset.s='1';b.textContent='Wirklich abreißen?';return}panel(null);bpTu(p,w,c,w==='sofort',BPS.s)};
$('bpZu').onclick=()=>panel(null);
/* Kamera, solange ausgesucht wird. Das Haus rückt in den Teil vom Bild, den das Fenster frei lässt */
function bpKamera(dt){if(!BPS.an)return false;if(!playing||kino.T||map!==10){panel(null);return false}const p=BPS.p,a=HAUS_ART[BPS.c[0]],w=innerWidth,hh=bild.h,q=$('bauplatz').getBoundingClientRect(),unten=q.width>w*.8;abNacht.value=nachtN;BPS.ruh-=dt;if(BPS.ruh<0&&!calm)BPS.yaw+=dt*.16;
  const fw=unten?1:clamp(1-(w-q.left)/w,.3,1),fh=unten?clamp((q.top)/hh,.25,1):1,ho=a.hohe||10.5,tn=Math.tan(24*Math.PI/180),soll=Math.max((ho*.5+3.4)/fh,12.6/(fw*w/hh))/tn*BPS.zoom;BPS.d=damp(BPS.d||soll,soll,8,dt);BPS.my=damp(BPS.my||ho*.42,ho*.42,8,dt);
  const y=BPS.yaw+p.dr*1.5708,c=Math.cos(BPS.pitch)*BPS.d,x=p.x+Math.sin(y)*c,z=p.z+Math.cos(y)*c;cam.up.set(0,1,0);cam.position.set(x,Math.max(1+BPS.my+Math.sin(BPS.pitch)*BPS.d,(inMap(x,z)?hAt(x,z):0)+1),z);look.set(p.x,1+BPS.my,p.z);cam.lookAt(look);cam.fov=48;cam.setViewOffset(w,hh,unten?0:(w-q.left)/2,unten?(hh-q.top)/2:0,w,hh);
  if(BPS.o){if(BPS.o.nabe)hsFluegel(BPS.o,(BPS.t+=dt)*.55);abAuge.value.copy(cam.position);abS.value.w=0;abBild(BPS.o)}if(p.o){p.o.aus=true;p.o.g.visible=false}if(p.fig)p.fig.visible=false;ring.visible=false;sonneNach(look);return true}
{const m=$('bpGriff'),P=BPS.pts;m.addEventListener('pointerdown',e=>{try{m.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,[e.clientX,e.clientY])});const los=e=>P.delete(e.pointerId);m.addEventListener('pointerup',los);m.addEventListener('pointercancel',los);
  m.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1],ab=()=>{const [a,b]=[...P.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};BPS.ruh=5;if(P.size>1){const a=ab();o[0]=e.clientX;o[1]=e.clientY;const b=ab();if(b>20)BPS.zoom=clamp(BPS.zoom*a/b,.45,1.7)}else{o[0]=e.clientX;o[1]=e.clientY;BPS.yaw-=dx*.007;BPS.pitch=clamp(BPS.pitch+dy*.005,-.02,1.3)}});
  m.addEventListener('wheel',e=>{e.preventDefault();BPS.ruh=4;BPS.zoom=clamp(BPS.zoom*(1+Math.sign(e.deltaY)*.08),.45,1.7)},{passive:false});m.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})}

/* Seite „Firma“: die Plätze in einer Zeile, in der Stadt einzeln */
FI_TEILE.push(()=>{const w=weltOf(10),n=w&&w.haus?BPL.filter(p=>w.haus[p.id]&&w.haus[p.id].h).length:0;return map!==10?`<div class="row"><span><b>Freie Bauplätze</b><small>${WELT[10]}, ${n} von ${BPL.length} bebaut</small></span></div>`:'<h3>Bauplätze</h3>'+BPL.map(p=>{const e=W.haus&&W.haus[p.id],b=bpLaeuft(p);return`<div class="row"><span><b>${p.ort}${e&&e.h&&!b?' ✓':''}</b><small>${b?bpA(p).n+', Baustelle läuft':e&&e.h?bpA(p).n+', '+bpWer(p):'Frei, such dir was aus'}</small></span><button data-tu="bauplatz" data-id="${p.id}">Ansehen</button></div>`}).join('')});
FI_TU.bauplatz=b=>bpAuf(pjL.find(r=>r.d.id===b.dataset.id));
