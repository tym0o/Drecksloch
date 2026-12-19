/* ---------- HUD ---------- */
const eur=n=>Math.round(n).toLocaleString('de-DE')+' €';let tt=0;
const toast=(t,s=1.7)=>{$('toast').textContent=t;$('toast').classList.add('on');tt=s};
const earn=(n,t)=>{S.cash+=n;beep([660,880,1320]);if(t)toast(t+'  +'+eur(n));hud(true);changed=true};
const UPS=[['Dickerer Löffel','Mehr Dreck pro Schaufel',[400,1100,2600]],['Hydraulik','Arm gräbt und schwenkt schneller',[300,900,2200]],['Motor','Bagger und Raupe fahren flotter',[250,700,1800]]];
const cap=()=>[1.5,2.2,3.1,4.4][S.lv[0]],hyS=()=>1+S.lv[1]*.28,moS=()=>1+S.lv[2]*.35;
let depth=0,hitW=false,bestAir=0,flips=0,hudK='';const ST={dam:0,flat:0,tar:0};
const GOALS=[[['Grab deine erste Schaufel voll',50,()=>ex.load>=cap()*.95],['Mach den Laster voll',150,()=>S.loads>0],['Grab ein 3 Meter tiefes Loch',200,()=>depth>3],['Buddel was Vergrabenes aus',200,()=>W.found.length>0],['Flieg mit dem Crossbike 1 Sekunde durch die Luft',200,()=>bestAir>=1],['Stoß auf Grundwasser',300,()=>hitW],['Steck eine Strecke ab: 3 Tore setzen',200,()=>W.gates.length>=3],['Fahr eine Runde durch alle Tore',400,()=>W.best>0],['Lande einen Flip',500,()=>flips>0],['Mach insgesamt 5 Laster voll',600,()=>S.loads>=5],['Finde 10 Fundstücke',1500,()=>W.found.length>=10]],
[['Hol mit dem Kipper Schotter am Silo',100,()=>kp.load>6&&kp.mx[0]>.5],['Schütte einen Damm in den Sumpf',200,()=>ST.dam>=60],['Walz den Schotter fest',150,()=>ST.flat>=60],['Teer die ersten 30 m² Straße',250,()=>ST.tar>=188],['Fahr den Kipper durch den Sumpf auf die andere Seite',500,()=>kp.z>14],['Liefer eine Ladung am Abladeplatz ab',400,()=>W.sold>=8],['Grab am Felshang 5 m³ Fels raus',300,()=>W.rock>=5],['Teer 120 m² Straße',600,()=>ST.tar>=750],['Finde 5 Fundstücke',500,()=>W.found.length>=5],['Liefer insgesamt 60 m³ ab',2000,()=>W.sold>=60]]];
function stats(){let a=0,b=0,c=0;for(let k=0;k<NN;k++){if(road[k])c++;if(gr[k]>.4&&loose[k]>.1){if(comp[k]>.7)b++;if(bio[k]===1&&softK(k)<.25)a++}}ST.dam=a;ST.flat=b;ST.tar=c}
const de=n=>n.toFixed(1).replace('.',',');
function hud(force){const v=[ex.load/cap(),dz.push*3,Math.abs(bi.v)/19,kp.load/kp.cap,wz.cp].map(x=>clamp(x,0,1))[cur],mh=isTouch?'Bildschirm halten':'Maus halten';
  const hint=cur===0?(isPro()?(v>.95?'Löffel voll':'W S Stiel, I K Ausleger, J L Löffel, A D schwenken, Pfeile fahren'):v>.75?'Voll! Ziel auf eine Ladefläche und drück nochmal':ex.load>.05?'Halten gräbt weiter, '+(isTouch?'Kippen':'Leertaste')+' kippt aus':'Halten zum Graben'):
    cur===1?mh+': Schild runter.'+(isTouch?' Ebnen':' Leertaste')+': Höhe halten und eben ziehen':cur===2?(bi.air?(isTouch?'Joystick zurück: Backflip':'S: Backflip. W loslassen und neu drücken: Frontflip'):isTouch?'Joystick hoch: Gas. Im Flug zurück: Flip':'W Gas, S Bremse. G setzt ein Tor'):
    cur===3?(kp.soft>.55?'Du steckst im Matsch! '+(isTouch?'':'R schleppt dich ab. ')+'Da muss Schotter drunter':v<.05?'Fahr unters Schottersilo auf dem Bauhof':mh+' kippt ab. Langsam weiterfahren verteilt es'):
    wz.need?'Noch zu locker oder zu weich. Erst ohne Teer drüberwalzen, im Sumpf Schotter drunter':'Fahren macht fest. '+mh+': teeren';
  const key=[v.toFixed(2),hint,cur].join();if(!force&&key===hudK)return;hudK=key;
  $('gName').textContent=['Löffel','Schild','Tempo','Ladung','Boden fest'][cur];$('gVal').textContent=[de(ex.load)+' / '+de(cap())+' m³',dz.blade<.4?'unten':'oben',Math.round(Math.abs(bi.v)*3.6)+' km/h',de(kp.load)+' / '+kp.cap+' m³',Math.round(wz.cp*100)+' %'][cur];
  $('bar').firstElementChild.style.width=v*100+'%';$('bar').className=(cur===0||cur===3)&&v>.95?'full':'';$('hint').textContent=hint;$('cash').textContent=eur(S.cash);
  const g=GOALS[map][W.goals];$('goal').textContent=g?g[0]+' (+'+eur(g[1])+')':'Alles geschafft. Die Grube gehört dir'}
