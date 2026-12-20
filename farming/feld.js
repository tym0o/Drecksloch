/* ---------- Drecksloch-Farming: Felder ----------
   Ein Feld ist eine eigene Schicht über dem Boden. Das Höhenfeld darunter ist fest (fix), Pflug und Reifen ändern nur den Zustand je Zelle.
   So bleiben Felder, wo sie sind, und es kann sich nie Erde auftürmen. Furchen, Saatreihen und Stoppeln malt der Boden-Shader,
   Pflanzen und Schwade zeichnet die Grafikkarte direkt aus derselben Textur (FT), ohne dass JavaScript je Halm rechnet.
   fz Zustand, ff Frucht, fw Wachstum (0 bis 5), fd Dünger (0 bis 2), lt was lose liegt, lm wie viel davon (0 bis 255) */
const Z_STOPPEL=1,Z_PFLUG=2,Z_GRUBBER=3,Z_SAAT=4,Z_WIESE=5,REIF=5;
const FRUCHT=[null,{id:'weizen',name:'Weizen',ertrag:2.1,saat:.22,preis:.46,werk:'korn',farbe:0xe3b23c},{id:'raps',name:'Raps',ertrag:1.35,saat:.16,preis:.82,werk:'korn',farbe:0xf0d21f},{id:'mais',name:'Mais',ertrag:2.9,saat:.26,preis:.4,werk:'mais',farbe:0xf2a81d},{id:'sonne',name:'Sonnenblumen',ertrag:1.5,saat:.2,preis:.78,werk:'mais',farbe:0xf5bd1f},{id:'gras',name:'Gras',ertrag:2.4,farbe:0x6fae35}];
const LAGE=[null,{id:'gras',name:'Gras'},{id:'heu',name:'Heu'},{id:'stroh',name:'Stroh'}];
const WARE={weizen:'Weizen',raps:'Raps',mais:'Mais',sonne:'Sonnenblumen',gras:'Gras',heu:'Heu',stroh:'Stroh',guelle:'Gülle',saat:'Saatgut',duenger:'Dünger'},WFARBE={weizen:0xd9a73a,raps:0x2e2723,mais:0xf0b020,sonne:0x4a4340,gras:0x5f9a2f,heu:0xa5a044,stroh:0xdcb858,guelle:0x4a3a20,saat:0xc98f5a,duenger:0xe8e6df};
const fz=U8(),ff=U8(),fw=U8(),fd=U8(),lt=U8(),lm=U8(),fnr=U8(); // fnr: Nummer vom Feld plus 1
const ZT=24; // Kachel: 24 mal 24 Zellen
const FTD=new Uint8Array(NN*4),FT=new THREE.DataTexture(FTD,N,N,THREE.RGBAFormat);FT.minFilter=FT.magFilter=THREE.NearestFilter;FT.generateMipmaps=false;
const KACHEL=[],kNr=new Int16Array(NN).fill(-1),kNeu=new Set();
const FC=C*C; // Fläche einer Zelle

function feldStart(){for(const f of FELDER){f.i0=Math.ceil((f.x0+H)/C);f.i1=Math.floor((f.x1+H)/C);f.j0=Math.ceil((f.z0-Z0)/C);f.j1=Math.floor((f.z1-Z0)/C);f.w=f.i1-f.i0+1;f.d=f.j1-f.j0+1;f.mein=FS.land.includes(f.nr);f.uhr=FS.uhr[f.nr]||0;
    const alt=FS.felder&&FS.felder[f.nr],start=f.wiese?0:[4,3,1,2][f.nr%4];
    for(let j=f.j0;j<=f.j1;j++)for(let i=f.i0;i<=f.i1;i++){const k=j*N+i;fnr[k]=f.nr+1;if(f.wiese){fz[k]=Z_WIESE;ff[k]=5;fw[k]=f.mein?REIF:4}else if(f.mein){fz[k]=f.nr===10?Z_GRUBBER:Z_STOPPEL;if(f.nr===16){fz[k]=Z_SAAT;ff[k]=1;fw[k]=REIF}}else{fz[k]=Z_SAAT;ff[k]=start;fw[k]=2+f.nr%4}}
    if(alt)feldLies(f,alt);
    for(let b=0;b*ZT<f.d;b++)for(let a=0;a*ZT<f.w;a++){const i0=f.i0+a*ZT,j0=f.j0+b*ZT,n=KACHEL.length;KACHEL.push({f,i0,j0,w:Math.min(ZT,f.i1-i0+1),d:Math.min(ZT,f.j1-j0+1),x:-H+(i0+ZT/2)*C,z:Z0+(j0+ZT/2)*C,pfl:0,lag:0,art:0,tex:null});for(let j=j0;j<Math.min(j0+ZT,f.j1+1);j++)for(let i=i0;i<Math.min(i0+ZT,f.i1+1);i++)kNr[j*N+i]=n}}
  KACHEL.forEach((t,n)=>{zaehl(t);for(let j=0;j<t.d;j++)for(let i=0;i<t.w;i++)texel((t.j0+j)*N+t.i0+i,FTD,((t.j0+j)*N+t.i0+i)*4)});FT.needsUpdate=true}
