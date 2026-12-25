/* ---------- Tutorial ----------
   Kapitel zum Aussuchen (LERN), immer nur ein Schritt auf einmal. Ein Schritt ist geschafft, wenn ok(a) stimmt; a ist der Stand vom Anfang des Schritts (lernFoto). Ohne ok gibt es einen Knopf „Verstanden“.
   Es verändert nichts am Spielstand, gemerkt wird nur, welche Kapitel durch sind ('dreckspatz-lern'). Kapitel 1 startet beim allerersten Spiel von allein (begin in hud.js) */
const lernHin=i=>`Geh in ${['den Bagger','die Raupe','das Bike','den Kipper','die Walze','den Holzfäller','den Radlader'][i]}: `+(flott()?isTouch?'unten antippen':'Taste '+(i+1):isTouch?'aussteigen, hinlaufen und einsteigen':'mit F aussteigen, hinlaufen und wieder F'),
  lernIn=i=>()=>cur===i&&!fuss.an,lernBlatt=(b,t)=>()=>isTouch?`${t}: die drei Punkte antippen, dann „${b}“`:`${t}: Q halten, Maus auf „${b}“, loslassen`,pfZahl=()=>(W.trassen||[]).reduce((n,t)=>n+(t.auto?0:t.p.length),0);
const LERN=[
 {id:'start',name:'Erste Schritte',text:'Fahren, graben, auskippen',l:[
  {t:()=>lernHin(0),ok:lernIn(0)},
  {t:()=>isTouch?'Fahr ein Stück: der linke Hebel':'Fahr ein Stück: W A S D',ok:a=>V.some((v,i)=>Math.hypot(v.x-a.p[i][0],v.z-a.p[i][1])>4)},
  {t:()=>S.pro&&!isTouch?'Graben: Mit den Hebeln den Löffel in den Boden ziehen, bis er halb voll ist':isTouch?'Graben: Halt den Finger auf den Boden oder nimm die Hebel. Mach den Löffel halb voll':'Graben: Maus auf den Boden und halten, bis der Löffel halb voll ist',ok:()=>ex.load>cap()*.45},
  {t:()=>S.pro?'Schwenk zur Seite und kipp den Löffel aus':isTouch?'Tipp daneben auf den Boden, dann kippt er aus':'Maus daneben auf den Boden und Leertaste: auskippen',ok:a=>{a.max=Math.max(a.max||a.ex,ex.load);return a.max>.1&&ex.load<a.max*.4}},
  {t:()=>isTouch?'Mit ≡ oben rechts kommst du ins Menü: Shop, Aufträge, Hilfe. Schau mal rein':'Mit Esc kommst du ins Menü: Shop, Aufträge, Hilfe. Schau mal rein',ok:()=>!$('menu').hidden}]},
 {id:'kipper',name:'Laden und Geld',text:'Den Kipper vollmachen und die Fuhre verkaufen',l:[
  {t:()=>'Stell den Bagger neben den Kipper und lad ihm zwei Schaufeln auf. Schneller geht es unterm Schottersilo am Bauhof',ok:a=>kp.load>a.kp+1.5},
  {t:()=>lernHin(3),ok:lernIn(3)},
  {t:()=>'Fahr los. Wer Schotter oder Teer unter den Rädern hat, ist schneller',ok:a=>Math.hypot(kp.x-a.p[3][0],kp.z-a.p[3][1])>12},
  {t:()=>isTouch?'Halt „Abkippen“ gedrückt. Beim Fahren wird daraus eine gleichmäßige Schicht':'Leertaste halten: abkippen. Beim Fahren wird daraus eine gleichmäßige Schicht',ok:a=>{a.max=Math.max(a.max||a.kp,kp.load);return a.max>.3&&kp.load<a.max*.5}},
  {t:()=>'Geld gibt es für volle Laster, für Erz am Erzankauf, für Holz und für Aufträge. Ausgeben kannst du es im Menü beim Händler'}]},
 {id:'strasse',name:'Straße bauen',text:'Pflöcke setzen, der Rest geht von allein',l:[
  {t:lernBlatt('Straße bauen“ und „Pflock setzen','Setz einen Pflock'),d:()=>'Setz einen Pflock: Taste P',ok:a=>pfZahl()>a.pf},
  {t:()=>'Fahr ungefähr zehn Meter weiter und setz noch einen. Das grüne Gitter ist deine Straße',ok:a=>pfZahl()>a.pf},
  {t:()=>'Blaue Linien am Boden: Da fehlt was. Rote: Da muss was weg. Die Raupe hält sich beim Ebnen von allein ans Gitter, die Walze macht fest'},
  {t:()=>spHat('teer')?lernBlatt('Teermaschine','Keine Lust auf Handarbeit? Ruf die Teermaschine')():'Keine Lust auf Handarbeit? Beim Händler unter „Helfer“ gibt es die Teermaschine. Hast du eine, ruf sie hier',ok:()=>teOk(W.teer)},
  {t:()=>'Sie ebnet, walzt und teert die ganze Strecke. Auf Teer fährst du 50 % schneller'}]},
 {id:'fuss',name:'Zu Fuß',text:'Aussteigen und Werkzeug benutzen',l:[
  {t:()=>isTouch?'Halt an und steig aus':'Halt an und steig aus: Taste F',ok:()=>fuss.an},
  {t:lernBlatt('Presslufthammer','Hol dir Werkzeug'),ok:()=>WKZ.nr===2},
  {t:()=>isTouch?'Der große Knopf schaltet ihn an':'Taste E schaltet ihn an',ok:()=>WKZ.an},
  {t:()=>'Damit zerlegst du Steine, Felsen und Teer. Die Motorsäge fällt Bäume, der Pinsel malt Linien auf die Straße'},
  {t:()=>isTouch?'Lauf zu einer Maschine und steig ein':'Lauf zu einer Maschine und steig mit F ein',ok:()=>!fuss.an||fuss.auf}]},
 {id:'platz',name:'Der Bauhof',text:'Hofplan, Händler und eine Banane',l:[
  {t:lernBlatt('Hofplan','Werkstatt links, Händler rechts, Büro und Currywurst hinten. Mach den Hofplan auf'),ok:()=>!$('hofplan').hidden},
  {t:()=>'Der Händler hat jedes Fahrzeug, vom Quad bis zur Abrissbirne. Schau rein: Kreis vor dem Laden oder Menü',ok:()=>!$('laden').hidden},
  {t:()=>'Gekauftes rollt auf den Abholplatz neben dem Laden, der Pfeil zeigt hin. Ist dir ein Weg zu weit: Im Menü stehen alle deine Maschinen, antippen, und der Bauwagen bringt dich hin'},
  {t:()=>isTouch?'Steig aus und lauf zu einem vom Bauhof. „Ausrauben“ taucht von allein auf':'Steig aus und lauf zu einem vom Bauhof. Mit E raubst du ihn aus',ok:()=>raubHand>0},
  {t:()=>'Eine Currywurst macht dich schneller. Von der zweiten lass lieber die Finger'}]},
 {id:'auftrag',name:'Aufträge',text:'Womit du richtig Kohle machst',geht:()=>!frei(),nein:'Gibt es nur in Karriere und Knallhart',l:[
  {t:()=>'Öffne das Menü und dort „Aufträge“',ok:()=>!$('menu').hidden&&!$('aufListe').hidden},
  {t:()=>'Nimm einen an. Der Auftrag des Tages zahlt doppelt, am Schwarzen Brett hängt immer etwas Neues',ok:()=>!!W.jetzt},
  {t:()=>'Oben links steht jetzt, wie weit du bist. Der Lichtstrahl zeigt den Ort, falls es einen gibt'},
  {t:()=>'Drei Sterne gibt es für sauber und schnell. Sterne bringen Ruf, und Ruf schaltet die dicken Aufträge frei'}]},
 {id:'extra',name:'Karte, Wetter, Fotos',text:'Was sonst noch geht',l:[
  {t:lernBlatt('Karte','Schalt die Karte um'),d:()=>'Schalt die Karte um: Taste M',ok:a=>karte.art!==a.ka},
  {t:()=>'Alle paar Minuten schlägt das Wetter um. Regen wäscht die Maschinen, Nebel und Staub nehmen dir die Sicht. Abschalten geht in den Einstellungen'},
  {t:()=>'Steile Wände über drei Meter kommen irgendwann runter. Rieselt es, fahr weg oder schräg sie ab. Verschüttet? Gas geben'},
  {t:()=>'Irgendwo steht eine alte Ruine mit gelbem Schild. Reiß sie ab, womit du willst, dann gibt es die Prämie. Birne, Hammer und Zange vom Händler knacken auch Felsen'},
  {t:lernBlatt('Foto','Mach ein Foto'),d:()=>'Mach ein Foto: Taste O',ok:()=>FO.an},
  {t:()=>'Bilder kannst du speichern und teilen. Und auf dem Hof (Hauptmenü, Landwirtschaft) führen dich die Ziele oben links durch alles'}]},
 {id:'riese',name:'Das Riesenland',text:'Außenposten, Berge, Meer',geht:()=>map===9&&!NET.gast,nein:'Erst im Menü unter „Welt“ ins Riesenland fahren',l:[
  {t:()=>'Der Bauhof liegt in der Mitte, von hier gehen Wege in alle Richtungen. Schalt auf die große Karte',ok:()=>karte.art===2},
  {t:()=>'Sechs Außenposten warten: tanken, Schotter laden, Pause machen. Fahr zum ersten, dem Steinhof: geradeaus nach vorn über die rote Brücke',ok:()=>(W.posten||[]).length>0},
  {t:()=>'Wen du einmal gefunden hast, da kommst du sofort wieder hin: im Menü unter „Erz“ einfach antippen'},
  {t:()=>'Auf die zwei Berge führen Wege, aber Felsriegel sperren sie. Stell den Bagger davor und meißel sie weg, die dicken Brocken sprengst du mit Dynamit'},
  {t:()=>'Unten am Meer kauft auch der Hafen dein Erz. Viel Spaß, das Riesenland ist groß'}]},
 {id:'neu2',name:'Pass, Tuning, Spezialmaschinen',text:'Was es seit der 2.0 gibt',l:[
  {t:()=>'Alles, was du tust, bringt Punkte für den Baggerpass. Öffne das Menü und schau rein',ok:()=>!$('menu').hidden},
  {t:()=>'30 Stufen mit Sachen, die es sonst nirgends gibt, dazu jeden Tag drei Aufgaben. Belohnungen musst du abholen'},
  {t:()=>'Beim Händler baust du unter „Tuning“ Lampen, Auspuff und mehr an deine Maschinen, jede Maschine für sich'},
  {t:()=>'Neu beim Händler: Quad, Grader, Betonmischer, Tieflader, Teleskoplader und ein Bagger, der schwimmt. Der Tieflader nimmt andere Maschinen huckepack: danebenstellen und E'}]},
 {id:'abriss',name:'Abriss in Grauhausen',text:'Birne, Zange, Dynamit, Recyclinghof',geht:()=>map===10&&!NET.gast,nein:'Erst im Menü unter „Welt“ nach Grauhausen fahren',l:[
  {t:()=>'Die ganze graue Stadt darf weg und wird neu gebaut. Fahr mit irgendeiner Maschine gegen Omas Häuschen, es steht links hinter dem Tor',ok:()=>abProz(abVon('oma'))>.03},
  {t:()=>'Häuser fallen von allein, wenn unten zu viel fehlt. Mach es ganz platt: rammen, mit dem Bagger graben oder sprengen',ok:()=>abProz(abVon('oma'))>=.9||abWeit('spielplatz',1)},
  {t:()=>'Jetzt den Schutt aufladen, mit Bagger oder Radlader auf den Kipper',ok:()=>sbLast(kp)>1||sbLast(rl)>.6||recMenge()>0},
  {t:()=>'Bring ihn auf die Betonfläche vom Recyclinghof, gleich gegenüber. Beton, Ziegel, Holz und Stahl werden sortiert und bezahlt, Stahl am besten',ok:()=>recMenge()>.5},
  {t:()=>'Für dicke Wände gibt es Spezialisten: Langer Lulatsch, Dicke Berta, Brocki und den Abroller. Hol dir einen beim Händler unter „Abriss“ und steig ein',ok:()=>!!smIch&&SPEZ[0].some(m=>m.sm===smIch)},
  {t:()=>'Lulatsch, Brocki: Maus aufs Haus halten, E wechselt das Werkzeug. Berta: E, dann halten und loslassen. Abroller: E stellt den Container ab',d:()=>'Lulatsch, Brocki: Maus aufs Haus halten, E wechselt das Werkzeug. Berta: E, dann Maus halten und loslassen. Abroller: E stellt den Container ab'},
  {t:()=>'Hohe Häuser sprengst du: Dynamit (Aktionsrad oder Taste 9) unten auf einer Seite an die Wand, dann zünden. Das Haus kippt dahin, wo das Loch ist'},
  {t:()=>'Ist der Platz leer, geht es weiter wie bei jedem Bauprojekt: Boden machen, Material holen, neu bauen. Sieben Neubauten, und die Stadt wird bunt'}]},
 {id:'hausbau',name:'Eigenes Haus bauen',text:'Bauplatz, Baukran, Kelle',geht:()=>map===10&&!NET.gast,nein:'Erst im Menü unter „Welt“ nach Grauhausen fahren',l:[
  {t:()=>'Gleich hinter dem Tor sind sechs Plätze mit Flatterband abgesteckt. Stell dich ans blaue Schild und schau dir einen an'+(isTouch?'':': F'),ok:()=>!$('bauplatz').hidden||!!lernBau()},
  {t:()=>'Such dir ein Haus aus, dazu Farbe, Dach und Garten. Dann „Bauen“',ok:()=>!!lernBau()},
  {t:()=>'Erst das Fundament: Was rot leuchtet, muss mit dem Bagger raus',ok:()=>lernBau()&&pjSt(lernBau()).s>=BP_N},
  {t:()=>'Mit dem Kipper Beton vom Baustofflager holen und auf dem Platz abkippen',ok:()=>lernBau()&&pjSt(lernBau()).l>0},
  {t:()=>'Lauf zum gelben Baukran neben dem Platz und steig ein',ok:()=>smIch===bauKr},
  {t:()=>'Fahr den Haken über das Material, dann '+(isTouch?'„Ablassen“':'Leertaste')+' halten',ok:()=>!!bauKr.last},
  {t:()=>(isTouch?'„Drehen“':'E')+' dreht die Last, bis sie zum Umriss passt. Drüber fahren und ablassen. Je genauer, desto mehr Geld',ok:()=>lernBau()&&pjSt(lernBau()).b>.1},
  {t:()=>'So geht es weiter: Fuhre holen, aufbauen. Ziegel mauerst du zu Fuß: ans Haus stellen, '+(isTouch?'„Mauern“':'E')+', und immer dahin laufen, wo es leuchtet. Keine Lust? Am Schild übernimmt der Bautrupp'}]}];
