/* ---------- Drecksloch-Farming: Anzeige, Übersichtskarte, Ziele, Tasten ---------- */
let hinT=0;const hinweis=(t,s=5)=>{$('hint').textContent=t;$('hint').classList.add('on');hinT=s};
const zahl=n=>Math.round(n).toLocaleString('de-DE'),fNr=f=>(f.wiese?'Wiese ':'Feld ')+(f.nr+1);

/* ---- Ziele: führen einmal durch alles, was der Hof kann ---- */
const ZIELE=[
 ['Drisch das reife Weizenfeld 17. Der Drescher steht auf dem Hof',1500,()=>FS.stat.ernte>600],
 ['Stell einen Anhänger links neben den Drescher und tank das Korn ab',1000,()=>FS.stat.abgetankt],
 ['Bring das Korn ins Hofsilo oder verkauf es. Preise stehen im Menü',1500,()=>FS.stat.abgeladen],
 ['Säe Feld 11, es ist schon gegrubbert. Sämaschine mit Q anhängen',1500,()=>FS.stat.gesaet>500],
 ['Grubber die Stoppeln von Feld 17, damit dort wieder was wächst',1500,()=>feldStand(FELDER[16]).z!==Z_STOPPEL],
 ['Düng ein Feld mit dem Streuer oder mit Gülle. Geräte gibt es beim Landhandel',2000,()=>FS.stat.geduengt>500],
 ['Mäh deine Wiese 22. Danach wenden und schwaden, dann ist es Heu',2500,()=>FS.stat.gemaeht>500],
 ['Füttere deine Kühe. Gras und Heu mögen sie, Stroh macht den Stall gemütlich',2000,()=>FS.stat.gefuettert],
 ['Lass einen Helfer ran: auf dem Feld H drücken',1500,()=>FS.stat.helfer],
 ['Kauf noch ein Feld, im Menü unter Land',3000,()=>FS.land.length>3],
 ['Press fünf Ballen',3000,()=>FS.stat.ballen>=5],
 ['Fütter die Biogasanlage mit 5.000 Litern Grünzeug',4000,()=>FS.bio>=5000],
 ['Verdien insgesamt 150.000 €',10000,()=>FS.stat.verkauft>=150000],
 ['Werd Großbauer: zehn Felder und Wiesen',30000,()=>FS.land.length>=10],
 ['Liefer einen Auftrag vom Dorf rechtzeitig ab, im Menü unter Aufträge',4000,()=>FS.stat.auftraege>0],
 ['Werd Stammlieferant: zehn Aufträge vom Dorf',20000,()=>FS.stat.auftraege>=10],
 ['Hilf einem Nachbarn auf dem Feld, im Menü unter Aufträge',3000,()=>FS.stat.lohn>0],
 ['Hol zwanzig Eier bei den Hühnern hinterm Wohnhaus',1500,()=>FS.stat.eier>=20],
 ['Reite eine Runde. Der Ponyhof ist gegenüber vom Hof',1500,()=>FS.stat.geritten],
 ['Fäll fünf Bäume im Forst. Zu Fuß geht das mit der Motorsäge',2500,()=>FS.stat.baeume>=5],
 ['Bau deinen Hof aus, im Menü unter Land',4000,()=>FS.bau.length>0],
 ['Mach Silage: Häckselgut ins Fahrsilo, festfahren, zudecken und warten',6000,()=>FS.stat.silage>0],
 ['Werkstatt oder Waschplatz: Tu einer Maschine was Gutes',1000,()=>FS.stat.repariert||FS.stat.gewaschen],
 ['Zehn Felder für die Nachbarn',15000,()=>FS.stat.lohn>=10],
 ['Bau alles aus, was der Hof hergibt',40000,()=>FS.bau.length>=AUSBAU.length]];
/* Wo das Ziel liegt, für den Punkt auf der Karte */
const zielOrt=()=>{const f=n=>[FELDER[n-1].cx,FELDER[n-1].cz],s=id=>[ST(id).x,ST(id).z],d=FL.find(v=>v.rohr);return[f(17),d&&[d.x,d.z],s('silo'),f(11),f(17),s('laden'),f(22),s('fKuh'),0,0,0,s('bio'),0,0,0,0,0,[131,113],s('fPferd'),[50,-126],0,s('fahr1'),s('werk')][FS.ziel]};
function ziele(){const z=ZIELE[FS.ziel];if(!z||!z[2]())return;FS.ziel++;FS.geld+=z[1];toast('Geschafft! +'+eur(z[1]),3);netzSag({t:'toast',x:'Geschafft! +'+eur(z[1])});beep([520,660,780,1040],.08);hudNeu();save()}

