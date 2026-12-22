/* ---------- Bagger-Battle, Anzeige: Balken, Waffenleiste, Karten, Radar, Menüseite, Musik ----------
   Das Gerüst entsteht hier, die HTML-Seiten brauchen nur die Menüseite data-s="battle" */
const btH=document.createElement('div');btH.id='btHud';btH.className='hud';btH.hidden=true;
btH.innerHTML=`<canvas id="btBild"></canvas><div id="btOben"><b></b><small></small><div id="btBoss" hidden><span></span><div><i></i></div></div></div><div id="btKombo"></div>
<div id="btUnten"><div id="btWaf"></div><div id="btLeben"><i></i><u></u><b></b></div></div><button id="btTurbo" class="btRund" aria-label="Turbo"><span></span><small>Turbo</small>${isTouch?'':'<kbd>Leer</kbd>'}</button><button id="btRegenB" class="btRund" aria-label="Schrottregen"><span></span><small>Regen</small>${isTouch?'':'<kbd>R</kbd>'}</button>
<div id="btKarten" hidden></div>`;document.body.append(btH);
const btB=$('btBild'),btX=btB.getContext('2d'),btV=new THREE.Vector3(),BTH={};
/* CSS-Variable nur anfassen, wenn sich sichtbar was tut */
const btVar=(el,k,q)=>{const w=clamp(q,0,1).toFixed(2);if(el.style.getPropertyValue(k)!==w)el.style.setProperty(k,w)};
const btSetze=(el,t)=>{if(el.textContent!==t)el.textContent=t},btBreit=(el,q)=>{const w=(clamp(q,0,1)*100).toFixed(1)+'%';if(el.style.width!==w)el.style.width=w};
$('btTurbo').onclick=e=>{btTurbo();e.currentTarget.blur()};$('btRegenB').onclick=e=>{btRegen();e.currentTarget.blur()};
$('btWaf').onclick=e=>{const b=e.target.closest('button');if(b){btWaffe(+b.dataset.w);b.blur()}};
$('btKarten').onclick=e=>{const b=e.target.closest('button');if(b)btKarteNimm(+b.dataset.i)};
function btHudAn(an){btH.hidden=!an;BTH.waf='';$('btKarten').hidden=true;document.documentElement.classList.remove('btWaehlt');if(an){btMusikAn();btHud(0)}else btMusikAus()}
function btWahlMalen(){const o=$('btKarten'),l=BAT.wahl;o.hidden=!l;document.documentElement.classList.toggle('btWaehlt',!!l);if(!l)return;o.innerHTML=`<h2>Such dir was aus</h2><div>${l.map((k,i)=>{const n=bp(k.id);return`<button data-i="${i}" class="s${k.s}"><em>${BT_SELTEN[k.s]}${n?' · hast du '+n+'x':''}</em><span>${k.i}</span><b>${k.k}</b><small>${k.t}</small>${isTouch?'':`<kbd>${i+1}</kbd>`}</button>`}).join('')}</div>`}
/* Punkt in der Welt auf das Bild: [x, y, sichtbar] */
function btOrt(x,y,z,W,Hh){btV.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);const vorn=btV.z<0;btV.applyMatrix4(cam.projectionMatrix);return[(btV.x*.5+.5)*W,(.5-btV.y*.5)*Hh,vorn&&Math.abs(btV.x)<1&&Math.abs(btV.y)<1,vorn]}
function btHud(dt){const n=BAT.feinde.filter(e=>!e.tot).length+BAT.warte.length,L=BAT.lage&&BT_LAGE[BAT.lage];
  btSetze($('btOben').firstElementChild,NET.duell?duTitel():BAT.welle?'Welle '+BAT.welle:'Mach dich bereit');btSetze($('btOben').children[1],NET.duell?duListe():(n?n+' Gegner':BAT.wahl?'Kurze Pause':'Gleich geht’s weiter')+(L?' · '+L.k:'')+' · '+Math.round(BAT.schr).toLocaleString('de-DE')+' Schrauben');
  const b=BAT.boss&&!BAT.boss.tot?BAT.boss:null;$('btBoss').hidden=!b;if(b){btSetze($('btBoss').firstElementChild,b.name);btBreit($('btBoss').querySelector('i'),b.hp/b.max)}
  const k=$('btKombo');k.classList.toggle('an',BAT.kombo>1);if(BAT.kombo>1){const t=BAT.kombo+'x';if(k.dataset.t!==t){k.dataset.t=t;k.innerHTML=`<b>${t}</b><small>Kombo</small><i></i>`;k.classList.remove('puls');void k.offsetWidth;k.classList.add('puls')}btBreit(k.lastElementChild,BAT.komboT/4.2)}else k.dataset.t='';
  const le=$('btLeben');btBreit(le.children[0],BAT.hp/BAT.max);btBreit(le.children[1],BAT.schild/BAT.max);btSetze(le.children[2],Math.max(0,Math.ceil(BAT.hp))+' / '+BAT.max+(BAT.schild>1?' +'+Math.round(BAT.schild):''));le.classList.toggle('knapp',BAT.hp<BAT.max*.3);
  const wk=BAT.leih.join()+BAT.w;if(BTH.waf!==wk){BTH.waf=wk;$('btWaf').innerHTML=BT_WAFFE.map((w,i)=>BAT.leih[i]?`<button data-w="${i}" aria-label="${w.k}" aria-pressed="${i===BAT.w}">${w.i}${isTouch?'':`<small>${i+1}</small>`}<i></i></button>`:'').join('')}
  for(const q of $('btWaf').children){const i=+q.dataset.w;btVar(q,'--c',BT_WAFFE[i].cd<.2?0:BAT.cd[i]/(BT_WAFFE[i].cd*btLaden()))}
  const tq=1-BAT.turbo/btTurboZeit(),rq=BAT.regenL/btRegenMax();btVar($('btTurbo'),'--q',tq);btVar($('btRegenB'),'--q',rq);$('btTurbo').classList.toggle('voll',tq>=1);$('btRegenB').classList.toggle('voll',rq>=1);
  btMalenBild(dt)}
