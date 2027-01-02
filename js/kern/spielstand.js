/* ---------- Spielstand: S gilt fuer alles, W nur fuer die aktuelle Karte ----------
   Drei Modi, jeder mit eigenen Schluesseln. Die Karriere behaelt die alten, damit fruehere Spielstaende laden */
const MODI={karriere:{name:'Karriere',text:'Aufgaben schaffen, Kohle verdienen, in jede Welt, auf die du Bock hast'},frei:{name:'Sandbox',text:'Alles offen, alles umsonst, Cheats und Pinsel dabei'},hart:{name:'Knallhart',text:'Karriere, aber Welten musst du dir freischalten, du versinkst doppelt so schnell, alles ist teurer und Abschleppen kostet 500 €'}};
const KEY=['dreckspatz-1','dreckspatz-1-sumpf','dreckspatz-1-wueste','','dreckspatz-1-schnee','dreckspatz-1-wald','dreckspatz-1-steinbruch','dreckspatz-1-erztal','dreckspatz-1-tagebau','dreckspatz-1-riese','dreckspatz-1-stadt'];
const WKEY=['','sumpf','wueste','','schnee','wald','steinbruch','erztal','tagebau','riese','stadt'];
/* Profile: jeder Spieler auf diesem Gerät hat eigene Schlüssel. Das erste Profil (leer) behält die alten ohne Zusatz. Alles andere steht in konto.js */
let profilId='';try{profilId=(localStorage.getItem('dreckspatz-profil')||'').replace(/[^a-z0-9]/g,'')}catch(e){}
const pKey=(k,p=profilId)=>p?k.replace('dreckspatz-','dreckspatz@'+p+'-'):k;
const rd=k=>{try{return JSON.parse(localStorage.getItem(pKey(k))||'null')}catch(e){return null}};
const MODHUB_REV=3;
const modIds=o=>{const a=rd('dreckspatz-modhub')?.wahl?.[o];return Array.isArray(a)?[...new Set(a.filter(id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,40}$/.test(id)))].sort():[]};
const modHash=(a,rev=MODHUB_REV)=>{const s=[rev,...a].join('\0');let x=2166136261,y=2246822519;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);x=Math.imul(x^c,16777619);y=Math.imul(y^c,3266489917)}return(x>>>0).toString(16).padStart(8,'0')+(y>>>0).toString(16).padStart(8,'0')};
const sKeyNormal=o=>o==='karriere'?'dreckspatz-s':'dreckspatz-'+o+'-s',wKeyNormal=(m,o)=>o==='karriere'?KEY[m]:'dreckspatz-'+o+'-'+m;
const sKey=(o=modus)=>{const a=modIds(o);return a.length?'dreckspatz-mod-'+o+'-'+modHash(a)+'-s':sKeyNormal(o)};
const wKey=(m,o=modus)=>{const a=modIds(o);return a.length?'dreckspatz-mod-'+o+'-'+modHash(a)+'-'+m:wKeyNormal(m,o)};
const sKeyAlt=o=>{const a=modIds(o);return a.length?Array.from({length:MODHUB_REV-1},(_,i)=>'dreckspatz-mod-'+o+'-'+modHash(a,MODHUB_REV-1-i)+'-s'):[]},wKeyAlt=(m,o=modus)=>{const a=modIds(o);return a.length?Array.from({length:MODHUB_REV-1},(_,i)=>'dreckspatz-mod-'+o+'-'+modHash(a,MODHUB_REV-1-i)+'-'+m):[]};
const setz=(k,s)=>{try{localStorage.setItem(k,s);return true}catch(e){return false}};
const wr=(k,v)=>{const s=JSON.stringify(v),q=pKey(k);return setz(q,s)||aufraeumen()&&setz(q,s)};
/* Erst wenn der Speicher voll ist: Gelände löschen, das seit den großen Welten keiner mehr laden kann (Format v:3 außer Erztal, dazu der alte Vulkan) */
function aufraeumen(){let n=0;try{for(const k of Object.keys(localStorage))if(/^dreckspatz(@[a-z0-9]+)?-/.test(k)&&!/erztal$|-7$/.test(k)&&/"v":3,/.test(localStorage.getItem(k).slice(0,40))){localStorage.removeItem(k);n++}}catch(e){}return n>0}
const HOFALT=['werk','buero','haendler','umkleide','bude','wasch'],HOFIDS=[...HOFALT,'riesen']; // Gebäude auf dem Bauhof, siehe hof.js
const leer=()=>({goals:0,found:[],gates:[],best:0,sold:0,rock:0,trassen:[],pumpen:[],steine:null,brPos:null,felsweg:[],teer:null,teP:null,auf:{},jetzt:null,autoN:0,proj:null,team:null,fuhre:null,sm:null,abr:null,tr:null,trL:null,mul:null,rec:null,haus:null}); // steine null: werden neu verstreut
/* Cheats wirken nur in der Sandbox, sonst gelten immer diese Werte */
const OHNE={fest:false,sprit:false,tempo:1,loeffel:1,arm:1,mond:false,flug:false,turbo:false};
let cheat={...OHNE},modus='karriere',known=false,S,W,map=0;
const frei=()=>modus==='frei',hart=()=>modus==='hart';
const weltOf=m=>m?S[WKEY[m]]:S,offen=m=>!!WELT[m]&&(!hart()||m>=GROSSW||m<=S.frei); // nur in Knallhart muss man sich die Welten freischalten, Erztal und Tagebau sind immer offen
// S.frei: hoechste freigeschaltete Welt. Pro Welt zusaetzlich: pos (Maschinen), fertig, oel (Quellen als Bits), grab (1, wenn ausgegraben), mx und mxM (Bestzeit und Medaille), zug (mit der Winde befreit), weg (gefaellte Baeume), holz, faell, raum
/* ziel: gleich auf diese Karte, statt erst die gespeicherte aufzubauen */
function ladeStand(m,ziel){modus=MODI[m]?m:'karriere';
  S={raster:RASTER,abm:[],abk:0,schutt:0,cash:0,srad:'',tkw:0,tkwL:0,park:[],mehr:{},lv:[0,0,0],goals:0,found:[],gates:[],trassen:[],pumpen:[],steine:null,brPos:null,felsweg:[],teer:null,teP:null,auf:{},jetzt:null,autoN:0,proj:null,team:null,fuhre:null,sm:null,leute:[0,0,0],ruf:0,best:0,loads:0,dug:0,map:0,pro:false,kauf:[],lack:{},tun:{},firma:null,hof:null,wahl:['','','','','','',''],sumpf:leer(),wueste:leer(),schnee:leer(),wald:leer(),steinbruch:leer(),erztal:leer(),tagebau:leer(),riese:leer(),stadt:leer()};
  const alt=modus==='karriere'?rd(KEY[0]):null,ids=modIds(modus),q=rd(sKey())||sKeyAlt(modus).map(rd).find(Boolean)||(ids.length?rd(sKeyNormal(modus)):null)||(alt&&alt.S),k=q&&q.raster!==RASTER?Object.fromEntries(['cash','lv','kauf','wahl','tank','pro','frei','cheat','ruf','loads','dug','bez','lack','tun','erztal','tagebau','riese','stadt','firma','leute','hof','srad','park','mehr','abm','tkw','tkwL','schutt'].filter(f=>q[f]!==undefined).map(f=>[f,q[f]]).concat(q.map===GROSSW?[['map',q.map]]:[])):q;known=!!k&&!q.nurHof; // nurHof: Auf dem Hof wurde schon verdient, gebaggert noch nie. Sonst:  nach einem Kartenwechsel bleiben Kohle, Upgrades, Fahrzeuge, Ruf, freie Welten und das Erztal
  if(k){const d=S;S=typHeil({...d,...k},d);for(const f of WKEY)if(f)typHeil(S[f],leer());S.lv=[0,1,2].map(i=>clamp(S.lv[i]|0,0,3));S.leute=[0,1,2].map(i=>S.leute[i]|0);if(S.firma&&typeof S.firma!=='object')S.firma=null}
  /* Kran, Teermaschine und Brecher kosten seit 2.4 Geld. Wer vorher schon gebaggert hat, behält sie */
  if(!Array.isArray(S.abm))S.abm=[];if(!S.abk){S.abk=1;if(known)for(const q of ['kran','teer','br'])if(!S.abm.includes(q))S.abm.push(q)}
  if(S.frei===undefined)S.frei=k&&k.sumpf?1:0; // wer das Sumpftal schon kannte, behaelt es
  if(!S.lack||typeof S.lack!=='object')S.lack={};
  S.tun=typeof tunLies==='function'?tunLies(S.tun):S.tun||{};
  S.park=Array.isArray(S.park)?S.park.filter(p=>p&&Number.isInteger(p.i)&&p.i>=0&&p.i<7&&typeof p.id==='string'&&Number.isInteger(p.n)).slice(0,12):[];if(!S.mehr||typeof S.mehr!=='object')S.mehr={};
  S.hof=Array.isArray(S.hof)?S.hof.filter((x,i,l)=>HOFIDS.includes(x)&&l.indexOf(x)===i):[];for(const x of HOFALT)if(!S.hof.includes(x))S.hof.push(x); // Werkstatt, Händler und Co. stehen immer, gebaut wird nur noch die Riesenhalle
  if(!Array.isArray(S.kauf))S.kauf=[];if(!Array.isArray(S.wahl))S.wahl=[];while(S.wahl.length<7)S.wahl.push(''); // gekaufte Fahrzeuge (Kuerzel) und was je Platz gerade dasteht
  S.tank=[0,1,2,3,4,5,6].map(i=>Array.isArray(S.tank)&&Number.isFinite(S.tank[i])?clamp(S.tank[i],0,1):1); // alte Spielstaende starten vollgetankt
  for(const i of REIHE)if(weltOf(i).fertig)S.frei=Math.max(S.frei,naechsteWelt(i)||0);
  S.frei=frei()?6:clamp(S.frei|0,0,6);if(S.frei===3)S.frei=4;S.map=offen(S.map)?S.map:0; // Welt 3 war der Vulkan
  cheat={...OHNE};if(frei()){S.lv=[3,3,3];S.cheat=cheat=Object.assign(cheat,{fest:true,sprit:true},S.cheat)}const mods=modIds(modus);if(mods.includes('turboraupe'))cheat.turbo=true;if(mods.includes('mond'))cheat.mond=true;
  /* Kommt die Seite gerade mit anderer Kartengröße zurück, steht hier, wohin es gehen soll */
  const zi=holSitz('dreckspatz-ziel');if(zi!==''){merkSitz('dreckspatz-ziel',null);if(offen(+zi))S.map=+zi}else if(ziel!==undefined&&offen(ziel))S.map=ziel;
  map=S.map;W=weltOf(map);if((map===9)!==RIESE){if(!holSitz('dreckspatz-gast'))groesseWechseln(map);map=RIESE?9:0;W=weltOf(map)}}
