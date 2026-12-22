/* ---------- Erz, Werkzeug für große Welten und das Erztal (Welt 7) ----------
   Gespeichert wird überall der Unterschied zum Urgelände: Wer die Formeln hier ändert, verschiebt gespeicherte Löcher.
   Erz steckt als Linse im Boden: ea Sorte (0 keins, sonst ERZ-Nummer), eo Oberkante, eu Unterkante. Was abgetragen ist, senkt eo für immer. Nach dem Laden folgt eo aus der Bodenhöhe */
const ERZ=[null, // Sorte: Name, Farbe, Euro je m³, nötige Kraft vom Bagger, Härte. Reihenfolge nicht ändern, Steine speichern die Nummer
  {name:'Kohle',farbe:0x24242a,preis:90,kraft:0,hart:2},
  {name:'Kupfer',farbe:0xc8643a,preis:260,kraft:1.2,hart:3},
  {name:'Eisen',farbe:0x8e3b2c,preis:380,kraft:1.5,hart:3.4},
  {name:'Silber',farbe:0xc9d6e2,preis:900,kraft:1.7,hart:3.6},
  {name:'Gold',farbe:0xffc21f,preis:2200,kraft:2.2,hart:4},
  {name:'Smaragd',farbe:0x18c070,preis:4500,kraft:2.9,hart:4.6},
  {name:'Torf',farbe:0x3a2416,preis:70,kraft:0,hart:1.3},
  {name:'Bernstein',farbe:0xf09a14,preis:1500,kraft:1.2,hart:2.2},
  {name:'Salz',farbe:0xf6efe8,preis:110,kraft:0,hart:1.8},
  {name:'Türkis',farbe:0x1fc7c2,preis:2000,kraft:1.9,hart:3.6},
  {name:'Bergkristall',farbe:0xb8dcff,preis:2800,kraft:2.2,hart:4},
  {name:'Marmor',farbe:0xf3eee6,preis:420,kraft:1.2,hart:3},
  {name:'Ton',farbe:0xc4562e,preis:60,kraft:0,hart:1.5}];
const FARBTXT=a=>'#'+ERZ[a].farbe.toString(16).padStart(6,'0');
/* Was in der aktuellen Welt gilt. weltDaten() füllt es vor genesis() */
let ADERN=[],SEEN={},LAGER={x:0,z:0,y:0,name:''},GIPFEL=null,GRAB=null,OEL=[],SAEGE=null;
const ANKAUF={x:62,z:-34};
/* Vorkommen: art, Ort, Radius, Erde obendrauf, Dicke, wo */
const ERZTAL={adern:[{art:1,x:74,z:66,r:8,c:.3,d:4,wo:'Alter Tagebau'},{art:1,x:-128,z:48,r:8,c:1.6,d:4,wo:'Westhügel'},
  {art:2,x:-112,z:243,r:6.5,c:.6,d:3.5,wo:'Flanke vom Zinken'},{art:3,x:136,z:74,r:7,c:.4,d:4,wo:'Rotwand'},{art:3,x:118,z:232,r:6.5,c:.8,d:4,wo:'Eisenspitz, Südseite'},
  {art:4,x:-62,z:92,r:5.5,c:.5,d:3,wo:'Grund vom Talsee'},{art:5,x:78,z:264,r:5.5,c:1,d:3,wo:'Gipfel vom Eisenspitz'},{art:6,x:-8,z:301,r:4.5,c:.7,d:2.6,wo:'Grund vom Bergsee'}],
/* Gewässer und Becken für Aufträge. v0 ist die Wassermenge am Anfang */
seen:{tal:{x:-62,z:92,rx:19,rz:15,lv:.6,bett:-1.6,v0:0},tuempel:{x:42,z:30,rx:8,rz:7,lv:.3,bett:-.7,v0:0},berg:{x:-8,z:301,rx:20,rz:13,lv:21.4,bett:18.9,v0:0},becken:{x:-28,z:211,rx:17,rz:15,lv:4.6,bett:.8,v0:0}},
lager:{x:20,z:188,y:3,name:'Bergfuß'},gipfel:{x:78,z:262}},klammZ=x=>150+14*Math.sin(x*.022)+6*Math.sin(x*.05+1),KLAMM=-1.9;
const ea=U8(),eo=F32(),eu=F32();
const erzMenge=ERZ.map(()=>0),erzOrt=ERZ.map(()=>0); // gelöst, aber noch nicht als Stein rausgekullert
function erzCut(k,y,d){const o=Math.min(y,eo[k]),u=Math.max(y-d,eu[k]);if(o>u){const a=ea[k];erzMenge[a]+=(o-u)*C*C;erzOrt[a]=k;eo[k]=u}}
const erzHier=(k,y)=>ea[k]&&y<=eo[k]+.03&&y>eu[k]?ea[k]:0;
const erzNachLaden=()=>{for(let k=0;k<NN;k++)if(ea[k])eo[k]=Math.min(eo[k],h[k]-loose[k])};

