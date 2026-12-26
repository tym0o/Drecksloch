/* ---------- Drecksloch-Farming: Mehrspieler, bis zu fünf Leute auf einem Hof ----------
   Gleicher Weg wie im Hauptspiel (js/netz/netz.js): Browser reden direkt miteinander (WebRTC), der PeerJS-Server vermittelt nur den Code.
   Der Gastgeber hat recht. Ihm gehören Wachstum, Tiere, Uhr, Ziele, Helfer und alles, worin keiner sitzt. Wer in einer Maschine sitzt, rechnet sie samt Gerät (meins(v)).
   Felder: merk(k) sammelt geänderte Zellen, sie gehen mit ihrem echten Wert raus. Geld, Lager, Tiere: Gäste schicken nur Unterschiede, der Gastgeber schickt den Stand zurück.
   Kaufen, Verkaufen, Abholen und Helfer macht immer der Gastgeber (netzTu). Gäste speichern nie. Ändert sich eine Nachricht, HV hochzählen */
const HV=5,HPRE='dreckspatz-hof'+HV+'-',NFARBE=['#ffb700','#4db4ff','#ff6ba8','#7ddc5a','#c79bff'],PEERJS='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
Object.assign(NET,{nr:0,code:'',peer:null,bereit:false,leute:[],verb:new Map(),ack:{},seq:0,offen:[],alt:{},zellen:new Set(),still:false,fuell:[],zuf:new Map(),t:0,tz:0,ti:0,gT:0,gAn:false});
const vonNr=(l,nr)=>l.find(m=>m.nr===nr),r3=v=>Math.round((Number.isFinite(v)?v:0)*1000)/1000,gut=(l,a,b)=>{for(let i=a;i<=b;i++)if(!Number.isFinite(l[i]))return false;return true};
const meins=v=>!NET.an||(v.helfer||v.wer==null?!NET.gast:v.wer===NET.nr),meinsG=G=>G.an?meins(G.an):!NET.gast;
const besetzt=v=>NET.an&&v.wer!=null&&v.wer!==NET.nr?(NET.leute.find(l=>l.nr===v.wer)||{name:'jemand'}).name:'';
const schick=(c,m)=>{if(c&&c.open)try{c.send(m)}catch(e){}},netzSag=(m,ohne)=>{if(NET.an)for(const [nr,c] of NET.verb)if(nr!==ohne)schick(c,m)}; // Gast: an den Gastgeber. Gastgeber: an alle außer ohne
const sagAn=(nr,x)=>{if(nr)schick(NET.verb.get(nr),{t:'toast',x})},nName=()=>(($('nName').value||'').trim()||'Landwirt').slice(0,16);
const netzText=e=>({'peer-unavailable':'Mit dem Code läuft gerade kein Hof','unavailable-id':'Code schon vergeben, versuch es nochmal',network:'Keine Verbindung zum Vermittlungsserver',laden:'Der Mehrspieler-Teil lädt nicht, bist du online?','browser-incompatible':'Dieser Browser kann keinen Mehrspieler'}[e.type||e.message]||'Verbindung klappt nicht');
const netzLaden=()=>new Promise((ja,nein)=>{if(window.Peer)return ja();const s=document.createElement('script');s.src=PEERJS;s.onload=ja;s.onerror=()=>nein(new Error('laden'));document.head.appendChild(s)});

/* ---------- Maschinen verpacken ---------- */
const gPack=G=>[G.nr,r3(G.x),r3(G.z),r3(G.yaw),r3(G.load),G.ware||'',G.frucht,r3(G.dreck),(G.soll?1:0)|(G.lauf?2:0)|(G.kippt?4:0)|(G.rohrAn?8:0),r3(G.kipp),r3(G.auf),r3(G.tief),G.ballenA.slice(),G.d.id,G.mix||0];
const vPack=v=>[v.nr,r3(v.x),r3(v.z),r3(v.yaw),r3(v.v),r3(v.steer),Math.round(v.rpm*20)/20,r3(v.tank),r3(v.load),v.ware||'',r3(v.dreck),(v.aus?1:0)|(v.licht?2:0)|(v.rohrAn?4:0)|(v.schl>.35?8:0),v.helfer?v.helfer.n:-1,v.hinten?gPack(v.hinten):0,v.kopf?gPack(v.kopf):0,v.d.id,r3(v.rohrAus)];
const gOk=a=>Array.isArray(a)&&a.length>13&&gut(a,0,4)&&gut(a,6,11)&&Array.isArray(a[12]),vOk=a=>Array.isArray(a)&&a.length>16&&gut(a,0,8)&&gut(a,10,12)&&Number.isFinite(a[16])&&(!a[13]||gOk(a[13]))&&(!a[14]||gOk(a[14]));
const wareOk=w=>WARE[w]?w:'';
function gSetzen(G,a,ort2){G.load=clamp(a[4],0,G.d.cap||0);G.ware=wareOk(a[5]);G.frucht=clamp(a[6]|0,1,FRUCHT.length-1);G.dreck=clamp(a[7],0,1);G.soll=!!(a[8]&1);G.lauf=!!(a[8]&2);G.kippt=!!(a[8]&4);G.rohrAn=!!(a[8]&8);if(G.d.art==='misch'&&a[14]&&typeof a[14]==='object'){G.mix={};for(const w of G.d.was)if(a[14][w]>0)G.mix[w]=Math.min(G.d.cap,+a[14][w])}G.kipp=clamp(a[9],0,1);G.auf=clamp(a[10],0,1);G.ballenA=a[12].filter(b=>BALMAT[b]).slice(0,Math.max(10,G.d.cap||0));G.ruht=false;G.rt=0;if(ort2){G.x=clamp(a[1],-H,H);G.z=clamp(a[2],-H,H);G.yaw=a[3];G.tief=clamp(a[11],0,1);G.fed=false}}
const loesen=(v,G)=>{if(v.kopf===G)v.kopf=null;if(v.hinten===G)v.hinten=null;Object.assign(G,{an:null,soll:false,lauf:false,kippt:false,fed:false,ruht:false,rt:0});v.tief=0;if(v.hub)v.hub.rotation.z=.2};
function koppelGleich(v,fach,a,von){const alt=v[fach],nr=a?a[0]:0;if((alt?alt.nr:0)!==nr){if(alt)loesen(v,alt);const G=nr&&vonNr(GL,nr);if(!G)return;
    if(G.an&&G.an!==v){if(!NET.gast){schick(NET.verb.get(von),{t:'lose',v:v.nr,g:nr});return}loesen(G.an,G)}if((G.d.an==='kopf')!==(fach==='kopf'))return;G.x=a[1];G.z=a[2];G.yaw=a[3];ankoppeln(v,G,true)}if(v[fach])gSetzen(v[fach],a)}
