/* ---------- Teermaschine ----------
   Fährt von allein die Trasse entlang und legt eine 5 m breite Teerdecke auf Sollhöhe. Der Boden muss vorher eben und fest sein.
   Gespeichert: W.teer=[x, z, Richtung, Trassen-id, gefahrene Meter, Fahrsinn] oder null. Im Mehrspieler fährt sie beim Gastgeber */
const TE_V=1.1,TE_PREIS=5,te={y:0,v:0,w:0,t:0,warn:'',dash:0},teG=new THREE.Group(),teSchn=new THREE.Group();
const teOk=p=>Array.isArray(p)&&p.length>5&&p.every(Number.isFinite)&&inMap(p[0],p[1],-2);
{const t=teG,r=mat(0xe8681c,{roughness:.4,lack:true}),d=M.dk,s=M.st;
 for(const z of [-.95,.95]){box(3.4,.62,.42,d,t,-.1,.42,z);for(let i=0;i<5;i++)cyl(.24,.46,s,t,-1.4+i*.65,.34,z,'z',12)}
 box(3.3,.85,2.1,r,t,-.35,1.25,0);for(let i=0;i<4;i++)for(const z of [-1.07,1.07])box(.9,.06,.05,d,t,-.2,1+i*.14,z);
 // Kübel vorne, Wände klappen schräg auf
 for(const z of [-1,1]){const w=box(1.9,.85,.1,r,t,2.15,1.2,z*1.42);w.rotation.x=z*.35}box(1.9,.1,2.5,d,t,2.15,.75,0);box(.1,.7,2.6,r,t,1.2,1.2,0);cyl(.16,2.2,s,t,3.15,.5,0,'z',14);box(1.6,.3,2.1,new THREE.MeshStandardMaterial({color:0x17151a,roughness:.7}),t,2.1,1,0);
 // Fahrstand mit Dach
 for(const z of [-.6,.6]){box(.5,.16,.5,d,t,-1,1.85,z);box(.12,.5,.5,d,t,-1.25,2.1,z)}box(.35,.5,1.5,d,t,-.1,1.95,0);cyl(.16,.04,s,t,-.36,2.25,.6,'x',12);for(const x of [-1.8,.2])for(const z of [-1,1])cyl(.045,1.9,d,t,x,2.6,z,'y',8);box(2.5,.12,2.5,r,t,-.8,3.58,0);
 cyl(.09,.9,d,t,.75,2.1,-.7,'y');griff(t,-1.9,.4,2.2,1.05);griff(t,-1.9,.4,2.2,-1.05);const l=cyl(.1,.2,new THREE.MeshStandardMaterial({color:0xff7a00,emissive:0xff6a00,emissiveIntensity:.2}),t,-1.6,3.75,.9,'y');l.userData.einzeln=true;te.lampe=l.material;
 // Verteilerschnecke und Bohle, 5 m breit
 t.add(teSchn);BEWEGT.add(teSchn);teSchn.position.set(-2.05,.42,0);cyl(.07,4.7,s,teSchn,0,0,0,'z',8);for(let i=0;i<16;i++)box(.34,.06,.12,M.ch,teSchn,0,0,-2.25+i*.3).rotation.z=i*.8;
 box(.95,.34,5,d,t,-2.85,.3,0);box(.7,.12,4.9,r,t,-2.85,.52,0);box(.5,.06,5,s,t,-3.5,.62,0);for(const z of [-1.25,1.25]){box(2.4,.16,.12,r,t,-1.75,.85,z).rotation.z=.12;cyl(.06,1,M.ch,t,-2.5,1.15,z,'y')}for(let i=0;i<8;i++)box(.04,.2,.5,i%2?M.wh:M.rd,t,-3.33,.4,-2.1+i*.6);
 schrift(t,'PECHVOGEL',1.6,.32,-.4,1.5,1.09,0,'#ffffff');schrift(t,'PECHVOGEL',1.6,.32,-.4,1.5,-1.09,Math.PI,'#ffffff');shade(t);kanten(t);buendeln(t);t.visible=false;scene.add(t)}
