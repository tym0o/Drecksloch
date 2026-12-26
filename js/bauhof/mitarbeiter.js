/* ---------- Mitarbeiter: Kipperfahrer, Walzenfahrer, Raupenfahrer ----------
   Sie fahren die echten Maschinen: teamFahr(i,dt) setzt TM (Gas, Lenken, Kippen oder Schild) und ruft die normale Fahrsimulation. Sitzt der Spieler selbst drin, machen sie Pause.
   Gespeichert: S.leute=[1 wenn eingestellt, je Platz in TL], W.team=[{an, lade:'silo'|[x,z], ab:[x,z], f:[x,z,l,b,yaw]|'projekt', n:Fuhren oder Bahnen, m:Meldung}, ...].
   Im Mehrspieler rechnet der Gastgeber, Gäste schicken ihre Wünsche als {t:'team'} */
const TL=[{i:3,n:'Kipperfahrer',wer:'Kalle',lohn:45,je:'Fuhre',t:'Pendelt zwischen Laden und Abladen. Am Silo lädt er allein, woanders wartet er, bis du ihn voll machst'},
  {i:4,n:'Walzenfahrer',wer:'Gerda',lohn:12,je:'Bahn',t:'Walzt eine markierte Fläche fest'},{i:1,n:'Raupenfahrer',wer:'Mehmet',lohn:18,je:'Bahn',t:'Zieht eine markierte Fläche glatt'}];
const TM={an:false,t:0,s:0,low:false,soll:null},teamNeu=()=>TL.map(()=>({an:0,lade:'silo',ab:null,f:null,n:0,m:''}));
const teamOrt=a=>Array.isArray(a)&&a.length>=2&&a.slice(0,2).every(Number.isFinite)&&inMap(a[0],a[1],-4)?[+a[0].toFixed(1),+a[1].toFixed(1)]:null;
const teamLies=l=>teamNeu().map((o,n)=>{const q=Array.isArray(l)&&l[n]||{};return{an:q.an?1:0,lade:teamOrt(q.lade)||'silo',ab:teamOrt(q.ab),f:q.f==='projekt'?'projekt':Array.isArray(q.f)&&q.f.length===5&&q.f.every(Number.isFinite)&&inMap(q.f[0],q.f[1],-4)?[q.f[0],q.f[1],clamp(q.f[2],1.5,30),clamp(q.f[3],1.5,30),q.f[4]]:null,n:zahl(q.n)|0,m:typeof q.m==='string'?q.m.replace(/[<>&]/g,'').slice(0,80):''}});
const team=()=>{if(!Array.isArray(W.team)||W.team.length!==TL.length)W.team=teamLies(W.team);return W.team},leute=()=>{if(!Array.isArray(S.leute))S.leute=[];while(S.leute.length<TL.length)S.leute.push(0);return S.leute};
let tRun=TL.map(()=>({st:'neu'}));          // was gerade läuft, nicht gespeichert
const teamSagt=(n,t)=>{const s=TL[n].wer+': '+t;toast(s,3.6);beep([500,640],.06);if(NET.an)netzSag({t:'toast',x:s})};
function teamMelden(n,t){const o=team()[n];o.m=t;tRun[n]={st:'ruf',t:0,x:V[TL[n].i].x,z:V[TL[n].i].z};changed=true;teamSagt(n,t);firmaMalenSanft()}

/* ---- Wegsuche: Raster mit 3,2 m, darauf A*. Steil, weich, nass, Wände, Bäume, Felsen und geparkte Maschinen zählen mit ---- */
const TQ=3.2,TRN=Math.floor(2*H/TQ),tX=i=>-H+(i+.5)*TQ,tZ=j=>Z0+(j+.5)*TQ,tI=x=>clamp((x+H)/TQ|0,0,TRN-1),tJ=z=>clamp((z-Z0)/TQ|0,0,TRN-1);
const tZu=new Uint8Array(TRN*TRN),tKo=new Float32Array(TRN*TRN),tG=new Float32Array(TRN*TRN),tVon=new Int32Array(TRN*TRN),tHe=new Float32Array(TRN*TRN);
function teamSperren(v,extra){tZu.fill(0);const r=1.5*v.g+.45,zu=(x,z,l,b,yaw=0)=>{const R=Math.hypot(l,b)+r,k=bauKasten({x,z,l,b,yaw});for(let j=tJ(z-R);j<=tJ(z+R);j++)for(let i=tI(x-R);i<=tI(x+R);i++)if(drinK(k,tX(i),tZ(j),r))tZu[j*TRN+i]=1};
  for(const o of BAUTEN)if(v.y<(o.h||9))zu(o.x,o.z,o.l,o.b,o.yaw||0);for(const o of HARTE)zu(o.x,o.z,o.r*.8,o.r*.8);for(const f of felsen)if(felsDa(f))zu(f.x,f.z,f.r*.8,f.r*.8);for(const t of wald)if(!t.st)zu(t.x,t.z,.3,.3);for(const s of steine)if(s.st===FREI&&s.v>.4)zu(s.x,s.z,.5,.5);
  V.forEach((o,i)=>{if(o!==v){const s=STOSS[i];zu(o.x,o.z,(s[0]+s[1])/2*o.g,s[2]*o.g,o.yaw)}});if(Math.abs(truck.x)<H)zu(truck.x,truck.z,6,1.4);zu(te.x,te.z,3.4,1.5,te.yaw);for(const [x,z] of extra||[])zu(x,z,1.4,1.4)}
