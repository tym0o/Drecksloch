const $ = id => document.getElementById(id);
const KEYS = [['Maus','Arm zielen'],['Linke Taste halten','Graben. Löffel voll? Nochmal drücken: auskippen'],['Leertaste','Jederzeit auskippen'],['W A S D','Fahren'],['Rechte Taste ziehen','Kamera drehen, Mausrad zoomt'],['1 bis 6','Maschine wechseln'],['C','Kabinensicht'],['F','Seilwinde'],['R','Maschine befreien']];
const KEYSP = [['Pfeiltasten','Ketten fahren'],['A / D','Oberwagen schwenken'],['W / S','Stiel raus, Stiel ran'],['I / K','Ausleger runter, hoch'],['J / L','Löffel eindrehen, auskippen (auch linke und rechte Maustaste)'],['Q / E','Kamera drehen'],['1 bis 6','Maschine wechseln'],['C','Kabinensicht'],['F','Seilwinde'],['R','Maschine befreien']];
const KEYST = [['Finger halten','Graben. Löffel voll? Nochmal drücken: auskippen'],['Joystick','Fahren'],['Zwei Finger','Kamera drehen und zoomen']];
const isTouch = matchMedia('(pointer:coarse)').matches;
if (isTouch) document.body.classList.add('touch');
const showKeys = () => { for (const id of ['keys','keys2']) $(id).innerHTML = (isTouch?KEYST:[...(S.pro?KEYSP:KEYS),...(frei()?[['B','Pinsel an und aus'],['T','Maschine zur Maus stellen'],['Shift / X','Hoch und runter, wenn Fliegen an ist']]:[]),['U','Aussteigen und einsteigen'],['P  . ,','Trasse: Pflock setzen, höher, tiefer'],['N / H / V','Motor, Handbremse, Licht'],['Enter','Chat im Mehrspieler']]).map(k=>`<dt>${k[0]}</dt><dd>${k[1]}</dd>`).join('') };
$('keys2').style.cssText='display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0 0 14px;font-size:15px';

if (!window.THREE) { $('bStart').textContent='3D-Teil lädt nicht. Seite neu laden'; throw new Error('three fehlt'); }

const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
