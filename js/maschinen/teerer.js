/* ---------- Teermaschine ----------
   Fährt von allein die Trasse entlang (oder von Hand, siehe teFahr) und legt eine 5 m breite Teerdecke auf Sollhöhe. Der Boden muss vorher eben und fest sein.
   Ohne Trasse steckt sie sich geradeaus selbst eine ab und ebnet und walzt auch gleich (Automatik, TE_AUTO je Meter). Ist sie frei, steht sie auf dem Bauhof.
   Gespeichert: W.teer=[x, z, Richtung, Trassen-id, gefahrene Meter, Fahrsinn, 1 bei Automatik] oder null. Im Mehrspieler fährt sie beim Gastgeber */
const TE_V=1.1,TE_PREIS=5,TE_AUTO=8,TE_HEIM=[46,-33.4,-1.57],te={g:1,x:46,z:-33.4,yaw:-1.57,y:0,v:0,w:0,t:0,warn:'',an:false,ich:false,wer:null,f:null,hoer:0,neu:true},teG=new THREE.Group(),teSchn=new THREE.Group();
const teOk=p=>Array.isArray(p)&&p.length>5&&p.every(Number.isFinite)&&inMap(p[0],p[1],-2);
{const t=teG,r=mat(0xe8681c,{roughness:.4,lack:true}),d=M.dk,s=M.st;
 for(const z of [-.95,.95]){box(3.4,.62,.42,d,t,-.1,.42,z);for(let i=0;i<5;i++)cyl(.24,.46,s,t,-1.4+i*.65,.34,z,'z',12)}
 box(3.3,.85,2.1,r,t,-.35,1.25,0);for(let i=0;i<4;i++)for(const z of [-1.07,1.07])box(.9,.06,.05,d,t,-.2,1+i*.14,z);
 // Kübel vorne, Wände klappen schräg auf
 for(const z of [-1,1]){const w=box(1.9,.85,.1,r,t,2.15,1.2,z*1.42);w.rotation.x=z*.35}box(1.9,.1,2.5,d,t,2.15,.75,0);box(.1,.7,2.6,r,t,1.2,1.2,0);cyl(.16,2.2,s,t,3.15,.5,0,'z',14);box(1.6,.3,2.1,new THREE.MeshStandardMaterial({color:0x17151a,roughness:.7}),t,2.1,1,0);
 // Fahrstand mit Dach
 for(const z of [-.6,.6]){box(.5,.16,.5,d,t,-1,1.85,z);box(.12,.5,.5,d,t,-1.25,2.1,z)}box(.35,.5,1.5,d,t,-.1,1.95,0);cyl(.16,.04,s,t,-.36,2.25,.6,'x',12);for(const x of [-1.8,.2])for(const z of [-1,1])cyl(.045,2.2,d,t,x,2.75,z,'y',8);box(2.5,.12,2.5,r,t,-.8,3.88,0);
 cyl(.09,.9,d,t,.75,2.1,-.7,'y');griff(t,-1.9,.4,2.2,1.05);griff(t,-1.9,.4,2.2,-1.05);const l=cyl(.1,.2,new THREE.MeshStandardMaterial({color:0xff7a00,emissive:0xff6a00,emissiveIntensity:.2}),t,-1.6,4.05,.9,'y');l.userData.einzeln=true;te.lampe=l.material;
 // Verteilerschnecke und Bohle, 5 m breit
 t.add(teSchn);BEWEGT.add(teSchn);teSchn.position.set(-2.05,.42,0);cyl(.07,4.7,s,teSchn,0,0,0,'z',8);for(let i=0;i<16;i++)box(.34,.06,.12,M.ch,teSchn,0,0,-2.25+i*.3).rotation.z=i*.8;
 box(.95,.34,5,d,t,-2.85,.3,0);box(.7,.12,4.9,r,t,-2.85,.52,0);box(.5,.06,5,s,t,-3.5,.62,0);for(const z of [-1.25,1.25]){box(2.4,.16,.12,r,t,-1.75,.85,z).rotation.z=.12;cyl(.06,1,M.ch,t,-2.5,1.15,z,'y')}for(let i=0;i<8;i++)box(.04,.2,.5,i%2?M.wh:M.rd,t,-3.33,.4,-2.1+i*.6);
 schrift(t,'PECHVOGEL',1.6,.32,-.4,1.5,1.09,0,'#ffffff');schrift(t,'PECHVOGEL',1.6,.32,-.4,1.5,-1.09,Math.PI,'#ffffff');shade(t);kanten(t);schilderRaus(t);buendeln(t);t.visible=false;scene.add(t)}
