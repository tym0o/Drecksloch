/* ---------- Erz: abbauen, verladen, verkaufen. Dazu Außenlager, Tieflader und Übersichtskarte ----------
   Erz kommt als Stein raus (brecher.js, s.art ist die Sorte) und fährt mit denselben Maschinen mit. Jede Welt hat eigene Vorkommen (ADERN). Voller Preis am Erzankauf, 60 % im roten Brecher oder auf dem Laster.
   Gespeichert: W.erz=[verkaufte m³ je Sorte], W.abbau (Brocken insgesamt), W.lager (1, wenn schon mal jemand am Außenlager war) */
const ERZ_TEIL=.45,ERZ_BRECH=.6,TIEF_PREIS=250;
const kraftVon=m=>m.cap*(1+S.lv[0]*.25),erzKann=a=>frei()||kraftVon(ex.m)>=ERZ[a].kraft-.001;
const erzBis=m=>{let n=ERZ[1];for(const e of ERZ)if(e&&kraftVon(m)>=e.kraft-.001&&e.kraft>n.kraft)n=e;return n.name};
const erzListe=()=>Array.isArray(W.erz)&&W.erz.length===ERZ.length?W.erz:W.erz=ERZ.map((_,i)=>Array.isArray(W.erz)&&Number.isFinite(W.erz[i])?W.erz[i]:0),erzSumme=()=>erzListe().reduce((a,b)=>a+b,0);
const erzWert=(s,q=1)=>ERZ[s.art].preis*s.v0*q;
let erzWarn=0;
/* Wie zäh ist das Erz für den Bagger, der gerade gräbt */
function erzHart(a){if(erzKann(a))return ERZ[a].hart;if(time>erzWarn){erzWarn=time+6;toast(ERZ[a].name+' ist zu hart. Größerer Löffel, stärkerer Bagger oder Dynamit',3.2)}return 60}
/* Beim Verkaufen: ganz oder im Brecher */
let erzGeld=0,erzVol=0,erzT=0,erzName='';
function erzVerkauft(s,q){const l=erzListe();l[s.art]+=s.v0;erzGeld+=erzWert(s,q);erzVol+=s.v0;erzName=erzName&&erzName!==ERZ[s.art].name?'Erz':ERZ[s.art].name;erzT=.9;changed=true}

/* ---- Bauten: Erzankauf auf dem Bauhof, Außenlager, Schilder an den Adern ---- */
const erzG=new THREE.Group(),lagerG=new THREE.Group();let lagerS=null;
{const g=new THREE.Group(),r=M.rd,d=M.dk,s=M.st;g.position.set(ANKAUF.x,0,ANKAUF.z);
  for(const q of [-1,1]){box(13,.16,.35,M.gold,g,0,.08,q*4);box(.35,.16,8.3,M.gold,g,q*6.4,.08,0);box(.4,4.4,.4,s,g,q*6,2.2,-5);cyl(.12,2.4,d,g,q*6.4,1.2,4.2,'y')}
  box(13,.6,.6,M.y,g,0,4.4,-5);seebox(g,{w:11,h:3.4,d:4,farbe:0x2a5d92,x:0,y:0,z:-8.2,nr:'ERZ 4411 0'});for(const x of [-4.8,4.8])box(.22,3.6,.22,M.dk,g,x,1.8,-6.1);box(11.2,.24,.3,M.y,g,0,3.45,-6.05);box(11.4,.25,4.5,M.wh,g,0,3.5,-8.2);box(3,2.6,.15,d,g,-2.5,1.4,-6.15);box(1.5,1.1,.1,M.gl,g,2.8,2,-6.15);
  cyl(.8,5.2,M.wh,g,7.4,2.6,-8.4,'y',18);cyl(.45,1.4,r,g,7.4,5.8,-8.4,'y',14);const t=sign('Erzankauf',0,5.6,-4.9,1.9);g.add(t);const t2=sign('Erzankauf',0,5.6,-5.1,1.9);t2.rotation.y=Math.PI;g.add(t2);shade(g);erzG.add(g);
  const l=lagerG;
  seebox(l,{w:6,h:2.6,d:2.5,farbe:0xb4601f,x:-9,y:.05,z:7.4,ry:Math.PI,tuer:1.9,nr:'LAG 8120 3'});box(1.2,.9,.1,M.gl,l,-8,1.6,6.1);cyl(1,3.6,M.wh,l,-2,1.25,7.4,'x',20);for(const x of [-3.2,-.8])box(.3,.6,1.6,d,l,x,.3,7.4);box(.9,1.9,.7,r,l,1,1.1,6.6);box(.92,.45,.74,M.wh,l,1,1.9,6.6);
  const b=sign('Tanke',-.5,3.1,6.2,.7);b.rotation.y=Math.PI;l.add(b);shade(l);erzG.add(l);
  scene.add(erzG);fest(g);buendeln(l)}
