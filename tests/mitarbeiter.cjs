/* Mitarbeiter: Kalle lädt am Silo und kippt ab, Gerda walzt, Mehmet ebnet. Schlägt an, wenn etwas die Einfahrt vom Silo zustellt.
   Aufruf: node tests/mitarbeiter.cjs */
const {test}=require('./hilfe.cjs');
test(async({url,b,pruef})=>{const p=await b.newPage({viewport:{width:480,height:270}}),f=[];p.on('pageerror',e=>f.push(e.message));await p.route(/supabase|peerjs/,r=>r.abort());await p.goto(url+'/index.html');await p.waitForFunction('window.game&&!document.getElementById("bStart").disabled',null,{timeout:120000});
  const o=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;begin();lernAus();S.cash=5e4;S.leute=[1,1,1];go(0);W.team=teamNeu();Object.assign(W.team[0],{an:1,lade:'silo',ab:[-6,20]});Object.assign(W.team[1],{an:1,f:[-35,40,14,10,0]});Object.assign(W.team[2],{an:1,f:[25,50,14,10,0]});
    let s=0;for(;s<300&&!W.team.every((o,i)=>o.n>=(i?1:2));s+=.03)step(.03);return{s:Math.round(s),l:W.team.map(o=>[o.n,o.m])}});
  ['Kalle schafft zwei Fuhren','Gerda walzt','Mehmet ebnet'].forEach((n,i)=>pruef(n,o.l[i][0]>=(i?1:2),o.l[i][0]+' '+o.l[i][1]+' nach '+o.s+' s'));pruef('Keine Fehler',!f.length,[...new Set(f)].join('\n  '))});
