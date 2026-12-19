/* ---------- Spielstand: S gilt fuer alles, W nur fuer die aktuelle Karte ---------- */
const KEY=['dreckspatz-1','dreckspatz-1-sumpf'];
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
let S={cash:0,lv:[0,0,0],goals:0,found:[],gates:[],best:0,loads:0,dug:0,map:1,pro:false,sumpf:{goals:0,found:[],gates:[],best:0,sold:0,rock:0}};
const old1=rd(KEY[0]),known=rd('dreckspatz-s')||(old1&&old1.S);
if(known)S=Object.assign(S,known);
let map=S.map,W=map?S.sumpf:S;showKeys();

const b64=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const unb=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
function restore(){const d=rd(KEY[map]);if(!d||!d.h)return;try{
  const a=new Int16Array(unb(d.h)),b=new Int16Array(unb(d.l)),c=new Uint8Array(unb(d.w));if(a.length!==NN)return;
  for(let k=0;k<NN;k++){h[k]=a[k]/1000;loose[k]=b[k]/1000;wild[k]=c[k]/255}
  for(const [n,f] of [['g',gr],['m',mu],['q',sa],['c',comp]])if(d[n]){const u=new Uint8Array(unb(d[n]));for(let k=0;k<NN;k++)f[k]=u[k]/255}
  if(d.r)road.set(new Uint8Array(unb(d.r)))}catch(e){}}
genesis();restore();
let changed=false,full=false;
function save(){try{localStorage.setItem('dreckspatz-s',JSON.stringify(S));
  const i=a=>b64(Int16Array.from(a,v=>v*1000)),u=a=>b64(Uint8Array.from(a,v=>clamp(v,0,1)*255));
  localStorage.setItem(KEY[map],JSON.stringify({S:map?0:S,h:i(h),l:i(loose),w:u(wild),g:u(gr),m:u(mu),q:u(sa),c:u(comp),r:b64(road)}));changed=false}
  catch(e){if(!full){full=true;toast('Speichern klappt hier nicht')}}}
