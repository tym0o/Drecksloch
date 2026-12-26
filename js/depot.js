/* ---------- Maschinenpark: hier stehen Kran, Tankwagen, Teermaschine, Brecher und Schaufelrad ----------
   Westlich vom Bauhof hinter den Containern. Nichts taucht mehr vor der Nase auf: hinlaufen, einsteigen, losfahren.
   Steht eine Maschine woanders, holt der Ring an ihrem Stellplatz sie hierher zurück. Der Brecher läuft an der Fernbedienung mit */
const DP_Z=-38.6,DPARK=[{id:'teer',n:'Teermaschine',x:-93,b:2.9},{id:'tkw',n:'Tankwagen',x:-99.6,b:2.7},{id:'kran',n:'Mobilkran',x:-106,b:2.7},{id:'br',n:'Brecher',x:-113.4,b:3.7},{id:'rad',n:'Schaufelrad',x:-131.2,b:8}];
/* Das größte Schaufelrad ist 16 m breit und 24 m lang. Zwischen Zaun und Tormast muss es durchpassen, und je länger, desto weiter vorn steht es */
const dpSm={tkw,kran,rad:srb},dpHeim=p=>[p.x,p.id==='br'?DP_Z+2.4:p.id==='rad'?Math.max(DP_Z,-47.5+7.2*(srb.g||1)):DP_Z,-1.5708];
kran.heim=dpHeim(DPARK[2]);tkw.heim=dpHeim(DPARK[1]);for(const m of [kran,tkw])m.darf=()=>spHat(m.id);
{const alt=Object.getOwnPropertyDescriptor(srb,'heim').get;Object.defineProperty(srb,'heim',{configurable:true,get(){if(map===8)return alt.call(srb);const m=srHab();if(!m)return null;srAn(m);return dpHeim(DPARK[4])}});srb.nur=undefined}
TE_HEIM.splice(0,3,...dpHeim(DPARK[0]));
const dpSteht=p=>{if(p.id==='br'&&!brDa()||p.id==='teer'&&!teDa())return false;const o=p.id==='br'?{x:W.brPos[0],z:W.brPos[1]}:p.id==='teer'?te:dpSm[p.id];return Math.hypot(o.x-p.x,o.z-DP_Z)<7&&(p.id==='br'||p.id==='teer'||o.da)};
const dpDa=p=>p.id==='rad'?!!srHab():spHat(p.id);
const dpStaub=p=>{for(let i=0;i<8;i++)puff(p.x+(Math.random()-.5)*5,.5,DP_Z+(Math.random()-.5)*8,2);beep([330,440,554],.07);changed=true};
/* Zurück auf den Stellplatz. Klappt nur, wenn keiner drauf sitzt und nichts dranhängt */
function dpHolen(id){const p=DPARK.find(q=>q.id===id);if(NET.gast)return toast('Das macht der Gastgeber');if(spHalle(id))W.hal=W.hal.filter(q=>q!==id);
  if(id==='br'){if(steine.some(s=>s.st===DRIN))return toast('Erst fertig mahlen lassen');brFolgt=false;W.brPos=dpHeim(p);brHoehe()}
  else if(id==='teer'){if(te.ich||te.wer!==null)return toast('Da sitzt schon jemand drauf');if(teOk(W.teer))teWeg();W.teP=null}
  else{const m=dpSm[id];if(smIch===m)return;if(m.last)return toast('Da hängt noch was am Haken');const h=dpHeim(p);Object.assign(m,{x:h[0],z:h[1],yaw:h[2],v:0,neu:true,da:true});if(m.stand)m.stand();smMerk(m)}
  dpStaub(p);toast(p.n+' steht im Maschinenpark',2.4)}
const dpTu=p=>{if(!dpDa(p)){lad.vor=p.id==='rad'?[7,SRM[0]]:null;return p.id==='rad'?panel('laden'):ladenBei(p.id)}if(!dpSteht(p))return dpHolen(p.id);if(p.id==='br')return brRuf();if(!fuss.an)return toast('Steig erst aus, dann kannst du einsteigen');
  if(p.id==='teer')return teAuf();const m=dpSm[p.id];if(NET.gast)return toast('Das fährt der Gastgeber');smAuf(m)};