/* ---- Was die Tasten gerade tun. Daraus entstehen die Tastenleiste und die Knöpfe am Tablet ---- */
function aktionen(){const l=[];if(fuss.reit&&fuss.an)return[['F','Absteigen',()=>absitzen()],['E','Springen',rittSprung]];if(fuss.an){const v=naechstes(),s=stallNah(),st=station(fuss.x,fuss.z,3);const pf=pferdNah();if(pf)l.push(['F','Aufsteigen',()=>aufsitzen(pf)]);else if(v)l.push(['F','Einsteigen',()=>einsteigen(v)]);if(s)l.push(['E',TIERE[s].name,()=>stallAuf(s)]);else if(st&&st.laden)l.push(['E','Landhandel',()=>panel('laden')]);else if(poolNah())l.push(['E','Reinspringen',baden]);else if(belloNah())l.push(['E','Bello kraulen',kraulen]);else if(SAEGE.i<0){const b=forstNah();if(b>=0)l.push(['E','Baum fällen',()=>saegeAn(b)])}return l}
  const v=drin,G=v.kopf||v.hinten,r=rInfo(v),k=koppelZiel(v),steht=Math.abs(v.v)<1.2;if(v.harv)l.push(['E',v.hv?'Abbrechen':'Baum fällen',()=>harvUm(v)]);else if(G&&!['kipper','misch','umlade'].includes(G.d.art)&&!v.helfer)l.push(['E',geraetText(G),()=>geraetUm(v)]);if(r)l.push(['R',r.t,()=>rTaste(v)]);if(G&&G.d.art==='saat')l.push(['G','Saat: '+FRUCHT[G.frucht].name,()=>gTaste(v)]);else if(r&&r.l&&r.l.length>1)l.push(['G','Andere Ware',()=>gTaste(v)]);
  if(k)l.push(['Q',k.d.name+' anhängen',()=>ankoppeln(v,k)]);else if(G&&steht&&!v.helfer&&!G.lauf)l.push(['Q','Abhängen',()=>abkoppeln(v)]);if(v.helfer)l.push(['H','Helfer stopp',()=>helferWeg(v,'Danke, reicht')]);else if(G&&HKANN.includes(G.d.art)&&(feldBei(v.x,v.z)?.mein||feldBei(v.x,v.z)?.lohn))l.push(['H','Helfer ran',()=>helferStart(v)]);if(steht)l.push(['F','Aussteigen',aussteigen]);else if(isTouch&&!v.helfer)l.push(['X',v.temp?'Tempomat aus':'Tempomat',tempomat]);return l}

