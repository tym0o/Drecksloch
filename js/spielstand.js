/* ---------- Spielstand: S gilt fuer alles, W nur fuer die aktuelle Karte ----------
   Drei Modi, jeder mit eigenen Schluesseln. Die Karriere behaelt die alten, damit fruehere Spielstaende laden */
const MODI={karriere:{name:'Karriere',text:'Aufgaben schaffen, Kohle verdienen, Welten freischalten'},frei:{name:'Sandbox',text:'Alles offen, alles umsonst, Cheats und Pinsel dabei'},hart:{name:'Knallhart',text:'Karriere, aber du versinkst doppelt so schnell, alles ist teurer und Abschleppen kostet 500 €'}};
const KEY=['dreckspatz-1','dreckspatz-1-sumpf','dreckspatz-1-wueste','dreckspatz-1-vulkan','dreckspatz-1-schnee','dreckspatz-1-wald','dreckspatz-1-steinbruch','dreckspatz-1-erztal'];
const WKEY=['','sumpf','wueste','vulkan','schnee','wald','steinbruch','erztal'];
const sKey=()=>modus==='karriere'?'dreckspatz-s':'dreckspatz-'+modus+'-s',wKey=m=>modus==='karriere'?KEY[m]:'dreckspatz-'+modus+'-'+m;
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const leer=()=>({goals:0,found:[],gates:[],best:0,sold:0,rock:0,trassen:[],pumpen:[],steine:null,brPos:null,felsweg:[],teer:null,auf:{},jetzt:null,autoN:0}); // steine null: werden neu verstreut
/* Cheats wirken nur in der Sandbox, sonst gelten immer diese Werte */
const OHNE={fest:false,sprit:false,tempo:1,loeffel:1,arm:1,mond:false,flug:false};
let cheat={...OHNE},modus='karriere',known=false,S,W,map=0;
const frei=()=>modus==='frei',hart=()=>modus==='hart';
const weltOf=m=>m?S[WKEY[m]]:S,offen=m=>m===GROSSW||m<=S.frei; // ins Erztal darf jeder sofort
// S.frei: hoechste freigeschaltete Welt. Pro Welt zusaetzlich: pos (Maschinen), fertig, zug (mit der Winde befreit), weg (gefaellte Baeume), holz, faell, raum
function ladeStand(m){modus=MODI[m]?m:'karriere';
  S={raster:RASTER,cash:0,lv:[0,0,0],goals:0,found:[],gates:[],trassen:[],pumpen:[],steine:null,brPos:null,felsweg:[],teer:null,auf:{},jetzt:null,autoN:0,ruf:0,best:0,loads:0,dug:0,map:0,pro:false,kauf:[],wahl:['','','','','','',''],sumpf:leer(),wueste:leer(),vulkan:leer(),schnee:leer(),wald:leer(),steinbruch:leer(),erztal:leer()};
  const alt=modus==='karriere'?rd(KEY[0]):null,q=rd(sKey())||(alt&&alt.S),k=q&&q.raster!==RASTER?Object.fromEntries(['cash','lv','kauf','wahl','tank','pro','frei','cheat'].filter(f=>q[f]!==undefined).map(f=>[f,q[f]])):q;known=!!k; // nach einem Kartenwechsel bleiben nur Kohle, Upgrades, Fahrzeuge und freie Welten
  if(k)S=Object.assign(S,k);
  if(S.frei===undefined)S.frei=k&&k.sumpf?1:0; // wer das Sumpftal schon kannte, behaelt es
  if(!Array.isArray(S.kauf))S.kauf=[];if(!Array.isArray(S.wahl))S.wahl=[];while(S.wahl.length<7)S.wahl.push(''); // gekaufte Fahrzeuge (Kuerzel) und was je Platz gerade dasteht
  S.tank=[0,1,2,3,4,5,6].map(i=>Array.isArray(S.tank)&&Number.isFinite(S.tank[i])?clamp(S.tank[i],0,1):1); // alte Spielstaende starten vollgetankt
  for(let i=1;i<KETTE;i++)if(weltOf(i-1).fertig)S.frei=Math.max(S.frei,i); // wer den Vulkan schon geschafft hatte, darf gleich in den Schnee
  S.frei=frei()?KETTE-1:clamp(S.frei|0,0,KETTE-1);S.map=GROSS?GROSSW:S.map===GROSSW?0:clamp(S.map|0,0,S.frei); // das Raster entscheidet, sonst passt das Gelände nicht
  cheat={...OHNE};if(frei()){S.lv=[3,3,3];S.cheat=cheat=Object.assign(cheat,{fest:true,sprit:true},S.cheat)}
  map=S.map;W=weltOf(map)}
ladeStand(rd('dreckspatz-modus')||'karriere');showKeys();

