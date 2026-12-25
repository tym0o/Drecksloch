/* ---------- Wasser, das fliesst ----------
   wd ist die Wassertiefe je Zelle (Meter), wu und wv das Tempo zur rechten und zur unteren Nachbarzelle.
   Gerechnet wird nur in wachen Bloecken (wAn), stehendes Wasser kostet nichts.
   Unter dem Grundwasserspiegel (gwAt) sickert Wasser nach, am Kartenrand laeuft der Bach oder Fluss nach.
   W.pumpen: [[x,z,Ufer-x,Ufer-z],...] schwimmende Pumpen. Im Mehrspieler schickt der Gastgeber den echten Stand */
const wu=F32(),wv=F32(),wAn=new Uint8Array(CN*CN),WB=32,WBN=Math.ceil((N-1)/WB),wNeu=new Uint8Array(WBN*WBN),wKachel=[];
const WDT=.05,P_MAX=4,P_LEISTUNG=.9,P_PFAND=300;
const gwAt=k=>map===1?wl[k]<-1?wl[k]:-99:map===0||map===5?-4:-99,bachWelt=()=>map!==1&&map!==2&&map!==4;
const wWach=k=>{const i=k%N,j=k/N|0,c=(j/CH|0)*CN+(i/CH|0),a=i%CH,b=j%CH;wAn[c]=1;if(!a&&i)wAn[c-1]=1;if(a===CH-1&&i<N-1)wAn[c+1]=1;if(!b&&j)wAn[c-CN]=1;if(b===CH-1&&j<N-1)wAn[c+CN]=1};
const wZeigen=c=>{const i=c%CN*CH,j=(c/CN|0)*CH,a=Math.min(WBN-1,i/WB|0),b=Math.min(WBN-1,j/WB|0);wNeu[b*WBN+a]=1;const L=!(i%WB),R=i%WB===WB-CH,U=!(j%WB),D=j%WB===WB-CH; // Nachbarkacheln mit neu zeichnen, wenn die Änderung am Rand liegt
  for(let dj=U?-1:0;dj<=(D?1:0);dj++)for(let di=L?-1:0;di<=(R?1:0);di++){const aa=a+di,bb=b+dj;if(aa>=0&&bb>=0&&aa<WBN&&bb<WBN)wNeu[bb*WBN+aa]=1}};

const wListe=[];let wZeit=0,wTakt=0;
/* Die zwei Schleifen laufen über bis zu 100 000 Zellen je Schritt, darum so ausgeschrieben: jeder Wert wird nur einmal gelesen, der rechte Nachbar ist gleich die nächste Zelle.
   Reihenfolge und Klammern nicht umstellen, sonst kommen im Mehrspieler und nach dem Laden andere Zahlen heraus */
const wGD=4*WDT,wRB=1-.6*WDT,wVM=1.9; // Schwerkraft mal Zeit, Reibung, höchstes Tempo
function wTempo(c){const i0=Math.max(2,c%CN*CH),j0=Math.max(2,(c/CN|0)*CH),i1=Math.min(N-3,c%CN*CH+CH),j1=Math.min(N-3,(c/CN|0)*CH+CH);
  for(let j=j0;j<j1;j++){let k=j*N+i0,d=wd[k],hk=h[k],s=hk+d;const e=j*N+i1;
    for(;k<e;k++){const d1=wd[k+1],h1=h[k+1],t1=h1+d1,d2=wd[k+N];let v=0,w=0;
      if(d>0||d1>0){const f=(s>t1?s:t1)-(hk>h1?hk:h1);if(f>=.004){v=(wu[k]+wGD*(s-t1)/C)*wRB/(1+.001/(f*f));v=v<-wVM?-wVM:v>wVM?wVM:v}}
      if(d>0||d2>0){const h2=h[k+N],t2=h2+d2,f=(s>t2?s:t2)-(hk>h2?hk:h2);if(f>=.004){w=(wv[k]+wGD*(s-t2)/C)*wRB/(1+.001/(f*f));w=w<-wVM?-wVM:w>wVM?wVM:w}}
      wu[k]=v;wv[k]=w;d=d1;hk=h1;s=t1}}}
