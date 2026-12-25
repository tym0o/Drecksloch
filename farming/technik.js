/* ---------- Drecksloch-Farming: Technik ab 2.5 ----------
   Alles, was in arbeit.js nur eine Zeile Aufruf ist: Lader mit Schaufel und Gabel, Roden, Striegeln, Mist, Mischfutter, Überladen, Fahrsilos, Reparieren und Waschen.
   technikTakt(v,dt) läuft je eigener Maschine und Bild, technikInfo(v,s) sagt, was R gerade tut (oder null). Haufen, aus denen man schaufeln kann, stehen in HAUF.
   Gäste ändern Lager, Tiere und Silos wie immer direkt, netz.js schickt nur die Unterschiede. Zudecken macht der Gastgeber (netzTu('silo')) */
const LIEGLAST=['silage','haecksel','misch','mist'];
/* Ware in einen Anhänger geben, egal wer ihn gerade rechnet */
function gutRein(T,w,m){if(T.d.art==='misch'){T.mix=T.mix||{};T.mix[w]=(T.mix[w]||0)+m;T.ware='misch'}else T.ware=w;T.load=Math.min(T.d.cap,T.load+m)}
const nimmtAn=(T,w)=>T.d.cap&&T.d.was&&T.d.was.includes(w)&&T.d.art!=='ballenwagen'&&T.load<T.d.cap-.5&&(T.load<1||T.ware===w||T.d.art==='misch');
function anhaengerUnter(x,z,w,r=.5,ohne=null){for(const T of GL)if(T!==ohne&&T.d.an==='zug'&&nimmtAn(T,w)&&drinK(gKasten(T),x,z,r))return T;return null}
function uebergeben(T,w,m){m=Math.min(m,T.d.cap-T.load);if(NET.an&&!meinsG(T))NET.fuell.push([T.nr,m,w]);gutRein(T,w,m);return m}

/* ---- Haufen: Mist, Kartoffeln, Rüben. Wachsen mit dem Lager ---- */
const HAUF=[],HAUFW={mist:0x3a2a18,kartoffel:0xb8935a,ruebe:0xcbbb9c};
function haufenNeu(w,x,z,l,b,hh,max,brocken2){const g=new THREE.PlaneGeometry(2,2,22,14).rotateX(-Math.PI/2),q=g.attributes.position;for(let i=0;i<q.count;i++){const a=q.getX(i),c=q.getZ(i),r=Math.min(1,Math.hypot(a,c));q.setY(i,r>=1?-.5:(1-r**1.7)*(1+.16*noise(a*4+x,c*4+z))-.05)}g.computeVertexNormals();
  const f=new THREE.Color(HAUFW[w]),m=new THREE.MeshStandardMaterial({color:f,map:tex,roughness:1,envMapIntensity:.3}),o=new THREE.Group();const k=new THREE.Mesh(g,m);k.castShadow=k.receiveShadow=true;o.add(k);
  if(brocken2){const n=isTouch?110:240,im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({roughness:.95,envMapIntensity:.3}),n);for(let i=0;i<n;i++){const w2=hash(i,3)*6.283,r=Math.sqrt(hash(i,5))*.98,s=brocken2*(.75+hash(i,8)*.6);O.position.set(Math.cos(w2)*r,(1-r**1.7)*1.03,Math.sin(w2)*r);O.rotation.set(hash(i,1)*6,hash(i,2)*6,0);O.scale.set(s/(l),s/hh,s/(b));O.updateMatrix();im.setMatrixAt(i,O.matrix);im.setColorAt(i,tmp.copy(f).multiplyScalar(.8+hash(i,9)*.5))}O.scale.setScalar(1);O.rotation.set(0,0,0);o.add(im)}
  o.position.set(x,hAt(x,z)+.06,z);o.visible=false;scene.add(o);const e={w,x,z,l,b,hh,max,o,f:-1};HAUF.push(e);return e}
