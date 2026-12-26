/* ---------- Selber bauen: Baukran und Kelle ----------
   Auf freien Bauplätzen (bauplatz.js) baut man mit eigenen Händen, außer man lässt den Bautrupp ran (W.haus[Platz].s ist 0).
   Eine Fuhre besteht aus Packen von Teilen (o.pack). Wie weit sie ist, steckt wie immer in s.b von W.proj, darum passt es auch nach dem Laden und bei Gästen.
   Was man wie baut, sagt sbPhase(): Ziegel und die letzte Fuhre (Garten) zu Fuß mit der Kelle, alles andere mit dem Baukran.
   Baukran (bauKr): eine Sondermaschine ohne Räder, nur beim Gastgeber. Das Modell ist der Kran aus projekt.js, sbKran() stellt seinen Haken dahin, wo man ihn hinsteuert */
const SB_LAST=6; // so oft muss der Kran je Fuhre laufen
const sbStand=(u,n)=>clamp(Math.round(u/.84*n+1e-3),0,n); // u: Anteil der Fuhre, liefert die Zahl der fertigen Packen
/* Was ist dran? f Fuhre, da: Material liegt da, wie, l Packen dieser Fuhre, m wie viele davon stehen */
function sbPhase(r){const s=pjSt(r),d=r.d,o=d.p&&d.p.o;if(!d.frei||!s||s.f||s.s<BP_N||s.l===undefined||!o||!o.pack||!bpSelbst(d.p))return null;const F=o.a.fuhren.length,q=s.b/fuZeit(d)*F,f=Math.min(F-1,Math.floor(q+1e-4)),l=o.pack.filter(w=>w.f===f);return{o,F,f,l,m:q>=F-.01?l.length:sbStand(q-f,l.length),da:s.l>f,wie:o.a.fuhren[f][0]==='ziegel'||f===F-1?'kelle':'kran'}}
/* So viele Packen stehen jetzt: weiterschreiben und auszahlen. gut 0 bis 1 */
function sbSetz(r,ph,m,gut,text){const s=pjSt(r),T=fuZeit(r.d),n=ph.l.length;m=Math.min(n,m);if(m<=ph.m)return;s.b=Math.min(T-.02,T/ph.F*(ph.f+(m>=n?1:m/n*.84)));changed=true;const e=r.d.lohn*.5/ph.F*(m-ph.m)/n*(.5+gut*.5);r.sbGeld=(r.sbGeld||0)+e;if(text||m>=n){earn(Math.round(r.sbGeld),text||'Saubere Arbeit!');r.sbGeld=0}}
const sbBox=T=>{const a=[1e9,1e9,1e9],e=[-1e9,-1e9,-1e9];for(const t of T)for(let k=0;k<3;k++){a[k]=Math.min(a[k],t.a[k]);e[k]=Math.max(e[k],t.e[k])}return{a,e,c:[(a[0]+e[0])/2,(a[1]+e[1])/2,(a[2]+e[2])/2]}};
/* Lage eines Teils in die Textur: x, y, z zum Haus, Drehung um y, Größe */
function sbLage(o,t,x,y,z,w=0,g=1){const p=((t.i>>5)*64+(t.i%32)*2)*4,D=o.D;D[p]=x;D[p+1]=y;D[p+2]=z;D[p+3]=g;D[p+4]=D[p+6]=0;D[p+5]=Math.sin(w/2);D[p+7]=Math.cos(w/2);o.neu=true}

/* ---- Leuchtende Umrisse: Hier kommt das nächste Stück hin ---- */
const sbGeist=new THREE.Group(),sbGF=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:0x5dff7a,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})),sbGL=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x9dffae,transparent:true,opacity:.95,depthTest:false,fog:false}));
sbGL.renderOrder=6;sbGF.renderOrder=5;sbGeist.add(sbGF,sbGL);sbGeist.visible=false;sbGeist.traverse(o=>{o.frustumCulled=false});scene.add(sbGeist);let sbGK=null;
function sbGeistZeig(o,T,key,farbe){if(!T){sbGeist.visible=false;return}if(sbGK!==key){sbGK=key;const P=[],L=[],E=[[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]],Q=[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]];for(const t of T){const c=[];for(let i=0;i<8;i++)c.push([i&1?t.e[0]:t.a[0],i&2?t.e[1]:t.a[1],i&4?t.e[2]:t.a[2]]);for(const [a,b] of E)L.push(...c[a],...c[b]);for(const [a,b,d,e] of Q)P.push(...c[a],...c[b],...c[d],...c[a],...c[d],...c[e])}
    for(const [m,l] of [[sbGF,P],[sbGL,L]]){m.geometry.dispose();m.geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(l,3))}sbGeist.position.set(o.x,o.y,o.z);sbGeist.updateMatrixWorld(true)}
  sbGeist.visible=true;sbGF.material.color.setHex(farbe);sbGL.material.color.setHex(farbe);sbGF.material.opacity=.14+.09*Math.sin(time*5)}
