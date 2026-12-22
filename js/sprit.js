/* ---------- Sprit: Verbrauch, Tank und Tanksaeule ----------
   Die Anzeige zeigt echte Liter pro Stunde. Damit man davon was merkt, laeuft die Tankuhr ZEITR mal schneller als die echte Zeit.
   S.tank: Fuellstand je Platz von 0 bis 1, gilt auf allen Karten */
const ZEITR=30,SAEULE={x:-30,z:-31.5},TANKWEIT=9,VERB=[42,60,7,65,25,30,55],TANK=[400,420,12,380,250,300,360]; // Liter pro Stunde bei Vollgas, Liter im Tank
const strom=v=>v.m.ton>=2,spritEgal=()=>cheat.sprit,gross=(v,i)=>i===2?1:v.g**3,tankL=i=>Math.round(TANK[i]*gross(V[i],i)),leer0=v=>!spritEgal()&&S.tank[V.indexOf(v)]<=0;
const sprit={jetzt:0,kosten:0,an:false,arm:false};
function lastVon(i){const v=V[i];if(i===2)return clamp(.12+Math.abs(v.v)/19*.6+clamp((v.be||0)/10,0,.3),0,1);
  return clamp(.13+Math.min(1,Math.abs(v.v)/3)*.25+Math.max(0,Math.abs(v.be||0)-.2)*.12+Math.max(0,(v.hang||0)*Math.sign(v.v))*1.4+(v.soft||0)*.35+(v.fest&&v.dreh?.5:0)+(i===0||i===5||i===6?hydV*.5:0)+(i===1?dz.push*1.3:0)+(i===3?kp.load/kp.cap*.2*Math.min(1,Math.abs(v.v)):0),0,1)*(1-.15*smooth(2.5,3,v.bel||0))}
function tanken(dt){const i=cur,v=V[i];if(!playing||paused||NET.an&&NET.sitze[i]!==NET.nr)return;
  if(i===2){bi.be=damp(bi.be||0,clamp((bi.v-(bi.vA??bi.v))/dt,-14,14),6,dt);bi.vA=bi.v}
  const max=VERB[i]*gross(v,i),hat0=S.tank[i];sprit.jetzt=damp(sprit.jetzt,tot(v)?0:max*lastVon(i),2.5,dt);
  if(!spritEgal()&&hat0>0){S.tank[i]=Math.max(0,hat0-sprit.jetzt*ZEITR/3600*dt/tankL(i));if(S.tank[i]<=0){toast(strom(v)?'Akku leer!':'Tank leer!',2.4);beep([220,150,90],.14,'sawtooth');hud(true)}else if(hat0>=.15&&S.tank[i]<.15){toast('Tank fast leer, ab zur Tanksäule',2.2);beep([600,450],.07)}}
  // Stehen bleiben neben der Saeule reicht
  const nah=(Math.hypot(v.x-SAEULE.x,v.z-SAEULE.z)<TANKWEIT+v.rad*.4||Math.hypot(v.x-LAGER.x,v.z-LAGER.z-5)<TANKWEIT+v.rad*.4||map===9&&POSTEN.some(p=>Math.abs(v.x-p.x)<p.l&&Math.abs(v.z-p.z)<p.b))&&Math.abs(v.v)<.4&&!v.air&&!spritEgal();
  const tk=!nah&&!spritEgal()&&!v.air&&Math.abs(v.v)<.4?tkwNah(v):null; // hinter dem eigenen Tankwagen gratis tanken, mit T
  if(!tk||S.tank[i]>=1||S.tkwL<=.5)tkwZapf=false;$('bTZ').hidden=!(tk&&S.tank[i]<.99);if(tk&&!tkwHinweis){tkwHinweis=true;toast((isTouch?'Knopf Tanken':'T')+': aus dem Tankwagen tanken',2.6)}if(!tk)tkwHinweis=false;
  if(tk&&tkwZapf&&S.tank[i]<(sprit.an?1:.97)){const l=Math.min(1-S.tank[i],dt*.14,S.tkwL/tankL(i));S.tank[i]+=l;S.tkwL-=l*tankL(i);sprit.an=true;changed=true;crunch=Math.max(crunch,.05)}
  if(nah&&S.tank[i]<(sprit.an?1:.97)){const l=Math.min(1-S.tank[i],dt*.14),c=l*tankL(i)*preis(1000)/1000*(strom(v)?.5:1.8);if(S.cash>=c){S.tank[i]+=l;S.cash-=c;sprit.kosten+=c;sprit.an=true;changed=true;crunch=Math.max(crunch,.05)}else if(!sprit.arm){sprit.arm=true;toast('Keine Kohle für Sprit',2)}}
  if(sprit.an&&(!(nah||tk&&tkwZapf)||S.tank[i]>=1)){sprit.an=false;S.cash=Math.round(S.cash);toast(sprit.kosten?'Getankt: '+eur(sprit.kosten):'Vom Tankwagen getankt, noch '+Math.round(S.tkwL)+' l drin',2.4);beep([520,780],.07);sprit.kosten=0;hud(true)}if(!nah)sprit.arm=false;
  tankZeig(i,v)}