function shop(){$('shopList').innerHTML=UPS.map((u,i)=>{const l=S.lv[i],c=u[2][l];return`<div class="row"><span><b>${u[0]}</b><small>${u[1]}. Stufe ${l} von 3</small></span><button data-u="${i}" class="go" ${c===undefined||S.cash<c?'disabled':''}>${c===undefined?'Maximal':eur(c)}</button></div>`}).join('')}
$('shopList').onclick=e=>{const b=e.target.closest('[data-u]');if(!b||b.disabled)return;const i=+b.dataset.u,c=UPS[i][2][S.lv[i]];if(S.cash<c)return;S.cash-=c;S.lv[i]++;beep([440,550,660,880]);shop();hud(true);save()};
const panel=id=>{for(const p of ['shop','menu'])$(p).hidden=p!==id;paused=!!id;for(const k in K)K[k]=false;if(id==='shop')shop();$('bReset').textContent='Platt machen'};
$('bShop').onclick=()=>panel($('shop').hidden?'shop':null);$('bMenu').onclick=()=>panel($('menu').hidden?'menu':null);$('shopX').onclick=$('menuX').onclick=()=>panel(null);
$('bSnd').onclick=()=>{snd=!snd;$('bSnd').textContent=snd?'Ton an':'Ton aus';$('bSnd').setAttribute('aria-pressed',snd)};
$('bReset').onclick=e=>{if(e.target.textContent!=='Echt jetzt?'){e.target.textContent='Echt jetzt?';return}W.found=[];W.gates=[];W.best=0;genesis();dress();save();panel(null);toast('Frisches Gelände')};
const HOME=()=>map?[[0,-20.3,.15],[-9,-17,-.7],[-20,-19,0],[16,-34.5,0],[12,-31,0]]:[[0,-20.3,.15],[-9,-17,-.7],[-16,8,0],[16,-34.5,0],[12,-31,0]];
function dress(){dressTufts();dressWater();dressFinds();drawGates();padG.visible=!!map;for(const p of cp)p.v=0;truck.load=ex.load=kp.load=0;depth=0;hitW=false;zoneV=0;
  HOME().forEach((p,i)=>{const v=V[i];v.x=p[0];v.z=p[1];v.yaw=p[2];v.v=v.w=v.pitch=v.roll=0;v.soft=0;v.y=hAt(v.x,v.z)});bi.air=0;bi.vy=0;for(let i=0;i<30;i++)settle();stats();
  look.set(3,1,-20);$('bMap').textContent=map?'Zur Wiese':'Ins Sumpftal';$('mapNow').textContent=map?'Sumpftal':'Wiese'}
function loadMap(m){if(m===map)return;if(playing)save();map=S.map=m;W=map?S.sumpf:S;genesis();restore();dress();hud(true)}
$('bMap').onclick=()=>{loadMap(map?0:1);go(0);panel(null);toast(map?'Sumpftal':'Wiese')};
const ctl=()=>{showKeys();$('bCtl').textContent=S.pro?'Auf Maus umstellen':'Auf Hebel umstellen';$('ctlNow').textContent=S.pro?'Hebel: jedes Gelenk einzeln, wie in Dirt Town':'Maus: Arm folgt dem Zeiger';hud(true)};
$('bCtl').onclick=()=>{S.pro=!S.pro;ctl();save()};if(isTouch)$('ctlRow').hidden=true;
$('cars').onclick=e=>{const b=e.target.closest('button');if(b){go(+b.dataset.v);b.blur()}};$('bGate').onclick=e=>{gate();e.target.blur()};$('bNoGate').onclick=e=>{W.gates=[];W.best=0;drawGates();save();e.target.blur();go(cur)};
const begin=m=>{audio();if(matchMedia("(pointer:coarse)").matches)try{document.documentElement.requestFullscreen?.({navigationUI:"hide"})?.catch(()=>{})}catch{}loadMap(m);playing=true;document.body.classList.add("play");$("start").hidden=true;go(0);document.activeElement.blur()};
$('bStart').onclick=()=>begin(1);$('bWiese').onclick=()=>begin(0);
