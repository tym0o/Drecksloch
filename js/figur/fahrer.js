/* ---------- Fahrer: aussteigen, Motor, Handbremse, Licht, dazu Tageszeit und nachwachsendes Gras ---------- */
const tot=v=>v.aus||leer0(v);
const schalter=()=>{const v=V[cur];for(const [id,f] of [['bMotor',!v.aus],['bHand',!!v.hand],['bLicht',!!v.licht]]){$(id).setAttribute('aria-pressed',f);$(id).hidden=fuss.an}$('bRaus').textContent=fuss.auf?'Absteigen':fuss.an?'Einsteigen':'Aussteigen';if(fuss.an)$('bAct').textContent=smIch?smIch.knopf:fuss.auf?'Teer':'Springen';$('bHand').textContent=smIch&&smIch.hand2?smIch.handK:'Handbremse';if(smIch&&smIch.hand2){$('bHand').hidden=false;$('bHand').setAttribute('aria-pressed',!!smIch.an)}$('bAbw').hidden=!(smIch&&smIch.id==='rad'&&map===8);$('bAbw').textContent=W.halde?'Abraum aufs Band':'Abraum auf Haufen';$('bCab').hidden=fuss.an;document.body.classList.toggle('zufuss',fuss.an)};
function motor(){const v=V[cur];if(fuss.an)return;v.aus=!v.aus;beep(v.aus?[120,80,50]:[60,90,70,110],.09,'sawtooth');schalter();hud(true)}
function handbremse(){const v=V[cur];if(smIch&&smIch.hand2)return smIch.hand2();if(fuss.an)return;v.hand=!v.hand;beep(v.hand?[300,220]:[220,300],.04);schalter();hud(true)}
function licht(){if(fuss.an)return;V[cur].licht=!V[cur].licht;beep([500],.03);schalter()}

/* Zu Fuss. Wie die Figur aussieht, steht in figur.js. y ist die sichtbare Höhe, luft die Sprunghöhe */
const fuss={an:false,x:0,z:0,y:0,yaw:0,v:0,gy:0,t:0,luft:0,vy:0,wink:0,auf:false}; // auf: fährt die Teermaschine
let ich=null;const ichNeu=()=>{if(ich)figurWeg(ich);ich=figurBauen(meinAus);ich.visible=fuss.an;scene.add(ich)};ichNeu();
const naechste=()=>{let b=-1,bd=99;V.forEach((v,i)=>{if(NET.an&&NET.sitze[i]!==null&&NET.sitze[i]!==NET.nr)return;const d=Math.hypot(v.x-fuss.x,v.z-fuss.z)-v.rad;if(d<2.2&&d<bd){bd=d;b=i}});return b};
function ausEin(){if(!playing||paused)return;if(smIch)return smAb();if(fuss.auf)return teAb();if(fuss.an){const i=naechste();if(i<0&&teFern(fuss)<4.4)return teAuf();if(i<0&&pkNah(fuss))return pkTausch(pkNah(fuss));if(i<0&&smFern(fuss))return smAuf(smFern(fuss));if(i<0&&hubTaste())return;if(i<0&&NET.an){const o=[...V,...PARK].find(q=>flFahrer(q)!==null&&flFahrer(q)!==NET.nr&&Math.hypot(q.x-fuss.x,q.z-fuss.z)<q.rad+2.2);if(o)return toast('Da sitzt schon '+(NET.leute.find(l=>l.nr===flFahrer(o))?.name||'jemand'))}if(i<0)return toast('Geh näher an eine Maschine ran');return go(i)}
  const v=V[cur];if(v.air||Math.abs(v.v)>1.5)return toast('Erst anhalten');if(v.hoch>1)return toast('Erst landen');if(cab)kabineUm();pinselUm(false);const [fx,fz]=fwd(v.yaw),r=v.rad*.8+.8;
  Object.assign(fuss,{an:true,x:clamp(v.x+fz*r,-H+2,H-2),z:clamp(v.z-fx*r,hinten(v.x),Z1-2),yaw:v.yaw,v:0,luft:0,vy:0,wink:0});fuss.y=fuss.gy=rhAt(fuss.x,fuss.z);ich.visible=true;ptr.down=false;orb.d=6;orb.pitch=.28;schalter();hud(true)}
