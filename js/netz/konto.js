/* ---------- Konto: alles freiwillig, ohne geht es genauso ----------
   Vier Dinge: Profile auf diesem Gerät, Sicherung als Datei, Umzug auf ein anderes Gerät per Code (direkt von Browser zu Browser) und ein Cloud-Konto.
   Das Cloud-Konto braucht einen eigenen kostenlosen Server bei Supabase. Solange CLOUD leer ist, bleibt der Teil im Menü unsichtbar. Einrichten: siehe cloud/ANLEITUNG.md */
const CLOUD={url:'https://qnfpslzvktbvhxxymnza.supabase.co',key:'sb_publishable_t--Fkjex0Vq_pSZ9XF7bdw_TBS9O6tM'}; // url: https://xxxx.supabase.co, key: der öffentliche Schlüssel (sb_publishable_…). Beides darf jeder sehen
const KPRE='dreckspatz-umzug1-',KMUSTER=/^dreckspatz-(s|1(-[a-z]+)?|(frei|hart)-(s|\d+)|mod-(karriere|frei|hart)-[a-f0-9]{16}-(s|\d+)|modus|grafik|figur|hof(-(frei|hart))?|hofmodus|zuletzt|neu|battle|pass|gc|kontotipp|modhub)$/;
const kEl=(tag,txt,kl)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(kl)e.className=kl;return e};
const kRoh=k=>{try{return localStorage.getItem(k)}catch(e){return null}},kLies=(k,d)=>{try{return JSON.parse(kRoh(k))??d}catch(e){return d}};

/* ---- Profile ---- */
const profile=()=>{const l=kLies('dreckspatz-profile',[]);return Array.isArray(l)?l.filter(p=>p&&/^[a-z0-9]{1,12}$/.test(p.id)&&typeof p.name==='string'):[]};
const profilName=()=>profilId?profile().find(p=>p.id===profilId)?.name||'Spieler':kRoh('dreckspatz-profil0')||'Spieler 1';
const eigene=(p=profilId)=>Object.keys(localStorage).filter(k=>KMUSTER.test(k)?!p:!!p&&k.startsWith('dreckspatz@'+p+'-')&&KMUSTER.test(k.replace('@'+p,'')));
/* Danach neu laden, dann liest alles aus den neuen Schlüsseln */
function kontoNeuLaden(){changed=false;playing=false;location.hash='';location.reload()}
const kontoSpeichern=()=>{if(NET.gast)return;if(known||playing){flushClods();save()}};
function profilAn(id){if(NET.an)return kontoText('Erst den Mehrspieler beenden');kontoSpeichern();setz('dreckspatz-profil',id);kontoNeuLaden()}
function profilNeu(name){name=name.trim().slice(0,16);if(!name)return kontoText('Gib dem Profil einen Namen');const l=profile();if(l.length>=5)return kontoText('Mehr als sechs Profile gehen nicht');const id=Date.now().toString(36);l.push({id,name});setz('dreckspatz-profile',JSON.stringify(l));profilAn(id)}
function profilWeg(id){for(const k of eigene(id))localStorage.removeItem(k);if(id)setz('dreckspatz-profile',JSON.stringify(profile().filter(p=>p.id!==id)));if(id===profilId){setz('dreckspatz-profil','');kontoNeuLaden()}else kontoMalen()}

/* ---- Alles einpacken und auspacken ---- */
function kontoPacken(){kontoSpeichern();const daten={};for(const k of eigene())daten[profilId?k.replace('@'+profilId,''):k]=kRoh(k);return{was:'drecksloch',v:1,name:profilName(),zeit:Date.now(),daten}}
/* Nur bekannte Schlüssel und gültiges JSON, sonst kommt nichts rein. Passt nicht alles in den Speicher, bleibt der alte Stand */
function kontoAuspacken(o){if(!o||o.was!=='drecksloch'||!o.daten||typeof o.daten!=='object')throw Error('Das ist keine Sicherung aus Drecksloch');const l=Object.entries(o.daten).filter(([k,v])=>KMUSTER.test(k)&&typeof v==='string');if(!l.some(([k])=>/-s$/.test(k)))throw Error('In der Sicherung steckt kein Spielstand');for(const [,v] of l)JSON.parse(v);
  const weg=()=>eigene().filter(k=>!/-hof(-frei|-hart)?$/.test(k)||l.some(([q])=>pKey(q)===k)),alt=weg().map(k=>[k,kRoh(k)]);for(const [k] of alt)localStorage.removeItem(k);if(!l.every(([k,v])=>setz(pKey(k),v))){for(const k of weg())localStorage.removeItem(k);for(const [k,v] of alt)setz(k,v);throw Error('Der Speicher im Browser reicht dafür nicht')}}