const feldLies=(f,s)=>laufLies(s,(n,v)=>{const k=(f.j0+(n/f.w|0))*N+f.i0+n%f.w;if(n>=f.w*f.d)return;fz[k]=v&7;ff[k]=v>>3&7;fw[k]=v>>6&7;fd[k]=v>>9&3;lt[k]=v>>11&3;lm[k]=(v>>13&15)*17});
const texel=(k,D,o)=>{D[o]=fz[k]|(FELDER[fnr[k]-1].dir<<4);D[o+1]=ff[k]|fw[k]<<3;D[o+2]=lm[k];D[o+3]=lt[k]|fd[k]<<2};
const feldPack=f=>laufPack(f.w*f.d,n=>{const k=(f.j0+(n/f.w|0))*N+f.i0+n%f.w;return fz[k]|ff[k]<<3|fw[k]<<6|fd[k]<<9|lt[k]<<11|Math.round(lm[k]/17)<<13});
function zaehl(t){let p=0,l=0;const art=[0,0,0,0,0,0];for(let j=t.j0;j<t.j0+t.d;j++)for(let i=t.i0;i<t.i0+t.w;i++){const k=j*N+i;if((fz[k]===Z_SAAT&&fw[k]>0)||fz[k]===Z_WIESE&&fw[k]>0){p++;art[ff[k]]++}if(lm[k]>8||fz[k]===Z_STOPPEL)l++}t.pfl=p;t.lag=l;t.art=art.indexOf(Math.max(...art))||1}
/* Jede Änderung an einer Zelle meldet ihre Kachel an, einmal je Bild geht nur dieses Stück zur Grafikkarte */
const merk=k=>{const n=kNr[k];if(n>=0)kNeu.add(n);changed=true;if(NET.an&&!NET.still)NET.zellen.add(k)};
const ftOrt=new THREE.Vector2();
function feldHoch(){let n=0;for(const q of kNeu){if(n++>14)break;kNeu.delete(q);const t=KACHEL[q];if(!t.tex){t.tex=new THREE.DataTexture(new Uint8Array(t.w*t.d*4),t.w,t.d,THREE.RGBAFormat)}const D=t.tex.image.data;for(let j=0;j<t.d;j++)for(let i=0;i<t.w;i++)texel((t.j0+j)*N+t.i0+i,D,(j*t.w+i)*4);R.copyTextureToTexture(ftOrt.set(t.i0,t.j0),t.tex,FT);zaehl(t)}}
const feldBei=(x,z)=>{const k=cell(x,z);return k<0||!fnr[k]?null:FELDER[fnr[k]-1]};
/* Alle Zellen unter einem gedrehten Rechteck: Mitte, Blickrichtung, halbe Länge, halbe Breite */
function zellen(x,z,fx,fz2,l,b,fn){const r=Math.hypot(l,b)+C,i0=Math.max(3,Math.ceil((x-r+H)/C)),i1=Math.min(N-4,Math.floor((x+r+H)/C)),j0=Math.max(3,Math.ceil((z-r-Z0)/C)),j1=Math.min(N-4,Math.floor((z+r-Z0)/C));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=-H+i*C-x,dz2=Z0+j*C-z,a=dx*fx+dz2*fz2,s=dz2*fx-dx*fz2;if(Math.abs(a)<=l&&Math.abs(s)<=b){const k=j*N+i;if(fnr[k])fn(k,a,s)}}}
/* Wachstum in Schüben wie beim Vorbild: alle paar Minuten eine Stufe weiter. Sehr viel läuft im Hintergrund, darum je Bild nur ein Feld */
let wuchsN=0;const WUCHS=75; // Sekunden je Stufe bei Tempo 1
function wachsen(dt){for(const f of FELDER)f.uhr=(f.uhr||0)+dt;const f=FELDER[wuchsN=(wuchsN+1)%FELDER.length];if(f.uhr<WUCHS*(f.wiese?1.3:1))return;f.uhr=0;netzWuchs(f);wuchsFeld(f,f.mein?REIF:4)}
function wuchsFeld(f,max){NET.still=true;for(let j=f.j0;j<=f.j1;j++)for(let i=f.i0;i<=f.i1;i++){const k=j*N+i;if((fz[k]===Z_SAAT||fz[k]===Z_WIESE)&&fw[k]<max){fw[k]++;merk(k)}}NET.still=false}
/* Wie steht es um ein Feld? Anteile für Karte, Anzeige und Helfer */
function feldStand(f){const n=[0,0,0,0,0,0];let reif=0,w=0,d=0,q=0;const fr=[0,0,0,0,0,0];for(let j=f.j0;j<=f.j1;j+=3)for(let i=f.i0;i<=f.i1;i+=3){const k=j*N+i;q++;n[fz[k]]++;if(fz[k]>=4){fr[ff[k]]++;w+=fw[k];if(fw[k]===REIF)reif++}d+=fd[k]}
  const z=n.indexOf(Math.max(...n)),fu=fr.indexOf(Math.max(...fr)),g=n[z]||1;return{z,fr:fu,reif:reif/q,stufe:z>=4?Math.round(w/(n[4]+n[5]||1)):0,duenger:d/q/2,anteil:g/q,text:z===Z_STOPPEL?'Stoppeln':z===Z_PFLUG?'Gepflügt':z===Z_GRUBBER?'Gegrubbert, bereit zum Säen':z===Z_WIESE?(reif/q>.5?'Gras ist hoch, mähen':'Gras wächst'):fu?(reif/q>.5?FRUCHT[fu].name+', erntereif':FRUCHT[fu].name+', wächst '+Math.round(w/(n[4]||1)/REIF*100)+' %'):'Leer'}}

