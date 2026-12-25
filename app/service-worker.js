const CACHE='drecksloch-app-v43';
const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js';
const PROGRESS_URL=new URL('./offline-progress.json',self.registration.scope).href;
const CORE=[
  './',
  './index.html',
  './farming.html',
  './manifest.webmanifest',
  './icon/icon-192.png',
  './icon/icon-512.png',
  './farming/hof.jpg',
  '../farming/hof.jpg',
  '../CHANGELOG.md',
  '../css/style.css',
  '../css/schrift/titel.woff2',
  '../css/schrift/text.woff2',
  '../farming/farming.css',
  '../js/aktionsrad.js',
  '../js/auftraege.js',
  '../js/baeume.js',
  '../js/basis.js',
  '../js/bauhof.js',
  '../js/bauteile.js',
  '../js/brecher.js',
  '../js/buendel.js',
  '../js/cheats.js',
  '../js/depot.js',
  '../js/details.js',
  '../js/erde.js',
  '../js/erztal.js',
  '../js/erz.js',
  '../js/regen.js',
  '../js/extras.js',
  '../js/fahrer.js',
  '../js/figur.js',
  '../js/finale.js',
  '../js/firma.js',
  '../js/fuhrpark.js',
  '../js/tankwagen.js',
  '../js/gamepad.js',
  '../js/grafik.js',
  '../js/haendler.js',
  '../js/hauptmenue.js',
  '../js/hof.js',
  '../js/hofvorschau.js',
  '../js/holz.js',
  '../js/holzer.js',
  '../js/hud.js',
  '../js/standbild.js','../js/abholung.js','../js/kabine.js',
  '../js/kacheln.js',
  '../js/karte.js',
  '../js/konto.js',
  '../js/kran.js',
  '../js/laden.js',
  '../js/lader.js',
  '../js/loeffel.js',
  '../js/maschinen.js',
  '../js/mitarbeiter.js',
  '../js/modelle.js',
  '../js/netz.js',
  '../js/flotte.js',
  '../js/objekte.js',
  '../js/partikel.js',
  '../js/platz.js',
  '../js/projekt.js',
  '../js/raub.js',
  '../js/projekte.js',
  '../js/projekte2.js',
  '../js/riese.js',
  '../js/riesen.js',
  '../js/schaufelrad.js',
  '../js/schnee.js',
  '../js/simulation.js',
  '../js/spielstand.js',
  '../js/sprengen.js',
  '../js/sprit.js',
  '../js/battlebau.js',
  '../js/battle.js',
  '../js/battlehud.js',
  '../js/dev.js',
  '../js/abriss.js',
  '../js/altbau.js','../js/ruinen.js',
  '../js/schutt.js',
  '../js/stadt.js',
  '../js/haeuser.js',
  '../js/abmaschinen.js',
  '../js/recycling.js',
  '../js/neubau.js',
  '../js/stadtbild.js',
  '../js/abnetz.js',
  '../js/bauplatz.js',
  '../js/selberbau.js',
  '../js/leistung.js',
  '../js/duell.js',
  '../js/pass.js',
  '../js/spezial.js',
  '../js/lernen.js',
  '../js/start.js',
  '../js/steuerung.js',
  '../js/stoss.js',
  '../js/szene.js',
  '../js/flaechen.js',
  '../js/teerer.js',
  '../js/ton.js',
  '../js/tuning.js',
  '../js/foto.js',
  '../js/luefter.js',
  '../js/trasse.js',
  '../js/wald.js',
  '../js/wasser.js',
  '../js/werkzeug.js',
  '../js/welten.js',
  '../js/winde.js',
  '../js/ziel.js',
  '../js/zug.js',
  '../js/rutsch.js',
  '../farming/wetter.js',
  '../farming/dorf.js',
  '../farming/ausbau.js',
  '../farming/betrieb.js',
  '../farming/anzeige.js',
  '../farming/arbeit.js',
  '../farming/technik.js',
  '../farming/forst.js',
  '../farming/bau.js',
  '../farming/fahren.js',
  '../farming/bauten.js',
  '../farming/hausbau.js',
  '../farming/dinge.js',
  '../farming/orte.js',
  '../farming/dorfbau.js',
  '../farming/landschaft.js',
  '../farming/leben.js',
  '../farming/feld.js',
  '../farming/geraete.js',
  '../farming/helfer.js',
  '../farming/hofbau.js',
  '../farming/karte.js',
  '../farming/konto.js',
  '../farming/maschinen.js',
  '../farming/menue.js',
  '../farming/netz.js',
  '../farming/neue.js',
  '../farming/neue2.js',
  '../farming/stand.js',
  '../farming/start.js',
  '../farming/tiere.js',
  '../farming/tiermodelle.js',
  '../farming/reiten.js'
];
const OPTIONAL=[
  'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
];

self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const total=CORE.length+1;
  let done=0;
  const report=async(state,error='')=>cache.put(PROGRESS_URL,new Response(JSON.stringify({done,total,state,error}),{headers:{'content-type':'application/json'}}));
  await report('downloading');
  for(let i=0;i<CORE.length;i+=5){
    const batch=CORE.slice(i,i+5);
    const results=await Promise.allSettled(batch.map(url=>cache.add(url)));
    const failed=[];
    for(let n=0;n<results.length;n++){
      if(results[n].status==='fulfilled')done++;
      else failed.push(batch[n]);
    }
    await report(failed.length?'failed':'downloading',failed.join(', '));
    if(failed.length){
      const error=new Error('App-Dateien konnten nicht gespeichert werden: '+failed.join(', '));
      console.error(error);
      throw error;
    }
  }
  try{
    await cache.add(THREE_URL);
    done++;
    await report('ready');
  }catch(error){
    await report('failed','three.js konnte nicht gespeichert werden');
    console.error('three.js konnte nicht für den Offline-Start gespeichert werden:',error);
    throw error;
  }
  await Promise.all(OPTIONAL.map(url=>cache.add(url).catch(error=>console.warn('Offline-Datei konnte nicht vorgeladen werden:',url,error))));
  await self.skipWaiting();
})()));

self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('drecksloch-app-')&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
})()));

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;

  const url=new URL(request.url);
  const appPath=new URL(self.registration.scope).pathname;
  const inApp=url.origin===self.location.origin&&url.pathname.startsWith(appPath);
  const root=new URL('../',self.registration.scope).pathname;
  const sharedAsset=url.origin===self.location.origin&&(['js/','css/','farming/'].some(d=>url.pathname.startsWith(root+d))||url.pathname===root+'CHANGELOG.md');
  const externalAsset=url.hostname==='cdn.jsdelivr.net';
  if(!inApp&&!sharedAsset&&!externalAsset)return;

  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const response=await fetch(request);
      if((response.ok&&response.status!==206)||response.type==='opaque'){
        event.waitUntil(cache.put(request,response.clone()).catch(error=>console.warn('App-Datei konnte nicht gespeichert werden:',error)));
      }
      return response;
    }catch(error){
      const saved=await cache.match(request,{ignoreSearch:inApp});
      if(saved)return saved;
      if(request.mode==='navigate')return cache.match('./index.html');
      throw error;
    }
  })());
});
