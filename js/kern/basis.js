const $ = id => document.getElementById(id);
/* Schriften aus css/schrift für alles, was auf Leinwände gemalt wird. Schilder entstehen oft, bevor die Schrift da ist: schriftNach(f) malt sie dann noch einmal */
const TITEL='"Drecksloch Titel",Impact,sans-serif',SCHRIFT='"Drecksloch Text","Segoe UI",sans-serif';let schriftListe=[];
const schriftNach=f=>{if(schriftListe)schriftListe.push(f)},schriftDa=()=>{const l=schriftListe||[];schriftListe=null;for(const f of l)try{f()}catch(e){console.warn('Schrift',e)}};
if(document.fonts)Promise.all([document.fonts.load('900 88px '+TITEL),document.fonts.load('700 30px '+SCHRIFT)]).then(schriftDa,schriftDa);else schriftListe=null;
const KEYN = [['F','Ein- und aussteigen, Gebäude öffnen, Tankwagen rufen, mit der Winde rausziehen'],['E','Das Besondere der Maschine: Löffel wechseln, Stützen, Schaufelrad an, Tor setzen, Seilwinde'],['Q halten','Aktionsrad mit allem anderen'],['C','Kabinensicht'],['M','Karte klein, groß, aus'],['R','Maschine befreien']];
const KEYS = [['Maus','Arm zielen'],['Linke Taste halten','Graben. Löffel voll? Nochmal drücken: auskippen'],['Leertaste','Jederzeit auskippen'],['W A S D','Fahren'],['Rechte Taste ziehen','Kamera drehen, Mausrad zoomt'],...KEYN];
const KEYSP = [['Shift + W A S D','Ketten fahren und lenken'],['A / D','Oberwagen schwenken'],['W / S','Stiel raus, Stiel ran'],['Pfeil hoch / runter','Ausleger runter, hoch (wie am Hebel: drücken senkt, ziehen hebt)'],['Pfeil links / rechts','Löffel eindrehen, auskippen (auch linke und rechte Maustaste)'],['Shift + Pfeile','Planierlöffel neigen und drehen'],['Bild auf / ab','Kamera drehen'],...KEYN];
const KEYST = [['Finger halten','Graben. Der Löffel zieht langsam ab, Finger zum Bagger ziehen macht es schneller. Voll? Nochmal drücken: auskippen'],['Stein antippen','Aufheben. Über dem roten Brecher wieder loslassen'],['Joystick','Fahren. Beim Bagger schaltest du daneben zwischen Fahren und Schwenken um, der rechte bewegt Ausleger und Löffel'],['Zwei Finger','Kamera drehen und zoomen'],['Drei Punkte','Alles andere: Licht, Kabine, Karte, Dynamit, Pumpe, Pflöcke, Kran und mehr'],['Drei Punkte, Graben: nur Hebel','Arm und Schaufel bewegst du dann nur mit den zwei Hebeln, ein Finger dreht die Kamera']];
/* iPads geben sich als Mac aus, mit Trackpad sogar mit feinem Zeiger. Der echte Mac hat keinen Touchscreen */
const isTouch = matchMedia('(pointer:coarse)').matches || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
const istTablet = isTouch && Math.min(screen.width, screen.height) >= 700;
if (isTouch) document.body.classList.add('touch');if (istTablet) document.body.classList.add('tablet');
if (isTouch) for (const t of ['gesturestart','gesturechange','dblclick']) document.addEventListener(t, e => e.preventDefault(), {passive:false}); // Safari soll nicht zoomen
/* Handy: Vollbild an. Gedreht wird nichts von allein, das macht jeder selbst (2.0.2 bis 2.1.3 tat es quer.js mit einem Rahmen, das gab Ränder) */
async function querHalten(){if(!isTouch)return;try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen?.({navigationUI:'hide'})}catch(e){}}
/* Wie hoch ist das Bild wirklich? Als App auf dem iPad meldet Safari die Höhe ohne die Statusleiste, unten bleibt dann ein Streifen frei. Es zählt das Größte aus Bildschirm, Fenster und 100lvh (auch wenn die App nur ein Fenster hat) */
const hProbe=document.createElement('div');hProbe.style.cssText='position:fixed;top:0;left:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';document.body.append(hProbe);
/* Als App ist die Seite um den Streifen höher als das Fenster. Holt der Browser einen Knopf oder ein Textfeld in den Blick, rollt er die ganze Seite hoch und unten klafft ein Balken. Darum immer zurück nach oben, außer es wird gerade getippt */
const hochRollen=()=>{const a=document.activeElement,e=document.scrollingElement||document.documentElement;if(a&&/INPUT|TEXTAREA/.test(a.tagName)&&!/checkbox|range|button/.test(a.type))return;if(scrollX||scrollY)scrollTo(0,0);if(e.scrollTop)e.scrollTop=0;if(document.body.scrollTop)document.body.scrollTop=0};addEventListener('scroll',hochRollen,{passive:true});addEventListener('focusout',()=>setTimeout(hochRollen,60));
function bildHoehe(){const a=innerHeight;if(navigator.standalone!==true)return a;const w=innerWidth,s=screen,voll=Math.abs(w-s.width)<3?s.height:Math.abs(w-s.height)<3?s.width:0;return Math.max(a,...[voll,outerHeight,hProbe.offsetHeight].filter(q=>q-a<130))}
/* Nach der Bildschirmtastatur lässt Safari die Seite manchmal verschoben stehen */
if(isTouch)setInterval(()=>{const a=document.activeElement;if((scrollX||scrollY)&&!(a&&/INPUT|TEXTAREA/.test(a.tagName)))scrollTo(0,0)},700);
const showKeys = () => { for (const id of ['keys','keys2']) $(id).innerHTML = (isTouch?KEYST:[...(S.pro?KEYSP:KEYS),...(frei()?[['B','Pinsel an und aus'],['T','Am Tankwagen tanken, in der Sandbox sonst: Maschine zur Maus stellen'],['Shift / X','Hoch und runter, wenn Fliegen an ist']]:[]),['Y / X','Planierlöffel neigen, mit Shift drehen'],['Punkt / Komma','Sollhöhe oder Pflock höher und tiefer'],['Enter','Chat im Mehrspieler']]).map(k=>`<dt>${k[0]}</dt><dd>${k[1]}</dd>`).join('') };
$('keys2').style.cssText='display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0 0 14px;font-size:15px';