/* Wie schwer ist ein Feld? 0 heißt: geht nicht */
let tLax=0; // 1: zweiter Versuch, steiler und weicher erlaubt, dafür teuer
function teamKosten(q,v,sperr){if(tKo[q]>=0)return tKo[q];const x=tX(q%TRN),z=tZ(q/TRN|0),k=cell(x,z);if(k<0||tZu[q]||Math.abs(x)>H-6||z>Z1-6||z<(RIESE?Z0+8:-44))return tKo[q]=0;const a=hAt(x-1.5,z),b=hAt(x+1.5,z),c=hAt(x,z-1.5),d=hAt(x,z+1.5),s=Math.hypot(b-a,d-c)/3,y0=hAt(x,z),luft=dkN&&dk[k]>-50,knick=Math.max(Math.abs(a+b-2*y0),Math.abs(c+d-2*y0)),w=Math.max(softK(k),softK(cell(x+1.2,z)),softK(cell(x-1.2,z)));
  const lx=1+tLax*.45;if(s>(v===dz?.6:v===wz?.42:.34)*lx||knick>(v===dz?1.4:v===wz?1:.75)*lx||!luft&&wd[k]>(v===dz?.6:.3)*lx||w>(cheat.fest?2:.28+tLax*.17))return tKo[q]=0;tHe[q]=y0;const be=belag(k);return tKo[q]=1+s*7+knick*1.2+w*10+(wd[k]>.05?2:0)-(be?.3+.08*be:0)}
const TS=1.6; // Abstand der Wegpunkte nach dem Glätten
function teamWeg(v,x,z,extra,nahe=9){tLax=0;const w=teamWeg1(v,x,z,extra,nahe);if(w)return w;tLax=1;const w2=teamWeg1(v,x,z,extra,nahe);tLax=0;return w2}
/* Rasterwege haben Ecken, davon schlingert jeder Laster. Gerade durchziehen, wo es frei und nicht teurer ist, dann in gleichmäßige Punkte teilen */
function teamGlatt(l,v){const gerade=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/1.2));let ko=0,y=null;for(let i=0;i<=n;i++){const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n),q=tJ(z)*TRN+tI(x),c=i||tKo[q]>0?teamKosten(q,v):1;if(!c)return 1e9;const y1=hAt(x,z);if(y!==null&&Math.abs(y1-y)/(L/n)>(v===dz?.6:v===wz?.45:.36)*(1+tLax*.45))return 1e9;y=y1;ko+=c}return ko/(n+1)*L};
  const o=[l[0]],su=[0];for(let i=1;i<l.length;i++)su.push(su[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1])*teamKosten(tJ(l[i][1])*TRN+tI(l[i][0]),v));let i=0;while(i<l.length-1){let j=Math.min(l.length-1,i+26);while(j>i+1&&gerade(l[i],l[j])>(su[j]-su[i])*1.06+.5)j--;o.push(l[j]);i=j}
  const f=[];for(let i=0;i<o.length-1;i++){const a=o[i],b=o[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/TS));for(let k=0;k<n;k++)f.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}f.push(o[o.length-1]);
  for(let d=0;d<3;d++)for(let i=1;i<f.length-1;i++){const x=(f[i-1][0]+f[i][0]*2+f[i+1][0])/4,z=(f[i-1][1]+f[i][1]*2+f[i+1][1])/4;if(teamKosten(tJ(z)*TRN+tI(x),v))f[i]=[x,z]}return f}
function teamWeg1(v,x,z,extra,nahe){teamSperren(v,extra);tKo.fill(-1);tG.fill(1e9);const st=tJ(v.z)*TRN+tI(v.x);let zi=tJ(z)*TRN+tI(x);tKo[st]=1;tHe[st]=h[cell(tX(st%TRN),tZ(st/TRN|0))]??0;
  if(!teamKosten(zi,v)){let b=-1,bd=nahe;for(let j=tJ(z-nahe);j<=tJ(z+nahe);j++)for(let i=tI(x-nahe);i<=tI(x+nahe);i++){const d=Math.hypot(tX(i)-x,tZ(j)-z),q=j*TRN+i;if(d<bd&&teamKosten(q,v)){bd=d;b=q}}if(b<0)return null;zi=b}
  const zx=zi%TRN,zj=zi/TRN|0,heap=[[0,st]],rein=e=>{let i=heap.length;heap.push(e);while(i){const p=i-1>>1;if(heap[p][0]<=e[0])break;heap[i]=heap[p];i=p}heap[i]=e},raus=()=>{const a=heap[0],e=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=e[0])break;heap[i]=heap[c];i=c}heap[i]=e}return a};
  tG[st]=0;tVon[st]=-1;let n=0;while(heap.length&&n++<30000){const [,q]=raus();if(q===zi){const l=[];for(let p=q;p>=0;p=tVon[p])l.push([tX(p%TRN),tZ(p/TRN|0)]);l.reverse();return teamGlatt(l,v)}if(tG[q]<0)continue;const g=tG[q],i=q%TRN,j=q/TRN|0;tG[q]=-1;
    for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b||i+a<0||j+b<0||i+a>=TRN||j+b>=TRN)continue;const p=(j+b)*TRN+i+a;if(tG[p]<0)continue;const c=teamKosten(p,v);if(!c||a&&b&&(!teamKosten(q+a,v)||!teamKosten(q+b*TRN,v)))continue;const l=Math.hypot(a,b);if(Math.abs(tHe[p]-tHe[q])/(l*TQ)>(v===dz?.55:v===wz?.4:.3))continue;const e=g+c*l;if(e<tG[p]){tG[p]=e;tVon[p]=q;rein([e+Math.hypot(i+a-zx,j+b-zj)*.62,p])}}}
  return null}

