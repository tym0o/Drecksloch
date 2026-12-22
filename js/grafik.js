/* ---------- Grafik: Einstellungen gelten fuer dieses Geraet, nicht fuer den Spielstand ---------- */
const GSTUFE={ // aufl Anteil der vollen Aufloesung, schatten 0 aus 1 einfach 2 schoen, gras 0 bis 2, sicht 0 nah 1 weit
  niedrig:{aufl:.75,schatten:0,gras:0,sicht:0,relief:false,kanten:false},
  mittel:{aufl:1,schatten:1,gras:1,sicht:1,relief:false,kanten:true},
  hoch:{aufl:1,schatten:2,gras:2,sicht:1,relief:true,kanten:true}};
const schwach=isTouch||(()=>{try{const g=document.createElement('canvas').getContext('webgl'),e=g.getExtension('WEBGL_debug_renderer_info'),n=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';g.getExtension('WEBGL_lose_context')?.loseContext();return/Intel|UHD|Iris|SwiftShader|Basic Render|Mali|Adreno/i.test(n)}catch(e){return false}})();
const G=Object.assign({stufe:schwach?'mittel':'hoch',...GSTUFE[isTouch&&!istTablet?'niedrig':schwach?'mittel':'hoch'],auto:true,glatt:!isTouch||istTablet,wackeln:1,bild:0,fps:false,zeit:0,wetter:true,ui:2,wehen:true},rd('dreckspatz-grafik')||{});
/* Zeilen im Menue: Feld, Name, Werte mit Beschriftung */
const GWAHL=[['ui','Farben im Menü',[[2,'Wie das Gerät'],[0,'Hell'],[1,'Dunkel']]],['zeit','Tageszeit',[[0,'Tag'],[1,'Abend'],[2,'Nacht'],[3,'Wechselt']]],['wetter','Wetter',[[true,'An'],[false,'Aus']]],['aufl','Auflösung',[[.5,'50 %'],[.75,'75 %'],[1,'100 %']]],['auto','Auflösung senken, wenn es ruckelt',[[true,'An'],[false,'Aus']]],['schatten','Schatten',[[0,'Aus'],[1,'Einfach'],[2,'Schön']]],['gras','Gras',[[0,'Aus'],[1,'Wenig'],[2,'Viel']]],['wehen','Gras weht im Wind',[[false,'Aus'],[true,'An']]],['sicht','Sichtweite',[[0,'Nah'],[1,'Weit']]],['relief','Bodenrelief',[[false,'Aus'],[true,'An']]],['kanten','Dunkle Kanten',[[false,'Aus'],[true,'An']]],['glatt','Kantenglättung (nach Neuladen)',[[false,'Aus'],[true,'An']]],['wackeln','Kamerawackeln',[[0,'Aus'],[1,'Wenig'],[2,'Viel']]],['bild','Bilder pro Sekunde',[[30,'30'],[60,'60'],[0,'Frei']]],['fps','FPS anzeigen',[[false,'Aus'],[true,'An']]]];
function grafikMalen(){for(const z of document.querySelectorAll('.grafik'))z.innerHTML='<div class="row"><span><b>Voreinstellung</b></span><div class="wahl">'+Object.keys(GSTUFE).map(s=>`<button data-st="${s}" aria-pressed="${G.stufe===s}">${s[0].toUpperCase()+s.slice(1)}</button>`).join('')+'</div></div>'+
  GWAHL.map(([f,n,w])=>`<div class="row"><span>${n}</span><div class="wahl">${w.map(([v,t],i)=>`<button data-f="${f}" data-i="${i}" aria-pressed="${G[f]===v}">${t}</button>`).join('')}</div></div>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('.grafik button');if(!b)return;const {st,f,i}=b.dataset;
  if(st)Object.assign(G,GSTUFE[st],{stufe:st});else{G[f]=GWAHL.find(z=>z[0]===f)[2][+i][0];if(f in GSTUFE.hoch)G.stufe=''}
  wr('dreckspatz-grafik',G);grafikAn();grafikMalen();document.querySelector(st?`.grafik:not([hidden]) [data-st="${st}"]`:`.grafik [data-f="${f}"][data-i="${i}"]`)?.focus()});
/* Helles oder dunkles Menü */
const uiGeraet=matchMedia('(prefers-color-scheme:dark)'),uiFarbe=()=>document.documentElement.classList.toggle('dunkel',G.ui===1||G.ui===2&&uiGeraet.matches);uiFarbe();uiGeraet.addEventListener?.('change',uiFarbe);
let drossel=1; // automatisch gesenkte Aufloesung
const GRASW=[0,60,105],SICHT=[[60,220],[130,520]];
function grafikAn(){drossel=1;size();uiFarbe();
  const s=G.schatten,m=s>1?2048:1024,c=sun.shadow.camera;sun.castShadow=s>0;R.shadowMap.enabled=s>0;R.shadowMap.type=s>1?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
  if(sun.shadow.mapSize.x!==m){sun.shadow.mapSize.set(m,m);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}c.left=c.bottom=-30;c.right=c.top=30;c.updateProjectionMatrix();
  scene.fog.near=SICHT[G.sicht][0];scene.fog.far=SICHT[G.sicht][1];KANTE.visible=G.kanten;BELN.value=G.stufe==="niedrig"?0:1;bodenMat.bumpMap=G.relief?tex:null;
  scene.traverse(o=>{if(o.material)for(const q of [].concat(o.material))q.needsUpdate=true});$('fps').hidden=!G.fps}
