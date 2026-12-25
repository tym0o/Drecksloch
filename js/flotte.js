/* ---------- Flotte: gleiche Maschinen mehrfach im Mehrspieler ----------
   Die Simulation kennt je Art nur eine Maschine, den Platz in V. Darum rechnet jeder seine eigene Maschine dort, und jeder darf in seinem Platz eine andere stehen haben.
   Jede Maschine hat eine Nummer, die für alle gleich ist: 0 bis 6 sind die sieben vom Start, ab 20 die weiteren. NET.mid[i] sagt, welche gerade in V[i] steht, alle anderen sind Kopien in PARK (p.mid).
   NET.wer={Nummer:Spieler} sagt, wer wo sitzt, NET.sitze wird daraus gerechnet (Fahrer der Maschine in V[i]).
   Einsteigen in eine Kopie tauscht sie nur bei einem selbst in den Platz (pkTausch). Kopien mit Fahrer laufen nach dessen Ständen (p.stand, flZeig), ohne Fahrer sagt der Gastgeber an, was wo steht (flotte).
   Ist keine frei, stellt der Gastgeber ein Leihgerät hin (p.leih, NET.leih[i]). Das wird nie gespeichert und verschwindet wieder */
const FL={n:20,t:0,k:'',bn:-1,weg:0,q:0},FL_MAX=30;
const FL_ZUS=[[0,.95,-2.05,-1.3,0,0,0],[.17,0],[0,0,0,0],[0,[]],[0],[0,3.6,.6,0,0,0,-1,0,[]],[-.15,-.15,0]],FL_RAD=[[],[],[wheels,.38],[kpRad,.7],[drums,.8],[hf.wh,.74],[rl.wh,.9]];
const flObj=mid=>{const i=NET.mid.indexOf(mid);return i>=0?V[i]:PARK.find(p=>p.mid===mid)||null},flMid=o=>o.park?o.mid:NET.mid[V.indexOf(o)],flArt=o=>o.park?o.i:V.indexOf(o);
const flFahrer=o=>NET.wer[flMid(o)]??null,flMein=o=>o.park?!NET.an||!NET.gast&&flFahrer(o)===null:netzMein(o),flSitz=nr=>{for(const m in NET.wer)if(NET.wer[m]===nr)return +m;return null},flVon=nr=>{const m=flSitz(nr);return m===null?null:flObj(m)};
const flSitze=()=>{NET.sitze=V.map((_,i)=>NET.wer[NET.mid[i]]??null)};
const flSag=()=>netzSag({t:'sitze',l:Object.entries(NET.wer).map(([m,n])=>[+m,n]),q:NET.sitzQ});
/* ---- Stand einer Kopie, gleiches Format wie netzPack() ---- */
const flPack=p=>{const L=p.stand;if(L&&L.length&&(NET.gast||flFahrer(p)!==null))return L[L.length-1].a;return[p.mid,p.x,p.y,p.z,p.yaw,p.p,p.r,0,0,p.sunk||0,p.soft||0,p.load,...p.mx,0].map(auf3).concat([p.id,p.zus||FL_ZUS[p.i],auf3(p.tank)])};
const flStaemme=(p,z)=>{const l=p.i===3?nListe(z[1],30):p.i===5?nListe(z[8],3):null;if(!l)return;const st=p.i===3?3:2;for(const j of p.holz||[])if(!l.includes(j)&&LG[j].st===st)LG[j].st=0;for(const j of l)LG[j].st=st;p.holz=l};
function flSetz(p,a){if(p.id!==a[16]&&MODELLE[p.i].some(m=>m.id===a[16])){p.id=a[16];pkBild(p)}Object.assign(p,{x:clamp(a[1],-H,H),y:a[2],z:clamp(a[3],hinten(a[1]),Z1),yaw:a[4],p:a[5],r:a[6],v:0,w:0,sunk:a[9],soft:a[10],fest:a[9]>FEST,load:a[11],mx:a.slice(12,15),zus:a[17],tank:clamp(zahl(a[18],1),0,1),neu:true});p.tilt=p.i===3?zahl(a[17][0]):0;flStaemme(p,a[17]);geistPose(p,a[17])}
/* Für die Leitung: Tausendstel als ganze Zahlen, die packt PeerJS halb so groß wie Kommazahlen */
const flEin=a=>a.map((q,n)=>n===17?q.map(w=>typeof w==='number'?Math.round(w*1000):w):n&&typeof q==='number'?Math.round(q*1000):q),flAus=a=>Array.isArray(a)&&Array.isArray(a[17])?a.map((q,n)=>n===17?q.map(w=>typeof w==='number'?w/1000:w):n&&typeof q==='number'?q/1000:q):null;
/* Kopie stellt jemand ab: letzten Stand behalten */
const flRuhe=p=>{const L=p.stand;if(L.length)flSetz(p,L[L.length-1].a);p.stand=[]};
/* ---- Arme und Räder einer Kopie ----
   Die Gelenke rechnet das Original in V: kurz in die fremde Haltung stellen, abschauen, zurückstellen. So stimmen auch alle Zylinder */