/* Zahlen, Lebensbalken, Pfeile zu Gegnern außerhalb, Fadenkreuz, Radar: eine Leinwand über dem Bild */
function btMalenBild(){const W=innerWidth,Hh=bild.h,q=Math.min(1.5,devicePixelRatio||1),x=btX;if(btB.width!==(W*q|0)||btB.height!==(Hh*q|0)){btB.width=W*q|0;btB.height=Hh*q|0;btB.style.width=W+'px';btB.style.height=Hh+'px'}x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,W,Hh);
  if(BAT.rot>0||BAT.hp<BAT.max*.25){const a=Math.max(BAT.rot*.55,BAT.hp<BAT.max*.25&&!BAT.ko?.22+.1*Math.sin(time*6):0),g=x.createRadialGradient(W/2,Hh/2,Math.min(W,Hh)*.35,W/2,Hh/2,Math.max(W,Hh)*.62);g.addColorStop(0,'rgba(210,20,10,0)');g.addColorStop(1,`rgba(210,20,10,${a})`);x.fillStyle=g;x.fillRect(0,0,W,Hh)}
  cam.updateMatrixWorld();x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const kl=Math.min(W,Hh)<520;
  for(const e of BAT.feinde){if(e.tot||e.fall>0)continue;const y=rhAt(e.x,e.z)+(e.d.flug||0)+4*e.s,[px,py,da,vorn]=btOrt(e.x,y,e.z,W,Hh);
    if(da){if(e.boss)continue;const w=(kl?34:46)*(e.gold?1.3:1);e.hpS=Math.max(e.hp,e.hpS-e.max*.012);x.fillStyle='rgba(20,14,10,.75)';x.fillRect(px-w/2-2,py-4,w+4,8);x.fillStyle='#fff';x.fillRect(px-w/2,py-2,w*clamp(e.hpS/e.max,0,1),4);if(e.nr!==undefined){x.font='800 '+(kl?13:16)+'px Saira,sans-serif';x.strokeStyle='rgba(20,12,6,.85)';x.lineWidth=3;x.strokeText(e.name,px,py-14);x.fillStyle=NFARBE[e.nr]||'#fff';x.fillText(e.name,px,py-14)}x.fillStyle=e.nr!==undefined?NFARBE[e.nr]||'#fff':e.gold?'#ffd034':e.art==='werkstatt'?'#5fe07a':'#ff5a1f';x.fillRect(px-w/2,py-2,w*clamp(e.hp/e.max,0,1),4)}
    else{/* Pfeil am Rand */let ax=px-W/2,ay=py-Hh/2;if(!vorn){ax=-ax;ay=Math.abs(ay)+Hh}const l=Math.min((W/2-34)/Math.abs(ax||1),(ay>0?Hh/2-(kl?96:120):Hh/2-34)/Math.abs(ay||1)),a=Math.atan2(ay,ax);x.save();x.translate(W/2+ax*l,Hh/2+ay*l);x.rotate(a);x.fillStyle=e.boss?'#ffd400':'rgba(255,90,31,.85)';const s=e.boss?1.6:1;x.beginPath();x.moveTo(12*s,0);x.lineTo(-7*s,-9*s);x.lineTo(-3*s,0);x.lineTo(-7*s,9*s);x.fill();x.restore()}}
  for(const z of BAT.zahl){const [px,py,da]=btOrt(z.x,z.y,z.z,W,Hh);if(!da)continue;const s=(kl?15:20)*z.g*(z.l>.8?1+(z.l-.8)*4:1);x.globalAlpha=Math.min(1,z.l*2.5);x.font=`900 ${s|0}px "Saira Extra Condensed",Impact,sans-serif`;x.strokeStyle='rgba(20,12,6,.85)';x.lineWidth=s*.2;x.strokeText(z.t,px,py);x.fillStyle=z.c;x.fillText(z.t,px,py)}x.globalAlpha=1;
  /* Fadenkreuz am Ziel */
  if(!BAT.ko&&!BAT.wahl&&(BAT.ziel||BAT.stick||!isTouch)){const e=BAT.ziel,[px,py,da]=btOrt(BAT.zx,rhAt(BAT.zx,BAT.zz)+(e?(e.d.flug||0)+1.3*e.s:.2),BAT.zz,W,Hh);if(da){const r=(e?17:12)+(BAT.cd[BAT.w]>.1?5:0);x.strokeStyle=e?'#ff5a1f':'#fff';x.lineWidth=2.5;x.beginPath();for(let i=0;i<4;i++){const a=i*1.571+(e?time*2:0);x.moveTo(px+Math.cos(a-.5)*r,py+Math.sin(a-.5)*r);x.arc(px,py,r,a-.5,a+.5)}x.stroke()}}
  /* Radar, oben ist Blickrichtung */
  const rr=kl?34:52,rx=W-rr-(kl?64:76),ry=rr+14,v=V[0],sk=rr/52,[fx,fz]=fwd(orb.yaw);x.fillStyle='rgba(26,18,12,.62)';x.beginPath();x.arc(rx,ry,rr,0,6.283);x.fill();x.strokeStyle='rgba(255,183,0,.7)';x.lineWidth=2;x.stroke();
  const punkt=(X,Z,c,s)=>{const dx=X-v.x,dz=Z-v.z,a=dx*fx+dz*fz,b=-dx*fz+dz*fx;let u=b*sk,w=-a*sk;const l=Math.hypot(u,w);if(l>rr-4){u*=(rr-4)/l;w*=(rr-4)/l}x.fillStyle=c;x.beginPath();x.arc(rx+u,ry+w,s,0,6.283);x.fill()};
  for(const d of BAT.drop)if(d.a!=='schraube')punkt(d.x,d.z,'#5fe07a',2.5);for(const f of BAT.fass)punkt(f.x,f.z,'rgba(230,70,50,.45)',2);for(const e of BAT.feinde)if(!e.tot)punkt(e.x,e.z,e.nr!==undefined?NFARBE[e.nr]||'#fff':e.boss?'#ffd400':'#ff5a1f',e.boss?5:e.nr!==undefined?4:3);x.fillStyle='#fff';x.beginPath();x.moveTo(rx,ry-6);x.lineTo(rx-4,ry+4);x.lineTo(rx+4,ry+4);x.fill()}

