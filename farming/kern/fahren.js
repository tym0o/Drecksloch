/* ---------- Drecksloch-Farming: Steuerung, Fahrphysik, Koppeln, Kamera ----------
   Gerechnet wird in echten Einheiten: t, kN, kW, m/s. Motorleistung, Gänge, Haftung je Boden, Rollwiderstand, Hangabtrieb und der Zug vom Gerät
   ergeben zusammen das Tempo. Darum zieht der kleine Rote den großen Grubber eben nicht.
   drin: Maschine, in der man sitzt (oder null), fuss: die Figur. Eingaben stehen in K (Tasten), joy (Stick) und ped (Pedale und Lenkung am Touch) */
let cur=0,playing=false,paused=false,cab=false,drin=null,shake=0,time=0;
const K={},joy={x:0,y:0},ped={gas:0,br:0,lenk:0},orb={yaw:.9,pitch:.34,d:11,hold:0,drag:false},look=new THREE.Vector3(),cv=$('view'),pts=new Map(),bild={h:innerHeight};let gest=null;
const V=[],bi={air:false},BR={lauf:0},steine=[],tot=()=>!drin||drin.aus,ohr={x:0,z:0,v:0,w:0,load:0,m:{ton:1,laut:1}};V[0]=V[1]=ohr; // das, was ton.js hören will
const ort=(v,a,b)=>{const [fx,fz]=fwd(v.yaw);return[v.x+fx*a-fz*b,v.z+fz*a+fx*b]};

/* ---- Boden: Haftung und Rollwiderstand ---- */
const BOD={teer:[.95,.013],beton:[.9,.014],wiese:[.7,.035],weg:[.66,.04],matsch:[.46,.085],acker:[.62,.075],gepfluegt:[.54,.105],wasser:[.4,.2]};
function bodenArt(x,z){if(deckY(x,z)>-50)return BOD.beton;const k=cell(x,z);if(k<0)return BOD.wiese;if(h[k]<WASSER)return BOD.wasser;if(road[k])return BOD.teer;if(fnr[k])return fz[k]===Z_PFLUG?BOD.gepfluegt:fz[k]===Z_WIESE?BOD.wiese:BOD.acker;if(bio[k]===4)return BOD.beton;return pfad[k]===2?BOD.matsch:pfad[k]?BOD.weg:BOD.wiese}
const ladT=m=>(m.load||0)*(m.d.art==='ballenwagen'?250:m.ware==='gras'||m.ware==='heu'||m.ware==='stroh'?.16:m.ware==='haecksel'||m.ware==='misch'?.32:m.ware==='silage'||m.ware==='mist'?.6:m.ware==='guelle'?1:.75)/1000;
const ladTb=m=>m.d.art==='ballenwagen'?m.ballenA.length*(m.d.holz?.42:.28):ladT(m);

