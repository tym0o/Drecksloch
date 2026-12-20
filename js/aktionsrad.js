/* ---------- Steuerung wie in einem richtigen Spiel ----------
   Vier Tasten reichen: F benutzt, was gerade da ist (auch ein- und aussteigen), E macht das Besondere der Maschine, Q halten öffnet das Aktionsrad mit allem anderen, C wechselt die Sicht.
   Die alten Einzeltasten gehen weiter, stehen aber nirgends mehr im Bild */
const arad=document.createElement('div');arad.id='arad';arad.className='hud';arad.hidden=true;arad.innerHTML='<div id="aradM"><b></b><small></small></div>';document.body.append(arad);
const AR={an:false,t:0,x:0,y:0,x0:0,y0:0,weit:false,l:[],w:null};
/* Was E gerade tut: [Name, Funktion] */
function extraTaste(){if(smIch)return smIch.hand2?[smIch.handK,()=>handbremse()]:null;if(fuss.an)return fuss.auf?null:['Winken',()=>winken()];if(rope)return['Seil ab',()=>winde()];if(cur===0)return[ex.loe?'Baggerlöffel':'Planierlöffel',()=>loeffelTaste()];if(cur===2)return['Tor setzen',()=>gate()];return['Seilwinde',()=>winde()]}
/* Was F gerade tut */
function nutzTaste(){if(smIch||fuss.auf)return['Absteigen',()=>ausEin()];if(hubDa)return[$('bHub').textContent||'Öffnen',()=>hubTaste()];if(fuss.an)return naechste()>=0||teFern(fuss)<4.4||pkNah(fuss)||smFern(fuss)?['Einsteigen',()=>ausEin()]:null;const v=V[cur];if(v.fest&&seilPartner())return['Rausziehen',()=>winde()];if(leer0(v)&&!v.fest)return['Tankwagen rufen',()=>right()];return['Aussteigen',()=>ausEin()]}
/* Alles Seltene im Rad: innen die Maschine, außen die Baustelle */
/* Diese darf man mehrmals hintereinander antippen */
const AR_OFT=['bPflHoch','bPflTief'];
const AR_IN=['bHebel','bMotor','bHand','bLicht','bCab','bLangsam','bSoll','bNoGate','bSeil','bUm'],AR_OUT=['bKran','bRad','bTeer','bBr','bDyn','bZuend','bPumpe','bPfl','bPflHoch','bPflTief','bTrGl','bTrWeg','bKarte','bPinsel','bSnd'];
function aradAuf(){if(AR.an||!playing||paused)return;AR.an=true;const eng=isTouch||innerWidth<760||innerHeight<600;arad.classList.toggle('eng',eng);arad.classList.toggle('tipp',isTouch);AR.t=performance.now();AR.weit=false;AR.x0=AR.x;AR.y0=AR.y;AR.w=null;ptr.down=false;arad.querySelectorAll('button,i').forEach(b=>b.remove());AR.l=[];const gr=Math.min(1,innerHeight/640,innerWidth/760);
  if(isTouch&&flott())document.querySelectorAll('#cars button').forEach((q,i)=>{const b=document.createElement('button');b.className='wagen'+(i===cur&&!fuss.an?' ist':'');b.setAttribute('aria-label',MNAME[i]);b.innerHTML=q.innerHTML;arad.append(b);AR.l.push({b,q,x:0,y:0})});
  [[fuss.an?[]:AR_IN,132],[isTouch?AR_OUT.filter(q=>q!=='bSnd'):AR_OUT,250]].forEach(([ids,r],ring)=>{if(eng)arad.append(document.createElement('i'));const da=ids.map($).filter(b=>b&&!b.hidden);da.forEach((q,i)=>{const a=-Math.PI/2+(i+(ring?.5:0))*6.283/da.length,b=document.createElement('button'),x=Math.cos(a)*r*1.22*gr,y=Math.sin(a)*r*.92*gr;b.tabIndex=-1;b.textContent=q.id==='bSnd'?(snd?'Ton aus':'Ton an'):q.textContent;if(ring)b.className='aus';if(q.id==='bMotor'?q.getAttribute('aria-pressed')==='true':q.id!=='bSnd'&&q.getAttribute('aria-pressed')==='true')b.classList.add('ist');if(!eng)b.style.transform=`translate(-50%,-50%) translate(${x|0}px,${y|0}px)`;arad.append(b);AR.l.push({b,q,x,y})})});
  arad.querySelector('b').textContent=smIch?smIch.name:fuss.an?'Zu Fuß':MNAME[cur];arad.querySelector('small').textContent=isTouch?'Antippen, daneben schließt':'Maus drauf, Q loslassen';arad.hidden=false}