/* ---------- Menüseite: Einsatz, Werkstatt, Waffen, Abzeichen ---------- */
let btSeite='einsatz';const BT_ORDEN=[['einsatz','Einsatz'],['werk','Werkstatt'],['waffen','Waffen'],['abz','Abzeichen']];
const btZeile=(k,t,knopf)=>`<div class="row"><span><b>${k}</b><small>${t}</small></span>${knopf}</div>`,btWahlR=(titel,l)=>`<h3>${titel}</h3><div class="btWahl">${l}</div>`;
const btKnopf=(art,i,k,t,ist,zu)=>`<button data-${art}="${i}" aria-pressed="${ist}" ${zu?'disabled':''}><b>${k}</b><small>${t}</small></button>`;
function btMalen(){BS=btStand();const w=btWert(),e=BAT.erg;$('btStand').textContent=`${BS.schr.toLocaleString('de-DE')} Schrauben · beste Welle ${BS.best} · ${w.hp} Leben`;
  const E=$('btErg');E.hidden=!e;if(e)E.innerHTML=`<b>${e.rek?'Neuer Rekord! ':''}Welle ${e.welle}</b><span>${e.kills} verschrottet</span><span>Kombo ${e.kombo}x</span><span>${e.schaden.toLocaleString('de-DE')} Schaden</span><span>${Math.floor(e.dauer/60)}:${String(Math.floor(e.dauer%60)).padStart(2,'0')} min</span><span>+${e.schr.toLocaleString('de-DE')} Schrauben</span>${e.neu.length?`<span>Abzeichen: ${e.neu.join(', ')}</span>`:''}`;$('btLos').textContent=e?'Nochmal!':'Los: Battle';
  $('btTabs').innerHTML=BT_ORDEN.map(([k,n])=>`<button data-tab2="${k}" aria-pressed="${k===btSeite}">${n}</button>`).join('');
  $('btMods').innerHTML=btSeite==='einsatz'?btWahlR('Arena',BT_ARENA.map((a,i)=>btKnopf('ar',i,a.k,a.ab>BS.best?'Ab Welle '+a.ab:a.t,i===BS.ar,a.ab>BS.best)).join(''))+btWahlR('Schwierigkeit',BT_STUFE.map((a,i)=>btKnopf('st',i,a.k,a.t,i===BS.st)).join(''))+btWahlR('Bagger',BT_BAGGER.map((a,i)=>btKnopf('bg',i,a.k,BS.bag[i]?a.t:a.preis.toLocaleString('de-DE')+' Schrauben',i===BS.bg,!BS.bag[i]&&BS.schr<a.preis)).join(''))+btZeile('Musik','Treibt an, wenn der Boss kommt erst recht',`<button data-mus="1" aria-pressed="${!!BS.mus}">${BS.mus?'An':'Aus'}</button>`)
  :btSeite==='werk'?BT_MOD.map((m,i)=>{const s=BS.mod[i],p=BT_PREIS[s];return btZeile(`${m.k} <i class="btPip">${'●'.repeat(s)}${'○'.repeat(m.m-s)}</i>`,m.t,`<button data-mod="${i}" ${s>=m.m||BS.schr<p?'disabled':''}>${s>=m.m?'Voll':p.toLocaleString('de-DE')+' Schrauben'}</button>`)}).join('')
  :btSeite==='waffen'?BT_WAFFE.map((q,i)=>btZeile(q.i+' '+q.k,q.t,BS.waf[i]?'<button disabled>Dabei</button>':`<button data-waf="${i}" ${BS.schr<q.preis?'disabled':''}>${q.preis.toLocaleString('de-DE')} Schrauben</button>`)).join('')
  :BT_ABZ.map(a=>btZeile((BS.abz[a.id]?'🏅 ':'')+a.k,a.t,`<span class="btLohn">${BS.abz[a.id]?'Geschafft':'+'+a.l}</span>`)).join('')}
