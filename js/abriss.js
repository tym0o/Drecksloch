/* ---------- Abriss: Gebäude, die Stück für Stück einstürzen ----------
   Ein Gebäude (AB) besteht aus ein paar hundert Teilen T, gebaut in altbau.js mit abBau(). Auf der Grafikkarte ist es trotzdem nur EIN Mesh und ein Satz Kanten:
   Ort und Drehung jedes Teils stehen in einer kleinen Textur (tex), der Eckpunkt-Shader holt sie sich über die Nummer tn. Fällt ein Teil, ändern sich nur acht Zahlen.
   Statik (abStatik): 1. halt: wie gut hängt ein Teil am Boden, seitlich nimmt das schnell ab. 2. last: jedes Teil gibt sein Gewicht nach unten weiter, zu viel zerdrückt es.
   3. Schwerpunkt über jedem Schnitt: liegt er neben den Stützen, kippt alles darüber als ein Stück um (Scharnier).
   Was fällt, ist ein Körper (abK) aus einem oder vielen Teilen. Schlägt er auf, zerbröseln die untersten Teile zu Schutt (schutt.js).
   Gerechnet wird nur, wenn sich etwas rührt. Gespeichert: W.abr={id:Bits der Teile, die weg sind}. Im Mehrspieler rechnet der Gastgeber, Gäste spielen dieselben Stürze nach */
const abFlaechen=flaechenBauen();

/* ---- Material: ein Shader für alle alten (und neuen) Häuser. abS: Steht ein Haus zwischen Kamera und Maschine, schrumpfen die Teile dazwischen weg ---- */
const abS={value:new THREE.Vector4(0,0,0,0)},abAuge={value:new THREE.Vector3()};
const AB_KOPF='attribute float tn;uniform highp sampler2D abT;vec4 abA,abB;void abHol(){int i=int(tn+.5);ivec2 u=ivec2((i%32)*2,i/32);abA=texelFetch(abT,u,0);abB=texelFetch(abT,u+ivec2(1,0),0);}vec3 abD(vec3 v){return v+2.*cross(abB.xyz,cross(abB.xyz,v)+abB.w*v);}';
const AB_WEG='if(abS.w>0.){vec3 m=(modelMatrix*vec4(abA.xyz,1.)).xyz,d=abS.xyz-abAuge;float l=length(d),t=clamp(dot(m-abAuge,d)/(l*l),0.,1.);if(t<.97)transformed*=smoothstep(abS.w*(.35+.65*t),abS.w*(.35+.65*t)+1.6,length(m-abAuge-d*t)-.6);}';
function abMaterial(tex){const T={value:tex},S={value:abS.value},m=new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:.62,roughness:1,metalness:0});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{abT:T,abF:{value:abFlaechen},abNacht,abS:S,abAuge});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+AB_KOPF+'uniform vec4 abS;uniform vec3 abAuge;attribute vec3 uvl;attribute vec3 rm;varying vec3 vUvl;varying vec3 vRm;').replace('#include <color_vertex>','vColor=vec4(color.rgb*color.rgb,1.);').replace('#include <beginnormal_vertex>','abHol();vec3 objectNormal=abD(normal);').replace('#include <begin_vertex>','vec3 transformed=abD(position)*abA.w;vUvl=uvl;vRm=rm;\n'+AB_WEG+'\ntransformed+=abA.xyz;');
    abBildpunkt(s)};
  m.customProgramCacheKey=()=>'abriss';
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=s=>{s.uniforms.abT=T;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+AB_KOPF).replace('#include <begin_vertex>','abHol();vec3 transformed=abD(position)*abA.w+abA.xyz;')};d.customProgramCacheKey=()=>'abrissT';
  const l=new THREE.LineBasicMaterial({color:0x120d09,transparent:true,opacity:.62});l.onBeforeCompile=s=>{Object.assign(s.uniforms,{abT:T,abS:S,abAuge});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+AB_KOPF+'uniform vec4 abS;uniform vec3 abAuge;').replace('#include <begin_vertex>','abHol();vec3 transformed=abD(position)*abA.w;\n'+AB_WEG+'\ntransformed+=abA.xyz;')};l.customProgramCacheKey=()=>'abrissL';
  return{m,d,l,S}}

/* ---------- Bauhelfer: b=abBau() sammelt Ecken, Farben und Teile. Alles in Metern um die Mitte des Hauses, y=0 ist der Boden ----------
   b.teil(o,f) öffnet ein Teil, f malt hinein: b.kasten, b.tafel, b.rohr, b.bogen, b.linie. o: m Stoff, v Volumen, leicht trägt nichts, q wie schlecht es seitlich hält, grund steht auf dem Boden.
   Flächen sind {f:AF.., c:Farbe, r:Rauheit, k:Metall, s:Texturmaß}. b.wand, b.decke, b.ring, b.dach bauen gleich viele Teile */
