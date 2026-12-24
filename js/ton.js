/* ---------- Ton ----------
   Alles wird beim ersten Antippen im Browser berechnet, es gibt keine Tondateien. Wege: welt (Maschinen, Erde, Umgebung, in der Kabine gedämpft) und Pieptöne
   gehen über master in einen Kompressor. Dauertöne stellt mix() jedes Bild nach, einmalige Geräusche laufen über rausch() und klang() */
let AC=null,snd=true,master,welt,halle,tn=null,stimmen=0,tn_q;
let hoer=()=>AC&&snd&&AC.state==='running'; // sonst stauen sich Geräusche, bis der Browser den Ton freigibt
function audio(){if(AC)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;AC=new A();tonBau();
  const weiter=()=>{if(AC.state!=='running'&&!document.hidden)AC.resume().catch(()=>{})};for(const e of ['pointerup','keydown'])addEventListener(e,weiter);document.addEventListener('visibilitychange',()=>{if(document.hidden)AC.suspend().catch(()=>{});else weiter()})}
/* Klangarten. fs: Zündschläge pro Sekunde der drei Schleifen, lo/hi: Bereich von Leerlauf bis Volldampf,
   cyl: Zylinder (wiederholtes Ungleichmäßig), f1/f2: Dröhnen von Block und Auspuff in Hz, d1/d2: wie lang es nachklingt,
   knack: Dieselnageln, rau: Grundrumpeln, uneb: Zylinder feuern verschieden stark, wacklig: Takt schwankt, hell: Tiefpass, hoch: Höhenanteil */
const TN_ART={
  diesel:{fs:[24,44,72],lo:24,hi:70,cyl:6,f1:62,f2:150,d1:.014,d2:.006,knack:.9,rau:.14,uneb:.10,wacklig:.06,hell:2000,hoch:.8,sat:1.5,laut:1},
  schwer:{fs:[19,33,54],lo:19,hi:52,cyl:6,f1:46,f2:110,d1:.022,d2:.009,knack:.6,rau:.2,uneb:.16,wacklig:.08,hell:1500,hoch:.5,sat:1.7,laut:1.05},
  bike:{fs:[14,38,84],lo:14,hi:84,cyl:2,f1:120,f2:300,d1:.008,d2:.004,knack:.9,rau:.07,uneb:.07,wacklig:.04,hell:3000,hoch:.7,sat:1.3,laut:.8}};

/* Eine nahtlose Motorschleife (1,2 s) aus lauter Zündschlägen. Gibt die Samples und die wirkliche Schlagzahl zurück */
function tnSchleife(sr,a,F0,seed){
  const L=1.2,len=Math.round(sr*L),d=new Float32Array(len),n=Math.max(a.cyl,Math.round(F0*L/a.cyl)*a.cyl),F=n/L,tail=Math.round(sr*.07),TP=6.2832;
  let s=seed>>>0;const r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
  const pat=[];for(let i=0;i<a.cyl;i++)pat.push(1+(r()-.5)*2*a.uneb);
  for(let i=0;i<n;i++){
    const i0=Math.floor((i+(r()-.5)*a.wacklig)/F*sr),amp=pat[i%a.cyl]*(1+(r()-.5)*.3);let lp=0;
    for(let k=0;k<tail;k++){const t=k/sr;lp+=((r()*2-1)-lp)*.3;
      const body=Math.exp(-t/a.d1)*Math.sin(TP*a.f1*t)+.6*Math.exp(-t/a.d2)*Math.sin(TP*a.f2*t),kn=a.knack*Math.exp(-t/.0028)*lp*2.4;
      const q=((i0+k)%len+len)%len;d[q]+=amp*(body+kn)}}
  /* Höhen über 260 Hz anheben, damit nicht nur Wummern übrig bleibt */
  {const kh=1-Math.exp(-TP*260/sr);let p=0;for(let q=0;q<2;q++)for(let i=0;i<len;i++){p+=(d[i]-p)*kh;if(q)d[i]+=a.hoch*(d[i]-p)}}
  /* Grundrumpeln aus Sinus-Anteilen, die genau in die Schleife passen, damit sie nahtlos bleibt */
  const sin=[];for(let j=0;j<12;j++)sin.push([(20+Math.floor(r()*230))/L,r()*TP,a.rau*(.4+r())/(1+j*.18)]);
  for(let i=0;i<len;i++){const t=i/sr;let x=0;for(const q of sin)x+=q[2]*Math.sin(TP*q[0]*t+q[1]);d[i]+=x*.5}
  /* Tiefpass zweimal rundherum, dann Sättigung, Gleichanteil weg, auf gleiche Lautstärke bringen */
  const k=1-Math.exp(-TP*a.hell/sr);let y=0;for(let p=0;p<2;p++)for(let i=0;i<len;i++){y+=(d[i]-y)*k;if(p)d[i]=y}
  let m=0;for(let i=0;i<len;i++)m+=d[i];m/=len;let e=0;for(let i=0;i<len;i++){d[i]-=m;e+=d[i]*d[i]}
  const g=.22/Math.sqrt(e/len);for(let i=0;i<len;i++)d[i]=Math.tanh(d[i]*g*a.sat)*.85;
  return{d,F}}