const kStrom=async(b,t)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer()),zip=o=>kStrom(new TextEncoder().encode(JSON.stringify(o)),new CompressionStream('gzip')),unzip=async u=>JSON.parse(new TextDecoder().decode(await kStrom(u,new DecompressionStream('gzip'))));
const kontoStand=o=>{let s={};try{s=JSON.parse(o.daten['dreckspatz-s']||Object.entries(o.daten).find(([k])=>/-s$/.test(k))[1])}catch(e){}return`„${String(o.name).slice(0,16)}“ vom ${new Date(o.zeit).toLocaleString('de-DE',{dateStyle:'medium',timeStyle:'short'})}, ${eur(Math.round(+s.cash||0))}`};
/* Vor dem Überschreiben immer nachfragen */
function kontoFrage(o,ja,nein){const b=$('kFrage');b.textContent='';b.hidden=false;b.append(kEl('b','Diesen Spielstand übernehmen?'),kEl('p',kontoStand(o)+'. Dein jetziger Stand in diesem Profil wird ersetzt.'));const r=kEl('div',undefined,'lk'),j=kEl('button','Übernehmen','go'),n=kEl('button','Doch nicht');j.onclick=()=>{try{kontoAuspacken(o);ja?.();kontoNeuLaden()}catch(e){kontoText(e.message)}};n.onclick=()=>{b.hidden=true;nein?.()};r.append(j,n);b.append(r);b.scrollIntoView({block:'nearest'})}

/* ---- Datei ---- */
async function kontoDatei(){try{const b=new Blob([await zip(kontoPacken())],{type:'application/gzip'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='drecksloch-'+new Date().toISOString().slice(0,10)+'.sicherung';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);kontoText('Sicherung gespeichert')}catch(e){kontoText('Das hat nicht geklappt')}}
async function kontoLesen(f){if(!f)return;try{kontoFrage(await unzip(new Uint8Array(await f.arrayBuffer())))}catch(e){kontoText('Das ist keine Sicherung aus Drecksloch')}}

/* ---- Umzug per Code. Läuft über dasselbe PeerJS wie der Mehrspieler, der Spielstand geht direkt rüber ---- */
let umzug=null;const UMSTK=60000;
const umzugEnde=()=>{umzug?.destroy();umzug=null;$('kCode').hidden=true};
const umzugPeer=id=>new Promise((ja,nein)=>{const p=id?new Peer(id):new Peer();umzug=p;p.on('open',()=>ja(p));p.on('error',nein);setTimeout(()=>nein({type:'network'}),15000)});
async function umzugRaus(){if(NET.an)return kontoText('Erst den Mehrspieler beenden');umzugEnde();kontoText('Code wird geholt …');try{await netzLaden();const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',code=[...crypto.getRandomValues(new Uint8Array(8))].map(q=>A[q%A.length]).join(''),p=await umzugPeer(KPRE+code),u=await zip(kontoPacken());
    $('kCode').hidden=false;$('kCode').textContent='Code: '+code.slice(0,4)+' '+code.slice(4);kontoText('Gib den Code am anderen Gerät ein und lass das Fenster hier so lange offen');p.on('connection',c=>c.on('open',()=>{const n=Math.ceil(u.length/UMSTK);c.send({n,l:u.length});for(let i=0;i<n;i++)c.send({i,d:u.slice(i*UMSTK,(i+1)*UMSTK)});c.on('data',m=>{if(m==='danke'){kontoText('Angekommen!');setTimeout(umzugEnde,800)}})}))}
  catch(e){umzugEnde();kontoText(netzText(e))}}
async function umzugRein(code){code=String(code).toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==8)return kontoText('Der Code hat acht Zeichen');if(NET.an)return kontoText('Erst den Mehrspieler beenden');umzugEnde();kontoText('Verbinde …');try{await netzLaden();const p=await umzugPeer(),c=p.connect(KPRE+code,{reliable:true}),u=await new Promise((ja,nein)=>{let t=[],n=-1,l=0,da=0;p.on('error',nein);c.on('error',nein);setTimeout(()=>nein({type:'zeit'}),40000);
      c.on('data',m=>{if(m&&m.n>0&&m.n<400){n=m.n;l=m.l}else if(m&&m.d&&m.i>=0&&m.i<n&&!t[m.i]){t[m.i]=new Uint8Array(m.d);da++;kontoText('Spielstand kommt, '+Math.round(da/n*100)+' %')}if(n>0&&da===n){const o=new Uint8Array(l);let a=0;for(const q of t){o.set(q,a);a+=q.length}ja(o)}})});
    c.send('danke');const o=await unzip(u);setTimeout(umzugEnde,600);kontoText('');kontoFrage(o)}catch(e){umzugEnde();kontoText(e instanceof Error&&!e.type?'Der Spielstand kam nicht heil an':e.type==='peer-unavailable'?'Den Code gibt es gerade nicht':netzText(e))}}

