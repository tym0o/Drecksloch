const $ = id => document.getElementById(id);
const KEYN = [['1 bis 7','Maschine wechseln (Sandbox und Mehrspieler)'],['Tab','In die Maschine daneben umsteigen'],['P','Pflock setzen'],['9','Dynamit'],['0','Karte: klein, groß, aus']];
const KEYS = [['Maus','Arm zielen'],['Linke Taste halten','Graben. Löffel voll? Nochmal drücken: auskippen'],['Leertaste','Jederzeit auskippen'],['W A S D','Fahren'],['Rechte Taste ziehen','Kamera drehen, Mausrad zoomt'],...KEYN,['C','Kabinensicht'],['F','Seilwinde'],['R','Maschine befreien']];
const KEYSP = [['Shift + W A S D','Ketten fahren und lenken'],['A / D','Oberwagen schwenken'],['W / S','Stiel raus, Stiel ran'],['Pfeil hoch / runter','Ausleger runter, hoch (wie am Hebel: drücken senkt, ziehen hebt)'],['Pfeil links / rechts','Löffel eindrehen, auskippen (auch linke und rechte Maustaste)'],['Shift + Pfeile','Planierlöffel neigen und drehen'],['Q / E','Kamera drehen'],...KEYN,['C','Kabinensicht'],['F','Seilwinde'],['R','Maschine befreien']];
const KEYST = [['Finger halten','Graben. Der Löffel zieht langsam ab, Finger zum Bagger ziehen macht es schneller. Voll? Nochmal drücken: auskippen'],['Stein antippen','Aufheben. Über dem roten Brecher wieder loslassen'],['Joystick','Fahren'],['Zwei Finger','Kamera drehen und zoomen'],['Drei Punkte, Zwei Hebel','Bagger mit zwei Joysticks: links schwenken und Stiel, rechts Ausleger und Löffel. Ein Finger dreht dann die Kamera, „Fahren“ legt den linken Hebel auf die Ketten']];
/* iPads geben sich als Mac aus, mit Trackpad sogar mit feinem Zeiger. Der echte Mac hat keinen Touchscreen */
const isTouch = matchMedia('(pointer:coarse)').matches || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
const istTablet = isTouch && Math.min(screen.width, screen.height) >= 700;
if (isTouch) document.body.classList.add('touch');if (istTablet) document.body.classList.add('tablet');
if (isTouch) for (const t of ['gesturestart','gesturechange','dblclick']) document.addEventListener(t, e => e.preventDefault(), {passive:false}); // Safari soll nicht zoomen
const showKeys = () => { for (const id of ['keys','keys2']) $(id).innerHTML = (isTouch?KEYST:[...(S.pro?KEYSP:KEYS),...(frei()?[['B','Pinsel an und aus'],['T','Maschine zur Maus stellen'],['Shift / X','Hoch und runter, wenn Fliegen an ist']]:[]),['U','Aussteigen und einsteigen'],['O','Bagger: Planierlöffel dran und ab'],['Y / X','Planierlöffel neigen, mit Shift drehen'],['Z','Bagger: Sollhöhe stecken, Punkt und Komma verstellen sie'],['8','Pumpe ins Wasser stellen oder einpacken'],['P  . ,','Trasse: Pflock setzen, höher, tiefer'],['N / H / V','Motor, Handbremse, Licht'],['Enter','Chat im Mehrspieler']]).map(k=>`<dt>${k[0]}</dt><dd>${k[1]}</dd>`).join('') };
$('keys2').style.cssText='display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0 0 14px;font-size:15px';

if (!window.THREE) { $('bStart').textContent='3D-Teil lädt nicht. Seite neu laden'; throw new Error('three fehlt'); }

const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SM=[];let smIch=null; // Sondermaschinen (kran.js, schaufelrad.js) und auf welcher man gerade sitzt
const PARK=[]; // zusätzliche Maschinen, die gerade abgestellt sind (fuhrpark.js)