/* ---- Boden: Furchen, Saatreihen, Stoppeln ---- */
const FELDU={ft:{value:FT},fk:{value:new THREE.Vector2(-H,C)}};
{const alt=bodenMat.onBeforeCompile;bodenMat.onBeforeCompile=s=>{alt(s);s.uniforms.ft=FELDU.ft;s.uniforms.fk=FELDU.fk;
  const ziel='diffuseColor.rgb=mix(diffuseColor.rgb,cTe,mTe);';if(!s.fragmentShader.includes(ziel))console.warn('Boden-Shader hat sich geändert, Felder bleiben kahl');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform highp sampler2D ft;uniform vec2 fk;')
   .replace(ziel,ziel+`
{vec2 fj=vec2(texture2D(map,vWp*.31).r,texture2D(map,vWp.yx*.37+.2).r)-.86;vec2 fc=(vWp-fk.x)/fk.y+.5;vec4 fq=texelFetch(ft,ivec2(floor(fc+clamp(fj*2.2,-.45,.45))),0)*255.;int fs=int(fq.r+.5);int fst=fs&15;
if(fst>0){bool fd2=fs>15;float u=fd2?vWp.y:vWp.x,v=fd2?vWp.x:vWp.y,nah=length(vViewPosition);int fg=int(fq.g+.5);int fr=fg&7;float gw=float(fg>>3)/5.;float dg=float(int(fq.a+.5)>>2)*.5;
 float n1=texture2D(map,vWp*.55).r,n2=texture2D(map,vWp*2.3+.4).r,wob=(texture2D(map,vWp*.06).r-.86)*.5;
 vec3 erd=mix(vec3(.105,.043,.021),vec3(.19,.083,.04),n1*n1)*(.75+.5*n2);float fa=0.,ph=0.,st=0.;vec3 c=erd;
 if(fst==2){ph=(u+wob*.6)*13.2;st=1.25;c=erd*(.62+.5*smoothstep(-.7,1.,sin(ph)))*(.8+.45*n2);}
 else if(fst==3){ph=(u+wob)*25.;st=.42;c=erd*1.28*(.86+.2*sin(ph));}
 else if(fst==4){ph=u*20.94;st=.3;c=erd*1.12*(.82+.2*sin(ph));}
 else if(fst==1){ph=u*31.4;st=.35;float ha=smoothstep(.15,.8,sin(ph)*.6+n2*1.1-.35);c=mix(erd*1.25,vec3(.56,.38,.14)*(.7+.5*n2),ha*.72);}
 fa=1.-smoothstep(.5,2.2,fwidth(ph));float kh=cos(ph)*st*fa;vec2 kk=fd2?vec2(0.,-kh):vec2(-kh,0.);
 if(fst>=4){vec3 gr=fr==5?mix(vec3(.16,.24,.045),vec3(.085,.2,.03),gw):vec3(.1,.22,.04);vec3 rf=fr==1?vec3(.6,.38,.1):fr==2?(gw<.9?vec3(.75,.6,.03):vec3(.42,.28,.1)):fr==3?vec3(.36,.28,.09):fr==4?vec3(.42,.3,.05):gr;
  vec3 pf=mix(gr,rf,fr==5?0.:fr==2?smoothstep(.65,.8,gw):smoothstep(.7,1.,gw))*(.72+.5*n1*n2);float reih=.5+.5*sin(ph);float nd=fr==5?.92:gw*mix(.5+.3*reih,1.,smoothstep(55.,120.,nah));c=mix(c,pf,clamp(nd,0.,1.));kk*=1.-gw;if(fr==5)kk*=0.;}
 c*=1.-.16*dg*(1.-gw);
 float lg=fq.b/255.;int la=int(fq.a+.5)&3;if(lg>.02){vec3 lc=la==1?vec3(.2,.31,.06):la==2?vec3(.42,.4,.13):vec3(.66,.47,.17);c=mix(c,lc*(.6+.6*n2),smoothstep(0.,.5,lg*(.6+n2*.6)));}
 diffuseColor.rgb=c;kipp=kk*(.8+.5*n2)+(vec2(n2,texture2D(map,vWp.yx*2.3).r)-.86)*(fst<4?1.5:.7)*fa;}}`)};
 bodenMat.customProgramCacheKey=()=>'hofboden'}

