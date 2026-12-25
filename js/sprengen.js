/* ---------- Felsen und Dynamit ----------
   Auf jeder Karte stehen ein paar Felsen, die keine Maschine bewegt. Dynamit (Taste 9) macht daraus Steine aus brecher.js, dazu einen Krater.
   Die Plätze sind ausgerechnet, gespeichert werden nur die Nummern der gesprengten Felsen in W.felsweg. Im Steinbruch (map 6) warten die Ladungen, bis einer auf Zünden drückt, und gehen dann in Reihe hoch. Im Mehrspieler zündet der Gastgeber */
const FE_MAX=26,FE_PREIS=20,FE_ZEIT=4,felsen=[],ladungen=[];let feW=null;
const feIM=new THREE.InstancedMesh(gestein(isTouch?3:4,3),mat(0xffffff,{roughness:.95,map:null}),FE_MAX),feF=new THREE.Color(),feO=new THREE.Object3D();
feIM.castShadow=feIM.receiveShadow=true;feIM.frustumCulled=false;feIM.setColorAt(0,feF);scene.add(feIM);
const feFern=(p,x,z)=>Math.max(Math.abs(x-p.x),Math.abs(z-p.z));
const feWeg=()=>Array.isArray(W.felsweg)?W.felsweg:W.felsweg=[];
/* Plätze hängen nur an Karte und Urgelände, nie am gegrabenen Boden. Sonst stünden sie nach dem Laden woanders */
function felsenNeu(){feW=W;felsen.length=0;for(const l of ladungen)l.o.visible=false;ladungen.length=0;let n0=0;
  for(const [x,z,r] of brockenListe())felsen.push({i:n0,x,z,r,y:hAt(x,z)+r*.3,b:0,f:[1.1,.95,1.05],w:hash(n0++,9)*6}); // versperren Wege und Adern
  for(let i=n0,t=0;i<FE_MAX&&t<400;t++){const nah=i-n0<2,r=nah?1.5+(i-n0)*.5:1.7+hash(t,51+map)*1.7,x=nah?(hash(t,61+map)*2-1)*38:(hash(t,61+map)*2-1)*(H-22),z=nah?YARD+10+hash(t,71+map)*28:YV+30+hash(t,71+map)*(Z1-YV-60),k=cell(x,z);
    if(map===10&&inStadt(x,z)||k<0||fix[k]||[1,5,7,8].includes(bio[k])||h0[k]<wl[k]+.5||feFern(ZONE,x,z)<16||feFern(PORTAL,x,z)<18||Math.hypot(x-BR_HEIM[0],z-BR_HEIM[1])<13||map!==7&&map!==8&&pfad[k]||GRAB&&feFern(GRAB,x,z)<17||SAEGE&&feFern(SAEGE,x,z)<20||feFern(LAGER,x,z)<18&&map!==7&&map!==8||map===9&&(hofD(x,z)<8||POSTEN.some(p=>feFern(p,x,z)<p.l+3)))continue;
    if(Math.abs(h0[k+3]-h0[k-3])+Math.abs(h0[k+3*N]-h0[k-3*N])>2.2||felsen.some(f=>Math.hypot(f.x-x,f.z-z)<12)||HARTE.some(o=>!o.dyn&&Math.hypot(o.x-x,o.z-z)<r+o.r+2)||wald.some(b=>Math.hypot(b.x-x,b.z-z)<r+1.3))continue;
    felsen.push({i,x,z,r,y:hAt(x,z)+r*.3,b:0,f:[.95+hash(i,4+map)*.35,.8+hash(i,5+map)*.35,.95+hash(i,6+map)*.3],w:hash(i,9+map)*6});i++}}
const felsDa=f=>!feWeg().includes(f.i);
/* Oberkante für den Löffel, -99 ohne Fels */
const felsOben=(x,z)=>{let m=-99;for(const f of felsen){const d=Math.hypot(f.x-x,f.z-z);if(d<f.r&&felsDa(f))m=Math.max(m,f.y+Math.sqrt(f.r*f.r-d*d)*.95)}return m};