/* Lot unter dem Haken: So sieht man, worüber er gerade ist */
const sbLot=new THREE.Group(),sbLM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthTest:false,fog:false});{const a=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1,6),sbLM),b=new THREE.Mesh(new THREE.RingGeometry(.55,.75,32),sbLM);a.position.y=.5;b.rotation.x=-1.5708;sbLot.add(a,b);sbLot.a=a;for(const q of [a,b]){q.renderOrder=8;q.frustumCulled=false}sbLot.visible=false;scene.add(sbLot)}

/* Seile vom Haken zu den Teilen, die weit außen hängen */
const sbSeile=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(new Float32Array(48),3)),new THREE.LineBasicMaterial({color:0x1d1b18}));sbSeile.frustumCulled=false;sbSeile.visible=false;scene.add(sbSeile);
function sbAnker(T,c){const l=[];let a=T[0];const w=(p,q)=>Math.hypot(p.c[0]-q.c[0],p.c[2]-q.c[2]);for(const t of T)if(Math.hypot(t.c[0]-c[0],t.c[2]-c[2])>Math.hypot(a.c[0]-c[0],a.c[2]-c[2]))a=t;while(a&&l.length<8){l.push(a);let m=.7;a=null;for(const t of T){const d=Math.min(...l.map(q=>w(t,q)));if(d>m){m=d;a=t}}}return l}

/* ---- Der Baukran ---- */
const bauKr=smNeu({id:'bkran',name:'Baukran',root:new THREE.Group(),stoss:[2.5,2.5,2.5,900],weit:32,auge:2,fest:1,darf:()=>false,knopf:'Ablassen',handK:'Drehen',r:null,last:null,hx:0,hy:0,hz:0,vx:0,vy:0,vz:0,tx:0,tz:0,ux:0,uz:0,win:0,soll:0,runter:false,serie:0,sagT:0,blick:null});
const sbLos=()=>{const l=bauKr.last;bauKr.last=null;if(l&&abL.includes(l.o))for(const t of l.T)if(t.st===3)abSetz(l.o,t.i)};
/* Läuft in bpTakt: steht irgendwo ein Baukran, in den man sich setzen kann? */
function sbTakt(dt){const r=smIch===bauKr?bauKr.r:pjKranR,ph=r&&r.d.frei?sbPhase(r):null,da=!!ph&&playing;if(da){bauKr.r=r;[bauKr.x,bauKr.z]=r.d.kran;bauKr.yaw=0;bauKr.kx=bauKr.kz=bauKr.v=0;bauKr.neu=true}else if(smIch===bauKr){smAb(true);schalter();hud(true)}bauKr.da=da;if(!da&&bauKr.last)sbLos();
  if(smIch!==bauKr){sbLot.visible=false;/* zu Fuß: leuchtet, wo es weitergeht */const q=!NET.duell&&sbNah(),p=q&&sbPhase(q);if(p&&p.da&&p.wie==='kelle'&&p.m<p.l.length&&!kino.T&&!BPS.an){const w=p.l[p.m];sbGeistZeig(p.o,w.T,p.o.nr+'/'+p.f+'/'+p.m,WKZ.nr===5&&sbDran(p.o,w,fuss)?0x5dff7a:0xffc640)}else sbGeistZeig()}
  sbFlug(dt);sbNetz(dt)}
