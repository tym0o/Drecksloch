/* ---------- Drecksloch-Farming: Spielstand ----------
   Steht an der Stelle von js/kern/spielstand.js. Der Hof hat einen eigenen Schlüssel (dreckspatz-hof, mit Profil davor).
   Nur die Kasse teilt er sich mit der Karriere: FS.geld ist S.cash aus dreckspatz-s, sonst wird dort nichts angefasst. Grafik und Figur gelten für beide. FS ist der Hof, S und W sind nur Attrappen,
   damit die Dateien aus dem Hauptspiel laden */
let profilId='';try{profilId=(localStorage.getItem('dreckspatz-profil')||'').replace(/[^a-z0-9]/g,'')}catch(e){}
const pKey=(k,p=profilId)=>p?k.replace('dreckspatz-','dreckspatz@'+p+'-'):k;
const rd=k=>{try{return JSON.parse(localStorage.getItem(pKey(k))||'null')}catch(e){return null}};
const wr=(k,v)=>{try{localStorage.setItem(pKey(k),JSON.stringify(v));return true}catch(e){return false}};
const cheat={fest:true,sprit:false,tempo:1,loeffel:1,arm:1,mond:false,flug:false};
/* Drei Modi wie beim Baggern, jeder mit eigenem Hof. Nur die Karriere teilt sich die Kasse mit dem Hauptspiel. Als Gast gilt der Modus vom Gastgeber (netz.js) */
const HOFMODI={karriere:{name:'Karriere',text:'Klein anfangen, Kohle verdienen, wachsen. Die Kasse ist dieselbe wie beim Baggern'},frei:{name:'Sandbox',text:'Alle Felder gehören dir, alles ist umsonst und der Tank wird nie leer'},hart:{name:'Knallhart',text:'Eigene Kasse, wenig Startgeld, nur ein Feld. Alles ist teurer und die Ernte bringt weniger'}};
let modus=rd('dreckspatz-hofmodus');if(!Object.hasOwn(HOFMODI,modus))modus='karriere';const frei=()=>modus==='frei',hart=()=>modus==='hart';
const kohle=()=>frei()?'∞ €':eur(FS.geld),schlepp=()=>frei()?0:hart()?500:150; // schlepp: Abschleppdienst
const S={lack:{},kauf:[],wahl:['','','','','','',''],pro:false,firma:null,lv:[0,0,0],tank:[1,1,1,1,1,1,1],cash:0},W={gates:[],brPos:null,fuhre:null};
const NET={an:false,gast:false,fuell:[]}/* wächst in netz.js */,netzMein=()=>true,pjL=[],brSurf=()=>null,aufKlumpen=()=>false,brKlumpen=()=>false,wetter={st:0,art:""},WETTER={},satt=0;
let changed=false;
const HOFKEY='dreckspatz-hof'+(modus==='karriere'?'':'-'+modus),STARTGELD=hart()?6000:18000;
const FSTART={v:1,karte:KARTE.id,geld:STARTGELD,zeit:.3,tag:1,tempo:1,lauf:0,ziel:0,dorf:null,lief:{},land:[10,16,21],maschinen:null,lager:{weizen:9000,raps:3000,mais:3000,sonne:0,guelle:6000,heu:0,stroh:0,gras:0,mist:12000},silo:[{l:0,m:0,v:0,a:0,t:0},{l:0,m:0,v:0,a:0,t:0}],tiere:{},felder:null,uhr:[],ballen:[],forst:null,bio:0,kraut:1,lohn:null,miete:[],kredit:0,abr:0,bau:[],buch:{},stat:{ernte:0,verkauft:0,milch:0,gesaet:0,geduengt:0,gemaeht:0,ballen:0}};
if(frei())FSTART.land=[...KARTE.feld,...KARTE.wiese].map((_,i)=>i);if(hart()){FSTART.land=[10];Object.assign(FSTART.lager,{weizen:0,raps:0,mais:0,guelle:2000})}
const FSALT=rd(HOFKEY),FS=typHeil(Object.assign(JSON.parse(JSON.stringify(FSTART)),FSALT||{}),JSON.parse(JSON.stringify(FSTART)));for(const f of ['lager','stat','tiere','buch'])FS[f]=typHeil({...FSTART[f],...FS[f]},FSTART[f]);FS.silo=FSTART.silo.map((s,i)=>typHeil({...s,...FS.silo[i]},s)); // neue Felder bekommen so einen Standardwert
const neuerHof=!(FSALT&&FSALT.maschinen);
/* ---- Gemeinsame Kasse. kasseAlt ist, was beim letzten Abgleich in der Karriere stand. Geschrieben wird nur der Unterschied, so geht nichts verloren, wenn beide Spiele offen sind.
   Wer noch nie gebaggert hat, bekommt einen Platzhalter {cash, nurHof:1}, den spielstand.js als neuen Spielstand erkennt ---- */
const KASSE='dreckspatz-s',kasseStand=()=>rd(KASSE)||(rd('dreckspatz-1')||{}).S||null;let kasseAlt=0;
if(frei())FS.geld=1e9;if(modus==='karriere'){const q=kasseStand();kasseAlt=q?+q.cash||0:0;if(!FS.kasse)FS.geld=kasseAlt+(neuerHof?STARTGELD:+FS.geld||0);else if(neuerHof)FS.geld=Math.max(kasseAlt,STARTGELD);else if(q)FS.geld=kasseAlt;FS.kasse=1}
function kasseHolen(){if(modus!=='karriere'||NET.gast)return;const q=kasseStand();if(!q)return;const n=+q.cash||0;FS.geld+=n-kasseAlt;kasseAlt=n}
function kasseSchreiben(){if(modus!=='karriere')return true;const q=kasseStand()||{nurHof:1};q.cash=Math.round(((+q.cash||0)+FS.geld-kasseAlt)*100)/100;if(!wr(KASSE,q))return false;FS.geld=kasseAlt=q.cash;return true}
addEventListener('storage',e=>{if(e.key===pKey(KASSE))kasseHolen()});addEventListener('pageshow',e=>{if(e.persisted)kasseHolen()});
/* Felder eng verpackt: je Feld Läufe aus Wert und Länge. Vier Schichten stecken in einer Zahl */
function laufPack(n,lies){let s='',a=-1,z=0;const raus=()=>{if(z)s+=a.toString(36)+(z>1?'.'+z.toString(36):'')+','};for(let i=0;i<n;i++){const v=lies(i);if(v===a)z++;else{raus();a=v;z=1}}raus();return s}
function laufLies(s,setz){let i=0;for(const t of s.split(',')){if(!t)continue;const [a,z]=t.split('.'),v=parseInt(a,36),n=z?parseInt(z,36):1;for(let q=0;q<n;q++)setz(i++,v)}}
let speichernAus=false;
function save(){if(speichernAus||!playingJe||NET.gast)return;FS.felder=FELDER.map(feldPack);FS.uhr=FELDER.map(f=>Math.round(f.uhr||0));FS.maschinen=maschinenPack();if(!(wr(HOFKEY,FS)&&kasseSchreiben()))toast('Speichern klappt hier nicht');changed=false}
let playingJe=false;

genesis();