ladeStand(rd('dreckspatz-modus')||'karriere');showKeys();

/* Eng verpackt: kleine Zahlen brauchen ein Byte, dann stecken je 15 Bit in einem Zeichen. Das ist rund dreimal kürzer als base64, so passen alle großen Welten in den Browserspeicher.
   Aufbau: ~Anzahl Bytes~Zeichen. Ältere Stände (base64) lädt unpack weiter */
function dicht(o){let u=new Uint8Array(o.length*3),n=0;for(let i=0;i<o.length;i++){const x=o[i]<<16>>16;let z=(x<<1^x>>31)&65535;while(z>127){u[n++]=z&127|128;z>>>=7}u[n++]=z}
  const c=new Uint16Array(Math.ceil(n*8/15)+1);let a=0,b=0,m=0;for(let i=0;i<n;i++){a|=u[i]<<b;b+=8;if(b>=15){c[m++]=(a&32767)+256;a>>>=15;b-=15}}if(b)c[m++]=(a&32767)+256;
  let s='~'+n+'~';for(let i=0;i<m;i+=8192)s+=String.fromCharCode.apply(null,c.subarray(i,Math.min(m,i+8192)));return s}
function weit(s){const e=s.indexOf('~',1),n=+s.slice(1,e),o=[];let a=0,b=0,p=e+1,z=0,q=0;for(let i=0;i<n;i++){if(b<8){a|=s.charCodeAt(p++)-256<<b;b+=15}const x=a&255;a>>>=8;b-=8;z|=(x&127)<<q;if(x&128)q+=7;else{o.push(z>>>1^-(z&1));z=q=0}}return Int16Array.from(o)}
const unb=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
/* Format 4: nur der Unterschied zum frisch erzeugten Gelaende, Nullen zusammengefasst. Sonst platzt der Browserspeicher */
const FELD=[['h',h,HFEIN],['l',loose,HFEIN],['w',wild,255],['g',gr,255],['m',mu,255],['q',sa,255],['c',comp,255],['r',road,1],['a',wd,HFEIN]];
const snap={};
/* Als ganze Zahl gerundet, je Art eine eigene Schleife: So kann der Browser sie richtig schnell machen (vier Mal schneller als eine für alles) */
function ganz(a,f,o=new Int16Array(NN)){if(f===255)for(let k=0;k<NN;k++){const v=a[k];o[k]=v<=0?0:v>=1?255:Math.floor(v*255+.5)}else if(f===1)o.set(a);else for(let k=0;k<NN;k++){const x=a[k]*f;o[k]=Math.floor((x<-32767?-32767:x>32767?32767:x)+.5)}return o}
/* Dasselbe, gleich minus Urzustand */
function diff(a,f,s,o){if(f===255)for(let k=0;k<NN;k++){const v=a[k];o[k]=(v<=0?0:v>=1?255:Math.floor(v*255+.5))-s[k]}else if(f===1)for(let k=0;k<NN;k++)o[k]=a[k]-s[k];else for(let k=0;k<NN;k++){const x=a[k]*f;o[k]=Math.floor((x<-32767?-32767:x>32767?32767:x)+.5)-s[k]}return o}
const LEER=new Uint8Array(NN); // Felder, in denen überall 0 steht (Schotter, Teer am Anfang), teilen sich dieses eine. Nie beschreiben
function snapshot(){for(const [n,a,f] of FELD){snap[n]=null;snap[n]=a.some(x=>x)?ganz(a,f,f===HFEIN?undefined:new Uint8Array(NN)):LEER}}
function pack(d){const o=[];let k=0; // [Nullen, Werte, Werte...] als 16-Bit-Zahlen
  while(k<NN){const z0=k;while(k<NN&&!d[k]&&k-z0<65535)k++;const s=k,z=k-z0;let e=k;while(k<NN&&k-s<65535&&k-e<3){if(d[k])e=k+1;k++}k=e;o.push(z,e-s);for(let q=s;q<e;q++)o.push(d[q]&65535)}
  return dicht(o)}
