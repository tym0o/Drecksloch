/* ---------- Grafik: Einstellungen gelten fuer dieses Geraet, nicht fuer den Spielstand ---------- */
const GSTUFE={ // aufl Anteil der vollen Aufloesung, schatten 0 aus 1 einfach 2 schoen, gras 0 bis 2, sicht 0 nah 1 weit
  niedrig:{aufl:.75,schatten:0,gras:0,sicht:0,relief:false,kanten:false},
  mittel:{aufl:1,schatten:1,gras:1,sicht:1,relief:false,kanten:true},
  hoch:{aufl:1,schatten:2,gras:2,sicht:1,relief:true,kanten:true}};
const schwach=isTouch||(()=>{try{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info'),n=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';g.getExtension('WEBGL_lose_context')?.loseContext();return/Intel|UHD|Iris|SwiftShader|Basic Render|Mali|Adreno/i.test(n)}catch(e){return false}})();
const G=Object.assign({stufe:isTouch&&!istTablet?'':schwach?'mittel':'hoch',...GSTUFE[isTouch&&!istTablet?'niedrig':schwach?'mittel':'hoch'],auto:true,glatt:!isTouch||istTablet||!/Android/.test(navigator.userAgent),wackeln:1,bild:0,fps:false,zeit:0,wetter:true,rutsch:true,ui:2,wehen:true,spar:0},rd('dreckspatz-grafik')||{});
/* Zeilen im Menue: Feld, Name, Werte mit Beschriftung */
const GWAHL=[['ui','Farben im Menü',[[2,'Wie das Gerät'],[0,'Hell'],[1,'Dunkel']]],['zeit','Tageszeit',[[0,'Tag'],[1,'Abend'],[2,'Nacht'],[3,'Wechselt']]],['wetter','Wetter',[[true,'An'],[false,'Aus']]],['rutsch','Erdrutsche',[[true,'An'],[false,'Aus']]],['aufl','Auflösung',[[.5,'50 %'],[.75,'75 %'],[1,'100 %']]],['auto','Von allein sparen, wenn es ruckelt',[[true,'An'],[false,'Aus']]],['schatten','Schatten',[[0,'Aus'],[1,'Einfach'],[2,'Schön']]],['gras','Gras',[[0,'Aus'],[1,'Wenig'],[2,'Viel']]],['wehen','Gras weht im Wind',[[false,'Aus'],[true,'An']]],['sicht','Sichtweite',[[0,'Nah'],[1,'Weit']]],['relief','Bodenrelief',[[false,'Aus'],[true,'An']]],['kanten','Dunkle Kanten',[[false,'Aus'],[true,'An']]],['glatt','Kantenglättung (nach Neuladen)',[[false,'Aus'],[true,'An']]],['wackeln','Kamerawackeln',[[0,'Aus'],[1,'Wenig'],[2,'Viel']]],['bild','Bilder pro Sekunde',[[30,'30'],[60,'60'],[0,'Frei']]],['fps','FPS anzeigen',[[false,'Aus'],[true,'An']]],...(isTouch&&!istTablet?[]:[])];
function grafikMalen(){for(const z of document.querySelectorAll('.grafik'))z.innerHTML='<div class="row"><span><b>Voreinstellung</b></span><div class="wahl">'+Object.keys(GSTUFE).map(s=>`<button data-st="${s}" aria-pressed="${G.stufe===s}">${s[0].toUpperCase()+s.slice(1)}</button>`).join('')+'</div></div>'+
  GWAHL.filter(z=>z[0]!=='rutsch'||typeof HOFKEY==='undefined').map(([f,n,w])=>`<div class="row"><span>${n}</span><div class="wahl">${w.map(([v,t],i)=>`<button data-f="${f}" data-i="${i}" aria-pressed="${G[f]===v}">${t}</button>`).join('')}</div></div>`).join('')+(typeof leistungTest==='function'?'<div class="row"><span>Leistungstest<small>Zehn Sekunden stillhalten, dann steht da, was bremst</small></span><button data-leistung>Starten</button></div>':'')}
document.addEventListener('click',e=>{const b=e.target.closest('.grafik button');if(!b||'leistung' in b.dataset)return;const {st,f,i}=b.dataset;
  if(st)Object.assign(G,GSTUFE[st],{stufe:st});else{G[f]=GWAHL.find(z=>z[0]===f)[2][+i][0];if(f in GSTUFE.hoch)G.stufe=''}
  G.spar=0;wr('dreckspatz-grafik',G);grafikAn();grafikMalen();document.querySelector(st?`.grafik:not([hidden]) [data-st="${st}"]`:`.grafik [data-f="${f}"][data-i="${i}"]`)?.focus({preventScroll:true})});
