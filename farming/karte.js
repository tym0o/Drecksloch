/* ---------- Drecksloch-Farming: Karte ----------
   Das DLC läuft als eigene Seite (farming.html). Diese Datei steht dort an der Stelle von js/karte.js und liefert dieselben Namen
   (N, C, H, h, loose, hAt ...), nur für eine größere Welt: 730 mal 730 m. Alles danach (Boden, Gras, Bäume, Licht) kommt aus dem Hauptspiel.
   Weitere Karten: einfach einen Eintrag in KARTEN anhängen, die id steht im Spielstand und ändert sich nie */
const farmingEnabled=true;
const GROSSW=-1,RASTER=1217;
const N=RASTER,C=.6,H=(N-1)*C/2,HMAX=78,HFEIN=400,CH=16,CN=Math.ceil(N/CH),ROCK=-9,NN=N*N;
const Z0=-H,Z1=H,YARD=Z0;
const inMap=(x,z,m=0)=>Math.abs(x)<H+m&&Math.abs(z)<H+m;
const RIESE=false,hofD=(x,z)=>z-YARD,YV=YARD; // gehört zum Riesenland im Hauptspiel, js/szene.js fragt danach
const F32=()=>new Float32Array(NN),U8=()=>new Uint8Array(NN);
/* Matsch (mu), Sand (sa), Sumpf (mb) und Grabgrenze (grT) gibt es auf dem Hof nicht. Die Dateien aus js/ lesen sie trotzdem, darum zeigen sie alle auf loose, das hier immer 0 bleibt. Spart 22 MB */
const h=F32(),h0=h,loose=F32(),wild=F32(),tint=F32(),grain=new Uint8ClampedArray(NN),gr=F32(),mu=loose,sa=loose,comp=F32(),mb=loose,wl=F32(),bio=U8(),uneb=F32(),pfad=U8(),kies=loose,grT=loose,road=U8(),fix=U8(),mob=U8();
const wd=F32(),trock=loose; // trock und kies braucht hier keiner, loose bleibt auf dem Hof immer 0 (siehe erdeFest in feld.js)
const live=new Uint8Array(CN*CN),dirty=new Uint8Array(CN*CN),netD=new Uint8Array(CN*CN),wAn=new Uint8Array(CN*CN),ea=U8();
const ZONE={x:9e5,z:9e5},PORTAL={x:0,z:-900,y:1},WELT=['Rotbachtal'],map=0;
const dk=F32().fill(-99);let dkN=1;const deckY=(x,z)=>{const i=Math.round((x+H)/C),j=Math.round((z-Z0)/C);return i<0||j<0||i>=N||j>=N?-99:dk[j*N+i]};
const WASSER=-3.2,wlAt=(x,z)=>hAt(x,z)<WASSER?WASSER:-99,erzHier=()=>0,erzCut=()=>{},ERZ=[];

/* ---- Kartendaten ----
   strassen: [Breite, Punkte...], wege: Feldwege, fluss: Mittellinie mit halber Breite, feld: [x0,z0,x1,z1,Preis], wiese genauso,
   platz: befestigte Flächen [x0,z0,x1,z1,Belag] mit 4 Beton, 1 Teer, 0 Matsch, bruecken: [x0,z0,x1,z1,Breite,Art] */
