/* ---------- Konsole zum Testen, nur für das Cloud-Konto „Dev“ ----------
   Auf: Taste links neben der 1 (^) oder Knopf „Konsole“ im Aktionsrad. Es zählt, wer in der Cloud angemeldet ist (Namen gibt es dort nur einmal).
   Das ist kein Schloss: Der Code läuft beim Spieler, wer sich auskennt, kommt auch so daran. Es gibt darum nichts, was anderen schadet, und als Gast im Mehrspieler bleibt sie zu.
   Cheats gelten bis zum Neuladen, Geld und Fahrzeuge landen im Spielstand */
const devDa=()=>{const k=kLies(cKey(),null);return !!(k&&k.schluessel&&String(k.name).trim().toLowerCase()==='dev')&&!NET.gast};
const DEV_L=[],DEV_VOR=[];let devI=0;
const devZahl=(a,v)=>{const n=parseFloat(String(a??'').replace(',','.'));return Number.isFinite(n)?n:v},devName=(l,a,f=q=>q)=>{const s=String(a||'').toLowerCase();return s?l.findIndex(q=>q&&f(q).toLowerCase().startsWith(s)):-1};
const devAn=(k,a,an=true,aus=false)=>{const n=devZahl(a,null);cheat[k]=a==='aus'?aus:a==='an'?an:n!==null&&typeof an==='number'?n:cheat[k]===aus||a!==undefined?an:aus;return k+': '+(cheat[k]===true?'an':cheat[k]===false?'aus':cheat[k])};
const DEV={
 hilfe:['alle Befehle',()=>Object.entries(DEV).map(([k,d])=>k+(d[2]?' '+d[2]:'')+'  '+d[0]).join('\n')],
 geld:['Kohle dazu',a=>{S.cash=Math.max(0,S.cash+devZahl(a,100000));changed=true;return'Kasse: '+eur(S.cash)},'100000'],
 alles:['alle Fahrzeuge, Upgrades und Ruf',()=>{for(const m of MODELLE.flat())if(m.id&&!m.pass&&!S.kauf.includes(m.id))S.kauf.push(m.id);S.lv=[3,3,3];S.ruf=Math.max(S.ruf||0,99);S.frei=6;changed=true;return'Gehört alles dir'}],
 ruf:['Ruf setzen',a=>{S.ruf=Math.max(0,devZahl(a,10)|0);changed=true;return'Ruf '+S.ruf},'10'],
 schrauben:['Schrauben fürs Battle',a=>{const s=btStand();s.schr+=Math.max(0,devZahl(a,5000)|0);wr('dreckspatz-battle',s);BS=btStand();return BS.schr+' Schrauben'},'5000'],
 pass:['Punkte im Baggerpass',a=>{const d=passLies(rd('dreckspatz-pass'));d.xp=Math.max(0,d.xp+(devZahl(a,1000)|0));wr('dreckspatz-pass',d);PASSD=d;return'Stufe '+passStufe(d.xp).n},'1000'],
 gott:['nie einsinken, endlos Sprit',a=>{cheat.fest=cheat.sprit=a!=='aus';return'Gott '+(cheat.fest?'an':'aus')},'an|aus'],
 tempo:['schneller fahren',a=>devAn('tempo',a,2,1),'2'],loeffel:['Riesenlöffel',a=>devAn('loeffel',a,3,1),'3'],arm:['schneller Arm',a=>devAn('arm',a,2,1),'2'],
 mond:['wenig Schwerkraft',a=>devAn('mond',a),'an|aus'],flug:['fliegen, Shift hoch, X runter',a=>devAn('flug',a),'an|aus'],
 zeit:['Tageszeit',a=>{const i=devName(['Tag','Abend','Nacht','Wechsel'],a);if(i<0)return'zeit tag, abend, nacht oder wechsel';G.zeit=i;return'Zeit umgestellt'},'nacht'],
 welt:['in eine andere Welt',a=>{let i=/^\d+$/.test(a||'')?+a:devName(WELT,a);if(!WELT[i])return WELT.map((w,q)=>w&&q+' '+w).filter(Boolean).join('\n');if(i===map)return'Da bist du schon';panel(null);reise(i);return WELT[i]},'9'],
 hin:['zu einem Ort auf dem Hof oder x z',(a,b)=>{if(a!==undefined&&b!==undefined){const x=devZahl(a,0),z=devZahl(b,0),v=fuss.an?fuss:V[cur];if(!inMap(x,z,-4))return'Liegt nicht auf der Karte';v.x=x;v.z=z;v.v=0;v.gy=undefined;v.y=hAt(x,z)+.6;if(fuss.an)fuss.gy=v.y=rhAt(x,z);else{v.fest=false;v.sunk=v.soft=0}return'Da: '+x+' '+z}const o=plOrte(),n=Object.keys(o),i=devName(n,a);if(i<0)return n.join(', ');const k=o[n[i]];return DEV.hin[1](k[0],k[1])},'händler'],
 tanken:['alle Tanks voll',()=>{for(let i=0;i<TANK.length;i++)if(S.tank)S.tank[i]=TANK[i];return'Voll'}],
 heil:['Maschine befreien und aufstellen',()=>{const v=V[cur];v.fest=false;v.sunk=v.soft=0;v.kx=v.kz=0;if(v===bi){bi.dead=0;bi.pitch=0}return'Läuft wieder'}],
 raub:['Überfallene sofort zurück, Kassen voll',()=>{for(const p of BHLEUTE){if(p.rf)p.rf.t=RAUB_WEG;p.rob=-1e9}return'Bereit für die Banane'}],
 info:['Technik',()=>{const i=R.info;return`${WELT[map]}, ${modus}\nx ${V[cur].x.toFixed(1)} z ${V[cur].z.toFixed(1)}\nZeichenaufrufe ${i.render.calls}, Dreiecke ${i.render.triangles}\nShader ${i.programs.length}, Texturen ${i.memory.textures}, Formen ${i.memory.geometries}\nBild ${R.domElement.width}x${R.domElement.height}, Dichte ${R.getPixelRatio().toFixed(2)}`}],
 fps:['FPS Anzeige',()=>{G.fps=!G.fps;$('fps').hidden=!G.fps;return'FPS '+(G.fps?'an':'aus')}],
 aus:['alle Cheats aus',()=>{Object.assign(cheat,OHNE);return'Wieder ehrlich'}],
 js:['Code ausführen',(...a)=>{const r=(0,eval)(a.join(' '));return typeof r==='object'?JSON.stringify(r)?.slice(0,600):String(r)},'V[cur].x']};