/* Beim Weltwechsel: Lager hinstellen, Schilder an die Adern */
function erzDress(){erzZiel=null;lagerG.position.set(LAGER.x,LAGER.y,LAGER.z);if(lagerS)lagerG.remove(lagerS);lagerS=sign(LAGER.name,-9,3.5,6.2,1.1);lagerS.rotation.y=Math.PI;lagerG.add(lagerS);
  for(const f of erzSch){erzG.remove(f);f.traverse(o=>{if(o.geometry)o.geometry.dispose()})}erzSch.length=0;
  for(const v of ADERN){const f=new THREE.Group(),w=Math.atan2(-v.x*.2,-40),x=v.x+Math.sin(w)*(v.r+3),z=v.z+Math.cos(w)*(v.r+3);f.position.set(x,h0[cell(x,z)],z);cyl(.07,2.2,M.wood,f,0,1.1,-.08,'y',8);const q=sign(ERZ[v.art].name,0,2.1,0,.62);q.rotation.y=Math.PI;f.add(q);const p=new THREE.Mesh(gestein(2,v.art),mat(ERZ[v.art].farbe,{roughness:.5,metalness:v.art>3?.5:.1}));p.scale.setScalar(.45);p.position.set(.9,.2,0);f.add(p);shade(f);v.schild=f;erzG.add(f);erzSch.push(f)}}
const erzSch=[];
const erzStrahl=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,110,16,1,true),new THREE.MeshBasicMaterial({color:0xffc21f,transparent:true,opacity:.26,depthWrite:false,fog:false,side:THREE.DoubleSide}));erzStrahl.visible=false;scene.add(erzStrahl);
let erzZiel=null,erzTakt0=0,lagerT=0;

/* Kullert ein Brocken raus, gehört er in die Physik der Steine. Gäste bitten den Gastgeber darum */
function erzStein(a,v,x,y,z){const s=stein(x,y,z,v,(Math.random()-.5)*2.6,2.2+Math.random(),(Math.random()-.5)*2.6);if(!s)return false;s.art=a;W.abbau=(W.abbau||0)+1;changed=true;return true}
function erzTakt(dt){erzG.visible=playing;
  if((erzTakt0-=dt)<0){erzTakt0=.12;for(let a=1;a<ERZ.length;a++){if(erzMenge[a]<.6)continue;const m=Math.min(erzMenge[a],1.1),k=erzOrt[a],x=-H+k%N*C+(Math.random()-.5)*1.2,z=Z0+(k/N|0)*C+(Math.random()-.5)*1.2,y=h[k]+.8,v=m*ERZ_TEIL;
      if(NET.gast){netzSag({t:'erz',a,v:auf3(v),x:auf3(x),y:auf3(y),z:auf3(z)});erzMenge[a]-=m}else if(erzStein(a,v,x,y,z))erzMenge[a]-=m;else if(time>erzWarn){erzWarn=time+8;toast('Hier liegt schon alles voll. Erst mal Erz wegfahren',2.6)}else if(erzMenge[a]>40)erzMenge[a]=40}}
  if(!NET.gast)for(const s of steine){if(s.st!==FREI||!(Math.abs(s.x-ANKAUF.x)<=6.4&&Math.abs(s.z-ANKAUF.z)<=4.1&&s.y<=1.6||map===9&&Math.abs(s.x-ANKAUF2.x)<=6.4&&Math.abs(s.z-ANKAUF2.z)<=4.1&&s.y<=3.4))continue;s.st=0;for(let i=0;i<3;i++)puff(s.x,s.y+.3,s.z,1);if(s.art)erzVerkauft(s,1);else{erzGeld+=s.v0*10;erzT=.9;erzName=erzName||'Steine'}}
  if(erzT>0&&(erzT-=dt)<=0){if(erzGeld)earn(Math.round(erzGeld),erzVol?de(erzVol)+' m³ '+erzName+' verkauft!':'Schutt abgegeben');erzGeld=erzVol=0;erzName=''}
  if((lagerT-=dt)<0){lagerT=.5;const v=V[cur];if(!W.lager&&map!==9&&playing&&Math.hypot(v.x-LAGER.x,v.z-LAGER.z)<16){W.lager=1;changed=true;toast('Lager erreicht! Der Tieflader fährt jetzt auch hierher (Menü, Erz)',4)}for(const q of ADERN){const p=q.schild.position,y=hAt(p.x,p.z);if(Math.abs(p.y-y)>.03){p.y=y;q.schild.updateMatrixWorld(true)}}}
  erzStrahl.visible=!!erzZiel&&playing;if(erzZiel){erzStrahl.position.set(erzZiel.x,hAt(erzZiel.x,erzZiel.z)+50,erzZiel.z);const v=fuss.an?fuss:V[cur];if(Math.hypot(v.x-erzZiel.x,v.z-erzZiel.z)<erzZiel.r+5){toast(ERZ[erzZiel.art].name+' erreicht',2);erzZiel=null}}}

