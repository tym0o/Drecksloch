/* ---------- Drecksloch-Farming: Betrieb ----------
   Lohnarbeit auf fremden Feldern (mit eigenen oder geliehenen Maschinen), Bank, gemietete Maschinen und die Abrechnung viermal am Tag. Was man dazubauen kann, steht in ausbau.js.
   FS.lohn = {n: letzte Nummer, l: [[Nummer, Feld, Arbeit, Lohn, Stand, bis, [Leihmaschinen]]]}. Stand: 0 Angebot, 1 läuft, 2 fertig, die Leihmaschinen stehen nur noch da. bis zählt in Tagen wie bei dorf.js.
   FS.miete = Nummern der gemieteten Maschinen, FS.kredit = Schulden, FS.abr = letzte Abrechnung.
   Verwaltet wird alles beim Gastgeber, Gäste bekommen die Listen mit infoPost und fragen über netzTu. f.lohn am Feld heißt: Hier darf gerade gearbeitet werden */
const LARB=[ // m: Lohn je m², fertig(k): ist diese Zelle erledigt, geraete: was dort mitarbeiten darf
 {id:'boden',name:'Grubbern',m:.85,geraete:['grubber','pflug'],fertig:k=>fz[k]===Z_GRUBBER||fz[k]===Z_PFLUG,text:'Pflügen geht auch'},
 {id:'saat',name:'Säen',m:1,geraete:['saat'],fertig:k=>fz[k]===Z_SAAT,text:'Was du säst, ist egal'},
 {id:'duengen',name:'Düngen',m:.6,geraete:['streuer','fass','spritze','mist'],fertig:k=>fd[k]>0,text:'Dünger, Gülle oder Mist'},
 {id:'ernte',name:'Ernten',m:.75,geraete:['kopf','roder','presse','ladewagen','schwader','wender','ballenwagen'],fertig:k=>fz[k]!==Z_SAAT,text:'Ein Drittel der Ernte darfst du behalten'},
 {id:'maehen',name:'Mähen',m:.6,geraete:['maeher','wender','schwader','ladewagen','presse','ballenwagen','kopf'],fertig:k=>fw[k]<3,text:'Ein Drittel vom Gras darfst du behalten'}];
const NACHBAR=['Bauer Brommel','Hof Hinterwald','Gundula vom Berg','Schulze-Schlamm','Oma Trude','Gut Güldenacker','Familie Furche','Jungbauer Jannik'],hofVon=f=>NACHBAR[(f.nr*5+3)%NACHBAR.length],LEIHTEIL=.65; // So viel vom Lohn bleibt mit Leihmaschinen
const lohnOk=o=>Array.isArray(o)&&o.length===7&&[0,1,2,3,4,5].every(i=>Number.isFinite(o[i]))&&!!FELDER[o[1]]&&!!LARB[o[2]]&&Array.isArray(o[6])&&o[6].every(Number.isInteger);
if(!FS.lohn||!Array.isArray(FS.lohn.l))FS.lohn={n:0,l:[]};FS.lohn.l=FS.lohn.l.filter(lohnOk);if(!Array.isArray(FS.miete))FS.miete=[];FS.kredit=Math.max(0,+FS.kredit||0);
const lohnBei=f=>FS.lohn.l.find(o=>o[1]===f.nr&&o[4]<2),leihVon=m=>FS.lohn.l.find(o=>o[6].includes(m.nr)),gemietet=m=>FS.miete.includes(m.nr);
function lohnFlagge(){for(const f of FELDER)f.lohn=null;for(const o of FS.lohn.l)if(o[4]===1)FELDER[o[1]].lohn=o}
/* Wie weit ist das Feld? Jede dritte Zelle reicht */
function lohnStand(o){const f=FELDER[o[1]],a=LARB[o[2]];let n=0,g=0;for(let j=f.j0+1;j<f.j1;j+=3)for(let i=f.i0+1;i<f.i1;i+=3){n++;if(a.fertig(j*N+i))g++}return g/(n||1)}
const LFERTIG=.94,lohnProz=o=>Math.min(100,Math.round((o.st??=lohnStand(o))/LFERTIG*100)),lohnText=o=>`${LARB[o[2]].name}, ${lohnProz(o)} %`;