/* ---- Pflanzen: eine Handvoll Halme je Zelle, 576 Zellen je Kachel ---- */
const PV=(()=>{const a=new Float32Array(ZT*ZT*2);for(let j=0;j<ZT;j++)for(let i=0;i<ZT;i++){a[(j*ZT+i)*2]=i;a[(j*ZT+i)*2+1]=j}return a})();
class Halme{constructor(){this.p=[];this.n=[];this.c=[];this.a=[]}
  tri(A,B,D,c,a=0,n=[0,1,0]){this.p.push(...A,...B,...D);for(let i=0;i<3;i++){this.n.push(...n);this.c.push(...c);this.a.push(a)}}
  blatt(x,z,w,hh,dx,dz,b,c,a=0,y=0){const s=Math.sin(w)*b/2,q=Math.cos(w)*b/2,n=[-Math.sin(w)*.5,.85,Math.cos(w)*.5];this.tri([x-q,y,z-s],[x+q,y,z+s],[x+dx,y+hh,z+dz],c,a,n)} // ein Dreieck, unten breit
  band(x,z,w,y0,y1,b0,b1,c,a=0,dx=0,dz=0){const q=Math.cos(w),s=Math.sin(w),n=[-s*.6,.75,q*.6],A=[x-q*b0/2,y0,z-s*b0/2],B=[x+q*b0/2,y0,z+s*b0/2],D=[x+dx-q*b1/2,y1,z+dz-s*b1/2],E=[x+dx+q*b1/2,y1,z+dz+s*b1/2];this.tri(A,B,D,c,a,n);this.tri(B,E,D,c,a,n)}
  geo(){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('art',new THREE.Float32BufferAttribute(this.a,1));g.setAttribute('zelle',new THREE.InstancedBufferAttribute(PV,2));g.instanceCount=ZT*ZT;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),ZT*C*.75+1.5);return g}}