const flQ=new THREE.Quaternion();
function geistPose(p,z){const g=p.root,P=g&&g.paar,i=p.i,v=V[i],r=v.root;if(!P||i===4)return;const rad=FL_RAD[i][0]||[],T=[...P.keys()].filter(o=>!rad.includes(o)&&!(i===3&&kp.wh.includes(o))),alt=T.map(o=>[o,o.quaternion.clone()]),R0=[r.position.clone(),r.quaternion.clone(),r.scale.clone()],n=q=>zahl(z[q]);
  r.position.set(0,0,0);r.quaternion.identity();r.scale.setScalar(p.g);
  if(i===0){up.rotation.y=n(0);bm.rotation.z=n(1);stick.rotation.z=n(2);bucket.rotation.z=n(3);const a=[ex.phi,ex.kipp,ex.ldreh];ex.phi=n(1)+n(2)+n(3);ex.kipp=n(5);ex.ldreh=n(6);tiltSetzen();[ex.phi,ex.kipp,ex.ldreh]=a;const t=P.get(bkT),q=P.get(bkP);if(t)t.visible=!z[4];if(q)q.visible=!!z[4]}
  else if(i===1)arm.rotation.z=Math.asin(clamp((n(0)-.05)/3/p.g,-.2,.5));
  else if(i===2)rider.rotation.x=(p.r||0)*-.25;
  else if(i===3)bed.rotation.z=n(0);
  else if(i===5){const a=[hf.slew,hf.r,hf.y2,hf.kipp,hf.zu,hf.pitch];[hf.slew,hf.r,hf.y2,hf.kipp,hf.zu]=[n(0),n(1),n(2),n(3),n(4)];hf.pitch=p.p||0;zeigHolzer();[hf.slew,hf.r,hf.y2,hf.kipp,hf.zu,hf.pitch]=a}
  else if(i===6){rlLa.rotation.z=n(0);rlSch.rotation.z=n(1)-n(0);rlVw.rotation.y=n(2)/2;rlHw.rotation.y=-n(2)/2}
  r.updateMatrixWorld(true);for(const k of pistons)k();for(const o of T)P.get(o).quaternion.copy(o.quaternion);KOLBEN[i].forEach((o,k)=>{const c=g.children[k+1];if(!c||c===p.fill)return;c.position.copy(o.position);c.quaternion.copy(o.quaternion);c.scale.set(p.g,o.scale.y,p.g)});
  for(const [o,q] of alt)o.quaternion.copy(q);r.position.copy(R0[0]);r.quaternion.copy(R0[1]);r.scale.copy(R0[2]);r.updateMatrixWorld(true)}
/* Kopie mit Fahrer zeigen, wie netzZeig() 130 ms hinterher */
function flZeig(p,dt){const L=p.stand,jetzt=performance.now()-130;let a=L[0],b=L[L.length-1];for(let q=L.length-1;q>0;q--)if(L[q-1].t<=jetzt){a=L[q-1];b=L[q];break}
  const A=a.a,B=b.a,t=a===b?1:clamp((jetzt-a.t)/Math.max(1,b.t-a.t),0,1.4),m=n=>lerp(A[n],B[n],t),w=n=>A[n]+wrap(B[n]-A[n])*t,x=p.x,z=p.z;if(p.id!==B[16]&&MODELLE[p.i].some(q=>q.id===B[16])){p.id=B[16];pkBild(p)}
  Object.assign(p,{x:clamp(m(1),-H,H),y:m(2),z:clamp(m(3),hinten(m(1)),Z1),yaw:w(4),p:w(5),r:w(6),v:B[7],w:B[8],sunk:B[9],soft:B[10],fest:B[9]>FEST||!!(p.fest&&B[9]>.08),load:m(11),hoch:B[15],tank:clamp(zahl(B[18],1),0,1)});p.mx=B.slice(12,15);const e=A[17],f=B[17],zu=f.map((q,n)=>Number.isFinite(q)&&Number.isFinite(e[n])?(n===0&&(p.i===0||p.i===5)?e[n]+wrap(q-e[n])*t:lerp(e[n],q,t)):q);p.zus=f;p.tilt=p.i===3?zahl(f[0]):0;if(p.i===3||p.i===5)flStaemme(p,f);
  p.root.position.set(p.x,p.y,p.z);p.root.rotation.set(p.r,p.yaw,p.p,'YZX');if(!p.root.visible)return;const [fx,fz]=fwd(p.yaw),s=(p.x-x)*fx+(p.z-z)*fz,[rl2,ra]=FL_RAD[p.i];if(rl2&&Math.abs(s)<3){p.roll=(p.roll||0)-s/ra/(p.i===2?1:p.g);for(const o of p.i===3?kpRad:rl2){const c=p.root.paar.get(o);if(c)c.rotation.z=p.roll}}
  const k=zu.map(q=>Number.isFinite(q)?q.toFixed(2):'').join();if(p.pk!==k){p.pk=k;geistPose(p,zu)}p.root.updateMatrixWorld(true)}
