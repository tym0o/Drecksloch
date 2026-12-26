/* ---------- Trasse: Pflöcke abstecken, Sollhöhe als Band, Linien, Fertigmeldung und Bezahlung ----------
   Gespeichert: W.trassen=[{id,b:5,p:[[x,z,y],...],bez:0,bz:''}], höchstens 8 Trassen mit je 24 Pflöcken.
   bez = bezahlte Meter, bz = je 2-m-Stück eine Ziffer (0 nichts, 1 Schotter bezahlt, 2 Teer bezahlt). */
const TR_MAX=8,TR_PFL=24,TR_DS=2,TR_B=5;
const trG=new THREE.Group();scene.add(trG);
const trLies=a=>Array.isArray(a)?a.slice(0,TR_MAX).map((t,i)=>({id:Number.isFinite(t&&t.id)?t.id:i,b:TR_B,
  p:(Array.isArray(t&&t.p)?t.p:[]).slice(0,TR_PFL).filter(q=>Array.isArray(q)&&q.length>=3&&q.slice(0,3).every(Number.isFinite)).map(q=>[+q[0],+q[1],+q[2]]),
  bez:Number.isFinite(t&&t.bez)?t.bez:0,bz:typeof(t&&t.bz)==='string'?t.bz:'',...(t&&t.auto?{auto:1}:{})})):[];
const trCache=new WeakMap(),trVis=new Map();
const trCR=(p0,p1,p2,p3,u)=>.5*(2*p1+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u*u*u);
/* Weiche Kurve durch die Pflöcke, alle 2 m ein Stützpunkt */
function trKurve(t){let s=trCache.get(t);if(s)return s;s=[];trCache.set(t,s);const P=t.p,n=P.length;if(n<2)return s;
  const pl=[];for(let i=0;i<n-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(n-1,i+2)],st=Math.max(4,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/.8));
    for(let k=0;k<st;k++){const u=k/st;pl.push([trCR(a[0],b[0],c[0],d[0],u),trCR(a[1],b[1],c[1],d[1],u),trCR(a[2],b[2],c[2],d[2],u)])}}
  pl.push(P[n-1].slice());let acc=0,next=0;
  for(let i=0;i<pl.length;i++){if(i)acc+=Math.hypot(pl[i][0]-pl[i-1][0],pl[i][1]-pl[i-1][1]);if(acc>=next){s.push({x:pl[i][0],z:pl[i][1],y:pl[i][2],tx:0,tz:1});next+=TR_DS}}
  const e=pl[pl.length-1],l=s[s.length-1];if(Math.hypot(e[0]-l.x,e[1]-l.z)>.5)s.push({x:e[0],z:e[1],y:e[2],tx:0,tz:1});
  for(let i=0;i<s.length;i++){const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,m=Math.hypot(dx,dz)||1;s[i].tx=dx/m;s[i].tz=dz/m}
  return s}
const trDirty=t=>trCache.delete(t);
/* Sollhöhe an einer Stelle (für die Raupe), null wenn dort keine Trasse ist */
function trasseHoehe(x,z){if(TM.an&&TM.soll!==null)return TM.soll;const pj=projHoehe(x,z);if(pj!==null)return pj;let best=null,bd=3.2;if(!W.trassen)return null;for(const t of W.trassen)for(const q of trKurve(t)){const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;best=q.y}}return best}

/* ---- Pflöcke setzen und ändern ---- */
const trOrt=()=>fuss.an?fuss:V[cur];
function pflock(){if(!playing||paused)return;if(!Array.isArray(W.trassen))W.trassen=[];const o=trOrt(),x=+o.x.toFixed(2),z=+o.z.toFixed(2),y=+hAt(x,z).toFixed(2);
  for(const t of W.trassen)for(const q of t.p)if(Math.hypot(q[0]-x,q[1]-z)<1.5)return toast('Da steht schon ein Pflock');
  let ziel=null,vorn=false,bd=30;for(const t of W.trassen){if(!t.p.length)continue;const a=t.p[0],e=t.p[t.p.length-1],da=Math.hypot(a[0]-x,a[1]-z),de=Math.hypot(e[0]-x,e[1]-z);
    if(de<bd&&t.p.length<TR_PFL){bd=de;ziel=t;vorn=false}if(da<bd&&t.p.length<TR_PFL){bd=da;ziel=t;vorn=true}}
  if(ziel){if(vorn)ziel.p.unshift([x,z,y]);else ziel.p.push([x,z,y]);trDirty(ziel);toast('Pflock '+ziel.p.length+' gesetzt')}
  else{if(W.trassen.length>=TR_MAX)return toast('Mehr Trassen hab ich nicht');const id=W.trassen.reduce((m,t)=>Math.max(m,t.id+1),0);W.trassen.push({id,b:TR_B,p:[[x,z,y]],bez:0,bz:''});toast('Neue Trasse: Pflock 1 gesetzt')}
  changed=true;trSync();if(typeof beep==='function')beep([520,700],.05)}