bauKr.auf=()=>{const k=pjKranG,r=bauKr.r;bauKr.last=null;bauKr.serie=0;const [x,z]=r.d.kran,g=r.d.kranG,a=k.a||0,q=clamp(k.q||9,3,19)*g;bauKr.tx=bauKr.hx=x+Math.cos(a)*q;bauKr.tz=bauKr.hz=z-Math.sin(a)*q;bauKr.hy=k.y0+24*g-(k.t||9)*g;bauKr.vx=bauKr.vz=bauKr.vy=bauKr.ux=bauKr.uz=0;bauKr.blick={x:bauKr.hx,z:bauKr.hz,y:2,gy:2,v:0,yaw:0};const [u,v]=bpDr(r.d.p,.35,1);orb.yaw=Math.atan2(v,-u);orb.pitch=.6;orb.d=g>1.5?40:29};
bauKr.ab=()=>{sbLos();sbGeistZeig();sbSeile.visible=false;sbLot.visible=false;bauKr.blick=null};
bauKr.hint=()=>{const ph=bauKr.r&&sbPhase(bauKr.r),t=isTouch;if(!ph)return'Hier ist gerade nichts zu heben';if(!ph.da)return'Material ist alle. '+(t?'Absteigen':'F')+' und die nächste Fuhre holen';if(ph.wie==='kelle')return(ph.f===ph.F-1?'Der Garten kommt':'Hier wird gemauert:')+' zu Fuß dran. '+(t?'Absteigen':'F')+' steigt ab';
  if(!bauKr.last)return'Haken über das Material, dann '+(t?'Ablassen halten':'Leertaste halten');return Math.abs(Math.sin(bauKr.soll/2))>.1?(t?'Drehen':'E')+' dreht die Last, bis sie zum Umriss passt':'Über den Umriss, dann '+(t?'Ablassen halten':'Leertaste halten')};