/* v Tempo über die Kante, k und q die Zellen links und rechts (oder oben und unten) davon. Sagt, wie viel geflossen ist */
function wFluss(v,k,q){const o=v>0?k:q,z=v>0?q:k,ho=h[o],hz=h[z],do_=wd[o];let f=ho+do_-(ho>hz?ho:hz);if(f<=0)return 0;if(f>3)f=3;let m=(v<0?-v:v)*f*WDT/C;const x=do_*.24;if(x<m)m=x;wd[o]=do_-m;wd[z]+=m;return m}
function wBewegen(c,gw,gwRate,pegel){const ia=c%CN*CH,ja=(c/CN|0)*CH,i0=Math.max(2,ia),j0=Math.max(2,ja),i1=Math.min(N-3,ia+CH),j1=Math.min(N-3,ja+CH),rand=pegel>-99&&(ia<6||i1>N-7);let act=false,nass=false;
  for(let j=j0;j<j1;j++){const zr=j===ja||j===j1-1;let k=j*N+i0;
    for(let i=i0;i<i1;i++,k++){const v=wu[k],w=wv[k];
      if(v&&wFluss(v,k,k+1)>.0004){act=true;if(zr||i===ia||i===i1-1)wWach(k)}
      if(w&&wFluss(w,k,k+N)>.0004){act=true;if(zr||i===ia||i===i1-1)wWach(k)}
      let d=wd[k];const g=gw===1?gwAt(k)-h[k]:gw-h[k];
      if(g>0&&d<g-.005){d=Math.min(g,d+gwRate);act=true}
      if(rand&&(i<6||i>N-7)&&bio[k]===1&&pegel>h[k]){const e=pegel-h[k]-d;if(Math.abs(e)>.004){d+=e*.15;act=true}}
      if(d>0){if(d<.015&&g<=0&&Math.max(wd[k-1],wd[k+1],wd[k-N],wd[k+N])<.03){d-=.01*WDT;act=true} // dünner Film versickert
        if(d<.0005)d=0;else nass=true}
      wd[k]=d}}
  if(act)wAn[c]=1;if(nass||act){wZeigen(c);if(act&&(wTakt+c)%12===0)dirty[c]=1}}
function wasserSchritt(){wListe.length=0;const sparsam=!NET.an&&playing,vx=(look.x+H)/C/CH,vz=(look.z-Z0)/C/CH,nah=isTouch?14:28;
  /* Weit weg rechnet Wasser seltener: am Handy ab 90 m jedes dritte Mal, ab 180 m jedes sechste (am Rechner erst ab 180 und 360 m). Verloren geht nichts, es fließt dort nur langsamer */
  for(let c=0;c<CN*CN;c++)if(wAn[c]){if(sparsam&&(wTakt+c)%6){const x=c%CN-vx,z=(c/CN|0)-vz,d=x*x+z*z;if(d>nah*nah*4||d>nah*nah&&(wTakt+c)%3)continue}wAn[c]=0;wListe.push(c)}
  wTakt++;const gw=map===1?1:map===0||map===5?-4:-99,gwRate=(map===1?.002:.12)*WDT,pegel=bachWelt()?PEGEL[map]:-99;
  for(const c of wListe)wTempo(c); // 1. Tempo aus dem Gefälle
  for(const c of wListe)wBewegen(c,gw,gwRate,pegel)} // 2. Wasser verschieben, höchstens ein Viertel je Seite, dann wird nie etwas negativ

/* ---------- Trockenes Bachbett wird fest: ein Block nach dem anderen ---------- */
let trBlock=0;const trListe=[],hatBett=c=>{const i0=c%CN*CH,j0=(c/CN|0)*CH;for(let j=j0;j<Math.min(N,j0+CH);j++)for(let i=i0;i<Math.min(N,i0+CH);i++)if(bio[j*N+i]===1)return true;return false}; // nur Blöcke mit Bachbett
function trocknen(c,voll){const i0=c%CN*CH,j0=(c/CN|0)*CH;let neu=false;for(let j=Math.max(8,j0);j<Math.min(N-8,j0+CH);j++)for(let i=Math.max(8,i0);i<Math.min(N-8,i0+CH);i++){const k=j*N+i;if(bio[k]!==1)continue;
    const t=trock[k],n=Math.max(wd[k],wd[k-6],wd[k+6],wd[k-6*N],wd[k+6*N])>.12;trock[k]=voll?n?0:1:clamp(t+(n?-.25:.12),0,1);if(trock[k]>.5&&wd[k]>0&&wd[k]<.12){wd[k]=Math.max(0,wd[k]*.85-.002);wWach(k)}if(t!==trock[k])neu=true}
  if(neu)dirty[c]=1}
