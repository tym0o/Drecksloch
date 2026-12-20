/* ---------- Planierlöffel mit Tiltrotator, Sollhöhe und Tiefenanzeige ----------
   ex.loe: 0 Tieflöffel, 1 Planierlöffel. ex.kipp neigt die Schneide seitlich, ex.ldreh dreht den Löffel um die Hochachse.
   ex.soll: gesteckte Sollhöhe in Metern oder null. Ohne eigene Sollhöhe gilt die Trasse oder der Platz aus einem Auftrag */
Object.assign(ex,{loe:0,kipp:0,ldreh:0,soll:null,planY:0});
const tiltQ=new THREE.Quaternion(),tiltA=new THREE.Vector3();
function loeffelUm(n=1-ex.loe){if(n&&ex.load>cap())ex.load=cap();ex.loe=n;ex.p=-1;bkT.visible=!n;bkP.visible=!!n;if(!n)ex.kipp=ex.ldreh=0;knoepfe()}
function loeffelTaste(){if(!playing||paused||fuss.an||cur!==0)return;loeffelUm();beep(ex.loe?[300,420]:[420,300],.05);toast(ex.loe?'Planierlöffel dran':'Tieflöffel dran');hud(true)}
function sollTaste(){if(!playing||paused||fuss.an||cur!==0)return;if(ex.soll!==null){ex.soll=null;toast('Sollhöhe weg')}
  else{let x=aim.x,z=aim.z;if(isPro()||innen()){lv.set(LB,0,0).applyMatrix4(bk.matrixWorld);x=lv.x;z=lv.z}ex.soll=+hAt(x,z).toFixed(2);toast('Sollhöhe gesetzt')}beep([700],.05);knoepfe();hud(true)}
/* Punkt und Komma verstellen die Sollhöhe, solange kein Pflock daneben steht */
function sollHoch(d){if(cur!==0||fuss.an||ex.soll===null||trNah(4))return false;ex.soll=+(ex.soll+Math.sign(d)*.1).toFixed(2);toast('Soll '+vorz(ex.soll-ex.gy)+' m',1);return true}
const vorz=n=>(n<-.004?'−':n>.004?'+':'')+Math.abs(n).toFixed(2).replace('.',',');
function sollHier(x,z){if(ex.soll!==null)return ex.soll;const j=W.jetzt;if(j&&aufAn()){const a=aufInfo(j.id,map);if(a.tp==='planieren'&&Math.abs(x-j.x)<=a.menge/2+1&&Math.abs(z-j.z)<=a.menge/2+1)return j.solh}return trasseHoehe(x,z)}

/* Neigen und Drehen. Die Achsen liegen immer waagerecht und senkrecht, egal wie weit der Löffel eingedreht ist */
function tiltrotator(on,dt){if(ex.loe){const a=on?clamp((K.kipL?1:0)-(K.kipR?1:0)+pad.kipp,-1,1):0,sh=shiftAn(),p=on&&sh&&hebelT(),u=p?(K.ArrowUp?1:0)-(K.ArrowDown?1:0):0,q=p?(K.ArrowLeft?1:0)-(K.ArrowRight?1:0):0;
    ex.ldreh=clamp(ex.ldreh+clamp((sh?a:0)+q,-1,1)*1.2*dt,-1.2,1.2);ex.kipp=clamp(ex.kipp+clamp((sh?0:a)+u,-1,1)*.65*dt,-.6,.6);if(!a&&!on)return tiltSetzen()}
  tiltSetzen()}
function tiltSetzen(){const p=ex.phi,c=Math.cos(p),s=Math.sin(p);tiltA.set(c,-s,0);bk.quaternion.setFromAxisAngle(tiltA,ex.kipp);tiltA.set(s,c,0);bk.quaternion.multiply(tiltQ.setFromAxisAngle(tiltA,ex.ldreh))}