function trNah(r){const o=trOrt();let best=null,bd=r;for(const t of W.trassen||[])for(const q of t.p){const d=Math.hypot(q[0]-o.x,q[1]-o.z);if(d<bd){bd=d;best=[t,q]}}return best}
function pflockHoch(d){if(!playing||paused)return;if(sollHoch(d))return;const n=trNah(4);if(!n)return toast('Stell dich neben einen Pflock');n[1][2]=+(n[1][2]+d).toFixed(2);trDirty(n[0]);changed=true;trSync();toast('Pflock auf '+n[1][2].toFixed(2)+' m')}
function trasseWeg(){if(!playing||paused)return;const n=trNah(15);if(!n)return toast('Keine Trasse in der Nähe');W.trassen.splice(W.trassen.indexOf(n[0]),1);changed=true;trSync();toast('Trasse weg')}

/* ---- Anzeige: Band, Pflöcke, Linien ---- */
/* Höhenlinien auf dem Boden: rot liegt über Soll, blau darunter, alle 20 cm eine Linie. Auf Sollhöhe verschwinden sie */
const trKorMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
  vertexShader:'attribute vec2 dw;varying vec2 v;void main(){v=dw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){float q=v.x/.2,w=max(fwidth(q),1e-4),l=1.-smoothstep(.7,1.7,abs(fract(q-.5)-.5)/w),a=abs(v.x);l*=1.-smoothstep(.7,1.6,w);float f=.1*smoothstep(.1,.3,a);float s=(max(l,f)*smoothstep(.09,.13,a))*v.y;if(s<.02)discard;gl_FragColor=vec4(v.x>0.?vec3(1.,.16,.1):vec3(.12,.42,1.),s*.95);}'});