bauKr.anz=()=>{const ph=bauKr.r&&sbPhase(bauKr.r);if(!ph)return['Baukran','',0];return['Baukran',ph.wie==='kran'&&ph.da?Math.ceil(ph.m/sbJe(ph))+' von '+Math.ceil(ph.l.length/sbJe(ph)):'',ph.m/Math.max(1,ph.l.length)]};
const sbJe=ph=>Math.max(1,Math.ceil(ph.l.length/SB_LAST));
bauKr.hand2=()=>{if(!bauKr.last)return toast('Erst was an den Haken hängen');bauKr.soll-=.7854;beep([520,600],.03);rausch(500,260,.2,.1)};
/* Der Haken soll über allem bleiben, was schon steht */
const sbHoch=ph=>{let y=2.5;for(const w of ph.o.pack)if(w.z>=1)y=Math.max(y,w.y);return y+2.4};
bauKr.takt=function(dt,ich2){const b=bauKr,r=b.r;if(!r||!pjKranG)return;const [cx,cz]=r.d.kran;b.y=hAt(cx,cz);b.root.position.set(cx,b.y,cz);if(!ich2)return;const ph=sbPhase(r);if(!ph)return;
  const g=r.d.kranG,[t,s]=smTasten(),[fx,fz]=fwd(orb.yaw),kran2=ph.da&&ph.wie==='kran',L=sbGilt(ph),run=(K.Space||ptr.alt)&&playing&&!paused,vm=L?7:9.5;
  /* Katze: läuft weich an, bleibt in Reichweite vom Ausleger */
  b.ux=damp(b.ux,(fx*t+fz*s)*vm,3.2,dt);b.uz=damp(b.uz,(fz*t-fx*s)*vm,3.2,dt);let nx=b.tx+b.ux*dt-cx,nz=b.tz+b.uz*dt-cz;const d0=Math.hypot(nx,nz)||1,q0=clamp(d0,3.4*g,19*g);b.tx=cx+nx/d0*q0;b.tz=cz+nz/d0*q0;
  /* wo hin: Material oder Ziel */const st=fuOrt(r.d),zx=L?L.x:st[0],zz=L?L.z:st[1],d=Math.hypot(b.hx-zx,b.hz-zz),gerade=L&&Math.abs(Math.sin(b.win/2))<.03&&Math.abs(Math.sin(b.soll/2))<.01;
  if(run&&d<1.5&&(!L||gerade)){/* beim Ablassen zieht es sanft in die Mitte */b.tx=damp(b.tx,zx,2.6,dt);b.tz=damp(b.tz,zz,2.6,dt)}
  /* Pendel am Seil */const seil=clamp(b.y+24*g-b.hy,3,16),n=2,e=dt/n;for(let i=0;i<n;i++){b.vx+=((b.tx-b.hx)*9.8/seil*2.2-(b.vx-b.ux)*(run?3.2:1.7))*e;b.vz+=((b.tz-b.hz)*9.8/seil*2.2-(b.vz-b.uz)*(run?3.2:1.7))*e;b.hx+=b.vx*e;b.hz+=b.vz*e}
  /* Höhe: von allein oben, Ablassen geht runter */const hl=L?L.h:0,frei2=1+sbHoch(ph)+hl+1.7;let bis=frei2;if(run){if(!L)bis=d<2.4?hAt(zx,zz)+2:hAt(b.hx,b.hz)+3;else bis=1+L.u+hl+1.7+(gerade&&d<.95?0:1.3)}
  b.vy=damp(b.vy,clamp((bis-b.hy)*2.6,run?-6.5:-5,8),6,dt);b.hy+=b.vy*dt;b.win+=(b.soll-b.win)*(1-Math.exp(-7*dt));if(b.soll<-.1){b.soll+=6.28318;b.win+=6.28318}
  if(L){const y=b.hy-1.7-L.h;sbHaengt(L.o,L.T,L.k,L.A,b.hx,b.hy,b.hz,b.win);
    sbGeistZeig(L.o,L.T,L.key,gerade?d<.95?0x5dff7a:0xb8ffd0:0xffa030);
    if(run&&gerade&&d<.95&&!L.gut&&y<1+L.u+1)L.gut=1-clamp((d-.12)/.8,0,1);if(!run)L.gut=0;
    if(run&&d<.95&&!gerade&&time>b.sagT&&b.hy<1+L.u+hl+3.2){b.sagT=time+3;toast('Erst drehen, so passt das nicht',1.8);beep([240,200],.07)}
    if(run&&gerade&&d<.5&&y<=1+L.u+.09&&sbFrei(L))sbAb(r,ph,L)}
  else{sbGeistZeig();sbSeile.visible=false;if(kran2&&run&&d<1.7&&b.hy<hAt(zx,zz)+2.7)sbAuf(r,ph)}
  /* Lot */const y0=L&&d<3?1+L.u:hAt(b.hx,b.hz)+.08,y1=b.hy-1.7-hl;sbLot.visible=playing&&!kino.T;sbLot.position.set(b.hx,y0+.05,b.hz);sbLot.a.scale.y=Math.max(.05,y1-y0);sbLot.a.position.y=Math.max(.05,y1-y0)/2;sbLM.color.setHex(L?gerade&&d<.95?0x5dff7a:0xffffff:kran2&&d<1.7?0x5dff7a:0xffffff);
  const B=b.blick||(b.blick={v:0,yaw:0}),w=L?.45:.3;B.x=lerp(b.hx,zx,w);B.z=lerp(b.hz,zz,w);B.y=B.gy=Math.max(1,(L?(b.hy-1.7-hl+1+L.u)/2:Math.min(b.hy,6)/2)-1);if(ptr.down&&!orb.drag)ptr.down=false;
  const a=Math.hypot(b.ux,b.uz)*.02+Math.abs(b.vy)*.02;crunch=Math.max(crunch,Math.min(.22,.03+a))};