const teTrasse=()=>teOk(W.teer)&&Array.isArray(W.trassen)?W.trassen.find(t=>t.id===W.teer[3]):null;
/* Punkt auf der Kurve nach s Metern, Fahrsinn eingerechnet */
function tePunkt(t,s,r){const k=trKurve(t),L=(k.length-1)*TR_DS,u=clamp((r>0?s:L-s)/TR_DS,0,k.length-1),i=Math.min(k.length-2,Math.floor(u)),f=u-i,a=k[i],b=k[i+1];const tx=lerp(a.tx,b.tx,f)*r,tz=lerp(a.tz,b.tz,f)*r;return{x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),y:lerp(a.y,b.y,f),tx,tz,L}}
/* Wo sie steht: te.x, te.z, te.yaw. Wer fährt: te.ich (ich), te.wer (Nummer vom Mitspieler oder null). Abgestellt merkt sie sich W.teP=[x,z,Richtung], null heißt Bauhof */
const tePOk=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&inMap(p[0],p[1],-2);
const teMein=()=>te.ich||!NET.gast&&te.wer===null,teOrt=()=>te,teFern=o=>teDa()?Math.hypot(o.x-te.x,o.z-te.z):1e9;
/* Knopf: draufsitzen schaltet die Automatik um, sonst kommt sie her oder fährt heim */
function teermaschine(){if(!playing||paused)return;if(!teDa()&&!NET.gast){if(spHat('teer'))W.hal=W.hal.filter(q=>q!=='teer');else return toast('Die Teermaschine gibt es beim Händler, unter „Helfer“',3)}else if(!teDa())return toast('Die Teermaschine gibt es beim Händler, unter „Helfer“',3);if(te.ich&&teOk(W.teer))return teHand();
  const o=te.ich?{x:te.x,z:te.z,yaw:te.yaw,rad:-3.4,nah:1}:trOrt();if(te.wer!==null)return toast('Da sitzt schon jemand drauf');te.an=false;if(NET.gast){netzSag({t:'teer',o:[auf3(o.x),auf3(o.z),auf3(o.yaw)],nah:o.nah?1:0});return toast('Teermaschine: Bescheid gesagt')}teerRuf(o)}
const teWeg=()=>{W.teer=null;if(Array.isArray(W.trassen)&&W.trassen.some(t=>t.auto)){W.trassen=W.trassen.filter(t=>!t.auto);trSync()}}; // die eigene Bahn verschwindet wieder
/* Automatik aus, ich fahre selbst weiter */
function teHand(){if(NET.gast){netzSag({t:'tehalt'});W.teer=null}else teWeg();te.v=0;te.warn='';W.teP=[te.x,te.z,te.yaw];changed=true;toast('Du fährst selbst')}
function teerRuf(o){if(teOk(W.teer)){teWeg();W.teP=null;changed=true;return toast('Teermaschine fährt zurück in den Maschinenpark')}
  let best=null,bd=o.nah?9:25;for(const t of W.trassen||[])if(t.p.length>1)for(const q of o.nah?[t.p[0],t.p[t.p.length-1]]:t.p){const d=Math.hypot(q[0]-o.x,q[1]-o.z);if(d<bd){bd=d;best=t}}
  const auto=best?0:1,t=best||teBahn(o);if(!t)return;const a=t.p[0],e=t.p[t.p.length-1],r=Math.hypot(a[0]-o.x,a[1]-o.z)<=Math.hypot(e[0]-o.x,e[1]-o.z)?1:-1,p=tePunkt(t,0,r);
  W.teer=[p.x,p.z,Math.atan2(-p.tz,p.tx),t.id,0,r,auto];W.teP=null;te.v=0;te.warn='';changed=true;beep([440,550,660]);toast(auto?'Teermaschine fährt los und ebnet selbst':'Teermaschine fährt los')}
