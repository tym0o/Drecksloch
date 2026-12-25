/* ---------- Drecksloch-Farming: Felder ----------
   Ein Feld ist eine eigene Schicht über dem Boden. Das Höhenfeld darunter ist fest (fix), Pflug und Reifen ändern nur den Zustand je Zelle.
   So bleiben Felder, wo sie sind, und es kann sich nie Erde auftürmen. Furchen, Saatreihen und Stoppeln malt der Boden-Shader,
   Pflanzen und Schwade zeichnet die Grafikkarte direkt aus derselben Textur (FT), ohne dass JavaScript je Halm rechnet.
   fz Zustand, ff Frucht, fw Wachstum (0 bis 5), fd Dünger (0 bis 2), lt was lose liegt, lm wie viel davon (0 bis 255),
   fu Unkraut (0 bis 2, 3 heißt totgespritzt) und als Bit 4 die Reifenspur. Die Spur ist nur fürs Auge und wird nicht gespeichert */
const Z_STOPPEL=1,Z_PFLUG=2,Z_GRUBBER=3,Z_SAAT=4,Z_WIESE=5,REIF=5;
/* kann: womit gesät wird ('saat' Sämaschine, 'korn1' Einzelkorn, 'leger' Kartoffelleger). stroh: beim Dreschen fällt Stroh hinten raus. Neue Früchte nur hinten anhängen, höchstens 15 */
const FRUCHT=[null,{id:'weizen',name:'Weizen',ertrag:2.1,saat:.22,preis:.46,werk:'korn',stroh:.62,kann:['saat'],farbe:0xe3b23c},{id:'raps',name:'Raps',ertrag:1.35,saat:.16,preis:.82,werk:'korn',kann:['saat'],farbe:0xf0d21f},{id:'mais',name:'Mais',ertrag:2.9,saat:.26,preis:.4,werk:'mais',kann:['saat','korn1'],farbe:0xf2a81d},{id:'sonne',name:'Sonnenblumen',ertrag:1.5,saat:.2,preis:.78,werk:'mais',kann:['saat','korn1'],farbe:0xf5bd1f},{id:'gras',name:'Gras',ertrag:2.4,farbe:0x6fae35},
 {id:'gerste',name:'Gerste',ertrag:2.25,saat:.2,preis:.42,werk:'korn',stroh:.68,kann:['saat'],farbe:0xe8cf6a},{id:'hafer',name:'Hafer',ertrag:1.7,saat:.18,preis:.56,werk:'korn',stroh:.8,kann:['saat'],farbe:0xdccb8e},{id:'soja',name:'Soja',ertrag:1.15,saat:.17,preis:1.02,werk:'korn',kann:['saat','korn1'],farbe:0xa88a4a},
 {id:'kartoffel',name:'Kartoffeln',ertrag:5.6,saat:.5,preis:.3,werk:'kart',kann:['leger'],damm:1,farbe:0xb98a4e},{id:'ruebe',name:'Zuckerrüben',ertrag:6.4,saat:.1,preis:.24,werk:'ruebe',kann:['korn1'],damm:1,farbe:0xd8c8a4}];