const STOFF={beton:{t:2.4,hp:100,q:.24,sch:0},ziegel:{t:1.8,hp:62,q:.22,sch:1},holz:{t:.7,hp:40,q:.17,sch:2},stahl:{t:3.2,hp:170,q:.09,sch:3},glas:{t:.6,hp:5,q:.5,sch:-1},kram:{t:.4,hp:8,q:.45,sch:-1},dach:{t:1.1,hp:26,q:.15,sch:1}};
const abFb={};const abFarbe=c=>abFb[c]||(abFb[c]=new THREE.Color(c));
function abBau(){const P=[],Nn=[],Fc=[],Uv=[],Rm=[],Tn=[],Lp=[],Lt=[],In=[],T=[];let t=-1,D4=0;const V3=THREE.Vector3,b={T,innen:.62,ph:0,licht:0};
  /* b.drehe(n,f): alles in f um n Vierteldrehungen gedreht. Bei 1 zeigt, was vorn (+z) war, nach +x */
  b.drehe=(n,f)=>{const q=D4;D4=(D4+n)%4;f();D4=q};const dr=(x,z)=>D4===1?[z,-x]:D4===2?[-x,-z]:D4===3?[-z,x]:[x,z];b.dr=dr;
  const ecke=(x,y,z,nx,ny,nz,u,v,fl,ao)=>{if(D4){[x,z]=dr(x,z);[nx,nz]=dr(nx,nz)}const c=abFarbe(fl.c??0xffffff);P.push(x,y,z);Nn.push(nx,ny,nz);const a=ao*(T[t]?.ton??1);Fc.push(c.r*a,c.g*a,c.b*a);Uv.push(u,v,fl.f||0);Rm.push(fl.r??.9,fl.k||0,fl.n||0);Tn.push(t);In.push(fl.in?1:0);const q=T[t];if(q){if(x<q.a[0])q.a[0]=x;if(y<q.a[1])q.a[1]=y;if(z<q.a[2])q.a[2]=z;if(x>q.e[0])q.e[0]=x;if(y>q.e[1])q.e[1]=y;if(z>q.e[2])q.e[2]=z}};
  /* unten am Boden und unter Vorsprüngen dunkler, innen auch */
  const ao=(y,ny,fl)=>(fl.in?b.innen:1)*(.72+.28*smooth(-.1,1.5,y))*(ny<-.5?.78:1);
  b.teil=(o,f)=>{const s=STOFF[o.m||'beton'];T.push({m:o.m||'beton',v:o.v||0,leicht:!!o.leicht||o.m==='glas'||o.m==='kram',q:o.q??s.q,grund:!!o.grund,hp:0,ton:o.ton??.93+.12*hash(T.length,3.7),a:[1e9,1e9,1e9],e:[-1e9,-1e9,-1e9],st:0,fein:o.fein??o.m==='kram',art:o.art||'',kf:o.kf||1,ph:o.ph??b.ph});t=T.length-1;if(f)f();return t};
  b.an=(i,f)=>{const q=t,a=T[i].a.slice(),e=T[i].e.slice();t=i;f();if(!T[i].wachs){T[i].a=a;T[i].e=e}t=q};
  b.linie=(p,q)=>{if(D4)for(const e of [p,q]){const [x,z]=dr(e[0],e[2]);Lp.push(x,e[1],z)}else Lp.push(...p,...q);Lt.push(t,t)};b.ecke=ecke;
  const dreieck=(A,B,C,n,uv,fl)=>{for(const p of [A,B,C]){const w=uv(p);ecke(p[0],p[1],p[2],n[0],n[1],n[2],w[0],w[1],fl,ao(p[1],n[1],fl))}};
  b.dreieck=dreieck;
  /* Viereck ABCD gegen den Uhrzeiger von vorn, Textur nach Weltmaß entlang der größten Richtung */
  b.viereck=(A,B,C,D,fl,lin)=>{const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=D[0]-A[0],vy=D[1]-A[1],vz=D[2]-A[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1,n=[nx/l,ny/l,nz/l],s=fl.s||.5,uv=fl.uv||(Math.abs(n[1])>.7?p=>[p[0]*s,p[2]*s]:Math.abs(n[0])>Math.abs(n[2])?p=>[p[2]*s,p[1]*s]:p=>[p[0]*s,p[1]*s]);
    dreieck(A,B,C,n,uv,fl);dreieck(A,C,D,n,uv,fl);if(lin){b.linie(A,B);b.linie(B,C);b.linie(C,D);b.linie(D,A)}};
  /* Kasten von (x0,y0,z0) bis (x1,y1,z1). fl eine Fläche oder {alle, oben, unten, vorn (z+), hinten, rechts (x+), links} */
  b.kasten=(x0,y0,z0,x1,y1,z1,fl,lin=true)=>{const w=k=>fl[k]||fl.alle||fl,A=[x0,y0,z0],B=[x1,y0,z0],C=[x1,y1,z0],D=[x0,y1,z0],E=[x0,y0,z1],F=[x1,y0,z1],G=[x1,y1,z1],I=[x0,y1,z1];
    b.viereck(E,F,G,I,w('vorn'));b.viereck(B,A,D,C,w('hinten'));b.viereck(F,B,C,G,w('rechts'));b.viereck(A,E,I,D,w('links'));b.viereck(I,G,C,D,w('oben'));b.viereck(A,B,F,E,w('unten'));if(lin)for(const [p,q] of [[A,B],[B,C],[C,D],[D,A],[E,F],[F,G],[G,I],[I,E],[A,E],[B,F],[C,G],[D,I]])b.linie(p,q)};
  b.klotz=(x,y,z,w,hh,d,fl,lin=true)=>b.kasten(x-w/2,y-hh/2,z-d/2,x+w/2,y+hh/2,z+d/2,fl,lin);
  /* Balken von p nach q mit Breite w und Höhe hh, dreht sich mit */
  b.balken=(p,q,w,hh,fl,lin=true)=>{const u=new V3(q[0]-p[0],q[1]-p[1],q[2]-p[2]),L=u.length();u.divideScalar(L);const s=Math.abs(u.y)>.95?new V3(1,0,0):new V3(0,1,0).cross(u).normalize(),o=new V3().crossVectors(u,s).normalize(),e=(a,i,j)=>[p[0]+u.x*a+s.x*i+o.x*j,p[1]+u.y*a+s.y*i+o.y*j,p[2]+u.z*a+s.z*i+o.z*j],W2=w/2,H2=hh/2,A=e(0,-W2,-H2),B=e(0,W2,-H2),C2=e(0,W2,H2),D=e(0,-W2,H2),E=e(L,-W2,-H2),F=e(L,W2,-H2),G=e(L,W2,H2),I=e(L,-W2,H2);
    const F2={...fl,uv:undefined};b.viereck(A,D,C2,B,F2);b.viereck(E,F,G,I,F2);b.viereck(A,B,F,E,F2);b.viereck(D,I,G,C2,F2);b.viereck(B,C2,G,F,F2);b.viereck(A,E,I,D,F2);if(lin)for(const [x,y] of [[A,B],[B,C2],[C2,D],[D,A],[E,F],[F,G],[G,I],[I,E],[A,E],[B,F],[C2,G],[D,I]])b.linie(x,y)};
  /* Tafel: Vieleck pts (u,v) mit Löchern in einem Rahmen {o,u,v,n}, dick nach -n. kante[i]===1 zeichnet einen Strich an dieser Kante, zu: [vorn, hinten, Kante] Flächen */
  b.tafel=(R,pts,loch,dick,zu,striche)=>{const {o,u,v,n}=R,p3=(a,w,d)=>[o[0]+u[0]*a+v[0]*w-n[0]*d,o[1]+u[1]*a+v[1]*w-n[1]*d,o[2]+u[2]*a+v[2]*w-n[2]*d],co=pts.map(p=>new THREE.Vector2(p[0],p[1])),lo=(loch||[]).map(l=>l.map(p=>new THREE.Vector2(p[0],p[1])));
    if(THREE.ShapeUtils.isClockWise(co))co.reverse();for(const l of lo)if(!THREE.ShapeUtils.isClockWise(l))l.reverse();const alle=[...co,...lo.flat()],[vo,hi,ka]=zu,nn=[-n[0],-n[1],-n[2]],sv=vo.s||.5,sh=hi.s||.5,ou=R.ou||0,ov=R.ov||0;
    for(const [a,c,d] of THREE.ShapeUtils.triangulateShape(co,lo)){for(const [i,di,no,fl,s] of [[a,0,n,vo,sv],[c,0,n,vo,sv],[d,0,n,vo,sv],[a,dick,nn,hi,sh],[d,dick,nn,hi,sh],[c,dick,nn,hi,sh]]){const q=alle[i],w=p3(q.x,q.y,di);ecke(w[0],w[1],w[2],no[0],no[1],no[2],(q.x+ou)*s,(q.y+ov)*s,fl,ao(w[1],no[1],fl))}}
    for(const [l,k] of [[co,1],...lo.map(l=>[l,0])])for(let i=0;i<l.length;i++){const a=l[i],c=l[(i+1)%l.length],A=p3(a.x,a.y,0),B=p3(c.x,c.y,0),C2=p3(c.x,c.y,dick),D=p3(a.x,a.y,dick),e=Math.hypot(c.x-a.x,c.y-a.y);if(e<1e-4)continue;const fl=k?ka.an&&ka.an(a,c)||ka:ka.loch||ka,s=fl.s||.5,no=[(u[0]*(c.y-a.y)-v[0]*(c.x-a.x))/e,(u[1]*(c.y-a.y)-v[1]*(c.x-a.x))/e,(u[2]*(c.y-a.y)-v[2]*(c.x-a.x))/e],w=(a.x+a.y)*s;
      for(const [q,x,y] of [[A,0,0],[D,0,dick],[C2,e,dick],[A,0,0],[C2,e,dick],[B,e,0]])ecke(q[0],q[1],q[2],no[0],no[1],no[2],w+x*s,y*s,fl,ao(q[1],no[1],fl)*.9);
      if(!k){b.linie(A,B)}}
    if(striche)for(const [a,c] of striche){b.linie(p3(...a,-.004),p3(...c,-.004));b.linie(p3(...a,dick+.004),p3(...c,dick+.004))}};
  /* Rohr oder Stange von p nach q */
  b.rohr=(p,q,r,fl,n=8,r2=r,deckel=true)=>{const u=new V3(q[0]-p[0],q[1]-p[1],q[2]-p[2]),L=u.length();u.divideScalar(L);const s=Math.abs(u.y)>.95?new V3(1,0,0):new V3(0,1,0).cross(u).normalize(),o=new V3().crossVectors(u,s),K=[];for(let i=0;i<n;i++){const w=i/n*6.2832,c=Math.cos(w),e=Math.sin(w);K.push([s.x*c+o.x*e,s.y*c+o.y*e,s.z*c+o.z*e])}const sc=fl.s||.5;
    for(let i=0;i<n;i++){const a=K[i],c=K[(i+1)%n],A=a.map((v,j)=>p[j]+v*r),B=c.map((v,j)=>p[j]+v*r),C2=c.map((v,j)=>q[j]+v*r2),D=a.map((v,j)=>q[j]+v*r2),w0=i/n*6.28*r*sc,w1=(i+1)/n*6.28*r*sc;for(const [w,no,x,y] of [[A,a,w0,0],[B,c,w1,0],[C2,c,w1,L*sc],[A,a,w0,0],[C2,c,w1,L*sc],[D,a,w0,L*sc]])ecke(w[0],w[1],w[2],no[0],no[1],no[2],x,y,fl,ao(w[1],no[1],fl));
      if(deckel){dreieck(q,D,C2,[u.x,u.y,u.z],w=>[w[0]*.5,w[2]*.5],fl);dreieck(p,B,A,[-u.x,-u.y,-u.z],w=>[w[0]*.5,w[2]*.5],fl)}if(r>.25&&deckel){b.linie(A,B);b.linie(D,C2)}}};
  /* Gezackte Schnitte: Beide Nachbarn rechnen dieselbe Linie aus, darum passt es zusammen. Erst wenn ein Teil fehlt, sieht man die Zacken */
  const zack=(k,w,s=.36)=>{const f=w/s,i=Math.floor(f),a=hash(k,i*1.31+2.2),c=hash(k,(i+1)*1.31+2.2);return(lerp(a,c,f-i)-.5)*2};b.zack=zack;
  /* Wand: a 'x' oder 'z' (Richtung), f feste Koordinate (Mitte der Dicke), von/bis, y, h, d Dicke, s Außenseite +1/-1, aus/in Flächen, m Stoff, oeff: Öffnungen {u,b,y,h,art,...}. Liefert die Nummern der Teile */
  let wnr=0;b.wand=w=>{const {a,f,von,bis,y,h:hh,d=.3,s=1,m='ziegel',oeff=[],zeile=1.45,breit=2.7,grund=false}=w,nr=++wnr*7.31,aus=w.aus,inn={...(w.in||w.aus),in:1},ka={...(w.kante||{f:m==='beton'?AF.bruch:AF.ziegelbruch,c:0xffffff,in:0})};const l=[];
    /* b.sauber: Hausecken und Fensterlaibungen sind verputzt, Bruch sieht man erst, wenn was fehlt */if(b.sauber)ka.an=(a,c)=>{const p=a.x*vz,q=c.x*vz,v0=a.y-y,v1=c.y-y;if(Math.abs(p-q)<.03)return Math.abs(p-von)<.03||Math.abs(p-bis)<.03||O.some(o=>(Math.abs(p-o.l)<.03||Math.abs(p-o.r)<.03)&&Math.max(v0,v1)<o.o+.03&&Math.min(v0,v1)>o.y-.03)?aus:null;return Math.abs(v0-v1)<.03&&O.some(o=>(Math.abs(v0-o.y)<.03||Math.abs(v0-o.o)<.03)&&Math.min(p,q)>o.l-.03&&Math.max(p,q)<o.r+.03)?aus:null};
    const R=a==='x'?{o:[0,0,f+s*d/2],u:[s,0,0],v:[0,1,0],n:[0,0,s]}:{o:[f+s*d/2,0,0],u:[0,0,-s],v:[0,1,0],n:[s,0,0]},vz=a==='x'?s:-s; // u der Tafel zeigt von außen gesehen nach rechts
    const O=oeff.map(o=>({...o,l:o.u-o.b/2,r:o.u+o.b/2,o:o.y+o.h})).sort((p,q)=>p.l-q.l),zu=(u,v)=>O.some(o=>v>o.y-.12&&v<o.o+.12&&(Math.abs(u-o.l)<.05||Math.abs(u-o.r)<.05)),Z=w.glatt?0:.17;
    const cv=(u,v)=>u<=von+.02||u>=bis-.02||zu(u,v)?u:u+zack(nr+u*3.1,v)*Z,ch=(u,v,u0,u1)=>v<=.02||v>=hh-.02||O.some(o=>u0>o.l-.03&&u1<o.r+.03&&(Math.abs(v-o.o)<.03||Math.abs(v-o.y)<.03))?v:v+zack(nr+v*5.7+31,u)*Z*smooth(0,.3,Math.min(u-u0,u1-u));
    /* Feld u0..u1, v0..v1 als Vieleck: unten nach rechts, rechts hoch, oben zurück, links runter */
    const feld2=(u0,u1,v0,v1)=>{const p=[],st=[],N0=(e,c)=>{const q=[];for(let i=Math.ceil((e+.09)/.36);i*.36<c-.09;i++)q.push(i*.36);return q};const U=[u0,...N0(u0,u1),u1],Vv=N0(v0,v1);
      for(const u of U){const e=u===u0||u===u1;p.push([e?cv(u,v0):u,ch(u,v0,u0,u1)])}for(const v of Vv)p.push([cv(u1,v),v]);for(const u of U.slice().reverse()){const e=u===u0||u===u1;p.push([e?cv(u,v1):u,ch(u,v1,u0,u1)])}for(const v of Vv.slice().reverse())p.push([cv(u0,v),v]);
      const eck=(q,g)=>st.push([[q[0]*vz,q[1]+y],[g[0]*vz,g[1]+y]]);if(u0<=von+.02)eck([von,v0],[von,v1]);if(u1>=bis-.02)eck([bis,v0],[bis,v1]);if(w.strich!==0){if(v0<=.02)eck([u0,0],[u1,0]);if(v1>=hh-.02)eck([u0,hh],[u1,hh])}return[p,st]};
    const stueck=(u0,u1,v0,v1,o={})=>{const [p,st]=feld2(u0,u1,v0,v1);const i=b.teil({m,v:(u1-u0)*(v1-v0)*d,grund:grund&&v0<.05,...o},()=>b.tafel({...R,ou:w.ou||0},p.map(q=>[q[0]*vz,q[1]+y]),null,d,[w.aus2&&v0<w.aus2.h?w.aus2:aus,inn,ka],st));T[i].u0=u0;T[i].u1=u1;T[i].wand=w;l.push(i);return i};
    const spalte=(u0,u1)=>{const n=Math.max(1,Math.round((u1-u0)/breit)),z=Math.max(1,Math.round(hh/zeile));for(let i=0;i<n;i++)for(let j=0;j<z;j++)stueck(lerp(u0,u1,i/n),lerp(u0,u1,(i+1)/n),hh*j/z,hh*(j+1)/z)};
    let u=von;for(const o of O){if(o.l-u>.06)spalte(u,o.l);if(o.y>.06)stueck(o.l,o.r,0,o.y);if(hh-o.o>.06)stueck(o.l,o.r,o.o,hh);if(b[o.art])b[o.art](o,w,R,vz,grund);u=o.r}if(bis-u>.06)spalte(u,bis);return l};
  /* Rahmen in der Wandebene: k(u,v,tief) -> Punkt. tief>0 geht nach innen */
  const inW=(R,vz,y)=>(u,v,t2)=>[R.o[0]+R.u[0]*u*vz-R.n[0]*t2,v+y,R.o[2]+R.u[2]*u*vz-R.n[2]*t2];b.inW=inW;
  const platteW=(k,u0,u1,v0,v1,t0,t1,fl,lin)=>{const A=k(u0,v0,t0),B=k(u1,v1,t1);b.kasten(Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.min(A[2],B[2]),Math.max(A[0],B[0]),Math.max(A[1],B[1]),Math.max(A[2],B[2]),fl,lin)};b.platteW=platteW;
  /* Fenster: Rahmen, Kreuz, Glas, Bank. zu: mit Brettern vernagelt, kaputt: ohne Glas, vh: Vorhang, laden: Fensterläden */
  b.fenster=(o,w,R,vz,grund)=>{const k=inW(R,vz,w.y),fr=o.fr||{f:0,c:o.rc??0xf0ede4,r:.6},gl={f:AF.fenster,c:o.gc??0x5d7f92,r:.08,k:.35,s:.5,n:b.licht&&hash(T.length*1.3,6.6)<b.licht?.4+.6*hash(T.length,8.1):0},tv=b.licht?.012:.12,x0=o.l+.02,x1=o.r-.02,y0=o.y+.02,y1=o.o-.02,t0=o.tief??.08;
    if(o.schlicht){b.teil({m:'glas',v:o.b*o.h*.05,ton:1},()=>{platteW(k,x0,x1,y0,y1,t0,t0+.05,gl);const n=o.sp??Math.max(1,Math.round(o.b/1.3)-1);for(let i=1;i<=n;i++){const u=lerp(x0,x1,i/(n+1));platteW(k,u-.04,u+.04,y0,y1,t0-.03,t0+.07,fr,false)}platteW(k,x0,x1,y0,y0+.08,t0-.03,t0+.07,fr,false);if(o.vh)platteW(k,x0+.05,lerp(x0,x1,.36),y0+.1,y1-.05,b.licht?t0-.012:t0+.1,b.licht?t0:t0+.13,{f:AF.streifen,c:o.vh,in:1,s:1.4},false)});return}
    b.teil({m:'glas',v:o.b*o.h*.05,grund:grund&&o.y<.06,ton:1},()=>{const q=.09;if(!o.kaputt)platteW(k,x0+q,x1-q,y0+q,y1-q,t0+.03,t0+.055,gl,false);platteW(k,x0,x1,y0,y0+q,t0,t0+.1,fr);platteW(k,x0,x1,y1-q,y1,t0,t0+.1,fr);platteW(k,x0,x0+q,y0+q,y1-q,t0,t0+.1,fr);platteW(k,x1-q,x1,y0+q,y1-q,t0,t0+.1,fr);
      const n=o.sp??(o.b>1.7?2:1);for(let i=1;i<=n;i++){const u=lerp(x0,x1,i/(n+1));platteW(k,u-.035,u+.035,y0+q,y1-q,t0+.01,t0+.08,fr,false)}if(o.kr!==0&&o.h>1.1){const v=lerp(y0,y1,.68);platteW(k,x0+q,x1-q,v-.03,v+.03,t0+.01,t0+.08,fr,false)}
      if(o.vh&&!o.kaputt){const vf={f:AF.streifen,c:o.vh,in:1,s:1.4};for(const [a,c] of [[x0+.1,lerp(x0,x1,.3)],[lerp(x0,x1,.7),x1-.1]])platteW(k,a,c,y0+.1,y1-.1,t0+tv,t0+tv+(b.licht?.016:.03),vf,false)}
      if(o.zu)for(let i=0;i<3;i++){const v=lerp(y0,y1,.2+i*.3),e=(hash(o.u*7+i,2)-.5)*.3,A=k(x0-.12,v+e,-.05),B=k(x1+.12,v-e,-.05);b.balken(A,B,.05,.2,{f:AF.holz,c:0xb08a5c})}});
    if(o.bank!==0)b.an(T.length-1,()=>platteW(k,o.l-.08,o.r+.08,o.y-.07,o.y+.02,-.12,.1,{f:AF.beton,c:0xe4e0d6}));
    if(o.laden)for(const s of [-1,1])b.an(T.length-1,()=>{const c=s<0?o.l:o.r,A=Math.min(c,c+s*o.b*.46),B=Math.max(c,c+s*o.b*.46);platteW(k,A,B,o.y,o.o,-.07,-.01,{f:AF.holz,c:o.laden});for(const v of [.2,.5,.8])platteW(k,A+.06,B-.06,o.y+o.h*v-.03,o.y+o.h*v+.03,-.1,-.06,{f:0,c:o.laden},false)})};
  b.tuer=(o,w,R,vz,grund)=>{const k=inW(R,vz,w.y),fr={f:0,c:o.rc??0xe8e2d2,r:.6},bl={f:o.f??AF.holz,c:o.c??0x6d3b22,r:.6};b.teil({m:'holz',v:o.b*o.h*.05,grund:grund&&o.y<.06,leicht:true,ton:1,hp:1},()=>{const x0=o.l+.02,x1=o.r-.02;platteW(k,x0,x0+.1,o.y,o.o-.02,.04,.16,fr);platteW(k,x1-.1,x1,o.y,o.o-.02,.04,.16,fr);platteW(k,x0,x1,o.o-.12,o.o-.02,.04,.16,fr);platteW(k,x0+.1,x1-.1,o.y,o.o-.12,.08,.14,bl);if(o.glas)platteW(k,x0+.28,x1-.28,o.y+1.15,o.o-.35,.07,.15,{f:AF.fenster,c:0x7a9aa8,r:.1,k:.3},true);const g=lerp(x0,x1,.86);platteW(k,g-.03,g+.03,o.y+.95,o.y+1.15,.02,.08,{f:0,c:0xd8c070,r:.3,k:.7},false)})};
  /* Rolltor aus Blechlamellen */
  b.tor=(o,w,R,vz,grund)=>{const k=inW(R,vz,w.y);const n=Math.max(1,Math.round(o.h/1.3));for(let i=0;i<n;i++)b.teil({m:'stahl',v:o.b*o.h/n*.02,leicht:true,grund:grund&&i===0&&o.y<.06,hp:1},()=>{const a=o.y+o.h*i/n,c=o.y+o.h*(i+1)/n;platteW(k,o.l+.02,o.r-.02,a,c,.08,.13,{f:AF.blech,c:o.c??0x8a9aa0,r:.55,k:.4,s:.5});platteW(k,o.l+.02,o.r-.02,c-.06,c,.05,.13,{f:0,c:0x4a4f52,r:.5,k:.4},false)})};
  b.loch=()=>{};
  /* Decke oder Flachdach: x0..x1, z0..z1, Unterkante y, d dick, nx mal nz Tafeln, loch: [x0,z0,x1,z1] fürs Treppenhaus (ganze Tafeln fallen weg) */
  b.decke=w=>{const {x0,x1,z0,z1,y,d=.24,nx,nz,m='beton',loch=[]}=w,nr=++wnr*3.77,ob={f:AF.boden,c:0xffffff,...w.oben},un={f:AF.putz,c:0xd8d4ca,in:1,...w.unten},ka=w.kante||{f:m==='holz'?AF.holz:AF.bruch,c:0xffffff},l=[],R={o:[0,y+d,0],u:[1,0,0],v:[0,0,-1],n:[0,1,0]},Z=w.glatt?0:.2;
    const X=i=>lerp(x0,x1,i/nx),Zz=j=>lerp(z0,z1,j/nz),cx=(i,z)=>i===0||i===nx?X(i):X(i)+zack(nr+i*9.1,z)*Z,cz=(j,x,a,c)=>j===0||j===nz?Zz(j):Zz(j)+zack(nr+j*7.7+50,x)*Z*smooth(0,.3,Math.min(x-a,c-x)),N0=(e,c)=>{const q=[];for(let i=Math.ceil((e+.09)/.36);i*.36<c-.09;i++)q.push(i*.36);return q};
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=X(i),c=X(i+1),e=Zz(j),f=Zz(j+1),mx=(a+c)/2,mz=(e+f)/2;if(loch.some(q=>mx>q[0]&&mx<q[2]&&mz>q[1]&&mz<q[3]))continue;const p=[],U=[a,...N0(a,c),c],Vv=N0(e,f);for(const x of U)p.push([x===a?cx(i,e):x===c?cx(i+1,e):x,cz(j,x,a,c)]);for(const z of Vv)p.push([cx(i+1,z),z]);for(const x of U.slice().reverse())p.push([x===a?cx(i,f):x===c?cx(i+1,f):x,cz(j+1,x,a,c)]);for(const z of Vv.slice().reverse())p.push([cx(i,z),z]);
      const st=[];if(i===0)st.push([[a,-e],[a,-f]]);if(i===nx-1)st.push([[c,-e],[c,-f]]);if(j===0)st.push([[a,-e],[c,-e]]);if(j===nz-1)st.push([[a,-f],[c,-f]]);
      l.push(b.teil({m,v:(c-a)*(f-e)*d,art:'decke',...w.o},()=>{b.tafel(R,p.map(q=>[q[0],-q[1]]),null,d,[ob,un,ka],st);
        /* Eisen stecken im Nachbarn. Man sieht sie erst, wenn der weg ist */if(m==='beton'&&!w.ohneEisen){const ei={f:AF.rost,c:0xa8623a,r:.8,k:.3},n=2;for(let k=0;k<n;k++){const zz=lerp(e,f,(k+.5)/n+(hash(nr+i,j+k)-.5)*.2),xx=lerp(a,c,(k+.5)/n+(hash(nr+j,i+k)-.5)*.2),L=.35+hash(i*3+k,j)*.4;if(i<nx-1)b.rohr([c-.1,y+d*.5,zz],[c+L,y+d*.45,zz+.05],.018,ei,3,.018,false);if(j<nz-1)b.rohr([xx,y+d*.5,f-.1],[xx+.05,y+d*.45,f+L],.018,ei,3,.018,false)}}}))}return l};
  /* Ring aus Bogenstücken: rad(y) Halbmesser außen, n Stücke, z Reihen von y0 bis y1. Reihen sind versetzt wie Mauerwerk */
  b.ring=w=>{const {x=0,z=0,y0,y1,n,reihen,rad,d=.3,m='ziegel',grund=false,fein=2}=w,L=[];for(let j=0;j<reihen;j++){const a=lerp(y0,y1,j/reihen),c=lerp(y0,y1,(j+1)/reihen),ra=rad(a),rc=rad(c),ver=w.gerade?0:j%2*.5,aus=typeof w.aus==='function'?w.aus(j,(a+c)/2):w.aus,inn={...(w.in||aus),in:1},ka=w.kante||{f:m==='beton'?AF.bruch:AF.ziegelbruch,c:0xffffff},reihe=[];
      for(let i=0;i<n;i++){if(w.tuer&&j<w.tuer[1]&&i===w.tuer[0])continue;const w0=(i+ver)/n*6.28319,w1=(i+1+ver)/n*6.28319;reihe.push(b.teil({m,v:(w1-w0)*(ra+rc)/2*(c-a)*d,grund:grund&&j===0,kf:w.kf||1,...w.o},()=>{const P2=(wi,r,y)=>[x+Math.cos(wi)*r,y,z-Math.sin(wi)*r];
        for(let f=0;f<fein;f++){const p=lerp(w0,w1,f/fein),q=lerp(w0,w1,(f+1)/fein),s=aus.s||.5,um=(ra+rc)/2,uv=(pp,wi)=>[wi*um*s,pp[1]*s],put=(A,wi,no,fl)=>ecke(A[0],A[1],A[2],no[0],no[1],no[2],wi*um*(fl.s||.5),A[1]*(fl.s||.5),fl,ao(A[1],0,fl)),no=(wi,v)=>[Math.cos(wi)*v,0,-Math.sin(wi)*v];
          const A=P2(p,ra,a),B=P2(q,ra,a),C2=P2(q,rc,c),D=P2(p,rc,c),E=P2(p,ra-d,a),F=P2(q,ra-d,a),G=P2(q,rc-d,c),I=P2(p,rc-d,c);for(const [e,wi] of [[A,p],[B,q],[C2,q],[A,p],[C2,q],[D,p]])put(e,wi,no(wi,1),aus);for(const [e,wi] of [[F,q],[E,p],[I,p],[F,q],[I,p],[G,q]])put(e,wi,no(wi,-1),inn);
          b.viereck(D,C2,G,I,ka);b.viereck(E,F,B,A,ka);if(f===0)b.viereck(E,A,D,I,ka);if(f===fein-1)b.viereck(B,F,G,C2,ka);if(w.strich?.(j))b.linie(D,C2);if(j===reihen-1){b.linie(D,C2);b.linie(I,G)}}}))}L.push(reihe)}return L};
  /* Satteldach: First entlang x, von x0 bis x1, Traufe bei z0 und z1 auf Höhe y, First hh höher. Pfannen auf Latten, darunter Sparren */
  b.dach=w=>{const {x0,x1,z0,z1,y,hh,nx,ny=2,ueber=.5,c=0xb5482e}=w,l=[],mz=(z0+z1)/2;for(const s of [-1,1]){const zt=s<0?z0-ueber:z1+ueber,te=(Math.abs(zt-mz))/((z1-z0)/2),yt=y+hh-hh*te,le=Math.hypot(zt-mz,y+hh-yt),v=[0,(y+hh-yt)/le,(mz-zt)/le],u=[s,0,0],n=[0,Math.abs(v[2]),s*v[1]],R={o:[0,yt,zt],u,v,n},fl={f:w.f??AF.dach,c,r:.85,s:.5},nr=++wnr*5.13;
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(w.frei&&w.frei(i,j,s)){l.push(-1);continue}const a=lerp(x0-ueber,x1+ueber,i/nx),e=lerp(x0-ueber,x1+ueber,(i+1)/nx),p0=le*j/ny,p1=le*(j+1)/ny,st=8,p=[],cu=(k,vv)=>k===0||k===nx?0:(Math.floor(vv/.66)%2?.12:-.12)*(.5+hash(nr+k,Math.floor(vv/.66)));
        for(let k=0;k<=st;k++)p.push([lerp(a,e,k/st)*s,p0]);for(let vv=p0+.33;vv<p1-.1;vv+=.33)p.push([(e+cu(i+1,vv))*s,vv]);for(let k=st;k>=0;k--)p.push([lerp(a,e,k/st)*s,p1]);for(let vv=p1-.33;vv>p0+.1;vv-=.33)p.push([(a+cu(i,vv))*s,vv]);
        const st2=[];if(j===0)st2.push([[a*s,p0],[e*s,p0]]);if(i===0)st2.push([[a*s,p0],[a*s,p1]]);if(i===nx-1)st2.push([[e*s,p0],[e*s,p1]]);if(j===ny-1)st2.push([[a*s,p1],[e*s,p1]]);
        l.push(b.teil({m:w.m||'dach',v:(e-a)*(p1-p0)*.09,...w.o},()=>{b.tafel(R,p,null,.12,[fl,{f:AF.holz,c:0x9a7048,in:1},{f:AF.holz,c:0x8a5a38}],st2);for(const k of [.25,.75]){const xx=lerp(a,e,k)*s,q=(vv,t3)=>[R.o[0]+u[0]*xx-n[0]*t3,R.o[1]+v[1]*vv-n[1]*t3,R.o[2]+v[2]*vv-n[2]*t3];b.balken(q(p0+(j?0:.12),.2),q(p1,.2),.12,.16,{f:AF.holz,c:0xa87a4c,in:1},false)}
          if(j===0&&w.rinne!==0){b.rohr([a,yt+.02,zt+s*.06],[e,yt+.02,zt+s*.06],.08,{f:0,c:0x7d8a8e,r:.4,k:.5},6)}}))}
      }
    for(let i=0;i<nx;i++){const a=lerp(x0-ueber,x1+ueber,i/nx),e=lerp(x0-ueber,x1+ueber,(i+1)/nx);b.an(l[(ny-1)*nx+i],()=>b.rohr([a,y+hh+.05,mz],[e,y+hh+.05,mz],.14,{f:w.f??AF.dach,c,r:.85},6))}return l};
  /* Schild mit einer Zeile aus AF.schrift: Rahmen k(u,v,tief), Zeile nr 0 bis 11 */
  b.schild=(A,B,C2,D,nr,c=0xffffff)=>{const f=[AF.schrift,AF.schrift2,AF.schrift3][nr>>2],v0=1-(nr%4+1)/4+.02,v1=1-nr%4/4-.02,ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],L=ux*ux+uy*uy+uz*uz,wx=D[0]-A[0],wy=D[1]-A[1],wz=D[2]-A[2],M=wx*wx+wy*wy+wz*wz;b.viereck(A,B,C2,D,{f,c,r:.6,uv:p=>[((p[0]-A[0])*ux+(p[1]-A[1])*uy+(p[2]-A[2])*uz)/L,v0+(v1-v0)*((p[0]-A[0])*wx+(p[1]-A[1])*wy+(p[2]-A[2])*wz)/M]},true)};
  /* Fertig: Mitte je Teil abziehen, Nachbarn suchen, Kräfte aus dem heilen Zustand ablesen */
  b.fertig=()=>{for(const q of T){q.c=[0,1,2].map(i=>(q.a[i]+q.e[i])/2);q.h=[0,1,2].map(i=>Math.max(.02,(q.e[i]-q.a[i])/2));if(!q.v)q.v=Math.min(.4,q.h[0]*q.h[1]*q.h[2]*2);const s=STOFF[q.m];q.g=q.v*s.t;q.hp=q.hp0=s.hp*clamp(Math.sqrt(q.v),.35,1.6)*q.kf;q.nb=[]}
    /* Einrichtung ans Ende, davor die Innenseiten: Aus der Ferne wird das nicht gezeichnet (abBild) */let grob=0,aus=0;{const o=new Uint32Array(Tn.length);let m=0;for(const f of [0,1,2]){for(let i=0;i<Tn.length;i++)if((T[Tn[i]].fein?2:In[i])===f)o[m++]=i;if(!f)aus=m;if(f===1)grob=m}const um=(a,w)=>{const q=a.slice();for(let i=0;i<o.length;i++)for(let k=0;k<w;k++)a[i*w+k]=q[o[i]*w+k]};um(P,3);um(Nn,3);um(Fc,3);um(Uv,3);um(Rm,3);um(Tn,1)}
    const n=Tn.length,ps=new Float32Array(P);for(let i=0;i<n;i++){const c=T[Tn[i]].c;ps[i*3]-=c[0];ps[i*3+1]-=c[1];ps[i*3+2]-=c[2]}const G=new THREE.BufferGeometry(),A=(k,a,w,no)=>G.setAttribute(k,new THREE.BufferAttribute(a,w,no));
    A('position',ps,3);{const q=new Int8Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)q[i*4+k]=Math.round(Nn[i*3+k]*127);A('normal',q,4,true)}{const q=new Uint8Array(n*4).fill(255);for(let i=0;i<n;i++)for(let k=0;k<3;k++)q[i*4+k]=clamp(Math.round(Math.sqrt(clamp(Fc[i*3+k],0,1))*255),0,255);A('color',q,4,true)}A('uvl',new Float32Array(Uv),3);{const q=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let k=0;k<3;k++)q[i*4+k]=clamp(Rm[i*3+k],0,1)*255}A('rm',q,4,true)}A('tn',new Uint16Array(Tn),1);
    const L=new THREE.BufferGeometry(),lp=new Float32Array(Lp);for(let i=0;i<Lt.length;i++){const c=T[Lt[i]].c;lp[i*3]-=c[0];lp[i*3+1]-=c[1];lp[i*3+2]-=c[2]}L.setAttribute('position',new THREE.BufferAttribute(lp,3));L.setAttribute('tn',new THREE.BufferAttribute(new Uint16Array(Lt),1));G.grob=grob;G.aus=aus;return{G,L,T}};
  return b}