const haufF=e=>clamp((FS.lager[e.w]||0)/e.max,0,1),haufR=e=>(.3+.7*Math.min(1,haufF(e))**.42);
function haufenTakt(){for(const e of HAUF){const n=FS.lager[e.w]||0,f=n>30?haufF(e):0;if(Math.abs(f-e.f)<.0015&&(f>0)===(e.f>0))continue;e.f=f;e.o.visible=f>0;if(f>0){const r=haufR(e);e.o.scale.set(e.l*r,e.hh*(.12+.88*f**.45),e.b*r)}}}
/* Aus welchem Haufen schaufelt man an dieser Stelle? Liefert {w, nimm(m)} */
function haufenBei(x,z){for(const e of HAUF){if((FS.lager[e.w]||0)<5)continue;const r=haufR(e);if(Math.hypot((x-e.x)/(e.l*r+.3),(z-e.z)/(e.b*r+.3))<1)return{w:e.w,nimm:m=>{m=Math.min(m,FS.lager[e.w]||0);FS.lager[e.w]-=m;return m}}}
  for(const q of SILOS){const s=FS.silo[q.i];if(s.a===1||s.l<5||Math.abs(z-q.z)>q.b+.2||x<q.x0||x>siloVorn(q)+.35)continue;return{w:s.a===2?'silage':'haecksel',nimm:m=>{m=Math.min(m,s.l);s.l-=m;if(s.l<5){s.l=0;if(!NET.gast)Object.assign(s,{a:0,m:0,v:0,t:0})}return m}}}return null}

/* Beim Start: Haufen und Silos hinstellen (start.js) */
function technikBauen(){haufenNeu('mist',80.2,191.7,3.1,4.2,2.3,90000);haufenNeu('kartoffel',116,28.7,3.1,1.55,1.75,120000,.09);haufenNeu('ruebe',123.4,28.7,3.1,1.55,1.9,120000,.14);siloBauen()}
/* ---- Fahrsilos an der Biogasanlage: abkippen, festfahren, zudecken, warten, mit der Schaufel rausholen.
   FS.silo[i] = {l Liter, m Liter beim Zudecken, v wie fest 0 bis 1, a 0 offen, 1 zugedeckt, 2 fertig, t Restzeit} ---- */
const SILOS=[{i:0,x0:-186,x1:-151.5,z:-277,b:3.65},{i:1,x0:-186,x1:-151.5,z:-267,b:3.65}],SILOMAX=140000,SILOZEIT=240,SPERRE=[];
const siloH=s=>.12+2.35*clamp(s.l/SILOMAX,0,1)**.8*(1.12-.18*s.v),siloVorn=q=>{const s=FS.silo[q.i];return s.a===2?lerp(q.x0+.6,q.x1,s.m?clamp(s.l/s.m,0,1):0):q.x1};
const siloHoehe=(q,x)=>{const s=FS.silo[q.i];if(s.l<5)return 0;const H=s.a===2?.12+2.35*clamp(s.m/SILOMAX,0,1)**.8*(1.12-.18*s.v):siloH(s);if(s.a===2)return x<siloVorn(q)?H*(x>siloVorn(q)-.5?.86:1)*(x>q.x1-9?smooth(q.x1,q.x1-9,x)*.98+.02:1):0;return H*smooth(q.x1,q.x1-10,x)};
function siloBauen(){for(const q of SILOS){const g=new THREE.PlaneGeometry(1,1,34,6).rotateX(-Math.PI/2);q.g=g;q.y=hAt(-168,q.z);q.m=new THREE.MeshStandardMaterial({color:0x7f9440,map:tex,roughness:1,envMapIntensity:.3});q.o=new THREE.Mesh(g,q.m);q.o.castShadow=q.o.receiveShadow=true;q.o.visible=false;q.o.position.set(0,q.y,q.z);scene.add(q.o);q.alt='';
  const rg=new THREE.TorusGeometry(.42,.15,6,12).rotateX(Math.PI/2);q.r=new THREE.InstancedMesh(rg,new THREE.MeshStandardMaterial({color:0x211f1d,roughness:.95}),44);q.r.castShadow=true;q.r.visible=false;q.r.position.copy(q.o.position);scene.add(q.r);
  const z=[];for(let x=q.x0;x<=q.x1;x+=C)for(let e=-q.b;e<=q.b;e+=C){const k=cell(x,q.z+e);if(k>=0)z.push([k,x])}q.k=z;q.box={x:0,z:q.z,fx:1,fz:0,l:1,b:q.b}}}