/* Gerade Bahn vor der Nase, höchstens 80 m, bis zum Wasser, zu einem Platz oder einem zu steilen Hang */
function teBahn(o){const [fx,fz]=fwd(o.yaw),s=(o.rad||1)+3.5,ys=[];for(let l=0;l<=80;l+=2){const x=o.x+fx*(s+l),z=o.z+fz*(s+l),k=cell(x,z);if(k<0||fix[k]||wd[k]>.1||softK(k)>.3)break;const y=hAt(x,z);if(l&&Math.abs(y-ys[ys.length-1])>1)break;ys.push(y)}
  if(ys.length<5){toast('Dreh dich dahin, wo die Straße hin soll. Da muss es trocken und halbwegs eben sein',3.2);return null}
  if(!Array.isArray(W.trassen))W.trassen=[];if(W.trassen.length>=TR_MAX){toast('Erst eine alte Trasse wegräumen');return null}
  const n=Math.max(2,Math.round((ys.length-1)/5)+1),p=[];for(let i=0;i<n;i++){const u=i/(n-1)*(ys.length-1),j=Math.round(u);let y=0,c=0;for(let q=-3;q<=3;q++)if(ys[j+q]!==undefined){y+=ys[j+q];c++}p.push([+(o.x+fx*(s+u*2)).toFixed(2),+(o.z+fz*(s+u*2)).toFixed(2),+(y/c).toFixed(2)])}
  const t={id:W.trassen.reduce((m,t)=>Math.max(m,t.id+1),0),b:TR_B,p,bez:0,bz:'',auto:1};W.trassen.push(t);trSync();return t}
function teWarn(s){te.v=0;if(te.warn!==s){te.warn=s;toast(s,3);beep([300,240],.1)}}
const teGeld=m=>{if(frei())return;te.w+=m;if(te.w>=1){const g=Math.floor(te.w);te.w-=g;S.cash=Math.max(0,S.cash-g)}};
function teerer(dt){const da2=teDa();teG.visible=da2;if(!da2){if(te.ich)teAb(true);$('bTeer').hidden=true;return}te.t+=dt;
  if(te.map!==map){te.map=map;if(te.ich)teAb(true);te.wer=null;te.v=te.kx=te.kz=0;te.warn='';te.neu=true}
  if(te.wer!==null&&!(NET.leute.some(l=>l.nr===te.wer)&&performance.now()-te.hoer<4000)){te.wer=null;if(!teOk(W.teer))W.teP=[te.x,te.z,te.yaw]}
  const da=teOk(W.teer);te.faehrt=te.ich&&!da;$('bTeer').textContent=te.ich?da?'Automatik aus':'Automatik an':'Teermaschine heimschicken';$('bTeer').hidden=!te.ich&&!da;
  if(da)teAuto(dt);else if(te.ich)teFahr(dt);else if(te.wer!==null){const [fx,fz]=fwd(te.yaw),f=te.f,weit=Math.hypot(f[0]-te.x,f[1]-te.z)>6;te.v=f[3];te.x=weit?f[0]:damp(te.x+fx*te.v*dt,f[0],7,dt);te.z=weit?f[1]:damp(te.z+fz*te.v*dt,f[1],7,dt);te.yaw+=wrap(f[2]-te.yaw)*(1-Math.exp(-9*dt));te.an=!!f[4]}
  else{const p=tePOk(W.teP)?W.teP:TE_HEIM;te.x=p[0];te.z=p[1];te.yaw=p[2];te.v=0;te.an=false;te.warn=''}
  teBild(dt,da)}