/* ---- Cloud: drei Funktionen in der Datenbank (cloud/einrichten.sql), mehr nicht. Gemerkt werden nur Name und ein Zufallsschlüssel, nie das Passwort ---- */
const cloudDa=()=>/^https?:\/\//.test(CLOUD.url)&&!!CLOUD.key,cKey=()=>pKey('dreckspatz-cloud');let cloudT=0,cloudLauf=false;
const b64aus=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)},b64ein=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function cloudRuf(f,d){if(!navigator.onLine)throw Error('Du bist offline');let r;try{r=await fetch(CLOUD.url.replace(/\/$/,'')+'/rest/v1/rpc/'+f,{method:'POST',headers:{'content-type':'application/json',apikey:CLOUD.key,...(CLOUD.key.startsWith('eyJ')?{authorization:'Bearer '+CLOUD.key}:{})},body:JSON.stringify(d)})}catch(e){throw Error('Keine Verbindung zur Cloud')}const j=await r.json().catch(()=>null);if(!r.ok)throw Error(j?.code==='P0001'?j.message:'Die Cloud antwortet gerade nicht richtig');if(j&&j.fehler)throw Error(j.fehler);return j}
async function cloudRein(name,pw,neu){name=name.trim();if(!/^[\wäöüÄÖÜß-]{3,16}$/.test(name))return kontoText('Der Name braucht 3 bis 16 Buchstaben oder Zahlen');if(pw.length<8)return kontoText('Das Passwort braucht mindestens 8 Zeichen');kontoText('Moment …');try{const j=await cloudRuf(neu?'konto_neu':'konto_rein',{p_name:name,p_pw:pw});setz(cKey(),JSON.stringify({name,schluessel:j.schluessel,zeit:0}));kontoMalen();if(neu||!j.zeit)await cloudHoch(true);else await cloudRunter()}catch(e){kontoText(e.message)}}
/* zeit ist der Stand, den dieses Gerät zuletzt gesehen hat. Liegt in der Cloud etwas Neueres, wird gefragt statt überschrieben */
/* Merkt den Stand nur, solange dieselbe Anmeldung noch gilt. Sonst meldet eine Sicherung, die beim Abmelden noch läuft, einen gleich wieder an */
const cloudMerk=k=>{if(kLies(cKey(),null)?.schluessel===k.schluessel)setz(cKey(),JSON.stringify(k))};
async function cloudHoch(laut){const k=kLies(cKey(),null);if(!k||!cloudDa()||cloudLauf||NET.gast)return;cloudLauf=true;try{const o=kontoPacken(),j=await cloudRuf('konto_sichern',{p_name:k.name,p_schluessel:k.schluessel,p_daten:b64aus(await zip(o)),p_kenne:k.zeit||0,p_trotzdem:false});if(j.neuer){cloudLauf=false;if(laut)return cloudRunter();return}k.zeit=j.zeit;cloudMerk(k);if(laut){kontoMalen();kontoText('In der Cloud gesichert')}}catch(e){if(laut)kontoText(e.message)}cloudLauf=false}
async function cloudRunter(){const k=kLies(cKey(),null);if(!k)return;kontoText('Moment …');try{const j=await cloudRuf('konto_laden',{p_name:k.name,p_schluessel:k.schluessel});if(!j||!j.daten)return kontoText('In der Cloud liegt noch nichts');const o=await unzip(b64ein(j.daten));kontoText('');const merk=()=>{k.zeit=j.zeit;cloudMerk(k)};
    kontoFrage(o,merk,()=>{const b=$('kFrage');b.textContent='';b.hidden=false;b.append(kEl('b','Dann den Stand von hier hochladen?'),kEl('p','Der in der Cloud wird damit ersetzt.'));const r=kEl('div',undefined,'lk'),ja=kEl('button','Hochladen','go'),n=kEl('button','Nichts tun');ja.onclick=()=>{merk();b.hidden=true;cloudHoch(true)};n.onclick=()=>{b.hidden=true};r.append(ja,n);b.append(r)})}catch(e){kontoText(e.message)}}