function siloBild(){SPERRE.length=0;for(const q of SILOS){const s=FS.silo[q.i],k=s.a+'|'+Math.round(s.l/250)+'|'+Math.round(s.v*25);if(s.a===2&&s.l>5){q.box.l=(siloVorn(q)-.55-q.x0)/2;q.box.x=(q.x0+siloVorn(q)-.55)/2;if(q.box.l>.3)SPERRE.push(q.box)}if(k===q.alt)continue;q.alt=k;const da=s.l>=5;q.o.visible=da;q.r.visible=da&&s.a===1;
  if(da){const P=q.g.attributes.position,vx=siloVorn(q);for(let n=0;n<P.count;n++){const i=n%35,j=n/35|0,x=i===34?vx:lerp(q.x0,vx,i/33),y=i===34?0:siloHoehe(q,Math.min(x,vx-.02)),e=j/6*2-1,rau=s.a===1?.03:.14;P.setXYZ(n,x,Math.max(.02,y-(1-s.v)*.18*e*e*(y>.3?1:0)+(noise(x*1.1+q.i*30,e*4)-.5)*rau*Math.min(1,y*2)),e*q.b)}P.needsUpdate=true;q.g.computeVertexNormals();q.g.computeBoundingSphere();q.m.color.setHex(s.a===1?0x24302c:s.a===2?0x6b5a2a:0x7f9440);q.m.roughness=s.a===1?.72:1;q.m.map=s.a===1?null:tex;q.m.needsUpdate=true;
   if(s.a===1){for(let n=0;n<44;n++){const x=q.x0+1.4+(n/4|0)*3+(n%2)*.7,e=(n%4-1.5)*1.75;O.position.set(x,siloHoehe(q,x)+.1-(1-s.v)*.18*(e/q.b)**2,e);O.rotation.set(0,0,Math.atan2(siloHoehe(q,x+.6)-siloHoehe(q,x-.6),1.2));O.updateMatrix();q.r.setMatrixAt(n,O.matrix)}O.rotation.set(0,0,0);q.r.instanceMatrix.needsUpdate=true;q.r.computeBoundingSphere()}}
  for(const [c,x] of q.k){const y=da?siloHoehe(q,x):0;dk[c]=y>.08&&s.a!==2?q.y+y:-99}}}
const siloBei=(x,z)=>SILOS.find(q=>x>q.x0&&x<q.x1&&Math.abs(z-q.z)<q.b+.3);
function siloRein(i,w,m){const s=FS.silo[i];if(s.a||w!=='haecksel'&&w!=='gras')return 0;m=Math.min(m,SILOMAX-s.l);if(m<=0)return 0;s.v=s.v*s.l/(s.l+m);s.l+=m;return m}
const siloText=i=>{const s=FS.silo[i];return s.a===1?`Zugedeckt, noch ${Math.ceil(s.t/60/FS.tempo)} Min.`:s.a===2?`Silage ${zahl(s.l)} l`:s.l<5?'Leer. Häckselgut oder Gras abkippen':`${zahl(s.l)} l, zu ${Math.round(s.v*100)} % festgefahren`};
function siloZu(i){if(NET.gast)return netzTu('silo',i);const s=FS.silo[i];if(s.a||s.l<4000)return toast('Da muss erst mehr rein');Object.assign(s,{a:1,m:s.l,t:SILOZEIT});rausch(500,900,.7,.2);toast(s.v>.8?'Plane drauf! Sauber festgefahren':'Plane drauf. Fester gefahren gäbe es mehr Silage',3);changed=true}
/* Nur beim Gastgeber: Zeit läuft mit dem Hof */
function siloTakt(s2){for(const q of SILOS){const s=FS.silo[q.i];if(s.a===1&&(s.t-=s2)<=0){s.a=2;s.t=0;s.l=Math.round(s.l*(.55+.45*s.v));s.m=s.l;FS.stat.silage=(FS.stat.silage||0)+s.l;if(playing)toast('Die Silage ist fertig: '+zahl(s.l)+' l',3);kartF=null}else if(s.a===2&&s.l<5)Object.assign(s,{l:0,m:0,v:0,a:0,t:0})}}