/* go() ruft das auf: wer eine Maschine nimmt, sitzt wieder drin */
function einsteigen(){if(smIch)smAb(true);else if(fuss.auf)teAb(true);fuss.an=false;ich.visible=false;schalter()}
function winken(){if(!fuss.an||fuss.auf)return;fuss.wink=1.8;beep([620,780],.03)}
function gehen(dt){if(!fuss.an||fuss.auf||!playing||paused)return;const f=fuss,t=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+joy.y,s=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+joy.x,nass=wlAt(f.x,f.z)>hAt(f.x,f.z)+.5;
  /* Laufen aus Sicht der Kamera: W weg von ihr, S auf sie zu, A und D zur Seite. Der Körper dreht sich von allein in die Laufrichtung */
  if(!f.v)f.vx=f.vz=0;const m=Math.min(1,Math.hypot(t,s)),[cx,cz]=fwd(orb.yaw),q=m>.08?m/Math.hypot(t,s):0,wx=(cx*t-cz*s)*q,wz=(cz*t+cx*s)*q,tempo=(K.ShiftLeft||K.ShiftRight||Math.hypot(joy.x,joy.y)>.92?5.6:2.8)*(satt>0?1.25:1)*(nass?.45:1);
  f.vx=damp(f.vx,wx*tempo,f.luft>0?2:9,dt);f.vz=damp(f.vz,wz*tempo,f.luft>0?2:9,dt);f.v=Math.hypot(f.vx,f.vz);if(f.v<.02&&!q)f.v=f.vx=f.vz=0;
  if(q)f.yaw+=wrap(Math.atan2(-wz,wx)-f.yaw)*(1-Math.exp(-11*dt));
  const frei2=(dx,dz)=>{const l=Math.hypot(dx,dz);if(l<1e-6)return false;const x=f.x+dx,z=f.z+dz;if(!inMap(x,z,-2)||hAt(x+dx/l*.45,z+dz/l*.45)-hAt(f.x,f.z)>=.75+f.luft)return false;f.x=x;f.z=z;return true};
  if(f.v&&!frei2(f.vx*dt,f.vz*dt)){if(frei2(f.vx*dt,0))f.vz=0;else if(frei2(0,f.vz*dt))f.vx=0;else f.vx=f.vz=0;f.v=Math.hypot(f.vx,f.vz)} // an Kanten entlangrutschen statt kleben
  const weg=(x,z,r)=>{const dx=f.x-x,dz2=f.z-z,d=Math.hypot(dx,dz2)||1;if(d<r){f.x=x+dx/d*r;f.z=z+dz2/d*r}};stossFuss(f);for(const t of wald)if(!t.st)weg(t.x,t.z,.5);
  if((K.Space||ptr.alt)&&f.luft<=0&&!nass){f.vy=cheat.mond?4.2:4.6;f.luft=.01;rausch(500,260,.1,.1)}if(f.luft>0){f.vy-=(cheat.mond?4:13)*dt;f.luft+=f.vy*dt;if(f.luft<=0){f.luft=f.vy=0;puff(f.x,f.gy+.1,f.z,.5)}}
  const t0=f.t;f.gy=rhAt(f.x,f.z);f.y=damp(f.y,f.gy,14,dt);f.t+=f.v*dt*(f.v>3.4?1.75:2.5);f.wink=Math.max(0,f.wink-dt);
  if(f.luft<=0&&f.v>.6&&Math.floor(f.t/Math.PI+.5)!==Math.floor(t0/Math.PI+.5)){const r=f.v>3.4;rausch(nass?1400:420,nass?600:180,.08,r?.1:.05);if(r||nass)puff(f.x,f.gy+.08,f.z,nass?.4:.3,nass?0xdcefff:undefined,.4)} // ein Schritt
  ich.position.set(f.x,f.y+f.luft+.02,f.z);ich.rotation.set(0,f.yaw,0);figurLauf(ich,f.v,f.t,f.luft,f.wink,dt)}

