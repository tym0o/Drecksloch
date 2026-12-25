/* ---------- Drecksloch-Farming: Start und Hauptschleife ---------- */
let saveT=0,tierT=0,molkT=0;
/* Was vom Baggerspiel übrig ist und auf dem Hof stört: Kran und Silo vom Bauhof weg, die Berge am Horizont weg, die Karte hat eigene */
for(const o of [...scene.children]){const kran2=o.isGroup&&Math.hypot(o.position.x-32,o.position.z+56)<1,silo2=o.isGroup&&o.children.some(c=>c.isGroup&&Math.abs(c.position.x-SILO.x)<.1&&Math.abs(c.position.z-SILO.z+6)<.1);if(kran2||silo2)scene.remove(o);else if(o.isMesh&&o.geometry.type==='ConeGeometry')o.visible=false}
/* Farben der Landschaft: Fels graubraun, Erde braun statt rot, Gras etwas ruhiger als auf der Baustelle */
STONE.setHex(0x93866f);STON2.setHex(0x6f624f);LAY[0][1].setHex(0x5b4430);LAY[1][1].setHex(0x7d6040);LAY[2][1].setHex(0x927250);LAY[3][1].setHex(0xa08660);LO.setHex(0x8a7048);MUD.setHex(0x4a3826);G1.setHex(0x588c36);G2.setHex(0x8cab48);

/* ---- Licht und Uhr: ein Tag dauert 20 Minuten. Ob es auch dunkel wird, sagt die Grafikeinstellung Tageszeit ---- */
const lampe=new THREE.SpotLight(0xfff0cf,0,65,.66,.6,2);lampe.visible=false;scene.add(lampe,lampe.target);const NFOG=new THREE.Color(0x0a1220),AFOG=new THREE.Color(0xd98a5a),NSONNE=new THREE.Color(0x8fb0ff),ASONNE=new THREE.Color(0xff9a55);let tagNr=-1,tagK='',tagB=null;
function tageszeit(dt){if(playing&&!paused&&(FS.zeit+=dt/1200)>=1){FS.zeit-=1;FS.tag++}let n=0,a=0;if(G.zeit===1)a=1;else if(G.zeit===2)n=1;else if(G.zeit===3){const c=-Math.cos(FS.zeit*6.283);n=smooth(.1,-.45,c);a=smooth(.55,.15,c)*(1-n)}
  const v=drin;lampe.visible=!!(v&&v.licht&&playing);if(lampe.visible){const [fx,fz]=fwd(v.yaw),l=v.lang[1];lampe.intensity=lerp(160,1700,n);lampe.position.set(v.x+fx*l,v.y+2.6,v.z+fz*l);lampe.target.position.set(v.x+fx*(l+14),v.y+Math.tan(v.pitch)*12-.6,v.z+fz*(l+14));lampe.target.updateMatrixWorld()}
  const an=FL.some(v=>v.licht&&!v.aus),rund=FL.some(v=>v.helfer||(v.kopf||v.hinten||0).lauf);WLICHT.emissiveIntensity=an?2.6:.25;RLICHT.emissiveIntensity=v&&(v.be<-1.2||eing.bremse)?2.2:an?.9:.25;BLINK.emissiveIntensity=rund&&Math.sin(time*7)>0?2.8:.35;abNacht.value=n*.95+a*.32;
  if(tagNr!==ENV.nr){tagNr=ENV.nr;tagK='';tagB={f:scene.fog.color.clone(),s:sky.material.uniforms.f.value.clone(),c:sun.color.clone(),i:sun.intensity}}const k=n.toFixed(2)+a.toFixed(2);if(k===tagK)return;tagK=k;R.toneMappingExposure=lerp(1.12,.3,n);scene.fog.color.copy(tagB.f).lerp(AFOG,a*.55).lerp(NFOG,n);
  sky.material.uniforms.f.value.copy(tagB.s);const q=sky.material.uniforms.f.value;q.x*=lerp(1,1.15,a)*lerp(1,.07,n);q.y*=lerp(1,.72,a)*lerp(1,.1,n);q.z*=lerp(1,.55,a)*lerp(1,.17,n);sun.color.copy(tagB.c).lerp(ASONNE,a*.8).lerp(NSONNE,n);sun.intensity=tagB.i*lerp(1,.75,a)*lerp(1,.5,n)}