/* ---- Lader ---- */
/* Wo ist das Werkzeug? Liefert x, y (über dem Nullpunkt der Maschine) und den Winkel vom Arm */
function laderStand(v){const q=v.rohrAus,w=lerp(v.lw0,v.lw1,smooth(0,1,q)),l=v.kl+(v.tele?v.telL*q*q:0);return[v.kx+Math.cos(w)*l,v.ky+Math.sin(w)*l,w,l]}
function laderZeig(v,dt){v.rohrAus=clamp(v.rohrAus+(v.rohrAn?1:-1)*dt*.42,0,1);const [, ,w,l]=laderStand(v);v.kanal.rotation.z=w;if(v.tele)v.tele.position.x=l-v.kl;v.ladW.rotation.z=-w+laderNeig(v)}
const laderNeig=v=>{const G=v.kopf;return G&&G.d.art==='schaufel'?lerp(.16*smooth(.02,.2,v.rohrAus),-.92,smooth(0,1,G.kipp||0)):.05*smooth(.05,.3,v.rohrAus)};
const laderSpitze=v=>{const [a]=laderStand(v);return a+(v.kopf?v.kopf.d.xa:.6)};
function laderUm(v){v.rohrAn=!v.rohrAn;rausch(320,v.rohrAn?520:200,.35,.12);beep([v.rohrAn?420:320],.04,'square',.06)}
function laderTakt(v,dt){const G=v.kopf;if(!G)return;const d=G.d,xs=laderSpitze(v),[x,z]=ort(v,xs,0);
  if(d.art==='schaufel'){if(G.kippt){G.kipp=Math.min(1,(G.kipp||0)+dt*1.3);if(G.kipp<.45)return;const T=laderZiel(v,x,z);if(!T||G.load<=0){G.kippt=false;if(T&&T.s)kasseZeigen(T.s);return}const m=Math.min(G.load,d.cap*dt*.95+40*dt);let n=0;if(T.T)n=uebergeben(T.T,G.ware,m);else n=abgeben(T.s,G.ware,m);if(n<=0){G.kippt=false;if(v===drin)toast('Da passt nichts mehr rein');return}G.load=Math.max(0,G.load-n);if(G.load<.5){G.load=0}
     for(let i=0;i<5;i++){const [px,pz]=ort(v,xs+Math.random()*.3,(Math.random()-.5)*d.b*.8);krume(px,G.y+.35,pz,0,-1,0,WFARBE[G.ware],LIEGLAST.includes(G.ware)?.08:.07,G.ware==='silage'||G.ware==='haecksel'?1:0)}if(Math.random()<dt*14)rausch(600,300,.12,.14);return}
    G.kipp=Math.max(0,(G.kipp||0)-dt*1.6);if(v.rohrAus<.14&&!v.aus&&v.v>.12&&G.load<d.cap){const [hx,hz]=ort(v,xs-.35,0),e=haufenBei(x,z)||haufenBei(hx,hz);if(e&&(G.load<1||G.ware===e.w)&&d.was.includes(e.w)){const m=e.nimm(Math.min(d.cap-G.load,d.cap*dt*.75));G.load+=m;G.ware=e.w;FS.stat.geladen=1;v.v*=1-Math.min(.9,dt*2.4);if(m>0&&Math.random()<dt*22){krume(x,G.y+.4,z,0,1.2,0,WFARBE[e.w],.07);if(Math.random()<.4)rausch(420,180,.14,.16)}if(G.load>=d.cap-.5&&v===drin)toast('Schaufel ist voll')}}}
  else if(d.art==='gabel'){G.kipp=0;if(v.rohrAus<.2&&!v.aus&&v.v>.1&&G.ballenA.length<d.cap&&(G.bT=(G.bT||0)-dt)<0)for(let i=0;i<FS.ballen.length;i++){const b=FS.ballen[i],[bx,bz]=ort(v,laderStand(v)[0]+.86,0);if((b[4]||0)>.2&&v.rohrAus<.05&&(b[4]||0)>1||Math.hypot(b[0]-bx,b[1]-bz)>.62)continue;G.ballenA.push(b[3]);balWeg(i);G.bT=.8;rausch(400,160,.18,.25);break}}}