/* ---- Anzeige. Nur schreiben, was sich geändert hat ---- */
const HT={},setz=(id,t)=>{if(HT[id]!==t){HT[id]=t;$(id).innerHTML=t}};let hudT=0,kmhT=0,aktL=[];const hudNeu=()=>{hudT=0};
const uhrText=()=>{const m=Math.floor(FS.zeit*1440);return String(m/60|0).padStart(2,'0')+':'+String(Math.floor(m%60/5)*5).padStart(2,'0')};
const ladText=G=>G.ballenA&&G.ballen?G.ballenA.length+' von '+G.d.cap+(G.d.holz?' Stämmen':' Ballen'):G.d.cap?zahl(G.load)+' l '+(G.load>.5&&WARE[G.ware]||'')+(G.d.art==='misch'&&G.load>.5?', '+Math.round(mischGut(G)*100)+' % gut':''):GART[G.d.art];
function ortInfo(v){const o=v?v.hinten||v:fuss,s=v?statFuer(v):station(o.x,o.z,3),f=feldBei(o.x,o.z)||v&&feldBei(v.x,v.z);
  if(s){const z=s.kauf?Object.keys(s.kauf).map(w=>w==='holz'?`Stamm Holz ${zahl(preisVon(s,w)*575)} €`:`${WARE[w]} ${zahl(preisVon(s,w)*1000)} €`).concat(s.id==='saege'?[]:'je 1.000 Liter'):s.tier?[`Futter ${zahl(TS(s.tier).futter)} l`,`Stroh ${zahl(TS(s.tier).stroh)} l`,'Frisst '+TIERE[s.tier].frisst.map(w=>WARE[w]).join(', ')]:s.sprit?[`Diesel ${s.sprit.toFixed(2).replace('.',',')} € je Liter`]:s.laden?['Maschinen kaufen: P']:s.silo!=null?[siloText(s.silo)]:s.id==='werk'||s.id==='kurt'?[v?v.schaden>.03?`Verschleiß ${Math.round(v.schaden*100)} %`:'Alles heile':'Fahr eine Maschine her']:s.id==='wasch'?['Dreck runter, Glanz drauf']:[...new Set([...(s.gibt||[]),...(s.was||[]).filter(w=>w!=='ballen')])].map(w=>EINKAUF[w]?`${WARE[w]} ${zahl(einkaufPreis(w)*1000)} € je 1.000 l`:`${WARE[w]} ${zahl(FS.lager[w]||0)} l`);return`<b>${s.name}</b><small>${z.join('<br>')}</small>`}
  if(!f)return'';if(!f.st||time-f.stT>2){f.stT=time;f.st=feldStand(f)}return`<b>${fNr(f)}</b><small>${f.mein?'':f.lohn?`Auftrag: ${lohnText(f.lohn)}<br>`:hofVon(f)+'<br>'}${f.st.text}${f.mein?'<br>Dünger '+Math.round(f.st.duenger*100)+' %'+(f.st.kraut>.04?`<br>Unkraut ${Math.round(f.st.kraut*100)} %`:''):''}</small>`}
function hud(dt){if(tt>0&&(tt-=dt)<=0)$('toast').classList.remove('on');if(hinT>0&&(hinT-=dt)<=0)$('hint').classList.remove('on');if(!playing)return;const v=drin;
  if((kmhT-=dt)<0){kmhT=.08;$('tacho').hidden=!v;if(v){setz('kmh',String(Math.round(Math.abs(v.v)*3.6)));setz('gang',v.v<-.2?'Rückwärts':v.temp?'Tempomat '+Math.round(v.temp):v.d.stufenlos?'Stufenlos':'Gang '+v.gang)}}
  if((hudT-=dt)>0)return;hudT=.2;setz('cash',kohle());setz('uhr',`Tag ${FS.tag}, ${uhrText()}${G.wetter?', '+hwJetzt().name:''}`);const z=ZIELE[FS.ziel];setz('goal',(z?z[0]:'Dein Hof läuft. Viel Spaß!')+lohnZiel()+dorfZiel());
  if(isTouch&&document.body.classList.contains('pedale')!==pedaleAn()){alleLos();document.body.classList.toggle('pedale',pedaleAn())}
  $('gauge').hidden=!v;if(v){const korn2=!!v.rohr,G=korn2?null:v.lader&&v.kopf||v.hinten,cap=korn2?v.d.cap:G&&G.d.cap,ld=korn2?v.load:G?(G.ballen?G.ballenA.length:G.load):0;setz('gName',v.helfer?HNAME[v.helfer.n]+' fährt':G?G.d.name:v.d.name);setz('gVal',korn2?zahl(v.load)+' l '+(v.load>1?WARE[v.ware]:'Korn'):G?ladText(G):v.harv?zahl(FS.stat.baeume||0)+' Bäume gefällt':'Nichts dran');$('bar').style.visibility=cap?'':'hidden';if(cap){$('bar').firstElementChild.style.width=clamp(ld/cap,0,1)*100+'%';$('bar').classList.toggle('full',ld>=cap*.98)}
    setz('tVal',Math.round(v.tank*v.d.tank)+' l');$('tBar').style.width=v.tank*100+'%';$('tank').classList.toggle('knapp',v.tank<.15)}
  aktL=aktionen();const html=(isTouch?aktL.slice(1):aktL).map(a=>isTouch?`<button data-k2="${a[0]}">${a[1]}</button>`:`<span>${a[1]}<kbd>${a[0]}</kbd></span>`).join('');setz('ctx',`<div id="tasten">${html}</div>`);if(isTouch){$('act').style.visibility=aktL.length?'':'hidden';if(aktL[0])setz('bAct',aktL[0][1])}
  const t=ortInfo(v);$('feldinfo').hidden=!t;setz('feldinfo',t)}

