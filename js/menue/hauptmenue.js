/* ---------- Hauptmenue: links die Seiten, dahinter dreht sich die echte Welt ---------- */
const WTEXT=['Bach, Mühlteich, Windberg und eine echte Crossstrecke mit Bestzeiten','Drei Moorbänder, Torf und Bernstein, dazu Unwetter, die alles aufweichen','Treibsand, eine tiefe Schlucht, Tafelberge, Ölquellen und Sandstürme','','Passstraße zwischen zwei Gipfeln, Neuschnee und eine Lawine auf Abruf','Riesiger Wald mit Sägewerk, Fluss und Urwaldriesen','Kessel mit Stufen, Marmorberg, Sprengungen in Reihe und ein Dorf hoch oben','Tal, Klamm, zwei Berge, Bergsee und Erz von Kohle bis Smaragd. Von Anfang an offen','Ein Berg, der weg muss, Kohle in Stufen und ein Schaufelrad so groß wie ein Haus','Doppelt so groß: Schneeberge, Urwald, Dünen, Strand und Meer. Der Bauhof liegt mittendrin','Graue Stadt mit Hochhaus, Schlot und Kühlturm. Alles muss weg, und dann baust du sie neu'];
let seite='haupt',wahlM=modus,wahlW=map;
const MODHUB_IDEEN=[
  {id:'geldregen',icon:'💸',art:'OP-Mod',name:'Geldregen',kurz:'Jeder Verdienst in Karriere und Knallhart wird verzehnfacht.',idee:'Aufträge, Lieferungen und andere Einnahmen zahlen zehnfach. Der Bonus gilt nur im getrennten Mod-Spielstand und ändert nie die normale Kasse.',mp:'Der Gastgeber rechnet den Bonus; alle müssen dieselbe Mod-Auswahl und Modhub-Revision haben.'},
  {id:'turboraupe',icon:'💨',art:'Fahrzeug-Mod',name:'Warp-Raupe 9000',kurz:'Die Raupe fährt viermal schneller und bleibt normal lenkbar.',idee:'Aktiviere den Mod und fahre die Raupe wie gewohnt: Tastatur, Touch und Controller nutzen dieselbe Steuerung. Nur die Raupe bekommt mehr Tempo; andere Maschinen bleiben unverändert.',mp:'Der Schub folgt der normalen Fahrzeugbewegung. Alle im Mehrspieler müssen dieselben Mods aktivieren.'},
  {id:'mond',icon:'🌕',art:'Welt-Mod',name:'Mondbaustelle',kurz:'Leichte Schwerkraft lässt dich höher springen und Teile länger fliegen.',idee:'Aktiviere den Mod für leichtere Schwerkraft bei Sprüngen und losen Teilen. Die Geländeformeln bleiben unverändert; die normale Steuerung funktioniert weiter.',mp:'Die Schwerkraft gilt für alle gleich und wird durch die Mod-Auswahl des Gastgebers festgelegt.'}
];
const MODHUB_SCHL='dreckspatz-modhub';
const MODHUB_SPIELBAR=['geldregen','turboraupe','mond'];
const MODHUB_GEPLANT=[
  {id:'baggerhundert',icon:'💯',art:'OP-Mod',name:'Alles-mal-hundert',kurz:'Lohn und Löffel x100, Fahr- und Armtempo x3, Kraft x100'},
  {id:'titan-dozer',icon:'🛡️',art:'Fahrzeug-Mod',name:'Titan-Dozer',kurz:'Planierraupe mit 6-m-Schild zum Schieben ganzer Hügel'},
  {id:'mega-kipper',icon:'🛞',art:'Fahrzeug-Mod',name:'Mega-Kipper',kurz:'Großer Knicklenker mit 1,7-facher Größe'},
  {id:'seilbagger-gigant',icon:'🏗️',art:'Fahrzeug-Mod',name:'Seilbagger-Gigant',kurz:'Ein Hub lädt einen ganzen Kipper'},
  {id:'kettenkoloss',icon:'🎯',art:'Kampffahrzeug',name:'Kettenkoloss',kurz:'Drehbarer Turm mit Feuer und Abrisswirkung'},
  {id:'kampfheli',icon:'🚁',art:'Luftfahrzeug',name:'Kampfheli',kurz:'Start, Schwebe-, Lande- und Raketensteuerung'},
  {id:'bergungs-pickup',icon:'🚙',art:'Fahrzeug-Mod',name:'Bergungs-Pickup',kurz:'Allrad mit Winde zum Herausziehen festgefahrener Maschinen'},
  {id:'schwerlast-anhaenger',icon:'🚛',art:'Fahrzeug-Mod',name:'Schwerlast-Anhänger',kurz:'Tieflader mit Rampen für Maschinentransport'},
  {id:'anbaugeraete-paket',icon:'🛠️',art:'Anbaugeräte',name:'Anbaugeräte-Paket',kurz:'Greifer, Hydraulikhammer und Riesenlöffel zum Wechseln'},
  {id:'auto-abkippen',icon:'↩️',art:'Hilfs-Mod',name:'Auto-Abkippen',kurz:'Kipper fährt selbst zur Kippstelle und zurück'},
  {id:'fahrzeug-wechsler',icon:'🔄',art:'Hilfs-Mod',name:'Fahrzeug-Wechsler',kurz:'Per Knopf in jede eigene Maschine springen'},
  {id:'ufo',icon:'🛸',art:'Luftfahrzeug',name:'UFO-Bagger',kurz:'Schweben, Erde aufsaugen und gezielt abkippen'},
  {id:'schwarzlochbagger',icon:'🌌',art:'OP-Mod',name:'Schwarzlochbagger',kurz:'Loses Material ansaugen und am Ziel wieder ausspucken'},
  {id:'wetterchaos',icon:'🌪️',art:'Welt-Mod',name:'Wetterchaos',kurz:'Tornados und Matschregen auf der Baustelle'},
  {id:'huhnzilla',icon:'🐔',art:'Riesenwesen',name:'Huhnzilla',kurz:'Riesenhuhn legt große Felsbrocken-Eier'}
];
const MODHUB_FILTER=[['alle','Alle'],['op','OP'],['fahrzeuge','Fahrzeuge'],['welt','Welten']];let modhubFilter='alle',modhubStatus='alle',modhubSuche='';
function modhubGruppe(m){if(['Fahrzeug-Mod','Kampffahrzeug','Luftfahrzeug','Anbaugeräte'].includes(m.art))return'fahrzeuge';if(m.art.startsWith('OP'))return'op';return'welt'}
function modhubState(){const s=rd(MODHUB_SCHL),wahl={};for(const m of Object.keys(MODI)){const ids=s&&[1,2,3].includes(s.v)&&s.wahl&&Array.isArray(s.wahl[m])?s.wahl[m]:[];wahl[m]=[...new Set(ids.filter(id=>typeof id==='string'&&MODHUB_SPIELBAR.includes(id)))].slice(0,200)}return{v:3,wahl}}
function modhubAktiv(m=modus){return modhubState().wahl[m]||[]}
function modhubMalen(){
  const l=$('modhubListe'),g=$('modhubGeplant'),f=$('modhubFilter'),sf=$('modhubStatusFilter'),aktiv=modhubAktiv(),suche=modhubSuche.toLowerCase().trim();
  l.replaceChildren();g.replaceChildren();f.replaceChildren();sf.replaceChildren();
  $('modhubSuche').value=modhubSuche;
  $('modhubModus').textContent='Mod-Auswahl für '+MODI[modus].name+' · '+aktiv.length+' aktiv';
  for(const [id,name] of MODHUB_FILTER){
    const b=document.createElement('button'),n=id==='alle'?MODHUB_IDEEN.length+MODHUB_GEPLANT.length:MODHUB_IDEEN.concat(MODHUB_GEPLANT).filter(m=>modhubGruppe(m)===id).length;
    b.type='button';b.dataset.filter=id;b.setAttribute('aria-pressed',String(modhubFilter===id));b.textContent=name+' · '+n;f.append(b);
  }
  for(const [id,name] of [['alle','Alle'],['aktiv','Aktiviert'],['spielbar','Spielbar'],['geplant','Demnächst']]){
    const b=document.createElement('button');b.type='button';b.dataset.status=id;b.setAttribute('aria-pressed',String(modhubStatus===id));b.textContent=name;sf.append(b);
  }
  let treffer=0;
  const spiele=MODHUB_IDEEN.filter(m=>{
    const text=(m.name+' '+m.kurz+' '+m.idee+' '+m.art).toLowerCase();
    return(modhubFilter==='alle'||modhubGruppe(m)===modhubFilter)&&(!suche||text.includes(suche))&&(modhubStatus==='alle'||modhubStatus==='spielbar'||modhubStatus==='aktiv'&&aktiv.includes(m.id));
  });
  for(const m of spiele){
    treffer++;
    const b=document.createElement('button'),i=document.createElement('i'),t=document.createElement('b'),k=document.createElement('small'),s=document.createElement('span');
    b.type='button';b.className='modhubKarte';b.dataset.mod=m.id;i.textContent=m.icon;t.textContent=m.name;k.textContent=m.kurz;s.textContent=aktiv.includes(m.id)?'Aktiv · '+m.art:'Spielbar · '+m.art;b.append(i,t,k,s);l.append(b);
  }
  const geplant=MODHUB_GEPLANT.filter(m=>{
    const text=(m.name+' '+m.kurz+' '+m.art).toLowerCase();
    return(modhubFilter==='alle'||modhubGruppe(m)===modhubFilter)&&(!suche||text.includes(suche))&&(modhubStatus==='alle'||modhubStatus==='geplant');
  });
  $('modhubSpielbarTitel').hidden=spiele.length===0;
  $('modhubGeplantTitel').hidden=geplant.length===0;
  for(const m of geplant){
    treffer++;
    const b=document.createElement('button'),i=document.createElement('i'),t=document.createElement('b'),k=document.createElement('small'),s=document.createElement('span');
    b.type='button';b.className='modhubKarte modhubGeplantKarte';b.dataset.geplant=m.id;i.textContent=m.icon;t.textContent=m.name;k.textContent=m.kurz;s.textContent='Demnächst · '+m.art;b.append(i,t,k,s);g.append(b);
  }
  $('modhubTreffer').textContent=treffer===1?'1 Mod gefunden':treffer+' Mods gefunden';
}
function modhubUmschalten(id){const status=$('modhubDetailStatus'),m=MODHUB_IDEEN.find(q=>q.id===id);if(!m)return;if(playing||NET.an){status.textContent='Nur außerhalb einer laufenden Baustelle oder Mehrspieler-Runde umschalten.';return}const s=modhubState(),l=s.wahl[modus],an=!l.includes(id);s.wahl[modus]=an?[...l,id]:l.filter(q=>q!==id);if(!setz(pKey(MODHUB_SCHL),JSON.stringify(s))){status.textContent='Der Browser-Speicher ist voll. Deine Auswahl wurde nicht geändert.';return}location.reload()}
function modhubDetail(id){const m=MODHUB_IDEEN.find(a=>a.id===id);if(!m)return;const d=$('modhubDetail'),badge=document.createElement('p'),text=document.createElement('p'),mp=document.createElement('p'),save=document.createElement('p'),status=document.createElement('p'),toggle=document.createElement('button'),aktiv=modhubAktiv().includes(id);$('modhubTitel').textContent=m.name;d.replaceChildren();d.className='karte modhubEinzel';badge.className='modhubBadge';badge.textContent=m.art+' · Spielbar';text.textContent=m.idee;mp.innerHTML='<b>Mehrspieler:</b> '+m.mp;save.innerHTML='<b>Spielstände:</b> Auswahl trennt die Speicherplätze je Profil, Modus und Welt. Beim ersten Mod-Speichern ist der Normalstand die Vorlage; Ausschalten lässt Mod- und Normalstand getrennt. Nur für Karriere, Sandbox und Knallhart, nicht für Battle oder Landwirtschaft.';status.id='modhubDetailStatus';status.className='modhubDetailStatus';status.setAttribute('role','status');status.textContent=aktiv?'Für '+MODI[modus].name+' aktiv.':'Für '+MODI[modus].name+' bereit zum Aktivieren.';toggle.type='button';toggle.className='go modhubToggle';toggle.setAttribute('aria-pressed',String(aktiv));toggle.textContent=aktiv?'Deaktivieren':'Aktivieren';toggle.onclick=()=>modhubUmschalten(id);d.append(badge,text,mp,save,status,toggle)}
const zeigSeite=s=>{seite=s;$('start').dataset.seite=s;for(const d of document.querySelectorAll('#start [data-s]'))d.hidden=d.dataset.s!==s;if(s==='grafik')grafikMalen();if(s==='spiel')spielMalen();$('start').classList.toggle('hofbild',s==='hof');hvWechsel(s==='hof');if(s==='hof')hofMalen();if(s==='netz')netzMalen();if(s==='pass')passMalen();if(s==='haupt')hauptMalen();if(s==='modhub')modhubMalen();if(s==='chat'){gcMalen();gcHol()}if(s==='haupt'&&typeof kTipp==='function')kTipp();if(s==='konto')kontoMalen();if(s==='neu')neuAllesMalen();if(s==='steuer')hilfeStartMalen();if(s==='battle')btMalen();if(s==='figur')$('figStart').append($('figKiste'));umkAuf(s==='figur');$('start').scrollTop=0};
$('modhubListe').onclick=e=>{const b=e.target.closest('[data-mod]');if(!b)return;modhubDetail(b.dataset.mod);zeigSeite('moddetail')};
$('modhubGeplant').onclick=e=>{const b=e.target.closest('[data-geplant]');if(!b)return;const m=MODHUB_GEPLANT.find(q=>q.id===b.dataset.geplant);if(!m)return;$('modhubTitel').textContent=m.name;const d=$('modhubDetail');d.replaceChildren();d.className='karte modhubEinzel';const badge=document.createElement('p'),text=document.createElement('p'),status=document.createElement('p');badge.className='modhubBadge';badge.textContent=m.art+' · Demnächst';text.textContent=m.kurz+'. Dieser Mod wird noch vollständig umgesetzt und ist noch nicht aktivierbar.';status.className='modhubDetailStatus';status.textContent='Noch in Entwicklung – kein Spielstand und keine Spielwirkung.';d.append(badge,text,status);zeigSeite('moddetail')};
$('modhubFilter').onclick=e=>{const b=e.target.closest('[data-filter]');if(!b)return;modhubFilter=b.dataset.filter;modhubMalen()};
$('modhubStatusFilter').onclick=e=>{const b=e.target.closest('[data-status]');if(!b)return;modhubStatus=b.dataset.status;modhubMalen()};
$('modhubSuche').oninput=e=>{modhubSuche=e.target.value;modhubMalen()};
/* Zuletzt auf dem Hof gewesen? Dann geht „Weiterspielen“ dorthin */
const hofZuletzt=()=>{if(rd('dreckspatz-zuletzt')!=='hof')return null;const m=rd('dreckspatz-hofmodus'),f=rd('dreckspatz-hof'+(m==='frei'||m==='hart'?'-'+m:''));return f&&f.maschinen?{m:m==='frei'||m==='hart'?m:'karriere',tag:f.tag|0}:null};
function hauptMalen(){neuMalen();passMalen();const f=hofZuletzt();if(f){$('bStart').textContent='Weiterspielen';$('standText').textContent='Landwirtschaft, '+MODI[f.m].name+', Tag '+f.tag+(profilId?' · '+profilName():'');return}$('bStart').textContent=known?'Weiterspielen':'Losbaggern';$('standText').textContent=known?MODI[modus].name+', '+WELT[map]+(frei()?'':', '+eur(S.cash))+(profilId?' · '+profilName():''):'Neuer Spielstand in der Karriere'}
/* Landwirtschaft: gewählt wird hier, geladen erst bei Los */
const HOFTEXT={karriere:'Klein anfangen, Kohle verdienen, wachsen. Die Kasse ist dieselbe wie beim Baggern',frei:'Alle Felder gehören dir, alles ist umsonst und der Tank wird nie leer',hart:'Eigene Kasse, wenig Startgeld, nur ein Feld. Alles ist teurer und die Ernte bringt weniger'};let wahlH='karriere';new Image().src='farming/hof.jpg';
function hofMalen(){$('hofModi').innerHTML=Object.keys(HOFTEXT).map(m=>`<button data-m="${m}" aria-pressed="${m===wahlH}"><b>${MODI[m].name}</b><small>${HOFTEXT[m]}</small></button>`).join('');$('hInfo').textContent=HOFTEXT[wahlH];$('hofLos').textContent='Los: Rotbachtal'}
function zumHof(netz){wr('dreckspatz-hofmodus',wahlH);if(!netz)try{sessionStorage.setItem('dreckspatz-los','1')}catch(e){}if(HV.los)return;hvWechsel(true);HV.los=.001;$('laedt').textContent='Hof wird gebaut …';document.body.classList.add('zumHof');setTimeout(()=>{hvMitnehmen();location.href='farming.html'+(netz?'#netz':'')},1100);setTimeout(()=>{HV.los=0;document.body.classList.remove('zumHof')},9000)}
$('hofModi').onclick=e=>{const b=e.target.closest('[data-m]');if(b){wahlH=b.dataset.m;hofMalen()}};$('hofLos').onclick=()=>zumHof();$('hofNetz').onclick=()=>zumHof(true);
/* Auch hier lädt erst Los. Bis dahin kommt alles über den gewählten Modus aus dessen Spielstand */
let wahlS=S;const wahlAuf=i=>wahlM!=='hart'||i>=GROSSW||i<=(wahlS.frei|0);
function spielMalen(){$('modi').innerHTML=Object.keys(MODI).map(m=>`<button data-m="${m}" aria-pressed="${m===wahlM}"><b>${MODI[m].name}</b><small>${MODI[m].text}</small></button>`).join('');
  $('wKarten').innerHTML=WELT.map((w,i)=>!w?'':`<button class="wk w${i}" data-w="${i}" aria-pressed="${i===wahlW}" ${wahlAuf(i)?'':'disabled'}><b>${w}</b><small>${!wahlAuf(i)?'Erst '+WELT[REIHE[REIHE.indexOf(i)-1]]+' schaffen':WTEXT[i]}</small>${((i?wahlS[WKEY[i]]:wahlS)||{}).fertig?'<i>Geschafft</i>':''}</button>`).join('');
  /* Steht nur da, wo die Karten zu klein für ihren Text sind (style.css, „Alles auf eine Seite“) */
  $('wInfo').innerHTML=`<span><b>${MODI[wahlM].name}:</b> ${MODI[wahlM].text}</span><span><b>${WELT[wahlW]}:</b> ${WTEXT[wahlW]}</span>`;$('bLos').textContent=(known?'Weiter: ':'Los: ')+WELT[wahlW]}