/* Wohin fällt, was aus der Schaufel kommt? {T Anhänger} oder {s Station} */
function laderZiel(v,x,z){const G=v.kopf,w=G.ware;if(v.rohrAus>.5){const T=anhaengerUnter(x,z,w,.7,v.hinten&&v.hinten.d.an==='zug'?null:v.hinten);if(T)return{T}}const s=station(x,z,.6);return s&&passtRein(s,w)&&!(s.lager&&HAUF.some(e=>e.w===w)&&haufenBei(x,z))?{s}:null}
function gabelAb(v){const G=v.kopf,w=G.ballenA[G.ballenA.length-1];if(!w)return;const [a]=laderStand(v),[x,z]=ort(v,a+.86,0),T=GL.find(q=>q.d.art==='ballenwagen'&&q.ballenA.length<q.d.cap&&drinK(gKasten(q),x,z,.6));if(T&&v.rohrAus>.35){G.ballenA.pop();if(NET.an&&!meinsG(T))netzSag({t:'balr',nr:T.nr,w});else T.ballenA.push(w);rausch(400,120,.2,.25);return}
  const s=station(x,z,.8);if(s&&passtRein(s,balW(w))){if(abgeben(s,balW(w),balL(w),true)>0){G.ballenA.pop();FS.stat.abgeladen=1;kasseZeigen(s)}else toast('Da passt kein Ballen mehr rein');rausch(400,120,.2,.25);return}
  if(FS.ballen.length>=BMAX)return toast('Hier liegt schon genug rum');let y=0;for(const b of FS.ballen)if(Math.hypot(b[0]-x,b[1]-z)<.95)y=Math.max(y,(b[4]||0)+(b[3][0]==='q'?.9:1.16));const oben=laderStand(v)[1]-.45;if(y>oben+.35)return toast('Erst höher heben');if(y>4)return toast('Höher stapelt sich das nicht');G.ballenA.pop();const b=[+x.toFixed(2),+z.toFixed(2),+(v.yaw+(w[0]==='q'?Math.PI/2:0)).toFixed(2),w];if(y>0){b.push(+y.toFixed(2));FS.stat.gestapelt=Math.max(FS.stat.gestapelt||0,Math.round(y))}balDazu(b);rausch(380,110,.2,.28)}
/* Unten weg, oben rutscht nach */
function balFall(x,z,y){for(const b of FS.ballen)if((b[4]||0)>y&&Math.hypot(b[0]-x,b[1]-z)<.95){let u=0;for(const c of FS.ballen)if(c!==b&&(c[4]||0)<b[4]&&Math.hypot(b[0]-c[0],b[1]-c[1])<.95)u=Math.max(u,(c[4]||0)+(c[3][0]==='q'?.9:1.16));if(u<b[4]){if(u>0)b[4]=u;else b.length=4;balNeu=true}}}