/* Welches Gerät arbeitet? Beim Lader ist vorn nur Werkzeug dran, da zählt, was hinten hängt */
const werkG=v=>v.lader?v.hinten:v.kopf||v.hinten;
/* Welches Werkzeug passt vorn? */
const kopfArt=d=>d.lader?'lader':d.werk==='hack'||d.werk==='ruebe'?d.werk:'korn',kopfVon=v=>v.lader?'lader':v.d.haeck?'hack':v.d.roder?'ruebe':v.d.kat==='drescher'?'korn':'';
/* ---- Ein Schritt Fahren. e={gas -1..1, lenk -1..1 (1 rechts), bremse} ---- */
function fahrStep(v,e,dt){const d=v.d,G=v.hinten,kopf=v.kopf,bd=bodenArt(v.x,v.z),mu=d.raupe?Math.max(.74,bd[0]):bd[0],rollw=d.raupe?.035+bd[1]*.3:bd[1],zugG=G&&G.d.an==='zug',last=d.t+ladT(v)+(kopf?kopf.d.t:0)+(G?G.d.t+ladTb(G):0),trieb=d.t*.92+ladT(v)*.8+(kopf?kopf.d.t:0)+(G&&!zugG?G.d.t+ladTb(G):G?ladTb(G)*.12:0);
  const acker=!!feldBei(v.x,v.z);let gas=v.tank>0&&!v.aus?e.gas:0,vmax=d.vmax/3.6;const A=arbeitet(v);if(A)vmax=Math.min(vmax,A/3.6);
  if(v.temp&&e.bremse)v.temp=0;if(v.temp){if(e.gas<-.2)v.temp=0;else if(gas<.1){const soll=Math.min(v.temp/3.6,vmax);gas=clamp((soll-v.v)*1.6+.12,0,1)}}
  const sp=Math.abs(v.v),fw=v.v>.15||v.v>-.15&&gas>=0,gegen=gas*v.v<0&&sp>.35;let P=d.ps*.735*.88*(d.kat==='drescher'&&v.kopf&&v.kopf.lauf?.8:1)*(1-.35*Math.max(0,(v.schaden||0)-.35));
  let F=0;if(gas&&!gegen){const ziel=(gas>0?vmax:Math.max(2.6,vmax*.42))*Math.min(1,Math.abs(gas)*1.02),voll=Math.min(P/Math.max(sp,.9),d.t*9.2);F=voll*clamp((ziel-sp)*1.4,0,1)*Math.sign(gas)}
  const haft=mu*trieb*9.81;v.schl=damp(v.schl,clamp((Math.abs(F)-haft*.82)/(haft*.35),0,1),8,dt);F=clamp(F,-haft,haft);
  /* Widerstand: Rollen, Luft, Gerät im Boden, Hang */
  let wid=rollw*last*9.81*(1+.25*(1-v.tank?0:0))+.0011*sp*sp*8+(gas?0:last*(.35+sp*.045));
  if(G&&G.tief>.5&&G.lauf&&acker&&G.d.zug)wid+=G.d.ps*.735*G.d.zug/(G.d.v/3.6*.82)*clamp(sp/.8,.15,1);if(e.bremse||gegen)wid+=Math.min(.62,mu)*last*9.81*(e.bremse?1:.8);
  const hang=-9.81*Math.sin(clamp(v.pitch,-.7,.7))*.92;let a=F/last+(sp>.06||Math.abs(F/last+hang)*last>rollw*last*9.81+(gas?0:last*2.2)?hang:0);const br=wid/last*dt;v.v+=a*dt;if(Math.abs(v.v)<=br)v.v=0;else v.v-=Math.sign(v.v)*br;
  if(v.v>vmax*1.02&&fw&&!gegen)v.v=Math.max(vmax,v.v-dt*3);v.be=a;
  /* Wasser: erst bremst es, dann geht der Motor aus */
  const tiefe=deckY(v.x,v.z)>-50?0:WASSER-hAt(v.x,v.z);v.nass=tiefe>0?tiefe:0;if(tiefe>.4)v.v*=1-Math.min(.95,(tiefe-.2)*2.2*dt);if(tiefe>1.3&&!v.aus){v.aus=true;if(v===drin)toast('Motor abgesoffen! Mit R rausziehen lassen',3)}
  /* Lenken: bei Tempo weniger Einschlag, nie mehr als die Haftung hergibt */
  const LL=Math.abs(d.L)*(d.ll||1),mx=Math.min(d.kat==='drescher'?.82:.74,Math.atan(LL*mu*5.2/Math.max(1,sp*sp))),z=-e.lenk*mx;v.steer+=clamp(z-v.steer,-1,1)*(1-Math.exp(-(sp<3?5.5:4)*dt))*(Math.abs(e.lenk)>.02?1:1.5);v.steer=clamp(v.steer,-mx,mx);
  v.w=v.v*Math.tan(v.steer)/LL;v.yaw=wrap(v.yaw+v.w*dt);const [fx,fz]=fwd(v.yaw);
  v.quer=damp(v.quer,v.w*Math.abs(v.v)*(1-mu)*.22-Math.sin(v.roll)*(Math.abs(v.roll)>.3?5:.25),5,dt); // rutscht leicht nach außen und am Hang nach unten
  const nx=v.x+(fx*v.v+fz*v.quer)*dt,nz=v.z+(fz*v.v-fx*v.quer)*dt,vor=v.v>=0?v.lang[1]*.9:v.lang[0]*.9,hv=hAt(nx+fx*vor,nz+fz*vor)-hAt(v.x,v.z);
  if(Math.abs(nx)>H-9||Math.abs(nz)>H-9||hv>Math.abs(vor)*.75+.35){if(sp>2)shake=Math.max(shake,sp*.1);v.v*=-.12}else{v.x=nx;v.z=nz}
  /* Motor: Drehzahl und Gänge für Ton, Verbrauch und Anzeige */
  const g=d.stufenlos?[.5,1]:[.1,.17,.27,.42,.64,1],q=clamp(sp/(d.vmax/3.6),0,1);if(q>g[v.gang-1]*.97&&v.gang<g.length)v.gang++;else if(v.gang>1&&q<g[v.gang-2]*.72)v.gang--;const lo=v.gang>1?g[v.gang-2]*.55:0,soll=v.aus?0:.18+.72*clamp((q-lo)/(g[v.gang-1]-lo),0,1)*(d.stufenlos?.7:1)+.16*Math.abs(gas)+v.schl*.25+(G&&G.lauf||kopf&&kopf.lauf?.22:0);v.rpm=damp(v.rpm,clamp(soll,0,1.1),v.aus?2:5,dt);v.gas=gas;
  if(!v.aus&&!frei())v.tank=Math.max(0,v.tank-(.05+.95*Math.abs(F)*sp/Math.max(1,P)+(A?.35:0))*d.ps*dt/(d.tank*4200));if(v.tank<=0&&!v.aus){v.aus=true;if(v===drin)toast('Tank leer! Ruf den Tankwagen im Menü',3)}
  v.weg=(v.weg||0)+sp*dt;if(!frei())v.schaden=Math.min(1,(v.schaden||0)+sp*dt*1.1e-5+(A?dt*7e-5:0));v.dreck=clamp(v.dreck+(mu<.7?sp*dt*.0012:0)-(v.nass>.3?dt*.2:0),0,.9)}

