/* ---------- Bauprojekte: große Bauwerke in Schritten, freiwillig neben Zielen und Aufträgen ----------
   Was gebaut wird, steht in projekte.js (PROJ). Hier ist die Technik: Flächen messen, Boden markieren, Bauwerk wachsen lassen, See stauen, Kamerafahrt.
   Gespeichert: W.proj={Kürzel:{s:Schritt, b:Bauzeit in s, l:gelieferte Fuhren (fehlt bei alten Baustellen, die bauen allein fertig), bl:bezahlte Fuhren, v:gezählt, f:1 wenn fertig, tr:Nummer der eigenen Trasse, bz:so viele Schritte sind schon bezahlt, weg:1 wenn abgebrochen}}. s zählt erst die Schritte, dann Bauwerk, dann Stausee.
   Im Mehrspieler rechnet der Gastgeber, Gäste bekommen W.proj mit netzInfo() und schicken Wünsche als {t:'proj'}.
   Arten der Schritte: PJ_ART misst den Boden (tief, hoch, platt, fest, kies, teer), PJ_ZAHL zählt etwas (liefern und alles, was projekte.js dazuhängt) */
const PROJ=[];                  // {id,map,name,titel,giver,text,lohn,ruf,schild:[x,z],mitte:[x,y,z],r,zeit,kran:[x,z],schritte:[{art,t,tipp,z}],bau(r),stau}
const PJ_OK=95;                 // ab so viel Prozent gilt ein Schritt
const pjG=new THREE.Group();scene.add(pjG);
let pjL=[];                     // Projekte dieser Welt: {d, zonen, sperren, teile, geteil, pro, ...}
const pjSt=r=>{if(!W.proj||typeof W.proj!=='object')W.proj={};const s=W.proj[r.d.id];return s&&typeof s==='object'&&!s.weg?s:null};
const pjLies=o=>{const n={};if(o&&typeof o==='object')for(const d of PROJ){const s=o[d.id];if(s&&typeof s==='object'&&!s.weg&&Number.isFinite(s.s))n[d.id]={s:clamp(s.s|0,0,d.schritte.length+1),b:zahl(s.b),v:zahl(s.v),f:s.f?1:0,...(Number.isInteger(s.l)?{l:clamp(s.l,0,fuZahl(d))}:{})}}return n};
const pjFertig=id=>{const d=PROJ.find(q=>q.id===id),w=d&&weltOf(d.map);return !!(w&&w.proj&&w.proj[id]&&w.proj[id].f)};
const pjOffen=d=>!d.braucht||frei()||NET.gast||d.braucht.every(pjFertig);
const pjAktiv=()=>{let b=null,bd=1e9;const o=trOrt();for(const r of pjL){const s=pjSt(r);if(!s||s.f)continue;const d=Math.hypot(o.x-r.d.mitte[0],o.z-r.d.mitte[2]);if(d<bd){bd=d;b=r}}return b};

/* ---- Flächen: gedrehtes Rechteck [x, z, halbe Länge, halbe Breite, Richtung, Sollhöhe]. Die Sollhöhe darf eine Funktion von (längs, quer) sein ---- */
function pjZone(q){const [x,z,l,b,yaw=0,y=0]=q,c=Math.cos(yaw),s=Math.sin(yaw),R=Math.hypot(l,b),k=[],soll=[];
  for(let j=Math.ceil((z-R-Z0)/C);j<=(z+R-Z0)/C;j++)for(let i=Math.ceil((x-R+H)/C);i<=(x+R+H)/C;i++){const dx=-H+i*C-x,dz=Z0+j*C-z,u=dx*c-dz*s,v=dx*s+dz*c;if(Math.abs(u)>l||Math.abs(v)>b||i<3||j<3||i>N-4||j>N-4)continue;k.push(j*N+i);soll.push(typeof y==='function'?y(u,v):y)}
  return{x,z,l,b,yaw,c,s,y,k:Int32Array.from(k),soll:Float32Array.from(soll)}}
const pjUV=(q,x,z)=>{const dx=x-q.x,dz=z-q.z;return[dx*q.c-dz*q.s,dx*q.s+dz*q.c]};
const pjIn=(q,x,z,r=0)=>{const [u,v]=pjUV(q,x,z);return Math.abs(u)<=q.l+r&&Math.abs(v)<=q.b+r};
const pjYv=(q,x,z)=>typeof q.y==='function'?q.y(...pjUV(q,x,z)):q.y;
/* Sollhöhe für Raupe, Planierlöffel und Teermaschine, null außerhalb */
function projHoehe(x,z){for(const r of pjL){const s=pjSt(r);if(!s||s.f)continue;const q=r.zonen[s.s];if(q&&r.d.schritte[s.s].art!=='tief'&&pjIn(q,x,z,.6))return pjYv(q,x,z)}return null}
/* Hier stehen keine Bäume (wald.js), außer das Roden gehört zum Projekt */
const pjGerodet=(r,x,z)=>(r.d.rodet||[]).some(([a,b,q])=>Math.hypot(x-a,z-b)<q);
const projFrei=(x,z)=>pjL.some(r=>r.d.rodet&&pjSt(r)?.s>=r.d.schritte.length&&pjGerodet(r,x,z))||pjL.some(({d,zonen})=>!d.baeume&&zonen.some(q=>q&&pjIn(q,x,z,3))||Math.hypot(x-d.schild[0],z-d.schild[1])<7||d.kran&&Math.hypot(x-d.kran[0],z-d.kran[1])<5||(d.ohneBaum||[]).some(([a,b,q])=>Math.hypot(x-a,z-b)<q));

/* ---- Messen: je Feld 0 passt, 1 zu hoch, -1 zu tief, 2 noch zu tun ---- */
const PJ_ART={
  tief:(k,y)=>h[k]>y+.35?1:h[k]<y-2.4?-1:0,hoch:(k,y)=>h[k]>y+.36?1:h[k]<y-.26?-1:0,platt:(k,y)=>h[k]>y+.22?1:h[k]<y-.22?-1:0,
  fest:k=>comp[k]>=.9||road[k]?0:2,kies:k=>road[k]||gr[k]>.4&&loose[k]>.07?0:2,teer:k=>road[k]?0:2};