const LIEGT=15; // Platz in PFL und pflMat für alles, was liegt oder dazwischen wächst: Stoppeln, Schwade, Unkraut
const LAGE=[null,{id:'gras',name:'Gras'},{id:'heu',name:'Heu'},{id:'stroh',name:'Stroh'}];
const WARE={weizen:'Weizen',raps:'Raps',mais:'Mais',sonne:'Sonnenblumen',gras:'Gras',heu:'Heu',stroh:'Stroh',guelle:'Gülle',saat:'Saatgut',duenger:'Dünger',gerste:'Gerste',hafer:'Hafer',soja:'Soja',kartoffel:'Kartoffeln',ruebe:'Zuckerrüben',knolle:'Pflanzkartoffeln',mittel:'Unkrautmittel',mist:'Mist',silage:'Silage',misch:'Mischfutter',haecksel:'Häckselgut',holz:'Holz'},WFARBE={weizen:0xd9a73a,raps:0x2e2723,mais:0xf0b020,sonne:0x4a4340,gras:0x5f9a2f,heu:0xa5a044,stroh:0xdcb858,guelle:0x4a3a20,saat:0xc98f5a,duenger:0xe8e6df,gerste:0xdcc070,hafer:0xd9c89a,soja:0xc9ae72,kartoffel:0xa67c48,ruebe:0xc4b28c,knolle:0xa87f50,mittel:0x9fd0c4,mist:0x5a4020,silage:0x7c7a34,misch:0x93863e,haecksel:0x86a03c,holz:0x9a6a3c};
const fz=U8(),ff=U8(),fw=U8(),fd=U8(),lt=U8(),lm=U8(),fu=U8(),fnr=U8(); // fnr: Nummer vom Feld plus 1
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
const feldLies=(f,s)=>laufLies(s,(n,v)=>{const k=(f.j0+(n/f.w|0))*N+f.i0+n%f.w;if(n>=f.w*f.d)return;fz[k]=v&7;ff[k]=v>>3&7|(v>>17&1)<<3;fw[k]=v>>6&7;fd[k]=v>>9&3;lt[k]=v>>11&3;lm[k]=(v>>13&15)*17;fu[k]=v>>18&3});
const texel=(k,D,o)=>{D[o]=fz[k]|(FELDER[fnr[k]-1].dir<<4);D[o+1]=ff[k]|fw[k]<<4;D[o+2]=lm[k];D[o+3]=lt[k]|fd[k]<<2|fu[k]<<4};
const feldPack=f=>laufPack(f.w*f.d,n=>{const k=(f.j0+(n/f.w|0))*N+f.i0+n%f.w;return fz[k]|(ff[k]&7)<<3|fw[k]<<6|fd[k]<<9|lt[k]<<11|Math.round(lm[k]/17)<<13|ff[k]>>3<<17|(fu[k]&3)<<18});
function zaehl(t){let p=0,l=0;const art=new Array(16).fill(0);for(let j=t.j0;j<t.j0+t.d;j++)for(let i=t.i0;i<t.i0+t.w;i++){const k=j*N+i;if((fz[k]===Z_SAAT&&fw[k]>0)||fz[k]===Z_WIESE&&fw[k]>0){p++;art[ff[k]]++}if(fz[k]===Z_STOPPEL)l|=1;if(lm[k]>8)l|=2;if(fu[k]&3)l|=4}t.pfl=p;t.lag=l;t.art=art.indexOf(Math.max(...art))||1}
/* Jede Änderung an einer Zelle meldet ihre Kachel an, einmal je Bild geht nur dieses Stück zur Grafikkarte */
const merk=k=>{const n=kNr[k];if(n>=0)kNeu.add(n);changed=true;if(NET.an&&!NET.still)NET.zellen.add(k)};
/* Reifenspur auf dem Acker: nur fürs Auge, darum weder im Spielstand noch in der Leitung. Jeder malt sie für alle Maschinen selbst */
function feldSpurZelle(x,z){const k=cell(x,z);if(k<0||!fnr[k]||fu[k]&4)return;const s=fz[k];if(s===Z_STOPPEL||s===Z_WIESE&&fw[k]<2)return;fu[k]|=4;const n=kNr[k];if(n>=0)kNeu.add(n)}
const ftOrt=new THREE.Vector2();
function feldHoch(){let n=0;for(const q of kNeu){if(n++>14)break;kNeu.delete(q);const t=KACHEL[q];if(!t.tex){t.tex=new THREE.DataTexture(new Uint8Array(t.w*t.d*4),t.w,t.d,THREE.RGBAFormat)}const D=t.tex.image.data;for(let j=0;j<t.d;j++)for(let i=0;i<t.w;i++)texel((t.j0+j)*N+t.i0+i,D,(j*t.w+i)*4);R.copyTextureToTexture(ftOrt.set(t.i0,t.j0),t.tex,FT);zaehl(t)}}
const feldBei=(x,z)=>{const k=cell(x,z);return k<0||!fnr[k]?null:FELDER[fnr[k]-1]};
/* Alle Zellen unter einem gedrehten Rechteck: Mitte, Blickrichtung, halbe Länge, halbe Breite */
function zellen(x,z,fx,fz2,l,b,fn){const r=Math.hypot(l,b)+C,i0=Math.max(3,Math.ceil((x-r+H)/C)),i1=Math.min(N-4,Math.floor((x+r+H)/C)),j0=Math.max(3,Math.ceil((z-r-Z0)/C)),j1=Math.min(N-4,Math.floor((z+r-Z0)/C));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=-H+i*C-x,dz2=Z0+j*C-z,a=dx*fx+dz2*fz2,s=dz2*fx-dx*fz2;if(Math.abs(a)<=l&&Math.abs(s)<=b){const k=j*N+i;if(fnr[k])fn(k,a,s)}}}
/* Wachstum in Schüben wie beim Vorbild: alle paar Minuten eine Stufe weiter. Sehr viel läuft im Hintergrund, darum je Bild nur ein Feld */
let wuchsN=0;const WUCHS=75; // Sekunden je Stufe bei Tempo 1
function wachsen(dt){for(const f of FELDER)f.uhr=(f.uhr||0)+dt;const f=FELDER[wuchsN=(wuchsN+1)%FELDER.length];if(f.uhr<WUCHS*(f.wiese?1.3:1))return;f.uhr=0;if(!f.mein&&nachbarFeld(f))return;netzWuchs(f);wuchsFeld(f,REIF)}
function wuchsFeld(f,max){NET.still=true;for(let j=f.j0;j<=f.j1;j++)for(let i=f.i0;i<=f.i1;i++){const k=j*N+i;if((fz[k]===Z_SAAT||fz[k]===Z_WIESE)&&fw[k]<max){fw[k]++;if(fz[k]===Z_WIESE)fu[k]=0;else if(f.mein&&FS.kraut)unkraut(k,i,j,f.nr);merk(k)}}NET.still=false}
/* Unkraut kommt in Nestern, immer an denselben Stellen vom Feld, darum rechnet es im Mehrspieler jeder gleich */
function unkraut(k,i,j,nr){const w=fw[k],u=fu[k]&3;if(w===2&&!u&&noise(i*.11+nr*9.7,j*.11+3)>.6)fu[k]|=1;else if(w===3&&u===1)fu[k]=fu[k]&4|2}
/* Wie steht es um ein Feld? Anteile für Karte, Anzeige und Helfer */
function feldStand(f){const n=[0,0,0,0,0,0];let reif=0,w=0,d=0,q=0,un=0;const fr=new Array(16).fill(0);for(let j=f.j0;j<=f.j1;j+=3)for(let i=f.i0;i<=f.i1;i+=3){const k=j*N+i;q++;n[fz[k]]++;if(fz[k]>=4){fr[ff[k]]++;w+=fw[k];if(fw[k]===REIF)reif++}d+=fd[k];const u=fu[k]&3;if(u&&u<3)un++}
  const z=n.indexOf(Math.max(...n)),fm=fr.indexOf(Math.max(...fr)),g=n[z]||1;return{z,fr:fm,reif:reif/q,stufe:z>=4?Math.round(w/(n[4]+n[5]||1)):0,duenger:d/q/2,anteil:g/q,kraut:un/q,text:z===Z_STOPPEL?'Stoppeln':z===Z_PFLUG?'Gepflügt':z===Z_GRUBBER?'Gegrubbert, bereit zum Säen':z===Z_WIESE?(reif/q>.5?'Gras ist hoch, mähen':'Gras wächst'):fm?(reif/q>.5?FRUCHT[fm].name+', erntereif':FRUCHT[fm].name+', wächst '+Math.round(w/(n[4]||1)/REIF*100)+' %'):'Leer'}}