function dressWasser(){if(!wdDa){for(let i=0;i<30&&live.some(x=>x);i++)settle();wasserStart()} // erst rutscht der Boden, dann kommt das Wasser
  wu.fill(0);wv.fill(0);trock.fill(0);wAn.fill(1);wNeu.fill(1);trListe.length=0;if(bachWelt())for(let c=0;c<CN*CN;c++){if(!hatBett(c))continue;trListe.push(c);trocknen(c,true)}if(!Array.isArray(W.pumpen))W.pumpen=[];pumpenNeu();wasserBild(1e9)} // gleich alle Kacheln, sonst steht kurz das Wasser der alten Welt da

/* ---------- Anzeige: Kacheln mit 32 mal 32 Feldern, nur wo Wasser steht ---------- */
const WFARBE=[[0x3f93b8,0x1d5878],[0x5c8f80,0x2c5548],[0x3f93b8,0x1d5878],[0,0],[0x62a6c4,0x2d6685],[0x5f9a92,0x27504f],[0x55a3b4,0x1f5f74],[0x4fa6bd,0x17566e],[0x5aa7a0,0x24584f],[0x46a0c0,0x17566e],[0x5b9490,0x2a5450]].map(l=>l.map(x=>new THREE.Color(x)));
const wasserMat=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,roughness:.08,metalness:.15,depthWrite:false});
wasserMat.onBeforeCompile=s=>{s.uniforms.wind=WIND;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWo=position;');
  /* Touch: eine Welle mit fertiger Steigung, 4 statt 24 Zufallswerte je Bildpunkt, in der Ferne gar keine */
  if(isTouch){s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float wind;varying vec3 vWo;float wvh(vec2 i){vec3 q=fract(vec3(i.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(vViewPosition.z<70.){vec2 p=vWo.xz*2.2+vec2(wind*.4,wind*.25),i=floor(p),f=p-i,u=f*f*(3.-2.*f),d=6.*f*(1.-f);float a=wvh(i),b=wvh(i+vec2(1.,0.)),c=wvh(i+vec2(0.,1.)),e=wvh(i+vec2(1.,1.)),k=a-b-c+e;vec2 w=d*vec2(b-a+k*u.y,c-a+k*u.x)*.1*(1.-vViewPosition.z/70.);normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);}');return}
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float wind;varying vec3 vWo;float wvh(vec2 i){return fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);}float wvn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wvh(i),wvh(i+vec2(1.,0.)),f.x),mix(wvh(i+vec2(0.,1.)),wvh(i+vec2(1.,1.)),f.x),f.y);}').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec2 p=vWo.xz;float t=wind;vec2 e=vec2(.07,0.);\nfloat h0=wvn(p*1.6+vec2(t*.35,t*.2))+.5*wvn(p*3.7-vec2(t*.45,-t*.3)),hx=wvn((p+e.xy)*1.6+vec2(t*.35,t*.2))+.5*wvn((p+e.xy)*3.7-vec2(t*.45,-t*.3)),hz=wvn((p+e.yx)*1.6+vec2(t*.35,t*.2))+.5*wvn((p+e.yx)*3.7-vec2(t*.45,-t*.3));vec2 w=.55*vec2(hx-h0,hz-h0);normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);}')};
/* Zeichenkacheln so groß wie die vom Boden (64 Felder), neu gerechnet wird aber nur der Block (32 Felder), in dem sich etwas tut. nass: ein Bit je Block mit Wasser.
   Die Dreiecksliste kommt vom Boden darunter, in der Ferne also genauso grob */
