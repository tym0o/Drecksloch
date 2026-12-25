/* Installierte App: Speicher füllen, Netz weg, neu laden. Aufruf: node tests/offline.cjs */
const {test}=require('./hilfe.cjs');
test(async({url,b,pruef})=>{const c=await b.newContext({viewport:{width:900,height:500},serviceWorkers:'allow'}),p=await c.newPage(),f=[];p.on('pageerror',e=>f.push(e.message));await c.route(/supabase|peerjs/,r=>r.fulfill({body:'',contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}));
  await p.goto(url+'/app/index.html');await p.waitForFunction('window.game',null,{timeout:120000});let da=false;for(let i=0;i<180&&!da;i++){da=await p.evaluate(async()=>(await navigator.serviceWorker.getRegistration())?.active?.state==='activated');if(!da)await p.waitForTimeout(500)}
  pruef('Alles gespeichert',da,await p.evaluate(()=>document.getElementById('appOffline').textContent));if(!da)return;
  await c.unrouteAll();await c.setOffline(true);
  await p.reload({timeout:60000});await p.waitForFunction('window.game&&!document.getElementById("bStart").disabled',null,{timeout:120000});pruef('Baustelle startet offline',!f.length,f.join('\n  '));f.length=0;
  await p.goto(url+'/app/farming.html',{timeout:60000});await p.waitForFunction('window.hof',null,{timeout:120000});pruef('Hof startet offline',!f.length,f.join('\n  '))});
