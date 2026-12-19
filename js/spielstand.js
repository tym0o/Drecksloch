/* ---------- Spielstand: S gilt fuer alles, W nur fuer die aktuelle Karte ---------- */
const KEY=['dreckspatz-1','dreckspatz-1-sumpf','dreckspatz-1-wueste','dreckspatz-1-vulkan'];
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const leer=()=>({goals:0,found:[],gates:[],best:0,sold:0,rock:0});
// frei: hoechste freigeschaltete Welt. Pro Welt zusaetzlich: pos (Maschinen), fertig, zug (mit der Winde befreit)
let S={cash:0,lv:[0,0,0],goals:0,found:[],gates:[],best:0,loads:0,dug:0,map:0,pro:false,kauf:[],wahl:['','','','',''],sumpf:leer(),wueste:leer(),vulkan:leer()};
const old1=rd(KEY[0]),known=rd('dreckspatz-s')||(old1&&old1.S);
if(known)S=Object.assign(S,known);
if(S.frei===undefined)S.frei=known&&known.sumpf?1:0; // wer das Sumpftal schon kannte, behaelt es
if(!Array.isArray(S.kauf))S.kauf=[];if(!Array.isArray(S.wahl)||S.wahl.length!==5)S.wahl=['','','','','']; // gekaufte Fahrzeuge (Kuerzel) und was je Platz gerade dasteht
S.frei=clamp(S.frei|0,0,WELT.length-1);S.map=clamp(S.map|0,0,S.frei);
const weltOf=m=>[S,S.sumpf,S.wueste,S.vulkan][m];
let map=S.map,W=weltOf(map);showKeys();

const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
/* Format 2: nur der Unterschied zum frisch erzeugten Gelaende, Nullen zusammengefasst. Sonst platzt der Browserspeicher */
const FELD=[['h',h,1000],['l',loose,1000],['w',wild,255],['g',gr,255],['m',mu,255],['q',sa,255],['c',comp,255],['r',road,1]];
const snap={};
const ganz=(a,f)=>{const o=new Int16Array(NN);for(let k=0;k<NN;k++)o[k]=Math.round(f===255?clamp(a[k],0,1)*f:a[k]*f);return o};
function snapshot(){for(const [n,a,f] of FELD)snap[n]=ganz(a,f)}
function pack(d){const o=[];let k=0; // [Nullen, Werte, Werte...] als 16-Bit-Zahlen
  while(k<NN){let z=0;while(k<NN&&!d[k]&&z<65535){z++;k++}const s=k;let e=k;while(k<NN&&k-s<65535&&k-e<3){if(d[k])e=k+1;k++}k=e;o.push(z,e-s);for(let q=s;q<e;q++)o.push(d[q]&65535)}
  return b64(new Uint8Array(Uint16Array.from(o).buffer))}
function unpack(s){const o=new Int16Array(unb(s)),d=new Int16Array(NN);let k=0,p=0;while(p<o.length){k+=o[p++]&65535;const n=o[p++]&65535;for(let q=0;q<n;q++)d[k++]=o[p++]}return d}
function restoreOld(d){ // Spielstand mit 241er-Raster in die groessere Karte einsetzen, am alten Rand weich uebergehen
  const M=OLDN*OLDN,a=new Int16Array(unb(d.h)),b=new Int16Array(unb(d.l)),c=new Uint8Array(unb(d.w));if(a.length!==M)return;
  const u={};for(const n of ['g','m','q','c','r'])if(d[n])u[n]=new Uint8Array(unb(d[n]));
  for(let j=0;j<OLDN;j++)for(let i=0;i<OLDN;i++){const p=j*OLDN+i,k=j*N+i+OLDI,t=smooth(0,12,Math.min(i,OLDN-1-i,OLDN-1-j));
    h[k]=lerp(h[k],a[p]/1000,t);loose[k]=b[p]/1000*t;wild[k]=lerp(wild[k],c[p]/255,t);
    for(const [n,f] of [['g',gr],['m',mu],['q',sa],['c',comp]])if(u[n])f[k]=u[n][p]/255;if(u.r&&t>.5)road[k]=u.r[p]}}
function restore(){const d=rd(KEY[map]);if(!d||!d.h)return;try{
  if(d.v!==2)return restoreOld(d);
  for(const [n,a,f] of FELD)if(d[n]){const q=unpack(d[n]);for(let k=0;k<NN;k++)if(q[k])a[k]=(snap[n][k]+q[k])/f}}catch(e){}}
genesis();restore();
let changed=false,full=false;
function save(){try{W.pos=V.map(v=>[+v.x.toFixed(2),+v.z.toFixed(2),+v.yaw.toFixed(3),+(v.sunk||0).toFixed(2)]);localStorage.setItem('dreckspatz-s',JSON.stringify(S));
  const o={v:2,S:map?0:S};for(const [n,a,f] of FELD){const q=ganz(a,f);for(let k=0;k<NN;k++)q[k]-=snap[n][k];o[n]=pack(q)}
  localStorage.setItem(KEY[map],JSON.stringify(o));changed=false}
  catch(e){if(!full){full=true;toast('Speichern klappt hier nicht')}}}
