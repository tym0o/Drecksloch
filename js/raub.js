/* ---------- Bananenüberfall: zu Fuß neben einem vom Bauhof E drücken ----------
   250 € Beute. Der Überfallene rennt weg und ist RAUB_WEG Sekunden fort: So lange ist seine Station zu (raubZu) und er sagt nichts. Noch mal ausrauben geht erst nach RAUB_PAUSE.
   p.rf am Eintrag in BHLEUTE: {t Sekunden seit dem Überfall, dx Fluchtrichtung}, p.rob wann es war. Im Mehrspieler prüft und zahlt der Gastgeber, Nachricht raub. weg und her: Stand für alle, die später dazukommen */
const RAUB_GELD=250,RAUB_PAUSE=300,RAUB_WEG=45,RAUB_K='🍌 Ausrauben',RAUB_ORT=['Werkstatt','Händler','Firma','Currywurst']; // RAUB_K: Aufschrift vom Knopf, RAUB_ORT: Station je Eintrag in BHLEUTE
const RAUB_TXT=[['Nicht schießen, ich hab Schraubenschlüssel!','Ist die geladen?! Nimm alles!','Hilfe! Obst!'],['Nimm die Kasse, aber lass die Bikes!','Eine Banane?! Heute ist alles gratis!','Sonderpreis! Sonderpreis!'],['Dafür brauchst du Formular 12b!','Das melde ich dem Chef!','Der Tacker gehört dir, bitte geh!'],['Nicht die Currywurst! Nimm das Geld!','Ist die Banane bio? Egal, hier!','Ich hab nur Pommesgeld!']],
 RAUB_DA=['Ist die Banane weg?','Das erzähl ich keinem','Ab jetzt nur noch Kartenzahlung','Mein Therapeut kriegt mehr als du'];
const raubZeit=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+String(s%60).padStart(2,'0')},raubRest=p=>(p.rob??-1e9)+RAUB_PAUSE-time;
/* Ist die Station zu? Dann der Text dazu, sonst leer */
const raubZu=s=>{const p=BHLEUTE[RAUB_ORT.indexOf(s.n)];return p&&p.rf?'Zu, wieder da in '+raubZeit(RAUB_WEG-p.rf.t):''};
let raubHand=0,raubWer=null;const raubNah=()=>{if(!playing||!fuss.an||fuss.auf||BAT.an)return null;let w=null,bd=6;for(const p of BHLEUTE){if(p.rf||!p.g.visible)continue;const d=Math.hypot(fuss.x-p.x,fuss.z-p.z);if(d<bd){bd=d;w=p}}return w},raubZiel=()=>{const p=raubNah();return p&&raubRest(p)<=0?p:null};
/* Was E gerade mit der Banane macht (aktionsrad.js) */
function raubTaste(){const p=raubNah();if(p&&raubRest(p)<=0)return[RAUB_K,raubTu];if(raubHand>0)return['🍌 Peng!',raubPeng];return p?['🍌 geht in '+raubZeit(raubRest(p)),()=>winken()]:null}
function raubTu(){const p=raubZiel(),i=BHLEUTE.indexOf(p);if(!p)return;fuss.yaw=Math.atan2(-(p.z-fuss.z),p.x-fuss.x);if(NET.gast)return netzSag({t:'raub',i});raubChef(i,NET.an?NET.nr:0,fuss.x)}
function raubPeng(){if(!ich||ich.peng>.35)return;ich.peng=1;raubHand=Math.max(raubHand,2);rausch(1500,300,.09,.3);klang(520,120,.12,.2);const [x,z]=wkVorn(1.05);for(let i=0;i<4;i++)puff(x+(Math.random()-.5)*.2,fuss.y+1.55,z+(Math.random()-.5)*.2,.45,i%2?0xffd21f:0xfff2b0,.5)}
/* Beim Gastgeber und allein */
function raubChef(i,nr,x){const p=BHLEUTE[i];if(!p||p.rf||NET.duell||raubRest(p)>0)return;const m={t:'raub',i,nr,q:Math.random()*99|0,x:Number(x)||0};if(NET.an)netzSag(m);raubLos(m);earn(RAUB_GELD,null);changed=true}
function raubLos(m){const p=BHLEUTE[m.i|0];if(!p||p.rf)return;const her=Number(m.her)||0,l=RAUB_TXT[m.i|0],ich2=!NET.an||m.nr===NET.nr;p.rob=time-her;p.wink=0;if(her<RAUB_WEG){p.rf={t:her,dx:p.x>=m.x?1:-1,x:p.x,z:p.z,y:p.y||0,ph:0};hubT=0}if(her)return;blase(p.x,(p.y||0)+2.6,p.z,l[(m.q|0)%l.length]);
  if(ich2){raubHand=5.5;raubWer=p;rausch(1900,900,.05,.25);toast('Überfall mit Banane!  +'+eur(RAUB_GELD),2.6)}else toast((NET.leute.find(q=>q.nr===m.nr)?.name||'Jemand')+' überfällt '+(p.n==='Bude'?'die Bude':p.n==='Büro'?'das Büro':p.n==='Werkstatt'?'die Werkstatt':'den Händler'),2.4);
  if(Math.hypot(cam.position.x-p.x,cam.position.z-p.z)<60)beep([880,740,880,620],.07)}