/* ---- Tieflader: bringt die eigene Maschine zwischen Bauhof und Außenlager hin und her ---- */
function tieflader(hoch){if(!playing)return;const v=V[cur];if(fuss.an)return toast('Erst einsteigen');if(v.fest)return toast('Die steckt fest. Erst rausziehen');if(hoch&&!W.lager&&!frei())return toast('Da muss erst mal einer hinfahren');const c=frei()?0:preis(TIEF_PREIS);if(S.cash<c&&!frei())return toast('Der Tieflader kostet '+eur(c));
  const p=hoch?[LAGER.x-10+cur%4*6.5,LAGER.z-5+(cur>3?6:0),1.57]:HOME()[cur];const platz=kasten({x:p[0],z:p[1],yaw:p[2],g:v.g},STOSS[cur]);if(V.some((o,i)=>o!==v&&kastenStoss(platz,kasten(o,STOSS[i]))))return toast('Der Platz ist gerade besetzt');
  if(rope&&(rope.a===v||rope.b===v))rope=null;v.x=p[0];v.z=p[1];v.yaw=p[2];v.v=v.w=v.soft=v.sunk=0;v.gy=undefined;v.y=hAt(v.x,v.z)+.4;if(cur===2)v.air=v.vy=v.pitch=0;orb.yaw=v.yaw;look.set(v.x,v.y+1.4,v.z);cabO.neu=true;if(c)S.cash-=c;changed=true;panel(null);beep([180,180,240],.2,'sawtooth',.1);toast(hoch?'Abgeladen: '+LAGER.name:'Zurück auf dem Bauhof',2);hud(true)}

/* ---- Liste im Menü ---- */
function erzRest(v){let m=0;const q=Math.ceil(v.r*1.2/C),i0=Math.round((v.x+H)/C),j0=Math.round((v.z-Z0)/C);for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const k=(j0+j)*N+i0+i;if(ea[k]===v.art)m+=Math.max(0,eo[k]-eu[k])}return clamp(m*C*C/(v.menge||1),0,1)}
function erzMalen(){const b=$('erzListe');if(!b)return;
  const l=erzListe(),o=V[cur];b.innerHTML=`<div class="row"><span><b>Dein Bagger schafft alles bis ${frei()?'Smaragd':erzBis(ex.m)}</b><small>Härteres Erz braucht einen stärkeren Bagger, einen dickeren Löffel oder Dynamit. Brocken aufladen und am Erzankauf auf dem Bauhof abkippen. Im roten Brecher gibt es 60 %.</small></span></div>
  <div class="row"><span><b>Tieflader</b><small>Fährt die Maschine, in der du sitzt. ${frei()?'Umsonst':eur(preis(TIEF_PREIS))}</small></span><div class="welten"><button data-tl="1" ${W.lager||frei()?'':'disabled'}>${W.lager||frei()?'Zum Lager: '+LAGER.name:LAGER.name+': erst hinfahren'}</button><button data-tl="0">Zum Bauhof</button></div></div>`+postenZeilen()+
  ADERN.map((v,i)=>{const e=ERZ[v.art],r=Math.round(erzRest(v)*100);return`<div class="row"><span><b><i class="erz" style="background:#${e.farbe.toString(16).padStart(6,'0')}"></i>${e.name}, ${v.wo}</b><small>${eur(e.preis)} je m³ · ${r} % übrig · ${Math.round(Math.hypot(o.x-v.x,o.z-v.z))} m weg, ${(y=>y<0?-y+' m tief':y+' m hoch')(Math.round(h0[cell(v.x,v.z)]))}${erzKann(v.art)?'':' · Bagger zu schwach'}</small></span><button data-ez="${i}">${erzZiel===v?'Markierung weg':'Zeigen'}</button></div>`}).join('')+
  (erzSumme()>0?`<div class="row"><span><b>Verkauft</b><small>${ERZ.map((e,a)=>e&&l[a]?e.name+' '+de(l[a])+' m³':'').filter(Boolean).join(', ')}</small></span></div>`:'')}
$('erzListe').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.po)return postenReise(+b.dataset.po);if(b.dataset.tl)return tieflader(b.dataset.tl==='1');const v=ADERN[+b.dataset.ez];erzZiel=erzZiel===v?null:v;if(erzZiel){panel(null);if(!karte.art)karteUm(1)}else erzMalen()};
document.querySelector('[data-tab=erz]').addEventListener('click',erzMalen);