/* Scheinwerfer und Tageszeit. G.zeit: 0 Tag, 1 Abend, 2 Nacht, 3 Wechsel (ein Tag dauert 12 Minuten) */
const lampe=new THREE.SpotLight(0xfff0cf,0,60,.62,.6,2);lampe.visible=false;scene.add(lampe,lampe.target);
const NFOG=new THREE.Color(0x0a1220),AFOG=new THREE.Color(0xd98a5a),NSONNE=new THREE.Color(0x8fb0ff),ASONNE=new THREE.Color(0xff9a55);let tagNr=-1,tagK='',tagB=null;
let nachtN=0; // 0 Tag, 1 Nacht
function tageszeit(){let n=0,a=0;if(G.zeit===1)a=1;else if(G.zeit===2)n=1;else if(G.zeit===3){const c=-Math.cos((time/720+.35)*6.283);n=smooth(.1,-.45,c);a=smooth(.55,.15,c)*(1-n)}nachtN=n;abNacht.value=n;
  const v=V[cur],[fx,fz]=fwd(v.yaw+(cur===0?ex.slew:0)),g=v.g;lichtSchein(n);lampe.visible=!!v.licht&&playing;if(lampe.visible){lampe.intensity=lerp(160,1500,n)*tunHell(v);lampe.distance=60*tunHell(v);lampe.position.set(v.x+fx*1.6*g,v.y+(cur===2?1.1:3.1*g),v.z+fz*1.6*g);lampe.target.position.set(v.x+fx*14,v.y+Math.tan(v.pitch||0)*8-.5,v.z+fz*14);lampe.target.updateMatrixWorld()}
  const sch=G.schatten>0&&!(n>.95&&lampe.visible);if(sun.castShadow!==sch)sun.castShadow=sch; // nachts mit Licht ohne Mondschatten, das spart viel
  if(tagNr!==ENV.nr){tagNr=ENV.nr;tagK='';tagB={f:scene.fog.color.clone(),s:sky.material.uniforms.f.value.clone(),c:sun.color.clone(),i:sun.intensity,h:ENV.hemi.intensity}}
  const k=n.toFixed(2)+a.toFixed(2);if(k===tagK)return;tagK=k;R.toneMappingExposure=lerp(1.12,.3,n);scene.fog.color.copy(tagB.f).lerp(AFOG,a*.55).lerp(NFOG,n);
  sky.material.uniforms.f.value.copy(tagB.s);const q=sky.material.uniforms.f.value;q.x*=lerp(1,1.15,a)*lerp(1,.07,n);q.y*=lerp(1,.72,a)*lerp(1,.1,n);q.z*=lerp(1,.55,a)*lerp(1,.17,n);sun.color.copy(tagB.c).lerp(ASONNE,a*.8).lerp(NSONNE,n);sun.intensity=tagB.i*lerp(1,.75,a)*lerp(1,.5,n);ENV.hemi.intensity=tagB.h}

/* Gras waechst nach, immer ein Block auf einmal. Festgefahrener Boden bleibt lange kahl und lockert sich nur langsam */
let wBlock=0,wT=0;
function wachsen(dt){if(NET.gast||map===2||map===4||(wT+=dt)<.03)return;wT=0;const c=wBlock;wBlock=(wBlock+1)%(CN*CN);let neu=false;const ci=c%CN*CH,cj=(c/CN|0)*CH;
  for(let j=cj;j<Math.min(N,cj+CH);j++)for(let i=ci;i<Math.min(N,ci+CH);i++){const k=j*N+i;if(wild[k]>=1||bio[k]>1||fix[k]||road[k]||mob[k]||gr[k]*loose[k]>.04||sa[k]*loose[k]>.04||h[k]<wl[k]||wd[k]>.02)continue;
    const p=Math.max(0,1-comp[k]/.5);if(comp[k]<.8)comp[k]=Math.max(0,comp[k]-.006);if(p>0){wild[k]=Math.min(1,wild[k]+.06*p*p);tint[k]*=1-.12*p;neu=true}}
  if(neu)dirty[c]=netD[c]=1}
for(const [id,f] of [['bMotor',motor],['bHand',handbremse],['bLicht',licht],['bRaus',ausEin]])$(id).onclick=e=>{f();e.target.blur()};
const mehrUm=(an=!document.body.classList.contains('mehr'))=>{document.body.classList.toggle('mehr',an);$('bMehr').setAttribute('aria-expanded',an)};$('bMehr').onclick=e=>{mehrUm();e.target.closest('button').blur()};