/* Anderer Modus heisst anderer Spielstand */
function ladeModus(m,ziel){if(m===modus)return;if(playing){flushClods();save()}wr('dreckspatz-modus',m);ladeStand(m,ziel);if(wechselt)return;genesis();restore();V.forEach((v,i)=>nimm(i,S.wahl[i]));firmaAn();bestAir=flips=0;dress();hud(true);cheatsMalen();ctl()}
$('modi').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;wahlM=b.dataset.m;wahlS=wahlM===modus?S:rd(sKey(wahlM))||{};wahlW=wahlM===modus?map:WELT[wahlS.map]&&wahlAuf(wahlS.map)?wahlS.map:0;spielMalen()};
$('wKarten').onclick=e=>{const b=e.target.closest('[data-w]');if(!b||b.disabled)return;wahlW=+b.dataset.w;spielMalen()};
$('bLos').onclick=()=>{if(wahlM===modus&&wahlW===map)return begin();ladeDann(()=>{if((wahlW===9)!==RIESE){if(playing)save();wr('dreckspatz-modus',wahlM);groesseWechseln(wahlW,true);return}ladeModus(wahlM,wahlW);if(wechselt)return;loadMap(wahlW);begin()})};$('bStart').onclick=()=>{const f=hofZuletzt();if(!f)return begin();wahlH=f.m;zumHof()};
$('start').addEventListener('click',e=>{const b=e.target.closest('[data-zu]');if(!b)return;if(b.dataset.zu==='spiel'){wahlM=modus;wahlW=map;wahlS=S}if(b.dataset.zu==='hof'){const m=rd('dreckspatz-hofmodus');wahlH=Object.hasOwn(HOFTEXT,m)?m:'karriere'}zeigSeite(b.dataset.zu)});
/* Dieselben Bausteine (Grafik, Mehrspieler) gibt es im Pausenmenue. Der Mehrspielerteil wird dafuer umgehaengt */
function menueAuf(){devKnopf();fiEnt=null;firmaMalen();weltListe();cheatsMalen();grafikMalen();$('netzMenue').append($('netzBox'));netzMalen();$('bReset').disabled=$('bAlles').disabled=NET.gast;$('modusName').textContent=MODI[modus].name}
/* Am Handy passt nicht alles auf eine Seite: Seltenes liegt hinter „Mehr“ (nur CSS, siehe menuMehr in style.css). Aus Chat, Hilfe und Co. geht es dahin zurück */
const menuMehr=an=>{$('start').classList.toggle('menuMehr',an);$('start').scrollTop=0};$('bMenuMehr').onclick=()=>menuMehr(true);$('bMenuZu').onclick=()=>menuMehr(false);
$('bHaupt').onclick=()=>{if(NET.an){if(NET.gast)return netzEnde('');netzEnde('')}flushClods();save();playing=false;if(cab)kabineUm();panel(null);pinselUm(false);document.body.classList.remove('play');$('start').hidden=false;known=true;menuMehr(false);$('netzStart').append($('netzBox'));zeigSeite('haupt')};
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{for(const q of document.querySelectorAll('[data-tab]'))q.setAttribute('aria-pressed',q===b);for(const d of document.querySelectorAll('[data-blatt]'))d.hidden=d.dataset.blatt!==b.dataset.tab;fiEnt=null;if(b.dataset.tab==='firma')firmaMalen();if(b.dataset.tab==='pass')passMalen()};
/* Hilfe zum Aufklappen statt einer langen Textwand */
for(const r of document.querySelectorAll('[data-blatt=hilfe] .row')){const d=document.createElement('details'),s=document.createElement('summary');s.textContent=r.querySelector('b').textContent;d.append(s,r.querySelector('small'));r.replaceWith(d)}
$('bLeute').onclick=()=>{panel('menu');document.querySelector('[data-tab=netz]').click()};
/* ---------- Neuigkeiten: einzige Quelle ist CHANGELOG.md, neueste Version oben ----------
   Fürs Menü kommen nur die ersten 16 KB (Range), gelesen bis die letzte große Version (2.5, nicht 2.5.1) ganz da ist, einmal pro Sitzung. Die ganze Liste lädt erst „Alle Änderungen“.
   Ohne Netz, über file:// oder bei Unsinn bleibt die Box einfach weg. Gesehene Version steht in dreckspatz-neu */