/* ---- Boden: Furchen, Saatreihen, Stoppeln ---- */
/* Vier Rauschmuster in einer Textur, 7,27 m groß: grob, fein, Krümel, Rand. Früher las der Boden dafür neunmal je Bildpunkt, das bremst am Tablet */
const FRAU=(()=>{const n=512,o=new Uint8Array(n*n*4),c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';[4,17,10,2].forEach((w,q)=>{const s=n/w;for(let j=0;j<w;j++)for(let i=0;i<w;i++)g.drawImage(tex.image,i*s,j*s,s,s);const d=g.getImageData(0,0,n,n).data;for(let k=0;k<n*n;k++)o[k*4+q]=d[k*4]});
  const t=new THREE.DataTexture(o,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=isTouch?2:4;t.needsUpdate=true;return t})();
const FELDU={fr:{value:FRAU},ft:{value:FT},fk:{value:new THREE.Vector2(-H,C)}};
{const alt=bodenMat.onBeforeCompile;bodenMat.onBeforeCompile=s=>{alt(s);s.uniforms.ft=FELDU.ft;s.uniforms.fk=FELDU.fk;s.uniforms.fra=FELDU.fr;
  /* Genau ans Ende vom Block für den Belag. Innerhalb der Klammer würde es auf Feldern nie laufen */const ziel='diffuseColor.rgb=mix(diffuseColor.rgb,cTe,mTe);}';if(!s.fragmentShader.includes(ziel))console.warn('Boden-Shader hat sich geändert, Felder bleiben kahl');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform highp sampler2D ft;uniform sampler2D fra;uniform vec2 fk;')
   .replace(ziel,ziel+`
{vec2 fc=(vWp-fk.x)/fk.y+.5;vec4 fq=texelFetch(ft,ivec2(floor(fc)),0)*255.;int fs=int(fq.r+.5);int fst=fs&15;
vec4 rr;if(fst>0){rr=texture2D(fra,vWp*.1375);fq=texelFetch(ft,ivec2(floor(fc+clamp((rr.ar-.86)*2.2,-.45,.45))),0)*255.;fs=int(fq.r+.5);fst=fs&15;}
if(fst>0){bool fd2=fs>15;float u=fd2?vWp.y:vWp.x,v=fd2?vWp.x:vWp.y,nah=length(vViewPosition);int fg=int(fq.g+.5);int fr=fg&15;float gw=float(fg>>4)/5.;int fa4=int(fq.a+.5);float dg=float((fa4>>2)&3)*.5;
 float n1=rr.r,n2=rr.g,n3=texture2D(map,vWp*.05).r,wob=(n3-.86)*.5;
 vec3 erd=mix(vec3(.112,.066,.036),vec3(.225,.142,.08),n1*n1)*(.72+.5*n2)*(.72+.42*smoothstep(.7,1.,n3));float ph=0.,st=0.,fa=1.;vec3 c=erd;float reihe=(u-fk.x)/fk.y*6.2832;bool damm=fr>8;
 float kr=(n1-.86)*2.6+(rr.b-.86)*1.6; // Krümel: nichts ist schnurgerade
 if(fst==2){ph=(u+wob*.35)*13.2+kr;st=1.35;}else if(fst==3){ph=(u+wob*.25)*25.+kr*1.4;st=.5;}else if(fst==4){if(damm){ph=reihe+1.5708+kr*.4;st=fr==9?1.4:.55;}else{ph=u*20.94+kr*.8;st=.3;}}else{ph=fr==3||fr==4?reihe+1.5708+kr*.4:u*31.4+kr*.7;st=.35;}
 fa=1.-smoothstep(.35,1.5,fwidth(u)*(fst==2?13.2:fst==3?25.:damm?10.47:fst==4?20.94:31.4));float s1=sin(ph)*fa;
 if(fst==2){c=erd*(.62+.48*smoothstep(-.85,.95,s1))*(.8+.5*n2)*(.9+.35*(n1-.86));c+=vec3(.04,.026,.014)*smoothstep(.6,1.,s1)*n1;}
 else if(fst==3)c=erd*1.12*(.86+.2*s1)*(.75+.42*n2);
 else if(fst==4)c=erd*1.06*(fr==9?.68+.42*smoothstep(-.6,.8,s1):.86+.16*s1);
 else if(fst==1){float ha=smoothstep(.1,.85,s1*.45+n2*1.2-.42+(n1-.86)*1.4);c=mix(erd*1.15,vec3(.5,.36,.155)*(.55+.6*n2),ha*.74);}
 float kh=cos(ph)*st*fa*(.7+.5*n1);
 /* Reifenspur: platt gedrückt, dunkel, mit Stollenabdruck */
 float spu=float((fa4>>6)&1);if(spu>.5){float q=fract((v+abs(fract((u-fk.x)/fk.y+.5)-.5)*fk.y*.7)*4.2),sl=smoothstep(.12,.3,q)*smoothstep(.75,.55,q),nw=1.-smoothstep(9.,26.,nah);kh*=.18;c=mix(c,erd*.82,.55)*(.72-.24*sl*nw);}
 vec2 kk=fd2?vec2(0.,-kh):vec2(-kh,0.);
 if(fst>=4){vec3 gr=fr==5?mix(vec3(.16,.24,.045),vec3(.085,.2,.03),gw):vec3(.1,.22,.04);vec3 rf=fr==1?vec3(.62,.41,.11):fr==2?(gw<.9?vec3(.75,.6,.03):vec3(.42,.28,.1)):fr==3?vec3(.36,.28,.09):fr==4?vec3(.42,.3,.05):fr==6?vec3(.66,.5,.19):fr==7?vec3(.62,.5,.24):fr==8?vec3(.33,.24,.1):fr==9?vec3(.27,.22,.08):gr;
  vec3 pf=mix(gr,rf,fr==5||fr==10?0.:fr==2?smoothstep(.65,.8,gw):smoothstep(.7,1.,gw))*(.72+.5*n1*n2)*(.8+.3*n3);float reih=.5+.5*s1;float nd=fr==5?.92:gw*mix(.42+(damm?.4:.3)*reih,1.,smoothstep(55.,120.,nah));nd*=1.-.6*spu;c=mix(c,pf,clamp(nd,0.,1.));kk*=1.-gw*.8;if(fr==5)kk*=0.;}
 int un=(fa4>>4)&3;if(un>0){float uf=smoothstep(.55,.85,n1*.6+n2*.5);c=mix(c,un==3?vec3(.3,.23,.1):vec3(.09,.16,.04),uf*(un==2?.55:.35));}
 c*=1.-.16*dg*(1.-gw);
 float lg=fq.b/255.;int la=fa4&3;if(lg>.02){vec3 lc=la==1?vec3(.2,.31,.06):la==2?vec3(.42,.4,.13):vec3(.7,.53,.22);c=mix(c,lc*(.6+.6*n2),smoothstep(0.,.5,lg*(.6+n2*.6)));}
 diffuseColor.rgb=c;kipp=kk*(.8+.5*n2)+(rr.gb-.86)*(fst==2?2.4:fst<4?1.5:.7)*fa;}}`)};
 bodenMat.customProgramCacheKey=()=>'hofboden2'}

/* ---- Pflanzen: eine Handvoll Halme je Zelle, 576 Zellen je Kachel ---- */
// Erst jede zweite Zelle im Schachbrett, dann der Rest: In der Ferne reicht am Tablet die erste Hälfte mit breiteren Pflanzen
const PV=(()=>{const a=[];for(const q of [0,1])for(let j=0;j<ZT;j++)for(let i=0;i<ZT;i++)if((i+j)%2===q)a.push(i,j);return new Float32Array(a)})();
class Halme{constructor(){this.p=[];this.n=[];this.c=[];this.a=[]}
  tri(A,B,D,c,a=0,n=[0,1,0]){this.p.push(...A,...B,...D);for(let i=0;i<3;i++){this.n.push(...n);this.c.push(...c);this.a.push(a)}}
  blatt(x,z,w,hh,dx,dz,b,c,a=0,y=0){const s=Math.sin(w)*b/2,q=Math.cos(w)*b/2,n=[-Math.sin(w)*.5,.85,Math.cos(w)*.5];this.tri([x-q,y,z-s],[x+q,y,z+s],[x+dx,y+hh,z+dz],c,a,n)} // ein Dreieck, unten breit
  band(x,z,w,y0,y1,b0,b1,c,a=0,dx=0,dz=0){const q=Math.cos(w),s=Math.sin(w),n=[-s*.6,.75,q*.6],A=[x-q*b0/2,y0,z-s*b0/2],B=[x+q*b0/2,y0,z+s*b0/2],D=[x+dx-q*b1/2,y1,z+dz-s*b1/2],E=[x+dx+q*b1/2,y1,z+dz+s*b1/2];this.tri(A,B,D,c,a,n);this.tri(B,E,D,c,a,n)}
  geo(halb){if(halb)for(let i=0;i<this.p.length;i+=3){this.p[i]*=1.45;this.p[i+2]*=1.45}const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('art',new THREE.Float32BufferAttribute(this.a,1));g.setAttribute('zelle',new THREE.InstancedBufferAttribute(PV,2));g.instanceCount=ZT*ZT/(halb?2:1);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1,0),ZT*C*.75+1.5);return g}}
