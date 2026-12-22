/* ---------- Bagger-Duell: im Mehrspieler gegeneinander in der Battle-Arena ----------
   Nutzt Arena, Waffen und Anzeige vom Bagger-Battle (BAT, battle.js). Die anderen Spieler stehen als Gegner mit nr in BAT.feinde.
   Alle fahren den gleichen Bagger mit den gleichen Werten (DU_BS), der Ausbau aus der Werkstatt zählt hier nicht, gespeichert wird nichts.
   Wer schießt, prüft seine Treffer und meldet den Schaden (dut). Wer getroffen wird, rechnet sein Leben selbst. Der Gastgeber zählt Punkte, wirft Beute ab und beendet die Runde.
   Solange NET.duell gilt, ruht die Baustelle: V[0] gehört jedem selbst, Maschinenstände werden weder geschickt noch gelesen.
   Nachrichten: du Anfang, dup Stände, dus Schüsse, dut Treffer, duf Fass, dur Schrottregen, dud Beute, duw Beute weg, dub neue Fässer, duo verschrottet, duz Punkte, due Schluss */
const DU={l:[],p:{},ziel:5,ar:0,t:0,schuss:[],blitz:[],hit:new Map(),stand:new Map(),von:null,vonT:0,schuld:null,ende:0,vorbei:false,beute:0,beuteT:0,fassT:0,heim:null},DU_ZIEL=[3,5,10],DU_LEBEN=220,DU_WEG=['macht Altmetall aus','verschrottet','faltet','schickt zum TÜV:','parkt in der Presse:'];
const duName=nr=>NET.leute.find(l=>l.nr===nr)?.name||'?',duZahl=(l,n)=>Array.isArray(l)&&l.length>=n&&l.every(Number.isFinite);
const duBS=ar=>({...btStand(),mod:BT_MOD.map(()=>0),waf:BT_WAFFE.map(()=>1),bg:0,ar:btZahl(ar,0,BT_ARENA.length-1),st:1});
/* ---- Anfang und Ende ---- */
function duLos(){if(!NET.an)return;if(NET.gast)return toast('Das Duell startet der Gastgeber');if(NET.duell)return;if(!playing)return;const l=NET.leute.map(q=>q.nr);if(l.length<2)return toast('Zum Duell gehören mindestens zwei');const m={t:'du',l,ar:DU.ar,ziel:DU.ziel};netzSag(m);duAn(m)}
function duAn(m){if(NET.duell||BAT.an||!playing||!Array.isArray(m.l)||!m.l.includes(NET.nr))return;panel(null);if(cab)kabineUm();
  const f=fuss.an&&!smIch&&!fuss.auf?{x:fuss.x,z:fuss.z,yaw:fuss.yaw}:null;if(rope)rope=null;NET.duell=true;
  Object.assign(DU,{l:m.l.filter(Number.isInteger).slice(0,NPLATZ),p:{},ziel:clamp(m.ziel|0,1,20),t:0,schuss:[],blitz:[],hit:new Map(),stand:new Map(),von:null,vonT:0,schuld:null,ende:0,vorbei:false,beute:0,beuteT:6,fassT:25,heim:[cur,f]});for(const n of DU.l)DU.p[n]=0;
  einsteigen();if(cur!==0)go(0);const g=DU.l.filter(n=>n!==NET.nr).map(duBau);btStart(duBS(m.ar));for(const e of g){btAdd(e.g);BAT.feinde.push(e)}
  const v=V[0],w=DU.l.indexOf(NET.nr)/DU.l.length*6.283+.4;duSetz(ARENA.x+Math.cos(w)*36,ARENA.z+Math.sin(w)*36);BAT.sicher=3.6;DU.serie={};for(const i of [0,1,2,3])setTimeout(()=>{if(!NET.duell)return;beep([i<3?440:880],i<3?.09:.3);if(i)btText(V[0].x,5,V[0].z,i<3?String(3-i):'FEUER!',i<3?'#fff':'#ffb700',2.2)},400+i*800);toast('Duell! Wer zuerst '+DU.ziel+' verschrottet, gewinnt',3.5)}
