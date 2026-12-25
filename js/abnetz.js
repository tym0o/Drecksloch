/* ---------- Abriss im Mehrspieler ----------
   Der Gastgeber rechnet alles: Häuser, fallende Stücke, Schutt und die vier Abrissmaschinen. Gäste zeigen es nur und melden Treffer.
   {t:'abr'} alle Zehntel: n neue Stücke [nr, Haus, Mitte, Teile], k wo sie gerade fliegen (Float32, 11 je Stück), g was weg ist [Haus, Teile], b ganzer Stand eines Hauses [Haus, Bits, bei freien Bauplätzen noch was da steht], s Brocken (Float32, 8 je Brocken), m Maschinen und Container, w Zahlen
   {t:'abh'} Schlag und {t:'abt'} Rammen kommen von Gästen.
   Gast in einer Abrissmaschine: {t:'sma'} will rein (kauf: aus der gemeinsamen Kasse), wer drinsitzt steht in f [Nummer, laufende Nummer], {t:'smz'} meldet Stelle und Eingaben, {t:'smh'} Container, {t:'smb'} steigt aus.
   Der Gast rechnet Fahrt und Arm für sein Bild, der Gastgeber zieht seine Maschine hinterher und macht mit denselben Eingaben alles, was zählt */
const ANM=[lul,bro,ber,aro],ANQ=new THREE.Quaternion(),anS=new Float32Array(sch.length*3),anSt=new Uint8Array(sch.length);let anFK='',anQ=0,anFT=0,anZT=0,anT=0,anW=0,anNr=0,anK='',anZiel=null,anOrt=[];
/* Neuer Gast oder neue Welt: alles noch mal schicken */
function anVoll(){anNr=0;anK='';anFK='';anSt.fill(255);anS.fill(1e9);for(const o of abL)o.gs=null}
/* Häuser haben feste Nummern: Altbauten nach ALTBAU, freie Bauplätze ab 100 */
const anVonNr=n=>abL.find(o=>o.nr===n);
const anBits=o=>{let s='';for(let i=0;i<o.n;i+=4){let v=0;for(let k=0;k<4;k++)if(o.T[i+k]&&o.T[i+k].st===2)v|=1<<k;s+=v.toString(16)}return s};
const anBe=b=>!b?-1:b.id>9&&b.id<100?b.id:b.o&&(b.o.park||V.includes(b.o))?1000+flMid(b.o):-1;
const anBehaelter=n=>{if(n<1000)return sbVon(n);const o=flObj(n-1000);if(!o)return null;if(o.park)return sbKopie(o);return SBE.find(b=>b.o===o)||null};
const anPose=m=>{const q=ANQ.setFromEuler(m.root.rotation),p=[m.x,m.y,m.z,q.x,q.y,q.z,q.w];if(m===ber)p.push(m.sl,m.lu,m.h?m.h.x:m.x,m.h?m.h.y:m.y,m.h?m.h.z:m.z,m.zi||0,m.h?m.h.a:0,m.h?m.h.b:0,m.h?m.h.c:0,m.seil,+m.an);else if(m===aro)p.push(m.kipp,m.u,m.cont?m.cont.i:-1,m.v,0,0,0,0,0,0,0);else p.push(m.oben.rotation.y,m.a1.rotation.z,m.a2.rotation.z,m.a3.rotation.z,m.zange.a.rotation.z,m.gz||0,m.w,m.rr,m.ry,m.phi,0);return p.map(auf3)};
const anMulde=m=>{const q=m.g.quaternion;return[m.x,m.y,m.z,q.x,q.y,q.z,q.w,m.kl.rotation.z].map(auf3)};
/* Gastgeber */
function anSenden(){const m={t:'abr'};let da=false;
  const n=[];for(const k of abK)if(k.nr>anNr){const t=k.t[0],o=k.o;n.push([k.nr,o.nr,auf3(o.x+t.c[0]-t.off.x),auf3(o.y+t.c[1]-t.off.y),auf3(o.z+t.c[2]-t.off.z),k.t.map(q=>q.i)])}anNr=abZeitN;if(n.length){m.n=n;da=true}
  if(abK.length){const f=new Float32Array(abK.length*11);abK.forEach((k,i)=>f.set([k.nr,k.p.x,k.p.y,k.p.z,k.q.x,k.q.y,k.q.z,k.q.w,k.hg?0:k.v.x,k.hg?0:k.v.y,k.hg?0:k.v.z],i*11));m.k=f;da=true;m.a=1;anSenden.war=true}else if(anSenden.war){anSenden.war=false;m.k=new Float32Array(0);da=true}
  const g=[],b=[];abL.forEach(o=>{if(o.bau)return;const j=o.nr,B=()=>b.push(o.platz?[j,anBits(o),o.platz.key]:[j,anBits(o)]);if(!o.gs){o.gs=new Uint8Array(o.n);for(const t of o.T)if(t.st===2)o.gs[t.i]=1;B();return}const l=[];let heil=false;for(const t of o.T){const w=t.st===2?1:0;if(w===o.gs[t.i])continue;o.gs[t.i]=w;if(w)l.push(t.i);else heil=true}if(heil)B();else if(l.length)g.push([j,l])});if(g.length){m.g=g;da=true}if(b.length){m.b=b;da=true}
  const s=[];for(const q of sch){const i=q.i,neu=anSt[i]!==q.st;if(q.st===0){if(neu){anSt[i]=0;s.push(i,0,0,0,0,0,0,0)}continue}const be=q.st===FAEHRT?anBe(q.be):q.st===LIEGEN&&q.schlaf?1:0,x=q.st===FAEHRT?be:q.x;if(!neu&&(q.st===ANLAGE||anS[i*3]===Math.fround(x)&&anS[i*3+1]===Math.fround(q.st===FAEHRT?0:q.z)&&anS[i*3+2]===Math.fround(q.v+be)))continue;anSt[i]=q.st;anS[i*3]=x;anS[i*3+1]=q.st===FAEHRT?0:q.z;anS[i*3+2]=q.v+be;s.push(i,q.st,q.t,q.v,q.x,q.y,q.z,be)}if(s.length){m.s=new Float32Array(s);da=true}
  const ma=[ANM.map(anPose),MU.map(anMulde)],mk=JSON.stringify(ma);if(mk!==anK){anK=mk;m.m=ma;da=true}
  const fz=[ANM.map(q=>q===smIch?[0,0]:q.fahrer!=null?[q.fahrer,q.fq]:[-1,0]),S.abm||[]],fk=JSON.stringify(fz);if(fk!==anFK){anFK=fk;m.f=fz;da=true}
  if((anW-=.1)<0){anW=1;m.w=[(W.rec||[0,0,0,0]).map(auf3),auf3(S.schutt||0),W.bunt?1:0];da=true}if(da)netzSag(m)}