function devZeig(t,art=''){DEV_L.push([t,art]);while(DEV_L.length>60)DEV_L.shift();const o=$('devAus');o.replaceChildren(...DEV_L.map(([q,c])=>{const p=document.createElement('pre');p.textContent=q;p.className=c;return p}));o.scrollTop=1e6}
function devTu(z){z=z.trim();if(!z||!devDa())return;DEV_VOR.push(z);devI=DEV_VOR.length;devZeig('> '+z,'ein');const [k,...a]=z.split(/\s+/),n=k.toLowerCase().replace('ö','oe'),d=Object.hasOwn(DEV,n)&&DEV[n];if(!d)return devZeig('Kenn ich nicht. „hilfe“ zeigt alles','weh');
  try{const r=d[1](...a);if(r!=null)devZeig(r)}catch(e){devZeig(String(e.message||e),'weh')}if(playing)hud(true)}
function devAuf(){if(!devDa()||!playing||BAT.an)return;if(!$('dev').hidden)return panel(null);panel('dev');if(!DEV_L.length)devZeig('Moin Dev. „hilfe“ zeigt alle Befehle, antippen geht auch.');if(!isTouch)$('devText').focus()}
$('devSchnell').innerHTML=['geld','alles','gott','tempo','loeffel','arm','mond','flug','zeit nacht','zeit tag','tanken','heil','raub','schrauben','pass','fps','info','aus','hilfe'].map(k=>`<button type="button" data-dev="${k}">${k}</button>`).join('');
$('devSchnell').onclick=e=>{const b=e.target.closest('[data-dev]');if(b)devTu(b.dataset.dev)};
$('devZeile').onsubmit=e=>{e.preventDefault();const z=$('devText').value;$('devText').value='';devTu(z)};$('devZu').onclick=()=>panel(null);
$('devText').onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'||e.code==='Backquote'){e.preventDefault();panel(null)}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();devI=clamp(devI+(e.key==='ArrowUp'?-1:1),0,DEV_VOR.length);e.target.value=DEV_VOR[devI]||''}};
addEventListener('keydown',e=>{if(e.code==='Backquote'&&!e.repeat&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&devDa()&&playing){e.preventDefault();devAuf()}});
$('bDev').onclick=e=>{e.currentTarget.blur();devAuf()};let devWar=false;const devKnopf=()=>{const da=devDa();if(devWar&&!da){/* abgemeldet: Konsole zu, Cheats aus */if(!$('dev').hidden)panel(null);DEV_L.length=0;$('devAus').textContent='';if(!NET.gast&&!frei())Object.assign(cheat,OHNE)}devWar=da;$('bDev').hidden=!da;$('bDevS').hidden=!da||!playing||BAT.an};
/* Eigener Knopf oben im Bild, nur wenn „Dev“ angemeldet ist */
$('bDevS').onclick=e=>{e.currentTarget.blur();devAuf()};setInterval(devKnopf,1000);
