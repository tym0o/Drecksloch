/* Laden alte Spielstände noch? tests/alt.json enthält Welten, die mit Version 2.5 gespeichert wurden, und Prüfzahlen vom Gelände damals.
   Aufruf: node tests/spielstand.cjs
   Schlägt „Urgelände“ fehl, hat jemand an den Formeln der Weltkarten gedreht: Dann verschiebt sich bei allen Spielern das Gelände. Nicht alt.json anpassen, sondern die Änderung zurücknehmen */
const {test}=require('./hilfe.cjs'),alt=require('./alt.json');
const zahlen=()=>{window.fp=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let q=2166136261;for(let i=0;i<u.length;i++)q=Math.imul(q^u[i],16777619);return(q>>>0).toString(36)};window.requestAnimationFrame=()=>1};
test(async({url,b,pruef})=>{for(const riese of [false,true]){const p=await b.newPage({viewport:{width:320,height:200}});await p.route(/supabase|peerjs/,r=>r.abort());await p.addInitScript(zahlen);
  await p.addInitScript(r=>{localStorage['dreckspatz-modus']='"frei"';localStorage['dreckspatz-frei-s']=JSON.stringify({raster:1041,map:r?9:0});if(r)localStorage['dreckspatz-riese']='1'},riese);
  await p.goto(url+'/index.html',{waitUntil:'load',timeout:120000});
  for(const w of Object.keys(alt).map(Number).filter(w=>w===9===riese)){const a=alt[w],z=await p.evaluate(([w,s])=>{map=S.map=w;W=weltOf(w);genesis();const o={ur:fp(h0)};if(s){restore(JSON.parse(s));o.felder=Object.fromEntries(Object.entries({h,loose,wild,gr,mu,sa,comp,road}).map(([n,a])=>[n,fp(a)]));
      /* und wieder speichern: derselbe Text? */o.gleich=FELD.filter(([n])=>n!=='a').every(([n,a,f])=>packFeld(n,a,f)===JSON.parse(s)[n])}return o},[w,a.stand]);
    pruef('Welt '+w+' Urgelände',z.ur===a.ur);if(a.stand){const d=Object.keys(a.felder).filter(k=>a.felder[k]!==z.felder[k]);pruef('Welt '+w+' alter Stand lädt',!d.length,'anders: '+d.join());pruef('Welt '+w+' Speichern ergibt dasselbe',z.gleich)}}
  await p.close()}});