/* ---- Übersichtskarte: Grundbild einmal, Felder alle paar Sekunden neu ---- */
const KBS=isTouch?2:1,KBN=Math.ceil(N/KBS),kb=document.createElement('canvas');kb.width=kb.height=KBN;let kartT=0,kartAn=true,kartGross=false,kartF=null;
/* Hänge bekommen Licht von links oben, Felswände Grau, das Wasser wird zur Mitte hin dunkler. Dazu Gleise, Bäume und Dächer */
function karteGrund(){const g=kb.getContext('2d'),d=g.createImageData(KBN,KBN),a=d.data,m=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];
  for(let y=0;y<KBN;y++)for(let x=0;x<KBN;x++){const i=clamp(x*KBS,2,N-3),j=clamp(y*KBS,2,N-3),k=j*N+i,o=(y*KBN+x)*4,sx=h[k+2]-h[k-2],sz=h[k+2*N]-h[k-2*N],l=clamp(1+(sx+sz)*.09,.66,1.26),steil=Math.hypot(sx,sz)/(4*C);let c;
    if(dk[k]>-50)c=[172,167,156];else if(h[k]<WASSER)c=m([74,172,176],[30,108,130],clamp((WASSER-h[k])/2.2,0,1));else if(road[k])c=[84,84,88];else if(bio[k]===4)c=[190,185,174];
    else{c=pfad[k]?[158,120,80]:m([118,166,74],[146,176,86],clamp(h[k]/14,0,1)+.25*(grain[k]*B8-.5));if(!fix[k])c=m(c,[140,128,106],clamp((steil-.55)*1.5,0,.9));if(h[k]<WASSER+.7&&!pfad[k])c=m(c,[206,190,142],.55);c=[c[0]*l,c[1]*l,c[2]*l]}
    a[o]=c[0];a[o+1]=c[1];a[o+2]=c[2];a[o+3]=255}
  g.putImageData(d,0,0);g.save();g.scale(1/C/KBS,1/C/KBS);g.translate(H,H);
  g.strokeStyle='#5b5048';g.lineWidth=2.6;g.beginPath();g.moveTo(-H,KARTE.bahn);g.lineTo(H,KARTE.bahn);g.stroke();g.strokeStyle='#e8e0d2';g.lineWidth=1.3;g.setLineDash([4,4]);g.stroke();g.setLineDash([]);
  for(const [f,r,v] of [['rgba(20,46,16,.35)',2.7,.9],['#3f7a34',2.3,0],['#5c9a45',1.2,-.6]]){g.fillStyle=f;g.beginPath();for(const t of BAUMST.values())for(const q of t){g.moveTo(q.x+v+r,q.z+v);g.arc(q.x+v,q.z+v,r,0,7)}g.fill()}
  const da=DAECHER.filter(o=>o.l*o.b>3),dach=(o,f)=>{if(o.rund){for(const [v,q] of [[.8,'rgba(20,14,8,.35)'],[0,f],[-.5,'rgba(255,255,255,.22)']]){g.fillStyle=q;g.beginPath();g.arc(o.x+v,o.z+v,o.l*(v<0?.6:1),0,7);g.fill()}return}for(const v of [1.1,0]){g.save();g.translate(o.x+v,o.z+v);g.rotate(-(o.yaw||0));g.fillStyle=v?'rgba(20,14,8,.35)':f;g.fillRect(-o.l,-o.b,2*o.l,2*o.b);if(!v){g.fillStyle='rgba(255,255,255,.16)';g.fillRect(-o.l,-o.b,2*o.l,o.b)}g.restore()}};
  for(const o of BAUTEN)if((o.h||9)>=2.4&&o.l*o.b>3.5&&o.l<40&&!da.some(q=>Math.hypot(q.x-o.x,q.z-o.z)<Math.max(q.l,q.b)))dach(o,'#a9a298');for(const o of da)dach(o,o.f);g.restore();kb.da=true}