const wKx=b=>Math.min(TN2-1,b%WBN*WB/TK|0),wKz=b=>Math.min(TN2-1,(b/WBN|0)*WB/TK|0);
function wKachelNeu(q){const b=boden[q],{i0,j0,w,d}=b,n=w*d,g=new THREE.BufferGeometry();
  const t={i0,j0,w,nass:0,lo:[0,0,0,0],hi:[0,0,0,0],da:false,p:new Float32Array(n*3),n:new Int16Array(n*4),c:new Uint16Array(n*4)};for(let j=0,o=0;j<d;j++)for(let i=0;i<w;i++,o++){t.p[o*3]=-H+(i0+i)*C;t.p[o*3+1]=h[(j0+j)*N+i0+i]-.6;t.p[o*3+2]=Z0+(j0+j)*C;t.n[o*4+1]=32767}
  t.at=[new THREE.BufferAttribute(t.p,3),new THREE.BufferAttribute(t.n,4,true),new THREE.BufferAttribute(t.c,4,true)];['position','normal','color'].forEach((k,i)=>g.setAttribute(k,t.at[i].setUsage(THREE.DynamicDrawUsage)));t.at[0].onUpload(()=>t.da=true);
  g.setIndex(b.g.index);g.boundingSphere=new THREE.Sphere(b.g.boundingSphere.center.clone(),TKR+6);
  t.m=new THREE.Mesh(g,wasserMat);t.m.matrixAutoUpdate=t.m.matrixWorldAutoUpdate=false;t.m.receiveShadow=true;t.m.renderOrder=1;scene.add(t.m);return t}
function wasserStufen(){for(const q in wKachel){const t=wKachel[q],b=boden[q];t.m.visible=t.nass>0&&b.nah;if(t.m.visible&&t.m.geometry.index!==b.g.index)t.m.geometry.setIndex(b.g.index)}}
const WFERN=()=>Math.min(scene.fog.far+14,isTouch?110:220); // weiter weg bleibt die Kachel vorgemerkt, bis man näher kommt
let wAb=0; // reihum, sonst kommen die hinteren Kacheln nie dran
function wasserBild(max=isTouch?2:4){const [hell,tief]=WFARBE[map],L=wNeu.length;for(let n=0;n<L&&max;n++){const b=wAb=(wAb+1)%L;if(!wNeu[b])continue;const kq=wKz(b)*TN2+wKx(b);let t=wKachel[kq];const i0=b%WBN*WB,j0=(b/WBN|0)*WB;if(max<1e6&&Math.hypot(-H+(i0+WB/2)*C-cam.position.x,Z0+(j0+WB/2)*C-cam.position.z)>WFERN())continue;wNeu[b]=0;const i1=Math.min(N,i0+WB+1),j1=Math.min(N,j0+WB+1);
    let da=false;for(let j=j0;j<j1&&!da;j++)for(let i=i0;i<i1;i++)if(wd[j*N+i]>.004){da=true;break}
    const bi=t||da?(i0/WB&1)+(j0/WB&1)*2:0;if(!da&&!(t&&(max>1e6||t.nass>>bi&1)))continue;if(!t)t=wKachel[kq]=wKachelNeu(kq);max--;let lo=99,hi=-99;if(da)t.nass|=1<<bi;else t.nass&=~(1<<bi);
    const s=(i,j)=>{const k=clamp(j,0,N-1)*N+clamp(i,0,N-1);if(wd[k]>.004)return h[k]+wd[k];let m=-99;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const e=i+u,f=j+v;if(e<0||f<0||e>=N||f>=N)continue;const q=f*N+e;if(wd[q]>.004)m=Math.max(m,h[q]+wd[q])}return m<-50?m:Math.min(m,h[k]+.02)};
    for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const k=j*N+i,d=wd[k],y=s(i,j),a=(j-t.j0)*t.w+i-t.i0,o=a*3,f=a*4;
      if(y<-50){t.p[o+1]=h[k]-.6;t.n[f]=t.n[f+2]=0;t.n[f+1]=32767;t.c[f+3]=0;t.c[f]=hell.r*65535;t.c[f+1]=hell.g*65535;t.c[f+2]=hell.b*65535;continue}
      const e=q=>q<-50?y:q,nx=e(s(i-1,j))-e(s(i+1,j)),nz=e(s(i,j-1))-e(s(i,j+1)),ny=2*C,m=1/Math.sqrt(nx*nx+ny*ny+nz*nz),u=Math.hypot(wu[k],wv[k]),x=smooth(0,1.1,d),sch=d>.004?smooth(.5,1.5,u)*.75:0;
      t.p[o+1]=y;lo=Math.min(lo,y);hi=Math.max(hi,y);t.n[f]=nx*m*32767;t.n[f+1]=ny*m*32767;t.n[f+2]=nz*m*32767;t.c[f]=65535*lerp(lerp(hell.r,tief.r,x),.92,sch);t.c[f+1]=65535*lerp(lerp(hell.g,tief.g,x),.96,sch);t.c[f+2]=65535*lerp(lerp(hell.b,tief.b,x),1,sch);t.c[f+3]=65535*(lerp(.5,.88,x)+sch*.1)}
    /* Nur die geänderten Zeilen zur Grafikkarte. Steht noch eine alte Meldung aus, kommen beide zusammen */
    for(const e of t.at){if(t.da){const u=e.updateRange,z=t.w*e.itemSize;let o=(j0-t.j0)*z,f=(j1-t.j0)*z;if(u.count>=0){o=Math.min(o,u.offset);f=Math.max(f,u.offset+u.count)}u.offset=o;u.count=f-o}e.needsUpdate=true}
    if(da){t.lo[bi]=lo;t.hi[bi]=hi}let l=99,m=-99;for(let e=0;e<4;e++)if(t.nass>>e&1){l=Math.min(l,t.lo[e]);m=Math.max(m,t.hi[e])}if(m>-50){const u=t.m.geometry.boundingSphere;u.center.y=(l+m)/2;u.radius=TKR+.5+(m-l)/2}}}