let tankK='';
function tankZeig(i,v){const e=strom(v)?' kW':' l/h',t=spritEgal()?1:S.tank[i],x=Math.round(sprit.jetzt)+e,k=[x,Math.round(t*200),spritEgal(),i,Math.round(t*tankL(i))].join();if(k===tankK)return;tankK=k;
  $('tVal').textContent=(spritEgal()?'∞':Math.ceil(t*tankL(i))+(strom(v)?' kWh':' l'))+' · '+x;$('tBar').style.width=t*100+'%';$('tank').className=t<.15?'knapp':'';$('tName').textContent=strom(v)?'Akku':'Tank';$('bTank').hidden=!leer0(v)}
/* Tankwagen bringt ein Viertel vorbei, damit niemand ganz festhaengt */
function tankwagen(){const i=cur;if(!leer0(V[i]))return;const c=Math.min(S.cash,hart()?500:150);S.cash-=c;S.tank[i]=.25;changed=true;toast('Tankwagen war da'+(c?', '+eur(c)+' weg':''),2.2);beep([300,420,560],.08);hud(true)}
$('bTank').onclick=e=>{tankwagen();e.target.blur()};
/* Tanke: Details wie bei den Maschinen. Lack, Schläuche, Zapfpistolen, Dachlampen, Schilder */
function tankeDetail(s){const gelb=M.y,gr=mat(0x2f5d3a,{roughness:.8}),bet=mat(0x9a968e,{roughness:1}),leuchte=new THREE.MeshStandardMaterial({color:0xfff7e0,emissive:0xffe6ae,emissiveIntensity:.35,roughness:.4});
  // Insel mit Warnstreifen und Pollern
  box(6.6,.2,2.7,bet,s,0,.22,0);for(let i=0;i<13;i++){box(.25,.04,.1,i%2?M.dk:gelb,s,-3.05+i*.5,.34,1.3);box(.25,.04,.1,i%2?M.dk:gelb,s,-3.05+i*.5,.34,-1.3)}
  for(const x of [-3.1,3.1])for(const z of [-1.1,1.1]){cyl(.13,.95,gelb,s,x,.85,z,'y',14);cyl(.135,.12,M.dk,s,x,.95,z,'y',14);cyl(.15,.06,M.dk,s,x,1.35,z,'y',14)}
  for(const x of [-1.1,1.1]){
    // Zapfsäule: dunkler Sockel, Display, Tasten, Schlitze, Zählwerk, Pistole mit Schlauch
    box(1.02,.18,.82,M.dk,s,x,.43,0);box(1.0,.12,.8,M.ch,s,x,2.28,0);box(.8,.3,.04,M.dk,s,x,1.72,.4);box(.62,.14,.045,mat(0x7ef0a0,{roughness:.3,emissive:0x1d7a42,emissiveIntensity:.8}),s,x,1.76,.42);
    for(let i=0;i<3;i++)box(.14,.08,.05,[M.rd,gr,M.bl][i],s,x-.22+i*.22,1.55,.42);for(let i=0;i<5;i++)box(.8,.025,.05,M.dk,s,x,.9+i*.09,.41);
    box(.9,.04,.84,M.wh,s,x,1.45,0);box(.08,1,.84,M.dk,s,x-.5,1.2,0);box(.08,1,.84,M.dk,s,x+.5,1.2,0);cyl(.17,.05,M.ch,s,x,2.36,0,'y',16);
    for(const sd of [-1,1]){const px=x+sd*.55;box(.16,.52,.3,M.dk,s,px+sd*.07,1.05,.15);cyl(.05,.46,M.ch,s,px+sd*.18,1.18,.15,'y',10);cyl(.03,.34,M.ch,s,px+sd*.18,1.5,.15,'x',8).rotation.z=.9*sd;
      schlauch(s,[[px,1.7,.2],[px+sd*.45,1.8,.55],[px+sd*.7,1.1,.55],[px+sd*.4,.65,.45],[px+sd*.2,1.2,.2]],.04)}}
  // Dach: Leuchtfelder, Rippen, Verkleidung, Rinnen, Schutzmanschetten an den Stützen
  for(const x of [-1.8,0,1.8])box(1.2,.05,3.4,leuchte,s,x,5.27,0);for(const x of [-3,-1.5,0,1.5,3])box(.12,.2,4.3,M.st,s,x,5.18,0);box(6.6,.18,.1,M.wh,s,0,5.75,2.25);box(6.6,.1,.1,M.rd,s,0,5.58,2.27);
  for(const x of [-2.2,2.2]){cyl(.17,1.3,gelb,s,x,.7,0,'y',14);cyl(.19,.1,M.dk,s,x,.1,0,'y',14);box(.5,.1,.5,M.dk,s,x,.1,0)}
  cyl(.06,5,M.st,s,3.1,2.7,1.9,'y',10);cyl(.09,.18,M.st,s,3.1,5.35,1.9,'y',10);
  // Feuerlöscher-Kasten, Notaus, Druckluft-Stand, Ölregal, Mülleimer, Preismast
  box(.5,.7,.3,M.rd,s,-2.34,1.55,.2);box(.36,.5,.04,M.wh,s,-2.34,1.55,.37);cyl(.07,.4,M.rd,s,-2.34,1.5,.4,'y',10);cyl(.09,.2,M.rd,s,-2.34,1.8,.2,'x',10).visible=false;
  cyl(.07,.05,M.rd,s,-2.34,1.2,.36,'z',14);
  box(.5,1.05,.4,M.bl,s,3.9,.7,.3);cyl(.13,.05,M.ch,s,3.9,1.1,.52,'z',16);box(.3,.12,.05,M.dk,s,3.9,.8,.52);schlauch(s,[[4.15,1,.3],[4.6,.95,.8],[4.5,.4,1.2],[4.2,.2,1.5]],.025);cyl(.04,.2,M.ch,s,4.2,.2,1.5,'y',8);
  box(1.2,.05,.45,M.st,s,-4.2,.45,1.6);box(1.2,.05,.45,M.st,s,-4.2,.95,1.6);for(const x of [-4.75,-3.65])box(.05,1,.45,M.st,s,x,.5,1.6);for(let i=0;i<5;i++){cyl(.07,.2,[M.rd,gelb,M.bl,M.rd,gelb][i],s,-4.65+i*.22,.58,1.6,'y',10);cyl(.065,.18,[gelb,M.rd,gelb,M.bl,M.rd][i],s,-4.65+i*.22,1.08,1.6,'y',10)}
  cyl(.3,.8,gr,s,4.6,.4,-1.2,'y',14);cyl(.32,.1,M.dk,s,4.6,.85,-1.2,'y',14);cyl(.24,.22,M.dk,s,3.6,.2,-1.7,'y',14);box(.04,.5,.5,M.st,s,3.6,.8,-1.7);
  box(.35,.2,.35,M.dk,s,-5.6,.1,2.4);cyl(.08,6.2,M.st,s,-5.6,3.2,2.4,'y',10);box(1.3,2.3,.2,M.wh,s,-5.6,5.4,2.4);box(1.3,.5,.22,M.rd,s,-5.6,6.3,2.4);box(1.1,.34,.23,M.dk,s,-5.6,5.6,2.4);box(1.1,.34,.23,M.dk,s,-5.6,5,2.4);
  for(const [y,c] of [[5.6,0xff4a3a],[5,0x7ef0a0]])box(.9,.14,.24,mat(c,{emissive:c,emissiveIntensity:.7,roughness:.3}),s,-5.6,y,2.4);
  // Ölwanne vorn und Fahrbahnmarkierung
  box(2.6,.02,.7,M.dk,s,0,.02,3.4);for(let i=0;i<6;i++)box(.3,.03,.1,i%2?M.wh:M.dk,s,-1.4+i*.55,.03,2.9);
}
{const s=new THREE.Group();s.position.set(SAEULE.x,0,SAEULE.z);scene.add(s);box(5,.24,2,M.st,s,0,.1,0);for(const x of [-1.1,1.1]){box(.95,2,.75,M.rd,s,x,1.2,0);box(.98,.5,.78,M.wh,s,x,2.1,0);box(.6,.3,.82,M.gl,s,x,2.1,0);cyl(.04,1.1,M.dk,s,x+.55,1.1,.2,'y');box(.12,.3,.12,M.dk,s,x+.55,1.7,.2)}
 for(const x of [-2.2,2.2])box(.22,5.4,.22,M.st,s,x,2.7,0);box(6.4,.4,4.4,M.wh,s,0,5.5,0);box(6.5,.16,4.5,M.rd,s,0,5.35,0);cyl(1.1,4.2,M.wh,s,0,1.35,-4.2,'x',20);for(const x of [-1.4,1.4])box(.3,.6,1.8,M.dk,s,x,.3,-4.2);s.add(sign('Tanke',0,6.4,2.2,1.2));tankeDetail(s);shade(s);kanten(s);fest(s)}
