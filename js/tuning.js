/* ---------- Tuning: Umbauten, die man außen an der Maschine sieht ----------
   Gespeichert: S.tun={lackKey der Maschine:[Dach, Auspuff, Front, Neon, Fahne]}, jede Zahl zeigt in TUNE[Platz].w, 0 ist nichts. Neue Umbauten nur hinten anhängen.
   Wo die Teile hinkommen, sucht tunMessen() selbst: Die Scheiben verraten, wo die Kabine sitzt, Strahlen von oben finden Dach und Haube. Gebaut wird am Ende von zeig(), danach wandert alles mit ins Bündel und kostet fast nichts.
   Die Umbauten sind nur Schmuck, der Lichtbalken und die Fernlichter machen aber wirklich heller (tunLicht) */
const TUNE=[{n:'Dach',w:[['Nichts',0],['Lichtbalken',600],['Bullenhörner',900],['Fanfaren',500],['Blaulicht-Disco',700]]},
  {n:'Auspuff',w:[['Serie',0],['Chromrohre',800],['Feuerrohre',1100]]},
  {n:'Front',w:[['Serie',0],['Schutzgitter',500],['Fernlichter',650]]},
  {n:'Neon',w:[['Aus',0],['Blau',700],['Grün',700],['Pink',700]]},
  {n:'Fahne',w:[['Keine',0],['Pirat',250],['Karo',250],['Drecksloch',250]]}];
const tunLies=o=>{const n={};if(o&&typeof o==='object'&&!Array.isArray(o))for(const k in o)if(/^[a-z0-9-]{1,20}$/.test(k)&&Array.isArray(o[k])){const l=TUNE.map((t,i)=>t.w[o[k][i]]?o[k][i]|0:0);if(l.some(q=>q))n[k]=l}return n};
const tunVon=(i,m)=>S.tun&&S.tun[lackKey(i,m)]||[0,0,0,0,0],tunGeht=(i,j)=>i!==2||j>2,tunHell=v=>{const i=V.indexOf(v),t=i<0||!v.m?[0,0,0]:tunVon(i,v.m);return 1+(t[0]===1?.6:0)+(t[2]===2?.4:0)};
const TUM={licht:new THREE.MeshStandardMaterial({color:0xfff6dc,emissive:0xffe9b0,emissiveIntensity:.9,roughness:.2}),blau:new THREE.MeshStandardMaterial({color:0x2a6bff,emissive:0x1550ff,emissiveIntensity:1.1}),rot:new THREE.MeshStandardMaterial({color:0xff3a2a,emissive:0xff2010,emissiveIntensity:1.1}),
  horn:mat(0xe9dfc6,{roughness:.45}),spitze:mat(0x2c2620,{roughness:.5}),feuer:mat(0xd8391b,{roughness:.35}),neon:[0x18a0ff,0x3dff5a,0xff3fc0].map(c=>new THREE.MeshBasicMaterial({color:c,toneMapped:false}))};
