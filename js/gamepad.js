/* ---------- Controller und Joysticks ----------
   Standard-Controller (Xbox, PlayStation) und zwei einzelne Joysticks nebeneinander. Im Bagger liegt die Belegung wie im echten (ISO):
   links schwenken und Stiel, rechts Ausleger und Löffel. `pad.an` geht mit der ersten Bewegung an und mit einem Mausklick wieder aus */
let padAlt=[],padJoy=false,ruettT=0,ruettL=0;
/* Der Controller rüttelt, solange sich Löffel oder Schaufel füllen */
function ruetteln(dt){const l=V[cur].load||0,d=(l-ruettL)/Math.max(dt,.001);ruettL=l;if((ruettT-=dt)>0||d<.05||paused)return;ruettT=.12;
  for(const g of navigator.getGamepads?.()||[])if(g&&g.connected&&g.mapping==='standard'&&g.vibrationActuator?.playEffect)g.vibrationActuator.playEffect('dual-rumble',{duration:150,strongMagnitude:clamp(.15+d*.3,0,.7),weakMagnitude:.25}).catch(()=>{})}
const tot2=(v,t=.14)=>{v=Number.isFinite(v)?v:0;const a=Math.abs(v);return a<t?0:Math.sign(v)*(a-t)/(1-t)};
function padAchsen(){const l=[...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected),s=l.find(g=>g.mapping==='standard');
  if(s)return{lx:tot2(s.axes[0]),ly:tot2(s.axes[1]),rx:tot2(s.axes[2]),ry:tot2(s.axes[3]),b:s.buttons.map(q=>q.value||+q.pressed)};
  const j=l.filter(g=>g.axes.length>=2);if(!j.length)return null;const a=j[0],c=j[1],b=new Array(16).fill(0),d=(g,i)=>+!!(g&&g.buttons[i]&&g.buttons[i].pressed);
  if(c){b[4]=d(a,0);b[5]=d(a,1);b[0]=d(c,0);b[1]=d(c,1);b[2]=d(c,2);b[3]=d(c,3);b[8]=d(a,2);b[9]=d(a,3)}else for(let i=0;i<10;i++)b[i]=d(a,i);
  return{lx:tot2(a.axes[0]),ly:tot2(a.axes[1]),rx:c?tot2(c.axes[0]):0,ry:c?tot2(c.axes[1]):0,b,roh:true}}
function padLesen(dt){const p=padAchsen();pad.sl=pad.st=pad.au=pad.lo=pad.kipp=0;
  if(!p){if(pad.an)padAus();padAlt=[];return}
  const neu=i=>p.b[i]>.5&&!(padAlt[i]>.5),los=i=>p.b[i]<=.5&&padAlt[i]>.5,gedrueckt=p.b.some((v,i)=>v>.5&&!(padAlt[i]>.5));
  if(!pad.an&&playing&&(gedrueckt||Math.max(Math.abs(p.lx),Math.abs(p.ly),Math.abs(p.rx),Math.abs(p.ry))>.35)){pad.an=true;toast(p.roh?'Joystick erkannt':'Controller erkannt')}
  if(pad.an&&playing){ruetteln(dt);
    if(neu(9))panel($('menu').hidden?'menu':null);
    if(!paused&&imBattle()){padJoy=true;btPad(p,neu)}else if(!paused){if(neu(8)&&!flott())umsteigen();else if(neu(8)){const n=V.length;for(let i=1;i<n;i++){const z=(cur+i)%n;if(!NET.an||NET.sitze[z]==null){wechsel(z);break}}}
      if(neu(3))kabineUm();if(neu(12))licht();if(neu(13))winde();const bg=cur===0&&!fuss.an,gas=(p.b[7]||0)-(p.b[6]||0);padJoy=true;
      if(bg){pad.sl=-p.lx;pad.st=-p.ly;pad.au=p.ry;pad.lo=p.rx;pad.kipp=(p.b[4]||0)-(p.b[5]||0);joy.y=clamp(gas,-1,1);joy.x=(p.b[15]||0)-(p.b[14]||0);if(neu(2))loeffelTaste();if(neu(0))sollTaste();
        if(!cab&&!orb.drag&&orb.hold<0)orb.yaw+=wrap(ex.yaw+ex.slew-orb.yaw)*(1-Math.exp(-1.6*dt))}
      else{joy.x=p.lx;joy.y=clamp(gas+(cur===2&&!fuss.an?0:-p.ly),-1,1);if(p.rx||p.ry){orb.yaw-=p.rx*2.2*dt;orb.pitch=clamp(orb.pitch+p.ry*1.4*dt,.12,1.35);orb.hold=2}
        if(neu(0)){ptr.down=ptr.fresh=true}if(los(0))ptr.down=false;if(neu(1))ptr.alt=true;if(los(1))ptr.alt=false;if(neu(2)){if(cur===2)gate();else handbremse()}}}
    else if(padJoy)joy.x=joy.y=0}
  padAlt=p.b.slice()}
function padAus(){if(imBattle()){BAT.stick=null;BAT.feuer=false;BAT.auto=isTouch}pad.an=false;pad.sl=pad.st=pad.au=pad.lo=pad.kipp=0;if(padJoy){joy.x=joy.y=0;padJoy=false}}
cv.addEventListener('pointerdown',()=>{if(pad.an)padAus()});