for(const p of DPARK)hubNeu({n:p.n,x:p.id==='rad'?-121.4:p.x,z:-30.2,r:1.7,klein:1,dp:p,tu:()=>dpTu(p),get k(){return !dpDa(p)?p.n+' ansehen':!dpSteht(p)?p.n+' zurückholen':p.id==='br'?brFolgt?'Brecher anhalten':'Brecher mitnehmen':p.n+' fahren'}});
/* ---- Brecher an der Fernbedienung: er rollt auf Ketten hinter einem her ---- */
let brFolgt=false,brStau=0;const BR_KASTEN=[4.2,6.8,1.7];
const brGeht=(x,z,a)=>{const [fx,fz]=fwd(a);let lo=1e9,hi=-1e9;for(const u of [-3,0,3,6])for(const w of [-1.5,1.5]){const px=x+fx*u-fz*w,pz=z+fz*u+fx*w,k=cell(px,pz);if(k<0||!inMap(px,pz,-3)||wd[k]>.25)return false;const y=hAt(px,pz);lo=Math.min(lo,y);hi=Math.max(hi,y)}if(hi-lo>2.6)return false;
  const q=kasten({x,z,yaw:a,g:1,y:0},BR_KASTEN);return !BAUTEN.some(b=>kastenStoss(q,bauKasten(b)))&&!V.some((v,i)=>kastenStoss(q,kasten(v,STOSS[i])))&&!SM.some(m=>m.da&&kastenStoss(q,kasten(m,m.stoss)))&&!wald.some(b=>!b.st&&Math.hypot(b.x-x,b.z-z)<3.4)};
function brRuf(){if(NET.gast)return toast('Das macht der Gastgeber');if(!brFolgt&&steine.some(s=>s.st===DRIN))return toast('Erst fertig mahlen lassen');brFolgt=!brFolgt;brStau=0;beep(brFolgt?[520,700]:[700,520]);changed=true;toast(brFolgt?'Der Brecher rollt dir hinterher. Zum Anhalten noch mal drücken':'Brecher steht',3)}
const brRing=hubNeu({n:'Fernbedienung',frei:true,x:-999,z:0,r:1.6,klein:1,get k(){return brFolgt?'Brecher anhalten':'Brecher mitnehmen'},tu:brRuf});
function depot(dt){const p=W.brPos;if(!p||!playing){brRing.an=false;return}
  if(brFolgt){const o=fuss.an?fuss:V[cur],dx=o.x-p[0],dz=o.z-p[1],d=Math.hypot(dx,dz);if(d>60){brFolgt=false;toast('Der Brecher hat dich verloren und wartet',3)}
    else if(d>9.5&&!BAT.an){const w=wrap(Math.atan2(-dz,dx)-p[2]),da=clamp(w,-.7*dt,.7*dt),a=p[2]+da,v=Math.abs(w)<.8?Math.min(3.4,(d-8.5)*.9)*(1-Math.abs(w)*.8):0,[fx,fz]=fwd(a),x=p[0]+fx*v*dt,z=p[1]+fz*v*dt;
      if(brGeht(x,z,a)){p[0]=x;p[1]=z;p[2]=wrap(a);brStau=0;brHoehe();rumble=Math.max(rumble,.02);if(Math.random()<dt*5)puff(x-fx*3,hAt(x,z)+.3,z-fz*3,1)}
      else if((brStau+=dt)>3){brFolgt=false;toast('Der Brecher kommt hier nicht weiter',3);beep([300,240],.1)}}}
  const [fx,fz]=fwd(p[2]),x=p[0]+fx*1.5-fz*4.4,z=p[1]+fz*1.5+fx*4.4,heim=dpSteht(DPARK[3]);brRing.an=fuss.an&&!heim&&!NET.gast;brRing.x=x;brRing.z=z;brRing.ring.position.x=x;brRing.ring.position.z=z}