/* Schneide zieht ab, was über der Höhe liegt, und füllt Dellen aus dem Löffel auf. auto: der Arm fährt die Bahn von allein */
const planZ=new Map();
function planSchnitt(auto){const g=ex.g,[cx,cz]=fwd(ex.yaw+ex.slew);lv.set(LB,0,0).applyMatrix4(bk.matrixWorld);const mx=lv.x,my=lv.y,mz=lv.z,so=sollHier(mx,mz),zi=auto?so??ex.planY:so!==null&&Math.abs(my-so)<.3?so:my;
  if(auto&&Math.abs(my-zi)>.35)return 0;ex.tip=[mx,my,mz];planZ.clear();const n=Math.ceil(16*Math.max(1,g));
  for(let i=0;i<=n;i++){lv.set(LB,0,-1.25+2.5*i/n).applyMatrix4(bk.matrixWorld);const y=zi+lv.y-my;for(const r of [0,.3]){const k=cell(lv.x+cx*r,lv.z+cz*r);if(k>=0&&!planZ.has(k))planZ.set(k,y)}}
  let got=0;for(const [k,y] of planZ){if(fix[k]&&loose[k]<.01)continue;const d=h[k]-y;
    if(d>0){const q=cut(k,y,bio[k]===3&&loose[k]<.02?.012:.14);if(q>0){got+=q;if(bio[k]===3)W.rock=(W.rock||0)+q;const a=CM[0],b=CM[1],c=CM[2],r=clamp(cap()-ex.load,0,q);if(r>0)fillUp(ex,r,a,b,c);if(q>r){const v=cell(-H+k%N*C-cx*.9,Z0+(k/N|0)*C-cz*.9);if(v>=0)put(v,(q-r)/(C*C),a,b,c)}depth=Math.max(depth,h0[k]-h[k])}}
    else if(d<-.004&&d>-.5&&ex.load>.005){const m=Math.min(-d,.12,ex.load/(C*C));put(k,m,ex.mx[0],ex.mx[1],ex.mx[2]);ex.load=Math.max(0,ex.load-m*C*C)}
    if(Math.abs(h[k]-y)<.06){if(comp[k]<.46||wild[k]>0){comp[k]=Math.max(comp[k],.46);wild[k]=0;wake(k)}mob[k]=0}}
  return got}

/* ---------- Sollebene im Gelände: wo sie rausschaut, fehlt Erde ---------- */
const sollM=new THREE.Group();sollM.visible=false;scene.add(sollM);
{const p=new THREE.Mesh(new THREE.PlaneGeometry(22,22).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x35d0ff,transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide,fog:false}));p.renderOrder=4;const r=new THREE.GridHelper(22,11,0x9fe9ff,0x9fe9ff);r.material.transparent=true;r.material.opacity=.5;r.material.depthWrite=false;r.renderOrder=4;sollM.add(p,r)}

/* ---------- Tiefenanzeige: Arm und Boden von der Seite, wie auf dem Bildschirm im echten Bagger ---------- */
const tiefeC=$('tiefe');let tiefeT=0;
function profil(c){const g=c.getContext('2d'),s=c.width/320,ge=ex.g,q=17/ge,X=r=>62+r*q,Y=y=>118-(y-ex.gy)*q,[cx,cz]=fwd(ex.yaw+ex.slew),f='"Saira Extra Condensed",Impact,sans-serif';
  g.setTransform(s,0,0,s,0,0);g.fillStyle='#10171b';g.fillRect(0,0,320,200);
  lv.set(LB,0,0).applyMatrix4(bk.matrixWorld);const ey=lv.y,er=Math.hypot(lv.x-ex.x,lv.z-ex.z),so=sollHier(lv.x,lv.z);
  g.save();g.beginPath();g.rect(0,34,320,124);g.clip();
  const bahn=(fn)=>{g.beginPath();g.moveTo(0,200);for(let x=0;x<=320;x+=5){const r=(x-62)/q;g.lineTo(x,Y(fn(ex.x+cx*r,ex.z+cz*r)))}g.lineTo(320,200);g.closePath()};
  bahn((x,z)=>{const w=wlAt(x,z);return Math.max(w,hAt(x,z)-.02)});g.fillStyle='#2f86b0';g.fill();bahn(hAt);g.fillStyle='#b8702f';g.fill();g.strokeStyle='#e0a05c';g.lineWidth=2;g.stroke();
  if(so!==null){g.strokeStyle='#35d0ff';g.lineWidth=2;g.setLineDash([7,5]);g.beginPath();g.moveTo(0,Y(so));g.lineTo(320,Y(so));g.stroke();g.setLineDash([])}
  g.fillStyle='#3b4348';g.fillRect(X(-1.7*ge),Y(ex.gy+.9*ge),3.4*17,.9*17);g.fillStyle='#ffb700';g.fillRect(X(-2*ge),Y(ex.gy+2.2*ge),2.6*17,1.25*17);g.fillRect(X(0),Y(ex.gy+3.1*ge),1.2*17,17);
  const a=ex.a1+(ex.pitch||0)*Math.cos(ex.slew),b=a+ex.a2,p0=[1.15*ge,ex.gy+2*ge],p1=[p0[0]+L1*ge*Math.cos(a),p0[1]+L1*ge*Math.sin(a)],p2=[p1[0]+L2*ge*Math.cos(b),p1[1]+L2*ge*Math.sin(b)];
  g.strokeStyle='#ffb700';g.lineCap=g.lineJoin='round';g.lineWidth=9;g.beginPath();g.moveTo(X(p0[0]),Y(p0[1]));g.lineTo(X((p0[0]+p1[0])/2-.5*ge*Math.sin(a)),Y((p0[1]+p1[1])/2+.5*ge*Math.cos(a)));g.lineTo(X(p1[0]),Y(p1[1]));g.lineTo(X(p2[0]),Y(p2[1]));g.stroke();
  const w=b+ex.a3,pt=(x,y)=>[X(p2[0]+ge*(x*Math.cos(w)-y*Math.sin(w))),Y(p2[1]+ge*(x*Math.sin(w)+y*Math.cos(w)))];g.fillStyle='#e8ecee';g.beginPath();(ex.loe?[[0,0],[-.1,.4],[.6,.66],[LB,0]]:[[0,0],[-.1,.5],[.55,1],[1.1,.8],[LB,0]]).forEach((v,i)=>g[i?'lineTo':'moveTo'](...pt(...v)));g.fill();g.restore();
  g.textBaseline='middle';g.textAlign='left';g.fillStyle='#8fa3ab';g.font='900 20px '+f;g.fillText('TIEFE',12,18);g.fillText('REICHWEITE',196,172);g.fillText(so===null?ex.loe?'NEIGUNG':'LÖFFEL':'BIS SOLL',12,172);
  g.textAlign='right';g.fillStyle='#fff';g.font='900 30px '+f;g.fillText(vorz(ey-ex.gy)+' m',308,19);g.font='900 24px '+f;g.fillText(er.toFixed(1).replace('.',','),308,172);
  if(so===null){g.fillText(ex.loe?Math.round(ex.kipp*57)+'°':de(ex.load)+' m³',176,172)}else{const d=so-ey,ok=Math.abs(d)<.05;g.fillStyle=ok?'#6fe05a':'#35d0ff';g.fillText((ok?'✓ ':d>0?'▲ ':'▼ ')+Math.abs(d).toFixed(2).replace('.',','),176,172)}
  g.fillStyle='#2a363c';g.fillRect(0,192,320,8);const v=clamp(ex.load/cap(),0,1);g.fillStyle=v>.95?'#ff5a1f':'#ffb700';g.fillRect(0,192,320*v,8)}