$('btTabs').onclick=e=>{const b=e.target.closest('[data-tab2]');if(b){btSeite=b.dataset.tab2;btMalen()}};
$('btMods').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,kauf=p=>{if(BS.schr<p)return false;BS.schr-=p;beep([520,780],.06);return true};
  if(d.mod){const i=+d.mod,s=BS.mod[i];if(s<BT_MOD[i].m&&kauf(BT_PREIS[s]))BS.mod[i]++}else if(d.waf){if(!BS.waf[d.waf]&&kauf(BT_WAFFE[d.waf].preis))BS.waf[d.waf]=1}else if(d.bg){if(BS.bag[d.bg]||kauf(BT_BAGGER[d.bg].preis)){BS.bag[d.bg]=1;BS.bg=+d.bg}}else if(d.ar)BS.ar=+d.ar;else if(d.st)BS.st=+d.st;else if(d.mus)BS.mus=BS.mus?0:1;btSpeichern();btMalen()};
$('btLos').onclick=()=>{if(NET.an)return duLos();begin();setTimeout(btStart,300)};
$('bBattle').onclick=()=>{panel(null);if(NET.duell)return duAbbruch();BAT.an?btSchluss('Battle beendet.'):btStart()};

/* ---------- Musik ----------
   Kein Tondatei, alles aus Oszillatoren: 16tel-Raster, kurz im Voraus geplant. Mehr Gegner und Bosse legen Spuren dazu. Eigener Weg an der Stimmengrenze von ton.js vorbei */