/* ---- Überladen: Rohr oder Band vom Anhänger auf einen anderen ---- */
function rohrTakt(v,G,dt){if(!G.rohrAn||G.rohrAus<.96||G.load<=0)return;const [x,z]=ort(G,G.rohrX,G.rohrZ-G.rohrL),T=anhaengerUnter(x,z,G.ware,1.1,G);if(!T)return melde(v,'Stell einen Anhänger links neben den '+(G.d.art==='roder'?'Roder':'Wagen'),9);
  const m=uebergeben(T,G.ware,Math.min(G.load,G.d.cap*.075*dt+260*dt));G.load=Math.max(0,G.load-m);FS.stat.umgeladen=1;for(let i=0;i<4;i++)krume(x+(Math.random()-.5)*.3,G.y+G.rohrY+.1,z+(Math.random()-.5)*.3,0,-1,0,WFARBE[G.ware],G.d.art==='roder'?.075:.05);if(Math.random()<dt*14)rausch(1300,700,.1,.09);if(G.load<.5){G.load=0;G.rohrAn=false;if(v===drin)toast('Leer')}}

/* ---- Feldarbeit ---- */
function roden(v,G,o){const d=G.d;if(G.load>=d.cap)return melde(v,'Bunker ist voll! Mit R das Band raus und einen Anhänger daneben stellen',4);let n=0,falsch=null,unreif=0;zellen(o.x,o.z,o.fx,o.fz,o.schritt,o.b+.1,k=>{if(fz[k]!==Z_SAAT||!ff[k]||G.load>=d.cap)return;if(fw[k]<REIF){unreif=1;return}const fr=FRUCHT[ff[k]];if(fr.werk!==d.werk){falsch=fr;return}const e=ertragVon(k);G.ware=fr.id;G.load=Math.min(d.cap,G.load+e);FS.stat.ernte+=e;fz[k]=Z_GRUBBER;ff[k]=fw[k]=fd[k]=lt[k]=lm[k]=fu[k]=0;merk(k);n++});
  if(n){G.n=n;G.staubT=G.staubT||0;const kart=d.werk==='kart';for(let i=0;i<4;i++){const [px,pz]=ort(G,d.xa-.6-Math.random()*1.6,(Math.random()-.5)*o.b);krume(px,rhAt(px,pz)+.7+Math.random()*.6,pz,-o.fx,.8,-o.fz,i%2?(kart?0xc79f62:0xd8cbb0):0x4a3420,i%2?.07:.06)}if(!kart&&Math.random()<.5){const [px,pz]=ort(G,d.xa+1,(Math.random()-.5)*o.b);krume(px,rhAt(px,pz)+.4,pz,-o.fz*3,1.6,o.fx*3,0x5c9a30,.08,1)}if(G.staubT<0){G.staubT=.08;const [px,pz]=ort(G,d.xa-1,(Math.random()-.5)*o.b);puff(px,rhAt(px,pz)+.4,pz,1.5,0x8a6f50,.6,.22,1.2)}}
  else if(falsch)melde(v,`${falsch.name}: Dafür ist der hier nicht gebaut`);else if(unreif)melde(v,'Noch grün hinter den Ohren. Warten, bis es reif ist')}