/* Serpentine um einen Berg: gleichmäßige Steigung, der Radius folgt der Höhe */
function spirale(b,w0,s,y0,y1,st){const l=[];let w=w0;for(let y=y0;y<=y1;y+=.4){const d=b.r*(1-Math.pow(y/b.h,1/b.p));l.push([b.x+Math.cos(w)*d,b.z+Math.sin(w)*d,y]);w+=s*.4/st/Math.max(d,10)}return l}
const SPITZ={x:78,z:262,r:92,h:56,p:1.25},ZINKEN={x:-98,z:285,r:70,h:40,p:1.25};
const WEGE=()=>{const a=spirale(SPITZ,-2.24,1,3,37,.15),b=spirale(ZINKEN,-1.1,-1,3,23,.16);return[
  [[0,-23,0],[3,8,1.2],[16,52,2.2],[20,100,2.6],[14,128,2.2]],[[14,174,2.2],[20,188,3],[21,189,3],a[0]],
  a.filter(p=>p[2]<24),a.filter(p=>p[2]>25.6), // dazwischen ist der Weg abgerutscht
  [[20,188,3],[-10,176,3],[-55,178,3],b[0]],b,
  [b[0],[-50,262,8],[-60,296,12.5],[-58,325,16.5],[-40,343,20],[-22,331,22.8]],
  [[20,66,2.2],[46,66,2],[56,66,-1],[70,66,-4.4]],[[6,20,1.4],[58,20,2],[92,52,3],[112,66,5]]]};
/* Felsen, die Wege und Adern versperren: Ort und Radius */
const BROCKEN=()=>{const a=spirale(SPITZ,-2.24,1,3,37,.15),q=y=>a.find(p=>p[2]>=y),r=[];for(const [y,g] of [[13,2.6],[13.6,2.3],[31,2.8]]){const p=q(y);r.push([p[0],p[1],g])}return[...r,[126,66,2.6],[128,80,2.2],[70,252,2.4],[88,270,2.7],[-104,232,2.4]]};

/* ---- Werkzeug für genesis. Zufallsgitter vorab, sonst rechnet sich noise() bei einer Million Feldern tot ---- */
const NZG=(()=>{const L=256,g=new Float32Array(L*L);for(let i=0;i<L*L;i++)g[i]=hash(i%L+.5,(i/L|0)+400.5);return g})();
const nz=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=(j&255)*256,b=(j+1&255)*256,c=i&255,d=i+1&255,p=NZG[a+c]+(NZG[a+d]-NZG[a+c])*u,q=NZG[b+c]+(NZG[b+d]-NZG[b+c])*u;return p+(q-p)*v};
const berg=(b,x,z,s)=>{const dx=x-b.x,dz=z-b.z;if(dx>b.r+9||dx<-b.r-9||dz>b.r+9||dz<-b.r-9)return 0;const d=Math.hypot(dx,dz)+(nz(x*.05+s,z*.05)-.5)*13*smooth(6,26,Math.hypot(dx,dz)),u=1-d/b.r;if(u<=0)return 0;
    const y=b.h*Math.pow(Math.min(1,u),b.p),w=(nz(x*.03+s,z*.03+40)-.5)*1.5*smooth(5,14,y),t=y/6.5+w,f=Math.floor(t);return lerp(y,6.5*(f-w+smooth(.3,.95,t-f)),.3+.5*nz(x*.04+s+9,z*.04)>.55?.75*smooth(4,11,y)*(1-smooth(b.h-9,b.h-3,y)):.45*smooth(4,11,y)*(1-smooth(b.h-9,b.h-3,y)))};