const teTrasse=()=>teOk(W.teer)&&Array.isArray(W.trassen)?W.trassen.find(t=>t.id===W.teer[3]):null;
/* Punkt auf der Kurve nach s Metern, Fahrsinn eingerechnet */
function tePunkt(t,s,r){const k=trKurve(t),L=(k.length-1)*TR_DS,u=clamp((r>0?s:L-s)/TR_DS,0,k.length-1),i=Math.min(k.length-2,Math.floor(u)),f=u-i,a=k[i],b=k[i+1];const tx=lerp(a.tx,b.tx,f)*r,tz=lerp(a.tz,b.tz,f)*r;return{x:lerp(a.x,b.x,f),z:lerp(a.z,b.z,f),y:lerp(a.y,b.y,f),tx,tz,L}}
function teermaschine(){if(!playing||paused)return;if(NET.gast)return toast('Die Teermaschine holt der Gastgeber');if(teOk(W.teer)){W.teer=null;changed=true;return toast('Teermaschine ist weg')}
  const n=trNah(25);if(!n||n[0].p.length<2)return toast('Erst zwei Pflöcke setzen, dann fährt sie daran entlang',3);const t=n[0],o=trOrt(),a=t.p[0],e=t.p[t.p.length-1],r=Math.hypot(a[0]-o.x,a[1]-o.z)<=Math.hypot(e[0]-o.x,e[1]-o.z)?1:-1,p=tePunkt(t,0,r);
  W.teer=[p.x,p.z,Math.atan2(-p.tz,p.tx),t.id,0,r];te.v=0;te.warn='';changed=true;beep([440,550,660]);toast('Teermaschine fährt los')}