async function cloudWeg(){const k=kLies(cKey(),null);if(!k)return;try{await cloudRuf('konto_loeschen',{p_name:k.name,p_schluessel:k.schluessel});localStorage.removeItem(cKey());devKnopf();kontoMalen();kontoText('Konto in der Cloud gelöscht')}catch(e){kontoText(e.message)}}
/* Alle drei Minuten von allein hochladen, wenn gespielt wurde */
setInterval(()=>{if(playing&&!paused&&cloudDa()&&kRoh(cKey()))cloudHoch(false)},180000);

/* ---- Gemeinsame Kasse: Der Hof (farming.html) bucht direkt in S.cash der Karriere. Ist das Spiel dabei in einem anderen Tab offen oder kommt per Zurück-Taste wieder, holt es sich das Geld hier ab ---- */
const kasseNeu=()=>{if(playing)hud(true);else if(seite==='haupt')hauptMalen()};
addEventListener('storage',e=>{if(e.key!==pKey('dreckspatz-s')||modus!=='karriere'||NET.gast||!e.newValue)return;try{const n=+JSON.parse(e.newValue).cash||0,a=e.oldValue?+JSON.parse(e.oldValue).cash||0:0;if(n!==a){S.cash+=n-a;kasseNeu()}}catch(_){}});
addEventListener('pageshow',e=>{if(!e.persisted||modus!=='karriere'||NET.gast)return;const q=rd('dreckspatz-s');if(q&&Number.isFinite(q.cash)){S.cash=q.cash;kasseNeu()}});

/* ---- Seite im Hauptmenü ---- */
const kontoText=t=>{$('kStatus').textContent=t};
const sicher=(b,txt,f)=>{b.onclick=()=>{if(b.dataset.ja){f();return}b.dataset.ja=1;const alt=b.textContent;b.textContent=txt;setTimeout(()=>{delete b.dataset.ja;b.textContent=alt},3500)}}; // zweimal drücken statt Fenster
function kontoMalen(){const l=$('kProfile');l.textContent='';$('kFrage').hidden=true;for(const p of [{id:'',name:profilId?kRoh('dreckspatz-profil0')||'Spieler 1':profilName()},...profile()]){const z=kEl('div',undefined,'mann'),an=p.id===profilId;z.append(kEl('b',p.name));const r=kEl('span');if(an)r.textContent='spielt gerade';else{const b=kEl('button','Wechseln');b.onclick=()=>profilAn(p.id);r.append(b)}if(p.id){const w=kEl('button','Löschen');sicher(w,'Wirklich löschen?',()=>profilWeg(p.id));r.append(' ',w)}z.append(r);l.append(z)}
  const c=$('kCloud');c.hidden=!cloudDa();if(!c.hidden){const k=kLies(cKey(),null);$('kcAus').hidden=!!k;$('kcAn').hidden=!k;if(k)$('kcWer').textContent=k.name+(k.zeit?', zuletzt gesichert '+new Date(k.zeit).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):', noch nichts gesichert')}}
