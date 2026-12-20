/* ---------- Hauptmenue: links die Seiten, dahinter dreht sich die echte Welt ---------- */
const WTEXT=['Bach, Mühlteich, Windberg und eine echte Crossstrecke mit Bestzeiten','Drei Moorbänder, Torf und Bernstein, dazu Unwetter, die alles aufweichen','Treibsand, eine tiefe Schlucht, Tafelberge, Ölquellen und Sandstürme','','Passstraße zwischen zwei Gipfeln, Neuschnee und eine Lawine auf Abruf','Riesiger Wald mit Sägewerk, Fluss und Urwaldriesen','Kessel mit Stufen, Marmorberg, Sprengungen in Reihe und ein Dorf hoch oben','Tal, Klamm, zwei Berge, Bergsee und Erz von Kohle bis Smaragd. Von Anfang an offen','Ein Berg, der weg muss, Kohle in Stufen und ein Schaufelrad so groß wie ein Haus'];
let seite='haupt',wahlM=modus,wahlW=map;
const zeigSeite=s=>{seite=s;for(const d of document.querySelectorAll('#start [data-s]'))d.hidden=d.dataset.s!==s;if(s==='grafik')grafikMalen();if(s==='spiel')spielMalen();if(s==='netz')netzMalen();if(s==='haupt')hauptMalen();if(s==='konto')kontoMalen();if(s==='figur')$('figStart').append($('figKiste'));umkAuf(s==='figur');$('start').scrollTop=0};
function hauptMalen(){$('bStart').textContent=known?'Weiterspielen':'Losbaggern';$('standText').textContent=known?MODI[modus].name+', '+WELT[map]+(frei()?'':', '+eur(S.cash))+(profilId?' · '+profilName():''):'Neuer Spielstand in der Karriere'}
function spielMalen(){$('modi').innerHTML=Object.keys(MODI).map(m=>`<button data-m="${m}" aria-pressed="${m===wahlM}"><b>${MODI[m].name}</b><small>${MODI[m].text}</small></button>`).join('');
  $('wKarten').innerHTML=WELT.map((w,i)=>!w?'':`<button class="wk w${i}" data-w="${i}" aria-pressed="${i===wahlW}" ${offen(i)?'':'disabled'}><b>${w}</b><small>${!offen(i)?'Erst '+WELT[REIHE[REIHE.indexOf(i)-1]]+' schaffen':WTEXT[i]}</small>${weltOf(i).fertig?'<i>Geschafft</i>':''}</button>`).join('');
  $('bLos').textContent=(known?'Weiter: ':'Los: ')+WELT[wahlW]}
/* Anderer Modus heisst anderer Spielstand */
function ladeModus(m){if(m===modus)return;if(playing){flushClods();save()}ladeStand(m);wr('dreckspatz-modus',modus);genesis();restore();V.forEach((v,i)=>nimm(i,S.wahl[i]));firmaAn();bestAir=flips=0;dress();hud(true);cheatsMalen();ctl()}
$('modi').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;wahlM=b.dataset.m;if(wahlM!==modus)ladeDann(()=>{ladeModus(wahlM);wahlW=map;spielMalen()})};
$('wKarten').onclick=e=>{const b=e.target.closest('[data-w]');if(!b||b.disabled)return;wahlW=+b.dataset.w;if(wahlW!==map)ladeDann(()=>{loadMap(wahlW);spielMalen()})};
$('bStart').onclick=$('bLos').onclick=()=>begin();
$('start').addEventListener('click',e=>{const b=e.target.closest('[data-zu]');if(!b)return;if(b.dataset.zu==='spiel'){wahlM=modus;wahlW=map}zeigSeite(b.dataset.zu)});
/* Dieselben Bausteine (Grafik, Mehrspieler) gibt es im Pausenmenue. Der Mehrspielerteil wird dafuer umgehaengt */
function menueAuf(){fiEnt=null;firmaMalen();weltListe();cheatsMalen();grafikMalen();$('netzMenue').append($('netzBox'));netzMalen();$('bReset').disabled=$('bAlles').disabled=NET.gast;$('modusName').textContent=MODI[modus].name}
$('bHaupt').onclick=()=>{if(NET.an){if(NET.gast)return netzEnde('');netzEnde('')}flushClods();save();playing=false;if(cab)kabineUm();panel(null);pinselUm(false);document.body.classList.remove('play');$('start').hidden=false;known=true;$('netzStart').append($('netzBox'));zeigSeite('haupt')};
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{for(const q of document.querySelectorAll('[data-tab]'))q.setAttribute('aria-pressed',q===b);for(const d of document.querySelectorAll('[data-blatt]'))d.hidden=d.dataset.blatt!==b.dataset.tab;fiEnt=null;if(b.dataset.tab==='firma')firmaMalen()};
/* Hilfe zum Aufklappen statt einer langen Textwand */
for(const r of document.querySelectorAll('[data-blatt=hilfe] .row')){const d=document.createElement('details'),s=document.createElement('summary');s.textContent=r.querySelector('b').textContent;d.append(s,r.querySelector('small'));r.replaceWith(d)}
$('bLeute').onclick=()=>{panel('menu');document.querySelector('[data-tab=netz]').click()};