const TR_K=33,trBandMat=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.95,depthWrite:false,depthTest:false,fog:false}),
  trLinMat=new THREE.MeshBasicMaterial({color:0xf6f2e6,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
  trPfMat=new THREE.MeshBasicMaterial({color:0xff5a1f}),trPfGeo=new THREE.CylinderGeometry(.05,.05,1.7,6),trFlGeo=new THREE.BoxGeometry(.5,.3,.04);
function trVisNeu(t){const v={t,key:'',kor:new THREE.Mesh(new THREE.BufferGeometry(),trKorMat),st:[0,0,0,0],band:new THREE.LineSegments(new THREE.BufferGeometry(),trBandMat),lin:new THREE.Mesh(new THREE.BufferGeometry(),trLinMat),pf:new THREE.Group(),score:0,q:[],teer:[],bel:[],linKey:'',gemeldet:false};
  v.band.frustumCulled=v.lin.frustumCulled=v.kor.frustumCulled=false;v.band.renderOrder=5;v.kor.renderOrder=4;trG.add(v.band,v.lin,v.pf,v.kor);return v}
function trVisWeg(v){trG.remove(v.band,v.lin,v.pf,v.kor);v.kor.geometry.dispose();v.band.geometry.dispose();v.lin.geometry.dispose()}
function trSync(){const L=W.trassen||[];for(const [t,v] of trVis)if(!L.includes(t)){trVisWeg(v);trVis.delete(t)}
  for(const t of L){let v=trVis.get(t);if(!v){v=trVisNeu(t);trVis.set(t,v)}
    const key=JSON.stringify(t.p);if(v.key!==key){v.key=key;trDirty(t);v.linKey='';
      while(v.pf.children.length)v.pf.remove(v.pf.children[0]);
      for(const q of t.p){const m=new THREE.Mesh(trPfGeo,trPfMat);m.position.set(q[0],q[2]+.85,q[1]);const f=new THREE.Mesh(trFlGeo,trPfMat);f.position.set(.25,.7,0);m.add(f);v.pf.add(m)}
      const s=trKurve(t),n=s.length,pos=new Float32Array(n*12),col=new Float32Array(n*12);
      for(let i=0;i<n;i++){const q=s[i],e=s[Math.min(i+1,n-1)],nx=-q.tz,nz=q.tx;pos.set([q.x-nx*TR_B*.6,q.y+.05,q.z-nz*TR_B*.6,q.x+nx*TR_B*.6,q.y+.05,q.z+nz*TR_B*.6,q.x,q.y+.05,q.z,e.x,e.y+.05,e.z],i*12);for(let j=0;j<12;j+=3)col.set([.2,.85,.3],i*12+j)}
      const g=v.band.geometry;g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeBoundingSphere()}}}
/* Streifen von 8 m links und rechts, nur rund um den Spieler */
function trKorridor(v,o){const s=trKurve(v.t),a=[],d=[],ix=[];let z=0,vor=-9;for(let i=0;i<s.length*3-2;i++){const j=i/3|0,f=i%3/3,p=s[j],e=s[Math.min(j+1,s.length-1)],x=lerp(p.x,e.x,f),zz=lerp(p.z,e.z,f);if(Math.hypot(x-o.x,zz-o.z)>42)continue;const y=lerp(p.y,e.y,f),tx=lerp(p.tx,e.tx,f),tz=lerp(p.tz,e.tz,f);
    for(let q=0;q<TR_K;q++){const w=(q-(TR_K-1)/2)*.5,X=x-tz*w,Z=zz+tx*w,k=cell(X,Z),b=k<0?y:rhAt(X,Z);a.push(X,b+.05,Z);d.push(b-y,k<0?0:1-smooth(5.5,8,Math.abs(w)))}
    if(vor===i-1)for(let q=0;q<TR_K-1;q++){const n=(z-1)*TR_K+q,m=n+TR_K;ix.push(n,m,n+1,n+1,m,m+1)}vor=i;z++}
  const g=v.kor.geometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(a),3));g.setAttribute('dw',new THREE.BufferAttribute(new Float32Array(d),2));g.setIndex(ix)}
/* Gleichmäßiges Gefälle vom ersten zum letzten Pflock */
function trasseGlatt(){if(!playing||paused)return;const n=trNah(25);if(!n)return toast('Keine Trasse in der Nähe');const p=n[0].p;if(p.length<3)return toast('Dafür braucht es drei Pflöcke');const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const a=p[0][2],e=p[p.length-1][2],g=L[L.length-1]||1;p.forEach((q,i)=>q[2]=+lerp(a,e,L[i]/g).toFixed(2));trDirty(n[0]);changed=true;trSync();toast('Gleichmäßig '+(Math.abs(e-a)/g*100).toFixed(1).replace('.',',')+' % Gefälle')}
/* Linien als dünne Bänder 2 cm über der Fahrbahn, nur wo das Stück zu 90 % geteert ist */
function trLinien(v){return; // Linien kommen nicht mehr von allein, dafür gibt es später eine eigene Maschine
  const s=trKurve(v.t),k=v.teer.map(a=>a?1:0).join('');if(k===v.linKey)return;v.linKey=k;const pos=[],ix=[];
  const quad=(a,b,o,w)=>{const n=pos.length/3;for(const p of [a,b])for(const sg of [-1,1]){const nx=-p.tz,nz=p.tx,x=p.x+nx*(o+sg*w/2),z=p.z+nz*(o+sg*w/2);pos.push(x,rhAt(x,z)+.03,z)}ix.push(n,n+1,n+2,n+1,n+3,n+2)};
  for(let i=0;i<s.length-1;i++){if(!v.teer[i]||!v.teer[i+1])continue;quad(s[i],s[i+1],-2.15,.1);quad(s[i],s[i+1],2.15,.1);if(!(i&1))quad(s[i],s[i+1],0,.12)}
  const g=v.lin.geometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setIndex(ix);g.computeBoundingSphere()}