/* ---- Fahren ---- */
/* Auf einen Punkt zu. rueck: rückwärts. Ketten drehen auf der Stelle, Räder setzen zurück, wenn das Ziel hinter ihnen liegt */
function teamLenk(r,v,x,z,tempo,dt,rueck){const kette=v===dz,yaw=rueck?Math.atan2(v.z-z,-(v.x-x))+Math.PI:Math.atan2(-(z-v.z),x-v.x);let e=rueck?wrap(Math.atan2(z-v.z,-(x-v.x))-v.yaw):wrap(yaw-v.yaw);
  if(rueck){TM.t=-tempo*clamp(1.1-Math.abs(e)*.7,.35,1);TM.s=kette?clamp(e*2.5,-1,1):-clamp(e*3,-1,1);return e}
  if(kette){TM.t=Math.abs(e)>.6?0:tempo*clamp(1.1-Math.abs(e),.3,1);TM.s=clamp(e*2.2,-1,1);return e}
  if(r.zur>0){r.zur-=dt;TM.t=-.7;TM.s=-(r.zs||Math.sign(e))*clamp(Math.abs(e)*2,.5,1);if(Math.abs(e)<.45||!teamFrei(v,false))r.zur=0;return e}if(Math.abs(e)>1.5||Math.abs(e)>.9&&Math.hypot(x-v.x,z-v.z)<7*v.g){r.zur=4.2;r.zs=Math.sign(e);return e}
  TM.t=tempo*clamp(1.15-Math.abs(e)*.8,.28,1);TM.s=clamp(e*2.4,-1,1);return e}
/* Steht was im Weg? Andere Maschinen, der Laster und Fußgänger */
function teamFrei(v,vor){const [fx,fz]=fwd(v.yaw),b=1.5*v.g+.5,l=(vor?4.6:4.2)*v.g,da=(x,z,r)=>{const dx=x-v.x,dz2=z-v.z,a=(dx*fx+dz2*fz)*(vor?1:-1),q=Math.abs(dz2*fx-dx*fz);return a>0&&a<l+r+2.5&&q<b+r};
  for(const o of V)if(o!==v&&da(o.x,o.z,o.rad*.8))return false;if(da(truck.x,truck.z,3))return false;if(fuss.an&&da(fuss.x,fuss.z,.4))return false;return !fussLeute().some(p=>da(p.x,p.z,.4))}
/* Folgt r.weg, true wenn angekommen */
function teamFolgen(r,v,dt,ende=2.2){const l=r.weg;if(!l||!l.length)return true;let k=r.k||0,bd=1e9;for(let i=k;i<Math.min(l.length,k+14);i++){const d=Math.hypot(l[i][0]-v.x,l[i][1]-v.z);if(d<bd){bd=d;r.k=i}}k=r.k;
  const e=l.length-1,E=l[e],de=Math.hypot(E[0]-v.x,E[1]-v.z);if(k>=e-3&&de<ende)return true;const L=(v===kp?5.2:3.6)*Math.min(1.6,v.g)+Math.abs(v.v)*.45,p=l[Math.min(e,k+Math.ceil(L/TS))],q=l[Math.min(e,k+Math.ceil(L*2/TS))]; // vorausschauen: hinter der Kurve
  const kn=Math.abs(wrap(Math.atan2(q[1]-p[1]||1e-6,q[0]-p[0]||1e-6)-Math.atan2(p[1]-v.z,p[0]-v.x)));teamLenk(r,v,p[0],p[1],clamp((e-k)*TS*.11,.4,1)*(p===q?1:clamp(1.1-kn*.45,.45,1)),dt);return false}
