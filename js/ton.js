/* ---------- Ton ----------
   Alles wird beim ersten Antippen im Browser berechnet, es gibt keine Tondateien. Wege: welt (Maschinen, Erde, Umgebung, in der Kabine gedämpft) und Pieptöne
   gehen über master in einen Kompressor. Dauertöne stellt mix() jedes Bild nach, einmalige Geräusche laufen über rausch() und klang() */
let AC=null,snd=true,master,welt,halle,tn=null,stimmen=0;
let hoer=()=>AC&&snd&&AC.state==='running'; // sonst stauen sich Geräusche, bis der Browser den Ton freigibt
function audio(){if(AC)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();tonBau();
  const weiter=()=>{if(AC.state!=='running'&&!document.hidden)AC.resume().catch(()=>{})};for(const e of ['pointerup','keydown'])addEventListener(e,weiter);document.addEventListener('visibilitychange',()=>{if(document.hidden)AC.suspend().catch(()=>{});else weiter()})}
/* Schleife aus einzelnen Zündungen. Der Nachhall läuft über das Ende in den Anfang, deshalb knackst nichts */
function zuendung(n,hz,f){const r=AC.sampleRate,L=Math.round(r/hz),b=AC.createBuffer(1,L*n,r),d=b.getChannelData(0);for(let i=0;i<n;i++){const a=.82+Math.random()*.36,o=i*L+Math.round((Math.random()-.5)*L*.05);let q=0;for(let k=0;k<L*3;k++){q+=((Math.random()*2-1)-q)*.5;d[(o+k+L*n)%(L*n)]+=a*f(k/r,q)}}
  let m=0;for(const x of d)m=Math.max(m,Math.abs(x));for(let i=0;i<d.length;i++)d[i]/=m;return b}
function tonBau(){const c=AC,r=c.sampleRate,gain=(v,z)=>{const g=c.createGain();g.gain.value=v;g.connect(z);return g},filt=(t,f,q,z)=>{const g=c.createBiquadFilter();g.type=t;g.frequency.value=f;g.Q.value=q;g.connect(z);return g},
    lauf=(b,z)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.connect(z);s.start();return s},osz=(t,z)=>{const o=c.createOscillator();o.type=t;o.connect(z);o.start();return o};
  const k=c.createDynamicsCompressor();k.threshold.value=-16;k.ratio.value=5;k.attack.value=.004;k.release.value=.18;k.connect(gain(.85,c.destination));master=gain(.6,k);const dumpf=filt('lowpass',18000,.3,master);welt=gain(1,dumpf);
  // kurzes Echo wie draußen zwischen Bäumen
  const ib=c.createBuffer(1,r*1.5|0,r),id=ib.getChannelData(0);let l=0;for(let i=0;i<id.length;i++){l+=((Math.random()*2-1)-l)*.28;id[i]=l*Math.exp(-i/r*3.6)*(i<r*.045?0:1)}const co=c.createConvolver();co.buffer=ib;co.connect(dumpf);halle=gain(.55,co);
  const nb=c.createBuffer(1,r*2,r),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  // Erde: dumpfes Schaben mit vielen kleinen Steinchen darin
  const eb=c.createBuffer(1,r*3,r),ed=eb.getChannelData(0);l=0;for(let i=0;i<ed.length;i++){l=l*.9+(Math.random()*2-1)*.2;ed[i]=l*.8}for(let j=0;j<420;j++){const o=Math.random()*ed.length|0,f=700+Math.random()*2600,a=Math.random()**2*.8,z=90+Math.random()*260;for(let i=0;i<r*.03;i++)ed[(o+i)%ed.length]+=a*Math.sin(i/r*6.283*f)*Math.exp(-i/r*z)}
  const dies=zuendung(12,24,(t,q)=>Math.sin(440*t)*Math.exp(-t*30)+.5*Math.sin(905*t)*Math.exp(-t*48)+.22*Math.sin(2350*t)*Math.exp(-t*120)+q*.6*Math.exp(-t*140)),
    bike=zuendung(8,30,(t,q)=>Math.tanh(3*Math.sin(760*t)*Math.exp(-t*46))+.5*Math.sin(2100*t)*Math.exp(-t*85)+q*.5*Math.exp(-t*100));
  tn={t:c.currentTime,nb,dumpf,dr:.3,last:0,hv:0,l:0,ll:0,cur:-1,weg:0,an:true,piep:0,vogel:2,quietsch:0};
  tn.mG=gain(0,welt);tn.mF=filt('lowpass',600,.7,tn.mG);tn.bG=gain(0,welt);tn.bF=filt('lowpass',1500,1,tn.bG);tn.dies=lauf(dies,tn.mF);tn.bike=lauf(bike,tn.bF);
  tn.eG=gain(0,welt);tn.e1=osz('triangle',tn.eG);tn.e2=osz('sine',tn.eG);tn.tG=gain(0,welt);tn.tu=osz('sine',tn.tG);
  tn.kG=gain(0,welt);tn.kF=filt('lowpass',1800,.5,tn.kG);lauf(eb,tn.kF);
  tn.hG=gain(0,welt);tn.hF=filt('bandpass',1400,3,tn.hG);lauf(nb,tn.hF);tn.pG=gain(0,welt);tn.pu=osz('triangle',tn.pG);
  tn.wG=gain(0,welt);tn.wF=filt('bandpass',320,.6,tn.wG);lauf(nb,tn.wF).playbackRate.value=.7;tn.gG=gain(0,welt);tn.gF=filt('lowpass',75,.7,tn.gG);lauf(nb,tn.gF).playbackRate.value=.5}