/* Schritte, die zählen, statt den Boden zu messen: liefert [Stand, Ziel] */
const PJ_ZAHL={liefern:(r,a,s)=>[s.v||0,a.menge],roden:(r,a,s)=>{const q=r.zonen[s.s];let da=0,weg=0;for(const t of wald)if(pjIn(q,t.x,t.z)){if(t.st===2&&t.stumpf||t.st===1)weg++;else if(t.st===0||t.st===3)da++}return da+weg?[weg,da+weg]:[1,1]}};
function pjMessen(r,s=pjSt(r)){const a=r.d.schritte[s.s];if(!a)return 0;if(PJ_ZAHL[a.art]){const z=r.zahl=PJ_ZAHL[a.art](r,a,s);return r.pro=clamp(z[0]/z[1]*100,0,100)}
  const q=r.zonen[s.s],f=PJ_ART[a.art];let ok=0,hi=0,lo=0;for(let i=0;i<q.k.length;i++){const w=f(q.k[i],q.soll[i]);if(!w)ok++;else if(w===1)hi++;else if(w===-1)lo++}r.hi=hi;r.lo=lo;return r.pro=q.k.length?ok/q.k.length*100:100}

/* ---- Markierung: ein Plättchen je Feld, unter Wasser schwimmt es oben ---- */
const PJ_MAX=5200,pjFG=new THREE.BufferGeometry(),pjFp=new Float32Array(PJ_MAX*12),pjFc=new Float32Array(PJ_MAX*16);
{const ix=new Uint32Array(PJ_MAX*6);for(let i=0;i<PJ_MAX*6;i++)ix[i]=[0,2,1,1,2,3][i%6]+(i/6|0)*4;pjFG.setIndex(new THREE.BufferAttribute(ix,1));
 for(const [n,a,w] of [['position',pjFp,3],['color',pjFc,4]])pjFG.setAttribute(n,new THREE.BufferAttribute(a,w).setUsage(THREE.DynamicDrawUsage));pjFG.setDrawRange(0,0)}
const pjFeld=new THREE.Mesh(pjFG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));pjFeld.frustumCulled=false;pjFeld.renderOrder=3;pjFeld.visible=false;scene.add(pjFeld);
const pjRand=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xffe27a,transparent:true,opacity:.9,depthWrite:false,fog:false}));pjRand.renderOrder=4;pjRand.frustumCulled=false;pjRand.visible=false;scene.add(pjRand);let pjRandK='';
const PJ_FARBE={0:[.25,.85,.3,.3],1:[1,.16,.08,.72],[-1]:[.12,.42,1,.72],2:[1,.72,.05,.6]};
function pjMalen(q,f){let n=0;const st=Math.max(1,Math.ceil(q.k.length/PJ_MAX)),d=.17*C/.4,y=b=>Math.max(rh(b),wd[b]>.02?h[b]+wd[b]:-99)+.07;
  for(let i=0;i<q.k.length&&n<PJ_MAX;i+=st){const k=q.k[i],w=f(k,q.soll[i]);if(w===null)continue;const x=-H+k%N*C,z=Z0+(k/N|0)*C,m=y(k),c=PJ_FARBE[w],gx=clamp((y(k+1)-y(k-1))/(2*C),-1.2,1.2)*d,gz=clamp((y(k+N)-y(k-N))/(2*C),-1.2,1.2)*d;
    pjFp.set([x-d,m-gx-gz,z-d,x+d,m+gx-gz,z-d,x-d,m-gx+gz,z+d,x+d,m+gx+gz,z+d],n*12);for(let e=0;e<4;e++)pjFc.set(c,n*16+e*4);n++}
  pjFG.setDrawRange(0,n*6);pjFG.attributes.position.needsUpdate=pjFG.attributes.color.needsUpdate=true}
/* Rahmen auf Sollhöhe mit Pfosten runter zum Boden: so sieht man, wie viel noch fehlt */
function pjRahmen(key,q){if(pjRandK===key)return;pjRandK=key;const l=[],P=(u,v)=>{const x=q.x+u*q.c+v*q.s,z=q.z-u*q.s+v*q.c;return[x,pjYv(q,x,z)+.04,z]},n=Math.max(2,Math.round(q.l)),m=Math.max(2,Math.round(q.b));
  for(const b of [-q.b,q.b])for(let i=0;i<n;i++)l.push(P(-q.l+2*q.l*i/n,b),P(-q.l+2*q.l*(i+1)/n,b));for(const u of [-q.l,q.l])for(let i=0;i<m;i++)l.push(P(u,-q.b+2*q.b*i/m),P(u,-q.b+2*q.b*(i+1)/m));
  for(const u of [-q.l,0,q.l])for(const b of [-q.b,0,q.b]){if(!u&&!b)continue;const a=P(u,b),y=hAt(a[0],a[2]);l.push([a[0],Math.min(y,a[1])-.3,a[2]],[a[0],Math.max(a[1],y)+.9,a[2]])}
  pjRand.geometry.dispose();pjRand.geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(l.flat(),3))}

