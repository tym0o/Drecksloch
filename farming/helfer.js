/* ---------- Drecksloch-Farming: Helfer ----------
   H im Fahrersitz: Ein Helfer übernimmt genau die Maschine mit dem Gerät, das dranhängt, und fährt das Feld in Bahnen ab.
   Er lenkt über dieselben Eingaben wie der Spieler (fahrStep), kostet Lohn und kauft Saatgut und Dünger selbst nach.
   Zwischen den Bahnen fährt er die kürzeste Kurve mit festem Wendekreis (dubins), die passt von jeder Stelle aus */
const HNAME=['Klaus','Uschi','Jochen','Babsi','Hotte','Gerda'],HKANN=['pflug','grubber','saat','streuer','spritze','fass','maeher','wender','schwader','ladewagen','presse','kopf','striegel','mist','roder'];
/* Kürzeste Kurve aus Bogen und Gerade von (x,y,t) nach (X,Y,T), Radius r. Winkel wie yaw, y zeigt nach -z */
function dubins(x,y,t,X,Y,T,r){const m=a=>((a%6.28319)+6.28319)%6.28319,dx=(X-x)/r,dy=(Y-y)/r,D=Math.hypot(dx,dy),w=Math.atan2(dy,dx),a=m(t-w),b=m(T-w),sa=Math.sin(a),sb=Math.sin(b),ca=Math.cos(a),cb=Math.cos(b),cab=Math.cos(a-b),l=[];
  let p=2+D*D-2*cab+2*D*(sa-sb);if(p>=0){const q=Math.atan2(cb-ca,D+sa-sb);l.push([m(q-a),Math.sqrt(p),m(b-q),1,0,1])}p=2+D*D-2*cab+2*D*(sb-sa);if(p>=0){const q=Math.atan2(ca-cb,D-sa+sb);l.push([m(a-q),Math.sqrt(p),m(q-b),-1,0,-1])}
  p=-2+D*D+2*cab+2*D*(sa+sb);if(p>=0){const s=Math.sqrt(p),q=Math.atan2(-ca-cb,D+sa+sb)-Math.atan2(-2,s);l.push([m(q-a),s,m(q-b),1,0,-1])}p=D*D-2+2*cab-2*D*(sa+sb);if(p>=0){const s=Math.sqrt(p),q=Math.atan2(ca+cb,D-sa-sb)-Math.atan2(2,s);l.push([m(a-q),s,m(b-q),-1,0,1])}
  p=(6-D*D+2*cab+2*D*(sa-sb))/8;if(Math.abs(p)<=1){const s=m(6.28319-Math.acos(p)),q=m(a-Math.atan2(ca-cb,D-sa+sb)+s/2);l.push([q,s,m(a-b-q+s),-1,1,-1])}p=(6-D*D+2*cab+2*D*(sb-sa))/8;if(Math.abs(p)<=1){const s=m(6.28319-Math.acos(p)),q=m(-a-Math.atan2(ca-cb,D+sa-sb)+s/2);l.push([q,s,m(m(b)-a-q+m(s)),1,-1,1])}
  l.sort((u,v)=>u[0]+u[1]+u[2]-v[0]-v[1]-v[2]);const weg=l=>{let qx=x,qy=y,qt=t;const o=[[x,-y]];for(let i=0;i<3;i++){const k=l[i+3],n=Math.max(1,Math.ceil(l[i]*r/.7)),s=l[i]*r/n;for(let j=0;j<n;j++){const dt=k*s/r;qx+=Math.cos(qt+dt/2)*s;qy+=Math.sin(qt+dt/2)*s;qt+=dt;o.push([qx,-qy])}}return o};
  for(const q of l){const o=weg(q),e=o[o.length-1];if(Math.hypot(e[0]-X,e[1]+Y)<1)return o}return [[x,-y],[X,-Y]]}