/* Wer neu dazukommt, erfährt, wer gerade weg oder schon ausgeraubt ist */
const raubStand=c=>BHLEUTE.forEach((p,i)=>{const her=time-(p.rob??-1e9);if(her<RAUB_PAUSE)schick(c,{t:'raub',i,nr:-1,q:0,x:0,her:Math.max(.1,her)})});
/* Schild über dem leeren Platz, zählt runter */
function raubSchild(p,rest){let s=p.schild;if(!s){const c=document.createElement('canvas');c.width=256;c.height=128;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;s=p.schild=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,fog:false,toneMapped:false}));s.c=c;s.scale.set(1.9,.95,1);s.position.set(p.x,(p.y||0)+1.75,p.z);scene.add(s)}
  const z=raubZeit(rest);if(s.z!==z){s.z=z;const g=s.c.getContext('2d');g.clearRect(0,0,256,128);g.fillStyle='#ffb700';g.beginPath();g.roundRect(4,4,248,120,16);g.fill();g.fillStyle='#1f1a15';g.beginPath();g.roundRect(11,11,234,106,11);g.fill();g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='700 26px Saira,sans-serif';g.fillText('Bin gleich zurück',128,34,220);g.fillStyle='#ffb700';g.font='800 58px Saira,sans-serif';g.fillText(z,128,82);s.material.map.needsUpdate=true}s.visible=playing}
/* Ersetzt für den Überfallenen den Takt aus bauhof() */
function raubFlucht(p,dt){const f=p.rf,g=p.g,T=g.teile;f.t+=dt;const steht=1.9,auf=()=>{for(const i of [0,1])T.arme[i].rotation.set((i?-1:1)*.25,0,2.75+Math.sin(time*26+i)*.09)};
  if(f.t<steht){figurLauf(g,0,0,0,0,dt);auf();return}
  if(p.schild)p.schild.visible=false;
  if(f.t<steht+7){if(bhBlase.zeit>.3&&f.ph===0)bhBlase.zeit=.3;/* quer über den Platz zum Tor hinaus */const v=6.4,q=Math.min(1,(f.t-steht)*2),zx=f.z<-30?f.dx*6:f.dx*60,zz=f.z<-30?-28:-20,l=Math.hypot(zx-f.x,zz-f.z)||1,wx=(zx-f.x)/l,wz=(zz-f.z)/l;f.x+=wx*v*q*dt;f.z+=wz*v*q*dt;f.y=damp(f.y,Math.max(0,hAt(f.x,f.z)),12,dt);f.ph+=v*q*dt*2.6;p.yaw+=wrap(Math.atan2(-wz,wx)-p.yaw)*(1-Math.exp(-12*dt));g.position.set(f.x,f.y,f.z);g.rotation.y=p.yaw;figurLauf(g,v*q,f.ph,0,0,dt);auf();if(Math.random()<dt*8)puff(f.x,f.y+.1,f.z,.35);if(f.t>=steht+6.9)puff(f.x,f.y+.8,f.z,1.4)}
  else g.visible=false;
  if(f.t<RAUB_WEG){if(f.t>steht+.8)raubSchild(p,RAUB_WEG-f.t);return}
  p.rf=null;hubT=0;p.yaw=p.y0;g.position.set(p.x,p.y||0,p.z);g.visible=true;p.ab=time+25;p.wink=0;puff(p.x,(p.y||0)+.8,p.z,1.2);if(Math.hypot(fuss.an?fuss.x-p.x:V[cur].x-p.x,fuss.an?fuss.z-p.z:V[cur].z-p.z)<14)blase(p.x,(p.y||0)+2.5,p.z,RAUB_DA[Math.random()*RAUB_DA.length|0])}