/* Werte sofort übernehmen, den Ort nur als Punkt auf der Zeitachse (netzFolgt) */
function vLesen(a,von,sofort){const v=vOk(a)&&vonNr(FL,a[0]);if(!v)return;if(!v.nl)v.nl=[];if(sofort)v.nl=[];v.nl.push({t:performance.now(),a});if(v.nl.length>8)v.nl.shift();v.tank=clamp(a[7],0,1);v.load=clamp(a[8],0,v.d.cap||0);v.ware=wareOk(a[9]);v.dreck=clamp(a[10],0,1);v.aus=!!(a[11]&1);v.licht=!!(a[11]&2);v.rohrAn=!!(a[11]&4);v.schl=a[11]&8?.6:0;if(Math.abs(v.rohrAus-a[16])>.2)v.rohrAus=clamp(a[16],0,1);
  if(NET.gast){const n=a[12]|0,alt=v.helfer;if(n<0||n>=HNAME.length){if(alt){helferFigWeg(v);v.helfer=null;hudNeu();if(v.wer===NET.nr)sofort=true}}else if(!alt||alt.n!==n){v.helfer={n,fern:true};hudNeu()}}koppelGleich(v,'hinten',a[13],von);koppelGleich(v,'kopf',a[14],von);if(sofort){vStellen(v,a);if(v.wer===NET.nr)v.nl=null}}
function vStellen(v,a){v.x=clamp(a[1],-H+5,H-5);v.z=clamp(a[2],-H+5,H-5);v.yaw=a[3];v.v=clamp(a[4],-30,30);v.steer=a[5];v.fed=false;v.y=0;v.vy=v.vp=v.vr=0;v.ruht=false;const G=v.hinten;if(G&&G.d.an==='zug'&&a[13]){G.x=a[13][1];G.z=a[13][2];G.yaw=a[13][3];G.fed=false}}
/* Fremde Maschine zeigen: 130 ms hinterher, dafür flüssig. Federung, Räder und Anhänger rechnet jeder selbst aus Ort und Tempo */
function netzFolgt(v,dt){const l=v.nl;if(v.helfer)helferFig(v);if(!l||!l.length){if(!v.ruht)federn(v,dt);return}const j=performance.now()-130;let A=l[0],B=l[l.length-1];for(let q=l.length-1;q>0;q--)if(l[q-1].t<=j){A=l[q-1];B=l[q];break}
  const a=A.a,b=B.a,t=A===B?1:clamp((j-A.t)/Math.max(1,B.t-A.t),0,1.3),m=i=>lerp(a[i],b[i],t);if(Math.hypot(b[1]-v.x,b[2]-v.z)>14){l.length=0;l.push(B);return vStellen(v,b)}
  const x0=v.x,z0=v.z,y0=v.yaw;v.x=m(1);v.z=m(2);v.yaw=a[3]+wrap(b[3]-a[3])*t;const [fx,fz]=fwd(v.yaw),s=((v.x-x0)*fx+(v.z-z0)*fz)/dt;v.be=0;v.v=Math.abs(s)<30?damp(v.v,Math.abs(b[4])<.02&&Math.abs(s)<.05?0:s,14,dt):b[4];v.w=wrap(v.yaw-y0)/dt;v.steer=m(5);v.rpm=m(6);v.gas=v.v?.4:0;v.ruht=false;
  const G=v.hinten,p=a[13],q=b[13];if(G&&G.d.an==='zug'&&q&&q[0]===G.nr){const k=p&&p[0]===G.nr?t:1,P=k===1?q:p;G.x=lerp(P[1],q[1],k);G.z=lerp(P[2],q[2],k)}
  federn(v,dt);spuren(v,dt);const W=werkG(v);if(W&&W.lauf&&Math.abs(v.v)>.4&&Math.random()<dt*14&&feldBei(W.x,W.z)){const [X,Z]=ort(W,W.d.xa||0,(Math.random()-.5)*(W.d.b||2));puff(X,rhAt(X,Z)+.3,Z,1.6,W.d.art==='kopf'?0xd9c49a:0xa87a52,.7,.25,1.2)}
  if(v.rohr&&v.rohrAn&&v.rohrAus>.95&&v.load>1){const [X,Z]=ort(v,v.rohrX,v.rohrZ-v.rohrL);krume(X,v.y+v.rohrY,Z,0,-1,0,WFARBE[v.ware]||0xd9a73a,.05)}}