/* ---- Federung: vier Räder tasten den Boden ab, der Aufbau schwingt nach ---- */
function federn(v,dt){const d=v.d,sp=d.sp,L=d.L,g=(a,b)=>{const [x,z]=ort(v,a,b);return rhAt(x,z)},hl=g(0,-sp),hr=g(0,sp),vl=g(L,-sp*.92),vr=g(L,sp*.92),ya=(hl+hr)/2,yv=(vl+vr)/2,ny=ya,np=Math.atan2((yv-ya)*Math.sign(L),Math.abs(L)),nr=Math.atan2(hr-hl,2*sp); // roll > 0: rechts höher
  if(v.y===0&&!v.fed){v.y=ny;v.pitch=np;v.roll=nr;v.fed=true}
  const n=Math.ceil(dt/.009),t=dt/n,k=95,c=9.5,quer=v.w*v.v;for(let i=0;i<n;i++){v.vy+=((ny-v.y)*k*1.6-v.vy*c*1.5)*t;v.y+=v.vy*t;v.vp+=((np+clamp(v.be*.012,-.05,.05)*(v.v?1:0)-v.pitch)*k-v.vp*c)*t;v.pitch+=v.vp*t;v.vr+=((nr+clamp(quer*.011,-.07,.07)-v.roll)*k*.8-v.vr*c*.85)*t;v.roll+=v.vr*t}
  v.y=Math.max(v.y,ny-.12);const r=v.root;r.position.set(v.x,v.y,v.z);r.rotation.set(v.roll*-1,v.yaw,v.pitch);
  const rau=v.aus?0:.0035*(1-v.rpm*.6);r.position.y+=Math.sin(time*62+v.nr)*rau;
  /* Räder stehen auf dem Boden, egal was der Aufbau macht */
  const eb=(a,b)=>v.y+Math.sin(v.pitch)*a+Math.sin(v.roll)*b;let i=0;const dreh=(v.v+v.schl*Math.sign(v.gas)*3.2)*dt;v.vachse.position.y=d.fr+clamp((vl+vr)/2-eb(L,0),-.22,.22);v.vachse.rotation.x=-clamp(Math.atan2(vr-vl,2*sp)-v.roll,-.2,.2);
  for(const w of v.wh){w.rotation.z-=(w.parent===v.root||w.parent.parent!==v.vachse?dreh:v.v*dt)/w.r;if(w.parent===v.root){const z=w.position.z;w.position.y=w.r+clamp((z<0?hl:hr)-eb(0,z),-.1,.1)}}
  if(v.band)v.band.offset.x-=dreh/.28;for(const l of v.lenk)l.rotation.y=(L>0?v.steer:-v.steer)*(l.f||1);v.lr.rotation.x=v.steer*4;
  if(v.lader)laderZeig(v,dt);else if(v.kanal){v.kanal.rotation.z=lerp(.04,-Math.asin(clamp((v.ky-.5)/v.kl,0,.9)),v.tief)}
  if(v.rohr){v.rohrAus=clamp(v.rohrAus+(v.rohrAn?1:-1)*dt*.45,0,1);v.rohr.rotation.y=-Math.PI/2*smooth(0,1,v.rohrAus)}
  if(v.heap&&!v.lader)heapZeig(v.heap,v.load/v.d.cap,v.ware)}
function heapZeig(q,f,ware){const o=q.o;o.visible=f>.004;if(!o.visible)return;o.position.y=q.y+q.hub*clamp(f,0,1);o.scale.y=.4+f*.7;o.material.color.setHex(WFARBE[ware]||0xd9a73a)}

/* ---- Spuren: auf Wegen und im Matsch drücken Reifen den Boden ein, gedeckelt auf 24 cm. Felder und Höfe bleiben fest ---- */
const hUr=new Int16Array(NN);const wegStart=()=>{for(let k=0;k<NN;k++)hUr[k]=Math.round(h[k]*HFEIN)};
function spuren(v,dt){if(Math.abs(v.v)<.4)return;v.spT=(v.spT||0)+Math.abs(v.v)*dt;if(v.spT<.28)return;v.spT=0;const schwer=clamp((v.d.t+ladT(v))/9,.4,1.8);
  for(const a of [0,v.d.L])for(const s of [-1,1]){const [x,z]=ort(v,a,s*v.d.sp),k=cell(x,z);if(k>=0&&fnr[k])feldSpurZelle(x,z);if(k<0||road[k]||fix[k]||dk[k]>-50)continue;const p=pfad[k];if(p){const tief=(p===2?.26:.2)*schwer,d=(p===2?.012:.005)*schwer*(1+v.schl*3);if(h[k]>hUr[k]/HFEIN-tief){h[k]-=d;for(const q of [k-1,k+1,k-N,k+N])if(!road[q]&&!fix[q]&&h[q]<hUr[q]/HFEIN+.06)h[q]+=d*.14;tint[k]=Math.min(1,tint[k]+.05);wake(k)}}else if(wild[k]>.12&&bio[k]===0){wild[k]=Math.max(.1,wild[k]-.09*schwer*(1+v.schl*4));tint[k]=Math.min(.5,tint[k]+.03);dirty[((k/N|0)/CH|0)*CN+((k%N)/CH|0)]=1}}
  if(v.schl>.35){const [x,z]=ort(v,-.6,(Math.random()<.5?-1:1)*v.d.sp);if(!road[cell(x,z)])for(let i=0;i<3;i++){const [fx,fz]=fwd(v.yaw);krume(x,v.y+.3,z,-fx*(2+Math.random()*3)+(Math.random()-.5),2+Math.random()*2,-fz*(2+Math.random()*3)+(Math.random()-.5),0x4f3a24,.05+Math.random()*.06)}}}
/* Gras auf Wiesen und Wegrändern richtet sich langsam wieder auf */
let nwB=0,nwT=0;function nachwachsen(dt){if((nwT+=dt)<.05)return;nwT=0;const c=nwB=(nwB+1)%(CN*CN),ci=c%CN*CH,cj=(c/CN|0)*CH;let neu=false;for(let j=cj;j<Math.min(N,cj+CH);j++)for(let i=ci;i<Math.min(N,ci+CH);i++){const k=j*N+i;if(pfad[k]||road[k]||fix[k]||bio[k]||wd[k]||wild[k]>=1||wild[k]<=0)continue;wild[k]=Math.min(1,wild[k]+.12);tint[k]*=.9;neu=true}if(neu)dirty[c]=1}