/* Auf der großen Karte kürzer, sonst stapeln sich die Namen */
const KNAME={silo:'',hoftank:'',saat:'',heu:'',guelleK:'',guelleB:'',fKuh:'Kühe',fSchaf:'Schafe',fSau:'Schweine',fPferd:'Ponyhof',zapf1:'Sprit-Schorsch',zapf2:'Diesel-Dörte',muehle:'Wassermühle',markt:'Hofmarkt',hafen:'Hafen',saege:'Sägewerk',miete:'',mistK:'',fahr1:'',fahr2:'Fahrsilos',werk:'',wasch:'',kurt:'Schrauben-Kurt',laden:'Landhandel',bio:'Biogas'};
const hex=c=>'#'+c.toString(16).padStart(6,'0'),feldFarbe=s=>s.z===Z_STOPPEL?'#b99450':s.z===Z_PFLUG?'#4a2618':s.z===Z_GRUBBER?'#7a4227':s.z===Z_WIESE?(s.reif>.5?'#4f9a2c':'#86b455'):s.reif>.5?hex(FRUCHT[s.fr].farbe):['#7a5a30','#7a7a34','#6f9036','#62a038','#8aa83a'][Math.min(4,s.stufe)];
function karteBild(dt){const c=$('karte');c.hidden=!kartAn&&!kartGross;if(c.hidden||(kartT-=dt)>0)return;kartT=.12;const w=Math.round(c.clientWidth*Math.min(devicePixelRatio,2));if(!w)return;if(c.width!==w){c.width=c.height=w;kartF=null}const g=c.getContext('2d'),o=drin||fuss,zo=kartGross?w/(2*H):w/200,cx=kartGross?0:clamp(o.x,100-H,H-100),cz=kartGross?0:clamp(o.z,100-H,H-100),X=x=>(x-cx)*zo+w/2,Y=z=>(z-cz)*zo+w/2,u=w/(kartGross?620:150);
  g.drawImage(kb,X(-H),Y(-H),2*H*zo,2*H*zo);if(!kartF||time-kartF.t>3)kartF={t:time,s:FELDER.map(feldStand)};g.textAlign='center';g.textBaseline='middle';
  FELDER.forEach((f,i)=>{const r=[X(f.x0),Y(f.z0),(f.x1-f.x0)*zo,(f.z1-f.z0)*zo];g.fillStyle=feldFarbe(kartF.s[i]);g.fillRect(...r);if(zo>1){g.strokeStyle='rgba(30,16,4,.13)';g.lineWidth=1.6*zo;g.beginPath();if(!f.dir)for(let x=f.x0+3;x<f.x1;x+=5){g.moveTo(X(x),r[1]);g.lineTo(X(x),r[1]+r[3])}else for(let z=f.z0+3;z<f.z1;z+=5){g.moveTo(r[0],Y(z));g.lineTo(r[0]+r[2],Y(z))}g.stroke()}g.lineWidth=(f.mein?2.4:f.lohn?3:1)*u;g.strokeStyle=f.mein?'#ffb700':f.lohn?'#ff5a1f':'rgba(255,255,255,.55)';g.strokeRect(...r);g.font=`900 ${(kartGross?17:13)*u}px ${TITEL}`;g.fillStyle='#fff';g.strokeStyle='rgba(0,0,0,.65)';g.lineWidth=3*u;g.strokeText(f.nr+1,X(f.cx),Y(f.cz));g.fillText(f.nr+1,X(f.cx),Y(f.cz))});
  const punkt=(x,z,r,f)=>{for(const [q,c2] of [[r+1,'#1f1a15'],[r,f]]){g.fillStyle=c2;g.beginPath();g.arc(X(x),Y(z),q*u,0,7);g.fill()}};
  for(const s of STAT){if(!kartGross&&!s.kauf&&!s.laden&&!s.lager)continue;punkt(s.x,s.z,kartGross?4:3,s.kauf?'#7cc96b':s.sprit?'#ff5a1f':s.laden?'#ffb700':s.tier?'#ffb6a0':'#cfe6f2');if(FS.dorf.l.some(o=>o[6]&&o[1]===s.id))punkt(s.x,s.z,6,'#ffb700');const name=KNAME[s.id]??s.name;if(!kartGross||!name)continue;g.font=`700 ${11*u}px ${SCHRIFT}`;g.textAlign=s.x>250?'right':s.x<-250?'left':'center';g.lineWidth=3*u;g.strokeStyle='rgba(20,14,8,.85)';const z=Y(s.z)+(['saat','guelleB','heu','guelleK','fahr2','fPferd'].includes(s.id)?13:-11)*u;g.strokeText(name,X(s.x),z);g.fillStyle='#fff';g.fillText(name,X(s.x),z)}
  for(const G of GL)if(!G.an)punkt(G.x,G.z,kartGross?2:1.6,'#9aa0a6');for(const v of FL)if(v!==drin)punkt(v.x,v.z,kartGross?3:2.4,hex(v.d.farbe));if(NET.an)for(const [nr,q] of NET.zuf)if(q.g.visible)punkt(q.x,q.z,kartGross?4:3.2,NFARBE[nr]);const zi=zielOrt();if(zi){const r=12*u,x=clamp(X(zi[0]),r,w-r),y=clamp(Y(zi[1]),r,w-r),q=(5+Math.sin(time*5)*1.2)*u;g.lineWidth=5*u;g.strokeStyle='#1f1a15';g.beginPath();g.arc(x,y,q,0,7);g.stroke();g.lineWidth=2.6*u;g.strokeStyle='#ff5a1f';g.stroke()}
  if(kartGross){g.font=`700 ${11*u}px ${SCHRIFT}`;g.textAlign='center';g.lineWidth=3*u;g.strokeStyle='rgba(20,14,8,.85)';for(const [t,x,z] of [['Forst',50,-126],['Dein Hof',120,12],['Rotbach',-258,352]]){g.strokeStyle='rgba(20,14,8,.85)';g.strokeText(t,X(x),Y(z));g.fillStyle='#fff';g.fillText(t,X(x),Y(z))}}
  g.save();g.translate(X(o.x),Y(o.z));g.rotate(-o.yaw);g.fillStyle='#fff';g.strokeStyle='#1f1a15';g.lineWidth=1.5*u;g.beginPath();g.moveTo(8*u,0);g.lineTo(-5*u,5*u);g.lineTo(-2.5*u,0);g.lineTo(-5*u,-5*u);g.closePath();g.fill();g.stroke();g.restore()}