/* Kommt er nicht voran, versucht er es dreimal selbst: zurücksetzen, neuen Weg suchen. Danach meldet er sich */
function teamHakt(n,r,v,dt){if(v.fest&&!(r.frei>0)){r.matsch=(r.matsch||0)+dt;TM.t=Math.sin(time*1.4)>0?1:-1;TM.s=Math.sin(time*2.3);if(r.matsch>14){teamMelden(n,'Ich steck im Matsch! Zieh mich mit der Seilwinde raus');return true}return true}r.matsch=0;
  if(r.frei>0){r.frei-=dt;TM.t=r.fr;TM.s=r.fs;return true}
  if(Math.hypot(v.x-(r.hx??-999),v.z-(r.hz??-999))>1.2||Math.abs(wrap(v.yaw-(r.hy||0)))>.5){r.hx=v.x;r.hz=v.z;r.hy=v.yaw;r.ht=0;return false}if((r.ht=(r.ht||0)+dt)<4.5)return false;
  r.ht=0;r.vers=(r.vers||0)+1;if(r.vers>3){teamMelden(n,'Ich komm nicht weiter. Schau mal, was da im Weg ist');return true}
  const [fx,fz]=fwd(v.yaw),vor=r.vers%2;(r.sperr=r.sperr||[]).push([v.x+fx*5*v.g*(vor?1:-1),v.z+fz*5*v.g*(vor?1:-1)]);r.frei=2.4;r.fr=vor?-.8:.8;r.fs=Math.random()<.5?-.7:.7;r.weg=null;return true}
const teamLohn=(n,o)=>{const c=preis(TL[n].lohn);if(S.cash<c){teamMelden(n,'Kein Geld, keine Arbeit. Füll erst mal die Kasse');return false}S.cash-=c;o.n++;changed=true;hud(true);return true};

/* ---- Kipper: laden, hinfahren, wenden, rückwärts ran, abkippen ---- */
function teamKipper(n,o0,r,v,dt){const mat=o0.ab&&fuTeam(o0),o=mat?{get n(){return o0.n},set n(x){o0.n=x},lade:LAGERP,ab:fuOrt(mat.d),set m(x){o0.m=x},get m(){return o0.m},set an(x){o0.an=x},get an(){return o0.an}}:o0,g=v.g,silo=o.lade==='silo',dick=g>1.35,LP=silo?dick?[SILO.x,-17]:[SILO.x,-32.4]:o.lade,[fx,fz]=fwd(v.yaw),zu=p=>Math.hypot(p[0]-v.x,p[1]-v.z),gehe=(st,x,z,nahe)=>{const w=teamWeg(v,x,z,r.sperr,nahe);if(!w){if(r.sperr&&r.sperr.length){r.sperr=[];return}teamMelden(n,st==='hin'?'Ich find keinen Weg zum Laden. Mach mir den Weg frei':'Ich find keinen Weg zum Abladen. Mach mir den Weg frei');return}r.weg=w;r.k=0;r.st=st;r.sperr=[]};
  if(!o.ab)return teamMelden(n,'Wo soll ich abladen? Stell dich hin und drück „Hier abladen“');
  switch(r.st){
   case'neu':r.vers=0;if(v.holz.length)return teamMelden(n,'Da liegt Holz drauf. Räum erst die Mulde leer');if(fuAuf(v)||v.load>(mat?.01:v.cap*.5))gehe('ab',o.ab[0],o.ab[1],14);else if(silo)gehe('hin',SILO.x,dick?-14:-27.5,9);else gehe('hin',LP[0],LP[1],12);return;
   case'hin':if(teamHakt(n,r,v,dt))return;if(!r.weg){r.st='neu';return}if(teamFolgen(r,v,dt,silo?3:3.4))r.st=silo&&!dick?'rein':'lad',r.t=0;return;
   case'rein':{if(teamHakt(n,r,v,dt))return;const e=Math.abs(wrap(Math.PI/2-v.yaw));if(v.z<LP[1]+.4||v.load>v.cap*.9){r.st='lad';r.t=0;return}
     /* auf der Mittellinie rein. Steht er schief davor, rückwärts raus und nochmal */const dx=Math.abs(v.x-SILO.x);if(r.weit){teamLenk(r,v,SILO.x,v.z+9,.6,dt,true);if(v.z>-15&&e<.25&&dx<1.2||v.z>-7)r.weit=false}else{teamLenk(r,v,SILO.x,v.z-6,.5,dt);r.zur=0;if(e>1.2||v.z<-25.5&&(dx>.9||e>.3))r.weit=true}if(!teamFrei(v,!r.weit)&&truck.v)TM.t=0;return}
   case'lad':r.weit=false;r.t+=dt;TM.t=0;if(mat){if(W.fuhre&&!fuAuf(v))return teamMelden(n,'Das Material liegt noch auf einem anderen Kipper. Bring das erst weg');if(W.fuhre){r.vers=0;r.st='ab0';r.t=0}else if(r.t>1.5){if(fuWill(mat))fuLaden(mat);if(!W.fuhre)r.st='neu'}return}if(Math.abs(v.v)>.1)r.t0=0;if(v.load>(r.l0||0)+.02){r.l0=v.load;r.t=0}if(v.load>=v.cap*.94||v.load>v.cap*.15&&r.t>25){r.l0=0;r.vers=0;r.st=silo&&!dick?'raus':'ab0';r.t=0}else if(silo&&r.t>6){r.l0=0;r.st='neu'}return;
   case'raus':TM.t=-.6;TM.s=clamp(wrap(v.yaw-Math.PI/2)*2,-1,1);if(!teamFrei(v,false)){TM.t=0;if((r.wt=(r.wt||0)+dt)>9){r.wt=0;r.st='ab0'}return}r.wt=0;if(v.z>-24.5||(r.t+=dt)>9)r.st='ab0';return;
   case'ab0':return gehe('ab',o.ab[0],o.ab[1],14);
   case'ab':{if(teamHakt(n,r,v,dt))return;if(!r.weg){r.st='ab0';return}const a=r.weg[Math.max(0,r.weg.length-1-Math.ceil(13*g/TS))];if(teamFolgen(r,v,dt,4)||zu(a)<3.5*g&&zu(o.ab)<17*g){r.st='dreh';r.t=0;r.y=Math.atan2(-(v.z-o.ab[1]),v.x-o.ab[0]);r.vor=true;r.s=0}return}
   case'dreh':{if(teamHakt(n,r,v,dt))return;r.y=Math.atan2(-(v.z-o.ab[1]),v.x-o.ab[0]);const e=wrap(r.y-v.yaw);r.t+=dt;if(Math.abs(e)<.3||r.t>40){r.st='ran';r.t=0;return}
     /* abwechselnd vor und zurück, bis das Heck zum Haufen zeigt */const k=cell(v.x+fx*(r.vor?6:-6)*g,v.z+fz*(r.vor?6:-6)*g),gut=k>=0&&Math.abs(h[k]-v.y)<1.5&&softK(k)<.3&&wd[k]<.3&&teamFrei(v,r.vor);r.s+=Math.abs(v.v)*dt;if(r.s>5.5*g||!gut&&r.s>.6){r.vor=!r.vor;r.s=0}TM.t=r.vor?.5:-.5;TM.s=Math.sign(e)*(r.vor?1:-1);return}
   case'ran':{const frei=teamFrei(v,false);if(frei){r.t+=dt;r.wt=0}else if((r.wt=(r.wt||0)+dt)>6&&!r.ws){r.ws=1;teamSagt(n,'Ich will da abladen. Mach mal Platz')}const d=zu(o.ab),k=cell(v.x-fx*(5.8*g),v.z-fz*(5.8*g)),y=k<0?v.y:h[k],rand=k<0||y-v.y>.75||v.y-y>.8||softK(k)>.3||wd[k]>.2;teamLenk(r,v,o.ab[0],o.ab[1],.42,dt,true);if(!frei){TM.t=Math.abs(v.v)>.25?-Math.sign(v.v)*.6:0;TM.s=0;if(r.wt>45){r.wt=r.ws=0;teamMelden(n,'Da steht was, wo ich abladen soll')}return}if(r.t>14&&d>8*g&&(r.nochmal=(r.nochmal||0)+1)<3){r.st='ab0';r.t=0;return}if(d<4.7*g||rand||r.t>14||v.fest){r.st='kipp';r.t=0;r.ws=r.nochmal=0;TM.t=0}return}
   case'kipp':r.t+=dt;TM.low=true;TM.t=r.t>5&&v.load>0&&r.t%3<1?.25:0;if(v.load<=.01&&!fuAuf(v)||r.t>16){if(!teamLohn(n,o))return;r.st='weg';r.t=0}return;
   case'weg':r.t+=dt;TM.t=.55;TM.s=0;if(!teamFrei(v,true)&&r.t<6)TM.t=0;if(r.t>2.6||teamHakt(n,r,v,dt)){r.st='neu';r.sperr=[]}return}}