/* Hat inzwischen wer anders an derselben Stelle gebaut, ist die eigene Last hinfällig */
const sbGilt=ph=>{const L=bauKr.last;if(L&&(L.o!==ph.o||L.f!==ph.f||L.m!==ph.m)){sbLos();return null}return L};
/* Material dran: die nächsten Packen dieser Fuhre, schief wie im echten Leben */
function sbAuf(r,ph){const v=bauKr.wart;if(v&&v[0]===ph.f&&v[1]===ph.m&&time<v[2])return;const T=ph.l.slice(ph.m,ph.m+sbJe(ph)).flatMap(w=>w.T);if(!T.length)return;const k=sbBox(T),o=ph.o;bauKr.last={o,T,f:ph.f,m:ph.m,A:sbAnker(T,k.c),c:k.c,x:o.x+k.c[0],z:o.z+k.c[2],u:k.a[1],h:k.e[1]-k.a[1],k,bis:ph.m+sbJe(ph),key:o.nr+'k'+ph.f+'/'+ph.m,gut:0};for(const t of T)t.st=3;bauKr.win=bauKr.soll=.7854*(1+Math.floor(Math.random()*3));bauKr.hy+=bauKr.last.h;beep([440,660],.06);klang(300,120,.2,.3,{typ:'square'});if(!bauKr.war){bauKr.war=true;toast('Hängt! '+(isTouch?'„Drehen“':'E')+' dreht die Last passend zum Umriss',3)}}
/* Steht was im Weg? */
const sbFrei=L=>{const o=L.o,k=L.k;if(L.u>3||!stossAlle().some(v=>v.x+v.b>o.x+k.a[0]&&v.x-v.b<o.x+k.e[0]&&v.z+v.b>o.z+k.a[2]&&v.z-v.b<o.z+k.e[2]))return true;if(time>bauKr.sagT){bauKr.sagT=time+3;toast('Halt, da steht noch eine Maschine drunter',2.2)}return false};
function sbAb(r,ph,L){const gut=L.gut||0,perf=gut>.72;bauKr.last=null;for(const t of L.T)t.st=0;for(const t of L.T)abSetz(L.o,t.i);bauKr.serie=perf?bauKr.serie+1:0;const x=perf?bauKr.serie>2?bauKr.serie+'× perfekt!':'Perfekt!':'Sitzt!';if(NET.gast){bauKr.wart=[ph.f,ph.m,time+3];netzSag({t:'bks',i:BPL.indexOf(r.d.p),f:ph.f,m:ph.m,g:perf?1:+(gut*.8).toFixed(2)});toast(x,1.4)}else sbSetz(r,ph,L.bis,perf?1:gut*.8,x);bauKr.win=bauKr.soll=0;
  klang(170,60,.4,.5,{typ:'triangle'});rausch(420,90,.3,.3);if(perf)beep([660,880,1175].map(f=>f*(1+Math.min(4,bauKr.serie)*.06)),.06);shake=Math.max(shake,.35);const o=L.o,k=L.k;for(let i=0;i<10;i++)puff(o.x+lerp(k.a[0],k.e[0],Math.random()),1+L.u+.2,o.z+lerp(k.a[2],k.e[2],Math.random()),1.3,0xd8d0c2,.7);if(!NET.gast)for(const w of ph.l)if(w.i<L.bis)w.z=1}
/* ---- Mehrspieler: Wer im Baukran sitzt, sagt zehnmal die Sekunde, wo Haken und Last sind. Absetzen meldet ein Gast mit bks, der Gastgeber schreibt es auf ---- */
const bkF={i:-1,nr:0,zeit:-9,p:[0,0,0,0],l:0,f:0,m:0,x:0,y:0,z:0,w:0,T:null,o:null,key:''};let sbNT=0;
const bkDa=r=>time-bkF.zeit<1.2&&r&&BPL[bkF.i]===r.d.p;
bauKr.voll=()=>{if(!bkDa(bauKr.r))return false;toast('Da sitzt schon '+(NET.leute.find(l=>l.nr===bkF.nr)?.name||'jemand')+' drin',2);return true};
function sbPost(m,nr){if(!Array.isArray(m.p)||m.p.length!==4||!m.p.every(Number.isFinite)||!BPL[m.i])return;const neu=!bkDa({d:{p:BPL[m.i]}});Object.assign(bkF,{i:m.i,nr:nr??m.nr??0,zeit:time,p:m.p,l:m.l?1:0,f:m.f|0,m:m.m|0});if(neu)[bkF.x,bkF.y,bkF.z,bkF.w]=m.p}
function sbPostSetz(m){const r=pjL.find(q=>q.d.p&&q.d.p===BPL[m.i]),ph=r&&sbPhase(r);if(ph&&ph.da&&ph.wie==='kran'&&ph.f===m.f&&ph.m===m.m&&ph.m<ph.l.length)sbSetz(r,ph,ph.m+sbJe(ph),clamp(+m.g||0,0,1),m.g>=1?'Perfekt!':'Sitzt!')}
function sbNetz(dt){const b=bauKr,F=bkF;if(NET.an&&smIch===b&&b.r&&(sbNT-=dt)<0){sbNT=.1;const ph=sbPhase(b.r);netzSag({t:'bkr',nr:NET.nr,i:BPL.indexOf(b.r.d.p),p:[b.hx,b.hy,b.hz,b.win].map(auf3),l:b.last?1:0,f:ph?ph.f:0,m:ph?ph.m:0})}
  const r=pjKranR,da=NET.an&&smIch!==b&&r&&r.d.frei&&bkDa(r),ph=da&&F.l?sbPhase(r):null,key=ph&&ph.wie==='kran'&&ph.f===F.f&&ph.m===F.m?ph.o.nr+'/'+F.f+'/'+F.m:'';if(da){const e=1-Math.exp(-9*dt);F.x+=(F.p[0]-F.x)*e;F.y+=(F.p[1]-F.y)*e;F.z+=(F.p[2]-F.z)*e;F.w+=wrap(F.p[3]-F.w)*e}
  if(key!==F.key){if(F.T&&abL.includes(F.o))for(const t of F.T)abSetz(F.o,t.i);F.key=key;F.T=null;if(smIch!==b)sbSeile.visible=false;if(key){F.T=ph.l.slice(ph.m,ph.m+sbJe(ph)).flatMap(w=>w.T);F.o=ph.o;F.k=sbBox(F.T);F.A=sbAnker(F.T,F.k.c)}}
  if(F.T)sbHaengt(F.o,F.T,F.k,F.A,F.x,F.y,F.z,F.w)}