const BTM={g:null,t:0,n:0};
const BT_BASS=[0,0,12,0,0,3,0,12,0,0,12,0,5,3,0,-2],BT_AKK=[0,0,-4,-2],BT_LEAD=[12,-1,15,-1,19,-1,15,12,-1,17,-1,15,12,-1,10,-1];
function btMusikAn(){btMusikAus();if(!AC||!BS.mus)return;BTM.g=AC.createGain();BTM.g.gain.value=.34;BTM.g.connect(master);BTM.t=AC.currentTime+.1;BTM.n=0}
function btMusikAus(){const g=BTM.g;if(!g)return;BTM.g=null;try{g.gain.setTargetAtTime(0,AC.currentTime,.12);setTimeout(()=>g.disconnect(),900)}catch(e){}}
function btNote(f,s,l,v,typ,tief){const o=AC.createOscillator(),g=AC.createGain(),b=AC.createBiquadFilter();o.type=typ;o.frequency.value=f;b.type='lowpass';b.frequency.setValueAtTime(tief*2.4,s);b.frequency.exponentialRampToValueAtTime(tief,s+l);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+l);o.connect(b);b.connect(g);g.connect(BTM.g);o.onended=()=>g.disconnect();o.start(s);o.stop(s+l+.02)}
function btSchlag(s,l,v,hoch){const n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=tn.nb;b.type=hoch?'highpass':'bandpass';b.frequency.value=hoch?7500:1700;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+l);n.connect(b);b.connect(g);g.connect(BTM.g);n.onended=()=>g.disconnect();n.start(s,Math.random());n.stop(s+l+.02)}
function btMusik(){if(!BTM.g||!tn||!snd||AC.state!=='running')return;const boss=!!BAT.boss,ruhig=!!BAT.wahl||BAT.pause>0,st=60/(boss?142:126)/4,jetzt=AC.currentTime;if(BTM.t<jetzt-.2)BTM.t=jetzt+.03;
  while(BTM.t<jetzt+.14){const i=BTM.n%16,takt=BTM.n>>4,s=BTM.t,gr=(boss?41.2:49)*2**(BT_AKK[takt%4]/12),f=q=>gr*2**(q/12);
    if(i%4===0){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,s);o.frequency.exponentialRampToValueAtTime(42,s+.13);g.gain.setValueAtTime(ruhig?.35:.9,s);g.gain.exponentialRampToValueAtTime(.001,s+.2);o.connect(g);g.connect(BTM.g);o.onended=()=>g.disconnect();o.start(s);o.stop(s+.22)}
    btNote(f(BT_BASS[i]),s,st*1.5,ruhig?.16:.34,'sawtooth',ruhig?220:420);if(!ruhig){if(i%8===4)btSchlag(s,.16,.5);if(i%2===0)btSchlag(s,.04,i%4===2?.22:.1,true);if((boss||BAT.welle>2&&takt%8>3)&&BT_LEAD[i]>=0)btNote(f(BT_LEAD[i]+24),s,st*1.7,.09,'square',1500);if(boss&&i===14)btSchlag(s,.1,.35)}
    BTM.t+=st;BTM.n++}}
