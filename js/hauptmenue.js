/* ---------- Hauptmenue: links die Seiten, dahinter dreht sich die echte Welt ---------- */
const WTEXT=['Bach, Mühlteich, Windberg und eine echte Crossstrecke mit Bestzeiten','Drei Moorbänder, Torf und Bernstein, dazu Unwetter, die alles aufweichen','Treibsand, eine tiefe Schlucht, Tafelberge, Ölquellen und Sandstürme','','Passstraße zwischen zwei Gipfeln, Neuschnee und eine Lawine auf Abruf','Riesiger Wald mit Sägewerk, Fluss und Urwaldriesen','Kessel mit Stufen, Marmorberg, Sprengungen in Reihe und ein Dorf hoch oben','Tal, Klamm, zwei Berge, Bergsee und Erz von Kohle bis Smaragd. Von Anfang an offen','Ein Berg, der weg muss, Kohle in Stufen und ein Schaufelrad so groß wie ein Haus'];
let seite='haupt',wahlM=modus,wahlW=map;
const zeigSeite=s=>{seite=s;for(const d of document.querySelectorAll('#start [data-s]'))d.hidden=d.dataset.s!==s;if(s==='grafik')grafikMalen();if(s==='spiel')spielMalen();$('start').classList.toggle('hofbild',s==='hof');hvWechsel(s==='hof');if(s==='hof')hofMalen();if(s==='netz')netzMalen();if(s==='haupt')hauptMalen();if(s==='chat'){gcMalen();gcHol()}if(s==='haupt'&&typeof kTipp==='function')kTipp();if(s==='konto')kontoMalen();if(s==='neu')neuAllesMalen();if(s==='steuer')hilfeStartMalen();if(s==='battle')btMalen();if(s==='figur')$('figStart').append($('figKiste'));umkAuf(s==='figur');$('start').scrollTop=0};
/* Zuletzt auf dem Hof gewesen? Dann geht „Weiterspielen“ dorthin */
const hofZuletzt=()=>{if(rd('dreckspatz-zuletzt')!=='hof')return null;const m=rd('dreckspatz-hofmodus'),f=rd('dreckspatz-hof'+(m==='frei'||m==='hart'?'-'+m:''));return f&&f.maschinen?{m:m==='frei'||m==='hart'?m:'karriere',tag:f.tag|0}:null};
function hauptMalen(){neuMalen();const f=hofZuletzt();if(f){$('bStart').textContent='Weiterspielen';$('standText').textContent='Landwirtschaft, '+MODI[f.m].name+', Tag '+f.tag+(profilId?' · '+profilName():'');return}$('bStart').textContent=known?'Weiterspielen':'Losbaggern';$('standText').textContent=known?MODI[modus].name+', '+WELT[map]+(frei()?'':', '+eur(S.cash))+(profilId?' · '+profilName():''):'Neuer Spielstand in der Karriere'}
/* Landwirtschaft: gewählt wird hier, geladen erst bei Los */
const HOFTEXT={karriere:'Klein anfangen, Kohle verdienen, wachsen. Die Kasse ist dieselbe wie beim Baggern',frei:'Alle Felder gehören dir, alles ist umsonst und der Tank wird nie leer',hart:'Eigene Kasse, wenig Startgeld, nur ein Feld. Alles ist teurer und die Ernte bringt weniger'};let wahlH='karriere';new Image().src='farming/hof.jpg';
function hofMalen(){$('hofModi').innerHTML=Object.keys(HOFTEXT).map(m=>`<button data-m="${m}" aria-pressed="${m===wahlH}"><b>${MODI[m].name}</b><small>${HOFTEXT[m]}</small></button>`).join('');$('hofLos').textContent='Los: Rotbachtal'}
function zumHof(netz){wr('dreckspatz-hofmodus',wahlH);if(!netz)try{sessionStorage.setItem('dreckspatz-los','1')}catch(e){}if(HV.los)return;hvWechsel(true);HV.los=.001;$('laedt').textContent='Hof wird gebaut …';document.body.classList.add('zumHof');setTimeout(()=>{hvMitnehmen();location.href='farming.html'+(netz?'#netz':'')},1100);setTimeout(()=>{HV.los=0;document.body.classList.remove('zumHof')},9000)}
$('hofModi').onclick=e=>{const b=e.target.closest('[data-m]');if(b){wahlH=b.dataset.m;hofMalen()}};$('hofLos').onclick=()=>zumHof();$('hofNetz').onclick=()=>zumHof(true);
/* Auch hier lädt erst Los. Bis dahin kommt alles über den gewählten Modus aus dessen Spielstand */
let wahlS=S;const wahlAuf=i=>wahlM!=='hart'||i>=GROSSW||i<=(wahlS.frei|0);
function spielMalen(){$('modi').innerHTML=Object.keys(MODI).map(m=>`<button data-m="${m}" aria-pressed="${m===wahlM}"><b>${MODI[m].name}</b><small>${MODI[m].text}</small></button>`).join('');
  $('wKarten').innerHTML=WELT.map((w,i)=>!w?'':`<button class="wk w${i}" data-w="${i}" aria-pressed="${i===wahlW}" ${wahlAuf(i)?'':'disabled'}><b>${w}</b><small>${!wahlAuf(i)?'Erst '+WELT[REIHE[REIHE.indexOf(i)-1]]+' schaffen':WTEXT[i]}</small>${((i?wahlS[WKEY[i]]:wahlS)||{}).fertig?'<i>Geschafft</i>':''}</button>`).join('');
  $('bLos').textContent=(known?'Weiter: ':'Los: ')+WELT[wahlW]}