/* ---- Die Nachbarn arbeiten selber, wenn keiner zuschaut. So sieht jedes fremde Feld alle paar Minuten anders aus ----
   Ein Schritt geht über das ganze Feld und rechnet überall gleich, darum reicht im Mehrspieler die Nachricht 'nach' */
const NSAAT=[1,2,3,4,6,7,8,1,2,6,9,10];
function nachbarSchritt(f){const s=f.st=feldStand(f);return f.wiese?s.reif>.5?4:-1:s.z===Z_STOPPEL?0:s.z===Z_GRUBBER||s.z===Z_PFLUG?1:s.reif>.5?3:s.duenger<.3&&s.stufe<4?2:-1}
function feldSchritt(f,a,fr=1){NET.still=true;for(let j=f.j0;j<=f.j1;j++)for(let i=f.i0;i<=f.i1;i++){const k=j*N+i;
    if(a===0&&fz[k]===Z_STOPPEL){fz[k]=Z_GRUBBER;ff[k]=fw[k]=lt[k]=lm[k]=0}else if(a===1&&(fz[k]===Z_GRUBBER||fz[k]===Z_PFLUG)){fz[k]=Z_SAAT;ff[k]=fr;fw[k]=lt[k]=lm[k]=0}else if(a===2&&fd[k]<1)fd[k]=1;else if(a===3&&fz[k]===Z_SAAT){const q=FRUCHT[ff[k]]||FRUCHT[1];fz[k]=q.damm?Z_GRUBBER:Z_STOPPEL;if(ff[k]!==3&&ff[k]!==4)ff[k]=0;fw[k]=fd[k]=lt[k]=lm[k]=0}else if(a===4&&fz[k]===Z_WIESE){fw[k]=1;fd[k]=lt[k]=lm[k]=0}else continue;fu[k]=0;merk(k)}NET.still=false;f.st=null}
const leuteDa=(f,r)=>{const da=(x,z)=>rechteck(x,z,[f.x0,f.z0,f.x1,f.z1])<r;return da(look.x,look.z)||FL.some(v=>(v===drin||v.wer!=null||v.helfer)&&da(v.x,v.z))||NET.an&&[...NET.zuf.values()].some(q=>da(q.x,q.z))};
/* Wird in wachsen() gerufen, wenn ein fremdes Feld dran ist. true heißt: Hier wächst gerade nichts */
function nachbarFeld(f){if(lohnBei(f))return true;const a=nachbarSchritt(f);if(a===2)return false;if(a<0)return false;f.wart=(f.wart||0)+1;if(f.wart>(a===3||a===4?3:1)&&!leuteDa(f,95)){f.wart=0;const fr=NSAAT[Math.floor(hash(f.nr*7+FS.tag,FS.zeit*9)*NSAAT.length)];feldSchritt(f,a,fr);netzSag({t:'nach',f:f.nr,a,fr})}return true}

/* ---- Angebote ---- */
let lohnT=0,lohnNeuT=5;
function lohnNeu(){const l=FELDER.filter(f=>!f.mein&&!lohnBei(f));if(!l.length)return;const f=l[Math.floor(Math.random()*l.length)],a=nachbarSchritt(f);if(a<0||a===2&&feldStand(f).stufe<1||FS.lohn.l.filter(o=>!o[4]&&o[2]===a).length>1)return;
  FS.lohn.l.push([++FS.lohn.n,f.nr,a,Math.round((180+f.flaeche*LARB[a].m*(.9+Math.random()*.3))*(hart()?.75:1)*(1+Math.min(.4,(FS.stat.lohn||0)*.02))/50)*50,0,DORFZEIT()+.6+Math.random()*.6,[]])}
function lohnTakt(dt){if((lohnT-=dt)<0){lohnT=1.5;for(const o of FS.lohn.l)if(o[4]===1)o.st=lohnStand(o)}
  if(NET.gast||frei())return;const L=FS.lohn.l;
  if((lohnNeuT-=dt)<0){lohnNeuT=9;const z=DORFZEIT();for(let i=L.length-1;i>=0;i--)if(!L[i][4]&&L[i][5]<z)L.splice(i,1);if(L.filter(o=>!o[4]).length<4)lohnNeu();if(offen==='menu'&&blatt==='dorf')blattMalen()}
  if(lohnT!==1.5)return;for(const o of [...L])if(o[4]===1&&o.st>=LFERTIG)lohnFertig(o);else if(o[4]===2&&leihWeg(o)){L.splice(L.indexOf(o),1)}}
