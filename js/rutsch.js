/* ---------- Erdrutsche ----------
   Gewachsene Erde hält senkrecht, aber nicht ewig: Wer mit dem Bagger eine Wand höher als RU_HOCH stehen lässt (bei Nässe RU_NASS), dem kommt sie runter. Erst rieselt es (rutsch.druck), dann knackt es (rutsch.warn), dann rutscht ein Keil ab (rutsch.t).
   Nichts verschwindet: Was oben fehlt, liegt unten. Straßen, Trassen, Bauprojekte, Gebäude, Bauhof, Fels und Sand bleiben verschont. Rechnet nur der Gastgeber.
   Wer davor steht, ist verschüttet (v.zu): Mit Gas wühlt man sich in ein paar Sekunden frei (wuehl in winde.js), schneller geht es mit Winde oder Bagger.
   Soll nicht nerven: lange Vorwarnung, danach drei Minuten Ruhe, abschaltbar (G.rutsch) */
const RU_HOCH=3.3,RU_NASS=2.7,RU_WEIT=3.2,rutsch={w:null,druck:0,s:null,warn:0,t:0,pause:0,p:0};
const ruSag=(t,d)=>{toast(t,d);if(NET.an)netzSag({t:'toast',x:t})};
const ruFest=k=>k<0||fix[k]||road[k]||ea[k]||bio[k]!==0||dkN&&dk[k]>-50||kiesHier(k);
/* Abstand zu einer abgesteckten Trasse */
const ruTrasse=(x,z)=>(W.trassen||[]).some(t=>t.p.some((a,i)=>{const b=t.p[i+1]||a,dx=b[0]-a[0],dy=b[1]-a[1],u=clamp(((x-a[0])*dx+(z-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a[0]-dx*u,z-a[1]-dy*u)<7}));
const ruTabu=(x,z)=>!inMap(x,z,-9)||hofD(x,z)<9||ruTrasse(x,z)||pjL.some(r=>r.zonen.some(q=>q&&pjIn(q,x,z,5)))||BAUTEN.some(o=>Math.hypot(o.x-x,o.z-z)<Math.hypot(o.l,o.b)+6);
/* Steht hier eine Wand, die der Spieler gegraben hat? Liefert Kante, Richtung nach unten und Höhe */
function ruWand(x,z){const k=cell(x,z);if(ruFest(k)||loose[k]>1.5)return null;const e=1.6,g=(a,b)=>{const q=cell(x+a,z+b);return q<0?h[k]:h[q]},dx=g(-e,0)-g(e,0),dy=g(0,-e)-g(0,e),l=Math.hypot(dx,dy);if(l<1)return null;
  const ux=dx/l,uz=dy/l,f=cell(x+ux*RU_WEIT,z+uz*RU_WEIT);if(f<0||fix[f]||road[f]||h[f]>h0[f]-1.2||wd[f]>.6)return null;const hoch=h[k]-h[f];return hoch>=(wetter.nass>.4?RU_NASS:RU_HOCH)?{x,z,ux,uz,hoch,y:(h[k]+h[f])/2,fuss:h[f]}:null}
/* Mitte der Schaufel, wenn gerade gegraben wird. Bei Mitspielern zählt, ob sie am Boden ist */
function ruSchaufel(){if(netzMein(ex))return ex.tip&&[ex.tip[0],ex.tip[2]];lv.set(1.2,.3,0).applyMatrix4(bk.matrixWorld);return lv.y<hAt(lv.x,lv.z)+.8?[lv.x,lv.z]:null}
function ruSuche(){const o=ruSchaufel();if(!o)return null;let best=null;for(let i=0;i<14;i++){const a=Math.random()*6.283,d=.8+Math.random()*4.5*Math.sqrt(ex.g),s=ruWand(o[0]+Math.cos(a)*d,o[1]+Math.sin(a)*d);if(s&&(!best||s.hoch>best.hoch))best=s}return best&&!ruTabu(best.x,best.z)?best:null}
const ruKrume=(s,n)=>{for(let i=0;i<n;i++){const q=(Math.random()-.5)*5,x=s.x+s.ux*.5-s.uz*q,z=s.z+s.uz*.5+s.ux*q;clump(x,hAt(x,z)+.2,z,s.ux*(1+Math.random()),.3,s.uz*(1+Math.random()),0,.06+Math.random()*.12)}};
/* Lage zur Bruchkante: a nach unten hin, b zur Seite */
const ruLage=(s,x,z)=>[(x-s.x)*s.ux+(z-s.z)*s.uz,(z-s.z)*s.ux-(x-s.x)*s.uz];
function ruLos(s){s.L=2.6+Math.random()*1.4+(s.hoch-2)*.9;rutsch.s=s;rutsch.t=RU_DAU;rutsch.vol=0;const l=nah(s.x,s.z,90);rausch(150,45,2.2,1.1*l,{typ:'lowpass',q:.6});rausch(420,90,1.3,.5*l,{q:.5});klang(58,30,1.1,.5*l);changed=true}
const RU_DAU=1.1;
/* Ein Stück vom Rutsch: Der Keil über der Gleitfläche wandert vor die Wand */
function ruStueck(dt){const s=rutsch.s,weg=s.hoch/RU_DAU*1.25*dt;let v=0;const mi=[0,0,0];
  feld(s.x,s.z,s.L+s.hoch*1.2,(k,x,z)=>{if(ruFest(k))return;const [a,b]=ruLage(s,x,z),y=s.y-(a-RU_WEIT*.5)*.5+(b/s.L)**2*s.hoch*.6;if(a>RU_WEIT*.6||h[k]-y<.02)return;const w=cut(k,y,weg);if(w<=0)return;v+=w;for(let i=0;i<3;i++)mi[i]+=(CM[i]-mi[i])*w/v;mob[k]=20});
  if(v<=0)return;rutsch.vol+=v;const n=10;for(let i=0;i<n;i++){const b=(Math.random()+Math.random()-1)*s.L,a=RU_WEIT*.8+Math.random()*s.hoch*.9;pour(s.x+s.ux*a-s.uz*b,s.z+s.uz*a+s.ux*b,v/n,...mi)}
  for(let i=0;i<3;i++){const b=(Math.random()*2-1)*s.L*.8,x=s.x-s.uz*b,z=s.z+s.ux*b;clump(x,hAt(x,z)+.3,z,s.ux*(2+Math.random()*3),Math.random(),s.uz*(2+Math.random()*3),0,.12+Math.random()*.28,...mi)}
  if(Math.random()<.5){const b=(Math.random()*2-1)*s.L,a=Math.random()*3;puff(s.x+s.ux*a-s.uz*b,s.y+.5,s.z+s.uz*a+s.ux*b,2.4+Math.random()*1.6)}
  shake=Math.max(shake,.7*nah(s.x,s.z,40))}
/* Alles in Bahn schiebt es mit */
const ruDrin=(s,o,r)=>{const [a,b]=ruLage(s,o.x,o.z);return a>-.5&&a<RU_WEIT+s.hoch*1.1+r*.5&&Math.abs(b)<s.L+r*.4};
function ruSchub(dt){const s=rutsch.s;for(const v of V)if(netzMein(v)&&!v.air&&!(v.hoch>.3)&&ruDrin(s,v,v.rad)){v.kx=(v.kx||0)+s.ux*5*dt;v.kz=(v.kz||0)+s.uz*5*dt}
  if(fuss.an&&!fuss.auf&&!smIch&&fuss.luft<=0&&ruDrin(s,fuss,.4)){fuss.kx=s.ux*8;fuss.kz=s.uz*8;fuss.vy=4;fuss.luft=.01;toast('Uff! Dreck im Mund')}}
function ruEnde(){const s=rutsch.s;rutsch.s=null;rutsch.druck=0;rutsch.pause=hart()?60:180;let n=0;
  for(const v of V){if(v.air||v.hoch>.3||v.m&&v.m.schwimmt||cheat.fest||!ruDrin(s,v,v.rad))continue;n++;if(netzMein(v)){v.sunk=.85;ruZu(v)}else netzSag({t:'schub',i:flMid(v),d:[0,0,0,.85],frei:false})}
  if(!n)ruSag('Erdrutsch! '+Math.round(rutsch.vol)+' m³ sind runtergekommen',2.6)}
/* Verschüttet: v.zu merkt, wie hoch die Erde rundum liegt. Ist sie weg, ist die Maschine frei */
const ruRing=v=>{let s=0,n=0;for(let i=0;i<20;i++){const a=i*.314,d=v.rad*(i%2?.75:1.15),k=cell(v.x+Math.cos(a)*d,v.z+Math.sin(a)*d);if(k>=0){s+=h[k];n++}}return n?s/n:0};
function ruZu(v){v.zu={t:0,h:ruRing(v)};v.fest=true;v.v=0;if(V[cur]===v&&!fuss.an){toast(v===ex?'Verschüttet! Gas geben oder freigraben':'Verschüttet! Gib Gas, dann wühlst du dich raus',4);beep([200,140,90],.14,'sawtooth')}hud(true)}
function ruFrei(dt){for(const v of V){const q=v.zu;if(!q)continue;if(!netzMein(v)||(v.sunk||0)<.09){v.zu=null;if(q.gas)ruRaus(v);continue}
  q.t+=dt;if(q.t<2){q.h=ruRing(v);continue}if((q.p=(q.p||0)+dt)<.4)continue;q.p=0;if(q.h-ruRing(v)>.3){v.zu=null;ruRaus(v)}}}
function ruRaus(v){v.sunk=0;v.fest=false;changed=true;toast(NAME[V.indexOf(v)]+' ist frei!');beep([440,660,880]);hud(true)}
function rutschTakt(dt){ruFrei(dt);if(NET.gast)return;const r=rutsch;if(r.w!==W){Object.assign(r,{w:W,druck:0,s:null,warn:0,t:0,pause:3});for(const v of V)v.zu=null}
  if(r.t>0){r.t-=dt;ruStueck(dt);ruSchub(dt);if(r.t<=0)ruEnde();return}
  if(r.warn>0){const s=r.s;r.warn-=dt;if(Math.random()<dt*14)ruKrume(s,1);if(Math.random()<dt*4){const l=nah(s.x,s.z);rausch(900,200,.12,.3*l);klang(90,55,.2,.25*l)}
    if(r.warn<=0){const n=ruWand(s.x,s.z);if(n&&!ruTabu(n.x,n.z))ruLos(n);else{r.s=null;r.druck=0;r.pause=4}}return} // abgeböscht: nichts passiert
  if(G.rutsch===false||(r.pause-=dt)>0||(r.p+=dt)<.25)return;r.p=0;
  const s=playing?ruSuche():null;if(!s){r.druck=Math.max(0,r.druck-.02);return}
  r.druck+=.12+.12*Math.max(0,s.hoch-RU_HOCH);if(Math.random()<.5)ruKrume(s,2);
  if(r.druck>=1){r.s=s;r.warn=hart()?2.5:4;ruSag('Die Wand kommt runter! Weg da!',3.5);beep([300,220,300,220],.09,'square')}}
