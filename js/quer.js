/* ---------- Handy: sofort quer, egal wie man es hält ----------
   Läuft als Letztes im <head>. iPhones lassen keine Webseite den Bildschirm drehen, darum steckt das Spiel am Handy in einem Rahmen (iframe), und der wird hochkant um 90 Grad gedreht.
   Größe, Media Queries und Fingerpositionen stimmen im Rahmen von allein. Dreht jemand das Handy wirklich, richtet sich nur der Rahmen neu aus, geladen wird nichts. Aus geht es mit G.quer (grafik.js).
   Der Rahmen füllt den ganzen Bildschirm, auch neben Kamera und Home-Balken. Im Rahmen ist env(safe-area-…) 0, darum bekommt die Seite darin die Ränder als --sat, --sar, --sab, --sal (style.css), passend mitgedreht */
(()=>{
  const touch=matchMedia('(pointer:coarse)').matches||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1;
  if(window.top!==window){try{parent.querRand(document)}catch(e){}return}
  if(!touch||Math.min(screen.width,screen.height)>=700||location.protocol==='file:')return;
  const u=new URL(location.href);u.searchParams.set('quer','1'); // gleiche Adresse im Rahmen verbietet der Browser
  const q=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  /* plaintext verschluckt den Rest der Seite, sonst liefe das Spiel zweimal */
  document.write('<style>html,body{margin:0!important;padding:0!important;height:100%;overflow:hidden!important;background:#1f1a15!important}#quer{position:fixed;border:0;transform-origin:0 0;background:#1f1a15}#rand4{position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}</style><div id="rand4"></div><iframe id="quer" title="Drecksloch" allow="fullscreen; gamepad; autoplay; clipboard-write; web-share; screen-wake-lock" src="'+q(u.href)+'"></iframe><plaintext style="display:none">');
  const an=()=>{try{const p=(localStorage.getItem('dreckspatz-profil')||'').replace(/[^a-z0-9]/g,''),g=JSON.parse(localStorage.getItem(p?'dreckspatz@'+p+'-grafik':'dreckspatz-grafik')||'null');return!g||g.quer!==false}catch(e){return true}};
  /* Hochkant? Es zählt das Fenster. Nur beim Tippen nicht: Die Tastatur macht es flach, dann bleibt alles, wie es war */
  const tippt=()=>{try{return/INPUT|TEXTAREA/.test(document.getElementById('quer').contentDocument.activeElement.tagName)}catch(e){return false}};
  let warHoch=innerHeight>innerWidth;const hoch=()=>innerHeight>innerWidth?warHoch=true:warHoch&&tippt()&&screen.width<=screen.height||(warHoch=false);
  /* Als App meldet Safari die Höhe manchmal ohne Statusleiste, dann bliebe unten ein Streifen (wie bildHoehe in basis.js) */
  const hoehe=()=>{const a=innerHeight,w=innerWidth,s=screen;if(navigator.standalone!==true)return a;const v=Math.abs(w-s.width)<3?s.height:Math.abs(w-s.height)<3?s.width:0;return v>a&&v-a<130?v:a};
  let alt='',rand=[0,0,0,0];
  window.querRand=d=>['--sat','--sar','--sab','--sal'].forEach((n,i)=>d.documentElement.style.setProperty(n,rand[i]+'px'));
  const legen=()=>{const f=document.getElementById('quer'),r=document.getElementById('rand4');if(!f||!r)return;const c=getComputedStyle(r),[o,re,u,l]=['Top','Right','Bottom','Left'].map(s=>parseFloat(c['padding'+s])||0),b=innerWidth,h=hoehe(),d=hoch()&&an(),k=[b,h,d,o,re,u,l].join();if(k===alt)return;alt=k;
    document.documentElement.style.setProperty('height',h+'px','important');
    f.style.width=(d?h:b)+'px';f.style.height=(d?b:h)+'px';f.style.top=0;f.style.left=(d?b:0)+'px';f.style.transform=d?'rotate(90deg)':'none';
    rand=d?[re,u,l,o]:[o,re,u,l];try{querRand(f.contentDocument)}catch(e){}};
  legen();for(const e of ['resize','orientationchange','storage','pageshow'])addEventListener(e,()=>{legen();setTimeout(legen,300)});setInterval(()=>{legen();if((scrollX||scrollY)&&!tippt())scrollTo(0,0)},700);
})();