/* art je Dreieck: 0 immer, 1 erst kurz vor der Reife (Ähren, Kolben), 2 nur bis zur Reife (Laub, das abfällt), 3 nur in der Blüte, 4 Mohn und Kornblumen, die nur in wenigen Zellen stehen */
/* Schmales Blatt, das nach außen überhängt: ein Viereck und eine Spitze */
function hBlatt(F,x,y,z,a,r,auf,b,c,art=0){const ca=Math.cos(a),sa2=Math.sin(a),q=(e,yy,w)=>[[x+ca*e-sa2*w,yy,z+sa2*e+ca*w],[x+ca*e+sa2*w,yy,z+sa2*e-ca*w]],[A,B]=q(.02,y,b*.35),[D,E]=q(r*.55,y+auf,b*.5),S=[x+ca*r,y+auf*.35,z+sa2*r],n1=[-ca*.45,.85,-sa2*.45],n2=[ca*.4,.85,sa2*.4];F.tri(A,B,D,c,art,n1);F.tri(B,E,D,c,art,n1);F.tri(D,E,S,c.map(q=>q*1.12),art,n2)}
/* Rundes Laub für Soja, Kartoffeln und Unkraut: Raute, leicht geknickt */
function hLaub(F,x,y,z,a,r,b,kipp,c,art=0){const ca=Math.cos(a),sa2=Math.sin(a),m=[x+ca*r*.5,y+kipp*.6,z+sa2*r*.5],L=[m[0]-sa2*b,m[1]-.03,m[2]+ca*b],Q=[m[0]+sa2*b,m[1]-.03,m[2]-ca*b],S=[x+ca*r,y+kipp,z+sa2*r];F.tri([x,y,z],Q,L,c,art,[-ca*.3,.92,-sa2*.3]);F.tri(L,Q,S,c.map(q=>q*1.1),art,[ca*.35,.9,sa2*.35])}
/* Mohn und Kornblumen im Getreide */
function hMohn(F,l,hh){if(l>1)return;for(const [x,z,c] of [[.18,.1,[.75,.05,.02]],[-.16,-.14,[.1,.16,.72]]])for(let q=0;q<(l?2:3);q++){const a=q*2.1;F.tri([x,hh-.03,z],[x+Math.cos(a)*.075,hh+.03,z+Math.sin(a)*.075],[x+Math.cos(a+1.5)*.075,hh+.03,z+Math.sin(a+1.5)*.075],c,4)}}
/* Getreide: Halme, Fahnenblatt, Ähren. gr Grannen, neig wie weit die Ähre nickt */
function hKorn(F,l,o){const m=[9,5,2][l],{st,ae,h0,al,ab,neig=.16,gran=0,saat=0}=o;for(let i=0;i<m;i++){const x=(hash(i,1.1+saat)-.5)*.6,z=(hash(i,2.2+saat)-.5)*.6,w=hash(i,3.3+saat)*6,hh=h0+hash(i,4+saat)*.2,k=(hash(i,6+saat)-.5)*neig,b=[.02,.045,.16][l],f=.86+.28*hash(i,7+saat),S=st.map(q=>q*f),A=ae.map(q=>q*f);F.band(x,z,w,0,hh,b,b*.7,S,0,k,k);
  if(l>1){F.band(x+k,z+k,w,hh-.1,hh+.12,.3,.2,A,1);continue}
  F.band(x+k,z+k,w,hh-.03,hh+al,ab*(l?1.9:1),ab*.45,A,1,k*1.2,k*1.2);if(!l){F.band(x+k,z+k,w+1.57,hh-.03,hh+al,ab,ab*.45,A,1,k*1.2,k*1.2);F.blatt(x,z,w+1,.5,.16*Math.cos(w),.16*Math.sin(w),.035,S)}
  if(gran)for(let q=0;q<(l?1:3);q++){const e=w+q*2.1;F.blatt(x+k,z+k,e,al+.13,k*2+Math.cos(e)*.07,k*2+Math.sin(e)*.07,l?.05:.014,A.map(q=>q*1.15),1,hh+.02)}}}