function lohnFertig(o){const f=FELDER[o[1]],t=`${hofVon(f)} ist zufrieden: +${eur(o[3])}${o[6].length?'. Steig einfach aus, die Leihmaschine wird abgeholt':''}`;for(const v of FL)if(v.helfer&&v.helfer.f===f)helferWeg(v,fNr(f)+' ist fertig');geld(o[3],'Lohnarbeit');FS.stat.lohn=(FS.stat.lohn||0)+1;o[4]=o[6].length?2:3;o[5]=DORFZEIT()+.25;if(o[4]===3)FS.lohn.l.splice(FS.lohn.l.indexOf(o),1);f.uhr=0;lohnFlagge();toast(t,4);netzSag({t:'toast',x:t});beep([520,660,780,1040],.08);hudNeu();save()}
/* Leihmaschinen abholen, sobald keiner mehr drinsitzt. Ist noch Korn drin, bleibt etwas Zeit zum Abtanken */
function leihWeg(o,sofort){const l=o[6].map(nr=>vonNr(FL,nr)||vonNr(GL,nr)).filter(Boolean),v=l.find(m=>m.d.kat);if(v&&!sofort&&(v===drin||v.wer!=null||v.helfer||DORFZEIT()<o[5]&&(v.load>50||l.some(G=>G.load>50&&G.d.art==='roder'))||Math.hypot(v.x-look.x,v.z-look.z)<9))return false;
  for(const m of l){if(m===drin)aussteigen(true);maschineRaus(m)}o[6]=[];if(l.length){netzFlotte();hudNeu()}return true}
/* Eine Maschine verschwindet: verkauft, zurückgegeben oder abgeholt */
function maschineRaus(m){if(m===drin){m.v=0;aussteigen(true)}if(m.helfer)helferWeg(m);if(m.an){if(m.an.kopf===m)m.an.kopf=null;else m.an.hinten=null}for(const G of [m.hinten,m.kopf])if(G)Object.assign(G,{an:null,soll:false,lauf:false,fed:false,ruht:false,rt:0});const i=FS.miete.indexOf(m.nr);if(i>=0)FS.miete.splice(i,1);maschineWeg(m)}

/* ---- Leihmaschinen: was zur Arbeit und zur Größe vom Feld passt ---- */
function leihSatz(f,a){const g=f.flaeche>3300,w=(FRUCHT[feldStand(f).fr]||FRUCHT[1]).werk;return a===0?g?['jr370','se9']:['wa190','gr6']:a===1?g?['ca300','ds9']:['wa190','sa6']:a===2?['du130',g?'st24':'st12']:a===4?['wa190','ma9']:w==='mais'?['mv260','mk6']:w==='kart'?['wa190','kr4']:w==='ruebe'?['op9','rk6']:g?['nh450','sk7']:['mv260','sk5']}
/* Startplatz: vor der ersten Bahn am Feldrand, wenn dort Platz ist, sonst im Feld */
function leihPlatz(f,b){let best=null,bw=1e9;for(const e of [0,1])for(const s of [0,1]){const L=f.dir?[f.x0,f.x1]:[f.z0,f.z1],Q=f.dir?[f.z0,f.z1]:[f.x0,f.x1],r=e?-1:1,q=s?Q[1]-b/2:Q[0]+b/2,P=a=>f.dir?[L[e]+r*a,q]:[q,L[e]+r*a],yaw=f.dir?(r>0?0:Math.PI):-r*Math.PI/2;let raus=true;for(let a=-11;a<=0;a+=1.8){const [x,z]=P(a);if(!inMap(x,z,-8)||!freiOrt(x,z,1.6,0,1.7)||BNAH(x,z).some(o=>drinK(bauKasten(o),x,z,1.7))||Math.abs(hAt(x,z)-hAt(...P(1)))>1.4){raus=false;break}}
    for(const m of [...FL,...GL])if(Math.hypot(m.x-P(-5)[0],m.z-P(-5)[1])<8)raus=false;const p=P(raus?-6:5),w=Math.hypot(p[0]-look.x,p[1]-look.z)+(raus?0:160);if(w<bw){bw=w;best=[...p,yaw]}}return best}