/* Helles oder dunkles Menü */
const uiGeraet=matchMedia('(prefers-color-scheme:dark)'),uiFarbe=()=>document.documentElement.classList.toggle('dunkel',G.ui===1||G.ui===2&&uiGeraet.matches);uiFarbe();uiGeraet.addEventListener?.('change',uiFarbe);
/* Sparstufen, wenn es ruckelt: 0 alles an, 1 bis 3 immer sparsamer. Zuerst weniger Bildpunkte, ab 1 Schatten seltener neu, ab 2 kürzeres Gras und nähere Bäume.
   Die letzte Stufe merkt sich G.spar, damit das Spiel nicht nach jedem Laden erst wieder ruckeln muss */
let sparSt=0,drossel=1;const SPARD=[1,.84,.7,.58],sparGras=()=>[1,1,.7,.5][sparSt],sparWeit=()=>[1,1,.8,.62][sparSt];let schZahl=0;
/* Bildpunkte je CSS-Pixel. Handys haben 3, davon nehmen wir höchstens 2 mal Auflösung. Tablets haben viel mehr Fläche, darum weniger */
const bildVoll=()=>Math.min(devicePixelRatio,isTouch&&istTablet?(G.stufe==='hoch'?1.5:1.25):2)*G.aufl,bildDichte=()=>bildVoll()*drossel;
/* Am Touchscreen nie so grob, dass es Matsch wird: Handy 1, Tablet .8 Bildpunkte je CSS-Pixel */
function sparSetzen(n){sparSt=clamp(n,0,3);const v=bildVoll(),u=isTouch?Math.min(1,(istTablet?.8:1)/v):.55;drossel=Math.max(u,SPARD[sparSt]);size()}
/* Alle zwei Sekunden: zu langsam heißt eine Stufe sparsamer (bei sehr langsam zwei), lange flüssig heißt eine zurück. Klappt das Zurück nicht, wird die Wartezeit länger.
   Liegt es fest bei 30 Bildern und auch die letzte Stufe ändert nichts (erst dann, der Bildschirmtakt rundet auf 30, solange es knapp nicht für 60 reicht), bremst das Gerät selbst (Stromsparmodus): dann zurück und eine Minute Ruhe, nie länger */
const DROSS={anf:0,t:0,s:0,n:0,vor:0,war:0,probe:'',sperre:0,hoch:0,pause:20000};
function drosseln(t,roh){const D=DROSS;if(!G.auto||roh>200){D.t=t;D.s=D.n=0;return}if(!D.t)D.t=t;D.s+=roh;D.n++;if(t-D.t<2000||D.n<12)return;const m=D.s/D.n,soll=Math.max(21,1000/(G.bild||60)*1.3),fest=q=>Math.abs(q-33.4)<1.2,geh=(n,p)=>{D.war=sparSt;D.vor=m;D.probe=p;sparSetzen(n);G.spar=sparSt;wr('dreckspatz-grafik',G)};D.t=t;D.s=D.n=0;const p=D.probe;D.probe='';
  if(p==='hoch'&&m>soll){D.pause=Math.min(D.pause*2,240000);D.hoch=t+D.pause;return geh(D.war,'')}
  if(p==='runter'&&fest(m)&&sparSt===3&&fest(D.anf)){D.sperre=t+60000;return geh(0,'')}
  if(m>soll){D.hoch=t+D.pause;if(!sparSt)D.anf=m;if(sparSt<3&&t>D.sperre)geh(sparSt+(m>soll*1.7?2:1),'runter')}else if(sparSt&&m<soll*.84&&t>D.hoch){D.hoch=t+D.pause;geh(sparSt-1,'hoch')}}