const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
/* Format 3: nur der Unterschied zum frisch erzeugten Gelaende, Nullen zusammengefasst. Sonst platzt der Browserspeicher */
const FELD=[['h',h,HFEIN],['l',loose,HFEIN],['w',wild,255],['g',gr,255],['m',mu,255],['q',sa,255],['c',comp,255],['r',road,1],['a',wd,HFEIN]];
const snap={};
const ganz=(a,f)=>{const o=new Int16Array(NN);for(let k=0;k<NN;k++)o[k]=Math.round(f===255?clamp(a[k],0,1)*f:clamp(a[k]*f,-32767,32767));return o};
function snapshot(){for(const [n,a,f] of FELD)snap[n]=ganz(a,f)}
function pack(d){const o=[];let k=0; // [Nullen, Werte, Werte...] als 16-Bit-Zahlen
  while(k<NN){let z=0;while(k<NN&&!d[k]&&z<65535){z++;k++}const s=k;let e=k;while(k<NN&&k-s<65535&&k-e<3){if(d[k])e=k+1;k++}k=e;o.push(z,e-s);for(let q=s;q<e;q++)o.push(d[q]&65535)}
  return b64(new Uint8Array(Uint16Array.from(o).buffer))}
function unpack(s){const o=new Int16Array(unb(s)),d=new Int16Array(NN);let k=0,p=0;while(p<o.length){k+=o[p++]&65535;const n=o[p++]&65535;for(let q=0;q<n;q++)d[k++]=o[p++]}return d}
function restore(d=rd(wKey(map))){if(!d||!d.h)return;try{
  if(d.v!==3)return; // kleinere Karten bis 0.6
  for(const [n,a,f] of FELD)if(d[n]){const q=unpack(d[n]);for(let k=0;k<NN;k++)if(q[k])a[k]=(snap[n][k]+q[k])/f}if(d.a)wdDa=true;else wasserStart();if(map===GROSSW)erzNachLaden()}catch(e){}}
genesis();restore();
let changed=false,full=false,spar=null;
const packFeld=(n,a,f)=>{const q=ganz(a,f);for(let k=0;k<NN;k++)q[k]-=snap[n][k];return pack(q)};
const merke=()=>{W.pos=V.map(v=>[+v.x.toFixed(2),+v.z.toFixed(2),+v.yaw.toFixed(3),+(v.sunk||0).toFixed(2)]);W.staemme=stammListe();W.steine=steineListe()};
const voll=()=>{if(!full){full=true;toast('Speichern klappt hier nicht')}};
function save(){if(NET.gast)return;spar=null;merke();const o={v:3,gel,S:modus==='karriere'&&!map?S:0};for(const [n,a,f] of FELD)o[n]=packFeld(n,a,f);
  if(wr(sKey(),S)&wr(wKey(map),o))changed=false;else voll();wr('dreckspatz-modus',modus)}
/* Nebenbei speichern: erst schnell alles kopieren, dann pro Bild nur ein Feld packen. So ruckelt es nicht */
const SPAR=FELD.map(([n,a])=>a.slice()),SPAR_N=140000; // so viele Felder je Bild
/* Wie pack(), nur stückweise: Werte kommen einzeln rein, dabei dasselbe Format */
const packer=()=>({o:[],z:0,s:-1,n:0});
function packWert(p,v){if(p.s>=0){p.o.push(v&65535);p.n=v?0:p.n+1;const l=p.o.length-p.s;if(p.n===3){p.o.length-=3;p.o[p.s-1]=l-3;p.s=-1;p.z=3}else if(l===65535){p.o[p.s-1]=l;p.s=-1;p.z=0}}
  else if(v){p.o.push(p.z,0,v&65535);p.s=p.o.length-1;p.n=p.z=0}else if(++p.z===65535){p.o.push(65535,0);p.z=0}}
const packEnde=p=>{if(p.s>=0)p.o[p.s-1]=p.o.length-p.s;return b64(new Uint8Array(Uint16Array.from(p.o).buffer))};
function saveSanft(){if(NET.gast||spar)return;FELD.forEach(([n,a],i)=>SPAR[i].set(a));merke();changed=false;spar={i:0,k:0,p:packer(),o:{v:3,gel,S:modus==='karriere'&&!map?S:0}}}
function sparen(){if(!spar)return;if(spar.i<FELD.length){const [n,,f]=FELD[spar.i],a=SPAR[spar.i],alt=snap[n],p=spar.p,e=Math.min(NN,spar.k+SPAR_N);
    for(let k=spar.k;k<e;k++)packWert(p,Math.round(f===255?clamp(a[k],0,1)*f:clamp(a[k]*f,-32767,32767))-alt[k]);
    spar.k=e;if(e===NN){spar.o[n]=packEnde(p);spar.p=packer();spar.k=0;spar.i++}return}
  const o=spar.o;spar=null;if(!(wr(sKey(),S)&wr(wKey(map),o))){changed=true;voll()}}