/* ---- Geräte: hängen am Dreipunkt, rollen hinterher oder stehen herum ---- */
const gMit=new THREE.Vector3();
function geraetOrt(G,dt){const v=G.an,d=G.d,r=G.root;G.tief=clamp(G.tief+(G.soll?1:-1)*dt*1.3,0,1);let weg=0;
  if(v&&d.an!=='zug'){const kopf=d.an==='kopf',x0=G.x,z0=G.z;let a,hub;
    if(v.lader&&kopf){const [q,y]=laderStand(v),n=laderNeig(v);G.tief=v.rohrAus<.1?1:0;gMit.set(q,y,0);v.root.updateMatrix();gMit.applyMatrix4(v.root.matrix);r.rotation.copy(v.root.rotation);r.rotation.z+=n;const [fx,fz]=fwd(v.yaw),e=r.rotation.z;r.position.set(gMit.x+fx*Math.sin(e)*.45,gMit.y-Math.cos(e)*.45,gMit.z+fz*Math.sin(e)*.45);const [wx,wz]=ort(v,q+d.xa,0),u=rhAt(wx,wz)+.02-(r.position.y+Math.sin(e)*d.xa);if(u>0&&u<.6)r.position.y+=u;G.x=gMit.x;G.z=gMit.z;G.y=r.position.y;G.yaw=v.yaw;if(G.heap)heapZeig(G.heap,G.load/d.cap,G.ware);ballenZeig(G);return}
    if(kopf){const w=v.kanal.rotation.z;a=v.kx+Math.cos(w)*v.kl;hub=v.ky+Math.sin(w)*v.kl-.46;v.tief=G.tief}else{a=v.hh;hub=.58*(1-smooth(0,1,G.tief));v.hub.rotation.z=Math.asin(clamp((v.d.rr*.66-(.46+hub))/.74,-.85,.85))}
    gMit.set(a,hub,0);v.root.updateMatrix();gMit.applyMatrix4(v.root.matrix);const [wx,wz]=ort({x:gMit.x,z:gMit.z,yaw:v.yaw},d.xa,d.seite||0),eb=gMit.y-hub+Math.sin(v.pitch)*d.xa;G.x=gMit.x;G.z=gMit.z;G.yaw=v.yaw;r.position.set(gMit.x,gMit.y+(rhAt(wx,wz)-eb)*G.tief*.8,gMit.z);r.rotation.copy(v.root.rotation);weg=v.v*dt;G.y=r.position.y}
  else{if(v){const x0=G.x,z0=G.z;gMit.set(v.kugel,v.hhy||v.d.rr*.62,0);v.root.updateMatrix();gMit.applyMatrix4(v.root.matrix);const dx=gMit.x-G.x,dz=gMit.z-G.z;G.yaw=Math.atan2(-dz,dx);const [fx,fz]=fwd(G.yaw);G.x=gMit.x-fx*d.L;G.z=gMit.z-fz*d.L;weg=(G.x-x0)*fx+(G.z-z0)*fz;
      const kn=wrap(v.yaw-G.yaw);if(Math.abs(kn)>1.25&&v.v*Math.cos(kn)<0&&v.v<0){v.v=Math.max(v.v,-.0);if(!G.quer&&v===drin)toast('Anhänger steht quer, fahr ein Stück vor');G.quer=true}else if(Math.abs(kn)<1)G.quer=false}
    const sp=d.an==='zug'?1.02:.6,g=(a,b)=>{const [x,z]=ort(G,a,b);return rhAt(x,z)},hl=g(0,-sp),hr=g(0,sp),ny=(hl+hr)/2,nr=Math.atan2(hr-hl,2*sp),np=d.an==='zug'?(v?Math.atan2(gMit.y-(d.sattel?1.12:.58)-ny,d.L):Math.atan2(g(d.L-.7,0)-ny,d.L-.7)):Math.atan2(g(.3,0)-g(-1.4,0),1.7);
    if(!G.fed){G.y=ny;G.pitch=np;G.roll3=nr;G.fed=true}G.y=damp(G.y,ny,18,dt);G.pitch=damp(G.pitch,np,14,dt);G.roll3=damp(G.roll3,nr,11,dt);r.position.set(G.x,G.y,G.z);r.rotation.set(-G.roll3,G.yaw,G.pitch)}
  G.vw=weg/Math.max(dt,.001);if(v&&d.an==='zug'&&(G.spT=(G.spT||0)+Math.abs(weg))>.3){G.spT=0;for(const s of [-1.02,1.02])feldSpurZelle(...ort(G,0,s))}for(const w of G.wh)w.rotation.z-=weg/w.r;if(G.tief>.6||!v)for(const [o,q] of G.roll)o.rotation.z-=weg/q;
  const an=G.lauf&&v&&!v.aus;G.dz=damp(G.dz||0,an?1:0,2.5,dt);if(G.dz>.02)for(const [o,ax,s] of G.dreh)o.rotation[ax]+=s*G.dz*dt;if(G.pick)G.pick.position.y=lerp(.55,.3,G.tief);if(G.arme)armZeig(G);
  if(G.mulde)G.mulde.rotation.z=.82*smooth(0,1,G.kipp);if(G.klappe)G.klappe.rotation.z=d.art==='presse'?1.15*smooth(0,1,G.auf):-.95*smooth(0,.35,G.kipp);
  if(G.rohr){G.rohrAus=clamp(G.rohrAus+(G.rohrAn?1:-1)*dt*.45,0,1);G.rohr.rotation.y=-Math.PI/2*smooth(0,1,G.rohrAus)}if(G.rutsche)G.rutsche.rotation.x=lerp(-1.35,-.28,G.kipp||0);if(G.wBal){G.wBal.visible=G.lauf&&G.load>d.cap*.12;G.wBal.rotation.y+=dt*(an?2.2:0)}if(G.heap)heapZeig(G.heap,G.load/d.cap,G.ware);ballenZeig(G)}
