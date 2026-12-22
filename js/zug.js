/* ---------- Voller Hub: ein Klick, eine ganze Schaufel ----------
   Der Löffel setzt an, schlägt ein, reißt in einem Bogen durch den Boden, dreht sich zu und kommt voll wieder hoch. Was im Weg der Schaufel liegt, ist danach wirklich weg:
   der größte Teil liegt in der Schaufel, der Rest wölbt sich davor auf und fällt an den Seiten als Wall hin. Nichts verschwindet.
   ex.hz ist der laufende Hub: r0 Ansatz, L Länge, tief Tiefe, hart Härte, u Fortschritt 0 bis 1, r und d wo die Zähne gerade sind. Mit Shift oder ex.langsam gräbt der Bagger wie früher dünne Schichten */
const langsam=()=>!!ex.langsam||!isPro()&&shiftAn(),zugK=new Map(),zugM=[0,0,0];
function zugStart(ra,at){const g=ex.g,r0=clamp(ra+.35*g,4.9*g,8.8*g),L=Math.min(3.5*g,r0-2.95*g),b=1.7*(1+S.lv[0]*.2)*g+.4,[x,z]=at(r0-L*.4),k=cell(x,z),oz=k<0?0:erzHier(k,h[k]);
  const hart=clamp(oz?erzHart(oz):k>=0&&bio[k]===3&&loose[k]<.1?3.2:1+(k<0?0:Math.max(0,h0[k]-h[k]))*.05,1,14);
  ex.hz={r0,L,hart,tief:Math.max(.14*g,clamp((cap()-ex.load)*1.1/(b*L*.72),.3*g,1.35*g)/hart**.8),u:0,r:r0,d:0,da:0,tw:0,voll:false,
    boden:Array.from({length:13},(_,i)=>{let s=0;for(const d of [-.5,0,.5]){const [a,c]=at(r0-L*i/12+d*g);s+=hAt(a,c)/3}return s})}}
/* Wo soll der Löffelstiel hin? Liefert Abstand, Höhe und Winkel */
function zugBahn(dt,sp,bs){const q=ex.hz,g=ex.g,l=LB*bs*g;let y=q.boden[0]+.35*g,phi=-1.2;
  if(!q.da){lv.set(LB,0,0).applyMatrix4(bk.matrixWorld);if(Math.abs(Math.hypot(lv.x-ex.x,lv.z-ex.z)-q.r0)+Math.abs(lv.y-y)<.5*g||(q.tw+=dt)>1.1)q.da=1}
  else{const er=u=>smooth(.05,.92,u);let u0=q.u;if(q.voll&&u0<.58){u0=.58;q.tief=q.d} // voll: gleich zudrehen und raus
    q.u=Math.min(1,u0+dt*.52*sp**.8/Math.sqrt(g)/(1+.22*(q.hart-1))*(q.voll?1.3:1.1-.35*clamp(ex.load/cap(),0,1)));const u=q.u;
    q.r-=q.L*(er(u)-er(u0));q.d=q.tief*(u<.58?smooth(0,.26,u):1-smooth(.58,.96,u));
    const i=clamp((q.r0-q.r)/q.L*12,0,11.99),a=i|0,bo=lerp(q.boden[a],q.boden[a+1],i-a);
    y=lerp(lerp(q.boden[0],q.boden[12],i/12),bo,.6)-q.d+.35*g*(1-smooth(0,.1,u))+smooth(.88,1,u)*.9*g;
    phi=-1.2-.5*smooth(0,.26,u)-.5*smooth(.24,.6,u)-.85*smooth(.55,.97,u);
    if(u>=1){ex.hz=null;ex.wait=.22/sp}}
  return[q.r-l*Math.cos(phi),y-l*Math.sin(phi),phi]}
/* Was nicht mehr reinpasst: davor wölbt es sich auf, daneben bleibt ein Wall */
function zugWall(cx,cz,rest,hb){const g=ex.g;lv.set(1.5,0,0).applyMatrix4(bk.matrixWorld);const x0=lv.x,z0=lv.z,ks=[];
    for(let s=-hb;s<=hb;s+=.4)ks.push([cell(x0-cx*.75*g-cz*s,z0-cz*.75*g+cx*s),.6]);for(const s of [-1,1])for(const a of [.2,.65])ks.push([cell(x0-cx*a*.5-cz*s*(hb+a),z0-cz*a*.5+cx*s*(hb+a)),1.6]);
    let w=0;for(const [k,a] of ks)if(k>=0)w+=a;for(const [k,a] of ks)if(k>=0){put(k,rest*a/w/(C*C),zugM[0],zugM[1],zugM[2]);mob[k]=14}}
/* Graben mit Hebeln: Es fehlt genau das, wodurch die Schaufel fährt. Zähne voran kommt es rein, je tiefer sie drinsteckt, desto mehr.
   Drückt nur der Rücken auf den Boden, wird er fest und kommt nicht mit */