/* Anderer Modus heisst anderer Spielstand */
function ladeModus(m){if(m===modus)return;if(playing){flushClods();save()}ladeStand(m);wr('dreckspatz-modus',modus);genesis();restore();V.forEach((v,i)=>nimm(i,S.wahl[i]));firmaAn();bestAir=flips=0;dress();hud(true);cheatsMalen();ctl()}
$('modi').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;wahlM=b.dataset.m;wahlS=wahlM===modus?S:rd(sKey(wahlM))||{};wahlW=wahlM===modus?map:WELT[wahlS.map]&&wahlAuf(wahlS.map)?wahlS.map:0;spielMalen()};
$('wKarten').onclick=e=>{const b=e.target.closest('[data-w]');if(!b||b.disabled)return;wahlW=+b.dataset.w;spielMalen()};
$('bLos').onclick=()=>{if(wahlM===modus&&wahlW===map)return begin();ladeDann(()=>{ladeModus(wahlM);loadMap(wahlW);begin()})};$('bStart').onclick=()=>{const f=hofZuletzt();if(!f)return begin();wahlH=f.m;zumHof()};
$('start').addEventListener('click',e=>{const b=e.target.closest('[data-zu]');if(!b)return;if(b.dataset.zu==='spiel'){wahlM=modus;wahlW=map;wahlS=S}if(b.dataset.zu==='hof'){const m=rd('dreckspatz-hofmodus');wahlH=Object.hasOwn(HOFTEXT,m)?m:'karriere'}zeigSeite(b.dataset.zu)});
/* Dieselben Bausteine (Grafik, Mehrspieler) gibt es im Pausenmenue. Der Mehrspielerteil wird dafuer umgehaengt */
function menueAuf(){fiEnt=null;firmaMalen();weltListe();cheatsMalen();grafikMalen();$('netzMenue').append($('netzBox'));netzMalen();$('bReset').disabled=$('bAlles').disabled=NET.gast;$('modusName').textContent=MODI[modus].name}
$('bHaupt').onclick=()=>{if(NET.an){if(NET.gast)return netzEnde('');netzEnde('')}flushClods();save();playing=false;if(cab)kabineUm();panel(null);pinselUm(false);document.body.classList.remove('play');$('start').hidden=false;known=true;$('netzStart').append($('netzBox'));zeigSeite('haupt')};
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{for(const q of document.querySelectorAll('[data-tab]'))q.setAttribute('aria-pressed',q===b);for(const d of document.querySelectorAll('[data-blatt]'))d.hidden=d.dataset.blatt!==b.dataset.tab;fiEnt=null;if(b.dataset.tab==='firma')firmaMalen()};
/* Hilfe zum Aufklappen statt einer langen Textwand */
for(const r of document.querySelectorAll('[data-blatt=hilfe] .row')){const d=document.createElement('details'),s=document.createElement('summary');s.textContent=r.querySelector('b').textContent;d.append(s,r.querySelector('small'));r.replaceWith(d)}
$('bLeute').onclick=()=>{panel('menu');document.querySelector('[data-tab=netz]').click()};
/* ---------- Neuigkeiten: einzige Quelle ist CHANGELOG.md, neueste Version oben ----------
   Fürs Menü kommen nur die ersten 8 KB (Range), gelesen bis zur zweiten Version, einmal pro Sitzung. Die ganze Liste lädt erst „Alle Änderungen“.
   Ohne Netz, über file:// oder bei Unsinn bleibt die Box einfach weg. Gesehene Version steht in dreckspatz-neu */