/* ---- Baukran: einer für alle Projekte ---- */
let pjKranG=null;function pjKran(){if(pjKranG)return pjKranG;const m=M.y,g=new THREE.Group(),j=new THREE.Group(),hk=new THREE.Group(),l=new THREE.Group();g.add(j);
  klotz(g,4,.6,4,BH.boden,0,.2,0);for(const a of [-.7,.7])for(const b of [-.7,.7])klotz(g,.16,24,.16,m,a,12,b);
  for(let i=0;i<14;i++){klotz(g,1.5,.1,1.5,m,0,1+i*1.7,0);for(const s of [-1,1]){klotz(g,.07,2.1,.07,m,0,1.9+i*1.7,s*.7).rotation.z=s*(i%2?1:-1)*.7;klotz(g,.07,2.1,.07,m,s*.7,1.9+i*1.7,0).rotation.x=s*(i%2?1:-1)*.7}}
  j.position.y=24;klotz(j,1.8,.5,1.8,M.dk,0,0,0);klotz(j,1.3,1.6,1.3,m,.4,.9,1.1);klotz(j,.9,.8,1.35,M.gl,.75,1.2,1.1);for(const b of [-.5,.5])klotz(j,24,.13,.13,m,8,.6,b);klotz(j,24,.13,.13,m,8,1.7,0);
  for(let i=0;i<14;i++)for(const b of [-.25,.25])klotz(j,.07,1.5,.07,m,-3+i*1.7,1.15,b).rotation.z=(i%2?1:-1)*.6;klotz(j,2,1.6,1.5,BH.wand2,-5,.1,0);klotz(j,.14,4,.14,m,0,2.8,0);
  j.add(hk);const s=klotz(hk,.05,1,.05,M.dk,0,0,0);hk.add(l);const la=new THREE.Group();l.add(la);klotz(l,.4,.4,.3,m,0,0,0);klotz(l,.12,.16,.12,M.st,0,-.26,0);{const b=new THREE.Mesh(new THREE.TorusGeometry(.12,.04,8,16,4.4),M.st);b.position.set(0,-.44,0);b.rotation.z=-2.6;l.add(b)}klotz(la,2.4,.14,.7,M.st,0,-1.2,0);klotz(la,2.2,.5,.5,BH.holz,0,-.9,0);for(const a of [-1,1])klotz(la,.04,1.4,.04,M.dk,a*.45,-.6,0).rotation.z=a*.75;
  shade(g);for(const o of [j,hk,s,l,la])BEWEGT.add(o);buendeln(g);for(const o of [j,hk,s,l,la])BEWEGT.delete(o);g.visible=false;scene.add(g);return pjKranG={g,j,hk,s,l,la,r:null}}
let pjKranR=null; // für diese Baustelle steht er gerade da: die nächste, an der gebaut wird
function pjKranBild(r,an){if(!an||!r.d.kran||pjKranR&&pjKranR!==r){if(pjKranG&&pjKranG.r===r)pjKranG.g.visible=false;return}const k=pjKran(),[x,z]=r.d.kran,g=r.d.kranG||(r.d.id==='zentrale'?2:1.15),y=hAt(x,z),w=r.haken,dt=ddt;k.r=r;k.y0=y;k.G=g;k.g.visible=true;k.g.scale.setScalar(g);k.g.position.set(x,y,z);
  /* Hängt was am Haken, fährt er genau da hin. Sonst schwenkt er in Ruhe */
  const a=w?Math.atan2(-(w.c.z-z),w.c.x-x):Math.atan2(-(r.d.mitte[2]-z),r.d.mitte[0]-x)+Math.sin(time*.13)*.5,q=w?clamp(Math.hypot(w.c.x-x,w.c.z-z)/g,3,19):9+Math.sin(time*.2+1)*4,t=w?clamp(24-(w.y+w.g.position.y+1.6-y)/g,1.5,22):9;
  k.a=(k.a??a)+wrap(a-(k.a??a))*(1-Math.exp(-3.4*dt));k.q=damp(k.q??q,q,3.4,dt);k.t=damp(k.t??t,t,5,dt);k.la.visible=!(r.d.frei&&sbKran(k,x,y,z,g));k.j.rotation.y=k.a;k.hk.position.x=k.q;k.s.scale.y=k.t;k.s.position.y=-k.t/2;k.l.position.y=-k.t}
/* Gerüst aus Rohren und Bohlen: l lang, hh hoch, steht auf y */
function pjGeruest(p,x,y,z,l,hh,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);const n=Math.max(1,Math.round(l/2.4)),e=Math.max(1,Math.round(hh/2));for(let i=0;i<=n;i++)for(const b of [-.5,.5])cyl(.04,hh+.9,M.st,g,-l/2+l*i/n,(hh+.9)/2,b,'y',6);
  for(let q=1;q<=e;q++){klotz(g,l,.07,.95,BH.holz,0,hh*q/e-.04,0);for(const b of [-.5,.5])klotz(g,l,.05,.05,M.st,0,hh*q/e+.8,b)}for(let i=0;i<n;i++)klotz(g,.05,Math.hypot(l/n,hh),.05,M.st,-l/2+l*(i+.5)/n,hh/2,.52).rotation.z=(i%2?1:-1)*Math.atan2(l/n,hh)}

/* ---- Bauwerk: d.bau(r) legt mit r.teil(von,bis,hub,f) Stücke an, die nacheinander aus dem Boden wachsen. r.geruest(f) steht nur, solange gebaut wird. r.tick(dt) bewegt das Fertige ---- */
function pjBauen(r){if(r.teile)return;r.teile=[];r.geteil=[];r.tick=null;if(r.d.frei){if(abW===W)bpStell(r.d.p);return}const neu=(liste,o,f)=>{const g=new THREE.Group();pjG.add(g);f(g);shade(g);g.traverse(q=>{if(q.schild||q.material&&(q.material===BH.glas||q.material.userData.ohneSchatten))q.castShadow=false});
    fest(g);g.traverse(q=>{if(BEWEGT.has(q))q.matrixAutoUpdate=true});g.matrixAutoUpdate=true;liste.push({g,...o});return g};
  r.teil=(von,bis,hub,f)=>neu(r.teile,{f},f);r.geruest=(f,von=1,bis=99)=>neu(r.geteil,{von,bis},f);r.d.bau(r);
  /* Jede Fuhre bekommt ihre Teile. a und e: von wann bis wann (0 bis 1) so ein Teil entsteht */const F=FUHREN[r.d.id],n=F.length;let i=0;F.forEach(([,,m],k)=>{for(let j=0;j<m&&i<r.teile.length;j++,i++)Object.assign(r.teile[i],{a:(k+j/m)/n,e:(k+(j+1)/m)/n,k})});for(;i<r.teile.length;i++)Object.assign(r.teile[i],{a:1-1/n,e:1,k:n-1});
  const B=new THREE.Box3();for(const t of r.teile){B.setFromObject(t.g);t.box=B.clone()}}
