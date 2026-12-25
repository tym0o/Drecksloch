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
 ['Werd Stammlieferant: zehn Aufträge vom Dorf',20000,()=>FS.stat.auftraege>=10]];
/* Wo das Ziel liegt, für den Punkt auf der Karte */
const zielOrt=()=>{const f=n=>[FELDER[n-1].cx,FELDER[n-1].cz],s=id=>[ST(id).x,ST(id).z],d=FL.find(v=>v.rohr);return[f(17),d&&[d.x,d.z],s('silo'),f(11),f(17),s('laden'),f(22),s('fKuh'),0,0,0,s('bio')][FS.ziel]};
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
const kb=document.createElement('canvas');kb.width=kb.height=609;let kartT=0,kartAn=true,kartGross=false,kartF=null;
function karteGrund(){const g=kb.getContext('2d'),d=g.createImageData(609,609),a=d.data;for(let y=0;y<609;y++)for(let x=0;x<609;x++){const k=Math.min(N-1,y*2)*N+Math.min(N-1,x*2),o=(y*609+x)*4;let c;if(dk[k]>-50)c=[150,146,138];else if(h[k]<WASSER)c=[38,130,140];else if(road[k])c=[66,66,70];else if(bio[k]===4)c=[176,171,160];else if(bio[k]===3)c=[146,82,52];else if(pfad[k])c=[132,84,54];else{const s=clamp(.84+.018*h[k],.75,1.08)+.08*grain[k];c=[104*s,150*s,62*s]}a[o]=c[0];a[o+1]=c[1];a[o+2]=c[2];a[o+3]=255}g.putImageData(d,0,0);g.fillStyle='rgba(38,80,34,.8)';for(const t of BAUMST.values())for(const q of t){g.beginPath();g.arc((q.x+H)/C/2,(q.z+H)/C/2,2.4,0,7);g.fill()}}
/* Auf der großen Karte kürzer, sonst stapeln sich die Namen */
const KNAME={silo:'Dein Hof',hoftank:'',saat:'',heu:'',guelleK:'',guelleB:'',fKuh:'Kühe',fSchaf:'Schafe',fSau:'Schweine',fPferd:'Pferde',zapf1:'Sprit-Schorsch',zapf2:'Diesel-Dörte',muehle:'Wassermühle',markt:'Hofmarkt',hafen:'Hafen',saege:'Sägewerk'};
const hex=c=>'#'+c.toString(16).padStart(6,'0'),feldFarbe=s=>s.z===Z_STOPPEL?'#b99450':s.z===Z_PFLUG?'#4a2618':s.z===Z_GRUBBER?'#7a4227':s.z===Z_WIESE?(s.reif>.5?'#4f9a2c':'#86b455'):s.reif>.5?hex(FRUCHT[s.fr].farbe):['#7a5a30','#7a7a34','#6f9036','#62a038','#8aa83a'][Math.min(4,s.stufe)];
function karteBild(dt){const c=$('karte');c.hidden=!kartAn&&!kartGross;if(c.hidden||(kartT-=dt)>0)return;kartT=.12;const w=Math.round(c.clientWidth*Math.min(devicePixelRatio,2));if(!w)return;if(c.width!==w){c.width=c.height=w;kartF=null}const g=c.getContext('2d'),o=drin||fuss,zo=kartGross?w/(2*H):w/200,cx=kartGross?0:clamp(o.x,100-H,H-100),cz=kartGross?0:clamp(o.z,100-H,H-100),X=x=>(x-cx)*zo+w/2,Y=z=>(z-cz)*zo+w/2,u=w/(kartGross?620:150);
  g.drawImage(kb,X(-H),Y(-H),2*H*zo,2*H*zo);if(!kartF||time-kartF.t>3)kartF={t:time,s:FELDER.map(feldStand)};g.textAlign='center';g.textBaseline='middle';
  FELDER.forEach((f,i)=>{const r=[X(f.x0),Y(f.z0),(f.x1-f.x0)*zo,(f.z1-f.z0)*zo];g.fillStyle=feldFarbe(kartF.s[i]);g.fillRect(...r);g.lineWidth=(f.mein?2.4:f.lohn?3:1)*u;g.strokeStyle=f.mein?'#ffb700':f.lohn?'#ff5a1f':'rgba(255,255,255,.55)';g.strokeRect(...r);g.font=`900 ${(kartGross?17:13)*u}px ${TITEL}`;g.fillStyle='#fff';g.strokeStyle='rgba(0,0,0,.65)';g.lineWidth=3*u;g.strokeText(f.nr+1,X(f.cx),Y(f.cz));g.fillText(f.nr+1,X(f.cx),Y(f.cz))});
  const punkt=(x,z,r,f)=>{for(const [q,c2] of [[r+1,'#1f1a15'],[r,f]]){g.fillStyle=c2;g.beginPath();g.arc(X(x),Y(z),q*u,0,7);g.fill()}};
  for(const s of STAT){if(!kartGross&&!s.kauf&&!s.laden&&!s.lager)continue;punkt(s.x,s.z,kartGross?4:3,s.kauf?'#7cc96b':s.sprit?'#ff5a1f':s.laden?'#ffb700':s.tier?'#ffb6a0':'#cfe6f2');if(FS.dorf.l.some(o=>o[6]&&o[1]===s.id))punkt(s.x,s.z,6,'#ffb700');const name=KNAME[s.id]??s.name;if(!kartGross||!name)continue;g.font=`700 ${11*u}px ${SCHRIFT}`;g.textAlign=s.x>250?'right':s.x<-250?'left':'center';g.lineWidth=3*u;g.strokeStyle='rgba(20,14,8,.85)';const z=Y(s.z)+(['saat','guelleB','heu','guelleK'].includes(s.id)?13:-11)*u;g.strokeText(name,X(s.x),z);g.fillStyle='#fff';g.fillText(name,X(s.x),z)}
  for(const G of GL)if(!G.an)punkt(G.x,G.z,kartGross?2:1.6,'#9aa0a6');for(const v of FL)if(v!==drin)punkt(v.x,v.z,kartGross?3:2.4,hex(v.d.farbe));if(NET.an)for(const [nr,q] of NET.zuf)if(q.g.visible)punkt(q.x,q.z,kartGross?4:3.2,NFARBE[nr]);const zi=zielOrt();if(zi){const r=12*u,x=clamp(X(zi[0]),r,w-r),y=clamp(Y(zi[1]),r,w-r),q=(5+Math.sin(time*5)*1.2)*u;g.lineWidth=5*u;g.strokeStyle='#1f1a15';g.beginPath();g.arc(x,y,q,0,7);g.stroke();g.lineWidth=2.6*u;g.strokeStyle='#ff5a1f';g.stroke()}
  if(kartGross){g.font=`700 ${11*u}px ${SCHRIFT}`;g.textAlign='center';g.lineWidth=3*u;g.strokeStyle='rgba(20,14,8,.85)';g.strokeText('Forst',X(50),Y(-126));g.fillStyle='#fff';g.fillText('Forst',X(50),Y(-126))}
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