function unpack(s){const o=s[0]==='~'?weit(s):new Int16Array(unb(s)),d=new Int16Array(NN);let k=0,p=0;while(p<o.length){k+=o[p++]&65535;const n=o[p++]&65535;for(let q=0;q<n;q++)d[k++]=o[p++]}return d}
function restore(d=rd(wKey(map))||wKeyAlt(map).map(rd).find(Boolean)||(modIds(modus).length?rd(wKeyNormal(map,modus)):null)){if(!d||!d.h)return;try{
  if(d.v!==4&&!(d.v===3&&map===GROSSW))return; // Gelände von den kleinen Karten passt nicht mehr
  for(const [n,a,f] of FELD)if(d[n]){const q=unpack(d[n]);for(let k=0;k<NN;k++)if(q[k])a[k]=(snap[n][k]+q[k])/f}if(d.a)wdDa=true;else wasserStart();erzNachLaden()}catch(e){}}
genesis();restore();
let changed=false,full=false,spar=null;
const packFeld=(n,a,f,q=new Int16Array(NN))=>pack(diff(a,f,snap[n],q));
const merke=()=>{abMerken();schuttMerken();smSichern();pkSichern();W.pos=V.map(v=>[+v.x.toFixed(2),+v.z.toFixed(2),+v.yaw.toFixed(3),+(v.sunk||0).toFixed(2)]);W.staemme=stammListe();W.steine=steineListe()};
const voll=()=>{if(!full){full=true;toast('Speichern klappt hier nicht')}};
function save(){if(wechselt||NET.gast||typeof BAT!=="undefined"&&BAT.an)return;spar=null;merke();const o={v:4,gel,S:modus==='karriere'&&!map?S:0};{const q=new Int16Array(NN);for(const [n,a,f] of FELD)o[n]=packFeld(n,a,f,q)}
  if(wr(sKey(),S)&wr(wKey(map),o))changed=false;else voll();wr('dreckspatz-modus',modus)}