/* Automatik: fährt die Trasse oder ihre eigene Bahn ab, gerechnet beim Gastgeber */
function teAuto(dt){const p=W.teer;
  if(NET.gast){const [fx,fz]=fwd(p[2]);te.v=p.lauf?TE_V:0;const weit=Math.hypot(p[0]-te.x,p[1]-te.z)>6;te.x=weit?p[0]:damp(te.x+fx*te.v*dt,p[0],3,dt);te.z=weit?p[1]:damp(te.z+fz*te.v*dt,p[1],3,dt);te.yaw+=wrap(p[2]-te.yaw)*(1-Math.exp(-6*dt));return}
  const t=teTrasse();if(!t||t.p.length<2){teWeg();return}const r=p[5]<0?-1:1,q=tePunkt(t,p[4],r),vv=[1.2,2,2.8].map(a=>tePunkt(t,p[4]+a,r));let n=0,weich=0,schief=0,hoch=0,fest=0;
  for(const v0 of vv)for(let s=-2;s<=2.01;s+=.5){const k=cell(v0.x-v0.tz*s,v0.z+v0.tx*s);n++;if(k<0||wd[k]>.05){weich++;continue}if(road[k]){fest++;continue}fest+=comp[k]>.45?1:0;if(softK(k)>.3)weich++;const d=h[k]-v0.y;if(Math.abs(d)>(p[6]?.9:.36))schief++;hoch+=d}
  const [vx,vz]=fwd(p[2]),weg=V.some(v=>{const dx=v.x-p[0],dz=v.z-p[1],a=dx*vx+dz*vz;return a>0&&a<3.6+v.rad&&Math.abs(dz*vx-dx*vz)<1.6+v.rad*.5});
  if(p[4]>=q.L-.05){teWeg();if(te.ich||te.mit)W.teP=[te.x,te.z,te.yaw];changed=true;toast('Fertig geteert!');beep([660,880,1320]);return}
  if(weg){if(te.v>.1||!te.warn)teWarn('Teermaschine: Da steht was im Weg')}else if(schief>n*.25)teWarn('Teermaschine wartet: Hier '+(hoch>0?'muss noch was weg (rot)':'fehlt noch Boden (blau)'));else if(weich>n*.25||!p[6]&&fest<n*.45)teWarn('Teermaschine wartet: Erst festwalzen');else if(!frei()&&S.cash<TE_PREIS)teWarn('Teermaschine wartet: Teer ist alle, kein Geld');
  else{te.warn='';te.v=damp(te.v,TE_V,2,dt);const ds=te.v*dt;p[4]+=ds;teGeld(ds*(p[6]?TE_AUTO:TE_PREIS));
    const a=tePunkt(t,p[4],r);p[0]=a.x;p[1]=a.z;p[2]=Math.atan2(-a.tz,a.tx);
    const b=tePunkt(t,Math.max(0,p[4]-2.8),r);if(p[4]>=2.8||p[4]<.4)teDecke(b,dt)} // Decke unter der Bohle
  if(p[4]>q.L-.3)for(let s=p[4]-2.8;s<=q.L;s+=.3)teDecke(tePunkt(t,s,r),1);
  te.x=p[0];te.z=p[1];te.yaw=p[2]}