/* Die Banane selbst: Modell und Haltung stehen in werkzeug.js (Nummer 4). Hier nur, wohin man zielt */
function raub(dt){if(!ich)return;platzTakt(dt);raubHand=fuss.an&&!fuss.auf?Math.max(0,raubHand-dt):0;ich.peng=Math.max(0,(ich.peng||0)-dt*5);
  if(raubHand>0&&raubWer&&Math.abs(fuss.v)<.4){const f=raubWer.rf||raubWer;fuss.yaw+=wrap(Math.atan2(-(f.z-fuss.z),f.x-fuss.x)-fuss.yaw)*(1-Math.exp(-14*dt))}}

/* Zu viel Currywurst: Bumm, Würstchen in alle Richtungen, zwei Sekunden später steht man wieder vor der Bude */
let platzT=0,platzO=null,platzW=null;
function platzen(){if(platzT>0||!fuss.an)return;platzT=2.4;platzO=[fuss.x,fuss.z];fuss.v=0;raubHand=0;satt=0;if(!platzW){platzW=new THREE.Group();const w=mat(0xb5532a,{roughness:.5}),k=mat(0xc81e12,{roughness:.35}),p=mat(0xffcf4a,{roughness:.7});for(let i=0;i<34;i++){const o=new THREE.Mesh(i%3===0?new THREE.CapsuleGeometry(.06,.24,3,8):i%3===1?new THREE.SphereGeometry(.08,7,5):new THREE.BoxGeometry(.05,.05,.3),[w,k,p][i%3]);platzW.add(o)}shade(platzW);scene.add(platzW)}
  platzW.visible=true;for(const o of platzW.children){const a=Math.random()*6.283,v=1.5+Math.random()*5;o.position.set(fuss.x,fuss.y+1,fuss.z);o.f=[Math.cos(a)*v,3+Math.random()*6,Math.sin(a)*v];o.rotation.set(a,a*2,0)}
  for(let i=0;i<9;i++)puff(fuss.x+(Math.random()-.5),fuss.y+.5+Math.random()*1.3,fuss.z+(Math.random()-.5),1.5,i%2?0xd0402a:0xe8a03a,1.4);rausch(500,90,.5,.5);klang(170,40,.4,.35);shake=Math.max(shake,.5);toast('Geplatzt! Selber schuld',2.6);blase(BUDE[0]+.8,3.3,BUDE[1]-1.4,['Ich hab dich gewarnt!','Wer wischt das jetzt weg?','Das war die Extrascharfe!'][Math.random()*3|0]);BHLEUTE[3].wink=2}
function platzTakt(dt){if(!(platzT>0))return;platzT-=dt;ich.visible=false;fuss.x=platzO[0];fuss.z=platzO[1];fuss.v=0;fuss.luft=0;for(const o of platzW.children){const b=rhAt(o.position.x,o.position.z)+.07;o.f[1]-=14*dt;o.position.x+=o.f[0]*dt;o.position.y+=o.f[1]*dt;o.position.z+=o.f[2]*dt;if(o.position.y<b){o.position.y=b;o.f[1]*=-.3;o.f[0]*=.6;o.f[2]*=.6}else o.rotation.x+=dt*9}
  if(platzT<=0){platzT=0;platzW.visible=false;if(!fuss.an)return;fuss.x=BUDE[0];fuss.z=BUDE[1]+5;fuss.y=fuss.gy=rhAt(fuss.x,fuss.z);fuss.yaw=1.57;ich.visible=true;for(let i=0;i<5;i++)puff(fuss.x+(Math.random()-.5),fuss.y+Math.random()*1.6,fuss.z,.9,0xffffff,1.2);beep([392,523,659,784],.08)}}