const lernBau=()=>pjL.find(r=>r.d.frei&&bpLaeuft(r.d.p));
let lern=null;const lernDurch=()=>{const l=rd('dreckspatz-lern');return Array.isArray(l)?l:[]};
const lernFoto=()=>({p:V.map(v=>[v.x,v.z]),kp:kp.load,ex:ex.load,pf:pfZahl(),ka:karte.art});
function lernStart(id='start'){const k=LERN.find(k=>k.id===id);if(!k)return;lernAus();lern={k,i:0,a:lernFoto(),iv:setInterval(lernTick,300)};lernMalen()}
function lernAus(){if(!lern)return;clearInterval(lern.iv);lern=null;$('lern').hidden=true;$('goal').classList.remove('wartet')}
function lernMalen(){if(!lern)return;const {k,i}=lern,s=k.l[i],n=LERN[LERN.indexOf(k)+1],el=$('lern');el.hidden=false;el.classList.toggle('fertig',!s);$('goal').classList.toggle('wartet',!!s);/* erst lernen, dann das Ziel: nie zwei Aufgaben auf einmal */$('lernK').textContent=k.name;
  $('lernT').innerHTML=s?kappen(!isTouch&&s.d?s.d():s.t()):'Geschafft! Du hast es drauf.';$('lernB').innerHTML=s?`<span>Schritt ${i+1} von ${k.l.length}</span><button data-le="weiter" ${s.ok?'class="leise"':''}>${s.ok?'Überspringen':'Verstanden'}</button>`:`<button data-le="zu">Fertig</button>${n&&(!n.geht||n.geht())?`<button data-le="${n.id}">Weiter: ${n.name}</button>`:''}`}