/* Selbst fahren: W und S, lenken mit A und D, die Leertaste schaltet den Teer an und aus. Die Bohle schwimmt: sie mittelt den Boden, auf einer Trasse nimmt sie deren Höhe */
function teAuf(){if(te.wer!==null)return toast('Da fährt schon '+(NET.leute.find(l=>l.nr===te.wer)?.name||'jemand'));Object.assign(te,{ich:true,an:false,kAlt:true,dy:undefined,kx:0,kz:0});fuss.auf=true;fuss.v=0;orb.d=13;orb.pitch=.45;beep([60,90,70,110],.09,'sawtooth');schalter();hud(true)}
function teAb(still){if(!te.ich)return;te.ich=te.an=false;te.v=0;fuss.auf=false;if(!teOk(W.teer)){W.teP=[te.x,te.z,te.yaw];changed=true}const [fx,fz]=fwd(te.yaw);fuss.x=clamp(te.x-fx-fz*2.4,-H+2,H-2);fuss.z=clamp(te.z-fz+fx*2.4,Z0+2,Z1-2);fuss.yaw=te.yaw;fuss.y=fuss.gy=rhAt(fuss.x,fuss.z);fuss.luft=fuss.vy=0;orb.d=6;orb.pitch=.28;if(NET.an)netzGehPost(true);if(!still){schalter();hud(true)}}
function teFahr(dt){const ok=playing&&!paused,t=ok?clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+joy.y,-1,1):0,s=ok?clamp((K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0)-joy.x,-1,1):0,kn=ok&&!!(K.Space||ptr.alt);
  if(kn&&!te.kAlt){te.an=!te.an;te.dy=undefined;te.warn='';beep(te.an?[330,440,550]:[440,330],.05);toast(te.an?'Teer läuft: '+(frei()?'kostet nix':TE_PREIS+' € je Meter'):'Teer aus')}te.kAlt=kn;
  let [fx,fz]=fwd(te.yaw);const vor=Math.sign(te.v||t)*3.6,k=cell(te.x+fx*vor,te.z+fz*vor),steil=k<0?9:rhAt(te.x+fx*vor,te.z+fz*vor)-rhAt(te.x,te.z),nass=k>=0&&wd[k]>.7,ruhe=te.an&&te.warn&&t>0;
  te.v=damp(te.v,(steil>1.5||nass)&&t*vor>0?0:t*(t<0?1.7:te.an?2:3.8)*(ruhe?0:1),te.an?2.4:1.5,dt);if((steil>1.5||nass)&&te.v*vor>0)te.v*=.6;if(!t&&Math.abs(te.v)<.04)te.v=0;
  te.dr=damp(te.dr||0,s*(te.an?.28:.5)*(te.an?clamp(Math.abs(te.v),0,1):1),3,dt);te.yaw+=te.dr*dt*(te.v<-.2?-1:1);[fx,fz]=fwd(te.yaw);
  te.x=clamp(te.x+(fx*te.v+(te.kx||0))*dt,-H+5,H-5);te.z=clamp(te.z+(fz*te.v+(te.kz||0))*dt,Z0+5,Z1-5);const q=Math.exp(-5*dt);te.kx=(te.kx||0)*q;te.kz=(te.kz||0)*q;
  const raus=(x,z,r)=>{const dx=te.x-x,dz2=te.z-z,d=Math.hypot(dx,dz2)||1,m=r+2;if(d<m){te.x=x+dx/d*m;te.z=z+dz2/d*m;te.v*=.7}};for(const f of felsen)if(felsDa(f))raus(f.x,f.z,f.r);for(const o of HARTE)raus(o.x,o.z,o.r);for(const b of wald)if(!b.st)raus(b.x,b.z,-.2);
  if(!te.an){te.dy=undefined;te.warn='';return}
  const gut=m=>{if(te.warn!==m){te.warn=m;if(m){toast(m,2.6);beep([300,240],.1)}}};
  // Was liegt vor der Bohle?
  const x=te.x-fx*2.3,z=te.z-fz*2.3;let n=0,sum=0,lo=1e9,hi=-1e9,wet=0,neu=0,hart=0;for(let b=-2.4;b<=2.41;b+=.4){const c=cell(x-fz*b,z+fx*b);if(c<0)continue;n++;if(fix[c]){hart++;continue}if(wd[c]>.05||softK(c)>.55)wet++;if(!road[c])neu++;sum+=h[c];lo=Math.min(lo,h[c]);hi=Math.max(hi,h[c])}
  const m=n-hart;if(m<n*.4){te.dy=undefined;te.warn='';return} // Beton vom Bauhof braucht keinen Teer
  if(wet>m*.3)return gut('Zu nass zum Teeren');if(hi-lo>1.1)return gut('Zu schief. Erst grob ebnen');if(!frei()&&S.cash<TE_PREIS&&neu)return gut('Teer ist alle, kein Geld');gut('');
  const ds=Math.max(0,te.v)*dt,soll=trasseHoehe(x,z),mit=sum/m,ziel=soll!==null&&Math.abs(soll-mit)<.6?soll:mit;te.dy=te.dy===undefined||Math.abs(te.dy-ziel)>1?ziel:te.dy+(ziel-te.dy)*(1-Math.exp(-ds/(soll===null?1.6:.5)));teGeld(ds*TE_PREIS*neu/m);
  te.s=(te.s||0)+ds;if(te.s>.18){te.s=0;teDecke({x:te.x-fx*2.85,z:te.z-fz*2.85,y:te.dy,tx:fx,tz:fz})}}