/* ---------- Sitze ---------- */
const sitzListe=()=>FL.filter(v=>v.wer!=null).map(v=>[v.nr,v.wer]),netzSitze=()=>{if(!NET.gast)netzSag({t:'sitze',l:sitzListe()});netzMalen()};
const ueber=v=>{const l=v.nl;if(l&&l.length)vStellen(v,l[l.length-1].a);v.nl=null;v.ruht=false;v.sAlt=''}; // Maschine wechselt den Besitzer: genau auf den letzten gemeldeten Ort
function netzSitz(v){if(!NET.an)return;v.wer=NET.nr;if(v.nl)ueber(v);if(NET.gast)netzSag({t:'sitz',nr:v.nr});else netzSitze()}
function netzRaus(v){if(!NET.an||v.wer!==NET.nr)return;if(NET.gast){if(!v.helfer)netzSag({t:'z',l:[vPack(v)]});netzSag({t:'sitz',nr:0})}v.wer=null;if(!NET.gast)netzSitze()}
function gastSitz(nr,ziel){for(const v of FL)if(v.wer===nr){v.wer=null;if(!v.helfer){ueber(v);v.aus=true}}const v=ziel&&vonNr(FL,ziel);if(v){if(v.wer==null&&v!==drin){v.wer=nr;v.nl=null}else schick(NET.verb.get(nr),{t:'raus',nr:ziel})}netzSitze()}

/* ---------- Geld, Lager, Tiere, Zähler als flache Liste ---------- */
const NTIER=['n','futter','stroh','mist','ware','wachs','gut'],NSILO=['l','m','v','a','t'];
function flach(){const o={geld:FS.geld,bio:FS.bio};for(const w in FS.lager)o['lager/'+w]=FS.lager[w];for(const w in FS.stat)o['stat/'+w]=+FS.stat[w]||0;for(const w in FS.buch)o['buch/'+w]=FS.buch[w];for(const w in FS.lief)o['lief/'+w]=FS.lief[w];for(const a in TIERE)for(const k of NTIER)o['tiere/'+a+'.'+k]=FS.tiere[a][k];FS.silo.forEach((s,i)=>{for(const k of NSILO)o['silo/'+i+'.'+k]=s[k]});return o}
const pfadOk=p=>p==='geld'||p==='bio'||/^lief\/\d{1,7}$/.test(p)||/^lager\//.test(p)&&!!WARE[p.slice(6)]||/^stat\/[a-z]{2,14}$/.test(p)||/^buch\/[\wäöüÄÖÜß ,.-]{2,40}$/.test(p)&&!/__|constructor|prototype/.test(p)||/^tiere\/(kuh|schaf|sau|huhn|pferd)\.(n|futter|stroh|mist|ware|wachs|gut)$/.test(p)||/^silo\/[01]\.[lmvat]$/.test(p);
const flLies=p=>{const i=p.indexOf('/');if(i<0)return+FS[p]||0;const g=p.slice(0,i),k=p.slice(i+1);if(g==='tiere'){const [a,f]=k.split('.');return FS.tiere[a][f]}if(g==='silo')return FS.silo[+k[0]][k[2]];return+FS[g][k]||0};
function flSetz(p,v){const i=p.indexOf('/');if(i<0){FS[p]=v;return}const g=p.slice(0,i),k=p.slice(i+1);if(g==='tiere'){const [a,f]=k.split('.'),T=TIERE[a],t=FS.tiere[a];v=Math.max(0,v);if(f==='mist')v=Math.min(1,v);if(f==='n'){v=Math.min(T.max,Math.round(v));if(t.n!==v){t.n=v;herde(a)}return}t[f]=v}else if(g==='silo')FS.silo[+k[0]][k[2]]=k[2]==='v'?clamp(v,0,1):k[2]==='a'?clamp(Math.round(v),0,2):Math.max(0,v);else FS[g][k]=g==='lager'?Math.max(0,v):v}
function netzBeitrag(){const n=flach(),d={};let da=false;for(const p in n){const q=n[p]-(NET.alt[p]||0);if(Math.abs(q)>1e-6&&pfadOk(p)){d[p]=q;da=true}}if(!da)return;NET.offen.push({nr:++NET.seq,d});NET.alt=n;netzSag({t:'plus',nr:NET.seq,d})}
/* Stand vom Gastgeber plus das, was er von mir noch nicht verrechnet hat */
function netzStand(f,ack){NET.offen=NET.offen.filter(o=>o.nr>ack);const jetzt=flach(),alt=NET.alt;NET.alt={};for(const p of new Set([...Object.keys(f),...Object.keys(jetzt)])){if(!pfadOk(p))continue;let v=Number.isFinite(f[p])?f[p]:0;for(const o of NET.offen)v+=o.d[p]||0;const neu=(jetzt[p]||0)-(alt[p]||0);NET.alt[p]=v;flSetz(p,v+neu)}for(const p in NET.alt)if(/^tiere/.test(p)||/^lager/.test(p))NET.alt[p]=Math.max(0,NET.alt[p])}

/* ---------- Feldzellen: 6 Byte je Zelle (Nummer 3, Zustand 2, Menge 1) ---------- */
function zellenPack(max=5000){const l=[];for(const k of NET.zellen){l.push(k);if(l.length>=max)break}const u=new Uint8Array(l.length*6);l.forEach((k,i)=>{NET.zellen.delete(k);const v=fz[k]|(ff[k]&7)<<3|fw[k]<<6|fd[k]<<9|lt[k]<<11|ff[k]>>3<<13|(fu[k]&3)<<14,o=i*6;u[o]=k>>16;u[o+1]=k>>8;u[o+2]=k;u[o+3]=v>>8;u[o+4]=v;u[o+5]=lm[k]});return u}
function zellenLies(d){const u=d instanceof ArrayBuffer?new Uint8Array(d):new Uint8Array(d.buffer,d.byteOffset,d.byteLength);NET.still=true;for(let o=0;o+5<u.length;o+=6){const k=u[o]<<16|u[o+1]<<8|u[o+2],v=u[o+3]<<8|u[o+4];if(k>=NN||!fnr[k])continue;fz[k]=clamp(v&7,1,5);ff[k]=Math.min(FRUCHT.length-1,v>>3&7|(v>>13&1)<<3);fu[k]=v>>14&3;fw[k]=Math.min(5,v>>6&7);fd[k]=Math.min(2,v>>9&3);lt[k]=v>>11&3;lm[k]=u[o+5];merk(k)}NET.still=false}
const netzWuchs=f=>{if(NET.an&&!NET.gast)netzSag({t:'wuchs',f:f.nr,m:REIF})};