/* ---- Einmalige Geräusche ---- */
const nah=(x,z,w=50)=>clamp(1.15-Math.hypot(x-V[cur].x,z-V[cur].z)/w,0,1)**1.5;
function stimme(q,g,s,t,echo){stimmen++;q.onended=()=>{stimmen--;g.disconnect()};g.connect(welt);if(echo)g.connect(halle);q.stop(s+t)}
function huell(g,s,t,v,an=.003){g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+an);g.gain.exponentialRampToValueAtTime(.0001,s+Math.max(t,an+.01))}
function rausch(f,f2,t,v,{q=.8,typ='bandpass',verz=0,echo=false,an}={}){if(!hoer()||stimmen>26||v<.004)return;const s=AC.currentTime+verz,n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=tn.nb;n.loop=true;b.type=typ;b.Q.value=q;b.frequency.setValueAtTime(f,s);b.frequency.exponentialRampToValueAtTime(f2,s+t);huell(g,s,t,v,an);n.connect(b);b.connect(g);n.start(s,Math.random()*1.9);stimme(n,g,s,t+.02,echo)}
function klang(f,f2,t,v,{typ='sine',verz=0,echo=false,an}={}){if(!hoer()||stimmen>26||v<.004)return;const s=AC.currentTime+verz,o=AC.createOscillator(),g=AC.createGain();o.type=typ;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(f2,s+t);huell(g,s,t,v,an);o.connect(g);o.start(s);stimme(o,g,s,t+.02,echo)}
function beep(fs,t=.09,ty='triangle',v=.22){if(!AC||!snd)return;fs.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+i*t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+t*2.2);o.connect(g);g.connect(master);o.start(s);o.stop(s+t*2.3)})}
/* Stein auf Boden (st 0 bis 1) oder auf Blech */
let klackT=0;
function klack(st,x,z,blech){const v=nah(x,z)*(.25+st*.75);if(!hoer()||v<.02||AC.currentTime<klackT)return;klackT=AC.currentTime+.035;const f=(blech?520:950)*(1.25-st*.5)*(.85+Math.random()*.3);
  klang(150-st*60,55,.13+st*.1,v*.55);klang(f,f*.9,blech?.22:.05,v*.16);klang(f*2.37,f*2.2,blech?.16:.035,v*.1);rausch(2400,700,.06+st*.05,v*.35)}