function striegeln(v,G,o){let n=0,gross=0;zellen(o.x,o.z,o.fx,o.fz,o.schritt,o.b,k=>{const u=fu[k]&3;if(fz[k]!==Z_SAAT||!u||u===3)return;if(fw[k]>3){gross=1;return}if(u===1||fw[k]<2)fu[k]&=~3;else fu[k]=fu[k]&~3|1;merk(k);n++});if(n){G.n=n;FS.stat.gestriegelt=(FS.stat.gestriegelt||0)+n;for(let i=0;i<4;i++){const [px,pz]=ort(G,-1.8,(Math.random()-.5)*o.b);krume(px,rhAt(px,pz)+.1,pz,-o.fx,1.2,-o.fz,i%2?0x6a8a34:0x5a4028,.045,i%2)}}else if(gross)melde(v,'Zu spät zum Striegeln, die Pflanzen sind schon zu hoch. Jetzt hilft nur noch die Spritze')}
function mistWurf(v,G,fx,fz){for(let i=0;i<8;i++){const w=(Math.random()-.5)*2.5+Math.PI,s=4+Math.random()*G.d.b*.7,c=Math.cos(w),q=Math.sin(w),[px,pz]=ort(G,G.auswurf[0],(Math.random()-.5)*1.4);krume(px,G.y+.8+Math.random()*1.3,pz,(fx*c-fz*q)*s,1.5+Math.random()*2.4,(fz*c+fx*q)*s,i%3?0x3a2a18:0x8a6f3a,.05+Math.random()*.05,i%3?0:1)}if(Math.random()<.2){const [px,pz]=ort(G,G.auswurf[0]-1.5,(Math.random()-.5)*3);puff(px,G.y+1,pz,2,0x7a6040,.3,.16,1)}}

/* ---- Mischfutter: am besten etwa halb Silage, ein Drittel Heu, der Rest Stroh ---- */
function mischGut(G){const m=G.mix||{},s=Object.values(m).reduce((a,b)=>a+b,0);if(s<1)return 0;const a=((m.silage||0)+(m.haecksel||0)*.8+(m.gras||0)*.7+(m.kartoffel||0)*.8+(m.ruebe||0)*.8)/s,b=(m.heu||0)/s,c=(m.stroh||0)/s;return clamp(1.08-(Math.abs(a-.52)+Math.abs(b-.32)+Math.abs(c-.16))*1.25,.1,1)}
const FUTGUT={silage:.5,haecksel:.25,gras:.25,heu:.35};
function mischAb(v,G,dt){const s=statFuer(v);if(G.load<=0||!s||!s.tier||!passtRein(s,'misch')){G.kippt=false;if(G.load<=0){G.load=0;G.mix={};if(v===drin)toast('Leer. Die Kühe schmatzen')}return}G.kipp=1;const q=mischGut(G),m=Math.min(G.load,700*dt),t=TS(s.tier),f0=t.futter,n=tierFutter(s.tier,'misch',m);if(n<=0){G.kippt=false;if(v===drin)toast('Der Trog ist voll');return}t.gut=(t.gut*f0+q*n)/(f0+n);const r=1-n/G.load;for(const w in G.mix)G.mix[w]*=r;G.load=Math.max(0,G.load-n);FS.stat.gemischt=1;
  for(let i=0;i<5;i++){const [px,pz]=ort(G,G.auswurf[0]+(Math.random()-.5)*.9,-1.9);krume(px,G.y+.9,pz,0,-1,0,i%2?WFARBE.silage:WFARBE.heu,.08,1)}if(Math.random()<dt*10)rausch(700,350,.12,.1)}