/* ---------- Ballen ---------- */
const balOk=b=>Array.isArray(b)&&(b.length===4||b.length===5&&b[4]>0&&b[4]<6)&&gut(b,0,2)&&!!BALMAT[b[3]]&&inMap(b[0],b[1],-2);
function balDazu(b,fern){if(FS.ballen.length>=BMAX)FS.ballen.shift();FS.ballen.push(b);balNeu=true;if(!fern)netzSag({t:'bal',b})}
function balWeg(i,fern){const [b]=FS.ballen.splice(i,1);balNeu=true;if(b){if(!fern)netzSag({t:'balw',x:b[0],z:b[1],y:b[4]||0});balFall(b[0],b[1],b[4]||0)}return b}

/* ---------- Flotte: wer neu ist, wer weg ist ---------- */
const netzFlotte=()=>{if(NET.an&&!NET.gast)netzSag({t:'flotte',...flotte()})},flotte=()=>({f:FL.map(vPack),g:GL.map(gPack)});
function flotteLesen(m){const f=(m.f||[]).filter(vOk),g=(m.g||[]).filter(gOk);for(const v of [...FL])if(!f.some(a=>a[0]===v.nr)){if(v===drin){sitzRaus();fuss.an=true;Object.assign(fuss,{x:v.x+3,z:v.z,v:0,vx:0,vz:0});ich.visible=true;cab=false}helferFigWeg(v);for(const G of [v.hinten,v.kopf])if(G)loesen(v,G);for(const z of NET.zuf.values())if(z.sitz===v){scene.add(z.g);z.sitz=null}maschineWeg(v)}
  for(const G of [...GL])if(!g.some(a=>a[0]===G.nr)){if(G.an)loesen(G.an,G);maschineWeg(G)}
  for(const a of g){let G=vonNr(GL,a[0]);const neu=!G;if(neu){if(!GD(a[13]))continue;G=geraetNeu(a[13],a[1],a[2],a[3],{nr:a[0]})}if(neu||!G.an||!meinsG(G))gSetzen(G,a,true)}
  for(const a of f){let v=vonNr(FL,a[0]);const neu=!v;if(neu){if(!FZ(a[15]))continue;v=fahrzeugNeu(a[15],a[1],a[2],a[3],{nr:a[0]})}if(neu||!meins(v))vLesen(a,0,true)}hudNeu()}

/* ---------- Was der Gastgeber für Gäste erledigt ---------- */
const netzTu=(a,x,y)=>{netzBeitrag();if(drin&&meins(drin))netzSag({t:'z',l:[vPack(drin)]});netzSag({t:'tu',a,x,y})};
const NTU={
 land(nr,q){const f=FELDER[q];if(f)MTU.land(String(f.nr))},
 kauf(nr,q,l){const d=[...FAHRZEUGE,...GERAETE].find(o=>o.id===q);if(d)kaufen(!!l,d)},
 miete(nr,q,l){const d=[...FAHRZEUGE,...GERAETE].find(o=>o.id===q);if(d)kaufen(!!l,d,true)},
 hof(nr,q){const m=vonNr([...FL,...GL],q);if(!m||m.an)return;if(m.wer!=null&&m.wer!==nr||m===drin)return toast('Da sitzt gerade jemand drin');if(m.wer===nr)return toast('Steig erst aus');MTU.hof('',m)},
 weg(nr,q){const m=vonNr([...FL,...GL],q);if(!m)return;const v=m.d.kat?m:m.an;if(v&&(v===drin||v.wer!=null))return toast('Da sitzt gerade jemand drin');if(FL.length<2&&m.d.kat)return toast('Eine Maschine brauchst du noch');if(!leihVon(m))verkaufen(m)},
 tank(){MTU.tankwagen()},
 helf(nr,q){const v=vonNr(FL,q);if(v&&v.wer===nr&&!v.helfer){ueber(v);helferStart(v);if(!v.helfer)v.nach=2}},
 helfweg(nr,q){const v=vonNr(FL,q);if(v&&v.helfer)helferWeg(v,'Danke, reicht')},
 silo(nr,q){if(FS.silo[+q])siloZu(+q)},
 tankA(nr,q,m){const T=vonNr(GL,q);if(T&&T.d.art==='tank')T.load=Math.max(0,T.load-Math.min(Math.max(0,Number(m)||0),500))}};