/* ---- Knacken: Birne, Hammer und Zange kriegen Felsen auch klein (abmaschinen.js) ---- */
const felsBei=(x,y,z,r)=>{for(const f of felsen)if(Math.hypot(f.x-x,f.y-y,f.z-z)<f.r*1.04+r&&felsDa(f))return f;return null};
/* Wo ein Strahl den ersten Felsen trifft, sonst null */
function felsStrahl(o,d,max){let b=null,bd=max;for(const f of felsen){const x=f.x-o.x,y=f.y-o.y,z=f.z-o.z,t=x*d.x+y*d.y+z*d.z,q=x*x+y*y+z*z-t*t,r=f.r*1.02;if(t<0||q>r*r)continue;const w=t-Math.sqrt(r*r-q);if(w<bd&&felsDa(f)){bd=w;b=f}}return b?{d:bd,x:o.x+d.x*bd,y:o.y+d.y*bd,z:o.z+d.z*bd,f:b}:null}
/* 0 daneben, 1 getroffen, 2 geknackt. Beim Gast nur fürs Bild. takt: Dauerfeuer von Hammer und Zange, zählt nach Zeit */
function felsHau(x,y,z,r,kraft,takt){const f=felsBei(x,y,z,r*.55);if(!f)return 0;f.zit=.12;wolke(x,y,z,.9+Math.min(1.4,kraft*.004),(Math.random()-.5)*2,.4,(Math.random()-.5)*2,1.8,0xb4aca0,.4);if(NET.gast)return 1;kraft=Math.min(kraft,takt?230*Math.min(.4,time-(f.zl||0)):999);f.zl=time;f.hp=(f.hp??1)-kraft/(f.r*330);
  if(Math.random()<Math.min(1,kraft*.02))clump(x,y+.1,z,(Math.random()-.5)*5,2+Math.random()*3,(Math.random()-.5)*5,.006,.12,1,0,0);if(f.hp>0)return 1;const w=3;if(NET.an)netzSag({t:'bumm',x:auf3(f.x),y:auf3(f.y),z:auf3(f.z),g:1,s:1});felsKnack(f.x,f.y,f.z,f.r);felsBruch(f,'Felsen geknackt!',w);return 2}
function felsKnack(x,y,z,r){const n=nah(x,z,90);klang(150,42,.4,.5*n,{typ:'square'});rausch(800,120,.5,.5*n);shake=Math.max(shake,.7*n);for(let i=0;i<(isTouch?7:12);i++){const a=i*2.4;puff(x+Math.cos(a)*r*.7,y+Math.random()*r,z+Math.sin(a)*r*.7,1.6+Math.random()*1.4,0xa89c8c,1.2+Math.random())}}
/* Aus dem Felsen werden Steine für den Brecher */
function felsBruch(f,t,wucht=1){feWeg().push(f.i);let rest=Math.round(5+f.r*3);for(let i=0;rest>0;i++,rest--){const a=i*2.399+f.w,w=(2.2+Math.random()*4)/wucht,r=f.r*(.35+Math.random()*.4),s=stein(f.x+Math.cos(a)*r,f.y+.3+Math.random()*f.r,f.z+Math.sin(a)*r,.18+Math.random()**2*1.1,Math.cos(a)*w,(3.5+Math.random()*4.5)/wucht,Math.sin(a)*w);
    if(!s)for(let e=0;e<3;e++)clump(f.x,f.y+1,f.z,Math.cos(a+e)*w,5/wucht,Math.sin(a+e)*w,.12,.14,1,0,0)}
  earn(60,t);changed=true}