/* ---- Auswerten, einmal pro Sekunde ---- */
function trRechnen(v){const t=v.t,s=trKurve(t),n=s.length;v.q.length=v.teer.length=v.bel.length=n;if(n<2){v.score=0;return}
  const col=v.band.geometry.getAttribute('color');let sum=0,steil=0,fe=0,eS=0,tS=0,gS=0;
  for(let i=0;i<n;i++){const q=s[i],nx=-q.tz,nz=q.tx;let eb=0,bl=0,te=0,dv=0,c=0,fs=0,sc=0;
    for(let o=-TR_B/2;o<=TR_B/2+.01;o+=.5){const k=cell(q.x+nx*o,q.z+nz*o);if(k<0)continue;c++;const d=h[k]-q.y;dv+=d;if(Math.abs(d)<.15)eb++;const b=belag(k);if(b||comp[k]>.7)fs++;if(b>=2)sc++;if(b>=2)bl++;if(b===3)te++}
    c=c||1;eS+=eb/c;fe+=fs/c;gS+=sc/c;tS+=te/c;const lq=(eb/c+bl/c)/2;v.q[i]=lq;v.teer[i]=te/c>=.9&&eb/c>=.8;v.bel[i]=te/c>=.9?2:bl/c>=.9?1:0;sum+=lq;
    if(i<n-1)steil=Math.max(steil,Math.abs(s[i+1].y-q.y)/TR_DS);
    if(col){const r=eb/c>.85?[.45,1,.4]:[.1,.62,.25];for(let j=0;j<12;j+=3)col.array.set(r,i*12+j)}}
  v.st=[eS/n,fe/n,gS/n,tS/n];
  if(col)col.needsUpdate=true;v.score=sum/n*(1-clamp((steil-.12)*5,0,.5));trLinien(v)}
function trZahlen(v){if(NET.gast||v.t.auto)return;const t=v.t,L=v.q.length;let bz=t.bz||'';if(bz.length<L)bz=bz.padEnd(L,'0');const a=bz.split('');let geld=0,neu=0;
  for(let i=0;i<L;i++){const w=v.bel[i];if(w<1||v.q[i]<.8)continue;const b=+a[i]||0;if(w>b){geld+=(w===2?20:8)*TR_DS-(b===1?8*TR_DS:0);if(!b)neu+=TR_DS;a[i]=String(w)}}
  if(geld>0){t.bz=a.join('');t.bez=(t.bez||0)+neu;changed=true;earn(geld,v.gemeldet?'Straße weitergebaut':'Straße steht!');v.gemeldet=true}}
let trZ=0,trKT=0;const strNAME=['Glatt','Fest','Schotter','Teer'];
function strAnzeige(v){const b=$('strasse');b.hidden=!v||v.q.length<2;if(b.hidden)return;b.innerHTML='<b>Straße '+Math.round((v.q.length-1)*TR_DS)+' m</b>'+strNAME.map((n,i)=>`<span><i style="width:${Math.round(v.st[i]*100)}%"></i>${n} ${Math.round(v.st[i]*100)} %</span>`).join('')}
function trasse(dt){if(!Array.isArray(W.trassen))W.trassen=[];
  if(trVis.size!==W.trassen.length||W.trassen.some(t=>!trVis.has(t)))trSync();
  trG.visible=playing;trKT+=dt;if(trKT>.3&&playing&&!paused){trKT=0;const o=trOrt();for(const [t,v] of trVis){const nah=t.p.length>1&&t.p.some(q=>Math.hypot(q[0]-o.x,q[1]-o.z)<50);v.kor.visible=nah&&v.st[3]<.97;if(v.kor.visible)trKorridor(v,o);v.band.visible=v.st[3]<.97}}
  trZ+=dt;if(trZ<1)return;trZ=0;if(!playing||paused)return;
  const o=trOrt();let nah=null,bd=40;for(const [t,v] of trVis){trRechnen(v);for(const q of t.p){const d=Math.hypot(q[0]-o.x,q[1]-o.z);if(d<bd){bd=d;nah=v}}}
  strAnzeige(nah);if(nah&&nah.score>=.8)trZahlen(nah);else if(nah&&nah.score<.7)nah.gemeldet=false}
const trTaste=(id,f)=>{const b=$(id);if(b)b.onclick=e=>{f();e.target.blur()}};
trTaste('bPfl',pflock);trTaste('bPflHoch',()=>pflockHoch(.25));trTaste('bPflTief',()=>pflockHoch(-.25));trTaste('bTrWeg',trasseWeg);trTaste('bTrGl',trasseGlatt);