const PFL=[],PLG=[]; // PFL[Frucht][Stufe 0 nah, 1 mittel, 2 fern]. PLG[Stufe]: Liegendes, dazu liegt() je nachdem, was auf der Kachel vorkommt (Bits 1 Stoppeln, 2 Schwade, 4 Unkraut)
function liegt(l,w){const q=PLG[l];if(q[w])return q[w];const F=new Halme();for(let i=0;i<q.F.a.length;i++)if(w>>q.F.a[i]&1){F.a.push(q.F.a[i]);for(const k of ['p','n','c'])F[k].push(...q.F[k].slice(i*3,i*3+3))}return q[w]=F.geo()}
for(const [nr,bau] of [
 [1,(F,l)=>{hKorn(F,l,{st:[.6,.41,.12],ae:[.74,.49,.14],h0:.78,al:.17,ab:.05});hMohn(F,l,.82)}],
 [6,(F,l)=>{hKorn(F,l,{st:[.66,.5,.17],ae:[.78,.61,.24],h0:.62,al:.15,ab:.045,neig:.3,gran:1,saat:.4});hMohn(F,l,.66)}],
 [7,(F,l)=>{const m=[7,4,2][l],st=[.56,.42,.14],ae=[.66,.5,.2];for(let i=0;i<m;i++){const x=(hash(i,1.7)-.5)*.6,z=(hash(i,2.7)-.5)*.6,w=hash(i,3.7)*6,hh=.72+hash(i,4.7)*.2,k=(hash(i,6.7)-.5)*.2,b=[.02,.045,.14][l];F.band(x,z,w,0,hh+.12,b,b*.5,st,0,k,k);if(l>1){F.band(x+k,z+k,w,hh-.16,hh+.12,.3,.2,ae,1);continue}
   /* Rispe: kleine hängende Ährchen rundherum */const nb=l?4:8;for(let q=0;q<nb;q++){const a=q*2.4+w,r=.05+.075*(1-q/nb),y=hh-.14+q/nb*.3,s=l?.05:.026,X=x+k+Math.cos(a)*r,Z=z+k+Math.sin(a)*r;F.tri([X-Math.sin(a)*s,y+.02,Z+Math.cos(a)*s],[X+Math.sin(a)*s,y+.02,Z-Math.cos(a)*s],[X+Math.cos(a)*.03,y-.075,Z+Math.sin(a)*.03],ae,1)}if(!l)F.blatt(x,z,w+1,.42,.17*Math.cos(w),.17*Math.sin(w),.04,st)}hMohn(F,l,.78)}],
 [2,(F,l)=>{const m=[4,3,2][l],st=[.3,.24,.09],bl=[.93,.74,.03];for(let i=0;i<m;i++){const x=(hash(i,11)-.5)*.5,z=(hash(i,12)-.5)*.5,w=hash(i,13)*6,hh=.95+hash(i,14)*.25;F.band(x,z,w,0,hh,.05,.03,st);if(l<2)for(let q=0;q<3;q++)hLaub(F,x,.15+q*.18,z,w+q*2.1,.3,.06,.12,[.2,.25,.12],2);const nb=[8,4,2][l];for(let q=0;q<nb;q++){const a=q*2.4+w,r=.13*hash(i,q+20),y=hh-.22+q/nb*.36,s=l?.16:.085;F.tri([x+Math.cos(a)*r-s/2,y,z+Math.sin(a)*r],[x+Math.cos(a)*r+s/2,y+.02,z+Math.sin(a)*r+.03],[x+Math.cos(a)*r,y+.05,z+Math.sin(a)*r+s],bl,1);if(!l)F.tri([x+Math.cos(a)*r,y-.05,z+Math.sin(a)*r-.04],[x+Math.cos(a)*r,y-.03,z+Math.sin(a)*r+.045],[x+Math.cos(a)*(r+.03),y+.07,z+Math.sin(a)*r],bl.map(q=>q*.86),1)}}}],
 [3,(F,l)=>{const m=l>1?1:2,st=[.42,.36,.12],bl=[.4,.36,.13],ko=[.86,.55,.08],hu=[.55,.5,.24];for(let i=0;i<m;i++){const x=(hash(i,31)-.5)*.06,z=l>1?0:i*.3-.15+(hash(i,32)-.5)*.06,w=hash(i,33)*.9-.45,hh=2.15+hash(i,34)*.3,b=l?.08:.05;F.band(x,z,w,0,hh,b,b*.4,st);if(!l)F.band(x,z,w+1.57,0,hh,b,b*.4,st);const nb=[7,5,4][l];for(let q=0;q<nb;q++)hBlatt(F,x,.32+q*(l>1?.44:l?.36:.26),z,w+q*3.14+(hash(q,35+i)-.5)*1.1,.62-.2*q/nb,.3,[.1,.14,.3][l],bl.map(e=>e*(.8+.4*hash(q,36+i))));
   if(l<2){for(const e of l?[0]:[0,1.57]){F.band(x+.06,z,w+e,.95,1.27,.1,.045,ko,1,.03,0);F.band(x+.055,z,w+e+.3,.9,1.12,.13,.1,hu,1,.01,0)}}for(let q=0;q<(l?2:5);q++){const a=q*1.26+w;F.blatt(x,z,a,.32,.17*Math.cos(a),.17*Math.sin(a),l?.06:.035,[.62,.47,.2],1,hh-.06)}}}],
 [4,(F,l)=>{const x=(hash(1,41)-.5)*.1,z=(hash(1,42)-.5)*.1,st=[.3,.27,.08],hh=1.55,b=l?.08:.05;F.band(x,z,.4,0,hh,b,b*.7,st);F.band(x,z,1.97,0,hh,b,b*.7,st);for(let q=0;q<[8,5,3][l];q++)hLaub(F,x,.25+q*(l>1?.4:l?.24:.15),z,q*2.4,.46,l?.17:.13,.1,st.map(e=>e*(.85+.3*hash(q,43))));
   /* Der Kopf schaut nach Süden: Scheibe und zwei Kränze Blütenblätter */
   const n=[0,.35,.94],cy=hh+.04,cz=z+.06,kr=l>1?6:l?9:13,P=(a,r,v=0)=>[x+Math.cos(a)*r,cy+Math.sin(a)*r*.94,cz-Math.sin(a)*r*.34+v];for(let q=0;q<kr;q++){const a=q/kr*6.283,e=(q+1)/kr*6.283;F.tri([x,cy,cz+.045],P(a,.125,.03),P(e,.125,.03),q%2?[.13,.06,.02]:[.17,.085,.03],1,n);F.tri(P(a,.11),P(e,.11),P((a+e)/2,.27),[.95,.6,.02],1,n);if(!l)F.tri(P(a-.1,.1,-.012),P(e-.1,.1,-.012),P((a+e)/2+.24,.24,-.02),[.85,.48,.01],1,n)}}],
 [5,(F,l)=>{const m=[13,6,3][l];for(let i=0;i<m;i++){const x=(hash(i,51)-.5)*.62,z=(hash(i,52)-.5)*.62,w=hash(i,53)*6,hh=.38+hash(i,54)*.24;F.blatt(x,z,w,hh,(hash(i,55)-.5)*.3,(hash(i,56)-.5)*.3,[.045,.09,.2][l],[.19+.12*hash(i,57),.33+.05*hash(i,58),.065]);if(!l&&i%4===0){F.blatt(x,z,w+1,hh+.18,.05,.05,.02,[.5,.45,.2]);F.band(x+.05,z+.05,w,hh+.1,hh+.24,.03,.012,[.52,.42,.22])}}
   if(l<2)for(const [x,z,c] of [[.2,.12,[.92,.9,.8]],[-.2,-.1,[.95,.72,.05]],[.02,-.22,[.62,.25,.55]]])for(let q=0;q<2;q++){const a=q*2.6;F.tri([x-Math.cos(a)*.05,.5,z-Math.sin(a)*.05],[x+Math.cos(a)*.05,.52,z+Math.sin(a)*.05],[x-Math.sin(a)*.05,.53,z+Math.cos(a)*.05],c,4)}}],
 [8,(F,l)=>{const m=[2,2,1][l],st=[.36,.26,.12],la=[.5,.42,.13],sc=[.52,.36,.15];for(let i=0;i<m;i++){const x=(hash(i,81)-.5)*.1,z=(m>1?i*.3-.15:0),w=hash(i,82)*6;F.band(x,z,w,0,.72,l?.05:.03,.016,st);for(let q=0;q<[5,3,2][l];q++){const a=w+1+q*2.4,y=.1+q*.1;F.band(x,z,a,y,y+.34,l?.04:.022,.012,st,1,.2*Math.cos(a),.2*Math.sin(a))}const nb=[7,4,3][l];for(let q=0;q<nb;q++){const a=w+q*2.4,y=.16+q/nb*.56;if(l)hLaub(F,x,y,z,a,.34,.15,.05,la,2);else for(const e of [-.7,0,.7])hLaub(F,x+Math.cos(a)*.08,y+.05,z+Math.sin(a)*.08,a+e,.2,.06,.02,la,2);for(let e=0;e<(l?1:2);e++){const r=.03+.17*hash(q*3+e,84),X=x+Math.cos(a+e)*r,Z=z+Math.sin(a+e)*r;F.blatt(X,Z,a+e,-.1,.05*Math.cos(a+e*2),.05*Math.sin(a+e*2),l?.08:.034,sc,1,y+.09);if(!l&&q%2)hLaub(F,X,y,Z,a+e,.13,.045,-.03,[.44,.3,.12],1)}}}}],
 [9,(F,l)=>{const la=[.3,.24,.09],nb=[16,8,4][l];for(let q=0;q<nb;q++){const a=q*2.4,r=.04+.12*hash(q,91),y=.12+.4*(q/nb),k=1-q/nb;hLaub(F,Math.cos(a)*r,y,Math.sin(a)*r,a,[.22,.3,.42][l]*(.7+.5*k),[.075,.13,.22][l],.05-.12*k,la.map(e=>e*(.8+.4*hash(q,92))))}for(let i=0;i<(l>1?0:4);i++){const x=(hash(i,93)-.5)*.3,z=(hash(i,94)-.5)*.3,c=i%3?[.92,.9,.86]:[.72,.55,.8];for(let q=0;q<(l?1:3);q++){const a=q*2.1;F.tri([x,.56,z],[x+Math.cos(a)*(l?.1:.055),.6,z+Math.sin(a)*.055],[x+Math.cos(a+1.6)*.055,.6,z+Math.sin(a+1.6)*(l?.1:.055)],c,3)}}}],
 [10,(F,l)=>{const la=[.13,.34,.05],ri=[.42,.5,.2],nb=[11,6,4][l];for(let q=0;q<nb;q++){const a=q*2.4,r=.24+.12*hash(q,101),y=.34*(1-q/nb*.25)+.1*hash(q,102);hBlatt(F,0,.06,0,a,r,y,[.13,.2,.34][l],la.map(e=>e*(.8+.45*hash(q,103))));if(!l)F.band(Math.cos(a)*.02,Math.sin(a)*.02,a+1.57,.05,y*.9,.03,.01,ri,0,Math.cos(a)*r*.45,Math.sin(a)*r*.45)}if(l<2)for(let q=0;q<(l?3:6);q++){const n2=l?3:6,a=q/n2*6.283,e=(q+1)/n2*6.283;F.tri([Math.cos(a)*.09,-.02,Math.sin(a)*.09],[Math.cos(e)*.09,-.02,Math.sin(e)*.09],[0,.13,0],[.72,.6,.4],1,[Math.cos(a),.4,Math.sin(a)])}}],
 [LIEGT,(F,l)=>{for(let i=0;i<[8,4,0][l];i++){const x=(hash(i,61)-.5)*.6,z=(hash(i,62)-.5)*.6;F.blatt(x,z,hash(i,63)*6,.15+hash(i,64)*.08,(hash(i,65)-.5)*.06,0,l?.05:.028,[.66,.49,.2],0)} // Stoppeln
   for(let i=0;i<[20,10,5][l];i++){const a=hash(i,66)*6.28,r=hash(i,67)*.42,y=hash(i,68)*.8*(1-r*1.4),s=[.05,.09,.2][l],L=.3+hash(i,69)*.3,x=Math.cos(a)*r,z=Math.sin(a)*r,q=hash(i,70)*6.28,u=.75+.5*hash(i,71);F.tri([x-Math.cos(q)*L/2,y,z-Math.sin(q)*L/2],[x+Math.cos(q)*L/2,y+.1,z+Math.sin(q)*L/2],[x-Math.sin(q)*s,y+.12,z+Math.cos(q)*s],[u,u,u],1,[0,1,0])}
   /* Unkraut: Disteln und Melde */for(let i=0;i<[3,2,1][l];i++){const x=(hash(i,72)-.5)*.5,z=(hash(i,73)-.5)*.5,w=hash(i,74)*6,hh=.26+hash(i,75)*.42;F.band(x,z,w,0,hh,.022,.012,[.17,.26,.07],2);for(let q=0;q<[6,3,3][l];q++)hLaub(F,x,.08+q*hh/7,z,w+q*2.4,[.17,.24,.4][l],[.035,.07,.14][l],.09,[.13,.25,.055],2);if(!l&&i===0)for(let q=0;q<3;q++){const a=q*2.1;F.tri([x,hh-.02,z],[x+Math.cos(a)*.026,hh+.045,z+Math.sin(a)*.026],[x+Math.cos(a+2)*.026,hh+.045,z+Math.sin(a+2)*.026],[.42,.2,.4],2)}}}]]){PFL[nr]=[0,1,2].map(l=>{const F=new Halme();bau(F,l);if(nr===LIEGT)PLG[l]={F};return F.geo(isTouch&&l>1&&nr!==LIEGT)})}