/* ---- Zünden ---- */
const feStab=new THREE.Group();for(const [y,z] of [[0,-.09],[0,.09],[.15,0]])cyl(.085,.5,mat(0xc8201c,{roughness:.5}),feStab,0,.1+y,z,'x',10);box(.1,.36,.34,M.dk,feStab,0,.16,0);
{const u=cyl(.06,.08,new THREE.MeshBasicMaterial({color:0xffd23a}),feStab,0,.4,0,'y',8);u.name='licht'}
const feGlut=new THREE.Sprite(new THREE.SpriteMaterial({map:dt64,color:0xffb050,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));feGlut.visible=false;scene.add(feGlut);
function dynamit(){if(!playing||paused)return;if(NET.gast)return toast('Sprengen darf nur der Gastgeber');const reihe=map===6||map===10;if(ladungen.length>=(reihe?12:5))return toast('Erst mal die hier hochgehen lassen');
  if(!frei()&&S.cash<FE_PREIS)return toast('Dynamit kostet '+eur(FE_PREIS));const o=fuss.an?fuss:V[cur],[fx,fz]=fwd(o.yaw);let best=null,bd=9;
  for(const f of felsen){if(!felsDa(f)||ladungen.some(l=>l.f===f))continue;const d=Math.hypot(f.x-o.x,f.z-o.z)-f.r;if(d<bd){bd=d;best=f}}
  /* Steht ein Haus davor? Dann klebt die Ladung an der Wand */let wand=null;if(!best&&typeof abStrahl==='function'&&abL.length)for(let i=0;i<9&&!wand;i++){const a=o.yaw+(i%2?1:-1)*Math.ceil(i/2)*.35,[p,q]=fwd(a);wand=abStrahl({x:o.x,y:(o.y||hAt(o.x,o.z))+1.1,z:o.z},{x:p,y:0,z:q},fuss.an?4.5:9)}
  let x=o.x+fx*6,z=o.z+fz*6,y;if(best){const d=Math.hypot(o.x-best.x,o.z-best.z)||1;x=best.x+(o.x-best.x)/d*best.r*.85;z=best.z+(o.z-best.z)/d*best.r*.85;y=Math.max(hAt(x,z),best.y)+best.r*.15}else if(wand){x=wand.x-(wand.x-o.x)*.02;z=wand.z-(wand.z-o.z)*.02;y=wand.y-.2}else y=hAt(x,z);
  const k=cell(x,z);if(k<0||!best&&!wand&&(fix[k]||road[k]))return toast('Hier lieber nicht');if(!frei()){S.cash-=FE_PREIS;hud(true)}
  const g=feStab.clone();g.position.set(x,y,z);g.rotation.y=o.yaw;scene.add(g);ladungen.push({o:g,f:best,haus:!!wand,x,y,z,t:FE_ZEIT,p:0,wart:reihe});changed=true;toast(reihe?ladungen.length+' von 12 Ladungen. Zünden mit '+(isTouch?'dem Knopf':'Shift + 9'):best?'Dynamit dran. Weg da!':'Dynamit liegt. Weg da!',2.4)}
function zuenden(){const l=ladungen.filter(q=>q.wart);if(!l.length||!playing||paused)return;l.forEach((q,i)=>{q.wart=false;q.t=2.2+i*.38});zuendMax=Math.max(zuendMax,l.length);toast(l.length>1?l.length+' Ladungen in Reihe. Deckung!':'Deckung!',2);beep([600,600,900],.08)}
let knallT=0;
/* Was jeder sieht und hört, auch Gäste */
function knallBild(x,y,z,gross){const d=Math.hypot(x-V[cur].x,z-V[cur].z);knall(d);shake=Math.max(shake,clamp(2.2-d/22,0,1.8));feGlut.position.set(x,y+1,z);knallT=1;feGlut.userData.g=gross*5;
  for(let i=0;i<(isTouch?16:28);i++){const a=i*2.4,r=Math.random()*gross*1.3;puff(x+Math.cos(a)*r,y+.4+Math.random()*gross*1.2,z+Math.sin(a)*r,2.4+Math.random()*2.6,i%5?0xa89c8c:0x57504a,2+Math.random()*2.4)}}
function bumm(l){const f=l.f&&felsDa(l.f)?l.f:null,R=f?f.r*.95+.6:2.5,x=f?f.x:l.x,z=f?f.z:l.z,y=f?f.y:l.y;scene.remove(l.o);if(NET.an)netzSag({t:'bumm',x:auf3(x),y:auf3(y),z:auf3(z),g:auf3(R)});knallBild(x,y,z,R);if(abL.length){abKnall(x,y+.3,z,l.haus?2.9:2.4,900);if(l.haus)return}
  // Krater: Erde fliegt als Brocken raus und landet drumherum
  const tief=f?.55:1.25,n=Math.ceil(R/C);let vol=0;const A=[0,0,0],m=cell(x,z);if(m>=0)for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const q=(i*i+j*j)*C*C/(R*R),k=m+j*N+i;if(q>=1||k<0||k>=NN||cell(x+i*C,z+j*C)<0||fix[k])continue;road[k]=0;const w=cut(k,ROCK,tief*(1-q));if(w>0){vol+=w;for(let e=0;e<3;e++)A[e]+=(CM[e]-A[e])*w/vol}comp[k]=0;wild[k]=0;mob[k]=14;wake(k)}
  vol*=C*C;const kl=isTouch?22:40;for(let i=0;i<kl;i++){const a=i*2.399,v=2.5+Math.random()*5;clump(x+Math.cos(a)*R*.5,y+.6,z+Math.sin(a)*R*.5,Math.cos(a)*v,4+Math.random()*6,Math.sin(a)*v,vol/kl,.12,...A)}
  for(const s of steine)if(s.st===FREI){const dx=s.x-x,dz=s.z-z,d=Math.hypot(dx,dz);if(d<R+6){const w=(1-d/(R+6))*9/(.6+s.v);s.a+=dx/(d||1)*w;s.c+=dz/(d||1)*w;s.b+=w*.8;s.ruh=0;s.gA=-99}}
  if(f)felsBruch(f,'Felsen gesprengt!');
  lawineLos(x,z);wald.forEach((b,i)=>{if(!b.st&&!b.dick&&Math.hypot(b.x-x,b.z-z)<R+3.5)faell(i,b.x-x,b.z-z)});
  V.forEach((v,i)=>{const dx=v.x-x,dz=v.z-z,d=Math.hypot(dx,dz)-v.rad*.5;if(d<R+5&&netzMein(v)){const w=(1-Math.max(0,d)/(R+5))*[6,5,13,5,6,5,5][i];v.kx=(v.kx||0)+dx/(d+v.rad)*w;v.kz=(v.kz||0)+dz/(d+v.rad)*w;v.v*=.3}});changed=true}