/* ---------- Nachrichten ---------- */
const leuteLies=l=>Array.isArray(l)?l.slice(0,6).map(q=>({nr:q.nr|0,name:String(q.name).slice(0,16),fig:figLies(q.fig)})):[];
function netzAlle(m,von){switch(m.t){
  case'z':if(Array.isArray(m.l))for(const a of m.l.slice(0,60)){const v=Array.isArray(a)&&vonNr(FL,a[0]);if(!v)continue;if(NET.gast){if(meins(v)&&!(a[12]>=0))continue}else if(v.wer!==von||v.helfer)continue;vLesen(a,von)}break;
  case'ab':{const v=vonNr(FL,m.v),G=gOk(m.g)&&vonNr(GL,m.g[0]);if(!v||!G||!NET.gast&&v.wer!==von)break;if(G.an===v)loesen(v,G);if(!G.an)gSetzen(G,m.g,true);break}
  case'zellen':if(m.d)zellenLies(m.d);break;
  case'bal':if(balOk(m.b))balDazu(m.b,true);break;
  case'balw':{const i=FS.ballen.findIndex(b=>Math.abs(b[0]-m.x)<.02&&Math.abs(b[1]-m.z)<.02&&Math.abs((b[4]||0)-(+m.y||0))<.3);if(i>=0)balWeg(i,true);break}
  case'balr':{const G=vonNr(GL,m.nr);if(!G||G.d.art!=='ballenwagen'||!BALMAT[m.w]||!!G.d.holz!==(m.w==='stamm'))break;if(!meinsG(G)){if(!NET.gast)schick(NET.verb.get(G.an.wer),m)}else if(G.ballenA.length<G.d.cap)G.ballenA.push(m.w);break}
  case'baum':if(FBAUM[m.nr|0]&&Number.isFinite(m.y))baumWeg(m.nr|0,m.y<-9?hash(m.nr,time)*6:m.y,true);break;
  case'fuell':if(Array.isArray(m.l))for(const [nr,n,w] of m.l.slice(0,40)){const G=vonNr(GL,nr);if(!G||!Number.isFinite(n)||n<=0||!WARE[w]||!G.d.cap)continue;if(!meinsG(G)){if(!NET.gast)schick(NET.verb.get(G.an.wer),{t:'fuell',l:[[nr,n,w]]});continue}if(nimmtAn(G,w))gutRein(G,w,Math.min(n,2500))}break;
  case'geh':netzGeh(von??m.nr,m);break;
  case'text':netzChat(von??m.nr,m.x);break;
  case'toast':toast(String(m.x).slice(0,90),2.6);break}}
function netzVonGast(nr,m,c){if(!m||typeof m!=='object')return;const ich2=NET.leute.find(l=>l.nr===nr);
  if(m.t==='hallo'){if(ich2||m.v!==HV)return schick(c,{t:'nein',x:'Andere Spielversion, ladet beide neu'});const name=String(m.name||'Gast').slice(0,16);NET.leute.push({nr,name,fig:figLies(m.fig)});NET.ack[nr]=0;schick(c,weltPost(nr));netzSag({t:'leute',l:NET.leute},nr);netzMalen();toast(name+' ist dabei!',2.4);beep([440,660,880]);return}
  if(!ich2)return;switch(m.t){
   case'sitz':return gastSitz(nr,m.nr|0);
   case'plus':if(m.d&&typeof m.d==='object')for(const p in m.d)if(pfadOk(p)&&Number.isFinite(m.d[p]))flSetz(p,flLies(p)+m.d[p]);NET.ack[nr]=+m.nr||0;changed=true;return;
   case'tu':if(Object.hasOwn(NTU,m.a)){umleit=t=>sagAn(nr,t);try{NTU[m.a](nr,m.x,m.y)}finally{umleit=null}}return;
   case'fig':ich2.fig=figLies(m.f);return netzSag({t:'leute',l:NET.leute});
   case'text':m={t:'text',nr,x:String(m.x).slice(0,120)};netzSag(m,nr);return netzChat(nr,m.x);
   case'geh':m={t:'geh',nr,p:m.p};netzAlle(m,nr);return netzSag(m,nr);
   case'fuell':case'balr':return netzAlle(m,nr);
   case'z':netzAlle(m,nr);m.l=Array.isArray(m.l)?m.l.filter(a=>{const v=Array.isArray(a)&&vonNr(FL,a[0]);return v&&v.wer===nr&&!v.helfer}):[];return netzSag(m,nr);
   case'ab':case'zellen':case'bal':case'balw':case'baum':netzAlle(m,nr);return netzSag(m,nr)}}
function netzVonChef(m){if(!m||typeof m!=='object')return;switch(m.t){
   case'nein':return netzEnde(String(m.x).slice(0,80));
   case'welt':return weltLesen(m)}
  if(!NET.bereit)return;switch(m.t){
   case'leute':NET.leute=leuteLies(m.l);return netzMalen();
   case'flotte':return flotteLesen(m);
   case'sitze':if(Array.isArray(m.l)){const M=new Map(m.l);for(const v of FL){const w=M.get(v.nr);if(v===drin&&w==null)continue;v.wer=Number.isInteger(w)?w:null}}return netzMalen();
   case'raus':if(drin&&drin.nr===m.nr){const n=drin;n.wer=null;aussteigen(true);toast('Da sitzt schon jemand')}return;
   case'lose':{const v=vonNr(FL,m.v),G=vonNr(GL,m.g);if(v&&G&&G.an===v)loesen(v,G);return}
   case'wuchs':{const f=FELDER[m.f];if(f)wuchsFeld(f,REIF);return}
   case'nach':{const f=FELDER[m.f];if(f&&LARB[m.a]&&FRUCHT[m.fr])feldSchritt(f,m.a,m.fr|0);return}
   case'voll':for(const v of FL){v.tank=1;if(v===drin)v.aus=false}return;
   case'info':return infoLesen(m);
   default:netzAlle(m)}}
const infoPost=()=>({t:'info',f:flach(),a:NET.ack,land:FS.land,d:FS.dorf.l,u:[FS.zeit,FS.tag,FS.lauf,FS.tempo,FS.ziel,FS.kraut?1:0],zug:[r3(zug.x),zug.r,r3(zug.v),r3(zug.warte)],b:betriebPost()});
function infoLesen(m){if(m.f&&typeof m.f==='object')netzStand(m.f,+(m.a||{})[NET.nr]||0);if(Array.isArray(m.u)&&gut(m.u,0,4)){const [z,t,l,te,zi]=m.u;FS.zeit=clamp(z,0,1);FS.tag=t|0;FS.lauf=l;FS.tempo=clamp(te,1,8);FS.ziel=zi|0;FS.kraut=m.u[5]?1:0}
  if(Array.isArray(m.d)){const l=m.d.slice(0,12).filter(dorfOk),neu=JSON.stringify(l)!==JSON.stringify(FS.dorf.l);FS.dorf.l=l;if(neu&&offen==='menu'&&blatt==='dorf')blattMalen()}
  if(Array.isArray(m.land)){const l=m.land.filter(n=>FELDER[n]);if(l.length!==FS.land.length){FS.land=l;for(const f of FELDER){f.mein=l.includes(f.nr);f.st=null}kartF=null}}
  if(Array.isArray(m.zug)&&gut(m.zug,0,3)){const [x,r,v,w]=m.zug;if(Math.abs(zug.x-x)>7||zug.r!==r)zug.x=x;zug.r=r<0?-1:1;zug.v=v;zug.warte=w}
  betriebLesen(m.b);
  const k=Math.round(FS.geld);if(k!==NET.kAlt){NET.kAlt=k;if(offen==='laden')ladenMalen();if(offen==='stall')stallMalen()}}