function tonBau(){const c=AC,r=c.sampleRate,gain=(v,z)=>{const g=c.createGain();g.gain.value=v;g.connect(z);return g},filt=(t,f,q,z)=>{const g=c.createBiquadFilter();g.type=t;g.frequency.value=f;g.Q.value=q;g.connect(z);return g},
    lauf=(b,z)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.connect(z);s.start();return s},osz=(t,z)=>{const o=c.createOscillator();o.type=t;o.connect(z);o.start();return o};
  const k=c.createDynamicsCompressor();k.threshold.value=-16;k.ratio.value=5;k.attack.value=.004;k.release.value=.18;k.connect(gain(.85,c.destination));master=gain(.4,k);const dumpf=filt('lowpass',18000,.3,master);welt=gain(1,dumpf);
  // kurzes Echo wie draußen zwischen Bäumen
  const ib=c.createBuffer(1,r*1.5|0,r),id=ib.getChannelData(0);let l=0;for(let i=0;i<id.length;i++){l+=((Math.random()*2-1)-l)*.28;id[i]=l*Math.exp(-i/r*3.6)*(i<r*.045?0:1)}const co=c.createConvolver();co.buffer=ib;co.connect(dumpf);halle=gain(.55,co);
  const nb=c.createBuffer(1,r*2,r),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  // Erde: dumpfes Schaben mit vielen kleinen Steinchen darin
  const eb=c.createBuffer(1,r*3,r),ed=eb.getChannelData(0);l=0;for(let i=0;i<ed.length;i++){l=l*.9+(Math.random()*2-1)*.2;ed[i]=l*.8}for(let j=0;j<420;j++){const o=Math.random()*ed.length|0,a=Math.random()**2*.7,z=160+Math.random()*300;for(let i=0;i<r*.02;i++)ed[(o+i)%ed.length]+=a*(Math.random()*2-1)*Math.exp(-i/r*z)}
  // Motorschleifen entstehen nacheinander, damit der Start nicht hängt (siehe mix)
  const arbeit=[];tn_q={};for(const a of ['diesel','schwer','bike']){tn_q[a]=[null,null,null];for(const i of [1,0,2])arbeit.push([a,i])}
  tn={t:c.currentTime,nb,dumpf,dr:.3,last:0,hv:0,l:0,ll:0,cur:-1,weg:0,an:true,piep:0,vogel:2,quietsch:0};
  tn.mG=gain(0,welt);tn.mF=filt('lowpass',600,.7,tn.mG);tn.bG=gain(0,welt);tn.bF=filt('lowpass',1500,1,tn.bG);tn.q=tn_q;tn.R=0;tn.ig=0;{const bau=()=>{const w=arbeit.shift();if(!w)return;const[a,i]=w,A=TN_ART[a],o=tnSchleife(r,A,A.fs[i],4711+i*131+a.length*17),g=gain(0,a==='bike'?tn.bF:tn.mF),b=c.createBuffer(1,o.d.length,r);b.getChannelData(0).set(o.d);tn.q[a][i]={F:o.F,g,src:lauf(b,g)};setTimeout(bau,30)};setTimeout(bau,0)}
  tn.eG=gain(0,welt);tn.e1=osz('triangle',tn.eG);tn.e2=osz('sine',tn.eG);tn.tG=gain(0,welt);tn.tu=osz('sine',tn.tG);
  tn.kG=gain(0,welt);tn.kF=filt('lowpass',1800,.5,tn.kG);lauf(eb,tn.kF);
  // Hydraulik: zwei leicht verstimmte Pumpenräder brummen tief, darüber singt es ganz leise, Öl drückt dumpf durch die Schläuche
  tn.hy=gain(1,welt);tn.hG=gain(0,tn.hy);tn.hF=filt('lowpass',420,.9,tn.hG);lauf(nb,tn.hF).playbackRate.value=.8;tn.pG=gain(0,tn.hy);tn.pF=filt('lowpass',220,1.6,tn.pG);tn.pu=osz('sawtooth',tn.pF);tn.pv=osz('sawtooth',tn.pF);tn.pS=gain(0,tn.hy);tn.ps=osz('triangle',tn.pS);
  tn.wG=gain(0,welt);tn.wF=filt('bandpass',320,.6,tn.wG);lauf(nb,tn.wF).playbackRate.value=.7;tn.gG=gain(0,welt);tn.gF=filt('lowpass',75,.7,tn.gG);lauf(nb,tn.gF).playbackRate.value=.5;tn.rG=gain(0,welt);tn.rF=filt('bandpass',2600,.35,tn.rG);lauf(nb,tn.rF)}