function pjWeg(r){for(const t of [...(r.teile||[]),...(r.geteil||[])]){pjStueckeWeg(t);pjG.remove(t.g);t.g.traverse(o=>{BEWEGT.delete(o);if(o.geometry)o.geometry.dispose()})}if(r.stG)pjG.remove(r.stG);r.stG=r.haken=null;r.stK='';r.teile=r.geteil=r.tick=null;r.q=undefined;pjHarte(r,false)}
/* Wände gelten erst, wenn die Fuhre dran ist, aus der das Teil entsteht. waende mit siebtem Wert: Absperrung, nur bis so viele Fuhren verbaut sind */
function pjHarte(r,an){const st=!an?-1:r.q>=1||pjSt(r)?.f?99:Math.floor((r.q||0)*fuZahl(r.d)+1e-4);if((r.hart??-1)===st)return;r.hart=st;for(const l of [BAUTEN,HARTE])for(let i=l.length-1;i>=0;i--)if(l[i].pj===r.d.id)l.splice(i,1);if(st<0)return;
  for(const [x,z,yaw,l,b,hh,bis] of r.d.waende||[]){const y=hAt(x,z),t=bis||!r.teile?null:r.teile.find(t=>x>t.box.min.x-.6&&x<t.box.max.x+.6&&z>t.box.min.z-.6&&z<t.box.max.z+.6&&t.box.max.y-y>1.4);if(bis?st<bis:st>=(t?t.k:0))BAUTEN.push({x,z,yaw,l,b,h:hh,pj:r.d.id})}
  for(const [x,z,q] of r.d.runde||[])HARTE.push({x,z,r:q,dyn:true,pj:r.d.id})}
/* q: 0 bis 1, wie weit der Bau ist */
function pjWachsen(r,q,dt,nah=true){if(r.d.frei)return bpWachsen(r,q,dt,nah);r.haken=null;for(const t of r.teile){const p=clamp((q-t.a)/(t.e-t.a),0,1),bau=p>1e-4&&p<.9999&&q<1;t.g.visible=nah&&(p>=.9999||q>=1);if(bau&&nah)r.haken=pjSetzen(r,t,p,dt>0)||r.haken;else pjStueckeWeg(t)}const n=fuZahl(r.d),st=q*n+1e-4;for(const t of r.geteil)t.g.visible=nah&&q<1&&st>=t.von&&st<Math.min(t.bis,n-.5)}
/* Boden unter Beton bleibt, wie er ist. Läuft nach dem Laden und wenn ein Bauwerk anfängt */
function pjFest(r){if(r.d.frei)return;const s=pjSt(r);if(!s||s.s<r.d.schritte.length)return;for(const q of r.sperren)q.k.forEach((k,i)=>{fix[k]=1;loose[k]=wild[k]=0;if(h[k]<q.soll[i]-.01&&!NET.gast){h[k]=q.soll[i];wd[k]=0;wake(k)}grT[k]=Math.max(grT[k],q.soll[i])});
  if(r.d.deck&&(s.f||s.l===undefined||s.b/fuZeit(r.d)*fuZahl(r.d)>=r.d.deckAb-1e-3))for(const z of r.d.deck){const q=pjZone(z);q.k.forEach((k,i)=>{dk[k]=q.soll[i]});dkN=1}if(r.d.rodet&&waldK)wald.forEach((t,i)=>{if(t.st!==2&&pjGerodet(r,t.x,t.z)){t.st=2;stell(i)}});
  if(s.f){for(const q of r.zonen)if(q)for(const k of q.k)grT[k]=Math.max(grT[k],h[k]-.02)}}
/* Die Betonbauer ziehen die Böschungen unter ihrem Beton glatt */
function pjTrimmen(r){if(NET.gast)return;for(const z of r.d.trimm||[]){const q=pjZone(z);q.k.forEach((k,i)=>{if(h[k]>q.soll[i]){const d=h[k]-q.soll[i];h[k]=q.soll[i];loose[k]=Math.max(0,loose[k]-d);comp[k]=1;wild[k]=road[k]=0;wake(k)}})}
  /* Angelieferter Kies wird zu Beton, der Haufen verschwindet */for(const a of r.d.schritte)if(a.art==='liefern')for(const k of pjZone([a.ort[0],a.ort[1],a.ort[2]+3,a.ort[2]+3]).k){const d=fix[k]||road[k]?0:Math.min(loose[k],h[k]-h0[k]);if(gr[k]>.4&&d>.03){h[k]-=d;loose[k]-=d;wake(k)}}}

/* ---- Stausee: echtes Wasser aus wasser.js läuft am Einlauf rein, bis der Pegel stimmt ---- */
function pjStau(r,dt,mess){const t=r.d.stau,q=r.zonen[t.zone];if(mess||r.pegel===undefined){const k=cell(...t.mess);r.pegel=wd[k]>.02?h[k]+wd[k]:h[k];r.leck=new Set();
    const i0=Math.round((q.x-q.l+H)/C),i1=Math.round((q.x+q.l+H)/C);for(let j=Math.round((q.z-t.breit-Z0)/C);j<=(q.z+t.breit-Z0)/C;j++){let m=-99;for(let i=i0;i<=i1;i++)m=Math.max(m,h[j*N+i]);if(m<t.y+.12)r.leck.add(j)}
    r.lauf=r.pegel>t.y-.5&&r.leck.size>0;r.pro=clamp((r.pegel-t.boden)/(t.y-t.boden)*100,0,100)}
  if(r.pegel<t.y-.01){if(!NET.gast){const Q=r.quelle||(r.quelle=pjZone(t.quelle)),m=t.menge*dt/(C*C)/Q.k.length;Q.k.forEach((k,i)=>{if(h[k]<t.y-.6)wd[k]=Math.max(wd[k],Math.min(t.y+.25-h[k],wd[k]+m));if(i%7===0)wWach(k)})}
    if(Math.random()<dt*14){const [x,y,z]=t.strahl;puff(x+Math.random()*2,y-Math.random()*1.6,z+(Math.random()-.5)*8,1.3,0xe2f2f8,-.8)}}
  if(r.lauf&&Math.random()<dt*12){const l=[...r.leck];puff(q.x+q.l+Math.random()*4,t.y-Math.random(),Z0+l[Math.random()*l.length|0]*C,1.5,0xe2f2f8,-.5)}}