/* ---- Aussehen: Betonplatte, Stellplätze, Tor, Schrauberbude, Regal, Zaun ---- */
const dpG=new THREE.Group();scene.add(dpG);
{const g=dpG,gb=BH.gelb,st=M.st,x0=-140,x1=-89;const pl=klotz(g,x1-x0,.03,19,BH.boden,(x0+x1)/2,.004,-38.6);pl.receiveShadow=true;for(let x=x0+6;x<x1;x+=6)klotz(g,.05,.034,19,BH.innen,x,.005,-38.6);klotz(g,x1-x0,.034,.05,BH.innen,(x0+x1)/2,.005,-38.6);
  for(const p of DPARK){for(const s of [-1,1])strich(g,p.x+s*p.b,-47.2,p.x+s*p.b,-32.4);strich(g,p.x-p.b,-47.2,p.x+p.b,-47.2);bodenText(g,p.id==='rad'?'SCHAUFELRAD':p.id==='br'?'BRECHER':p.id==='teer'?'TEER':p.id==='kran'?'KRAN':'TANKER',Math.min(4.2,p.b*1.5),.8,p.x,-45.9);
    klotz(g,p.b*1.5,.22,.24,gb,p.x,.13,-46.9);for(let i=0;i<4;i++)klotz(g,p.b*.14,.225,.25,M.dk,p.x-p.b*.6+i*p.b*.4,.13,-46.9);
    /* Nummernschild am Zaun */klotz(g,1.5,.9,.06,BH.weiss,p.x,2.05,-47.86);klotz(g,1.6,1,.04,M.dk,p.x,2.05,-47.9);schrift(g,'P'+(DPARK.indexOf(p)+1),1,.6,p.x,2.05,-47.82,0,'#1f1a15')}
  /* Zaun hinten und links */
  for(let x=x0;x<=x1+.1;x+=4.25){klotz(g,.11,2.7,.11,st,x,1.35,-48.05);if(x<x1-1)for(const y of [.2,1.3,2.55])klotz(g,4.25,.05,.05,st,x+2.12,y,-48.05)}for(let x=x0;x<x1;x+=.47)klotz(g,.025,2.4,.02,st,x,1.38,-48.05);BAUTEN.push({x:(x0+x1)/2,z:-48.05,yaw:0,l:(x1-x0)/2,b:.12,h:2.7});
  for(let z=-48;z<=-31;z+=4.25){klotz(g,.11,2.7,.11,st,x0,1.35,z);if(z<-32)for(const y of [.2,1.3,2.55])klotz(g,.05,.05,4.25,st,x0,y,z+2.12)}for(let z=-48;z<-31.2;z+=.47)klotz(g,.02,2.4,.025,st,x0,1.38,z);BAUTEN.push({x:x0,z:-39.6,yaw:0,l:.12,b:8.5,h:2.7});
  /* Schild an zwei Masten über der Einfahrt */
  /* Zwischen Tankwagen und Kran und zwischen Brecher und Schaufelrad, damit jeder geradeaus rauskommt */for(const x of [-117.5,-102.8]){klotz(g,.5,6.6,.5,M.dk,x,3.3,-25);for(let i=0;i<4;i++)klotz(g,.53,.55,.53,gb,x,.75+i*1.5,-25);klotz(g,1.2,.4,1.2,BH.boden,x,.2,-25);BAUTEN.push({x,z:-25,yaw:0,l:.6,b:.6,h:7})}
  klotz(g,18.8,1.7,.34,M.dk,-110,6.9,-25);klotz(g,18.9,.13,.4,gb,-110,7.78,-25);klotz(g,18.9,.13,.4,gb,-110,6.02,-25);for(const s of [0,Math.PI])schrift(g,'MASCHINENPARK',13,1.25,-110,6.9,-25+(s?-.19:.19),s,'#ffb700');for(const x of [-116,-110,-104]){klotz(g,.1,.1,.7,M.dk,x,8,-24.7);klotz(g,.5,.16,.24,BH.licht,x,8,-24.3)}
  /* Regal und Kram an der Bude */
  for(const x of [-90.2])for(const z of [-46.4,-43.8]){klotz(g,.1,2.8,.1,gb,x-.6,1.4,z);klotz(g,.1,2.8,.1,gb,x+.6,1.4,z)}for(const y of [.5,1.5,2.5])klotz(g,1.4,.07,2.8,st,-90.2,y,-45.1);for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.34,.14,8,18),BH.reifen||M.dk);r.position.set(-90.2,.9,-46.1+i*.6);g.add(r)}for(let i=0;i<3;i++)klotz(g,.8,.55,.7,[M.bl,M.rd,BH.gruen][i],-90.2,1.82,-46+i*.85);for(let i=0;i<2;i++)tonne(g,-90.2,-45.8+i*1.2,i?M.rd:BH.blau,2.53);BAUTEN.push({x:-90.2,z:-45.1,yaw:0,l:.8,b:1.5,h:3});
  tonne(g,-90.4,-42.3,M.bl);tonne(g,-90,-41.6,M.rd);palette(g,-90.3,-40.2);klotz(g,1,.6,.7,BH.holz,-90.3,.45,-40.2);for(const x of [-139.4,-98])kegel(g,x,-28.9);
  kanten(g);shade(g);g.traverse(o=>{if(o.schild)o.castShadow=false});fest(g);bhLaterne(-96.3,-31.2,-1.57);bhLaterne(-117.6,-31.2,-1.57)}