const karteUm=()=>{kartGross=!kartGross;$('karte').classList.toggle('gross',kartGross);kartT=0;kartF=null};$('karte').addEventListener('click',karteUm);

/* ---- Tasten ---- */
const taste=k=>{const a=aktionen().find(q=>q[0]===k);if(a){a[2]();hudNeu();return true}return false};
const tempomat=()=>{const v=drin,G=v.kopf||v.hinten;v.temp=v.temp?0:Math.abs(v.v)>1.2?Math.round(Math.abs(v.v)*3.6):G&&G.d.v<90?G.d.v:20;toast(v.temp?'Tempomat '+v.temp+' km/h':'Tempomat aus')};
const TASTE={KeyF:()=>taste('F')||toast(fuss.an?'Geh näher ran':'Erst anhalten'),KeyE:()=>taste('E')||drin&&geraetUm(drin),KeyR:()=>taste('R')||drin&&rTaste(drin),KeyQ:()=>taste('Q')||drin&&(drin.kopf||drin.hinten?abkoppeln(drin):toast(drin.rohr?(drin.d.haeck?'Der braucht das Maul vom Häcksler':'Fahr vorwärts an ein Schneidwerk'):'Fahr rückwärts an ein Gerät')),KeyG:()=>drin&&gTaste(drin),KeyH:()=>drin&&(drin.helfer?helferWeg(drin,'Danke, reicht'):helferStart(drin)),
  KeyC:()=>kabineUm(),KeyM:()=>karteUm(),KeyN:()=>kartAn=!kartAn,KeyP:()=>panel('laden'),KeyL:()=>{if(drin){drin.licht=!drin.licht;beep([500],.03)}},KeyX:()=>drin&&tempomat()};
addEventListener('keydown',e=>{if(!playing||e.target.tagName==='INPUT')return;const c=e.code;if(c==='Escape'){if(kartGross)karteUm();else panel(offen?null:'menu');return}if(offen){if(c==='KeyP'&&offen==='laden')panel(null);return}if(['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown'].includes(c))e.preventDefault();if(e.ctrlKey||e.metaKey||e.altKey)return;if(c==='Enter'&&NET.an){e.preventDefault();return chatAuf()}audio();K[c]=true;if(e.repeat)return;if(c==='Tab')wechselMaschine(e.shiftKey?-1:1);else if(TASTE[c])TASTE[c]();hudNeu()});
addEventListener('keyup',e=>{K[e.code]=false});
$('ctx').addEventListener('click',e=>{const b=e.target.closest('[data-k2]');if(b)taste(b.dataset.k2)});$('bAct').onclick=()=>{if(aktL[0])taste(aktL[0][0])};