/* An diese Stelle, aber nicht in einen Container oder die Glut, Blick zur Mitte */
function duSetz(x,z){const o={x,z};for(let k=0;k<20;k++){arenaHalt(o,3.2);const g=ARENA.a.glut.find(q=>Math.hypot(o.x-ARENA.x-q[0],o.z-ARENA.z-q[1])<q[2]+3);if(!g)break;o.x+=(Math.random()-.5)*14;o.z+=(Math.random()-.5)*14}btSetz(V[0],o.x,o.z,Math.atan2(o.z-ARENA.z,ARENA.x-o.x));BAT.px=o.x;BAT.pz=o.z;look.set(o.x,V[0].y+1.4,o.z)}
/* Zurück auf die Baustelle, jeder dahin, wo er vorher war */
function duAus(t){if(!NET.duell)return;btAbbau();BS=btStand();const [i,f]=DU.heim;if(playing){if(cab)kabineUm();if(cur!==i)go(i);if(f){Object.assign(fuss,{an:true,x:f.x,z:f.z,yaw:f.yaw,v:0,luft:0,vy:0,wink:0,auf:false});fuss.y=fuss.gy=rhAt(f.x,f.z);ich.visible=true;orb.d=6;orb.pitch=.28;schalter()}}
  for(const s of NET.stand)s.length=0;NET.duell=false;NET.t=0;hud(true);netzMalen();if(NET.lobby&&!NET.gast&&NET.an)panel('duLobby');if(t)toast(t,3)}
/* ---- Die anderen ---- */
function duBau(nr){const g=kopie(0,MODELLE[0][0]),k=g.children.slice(1),dr=new THREE.Group();for(const o of k)dr.add(o);g.add(dr);const c=new THREE.Color(NFARBE[nr]||'#fff').getHex(),ring=btRing(c,.9,.86);ring.position.y=.15;ring.scale.setScalar(3.4);g.add(ring);g.visible=false;
  return{nr,art:'spieler',d:{v:0,soll:16,p:1},g,dr,s:1.15,x:ARENA.x,z:ARENA.z,yaw:0,vx:0,vz:0,hp:DU_LEBEN,max:DU_LEBEN,hpS:DU_LEBEN,name:duName(nr),fall:1,tot:0,kipp:0,bt:0,rt:0,l:[]}}
function duGegner(e,dt,pvx,pvz){const L=e.l;if(!L.length)return;e.fall=0;const s=performance.now()-120;let a=L[0],b=L[L.length-1];for(let q=L.length-1;q>0;q--)if(L[q-1].t<=s){a=L[q-1];b=L[q];break}
  const t=a===b?1:clamp((s-a.t)/Math.max(1,b.t-a.t),0,1.3),A=a.p,B=b.p,x=lerp(A[0],B[0],t),z=lerp(A[1],B[1],t);if(a!==b){const d=Math.max(.02,(b.t-a.t)/1000);e.vx=clamp((B[0]-A[0])/d,-40,40);e.vz=clamp((B[1]-A[1])/d,-40,40)}
  e.x=x;e.z=z;e.yaw=A[2]+wrap(B[2]-A[2])*t;const sl=A[3]+wrap(B[3]-A[3])*t;e.hp=B[4];e.sicher=!!(B[6]&2);const tot=!!(B[6]&1);if(tot&&!e.tot){btRumms(x,rhAt(x,z)+1.5,z,0,6,'ich',{nur:1});btTeile(0,24,x,rhAt(x,z)+1,z,[0xffb700,0x26282a,0x777d82],12,.7);BAT.jubel=1}e.tot=tot?1:0;
  const g=e.g,y=rhAt(x,z);e.bt=Math.max(0,e.bt-dt);g.visible=!tot&&(!e.sicher||(time*10|0)%2>0);g.position.set(x,y,z);g.rotation.y=e.yaw;g.scale.setScalar(1+e.bt*.6);const u=g.paar&&g.paar.get(up);if(u)u.rotation.y=sl;e.dr.rotation.y=sl;if(tot)return;
  /* Rammen: Jeder schiebt nur sich selbst raus, der Schnellere meldet den Schaden */
  const v=V[0],dx=v.x-x,dz=v.z-z,d=Math.hypot(dx,dz)||1,rr=1.9*(v.g||1)+1.9;if(BAT.ko||d>=rr)return;const nx=dx/d,nz=dz/d,st=-(pvx*nx+pvz*nz),se=e.vx*nx+e.vz*nz;v.x+=nx*(rr-d);v.z+=nz*(rr-d);arenaHalt(v,2*(v.g||1));
  if(st>4&&st>se&&e.rt<BAT.dauer){e.rt=BAT.dauer+.6;const tu=BAT.turboT>0;duTreff(e,Math.min(45,(5+1.6*st)*(tu?1.4:1)),{x:v.x,z:v.z,kraft:tu?16:8});rausch(300,120,.2,.4);klack(1,x,z,true);shake=Math.max(shake,.4);btTeile(1,8,(v.x+x)/2,y+1.4,(v.z+z)/2,[0xffd400,0xffffff],9,.22)}}