function leihHolen(o){const f=FELDER[o[1]],[vi,gi]=leihSatz(f,o[2]),d=GD(gi),[x,z,yaw]=leihPlatz(f,d.b),v=fahrzeugNeu(vi,x,z,yaw,{dreck:0}),fr=d.art==='saat'?saatL(d)[f.nr%saatL(d).length]:1,G=geraetNeu(gi,x,z,yaw,{dreck:0,frucht:fr,load:d.art==='saat'||d.art==='streuer'?d.cap:0,ware:d.art==='saat'?d.was[0]:d.art==='streuer'?'duenger':''});ankoppeln(v,G,true);hinstellen(v,[x,z,yaw]);o[6]=[v.nr,G.nr]}
function lohnAn(id,leih){const o=FS.lohn.l.find(q=>q[0]===id&&!q[4]);if(!o)return toast('Das hat sich erledigt');if(FS.lohn.l.filter(q=>q[4]===1).length>=3)return toast('Drei Felder auf einmal reichen');const f=FELDER[o[1]];if(f.mein)return;if(leih)o[3]=Math.round(o[3]*LEIHTEIL/50)*50;o[4]=1;o.st=lohnStand(o);if(leih)leihHolen(o);lohnFlagge();kartF=null;toast(leih?`Die Leihmaschine steht an ${fNr(f)}`:`Abgemacht! Ab zu ${fNr(f)}`,3);beep([420,560,700],.05);netzFlotte();hudNeu();save()}
function lohnWeg(id){const o=FS.lohn.l.find(q=>q[0]===id&&q[4]);if(!o)return;if(o[6].some(nr=>{const m=vonNr(FL,nr);return m&&m.wer!=null&&m!==drin&&!m.helfer}))return toast('Da sitzt gerade jemand drin');leihWeg(o,true);FS.lohn.l.splice(FS.lohn.l.indexOf(o),1);lohnFlagge();kartF=null;hudNeu();save()}
/* Seite „Aufträge“: unter den Bestellungen vom Dorf. Auf dem Bildschirm steht der Stand bei den Zielen (lohnZiel) */
function lohnBlatt(){const L=FS.lohn.l,an=L.filter(o=>o[4]),ang=L.filter(o=>!o[4]),fr=f=>{const s=feldStand(f);return!f.wiese&&s.z>=4&&s.fr?' ('+FRUCHT[s.fr].name+')':''};if(frei())return'';
  return'<h3>Arbeit bei den Nachbarn</h3>'+(an.length?an.map(o=>{const f=FELDER[o[1]],v=o[6].map(n=>vonNr(FL,n)).find(Boolean);return zeile(`${fNr(f)}: ${LARB[o[2]].name}${fr(f)}`,o[4]===2?'Fertig und bezahlt. Die Leihmaschine wird abgeholt, sobald du ausgestiegen bist':`${hofVon(f)}, ${lohnProz(o)} % geschafft, Lohn ${eur(o[3])}. ${LARB[o[2]].text}`,`<div class="kn">${v&&o[4]===1&&v!==drin?knopf('rein:'+v.nr,'Einsteigen','class="go"'):''}${knopf('lohnweg:'+o[0],o[4]===2?'Zurückgeben':'Abbrechen')}</div>`)}).join(''):'')+
   (ang.length?ang.map(o=>{const f=FELDER[o[1]],a=LARB[o[2]];return zeile(`${fNr(f)}: ${a.name}${fr(f)}`,`${hofVon(f)}, ${ha(f)}. ${a.text}. Lohn ${eur(o[3])}, mit Leihmaschine ${eur(Math.round(o[3]*LEIHTEIL/50)*50)}`,`<div class="kn">${knopf('lohn:'+o[0]+'/1','Mit Leihmaschine','class="go"')}${knopf('lohn:'+o[0]+'/0','Selber')}</div>`)}).join(''):'<p class="klein">Gerade braucht keiner Hilfe. Schau gleich noch mal rein.</p>')}
const lohnZiel=()=>FS.lohn.l.filter(o=>o[4]===1).map(o=>`<br><b>${fNr(FELDER[o[1]])}:</b> ${lohnText(o)}`).join('');
MTU.lohn=q=>{const [id,l]=q.split('/').map(Number);if(NET.gast)return netzTu('lohn',id,l);lohnAn(id,l)};MTU.lohnweg=q=>{if(NET.gast)return netzTu('lohnweg',+q);lohnWeg(+q)};
NTU.lohn=(nr,id,l)=>lohnAn(+id,!!l);NTU.lohnweg=(nr,id)=>lohnWeg(+id);