/* Gast */
const anListe=(l,n)=>Array.isArray(l)?l.slice(0,n):[],anFloat=d=>{if(!d)return null;const f=d instanceof ArrayBuffer?new Float32Array(d):d instanceof Float32Array?d:d.buffer?new Float32Array(d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength)):null;return f&&f.every(Number.isFinite)?f:null};
function anLesen(m){if(map!==10||abW!==W)return;
  for(const e of anListe(m.b,40)){if(!Array.isArray(e)||typeof e[1]!=='string')continue;const o=anVonNr(e[0]);if(e[0]>99){if(typeof e[2]!=='string')continue;bpPost[e[0]]=[e[2],e[1]];if(!o||o.bau||o.platz.key!==e[2])continue}if(o)abLesen(o,e[1])}
  for(const e of anListe(m.n,200)){const o=Array.isArray(e)&&anVonNr(e[1]);if(!o||o.bau||!Array.isArray(e[5])||!e.slice(2,5).every(Number.isFinite)||abK.some(k=>k.nr===e[0]))continue;const t=e[5].map(i=>o.T[i]).filter(q=>q&&q.st!==2);if(!t.length)continue;let gr=0;for(const q of t){if(q.st===0)o.weg++;q.st=1;q.off=new THREE.Vector3(o.x+q.c[0]-e[2],o.y+q.c[1]-e[3],o.z+q.c[2]-e[4]);gr=Math.max(gr,q.off.length()+Math.max(...q.h))}
    const k={o,t,m:1,nr:e[0],gast:1,p:new THREE.Vector3(e[2],e[3],e[4]),q:new THREE.Quaternion(),v:new THREE.Vector3(),w:new THREE.Vector3(),zp:new THREE.Vector3(e[2],e[3],e[4]),zq:new THREE.Quaternion(),gr:gr*1.6,alt:0,hg:null,s:[]};for(const q of t){if(q.k)q.k.t=q.k.t.filter(w=>w!==q);q.k=k}abK.push(k);abGeraeusch(k.p.x,k.p.z,Math.min(9,t.length*.4))}
  const f=anFloat(m.k);if(f){const da=new Set();for(let i=0;i+10<f.length;i+=11){const k=abK.find(q=>q.nr===f[i]);if(!k)continue;da.add(k);k.zp.set(f[i+1],f[i+2],f[i+3]);k.zq.set(f[i+4],f[i+5],f[i+6],f[i+7]).normalize();k.v.set(f[i+8],f[i+9],f[i+10]);if(!k.da){k.da=1;k.p.copy(k.zp);k.q.copy(k.zq)}}for(const k of abK)if(!da.has(k))k.vorbei=1}
  let laut=0,lx=0,lz=0;for(const e of anListe(m.g,20)){const o=Array.isArray(e)&&anVonNr(e[0]);if(!o||o.bau)continue;for(const i of anListe(e[1],o.n)){const t=o.T[i];if(!t||t.st===2)continue;if(t.st===0)o.weg++;const p=abOrt(o,t,abV4),k=t.k;if(k)k.t=k.t.filter(q=>q!==t);laut+=t.v||0;lx=p.x;lz=p.z;abBroesel(o,t,p.x,p.y,p.z,k?k.v:null)}o.wach=2}if(laut>.2)abGeraeusch(lx,lz,Math.min(12,laut*2));
  for(let i=abK.length-1;i>=0;i--)if(abK[i].vorbei||!abK[i].t.length){const k=abK.splice(i,1)[0];for(const t of k.t)if(t.k===k&&t.st===1){t.st=2;t.k=null;abSetz(k.o,t.i)}}
  const s=anFloat(m.s);if(s)for(let i=0;i+7<s.length;i+=8)anBrocken(s[i],s[i+1],s[i+2],s[i+3],s[i+4],s[i+5],s[i+6],s[i+7]);
  if(Array.isArray(m.m)&&m.m.every(l=>Array.isArray(l)&&l.every(p=>Array.isArray(p)&&p.every(Number.isFinite)))&&m.m[0].length===4&&m.m[0].every(p=>p.length===18)&&m.m[1].length===MU.length&&m.m[1].every(p=>p.length===8)){anZiel=m.m;anZT=time}
  if(Array.isArray(m.f)&&Array.isArray(m.f[0])&&m.f[0].length===4&&m.f[0].every(p=>Array.isArray(p)&&p.every(Number.isInteger)))anSitze(m.f);
  if(Array.isArray(m.w)&&Array.isArray(m.w[0])&&m.w[0].length===4){W.rec=m.w[0].map(q=>zahl(q));S.schutt=zahl(m.w[1]);W.bunt=m.w[2]?1:0}}