/* Wo liegt was? Mitten der Schwade quer zur Fahrtrichtung, die dicksten zuerst gesucht */
function schwadBahnen(f,b){const l=new Map(),m=[];for(let j=f.j0;j<=f.j1;j++)for(let i=f.i0;i<=f.i1;i++){const k=j*N+i,n=f.dir?j:i;if(lm[k]>2)l.set(n,(l.get(n)||0)+lm[k])}const r=Math.max(1,Math.round(b/2/C)),max=Math.max(0,...l.values());for(;;){let bn=-1,bm=max*.06+40;for(const [n,q] of l)if(q>bm){bm=q;bn=n}if(bn<0)break;let s=0,g=0;for(let n=bn-r;n<=bn+r;n++){const q=l.get(n)||0;s+=q;g+=q*n;l.delete(n)}m.push(g/s*C-H)}return m.sort((a,c)=>a-c)}
/* Wer im Sitz sitzt: der Helfer, außer ein Spieler bleibt drin */
function helferFig(v){const q=v.helfer;if(!q)return;if(v===drin||v.wer!=null)return helferFigWeg(v);if(!q.fig){q.fig=figurBauen([2,q.n,q.n%6,q.n%8,q.n%3,0,1+q.n%3,(q.n*5+2)%12,3,10,0]);setzen(q.fig,v)}}
const helferFigWeg=v=>{const q=v.helfer;if(q&&q.fig){v.root.remove(q.fig);figurWeg(q.fig);q.fig=null}};
function helferStart(v){if(NET.gast)return netzTu('helf',v.nr);const G=werkG(v),f=feldBei(v.x,v.z)||G&&feldBei(G.x,G.z);if(!G||!HKANN.includes(G.d.art))return toast('Der Helfer braucht ein Gerät fürs Feld');if(!f)return toast('Fahr erst auf ein Feld');if(!f.mein)return toast('Das Feld gehört dir nicht');
  const b=G.d.b*.96,q=f.dir?[f.z0,f.z1]:[f.x0,f.x1],l=f.dir?[f.x0,f.x1]:[f.z0,f.z1],n=Math.max(1,Math.ceil((q[1]-q[0]-.3)/b)),bahnen=[];for(let i=0;i<n;i++)bahnen.push(n===1?(q[0]+q[1])/2:lerp(q[0]+b/2,q[1]-b/2,i/(n-1)));
  if(G.d.art==='ladewagen'||G.d.art==='presse'){bahnen.length=0;bahnen.push(...schwadBahnen(f,b));if(!bahnen.length)return toast('Hier liegt nichts zum Einsammeln')}
  const p=f.dir?v.z:v.x,e=f.dir?v.x:v.z;if(Math.abs(p-q[0])>Math.abs(p-q[1]))bahnen.reverse();const R=Math.abs(v.d.L)/Math.tan(.6)+(G.d.an==='zug'?1.6:.5),sprung=Math.max(1,Math.ceil(2*R/b)),folge=[],offen2=new Set(bahnen.keys());
  /* Reihenfolge: lieber ein paar Bahnen überspringen als auf der Stelle wenden */
  let i=0;while(offen2.size){folge.push(i);offen2.delete(i);let bw=1e9,best=0;for(const j of offen2){const a=Math.abs(bahnen[j]-bahnen[i])/b,w=(a<sprung?(sprung-a)*3+2:a-sprung)+j*.02;if(w<bw){bw=w;best=j}}i=best}
  v.helfer={f,bahnen,folge,nr:0,l,R,r:Math.abs(e-l[0])<Math.abs(e-l[1])?1:-1,ph:'weg',weg:null,i:0,still:0,lohn:0,seit:G.d.seite||0,n:Math.floor(Math.random()*6)};G.lauf=false;G.soll=false;G.pass++;v.aus=v.tank<=0;v.temp=0;v.rohrAn=!!v.d.haeck;FS.stat.helfer=1;toast(HNAME[v.helfer.n]+' übernimmt');hudNeu()}
