/* Mehrere gleiche Fahrzeuge: Kipper mit Baumaterial tauschen, Winde an abgestellten und fremd gefahrenen, Motorton der Mitspieler.
   Aufruf: node tests/flotte.cjs allein|zwei (ohne Angabe beides) */
const {test,PEER}=require('./hilfe.cjs'),nur=process.argv[2];
test(async({url,b,pruef})=>{const c=await b.newContext({viewport:{width:640,height:360}}),f=[];
  const auf=async n=>{const p=await c.newPage();p.on('pageerror',e=>f.push(n+': '+e.message));p.on('console',m=>{if(/^Netz/.test(m.text()))f.push(n+': '+m.text())});await p.route(/supabase|peerjs/,r=>r.abort());await p.addInitScript(PEER+`localStorage.setItem('dreckspatz-modus','"frei"');window.requestAnimationFrame=()=>0`);await p.goto(url+'/index.html');await p.waitForFunction('window.game&&!document.getElementById("bStart").disabled',null,{timeout:120000,polling:200});return p};
  const h=await auf('Gastgeber');
  /* Staudamm fertig gegraben, ein zweiter Kipper steht daneben */
  await h.evaluate(()=>{begin();lernAus();window.lauf=n=>{for(let i=0;i<n;i++)step(.025)};window.mk=()=>{const e={i:3,id:kp.m.id,n:S.park.reduce((a,q)=>Math.max(a,q.n+1),1)};S.park.push(e);return pkStell(e,[kp.x+14,kp.z+16,0])};window.damm=pjL.find(r=>r.d.id==='damm');pjSofort(damm);Object.assign(pjSt(damm),{s:damm.d.schritte.length,f:0,b:0,l:0});lauf(4)});
  if(nur!=='zwei'){
    const a=await h.evaluate(()=>{const o={},p=mk();go(3);lauf(2);kp.load=0;o.will=fuWill(damm);fuLaden(damm);lauf(2);o.vorn=fuAuf(kp)&&fuLast?.parent===bed;const x=kp.x;pkTausch(p);lauf(3);o.weg=!fuAuf(kp)&&fuAuf(p)&&fuLast?.parent===p.root.paar.get(bed)&&Math.abs(p.x-x)<1;kp.load=0;
      fuLaden(damm);o.eine=W.fuhre.p===p.n;/* zweiter Kipper darf normal laden */o.mulde=bedOf(kp.x,kp.z)===kp&&bedOf(p.x,p.z)!==p;save();o.n=p.n;return o});
    pruef('Kipper nimmt Material',a.will&&a.vorn,JSON.stringify(a));pruef('Beim Tausch bleibt es auf seinem Kipper',a.weg&&a.eine&&a.mulde,JSON.stringify(a));
    await h.reload();await h.waitForFunction('window.game&&!document.getElementById("bStart").disabled',null,{timeout:120000,polling:200});
    const d=await h.evaluate(()=>{begin();lernAus();window.lauf=n=>{for(let i=0;i<n;i++)step(.025)};lauf(4);const o={},p=fuTraeger();o.da=!!p&&p!==kp&&p.i===3&&!!fuLast;pkTausch(p);lauf(3);o.zur=fuAuf(kp)&&fuLast.parent===bed&&W.fuhre.p===undefined;
      const r=fuProj(),[x,z]=fuOrt(r.d);Object.assign(kp,{x,z,v:0});kp.tilt=.8;fuhren(.02);o.ab=!W.fuhre&&pjSt(r).l>0;
      /* verkauft: Material zurück ins Lager */kp.tilt=0;kp.load=0;fuLaden(r);const q=PARK.find(e=>e.i===3);pkTausch(q);lauf(2);pkWeg(q);lauf(2);o.lager=!W.fuhre&&!fuLast;return o});
    pruef('Nach dem Neuladen noch da',d.da);pruef('Zurücktauschen und abliefern',d.zur&&d.ab,JSON.stringify(d));pruef('Kipper weg: Material wieder im Lager',d.lager);
    const w=await h.evaluate(()=>{const e={i:4,id:wz.m.id,n:77},p=pkStell(e,[0,0,0]);go(0);Object.assign(ex,{x:40,z:120,v:0});Object.assign(p,{x:52,z:120,sunk:.8,fest:true});lauf(1);winde();const o={an:!!rope&&rope.a===ex&&rope.b===p};lauf(400);o.frei=!p.fest&&!p.sunk;o.nah=Math.hypot(p.x-ex.x,p.z-ex.z);o.x=p.x;
      /* Tausch am Seil */const v=wz;pkTausch(p);o.seil=rope?.b===v;lauf(2);if(rope)winde();
      /* selbst fest: abgestellte zieht */go(0);for(const q of V)if(q!==ex)q.x-=150;const g=pkStell({i:4,id:wz.m.id,n:78},[ex.x+10,ex.z,0]);ex.sunk=.8;ex.fest=true;ex.soft=.5;const s=seilPartner();o.hilf=s?.a===g&&s.b===ex;return o});
    pruef('Winde zieht abgestellte Maschine frei',w.an&&w.frei&&w.nah<11.9,JSON.stringify(w));pruef('Seil bleibt beim Tausch dran',w.seil,JSON.stringify(w));pruef('Abgestellte zieht einen selbst raus',w.hilf,JSON.stringify(w))}
  if(nur!=='allein'){
    if(nur!=='zwei')await h.evaluate(()=>{window.damm=pjL.find(r=>r.d.id==='damm');Object.assign(pjSt(damm),{s:damm.d.schritte.length,f:0,b:0,l:0});W.fuhre=null;rope=null;V.forEach((v,i)=>{[v.x,v.z]=HOME()[i];v.sunk=0;v.fest=false})});
    await h.evaluate(()=>{window.mk=()=>{const e={i:3,id:kp.m.id,n:S.park.reduce((a,q)=>Math.max(a,q.n+1),1)};S.park.push(e);return pkStell(e,[kp.x+14,kp.z+16,0])};mk();go(3);kp.load=0;audio();snd=true;netzHosten()}); // mk noch einmal, beim Neuladen oben geht es verloren
    const g=await auf('Gast');await g.evaluate(c=>{netzBeitreten(c)},await h.evaluate(()=>NET.code));
    const lauf=async n=>{for(let i=0;i<n;i++){for(const p of [h,g])await p.evaluate(()=>{for(let j=0;j<4;j++)step(.025)});await h.waitForTimeout(45)}};
    for(let i=0;i<300&&!await g.evaluate('NET.bereit');i++)await lauf(1);
    await g.evaluate(()=>{audio();snd=true;lernAus();go(3)});await lauf(25);
    const o=await h.evaluate(()=>{const p=flVon(2)||flVon(Object.values(NET.wer).find(n=>n!==NET.nr));window.gk=p;return{kopie:!!p&&!!p.park&&p.i===3,ton:FT.filter(Boolean).length,mid:p&&p.mid}});pruef('Gast fährt eine Kopie, sein Motor ist zu hören',o.kopie&&o.ton===1,JSON.stringify(o));
    await g.evaluate(()=>{const r=pjL.find(r=>r.d.id==='damm');kp.load=0;fuLaden(r)});await lauf(14);
    const l=[await h.evaluate(()=>[fuTraeger()===gk,fuLast?.parent===gk.root.paar.get(bed),!fuAuf(kp)]),await g.evaluate(()=>[fuAuf(kp),fuLast?.parent===bed,FT.filter(Boolean).length===1])];pruef('Material liegt bei beiden auf dem Kipper vom Gast',l.flat().every(Boolean),JSON.stringify(l));
    await h.evaluate(()=>{go(0);Object.assign(ex,{x:0,z:60,v:0})});await g.evaluate(()=>{Object.assign(kp,{x:14,z:60,v:0})});await lauf(12);
    const s0=await g.evaluate('[kp.x,kp.z,kp.sunk]'),an=await h.evaluate(()=>{winde();return[!!rope,rope?.b===gk]});await lauf(45);const s1=await g.evaluate('[kp.x,kp.z,kp.sunk,NET.seil]');
    pruef('Winde zieht den Kipper vom Gast',an.every(Boolean)&&!!s1[3]&&Math.hypot(s1[0]-s0[0],s1[1]-s0[1])>3,JSON.stringify([an,s0,s1]));
    await h.evaluate(()=>{if(rope)winde()});await g.evaluate(()=>{const [x,z]=fuOrt(pjL.find(r=>r.d.id==='damm').d);Object.assign(kp,{x,z,v:0,sunk:0,fest:false});K.Space=1});await lauf(30);await g.evaluate(()=>{K.Space=0});
    const ab=await h.evaluate(()=>[W.fuhre,pjSt(damm).l]);pruef('Gast liefert ab',!ab[0]&&ab[1]>0,JSON.stringify(ab));
    await g.close();await h.evaluate(()=>{for(const [nr,c] of NET.verb)c.ruf('close')});for(let i=0;i<10;i++)await h.evaluate(()=>{for(let j=0;j<4;j++)step(.025)});pruef('Motor aus, wenn der Gast weg ist',await h.evaluate(()=>FT.every(q=>!q)))}
  pruef('Keine Fehler',!f.length,[...new Set(f)].join('\n  '))});