const hbA=new THREE.Vector3(),hbN=new THREE.Vector3(),hbT={x:0,y:0,z:0,t:-1};
function hebelSchnitt(cx,cz,dt,sp){const g=ex.g,b=S.lv[0],hb=.85*(1+b*.2)*g,n=Math.ceil(9*(1+b*.2)*g);hbA.set(1.6,0,0).applyMatrix4(bk.matrixWorld);hbN.set(.75,-.66,0).transformDirection(bk.matrixWorld);
  const neu=time-hbT.t>.2,vor=neu?0:((hbA.x-hbT.x)*hbN.x+(hbA.y-hbT.y)*hbN.y+(hbA.z-hbT.z)*hbN.z)/Math.max(dt,.004);hbT.x=hbA.x;hbT.y=hbA.y;hbT.z=hbA.z;hbT.t=time;ex.vor=neu?0:damp(ex.vor||0,vor,18,dt);const beisst=ex.vor>.04*g;zugK.clear();
  for(const [x,y] of beisst?[[1.6,0],[1.44,.28],[1.18,.62],[.85,.86],[.5,.95]]:[[1.18,.62],[.85,.86],[.5,1],[.2,.8],[-.1,.5]])for(let i=0;i<=n;i++){lv.set(x,y,-.85+1.7*i/n).applyMatrix4(bk.matrixWorld);const k=cell(lv.x,lv.z);if(k<0)continue;const a=zugK.get(k);if(a===undefined||lv.y<a)zugK.set(k,lv.y)}
  if(!beisst){for(const [k,y] of zugK){const t=h[k]-y;if(t<=.01||fix[k]||bio[k]===3||road[k])continue;const m=Math.min(t,.35*dt,loose[k]*.5);if(m>0){h[k]-=m;loose[k]-=m}comp[k]=Math.min(1,comp[k]+dt*.9);wild[k]*=.96;mob[k]=0;wake(k)}return 0}
  let got=0,rest=0;zugM.fill(0);const kraft=.11*clamp(dt*60,.5,2.5)*sp*Math.max(1,Math.sqrt(ex.m.cap));
  for(const [k,y] of zugK){if(y>=h[k])continue;const oz=erzHier(k,h[k]),fels=bio[k]===3&&loose[k]<.02,hart=oz?erzHart(oz):fels?3.2:1+Math.max(0,h0[k]-h[k])*.1,hy=h[k],v=cut(k,y,kraft/hart);if(v<=0)continue;
    const rein=Math.min(v*.93,Math.max(0,cap()-ex.load)),r=v-rein;if(rein>0)fillUp(ex,oz?rein*.5:rein,CM[0],CM[1],CM[2]);got+=v;
    if(fels){W.rock=(W.rock||0)+v;if(!oz)felsStein(v,-H+k%N*C,hy+.3,Z0+(k/N|0)*C)}if(r>0&&!oz){rest+=r;for(let i=0;i<3;i++)zugM[i]+=(CM[i]-zugM[i])*r/rest}
    depth=Math.max(depth,h0[k]-h[k]);if(bio[k]!==1&&h[k]<wl[k]-.2)hitW=true}
  if(rest>0)zugWall(cx,cz,rest,hb);return got}
/* Alles wegnehmen, wo die Schaufel gerade durchgeht: Zähne und Rücken, über die ganze Breite */
function zugSchnitt(cx,cz){const q=ex.hz,g=ex.g;if(!q)return 0;const hb=.85*(1+S.lv[0]*.2)*g,n=Math.ceil(9*(1+S.lv[0]*.2)*g);zugK.clear();
  for(const [x,y] of [[1.58,0],[1.44,.28],[1.18,.62],[.85,.86],[.5,.95]])for(let i=0;i<=n;i++){lv.set(x,y,-.85+1.7*i/n).applyMatrix4(bk.matrixWorld);const k=cell(lv.x,lv.z);if(k<0)continue;const a=zugK.get(k);if(a===undefined||lv.y<a)zugK.set(k,lv.y)}
  let got=0,rest=0;zugM.fill(0);
  for(const [k,y] of zugK){if(y>=h[k])continue;const oz=erzHier(k,h[k]),fels=bio[k]===3&&loose[k]<.02,v=cut(k,y,oz&&erzHart(oz)>=60?.004:fels?.5*g:1.5*g);if(v<=0)continue;
    const rein=Math.min(v*.9,Math.max(0,cap()-ex.load)),r=v-rein;if(rein>0)fillUp(ex,oz?rein*.5:rein,CM[0],CM[1],CM[2]);got+=v;
    if(fels){W.rock=(W.rock||0)+v;if(!oz)felsStein(v,-H+k%N*C,h[k]+.3,Z0+(k/N|0)*C)}
    else if(loose[k]<.05&&!fix[k]){base(k);gr[k]=CM[0];mu[k]=CM[1];sa[k]=CM[2];loose[k]=Math.min(.05,h[k]-floorOf(k))} // der Grund bleibt krümelig
    if(r>0&&!oz){rest+=r;for(let i=0;i<3;i++)zugM[i]+=(CM[i]-zugM[i])*r/rest}
    depth=Math.max(depth,h0[k]-h[k]);if(bio[k]!==1&&h[k]<wl[k]-.2)hitW=true}
  if(rest>0)zugWall(cx,cz,rest,hb);
  if(!q.voll&&ex.load>=cap()*.985)q.voll=true;
  if(got>0&&q.u<.3){ex.fp-=.5*ddt*Math.cos(ex.slew)*(1+q.hart*.3);shake=Math.max(shake,.5)}
  return got}
function langsamTaste(){if(!playing||paused||fuss.an||cur!==0||S.pro||pad.an)return;ex.langsam=!ex.langsam;beep(ex.langsam?[420,320]:[320,420],.05);toast(ex.langsam?'Langsam: dünne Schichten':'Voller Hub: ein Klick, eine Schaufel');knoepfe()}
$('bLangsam').onclick=e=>{langsamTaste();e.target.blur()};
addEventListener('keydown',e=>{if(e.code==='KeyL'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA/.test(e.target.tagName))langsamTaste()});