/* ---------- Schwimmpumpe ---------- */
const pumpG=new THREE.Group();scene.add(pumpG);let pumpK='';
const schlauchMat=new THREE.MeshStandardMaterial({color:0x2c5fa8,roughness:.7});
function pumpenNeu(){const k=JSON.stringify(W.pumpen);if(k===pumpK&&pumpG.children.length===W.pumpen.length)return;pumpK=k;while(pumpG.children.length){const g=pumpG.children[0];g.traverse(o=>{if(o.geometry)o.geometry.dispose()});pumpG.remove(g)}
  for(const p of W.pumpen){const g=new THREE.Group(),f=new THREE.Group();g.add(f);for(const z of [-.5,.5])cyl(.24,1.5,M.or,f,0,.05,z,'x',14);box(.9,.5,.6,M.y,f,0,.45,0);cyl(.16,.5,M.st,f,.2,.9,0,'y',12);box(.3,.2,.4,M.dk,f,-.3,.78,0);cyl(.09,.4,M.dk,f,-.35,1,.12,'y',8);
    const dx=p[2]-p[0],dz=p[3]-p[1],l=[[0,.5,0]];for(let i=1;i<=6;i++){const q=i/6,x=p[0]+dx*q,z=p[1]+dz*q;l.push([dx*q,Math.max(hAt(x,z),wlAt(x,z))+.12-hAt(p[0],p[1]),dz*q])}
    const s=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(a=>new THREE.Vector3(...a))),30,.11,8),schlauchMat);s.castShadow=true;g.add(s);const e=l[6];box(.7,.35,.7,M.dk,g,e[0],e[1],e[2]);cyl(.2,.3,M.ch,g,e[0],e[1]+.25,e[2],'y',12);
    shade(f);g.userData.f=f;g.position.set(p[0],hAt(p[0],p[1]),p[1]);pumpG.add(g)}}
/* Tiefste Stelle im Umkreis */
function wasserNah(x,z,r){let b=-1,bd=.12;const q=Math.ceil(r/C);for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const e=Math.hypot(i,j)*C;if(e>r)continue;const k=cell(x+i*C,z+j*C);if(k>=0){const d=Math.min(1.5,wd[k])-e*.015;if(d>bd){bd=d;b=k}}}return b}
function pumpe(){if(!playing||paused)return;const o=trOrt();if(!Array.isArray(W.pumpen))W.pumpen=[];
  const i=W.pumpen.findIndex(p=>Math.min(Math.hypot(p[0]-o.x,p[1]-o.z),Math.hypot(p[2]-o.x,p[3]-o.z))<7);
  if(i>=0){W.pumpen.splice(i,1);if(!frei())S.cash+=P_PFAND;toast('Pumpe eingepackt'+(frei()?'':', '+eur(P_PFAND)+' Pfand zurück'))}
  else{if(W.pumpen.length>=P_MAX)return toast('Mehr Pumpen hab ich nicht');const k=wasserNah(o.x,o.z,10);if(k<0)return toast('Hier ist kein Wasser zum Abpumpen');
    if(!frei()&&S.cash<P_PFAND)return toast('Pumpe kostet '+eur(P_PFAND)+' Pfand');if(!frei())S.cash-=P_PFAND;W.pumpen.push([+(-H+k%N*C).toFixed(2),+(Z0+(k/N|0)*C).toFixed(2),+o.x.toFixed(2),+o.z.toFixed(2)]);toast('Pumpe läuft!');beep([90,120,150],.08,'sawtooth')}
  changed=true;pumpenNeu();hud(true)}