/* ---- Einmalige Geräusche ---- */
const nah=(x,z,w=50,o=smIch||V[cur])=>clamp(1.15-Math.hypot(x-o.x,z-o.z)/w,0,1)**1.5;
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
  // Verbrennungsmotor: je Klangart drei Schleifen, die nach Drehzahl überblendet und verstimmt werden
  {const art=el?'':bk2?'bike':(cur===1||cur===4)?'schwer':'diesel',A=TN_ART[art],ig=tn.ig+=((da?1:0)-tn.ig)*(1-Math.exp(-dt/(da?.55:.25))),r=clamp((tn.dr-(bk2?.4:.5))/(bk2?1.1:.75),0,1),w=[0,0,0];tn.R=r;
   if(A){const F=(A.lo+(A.hi-A.lo)*r)*m.ton*.8*(1-.1*tn.last-(bk2?0:.07*Math.min(1,hy)))*(.4+.6*ig),rd=[];tn.q[art].forEach((q,i)=>{if(q)rd.push(i)});
    if(rd.length){const P=i=>tn.q[art][i].F;let lo=null,hi=null;for(const i of rd){if(P(i)<=F)lo=i;if(P(i)>F&&hi===null)hi=i}if(lo===null)w[hi]=1;else if(hi===null)w[lo]=1;else{const u=Math.log(F/P(lo))/Math.log(P(hi)/P(lo));w[lo]=Math.cos(u*1.5708);w[hi]=Math.sin(u*1.5708)}}
    for(const k in tn.q)tn.q[k].forEach((q,i)=>{if(!q)return;q.src.playbackRate.setTargetAtTime(clamp(F/q.F,.35,2.4),t,.05);q.g.gain.setTargetAtTime(k===art?w[i]:0,t,.07)})}
   else for(const k in tn.q)tn.q[k].forEach(q=>q&&q.g.gain.setTargetAtTime(0,t,.07));
   set(tn.mF.frequency,450+r*1000+tn.last*500);set(tn.bF.frequency,900+r*2100);
   set(tn.mG.gain,!bk2&&!el&&(da||tn.ig>.05)?(.42*(.55+.45*Math.max(r,tn.last)))*M*(A?A.laut:1)*ig:0,.06);set(tn.bG.gain,bk2&&!el&&(da||tn.ig>.05)?(.42*(.55+.45*Math.max(r,tn.last)))*M*(A?A.laut:1)*ig:0,.05)}
  set(tn.e1.frequency,90+tn.dr*210);set(tn.e2.frequency,(90+tn.dr*210)*6.02);set(tn.eG.gain,el&&da?(.015+tn.last*.05+clamp(sp/5,0,1)*.03)*M:0);
  set(tn.tu.frequency,2100+tn.dr*2300,.25);set(tn.tG.gain,!bk2&&!el&&da?Math.max(0,tn.last-.35)*.014*M:0,.3);
  // Unter Last wird die Pumpe tiefer und lauter. Beim Loslassen schlägt das Ventil dumpf zu, dann entspannt sich das Öl
  const hg=on&&!bk2&&!el?hy:on?hy*.6:0,pf=(50+hy*30+tn.dr*16)*(1-.14*Math.min(1,crunch))*clamp(m.ton,.75,1.15),zit=1+.06*Math.sin(t*37)+.05*Math.sin(t*23);set(tn.pu.frequency,pf,.06);set(tn.pv.frequency,pf*1.013+.7,.06);set(tn.pF.frequency,170+hy*170+crunch*90);set(tn.pG.gain,hg*(.23+.09*crunch)*zit,.05);set(tn.ps.frequency,pf*7,.06);set(tn.pS.gain,hg*.009,.06);set(tn.hF.frequency,300+hy*420);set(tn.hG.gain,hg*.21,.06);
  if(on&&tn.hv>.4&&hy<.15&&t>(tn.pf||0)){tn.pf=t+.7;klang(88,42,.13,.2,{an:.004});rausch(1300,350,.24,.09,{typ:'lowpass',an:.012})}tn.hv=damp(tn.hv,hy,9,dt);
  // Die Erde bleibt knapp unter der Hydraulik, sonst übertönt sie alles.
  // Erde: Graben, Schieben, Schütten. Was im Löffel mehr oder weniger wird, hört man
  const l=v.load||0,dl=dt>0?(l-tn.ll)/dt:0;tn.ll=l;tn.l=damp(tn.l,clamp(Math.abs(dl)*.16,0,.7),dl?12:6,dt);const er=Math.min(1,Math.max(crunch,tn.l));set(tn.kG.gain,on?er*.46:0,.04);set(tn.kF.frequency,dl<-.2?700:800+er*550);
  if(dl<-1&&on&&t>(tn.pl||0)){tn.pl=t+.16;klang(95,45,.16,.13);rausch(500,160,.18,.11,{typ:'lowpass'})}
  // Ketten klappern, Rückwärtsgang piept
  if(on&&!bk2&&!fuss.an){tn.weg+=(sp+Math.abs(v.w||0)*1.2)*dt;
    if(v.v<-.35&&gas){tn.piep-=dt;if(tn.piep<=0){tn.piep=.95;klang(1180,1180,.36,.035,{typ:'square',an:.01})}}else tn.piep=Math.min(tn.piep,.15)}
  // Brecher knirscht in der Nähe
  if(on&&BR.lauf>0&&steine.some(s=>s.st===DRIN)&&Math.random()<dt*16){const q=nah(W.brPos[0],W.brPos[1]);rausch(900+Math.random()*1800,350,.07+Math.random()*.08,q*.3);if(Math.random()<.35)klang(130,60,.12,q*.28)}
  // Umgebung: Wind je Welt, Vögel am Tag, Grillen in der Nacht, Unwetter grummelt
  const nacht=R.toneMappingExposure<.7,wi=(1+wetter.st*2.2*(WETTER[wetter.art]?.laut||0))*[.018,.02,.05,.028,.075,.024,.034,.045,.05,.03,.03][map]*(1+.5*Math.sin(t*.31)+.35*Math.sin(t*.83+2));set(tn.wG.gain,on?wi:snd?wi*.5:0,.4);set(tn.wF.frequency,300+130*Math.sin(t*.23)+(map===4?220:0),.5);const wk=WETTER[wetter.art]||{};set(tn.gG.gain,on&&wetter.st>.05?wetter.st*(wk.laut||0)*(.3+.18*Math.sin(t*.4)):0,.5);set(tn.rG.gain,on&&wetter.st>.05?wetter.st*(wk.zisch||0)*(cab?.05:.035):0,.5);
  if(on&&(tn.vogel-=dt)<0&&map!==4&&wetter.st<.3){if(nacht){tn.vogel=.8+Math.random()*.9;for(let i=0;i<3;i++)klang(4300,4250,.035,.012,{verz:i*.06,an:.008})}else if(map===2)tn.vogel=9;else{tn.vogel=2.5+Math.random()*6;vogel()}}
  set(tn.dumpf.frequency,cab?1500:18000,.12)}