/* ---- Bank und Miete ---- */
const KREDITMAX=()=>hart()?60000:150000,ZINS=()=>hart()?.03:.02,KSTUFE=10000,mietPreis=d=>Math.max(20,Math.round(d.preis*.05/10)*10); // Miete je Tag
function kreditUm(n){const p=n>0?Math.min(n,KREDITMAX()-FS.kredit):-Math.min(-n,FS.kredit,Math.max(0,Math.floor(FS.geld)));if(!p)return toast(n>0?'Mehr gibt dir die Bank nicht':FS.kredit?'Dafür fehlt dir Kohle':'Du hast keine Schulden');FS.kredit+=p;if(!frei())FS.geld+=p;toast(p>0?'Hier sind '+eur(p):FS.kredit>0?eur(-p)+' zurückgezahlt':'Schuldenfrei!');beep(p>0?[500,620]:[620,500],.06);save()}
const bankZeile=()=>frei()?'':zeile(FS.kredit?'Schulden bei der Bank: '+eur(FS.kredit):'Bank',`Höchstens ${eur(KREDITMAX())}, kostet ${ZINS()*100} % Zinsen am Tag`,`<div class="kn">${knopf('kredit:'+KSTUFE,'+ '+eur(KSTUFE),FS.kredit>=KREDITMAX()?'disabled':'')}${FS.kredit?knopf('kredit:-'+KSTUFE,'Zurückzahlen',FS.geld<1?'disabled':''):''}</div>`);
MTU.kredit=q=>{if(NET.gast)return netzTu('kredit',+q);kreditUm(+q)};NTU.kredit=(nr,q)=>{if(Math.abs(+q)===KSTUFE)kreditUm(+q)};
/* Viermal am Tag wird abgerechnet: Zinsen und Miete raus, Strom, Honig und Hofladen rein (AUSBAU in ausbau.js) */
const ABRTEIL=.25;
function abrechnen(){const q=Math.floor(DORFZEIT()/ABRTEIL);if(!(FS.abr>0)||FS.abr>q||q-FS.abr>4){FS.abr=q;return}if(q===FS.abr)return;FS.abr=q;const l=[],bu=(n,t)=>{n=Math.round(n);if(!n||frei())return;geld(n,t);l.push(`${t} ${n>0?'+':''}${eur(n)}`)};
  for(const a of AUSBAU)if(bauDa(a.id)&&a.geld)bu(a.geld(ABRTEIL)*(hart()?.7:1),a.konto);if(FS.kredit)bu(-FS.kredit*ZINS()*ABRTEIL,'Zinsen');const m=[...FL,...GL].filter(gemietet);if(m.length)bu(-m.reduce((s,o)=>s+mietPreis(o.d),0)*ABRTEIL,'Miete');
  if(l.length){const t='Abrechnung: '+l.join(', ');hinweis(t,6)}if(FS.geld<-2500&&m.length&&!frei()){for(const o of m){const v=o.d.kat?o:o.an;if(v&&(v===drin||v.wer!=null))continue;maschineRaus(o)}toast('Kein Geld für die Miete, die Maschinen sind weg',4);netzFlotte()}}
function betriebTakt(dt){lohnTakt(dt);ausbauTakt(dt);if(!NET.gast)abrechnen()}
/* Mehrspieler: Der Gastgeber schickt den ganzen Betrieb mit infoPost mit */
const betriebPost=()=>({l:FS.lohn.l.map(o=>[...o]),m:FS.miete,k:FS.kredit,b:FS.bau});
function betriebLesen(m){if(!m||typeof m!=='object')return;if(Array.isArray(m.l)){const l=m.l.slice(0,12).filter(lohnOk),neu=JSON.stringify(l)!==JSON.stringify(FS.lohn.l);if(neu){FS.lohn.l=l;for(const o of l)if(o[4]===1)o.st=lohnStand(o);lohnFlagge();kartF=null;hudNeu();if(offen==='menu'&&blatt==='dorf')blattMalen()}}
  if(Array.isArray(m.m))FS.miete=m.m.filter(Number.isInteger);if(Number.isFinite(m.k))FS.kredit=Math.max(0,m.k);if(Array.isArray(m.b)){const b=m.b.filter(id=>AUSBAU.some(a=>a.id===id));if(JSON.stringify(b)!==JSON.stringify(FS.bau)){FS.bau=b;ausbauZeigen()}}}