/* ---- Ablauf ---- */
const pjTeil=d=>Math.round(d.lohn*.07/10)*10,pjTeile=d=>d.frei?1:d.schritte.length; // gibt es je Schritt, der Rest am Ende. Auf freien Bauplätzen nur fürs Fundament
function pjGehtLos(r){if(pjSt(r))return;if(!pjOffen(r.d))return toast('Erst die anderen Projekte schaffen',2.4);if(NET.gast){netzSag({t:'proj',id:r.d.id,a:'los'});return toast('Bescheid gesagt, es geht gleich los')}
  W.proj[r.d.id]={s:0,b:0,v:0,f:0,bz:W.proj[r.d.id]?.bz|0,bl:W.proj[r.d.id]?.bl|0};changed=true;r.pro=0;r.zahl=null;toast(r.d.name+': los geht’s!',2.6);beep([392,494,587,784],.09);pjSchrittAn(r)}
function pjLassen(r){if(NET.gast)return toast('Das macht der Gastgeber');const s=pjSt(r);if(!s||s.f)return;pjTrasseWeg(s);W.proj[r.d.id]={weg:1,bz:Math.max(s.s,s.bz|0),bl:s.bl|0};if(W.fuhre&&W.fuhre.id===r.d.id)W.fuhre=null;for(const z of r.d.deck||[])for(const k of pjZone(z).k)dk[k]=-99;pjWeg(r);if(r.d.frei)bpLassen(r);changed=true;toast('Baustelle abgeräumt. Der Boden bleibt, wie er ist',2.4)}
const pjTrasseWeg=s=>{if(s.tr===undefined)return;W.trassen=(W.trassen||[]).filter(t=>t.id!==s.tr);delete s.tr;trSync()};
/* Beim Teeren steckt sich die Trasse selbst ab, dann findet die Teermaschine allein hin */
function pjSchrittAn(r){const s=pjSt(r),a=r.d.schritte[s.s];pjTrasseWeg(s);if(a.bahn){if(!Array.isArray(W.trassen))W.trassen=[];if(W.trassen.length>=TR_MAX)W.trassen.shift();const id=W.trassen.reduce((m,t)=>Math.max(m,t.id+1),0);W.trassen.push({id,b:TR_B,p:a.bahn.map(([x,z,y])=>[x,z,y??+hAt(x,z).toFixed(2)]),bez:0,bz:'2'.repeat(200)});s.tr=id;trSync()}
  if(a.an)a.an(r,s);setTimeout(()=>toast(a.t+(a.kurz?': '+a.kurz:''),3.6),1900)}
function pjWeiter(r){const s=pjSt(r),d=r.d,war=d.schritte[s.s];s.s++;s.v=0;r.pro=0;r.zahl=null;changed=true;if(s.s>(s.bz|0)&&!(d.frei&&s.s<d.schritte.length))earn(pjTeil(d),war.t+' erledigt!');else toast(war.t+' erledigt!');beep([523,659,784],.1);if(NET.an)netzSag({t:'toast',x:war.t+' erledigt!'});
  if(s.s<d.schritte.length)pjSchrittAn(r);else{pjTrasseWeg(s);s.b=0;s.l=0;pjTrimmen(r);pjFest(r);setTimeout(()=>toast('Boden fertig! Hol Material vom Baustofflager',3.4),1900)}saveBald()}
function pjFertigMachen(r){const s=pjSt(r),d=r.d;s.f=1;s.b=fuZeit(d);if(s.l!==undefined)s.l=fuZahl(d);if(W.fuhre&&W.fuhre.id===d.id)W.fuhre=null;s.s=Math.max(s.s,d.schritte.length);pjTrasseWeg(s);pjFest(r);changed=true;if(d.frei)bpFertig(r);if(!frei())S.ruf=(S.ruf||0)+d.ruf;earn(d.lohn-pjTeil(d)*pjTeile(d)-(s.l!==undefined?fuLohn(d)*fuZahl(d):0),d.titel+' steht!');beep([523,659,784,1047,1319],.14);if(NET.an)netzSag({t:'toast',x:d.titel+' steht!'});saveBald()}
/* Sandbox: Boden fertig machen, Bauwerk hinstellen, See füllen */
function pjSofort(r){if(!frei()||NET.gast)return;flushClods();if(!pjSt(r))W.proj[r.d.id]={s:0,b:0,v:0,f:0};const s=pjSt(r),n=r.d.schritte.length;if(s.f)return;pjTrasseWeg(s);for(let a=s.s;a<n;a++)pjBoden(r,a);s.s=n;pjTrimmen(r);pjFest(r);
  if(r.d.stau){const t=r.d.stau,q=[cell(...t.mess)],da=new Set(q);while(q.length&&da.size<30000){const k=q.pop();wd[k]=Math.max(0,t.y-h[k]);wWach(k);for(const e of [1,-1,N,-N]){const b=k+e;if(!da.has(b)&&h[b]<t.y-.01&&!fix[b]&&b%N>3&&b%N<N-4){da.add(b);q.push(b)}}}s.s++}
  pjFertigMachen(r)}
function pjBoden(r,nr){const a=r.d.schritte[nr],q=r.zonen[nr],art=a.art;if(a.sofort)a.sofort(r);if(art==='roden'&&waldK)wald.forEach((t,i)=>{if(t.st!==2&&pjIn(q,t.x,t.z))baumWeg(i)});if(!q||!PJ_ART[art]||r.d.frei)return;
  if(art!=='fest'&&art!=='kies'&&art!=='teer'){const R=9,Q=pjZone([q.x,q.z,q.l+R,q.b+R,q.yaw,0]);for(const k of Q.k){if(fix[k])continue;const [u,v]=pjUV(q,-H+k%N*C,Z0+(k/N|0)*C),cu=clamp(u,-q.l,q.l),cv=clamp(v,-q.b,q.b),e=Math.hypot(u-cu,v-cv),y0=typeof q.y==='function'?q.y(cu,cv):q.y,y=y0-Math.max(0,e-.3)*.8,o=y0+Math.max(0,e-.3)*.9;
      if(h[k]<y&&art!=='tief'){wd[k]=Math.max(0,wd[k]-(y-h[k]));loose[k]+=y-h[k];h[k]=y;comp[k]=.6;wild[k]=gr[k]=mu[k]=sa[k]=0;wake(k)}else if(h[k]>o){loose[k]=Math.max(0,loose[k]-h[k]+o);h[k]=o;wild[k]=0;wake(k)}}}
  q.k.forEach((k,i)=>{if(fix[k])return;const y=q.soll[i];if(art==='tief'){if(h[k]>y-.1){h[k]=y-.1;loose[k]=0;comp[k]=.6}}else if(art==='hoch'||art==='platt'){wd[k]=0;loose[k]=Math.max(0,loose[k]+y-h[k]);h[k]=y;comp[k]=.6}else if(art==='fest')comp[k]=1;else if(art==='kies'){gr[k]=1;mu[k]=sa[k]=0;loose[k]=Math.max(loose[k],.15);comp[k]=1}else{road[k]=1;comp[k]=1;h[k]=y}wild[k]=mob[k]=0;wake(k)})}
