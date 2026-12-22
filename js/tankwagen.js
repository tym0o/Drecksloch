/* ---------- Tankwagen zum Selberfahren ----------
   Eine Sondermaschine (SM, siehe kran.js). Gekauft wird er an der Tanke (Ring hinter der Zapfsäule), S.tkw ist 1, wenn er einem gehört.
   An der Zapfsäule füllt man ihn gegen Kohle (S.tkwL Liter, gilt in allen Welten). Parkt man ihn irgendwo und fährt mit einer Maschine hinten ran, tankt sie gratis aus ihm (siehe tanken() in sprit.js).
   Wie alle Sondermaschinen gibt es ihn nur beim Gastgeber */
const TKW_CAP=3000,TKW_PREIS=9000,TKW_RATE=150; // Liter, Kaufpreis, Liter je Sekunde beim Füllen
const tkwG=new THREE.Group(),tkw={id:'tkw',name:'Tankwagen',root:tkwG,stoss:[4.4,5,1.45,16],weit:14,auge:2.3,wh:[],rad:5};
{const t=tkwG,rot=mat(0xc23b22,{roughness:.38,lack:true}),weiss=mat(0xe9edf0,{roughness:.35,lack:true,metalness:.15}),gl=M.gl,dk=M.dk,ch=M.ch,st=M.st,lampe=mat(0xfff3c4,{roughness:.3,emissive:0xffe9a0,emissiveIntensity:.5}),rueck=mat(0xc2201a,{roughness:.4,emissive:0x601010,emissiveIntensity:.5}),or=mat(0xff9a1a,{roughness:.4,emissive:0x8a4a00,emissiveIntensity:.4});
 // Fahrgestell, Kotflügel, Räder (vorn eine Achse, hinten zwei)
 box(9.2,.4,1.5,dk,t,.3,1.05,0);box(5.8,.14,2.5,st,t,-1.2,1.3,0);
 for(const z of [-1,1])for(const x of [3.3,-1.6,-3.0]){tkw.wh.push(smRad(t,x,.72,z*.95,.5,weiss));ext([[-.86,0],[-.72,.36],[.72,.36],[.86,0],[.76,0],[.64,.26],[-.64,.26],[-.76,0]],.6,dk,t,x,1.15,z*1,.015)}
 for(const z of [-1.2,1.2]){box(.7,.46,.16,dk,t,-2.3,.62,z*1.0);box(1.1,.5,.34,dk,t,.2,1.05,z*.9)}
 // Fahrerhaus: rot, große Scheiben, Spiegel, Grill, Scheinwerfer, Warnlicht
 ext([[0,0],[1.7,0],[1.9,.3],[1.85,1.0],[1.35,1.9],[0,1.95]],2.5,rot,t,2.8,1.25,0,.08);
 ext([[1.7333,1.12],[1.8933,1.12],[1.4933,1.84],[1.3333,1.84]],2.2,gl,t,2.8,1.25,0,.02);for(const z of [-.55,.55]){const w=box(.03,.7,.04,dk,t,4.6,2.55,z);w.rotation.z=.5}box(.06,.1,2.3,dk,t,4.2,3.14,0);ext([[.3,1.05],[1.4,1.05],[1.1,1.8],[.3,1.8]],2.54,gl,t,2.8,1.25,0,.02);
 box(.1,.5,1.9,dk,t,4.72,1.7,0);for(let i=0;i<6;i++)box(.04,.4,.05,ch,t,4.78,1.7,-.7+i*.28);box(.3,.4,2.6,dk,t,4.72,1.25,0);box(.04,.16,.5,M.wh,t,4.9,1.2,0);
 for(const z of [-1,1]){box(.1,.28,.4,lampe,t,4.78,1.95,z*.95);box(.06,.14,.2,or,t,4.76,1.95,z*1.2);box(.07,.5,.25,dk,t,4.3,2.7,z*1.55);box(.03,.44,.2,mat(0xaec4cf,{roughness:.05,metalness:.9}),t,4.34,2.7,z*1.55);box(1.0,.1,.3,dk,t,3.5,1.1,z*1.33);box(.22,.06,.1,ch,t,3.1,2.2,z*1.3)}
 for(let i=0;i<3;i++)box(.18,.14,.22,or,t,3.8,3.28,-.4+i*.4);
 // Tank: weißer Zylinder mit roten Warnringen, Mannloch, Geländer, Leiter, Aufschrift
 cyl(1.22,6.1,weiss,t,-1.2,2.55,0,'x',32);for(const s of [-1,1])cyl(1.18,.18,st,t,-1.2+s*3.1,2.55,0,'x',32);
 for(const x of [-3.5,-1.2,1.1])cyl(1.245,.22,rot,t,x,2.55,0,'x',32);for(const x of [-2.2,-.2])cyl(.32,.3,st,t,x,3.85,0,'y',16);box(.3,.08,.3,dk,t,-.2,4.02,0);
 for(const z of [-.55,.55])cyl(.025,5.2,ch,t,-1.2,4.0,z,'x',6);for(const x of [-3.7,-1.2,1.3])for(const z of [-.55,.55])cyl(.025,.5,ch,t,x,3.8,z,'y',6);
 schrift(t,'TANKWAGEN',2.0,.4,-2.35,2.62,1.205,0,'#1f1a15');schrift(t,'TANKWAGEN',2.0,.4,-2.35,2.62,-1.205,Math.PI,'#1f1a15');schrift(t,'DIESEL',1.4,.32,-.05,2.55,1.205,0,'#c23b22');schrift(t,'DIESEL',1.4,.32,-.05,2.55,-1.205,Math.PI,'#c23b22');
 for(const z of [-1,1])for(let i=0;i<4;i++)box(.04,.3,.16,i%2?M.wh:M.rd,t,-4.2,1.3,z*(.35+i*.3));
 // Heck: Schlauchtrommel mit Zapfpistole, Rücklichter, Kennzeichen, Armatur
 box(.5,1.1,1.8,dk,t,-4.45,1.9,0);cyl(.5,.5,ch,t,-4.7,2.0,0,'z',20);cyl(.38,.52,dk,t,-4.7,2.0,0,'z',16);cyl(.1,.6,rot,t,-4.7,2.0,0,'z',10);
 limb3(t,[-4.95,1.4,.2],[-5.05,1.1,.45],.04);box(.12,.3,.12,dk,t,-5.08,1.0,.46);box(.3,.2,.1,M.wh,t,-4.7,1.1,-.5);
 for(const z of [-1,1]){box(.1,.3,.22,rueck,t,-4.78,1.35,z*1.15);box(.06,.12,.22,or,t,-4.78,1.6,z*1.15)}
 shade(t);kanten(t);schilderRaus(t);buendeln(t)}