const tunFahnen=[null];
function tunFahne(nr){if(tunFahnen[nr])return tunFahnen[nr];const c=document.createElement('canvas');c.width=192;c.height=128;const g=c.getContext('2d');
  if(nr===1){g.fillStyle='#14110f';g.fillRect(0,0,192,128);g.strokeStyle=g.fillStyle='#f1ede4';g.lineWidth=11;g.lineCap='round';for(const s of [-1,1]){g.beginPath();g.moveTo(96-s*46,74);g.lineTo(96+s*46,112);g.stroke()}g.beginPath();g.arc(96,48,31,0,7);g.fill();g.fillRect(78,68,36,24);g.fillStyle='#14110f';for(const s of [-1,1]){g.beginPath();g.arc(96+s*12,50,8,0,7);g.fill()}for(const x of [86,95,104])g.fillRect(x,80,3,12);g.beginPath();g.moveTo(96,58);g.lineTo(91,67);g.lineTo(101,67);g.fill()}
  else if(nr===2)for(let x=0;x<6;x++)for(let y=0;y<4;y++){g.fillStyle=(x+y)%2?'#14110f':'#f4f1ea';g.fillRect(x*32,y*32,32,32)}
  else{g.fillStyle='#ffb700';g.fillRect(0,0,192,128);g.fillStyle='#1f1a15';g.fillRect(0,0,192,16);g.fillRect(0,112,192,16);g.font='900 46px "Saira Extra Condensed",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('DRECKSLOCH',96,66,180)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return tunFahnen[nr]=new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,roughness:.9})}
/* Alle Maße im Raum der Gruppe, die die Kabine trägt. Einmal messen je Modell */
const TUNT=[up,dz.root,bb,kp.root,wz.root,hf.root,rlVw],tunMass={},tunV=new THREE.Vector3(),tunR=new THREE.Vector3(),tunB=new THREE.Box3(),tunM=new THREE.Matrix4();
function tunMessen(i,T){T.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(T.matrixWorld).invert(),l=[],B=new THREE.Box3(),K=new THREE.Box3(),sk=T.getWorldScale(tunV).x;
  const rein=g=>{for(const c of g.children){if(!c.visible||BEWEGT.has(c)||c.userData.einzeln||c.tuning)continue;if(c.isMesh&&!c.isInstancedMesh&&!c.schild){l.push(c);if(!c.geometry.boundingBox)c.geometry.computeBoundingBox();tunB.copy(c.geometry.boundingBox).applyMatrix4(tunM.multiplyMatrices(inv,c.matrixWorld));B.union(tunB);if(c.material===M.gl&&tunB.max.y-tunB.min.y>.35)K.union(tunB)}rein(c)}};rein(T);if(!l.length)return null;
  const offen=K.isEmpty();if(offen){const x=(B.min.x+B.max.x)/2;K.set(new THREE.Vector3(x-.5,B.max.y-1,-.5),new THREE.Vector3(x+.5,B.max.y,.5))}
  const strahl=(x,y,z,dx,dy)=>{tunR.set(dx,dy,0).transformDirection(T.matrixWorld);schR.set(tunV.set(x,y,z).applyMatrix4(T.matrixWorld),tunR);schR.far=30*sk;const e=schR.intersectObjects(l,false)[0];return e?e.distance/sk:null},oben=(x,z)=>{const d=strahl(x,B.max.y+1,z,0,-1);return d===null?null:B.max.y+1-d};
  const cx=(K.min.x+K.max.x)/2,cz=(K.min.z+K.max.z)/2,b=K.max.z-K.min.z;
  // Dach: häufigste Höhe über der Kabine, einzelne Lampen und Auspuffrohre zählen so nicht
  const dach=[-.3,-.1,.1,.3].flatMap(q=>[-.34,0,.34].map(w=>oben(cx+q*(K.max.x-K.min.x),cz+w*b))).filter(q=>q!==null).sort((a,b)=>a-b),dy=dach.length?dach[dach.length>>1]:K.max.y;
  // Haube hinter oder vor der Kabine: Platz für Rohre links und rechts
  let rohr=null;for(const x of [K.min.x-.38,K.min.x-.6,K.min.x-.85,K.max.x+.5,K.max.x+.9]){const p=[];for(const s of [-1,1])for(const w of [.42,.32,.2]){const z=clamp(s*w*(B.max.z-B.min.z),B.min.z+.15,B.max.z-.15),y=oben(x,z);if(y!==null&&y<dy-.25&&y>B.min.y+.25){p.push([x,y,z]);break}}if(p.length===2){rohr=p;break}}
  if(!rohr)rohr=[-1,1].map(q=>[K.min.x-.2,K.min.y-.3,cz+q*b*.4]); // zwischen Fahrerhaus und Mulde ist es eng, da stehen sie direkt an der Rückwand
  return{K,B,cx,cz,b,dy,rohr,offen}}
const tunWeg=T=>{const l=[];T.traverse(o=>{if(o.tuning)l.push(o)});for(const o of l){o.parent.remove(o);o.traverse(q=>{if(q.geometry)q.geometry.dispose()})}};
/* Läuft am Ende von zeig(), die Maschine liegt dann in Einzelteilen da */
function tunAn(i,m){const T=TUNT[i],W0=V[i].root;tunWeg(W0);const t=tunVon(i,m);if(!t.some(q=>q))return;const a=tunMass[i+m.id]||(tunMass[i+m.id]=tunMessen(i,T));if(!a)return;
  const g=new THREE.Group();g.tuning=true;T.add(g);const {K,B,cx,cz,b,dy,offen}=a,s=clamp(b/1.5,.6,1.5),vorn=K.max.x;
  if(tunGeht(i,0)){const x=cx+(K.max.x-K.min.x)*.22;
    if(t[0]===1){box(.16,.05,b*.9,M.dk,g,x,dy+.1*s,cz);for(const q of [-.36,.36])box(.06,.1*s,.06,M.st,g,x,dy+.05*s,cz+q*b);for(let k=0;k<5;k++){const z=cz+(k-2)*b*.185;cyl(.095*s,.12,M.dk,g,x,dy+.21*s,z,'x',14);cyl(.08*s,.02,TUM.licht,g,x+.065,dy+.21*s,z,'x',14)}}
    else if(t[0]===2){cyl(.09*s,b*.5,M.st,g,x,dy+.08*s,cz,'z',12);for(const q of [-1,1]){const k=new THREE.CatmullRomCurve3([[0,.08,.24],[.02,.1,.55],[.06,.26,.8],[.14,.56,.86]].map(([u,v,w])=>new THREE.Vector3(x+u*s,dy+v*s,cz+q*w*s*.8)));for(let n=0;n<7;n++){const p=k.getPoint(n/7),e=k.getPoint((n+1)/7),r=(.1-.012*n)*s,o=new THREE.Mesh(new THREE.CylinderGeometry(r-.012*s,r,p.distanceTo(e)+.02,10),n>4?TUM.spitze:TUM.horn);o.position.copy(p).add(e).multiplyScalar(.5);o.quaternion.setFromUnitVectors(UP,e.sub(p).normalize());g.add(o)}}}
    else if(t[0]===3)for(const [z,l] of [[-.2,.75],[0,.95],[.2,.62]]){const zz=cz+z*b*.9;cyl(.03*s,l*s,M.ch,g,x-.1,dy+.13*s,zz,'x',12);const k=new THREE.Mesh(new THREE.CylinderGeometry(.095*s,.03*s,.22*s,16,1,true),M.ch);k.rotation.z=-Math.PI/2;k.position.set(x-.1+l*s/2+.1*s,dy+.13*s,zz);g.add(k);box(.06,.12*s,.05,M.dk,g,x-.2,dy+.06*s,zz)}
    else if(t[0]===4){box(.26*s,.07,b*.8,M.dk,g,x,dy+.05,cz);for(let k=0;k<6;k++)box(.22*s,.13*s,b*.11,k%2?TUM.rot:TUM.blau,g,x,dy+.085+.065*s,cz+(k-2.5)*b*.13)}}
  if(tunGeht(i,1)&&t[1]&&a.rohr)for(const [x,y,z] of a.rohr){const o=dy+.35*s-y,r=(t[1]===2?.1:.075)*s,c=t[1]===2?TUM.feuer:M.ch;cyl(r,o,c,g,x,y+o/2,z,'y',16);cyl(r*1.35,.08,M.dk,g,x,y+.04,z,'y',16);for(const q of [.35,.65])cyl(r*1.12,.05,t[1]===2?M.dk:M.st,g,x,y+o*q,z,'y',16);const k=cyl(r*1.02,.3*s,t[1]===2?M.dk:M.ch,g,x-.07*s,y+o+.09*s,z,'y',16);k.rotation.z=.6;if(t[1]===2)for(let n=0;n<4;n++)cyl(r*1.03,.03,M.or,g,x,y+o*(.72+n*.06),z,'y',16)}
  if(tunGeht(i,2)&&t[2]&&!(offen&&t[2]===1)){const u=K.min.y,hh=K.max.y-u,x=vorn+.12;
    if(t[2]===1){for(const q of [-1,1]){cyl(.03,hh+.1,M.dk,g,x,u+hh/2,cz+q*b*.47,'y',8);for(const y of [u+.04,u+hh-.04])box(.2,.04,.04,M.dk,g,x-.08,y,cz+q*b*.47)}for(let k=0;k<8;k++)cyl(.013,b*.94,M.dk,g,x,u+.02+k*hh/7,cz,'z',6);for(let k=1;k<4;k++)cyl(.013,hh,M.dk,g,x+.015,u+hh/2,cz+(k/4-.5)*b*.94,'y',6)}
    else for(const q of [-1,1]){cyl(.15*s,.12,M.ch,g,x-.02,dy-.02,cz+q*b*.3,'x',20);cyl(.125*s,.02,TUM.licht,g,x+.05,dy-.02,cz+q*b*.3,'x',20);box(.22,.04,.05,M.dk,g,x-.12,dy+.02,cz+q*b*.3)}}
  if(t[4]){const z=(i===2?0:cz-Math.sign(cz||1)*b*.42),x=i===2?B.min.x+.12:K.min.x+.1,y0=i===2?(B.min.y+B.max.y)/2:dy,L=i===2?1.1:1.5*s,f=i===2?.42:.72*s;cyl(.018*s,L,M.ch,g,x,y0+L/2,z,'y',8);cyl(.035*s,.05,TUM.rot,g,x,y0+L,z,'y',8);
    // Das Tuch hat Falten, damit es nicht wie ein Brett aussieht
    const q=new THREE.PlaneGeometry(f,f*.66,8,1),p=q.attributes.position;for(let k=0;k<p.count;k++){const w=(p.getX(k)/f+.5);p.setZ(k,Math.sin(w*7)*.07*f*w);p.setY(k,p.getY(k)-w*w*.06*f)}q.computeVertexNormals();const o=new THREE.Mesh(q,tunFahne(t[4]));o.rotation.y=Math.PI;o.position.set(x-f/2-.01,y0+L-f*.36,z);g.add(o)}
  shade(g);
  if(t[3]){const N=TUM.neon[t[3]-1],n=new THREE.Group();n.tuning=true;W0.add(n);const [l,w]=PK_L[i],y=i===2?.3:.42;if(i===2)for(const q of [-1,1])cyl(.022,.7,N,n,0,.42,q*.12,'x',8);else{for(const q of [-1,1])cyl(.035,l*1.5,N,n,0,y,q*(w+.03),'x',8);for(const q of [-1,1])cyl(.035,w*1.5,N,n,q*l*.98,y,0,'z',8)}
    const c=new THREE.Mesh(tunScheinG,tunSchein[t[3]-1]);c.rotation.x=-Math.PI/2;c.position.y=.09;c.scale.set(l*2+1.6,w*2+1.6,1);n.add(c)}}
/* Der Schein auf dem Boden: ein weicher Fleck, der nur Licht dazugibt */
const tunScheinG=new THREE.PlaneGeometry(1,1),tunSchein=TUM.neon.map(m=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),v=g.createRadialGradient(32,32,6,32,32,32),f='#'+m.color.getHexString();v.addColorStop(0,f);v.addColorStop(.55,f+'88');v.addColorStop(1,f+'00');g.fillStyle=v;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false})});