function sprengen(dt){if(feW!==W)felsenNeu();const bz=$('bZuend'),zn=ladungen.some(l=>l.wart);if(bz.hidden===zn)bz.hidden=!zn;
  for(let i=ladungen.length-1;i>=0;i--){const l=ladungen[i],a=Math.ceil(l.t*2);if(!l.wart)l.t-=dt;if(Math.ceil(l.t*2)!==a)beep([l.t<1?1200:800],.04);l.o.getObjectByName('licht').visible=l.wart?time%1>.5:l.t*(l.t<1.5?8:3)%1>.45;if(!l.f&&!l.haus)l.o.position.y=hAt(l.x,l.z);if(l.t<=0){ladungen.splice(i,1);bumm(l)}}
  knallT=Math.max(0,knallT-dt*2.6);feGlut.visible=knallT>0;if(knallT>0){feGlut.material.opacity=knallT;feGlut.scale.setScalar(feGlut.userData.g*(1.5-knallT*.8))}
  let n=0;for(const f of felsen){if(!felsDa(f))continue;const yz=hAt(f.x,f.z)+f.r*.3;if(f.y>yz+.01){f.b-=13*dt;f.y=Math.max(yz,f.y+f.b*dt);if(f.y===yz){if(f.b<-1.5){puff(f.x,f.y,f.z,2);shake=Math.max(shake,.4)}f.b=0}}else f.y=yz; // untergraben? Dann sackt er nach
    feO.position.set(f.x,f.y,f.z);feO.rotation.set(f.w*.3,f.w,f.w*.2);const g=f.r*1.18*(f.hp===undefined?1:.9+.1*f.hp);if(f.zit>0){f.zit-=dt;feO.position.x+=(Math.random()-.5)*.05;feO.position.z+=(Math.random()-.5)*.05}feO.scale.set(g*f.f[0],g*f.f[1],g*f.f[2]);feO.updateMatrix();feIM.setMatrixAt(n,feO.matrix);feIM.setColorAt(n++,feF.setHSL(.07+hash(f.i,1)*.04,.07,.2+hash(f.i,3)*.08));
    for(const v of V){if(!netzMein(v)||v.air&&v.y>f.y+f.r)continue;const dx=v.x-f.x,dz=v.z-f.z,d=Math.hypot(dx,dz)||1,m=f.r*.95+v.rad*.6;if(d<m){v.x=f.x+dx/d*m;v.z=f.z+dz/d*m;if(Math.abs(v.v)>1.5&&v===V[cur]){shake=Math.max(shake,.6);crunch=.5;if(tt<=0)toast('Den schafft nur Dynamit (Drei Punkte oder 9) oder eine Abrissmaschine',2.4)}v.v*=.5}}
    if(fuss.an){const dx=fuss.x-f.x,dz=fuss.z-f.z,d=Math.hypot(dx,dz)||1,m=f.r+.35;if(d<m){fuss.x=f.x+dx/d*m;fuss.z=f.z+dz/d*m}}}
  feIM.count=n;feIM.instanceMatrix.needsUpdate=true;feIM.instanceColor.needsUpdate=true;
  for(const v of V)if(v.kx||v.kz){const nx=v.x+v.kx*dt,nz=v.z+v.kz*dt;if(inMap(nx,nz,-4)){v.x=nx;v.z=nz}const q=Math.exp(-4*dt);v.kx*=q;v.kz*=q;if(Math.hypot(v.kx,v.kz)<.1)v.kx=v.kz=0}}
$('bZuend').onclick=e=>{zuenden();e.target.blur()};
$('bDyn').onclick=e=>{dynamit();e.target.blur()};