/* ---- Übersichtskarte: das Bild entsteht zeilenweise aus den Bodenfarben, oben ist Norden (vom Bauhof weg) ---- */
const KP=132,karte={art:1,j:0,t:0,bild:null,ctx:$('karte').getContext('2d'),c:document.createElement('canvas')};karte.c.width=karte.c.height=KP;
{const g=karte.c.getContext('2d');karte.g=g;karte.z=g.createImageData(KP,1)}
function karteUm(a=(karte.art+1)%3){karte.art=a;const c=$('karte');c.hidden=!a;c.classList.toggle('gross',a===2);c.width=c.height=a===2?560:264;$('bKarte').setAttribute('aria-pressed',!!a);karte.t=0}
function karteZeile(j){const q=(N-1)/(KP-1),d=karte.z.data,jj=Math.min(N-2,Math.round(j*q));for(let i=0;i<KP;i++){const k=jj*N+Math.min(N-2,Math.round(i*q)),o=(KP-1-i)*4,B=bodenWert(k),l=clamp(.45+.9*(B[3]*SUN.x+B[4]*SUN.y+B[5]*SUN.z),.3,1.35);
    if(wd[k]>.04){d[o]=52;d[o+1]=118;d[o+2]=158}else for(let c=0;c<3;c++)d[o+c]=255*Math.min(1,Math.sqrt(B[c])*l);d[o+3]=255}
  karte.g.putImageData(karte.z,0,KP-1-j)}
function karteBild(dt){if(!karte.art||!playing)return;for(let n=0;n<(karte.voll?2:8);n++){karteZeile(karte.j);if(++karte.j===KP){karte.j=0;karte.voll=!dirty.some(x=>x)}}if((karte.t-=dt)>0)return;karte.t=.15;
  const g=karte.ctx,w=g.canvas.width,f=w/264,X=x=>(H-x)/(2*H)*w,Y=z=>(1-(z-Z0)/(2*H))*w,punkt=(x,z,r,c)=>{g.beginPath();g.arc(X(x),Y(z),r*f,0,7);g.fillStyle=c;g.fill();g.lineWidth=1.6*f;g.strokeStyle='#1f1a15';g.stroke()};
  g.imageSmoothingEnabled=true;g.drawImage(karte.c,0,0,w,w);
  {for(const v of ADERN){punkt(v.x,v.z,erzZiel===v&&time%.6<.3?9:5.5,'#'+ERZ[v.art].farbe.toString(16).padStart(6,'0'));if(karte.art===2){g.font='700 15px Saira,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='rgba(31,26,21,.85)';g.strokeText(ERZ[v.art].name,X(v.x),Y(v.z)-17);g.fillStyle='#fff';g.fillText(ERZ[v.art].name,X(v.x),Y(v.z)-17)}}for(const p of [ANKAUF,LAGER,...(map===9?[ANKAUF2,...POSTEN.filter((_,i)=>i&&postenOffen(i))]:[]),...(REIHE.includes(map)?[PORTAL]:[]),...(SAEGE?[SAEGE]:[])]){g.fillStyle='#ffb700';g.strokeStyle='#1f1a15';g.lineWidth=1.6*f;g.fillRect(X(p.x)-5*f,Y(p.z)-5*f,10*f,10*f);g.strokeRect(X(p.x)-5*f,Y(p.z)-5*f,10*f,10*f)}}
  if(map===9&&karte.art===2){g.font='800 15px Saira,sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='rgba(31,26,21,.85)';g.fillStyle='#ffd76a';for(const p of [{name:'Bauhof',x:0,z:-40},...POSTEN.filter((_,i)=>postenOffen(i))]){g.strokeText(p.name,X(p.x),Y(p.z)+20);g.fillText(p.name,X(p.x),Y(p.z)+20)}}
  karteExtra(punkt,g,X,Y,f);const j=W.jetzt;if(j&&aufAn()&&aufStrahl.visible)punkt(aufStrahl.position.x,aufStrahl.position.z,7,'#4db4ff');V.forEach((v,i)=>{if(i!==cur)punkt(v.x,v.z,3,'#fff')});
  const v=fuss.an?fuss:V[cur],[fx,fz]=fwd(v.yaw);g.save();g.translate(X(v.x),Y(v.z));g.rotate(Math.atan2(-fx,fz));g.beginPath();g.moveTo(0,-11*f);g.lineTo(7*f,8*f);g.lineTo(0,4*f);g.lineTo(-7*f,8*f);g.closePath();g.fillStyle='#ff5a1f';g.fill();g.lineWidth=2*f;g.strokeStyle='#fff';g.stroke();g.restore()}
$('bKarte').onclick=e=>{karteUm();e.target.blur()};karteUm(karte.art);