/* Material je Frucht. LIEGT ist alles, was zwischen den Pflanzen ist: Stoppeln (art 0), Schwade (art 1) und Unkraut (art 2) */
const REIHE2={3:1,4:1,8:1,9:1,10:1}; // steht in Reihen: kaum quer verschoben, der Mais auch nicht gedreht
const pflMat=[];for(const nr of [1,2,3,4,5,6,7,8,9,10,LIEGT]){const lg=nr===LIEGT,korn=nr===1||nr===6||nr===7,m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:nr===10?.6:.95,envMapIntensity:.4});
  m.onBeforeCompile=s=>{s.uniforms.ft=FELDU.ft;s.uniforms.fk=FELDU.fk;s.uniforms.wind=WIND;s.uniforms.fahr=FAHR;
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform highp sampler2D ft;uniform vec2 fk;uniform float wind;uniform vec4 fahr[7];attribute float art;attribute vec2 zelle;varying float vHo;varying float vReif;varying float vTon;
float zz(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`).replace('#include <begin_vertex>',`
vec3 ur=modelMatrix[3].xyz;vec2 zc=zelle-${ZT/2}.;vec2 ort=ur.xz+zc*fk.y;ivec2 ic=ivec2(floor((ort-fk.x)/fk.y+.5));vec4 q=texelFetch(ft,ic,0)*255.;int fr0=int(q.r+.5),fst=fr0&15,fg=int(q.g+.5),qa=int(q.a+.5);int fr=fg&15,gst=fg>>4;float z1=zz(vec2(ic));float z2=zz(vec2(ic.yx)+3.7);bool dirx=fr0>15,spur=((qa>>6)&1)==1;
vTon=.9+.13*sin(ort.x*.19+sin(ort.y*.13)*2.)+.08*sin(ort.y*.23+ort.x*.05)+.12*(z2-.5);
float a1=${nr===3?'(dirx?1.5708:0.)+(z1>.5?3.1416:0.)+(z2-.5)*.3':'z1*6.283'};mat2 dr=mat2(cos(a1),sin(a1),-sin(a1),cos(a1));vec3 transformed=position;${nr===4?'':'transformed.xz=dr*transformed.xz;'}${REIHE2[nr]?'vec2 vs=(vec2(z2,z1)-.5)*vec2(.05,.2);transformed.xz+=dirx?vs.yx:vs;':'transformed.xz+=(vec2(z2,z1)-.5)*.24;'}float gross=1.;vReif=1.;vHo=position.y;
${lg?`int la=qa&3,un=(qa>>4)&3;float lg=q.b/255.;if(art<.5){if(fst!=1||spur&&z1<.6)gross=0.;if(fr==3||fr==4){transformed.y*=1.7;transformed.xz*=vec2(1.);if(z2>.55)gross=0.;}}else if(art<1.5){if(lg<.04||la==0)gross=0.;transformed.y*=.12+lg*.95;transformed.xz*=.75+lg*.75;vReif=2.+float(la);}else{vReif=un==3?8.:7.;if(un==0||spur||z2>.72)gross=0.;transformed.y*=un==1?.55+.3*z2:un==3?.6:.8+.45*z1;}`
:`if(fr!=${nr}||fst<4||gst==0)gross=0.;float hs=gst==1?.14:gst==2?.36:gst==3?.66:gst==4?.92:1.;${nr===5?'hs=gst==1?.22:gst==2?.42:gst==3?.65:gst==4?.85:1.05;':nr===9?'hs=gst==1?.25:gst==2?.6:gst==3?.95:gst==4?1.:.55;':nr===10?'hs=gst==1?.22:gst==2?.45:gst==3?.72:gst==4?.9:1.;':''}if(art>.5&&art<1.5&&gst<4)gross=0.;if(art>1.5&&art<2.5&&gst>4)gross=0.;if(art>2.5&&art<3.5&&(gst<3||gst>4||z2>.7))gross=0.;if(art>3.5&&(z1>${nr===5?'.09':'.045'}||gst<${nr===5?'3':'4'}))gross=0.;
vReif=${nr===5||nr===10?'0.':nr===2?'gst>3?1.:0.':'gst>4?1.:gst==4?.25:0.'};if(art>2.5||art>.5&&art<1.5&&gst>3&&${nr===5||nr===10||nr===3||nr===8?'true':'false'})vReif=1.;
transformed.y*=hs*(.88+.24*z2);transformed.xz*=mix(.75,1.,hs);if(spur){transformed.y*=.16;transformed.xz*=1.15;${nr===3||nr===4?'gross*=z1<.5?0.:1.;':''}}${nr===9?'transformed.y+=.1*step(.5,gross);':''}`}
float bo=position.y*position.y*${nr===3?'.05':nr===4?'.07':'.3'};transformed.x+=bo*(.16*sin(wind*1.7+ort.x*.35+ort.y*.2)+.05*sin(wind*4.3+ort.x*2.));transformed.z+=bo*.1*sin(wind*1.3+ort.y*.4);
if(position.y>0.)for(int i=0;i<7;i++){vec2 d=ort-fahr[i].xz;float e=dot(d,d);if(e<9.)transformed.y*=clamp(e*.2+.1,.2,1.);}
transformed*=gross;transformed.xz+=zc*fk.y;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vHo;varying float vReif;varying float vTon;').replace('#include <color_fragment>',`vec3 pf=vColor;${!lg&&nr!==5&&nr!==10?`float hell=dot(vColor,vec3(.4,.5,.1));pf=mix(vec3(${nr===3?'.1,.3,.035':nr===9?'.085,.25,.04':nr===8?'.13,.33,.05':'.13,.32,.05'})*(.6+hell*1.1),vColor,clamp(vReif,0.,1.));`:''}${lg?'if(vReif>7.5)pf=vec3(.36,.28,.1)*(.7+pf.g);else if(vReif>6.5)pf=pf;else if(vReif>4.5)pf*=vec3(.74,.54,.21);else if(vReif>3.5)pf*=vec3(.44,.42,.13);else if(vReif>2.5)pf*=vec3(.2,.34,.06);':''}
diffuseColor.rgb=pf*vTon*(.42+.7*smoothstep(0.,${nr===3?'1.6':nr===4?'1.4':lg?'.3':nr===10||nr===9?'.4':'.8'},vHo));`).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
  m.customProgramCacheKey=()=>'pfl'+nr;pflMat[nr]=m}
const kMat4=(m,t)=>{const f=t.f,o=m.matrix;o.identity();o.elements[12]=t.x;o.elements[14]=t.z;o.elements[13]=f.y0+f.gx*(t.x-f.cx)+f.gz*(t.z-f.cz)-.02;o.elements[1]=f.gx;o.elements[9]=f.gz;m.matrixWorldNeedsUpdate=true};
function kachelnBauen(){for(const t of KACHEL){for(const n of ['mp','ml']){const m=t[n]=new THREE.Mesh(PFL[1][2],pflMat[1]);m.matrixAutoUpdate=false;kMat4(m,t);m.receiveShadow=true;m.visible=false;scene.add(m)}t.ml.material=pflMat[LIEGT]}}
/* Welche Kacheln, wie genau? Fern malt nur der Boden */
const PWEIT=isTouch?[[0,55],[9,90],[26,130]]:[[0,55],[16,95],[34,150]],PMITTE=isTouch?.2:.42;
function feldSicht(){const [a,b]=PWEIT[G.gras]||PWEIT[1];for(const t of KACHEL){const d=Math.hypot(t.x-cam.position.x,t.z-cam.position.z,(cam.position.y-t.f.y0)*.8)-ZT*C*.6,l=d<a?0:d<a+(b-a)*PMITTE?1:2,an=d<b*(t.art===3||t.art===4?1.35:1);t.mp.visible=an&&t.pfl>0;if(t.mp.visible){t.mp.geometry=PFL[t.art][l];t.mp.material=pflMat[t.art]}const q=d<a?0:d<a+(b-a)*.42?1:2;t.ml.visible=d<b*.8&&t.lag>0&&!(q>1&&t.lag===1);if(t.ml.visible)t.ml.geometry=liegt(q,t.lag)}}
/* Schutz für die Felder: Was herunterfällt, verschwindet dort, statt den Boden zu erhöhen */
pour=()=>{};settle=()=>{};