const PFL=[]; // PFL[Frucht][Stufe 0 nah, 1 mittel, 2 fern]
for(const [nr,bau] of [
 [1,(F,l)=>{const m=[9,5,2][l],st=[.62,.43,.14],ae=[.76,.52,.17];for(let i=0;i<m;i++){const x=(hash(i,1.1)-.5)*.6,z=(hash(i,2.2)-.5)*.6,w=hash(i,3.3)*6,hh=.78+hash(i,4)*.2,k=(hash(i,6)-.5)*.16,b=[.022,.045,.16][l];F.band(x,z,w,0,hh,b,b*.7,st,0,k,k);if(l<2){F.band(x+k,z+k,w,hh-.03,hh+.15,b*2.3,b*1.1,ae,1,k*.6,k*.6);if(!l){F.band(x+k,z+k,w+1.57,hh-.03,hh+.15,b*2.3,b*1.1,ae,1,k*.6,k*.6);F.blatt(x,z,w+1,.5,.14*Math.cos(w),.14*Math.sin(w),.03,st)}}else F.band(x+k,z+k,w,hh-.1,hh+.12,.3,.2,ae,1)}}],
 [2,(F,l)=>{const m=[4,3,2][l],st=[.3,.24,.09],bl=[.95,.76,.04];for(let i=0;i<m;i++){const x=(hash(i,11)-.5)*.5,z=(hash(i,12)-.5)*.5,w=hash(i,13)*6,hh=.95+hash(i,14)*.25;F.band(x,z,w,0,hh,.05,.03,st);if(l<2)for(let q=0;q<3;q++){const a=w+q*2.1;F.blatt(x,z,a,.35,.28*Math.cos(a),.28*Math.sin(a),.12,st,0,.15+q*.18)}const nb=[7,4,2][l];for(let q=0;q<nb;q++){const a=q*2.4+w,r=.13*hash(i,q+20),y=hh-.22+q/nb*.36,s=l?.16:.09;F.tri([x+Math.cos(a)*r-s/2,y,z+Math.sin(a)*r],[x+Math.cos(a)*r+s/2,y+.02,z+Math.sin(a)*r+.03],[x+Math.cos(a)*r,y+.05,z+Math.sin(a)*r+s],bl,1);if(!l)F.band(x+Math.cos(a)*r,z+Math.sin(a)*r,a,y-.05,y+.06,.09,.07,bl,1)}}}],
 [3,(F,l)=>{const m=l>1?1:2,st=[.42,.36,.12],ko=[.8,.5,.08];for(let i=0;i<m;i++){const x=(i-.5)*.02+(hash(i,31)-.5)*.2,z=i*.3-.15+(hash(i,32)-.5)*.1,w=hash(i,33)*6,hh=2.15+hash(i,34)*.3,b=l?.08:.05;F.band(x,z,w,0,hh,b,b*.5,st);if(!l)F.band(x,z,w+1.57,0,hh,b,b*.5,st);const nb=[7,5,3][l];for(let q=0;q<nb;q++){const a=w+q*3.14+(hash(q,35)-.5)*.9,y=.35+q*(l>1?.5:l?.38:.27),ca=Math.cos(a),sa2=Math.sin(a),br=[.09,.13,.26][l],r=.34,A=[x-sa2*br/2,y,z+ca*br/2],B=[x+sa2*br/2,y,z-ca*br/2],D=[x+ca*r*.8,y+.34,z+sa2*r*.8],E=[x+ca*r*1.7,y+.06,z+sa2*r*1.7];F.tri(A,B,D,st,0,[-ca*.4,.9,-sa2*.4]);F.tri(B,E,D,st,0,[ca*.4,.8,sa2*.4])}
   if(l<2){F.band(x+.06,z,w,.95,1.25,.09,.05,ko,1);F.band(x+.06,z,w+1.57,.95,1.25,.09,.05,ko,1)}for(let q=0;q<(l?2:4);q++){const a=q*1.57+w;F.blatt(x,z,a,.3,.16*Math.cos(a),.16*Math.sin(a),.05,[.6,.45,.18],1,hh-.05)}}}],
 [4,(F,l)=>{const x=(hash(1,41)-.5)*.2,z=(hash(1,42)-.5)*.2,st=[.3,.27,.08],hh=1.55,b=l?.08:.05;F.band(x,z,.4,0,hh,b,b*.7,st);F.band(x,z,1.97,0,hh,b,b*.7,st);for(let q=0;q<[6,4,3][l];q++){const a=q*2.4,y=.3+q*.2,ca=Math.cos(a),sa2=Math.sin(a);F.tri([x,y,z],[x+ca*.22-sa2*.13,y+.16,z+sa2*.22+ca*.13],[x+ca*.22+sa2*.13,y+.16,z+sa2*.22-ca*.13],st);F.tri([x+ca*.22-sa2*.13,y+.16,z+sa2*.22+ca*.13],[x+ca*.45,y+.02,z+sa2*.45],[x+ca*.22+sa2*.13,y+.16,z+sa2*.22-ca*.13],st)}
   /* Der Kopf schaut nach Süden: Scheibe und Blütenblätter */
   const n=[0,.35,.94],cy=hh+.04,cz=z+.06,kr=l>1?6:10,P=(a,r,v=0)=>[x+Math.cos(a)*r,cy+Math.sin(a)*r*.94,cz-Math.sin(a)*r*.34+v];for(let q=0;q<kr;q++){const a=q/kr*6.283,e=(q+1)/kr*6.283;F.tri([x,cy,cz+.04],P(a,.11,.03),P(e,.11,.03),[.12,.055,.02],1,n);F.tri(P(a,.1),P(e,.1),P((a+e)/2,.24),[.95,.6,.02],1,n)}}],
 [5,(F,l)=>{const m=[12,6,3][l];for(let i=0;i<m;i++){const x=(hash(i,51)-.5)*.62,z=(hash(i,52)-.5)*.62,w=hash(i,53)*6,hh=.38+hash(i,54)*.24;F.blatt(x,z,w,hh,(hash(i,55)-.5)*.3,(hash(i,56)-.5)*.3,[.045,.09,.2][l],[.2+.12*hash(i,57),.34,.07]);if(!l&&i%4===0)F.blatt(x,z,w+1,hh+.18,.05,.05,.02,[.5,.45,.2])}}],
 [6,(F,l)=>{for(let i=0;i<[7,4,0][l];i++){const x=(hash(i,61)-.5)*.6,z=(hash(i,62)-.5)*.6;F.blatt(x,z,hash(i,63)*6,.15+hash(i,64)*.08,(hash(i,65)-.5)*.06,0,l?.05:.028,[.62,.44,.17],0)} // Stoppeln
   for(let i=0;i<[20,10,5][l];i++){const a=hash(i,66)*6.28,r=hash(i,67)*.42,y=hash(i,68)*.8*(1-r*1.4),s=[.05,.09,.2][l],L=.3+hash(i,69)*.3,x=Math.cos(a)*r,z=Math.sin(a)*r,q=hash(i,70)*6.28,u=.75+.5*hash(i,71);F.tri([x-Math.cos(q)*L/2,y,z-Math.sin(q)*L/2],[x+Math.cos(q)*L/2,y+.1,z+Math.sin(q)*L/2],[x-Math.sin(q)*s,y+.12,z+Math.cos(q)*s],[u,u,u],1,[0,1,0])}}]]){PFL[nr]=[0,1,2].map(l=>{const F=new Halme();bau(F,l);return F.geo()})}
