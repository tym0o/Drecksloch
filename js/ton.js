/* ---------- Ton ---------- */
let AC=null,snd=true,eng,engG,noiG,noiF,hyd,hydG,master;
function audio(){if(AC)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();master=AC.createGain();master.gain.value=.5;master.connect(AC.destination);
  eng=AC.createOscillator();eng.type='sawtooth';const e2=AC.createOscillator();e2.type='square';const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;engG=AC.createGain();engG.gain.value=0;eng.connect(lp);e2.connect(lp);lp.connect(engG);engG.connect(master);eng.start();e2.start();eng.e2=e2;eng.lp=lp;
  const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.86+(Math.random()*2-1)*.3;d[i]=l*(Math.random()<.004?3:1)}const n=AC.createBufferSource();n.buffer=b;n.loop=true;noiF=AC.createBiquadFilter();noiF.type='bandpass';noiF.frequency.value=500;noiF.Q.value=.6;noiG=AC.createGain();noiG.gain.value=0;n.connect(noiF);noiF.connect(noiG);noiG.connect(master);n.start();
  hyd=AC.createOscillator();hyd.type='triangle';hydG=AC.createGain();hydG.gain.value=0;hyd.connect(hydG);hydG.connect(master);hyd.start()}
function beep(fs,t=.09,ty='triangle',v=.22){if(!AC||!snd)return;fs.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+i*t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+t*2.2);o.connect(g);g.connect(master);o.start(s);o.stop(s+t*2.3)})}
let crunch=0,hydV=0;
function mix(){if(!AC)return;const t=AC.currentTime,v=cur===2?Math.abs(bi.v)/17:Math.abs(V[cur].v)/3.6,f=cur===2?55+v*125+(bi.air?35:0):34+v*16+hydV*9+crunch*-4,m=V[cur].m,on=snd&&playing;
  eng.frequency.setTargetAtTime(f*m.ton,t,.08);eng.e2.frequency.setTargetAtTime(f*m.ton*.502,t,.08);eng.lp.frequency.setTargetAtTime(cur===2?500+v*900:230+v*130+hydV*120,t,.1);engG.gain.setTargetAtTime(on&&!tot(V[cur])?(cur===2?.11:.2)*m.laut:0,t,.1);
  noiG.gain.setTargetAtTime(on?Math.min(.9,crunch):0,t,.04);hyd.frequency.setTargetAtTime(260+hydV*190,t,.06);hydG.gain.setTargetAtTime(on&&cur===0?hydV*.022:0,t,.06)}