const NEU_QUELLE=new URL('../../CHANGELOG.md',document.currentScript.src).href;let neuKopfP=null,neuAllesP=null;
function neuHol(ganz){if(location.protocol==='file:')return Promise.reject(Error('file'));const ab=new AbortController(),t=setTimeout(()=>ab.abort(),6000);
  return fetch(NEU_QUELLE,{cache:'no-cache',signal:ab.signal,headers:ganz?{}:{Range:'bytes=0-16383'}}).then(async r=>{if(!r.ok)throw Error('HTTP '+r.status);if(ganz||!r.body)return r.text();
    const les=r.body.getReader(),dec=new TextDecoder();let s='';for(;;){const {done,value}=await les.read();if(done)break;s+=dec.decode(value,{stream:true});if(/\n## \d+\.\d+ [^]*\n## /.test(s)||s.length>16000){les.cancel().catch(()=>{});break}}return s}).finally(()=>clearTimeout(t))}
/* Abschnitte: „## 1.3.1 Name (Datum)“, darunter Absätze und Listen */
function neuTeile(s){if(typeof s!=='string')throw Error('Kein Text');s=s.replace(/^\uFEFF/,'');if(!s.startsWith('# '))throw Error('Kein Changelog');return s.replace(/\r/g,'').split(/\n(?=## )/).slice(1).map(b=>{const z=b.split('\n'),k=z[0].slice(3).trim(),m=k.match(/^(\d+(?:\.\d+)+)\s*(.*?)\s*(?:\(([^)]*)\))?$/);return {k,v:m?m[1]:'',name:m?m[2]:k,datum:m&&m[3]||'',z:z.slice(1)}})}
const neuInline=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code>$1</code>');
function neuHtml(z){let h='',li=false;for(const r of z){const t=r.trim();if(!t)continue;const p=t.startsWith('- ');if(p!==li){h+=p?'<ul>':'</ul>';li=p}h+=p?'<li>'+neuInline(t.slice(2))+'</li>':'<p>'+neuInline(t)+'</p>'}return h+(li?'</ul>':'')}
/* Highlights: die fett geschriebenen Stichworte der neuesten Version, sonst die ersten Punkte gekürzt */
function neuPunkte(a){const l=a.z.filter(r=>r.startsWith('- ')).map(r=>r.slice(2).trim()),f=l.map(r=>(r.match(/^\*\*(.+?):?\*\*/)||[])[1]).filter(Boolean).map(t=>t.replace(/:$/,''));
  return (f.length>=2?f:l.map(r=>r.replace(/\*\*/g,'').replace(/^(.{70}).+$/,'$1 …'))).slice(0,4)}
function neuMalen(){if(neuKopfP)return;neuKopfP=neuHol(false).then(s=>{const l=neuTeile(s).filter(t=>t.v),a=l[0];if(!a)throw Error('Keine Version');/* Nach einem kleinen Update bleiben die Highlights der großen Version stehen */const g=l.find(t=>!/\..*\./.test(t.v)),p=g&&g!==a?[...neuPunkte(a).slice(0,1),...neuPunkte(g).slice(0,3)]:neuPunkte(a);if(!p.length)throw Error('Leer');
  const neu=rd('dreckspatz-neu')!==a.v;$('neuKopf').innerHTML=(neu?'<i>Neu</i> ':'')+'<b>'+neuInline(a.v+(a.name?' '+a.name:''))+'</b>'+(a.datum?' <small>'+neuInline(a.datum)+'</small>':'');
  $('neuListe').innerHTML=p.map(t=>'<li>'+neuInline(t)+'</li>').join('');$('neu').hidden=false;$('bMenuMehr').classList.toggle('neu',neu);if(neu)wr('dreckspatz-neu',a.v)}).catch(e=>{if(e.message!=='file')console.info('Neuigkeiten gerade nicht da:',e.message)})}
function neuAllesMalen(){const d=$('neuAlles');if(neuAllesP)return;d.innerHTML='<p class="klein">Lädt …</p>';
  neuAllesP=neuHol(true).then(s=>{const t=neuTeile(s);if(!t.length)throw Error('Leer');d.innerHTML=t.map((a,i)=>`<details${i?'':' open'}><summary><b>${neuInline(a.v?a.v+(a.name?' '+a.name:''):a.k)}</b>${a.datum?' <small>'+neuInline(a.datum)+'</small>':''}</summary>${neuHtml(a.z)}</details>`).join('')})
  .catch(e=>{neuAllesP=null;d.innerHTML=location.protocol==='file:'?'<p class="klein">Direkt aus dem Ordner geöffnet kann der Browser die Liste nicht lesen. Online steht sie in <a href="https://github.com/tym0o/Drecksloch/blob/main/CHANGELOG.md" target="_blank" rel="noopener">CHANGELOG.md</a>.</p>':'<p class="klein">Gerade nicht erreichbar. Mit Internet klappt’s.</p>'})}
/* Hilfe im Hauptmenü: dieselben Themen wie im Pausenmenü */
function hilfeStartMalen(){const h=$('hilfeStart');if(!h.children.length)h.append(...[...document.querySelectorAll('[data-blatt=hilfe] details')].map(d=>d.cloneNode(true)))}
/* Vom Hof mit „Zurück“ im Browser wiedergekommen: Menü wieder normal */
addEventListener('pageshow',e=>{if(e.persisted){HV.los=0;document.body.classList.remove('zumHof')}});