/* Teile und Seile unter den Haken hängen */
function sbHaengt(o,T,k,A,hx,hy,hz,win){const C=k.c,u=k.a[1],c=Math.cos(win),q=Math.sin(win),y=hy-1.7-(k.e[1]-u);for(const t of T){const x=t.c[0]-C[0],z=t.c[2]-C[2];sbLage(o,t,hx-o.x+x*c+z*q,y-o.y+t.c[1]-u,hz-o.z-x*q+z*c,win)}
  const P=sbSeile.geometry.attributes.position;sbSeile.visible=true;A.forEach((t,i)=>{const x=t.c[0]-C[0],z=t.c[2]-C[2];P.setXYZ(i*2,hx,hy-.55,hz);P.setXYZ(i*2+1,hx+x*c+z*q,y+t.e[1]-u,hz-x*q+z*c)});sbSeile.geometry.setDrawRange(0,A.length*2);P.needsUpdate=true}

/* Aus projekt.js: Haken vom Modell dahin, wo er bei uns hängt */
function sbKran(k,x,y,z,g){const r=k.r,fern=smIch!==bauKr&&NET.an&&bkDa(r),bauKr2=fern?{hx:bkF.x,hy:bkF.y,hz:bkF.z}:bauKr;if(!fern&&(smIch!==bauKr||!bauKr.r||pjKranR!==bauKr.r))return bpSelbst(r.d.p);k.a=Math.atan2(-(bauKr2.hz-z),bauKr2.hx-x);k.q=clamp(Math.hypot(bauKr2.hx-x,bauKr2.hz-z)/g,3,20);k.t=clamp((24*g+y-bauKr2.hy)/g,1.2,23);return true}

/* ---- Mauern zu Fuß: Kelle an, am Bau entlanglaufen. Stein für Stein fliegt aus der Hand an seinen Platz ---- */
const sbFlieg=[];
const sbDran=(o,w,f)=>{const k=w.box||(w.box=sbBox(w.T));return Math.hypot(Math.max(0,k.a[0]+o.x-f.x,f.x-o.x-k.e[0]),Math.max(0,k.a[2]+o.z-f.z,f.z-o.z-k.e[2]))<4.2};
/* Die eigene Baustelle, neben der man steht */
const sbNah=()=>map===10&&fuss.an?pjL.find(r=>r.d.frei&&Math.abs(fuss.x-r.d.p.x)<BP_R+6&&Math.abs(fuss.z-r.d.p.z)<BP_R+6&&sbPhase(r))||null:null;
/* E zu Fuß: Steht Mauern an, nimmt er die Kelle gleich in die Hand */
function sbTaste(){if(WKZ.nr&&WKZ.nr!==5)return null;const r=sbNah(),ph=r&&sbPhase(r);if(!ph||!ph.da||ph.wie!=='kelle'){return null}const g=ph.f===ph.F-1;return WKZ.nr===5&&WKZ.an?['Aufhören',wkTaste]:[g?'Garten anlegen':'Mauern',()=>{if(WKZ.nr!==5)wkNimm(5);if(!WKZ.an)wkTaste();toast(g?'Lauf rum: Wo es leuchtet, kommt was hin':'Lauf am Bau entlang: Wo es leuchtet, wächst die Wand',2.6)}]}
let sbTipp=0;function sbKelle(dt){if((WKZ.t-=dt)>0)return;WKZ.t=.17;const r=sbNah(),ph=r&&sbPhase(r);if(!ph||!ph.da||ph.wie!=='kelle'){WKZ.an=false;if(ph)toast(ph.da?'Jetzt ist der Baukran dran':'Material ist alle, hol die nächste Fuhre',2.4);return}
  if(ph.m>=ph.l.length)return;if(!sbDran(ph.o,ph.l[ph.m],fuss)){if(time>sbTipp){sbTipp=time+5;toast('Weiter drüben geht’s weiter, da wo es leuchtet',1.8)}return}wkTu({a:'mau',i:BPL.indexOf(r.d.p)});if(NET.gast)sbMauern(r.d.p,fuss)}