/* ---------- Ganzer Hof für Neue ---------- */
const weltPost=nr=>({t:'welt',nr,modus,karte:KARTE.id,leute:NET.leute,felder:FELDER.map(feldPack),ballen:FS.ballen,forst:FS.forst,flotte:flotte(),sitze:sitzListe(),info:infoPost()});
function weltLesen(m){if(m.karte!==KARTE.id||!Array.isArray(m.felder))return netzEnde('Andere Karte, ladet beide neu');if(drin)aussteigen(true);modus=Object.hasOwn(HOFMODI,m.modus)?m.modus:'karriere';preiseSetzen();NET.nr=m.nr|0;NET.leute=leuteLies(m.leute);NET.seq=0;NET.offen=[];NET.alt={};NET.zellen.clear();FS.geld=FS.bio=0;FS.lager={};FS.lief={};FS.dorf={n:0,l:[]};FS.lohn={n:0,l:[]};FS.miete=[];FS.kredit=0;FS.bau=[];ausbauZeigen();lohnFlagge();for(const s of FS.silo)Object.assign(s,{l:0,m:0,v:0,a:0,t:0});FS.buch={};FS.stat={};FS.land=[];for(const a in TIERE)Object.assign(FS.tiere[a],{n:0,futter:0,stroh:0,mist:0,ware:0,wachs:0,gut:0});
  FELDER.forEach((f,i)=>{f.mein=false;f.st=null;if(typeof m.felder[i]==='string')feldLies(f,m.felder[i])});KACHEL.forEach((_,n)=>kNeu.add(n));FS.ballen=Array.isArray(m.ballen)?m.ballen.filter(balOk).slice(0,BMAX):[];balNeu=true;FS.forst=FBAUM.map((_,i)=>clamp(+(m.forst||[])[i]||0,0,FZEIT));FBAUM.forEach((_,i)=>fSetz(i));
  for(const v of [...FL]){helferFigWeg(v);v.hinten=v.kopf=null;maschineWeg(v)}for(const G of [...GL]){G.an=null;maschineWeg(G)}NET.alt=flach();infoLesen(m.info||{});NET.alt=flach();flotteLesen(m.flotte||{});const M=new Map(Array.isArray(m.sitze)?m.sitze:[]);for(const v of FL)v.wer=Number.isInteger(M.get(v.nr))?M.get(v.nr):null;
  NET.bereit=true;netzStatus('');if(!playing)losAckern();fuss.x=93+NET.nr*1.4;fuss.z=90;fuss.y=rhAt(fuss.x,fuss.z);look.set(fuss.x,fuss.y+1.5,fuss.z);panel(null);kartF=null;netzMalen();hudNeu();toast('Willkommen auf dem Hof von '+(NET.leute[0]||{}).name,3)}

/* ---------- Auf- und zumachen ---------- */
const peerAuf=id=>new Promise((ja,nein)=>{const p=id?new Peer(id):new Peer();NET.peer=p;p.on('open',()=>ja(p));p.on('error',nein);setTimeout(()=>nein({type:'network'}),15000)});
async function netzHosten(){if(NET.an)return;netzStatus('Hof wird aufgemacht …');const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',code=[...crypto.getRandomValues(new Uint8Array(5))].map(q=>A[q%A.length]).join('');
  try{await netzLaden();const p=await peerAuf(HPRE+code);Object.assign(NET,{an:true,gast:false,nr:0,code,leute:[{nr:0,name:nName(),fig:meinAus}],ack:{},fuell:[]});NET.zellen.clear();for(const v of FL)v.wer=v===drin?0:null;
    p.on('connection',c=>{let nr=1;while(NET.verb.has(nr))nr++;if(nr>4){c.on('open',()=>{schick(c,{t:'nein',x:'Der Hof ist voll'});setTimeout(()=>c.close(),500)});return}
      NET.verb.set(nr,c);c.on('data',m=>{try{netzVonGast(nr,m,c)}catch(e){console.warn('Netz',e)}});const weg=()=>{if(NET.verb.get(nr)!==c)return;NET.verb.delete(nr);const l=NET.leute.find(q=>q.nr===nr);NET.leute=NET.leute.filter(q=>q.nr!==nr);gastSitz(nr,0);netzSag({t:'leute',l:NET.leute});netzMalen();if(l)toast(l.name+' ist weg')};
      c.on('close',weg);c.on('error',weg);c.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')weg()});
      /* Geister raus: Wer nie richtig ankommt oder ohne Abschied verschwindet (Tab zu, Handy gesperrt), hielt sonst den Platz für immer */
      const seit=performance.now();let lose=0;const iv=setInterval(()=>{if(NET.verb.get(nr)!==c)return clearInterval(iv);const s=c.peerConnection?.iceConnectionState;if(!c.open?performance.now()-seit>20000:s==='disconnected'?(lose+=5)>=20:(lose=0,false)){clearInterval(iv);weg();try{c.close()}catch(e){}}},5000)});
    p.on('disconnected',()=>{if(NET.an&&!p.destroyed)p.reconnect()});netzStatus('');if(!playing)losAckern();netzMalen();taktAn();toast('Code: '+code,4)}
  catch(e){NET.peer?.destroy();NET.peer=null;netzStatus(netzText(e))}}