function aradZu(tun){if(!AR.an)return;AR.an=false;arad.hidden=true;ptr.down=false;if(tun&&AR.w&&!paused)AR.w.q.click()}
const aradZeig=()=>{if(Math.hypot(AR.x-AR.x0,AR.y-AR.y0)>14)AR.weit=true;let w=null,bd=85;if(AR.weit)for(const o of AR.l){const d=Math.hypot(AR.x-innerWidth/2-o.x,(AR.y-innerHeight/2-o.y)*1.7);if(d<bd){bd=d;w=o}}if(w===AR.w)return;AR.w&&AR.w.b.classList.remove('nun');AR.w=w;if(w){w.b.classList.add('nun');beep([520],.02,'sine')}};
for(const t of ['pointermove','pointerdown','pointerup','mousedown','mouseup','click','contextmenu','wheel'])addEventListener(t,e=>{if(t==='pointermove'||t==='pointerdown'){AR.x=e.clientX;AR.y=e.clientY}if(!AR.an||!e.isTrusted||isTouch)return;e.stopImmediatePropagation();e.preventDefault();if(t==='pointermove')aradZeig();else if(t==='pointerdown'){AR.weit=true;aradZeig()}else if(t==='click')aradZu(true)},{capture:true,passive:false});
/* Handy und iPad: große Felder zum Antippen, auf schmalen Bildschirmen als Liste statt im Kreis */
arad.onclick=e=>{if(!isTouch)return;const o=AR.l.find(o=>o.b===e.target.closest('button'));if(o&&AR_OFT.includes(o.q.id))return o.q.click();AR.w=o||null;aradZu(true)};
$('bMehr').onclick=e=>{e.currentTarget.blur();aradAuf()};
/* Kurz getippt bleibt das Rad offen, gehalten wählt das Loslassen */
addEventListener('keyup',e=>{if(e.code==='KeyQ'&&AR.an&&(AR.w||performance.now()-AR.t>260))aradZu(true)});
addEventListener('keydown',e=>{if(!AR.an||e.repeat)return;if(e.code==='Escape'||e.code==='KeyQ'&&performance.now()-AR.t>260){e.stopImmediatePropagation();e.preventDefault();aradZu(false)}},true);addEventListener('blur',()=>aradZu(false));
function radTaste(c){if(c==='KeyQ')aradAuf();else if(AR.an)return;else if(c==='KeyF'){const a=nutzTaste();if(a)a[1]();else if(fuss.an)ausEin()}else if(c==='KeyE'){const a=extraTaste();if(a)a[1]()}else if((c==='KeyW'||c==='KeyS')&&!fuss.an&&!(cur===0&&isPro())){const v=V[cur];if(v.aus&&!leer0(v))motor();if(v.hand)handbremse()}}
/* Tastenleiste unten rechts: zeigt nur, was gerade geht. Tipps bekommen kleine Tastenkappen */
const dreh=document.createElement('div');dreh.id='dreh';dreh.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/></svg><b>Dreh dein Handy</b><span>Gebaggert wird quer</span>';document.body.append(dreh);
const tasten=document.createElement('div');tasten.id='tasten';$('ctx').prepend(tasten);let tastK='';
/* Hochkant am Handy ist zu eng: Hinweis zum Drehen, so lange steht das Spiel (außer im Mehrspieler) */
const hochkant=()=>isTouch&&!istTablet&&innerHeight>innerWidth;
function tastenleiste(){if(!playing)return;if(isTouch&&!paused&&!fuss.an&&Math.hypot(joy.x,joy.y)>.4){const v=V[cur];if(v.aus&&!leer0(v))motor();if(v.hand&&!(cur===0&&isPro()))handbremse()}document.body.classList.toggle('loe',!!ex.loe&&cur===0&&!fuss.an);const e=nutzTaste(),f=extraTaste(),l=[e&&['F',e[0],e[1]],f&&['E',f[0],f[1]],!isTouch&&['Q','Aktionen'],!isTouch&&!fuss.an&&['C','Sicht']].filter(Boolean),k=l.map(q=>q[1]).join()+isTouch;if(k===tastK)return;tastK=k;tasten.replaceChildren(...l.map(([t,n],i)=>{if(isTouch){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{if(paused)return;const a=i||!e?extraTaste():nutzTaste();if(a)a[1]();tastenleiste()};return b}const s=document.createElement('span'),d=document.createElement('kbd');d.textContent=t;s.append(n,d);return s}))}
const kappen=t=>t.replace(/[&<>]/g,c=>'&#'+c.charCodeAt(0)+';').replace(/(?<![\p{L}\d;&#])(W A S D|Leertaste|Maustaste|Maus halten|Shift|Esc|[A-Z](?: [A-Z])?)(?![\p{L}\d]):?/gu,'<kbd>$1</kbd>');
setInterval(tastenleiste,200);
