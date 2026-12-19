/* ---------- Fahrer: aussteigen, Motor, Handbremse, Licht, dazu Tageszeit und nachwachsendes Gras ---------- */
const tot=v=>v.aus||leer0(v);
const schalter=()=>{const v=V[cur];for(const [id,f] of [['bMotor',!v.aus],['bHand',!!v.hand],['bLicht',!!v.licht]]){$(id).setAttribute('aria-pressed',f);$(id).hidden=fuss.an}$('bRaus').textContent=fuss.an?'Einsteigen':'Aussteigen';$('bCab').hidden=fuss.an;document.body.classList.toggle('zufuss',fuss.an)};
function motor(){const v=V[cur];if(fuss.an)return;v.aus=!v.aus;beep(v.aus?[120,80,50]:[60,90,70,110],.09,'sawtooth');schalter();hud(true)}
function handbremse(){const v=V[cur];if(fuss.an)return;v.hand=!v.hand;beep(v.hand?[300,220]:[220,300],.04);schalter();hud(true)}
function licht(){if(fuss.an)return;V[cur].licht=!V[cur].licht;beep([500],.03);schalter()}

/* Zu Fuss */
const fuss={an:false,x:0,z:0,y:0,yaw:0,v:0,gy:0,t:0};
const mann=new THREE.Group(),glied=[];mann.visible=false;scene.add(mann);
{box(.3,.62,.5,M.or,mann,0,1.16,0);box(.32,.1,.52,M.wh,mann,0,1.1,0);const k=(r,m,y)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);o.position.set(0,y,0);mann.add(o)};k(.17,new THREE.MeshStandardMaterial({color:0xe0a988,roughness:.8}),1.64);k(.2,M.y,1.72);box(.5,.04,.38,M.y,mann,.06,1.72,0);
 for(const [z,y,l,b,m] of [[-.13,.86,.86,.19,M.bl],[.13,.86,.86,.19,M.bl],[-.33,1.44,.62,.14,M.or],[.33,1.44,.62,.14,M.or]]){const g=new THREE.Group();g.position.set(0,y,z);box(b,l,b,m,g,0,-l/2,0);mann.add(g);glied.push(g)}shade(mann)}
const naechste=()=>{let b=-1,bd=99;V.forEach((v,i)=>{const d=Math.hypot(v.x-fuss.x,v.z-fuss.z)-v.rad;if(d<2.2&&d<bd){bd=d;b=i}});return b};
function ausEin(){if(!playing||paused)return;if(fuss.an){const i=naechste();if(i<0)return toast('Geh näher an eine Maschine ran');return go(i)}
  const v=V[cur];if(v.air||Math.abs(v.v)>1.5)return toast('Erst anhalten');if(v.hoch>1)return toast('Erst landen');if(cab)kabineUm();pinselUm(false);const [fx,fz]=fwd(v.yaw),r=v.rad*.8+.8;
  Object.assign(fuss,{an:true,x:clamp(v.x+fz*r,-H+2,H-2),z:clamp(v.z-fx*r,Z0+2,Z1-2),yaw:v.yaw,v:0});fuss.y=fuss.gy=rhAt(fuss.x,fuss.z);mann.visible=true;ptr.down=false;orb.d=7;orb.pitch=.35;schalter();hud(true)}
/* go() ruft das auf: wer eine Maschine nimmt, sitzt wieder drin */
function einsteigen(){fuss.an=false;mann.visible=false;schalter()}
function gehen(dt){if(!fuss.an||!playing||paused)return;const f=fuss,t=clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)+joy.y,-1,1),s=clamp((K.KeyA||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0)-joy.x,-1,1);
  f.yaw+=s*2.6*dt;f.v=damp(f.v,t*(t<0?1.6:K.ShiftLeft||K.ShiftRight?5.6:2.8),9,dt);const [fx,fz]=fwd(f.yaw),x=f.x+fx*f.v*dt,z=f.z+fz*f.v*dt,g=Math.sign(f.v)*.45;
  if(inMap(x,z,-2)&&hAt(x+fx*g,z+fz*g)-hAt(f.x,f.z)<.75){f.x=x;f.z=z}else f.v=0;
  const weg=(x,z,r)=>{const dx=f.x-x,dz2=f.z-z,d=Math.hypot(dx,dz2)||1;if(d<r){f.x=x+dx/d*r;f.z=z+dz2/d*r}};for(const v of V)weg(v.x,v.z,v.rad*.72);for(const t of wald)if(!t.st)weg(t.x,t.z,.5);
  f.gy=rhAt(f.x,f.z);f.y=damp(f.y,f.gy,14,dt);f.t+=f.v*dt*2.6;if(!orb.drag&&orb.hold<0)orb.yaw+=wrap(f.yaw-orb.yaw)*(1-Math.exp(-5*dt));
  mann.position.set(f.x,f.y+Math.abs(Math.sin(f.t))*.04,f.z);mann.rotation.y=f.yaw;const a=Math.sin(f.t)*clamp(Math.abs(f.v)/3,0,1)*.75;glied.forEach((q,i)=>{q.rotation.z=(i===0||i===3?a:-a)})}