$('kNeu').onclick=()=>profilNeu($('kName').value);$('kRaus').onclick=kontoDatei;$('kRein').onclick=()=>$('kDatei').click();$('kDatei').onchange=e=>{kontoLesen(e.target.files[0]);e.target.value=''};
$('kSenden').onclick=umzugRaus;$('kHolen').onclick=()=>umzugRein($('kEingabe').value);
$('kcNeu').onclick=()=>cloudRein($('kcName').value,$('kcPw').value,true);$('kcRein').onclick=()=>cloudRein($('kcName').value,$('kcPw').value,false);$('kcHoch').onclick=()=>cloudHoch(true);$('kcRunter').onclick=cloudRunter;$('kcRaus').onclick=()=>{localStorage.removeItem(cKey());devKnopf();kontoMalen();kontoText('Abgemeldet. Der Spielstand hier bleibt')};sicher($('kcWeg'),'Wirklich löschen?',cloudWeg);
/* ---------- Globaler Chat für alle, über die Cloud (cloud/chat.sql). Gelesen wird nur, solange die Seite offen ist, auf der Startseite alle 30 s für den Zähler.
   dreckspatz-gc merkt die letzte gelesene Nummer. Lesen darf jeder, schreiben nur mit Cloud-Konto, der Name ist der Kontoname */
const GC={zu:0,last:0,liste:[],fehl:'',hol:0,warte:false};
const gcKonto=()=>{const k=kLies(cKey(),null);return k&&k.name&&k.schluessel?k:null};
const gcGesehen=()=>{try{return+localStorage.getItem('dreckspatz-gc')||0}catch(e){return 0}};
function gcMalen(){const l=$('gcListe');if(!l)return;const unten=l.scrollHeight-l.scrollTop-l.clientHeight<40;
  l.replaceChildren(...GC.liste.map(m=>{const d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('small');b.textContent=m.name+' ';s.textContent=new Date(m.zeit).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});d.append(b,s,document.createElement('br'),m.text);return d}));
  if(!GC.liste.length){const d=document.createElement('p');d.className='klein';d.textContent=GC.fehl||'Noch ist es still hier. Schreib als Erstes was!';l.append(d)}
  if(unten||GC.neu)l.scrollTop=l.scrollHeight;GC.neu=0;const k=gcKonto();$('gcZeile').hidden=!k;$('gcOhne').hidden=!!k;if(k)$('gcIch').textContent=k.name}
async function gcHol(){if(GC.warte||!CLOUD.url)return;if(!navigator.onLine){GC.fehl='Du bist offline. Der Chat geht nur mit Internet.';GC.hol=performance.now();if(seite==='chat')gcMalen();return}GC.warte=true;try{const n=await cloudRuf('chat_lesen',{p_nach:GC.last});if(n&&n.length){GC.liste=GC.liste.concat(n).slice(-80);GC.last=n[n.length-1].id;GC.neu=1}GC.fehl=''}
  catch(e){GC.fehl=/antwortet/.test(e.message)?'Der Chat ist auf dem Server noch nicht eingerichtet.':'Keine Verbindung zum Chat.'}GC.warte=false;GC.hol=performance.now();
  if(seite==='chat'){try{localStorage.setItem('dreckspatz-gc',GC.last)}catch(e){}gcMalen()}gcZaehler()}
function gcZaehler(){const b=$('bChat');if(!b)return;const n=seite==='chat'?0:GC.liste.filter(m=>m.id>gcGesehen()).length;b.dataset.n=$('bMenuMehr').dataset.n=n?n>9?'9+':n:'';}
$('gcZeile').onsubmit=async e=>{e.preventDefault();const k=gcKonto(),t=$('gcText').value.trim().slice(0,120);if(!t)return;if(!k)return gcMalen();  $('gcText').disabled=true;try{await cloudRuf('chat_schreiben',{p_name:k.name,p_schluessel:k.schluessel,p_text:t});$('gcText').value='';GC.neu=1;await gcHol()}catch(x){toast(x.message)}$('gcText').disabled=false;$('gcText').focus()};
$('gcText').onkeydown=e=>e.stopPropagation();
setInterval(()=>{if(document.hidden||!$('start')||$('start').hidden&&seite!=='chat')return;const t=performance.now()-GC.hol;if(seite==='chat'&&!$('start').hidden?t>4000:seite==='haupt'&&t>30000)gcHol()},1000);
/* ---------- Konto bequemer: beim Verlassen sichern, neueren Stand anbieten, Tipp im Hauptmenü ----------
   dreckspatz-kontotipp: bis wann der Tipp „Konto anlegen“ weggeklickt ist (ms) */
