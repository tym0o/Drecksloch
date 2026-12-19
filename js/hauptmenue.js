/* ---------- Hauptmenue: links die Seiten, dahinter dreht sich die echte Welt ---------- */
const WTEXT=['Ein Erdwall und viel Platz zum Üben','Zwei Sümpfe, da braucht es Dämme','Treibsand und eine tiefe Schlucht','Lavaflüsse und eine Felswand','Schneewehen, glatter See und eine Lawine','Dichte Stämme und ein Bach','Felsstufen, ein Fluss und ein Dorf hoch oben','Riesig: Tal, Klamm, zwei Berge, Bergsee und Erz von Kohle bis Smaragd. Von Anfang an offen'];
let seite='haupt',wahlM=modus,wahlW=map;
const zeigSeite=s=>{seite=s;for(const d of document.querySelectorAll('#start [data-s]'))d.hidden=d.dataset.s!==s;if(s==='grafik')grafikMalen();if(s==='spiel')spielMalen();if(s==='netz')netzMalen();if(s==='haupt')hauptMalen();$('start').scrollTop=0};
function hauptMalen(){$('bStart').textContent=known?'Weiterspielen':'Losbaggern';$('standText').textContent=known?MODI[modus].name+', '+WELT[map]+(frei()?'':', '+eur(S.cash)):'Neuer Spielstand in der Karriere'}
function spielMalen(){$('modi').innerHTML=Object.keys(MODI).map(m=>`<button data-m="${m}" aria-pressed="${m===wahlM}"><b>${MODI[m].name}</b><small>${MODI[m].text}</small></button>`).join('');
  $('wKarten').innerHTML=WELT.map((w,i)=>`<button class="wk w${i}" data-w="${i}" aria-pressed="${i===wahlW}" ${offen(i)?'':'disabled'}><b>${w}</b><small>${!offen(i)?'Erst '+WELT[i-1]+' schaffen':WTEXT[i]}</small>${weltOf(i).fertig?'<i>Geschafft</i>':''}</button>`).join('');
  $('bLos').textContent=(known?'Weiter: ':'Los: ')+WELT[wahlW]}
/* Anderer Modus heisst anderer Spielstand */
function ladeModus(m){if(m===modus)return;if(playing){flushClods();save()}const alt=modus;modus=m;const passt=(rd(sKey())?.map===GROSSW)===GROSS;if(!passt){wr('dreckspatz-modus',m);return neuLaden('spiel')}modus=alt;ladeStand(m);wr('dreckspatz-modus',modus);genesis();restore();V.forEach((v,i)=>nimm(i,S.wahl[i]));bestAir=flips=0;dress();hud(true);cheatsMalen();ctl()}
$('modi').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;wahlM=b.dataset.m;ladeModus(wahlM);wahlW=map;spielMalen()};
$('wKarten').onclick=e=>{const b=e.target.closest('[data-w]');if(!b||b.disabled)return;wahlW=+b.dataset.w;loadMap(wahlW);spielMalen()};
$('bStart').onclick=$('bLos').onclick=()=>begin();
$('start').addEventListener('click',e=>{const b=e.target.closest('[data-zu]');if(!b)return;if(b.dataset.zu==='spiel'){wahlM=modus;wahlW=map}zeigSeite(b.dataset.zu)});
/* Dieselben Bausteine (Grafik, Mehrspieler) gibt es im Pausenmenue. Der Mehrspielerteil wird dafuer umgehaengt */
function menueAuf(){weltListe();cheatsMalen();grafikMalen();$('netzMenue').append($('netzBox'));netzMalen();$('bReset').disabled=NET.gast;$('modusName').textContent=MODI[modus].name}
$('bHaupt').onclick=()=>{if(NET.an){if(NET.gast)return netzEnde('');netzEnde('')}flushClods();save();playing=false;if(cab)kabineUm();panel(null);pinselUm(false);document.body.classList.remove('play');$('start').hidden=false;known=true;$('netzStart').append($('netzBox'));zeigSeite('haupt')};
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{for(const q of document.querySelectorAll('[data-tab]'))q.setAttribute('aria-pressed',q===b);for(const d of document.querySelectorAll('[data-blatt]'))d.hidden=d.dataset.blatt!==b.dataset.tab};
$('bLeute').onclick=()=>{panel('menu');document.querySelector('[data-tab=netz]').click()};