/* Treffer sammeln und mit dem nächsten Stand melden */
function duTreff(e,dmg,o={}){if(e.tot||e.sicher||DU.vorbei||!(dmg>0))return;const h=DU.hit.get(e.nr)||[0,0,0];h[0]+=dmg;if(o.kraft&&o.x!==undefined){const dx=e.x-o.x,dz=e.z-o.z,q=Math.hypot(dx,dz)||1;h[1]+=dx/q*o.kraft;h[2]+=dz/q*o.kraft}DU.hit.set(e.nr,h);e.bt=.12;BAT.schaden+=dmg;if(!o.regen)BAT.regenL=Math.min(btRegenMax(),BAT.regenL+dmg);
  if(o.still){e.sum=(e.sum||0)+dmg;if(e.sum>6){btText(e.x,3.4,e.z,Math.round(e.sum),'#ff9a3c',.8);e.sum=0}}else btText(e.x+(Math.random()-.5)*1.5,3.6,e.z,Math.round(dmg))}
/* Ich bin getroffen. Kein kurzer Schutz wie gegen Bots, sonst zählt von einer Schrottladung nur ein Blech */
function duAua(von,d,kx,kz){if(BAT.ko||DU.vorbei||BAT.sicher>0)return;const v=V[0];if(BAT.schild>0){const q=Math.min(BAT.schild,d);BAT.schild-=q;d-=q}BAT.hp-=d;BAT.ruhe=0;DU.von=von;DU.vonT=6;BAT.rot=Math.min(1,BAT.rot+.15+d/BAT.max*2);if(d>5){beep([180,120],.06,'square');shake=Math.max(shake,clamp(d/30,.2,.8))}v.kx=clamp((v.kx||0)+kx,-34,34);v.kz=clamp((v.kz||0)+kz,-34,34)}
function duKo(){const v=V[0];BAT.ko=1;BAT.hp=0;BAT.ende=2.6;BAT.turboT=0;const von=DU.vonT>0?DU.von:null;btRumms(v.x,rhAt(v.x,v.z)+1.5,v.z,0,7,'ich',{nur:1});rausch(200,60,1.2,.5);toast(von!=null&&von!==NET.nr?duName(von)+' hat dich erwischt':'Selber verschrottet. Respekt',2.2);
  if(NET.gast)netzSag({t:'duo',von});else duPunkt(NET.nr,von)}