const sbKlack=()=>{klang(520+Math.random()*380,260,.05,.12,{typ:'square'});rausch(1900,700,.07,.12)};
/* Beim Gastgeber: ein Schlag mit der Kelle, viele Teile gehen schneller */
function sbMauern(p,f){const r=p&&pjL.find(q=>q.d.p===p),ph=r&&sbPhase(r);if(!ph||!ph.da||ph.wie!=='kelle'||ph.m>=ph.l.length)return;const w=ph.l[ph.m],o=ph.o;if(!sbDran(o,w,f))return;const n=Math.max(1,Math.round(ph.l.reduce((a,q)=>a+q.T.length,0)/95));let k=0;for(const t of w.T){if(t.st!==3||t.fl)continue;t.fl=1;sbFlieg.push({o,t,u:0,x:f.x-o.x,y:(f.y||1)-o.y+1.2,z:f.z-o.z,h:1.2+Math.random()+Math.max(0,t.c[1]*.25)});if(++k>=n)break}if(k&&f===fuss)sbKlack();
  if(!NET.gast&&!w.T.some(t=>t.st===3&&!t.fl)&&!sbFlieg.some(q=>q.t.st===3&&q.o===o&&w.T.includes(q.t)&&q.u<.55))sbSetz(r,ph,ph.m+1,1)}
function sbFlug(dt){for(let i=sbFlieg.length-1;i>=0;i--){const q=sbFlieg[i],t=q.t;q.u+=dt*3.1;if(q.u>=1||!abL.includes(q.o)||t.st!==3){sbFlieg.splice(i,1);t.fl=0;if(!abL.includes(q.o))continue;if(t.st===3&&q.o.bau)t.st=0;abSetz(q.o,t.i);if(Math.random()<.4)puff(q.o.x+t.c[0],q.o.y+t.c[1],q.o.z+t.c[2],.8,0xd8d0c2,.4);continue}
    const u=q.u,e=u*u*(3-2*u);sbLage(q.o,t,lerp(q.x,t.c[0],e),lerp(q.y,t.c[1],e)+Math.sin(u*Math.PI)*q.h,lerp(q.z,t.c[2],e),(1-u)*5,.16+.84*u*u)}}

/* ---- Text oben und grüner Strahl ---- */
function sbText(r){const ph=sbPhase(r);if(!ph||!ph.da)return'';const [,was]=ph.o.a.fuhren[ph.f],nr=` (${ph.f+1}/${ph.F})`;if(ph.wie==='kran')return smIch===bauKr&&bauKr.r===r?'Mit dem Baukran absetzen: '+was+nr:'Steig in den Baukran für '+was+nr;const p=' '+Math.round(ph.m/ph.l.length*100)+' %';return(ph.f===ph.F-1?'Zu Fuß anlegen: ':'Zu Fuß mauern: ')+was+p+nr}
function sbHin(r){const ph=sbPhase(r);if(!ph||!ph.da)return null;if(ph.wie==='kran')return smIch===bauKr?null:r.d.kran;if(ph.m>=ph.l.length)return null;const w=ph.l[ph.m],k=w.box||(w.box=sbBox(w.T));return[ph.o.x+k.c[0],ph.o.z+k.c[2]]}