/* ---- Walze und Raupe: eine Fläche in Bahnen ---- */
function teamZone(o){if(o.f==='projekt'){const r=pjAktiv();if(!r)return null;const s=pjSt(r),n=r.d.schritte.length,q=r.zonen[Math.min(s.s,n-1)];return q&&s.s<n?q:null}return o.f?pjZone([...o.f,0]):null}
const teamMitte=q=>{let s=0;for(const k of q.k)s+=h[k];return s/Math.max(1,q.k.length)};
function teamFlaeche(n,o,r,v,dt){const raupe=v===dz,g=v.g;if(r.st==='neu'){if(o.f==='projekt'){const p=pjAktiv(),s=p&&p.d.schritte[pjSt(p).s];if(p&&!(s&&(raupe?['hoch','platt','teer']:['fest','teer']).includes(s.art))){o.m='Wartet, bis auf der Baustelle was zu tun ist';return}o.m=''}const q=teamZone(o);if(!q||!q.k.length)return teamMelden(n,o.f==='projekt'?'Auf der Baustelle ist grad nichts für mich':'Welche Fläche? Markier mir zwei Ecken');r.q=q;r.quer=q.b>q.l;r.L=r.quer?q.b:q.l;r.B=r.quer?q.l:q.b;r.art=o.f==='projekt'?pjAktiv().d.id+pjSt(pjAktiv()).s:'';r.y=o.f==='projekt'?null:teamMitte(q);const w=(raupe?3.3:2)*g;r.nb=Math.max(1,Math.ceil(Math.max(0,r.B*2-(raupe?3.6:2.2)*g)/w)+1);r.b=0;r.runde=0;r.sinn=1;r.um=0;r.st='an';r.vers=0}
  if(o.f==='projekt'&&r.art!==(a=>a?a.d.id+pjSt(a).s:'')(pjAktiv())){r.st='neu';return}
  const q=r.q,P=(u,w)=>{const a=r.quer?w:u,b=r.quer?u:w;return[q.x+a*q.c+b*q.s,q.z-a*q.s+b*q.c]},quer=b=>r.nb<2?0:lerp(-1,1,b/(r.nb-1))*Math.max(0,r.B-(raupe?1.7:1.1)*g),rand=r.L+(raupe?1.6:2.4)*g,[vx,vz]=P(-rand*r.sinn,quer(r.b)),[ex2,ez2]=P(rand*r.sinn,quer(r.b)),ry=Math.atan2(-(ez2-vz),ex2-vx);
  const lage=(v.x-vx)*Math.cos(ry)-(v.z-vz)*Math.sin(ry),lang=2*rand;
  const rest=()=>{let z=0;for(let i=0;i<q.k.length;i++){const k=q.k[i],y=r.y??q.soll[i];if(raupe?Math.abs(h[k]-y)<.24:comp[k]>=.9||road[k])z++}return z/q.k.length};
  switch(r.st){
   case'an':{const p=P(-(rand+1)*r.sinn,quer(r.b));if(Math.hypot(v.x-p[0],v.z-p[1])<6){r.st='stell';r.t=0;return}if(!r.weg){const w=teamWeg(v,p[0],p[1],r.sperr,10);if(!w){if(r.sperr&&r.sperr.length){r.sperr=[];return}if(!r.um){r.um=1;r.sinn*=-1;return}return teamMelden(n,'Da komm ich nicht hin')}r.weg=w;r.k=0}if(teamHakt(n,r,v,dt))return;if(teamFolgen(r,v,dt,3)){r.st='stell';r.t=0}return}
   case'stell':{ /* an den Anfang der Bahn, Nase in Fahrtrichtung */r.weg=null;r.t+=dt;const e=wrap(ry-v.yaw),off=(v.x-vx)*Math.sin(ry)+(v.z-vz)*Math.cos(ry);if(teamHakt(n,r,v,dt))return;if(Math.abs(e)<.12&&Math.abs(off)<.5&&lage<2.5){r.st='vor';r.t=0;return}
     if(raupe){if(Math.hypot(v.x-vx,v.z-vz)>1.3&&lage>1.5||Math.abs(off)>.5){if(lage<1&&Math.abs(e)<.9&&Math.abs(off)<2.5&&r.t>6){r.st='vor';return}const tx=vx-Math.cos(ry)*1.5,tz=vz+Math.sin(ry)*1.5;teamLenk(r,v,tx,tz,.7,dt,Math.abs(wrap(Math.atan2(-(tz-v.z),tx-v.x)-v.yaw))>1.57)}else{TM.t=0;TM.s=clamp(e*2.5,-1,1)}return}
     if(r.t>16||Math.abs(e)<.5&&lage<1){r.st='vor';r.t=0;return}if(Math.abs(e)>2.2){/* verkehrt herum: dann eben andersrum walzen */r.sinn*=-1;r.t=0;return}teamLenk(r,v,vx-Math.cos(ry)*2,vz+Math.sin(ry)*2,.5,dt,Math.abs(wrap(Math.atan2(-(vz-v.z),vx-v.x)-v.yaw))>1.57);return}
   case'vor':{if(teamHakt(n,r,v,dt))return;const z=Math.min(lang+3,Math.max(lage,0)+5);teamLenk(r,v,vx+Math.cos(ry)*z,vz-Math.sin(ry)*z,raupe?.8:.75,dt);r.zur=0;if(!teamFrei(v,true))TM.t=0;if(raupe){TM.low=lage>(-.5)&&lage<lang+1;TM.soll=r.y}if(lage>lang-(raupe?2.5*g:0)){if(!teamLohn(n,o))return;if(r.y!==null&&r.b===r.nb-1)r.y=teamMitte(q)-.01;const f=rest();r.vers=0;r.alt=r.b;r.b++;if(r.b>=r.nb){r.b=0;r.runde++;
         if(f>=.95||r.runde>=(raupe?8:5)){const war=r.runde;r.st='neu';if(o.f==='projekt'&&f<.95&&war<9){teamMelden(n,raupe?'Besser krieg ich es nicht hin. Da fehlt Erde oder es ist zu viel da':'Fester wird das nicht');return}o.an=0;o.m='Fertig!';teamSagt(n,raupe?'Fläche ist glatt':'Fläche ist fest');firmaMalenSanft();return}}r.st='rueck'}return}
   case'rueck':{ /* zurück, dabei auf die nächste Bahn rüber */if(teamHakt(n,r,v,dt))return;if(lage<.6){r.st='stell';r.t=0;return}const z=Math.max(-2,lage-6);teamLenk(r,v,vx+Math.cos(ry)*z,vz-Math.sin(ry)*z,raupe?.9:.75,dt,true);if(!teamFrei(v,false))TM.t=0;return}}}