function ballenZeig(G){if(G.ballen)G.ballen.forEach((b,i)=>{const a=G.ballenA[i];b.visible=!!a;if(a&&b.material!==BALMAT[a]){b.material=BALMAT[a];b.geometry=balGeo(a);b.rotation.y=a[0]==='q'||a==='stamm'&&G.d.holz?Math.PI/2:0}})}
function koppelPunkt(G){return G.d.an==='zug'?ort(G,G.d.L,0):[G.x,G.z]}
function koppelZiel(v){let b=null,bd=2.1;for(const G of GL){if(G.an)continue;const kopf=G.d.an==='kopf';if(kopf?v.kopf||kopfArt(G.d)!==kopfVon(v):v.hinten||v.d.kat==='drescher'||!!G.d.sattel!==!!v.d.sattel||(v.d.nurZug||v.d.kat==='lader')&&G.d.an!=='zug')continue;const [x,z]=koppelPunkt(G),[a,c]=ort(v,kopf?v.lader?laderStand(v)[0]:v.kx+v.kl:G.d.an==='zug'?v.kugel:v.hh,0),d=Math.hypot(x-a,z-c),w=Math.abs(wrap(G.yaw-v.yaw));if(d<bd&&w<(G.d.an==='zug'?1.3:.75)){bd=d;b=G}}return b}
function ankoppeln(v,G,still){G.an=v;if(G.d.an==='kopf'){v.kopf=G}else v.hinten=G;G.soll=false;G.lauf=false;G.kippt=false;if(!still){beep([240,180],.05,'square',.1);rausch(900,300,.12,.3);shake=.25;toast(G.d.marke+' '+G.d.name+' dran');if(G.d.ps&&G.d.ps>v.d.ps)hinweis(`${G.d.name} will ${G.d.ps} PS, dein Traktor hat ${v.d.ps}. Das wird zäh`,5)}}
function abkoppeln(v){const G=v.kopf||v.hinten;if(!G)return;if(Math.abs(v.v)>.8)return toast('Erst anhalten');if(v.lader&&v.kopf&&v.rohrAus>.25)return toast('Erst absenken, sonst fällt das runter');if(v.helfer)return toast('Da sitzt gerade ein Helfer drauf');if(v.kopf)v.kopf=null;else v.hinten=null;G.an=null;G.soll=false;G.tief=G.d.an==='zug'?0:1;G.lauf=false;G.kippt=false;G.fed=false;v.tief=0;if(v.hub)v.hub.rotation.z=.2;if(NET.an){if(NET.gast)netzSag({t:'z',l:[vPack(v)]});netzSag({t:'ab',v:v.nr,g:gPack(G)})}beep([180,120],.05,'square',.1);rausch(700,200,.15,.3)}

/* ---- Zusammenstöße: gedrehte Kästen wie im Hauptspiel (stoss.js) ---- */
const BAUTEN=[],BAUMST=new Map(),MOBIL=[]; // Bäume nach 8-m-Feldern. MOBIL: fahrende Autos (leben.js), Kästen wie von bauKasten()
/* Welche festen Wände liegen in der Nähe? BAUTEN ist lang (Zäune, Masten, Möbel), darum ein Raster mit 16 m Kantenlänge. Neue Einträge am Ende von BAUTEN kommen von allein dazu */
const BRAST=new Map(),BLEER=[];let brN=0;
function BNAH(x,z){for(;brN<BAUTEN.length;brN++){const o=BAUTEN[brN],k=bauKasten(o),r=Math.abs(k.fx)*k.l+Math.abs(k.fz)*k.b+9,q=Math.abs(k.fz)*k.l+Math.abs(k.fx)*k.b+9;for(let i=Math.floor((k.x-r)/16);i<=Math.floor((k.x+r)/16);i++)for(let j=Math.floor((k.z-q)/16);j<=Math.floor((k.z+q)/16);j++){const e=i*4096+j,l=BRAST.get(e);if(l)l.push(o);else BRAST.set(e,[o])}}return BRAST.get(Math.floor(x/16)*4096+Math.floor(z/16))||BLEER}
const kasten=(m,h0,v0,b)=>{const [fx,fz]=fwd(m.yaw),c=(v0+h0)/2;return{v:m,x:m.x+fx*c,z:m.z+fz*c,fx,fz,l:(v0-h0)/2,b}};
const bauKasten=o=>{if(o.k)return o.k;const [fx,fz]=fwd(o.yaw||0);return o.k={x:o.x,z:o.z,fx,fz,l:o.l,b:o.b,h:o.h||9}};
function kastenStoss(a,b){const dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>(a.l+a.b+b.l+b.b)**2)return null;let best=1e9,nx=0,nz=0;
  for(const [x,z] of [[a.fx,a.fz],[-a.fz,a.fx],[b.fx,b.fz],[-b.fz,b.fx]]){const r=Math.abs(a.fx*x+a.fz*z)*a.l+Math.abs(-a.fz*x+a.fx*z)*a.b+Math.abs(b.fx*x+b.fz*z)*b.l+Math.abs(-b.fz*x+b.fx*z)*b.b,d=dx*x+dz*z,t=r-Math.abs(d);if(t<=0)return null;if(t<best){best=t;const s=d<0?-1:1;nx=x*s;nz=z*s}}return[best,nx,nz]}