/* ---- Beim Händler: ansehen kostet nichts, lad.tun ist nur die Vorschau ---- */
const tunSchau=(i,m)=>lad.tun||tunVon(i,m),tunPreis=(i,m)=>{const a=tunVon(i,m);return tunSchau(i,m).reduce((s,q,j)=>s+(q&&q!==a[j]?preis(TUNE[j].w[q][1]):0),0)},tunNeu=(i,m)=>tunSchau(i,m).some((q,j)=>q!==tunVon(i,m)[j]);
const tunHtml=(i,m)=>i===7?'':`<details class="tun" ${lad.tunAuf?'open':''}><summary>Tuning</summary>${TUNE.map((t,j)=>tunGeht(i,j)?`<div class="lw"><span>${t.n}</span><div class="tunw">${t.w.map((w,k)=>`<button data-tn="${j},${k}" aria-pressed="${tunSchau(i,m)[j]===k}" title="${w[1]&&!frei()?eur(preis(w[1])):'Kostet nichts'}">${w[0]}</button>`).join('')}</div></div>`:'').join('')}</details>`;
const tunKnopf=(i,m)=>{if(i===7||!hat(m)||!lad.tun||!tunNeu(i,m))return'';const c=tunPreis(i,m);return`<button class="go" data-tu="tun" ${NET.gast||S.cash<c?'disabled':''}>${NET.gast?'Umbauen darf der Gastgeber':'Umbauen'+(c?', '+eur(c):'')}</button>`};
/* Die Vorschau tauscht S.tun kurz aus, gespeichert wird dabei nichts */
function tunSehen(j,k){const i=lad.art,m=lad.wahl,l=tunSchau(i,m).slice();l[j]=k;lad.tun=l;tunTeller();ladenMalen()}
function tunTeller(){if(!lad.r)return;const i=lad.art,m=lad.wahl,s=S.tun;if(lad.tun)S.tun={...s,[lackKey(i,m)]:lad.tun};try{aufTeller(i,m)}finally{S.tun=s}if(V[i].m===m){roh(i);zeig(i,m);bak(i)}}
function tunKaufen(){const i=lad.art,m=lad.wahl,c=tunPreis(i,m);if(!lad.tun||!hat(m)||NET.gast||S.cash<c||!tunNeu(i,m))return;S.cash-=c;S.tun=tunLies({...S.tun,[lackKey(i,m)]:lad.tun});lad.tun=null;for(const k in lad.fotos)if(k.includes(i+m.id+'-'))delete lad.fotos[k];
  if(V[i].m===m)nimm(i,m.id);for(const p of PARK)if(p.i===i&&p.id===m.id)pkBild(p);document.querySelectorAll('#cars button')[i]?.removeAttribute('data-bild');fotos(i);bildchen();lad.b=0;aufTeller(i,m);beep([440,550,660,880],.08);rausch(1400,900,.4,.25);toast('Umbau ist dran!')}
/* Mitspieler bekommen die Umbauten des Gastgebers */
function tunNetz(o){const n=tunLies(o);if(JSON.stringify(n)===JSON.stringify(tunLies(S.tun)))return;S.tun=n;for(const k in lad.fotos)delete lad.fotos[k];V.forEach((v,i)=>nimm(i,v.m.id,true));for(const p of PARK)pkBild(p);document.querySelectorAll('#cars button').forEach(b=>b.removeAttribute('data-bild'));bildchen()}
S.tun=tunLies(S.tun);V.forEach((v,i)=>{if(tunVon(i,v.m).some(q=>q)){roh(i);zeig(i,v.m);bak(i)}}); // beim Laden der Seite standen die Maschinen schon da, bevor es die Umbauten gab