/* Läuft statt der normalen Fahrsimulation. false heißt: gerade kein Mitarbeiter drauf */
function teamFahr(i,dt){const n=TL.findIndex(t=>t.i===i);if(n<0||!playing||paused&&!NET.an||!leute()[n])return false;const o=team()[n],r=tRun[n],v=V[i];if(!o.an){r.st='neu';return false}if(cur===i&&!fuss.an||NET.an&&NET.sitze[i]!=null){r.st='neu';r.weg=null;return false}
  TM.t=TM.s=0;TM.low=false;TM.soll=null;if(r.st==='ruf'){r.t+=dt;if(Math.hypot(v.x-r.x,v.z-r.z)>1.5&&!v.fest||r.t>45&&!v.fest&&!/Geld|Holz|Fläche|abladen\?|nichts/.test(o.m)){o.m='';tRun[n]={st:'neu'}}}
  else{if(v.aus)v.aus=false;v.hand=false;if(leer0(v)){const c=preis(120);if(S.cash<c)teamMelden(n,'Tank leer und kein Geld für Sprit');else{S.cash-=c;S.tank[i]=1;teamSagt(n,'Hab getankt, '+eur(c))}}if(v.fest&&r.st!=='ruf'){r.frei=0;teamHakt(n,r,v,dt)}else if(n)teamFlaeche(n,o,r,v,dt);else teamKipper(n,o,r,v,dt)}
  const cr=crunch,hy=hydV;TM.an=true;try{FAHRT[i](true,dt)}finally{TM.an=false}const a=nah(v.x,v.z,40);crunch=Math.max(cr,crunch*a*.6);hydV=hy;return true}