/* Dynamit: Knack, Druck von unten, langes Grollen, dann prasselt es. Weit weg kommt es später und dumpfer */
function knall(d){const v=clamp(1.2-d/95,.15,1),z=Math.min(.35,d/340),n=1-clamp(d/70,0,.85);rausch(5200,900,.09,.9*v*n,{typ:'lowpass',verz:z,echo:true});klang(105,24,.9,1.1*v,{verz:z});rausch(900,50,4.5,1.6*v,{typ:'lowpass',verz:z,echo:true,q:.5});rausch(190,55,6,1.6*v,{typ:'lowpass',verz:z+.12,q:.5,an:.15});
  for(let i=0;i<9;i++)rausch(1500+Math.random()*2200,500,.05+Math.random()*.05,.16*v*n,{verz:z+.7+Math.random()*1.5})}
/* Klick im Menü */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))klang(1500,900,.03,.07)});

/* ---- Dauertöne ---- */
let crunch=0,hydV=0;
function vogel(){const w=(Math.random()-.5)*.4+1,v=.018+Math.random()*.022,a=Math.random();if(a<.45)for(let i=0;i<4+Math.random()*4;i++)klang(3600*w,2700*w,.07,v,{verz:i*.11,echo:true,an:.015});else if(a<.8)for(let i=0;i<3;i++)klang((2300+i*420)*w,(2700+i*300)*w,.13,v,{verz:i*.17,echo:true,an:.03});else{klang(820*w,790*w,.2,v*1.3,{echo:true,an:.05});klang(650*w,630*w,.32,v*1.3,{verz:.27,echo:true,an:.05})}}
function mix(){if(!AC||!tn)return;const t=AC.currentTime,dt=clamp(t-tn.t,0,.1),set=(p,v,z=.08)=>p.setTargetAtTime(v,t,z);if(dt<=0)return;tn.t=t;
  const v=V[cur],m=v.m,on=snd&&playing&&!paused,laeuft=on&&!tot(v)&&!fuss.an,el=m.ton>=2,bk2=cur===2,sp=Math.abs(v.v),hy=clamp(hydV,0,1.2);if(tn.cur!==cur){tn.cur=cur;tn.ll=v.load||0;tn.an=laeuft;tn.weg=0}
  // Anlassen: erst dreht der Anlasser, dann springt er an
  if(laeuft&&!tn.an&&!el){for(let i=0;i<4;i++){klang(95,130,.09,.16,{typ:'sawtooth',verz:i*.11});rausch(700,900,.08,.12,{verz:i*.11})}tn.start=t+.42;tn.dr=.1}if(on)tn.an=laeuft;const da=laeuft&&t>(tn.start||0);
  // Last: Gas, Hydraulik und Widerstand ziehen die Drehzahl hoch oder drücken sie
  const gas=Math.abs(joy.y)||Math.abs((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)),last=clamp((v.v||gas?gas*.55:0)+hy*.5+crunch*.35,0,1);tn.last=damp(tn.last,last,5,dt);
  let ziel;if(bk2){const g=clamp(sp/19,0,1)*5,n=Math.min(4,Math.floor(g));ziel=.45+(g-n)*(.75-n*.07)+n*.17+gas*.12+(bi.air&&gas?.5:0)}else ziel=.62+clamp(sp/3.6,0,1.3)*.42+tn.last*.34-crunch*.08;tn.dr=damp(tn.dr,da?ziel:.15,da?(bk2?9:3.2):2,dt);
  const leis=fuss.an?.35:1,M=m.laut*leis,auf=da||tn.dr>.3&&on&&!el;
  set(tn.dies.playbackRate,tn.dr*1.75*m.ton);set(tn.mF.frequency,330+tn.last*900+tn.dr*260);set(tn.mG.gain,!bk2&&!el&&auf?(.32+tn.last*.22)*M*(da?1:tn.dr):0,.06);
  set(tn.bike.playbackRate,tn.dr*1.9*m.ton);set(tn.bF.frequency,700+tn.dr*1500+gas*900);set(tn.bG.gain,bk2&&!el&&auf?(.2+gas*.1)*M:0,.05);
  set(tn.e1.frequency,90+tn.dr*210);set(tn.e2.frequency,(90+tn.dr*210)*6.02);set(tn.eG.gain,el&&da?(.015+tn.last*.05+clamp(sp/5,0,1)*.03)*M:0);
  set(tn.tu.frequency,2100+tn.dr*2300,.25);set(tn.tG.gain,!bk2&&!el&&da?Math.max(0,tn.last-.35)*.014*M:0,.3);
  // Pumpe singt, Öl rauscht. Beim Loslassen zischt das Ventil
  const hg=on&&!bk2&&!el?hy:on?hy*.6:0;set(tn.pu.frequency,230+hy*190+tn.dr*60,.05);set(tn.pG.gain,hg*.028,.05);set(tn.hF.frequency,1000+hy*1300);set(tn.hG.gain,hg*.05,.05);if(on&&tn.hv>.45&&hy<.15&&t>(tn.pf||0)){tn.pf=t+.8;rausch(3800,1800,.16,.06,{an:.01})}tn.hv=damp(tn.hv,hy,9,dt);
  // Erde: Graben, Schieben, Schütten. Was im Löffel mehr oder weniger wird, hört man
  const l=v.load||0,dl=dt>0?(l-tn.ll)/dt:0;tn.ll=l;tn.l=damp(tn.l,clamp(Math.abs(dl)*.16,0,.7),dl?12:6,dt);const er=Math.min(1,Math.max(crunch,tn.l));set(tn.kG.gain,on?er*1.1:0,.04);set(tn.kF.frequency,dl<-.2?1100:1500+er*2600);
  if(dl<-1&&on&&t>(tn.pl||0)){tn.pl=t+.16;klang(95,45,.16,.22);rausch(500,160,.18,.2,{typ:'lowpass'})}
  // Ketten klappern, Rückwärtsgang piept
  if(on&&!bk2&&!fuss.an){tn.weg+=(sp+Math.abs(v.w||0)*1.2)*dt;if(cur<2&&tn.weg>.42*v.g){tn.weg=0;const q=.05+clamp(sp/4,0,1)*.05,f=820+Math.random()*260;klang(f,f*.8,.06,q*.6);klang(f*2.7,f*2.3,.035,q*.35);rausch(1900,900,.045,q);if(Math.random()<.05)klang(1250,1480,.22,.016,{typ:'triangle',an:.06})}
    if(v.v<-.35&&gas){tn.piep-=dt;if(tn.piep<=0){tn.piep=.95;klang(1180,1180,.36,.035,{typ:'square',an:.01})}}else tn.piep=Math.min(tn.piep,.15)}
  // Brecher knirscht in der Nähe
  if(on&&BR.lauf>0&&steine.some(s=>s.st===DRIN)&&Math.random()<dt*16){const q=nah(W.brPos[0],W.brPos[1]);rausch(900+Math.random()*1800,350,.07+Math.random()*.08,q*.3);if(Math.random()<.35)klang(130,60,.12,q*.28)}
  // Umgebung: Wind je Welt, Vögel am Tag, Grillen in der Nacht, Vulkan grummelt
  const nacht=R.toneMappingExposure<.7,wi=[.018,.02,.05,.028,.075,.024,.034][map]*(1+.5*Math.sin(t*.31)+.35*Math.sin(t*.83+2));set(tn.wG.gain,on?wi:snd?wi*.5:0,.4);set(tn.wF.frequency,300+130*Math.sin(t*.23)+(map===4?220:0),.5);set(tn.gG.gain,on&&map===3?.3+.18*Math.sin(t*.4):0,.5);
  if(on&&(tn.vogel-=dt)<0&&map!==3&&map!==4){if(nacht){tn.vogel=.8+Math.random()*.9;for(let i=0;i<3;i++)klang(4300,4250,.035,.012,{verz:i*.06,an:.008})}else if(map===2)tn.vogel=9;else{tn.vogel=2.5+Math.random()*6;vogel()}}
  set(tn.dumpf.frequency,cab?1500:18000,.12)}