/* Was jemand anliefert: Klumpen, die in der Lieferfläche landen (aus partikel.js, gleich nach den Aufträgen) */
let pjPost=0;function projKlumpen(p){for(const r of pjL){const s=pjSt(r);if(!s||s.f)continue;const a=r.d.schritte[s.s];if(!a||!a.ort||(r.zahl&&r.zahl[0]>=r.zahl[1]))continue;const [x,z,q]=a.ort;if(Math.hypot(p.x-x,p.z-z)>q||a.mag&&!a.mag(p))continue;if(NET.gast){pjPost+=p.v;r.post=true}else s.v=(s.v||0)+p.v;return true}return false}
function projVonGast(m,nr){const r=pjL.find(q=>q.d.id===m.id);if(!r)return;if(m.a==='haus')return bpVonGast(r,m);if(m.a==='los'&&!r.d.frei)pjGehtLos(r);if(m.a==='lade'&&fuWill(r)){const t=flVon(nr);if(t&&flArt(t)===3)fuLaden(r,t)}const s=pjSt(r);if(m.a==='v'&&s&&!s.f&&Number.isFinite(m.n))s.v=(s.v||0)+clamp(m.n,0,60)}

/* ---- Kamerafahrt einmal herum ---- */
const kino={t:0,T:0,a:0,d:null,danach:null};
function kinoLos(d,T=11,danach=null){if(!playing)return;if(cab)kabineUm();Object.assign(kino,{t:0,T,d,danach,a:Math.atan2(cam.position.z-d.mitte[2],cam.position.x-d.mitte[0])});document.body.classList.add('kino')}
function kinoEnde(){if(!kino.T)return;kino.T=0;document.body.classList.remove('kino');const f=kino.danach;kino.danach=null;if(f)f()}
function kinoBild(dt){if(!kino.T)return false;if(!playing||paused||(kino.t+=dt)>kino.T){kinoEnde();return false}const d=kino.d,u=kino.t/kino.T,a=kino.a+(calm?.4:2.4)*smooth(0,1,u),q=d.r*lerp(1.3,.85,u),x=d.mitte[0]+Math.cos(a)*q,z=d.mitte[2]+Math.sin(a)*q,y=Math.max(d.mitte[1]+q*lerp(.6,.32,u),(inMap(x,z,-1)?hAt(x,z):0)+3);
  for(const k in K)K[k]=false;ptr.down=false;cam.position.set(x,y,z);look.set(...d.mitte);cam.lookAt(look);sonneNach(look);return true}
addEventListener('keydown',e=>{if(kino.T&&kino.t>1&&/^(Enter|Escape|Space)$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();kinoEnde()}},true);