/* Nebenbei speichern: erst schnell alles kopieren, dann pro Bild nur ein Feld packen. So ruckelt es nicht */
/* Kopiert wird nur, was zusammenpassen muss: Höhe, lockere Erde, Wasser. Der Rest wird beim Packen direkt gelesen */
const SPAR=[],SPARK=['h','l','a'],SPAR_N=isTouch?90000:140000; // so viele Felder je Bild
/* Wie pack(), nur stückweise: Werte kommen einzeln rein, dabei dasselbe Format */
const packer=()=>({o:[],z:0,s:-1,n:0});
function packWert(p,v){if(p.s>=0){p.o.push(v&65535);p.n=v?0:p.n+1;const l=p.o.length-p.s;if(p.n===3){p.o.length-=3;p.o[p.s-1]=l-3;p.s=-1;p.z=3}else if(l===65535){p.o[p.s-1]=l;p.s=-1;p.z=0}}
  else if(v){p.o.push(p.z,0,v&65535);p.s=p.o.length-1;p.n=p.z=0}else if(++p.z===65535){p.o.push(65535,0);p.z=0}}
const packEnde=p=>{if(p.s>=0)p.o[p.s-1]=p.o.length-p.s;return dicht(p.o)};
/* Auch das Kopieren ist verteilt: erst der Boden (Höhe und lockere Erde zusammen), ein Bild später das Wasser */
const SPARL=[['h','l'],['a']];
function saveSanft(){if(wechselt||NET.gast||spar||typeof BAT!=="undefined"&&BAT.an)return;merke();changed=false;spar={kop:0,i:0,k:0,p:packer(),o:{v:4,gel,S:modus==='karriere'&&!map?S:0}}}
/* Mitten im Spiel nach einem Erfolg: sofort anfangen, aber in Häppchen. save() am Stück wären hier 100 bis 300 ms Standbild */
function saveBald(){changed=true;spar=null;saveSanft()}
/* Strecken, in denen alles noch wie frisch erzeugt ist: nur zählen, nichts packen. Das sind fast alle Zellen */
function sparGleich(a,alt,f,k,e){if(f===255)for(;k<e;k++){const v=a[k];if((v<=0?0:v>=1?255:Math.floor(v*255+.5))!==alt[k])break}else if(f===1)while(k<e&&a[k]===alt[k])k++;else for(;k<e;k++){const x=a[k]*f;if(Math.floor((x<-32767?-32767:x>32767?32767:x)+.5)!==alt[k])break}return k}
function sparen(){if(!spar)return;if(spar.kop<SPARL.length){const l=SPARL[spar.kop++];FELD.forEach(([n,a],i)=>{if(!SPARK.includes(n))SPAR[i]=a;else if(l.includes(n)){if(SPAR[i])SPAR[i].set(a);else SPAR[i]=a.slice()}});return}
  if(spar.i<FELD.length){const [n,,f]=FELD[spar.i],a=SPAR[spar.i],alt=snap[n],p=spar.p,e=Math.min(NN,spar.k+SPAR_N);
    for(let k=spar.k;k<e;k++){if(p.s<0){const q=sparGleich(a,alt,f,k,e);p.z+=q-k;while(p.z>=65535){p.o.push(65535,0);p.z-=65535}k=q;if(k===e)break}packWert(p,Math.round(f===255?clamp(a[k],0,1)*f:clamp(a[k]*f,-32767,32767))-alt[k])}
    spar.k=e;if(e===NN){spar.o[n]=packEnde(p);spar.p=packer();spar.k=0;spar.i++}return}
  const o=spar.o;spar=null;if(!(wr(sKey(),S)&wr(wKey(map),o))){changed=true;voll()}}