/* ---------- Staubwolken: alle zusammen ein Zeichenaufruf ---------- */
const WOLKN=isTouch?70:190,wolkL=[],wolkP=new Float32Array(WOLKN*4),wolkF=new Float32Array(WOLKN*4);
const wolkM=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('iP',new THREE.InstancedBufferAttribute(wolkP,4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('iF',new THREE.InstancedBufferAttribute(wolkF,4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;
  const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');for(let i=0;i<46;i++){const a=i*2.4,r=Math.sqrt(i/46)*40,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r,w=20-r*.18,f=q.createRadialGradient(x,y,1,x,y,w);f.addColorStop(0,'rgba(255,255,255,.2)');f.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=f;q.fillRect(0,0,128,128)}const t=new THREE.CanvasTexture(c);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:null}}]),
    vertexShader:'attribute vec4 iP,iF;varying vec2 u;varying vec4 f;\n#include <fog_pars_vertex>\nvoid main(){u=position.xy*.5+.5;f=iF;float w=iP.x*3.+iP.z*2.;vec2 p=mat2(cos(w),sin(w),-sin(w),cos(w))*position.xy;vec4 mvPosition=viewMatrix*vec4(iP.xyz,1.);mvPosition.xy+=p*iP.w;gl_Position=projectionMatrix*mvPosition;f.a*=smoothstep(1.,9.,-mvPosition.z);\n#include <fog_vertex>\n}',
    fragmentShader:'uniform sampler2D t;varying vec2 u;varying vec4 f;\n#include <fog_pars_fragment>\nvoid main(){float a=texture2D(t,u).a*f.a;gl_FragColor=vec4(f.rgb*(.82+.3*u.y),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}'});m.uniforms.t.value=t;
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;o.visible=false;scene.add(o);return o})();
const wolkC=new THREE.Color();
/* g Größe in m, l Lebenszeit, a wie dicht */
function wolke(x,y,z,g,vx=0,vy=.6,vz=0,l=3,c=0xb8afa2,a=.5){if(wolkL.length>=WOLKN){let b=0;for(let i=1;i<wolkL.length;i++)if(wolkL[i].t/wolkL[i].l>wolkL[b].t/wolkL[b].l)b=i;wolkL.splice(b,1)}wolkC.setHex(c);const q=.92+Math.random()*.16;wolkL.push({x,y,z,g,a:vx,b:vy,c:vz,t:0,l:l*(.8+Math.random()*.4),d:a,f:[wolkC.r*q,wolkC.g*q,wolkC.b*q]})}
function wolken(dt){let n=0;for(let i=wolkL.length-1;i>=0;i--){const w=wolkL[i];w.t+=dt;const q=w.t/w.l;if(q>=1){wolkL.splice(i,1);continue}const e=Math.exp(-1.1*dt);w.a*=e;w.c*=e;w.b=damp(w.b,.25,1.2,dt);w.x+=w.a*dt;w.y+=w.b*dt;w.z+=w.c*dt;wolkP.set([w.x,w.y,w.z,w.g*(.45+1.05*Math.sqrt(q))],n*4);wolkF.set([...w.f,w.d*Math.min(1,q*9)*(1-q)],n*4);n++}
  wolkM.visible=n>0;wolkM.geometry.instanceCount=n;if(n)for(const k of ['iP','iF']){const a=wolkM.geometry.attributes[k];a.updateRange.count=n*4;a.needsUpdate=true}}