/* ---- Takt ---- */
const pjStrahl=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,90,16,1,true),new THREE.MeshBasicMaterial({color:0x9cff7a,transparent:true,opacity:.2,depthWrite:false,fog:false,side:THREE.DoubleSide}));pjStrahl.visible=false;scene.add(pjStrahl);
let pjT=0,pjM=0,pjZeigId='',pjHudK='';
function projekt(dt){pjT-=dt;pjM-=dt;const mess=pjT<0,malen=pjM<0,lauf=playing&&(!paused||NET.an),o=trOrt();if(mess)pjT=.5;if(malen)pjM=.3;
  if(mess){pjKranR=null;let b=1e9;for(const r of pjL){const s=pjSt(r);if(!s||s.f||s.s<r.d.schritte.length||!r.d.kran)continue;const d=smIch===bauKr&&bauKr.r===r?-1:Math.hypot(o.x-r.d.mitte[0],o.z-r.d.mitte[2]);if(d<b){b=d;pjKranR=r}}}
  if(NET.gast&&pjPost&&mess){const r=pjL.find(q=>q.post);if(r)netzSag({t:'proj',id:r.d.id,a:'v',n:auf3(pjPost)});pjPost=0}
  for(const r of pjL){const s=pjSt(r),d=r.d,n=d.schritte.length;r.ring.an=!s||!s.f||!!d.frei;if(r.tafel)r.tafel.visible=(!s||!s.f)&&!(d.frei&&(BPS.an&&BPS.p===d.p||s&&s.s>d.schritte.length-1||d.p.o&&!s))&&Math.hypot(cam.position.x-d.schild[0],cam.position.z-d.schild[1])<160;if(!s){if(r.teile)pjWeg(r);r.alt=null;continue}
    const nah=Math.hypot(cam.position.x-d.mitte[0],cam.position.z-d.mitte[2])<(d.weit||340);
    if(s.s>=n){if(!r.teile){pjBauen(r);pjFest(r)}const T=fuZeit(d),lim=s.l===undefined?T:T*Math.min(1,s.l/fuZahl(d)),q=s.f||s.s>n?1:clamp(s.b/T,0,1);pjKranBild(r,q<1&&playing&&smIch!==kran);
      if(q!==r.q||q<1||nah!==r.nah){pjWachsen(r,q,lauf?dt:0,nah);const a0=Math.floor((r.q||0)*fuZahl(d)+1e-4),a1=Math.floor(q*fuZahl(d)+1e-4);r.q=q;r.nah=nah;if(a1>a0&&lauf&&q<1&&s.l!==undefined){const x=FUHREN[d.id][a1-1][1].replace(/^den /,'der ').replace('goldenen','goldene');toast('Fertig: '+x+(fuWill(r)&&!W.fuhre?'. Die nächste Fuhre wartet':''),3);beep([523,659,784],.1);if(d.deck)pjFest(r)}}pjHarte(r,true);r.baut=q<1&&s.b<lim;if(nah&&r.tick&&q>=1)r.tick(dt,!!s.f);
      if(!s.f&&lauf){if(q<1){if(s.b<lim)s.b=Math.min(lim,s.b+dt*krTempo(r)*(d.frei?bpTempo(r):1));r.pro=clamp(s.b/T*100,0,100);if(AC&&s.b<lim&&Math.random()<dt*.9)klang(700+Math.random()*700,300,.12,.12*nah2(d),{typ:'triangle'});
          if(s.b>=T){s.b=T;if(!NET.gast){if(d.stau){s.s=n+1;r.pro=0;changed=true;toast('Der Beton steht. Wasser marsch!',3);beep([440,554,659],.1)}else pjFertigMachen(r)}}}
        else if(d.stau&&s.s>n){pjStau(r,dt,mess);if(mess){if(r.lauf&&!(r.laut>0)){r.laut=30;toast('Wasser läuft über! Schütte die blauen Stellen auf der Krone auf',4);beep([500,380,500,380],.1)}r.laut=(r.laut||0)-.5;if(!NET.gast&&r.pegel>=d.stau.y-.05&&!r.leck.size)pjFertigMachen(r)}}}}
    else{if(r.teile)pjWeg(r);if(mess&&lauf){pjMessen(r,s);if(!NET.gast&&r.pro>=(PJ_ZAHL[d.schritte[s.s].art]?100:PJ_OK))pjWeiter(r)}}
    if(r.alt===0&&s.f&&playing){pjFest(r);kinoLos(d,d.kinoT,d.danach)}r.alt=s.f?1:0}
  fuhren(dt);const akt=pjAktiv();if(malen){let da=false;pjRand.visible=false;if(akt&&lauf&&Math.hypot(o.x-akt.d.mitte[0],o.z-akt.d.mitte[2])<120){const s=pjSt(akt),a=akt.d.schritte[s.s];
      if(a&&PJ_ART[a.art]){da=true;pjMalen(akt.zonen[s.s],PJ_ART[a.art]);pjRahmen(akt.d.id+s.s,akt.zonen[s.s]);pjRand.visible=a.art!=='fest'&&a.art!=='kies'}
      else if(a&&a.malen)da=a.malen(akt,s)!==false;else if(a&&a.art==='roden'){da=true;const q=akt.zonen[s.s],l=wald.filter(t=>t.st===0&&pjIn(q,t.x,t.z));pjMalen(q,k=>{const x=-H+k%N*C,z=Z0+(k/N|0)*C;return l.some(t=>Math.abs(t.x-x)<1.3&&Math.abs(t.z-z)<1.3)?2:null})}
      else if(s.s>akt.d.schritte.length&&akt.leck&&akt.leck.size){da=true;pjMalen(akt.zonen[akt.d.stau.zone],k=>akt.leck.has(k/N|0)?-1:null)}}pjFeld.visible=da}
  if(pjFeld.visible)pjFeld.material.opacity=.82+.18*Math.sin(time*3);if(kino.T)pjFeld.visible=pjRand.visible=false;
  const z=pjL.find(r=>r.d.id===pjZeigId),a=akt&&akt.d.schritte[pjSt(akt).s],ort=z?z.d.schild:a&&a.ort||(fuProj()?fuOrt(fuProj().d):akt&&fuWill(akt)?LAGERP:akt&&akt.d.frei?sbHin(akt):null);pjStrahl.visible=playing&&!!ort&&!kino.T&&(Math.hypot(o.x-ort[0],o.z-ort[1])>(z?12:3));if(pjStrahl.visible)pjStrahl.position.set(ort[0],hAt(ort[0],ort[1])+45,ort[1]);else if(z&&!kino.T)pjZeigId='';
  if(malen)pjHud(akt)}
const nah2=d=>nah(d.mitte[0],d.mitte[2],70);
function pjText(r){const s=pjSt(r),d=r.d,n=d.schritte.length,a=d.schritte[s.s],p=Math.floor(r.pro||0);if(s.f)return'Steht!';
  if(s.s<n)return`${s.s+1}/${n} ${a.t}: `+(r.zahl?aufZahl(Math.min(...r.zahl))+' von '+aufZahl(r.zahl[1])+(a.einheit||''):p+' %'+(r.lo>8&&r.lo>=r.hi?', blau braucht Erde':r.hi>8?', rot muss weg':''));
  if(s.s===n&&s.b<fuZeit(d)){const F=FUHREN[d.id],i=Math.floor(s.b/fuZeit(d)*F.length+1e-4),w=W.fuhre&&W.fuhre.id===d.id?W.fuhre:null;return w?MAT[F[w.i][0]]+' zur Baustelle bringen und abkippen':d.frei&&sbText(r)?sbText(r):r.baut||s.l===undefined?`baut ${F[i][1]} (${i+1}/${F.length})`+(fuWill(r)?', hol schon mal '+MAT[F[s.l][0]]:''):`Fuhre ${s.l+1}/${F.length}: ${MAT[F[s.l]?.[0]]} für ${F[s.l]?.[1]} am Baustofflager laden`}
  return r.lauf?'Wasser läuft über! Blaue Stellen aufschütten':'See staut sich: '+p+' %'}
function pjHud(r){const el=$('projekt'),k=r?r.d.name+': '+pjText(r):'';if(k===pjHudK)return;pjHudK=k;el.hidden=!r;if(r){el.firstElementChild.textContent=k;el.lastElementChild.firstElementChild.style.width=clamp(r.pro||0,0,100)+'%'}}