/* ---- Ein Schritt Hof ---- */
const STEHT={gas:0,lenk:0,bremse:true};
function fahrzeugTakt(v,dt){if(!meins(v))return netzFolgt(v,dt);const e=v.helfer?helferFahr(v,dt):v===drin?offen?STEHT:eingaben(dt):STEHT;if(v===drin||v.helfer||!v.ruht){fahrStep(v,e,dt);stossen(v);federn(v,dt);spuren(v,dt);v.ruht=!v.helfer&&v!==drin&&Math.abs(v.v)<.01&&Math.abs(v.vy)+Math.abs(v.vp)+Math.abs(v.vr)<.004&&(!v.rohr||v.rohrAus===(v.rohrAn?1:0))}
  arbeiten(v,dt);fuellen(v,dt);tanken(v,dt);if(v===drin&&!v.helfer)v.klemmt=Math.abs(e.gas)>.6&&Math.abs(v.v)<.12&&!v.aus?(v.klemmt||0)+dt:Math.max(0,(v.klemmt||0)-dt*2)}
function hofTakt(dt){const s=dt*FS.tempo;FS.lauf+=s;for(const v of [...FL])fahrzeugTakt(v,dt);for(const G of GL)if(G.an||!G.ruht){geraetOrt(G,dt);G.rt=G.an?0:(G.rt||0)+dt;G.ruht=!G.an&&G.rt>3}
  gehen(dt);passHof(dt);nachwachsen(dt);zugFahr(dt);if(drin)abgas(drin,dt);if(NET.gast){if((tierT+=dt)>.5){tierT=0;stallMalen()}return}wachsen(s*hwWuchs());if((tierT+=dt)>.5){dorfTakt();tiereTakt(tierT*FS.tempo);tierT=0;stallMalen();ziele()}if((molkT+=s)>300){molkT=0;tierGeld()}if((saveT+=dt)>45){saveT=0;save()}}
function abgas(v,dt){if(v.aus||!v.auspuff)return;v.rT=(v.rT||0)-dt*(1+Math.abs(v.gas)*6+v.schl*6);if(v.rT>0)return;v.rT=.6;gMit.set(...v.auspuff);v.root.updateMatrixWorld();gMit.applyMatrix4(v.root.matrixWorld);puff(gMit.x,gMit.y+.15,gMit.z,.5+Math.abs(v.gas)*.4,0x4a4644,1.6,.12+Math.abs(v.gas)*.22,.8)}
/* Wer drückt Gras und Halme platt, und wie dreckig ist er? Sechs Plätze für Maschinen, einer für die Figur */
function platt(){const F=FAHR.value,nahe=v=>v===drin?-1:Math.hypot(v.x-look.x,v.z-look.z);let i=0;for(const v of [...FL].sort((a,b)=>nahe(a)-nahe(b))){if(i>5)break;F[i++].set(v.x,v.y,v.z,v.dreck);if(i>5)break;const G=v.hinten;if(G&&G.d.an==='zug')F[i++].set(G.x,G.y,G.z,v.dreck);else{const [x,z]=ort(v,v.d.L*.9,0);F[i++].set(x,v.y,z,v.dreck)}}while(i<6)F[i++].set(0,-99,0,0);if(fuss.an)F[6].set(fuss.x,fuss.y,fuss.z,0);else F[6].set(0,-99,0,0)}
/* ton.js hört nur auf V[cur], die Attrappe ohr. Das Tempo darin ist in Wahrheit die Drehzahl */
function tonTakt(){const v=drin,o=v||fuss;ohr.x=o.x;ohr.z=o.z;ohr.v=v&&!v.aus?Math.max(0,v.rpm-.18)*4.4*(v.v<-.35?-1:1):0;crunch=hydV=0;const G=v&&(v.kopf||v.hinten);if(G){hydV=G.tief>.02&&G.tief<.98?.6:G.kipp>0&&G.kipp<1?.7:0;if(G.lauf&&G.n)crunch=['pflug','grubber'].includes(G.d.art)?.5:['saat','kopf','ladewagen','presse'].includes(G.d.art)?.22:.1}mix()}
function sicht(){const kante=(m,d,w)=>{for(const o of m.bund.neu)if(o.isLineSegments)o.visible=d<w&&G.kanten&&!(cab&&m===drin)};for(const m of FL){const d=m===drin?0:Math.hypot(m.x-cam.position.x,m.z-cam.position.z);m.root.visible=d<230;kante(m,d,45)}for(const m of GL){const d=Math.hypot(m.x-cam.position.x,m.z-cam.position.z);m.root.visible=d<200;kante(m,d,40)}
  orteSicht();if(SCHILF)SCHILF.sicht(G.sicht?130:75);LUECKE.value=playing&&!cab?Math.max(0,cam.position.distanceTo(look)-2.5):0;const w=GRASW[G.gras]*(playing?sparGras():1.2);tuft.sicht(w);blume.sicht(w*.8);clod.sicht(G.sicht?80:50);ENV.baum.sicht(G.sicht?260:140);ENV.busch.sicht(G.sicht?120:70);hofBaum.sicht(G.sicht?300:150);hofBusch.sicht(G.sicht?140:70);sky.position.set(cam.position.x*.6,0,cam.position.z*.6)}