function duAuf(){let best=null,bd=-1;for(let k=0;k<14;k++){const o=btPlatz(0),d=Math.min(99,...BAT.feinde.filter(e=>!e.tot&&e.l.length).map(e=>Math.hypot(e.x-o.x,e.z-o.z)));if(d>bd){bd=d;best=o}}Object.assign(BAT,{ko:0,hp:BAT.max,schild:0,sicher:2.5,turbo:0,klebt:0,kaffee:0,doppel:0,ende:0});DU.von=null;DU.vonT=0;duSetz(best.x,best.z);beep([330,440,660],.06)}
/* ---- Gastgeber: Punkte und Beute ---- */
function duPunkt(nr,von){if(NET.gast||DU.vorbei||!DU.l.includes(nr))return;if(Number.isInteger(von)&&von!==nr&&DU.l.includes(von))DU.p[von]=(DU.p[von]||0)+1;else von=null;const m={t:'duz',p:DU.p,nr,von};netzSag(m);duMeld(m);if(von!==null&&DU.p[von]>=DU.ziel)duFertig(von)}
function duMeld(m){/* Serien: drei und mehr hintereinander, ohne selbst dran zu sein */DU.serie=DU.serie||{};DU.serie[m.nr]=0;const s=m.von!=null?DU.serie[m.von]=(DU.serie[m.von]||0)+1:0;if(s>2)return toast((m.von===NET.nr?'Du':duName(m.von))+': '+s+' am Stück! '+wahl1(['Läuft heiß','Unaufhaltsam','Schrottpresse auf Beinen']),2.4);if(m.von!=null&&m.nr!==NET.nr)toast(duName(m.von)+' '+wahl1(DU_WEG)+' '+duName(m.nr),2)}
function duFertig(nr){if(DU.vorbei)return;const m={t:'due',nr,p:DU.p};netzSag(m);duSchluss(m)}
function duSchluss(m){DU.vorbei=true;DU.ende=4.5;BAT.jubel=1;const l=DU.l.map(n=>duName(n)+' '+(DU.p[n]|0)).join(', ');toast(m.nr==null?'Duell abgebrochen':(m.nr===NET.nr?'Gewonnen! Du bist der Schrottkönig':duName(m.nr)+' gewinnt das Duell')+'. '+l,4.5);if(m.nr==null)DU.ende=.01;else beep(m.nr===NET.nr?[523,659,784,1047]:[392,330,262],.12)}
function duAbbruch(){if(NET.gast)return toast('Beenden kann nur der Gastgeber');duFertig(null)}
function duChef(dt){const da=DU.l.filter(n=>NET.leute.some(l=>l.nr===n));if(da.length<2)return duFertig(da.length&&DU.p[da[0]]?da[0]:null);
  if((DU.beuteT-=dt)<0){DU.beuteT=8;if(BAT.drop.length<5){const o=btPlatz(0),m={t:'dud',id:++DU.beute,a:wahl1(['kiste','kiste','kaffee','doppel','schild']),x:auf3(o.x),z:auf3(o.z)};netzSag(m);duBeute(m)}}
  if((DU.fassT-=dt)<0){DU.fassT=25;netzSag({t:'dub'});btFaesser()}}
function duBeute(m){if(!['kiste','kaffee','doppel','schild'].includes(m.a)||!duZahl([m.x,m.z,m.id],3))return;const g=BT_DING[m.a]();btAdd(g);g.scale.setScalar(1.25);BAT.drop.push({a:m.a,id:m.id,m:g,n:0,x:clamp(m.x,ARENA.x-ARENA.r,ARENA.x+ARENA.r),z:clamp(m.z,ARENA.z-ARENA.r,ARENA.z+ARENA.r),vx:0,vz:0,h:9,vy:0,t:20,ph:0})}
/* ---- Ein Bild, aufgerufen aus btTakt() ---- */
function duTakt(dt){DU.vonT-=dt;for(const e of BAT.feinde)if(!NET.leute.some(l=>l.nr===e.nr)){e.raus=1;scene.remove(e.g)}
  if(BAT.hp<=0&&!BAT.ko&&!DU.vorbei)duKo();if(BAT.ko&&!DU.vorbei&&(BAT.ende-=dt)<=0)duAuf();if(BAT.ko&&Math.random()<dt*9)puff(V[0].x,rhAt(V[0].x,V[0].z)+2,V[0].z,1.8,0x2a2624);
  if(!NET.gast&&!DU.vorbei)duChef(dt);if(DU.vorbei&&(DU.ende-=dt)<=0)return duAus('Zurück auf der Baustelle');
  if((DU.t+=dt)<.05)return;DU.t=0;const v=V[0],p=[v.x,v.z,v.yaw,ex.slew,Math.max(0,BAT.hp),BAT.schild,(BAT.ko?1:0)|(BAT.sicher>0?2:0),BAT.w].map(auf3);
  if(NET.gast)netzSag({t:'dup',p});else{const l=[[NET.nr,...p]];for(const [n,q] of DU.stand)l.push([n,...q]);DU.stand.clear();netzSag({t:'dup',l})}
  if(DU.schuss.length||DU.blitz.length){netzSag({t:'dus',nr:NET.nr,l:DU.schuss,b:DU.blitz});DU.schuss=[];DU.blitz=[]}
  for(const [n,h] of DU.hit){const m={t:'dut',an:n,nr:NET.nr,d:h.map(auf3)};if(NET.gast)netzSag(m);else schick(NET.verb.get(n),m)}DU.hit.clear()}