const KARTEN=[{id:'rotbach',name:'Rotbachtal',
  strassen:[[10,-75,-380,-75,380],[7,-75,-243,275,-243,305,-228,313,-205,313,190,172,327,95,327,70,302,-75,302],[7,95,-243,95,40],[7,-75,-243,-150,-243,-241,-150,-241,165,-210,185,-155,185,-155,302,-75,302],[6,-241,165,-282,190,-282,262,-210,262,-210,185]],
  wege:[[5,95,40,95,108,88,138,-69,137],[5,88,138,62,160,60,214,30,221,-69,221],[5,60,214,70,226],[4.5,95,-40,148,-40],[4.5,221,-243,222,-268],[4.5,-75,-100,-100,-100],[4.5,-241,-40,-262,-40],[6,-130,-243,-130,-264],[6,-75,184,-86,184],[6,-75,-41,-86,-41],[6,302,-23,322,-23],[6,-228,290,-240,296]],
  fluss:[[13,-420,-330,-300,-262,-215,-212,-162,-135,-150,-80,-192,-30,-206,35,-158,94,-75,110,-2,52,35,-45,95,-95,172,-95,220,-32,203,55,188,110,172,170],[17,178,205,245,262,330,330,420,400]],
  seen:[[170,192,58,66],[345,345,95,80],[-365,-330,85,75]],
  feld:[[-58,-302,30,-256,42000],[-58,-228,20,-160,46000],[-58,-148,5,-85,36000],[-58,-74,-24,-20,19000],[128,-302,200,-258,32000],[110,-225,150,-150,30000],[240,-222,296,-135,46000],[-310,-130,-256,-85,25000],[-148,22,-95,62,22000],[108,-72,143,-52,9000],[30,58,80,122,0],[-302,112,-256,160,22000],[-220,122,-150,162,28000],[238,90,296,160,38000],[-58,150,-12,213,28000],[-58,229,20,284,40000],[38,236,104,290,0],[-140,212,-88,286,36000]],
  wiese:[[248,-304,302,-260,21000],[-312,24,-256,94,30000],[244,22,298,78,26000],[-6,150,50,206,0]],
  platz:[[88,26,166,118,4],[64,164,101,212,0],[146,-66,190,-18,0],[204,-304,240,-264,0],[-190,-306,-96,-262,4],[-128,166,-84,202,1],[62,-206,90,-168,1],[-112,-58,-84,-24,1],[320,-44,352,-2,4],[318,168,356,232,4],[-316,264,-236,344,1],[-312,180,-290,226,1],[-206,192,-164,238,1],[84,30,106,60,1]],
  bruecken:[[-75,90,-75,131,11,0],[95,-114,95,-76,8.5,0],[-190,-203,-230,-162,8.5,0],[262,239,216,284,8.5,0],[-226,5,-182,5,6,1],[-3,5,36,5,6,1],[190,5,234,5,6,1]],
  /* Wald zum Fällen und Hof vom Sägewerk: nur Bodenfarbe, die Höhen bleiben. einfahrt wie wege */
  forst:[27,-152,73,-100],saege:[245,-124,291,-66],koppel:[103,-33,142,-7.5],einfahrt:[[5,288,-82,303,-82],[4,30,-126,96,-126]],
  bahn:5}];
const KARTE=KARTEN[0];