const NEU_QUELLE=new URL('../CHANGELOG.md',document.currentScript.src).href;let neuKopfP=null,neuAllesP=null;
function neuHol(ganz){if(location.protocol==='file:')return Promise.reject(Error('file'));const ab=new AbortController(),t=setTimeout(()=>ab.abort(),6000);
  return fetch(NEU_QUELLE,{cache:'no-cache',signal:ab.signal,headers:ganz?{}:{Range:'bytes=0-8191'}}).then(async r=>{if(!r.ok)throw Error('HTTP '+r.status);if(ganz||!r.body)return r.text();
    const les=r.body.getReader(),dec=new TextDecoder();let s='';for(;;){const {done,value}=await les.read();if(done)break;s+=dec.decode(value,{stream:true});if(/\n## [^]*\n## /.test(s)||s.length>16000){les.cancel().catch(()=>{});break}}return s}).finally(()=>clearTimeout(t))}
/* Abschnitte: „## 1.3.1 Name (Datum)“, darunter Absätze und Listen */
function neuTeile(s){if(typeof s!=='string')throw Error('Kein Text');s=s.replace(/^\uFEFF/,'');if(!s.startsWith('# '))throw Error('Kein Changelog');return s.replace(/\r/g,'').split(/\n(?=## )/).slice(1).map(b=>{const z=b.split('\n'),k=z[0].slice(3).trim(),m=k.match(/^(\d+(?:\.\d+)+)\s*(.*?)\s*(?:\(([^)]*)\))?$/);return {k,v:m?m[1]:'',name:m?m[2]:k,datum:m&&m[3]||'',z:z.slice(1)}})}
const neuInline=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code>$1</code>');
function neuHtml(z){let h='',li=false;for(const r of z){const t=r.trim();if(!t)continue;const p=t.startsWith('- ');if(p!==li){h+=p?'<ul>':'</ul>';li=p}h+=p?'<li>'+neuInline(t.slice(2))+'</li>':'<p>'+neuInline(t)+'</p>'}return h+(li?'</ul>':'')}
/* Highlights: die fett geschriebenen Stichworte der neuesten Version, sonst die ersten Punkte gekürzt */
function neuPunkte(a){const l=a.z.filter(r=>r.startsWith('- ')).map(r=>r.slice(2).trim()),f=l.map(r=>(r.match(/^\*\*(.+?):?\*\*/)||[])[1]).filter(Boolean).map(t=>t.replace(/:$/,''));
  return (f.length>=2?f:l.map(r=>r.replace(/\*\*/g,'').replace(/^(.{70}).+$/,'$1 …'))).slice(0,4)}
function neuMalen(){if(neuKopfP)return;neuKopfP=neuHol(false).then(s=>{const a=neuTeile(s).find(t=>t.v);if(!a)throw Error('Keine Version');const p=neuPunkte(a);if(!p.length)throw Error('Leer');
  const neu=rd('dreckspatz-neu')!==a.v;$('neuKopf').innerHTML=(neu?'<i>Neu</i> ':'')+'<b>'+neuInline(a.v+(a.name?' '+a.name:''))+'</b>'+(a.datum?' <small>'+neuInline(a.datum)+'</small>':'');
  $('neuListe').innerHTML=p.map(t=>'<li>'+neuInline(t)+'</li>').join('');$('neu').hidden=false;if(neu)wr('dreckspatz-neu',a.v)}).catch(e=>{if(e.message!=='file')console.info('Neuigkeiten gerade nicht da:',e.message)})}
function neuAllesMalen(){const d=$('neuAlles');if(neuAllesP)return;d.innerHTML='<p class="klein">Lädt …</p>';
  neuAllesP=neuHol(true).then(s=>{const t=neuTeile(s);if(!t.length)throw Error('Leer');d.innerHTML=t.map((a,i)=>`<details${i?'':' open'}><summary><b>${neuInline(a.v?a.v+(a.name?' '+a.name:''):a.k)}</b>${a.datum?' <small>'+neuInline(a.datum)+'</small>':''}</summary>${neuHtml(a.z)}</details>`).join('')})
  .catch(e=>{neuAllesP=null;d.innerHTML=location.protocol==='file:'?'<p class="klein">Direkt aus dem Ordner geöffnet kann der Browser die Liste nicht lesen. Online steht sie in <a href="https://github.com/tym0o/Drecksloch/blob/main/CHANGELOG.md" target="_blank" rel="noopener">CHANGELOG.md</a>.</p>':'<p class="klein">Gerade nicht erreichbar. Mit Internet klappt’s.</p>'})}
/* ---------- Erste Schritte: nur beim allerersten Start, haken sich von allein ab ----------
   Nichts wird gespeichert: Wer schon einen Spielstand hat, sieht sie nicht mehr. Unter Hilfe holt man sie zurück */
const LERN=[{t:()=>isTouch?'Fahren: linker Hebel':'Fahren: W A S D',ok:l=>V.some((v,i)=>Math.hypot(v.x-l.p[i][0],v.z-l.p[i][1])>4)},
  {t:()=>isTouch?'Graben: im Bagger der rechte Hebel':'Graben: im Bagger Maus auf den Boden und halten',ok:()=>ex.load>.1},
  {t:()=>isTouch?'Hilfe: ≡ oben rechts':'Hilfe: Esc oder ≡ oben rechts',ok:l=>l.menu}];
let lern=null;
function lernStart(){clearInterval(lern?.iv);lern={p:V.map(v=>[v.x,v.z]),ok:LERN.map(()=>false),menu:false,iv:setInterval(lernTick,400)};$('lern').classList.remove('fertig');lernMalen()}
function lernMalen(){if(!lern)return;$('lernL').innerHTML=LERN.map((s,i)=>`<li class="${lern.ok[i]?'ok':''}">${kappen(s.t())}</li>`).join('');$('lern').hidden=false}
function lernAus(){if(!lern)return;clearInterval(lern.iv);lern=null;$('lern').hidden=true}
function lernTick(){if(!lern)return;if(!playing)return lernAus();if(!$('menu').hidden)lern.menu=true;let neu=false;LERN.forEach((s,i)=>{if(!lern.ok[i]&&s.ok(lern)){lern.ok[i]=true;neu=true}});if(!neu)return;lernMalen();
  if(lern.ok.every(Boolean)){clearInterval(lern.iv);$('lern').classList.add('fertig');setTimeout(()=>{if(lern&&lern.ok.every(Boolean))lernAus()},4000)}}
$('lernZu').onclick=e=>{e.stopPropagation();lernAus()};$('lernNochmal').onclick=()=>{panel(null);lernStart();lern.menu=true};
/* Hilfe im Hauptmenü: dieselben Themen wie im Pausenmenü */
function hilfeStartMalen(){const h=$('hilfeStart');if(!h.children.length)h.append(...[...document.querySelectorAll('[data-blatt=hilfe] details')].map(d=>d.cloneNode(true)))}
/* Vom Hof mit „Zurück“ im Browser wiedergekommen: Menü wieder normal */
addEventListener('pageshow',e=>{if(e.persisted){HV.los=0;document.body.classList.remove('zumHof')}});