/* ---------- Laufzeit ---------- */
const abL=[],abK=[],ABK_MAX=isTouch?26:64,AB_G=10.5,AB_BRUCH=3.2;let abW=null,abTonT=0,abZeitN=0,abLaut=0;
const abId=new THREE.Quaternion(),abV1=new THREE.Vector3(),abV2=new THREE.Vector3(),abV3=new THREE.Vector3(),abV4=new THREE.Vector3(),abQ1=new THREE.Quaternion();
const ABZ=2.6,abKey=(x,y,z)=>(Math.floor(x/ABZ)+64)*65536+(Math.floor(y/ABZ)+64)*256+Math.floor(z/ABZ)+64;
/* d: {id, x, z, y, bau(b), schutt: Faktor fürs Volumen, schnitte:[Höhen], reserve, knick} */
function abNeu(d){const t0=performance.now(),b=abBau();d.bau(b);const {G,L,T}=b.fertig(),n=T.length,hT=Math.ceil(n/32),D=new Float32Array(64*hT*4),tex=new THREE.DataTexture(D,64,hT,THREE.RGBAFormat,THREE.FloatType),M=abMaterial(tex);
  const o={d,id:d.id,x:d.x,y:d.y,z:d.z,T,D,tex,M,n,neu:true,wach:0,g:new THREE.Group(),lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9],weg:0,grid:new Map(),muss:0};
  T.forEach((t,i)=>{t.i=i;for(let k=0;k<3;k++){o.lo[k]=Math.min(o.lo[k],t.a[k]);o.hi[k]=Math.max(o.hi[k],t.e[k])}if(!t.leicht)o.muss++;for(let x=Math.floor(t.a[0]/ABZ);x<=Math.floor(t.e[0]/ABZ);x++)for(let y=Math.floor(t.a[1]/ABZ);y<=Math.floor(t.e[1]/ABZ);y++)for(let z=Math.floor(t.a[2]/ABZ);z<=Math.floor(t.e[2]/ABZ);z++){const k=(x+64)*65536+(y+64)*256+z+64;let l=o.grid.get(k);if(!l)o.grid.set(k,l=[]);l.push(i)}});
  if(!d.schau){abNachbarn(o);abHalt(o);abLasten(o)}const r=d.reserve||2.3;for(const t of T){t.kraft=Math.max(t.last*r,t.g*7+1.5)*t.kf;t.hart=t.halt}
  const R2=Math.hypot(o.hi[0]-o.lo[0],o.hi[1]-o.lo[1],o.hi[2]-o.lo[2])/2,mitte=new THREE.Vector3((o.lo[0]+o.hi[0])/2,(o.lo[1]+o.hi[1])/2,(o.lo[2]+o.hi[2])/2);o.r0=R2;for(const g of [G,L])g.boundingSphere=new THREE.Sphere(mitte.clone(),R2);o.G=G;o.L=L;
  o.m=new THREE.Mesh(G,M.m);o.m.customDepthMaterial=M.d;o.m.castShadow=o.m.receiveShadow=true;o.li=new THREE.LineSegments(L,M.l);o.g.add(o.m,o.li);o.g.position.set(d.x,d.y,d.z);o.g.updateMatrixWorld(true);o.g.traverse(q=>{q.matrixAutoUpdate=false});for(let i=0;i<n;i++)abSetz(o,i);
  o.ms=performance.now()-t0;return o}
