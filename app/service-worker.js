const CACHE='drecksloch-app-v54';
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
  '../js/three.min.js',
  '../js/menue/aktionsrad.js',
  '../js/bauen/auftraege.js',
  '../js/grafik/baeume.js',
  '../js/kern/basis.js',
  '../js/bauhof/bauhof.js',
  '../js/bauen/bauteile.js',
  '../js/maschinen/brecher.js',
  '../js/grafik/buendel.js',
  '../js/menue/cheats.js',
  '../js/bauhof/depot.js',
  '../js/maschinen/details.js',
  '../js/welt/erde.js',
  '../js/welt/erztal.js',
  '../js/bauen/erz.js',
  '../js/grafik/regen.js',
  '../js/welt/extras.js',
  '../js/figur/fahrer.js',
  '../js/figur/figur.js',
  '../js/bauen/finale.js',
  '../js/bauhof/firma.js',
  '../js/maschinen/fuhrpark.js',
  '../js/maschinen/tankwagen.js',
  '../js/kern/gamepad.js',
  '../js/grafik/grafik.js',
  '../js/bauhof/haendler.js',
  '../js/menue/hauptmenue.js',
  '../js/bauhof/hof.js',
  '../js/menue/hofvorschau.js',
  '../js/maschinen/holz.js',
  '../js/maschinen/holzer.js',
  '../js/menue/hud.js',
  '../js/grafik/standbild.js','../js/bauhof/abholung.js','../js/maschinen/kabine.js',
  '../js/grafik/kacheln.js',
  '../js/welt/karte.js',
  '../js/netz/konto.js',
  '../js/maschinen/kran.js',
  '../js/maschinen/laden.js',
  '../js/maschinen/lader.js',
  '../js/maschinen/loeffel.js',
  '../js/maschinen/maschinen.js',
  '../js/bauhof/mitarbeiter.js',
  '../js/maschinen/modelle.js',
  '../js/netz/netz.js',
  '../js/netz/flotte.js',
  '../js/welt/objekte.js',
  '../js/grafik/partikel.js',
  '../js/bauhof/platz.js',
  '../js/bauen/projekt.js',
  '../js/figur/raub.js',
  '../js/bauen/projekte.js',
  '../js/bauen/projekte2.js',
  '../js/welt/riese.js',
  '../js/maschinen/riesen.js',
  '../js/maschinen/schaufelrad.js',
  '../js/welt/schnee.js',
  '../js/maschinen/simulation.js',
  '../js/kern/spielstand.js',
  '../js/welt/sprengen.js',
  '../js/maschinen/sprit.js',
  '../js/battle/battlebau.js',
  '../js/battle/battle.js',
  '../js/battle/battlehud.js',
  '../js/kern/dev.js',
  '../js/abriss/abriss.js',
  '../js/abriss/altbau.js','../js/abriss/ruinen.js',
  '../js/abriss/schutt.js',
  '../js/welt/stadt.js',
  '../js/bauen/haeuser.js',
  '../js/abriss/abmaschinen.js',
  '../js/abriss/recycling.js',
  '../js/abriss/neubau.js',
  '../js/abriss/stadtbild.js',
  '../js/abriss/abnetz.js',
  '../js/bauen/bauplatz.js',
  '../js/bauen/selberbau.js',
  '../js/kern/leistung.js',
  '../js/battle/duell.js',
  '../js/menue/pass.js',
  '../js/maschinen/spezial.js',
  '../js/menue/lernen.js',
  '../js/kern/start.js',
  '../js/kern/steuerung.js',
  '../js/welt/stoss.js',
  '../js/grafik/szene.js',
  '../js/grafik/flaechen.js',
  '../js/maschinen/teerer.js',
  '../js/kern/ton.js',
  '../js/maschinen/tuning.js',
  '../js/grafik/foto.js',
  '../js/maschinen/luefter.js',
  '../js/bauen/trasse.js',
  '../js/welt/wald.js',
  '../js/welt/wasser.js',
  '../js/figur/werkzeug.js',
  '../js/welt/welten.js',
  '../js/maschinen/winde.js',
  '../js/welt/ziel.js',
  '../js/maschinen/zug.js',
  '../js/welt/rutsch.js',
  '../farming/hof/wetter.js',
  '../farming/menue/dorf.js',
  '../farming/bauten/ausbau.js',
  '../farming/menue/betrieb.js',
  '../farming/menue/anzeige.js',
  '../farming/hof/arbeit.js',
  '../farming/maschinen/technik.js',
  '../farming/hof/forst.js',
  '../farming/kern/bau.js',
  '../farming/kern/fahren.js',
  '../farming/bauten/bauten.js',
  '../farming/bauten/hausbau.js',
  '../farming/bauten/dinge.js',
  '../farming/bauten/orte.js',
  '../farming/bauten/dorfbau.js',
  '../farming/bauten/landschaft.js',
  '../farming/bauten/leben.js',
  '../farming/hof/feld.js',
  '../farming/maschinen/geraete.js',
  '../farming/hof/helfer.js',
  '../farming/bauten/hofbau.js',
  '../farming/kern/karte.js',
  '../farming/kern/konto.js',
  '../farming/maschinen/maschinen.js',
  '../farming/menue/menue.js',
  '../farming/kern/netz.js',
  '../farming/maschinen/neue.js',
  '../farming/maschinen/neue2.js',
  '../farming/kern/stand.js',
  '../farming/kern/start.js',
  '../farming/hof/tiere.js',
  '../farming/hof/tiermodelle.js',
  '../farming/hof/reiten.js'
];
const OPTIONAL=[
  'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'
];

self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const total=CORE.length;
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
  await report('ready');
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