/* Alle Felder um einen Punkt */
const feld=(x0,z0,r,f)=>{const a=Math.max(0,Math.ceil((x0-r+H)/C)),b=Math.min(N-1,Math.floor((x0+r+H)/C)),c=Math.max(0,Math.ceil((z0-r-Z0)/C)),d=Math.min(N-1,Math.floor((z0+r-Z0)/C));for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)f(j*N+i,-H+i*C,Z0+j*C)};
const pdW=F32(),pyW=F32(); // Abstand zum nächsten Weg und dessen Höhe
/* Wege: über alle Teilstücke laufen und nur die Felder daneben anfassen */
/* Wege schlängeln sich: jedes Stück wird alle ~5 m neu gesetzt und seitlich verschoben. Anfang und Ende bleiben fest, damit Kreuzungen und das Tor stimmen. */
let WEGW=[];
function wegWackeln(l){const out=[];l.forEach((w,wi)=>{const P=[w[0]];let s0=0;const tot=w.reduce((a,p,i)=>i?a+Math.hypot(p[0]-w[i-1][0],p[1]-w[i-1][1]):0,0);
  for(let i=1;i<w.length;i++){const [ax,az,ay]=w[i-1],[bx,bz,by]=w[i],L=Math.hypot(bx-ax,bz-az)||1,n=Math.max(1,Math.round(L/5)),nx=-(bz-az)/L,nz2=(bx-ax)/L;
    for(let j=1;j<=n;j++){const t=j/n,s=s0+L*t,last=i===w.length-1&&j===n;let o=0;if(!last&&j<=n){const f=Math.min(smooth(0,14,s),smooth(0,14,tot-s))*(az+(bz-az)*t<-10?0:1);o=((nz(s*.035+wi*7.1,wi*3.3+1)-.5)*2.3+(nz(s*.11+wi*2.7,5.5)-.5)*.7)*f*5}
      P.push([ax+(bx-ax)*t+nx*o,az+(bz-az)*t+nz2*o,ay+(by-ay)*t])}s0+=L}
  out.push(P)});return out}
function wegeBauen(l,b=3.4,r=8.5){l=WEGW=wegWackeln(l);pdW.fill(99);for(const w of l)for(let i=0;i<w.length-1;i++){const [ax,az,ay]=w[i],[bx,bz,by]=w[i+1],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1;feld((ax+bx)/2,(az+bz)/2,Math.sqrt(l)/2+r+.5,(k,x,z)=>{const t=clamp(((x-ax)*dx+(z-az)*dz)/l,0,1),d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<pdW[k]){pdW[k]=d;pyW[k]=ay+(by-ay)*t}})}
  for(let k=0;k<NN;k++)if(pdW[k]<r){h0[k]=lerp(pyW[k],h0[k],smooth(b,r,pdW[k]));if(pdW[k]<4.6)pfad[k]=1}}
/* Seen und Becken. trocken: ohne Wasser, rund: Ufer ringsum hochziehen */
function seenBauen(){for(const n in SEEN){const s=SEEN[n],trocken=n==='becken',ufer=s.lv+(n==='berg'?1.1:trocken?.9:.7);feld(s.x,s.z,s.rx*2,(k,x,z)=>{const d=Math.hypot((x-s.x)/s.rx,(z-s.z)/s.rz);if(d>1.8)return;
      const tief=lerp(s.bett,s.lv+.5,smooth(.45,1.05,d)),rund=Math.max(h0[k],ufer);h0[k]=d<1.05?tief:lerp(Math.min(rund,s.lv+.5+(d-1.05)*s.rx*.55),n!=='berg'&&!trocken?lerp(rund,h0[k],smooth(1.3,1.75,d)):rund,smooth(1.05,1.4,d));
      if(d>1.4&&!trocken&&n!=='berg')h0[k]=lerp(rund,h0[k],smooth(1.3,1.75,d));if(d<1.2&&!trocken)wl[k]=s.lv})}}