/* Wer liegt auf wem, wer lehnt an wem? art 1: der andere liegt auf mir, 0: daneben, -1: der andere ist unter mir */
function abNachbarn(o){const T=o.T,f=.1;for(const t of T){const da=new Set([t.i]);t.nb.length=0;for(let x=Math.floor((t.a[0]-f)/ABZ);x<=Math.floor((t.e[0]+f)/ABZ);x++)for(let y=Math.floor((t.a[1]-f)/ABZ);y<=Math.floor((t.e[1]+f)/ABZ);y++)for(let z=Math.floor((t.a[2]-f)/ABZ);z<=Math.floor((t.e[2]+f)/ABZ);z++)for(const j of o.grid.get((x+64)*65536+(y+64)*256+z+64)||[]){if(da.has(j))continue;da.add(j);const u=T[j],ox=Math.min(t.e[0],u.e[0])-Math.max(t.a[0],u.a[0]),oy=Math.min(t.e[1],u.e[1])-Math.max(t.a[1],u.a[1]),oz=Math.min(t.e[2],u.e[2])-Math.max(t.a[2],u.a[2]);if(ox<-f||oy<-f||oz<-f)continue;
      const klein=(ox<.02)+(oy<.02)+(oz<.02);if(klein>1)continue;const dy=u.c[1]-t.c[1],s=(u.h[1]+t.h[1])*.55;let art=0,fl;if(Math.abs(dy)>s&&ox>.02&&oz>.02){art=dy>0?1:-1;fl=ox*oz}else fl=Math.max(.05,oy)*Math.max(ox,oz,.05);if(fl<.012)continue;t.nb.push([j,art,fl])}}}
function abHalt(o){const T=o.T,q=[];for(const t of T){t.halt=t.st===0&&t.grund?1:0;t.drin=false;if(t.halt)q.push(t.i)}for(let a=0;a<q.length;a++){const t=T[q[a]];t.drin=false;if(q.length>60000)break;for(const [j,art] of t.nb){const u=T[j];if(u.st||t.leicht&&!u.leicht)continue;const w=art===1?t.halt*.997:art===0?t.halt-u.q:t.halt-u.q-.25;if(w>u.halt+1e-4){u.halt=w;if(!u.drin){u.drin=true;q.push(j)}}}}}
function abLasten(o){const T=o.T,l=[];for(const t of T){t.last=0;if(t.st===0&&t.halt>0){t.last=t.g;l.push(t)}}l.sort((a,b)=>a.halt-b.halt);for(const t of l){if(t.grund)continue;let s=0;for(const [j,art,fl] of t.nb){const u=T[j];if(u.st||u.leicht||u.halt<=t.halt)continue;s+=fl*(art===-1?7:art===0?1:.6)}if(!s)continue;for(const [j,art,fl] of t.nb){const u=T[j];if(u.st||u.leicht||u.halt<=t.halt)continue;u.last+=t.last*fl*(art===-1?7:art===0?1:.6)/s}}}
/* Ein Teil in die Textur schreiben */
function abSetz(o,i){const t=o.T[i],p=((i>>5)*64+(i%32)*2)*4,D=o.D;if(t.st===0){D[p]=t.c[0];D[p+1]=t.c[1];D[p+2]=t.c[2];D[p+3]=1;D[p+4]=D[p+5]=D[p+6]=0;D[p+7]=1}else if(t.st===1){const k=t.k;abV1.copy(t.off).applyQuaternion(k.q).add(k.p);D[p]=abV1.x-o.x;D[p+1]=abV1.y-o.y;D[p+2]=abV1.z-o.z;D[p+3]=1;D[p+4]=k.q.x;D[p+5]=k.q.y;D[p+6]=k.q.z;D[p+7]=k.q.w}else D[p+3]=0;o.neu=true}

/* ---- Statik ---- */
function abStatik(o,dt){const T=o.T;abHalt(o);const F=[];for(const t of T)if(t.st===0&&t.halt<.1)F.push(t);
  if(F.length)abStuecke(o,F,k=>{k.v.set((Math.random()-.5)*.4,0,(Math.random()-.5)*.4);k.w.set((Math.random()-.5)*.25,0,(Math.random()-.5)*.25)});
  if(abKippen(o))return true;abLasten(o);let laut=0;for(const t of T){if(t.st||t.leicht)continue;const q=t.last/t.kraft;if(q>1){t.knack=(t.knack||0)+dt*(q-1)*2.4;if(Math.random()<.25){laut=1;abStaub(o,t,.8)}if(t.knack>.22+.3*hash(t.i,5.5)){abBrich(o,t.i);laut=2}}else if(t.knack)t.knack=Math.max(0,t.knack-dt)}
  if(laut)abGeraeusch(o.x,o.z,laut*3,true);return laut>0||F.length>0}
/* Liegt der Schwerpunkt über einem Schnitt noch über den Stützen? */
function abKippen(o){for(const y of o.d.schnitte||[]){let m=0,sx=0,sz=0,sy=0,n=0;for(const t of o.T)if(t.st===0&&t.c[1]>y){m+=t.g;sx+=t.c[0]*t.g;sz+=t.c[2]*t.g;sy+=t.c[1]*t.g;n++}if(n<6)continue;sx/=m;sz/=m;let f=0,cx=0,cz=0;const P=[];
    for(const t of o.T){if(t.st||t.c[1]>y||t.leicht)continue;for(const [j,art,fl] of t.nb){const u=o.T[j];if(art!==1||u.st||u.c[1]<=y||u.leicht)continue;f+=fl;cx+=t.c[0]*fl;cz+=t.c[2]*fl;P.push(t)}}if(!f)continue;cx/=f;cz/=f;let dx=sx-cx,dz2=sz-cz;const l=Math.hypot(dx,dz2);if(l<.15)continue;dx/=l;dz2/=l;let e=0;for(const t of P)e=Math.max(e,(t.c[0]-cx)*dx+(t.c[2]-cz)*dz2+(t.h[0]*Math.abs(dx)+t.h[2]*Math.abs(dz2))*.45);
    if(l>e){const l2=o.T.filter(t=>t.st===0&&t.c[1]>y);const k=abKoerper(o,l2);k.hg={x:o.x+cx+dx*e,y:o.y+y,z:o.z+cz+dz2*e,dx,dz:dz2,w:.05,a:0,bis:o.d.kippBis||.75};k.gross=true;abGeraeusch(o.x,o.z,9);o.kippt=1;if(o.d.kippt)o.d.kippt(o,k);for(let i=0;i<(isTouch?8:18);i++){const a=i*2.4;wolke(o.x+cx+Math.cos(a)*2,o.y+y+.6,o.z+cz+Math.sin(a)*2,3,Math.cos(a)*4,1,Math.sin(a)*4,3)}return true}}return false}

/* ---- Körper ---- */
/* Zusammenhängende Teile aus der Liste werden je ein Körper */
function abStuecke(o,F,f,von){const da=new Set(F.map(t=>t.i)),fertig=[];while(da.size){const s=da.values().next().value;da.delete(s);const l=[o.T[s]];for(let a=0;a<l.length;a++)for(const [j] of l[a].nb)if(da.has(j)){da.delete(j);l.push(o.T[j])}fertig.push(l)}fertig.sort((a,b)=>b.length-a.length);
  for(const l of fertig){if(l.length===1&&(l[0].leicht||abK.length>=ABK_MAX)){const t=l[0];if(t.st===0)t.st=1;const p=abOrt(o,t,abV4);abBroesel(o,t,p.x,p.y,p.z,von?von.v:null);continue}const k=abKoerper(o,l,von);if(f)f(k)}}
const abOrt=(o,t,v)=>t.k&&t.st===1?v.copy(t.off).applyQuaternion(t.k.q).add(t.k.p):v.set(o.x+t.c[0],o.y+t.c[1],o.z+t.c[2]);
/* von: der Körper, aus dem es herausbricht */
function abKoerper(o,l,von=null){let m=0;const s=new THREE.Vector3();for(const t of l){m+=t.g;s.addScaledVector(von?t.off:abV1.set(o.x+t.c[0],o.y+t.c[1],o.z+t.c[2]),t.g)}s.divideScalar(m);const k={o,t:l,m,p:new THREE.Vector3(),q:new THREE.Quaternion(),v:new THREE.Vector3(),w:new THREE.Vector3(),alt:0,ruh:0,s:[],nr:++abZeitN,hg:null,gross:false};
  if(von){k.q.copy(von.q);abV2.copy(s).applyQuaternion(von.q);k.p.copy(von.p).add(abV2);k.w.copy(von.w);k.v.copy(von.v).add(abV3.copy(von.w).cross(abV2));k.gross=von.gross}else k.p.copy(s);
  const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const t of l){if(von)t.off=t.off.clone().sub(s);else t.off=new THREE.Vector3(o.x+t.c[0]-s.x,o.y+t.c[1]-s.y,o.z+t.c[2]-s.z);t.k=k;if(t.st===0){t.st=1;o.weg++}for(let i=0;i<3;i++){const c=t.off.getComponent(i);lo[i]=Math.min(lo[i],c-t.h[i]);hi[i]=Math.max(hi[i],c+t.h[i])}}
  /* Prüfpunkte: die äußersten Ecken in 26 Richtungen, bei kleinen Körpern alle */
  const ecken2=[];for(const t of l)for(let e=0;e<8;e++)ecken2.push([t.off.x+(e&1?1:-1)*t.h[0],t.off.y+(e&2?1:-1)*t.h[1],t.off.z+(e&4?1:-1)*t.h[2],t]);if(l.length<4)k.s=ecken2;else{const S=new Set();for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){if(!a&&!b&&!c)continue;let best=null,bd=-1e9;for(const e of ecken2){const d=e[0]*a+e[1]*b+e[2]*c+hash(e[0],e[2])*.2;if(d>bd){bd=d;best=e}}S.add(best)}k.s=[...S];/* lange Körper treffen auch mit dem Rumpf */if(l.length>24){const n=Math.min(isTouch?10:20,l.length/5|0);for(let i=0;i<n;i++){const t=l[(i+.5)*l.length/n|0];k.s.push([t.off.x,t.off.y,t.off.z,t])}}}
  const a=hi[0]-lo[0],b=hi[1]-lo[1],c=hi[2]-lo[2];k.gr=Math.max(a,b,c);k.I=Math.max(m*.05,m*(a*a+b*b+c*c-Math.min(a,b,c)**2)/12);abK.push(k);o.wach=3;return k}