function anBrocken(i,st,t,v,x,y,z,be){const s=sch[i];if(!s||!(st>=0&&st<4)||!SCH_NAME[t])return;if(s.st&&(st===0||s.t!==t)){if(st===0&&s.st===ANLAGE)return;schWeg(s)}if(!st)return;
  if(!s.st){Object.assign(s,{st:LIEGEN,t,v:clamp(v,.01,9),x,y,z,a:0,b:0,c:0,k:-1,schlaf:false,be:null,ruh:0,alt:0,zu:0});s.nr=++schAnz;schGroesse(s);s.q.set(hash(i,1)-.5,hash(i,2)-.5,hash(i,3)-.5,hash(i,4)-.5).normalize();schRein(s)}else if(Math.abs(s.v-v)>.001){schLoesen(s);s.v=clamp(v,.01,9);schGroesse(s)}
  if(st===FAEHRT){const b=anBehaelter(be);if(s.be===b&&s.st===FAEHRT)return;if(s.be)schAusBe(s);if(b&&b.node()){s.st=LIEGEN;schAuf(s,b)}else{schLoesen(s);s.st=LIEGEN;s.y=-60;s.gast=null;schZeig(s)}return}
  if(s.be)schAusBe(s);if(st===ANLAGE){if(s.st!==ANLAGE){schLoesen(s);s.st=ANLAGE;s.x=x;s.y=y;s.z=z;recL.push({s,t:0,q:0})}return}
  s.st=LIEGEN;if(s.y<-50){s.x=x;s.y=y;s.z=z}schLoesen(s);s.gast=[x,y,z,be===1?1:0];s.a=s.b=s.c=0}