/* Nirgends steiler, als der Boden hält: einmal hin und einmal zurück über die Karte, sonst rutscht es nach dem Laden ewig */
function hangGrenze(st=()=>3.4){const a=k=>st(k)*C;for(let j=1;j<N;j++)for(let i=1;i<N-1;i++){const k=j*N+i,s=a(k),b=s*1.414;h0[k]=Math.min(h0[k],h0[k-1]+s,h0[k-N]+s,h0[k-N-1]+b,h0[k-N+1]+b)}for(let j=N-2;j>=0;j--)for(let i=N-2;i>0;i--){const k=j*N+i,s=a(k),b=s*1.414;h0[k]=Math.min(h0[k],h0[k+1]+s,h0[k+N]+s,h0[k+N+1]+b,h0[k+N-1]+b)}}
function adernLegen(){ea.fill(0);ADERN.forEach(v=>{v.menge=0;feld(v.x,v.z,v.r*1.2,(k,x,z)=>{const d=Math.hypot(x-v.x,z-v.z)/(v.r*(.82+.36*nz(x*.35+v.x,z*.35)));if(d>=1||fix[k])return;const o=h0[k]-v.c*(.4+.9*nz(x*.5,z*.5+9)),u=o-v.d*(1-d*d);ea[k]=v.art;eo[k]=o;eu[k]=u;bio[k]=3;mb[k]=999;wild[k]*=.4;v.menge+=(o-u)*C*C})})}
function seenMessen(){for(const n in SEEN){const s=SEEN[n];s.v0=s.platz=0;feld(s.x,s.z,s.rx*1.3,(k,x,z)=>{if(Math.hypot((x-s.x)/s.rx,(z-s.z)/s.rz)<=1){s.v0+=Math.max(0,wl[k]-h[k])*C*C;s.platz+=Math.max(0,s.lv-h[k])*C*C}})}}
function genesisEnde(){feld(10,-18,5,(k,x,z)=>{const a=2.4-Math.hypot(x-10,(z+18)*.9)*.62;if(a>.02){h[k]+=a;loose[k]+=a;wild[k]=uneb[k]=0;if(map===2)sa[k]=1}}); // Erdhaufen am Bauhof
  erzMenge.fill(0);live.fill(1);dirty.fill(1);wasserStart();snapshot()}