/* ---- Tauschen: Kopie p kommt bei mir in den Platz V[i], die bisherige wird zur Kopie ---- */
function flTausch(p){const i=p.i;sbTausch(p);if(rope)for(const q of ['a','b'])rope[q]=rope[q]===p?V[i]:rope[q]===V[i]?p:rope[q]; // das Seil bleibt an seiner Maschine
  if(i===3){fuLos();const w=W.fuhre;if(w&&!NET.gast){if(w.p===undefined)w.p=p.n;else if(w.p===p.n)delete w.p}} // Baumaterial auch
  for(const T of tiefLaster())if(T.auf===V[i]||T.auf===p)tiefLos(T);if(i===3&&!NET.gast){const a=kp.auf,b=p.auf;kp.auf=b||null;p.auf=a||null;if(a)a.traeg=p;if(b)b.traeg=kp;[kp.aufT,p.aufT]=[1,1]}const m=NET.mid[i],l=NET.leih[i],st=NET.stand[i],alt=netzPack(i),e=S.park.find(q=>q.n===p.n),neu=flPack(p),da=p.stand;for(const j of p.holz||[])LG[j].st=0;p.holz=[];
  NET.mid[i]=p.mid;NET.leih[i]=p.leih?1:0;V[i].v=V[i].w=V[i].kx=V[i].kz=0;V[i].tilt=0;NET.stand[i]=[{t:performance.now(),a:neu}];netzZeig(i,.016,true);Object.assign(V[i],{gy:undefined,aus:false,hand:false,fy:0,fp:0,fr:0,v:0,w:0});NET.stand[i]=NET.wer[p.mid]!=null?da:[];
  p.mid=m;p.leih=l;p.stand=st;p.kx=p.kz=0;p.pk='';flSetz(p,alt);if(e&&!NET.gast)e.id=p.id;flSitze();changed=true}
/* Leihgerät vor den Bauhof stellen (nur Gastgeber) */
function flLeih(i){if(NET.gast||PARK.length>=FL_MAX)return null;const m=V[i].m,o=pkPlatz(i,m.g);if(!o)return null;const p=pkStell({i,id:m.id,n:FL.bn--},o);p.leih=1;p.frei=0;return p}
/* ---- Einsteigen ---- n ist die Art. Ist die Maschine im Platz besetzt, kommt eine freie gleiche dran, sonst ein Leihgerät */
function netzSitz(n){if(NET.duell)return true;const ich=NET.nr,wer=NET.sitze[n];
  if(wer!==null&&wer!==ich){const p=PARK.find(q=>q.i===n&&flFahrer(q)===null&&!q.leih)||PARK.find(q=>q.i===n&&flFahrer(q)===null);if(p){if(!pkGeht(p))return false;flTausch(p)}
    else if(NET.gast){if((NET.leihT||0)<performance.now()){NET.leihT=performance.now()+1500;const a=flSitz(ich);netzSag({t:'leih',i:n,q:++FL.q,...(a!==null?{l:flStand(flObj(a))}:{})})}return false}
    else{const q=flLeih(n);if(!q){toast('Vorm Bauhof ist alles voll');return false}if(!pkGeht(q)){pkWeg(q);return false}flTausch(q);toast('Alle besetzt. Hier ist ein Leihgerät',2.4)}}
  const alt=flSitz(ich),mid=NET.mid[n];if(alt===mid)return true;const ao=alt!==null?flObj(alt):null,l=ao?flStand(ao):null;
  if(NET.gast)netzSag({t:'sitz',m:mid,q:++FL.q,...(l?{l}:{})});if(ao){delete NET.wer[alt];if(NET.gast){if(ao.park)flSetz(ao,l);else NET.stand[V.indexOf(ao)]=[{t:performance.now(),a:l}]}}
  NET.wer[mid]=ich;flSitze();netzUeber(n);if(!NET.gast){flSag();netzMalen()}return true}