function step(dt){const an=playing&&!paused;if(!paused)time+=dt;WIND.value=G.wehen?time:0;if(an)hofTakt(dt);netz(dt);partikel(dt);tiereBild(dt);ballenBild();lebenTakt(dt);orteTakt(dt);platt();tonTakt();remesh(6);camera(dt);hud(dt);if(playing)karteBild(dt);ladenBild(dt);umkBild(dt);tageszeit(dt);hofWetter(dt);bodenStufen();feldHoch();feldSicht();sicht()}

/* ---- Bildgröße wie im Hauptspiel (js/start.js) ---- */
let bildB=0,bildI=0;setInterval(()=>{if(bildB!==innerWidth||bildI!==bildHoehe())size()},700);
function size(){hochRollen();bildB=innerWidth;bildI=bild.h=bildHoehe();cv.style.height=bild.h>innerHeight?bild.h+'px':'';document.documentElement.style.setProperty('--luft',bild.h-innerHeight+'px');R.setPixelRatio(bildDichte());R.setSize(innerWidth,bild.h,false);cam.aspect=innerWidth/bild.h;cam.updateProjectionMatrix()}addEventListener('resize',size);

/* ---- Aufbau ---- */
feldStart();kachelnBauen();dirty.fill(1);while(dirty.some(q=>q))remesh(400);orteBauen();dorfBauen();landschaftBauen();fahnenFertig();zugBauen();pflanzen();lebenBauen();dressWorld();dressTufts();dirty.fill(1);remesh(1e9);wegStart();karteGrund();
{const m=FS.maschinen;if(m&&m.f&&m.f.length){const g=new Map();for(const [id,nr,x,z,yaw,load,ware,frucht,dreck,ballenA] of m.g)if(GD(id))g.set(nr,geraetNeu(id,x,z,yaw,{nr,load,ware,frucht:frucht||1,dreck,ballenA:ballenA||[]}));for(const [id,nr,x,z,yaw,tank,load,ware,dreck,a,b] of m.f)if(FZ(id)){const v=fahrzeugNeu(id,x,z,yaw,{nr,tank,load,ware,dreck});for(const q of [a,b])if(g.get(q))ankoppeln(v,g.get(q),true)}}
 else{/* Der geerbte Hof: ein alter Traktor, ein alter Drescher und das Nötigste dazu */fahrzeugNeu('mv75',104,71,0,{tank:.9});ankoppeln(fahrzeugNeu('kd80',101,95,0,{tank:.85}),geraetNeu('sk4',105,95,0),true);geraetNeu('ki8',121,76,0);geraetNeu('gr3',133,73,0);geraetNeu('sa3',133,82,0,{load:700,ware:'saat'})}}
tierStart();ichNeu();Object.assign(fuss,{x:93,z:88,yaw:-.5});fuss.y=rhAt(fuss.x,fuss.z);for(const v of FL)federn(v,.016);for(const g of GL)geraetOrt(g,.016);grafikAn();
$('keys').innerHTML=TASTEN.map(([k,t])=>`<dt>${k}</dt><dd>${t}</dd>`).join('');$('standText').textContent=HOFMODI[modus].name+', '+KARTE.name+(neuerHof?modus==='karriere'?': Deine Kohle vom Bau ist schon da, dazu gibt es '+eur(STARTGELD)+' Startgeld':', neuer Hof':`, Tag ${FS.tag}${frei()?'':', '+eur(FS.geld)}, ${FS.land.length} ${FS.land.length===1?'Feld':'Felder'}`);
$('bStart').textContent=neuerHof?'Hof übernehmen':'Weiterspielen';$('bStart').disabled=false;
/* ---- Hauptmenü: aufgebaut wie im Hauptspiel (js/hauptmenue.js). Anderer Modus heißt anderer Spielstand, darum lädt die Seite dafür neu ---- */
const zeigSeite=s=>{$('start').dataset.seite=s;for(const d of document.querySelectorAll('#start [data-s]'))d.hidden=d.dataset.s!==s;if(s==='grafik')grafikMalen();if(s==='netz')netzMalen();umkAuf(s==='figur');$('start').scrollTop=0};
$('start').addEventListener('click',e=>{const b=e.target.closest('[data-zu]');if(b)zeigSeite(b.dataset.zu)});
let wahlH=modus;$('modi').innerHTML=Object.keys(HOFMODI).map(m=>`<button data-m="${m}" aria-pressed="${m===modus}"><b>${HOFMODI[m].name}</b><small>${HOFMODI[m].text}</small></button>`).join('');
$('modi').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;wahlH=b.dataset.m;for(const q of $('modi').children)q.setAttribute('aria-pressed',q===b)};
$('wKarten').innerHTML=KARTEN.map(k=>`<button class="wk w0" aria-pressed="${k===KARTE}"><b>${k.name}</b><small>Fluss, Bahn, Dorf und Hafen, 22 Felder und Wiesen</small></button>`).join('')+'<button class="wk w5" disabled><b>Neue Karte</b><small>Coming Soon</small></button><button class="wk w2" disabled><b>Noch eine</b><small>Coming Soon</small></button>';
$('bLos').textContent=(neuerHof?'Los: ':'Weiter: ')+KARTE.name;$('bKonto').onclick=()=>{location.href='index.html#sicherung'};
function losAckern(){audio();querHalten();umkAuf(false);if(!NET.gast)wr('dreckspatz-zuletzt','hof');playing=playingJe=true;$('start').hidden=true;document.body.classList.add('play');look.set(fuss.x,fuss.y+1.5,fuss.z);orb.yaw=-.5;orb.d=6.5;orb.hold=0;hudNeu();if(neuerHof)hinweis('Willkommen auf deinem Hof! Geh zu einer Maschine und steig ein',7)}
$('bStart').onclick=losAckern;$('bLos').onclick=()=>{if(wahlH===modus)return losAckern();wr('dreckspatz-hofmodus',wahlH);try{sessionStorage.setItem('dreckspatz-los','1')}catch(e){}document.body.classList.add('laedt');setTimeout(()=>location.reload(),40)};
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden&&isTouch)save()});