/* ---- Je Bild und Maschine ---- */
function technikTakt(v,dt){if(v.lader)laderTakt(v,dt);const G=v.hinten;if(G&&G.rohr)rohrTakt(v,G,dt);
  /* Festfahren im Silo */
  if(Math.abs(v.v)>.3){const q=siloBei(v.x,v.z);if(q){const s=FS.silo[q.i];if(!s.a&&s.l>500&&s.v<1)s.v=Math.min(1,s.v+(v.d.t+ladT(v))*Math.abs(v.v)*dt/(s.l*.024))}}
  /* Reparieren und Waschen */
  if(v.tut){const s=station(v.x,v.z,1.5);if(!s||Math.abs(v.v)>.5){v.tut='';return}if(v.tut==='werk'){const m=Math.min(v.schaden,.22*dt),p=m*repPreis(v,s);if(p>FS.geld&&!frei()){v.tut='';return toast('Dafür fehlt dir Kohle')}geld(-p,'Reparatur');v.schaden-=m;if(Math.random()<dt*7){klang(900+Math.random()*900,700,.05,.12,{typ:'square'});const [x,z]=ort(v,v.lang[1]*.7,v.breit*(Math.random()<.5?1:-1));for(let i=0;i<5;i++)krume(x,v.y+1,z,(Math.random()-.5)*4,2+Math.random()*2,(Math.random()-.5)*4,0xffc04a,.025)}if(v.schaden<.002){v.schaden=0;v.tut='';FS.stat.repariert=1;toast('Läuft wieder wie neu');beep([520,660,880],.07)}}
   else{const l=[v,v.kopf,v.hinten].filter(Boolean),d=Math.max(...l.map(o=>o.dreck||0));for(const o of l)o.dreck=Math.max(0,(o.dreck||0)-dt*.22);for(let i=0;i<5;i++){const o=l[Math.random()*l.length|0],[x,z]=ort(o,(Math.random()-.5)*3,(Math.random()<.5?1:-1)*1.3);krume(x,o.y+1+Math.random()*1.2,z,(Math.random()-.5)*2,1+Math.random(),(Math.random()-.5)*2,0xd8ecf4,.03)}if(Math.random()<dt*9){const [x,z]=ort(v,(Math.random()-.5)*3,(Math.random()-.5)*2.4);puff(x,v.y+1,z,2,0xe8f2f6,.5,.22,.9);rausch(2600,1800,.16,.08)}if(d<.01){v.tut='';FS.stat.gewaschen=1;toast('Glänzt wie am ersten Tag');beep([660,880],.06)}}}}
const repPreis=(v,s)=>frei()?0:(v.d.p0||v.d.preis)*.05*(s.id==='kurt'?.75:1)*(hart()?1.5:1);

/* ---- Was R hier kann ---- */
function technikInfo(v,s){const G=v.hinten,K2=v.lader?v.kopf:null;if(v.tut)return{t:'Stopp',tu:()=>v.tut=''};
  if(K2){const [x,z]=ort(v,laderSpitze(v),0);if(K2.kippt)return{t:'Stopp',tu:()=>K2.kippt=false};if(K2.d.art==='schaufel'&&K2.load>1){const T=laderZiel(v,x,z);if(T)return{t:T.T?'Auf den Wagen kippen':T.s.kauf?WARE[K2.ware]+' verkaufen':T.s.tier?'Füttern':'Abkippen',tu:()=>K2.kippt=true};if(v.rohrAus>.5)return{t:'Über einen Wagen fahren',tu:()=>toast('Schaufel über einen Anhänger halten, dann kippen')}}if(K2.d.art==='gabel'&&K2.ballenA.length)return{t:'Ballen ablegen',tu:()=>gabelAb(v)}}
  if(G&&G.d.rohr!==0&&G.rohr){if(!(s&&passtRein(s,G.ware)&&G.load>1))return G.load>1||G.rohrAn?{t:G.d.art==='roder'?(G.rohrAn?'Band einklappen':'Band ausklappen'):G.rohrAn?'Rohr einklappen':'Rohr ausklappen',tu:()=>{G.rohrAn=!G.rohrAn;rausch(320,480,.4,.12)}}:null;if(G.d.art==='umlade')return{t:s.kauf?WARE[G.ware]+' verkaufen':'Abladen',tu:()=>G.kippt=true}}
  if(s){if(s.silo!=null&&!(G&&G.load>1&&passtRein(s,G.ware))){const q=FS.silo[s.silo];if(!q.a&&q.l>=4000)return{t:'Silo zudecken',tu:()=>siloZu(s.silo)}}
   if((s.id==='werk'||s.id==='kurt')&&v.schaden>.03)return{t:'Reparieren'+(frei()?'':', '+eur(v.schaden*repPreis(v,s))),tu:()=>{v.tut='werk'}};
   if(s.id==='wasch'&&Math.max(...[v,v.kopf,v.hinten].map(o=>o?o.dreck||0:0))>.04)return{t:'Waschen',tu:()=>{v.tut='wasch'}}}
  return null}