const flStand=o=>o.park?flPack(o):netzPack(V.indexOf(o));
/* Gastgeber: Spieler nr steht auf, l ist sein letzter Stand */
function flFrei(nr,l){const m=flSitz(nr);if(m===null)return;const o=flObj(m);if(o&&Array.isArray(l)&&l[0]===m)netzStand(l);delete NET.wer[m];flSitze();if(!o)return;if(o.park)flRuhe(o);else netzUeber(V.indexOf(o))}
/* Gast: in die Maschine mit dieser Nummer, die einem der Gastgeber gegeben hat */
function flHin(mid){const o=flObj(mid);if(!o)return;const i=flArt(o);if(o.park)flTausch(o);netzUeber(i);flSitze();go(i)}
/* Zu Fuß, ohne Maschine: neben v oder vorm Bauhof */
function flZuFuss(v){if(cab)kabineUm();einsteigen();const o=v?{x:v.x+(v.rad||3)+1,z:v.z}:{x:2+NET.nr*1.6,z:-22};Object.assign(fuss,{an:true,x:clamp(o.x,-H+2,H-2),z:clamp(o.z,hinten(o.x)+1,Z1-2),yaw:1.57,v:0,luft:0,vy:0,wink:0,auf:false});fuss.y=fuss.gy=rhAt(fuss.x,fuss.z);ich.visible=true;ptr.down=false;orb.d=7;orb.pitch=.32;orb.yaw=1.57;look.set(fuss.x,fuss.y+1.4,fuss.z);schalter();hud(true)}
/* Ohne eigene Maschine bleiben Winde, Abschlepper und Co. zu, sonst träfe es die eines anderen */
const flDarf=()=>!NET.an||NET.sitze[cur]===NET.nr||(toast('Steig erst in eine Maschine'),false);
/* ---- Liste vom Gastgeber ---- */
const flListe=()=>[...V.map((v,i)=>[i,netzPack(i)]),...PARK.map(p=>[p.i,flPack(p)])];
const flOk=e=>Array.isArray(e)&&!!V[e[0]]&&Array.isArray(e[1])&&e[1].length>18&&Number.isInteger(e[1][0])&&Array.isArray(e[1][17])&&e[1].slice(1,16).every(Number.isFinite);
function flLesen(l){if(!Array.isArray(l))return;l=l.filter(flOk).slice(0,60);const da=new Map(l.map(e=>[e[1][0],e])),jetzt=performance.now();
  for(let i=0;i<V.length;i++){if(da.has(NET.mid[i]))continue;const e=l.find(q=>q[0]===i);if(!e)return;const p=PARK.find(q=>q.mid===e[1][0]);NET.mid[i]=e[1][0];NET.stand[i]=p&&p.stand.length?p.stand:[{t:jetzt,a:e[1]}];if(p)flRaus(p);netzZeig(i,.016,true)}
  for(const p of [...PARK])if(!da.has(p.mid)||NET.mid.includes(p.mid))flRaus(p);
  for(const [m,[i,a]] of da){if(NET.mid.includes(m))continue;let p=PARK.find(q=>q.mid===m);if(!p){p=pkStell({i,id:MODELLE[i].some(q=>q.id===a[16])?a[16]:'',n:0},[a[1],a[3],a[4]]);p.mid=m;flSetz(p,a)}else if(NET.wer[m]==null){p.stand=[];flSetz(p,a)}}flSitze()}
const flRaus=p=>{scene.remove(p.root);kopieWeg(p.root);const n=PARK.indexOf(p);if(n>=0)PARK.splice(n,1)};
/* Gast: neue Sitzliste. Was der Gastgeber noch nicht verarbeitet hat, bleibt bei der eigenen Wahl */
function flSitzeLesen(m){if(!Array.isArray(m.l))return;const eigen=flSitz(NET.nr),w={};for(const q of m.l)if(Array.isArray(q)&&Number.isInteger(q[0])&&Number.isInteger(q[1]))w[q[0]]=q[1];const offen=((m.q||{})[NET.nr]|0)<FL.q;
  if(offen){for(const k in w)if(w[k]===NET.nr)delete w[k];if(eigen!==null)w[eigen]=NET.nr}
  for(const p of PARK){const a=NET.wer[p.mid],b=w[p.mid];if(a!=null&&b==null)flRuhe(p);else if(a!==b)p.stand=[]}
  NET.wer=w;flSitze();netzMalen();if(!NET.bereit||offen||NET.duell)return;const n=flSitz(NET.nr);if(n===null){if(!fuss.an){toast('Die Maschine ist weg');flZuFuss(V[cur])}}else if(n!==NET.mid[cur]||eigen!==n)flHin(n)}