function genesisGross(){
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=-H+i*C,z=Z0+j*C,rand=Math.min(x+H,H-x,z-Z0,Z1-z),edge=smooth(0,24,rand),yard=smooth(YARD+1,YARD+14,z);
    const n1=nz(x*.03+9,z*.03),n2=nz(x*.085+31,z*.085+7);
    let y=(.5+n1*2.4+n2*1)*yard;                                              // Talboden
    const nord=smooth(-12,34,z);
    const west=smooth(88,142,-x)*nord*(1-smooth(112,140,z));if(west>0)y+=west*(7+9*nz(x*.035+70,z*.035)+2*n2); // Waldhügel
    const ost=smooth(96,118,x+6*(n1-.5))*nord*(1-smooth(112,138,z));if(ost>0){const t=ost*(5+17*smooth(100,170,x)*(.6+.8*n1)),s=4.2,f=Math.floor(t/s);y+=s*(f+smooth(.5,.95,t/s-f))} // Rotwand in Stufen
    y+=smooth(58,22,rand)*nord*(5+9*n1);                                      // Rand: Hügelkette ringsum
    y=Math.max(y,berg(SPITZ,x,z,3));y=Math.max(y,berg(ZINKEN,x,z,90));
    const pd=Math.hypot(x+8,(z-312)*1.05);if(pd<64)y=Math.max(y,24*smooth(60,35,pd+(n2-.5)*5));                                 // Sockel vom Bergsee
    y*=edge;
    const td=Math.hypot(x-74,z-66);if(td<26)y=lerp(y,-5.2+(n2-.5)*.5,smooth(23,8,td));                                          // Alter Tagebau
    h0[k]=y;wl[k]=-99}
  /* Ebene Plätze: Lager am Bergfuß */
  feld(LAGER.x,LAGER.z,30,(k,x,z)=>{const d=Math.max(Math.abs(x-LAGER.x)-15,Math.abs(z-LAGER.z)-9);h0[k]=lerp(LAGER.y,h0[k],smooth(0,9,d))});
  seenBauen();wegeBauen(WEGE());
  /* Rinne vom Bergsee ins Speicherbecken. Oben bleibt ein Damm stehen, den muss der Spieler aufgraben */
  {const rd=new Float32Array(NN).fill(99),ry=new Float32Array(NN),r=[[-9,283,20.6],[-11,272,15],[-15,260,7],[-21,246,4],[-26,230,2.6],[-28,214,1.2]];for(let i=0;i<r.length-1;i++){const [ax,az,ay]=r[i],[bx,bz,by]=r[i+1],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;feld((ax+bx)/2,(az+bz)/2,Math.sqrt(l)/2+12,(k,x,z)=>{const t=clamp(((x-ax)*dx+(z-az)*dz)/l,0,1),d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<11&&z<284.5&&d<rd[k]){rd[k]=d;ry[k]=ay+(by-ay)*t}})}
    feld(-18,250,50,(k,x,z)=>{const d=rd[k];if(d>11)return;const y=ry[k]+Math.max(0,d-1.8)*.85;h0[k]=d<6.5?Math.min(h0[k],y):h0[k];if(z<278&&z>225)h0[k]=Math.max(h0[k],Math.min(y,ry[k]+1.7)-Math.max(0,d-6)*.5)})} // unten kleine Deiche, sonst läuft alles auf die Wiese
  feld(-9,286.5,9,(k,x,z)=>{const d=Math.max(Math.abs(x+9)-6,Math.abs(z-286.5)-1.6);if(d<3)h0[k]=Math.max(h0[k],22.1-Math.max(0,d)*1.3)});
  /* Klamm: quer durch die Karte. Nur an der Furt kommt man flach hinunter */
  for(let i=0;i<N;i++){const x=-H+i*C,m=klammZ(x),f=1-smooth(9,20,Math.abs(x-14)),w=lerp(8,21,f),bett=lerp(KLAMM-1.4,KLAMM-.3,f);for(let j=Math.max(0,Math.ceil((m-w-Z0)/C));j<=Math.min(N-1,Math.floor((m+w-Z0)/C));j++){const k=j*N+i,d=Math.abs(Z0+j*C-m),n=(nz(x*.2+5,d*.2+j*.02)-.5)*1.6;
      h0[k]=Math.min(h0[k],lerp(bett,h0[k],smooth(lerp(4,3,f),w+n*(1-f)-.8,d)));if(d<5.5)wl[k]=KLAMM;if(d<4.6)bio[k]=f>.35?3:1}}
  /* Abladeplatz und Steinbrecher eben */
  feld(ZONE.x,ZONE.z,9,(k,x,z)=>{const d=Math.max(Math.abs(x-ZONE.x),Math.abs(z-ZONE.z));h0[k]=lerp(1,h0[k],smooth(4,8.5,d));if(d<3.8){bio[k]=4;fix[k]=1}});
  feld(-34.5,-20,13,(k,x,z)=>{h0[k]=lerp(0,h0[k],smooth(0,4,Math.max(Math.abs(x+34.5)-7,Math.abs(z+20)-4)))});
  hangGrenze();
  /* Boden, Bewuchs, Erz */
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=-H+i*C,z=Z0+j*C,a=i>1?k-2:k,b=i<N-2?k+2:k,c=j>1?k-2*N:k,d=j<N-2?k+2*N:k,y=h0[k],st=Math.hypot(h0[b]-h0[a],h0[d]-h0[c])/(4*C),n=nz(x*.13+50,z*.13+20),rand=Math.min(x+H,H-x,z-Z0,Z1-z);
    let g=1;if(z<YARD){fix[k]=1;g=0;h0[k]=0}
    else if(bio[k]===1&&st>.7){bio[k]=3;g=0}else if(!bio[k]){if(wl[k]>-50&&y<wl[k]-.35&&st<.7){bio[k]=1;g=0}else if(st>.62+.2*n||y>27+9*n||x>104&&z>20&&z<128&&st>.35){bio[k]=3;g=0}}else g=0;
    if(pdW[k]<3.6&&!fix[k]){g=0;comp[k]=.85;if(bio[k]===1)bio[k]=0}
    mb[k]=bio[k]===1?h0[k]-1.1:999;wild[k]=g;grain[k]=nz(x*.9,z*.9)*.6+hash(i,j)*.4;
    uneb[k]=fix[k]?0:1.3*((nz(x*.3+5,z*.3)-.5)*.6+(nz(x*.85,z*.85+9)-.5)*.34)*smooth(0,6,rand)*smooth(YARD,YARD+5,z)*(pdW[k]<3.6?.6:1);h[k]=h0[k]}
  adernLegen();seenMessen();genesisEnde()}
/* Wasser in einem See oder Becken, Kubikmeter. Mit voll: Anteil der Felder, die über dem alten Wasserstand liegen */
function seeMessen(n,voll){const s=SEEN[n];let v=0,da=0,alle=0;const a=Math.ceil((s.x-s.rx+H)/C),b=Math.floor((s.x+s.rx+H)/C),c=Math.ceil((s.z-s.rz-Z0)/C),d=Math.floor((s.z+s.rz-Z0)/C);
  for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){if(Math.hypot((-H+i*C-s.x)/s.rx,(Z0+j*C-s.z)/s.rz)>1)continue;const k=j*N+i;v+=wd[k]*C*C;alle++;if(h[k]>=s.lv-.12)da++}return voll?da/alle*100:v}