function abKWeg(k){const i=abK.indexOf(k);if(i>=0)abK.splice(i,1)}
/* Aus einem Körper brechen Teile raus, der Rest zerfällt in Zusammenhängendes */
function abRest(k,raus){const o=k.o;k.t=k.t.filter(t=>!raus.has(t));abKWeg(k);if(!k.t.length)return;for(const t of k.t)o.T[t.i].k=k;abStuecke(o,k.t,q=>{q.alt=k.alt;q.ruh=0},k)}
function abGrund(x,z){return Math.max(inMap(x,z)?rhAt(x,z):0,schuttOben(x,z))}
/* Steht an dieser Stelle noch was? Liefert [Gebäude, Teil] */
function abWo(x,y,z,r=0,ohne){for(const o of abL){const a=x-o.x,b=y-o.y,c=z-o.z;if(a<o.lo[0]-r||a>o.hi[0]+r||b<o.lo[1]-r||b>o.hi[1]+r||c<o.lo[2]-r||c>o.hi[2]+r)continue;for(const i of o.grid.get(abKey(a,b,c))||[]){const t=o.T[i];if(t.st||t===ohne)continue;if(a>t.a[0]-r&&a<t.e[0]+r&&b>t.a[1]-r&&b<t.e[1]+r&&c>t.a[2]-r&&c<t.e[2]+r)return[o,t]}}return null}
const abR=new THREE.Vector3(),abP=new THREE.Vector3(),abVP=new THREE.Vector3(),abAch=new THREE.Vector3();
function abStoss(k,rx,ry,rz,nx,ny,nz,e,mu){/* Kraftstoß am Punkt r mit Normale n */abR.set(rx,ry,rz);abVP.copy(k.w).cross(abR).add(k.v);const vn=abVP.x*nx+abVP.y*ny+abVP.z*nz;if(vn>=0)return 0;const cx=ry*nz-rz*ny,cy=rz*nx-rx*nz,cz=rx*ny-ry*nx,j=-(1+e)*vn/(1/k.m+(cx*cx+cy*cy+cz*cz)/k.I);k.v.x+=j/k.m*nx;k.v.y+=j/k.m*ny;k.v.z+=j/k.m*nz;k.w.x+=j/k.I*cx;k.w.y+=j/k.I*cy;k.w.z+=j/k.I*cz;
  let tx=abVP.x-vn*nx,ty=abVP.y-vn*ny,tz=abVP.z-vn*nz;const l=Math.hypot(tx,ty,tz);if(l>.02){tx/=l;ty/=l;tz/=l;const ax=ry*tz-rz*ty,ay=rz*tx-rx*tz,az=rx*ty-ry*tx,f=Math.min(mu*j,l/(1/k.m+(ax*ax+ay*ay+az*az)/k.I));k.v.x-=f/k.m*tx;k.v.y-=f/k.m*ty;k.v.z-=f/k.m*tz;k.w.x-=f/k.I*ax;k.w.y-=f/k.I*ay;k.w.z-=f/k.I*az}return-vn}