/* Brocken beim Gast: gleitet zur gemeldeten Stelle und rollt dabei */
function schGast(s,dt){const g=s.gast;if(!g)return;const a=s.x,b=s.z,q=1-Math.exp(-14*dt);s.x+=(g[0]-s.x)*q;s.y+=(g[1]-s.y)*q;s.z+=(g[2]-s.z)*q;const dx=s.x-a,dz2=s.z-b,l=Math.hypot(dx,dz2);if(l>.002)s.q.premultiply(schQ.setFromAxisAngle(schA.set(dz2/l,0,-dx/l),Math.min(.5,l/Math.max(.15,s.r))));
  if(g[3]&&Math.abs(g[0]-s.x)+Math.abs(g[1]-s.y)+Math.abs(g[2]-s.z)<.02){s.x=g[0];s.y=g[1];s.z=g[2];s.gast=null;s.schlaf=true;s.gy=rhAt(s.x,s.z);s.k=shK(s.x,s.z);if(s.k>=0)shPlus(s,1)}schZeig(s)}
/* Stücke beim Gast: weiterfliegen und weich nachziehen */
function anFlug(dt){for(const k of abK){k.zp.addScaledVector(k.v,dt);k.p.addScaledVector(k.v,dt).lerp(k.zp,1-Math.exp(-12*dt));k.q.slerp(k.zq,1-Math.exp(-12*dt));for(const t of k.t)abSetz(k.o,t.i)}}
function anMaschinen(dt){const da=map===10&&!!anZiel;ANM.forEach((m,i)=>{const p=da&&anZiel[0][i],r=m.root;r.visible=!!p;if(!p){if(m.weg)m.weg();return}if(smIch===m)return anEigen(m,p,dt);const q=m.neu||Math.hypot(m.x-p[0],m.z-p[2])>12?1:1-Math.exp(-10*dt),n=(a,b)=>a+(b-a)*q,w=(a,b)=>a+wrap(b-a)*q;const ax=m.x,az=m.z;m.x=n(m.x,p[0]);m.y=n(m.y,p[1]);m.z=n(m.z,p[2]);m.neu=false;r.position.set(m.x,m.y,m.z);r.quaternion.slerp(ANQ.set(p[3],p[4],p[5],p[6]),q);m.yaw=anYaw(r.quaternion);m.v=0;
    if(m===ber){m.an=!!p[17];m.seil=n(m.seil,p[16]);Object.assign(m.h||{},{a:p[13],b:p[14],c:p[15]});m.sl=w(m.sl,p[7]);m.lu=n(m.lu,p[8]);if(!m.h||q===1)m.h={x:p[9],y:p[10],z:p[11],a:0,b:0,c:0};m.h.x=n(m.h.x,p[9]);m.h.y=n(m.h.y,p[10]);m.h.z=n(m.h.z,p[11]);m.zi=p[12];m.oben.rotation.y=m.sl;m.a1.rotation.z=m.lu;r.updateMatrixWorld(true);m.a1.localToWorld(krSpitze.set(BER_L+.3,-.35,0));berBild(m)}
    else if(m===aro){m.kipp=n(m.kipp,p[7]);m.u=p[8];m.cont=MU[p[9]]||null;m.haken.rotation.z=p[9]>=0?lerp(1.9,0,m.u):0;const v=clamp(p[10],-20,20);for(const o of m.wh)o.rotation.z-=v*dt/o.r0;r.updateMatrixWorld(true)}
    else{m.oben.rotation.y=m.sl=w(m.oben.rotation.y,p[7]);m.rr=p[14];m.ry=p[15];m.phi=p[16];m.sv=0;m.ziel=null;m.gz=p[12];m.a1.rotation.z=n(m.a1.rotation.z,p[8]);m.a2.rotation.z=n(m.a2.rotation.z,p[9]);m.a3.rotation.z=n(m.a3.rotation.z,p[10]);m.zange.a.rotation.z=n(m.zange.a.rotation.z,p[11]);m.zange.b.rotation.z=-m.zange.a.rotation.z;for(const f of m.greif.f)f.rotation.z=f.v*(.55*(1-p[12])-.05);if(m.w!==p[13]&&m.wz[p[13]]){m.w=p[13];amZeig(m)}r.updateMatrixWorld(true);for(const f of m.heb)f()}});
  MU.forEach((m,i)=>{const p=da&&anZiel[1][i];m.g.visible=!!p;if(!p)return;m.auf=+(anZiel[0][3][9]===i);if(m.auf&&smIch===aro){muAuf(m);m.g.position.set(m.x,m.y,m.z);m.kl.rotation.z=-aro.kipp*1.4;m.g.updateMatrixWorld(true);return}const q=Math.hypot(m.x-p[0],m.z-p[2])>12?1:1-Math.exp(-10*dt);m.x+=(p[0]-m.x)*q;m.y+=(p[1]-m.y)*q;m.z+=(p[2]-m.z)*q;m.g.position.set(m.x,m.y,m.z);m.g.quaternion.slerp(ANQ.set(p[3],p[4],p[5],p[6]),q);m.yaw=anYaw(m.g.quaternion);m.kl.rotation.z=p[7];m.g.updateMatrixWorld(true)})}