/* Eigene Schüsse für die anderen merken */
const duSchuss=o=>{if(DU.schuss.length<60)DU.schuss.push([o.form,[o.x,o.y,o.z,o.vx,o.vy,o.vz,o.t,o.g||0,o.huepf||0,o.rad||0,o.bogen?1:0,o.pf?1:0].map(auf3)])};
const DU_FORM=['rakete','niete','blech','reifen','fass'];
/* ---- Post. nr: von welchem Gast, beim Gast selbst undefined ---- */
function duPost(m,nr){if(m.t==='du')return nr===undefined?duAn(m):undefined;if(m.t==='dul'){if(nr===undefined&&!NET.duell)toast('Gleich geht es los: '+(BT_ARENA[m.ar|0]?.k||'Arena')+', bis '+(m.ziel|0),3.5);return}if(!NET.duell)return;const chef=nr===undefined,von=chef?m.nr:nr;if(!chef&&!DU.l.includes(nr))return;
  const stand=(n,p)=>{if(!duZahl(p,8)||n===NET.nr)return;const e=BAT.feinde.find(q=>q.nr===n);if(!e)return;e.l.push({t:performance.now(),p});if(e.l.length>8)e.l.shift()},weiter=()=>{if(!chef){m.nr=nr;netzSag(m,nr)}};
  switch(m.t){
   case'dup':if(chef){if(Array.isArray(m.l))for(const q of m.l)if(Array.isArray(q))stand(q[0],q.slice(1,9))}else if(duZahl(m.p,8)){stand(nr,m.p);DU.stand.set(nr,m.p.slice(0,8))}return;
   case'dus':weiter();if(Array.isArray(m.l))for(const q of m.l.slice(0,60)){if(!Array.isArray(q)||!DU_FORM.includes(q[0])||!duZahl(q[1],12))continue;const [x,y,z,vx,vy,vz,t,g,hu,rad,bo,pf]=q[1];btSchuss({form:q[0],x,y,z,vx,vy,vz,t:clamp(t,0,6),g,huepf:hu,durch:hu?1:0,rad:clamp(rad,0,9),bogen:bo,pf,ich:false,fremd:1,von,dmg:0})}
    if(Array.isArray(m.b))for(const q of m.b.slice(0,20))if(duZahl(q,6))btBogen(...q.slice(0,6),0x7fe0ff);return;
   case'dut':{if(!duZahl(m.d,3))return;const d=[clamp(m.d[0],0,160),clamp(m.d[1],-34,34),clamp(m.d[2],-34,34)];if(m.an===NET.nr)return duAua(von,...d);if(!chef&&DU.l.includes(m.an))schick(NET.verb.get(m.an),{t:'dut',an:m.an,nr,d});return}
   case'duf':{weiter();const f=BAT.fass.find(q=>!q.weg&&Math.hypot(q.x-m.x,q.z-m.z)<.5);if(f)btZuend(f,.05,von);return}
   case'dur':weiter();if(Array.isArray(m.l))for(const q of m.l.slice(0,12))if(duZahl(q,3))btWrack(q[0],q[1],clamp(q[2],0,4),'fremd',0,5);return;
   case'duw':weiter();for(const d of BAT.drop)if(d.id===m.id)d.t=-1;return;
   case'duo':if(!chef)duPunkt(nr,m.von);return;
   case'dud':if(chef)duBeute(m);return;case'dub':if(chef)btFaesser();return;
   case'duz':if(chef&&m.p){for(const n of DU.l)DU.p[n]=btZahl(m.p[n]);duMeld(m)}return;
   case'due':if(chef){if(m.p)for(const n of DU.l)DU.p[n]=btZahl(m.p[n]);duSchluss(m)}return}}