/* ---- Markierungen im Gelände und auf der Karte ---- */
const tmG=new THREE.Group();scene.add(tmG);const tmM=[0x4db4ff,0xff9a3c,0xffe27a].map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide}));
const tmP=[0,1].map(i=>{const g=new THREE.Group(),a=new THREE.Mesh(new THREE.RingGeometry(2.2,2.6,36),tmM[i]);a.rotation.x=-Math.PI/2;g.add(a);cyl(.05,3,M.dk,g,0,1.5,0,'y',8);const s=schrift(g,i?'ABLADEN':'LADEN',2,.55,0,2.75,.06,0,'#1f1a15',i?'#ff9a3c':'#4db4ff');s.material.side=THREE.DoubleSide;g.visible=false;tmG.add(g);return g});
const tmF=[1,2].map(n=>{const l=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:n===1?0xffb700:0xffe27a,transparent:true,opacity:.95,fog:false}));l.frustumCulled=false;l.visible=false;tmG.add(l);return l});let tmT=0;
function teamBild(dt){if((tmT-=dt)>0)return;tmT=.5;const t=team(),L=leute(),an=playing&&L[0],p=[an&&t[0].lade!=='silo'?t[0].lade:null,an?t[0].ab:null];tmP.forEach((g,i)=>{g.visible=!!p[i];if(p[i])g.position.set(p[i][0],rhAt(p[i][0],p[i][1])+.15,p[i][1]);g.rotation.y=Math.atan2(cam.position.x-g.position.x,cam.position.z-g.position.z)});
  tmF.forEach((m,i)=>{const o=t[i+1];m.visible=playing&&!!L[i+1]&&Array.isArray(o.f)&&!!o.an;if(!m.visible)return;const q=pjZone([...o.f,0]),l=[],P=(u,v)=>{const x=q.x+u*q.c+v*q.s,z=q.z-u*q.s+v*q.c;return[x,rhAt(x,z)+.15,z]};for(const b of [-q.b,q.b])for(let k=0;k<8;k++)l.push(...P(-q.l+q.l*k/4,b),...P(-q.l+q.l*(k+1)/4,b));for(const u of [-q.l,q.l])for(let k=0;k<8;k++)l.push(...P(u,-q.b+q.b*k/4),...P(u,-q.b+q.b*(k+1)/4));m.geometry.dispose();m.geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(l,3))});
  const ruf=TL.findIndex((_,n)=>L[n]&&t[n].an&&t[n].m&&t[n].m[0]!=='W'),el=$('teamruf');el.hidden=ruf<0;if(ruf>=0)el.textContent=TL[ruf].wer+': '+t[ruf].m}
function karteTeam(punkt){if(!leute()[0])return;const o=team()[0];if(o.lade!=='silo')punkt(o.lade[0],o.lade[1],4.5,'#4db4ff');if(o.ab)punkt(o.ab[0],o.ab[1],4.5,'#ff9a3c');TL.forEach((t,n)=>{if(leute()[n]&&team()[n].an&&team()[n].m&&time%.8<.4)punkt(V[t.i].x,V[t.i].z,8,'#ff5a1f')})}