function abNetz(dt){if(!NET.an||NET.duell)return;if(NET.gast){if(NET.bereit){anMaschinen(dt);anFahrt(dt)}return}if(map!==10||NET.leute.length<2||(anT-=dt)>0)return;anT=.1;anSenden()}
/* Gastgeber: Treffer und Rempler von Gästen, in vernünftigen Grenzen */
function anVonGast(m){if(map!==10)return;if(m.t==='abh'){const d=m.d;if(Array.isArray(d)&&d.length===8&&d.every(Number.isFinite))abSchlag(d[0],d[1],d[2],clamp(d[3],.1,2.5),clamp(d[4],0,400),clamp(d[5],-9,9),clamp(d[6],-9,9),clamp(d[7],-9,9));return}
  const d=m.d,o=Array.isArray(d)&&d.length===5&&d.every(Number.isFinite)&&anVonNr(d[0]),t=o&&o.T[d[1]];if(!t||t.st||o.bau)return;t.hp-=clamp(d[2],0,900);o.wach=3;if(t.hp<=0)abBrich(o,t.i,clamp(d[3],-9,9),.8,clamp(d[4],-9,9))}
/* Gast rammt: Schaden sammeln und zehnmal die Sekunde melden */
function anRamme(o,t,q,vx,vz){t.nq=(t.nq||0)+q;if((t.nt||0)>time)return;t.nt=time+.1;netzSag({t:'abt',d:[o.nr,t.i,t.nq,vx,vz].map(auf3)});t.nq=0}

/* ---- Gast fährt eine Abrissmaschine ---- */
const anDa=m=>map===10&&!!anZiel&&ANM.includes(m),anVec=new THREE.Vector3(),anYaw=q=>{anVec.set(1,0,0).applyQuaternion(q);return Math.atan2(-anVec.z,anVec.x)};
function anEin(m,kauf){netzSag({t:'sma',i:ANM.indexOf(m),q:++anQ,kauf:kauf?1:0})}
function anAus(){anQ++;netzSag({t:'smb'})}
/* Wer wo sitzt, sagt der Gastgeber. Erst wenn er meine letzte Anfrage bestätigt, geht es rein */
function anSitze(f){S.abm=Array.isArray(f[1])?f[1].filter(i=>ANM.some(m=>m.id===i)):[];ANM.forEach((m,i)=>{const [n,q]=f[0][i],mein=n===NET.nr&&q===anQ;m.fahrer=n<0||n===NET.nr?null:n;if(mein&&smIch!==m){if(fuss.an&&!fuss.auf&&playing&&!NET.duell)smAuf(m,1);else anAus()}else if(smIch===m&&!mein){smAb(true);schalter();hud(true)}})}
/* Meine eigene Maschine: nur übernehmen, was der Gastgeber besser weiß (Kugel, Haken) */
function anEigen(m,p,dt){const q=1-Math.exp(-6*dt);if(m===aro){m.cont=MU[p[9]]||null;m.u=Math.abs(p[8]-m.u)<.02?p[8]:m.u+(p[8]-m.u)*(1-Math.exp(-12*dt));m.ziel=m.u}
  else if(m===ber&&m.h){const a=Math.min(.25,time-anZT),h=m.h;if(Math.hypot(p[9]-h.x,p[11]-h.z)>14)Object.assign(h,{x:p[9],y:p[10],z:p[11]});h.x+=(p[9]+p[13]*a-h.x)*q;h.y+=(p[10]+p[14]*a-h.y)*q;h.z+=(p[11]+p[15]*a-h.z)*q;h.a+=(p[13]-h.a)*q;h.b+=(p[14]-h.b)*q;h.c+=(p[15]-h.c)*q}}