const drinK=(k,x,z,r=0)=>{const dx=x-k.x,dz=z-k.z;return Math.abs(dx*k.fx+dz*k.fz)<k.l+r&&Math.abs(dz*k.fx-dx*k.fz)<k.b+r};
const fKasten=v=>kasten(v,v.lang[0],v.lang[1],v.breit),gKasten=G=>{const a=G.d.art;return a==='ballenwagen'?kasten(G,-4.2,3.1,1.2):a==='ladewagen'?kasten(G,2.4-(G.d.l||6.2),2.8,1.25):a==='presse'?kasten(G,-1.1,1.3,1.1):a==='fass'?kasten(G,-G.d.L*.75,G.d.L*.62,1.2):kasten(G,-G.d.L*.77,G.d.L*.6,1.2)};
let stossT=0;
function stossen(v){if(Math.abs(v.v)<.02&&!v.helfer)return;const l=[fKasten(v)];if(v.hinten&&v.hinten.d.an==='zug')l.push(gKasten(v.hinten));
  const weg=(d,nx,nz,hart)=>{const [fx,fz]=fwd(v.yaw),vn=-(fx*nx+fz*nz)*v.v;v.x+=nx*d;v.z+=nz*d;if(vn>0){if(vn>1.2&&time>stossT){stossT=time+.25;const s=clamp((vn-1)/9,.1,1);rausch(900,140,.28,.5*s,{q:.6});klang(220,70,.32,.4*s,{typ:'square'});if(v===drin)shake=Math.max(shake,s*1.2)}v.v*=1-Math.min(1,Math.abs(fx*nx+fz*nz)*hart)}};
  l.forEach((a,i)=>{if(!v.helfer)for(const o of BNAH(a.x,a.z)){const s=kastenStoss(a,bauKasten(o));if(s)weg(s[0],s[1],s[2],1.1)}
    if(!v.helfer)for(const o of SPERRE){const s=kastenStoss(a,o);if(s)weg(s[0],s[1],s[2],1)}
    if(!v.helfer)for(const o of MOBIL){const s=kastenStoss(a,o);if(s){weg(s[0],s[1],s[2],1);mobilRums(o)}}
    for(const o of FL){if(o===v)continue;const s=kastenStoss(a,fKasten(o));if(s)weg(s[0],s[1],s[2],1)}for(const G of GL){if(G.d.an!=='zug'||G.an===v||v.helfer&&!G.an)continue;const s=kastenStoss(a,gKasten(G));if(s)weg(s[0],s[1],s[2],1)}
    if(v.helfer)return;const gx=Math.floor(a.x/8),gz=Math.floor(a.z/8);for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(const t of BAUMST.get((gx+p)+','+(gz+q))||[]){const s=kastenStoss(a,{x:t.x,z:t.z,fx:1,fz:0,l:t.r,b:t.r});if(s)weg(s[0],s[1],s[2],1)}})}

/* ---- Zu Fuß ---- */
const fuss={an:true,x:0,z:0,y:0,yaw:0,v:0,vx:0,vz:0,gy:0,t:0,luft:0,vy:0,wink:0};let ich=null;
const ichNeu=()=>{if(ich)figurWeg(ich);ich=figurBauen(meinAus);scene.add(ich)};
function gehen(dt){if(!fuss.an)return;const f=fuss,t=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+joy.y,s=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+joy.x,nass=deckY(f.x,f.z)<-50&&hAt(f.x,f.z)<WASSER-.4;
  const m=Math.min(1,Math.hypot(t,s)),[cx,cz]=fwd(orb.yaw),q=m>.08?m/Math.hypot(t,s):0,wx=(cx*t-cz*s)*q,wz=(cz*t+cx*s)*q,tempo=(K.ShiftLeft||K.ShiftRight||Math.hypot(joy.x,joy.y)>.92?6.4:3.1)*(nass?.45:1);if(f.reit)rittLauf(f,wx,wz,tempo>3.5||tempo>1.5&&nass&&tempo>2,nass,dt);else{f.vx=damp(f.vx,wx*tempo,f.luft>0?2:9,dt);f.vz=damp(f.vz,wz*tempo,f.luft>0?2:9,dt);f.v=Math.hypot(f.vx,f.vz)}if(f.v<.02&&!q)f.v=f.vx=f.vz=0;if(q&&!f.reit)f.yaw+=wrap(Math.atan2(-wz,wx)-f.yaw)*(1-Math.exp(-11*dt));
  const frei2=(dx,dz)=>{const l=Math.hypot(dx,dz);if(l<1e-6)return false;const x=f.x+dx,z=f.z+dz;if(!inMap(x,z,-8)||hAt(x+dx/l*.45,z+dz/l*.45)-hAt(f.x,f.z)>=.8+f.luft)return false;f.x=x;f.z=z;return true};if(f.v&&!frei2(f.vx*dt,f.vz*dt)){if(frei2(f.vx*dt,0))f.vz=0;else if(frei2(0,f.vz*dt))f.vx=0;else f.vx=f.vz=0}
  const raus=k=>{if(!drinK(k,f.x,f.z,.35)||f.reit&&f.luft>.4&&k.h<1.7)return;const dx=f.x-k.x,dz=f.z-k.z,a=dx*k.fx+dz*k.fz,b=dz*k.fx-dx*k.fz,ta=k.l+.35-Math.abs(a),tb=k.b+.35-Math.abs(b);if(ta<tb){f.x+=k.fx*ta*Math.sign(a||1);f.z+=k.fz*ta*Math.sign(a||1)}else{f.x-=k.fz*tb*Math.sign(b||1);f.z+=k.fx*tb*Math.sign(b||1)}};
  for(const o of BNAH(f.x,f.z))raus(bauKasten(o));for(const o of MOBIL)raus(o);for(const o of SPERRE)raus(o);for(const o of FL)raus(fKasten(o));for(const G of GL)if(G.d.an==='zug')raus(gKasten(G));
  if(K.Space&&f.luft<=0&&!nass){if(f.reit)rittSprung();else{f.vy=4.6;f.luft=.01}}if(f.luft>0){f.vy-=13*dt;f.luft+=f.vy*dt;if(f.luft<=0)f.luft=f.vy=0}
  const t0=f.t;f.gy=rhAt(f.x,f.z);if(nass)f.gy=Math.max(f.gy,WASSER-1.15);f.y=damp(f.y,f.gy,14,dt);f.t+=f.v*dt*(f.v>3.9?1.75:2.5);f.wink=Math.max(0,f.wink-dt);if(!f.reit&&f.luft<=0&&f.v>.6&&Math.floor(f.t/Math.PI+.5)!==Math.floor(t0/Math.PI+.5))rausch(nass?1400:420,nass?600:180,.08,f.v>3.9?.1:.05);
  if(rittTakt(dt))return;ich.position.set(f.x,f.y+f.luft+.02,f.z);ich.rotation.set(0,f.yaw,0);figurLauf(ich,f.v,f.t,f.luft,f.wink,dt)}