/* Abstand zu einer Strecke */
const strecke=(x,z,x0,z0,x1,z1)=>{const dx=x1-x0,dz=z1-z0,t=clamp(((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-x0-dx*t,z-z0-dz*t)};
const linien=l=>{const o=[];for(const s of l)for(let i=1;i+3<s.length;i+=2)o.push([s[0]/2,s[i],s[i+1],s[i+2],s[i+3]]);return o};
const rechteck=(x,z,r)=>{const a=Math.max(r[0]-x,x-r[2]),b=Math.max(r[1]-z,z-r[3]);return a>0&&b>0?Math.hypot(a,b):Math.max(a,b)}; // kleiner 0 heißt drin
/* Sanftes Grundgelände. Straßen, Felder und Höfe liegen immer darauf */
const grund=(x,z)=>1.1+(noise(x*.0075+40,z*.0075+17)-.5)*5.4+(noise(x*.021+3,z*.021+9)-.5)*.9;
const FELDER=[]; // {nr,wiese,x0,z0,x1,z1,preis,y0,gx,gz,dir,flaeche}
function genesis(){const K=KARTE,st=linien(K.strassen),we=linien(K.wege),fl=linien(K.fluss.map(f=>[f[0]*2,...f.slice(1)])),alle=[...K.feld.map(f=>[...f,0]),...K.wiese.map(f=>[...f,1])];
  alle.forEach(([x0,z0,x1,z1,preis,wiese],i)=>{const cx=(x0+x1)/2,cz=(z0+z1)/2;FELDER.push({nr:i,wiese:!!wiese,x0,z0,x1,z1,cx,cz,preis,y0:grund(cx,cz)+.05,gx:(grund(x1,cz)-grund(x0,cz))/(x1-x0)*.8,gz:(grund(cx,z1)-grund(cx,z0))/(z1-z0)*.8,dir:x1-x0>z1-z0?1:0,flaeche:(x1-x0)*(z1-z0)})});
  const ebene=(f,x,z)=>f.y0+f.gx*(clamp(x,f.x0-7,f.x1+7)-f.cx)+f.gz*(clamp(z,f.z0-7,f.z1+7)-f.cz);
  /* Abstände erst grob rechnen (alle 4 Felder) und dann dazwischen mitteln, das spart das meiste */
  const g=4,M2=Math.ceil(N/g)+1,DF=new Float32Array(M2*M2),DI=new Float32Array(M2*M2);
  for(let b=0;b<M2;b++)for(let a=0;a<M2;a++){const x=-H+a*g*C,z=Z0+b*g*C;let f=99,i=99;for(const s of fl)f=Math.min(f,strecke(x,z,s[1],s[2],s[3],s[4])-s[0]);for(const s of K.seen){const q=Math.hypot((x-s[0])/s[2],(z-s[1])/s[3]);f=Math.min(f,(q-1)*Math.min(s[2],s[3])+(noise(x*.05,z*.05)-.5)*7)}
    for(const s of st)i=Math.min(i,strecke(x,z,s[1],s[2],s[3],s[4])-s[0]);for(const s of we)i=Math.min(i,strecke(x,z,s[1],s[2],s[3],s[4])-s[0]);for(const r of FELDER)i=Math.min(i,rechteck(x,z,[r.x0,r.z0,r.x1,r.z1]));for(const r of K.platz)i=Math.min(i,rechteck(x,z,r));i=Math.min(i,Math.abs(z-K.bahn)-4);
    DF[b*M2+a]=f+(noise(x*.06+5,z*.06)-.5)*5;DI[b*M2+a]=i}
  const mittel=(A,i,j)=>{const u=i/g,v=j/g,a=u|0,b=v|0,p=u-a,q=v-b,k=b*M2+a;return lerp(lerp(A[k],A[k+1],p),lerp(A[k+M2],A[k+M2+1],p),q)};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=-H+i*C,z=Z0+j*C,f=mittel(DF,i,j),d=mittel(DI,i,j),rand=Math.min(H-Math.abs(x),H-Math.abs(z)),n1=noise(x*.09+7,z*.09),b=grund(x,z);let y=b;
    grain[k]=255*(noise(x*.9,z*.9)*.6+hash(i,j)*.4);wild[k]=1;uneb[k]=(noise(x*.5,z*.5)-.5)*.16+(noise(x*1.4+9,z*1.4)-.5)*.07;
    /* Rote Tafelberge in Stufen: nur weit weg von allem, was man befahren soll. Am Kartenrand geschlossen */
    const platzda=smooth(7,24,d+(n1-.5)*6)*smooth(3,14,f),m=Math.max(smooth(.5,.6,noise(x*.016+31,z*.016+8)),smooth(44,20,rand))*platzda;
    if(m>0){const hoch=m*(7+9*noise(x*.03+2,z*.03)+smooth(44,10,rand)*7),stufe=3.4,t=hoch/stufe,u=Math.floor(t);y+=(u+smooth(.35,.75,t-u))*stufe;if(t-u>.3&&t-u<.82&&hoch>1.2){bio[k]=3;wild[k]=n1>.62?.4:0}else if(hoch>5)wild[k]=n1>.45?1:.1}
    /* Fluss und Seen mit steilem, erdigem Ufer */
    if(f<13){const ufer=smooth(.5,8+4*n1,f),bett=WASSER-.5-2.3*smooth(0,-7,f);y=f<.5?lerp(WASSER+.15,bett,smooth(.5,-2.5,f)):lerp(WASSER+.15,y,ufer);if(ufer<.8)wild[k]=0;wl[k]=WASSER;if(f<0)wd[k]=.5}else wl[k]=-99;
    h[k]=y}
  const malen=(r,fn)=>{const i0=clamp(Math.floor((r[0]+H)/C),3,N-4),i1=clamp(Math.ceil((r[2]+H)/C),3,N-4),j0=clamp(Math.floor((r[1]-Z0)/C),3,N-4),j1=clamp(Math.ceil((r[3]-Z0)/C),3,N-4);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)fn(j*N+i,-H+i*C,Z0+j*C)};
  const nass=k=>h[k]<WASSER+1.2&&wl[k]>-50;
  /* Höfe: Beton, Teer oder Matsch */
  for(const r of K.platz)malen([r[0]-7,r[1]-7,r[2]+7,r[3]+7],(k,x,z)=>{const d=rechteck(x,z,r)+(r[4]===0?(noise(x*.4,z*.4)-.5)*5:(noise(x*.8,z*.8)-.5)*.5);if(nass(k))return;const y=grund((r[0]+r[2])/2,(r[1]+r[3])/2);h[k]=lerp(h[k],y,smooth(7,1,d));if(d<0){wild[k]=0;if(r[4]===0){pfad[k]=2;comp[k]=.2;tint[k]=.8;uneb[k]*=1.3}else{pfad[k]=0;uneb[k]=0;if(r[4]===4){bio[k]=4;fix[k]=1}else road[k]=1}}});
  for(const s of we)malen([Math.min(s[1],s[3])-9,Math.min(s[2],s[4])-9,Math.max(s[1],s[3])+9,Math.max(s[2],s[4])+9],(k,x,z)=>{if(nass(k)||bio[k]===4||road[k])return;const d=strecke(x,z,s[1],s[2],s[3],s[4]),b=s[0]+(noise(x*.35,z*.35)-.5)*1.3;h[k]=lerp(h[k],grund(x,z),smooth(b+4,b,d)*(pfad[k]===2?0:1));if(d<b){wild[k]=d<.55?.75:0;pfad[k]=1;bio[k]=0;tint[k]=.35+.5*(Math.abs(d-1.15)<.5);uneb[k]=uneb[k]*1.7-(Math.abs(d-1.15)<.5?.07:0)}});
  malen([K.saege[0]-3,K.saege[1]-3,K.saege[2]+3,K.saege[3]+3],(k,x,z)=>{if(!nass(k)&&rechteck(x,z,K.saege)+(noise(x*.4,z*.4)-.5)*5<0){wild[k]=0;pfad[k]=2;bio[k]=0;tint[k]=.6}});
  malen(K.forst,(k,x,z)=>{if(!nass(k)&&!road[k]){wild[k]=noise(x*.3+3,z*.3)>.56?.7:.2;tint[k]=.55;bio[k]=0}});
  for(const s of linien(K.einfahrt))malen([Math.min(s[1],s[3])-4,Math.min(s[2],s[4])-4,Math.max(s[1],s[3])+4,Math.max(s[2],s[4])+4],(k,x,z)=>{const d=strecke(x,z,s[1],s[2],s[3],s[4]);if(!nass(k)&&d<s[0]+(noise(x*.35,z*.35)-.5)*1.3){wild[k]=d<.5?.6:0;pfad[k]=1;bio[k]=0;tint[k]=.35+.5*(Math.abs(d-1.15)<.5)}});
  for(const s of st)malen([Math.min(s[1],s[3])-s[0]-6,Math.min(s[2],s[4])-s[0]-6,Math.max(s[1],s[3])+s[0]+6,Math.max(s[2],s[4])+s[0]+6],(k,x,z)=>{if(nass(k))return;const d=strecke(x,z,s[1],s[2],s[3],s[4]);if(!road[k]&&bio[k]!==4)h[k]=lerp(h[k],grund(x,z)+.06,smooth(s[0]+5,s[0]+1,d));if(d<s[0]){road[k]=1;wild[k]=0;bio[k]=0;pfad[k]=0}else if(d<s[0]+1.2&&!road[k]&&bio[k]!==4)wild[k]*=.3});
  malen([-H,K.bahn-9,H,K.bahn+9],(k,x,z)=>{if(nass(k)||road[k])return;const d=Math.abs(z-K.bahn);h[k]=lerp(h[k],grund(x,z)+.12,smooth(8,3,d));if(d<2.6){wild[k]=0;gr[k]=1;comp[k]=.8;uneb[k]*=.3}});
  for(const f of FELDER)malen([f.x0-7,f.z0-7,f.x1+7,f.z1+7],(k,x,z)=>{if(road[k]||nass(k))return;const d=rechteck(x,z,[f.x0,f.z0,f.x1,f.z1]);h[k]=lerp(h[k],ebene(f,x,z),smooth(7,.6,d)*(pfad[k]&&d>0?.5:1));if(d<.3){fix[k]=1;wild[k]=0;bio[k]=0;pfad[k]=0;uneb[k]=0;tint[k]=0}});
  /* Brücken: Fahrbahn in der Luft */
  K.hoch=K.bruecken.map(([x0,z0,x1,z1,b,art])=>{const y0=grund(x0,z0)+.1,y1=grund(x1,z1)+.1,L=Math.hypot(x1-x0,z1-z0);malen([Math.min(x0,x1)-b,Math.min(z0,z1)-b,Math.max(x0,x1)+b,Math.max(z0,z1)+b],(k,x,z)=>{const t=((x-x0)*(x1-x0)+(z-z0)*(z1-z0))/L/L;if(t<-.02||t>1.02||Math.abs((x-x0)*(z1-z0)-(z-z0)*(x1-x0))/L>b/2)return;dk[k]=Math.max(lerp(y0,y1,clamp(t,0,1))+Math.sin(clamp(t,0,1)*Math.PI)*.35,h[k]+.02)});return{x0,z0,x1,z1,y0,y1,b,L,art}})}