Object.assign(tkw,{hint:()=>(isTouch?'Joystick fährt':'W A S D fahren')+'. Zur Zapfsäule: Stehenbleiben füllt ihn ('+Math.round(S.tkwL)+' von '+TKW_CAP+' l). Hinten ran, stehen bleiben, T: Maschinen tanken gratis',takt(dt,ich2){const k=tkw,[t,s]=ich2?smTasten():[0,0];smFahr(k,t,s,dt,11,.62);smStellen(k,dt,4.5,1.3);
  for(const w of k.wh){w.rotation.z-=k.v*dt/w.r0;if(w.position.x>2)w.rotation.y=k.lenk}
  if(ich2){const a=Math.abs(k.v)/11;crunch=Math.max(crunch,.06+Math.min(.16,a*.2));if(Math.random()<dt*3){lv.set(-4.9,.8,.9).applyMatrix4(tkwG.matrixWorld);puff(lv.x,lv.y,lv.z,.3,0x77716a,1)}}
  // An der Zapfsäule füllen, bezahlt wird sofort
  const nah=Math.hypot(k.x-SAEULE.x,k.z-SAEULE.z)<12&&Math.abs(k.v)<.4&&!spritEgal();
  if(nah&&S.tkwL<TKW_CAP-.5){const l=Math.min(TKW_CAP-S.tkwL,dt*TKW_RATE),c=l*preis(1000)/1000*1.8;if(frei()||S.cash>=c){S.tkwL+=l;if(!frei()){S.cash-=c;tkwK+=c}tkwAn=true;changed=true;crunch=Math.max(crunch,.05)}else if(!tkwArm){tkwArm=true;toast('Keine Kohle für Sprit',2)}}
  if(tkwAn&&(!nah||S.tkwL>=TKW_CAP-.5)){tkwAn=false;S.cash=Math.round(S.cash);toast('Tankwagen gefüllt, '+Math.round(S.tkwL)+' l'+(tkwK?' für '+eur(tkwK):''),2.4);beep([520,780],.07);tkwK=0;hud(true)}if(!nah)tkwArm=false}});
let tkwAn=false,tkwK=0,tkwArm=false;
smNeu(tkw);
/* Steht eine Maschine hinterm Tankwagen? Dann tankt sie aus ihm (sprit.js) */
function tkwNah(v){const k=tkw;if(!k.da||!(S.tkwL>.5)||smIch===k&&false)return null;const [fx,fz]=fwd(k.yaw),x=k.x-fx*(k.stoss[0]+2.6),z=k.z-fz*(k.stoss[0]+2.6);return Math.hypot(v.x-x,v.z-z)<5.8+v.rad*.5?k:null}
let tkwZapf=false,tkwHinweis=false;
function tkwTaste(){if(!playing||paused||fuss.an)return false;const v=V[cur];if(!tkwNah(v)||Math.abs(v.v)>=.4||spritEgal())return false;if(S.tank[cur]>=.99){toast('Der Tank ist schon voll');return true}tkwZapf=!tkwZapf;toast(tkwZapf?'Tankt aus dem Tankwagen …':'Tanken gestoppt',1.6);return true}
$('bTZ').onclick=e=>{tkwTaste();e.target.blur()};
/* Kaufen an der Tanke, danach herholen */
const tkwKauf=()=>{if(NET.gast)return toast('Das macht der Gastgeber');if(!S.tkw&&!frei()){const c=preis(TKW_PREIS);if(S.cash<c)return toast('Dir fehlen '+eur(Math.ceil(c-S.cash)),2.4);S.cash-=c}if(!S.tkw){S.tkw=1;changed=true;beep([440,550,660,880]);toast('Gekauft. Der Tankwagen kommt gleich',2.6);hud(true)}smHolen(tkw)};
hubNeu({n:'Tankwagen',get k(){return S.tkw?'Tankwagen holen':'Tankwagen kaufen, '+(frei()?'gratis':eur(preis(TKW_PREIS)))},x:SAEULE.x,z:SAEULE.z-8.2,r:2.2,klein:1,tu:tkwKauf});
$('bTKW').onclick=e=>{if(!S.tkw&&!frei())toast('Kauf ihn erst an der Tanke ('+eur(preis(TKW_PREIS))+')',3);else tkwKauf();e.target.blur()};