/* Figur auf den Sitz: Beine nach vorn, Hände ans Lenkrad */
function setzen(g,v){const [x,y,z]=v.sitz;v.root.add(g);g.position.set(x,y-.82,z);g.rotation.set(0,0,0);const T=g.teile;T.koerper.position.y=0;T.koerper.rotation.x=0;T.rumpf.rotation.set(0,0,-.04);for(const i of [0,1]){T.beine[i].rotation.set(0,0,1.45);T.knie[i].rotation.z=-1.35;T.arme[i].rotation.set(0,0,.95);T.ellen[i].rotation.set(0,0,.55)}}
const naechstes=()=>{let b=null,bd=3.6;for(const v of FL){const k=fKasten(v),dx=fuss.x-k.x,dz=fuss.z-k.z,d=Math.hypot(Math.max(0,Math.abs(dx*k.fx+dz*k.fz)-k.l),Math.max(0,Math.abs(dz*k.fx-dx*k.fz)-k.b));if(d<bd){bd=d;b=v}}return b};
function einsteigen(v){const wer=besetzt(v);if(wer){if(!drin)fuss.an=true;return toast('Da sitzt schon '+wer)}absitzen(true);if(drin&&drin!==v)sitzRaus();drin=v;fuss.an=false;v.aus=v.tank<=0;setzen(ich,v);ich.visible=!cab;cur=v.d.kat==='drescher'||v.d.kat==='lader'?1:0;ohr.m=v.m;orb.d=v.d.kat==='drescher'?15:v.d.kat==='auto'?9.5:11.5+v.d.ps*.005;orb.pitch=.34;orb.hold=0;netzSitz(v);hudNeu()}
function sitzRaus(){if(!drin)return;const v=drin;scene.add(ich);drin=null;if(!v.helfer){v.aus=true;v.temp=0}netzRaus(v)}
function aussteigen(egal){const v=drin;if(!v)return;if(egal!==true&&Math.abs(v.v)>1.5&&!v.helfer)return toast('Erst anhalten');sitzRaus();if(cab)kabineUm();const [x,z]=ort(v,.6,-(v.breit+.9));Object.assign(fuss,{an:true,x,z,yaw:v.yaw,v:0,vx:0,vz:0,luft:0,vy:0});fuss.y=fuss.gy=rhAt(x,z);ich.visible=true;orb.d=6;orb.pitch=.28;hudNeu()}
function kabineUm(){if(!drin&&!cab)return;cab=!cab;ich.visible=!cab||!drin;hudNeu()}
function wechselMaschine(r=1){const l=FL.filter(v=>v===drin||!besetzt(v));if(!l.length)return;const i=l.indexOf(drin),v=l[(i+r+l.length)%l.length];if(v===drin)return;if(fuss.an)fuss.an=false;cab=false;einsteigen(v);look.set(v.x,v.y+1.5,v.z);orb.yaw=v.yaw;toast(v.d.marke+' '+v.d.name)}

/* ---- Eingaben vom Spieler ---- */
const eing={gas:0,lenk:0,bremse:false};
function eingaben(dt){const g=clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+(Math.abs(joy.y)>.12?joy.y*1.1:0)+(ped.br?-1:ped.gas),-1,1),l=clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+(Math.abs(joy.x)>.1?joy.x:0)+ped.lenk,-1,1);eing.gas=damp(eing.gas,g,g?6:12,dt);if(Math.abs(eing.gas)<.02)eing.gas=0;eing.lenk=l;eing.bremse=!!K.Space;return eing}

/* ---- Kamera: folgt von hinten, dreht in Fahrtrichtung, rückt vor Wände. In der Kabine sitzt sie auf Augenhöhe ---- */
const camSet=new Set(),camBau=(x,z,d)=>{camSet.clear();for(let i=-d;i<=d+1;i+=14)for(let j=-d;j<=d+1;j+=14)for(const o of BNAH(x+i,z+j))camSet.add(o);return camSet};
const cabV=new THREE.Vector3(),cabQ=new THREE.Quaternion(),cabQ2=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-Math.PI/2,0)),cabE=new THREE.Euler(0,0,0,'YXZ');let cabY=0,cabP=0,camNah=1;
function camera(dt){orb.hold-=dt;if(K.PageUp)orb.yaw+=1.8*dt;if(K.PageDown)orb.yaw-=1.8*dt;const v=drin;shake=damp(shake,0,7,dt);
  if(!playing){const w=time*.035;look.set(112,3,70);cam.position.set(112+Math.cos(w)*62,26+Math.sin(time*.1)*3,70+Math.sin(w)*62);cam.position.y=Math.max(cam.position.y,hAt(cam.position.x,cam.position.z)+3);cam.lookAt(look);sonneNach(look);return}
  if(cab&&v){if(orb.hold<0){cabY=damp(cabY,v.v<-.5?Math.PI*.98:0,3,dt);cabP=damp(cabP,0,3,dt)}cabV.set(...v.auge);v.root.updateMatrixWorld();cabV.applyMatrix4(v.root.matrixWorld);cam.position.copy(cabV);cabE.set(cabP-.1,cabY,0);cam.quaternion.copy(v.root.quaternion).multiply(cabQ2).multiply(cabQ.setFromEuler(cabE));look.set(v.x,v.y+1.6,v.z);if(cam.fov!==66){cam.fov=66;cam.updateProjectionMatrix()}sonneNach(look);return}
  if(v&&orb.hold<0&&Math.abs(v.v)>.6&&!orb.drag)orb.yaw+=wrap(v.yaw-orb.yaw)*(1-Math.exp(-(v.v<0?0:1.25)*dt));
  const o=v||fuss,[fx,fz]=fwd(orb.yaw),ah=v?1.6:.6,hh=v?1.9:fuss.reit?2.1:1.4;look.x=damp(look.x,o.x+fx*ah,v?10:14,dt);look.z=damp(look.z,o.z+fz*ah,v?10:14,dt);look.y=damp(look.y,(v?v.y:fuss.y)+hh,6,dt);
  const d0=orb.d*(cam.aspect<.8?1.35:1)*(v&&v.hinten&&v.hinten.d.an==='zug'?1.18:1),c=Math.cos(orb.pitch),s=Math.sin(orb.pitch);let w=d0;for(const b of camBau(look.x,look.z,d0)){if((b.h||9)<2.6||Math.hypot(b.x-look.x,b.z-look.z)>d0+b.l+b.b)continue;const k=bauKasten(b);for(let t=2;t<w;t+=.5)if(look.y+s*t<(b.y||0)+k.h+1&&drinK(k,look.x-fx*c*t,look.z-fz*c*t,.5)){w=Math.max(v?6.5:2.5,t-.5);break}}
  camNah=damp(camNah,w/d0,w/d0<camNah?12:4,dt);const d=d0*camNah,x=look.x-fx*c*d,z=look.z-fz*c*d,q=calm?0:shake*.05*G.wackeln;cam.position.set(x+Math.sin(time*47)*q,Math.max(look.y+s*d+(v?(d0-d)*.4:0),hAt(x,z)+.8,WASSER+.6)+Math.sin(time*59)*q,z);cam.lookAt(look);const fv=48+(v?clamp(Math.abs(v.v)*.45,0,6):0);if(Math.abs(cam.fov-fv)>.05){cam.fov=damp(cam.fov,fv,3,dt);cam.updateProjectionMatrix()}sonneNach(look)}