async function netzBeitreten(code){code=String(code||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==5)return netzStatus('Der Code hat fünf Zeichen');if(NET.an)return;netzStatus('Verbinde …');
  try{await netzLaden();const p=await peerAuf(),c=p.connect(HPRE+code,{reliable:true});await new Promise((ja,nein)=>{c.on('open',ja);c.on('error',nein);p.on('error',nein);setTimeout(()=>nein({type:'zeit'}),20000)});
    for(const v of FL)if(v.helfer)helferWeg(v);save();Object.assign(NET,{an:true,gast:true,nr:-1,code,bereit:false,verb:new Map([[0,c]]),fuell:[]});
    c.on('data',m=>{try{netzVonChef(m)}catch(e){console.warn('Netz',e)}});c.on('close',()=>netzEnde('Die Verbindung ist weg'));c.on('iceStateChanged',s=>{if(s==='failed')netzEnde('Die Verbindung ist weg')});schick(c,{t:'hallo',v:HV,name:nName(),fig:meinAus});netzStatus('Hof wird geladen …');taktAn()}
  catch(e){NET.peer?.destroy();NET.peer=null;netzStatus(netzText(e))}}
/* Gast: alles war nur geliehen, neu laden holt den eigenen Hof zurück. NET.gast bleibt an, damit beim Verlassen nichts gespeichert wird */
function netzEnde(grund){if(!NET.an)return;NET.an=false;if(NET.gast){try{sessionStorage.setItem('dreckspatz-grund-hof',grund||'')}catch(e){}NET.peer?.destroy();location.hash='';location.reload();return}
  NET.peer?.destroy();NET.peer=null;NET.verb.clear();NET.leute=[];for(const nr of [...NET.zuf.keys()])zufRaus(nr);for(const v of FL){if(v.wer)ueber(v);v.wer=null}netzMalen();netzSchilder();if(grund)toast(grund)}

/* ---------- Takt ---------- */
function netz(dt){if(!NET.an)return;const viele=NET.gast?NET.bereit:NET.leute.length>1;if(!viele){NET.zellen.clear();NET.fuell=[]}
  else{if((NET.t+=dt)>.066){NET.t=0;const l=[],j=performance.now();for(const v of FL){if(v.nach>0)v.nach--;else if(!meins(v)||NET.gast&&v!==drin)continue;const a=vPack(v),s=JSON.stringify(a);if(s===v.sAlt&&j-(v.sT||0)<1500)continue;v.sAlt=s;v.sT=j;l.push(a)}if(l.length)netzSag({t:'z',l});if(NET.fuell.length){const f=NET.fuell;NET.fuell=[];if(NET.gast)netzSag({t:'fuell',l:f});else netzAlle({t:'fuell',l:f})}}
    if((NET.tz+=dt)>.13){NET.tz=0;if(NET.zellen.size)netzSag({t:'zellen',d:zellenPack()})}
    if((NET.ti+=dt)>.35){NET.ti=0;if(NET.gast)netzBeitrag();else netzSag(infoPost())}}
  zufuss(dt);netzSchilder()}