function lernWeiter(){lern.i++;lern.a=lernFoto();if(!lern.k.l[lern.i]){clearInterval(lern.iv);const l=lernDurch();if(!l.includes(lern.k.id))wr('dreckspatz-lern',[...l,lern.k.id]);beep([523,659,784],.08);lernListe()}lernMalen()}
function lernTick(){if(!lern)return;if(!playing)return lernAus();const s=lern.k.l[lern.i];if(s&&s.ok&&s.ok(lern.a)){beep([660,880],.04);lernWeiter()}}
/* Die Liste steht unter Hilfe, im Pausenmenü und im Hauptmenü */
function lernListe(){const d=lernDurch();for(const b of document.querySelectorAll('.lernListe'))b.innerHTML=LERN.map(k=>{const g=!k.geht||k.geht();return`<div class="row"><span><b>${k.name}${d.includes(k.id)?' ✓':''}</b><small>${g?k.text:k.nein}</small></span><button data-le="${k.id}" ${g?'':'disabled'}>${d.includes(k.id)?'Nochmal':'Los'}</button></div>`}).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-le]');if(!b||b.disabled)return;const w=b.dataset.le;b.blur();if(w==='weiter')return lern&&lernWeiter();if(w==='zu')return lernAus();if(!playing){if($('bStart').disabled)return;begin()}else if(paused)panel(null);lernStart(w)});
$('lernZu').onclick=e=>{e.stopPropagation();lernAus()};document.querySelector('[data-tab=hilfe]').addEventListener('click',lernListe);document.querySelectorAll('[data-zu=steuer]').forEach(b=>b.addEventListener('click',lernListe));lernListe();
