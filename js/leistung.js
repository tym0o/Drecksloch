/* ---------- Leistungstest: was bremst auf diesem Gerät? ----------
   Knopf in den Grafikeinstellungen. Zeichnet ein paar Sekunden lang dasselbe Bild, jedes Mal fehlt etwas anderes, und misst die echte Zeit: readPixels wartet, bis die Grafikkarte fertig ist, darum zählt der Bildschirmtakt nicht mit.
   Solange LT.an gilt, steht die Hauptschleife still (start.js). Verändert nichts am Spielstand */
const LT={an:false,text:''};
async function leistungTest(){if(LT.an)return;if(!playing||BAT.an||NET.an)return toast('Der Test geht nur auf der eigenen Baustelle, mitten im Spiel',3);panel(null);LT.an=true;const k=$('leistung'),aus=$('ltText');k.hidden=false;$('ltZu').hidden=$('ltKopie').hidden=true;
  const gl=R.getContext(),px=new Uint8Array(4),zeit=()=>performance.now(),rast=()=>new Promise(r=>requestAnimationFrame(r)),dichte0=bildDichte(),L={boden:[],gras:[],baum:[],maschinen:[],kanten:[],rest:[]},O2=[];
  const masch=new Set([...V.map(v=>v.root),...STB.values()]),dichte=d=>{R.setPixelRatio(d);R.setSize(innerWidth,bild.h,false)};
  (function geh(o,m){if(masch.has(o))m=true;if(o.isMesh||o.isLineSegments||o.isPoints||o.isSprite){const q=Array.isArray(o.material)?o.material[0]:o.material;L[o.isLineSegments?'kanten':m?'maschinen':q===bodenMat?'boden':q===tuftMat||q===blumeMat?'gras':/luecke/.test(q.onBeforeCompile+'')?'baum':'rest'].push(o)}for(const c of o.children)geh(c,m)})(scene,false);
  const weg=l=>{for(const o of l)if(o.visible){o.visible=false;O2.push(o)}},her=()=>{for(const o of O2)o.visible=true;O2.length=0};
  const mess=async(name,vor,nach,schatten=false)=>{aus.textContent='Misst: '+name;vor?.();const l=[],j=[];try{for(let i=0;i<11;i++){await rast();R.shadowMap.needsUpdate=schatten;const a=zeit();malen3d(cam);const b=zeit();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>2){l.push(zeit()-a);j.push(b-a)}}}finally{nach?.();her()}const m=q=>q.sort((x,y)=>x-y)[q.length>>1];return[m(l),m(j)]};
  const f=q=>q.toFixed(1),T=[];try{
    await mess('Warmlaufen');const g=await mess('alles'),calls=R.info.render.calls,tri=R.info.render.triangles,z=(n,q)=>T.push(n+' '+f(q[0])+' (spart '+f(g[0]-q[0])+')');
    const s0=zeit();for(let i=0;i<12;i++)step(.016);const sim=(zeit()-s0)/12;
    z('Dichte 0.75',await mess('weniger Bildpunkte',()=>dichte(.75),()=>dichte(dichte0)));
    T.push('Dichte 1.5 '+f((await mess('mehr Bildpunkte',()=>dichte(1.5),()=>dichte(dichte0)))[0]));
    for(const [n,k2] of [['ohne Boden','boden'],['ohne Gras','gras'],['ohne Bäume','baum'],['ohne Maschinen','maschinen'],['ohne Kanten','kanten'],['ohne Bauhof und Rest','rest']])z(n,await mess(n,()=>weg(L[k2])));
    const einfach=new THREE.MeshBasicMaterial({color:0x8a9a70});z('ohne Licht',await mess('ohne Licht',()=>{weg([...L.gras,...L.baum]);scene.overrideMaterial=einfach},()=>{scene.overrideMaterial=null}));einfach.dispose();
    z('leeres Bild',await mess('leeres Bild',()=>weg(Object.values(L).flat())));
    const bt=innerWidth*dichte0|0,ht=bild.h*dichte0|0;for(const sa of [0,4]){const rt=new THREE.WebGLRenderTarget(bt,ht,{samples:sa});await rast();const l=[];for(let i=0;i<9;i++){await rast();const a=zeit();R.setRenderTarget(rt);R.shadowMap.needsUpdate=false;malen3d(cam);R.readRenderTargetPixels(rt,0,0,1,1,px);if(i>2)l.push(zeit()-a)}R.setRenderTarget(null);rt.dispose();T.push('Glättung '+sa+'x: '+f(l.sort((x,y)=>x-y)[3]))}
    const s=await mess('Schatten',null,null,true),e=await mess('alles, noch mal');
    LT.text='LEISTUNG '+WELT[map]+', '+(G.stufe||'eigene')+', Aufl. '+G.aufl*100+' %, Auto '+(G.auto?'an':'aus')+', Spar '+sparSt+'\nBild '+innerWidth+'x'+bild.h+', Dichte '+dichte0.toFixed(2)+' (Gerät '+devicePixelRatio+'), Glättung '+gl.getParameter(gl.SAMPLES)+'x\nAufrufe '+calls+', Dreiecke '+Math.round(tri/1000)+'k\nms je Bild: alles '+f(g[0])+', danach '+f(e[0])+', davon Vorbereitung '+f(g[1])+'\nSpiel rechnet '+f(sim)+', Schattenbild kostet '+f(s[0]-g[0])+'\n'+T.join('\n');
  }catch(e){LT.text='Test abgebrochen: '+e.message}finally{her();R.setRenderTarget(null);scene.overrideMaterial=null;size();R.shadowMap.needsUpdate=true;LT.an=false}
  aus.textContent=LT.text;$('ltZu').hidden=$('ltKopie').hidden=false}
$('ltZu').onclick=()=>{$('leistung').hidden=true};
$('ltKopie').onclick=async()=>{try{await navigator.clipboard.writeText(LT.text);toast('Kopiert')}catch(e){toast('Mach einfach ein Bildschirmfoto')}};
document.addEventListener('click',e=>{if(e.target.closest('[data-leistung]'))leistungTest()});