/* ---- Bauschild und Fenster ---- */
let pjWahl=null;const pjAuf=r=>{pjWahl=r;panel('bauprojekt')};
function pjPanel(){const r=pjWahl||pjL[0];if(!r)return;const d=r.d,s=pjSt(r),n=d.schritte.length,li=(ok,da,t,k)=>`<li class="${ok?'ok':da?'jetzt':''}"><b>${t}</b><small>${k}</small></li>`;$('pjT').textContent=d.name;
  $('pjX').innerHTML=`<p>${d.text}</p><p class="klein">Für ${d.giver}. Lohn ${eur(d.lohn)}, Ruf +${d.ruf}. Ganz freiwillig, aufhören darfst du jederzeit.</p><ol class="schritte">`+d.schritte.map((a,i)=>li(s&&(s.f||s.s>i),s&&s.s===i,a.t+(s&&s.s===i&&!s.f?' · '+Math.floor(r.pro||0)+' %':''),a.tipp)).join('')+FUHREN[d.id].map(([m,x],i)=>{const st=s&&s.s>=n?s.b/fuZeit(d)*fuZahl(d)+1e-4:-1;return li(s&&(s.f||st>=i+1),s&&!s.f&&st>=0&&Math.floor(st)===i,MAT[m]+' holen','Am Baustofflager laden, an der Baustelle abkippen. Daraus wird '+x.replace(/^den /,'der ').replace('goldenen','goldene'))}).join('')+(d.stau?li(s&&s.f,s&&s.s>n,'Stausee','Der See läuft voll. Wo die Krone zu niedrig ist, läuft er über'):'')+'</ol>';
  const zu=!pjOffen(d);$('pjK').innerHTML=s&&s.f?'<b>Steht für immer!</b>':(s?(d.frei&&s.s>=n?`<button class="go" data-pj="wer">${bpSelbst(d.p)?'Bautrupp weitermachen lassen':'Ich mach selber weiter'}</button>`:'')+(NET.gast?'':'<button data-pj="lassen">Baustelle abräumen</button>'):`<button class="go" data-pj="los" ${zu?'disabled':''}>${zu?'Erst alle anderen Projekte':'Los geht’s'}</button>`)+(frei()&&!NET.gast?'<button data-pj="sofort">Sofort fertig</button>':'')+(frei()&&!NET.gast&&d.alt&&(s||nbAlt(d).some(o=>o.weg))?'<button data-pj="alt">Altbau wieder hin</button>':'')+'<button data-pj="zeig">Wo ist das?</button>'}
$('pjK').onclick=e=>{const b=e.target.closest('[data-pj]'),r=pjWahl||pjL[0];if(!b||b.disabled||!r)return;const a=b.dataset.pj;if(a==='lassen'&&b.textContent!=='Echt jetzt?'){b.textContent='Echt jetzt?';return}panel(null);
  if(a==='zeig'){pjZeigId=r.d.id;if(!karte.art)karteUm(1);toast('Grüner Strahl im Gelände, P auf der Karte',2.6)}else if(a==='wer')bpWerBaut(r);else if(a==='los')pjGehtLos(r);else if(a==='lassen')pjLassen(r);else ladeDann(()=>pjSofort(r))};
$('pjZu').onclick=()=>panel(null);
/* Läuft in dress() nach extrasDress(): Flächen ausrechnen, Schild aufstellen, Fertiges hinstellen */
function projektDress(){bpSauber();W.fuhre=fuLies(W.fuhre);for(const r of pjL){pjWeg(r);hubWeg(r.ring);scene.remove(r.tafel);r.tafel.traverse(o=>{if(o.geometry)o.geometry.dispose()})}pjL=[];pjFeld.visible=pjRand.visible=false;pjHudK='?';pjRandK=pjZeigId='';pjWahl=null;kino.danach=null;kinoEnde();if(pjKranG)pjKranG.g.visible=false;
  for(const d of PROJ){if(d.map!==map)continue;const r={d,zonen:d.schritte.map(a=>a.z?pjZone(a.z):null),sperren:(d.sperren||[]).map(pjZone),teile:null,geteil:null,pro:0,hart:false};pjL.push(r);const [x,z]=d.schild,s=pjSt(r),dr=d.dreh||0;
    const g=r.tafel=d.frei?bpTafel(d.p):new THREE.Group();g.position.set(x,hAt(x,z),z);g.rotation.y=dr;if(!d.frei){for(const q of [-1.6,1.6])cyl(.09,3.6,M.wood,g,q,1.6,-.1,'y',8);g.add(sign(d.name,0,2.9,0,1.05),sign('Baustelle',0,1.75,0,.8));klotz(g,4.4,.12,.3,M.rd,0,3.5,-.05)}shade(g);fest(g);scene.add(g);const ra=d.frei?2.2:4.2;
    r.ring=hubNeu({n:d.frei?'Bauplatz':d.name,k:d.frei?'Bauplatz ansehen':d.name+' ansehen',x:x+Math.sin(dr)*ra,z:z+Math.cos(dr)*ra,r:d.frei?2:3,klein:d.frei,an:true,frei:1,tu:()=>d.frei?bpAuf(r):pjAuf(r)});
    if(s){if(s.s>=d.schritte.length){pjFest(r);pjBauen(r);pjWachsen(r,r.q=s.f||s.s>d.schritte.length?1:clamp(s.b/fuZeit(d),0,1),0);pjHarte(r,true)}r.alt=s.f?1:0}}}
/* Alle Projekte auf der Seite „Firma“ */
FI_TEILE.push(()=>'<h3>Bauprojekte</h3>'+PROJ.filter(d=>!d.frei&&(d.map===map||!NET.gast)).sort((a,b)=>(b.map===map)-(a.map===map)).map(d=>{const r=pjL.find(q=>q.d===d),s=r?pjSt(r):weltOf(d.map).proj?.[d.id],f=s&&s.f;return`<div class="row"><span><b>${d.name}${f?' ✓':''}</b><small>${WELT[d.map]}, ${f?'steht für immer':eur(d.lohn)+(s&&!s.weg?', Baustelle läuft':'')}</small></span>${r?`<button data-tu="projekt" data-id="${d.id}">Ansehen</button>`:''}</div>`}).join(''));
FI_TU.projekt=b=>pjAuf(pjL.find(r=>r.d.id===b.dataset.id));
/* P auf der Übersichtskarte */
function karteProjekt(punkt,g,X,Y,f){for(const r of pjL){const s=pjSt(r),[x,,z]=r.d.mitte;punkt(x,z,pjZeigId===r.d.id&&time%.6<.3?9:6.5,s&&s.f?'#8fd16a':s?'#9cff7a':'#ff9a3c');g.font=`900 ${Math.round(10*f)}px ${SCHRIFT}`;g.textAlign='center';g.fillStyle='#1f1a15';g.fillText(r.d.frei?'H':s&&s.f?'✓':'P',X(x),Y(z)+3.6*f)}}