let kGespielt=false;setInterval(()=>{if(playing)kGespielt=true},5000);
const kWegSichern=()=>{if(kGespielt&&cloudDa()&&kRoh(cKey())&&!NET.gast){kGespielt=false;try{flushClods();save()}catch(e){}cloudHoch(false)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)kWegSichern()});addEventListener('pagehide',kWegSichern);
{const alt=$('bHaupt').onclick;$('bHaupt').onclick=e=>{alt?.(e);setTimeout(kWegSichern,300)}}
const kVor=z=>{const m=Math.round((Date.now()-z)/60000);return m<1?'gerade eben':m<60?'vor '+m+' Min.':m<1440?'vor '+Math.round(m/60)+' Std.':'am '+new Date(z).toLocaleDateString('de-DE')};
let kTippNeuer=null,kTippGeprueft=false;
function kTipp(){const b=$('kTipp');if(!b)return;b.textContent='';b.className='';b.hidden=true;if(!cloudDa()||NET.an)return;const k=kLies(cKey(),null),r=kEl('div',undefined,'lk');
  if(k){if(kTippNeuer){b.append(kEl('b','☁️ Neuerer Stand in der Cloud'),kEl('p','Auf einem anderen Gerät ging es weiter ('+kVor(kTippNeuer)+'). Holen?'));const j=kEl('button','Ansehen','go'),n=kEl('button','Nein, hier weiter');j.onclick=()=>{kTippNeuer=null;zeigSeite('konto');cloudRunter()};n.onclick=()=>{kTippNeuer=null;kTipp()};r.append(j,n);b.append(r);b.hidden=false}
    else if(k.zeit){const s=$('standText');if(s&&!/☁️/.test(s.textContent))s.append(' · ☁️ gesichert '+kVor(k.zeit))}
    if(!kTippGeprueft){kTippGeprueft=true;cloudRuf('konto_laden',{p_name:k.name,p_schluessel:k.schluessel}).then(j=>{if(j&&j.daten&&j.zeit>(k.zeit||0)+5000){kTippNeuer=j.zeit;if(seite==='haupt')kTipp()}}).catch(()=>{})}return}
  if(!rd('dreckspatz-s')||(+localStorage.getItem('dreckspatz-kontotipp')||0)>Date.now())return;
  b.classList.add('klein');b.append(kEl('span','☁️ Mit Konto ist dein Spielstand sicher und auf jedem Gerät.'));const j=kEl('button','Konto anlegen'),n=kEl('button','×');n.title='Später';j.onclick=()=>zeigSeite('konto');n.onclick=()=>{try{localStorage.setItem('dreckspatz-kontotipp',Date.now()+3*864e5)}catch(e){}kTipp()};r.append(j,n);b.append(r);b.hidden=false}
setTimeout(()=>{if(seite==='haupt')kTipp()},50);
/* ---------- Ideen-Box: einschicken über die Cloud (cloud/ideen.sql), abgeholt wird wöchentlich auf GitHub ---------- */
$('ideeZeile').onsubmit=async e=>{e.preventDefault();const t=$('ideeText').value.trim(),n=$('ideeName').value.trim();if(t.length<5)return toast('Schreib ein bisschen mehr');const b=e.target.querySelector('button');b.disabled=true;
  try{await cloudRuf('idee_senden',{p_text:t,p_name:n});$('ideeText').value='';toast('Danke! Deine Idee ist angekommen 💡',3);zeigSeite('haupt')}catch(x){toast(/antwortet/.test(x.message)?'Die Ideen-Box ist noch nicht eingerichtet':x.message,3)}b.disabled=false};
$('ideeText').onkeydown=e=>e.stopPropagation();$('ideeName').onkeydown=e=>e.stopPropagation();
{const k=gcKonto?.();if(k)$('ideeName').value=k.name}
/* Newsletter: Mail eintragen (cloud/newsletter.sql), nur über die Cloud, nichts im Spielstand */
$('newsZeile').onsubmit=async e=>{e.preventDefault();const m=$('newsMail').value.trim();if(!m)return;try{await cloudRuf('newsletter_rein',{p_mail:m});$('newsMail').value='';toast('Eingetragen! Du hörst von uns, wenn es was Neues gibt 📬',3);zeigSeite('haupt')}catch(x){toast(/antwortet/.test(x.message)?'Der Newsletter ist noch nicht eingerichtet':x.message,3)}};
$('newsMail').onkeydown=e=>e.stopPropagation();