function teWarn(s){te.v=0;if(te.warn!==s){te.warn=s;toast(s,3);beep([300,240],.1)}}
function teerer(dt){const da=teOk(W.teer),p=W.teer;teG.visible=da;$('bTeer').textContent=da?'Teermaschine weg':'Teermaschine';if(!da)return;te.t+=dt;
  if(!NET.gast){const t=teTrasse();if(!t||t.p.length<2){W.teer=null;return}const r=p[5]<0?-1:1,q=tePunkt(t,p[4],r),vv=[1.2,2,2.8].map(a=>tePunkt(t,p[4]+a,r));let n=0,weich=0,schief=0,hoch=0,fest=0;
    for(const v0 of vv)for(let s=-2;s<=2.01;s+=.5){const k=cell(v0.x-v0.tz*s,v0.z+v0.tx*s);n++;if(k<0||wd[k]>.05){weich++;continue}if(road[k]){fest++;continue}fest+=comp[k]>.45?1:0;if(softK(k)>.3)weich++;const d=h[k]-v0.y;if(Math.abs(d)>.36)schief++;hoch+=d}
    const [vx,vz]=fwd(p[2]),weg=V.some(v=>{const dx=v.x-p[0],dz=v.z-p[1],a=dx*vx+dz*vz;return a>0&&a<3.6+v.rad&&Math.abs(dz*vx-dx*vz)<1.6+v.rad*.5});
    if(p[4]>=q.L-.05){W.teer=null;changed=true;toast('Fertig geteert!');beep([660,880,1320]);return}
    if(weg){if(te.v>.1||!te.warn)teWarn('Teermaschine: Da steht was im Weg')}else if(schief>n*.25)teWarn('Teermaschine wartet: Hier '+(hoch>0?'muss noch was weg (rot)':'fehlt noch Boden (blau)'));else if(weich>n*.25||fest<n*.45)teWarn('Teermaschine wartet: Erst festwalzen');else if(!frei()&&S.cash<TE_PREIS)teWarn('Teermaschine wartet: Teer ist alle, kein Geld');
    else{te.warn='';te.v=damp(te.v,TE_V,2,dt);const ds=te.v*dt;p[4]+=ds;te.w+=ds*TE_PREIS;if(!frei()&&te.w>=1){const g=Math.floor(te.w);te.w-=g;S.cash=Math.max(0,S.cash-g)}
      const a=tePunkt(t,p[4],r);p[0]=a.x;p[1]=a.z;p[2]=Math.atan2(-a.tz,a.tx);
      // Decke unter der Bohle
      const b=tePunkt(t,Math.max(0,p[4]-2.8),r);if(p[4]>=2.8||p[4]<.4)teDecke(b,dt)}
    if(p[4]>q.L-.3)for(let s=p[4]-2.8;s<=q.L;s+=.3)teDecke(tePunkt(t,s,r),1)}
  else te.v=W.teer.lauf?TE_V:0;
  const [fx,fz]=fwd(p[2]),y1=rhAt(p[0]+fx*1.3,p[1]+fz*1.3),y2=rhAt(p[0]-fx*1.3,p[1]-fz*1.3),yy=(y1+y2)/2;te.y=Math.abs(te.y-yy)>2?yy:damp(te.y,yy,8,dt);teG.position.set(p[0],te.y,p[1]);teG.rotation.set(0,p[2],Math.atan2(y1-y2,2.6));
  teSchn.rotation.z+=te.v*dt*5;te.lampe.emissiveIntensity=te.warn?(Math.sin(te.t*8)>0?2:.1):1+Math.sin(te.t*7);
  if(te.v>.2){if(Math.random()<dt*9){const a=(Math.random()-.5)*4.6;puff(p[0]-fx*3-fz*a,te.y+.5,p[1]-fz*3+fx*a,1,0xe8e4de,1.4)}const d=Math.hypot(V[cur].x-p[0],V[cur].z-p[1]);if(d<35)crunch=Math.max(crunch,.3*(1-d/35))}
  V.forEach((v,i)=>{if(!netzMein(v)||v.air)return;const dx=v.x-p[0],dz=v.z-p[1],a=dx*fx+dz*fz,b=dz*fx-dx*fz,hr=HULL[i][1]*v.g,da=3.4+hr-Math.abs(a),db=1.6+hr-Math.abs(b);if(da<=0||db<=0)return;if(da<db){const s=Math.sign(a||1)*da;v.x+=fx*s;v.z+=fz*s}else{const s=Math.sign(b||1)*db;v.x-=fz*s;v.z+=fx*s}v.v*=.8})}
function teDecke(b){for(let s=-TR_B/2;s<=TR_B/2+.01;s+=.2)for(const l of [-.3,0,.3]){const k=cell(b.x-b.tz*s+b.tx*l,b.z+b.tx*s+b.tz*l);if(k<0||fix[k])continue;const d=clamp(b.y-h[k],-.4,.4);h[k]+=d;if(loose[k]>0)loose[k]=Math.max(0,loose[k]+d);comp[k]=1;mob[k]=0;wild[k]=0;road[k]=1;wake(k)}teRand(b);changed=true}
/* Böschung: neben dem Teer geht der Boden über 1,5 m sanft (1:1,5) zur Straßenhöhe, sonst steht eine Wand da und nichts kommt hinauf */
function teRand(b){for(const sd of [-1,1])for(let s=TR_B/2+.2;s<=TR_B/2+1.7;s+=.2){const o=sd*s,k=cell(b.x-b.tz*o,b.z+b.tx*o);if(k<0||fix[k]||road[k])continue;const a=(s-TR_B/2)/1.5,d=clamp(h[k],b.y-a,b.y+a)-h[k];if(!d)continue;h[k]+=d;if(loose[k]>0)loose[k]=Math.max(0,loose[k]+d);comp[k]=Math.max(comp[k],.7);mob[k]=0;wild[k]=0;wake(k)}}
$('bTeer').onclick=e=>{teermaschine();e.target.blur()};