function abDrehen(k,wx,wy,wz,dt){const l=Math.hypot(wx,wy,wz);if(l<1e-5)return;abQ1.setFromAxisAngle(abAch.set(wx/l,wy/l,wz/l),l*dt);k.q.premultiply(abQ1).normalize()}
function abSchritt(k,dt){k.alt+=dt;const o=k.o;
  if(k.hg){/* kippt noch um die Kante */const h=k.hg;let rx=k.p.x-h.x,ry=k.p.y-h.y,rz=k.p.z-h.z;const arm=rx*h.dx+rz*h.dz,I=k.I+k.m*(rx*rx+ry*ry+rz*rz);h.w+=Math.max(.012,AB_G*k.m*arm/I)*dt;const da=h.w*dt;h.a+=da;abQ1.setFromAxisAngle(abAch.set(h.dz,0,-h.dx),da);abV1.set(rx,ry,rz).applyQuaternion(abQ1);k.p.set(h.x+abV1.x,h.y+abV1.y,h.z+abV1.z);k.q.premultiply(abQ1).normalize();
    if(Math.random()<dt*14)abStaubXYZ(h.x+(Math.random()-.5)*3,h.y+.4,h.z+(Math.random()-.5)*3,1.6);abLaut=Math.max(abLaut,.25);
    /* Steht unter der Kante nichts mehr, fällt es einfach */let an=h.y-abGrund(h.x,h.z)>1&&!abWo(h.x-h.dx*.6,h.y-.7,h.z-h.dz*.6,1.6);if(!an&&h.a>.2)for(const e of k.s){abR.set(e[0],e[1],e[2]).applyQuaternion(k.q);const w=abWo(k.p.x+abR.x,k.p.y+abR.y,k.p.z+abR.z);if(w&&w[0]!==o){an=true;break}}
    if(an||h.a>h.bis||abV1.y<k.gr*.2){k.w.set(h.dz*h.w,0,-h.dx*h.w);k.v.copy(k.w).cross(abV1);k.hg=null;/* lange Türme brechen dabei durch */if(o.d.knick&&k.t.length>20){const y0=k.t.reduce((a,t)=>a+t.c[1],0)/k.t.length+(Math.random()-.5)*4,ob=k.t.filter(t=>t.c[1]>y0),un=k.t.filter(t=>t.c[1]<=y0);if(ob.length&&un.length){abKWeg(k);for(const l of [ob,un]){for(const t of l)t.k=k;const q=abKoerper(o,l,k);q.w.multiplyScalar(l===ob?1.12:.9);q.gross=true}abGeraeusch(k.p.x,k.p.z,8)}}}return}
  k.v.y-=AB_G*dt;const sp=k.v.length();if(sp>38)k.v.multiplyScalar(38/sp);k.p.addScaledVector(k.v,dt);k.w.multiplyScalar(Math.exp(-.15*dt));if(k.w.length()>7)k.w.setLength(7);abDrehen(k,k.w.x,k.w.y,k.w.z,dt);
  /* Alle Berührungen sammeln. abV0/abW0: Tempo davor. Zerbricht etwas, geht es damit weiter, denn was gebrochen ist, bremst nicht mehr */
  let tief=0,hart=0,ber=0;abHits.length=0;abV0.copy(k.v);abW0.copy(k.w);for(const e of k.s){abR.set(e[0],e[1],e[2]).applyQuaternion(k.q);const rx=abR.x,ry=abR.y,rz=abR.z,x=k.p.x+rx,y=k.p.y+ry,z=k.p.z+rz,g=abGrund(x,z);
    if(y<g){ber++;const t=g-y,v0=-(abV0.y+abW0.z*rx-abW0.x*rz);if(t>tief)tief=t;abStoss(k,rx,ry,rz,0,1,0,.05,.6);if(v0>AB_BRUCH*.7)abHits.push([x,g,z,v0]);if(v0>hart)hart=v0;continue}
    /* stehende Teile darunter oder daneben */const w=abWo(x,y,z,-.03);if(!w)continue;ber++;const [q,u]=w,ox=q.x+u.c[0],oy=q.y+u.c[1],oz=q.z+u.c[2],oben=y>oy+u.h[1]*.2||u.h[1]<.3;let nx=0,ny=1,nz=0;if(!oben){nx=(x-ox)/u.h[0];nz=(z-oz)/u.h[2];ny=0;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l}
    const v=abStoss(k,rx,ry,rz,nx,ny,nz,.02,.4),sch=Math.min(k.m,60)*(v*v*.9+(oben?26*dt:0));if(v>1.2||oben){u.hp-=sch;if(u.hp<0&&u.st===0){abBrich(q,u.i,k.v.x*.3,k.v.y*.3,k.v.z*.3);q.wach=3}}if(v>AB_BRUCH*.7)abHits.push([x,y,z,v,q]);if(v>hart)hart=v}
  if(tief>0)k.p.y+=Math.min(tief*.7,.5);
  if(hart>AB_BRUCH){abAufprall(k,hart);return}
  if(ber&&k.v.length()<1&&k.w.length()<.6)k.ruh+=dt;else k.ruh=Math.max(0,k.ruh-dt*.5);
  if(k.ruh>.22||k.alt>14||k.p.y<-25){/* liegt: sackt von unten her in sich zusammen */const n=Math.min(k.t.length,Math.max(isTouch?3:6,Math.ceil(k.t.length*.16))),raus=new Set(k.t.map(t=>[abOrt(o,t,abV4).y,t]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(e=>e[1]));for(const t of raus){const p=abOrt(o,t,abV4);abBroesel(o,t,p.x,p.y,p.z,null)}if(n>12)abWalze(k.p.x,k.p.z,k.gr*.4,.5,o);if(n<k.t.length)abRest(k,raus);else abKWeg(k)}}
const abHits=[],abV0=new THREE.Vector3(),abW0=new THREE.Vector3();
/* Staubwalze: rollt rundherum am Boden nach außen */
let abWalzT=0;function abWalze(x,z,R,s,o){if(time<abWalzT)return;abWalzT=time+.16;const n=Math.round((isTouch?6:14)*Math.min(1.5,s)),w0=Math.random()*6;for(let i=0;i<n;i++){const a=w0+i/n*6.283,q=(5+Math.random()*7)*(.5+s*.6),c=Math.cos(a),e=Math.sin(a),px=x+c*R,pz=z+e*R;wolke(px,abGrund(px,pz)+1.2+Math.random()*1.5,pz,4.5+5*s*(.6+Math.random()*.7),c*q,.8+Math.random()*1.6*s,e*q,3.6+Math.random()*4.5*s,abStaubF(o),.8)}}
function abAufprall(k,v){const o=k.o,N0=k.t.length,R=1.2+v*.16,nah2=[];let hx=0,hy=0,hz=0,hv=0;for(const h of abHits){hx+=h[0]*h[3];hy+=h[1]*h[3];hz+=h[2]*h[3];hv+=h[3]}hx/=hv;hy/=hv;hz/=hv;
  for(const t of k.t){const p=abOrt(o,t,abV4),e=Math.max(t.h[0],t.h[1],t.h[2])*.5;let d=99;for(const h of abHits)d=Math.min(d,(Math.hypot(p.x-h[0],(p.y-h[1])*1.25,p.z-h[2])-e)*v/Math.max(1,h[3]));nah2.push([d,t])}nah2.sort((a,b)=>a[0]-b[0]);
  const max=Math.round((isTouch?5:9)+N0*.02*Math.min(v,9)),raus=new Set();for(const [d,t] of nah2){if(raus.size&&(d>R||raus.size>=max))break;raus.add(t)}
  /* Was getroffen wurde, bekommt es genauso ab */let sl=0;for(const h of abHits)if(h[4]&&sl<3){sl++;const g=Math.min(90,k.m);abSchlag(h[0],h[1],h[2],1.1+Math.min(2.6,Math.cbrt(g)*.55),g*h[3]*.55,abV0.x*.35,Math.min(0,abV0.y)*.4,abV0.z*.35)}
  let m=0;for(const t of raus){m+=t.g;const p=abOrt(o,t,abV4);abBroesel(o,t,p.x,p.y,p.z,abV0)}abGeraeusch(hx,hz,Math.min(12,m*.4+v*.4));const f=clamp(1-m/k.m*1.3-.03,.2,.95);k.v.copy(abV0).multiplyScalar(f);k.w.copy(abW0).multiplyScalar(.95);
  const s=clamp(m*v*.01,.1,2.6)*nah(hx,hz,70);shake=Math.max(shake,s);if(m>8)abWalze(hx,hz,Math.min(9,k.gr*.3),clamp(m*v/260,.35,1.6),o);else for(let i=0;i<(isTouch?1:2);i++){const a=Math.random()*6.283,q=2+v*.35;wolke(hx+Math.cos(a)*1.5,hy+.8,hz+Math.sin(a)*1.5,2.4+Math.min(5,m*.25+v*.12),Math.cos(a)*q,.7,Math.sin(a)*q,3.2+Math.random()*2,abStaubF(o),.5)}
  if(raus.size===N0){abKWeg(k);return}
  /* Große Stücke zerbersten in ein paar kleinere, jedes fällt für sich weiter */
  const nS=N0>34&&v>4.5&&abK.length<ABK_MAX*.7?Math.min(5,2+(N0/110|0)):1;if(nS<2)return abRest(k,raus);const l=k.t.filter(t=>!raus.has(t)),S=[];for(let i=0;i<nS;i++)S.push(l[Math.random()*l.length|0].off.clone());const G2=S.map(()=>[]);for(const t of l){let b=0,bd=1e9;S.forEach((c,i)=>{const d=c.distanceToSquared(t.off)*(1+.2*hash(t.i,i));if(d<bd){bd=d;b=i}});G2[b].push(t)}
  abKWeg(k);for(const g of G2)if(g.length)abStuecke(o,g,q=>{q.alt=k.alt;q.v.multiplyScalar(.9+Math.random()*.16);q.w.x+=(Math.random()-.5)*.35;q.w.z+=(Math.random()-.5)*.35},k)}
const abStaubF=o=>o.d.staub||0xb8afa2;
const abStaubXYZ=(x,y,z,g)=>puff(x,y,z,g,0xb0a89c,.4);
const abStaub=(o,t,g)=>puff(o.x+t.c[0]+(Math.random()-.5)*t.h[0],o.y+t.c[1]-t.h[1],o.z+t.c[2]+(Math.random()-.5)*t.h[2],g,abStaubF(o),-.4);

/* ---- Kaputtmachen ---- */
/* Ein stehendes Teil bricht raus */
function abBrich(o,i,vx=0,vy=0,vz=0,sofort=false){const t=o.T[i];if(t.st||o.bau)return;o.wach=3;o.t=Math.min(o.t||0,.06);if(!abAn)abAn=true;
  if(t.leicht||sofort||abK.length>=ABK_MAX){t.st=1;o.weg++;t.k=null;abBroesel(o,t,o.x+t.c[0],o.y+t.c[1],o.z+t.c[2],abV3.set(vx,vy,vz));return}
  const k=abKoerper(o,[t]);k.v.set(vx,vy,vz);k.w.set((Math.random()-.5)*1.5+vz*.3,(Math.random()-.5),(Math.random()-.5)*1.5-vx*.3)}
/* Aus einem Teil wird Schutt */
function abBroesel(o,t,x,y,z,v){if(t.st===2)return;t.st=2;t.k=null;t.off=null;abSetz(o,t.i);changed=true;const vx=v?v.x*.45:0,vy=v?v.y*.2:0,vz=v?v.z*.45:0;
  if(t.m==='glas'){abScherben(x,y,z,t,vx,vz);return}if(t.leicht){if(Math.random()<.6)puff(x,y,z,1,0xa89c8c,.2);if(!t.v||STOFF[t.m].sch<0)return}
  const typ=STOFF[t.m].sch,vol=t.v*(o.d.schutt||.35);t.schutt=true;if(!NET.gast)schuttAus(typ,x,y,z,vol,t.h,vx,vy,vz);const n=isTouch?1:3;for(let i=0;i<n;i++)clump(x+(Math.random()-.5)*t.h[0]*2,y+(Math.random()-.5)*t.h[1],z+(Math.random()-.5)*t.h[2]*2,vx+(Math.random()-.5)*4,1+Math.random()*3,vz+(Math.random()-.5)*4,0,.05+Math.random()*.08,typ===2?0:1,0,0);
  if(Math.random()<.5)puff(x,y,z,1.6+t.v,abStaubF(o),.3)}
let abGlasT=0;function abScherben(x,y,z,t,vx,vz){for(let i=0;i<(isTouch?2:5);i++)puff(x+(Math.random()-.5)*t.h[0]*2,y+(Math.random()-.5)*t.h[1]*2,z+(Math.random()-.5)*t.h[2]*2,.35,0xdff2fa,-1.5);if(time<abGlasT)return;abGlasT=time+.07;const l=nah(x,z,70);for(let i=0;i<3;i++)klang(2600+Math.random()*2600,1800+Math.random()*900,.09+Math.random()*.1,.1*l,{typ:'triangle'});rausch(6500,3800,.22,.22*l,{q:.5})}
/* s: wie schwer, knarz: nur Knacken */
function abGeraeusch(x,z,s,knarz){if(time<abTonT)return;abTonT=time+(knarz?.09:.055);const l=nah(x,z,150);if(l<=0)return;if(knarz){klang(90+Math.random()*160,50,.14,.2*l*Math.min(1,s*.2),{typ:'sawtooth'});rausch(1500,500,.09,.16*l);return}const q=clamp(s/9,.1,1);rausch(420+Math.random()*300,60,.35+q*.6,.55*q*l,{q:.4});klang(95-q*45+Math.random()*20,28,.35+q*.5,.6*q*l,{typ:'triangle'});abLaut=Math.max(abLaut,q)}
/* Schlag: alles im Umkreis r bekommt Schaden. Liefert, wie viele Teile getroffen und gebrochen sind. fak: je Stoff ein Faktor */
function abSchlag(x,y,z,r,kraft,dx=0,dy=0,dz=0,fak=null,max=99){if(NET.gast){netzSag({t:'abh',d:[x,y,z,r,kraft,dx,dy,dz].map(auf3)});return{n:0,weg:0}}let n=0,weg=0,st=null;for(const o of abL){if(o.bau||x<o.x+o.lo[0]-r||x>o.x+o.hi[0]+r||y<o.y+o.lo[1]-r||y>o.y+o.hi[1]+r||z<o.z+o.lo[2]-r||z>o.z+o.hi[2]+r)continue;const l=[];for(const t of o.T){if(t.st)continue;const a=Math.max(0,Math.abs(x-o.x-t.c[0])-t.h[0]),b=Math.max(0,Math.abs(y-o.y-t.c[1])-t.h[1]),c=Math.max(0,Math.abs(z-o.z-t.c[2])-t.h[2]),d=Math.hypot(a,b,c);if(d<r)l.push([d,t])}l.sort((a,b)=>a[0]-b[0]);
    for(const [d,t] of l){const q=kraft*(1-d/r*.75)*(fak?fak[t.m]??1:1);t.hp-=q;n++;st=st||t.m;if(t.hp<=0&&weg<max){weg++;const e=(.6+Math.random()*.6);abBrich(o,t.i,dx*e,dy*e+(dx||dz?.6:0),dz*e)}else if(q>4&&Math.random()<.4)abStaub(o,t,.7)}if(l.length)o.wach=3}
  return{n,weg,stoff:st}}
/* Explosion: fliegt nach außen, der Rest rechnet sich von allein */
function abKnall(x,y,z,R=3.4,kraft=420){if(NET.gast)return 0;let n=0;for(const o of abL){if(o.bau||x<o.x+o.lo[0]-R||x>o.x+o.hi[0]+R||y>o.y+o.hi[1]+R||z<o.z+o.lo[2]-R||z>o.z+o.hi[2]+R)continue;for(const t of o.T){if(t.st)continue;const a=o.x+t.c[0]-x,b=o.y+t.c[1]-y,c=o.z+t.c[2]-z,d=Math.hypot(Math.max(0,Math.abs(a)-t.h[0]),Math.max(0,Math.abs(b)-t.h[1]),Math.max(0,Math.abs(c)-t.h[2]));if(d>(t.m==='glas'?R*3:R))continue;t.hp-=t.m==='glas'?99:kraft*(1-d/R*.7);if(t.hp<=0){n++;const l=Math.hypot(a,b,c)||1,w=9*(1-d/(R*3));abBrich(o,t.i,a/l*w,2+Math.abs(b)/l*w*.6,c/l*w,!t.leicht&&(t.grund&&t.h[1]<.8||Math.random()<.45))}}o.wach=3}
  if(n)for(let i=0;i<(isTouch?10:26);i++){const a=i*2.4,q=4+Math.random()*9;wolke(x+Math.cos(a)*R*.5,y+.5+Math.random()*2,z+Math.sin(a)*R*.5,3+Math.random()*3,Math.cos(a)*q,1+Math.random()*2,Math.sin(a)*q,2.6+Math.random()*2.2,i%3?0xb8afa2:0x6a625a,.62)}return n}
/* Strahl gegen alles, was steht. Liefert {o,t,d,x,y,z,n} */
function abStrahl(ro,rd,max=90){let best=null,bd=max;const slab=(lo,hi,ox,oy,oz)=>{let a=0,b=bd,ax=0;for(let i=0;i<3;i++){const p=[ox,oy,oz][i],q=[rd.x,rd.y,rd.z][i];if(Math.abs(q)<1e-7){if(p<lo[i]||p>hi[i])return null;continue}let u=(lo[i]-p)/q,w=(hi[i]-p)/q,s=-1;if(u>w){[u,w]=[w,u];s=1}if(u>a){a=u;ax=(i+1)*s}if(w<b)b=w;if(a>b)return null}return[a,ax]};
  for(const o of abL){const x=ro.x-o.x,y=ro.y-o.y,z=ro.z-o.z;if(!slab(o.lo,o.hi,x,y,z))continue;for(const t of o.T){if(t.st)continue;const s=slab(t.a,t.e,x,y,z);if(s&&s[0]<bd&&s[0]>0){bd=s[0];const n=[0,0,0];if(s[1])n[Math.abs(s[1])-1]=Math.sign(s[1]);best={o,t,n}}}}if(best){best.d=bd;best.x=ro.x+rd.x*bd;best.y=ro.y+rd.y*bd;best.z=ro.z+rd.z*bd}return best}
const abAnteil=o=>{let n=0;for(const t of o.T)if(!t.leicht&&t.st)n++;return n};
const abProz=o=>{if(!o)return 1;let n=0;for(const t of o.T)if(!t.leicht)n++;return n?abAnteil(o)/n:1}; // 0 bis 1
const abVon=id=>abL.find(o=>o.id===id);

/* ---- Maschinen gegen stehende Teile: rammen macht Schaden, sonst ist die Wand eine Wand ---- */
const AB_RAMM=[1,1.9,.02,1.1,1.2,.8,1.1];let abRammT=0;
function abWaende(dt){if(!abL.length)return;const dran=(v,st,g,mass,ramm,hoch)=>{const [fx,fz]=fwd(v.yaw),k=kasten(v,st,g),R=k.l+k.b;for(const o of abL){if(k.x<o.x+o.lo[0]-R||k.x>o.x+o.hi[0]+R||k.z<o.z+o.lo[2]-R||k.z>o.z+o.hi[2]+R||v.y>o.y+o.hi[1])continue;const y0=v.y-o.y+.45,y1=v.y-o.y+hoch;
      for(const t of o.T){if(t.st||t.a[1]>y1||t.e[1]<y0)continue;const w={x:o.x+t.c[0],z:o.z+t.c[2],fx:1,fz:0,l:t.h[0]*(t.rund?.7:1),b:t.h[2]*(t.rund?.7:1)};if(Math.abs(w.x-k.x)>R+w.l||Math.abs(w.z-k.z)>R+w.b)continue;const s=kastenStoss(k,w);if(!s)continue;const [d,nx,nz]=s,vn=-(((v.v||0)*fx+(v.kx||0))*nx+((v.v||0)*fz+(v.kz||0))*nz);
        if(o.bau&&t.leicht)continue;if(t.leicht&&mass>2){if(NET.gast){anRamme(o,t,99,fx*(v.v||0)*.7,fz*(v.v||0)*.7);continue}abBrich(o,t.i,fx*(v.v||0)*.7,1,fz*(v.v||0)*.7);continue}
        if(vn>.6&&mass>2&&!o.bau){const q=mass*vn*vn*.55*ramm;if(NET.gast)anRamme(o,t,q,fx*v.v*.6,fz*v.v*.6);else{t.hp-=q;o.wach=3}if(v===V[cur]||v===smIch){crunch=Math.max(crunch,.5);shake=Math.max(shake,Math.min(1.2,vn*.25))}if(time>abRammT){abRammT=time+.16;kracht((k.x+w.x)/2,(k.z+w.z)/2,v.y,vn,false);for(let i=0;i<4;i++)abStaub(o,t,1.1)}if(t.hp<=0){abBrich(o,t.i,fx*v.v*.6,.8,fz*v.v*.6);v.v*=.72;continue}}
        v.x+=nx*d;v.z+=nz*d;k.x+=nx*d;k.z+=nz*d;if(vn>0)v.v*=Math.exp(-dt*18)}}};
  for(let i=0;i<V.length;i++){const v=V[i];if(!netzMein(v)||v.air&&v.y>rhAt(v.x,v.z)+4)continue;dran(v,STOSS[i],v.g||1,STOSS[i][3]*(v.g||1)**2,AB_RAMM[i],2.6*(v.g||1))}
  for(const m of SM)if(m.da&&!m.fest&&smMein(m))dran(m,m.stoss,m.g||1,m.stoss[3],m.ramm??1,m.hoehe||2.6);
  if(fuss.an&&!fuss.auf)dran(fuss,[.3,.3,.3,.1],1,.1,0,1.7)}
/* Der normale Bagger haut mit dem Löffel: je schneller er schwingt, desto mehr bricht. Schwächer als die Abrissmaschinen */
/* Der Arm geht nicht durch Wände: Steckt der Löffel neu in einem Teil, geht das Gelenk zurück, das schuld ist. Ankommen mit Schwung schlägt zu, danach drückt er, bis die Wand nachgibt */
const abHP=[[1.35,.25],[.2,.75],[-.05,0]],abHV=new THREE.Vector3(),abHieb={an:false,t:0,x:0,y:0,z:0,vx:0,vy:0,vz:0};let abGut=null;
const abDrin=(e=.12)=>{for(const p of abHP){bk.localToWorld(abHV.set(p[0],p[1],0));const w=abWo(abHV.x,abHV.y,abHV.z,e*ex.g);if(w&&!w[1].leicht)return w}return null};
const abArmS=(q,sl,ar)=>{if(sl)ex.slew=q[0];if(ar){ex.r=q[1];ex.y2=q[2];ex.phi=q[3];ex.a1=q[4];ex.a2=q[5];ex.a3=q[6]}up.rotation.y=ex.slew;bm.rotation.z=ex.a1;stick.rotation.z=ex.a2;bucket.rotation.z=ex.a3;ex.root.updateMatrixWorld(true)};
function abBaggerarm(dt){abHieb.an=false;if(cur!==0||fuss.an||!netzMein(ex)||!abL.length){abGut=null;return}
  const neu=[ex.slew,ex.r,ex.y2,ex.phi,ex.a1,ex.a2,ex.a3];if(!abGut||!abDrin()){abGut=neu;abHieb.t=0;return}
  const kx=abHV.x,ky=abHV.y,kz=abHV.z;bk.localToWorld(abLB.set(1,.3,0));const X=abLB.x,Y=abLB.y,Z=abLB.z;abArmS(abGut,1,1);if(abDrin(-.12)){abArmS(neu,1,1);abGut=neu;return} // steckte schon drin (Haus kam zum Bagger): laufen lassen
  bk.localToWorld(abLB.set(1,.3,0));const d=Math.max(dt,.004);Object.assign(abHieb,{an:true,x:kx,y:ky,z:kz,vx:(X-abLB.x)/d,vy:(Y-abLB.y)/d,vz:(Z-abLB.z)/d});abHieb.t+=dt;
  abArmS(neu,1,1);abArmS(abGut,1,0);let sl=true,ar=false;if(abDrin()){abArmS(neu,1,1);abArmS(abGut,0,1);sl=false;ar=true;if(abDrin()){abArmS(abGut,1,1);sl=true}}
  if(sl)ex.sv*=-.1;if(ar){ex.vr=ex.vy2=ex.vp=0;ex.j1=ex.j2=ex.j3=0}abGut=[ex.slew,ex.r,ex.y2,ex.phi,ex.a1,ex.a2,ex.a3]}
let abLT=0;const abLA=new THREE.Vector3(),abLB=new THREE.Vector3();
function abLoeffel(dt){if(cur!==0||fuss.an||!netzMein(ex)){abLA.set(0,-99,0);return}bk.localToWorld(abLB.set(1,.3,0));const alt=abLA.y>-90,H=abHieb;let abD=false,vx=(abLB.x-abLA.x)/dt,vy=(abLB.y-abLA.y)/dt,vz=(abLB.z-abLA.z)/dt,v=Math.hypot(vx,vy,vz);abLA.copy(abLB);abLT-=dt;
  if(H.an){abLB.set(H.x,H.y,H.z);const w=Math.hypot(H.vx,H.vy,H.vz),druck=H.t>.3?Math.min(4.5,2+H.t*.7):0;if(w>40)return;if(druck>w)abD=true;if(w>v||druck>v){const q=Math.max(w,druck)/(w||1);vx=H.vx*q;vy=H.vy*q;vz=H.vz*q;v=w*q}}
  if(!alt||v<.9||v>40||abLT>0)return;const w=abWo(abLB.x,abLB.y,abLB.z,.35*ex.g);if(!w)return;abLT=abD?.3:.13;const g=ex.g,q=Math.min(1.4,5/v);
  const e=abSchlag(abLB.x,abLB.y,abLB.z,.95*g,Math.min(95,v*26)*g*g,vx*q*.5,vy*q*.4,vz*q*.5,abD?{stahl:.3,beton:.14}:{stahl:.5,beton:.35});if(e.n||NET.gast){shake=Math.max(shake,Math.min(.6,v*.08));crunch=Math.max(crunch,.45);abGeraeusch(abLB.x,abLB.z,Math.min(7,v));for(let i=0;i<2;i++)abStaub(w[0],w[1],.9)}}
/* Fällt gerade was auf eine Maschine? Es scheppert, mehr nicht */
let abAuaT=0;function abTreffer(){if(time<abAuaT)return;const v=fuss.an&&!fuss.auf?fuss:smIch||V[cur];for(const k of abK){if(k.hg||k.v.y>-4)continue;const d=Math.hypot(k.p.x-v.x,k.p.z-v.z);if(d<k.gr*.5+1.5&&k.p.y-k.gr*.5<v.y+3.4&&k.p.y>v.y){abAuaT=time+2.5;shake=Math.max(shake,1.6);kracht(v.x,v.z,v.y,7,true);v.kx=(v.kx||0)+(v.x-k.p.x)/(d||1)*3;v.kz=(v.kz||0)+(v.z-k.p.z)/(d||1)*3;if(v===fuss){fuss.vy=5;fuss.luft=.01;toast('Autsch! Helm auf und Abstand halten',2.4)}else toast('Das hat gescheppert! Halt mehr Abstand',2.4);return}}}

/* ---- Speichern: ein Bit je Teil, als Hexzahlen ---- */
let abAn=false;
const abBits=o=>{let s='';for(let i=0;i<o.n;i+=4){let v=0;for(let k=0;k<4;k++)if(o.T[i+k]&&o.T[i+k].st)v|=1<<k;s+=v.toString(16)}return s};
function abMerken(){if(abW!==W||NET.gast)return;for(const o of abL){if(o.bau||!o.weg&&!W.abr?.[o.id])continue;if(!W.abr||typeof W.abr!=='object')W.abr={};W.abr[o.id]=abBits(o)}}
function abLesen(o,s){let n=0;for(let i=0;i<o.n;i++){const t=o.T[i],w=typeof s==='string'&&s.length>=o.n>>2&&parseInt(s[i>>2],16)>>(i%4)&1;if(w&&t.st!==2){t.st=2;t.k=null;n++;abSetz(o,i)}else if(!w&&t.st===2){t.st=0;t.hp=t.hp0;t.knack=0;abSetz(o,i)}}o.weg=o.T.reduce((a,t)=>a+(t.st?1:0),0);if(o.weg)o.wach=2;return n}
/* Alles Fliegende sofort zu Schutt machen: vor dem Speichern und beim Weltwechsel */
function abLanden(){for(const k of abK.splice(0))for(const t of k.t)if(t.st===1){const p=abOrt(k.o,t,abV4);abBroesel(k.o,t,p.x,Math.min(p.y,abGrund(p.x,p.z)+1),p.z,null)}}
function abAufraeumen(){for(const o of abL){scene.remove(o.g);o.G.dispose();o.L.dispose();o.tex.dispose();for(const k in o.M)o.M[k].dispose?.()}abL.length=0;abK.length=0;wolkL.length=0}
/* Läuft in dress(). Was in ALTBAU für diese Welt steht, wird hingestellt */
const ALTBAU=[];
function abDress(){abAufraeumen();abW=W;abAn=false;for(const d of ALTBAU){if(d.map!==map||d.ruine&&!rnStell(d))continue;const o=abNeu(d);abL.push(o);scene.add(o.g);o.nr=ALTBAU.indexOf(d);abLesen(o,W.abr?.[d.id]);o.g.visible=true}bpDress();schuttDress()}
/* Sandbox: Altbau wieder hinstellen */
function abHeil(o){for(const t of o.T){if(t.k)abKWeg(t.k);t.st=0;t.k=null;t.hp=t.hp0;t.knack=0;abSetz(o,t.i)}o.weg=0;o.wach=0;if(W.abr)delete W.abr[o.id];changed=true}

/* ---- Takt ---- */
function abTakt(dt){if(abW!==W||BAT.an)return;wolken(dt);schutt(dt);if(!abL.length)return;
  abLaut=Math.max(0,abLaut-dt*1.4);if(abLaut>0)crunch=Math.max(crunch,Math.min(.6,abLaut*.6*nah(look.x,look.z,99)));
  const v=fuss.an?fuss:V[cur];abAuge.value.copy(cam.position);let nahB=false;for(const o of abL)if(o.wach>0||o.weg<o.n&&Math.abs(v.x-o.x)<o.r0+30&&Math.abs(v.z-o.z)<o.r0+30)nahB=true;
  abWaende(dt);abLoeffel(dt);
  for(const o of abL){if(o.wach>0&&!NET.gast&&!o.bau){o.wach-=dt;o.t=(o.t||0)-dt;if(o.t<=0){o.t=.12;if(abStatik(o,.12))o.wach=Math.max(o.wach,1.5)}}}
  if(NET.gast&&abK.length){anFlug(dt);abTreffer()}else if(abK.length){const n=dt>.02?2:1;for(let q=0;q<n;q++)for(const k of abK.slice())if(abK.includes(k))abSchritt(k,dt/n);for(const k of abK)for(const t of k.t)abSetz(k.o,t.i);abTreffer()}
  for(const o of abL)abBild(o);
  /* Durchblick: Steht ein Haus zwischen Kamera und Maschine? */const f=smIch&&smIch.blick||smIch||v,z=!cab&&playing&&nahB?(smIch?3.4:fuss.an?1.6:3):0;abS.value.set(f.x,(f.y||0)+1.4,f.z,damp(abS.value.w,z,6,dt));if(abS.value.w<.05)abS.value.w=0}
const abS0=new THREE.Vector4();function abBild(o){o.M.S.value=smIch===bauKr&&bauKr.r.d.p.o===o?abS0:abS.value; // was am eigenen Baukran hängt, wird nicht ausgeblendet
  if(o.neu){o.neu=false;o.tex.needsUpdate=true}const w=abK.some(k=>k.o===o),r=o.r0*(w?2.4:1),d=Math.hypot(cam.position.x-o.x,cam.position.z-o.z)-o.r0;o.li.visible=d<(isTouch?70:130);o.G.setDrawRange(0,d<(isTouch?26:55)||w?Infinity:o.d.dicht&&!o.weg&&!o.bau?o.G.aus:o.G.grob);o.G.boundingSphere.radius=o.L.boundingSphere.radius=o.bau?r*1.6:r;o.g.visible=!o.aus&&(o.weg<o.n||w)}