function loeffelBild(dt){const tr=!(W.trassen&&W.trassen.length);for(const b of trKnopf)if(b.hidden!==tr)b.hidden=tr;
  const on=playing&&cur===0&&!fuss.an,so=on&&ex.soll!==null;sollM.visible=so;if(so)sollM.position.set(Math.round(ex.x/2)*2,ex.soll+.015,Math.round(ex.z/2)*2);
  const an=on&&!cab&&(ex.loe===1||ex.soll!==null);if(tiefeC.hidden===an)tiefeC.hidden=!an;if(an&&(tiefeT-=dt)<0){tiefeT=.08;profil(tiefeC)}}
const trKnopf=['bPflHoch','bPflTief','bTrGl','bTeer','bTrWeg'].map($); // erst zu sehen, wenn es eine Trasse gibt
function knoepfe(){const b=cur===0&&!fuss.an;$('bLoeffel').hidden=$('bSoll').hidden=!b;$('bLoeffel').setAttribute('aria-pressed',!!ex.loe);$('bSoll').setAttribute('aria-pressed',ex.soll!==null);$('bKipL').hidden=$('bKipR').hidden=!b||!ex.loe;$('bLangsam').hidden=!b||isPro()||!!ex.loe;$('bLangsam').setAttribute('aria-pressed',!!ex.langsam);$('bHebel').hidden=!b;$('bHebel').textContent=S.pro?(isTouch?'Finger statt Hebel':'Maus statt Hebel'):'Zwei Hebel';$('bBr').hidden=fuss.an}

for(const [id,f] of [['bLoeffel',loeffelTaste],['bSoll',sollTaste],['bPumpe',pumpe]])$(id).onclick=e=>{f();e.target.blur()};
for(const [id,k] of [['bKipL','kipL'],['bKipR','kipR']]){const b=$(id);b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);K[k]=true});for(const t of ['pointerup','pointercancel'])b.addEventListener(t,()=>{K[k]=false;b.blur()})}
/* Nach Buchstabe, nicht nach Taste, damit Z, Y und X auf jeder Tastatur stimmen */
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||!playing||paused||/INPUT|TEXTAREA/.test(e.target.tagName))return;const c=e.key.toLowerCase();
  if(c==='y')K.kipL=true;if(c==='x'&&!cheat.flug)K.kipR=true;if(e.repeat)return;if(c==='o')loeffelTaste();if(c==='z')sollTaste();if(e.code==='Digit8'||e.code==='Numpad8')pumpe()});
addEventListener('keyup',e=>{const c=e.key.toLowerCase();if(c==='y')K.kipL=false;if(c==='x')K.kipR=false});