/* ---- Anzeige ---- */
const duTitel=()=>'Duell bis '+DU.ziel,duListe=()=>[...DU.l].filter(n=>NET.leute.some(l=>l.nr===n)).sort((a,b)=>(DU.p[b]|0)-(DU.p[a]|0)).slice(0,5).map(n=>(n===NET.nr?'Du':duName(n))+' '+(DU.p[n]|0)).join(' · ');
{const r=document.createElement('div');r.className='row';r.id='nDu';r.hidden=true;r.innerHTML='<span><b>Bagger-Duell</b><small>Alle gegen alle in der Battle-Arena. Jeder fährt den gleichen Bagger mit allen Waffen</small></span><button id="nDuA"></button><button id="nDuZ"></button><button id="nDuB"></button>';$('nEsk').after(r)}
function duMalen(){dlMalen();$('nDu').hidden=!NET.an;const g=NET.gast;$('nDuA').hidden=$('nDuZ').hidden=$('nDuB').hidden=g;$('nDuA').textContent=BT_ARENA[DU.ar].k;$('nDuZ').textContent='Bis '+DU.ziel;$('nDuB').textContent=NET.duell?'Beenden':'Starten';$('nDuA').disabled=$('nDuZ').disabled=!!NET.duell}
$('nDuA').onclick=()=>{DU.ar=(DU.ar+1)%BT_ARENA.length;duMalen()};$('nDuZ').onclick=()=>{DU.ziel=DU_ZIEL[(DU_ZIEL.indexOf(DU.ziel)+1)%DU_ZIEL.length];duMalen()};
$('nDuB').onclick=()=>{NET.duell?duAbbruch():duLos();duMalen()};
/* ---- Wartezimmer: Wer „Bagger-Duell“ aufmacht, landet hier und nach jeder Runde wieder ---- */
let dlN=0;function dlAuf(){NET.lobby=true;dlN=0;panel('duLobby')}
function dlMalen(){const g=NET.leute.length,da=!$('duLobby').hidden;if(NET.lobby&&!NET.gast&&g!==dlN){if(g>dlN&&g>1)netzSag({t:'dul',ar:DU.ar,ziel:DU.ziel});dlN=g}if(!da)return;
  $('dlCode').textContent=NET.code;$('dlListe').replaceChildren(...NET.leute.map(l=>{const d=document.createElement('div'),p=document.createElement('i'),b=document.createElement('b');d.className='mann';p.style.background=NFARBE[l.nr]||'#fff';b.textContent=l.name+(l.nr===NET.nr?' (du)':'');d.append(p,b);return d}));
  $('dlText').textContent=g<2?'Warte auf Gegner. Schick jemandem den Code':g+' Leute sind da, von dir aus kann es losgehen';$('dlLos').disabled=g<2;
  $('dlArena').innerHTML=BT_ARENA.map((a,i)=>`<button data-ar="${i}" aria-pressed="${i===DU.ar}"><b>${a.k}</b></button>`).join('');$('dlZiel').innerHTML=DU_ZIEL.map(z=>`<button data-z="${z}" aria-pressed="${z===DU.ziel}">Bis ${z}</button>`).join('')}
$('dlArena').onclick=e=>{const b=e.target.closest('[data-ar]');if(b){DU.ar=+b.dataset.ar;dlMalen();duMalen()}};$('dlZiel').onclick=e=>{const b=e.target.closest('[data-z]');if(b){DU.ziel=+b.dataset.z;dlMalen();duMalen()}};
$('dlLos').onclick=()=>duLos();$('dlZu').onclick=()=>{NET.lobby=false;panel(null);toast('Ihr seid auf der Baustelle. Duell starten geht im Menü unter Mehrspieler',3)};$('dlLink').onclick=e=>$('nKopie').onclick(e);
$('btFreunde').onclick=()=>{wasWahl('duell');zeigSeite('netz')};