/* ---- Hauptschleife ---- */
konListe=()=>[...FL.map(fKasten),...GL.map(gKasten)]; // weiche Schatten unter den Maschinen (js/szene.js)
R.shadowMap.autoUpdate=false;let last=0,dtS=.016,bilder=0,fpsT=0;
function frame(t){requestAnimationFrame(frame);letztesBild=performance.now();const roh=t-last;if(bildAus(roh,!playing||paused&&!NET.an))return;last=t;const dt=clamp(roh/1000,.001,.034);dtS=Math.abs(dt-dtS)>.012?dt:lerp(dtS,dt,.25);step(dtS);R.shadowMap.needsUpdate=schattenJetzt();malen3d(cam);bilder++;if(t-fpsT>1000){if(G.fps)$('fps').textContent=Math.round(bilder*1000/(t-fpsT))+' FPS, '+R.info.render.calls+' Aufrufe, Dichte '+bildDichte().toFixed(2)+', Spar '+sparSt;bilder=0;fpsT=t}
  if(playing&&!paused)drosseln(t,roh)}
requestAnimationFrame(frame);
/* Einladung im Link (farming.html#CODE) oder Grund, warum das letzte Spiel zu Ende war */
{let g='';try{g=sessionStorage.getItem('dreckspatz-grund-hof')||'';sessionStorage.removeItem('dreckspatz-grund-hof')}catch(e){}const c=location.hash.slice(1);if(/^[A-Z0-9]{5}$/i.test(c)){$('nText').value=c.toUpperCase();zeigSeite('netz')}else if(g){zeigSeite('netz');netzStatus(g)}else if(c==='auf'){/* aus dem Hauptspiel: Hof gleich aufmachen */zeigSeite('netz');try{history.replaceState(null,'',location.pathname)}catch(e){}setTimeout(netzHosten,300)}else if(c==='wahl'||c==='netz'){zeigSeite(c==='wahl'?'spiel':'netz');try{history.replaceState(null,'',location.pathname)}catch(e){}}netzMalen();
  /* „Weiterspielen“ im Hauptspiel: gleich loslegen. Den Ton gibt der Browser manchmal erst nach dem nächsten Tippen frei */
  let los=false;try{los=sessionStorage.getItem('dreckspatz-los')==='1';sessionStorage.removeItem('dreckspatz-los')}catch(e){}if(los&&!/^[A-Z0-9]{5}$/i.test(c)){losAckern();for(const t of ['pointerup','keydown'])addEventListener(t,()=>{if(AC)AC.resume()},{once:true})}}
/* Das mitgebrachte Bild aus dem Hauptmenü erst wegnehmen, wenn der Hof wirklich gezeichnet ist */
{const l=$('laedt');if(l.classList.contains('mitBild')){let n=0;const w=()=>{if(++n<4)return requestAnimationFrame(w);l.classList.add('fertig');setTimeout(()=>{l.classList.remove('mitBild','fertig');l.style.backgroundImage=''},950)};requestAnimationFrame(w)}}
/* Zum Testen in der Konsole */
window.hof={NET,wetter,FS,FL,GL,FELDER,STAT,FRUCHT,TIERE,HERDE,BAUTEN,K,fuss,orb,step,cam,look,info:R.info,einsteigen,aussteigen,ankoppeln,abkoppeln,helferStart,helferWeg,rTaste,geraetUm,rInfo,feldStand,hinstellen,panel,reiter,ladenArt,kaufen,hl,preisVon,save,station,statFuer,stallAuf,get drin(){return drin},render:()=>R.render(scene,cam)};