function helferWeg(v,grund){const q=v.helfer;if(!q)return;if(NET.gast)return netzTu('helfweg',v.nr);helferFigWeg(v);v.helfer=null;v.nach=3;const G=werkG(v);if(G){G.lauf=false;G.soll=false}if(v!==drin&&v.wer==null)v.aus=true;if(grund){toast(grund,3.5);if(v.wer&&!umleit)sagAn(v.wer,grund)}if(q.lohn>1)hinweis('Lohn für den Helfer: '+eur(q.lohn),5);hudNeu()}
/* Wo die Arbeitsbreite sitzt, von der Maschine aus nach vorn */
const werkVorn=(v,G)=>(G.d.an==='kopf'?v.kx+v.kl:G.d.an==='zug'?v.kugel-G.d.L:v.hh)+G.d.xa;
function helferFahr(v,dt){const q=v.helfer,G=werkG(v),e={gas:0,lenk:0,bremse:false},name=HNAME[q.n],ende=t=>(helferWeg(v,name+': '+t),e);if(!G)return ende('Kein Gerät dran');
  helferFig(v);
  const l=LOHN*(hart()?1.6:1)*dt*(v.d.kat==='drescher'?1.6:1);geld(-l,'Helfer');q.lohn+=l;if(FS.geld<(hart()?0:-2000))return ende('Erst will ich Kohle sehen');if(v.tank<=.01)return ende('Tank ist leer!');
  /* Voll: warten, bis wieder Platz ist */
  if(v.rohr?v.load>=v.d.cap*.995:(G.d.art==='ladewagen'||G.d.art==='roder')&&G.load>=G.d.cap*.995){if(!q.voll){q.voll=true;const tx=`${name}: ${v.rohr?(v.d.haeck?'Der Häcksler':'Korntank'):'Wagen'} ist voll!`;toast(tx,3);sagAn(v.wer,tx);beep([700,500,700],.12)}if(v.rohr)v.rohrAn=true;else return ende(G.d.art==='roder'?'Bunker ist voll, mach ihn leer':'Wagen ist voll, fahr ihn weg')}
  if(q.voll){if(v.load>v.d.cap*(v.d.haeck?.4:.06)&&(v.rohrAn||v.load>v.d.cap*.9)){v.rohrAn=true;e.bremse=true;G.lauf=false;return e}q.voll=false;v.rohrAn=!!v.d.haeck;if(G.soll)G.lauf=true}
  const w=G.d.art==='saat'?G.d.was[0]:G.d.art==='spritze'&&G.ware==='mittel'?'mittel':G.d.art==='streuer'||G.d.art==='spritze'?'duenger':'';if(w&&G.load<G.d.cap*.03){const m=G.d.cap*.5,p=m*einkaufPreis(w)*1.15;if(FS.geld<p)return ende(`Kein Geld für ${WARE[w]}`);geld(-p,WARE[w]);G.load+=m;G.ware=w}if((G.d.art==='fass'||G.d.art==='mist')&&G.load<=0)return ende(G.d.art==='mist'?'Kein Mist mehr drauf':'Fass ist leer');
  const f=q.f,r=q.r,quer=q.bahnen[q.folge[q.nr]],sv=f.dir?r:-r,ziel=quer-sv*q.seit,hw=f.dir?(r>0?0:Math.PI):-r*Math.PI/2,wv=werkVorn(v,G),start=r>0?q.l[0]:q.l[1],stopL=r>0?q.l[1]:q.l[0],lang=f.dir?v.x:v.z,werk=lang+r*wv,mx=v.d.kat==='drescher'?.82:.74;let zx,zz,ld,soll=G.d.v/3.6;
  /* Vor dem Hindernis erst ein Stück zurück, sonst dreht er genau hinein */
  if(q.ph==='rueck'){q.rt+=dt;if(Math.hypot(v.x-q.rx,v.z-q.rz)<5&&q.rt<6){e.gas=-.6;return e}q.ph='weg'}
  if(q.ph==='weg'){const el=start-r*(Math.max(wv,0)+(G.d.an==='zug'?5:2));if(!q.weg){const [X,Z]=f.dir?[el,ziel]:[ziel,el];q.weg=dubins(v.x,-v.z,v.yaw,X,-Z,hw,q.R);q.i=0}
    const p=q.weg;let bd=1e9;for(let i=q.i;i<Math.min(p.length,q.i+12);i++){const d=Math.hypot(p[i][0]-v.x,p[i][1]-v.z);if(d<bd){bd=d;q.i=i}}const n=Math.min(p.length-1,q.i+4);[zx,zz]=p[n];ld=Math.max(1.6,Math.hypot(zx-v.x,zz-v.z));soll=Math.min(soll,q.i>p.length*.8?2.8:3.4);if(q.i>=p.length-3){q.ph='bahn';q.weg=null}}
  if(q.ph==='bahn'){ld=clamp(2.4+Math.abs(v.v)*.7,3,7);const ll=lang+r*ld;[zx,zz]=f.dir?[ll,ziel]:[ziel,ll];const an=(werk-start)*r>-.7&&(werk-stopL)*r<.2;if(an!==G.soll){G.soll=an;G.lauf=an}if(!an)soll=Math.min(soll,3.2);
    if((werk-stopL)*r>.3){q.hing=0;G.soll=G.lauf=false;q.nr++;if(q.nr>=q.folge.length){beep([520,660,880],.09);return ende(q.luecke?'Fertig, bis auf die Stelle, wo was steht':'Fertig, Chef!')}q.r=-r;q.ph='weg';q.weg=null;return e}}
  const al=wrap(Math.atan2(-(zz-v.z),zx-v.x)-v.yaw),st=Math.atan(Math.abs(v.d.L)*2*Math.sin(clamp(al,-1.57,1.57))/ld);e.lenk=clamp(-st/mx,-1,1);e.gas=clamp((soll-v.v)*1.1+.2,0,1);if(v.v>soll+.8)e.gas=-.3;
  q.still=Math.abs(v.v)<.15?q.still+dt:0;if(q.still>4&&(q.hing=(q.hing||0)+1)>4)return ende('Da steht was im Weg');if(q.still>4&&q.ph==='bahn'){/* Hängt auf der Bahn: den Rest auslassen und mit der nächsten weitermachen, statt sich Stück für Stück durchzumogeln */
    q.still=0;q.luecke=1;G.soll=G.lauf=false;q.nr++;if(q.nr>=q.folge.length)return ende('Fertig, nur eine Stelle fehlt, da steht was');q.r=-r;q.ph='rueck';q.rx=v.x;q.rz=v.z;q.rt=0;q.weg=null;const tx=name+': Da steht was, die Bahn lass ich aus';toast(tx,3);sagAn(v.wer,tx);return e}
  if(q.still>4){/* Hängt beim Wenden fest: an den Anfang der Bahn umsetzen, der Helfer verrät nicht wie */q.still=0;q.ph='bahn';q.weg=null;const el=(werk-start)*r>0?clamp(lang+r*3,Math.min(...q.l),Math.max(...q.l)):start-r*Math.max(wv,0);[v.x,v.z]=f.dir?[el,ziel]:[ziel,el];v.yaw=hw;v.fed=false;v.y=0;if(G.d.an==='zug'){[G.x,G.z]=ort(v,v.kugel-G.d.L,0);G.yaw=hw;G.fed=false}}
  return e}