/* Material je Frucht. 6 ist alles, was liegt: Stoppeln (art 0) und Schwade (art 1) */
const pflMat=[];for(let nr=1;nr<=6;nr++){const m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.95,envMapIntensity:.4});
  m.onBeforeCompile=s=>{s.uniforms.ft=FELDU.ft;s.uniforms.fk=FELDU.fk;s.uniforms.wind=WIND;s.uniforms.fahr=FAHR;
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform highp sampler2D ft;uniform vec2 fk;uniform float wind;uniform vec4 fahr[7];attribute float art;attribute vec2 zelle;varying float vHo;varying float vReif;
float zz(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`).replace('#include <begin_vertex>',`
vec3 ur=modelMatrix[3].xyz;vec2 zc=zelle-${ZT/2}.;vec2 ort=ur.xz+zc*fk.y;ivec2 ic=ivec2(floor((ort-fk.x)/fk.y+.5));vec4 q=texelFetch(ft,ic,0)*255.;int fst=int(q.r+.5)&15,fg=int(q.g+.5);int fr=fg&7,gst=fg>>3;float gw=float(gst);float z1=zz(vec2(ic));float z2=zz(vec2(ic.yx)+3.7);
float a1=z1*6.283;mat2 dr=mat2(cos(a1),sin(a1),-sin(a1),cos(a1));vec3 transformed=position;${nr===4?'':'transformed.xz=dr*transformed.xz;'}transformed.xz+=(vec2(z2,z1)-.5)*.24;float gross=1.;vReif=1.;vHo=position.y;
${nr<6?`if(fr!=${nr}||fst<4||gst==0)gross=0.;float hs=gst==1?.14:gst==2?.36:gst==3?.66:gst==4?.92:1.;${nr===5?'hs=gst==1?.22:gst==2?.42:gst==3?.65:gst==4?.85:1.05;':''}if(art>.5&&gst<4)gross=0.;vReif=${nr===5?'0.':nr===2?'gst>3?1.:0.':'gst>4?1.:gst==4?.25:0.'};
transformed.y*=hs*(.88+.24*z2);transformed.xz*=mix(.75,1.,hs);`:`int la=int(q.a+.5)&3;float lg=q.b/255.;if(art<.5){if(fst!=1)gross=0.;}else{if(lg<.04||la==0)gross=0.;transformed.y*=.12+lg*.95;transformed.xz*=.75+lg*.75;vReif=2.+float(la);}`}
float bo=position.y*position.y*${nr===3?'.05':nr===4?'.07':'.3'};transformed.x+=bo*(.16*sin(wind*1.7+ort.x*.35+ort.y*.2)+.05*sin(wind*4.3+ort.x*2.));transformed.z+=bo*.1*sin(wind*1.3+ort.y*.4);
if(position.y>0.)for(int i=0;i<7;i++){vec2 d=ort-fahr[i].xz;float e=dot(d,d);if(e<9.)transformed.y*=clamp(e*.2+.1,.2,1.);}
transformed*=gross;transformed.xz+=zc*fk.y;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vHo;varying float vReif;').replace('#include <color_fragment>',`vec3 pf=vColor;${nr<6&&nr!==5?`float hell=dot(vColor,vec3(.4,.5,.1));pf=mix(vec3(.13,.34,.045)*(.6+hell*1.1),vColor,clamp(vReif,0.,1.));`:''}${nr===6?'if(vReif>4.5)pf*=vec3(.72,.5,.18);else if(vReif>3.5)pf*=vec3(.44,.42,.13);else if(vReif>2.5)pf*=vec3(.2,.34,.06);':''}
diffuseColor.rgb=pf*(.5+.75*smoothstep(0.,${nr===3?'1.6':nr===4?'1.4':nr===6?'.25':'.8'},vHo));`).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
  m.customProgramCacheKey=()=>'pfl'+nr;pflMat[nr]=m}
const kMat4=(m,t)=>{const f=t.f,o=m.matrix;o.identity();o.elements[12]=t.x;o.elements[14]=t.z;o.elements[13]=f.y0+f.gx*(t.x-f.cx)+f.gz*(t.z-f.cz)-.02;o.elements[1]=f.gx;o.elements[9]=f.gz;m.matrixWorldNeedsUpdate=true};
function kachelnBauen(){for(const t of KACHEL){for(const n of ['mp','ml']){const m=t[n]=new THREE.Mesh(PFL[1][2],pflMat[1]);m.matrixAutoUpdate=false;kMat4(m,t);m.receiveShadow=true;m.visible=false;scene.add(m)}t.ml.material=pflMat[6]}}
/* Welche Kacheln, wie genau? Fern malt nur der Boden */
const PWEIT=[[0,55],[16,95],[34,150]];
function feldSicht(){const [a,b]=PWEIT[G.gras]||PWEIT[1];for(const t of KACHEL){const d=Math.hypot(t.x-cam.position.x,t.z-cam.position.z,(cam.position.y-t.f.y0)*.8)-ZT*C*.6,l=d<a?0:d<a+(b-a)*.42?1:2,an=d<b*(t.art===3||t.art===4?1.35:1);t.mp.visible=an&&t.pfl>0;if(t.mp.visible){t.mp.geometry=PFL[t.art][l];t.mp.material=pflMat[t.art]}t.ml.visible=d<b*.8&&t.lag>0;if(t.ml.visible)t.ml.geometry=PFL[6][l]}}
/* Schutz für die Felder: Was herunterfällt, verschwindet dort, statt den Boden zu erhöhen */
pour=()=>{};settle=()=>{};