const puLies=a=>Array.isArray(a)?a.filter(p=>Array.isArray(p)&&p.length===4&&p.every(Number.isFinite)).slice(0,P_MAX):[];
function pumpen(dt,t){W.pumpen.forEach((p,n)=>{const g=pumpG.children[n],ks=[];let voll=0;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){if(i*i+j*j>25)continue;const k=cell(p[0]+i*C,p[1]+j*C);if(k>=0&&wd[k]>.01){ks.push(k);voll+=wd[k]}}
    if(t&&ks.length){const m=Math.min(1,P_LEISTUNG*WDT/(C*C)/voll);for(const k of ks)wd[k]-=wd[k]*m;for(const k of ks)wWach(k)}
    if(g){const f=g.userData.f,k=cell(p[0],p[1]);f.position.y=damp(f.position.y,k>=0?wd[k]:0,5,dt)+Math.sin(time*31+n)*.004;f.rotation.y=.4*n;if(ks.length&&Math.random()<dt*5)puff(p[2],hAt(p[2],p[3])+.6,p[3],.5,0xcfe6ee,.9)}})}

function wasser(dt){wZeit+=dt;let n=0;while(wZeit>=WDT){wZeit-=WDT;if(n++<2){pumpen(dt,true);wasserSchritt()}}if(!n)pumpen(dt,false);
  if(trListe.length&&bachWelt())for(let i=0;i<2;i++){trBlock=(trBlock+1)%trListe.length;trocknen(trListe[trBlock],false)}wasserBild()}

/* ---------- Netz: der Gastgeber schickt bewegte Bloecke, 1 mm genau ---------- */
let wNetz=0;let wGesagt=null;const wOffen=new Uint8Array(CN*CN); // wGesagt: was die Gäste schon wissen. Unter 4 mm Unterschied lohnt kein Paket, sonst schickt ein ruhiger Fluss pausenlos
function wasserNeu(c){if(!wGesagt)wGesagt=new Float32Array(NN).fill(-1);let neu=false;const ci=c%CN*CH,cj=(c/CN|0)*CH;for(let j=cj;j<Math.min(N,cj+CH)&&!neu;j++)for(let i=ci;i<Math.min(N,ci+CH);i++)if(Math.abs(wd[j*N+i]-wGesagt[j*N+i])>.004){neu=true;break}if(neu)for(let j=cj;j<Math.min(N,cj+CH);j++)for(let i=ci;i<Math.min(N,ci+CH);i++)wGesagt[j*N+i]=wd[j*N+i];return neu}
function wasserPacken(){for(let c=0;c<CN*CN;c++)if(wAn[c])wOffen[c]=1;const l=[];for(let z=0;z<CN*CN&&l.length<24;z++){const c=wNetz;wNetz=(wNetz+1)%(CN*CN);if(wOffen[c]){wOffen[c]=0;if(wasserNeu(c))l.push(c)}}if(!l.length)return null;
  const u=new Uint16Array(l.length*(1+CH*CH));let p=0;for(const c of l){u[p++]=c;for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const a=c%CN*CH+i,b=(c/CN|0)*CH+j;u[p++]=a<N&&b<N?Math.min(65535,wd[b*N+a]*1000+.5):0}}return new Uint8Array(u.buffer)}
function wasserLesen(d){const r=d instanceof ArrayBuffer?d.slice(0):d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength);if(r.byteLength%514)return;const u=new Uint16Array(r);let p=0;while(p<u.length){const c=u[p++];if(c>=CN*CN)return;for(let j=0;j<CH;j++)for(let i=0;i<CH;i++){const a=c%CN*CH+i,b=(c/CN|0)*CH+j,v=u[p++]/1000;if(a<N&&b<N)wd[b*N+a]=v}wAn[c]=1;wZeigen(c)}}