/* Soll der Schatten in diesem Bild neu gezeichnet werden? */
const schattenJetzt=()=>{const j=Math.max(G.schatten>1?1:2,[1,2,2,3][sparSt]);return(schZahl=(schZahl+1)%6)%j===0};
/* Soll dieses Bild ausfallen? Im Menü und in der Pause reichen am Handy 30 Bilder, das spart Akku und Wärme */
const bildAus=(roh,ruhig)=>{const b=isTouch&&ruhig?30:G.bild;return b>0&&roh<1000/b-3};
/* Hinter einem großen Fenster steht die Welt. Dann wird sie nur alle ms Millisekunden neu gezeichnet (0: immer), nach dem Öffnen, nach jedem Tippen und wenn sich die Größe ändert ein paar Bilder lang sofort. Das letzte Bild bleibt solange stehen */
const RUH={t:0,n:0,b:0};for(const e of ['pointerup','keyup','input'])addEventListener(e,()=>{RUH.n=Math.min(RUH.n,12)},true);
function bildRuht(t,ms){const c=R.domElement,b=c.width*8192+c.height;if(!ms||b!==RUH.b){RUH.n=0;RUH.b=b}if(RUH.n<15||t-RUH.t>ms){RUH.n++;RUH.t=t;return false}return true}
/* Foto für Listen: malt unten links in die Bühne r, ohne ihre Größe zu ändern (das kostet jedes Mal neuen Grafikspeicher), und schneidet es aus. Danach muss die Bühne neu gezeichnet werden. Ist sie zu klein fürs Foto, wächst sie erst, und klein() sagt Bescheid, dass ihre Größe nicht mehr stimmt */
const ECKE=document.createElement('canvas');
function eckFoto(r,w,hh,malen,klein){const c=r.domElement;if(c.width<w||c.height<hh){klein();r.setPixelRatio(1);r.setSize(Math.max(w,300),Math.max(hh,180),false)}const p=r.getPixelRatio(),q=r.getSize(new THREE.Vector2()),a=[0,0,(w+.01)/p,(hh+.01)/p];r.setViewport(...a);r.setScissor(...a);r.setScissorTest(true);
  try{malen();ECKE.width=w;ECKE.height=hh;ECKE.getContext('2d',{willReadFrequently:true}).drawImage(c,0,c.height-hh,w,hh,0,0,w,hh);return ECKE.toDataURL()}finally{r.setScissorTest(false);r.setViewport(0,0,q.x,q.y);r.setScissor(0,0,q.x,q.y)}}
/* Scheinwerfer an heißt für jedes Material ein neuer Shader. Kommt das mitten im Spiel, steht das Bild sekundenlang. Darum einmal in Ruhe vorher bauen: kurz nach dem Laden (im Menü) und wenn sich die Grafik ändert */
/* Alle Shader auf einmal in Auftrag geben: Die Grafikkarte übersetzt sie dann nebeneinander. Ohne das wartet das erste Bild auf jeden einzeln */
const shaderVor=()=>{try{R.compile({traverse:f=>scene.traverseVisible(f),traverseVisible(){}},cam,scene)}catch(e){}}; // nur was man sieht, der Rest kommt bei vorwaermen()
let warmT=0;function vorwaermen(ms=1200){clearTimeout(warmT);warmT=setTimeout(()=>{if(document.readyState==='loading')return vorwaermen(400);const a=lampe.visible,b=sun.castShadow;try{lampe.visible=true;R.compile(scene,cam);if(b&&G.zeit>1){sun.castShadow=false;R.compile(scene,cam)}}catch(e){}lampe.visible=a;sun.castShadow=b},ms)}
const GRASW=[0,60,105],SICHT=[[60,220],[130,520]];
function grafikAn(){Object.assign(DROSS,{t:0,s:0,n:0,probe:'',sperre:0,hoch:0,pause:20000});sparSetzen(G.auto?G.spar|0:0);uiFarbe();
  const s=G.schatten,m=s>1?2048:1024,c=sun.shadow.camera;sun.castShadow=s>0;R.shadowMap.enabled=s>0;R.shadowMap.type=isTouch?THREE.BasicShadowMap:s>1?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
  if(sun.shadow.mapSize.x!==m){sun.shadow.mapSize.set(m,m);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}c.left=c.bottom=-30;c.right=c.top=30;c.updateProjectionMatrix();
  scene.fog.near=SICHT[G.sicht][0];scene.fog.far=SICHT[G.sicht][1];KANTE.visible=G.kanten;BELN.value=G.stufe==="niedrig"?0:1;bodenMat.bumpMap=G.relief?tex:null;
  scene.traverse(o=>{if(o.material)for(const q of [].concat(o.material))q.needsUpdate=true});$('fps').hidden=!G.fps;vorwaermen()}