/* Liegt der Tab hinten, schläft requestAnimationFrame. Dann gibt ein Worker den Takt, sonst steht der Hof für alle still */
let takt=null,letztesBild=0;function taktAn(){if(takt)return;try{takt=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'],{type:'text/javascript'})));let l=0;takt.onmessage=()=>{const t=performance.now();if(NET.an&&t-letztesBild>200)step(clamp((t-l)/1000,.001,.034));l=t}}catch(e){}}

/* ---------- Die anderen Leute: zu Fuß oder im Sitz ---------- */
const netzFigur=()=>{const l=NET.leute.find(q=>q.nr===NET.nr);if(l)l.fig=meinAus;netzSag(NET.gast?{t:'fig',f:meinAus}:{t:'leute',l:NET.leute})},zufRaus=nr=>{const z=NET.zuf.get(nr);if(z){if(z.g)figurWeg(z.g);if(z.pf)scene.remove(z.pf.g);NET.zuf.delete(nr)}};
function netzGeh(nr,m){const z=NET.zuf.get(nr);if(!z||!Array.isArray(m.p)||m.p.length!==9||!gut(m.p,0,8))return;z.l.push({t:performance.now(),p:m.p});if(z.l.length>8)z.l.shift()}
function zufuss(dt){NET.gT+=dt;const f=fuss;if(f.an){const ruhig=Math.abs(f.v)<.05&&f.luft<=0&&Math.abs(wrap(f.yaw-(NET.gY||0)))<.01;if(NET.gT>(ruhig?.6:.066)){NET.gT=0;NET.gY=f.yaw;netzSag({t:'geh',nr:NET.nr,p:[f.x,f.y,f.z,f.yaw,f.v,f.t,f.luft,f.wink,f.reit||0].map(r3)})}}
  for(const nr of [...NET.zuf.keys()])if(!NET.leute.some(l=>l.nr===nr))zufRaus(nr);const s=performance.now()-130;
  for(const l of NET.leute){if(l.nr===NET.nr)continue;let z=NET.zuf.get(l.nr);const k=String(l.fig);if(!z||z.k!==k){const L=z?z.l:[];zufRaus(l.nr);z={l:L,k,g:figurBauen(l.fig),sitz:null,pf:null,x:0,y:-99,z:0};z.g.visible=false;scene.add(z.g);NET.zuf.set(l.nr,z)}
    const v=FL.find(q=>q.wer===l.nr);if(v){if(z.pf){scene.remove(z.pf.g);z.pf=null}if(z.sitz!==v){z.sitz=v;z.l.length=0;setzen(z.g,v);z.g.visible=true}z.x=v.x;z.y=v.y;z.z=v.z;continue}if(z.sitz){z.sitz=null;scene.add(z.g)}
    const L=z.l;z.g.visible=L.length>0;if(!L.length)continue;let A=L[0],B=L[L.length-1];for(let q=L.length-1;q>0;q--)if(L[q-1].t<=s){A=L[q-1];B=L[q];break}const t=A===B?1:clamp((s-A.t)/Math.max(1,B.t-A.t),0,1),m=i=>lerp(A.p[i],B.p[i],t);z.x=m(0);z.y=m(1);z.z=m(2);z.g.position.set(z.x,z.y+m(6)+.02,z.z);z.g.rotation.set(0,A.p[3]+wrap(B.p[3]-A.p[3])*t,0);const va=(B.p[8]|0)-1;if(va>=0){if(!z.pf||z.pf.va!==va){if(z.pf)scene.remove(z.pf.g);z.pf=pferdBauen(va,true);z.pf.va=va;scene.add(z.pf.g)}const w=rittPose(z.pf,z.x,z.y,z.z,z.g.rotation.y,m(4),m(6),dt);rittSitz(z.g,z.x,z.y+m(6),z.z,z.g.rotation.y,m(4),w)}else{if(z.pf){scene.remove(z.pf.g);z.pf=null}figurLauf(z.g,m(4),m(5),m(6),B.p[7],dt)}}}
const nSchild=Array.from({length:5},()=>{const c=document.createElement('canvas');c.width=256;c.height=56;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false,toneMapped:false}));s.visible=false;s.renderOrder=8;scene.add(s);return{c,t,s,x:''}});
function netzSchilder(){nSchild.forEach((q,nr)=>{const l=NET.an&&nr!==NET.nr&&NET.leute.find(a=>a.nr===nr),z=l&&NET.zuf.get(nr);q.s.visible=!!(z&&z.g.visible);if(!q.s.visible)return;if(q.x!==l.name){q.x=l.name;const g=q.c.getContext('2d');g.clearRect(0,0,256,56);g.font='700 30px '+SCHRIFT;const w=Math.min(250,g.measureText(l.name).width+34);g.fillStyle=NFARBE[nr];g.beginPath();g.roundRect(128-w/2,4,w,46,10);g.fill();g.fillStyle='#1f1a15';g.textAlign='center';g.textBaseline='middle';g.fillText(l.name,128,28,230);q.t.needsUpdate=true}
    const d=Math.hypot(cam.position.x-z.x,cam.position.y-z.y,cam.position.z-z.z),k=clamp(d*.1,z.sitz?1:.45,12);q.s.scale.set(k*2.3,k*.5,1);q.s.position.set(z.x,z.y+(z.sitz?z.sitz.hoch+.8:2.15)+k*.25,z.z)})}

/* ---------- Fenster und Chat ---------- */
const netzStatus=t=>{$('nStatus').textContent=t};
function netzMalen(){const an=NET.an;$('nAus').hidden=an;$('nAn').hidden=!an;$('nCode').textContent=NET.code;$('nCodeBox').hidden=!an;$('nListe').replaceChildren(...NET.leute.map(l=>{const d=document.createElement('div'),v=FL.find(q=>q.wer===l.nr),p=document.createElement('i'),b=document.createElement('b'),s=document.createElement('span');d.className='mann';p.style.background=NFARBE[l.nr]||'#fff';b.textContent=l.name+(l.nr===NET.nr?' (du)':'');s.textContent=v?v.d.name:'Zu Fuß';d.append(p,b,s);return d}));$('nEnde').textContent=NET.gast?'Hof verlassen':'Hof zumachen'}
function netzChat(nr,x){const l=NET.leute.find(q=>q.nr===nr),d=document.createElement('div'),b=document.createElement('b');b.style.color=NFARBE[nr]||'#fff';b.textContent=(l?l.name:'?')+': ';d.append(b,String(x).slice(0,120));$('chat').append(d);while($('chat').children.length>6)$('chat').firstChild.remove();setTimeout(()=>d.remove(),12000);beep([720],.04)}
function chatAuf(){panel(null);$('chatZeile').hidden=false;alleLos();$('chatText').focus()}
$('chatZeile').onsubmit=e=>{e.preventDefault();const x=$('chatText').value.trim().slice(0,120);$('chatText').value='';$('chatZeile').hidden=true;if(x&&NET.an){netzSag({t:'text',nr:NET.nr,x});netzChat(NET.nr,x)}$('chatText').blur()};
$('chatText').onkeydown=e=>{if(e.key==='Escape'){$('chatZeile').hidden=true;e.target.blur()}e.stopPropagation()};$('nChat').onclick=chatAuf;
$('nHost').onclick=()=>netzHosten();$('nJoin').onclick=()=>netzBeitreten($('nText').value);$('nText').onkeydown=e=>{if(e.key==='Enter')netzBeitreten(e.target.value)};$('nEnde').onclick=()=>netzEnde(NET.gast?'':'Hof zugemacht');
$('nKopie').onclick=async e=>{const l=/^http/.test(location.protocol)?location.origin+location.pathname+'#'+NET.code:NET.code;try{await navigator.clipboard.writeText(l);e.target.textContent='Kopiert!'}catch(_){e.target.textContent=NET.code}setTimeout(()=>{e.target.textContent='Einladung kopieren'},1500)};
try{$('nName').value=localStorage.getItem('dreckspatz-name')||''}catch(e){}$('nName').onchange=()=>{try{localStorage.setItem('dreckspatz-name',nName())}catch(e){}};
addEventListener('beforeunload',()=>{NET.peer?.destroy()});
