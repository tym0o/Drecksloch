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
  const nah=(Math.hypot(v.x-SAEULE.x,v.z-SAEULE.z)<TANKWEIT+v.rad*.4||GROSS&&Math.hypot(v.x-LAGER.x,v.z-LAGER.z-5)<TANKWEIT+v.rad*.4)&&Math.abs(v.v)<.4&&!v.air&&!spritEgal();
  if(nah&&S.tank[i]<(sprit.an?1:.97)){const l=Math.min(1-S.tank[i],dt*.14),c=l*tankL(i)*preis(1000)/1000*(strom(v)?.5:1.8);if(S.cash>=c){S.tank[i]+=l;S.cash-=c;sprit.kosten+=c;sprit.an=true;changed=true;crunch=Math.max(crunch,.05)}else if(!sprit.arm){sprit.arm=true;toast('Keine Kohle für Sprit',2)}}
  if(sprit.an&&(!nah||S.tank[i]>=1)){sprit.an=false;S.cash=Math.round(S.cash);toast('Getankt: '+eur(sprit.kosten),2);beep([520,780],.07);sprit.kosten=0;hud(true)}if(!nah)sprit.arm=false;
  tankZeig(i,v)}
let tankK='';
function tankZeig(i,v){const e=strom(v)?' kW':' l/h',t=spritEgal()?1:S.tank[i],x=Math.round(sprit.jetzt)+e,k=[x,Math.round(t*200),spritEgal(),i,Math.round(t*tankL(i))].join();if(k===tankK)return;tankK=k;
  $('tVal').textContent=(spritEgal()?'∞':Math.ceil(t*tankL(i))+(strom(v)?' kWh':' l'))+' · '+x;$('tBar').style.width=t*100+'%';$('tank').className=t<.15?'knapp':'';$('tName').textContent=strom(v)?'Akku':'Tank';$('bTank').hidden=!leer0(v)}
/* Tankwagen bringt ein Viertel vorbei, damit niemand ganz festhaengt */
function tankwagen(){const i=cur;if(!leer0(V[i]))return;const c=Math.min(S.cash,hart()?500:150);S.cash-=c;S.tank[i]=.25;changed=true;toast('Tankwagen war da'+(c?', '+eur(c)+' weg':''),2.2);beep([300,420,560],.08);hud(true)}
$('bTank').onclick=e=>{tankwagen();e.target.blur()};
{const s=new THREE.Group();s.position.set(SAEULE.x,0,SAEULE.z);scene.add(s);box(5,.24,2,M.st,s,0,.1,0);for(const x of [-1.1,1.1]){box(.95,2,.75,M.rd,s,x,1.2,0);box(.98,.5,.78,M.wh,s,x,2.1,0);box(.6,.3,.82,M.gl,s,x,2.1,0);cyl(.04,1.1,M.dk,s,x+.55,1.1,.2,'y');box(.12,.3,.12,M.dk,s,x+.55,1.7,.2)}
 for(const x of [-2.2,2.2])box(.22,5.4,.22,M.st,s,x,2.7,0);box(6.4,.4,4.4,M.wh,s,0,5.5,0);box(6.5,.16,4.5,M.rd,s,0,5.35,0);cyl(1.1,4.2,M.wh,s,0,1.35,-4.2,'x',20);for(const x of [-1.4,1.4])box(.3,.6,1.8,M.dk,s,x,.3,-4.2);s.add(sign('Tanke',0,6.4,2.2,1.2));shade(s);fest(s)}