if (!window.THREE) { $('bStart').textContent='3D-Teil lädt nicht. Seite neu laden'; throw new Error('three fehlt'); }

const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
/* noise() fragt dieselben Gitterpunkte immer wieder ab. Der Merkzettel spart den Sinus und liefert genau dieselben Zahlen: Daran hängt gespeichertes Gelände */
const HG_N=16384,hgX=new Int32Array(HG_N).fill(-2147483648),hgY=new Int32Array(HG_N),hgW=new Float64Array(HG_N);
const hashG=(i,j)=>{const p=(Math.imul(i,73)^Math.imul(j,8971))&HG_N-1;if(hgX[p]===i&&hgY[p]===j)return hgW[p];hgX[p]=i;hgY[p]=j;return hgW[p]=hash(i,j)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hashG(i,j),b=hashG(i,j+1),p=a+(hashG(i+1,j)-a)*u;return p+(b+(hashG(i+1,j+1)-b)*u-p)*v};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SM=[];let smIch=null; // Sondermaschinen (kran.js, schaufelrad.js) und auf welcher man gerade sitzt
const PARK=[]; // zusätzliche Maschinen, die gerade abgestellt sind (fuhrpark.js)
/* Per Zurück-Taste wieder da: „wird gebaut“ muss weg */
addEventListener('pageshow',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.remove('laedt','wechsel')))); // erst wenn das erste Bild wirklich da ist
/* Offline: Mehrspieler, Chat und Cloud brauchen Internet. Ohne Netz sind die Knöpfe gedimmt, ein Tipp sagt warum, nichts lädt ins Leere.
   Gilt auch auf der Hofseite (farming.html lädt basis.js mit) */
const OFFLINE_ZU='[data-zu="netz"],[data-zu="chat"],[data-tab="netz"],#hofNetz,#nHost,#btFreunde,#nJoin,#kcRein,#kcNeu,#kcHoch,#kcRunter,#gcZeile button,#kTipp button:first-child,#bIdee,#ideeZeile button,#bNews,#newsZeile button';
const offlineMalen=()=>document.documentElement.classList.toggle('offline',!navigator.onLine);
addEventListener('online',offlineMalen);addEventListener('offline',offlineMalen);offlineMalen();
document.addEventListener('click',e=>{if(navigator.onLine||!e.target.closest||!e.target.closest(OFFLINE_ZU))return;e.preventDefault();e.stopImmediatePropagation();
  const t='Du bist offline. Mehrspieler, Chat und Cloud gehen nur mit Internet, alles andere läuft weiter';if(typeof toast==='function')toast(t,3);else alert(t)},true);
/* Kaputte Stände: Hat ein Feld in o eine andere Art als im Standard d (Liste, Objekt, Zahl), kommt der Standard hin. Was dort null ist, bleibt, wie es ist */
function typHeil(o,d){for(const f in d){if(!(f in o)||d[f]===null)continue;const v=o[f],w=d[f];if(Array.isArray(w)?!Array.isArray(v):typeof w==='object'?!v||typeof v!=='object'||Array.isArray(v):typeof w==='number'&&(typeof v==='object'||!Number.isFinite(+v)))o[f]=w}return o}