/* Hinstellen, federn, dampfen, und wer mitfährt, steht auf dem Fahrstand */
function teBild(dt,da){const [fx,fz]=fwd(te.yaw),y1=rhAt(te.x+fx*1.3,te.z+fz*1.3),y2=rhAt(te.x-fx*1.3,te.z-fz*1.3),y3=rhAt(te.x-fz*.95,te.z+fx*.95),y4=rhAt(te.x+fz*.95,te.z-fx*.95),yy=(y1+y2+y3+y4)/4;te.y=te.neu||Math.abs(te.y-yy)>2?yy:damp(te.y,yy,8,dt);te.neu=false;
  te.p=damp(te.p||0,Math.atan2(y1-y2,2.6),7,dt);te.r=damp(te.r||0,Math.atan2(y4-y3,1.9),7,dt);teG.position.set(te.x,te.y,te.z);teG.rotation.set(te.r,te.yaw,te.p,'YZX');
  const teert=te.v>.2&&(da||te.an&&!te.warn);teSchn.rotation.z+=(teert?te.v*dt*5:0);te.lampe.emissiveIntensity=te.warn?(Math.sin(te.t*8)>0?2:.1):da||te.ich||te.wer!==null?1+Math.sin(te.t*7):.2;
  if(teert&&Math.random()<dt*11){const a=(Math.random()-.5)*4.6;puff(te.x-fx*3-fz*a,te.y+.5,te.z-fz*3+fx*a,1,0xe8e4de,1.4)}
  if(te.ich||da||te.wer!==null){if(Math.random()<dt*4)puff(te.x+fx*.75+fz*.7,te.y+2.7,te.z+fz*.75-fx*.7,.35,0x77716a,1.2);const d=Math.hypot(look.x-te.x,look.z-te.z);if(d<38)crunch=Math.max(crunch,(Math.abs(te.v)>.2?.32:.1)*(1-d/38))}
  if(te.ich){fuss.yaw=te.yaw;fuss.v=0;teG.updateMatrixWorld();teSitz(ich,dt);fuss.x=te.x;fuss.z=te.z;fuss.y=fuss.gy=te.y+.5;if(!orb.drag&&orb.hold<0&&Math.abs(te.v)>.3)orb.yaw+=wrap(te.yaw-orb.yaw)*(1-Math.exp(-1.3*dt))}}
const teSitz=(g,dt)=>{g.position.set(-1.05,1.7,0).applyMatrix4(teG.matrixWorld);g.quaternion.copy(teG.quaternion);figurLauf(g,0,0,0,0,dt);for(const i of [0,1]){g.teile.arme[i].rotation.set(0,0,.75);g.teile.ellen[i].rotation.z=.55}};
function teDecke(b){for(let s=-TR_B/2;s<=TR_B/2+.01;s+=.2)for(const l of [-.3,0,.3]){const k=cell(b.x-b.tz*s+b.tx*l,b.z+b.tx*s+b.tz*l);if(k<0||fix[k])continue;const d=clamp(b.y-h[k],-1,1);h[k]+=d;if(loose[k]>0)loose[k]=Math.max(0,loose[k]+d);comp[k]=1;mob[k]=0;wild[k]=0;road[k]=1;wake(k)}teRand(b);changed=true}
/* Böschung: neben dem Teer geht der Boden über 1,5 m sanft (1:1,5) zur Straßenhöhe, sonst steht eine Wand da und nichts kommt hinauf */
function teRand(b){for(const sd of [-1,1])for(let s=TR_B/2+.2;s<=TR_B/2+1.7;s+=.2){const o=sd*s,k=cell(b.x-b.tz*o,b.z+b.tx*o);if(k<0||fix[k]||road[k])continue;const a=(s-TR_B/2)/1.5,d=clamp(h[k],b.y-a,b.y+a)-h[k];if(!d)continue;h[k]+=d;if(loose[k]>0)loose[k]=Math.max(0,loose[k]+d);comp[k]=Math.max(comp[k],.7);mob[k]=0;wild[k]=0;wake(k)}}
$('bTeer').onclick=e=>{teermaschine();e.target.blur()};