function anFahrt(dt){const k=smIch,i=ANM.indexOf(k);if(i<0||(anFT-=dt)>0)return;anFT=.05;const e=smEin(k,true);
  netzSag({t:'smz',i,q:anQ,p:[k.x,k.z,k.yaw,k.v].map(auf3),e:[auf3(e.t),auf3(e.s),+e.los,+e.auf,+e.runter],z:e.los&&k.ziel?[k.ziel.x,k.ziel.y,k.ziel.z].map(auf3):null,w:k.w|0,b:k===ber?[+k.an,k.sl,k.lu,k.seil].map(auf3):null})}
/* Beim Gastgeber: Post von einem Gast, der fährt oder fahren will */
function anGastFahrt(nr,d,c){if(d.t==='smb')return anFrei(nr);if(map!==10||NET.duell)return;const m=d.t==='smh'?aro:ANM[d.i];if(!m)return;
  if(d.t==='sma'){const sag=x=>schick(c,{t:'toast',x});anFrei(nr);if(!m.da)return;if(smIch===m||m.fahrer!=null)return sag('Da sitzt schon '+(NET.leute.find(l=>l.nr===(smIch===m?0:m.fahrer))?.name||'jemand'));
    if(!abmHat(m)){const p=preis(m.kauf);if(!d.kauf)return;if(S.cash<p)return sag('In der Kasse fehlen '+eur(Math.ceil(p-S.cash)));S.cash-=p;if(!Array.isArray(S.abm))S.abm=[];S.abm.push(m.id);changed=true;const x=m.name+' gehört jetzt euch!';toast(x);netzSag({t:'toast',x})}
    m.fahrer=nr;m.fq=d.q|0;m.ein=m.soll=null;m.v=0;return}
  if(m.fahrer!==nr)return;if(d.t==='smh')return m.hand2(true);
  const z=l=>Array.isArray(l)&&l.every(Number.isFinite);if(d.q!==m.fq||!z(d.p)||d.p.length!==4||!z(d.e)||d.e.length!==5||!inMap(d.p[0],d.p[1],-1))return;
  m.ein={an:true,t:clamp(d.e[0],-1,1),s:clamp(d.e[1],-1,1),los:!!d.e[2],auf:!!d.e[3],runter:!!d.e[4],z:z(d.z)&&d.z.length===3?d.z:null,zeit:time};m.soll={x:d.p[0],z:d.p[1],yaw:d.p[2],v:clamp(d.p[3],-12,12),zeit:time};
  if(m===ber&&z(d.b)&&d.b.length===4){m.an=!!d.b[0];Object.assign(m.soll,{sl:d.b[1],lu:clamp(d.b[2],.5,1.36),seil:clamp(d.b[3],2.2,24)})}
  else if(m.wz&&m.wz[d.w]&&m.w!==d.w&&!schIn.some(q=>q.be===m.beh)){m.w=d.w;m.zu=0;m.beiss=false;amZeig(m)}}
/* Maschine vom Gast dahin ziehen, wo er sie hat */
function anZieh(m,dt){const s=m.soll;if(!s)return;const a=clamp(time-s.zeit,0,.25),[fx,fz]=fwd(s.yaw),x=s.x+fx*s.v*a,y=s.z+fz*s.v*a,q=Math.hypot(x-m.x,y-m.z)>9?1:1-Math.exp(-10*dt);m.x+=(x-m.x)*q;m.z+=(y-m.z)*q;m.yaw+=wrap(s.yaw-m.yaw)*q;m.v+=(s.v-m.v)*q;if(m===ber&&s.lu){m.sl+=wrap(s.sl-m.sl)*q;m.lu+=(s.lu-m.lu)*q;m.seil+=(s.seil-m.seil)*q}}
/* Gast ist ausgestiegen oder weg (ohne Nummer: alle) */
function anFrei(nr){for(const m of ANM)if(m.fahrer!=null&&(nr===undefined||m.fahrer===nr)){m.fahrer=m.ein=m.soll=null;m.v=0;m.ziel=null;if(!NET.gast&&m.da&&smMap===map)smMerk(m)}}