/* ---- Maus, Finger, Tasten. finger() ist dieselbe Lösung wie im Hauptspiel: Safari verschluckt sonst das Loslassen ---- */
const haltend=[];
function finger(el,hin,weg){let an=null;const los=()=>{if(an===null)return;an=null;weg()},f={los,da:()=>an};
  el.addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];an=t.identifier;hin(t)},{passive:false});el.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===an)hin(t)},{passive:false});for(const n of ['touchend','touchcancel'])el.addEventListener(n,e=>{for(const t of e.changedTouches)if(t.identifier===an)los()});
  el.addEventListener('pointerdown',e=>{audio();if(e.pointerType!=='mouse')return;try{el.setPointerCapture(e.pointerId)}catch(_){}an='maus';hin(e)});el.addEventListener('pointermove',e=>{if(an==='maus'&&e.pointerType==='mouse')hin(e)});for(const n of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,e=>{if(an==='maus'&&e.pointerType==='mouse')los()});haltend.push(f);return f}
const alleLos=()=>{for(const f of haltend)f.los();pts.clear();gest=null;orb.drag=false;for(const k in K)K[k]=false};addEventListener('blur',alleLos);document.addEventListener('visibilitychange',()=>{if(document.hidden)alleLos()});
{const j=$('joy'),kn=j.querySelector('i');finger(j,t=>{const r=j.getBoundingClientRect(),q=r.width/2-18;let x=(t.clientX-r.left-r.width/2)/q,y=(t.clientY-r.top-r.height/2)/q;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=Math.abs(x)<.12?0:x;joy.y=Math.abs(y)<.12?0:-y;kn.style.transform=`translate(${x*q*.8}px,${y*q*.8}px)`},()=>{joy.x=joy.y=0;kn.style.transform=''})}
/* Gas, Bremse und Lenkung getrennt. In der Mitte der Lenkung fährt man wirklich geradeaus, außen wird sie immer stärker. G.stick schaltet auf den alten Stick zurück */
const pedaleAn=()=>isTouch&&!!drin&&!G.stick;
for(const [id,f] of [['pGas','gas'],['pBr','br']]){const b=$(id);finger(b,()=>{ped[f]=1;b.classList.add('an')},()=>{ped[f]=0;b.classList.remove('an')})}
{const j=$('lenkrad'),kn=j.querySelector('i');finger(j,t=>{const r=j.getBoundingClientRect(),q=(r.width-kn.offsetWidth)/2-5,x=clamp((t.clientX-r.left-r.width/2)/q,-1,1),a=Math.abs(x);ped.lenk=a<.14?0:Math.sign(x)*((a-.14)/.86)**1.5;kn.style.transform=`translateX(${a<.14?0:x*q}px)`},()=>{ped.lenk=0;kn.style.transform=''})}
for(const t of ['contextmenu','selectstart'])document.addEventListener(t,e=>{if(!(e.target.closest&&e.target.closest('input')))e.preventDefault()});cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
cv.addEventListener('pointerdown',e=>{audio();if(AC&&AC.state==='suspended')AC.resume();try{cv.setPointerCapture(e.pointerId)}catch(_){}pts.set(e.pointerId,[e.clientX,e.clientY]);orb.drag=true;gest=null});
cv.addEventListener('pointermove',e=>{const o=pts.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size>=2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gest)orb.d=clamp(orb.d*gest/d,2.6,45);gest=d;orb.hold=3;return}
  orb.hold=drin?2.5:9;if(cab&&drin){cabY-=dx*.005;cabP=clamp(cabP-dy*.004,-.9,.7)}else{orb.yaw-=dx*.006;orb.pitch=clamp(orb.pitch+dy*.005,.06,1.4)}});
const upP=e=>{pts.delete(e.pointerId);gest=null;if(!pts.size)orb.drag=false};cv.addEventListener('pointerup',upP);cv.addEventListener('pointercancel',upP);
cv.addEventListener('wheel',e=>{e.preventDefault();orb.d=clamp(orb.d*(1+Math.sign(e.deltaY)*.1),2.6,45)},{passive:false});