/* ---- Seite „Firma“, Abschnitt Mitarbeiter ---- */
let tmEcke=[null,null,null];const firmaMalenSanft=()=>{if(!$('menu').hidden&&!$('firmaSeite').hidden&&!fiEnt)firmaMalen()};
FI_TEILE.unshift(()=>'<h3>Mitarbeiter</h3>'+TL.map((t,n)=>{const da=leute()[n],o=team()[n],k=(a,x,x2='')=>`<button data-tu="team" data-n="${n}" data-a="${a}" ${x2}>${x}</button>`;if(!da)return`<div class="row"><span><b>${t.wer}, ${t.n}</b><small>${t.t}. ${eur(preis(t.lohn))} je ${t.je}</small></span>${k('ein','Einstellen')}</div>`;
  const wo=n?(o.f==='projekt'?'Arbeitet auf der Bauprojekt-Fläche':o.f?'Fläche '+Math.round(o.f[2]*2)+' mal '+Math.round(o.f[3]*2)+' m':tmEcke[n]?'Erste Ecke steht. Fahr zur Ecke gegenüber':'Stell dich an eine Ecke und markier sie'):(o.lade==='silo'?'Lädt am Silo':'Lädt am blauen Schild')+(o.ab?', kippt am orangen Schild ab':'. Wo soll er abladen? Stell dich hin');
  return`<div class="row team"><span><b>${t.wer}, ${t.n}</b><small>${o.m?'<em>'+o.m+'</em> ':''}${wo}. ${o.n} ${t.je==='Fuhre'?'Fuhren':'Bahnen'}, ${eur(preis(t.lohn))} je ${t.je}</small></span>${k('an',o.an?'Pause':'Los geht’s',n?o.f?'':'disabled':o.ab?'':'disabled')}<div class="knopfreihe">${n?k('ecke',tmEcke[n]?'Zweite Ecke hier':'Erste Ecke hier')+(pjAktiv()?k('projekt','Bauprojekt-Fläche'):''):k('lade','Hier laden')+k('silo','Am Silo laden')+k('ab','Hier abladen')}${k('aus','Entlassen')}</div></div>`}).join(''));
FI_TU.team=b=>{const n=+b.dataset.n,a=b.dataset.a,o=team()[n],p=trOrt(),ort=[+p.x.toFixed(1),+p.z.toFixed(1)],neu=()=>{tRun[n]={st:'neu'};o.m=''},hof=ort[1]<YARD+3;
  if(a==='ein'){leute()[n]=1;toast(TL[n].wer+' fängt an!',2);beep([440,554,659],.08)}else if(a==='aus'){if(b.textContent!=='Echt jetzt?'){b.textContent='Echt jetzt?';return}leute()[n]=0;o.an=0;o.m='';tmEcke[n]=null}
  else if(a==='an'){o.an=o.an?0:1;neu();if(o.an){const v=V[TL[n].i];panel(null);toast(TL[n].wer+(cur===TL[n].i&&!fuss.an?' legt los, sobald du aussteigst':' legt los'),2.4)}}
  else if(a==='silo'){o.lade='silo';neu()}else if(a==='lade'){if(Math.hypot(ort[0]-SILO.x,ort[1]-SILO.z)<9)o.lade='silo';else o.lade=ort;neu()}
  else if(a==='ab'){if(hof)return toast('Nicht auf dem Bauhof. Fahr auf die Baustelle',2.4);o.ab=ort;neu();toast('Hier kippt '+TL[n].wer+' ab',2)}
  else if(a==='projekt'){o.f='projekt';tmEcke[n]=null;o.an=1;neu()}
  else if(a==='ecke'){if(hof)return toast('Nicht auf dem Bauhof. Fahr auf die Baustelle',2.4);const e=tmEcke[n];if(!e){tmEcke[n]=ort;panel(null);toast('Fahr jetzt zur Ecke gegenüber, dann wieder ins Menü',3)}else{const l=Math.abs(e[0]-ort[0])/2,w=Math.abs(e[1]-ort[1])/2;if(l<1.5||w<1.5)return toast('Zu schmal. Mindestens 3 mal 3 Meter',2.4);if(l>30||w>30)return toast('Zu groß. Höchstens 60 mal 60 Meter',2.4);o.f=[(e[0]+ort[0])/2,(e[1]+ort[1])/2,l,w,0];tmEcke[n]=null;o.an=1;neu();panel(null);toast(TL[n].wer+' legt los',2)}}
  changed=true;if(NET.gast)netzSag({t:'team',n,da:leute()[n],o});else save();firmaMalenSanft()};
/* Wunsch von einem Gast */
function teamVonGast(m){if(!TL[m.n])return;leute()[m.n]=m.da?1:0;const l=[];l[m.n]=m.o;W.team=team();W.team[m.n]=teamLies(l)[m.n];W.team[m.n].m='';tRun[m.n]={st:'neu'};changed=true}
const teamDress=()=>{tRun=TL.map(()=>({st:'neu'}));tmEcke=[null,null,null];W.team=teamLies(W.team);for(const o of W.team)o.m='';S.leute=TL.map((_,n)=>S.leute&&S.leute[n]?1:0)};