/* Scheinwerfer und Tageszeit. G.zeit: 0 Tag, 1 Abend, 2 Nacht, 3 Wechsel (ein Tag dauert 12 Minuten) */
const lampe=new THREE.SpotLight(0xfff0cf,0,60,.62,.6,2);lampe.visible=false;scene.add(lampe,lampe.target);
const NFOG=new THREE.Color(0x0a1220),AFOG=new THREE.Color(0xd98a5a),NSONNE=new THREE.Color(0x8fb0ff),ASONNE=new THREE.Color(0xff9a55);let tagNr=-1,tagK='',tagB=null;
function tageszeit(){let n=0,a=0;if(G.zeit===1)a=1;else if(G.zeit===2)n=1;else if(G.zeit===3){const c=-Math.cos((time/720+.35)*6.283);n=smooth(.1,-.45,c);a=smooth(.55,.15,c)*(1-n)}
  const v=V[cur],[fx,fz]=fwd(v.yaw+(cur===0?ex.slew:0)),g=v.g;lichtSchein(n);lampe.visible=!!v.licht&&playing;if(lampe.visible){lampe.intensity=lerp(160,1500,n);lampe.position.set(v.x+fx*1.6*g,v.y+(cur===2?1.1:3.1*g),v.z+fz*1.6*g);lampe.target.position.set(v.x+fx*14,v.y+Math.tan(v.pitch||0)*8-.5,v.z+fz*14);lampe.target.updateMatrixWorld()}
  const sch=G.schatten>0&&!(n>.95&&lampe.visible);if(sun.castShadow!==sch)sun.castShadow=sch; // nachts mit Licht ohne Mondschatten, das spart viel
  if(tagNr!==ENV.nr){tagNr=ENV.nr;tagK='';tagB={f:scene.fog.color.clone(),s:sky.material.uniforms.f.value.clone(),c:sun.color.clone(),i:sun.intensity,h:ENV.hemi.intensity}}
  const k=n.toFixed(2)+a.toFixed(2);if(k===tagK)return;tagK=k;R.toneMappingExposure=lerp(1.12,.3,n);scene.fog.color.copy(tagB.f).lerp(AFOG,a*.55).lerp(NFOG,n);
  sky.material.uniforms.f.value.copy(tagB.s);const q=sky.material.uniforms.f.value;q.x*=lerp(1,1.15,a)*lerp(1,.07,n);q.y*=lerp(1,.72,a)*lerp(1,.1,n);q.z*=lerp(1,.55,a)*lerp(1,.17,n);sun.color.copy(tagB.c).lerp(ASONNE,a*.8).lerp(NSONNE,n);sun.intensity=tagB.i*lerp(1,.75,a)*lerp(1,.5,n);ENV.hemi.intensity=tagB.h}

/* Gras waechst nach, immer ein Block auf einmal. Festgefahrener Boden bleibt lange kahl und lockert sich nur langsam */
let wBlock=0,wT=0;
function wachsen(dt){if(NET.gast||map===2||map===3||map===4||(wT+=dt)<(GROSS?.03:.1))return;wT=0;const c=wBlock;wBlock=(wBlock+1)%(CN*CN);let neu=false;const ci=c%CN*CH,cj=(c/CN|0)*CH;
  for(let j=cj;j<Math.min(N,cj+CH);j++)for(let i=ci;i<Math.min(N,ci+CH);i++){const k=j*N+i;if(wild[k]>=1||bio[k]>1||fix[k]||road[k]||mob[k]||gr[k]*loose[k]>.04||sa[k]*loose[k]>.04||h[k]<wl[k]||wd[k]>.02)continue;
    const p=Math.max(0,1-comp[k]/.5);if(comp[k]<.8)comp[k]=Math.max(0,comp[k]-.006);if(p>0){wild[k]=Math.min(1,wild[k]+.06*p*p);tint[k]*=1-.12*p;neu=true}}
  if(neu)dirty[c]=netD[c]=1}
for(const [id,f] of [['bMotor',motor],['bHand',handbremse],['bLicht',licht],['bRaus',ausEin]])$(id).onclick=e=>{f();e.target.blur()};
const mehrUm=(an=!document.body.classList.contains('mehr'))=>{document.body.classList.toggle('mehr',an);$('bMehr').setAttribute('aria-expanded',an)};$('bMehr').onclick=e=>{mehrUm();e.target.closest('button').blur()};
