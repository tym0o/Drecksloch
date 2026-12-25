/* Startet alle Welten und den Hof im echten Browser und meldet jeden Fehler in der Konsole.
   Aufruf: node tests/start.cjs, nur einzelne: node tests/start.cjs 0,9,hof   (braucht Playwright) */
const {start}=require('./hilfe.cjs');
(async()=>{const {url,b,server}=await start();let kaputt=0;
  const lauf=async(name,seite,vor,tu)=>{const c=await b.newContext({viewport:{width:640,height:360}}),p=await c.newPage(),f=[];
    await p.route(/fonts\.g|supabase|peerjs/,r=>r.abort());
    p.on('pageerror',e=>f.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))f.push(m.text())});
    try{await p.addInitScript(vor);await p.goto(url+seite,{timeout:120000});await tu(p)}catch(e){f.push(String(e.message).slice(0,300))}
    console.log((f.length?'FEHLER ':'ok     ')+name+(f.length?'\n  '+[...new Set(f)].join('\n  '):''));if(f.length)kaputt++;await c.close()};
  const nur=process.argv[2]&&process.argv[2].split(',');for(const w of nur?nur.filter(q=>q!=='hof').map(Number):[0,1,2,4,5,6,7,8,9,10])await lauf('Welt '+w,'/index.html',`localStorage.setItem('dreckspatz-modus','"frei"');`,async p=>{
    await p.waitForFunction('window.game&&!document.getElementById("bStart").disabled',null,{timeout:120000});
    await p.evaluate(w=>{begin();if(w!==map)loadMap(w)},w);await p.waitForTimeout(1500);
    await p.waitForFunction(w=>{try{return map===w&&playing&&!$('bStart').disabled}catch(e){return false}},w,{timeout:120000}); // ins Riesenland lädt die Seite neu
    const m=await p.evaluate(()=>{for(let i=0;i<7;i++){go(i);K.KeyW=true;for(let n=0;n<30;n++)step(.016);/* und einmal draußen auf normalem Boden: */const v=V[i];Object.assign(v,{x:i*9-27,z:12,v:0});for(let n=0;n<40;n++)step(.03);K.KeyW=false}return map});if(m!==w)throw Error('Welt '+m+' statt '+w)});
  if(!nur||nur.includes('hof'))await lauf('Hof','/farming.html','',async p=>{await p.waitForFunction('window.hof',null,{timeout:120000});const alle=await p.evaluate(()=>[...document.querySelectorAll('#start section[data-s]')].map(e=>e.dataset.s));for(const s of alle)await p.evaluate(s=>zeigSeite(s),s);await p.evaluate(()=>zeigSeite('haupt'));/* jede Menüseite einmal öffnen */await p.evaluate(()=>losAckern());await p.waitForTimeout(4000)});
  await b.close();server.close();process.exit(kaputt?1:0)})();