/* Gastgeber: Liste verschicken, wenn sich was getan hat, und Leihgeräte wegräumen, die 90 Sekunden keiner fährt */
function flTakt(dt){if(NET.gast||NET.duell||(FL.t+=dt)<.5)return;const zeit=FL.t;FL.t=0;let weg=false;for(const p of [...PARK])if(p.leih){p.frei=flFahrer(p)===null&&!(p.load>.5)&&!(p.holz&&p.holz.length)?(p.frei||0)+zeit:0;if(p.frei>90&&!(Math.hypot(p.x-cam.position.x,p.z-cam.position.z)<25)){flRaus(p);weg=true}}
  if(NET.leute.length<2)return;const l=flListe(),k=l.map(([i,a])=>NET.wer[a[0]]!=null?[a[0],a[16]].join():NET.mid.includes(a[0])?[a[0],a[16],'v'].join():JSON.stringify(a)).join('|');if(k!==FL.k||weg){FL.k=k;netzSag({t:'flotte',l})}}
/* Alles auf Anfang. Beim Gastgeber wandern Leihgeräte aus dem Platz zurück und weg */
function flEnde(){if(!NET.gast){for(let i=0;i<V.length;i++)if(NET.leih[i]){const p=PARK.find(q=>q.i===i&&!q.leih&&q.n<0);if(p)flTausch(p)}for(const p of [...PARK])if(p.leih){flStaemme(p,p.i===3?[0,[]]:[0,0,0,0,0,0,0,0,[]]);flRaus(p)}}flNeu()}
function flNeu(){NET.mid=V.map((_,i)=>i);NET.leih=V.map(()=>0);NET.wer={};NET.sitzQ={};FL.k='';FL.q=0;for(const p of PARK){p.mid=FL.n++;p.stand=[]}flSitze()}
/* ---- Motoren der anderen ----
   Die drei nächsten Maschinen, in denen ein Mitspieler sitzt, brummen mit. Je eine von den Schleifen aus ton.js, leiser und dumpfer als der eigene Motor, nach Tempo verstimmt. FT[Platz]={mid,src,f,g,dr} */
const FT=[null,null,null];
function flTonAus(k){const s=FT[k];if(!s)return;FT[k]=null;const t=AC.currentTime;s.g.gain.setTargetAtTime(0,t,.08);s.src.onended=()=>s.g.disconnect();s.src.stop(t+.5)}
function flTon(){if(!AC||!tn||!tn.q)return;const an=NET.an&&!NET.duell&&!BAT.an&&snd&&playing&&!paused,l=[],ohr=smIch||(fuss.an?fuss:V[cur]);
  if(an)for(const m in NET.wer){if(NET.wer[m]===NET.nr)continue;const o=flObj(+m);if(!o||o.m.ton>=2)continue;const n=nah(o.x,o.z,55,ohr);if(n>.02)l.push([+m,o,n])}
  l.sort((a,b)=>b[2]-a[2]);l.length=Math.min(l.length,FT.length);for(let k=0;k<FT.length;k++)if(FT[k]&&!l.some(e=>e[0]===FT[k].mid&&FT[k].o===e[1].m))flTonAus(k);
  const t=AC.currentTime;for(const [m,o,n] of l){const i=flArt(o),art=i===2?'bike':i===1||i===4?'schwer':'diesel',q=tn.q[art][1],A=TN_ART[art];if(!q)continue;let s=FT.find(f=>f&&f.mid===m);
    if(!s){const src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();src.buffer=q.src.buffer;src.loop=true;f.type='lowpass';g.gain.value=0;src.connect(f);f.connect(g);g.connect(welt);src.start(t,Math.random()*src.buffer.duration);s=FT[FT.indexOf(null)]={mid:m,o:o.m,src,f,g}}
    const v=Math.abs(o.v||0),r=i===2?clamp(v/19,0,1)*.8+.05:clamp(.16+v/3.6*.5+Math.min(1,Math.abs(o.w||0))*.15,0,1);
    s.src.playbackRate.setTargetAtTime(clamp((A.lo+(A.hi-A.lo)*r)*o.m.ton*.8/q.F,.35,2.4),t,.18);s.f.frequency.setTargetAtTime((i===2?700:350)+r*900*n+n*500,t,.15);s.g.gain.setTargetAtTime(.3*(.55+.45*r)*o.m.laut*A.laut*n,t,.15)}}
