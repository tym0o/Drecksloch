/* ---------- Drecksloch-Farming: Traktoren und Drescher ----------
   Blick nach +x, oben +y, rechts +z. Nullpunkt ist der Boden unter der Antriebsachse (Traktor hinten, Drescher vorn).
   Eine Maschine ist {root, d (Daten aus FAHRZEUGE), wh (Räder), lenk (Lenkgruppen), ...}. Die id steht im Spielstand und ändert sich nie.
   ps Leistung, t Gewicht in Tonnen, vmax km/h, L Radstand, sp halbe Spurweite, hh/hv Anhängepunkt hinten und vorn, tank in Litern */
const LK={};const lackFarbe=c=>LK[c]||(LK[c]=mat(c,{roughness:.38,lack:true}));
const FGR={fahrer:null};
const FAHRZEUGE=[
 {id:'mv75',kat:'traktor',marke:'Massig Vergaser',name:'Kurt 75',ps:75,t:3.4,vmax:34,tank:90,preis:21000,ton:1.15,laut:.95,text:'Rot, klein, unkaputtbar. Opa schwört drauf, und Opa hat meistens recht.',farbe:0xc8281c,felge:0xd9d5c9,L:2.15,rr:.74,rb:.42,fr:.5,fb:.28,sp:.82,stil:'rund',hl:1.75,hb:.72,kab:[1.35,1.45,1.3]},
 {id:'du130',kat:'traktor',marke:'Deutz-Unfair',name:'Agro-Tonne 130',ps:130,t:5.6,vmax:42,tank:180,preis:52000,ton:1,laut:1,text:'Giftgrün und giftig am Berg. Zieht den Nachbarn ab, bevor der den Schlüssel findet.',farbe:0x6db52c,felge:0xe8e6dc,L:2.5,rr:.9,rb:.54,fr:.64,fb:.42,sp:.93,stil:'kantig',hl:2.1,hb:.84,kab:[1.55,1.6,1.5]},
 {id:'fe240',kat:'traktor',marke:'Fendetta',name:'Vario-Tief 724',ps:240,t:8.4,vmax:50,tank:330,preis:104000,ton:.92,laut:1.05,text:'Stufenlos, lautlos, schamlos teuer. Im Dorf grüßen dich jetzt alle.',farbe:0x3c6b2f,felge:0xc22a1e,haube:0x44743a,L:2.85,rr:1,rb:.66,fr:.74,fb:.54,sp:1,stil:'schraeg',hl:2.4,hb:.92,kab:[1.7,1.7,1.62]},
 {id:'jr370',kat:'traktor',marke:'John Reh',name:'8370 Hirsch',ps:370,t:13.2,vmax:50,tank:520,preis:189000,ton:.82,laut:1.15,text:'Zwillingsreifen, Röhre im Dach, Geweih inklusive. Hier wird nicht geackert, hier wird umgezogen.',farbe:0x2f7a34,felge:0xf2c21b,L:3.1,rr:1.06,rb:.56,fr:.8,fb:.5,sp:1.02,zwilling:true,stil:'schraeg',hl:2.65,hb:1,kab:[1.8,1.75,1.7]},
 {id:'kd80',kat:'drescher',marke:'Klaas-Dieter',name:'Dominierer 80',ps:140,t:8.2,vmax:24,tank:250,preis:46000,cap:4200,ton:.95,laut:1.1,text:'Älter als dein Lehrer, drischt aber besser. Mit Sonnendach statt Klima.',farbe:0x9fbf3a,felge:0xc8281c,L:-3.3,rr:.86,rb:.6,fr:.5,fb:.34,sp:1.25,gr:.94},
 {id:'nh450',kat:'drescher',marke:'Neu Holländer',name:'Dreschflegel CX',ps:450,t:17,vmax:32,tank:800,preis:246000,cap:11500,ton:.78,laut:1.2,text:'Frisst Felder zum Frühstück. Der Korntank ist größer als deine erste Wohnung.',farbe:0xf0c419,felge:0xe9e4d6,L:-3.9,rr:1.02,rb:.85,fr:.66,fb:.5,sp:1.4,gr:1.14}];
const BAUF={}; // eigene Aufbauten, nach d.bau, siehe neue.js
const FZ=id=>FAHRZEUGE.find(q=>q.id===id);

/* ---- Teile, die viele Maschinen haben ---- */
/* Kabine mit echtem Innenraum: man sieht den Fahrer, das Lenkrad und den Sitz */
function tKabine(p,c,x,y,w,o={}){const [l,hh,b]=w,u=.34,s=o.schraeg??.16,holm=o.holm||M.dk,g=new THREE.Group();g.position.set(x,y,0);p.add(g);
  box(l,.1,b,M.dk,g,0,.05,0);for(const z of [-1,1]){const zz=z*(b/2-.03);ext([[-l/2,0],[l/2-.05,0],[l/2-.12,u],[-l/2,u]],.05,c,g,0,.05,zz,.01);
    stab(g,[-l/2+.03,u,zz],[-l/2+.1,hh,zz*.94],.04,holm);stab(g,[l/2-.05,.1,zz],[l/2-s,hh,zz*.94],.04,holm);stab(g,[-l*.06,u,zz],[-l*.06,hh,zz*.94],.028,holm);
    ext([[-l/2+.06,u+.04],[l/2-.12,u+.04],[l/2-s-.02,hh],[-l/2+.12,hh]],.015,GLAS,g,0,0,zz*.97,0);klotz(g,.16,.035,.03,M.dk,-l*.02,u+.16,zz*1.05);stab(g,[l/2-.2,u,zz*1.07],[l/2-.24,hh*.8,zz*1.04],.016,M.dk)}
  const vs=klotz(g,.015,hh-.16,b*.9,GLAS,l/2-s/2-.02,hh/2+.06,0);vs.rotation.z=Math.atan2(s,hh);klotz(g,.015,hh-u-.1,b*.88,GLAS,-l/2+.07,(hh+u)/2,0).rotation.z=-.06;
  ext([[-l/2-.04,0],[l/2+.06,0],[l/2+.1,.05],[l/2-.05,.17],[-l/2+.1,.2],[-l/2-.08,.1]],b+.12,o.dach||c,g,-s*.35,hh,0,.05);for(const z of [-1,1]){strahler(g,l/2-.02,hh+.02,z*b*.36);const h=strahler(g,-l/2-.08,hh+.02,z*b*.36)}
  cyl(.07,.16,BLINK,g,-l*.3,hh+.27,-b*.32,'y',12);
  klotz(g,.46,.12,.46,AN.schwarz,-l*.2,.42,0);klotz(g,.4,.3,.36,M.dk,-l*.2,.22,0);klotz(g,.12,.56,.44,AN.schwarz,-l*.2-.25,.72,0).rotation.z=.12;klotz(g,.3,.06,.1,AN.schwarz,-l*.2,.62,.28);cyl(.02,.2,M.rd,g,-l*.2+.14,.72,.28,'y',8);
  stab(g,[l*.3,.1,0],[l*.2,.62,0],.035,M.dk);const lr=bew(g,l*.19,.66,0);lr.rotation.z=1.05;const t=new THREE.Mesh(new THREE.TorusGeometry(.17,.018,8,22),M.dk);t.rotation.y=Math.PI/2;lr.add(t);for(const a of [0,2.1,4.2])stab(lr,[0,0,0],[0,Math.sin(a)*.16,Math.cos(a)*.16],.012,M.dk);
  for(const z of [-1,1]){stab(g,[l/2-.12,hh*.82,z*b*.47],[l/2+.06,hh*.82,z*(b*.5+.26)],.018,M.dk);box(.05,.34,.2,M.dk,g,l/2+.06,hh*.72,z*(b*.5+.3));klotz(g,.012,.28,.15,M.ch,l/2+.03,hh*.72,z*(b*.5+.3))}
  return{lr,sitz:[x-l*.2,y+.46,0],auge:[x-l*.02,y+1.18,0]}}
/* Dreipunkt: zwei Unterlenker und ein Oberlenker, die sich mitbewegen. Liefert die Gruppe, an der das Gerät hängt */
function dreipunkt(p,x,y,c,s=1){const a=bew(p,x,y,0);a.seite=s;for(const z of [-.36,.36]){stab(a,[0,0,z],[-.72*s,-.04,z*1.08],.045,M.dk);cyl(.06,.1,M.st,a,-.74*s,-.04,z*1.08,'z',10);stab(a,[-.4*s,0,z],[-.04*s,.6,z*.9],.026,M.ch)}stab(a,[.02*s,.5,0],[-.66*s,.44,0],.04,M.st);cyl(.05,.12,M.dk,a,-.66*s,.44,0,'z',10);return a}

function traktorBauen(v,d){const p=v.root,c=lackFarbe(d.farbe),hc=d.haube?lackFarbe(d.haube):c,f=lackFarbe(d.felge),{L,rr,fr,sp,hl,hb}=d,[kl,kh,kb]=d.kab,hy=rr*.98,kx=.12,x0=kx+kl/2-.1,x1=x0+hl,top=hy+.92+(rr-.74)*.5,fs=sp*.97;
  /* Rahmen, Getriebe, Achsen */
  box(L+.5,.34,.5,M.dk,p,L/2,fr+.16,0);box(1.1,.62,.62,M.st,p,.1,rr+.02,0);cyl(.17,sp*2-.2,M.dk,p,0,rr,0,'z',14);
  const va=bew(p,L,fr,0);v.vachse=va;cyl(.12,fs*2-.25,M.dk,va,0,0,0,'z',12);box(.36,.3,.5,M.st,va,0,.06,0);
  for(const z of [-1,1]){const lg=bew(va,0,0,z*fs);v.lenk.push(lg);if(d.raupe){raupe(v,p,z*sp,d,f);continue}cyl(.1,.36,M.dk,lg,0,0,-z*.06,'y',10);const r=reifen(lg,0,0,0,fr,d.fb,f);r.position.z=z*.06;if(z<0)r.rotation.y=0;v.wh.push(r);ext(bogen(fr+.05,fr+.085,.5,2.5,9),d.fb+.02,M.dk,lg,0,0,z*.06,.01);
    v.wh.push(reifen(p,0,rr,z*(sp+(d.zwilling?.02:0)),rr,d.rb,f));if(d.zwilling)v.wh.push(reifen(p,0,rr,z*(sp+d.rb+.1),rr,d.rb,f));
    const bb=d.rb+(d.zwilling?d.rb+.1:0)+.08;ext(bogen(rr+.07,rr+.13,.35,2.55,14),bb,c,p,0,rr,z*(sp+(d.zwilling?d.rb/2+.05:0)-.02),.02);ext([[-rr*.7,rr*.72],[rr*.75,rr*.72],[rr*.95,.2],[-rr*.9,.2]],.05,c,p,0,rr,z*(sp-d.rb/2-.06),.01);
    klotz(p,.05,.12,.24,RLICHT,-rr-.04,rr+rr*.62,z*(sp-.02));klotz(p,.05,.1,.12,BLINK,-rr-.04,rr+rr*.62,z*(sp+.2))}
  /* Haube */
  const yb=fr+.32,pr=d.stil==='rund'?[[x0,yb],[x1-.06,yb],[x1+.02,yb+.2],[x1,top-.3],[x1-.12,top-.1],[x1-.45,top],[x0,top+.02]]:d.stil==='kantig'?[[x0,yb],[x1-.04,yb],[x1+.04,yb+.16],[x1-.02,top-.3],[x1-.22,top-.16],[x0,top+.04]]:[[x0,yb],[x1-.02,yb],[x1+.1,yb+.14],[x1-.06,top-.46],[x1-.5,top-.2],[x0+.3,top+.03],[x0,top+.06]];
  ext(pr,hb,hc,p,0,0,0,d.stil==='rund'?.12:.07);box(hl*.86,.5,hb*.82,M.dk,p,x0+hl*.46,yb-.16,0);
  const gx=x1+.02,gh=top-yb-.36;box(.06,gh,hb*.66,M.dk,p,gx,yb+.12+gh/2,0);for(let i=0;i<6;i++)klotz(p,.03,.02,hb*.6,M.st,gx+.04,yb+.16+i*gh/6,0);for(const z of [-1,1]){const l=box(.07,.13,.2,WLICHT,p,gx+.01,yb+gh*.78,z*hb*.31);l.rotation.y=-z*.25;
    const lx=x0+hl*.46;ext([[-hl*.3,-.16],[hl*.28,-.16],[hl*.24,.14],[-hl*.3,.14]],.03,AN.schwarz,p,lx,yb+.3,z*(hb/2+.005),.005);for(let i=0;i<9;i++)klotz(p,.03,.2,.012,M.st,lx-hl*.24+i*hl*.055,yb+.29,z*(hb/2+.024));
    schrift(p,d.marke.toUpperCase(),hl*.72,.19,x0+hl*.42,top-.22,z*(hb/2+.02),z>0?0:Math.PI,'#f4f0e6');schrift(p,d.name,hl*.5,.12,x0+hl*.34,top-.4,z*(hb/2+.02),z>0?0:Math.PI,'#f4f0e6')}
  /* Auspuff, Luftansaugung, Tritte, Tank */
  if(d.ps>200){stab(p,[x0+.04,top-.1,kb/2-.06],[x0-.02,hy+kh+.5,kb/2-.1],.06,AN.schwarz);cyl(.075,.5,M.ch,p,x0+.04,top+.35,kb/2-.06,'y',12)}else{cyl(.05,.75,AN.schwarz,p,x0+hl*.62,top+.36,hb*.24,'y',12);cyl(.085,.36,AN.schwarz,p,x0+hl*.62,top+.3,hb*.24,'y',12);const k=cyl(.052,.14,M.ch,p,x0+hl*.62-.03,top+.78,hb*.24,'y',12);k.rotation.z=.6}
  cyl(.1,.26,M.dk,p,x0+hl*.35,top+.12,-hb*.2,'y',14);cyl(.14,.06,M.dk,p,x0+hl*.35,top+.27,-hb*.2,'y',14);
  for(const z of [-1,1]){const tz=z*(kb/2+.1);ext([[-.28,-.2],[.4,-.2],[.4,.2],[-.28,.2]],.3,z>0?c:M.dk,p,x0+.1,hy-.22,z*(kb/2-.1),.05);for(let i=0;i<3;i++)klotz(p,.32,.035,.2,M.st,x0-.06,hy-.5+i*.24-.1,tz+z*.05*(2-i));stab(p,[x0+.18,hy-.4,tz],[x0+.14,hy+.5,tz],.016,M.ch)}
  Object.assign(v,(d.offen?tOffen:tKabine)(p,c,kx,hy+.16,d.kab,{dach:d.stil==='schraeg'?hc:M.wh,schraeg:d.stil==='schraeg'?.26:.14,holm:M.dk}));
  if(d.id==='jr370'){for(const z of [-1,1])for(const [a,b,e] of [[[.1,0,.1],[.0,.22,.32],.03],[[0,.22,.32],[.14,.48,.36],.024],[[.03,.24,.33],[-.14,.4,.46],.02]])stab(p,[x1-.3+a[0],top-.2+a[1],z*a[2]*1.2],[x1-.3+b[0],top-.2+b[1],z*b[2]*1.2],e,M.bone)} // kleines Geweih auf der Haube
  if(d.id==='mv75'){box(.5,.05,.36,M.wood,p,-rr-.1,hy+.34,0)} // Opas Brotzeitbrett
  /* Frontgewicht, Zugmaul, Hydraulikanschlüsse */
  v.fgew=new THREE.Group();p.add(v.fgew);for(let i=0;i<6;i++)box(.2,.34,hb/6.6,i%2?M.dk:AN.grau,v.fgew,x1+.16,yb-.06,(i-2.5)*hb/6.4);
  box(.3,.2,.24,M.dk,p,-.62,rr*.62,0);cyl(.035,.26,M.ch,p,-.72,rr*.66,0,'y',10);for(let i=0;i<4;i++){cyl(.025,.06,i%2?M.rd:M.y,p,-.6,rr+.28,-.15+i*.1,'x',8)}
  for(const z of [-.12,.12])schlauch(p,[[-.6,rr+.28,z],[-.82,rr+.12,z],[-.86,rr-.16,z*1.4]],.018);
  v.hub=dreipunkt(p,-.5,rr*.66,c);v.hh=-1.24;v.hvx=x1+.84;v.hhy=rr*.62;v.kugel=-.74;
  v.lang=[-rr-.75,x1+.3];v.breit=sp+d.rb/2+(d.zwilling?d.rb+.1:0)+.05;v.auspuff=d.ps>200?[x0-.02,hy+kh+.55,kb/2-.1]:[x0+hl*.62,top+.85,hb*.24];v.hoch=hy+kh+.4}

function drescherBauen(v,d){const p=v.root,c=lackFarbe(d.farbe),f=lackFarbe(d.felge),g=d.gr,{L,rr,fr,sp}=d,w=1.5*g,gross=d.cap>6000;
  /* Räder: vorn Antrieb, hinten Lenkung */
  cyl(.2,sp*2-.2,M.dk,p,0,rr,0,'z',14);for(const z of [-1,1]){v.wh.push(reifen(p,0,rr,z*sp,rr,d.rb,f));box(.5,.9,.14,M.dk,p,0,rr+.3,z*(sp-d.rb/2-.12))}
  const va=bew(p,L,fr,0);v.vachse=va;box(.24,.24,sp*1.6,M.dk,va,0,.1,0);for(const z of [-1,1]){const lg=bew(va,0,0,z*sp*.86);v.lenk.push(lg);v.wh.push(reifen(lg,0,0,0,fr,d.fb,f))}
  /* Rumpf */
  const y0=rr*.9,y1=y0+1.55*g,xr=L-1.25*g;box(-L+1.5,.3,w*.8,M.dk,p,L/2,y0+.02,0);
  ext([[.75*g,y0],[.95*g,y0+.5*g],[.95*g,y1],[L*.55,y1],[xr+.35,y1-.2*g],[xr,y0+.75*g],[xr+.25,y0+.1],[L*.6,y0]],w*1.28,c,p,0,0,0,.09);
  for(const z of [-1,1]){const zz=z*(w*.64+.01);ext([[.5*g,y0+.22],[.5*g,y1-.3],[-1.45*g,y1-.3],[-1.6*g,y0+.22]],.035,c,p,0,0,zz,.02);ext([[-1.7*g,y0+.22],[-1.55*g,y1-.3],[xr+.7,y1-.42*g],[xr+.45,y0+.5]],.035,c,p,0,0,zz,.02);
    for(let i=0;i<7;i++)klotz(p,.8*g,.035,.02,M.dk,xr+1.25*g,y0+.55+i*.085*g,zz+z*.03);klotz(p,2*g,.1,.02,AN.schwarz,-.55*g,y0+.36,zz+z*.03);
    schrift(p,d.marke.toUpperCase(),2.1*g,.36*g,-.5*g,y1-.62*g,zz+z*.04,z>0?0:Math.PI,gross?'#1b3a66':'#f4f0e6');schrift(p,d.name,1.3*g,.2*g,-.5*g,y1-.95*g,zz+z*.04,z>0?0:Math.PI,gross?'#1b3a66':'#f4f0e6')}
  /* Korntank mit Klappen, Motorhaube, Auspuff, Leiter */
  ext([[.3*g,0],[-1.6*g,0],[-1.75*g,.42*g],[.42*g,.42*g]],w*1.02,c,p,0,y1-.02,0,.03);const kt=v.tankG=new THREE.Group();kt.position.set(-.65*g,y1+.36*g,0);p.add(kt);klotz(kt,1.95*g,.02,w*.94,AN.schwarz,0,.01,0);
  for(const s of [-1,1]){const k=klotz(kt,2*g,.5*g,.03,c,0,.22*g,s*(w*.56));k.rotation.x=s*.42;const q=klotz(kt,.03,.5*g,w*1.02,c,s*1.06*g,.22*g,0);q.rotation.z=-s*.42}
  box(1.2*g,.42*g,w*.9,c,p,L*.82,y1+.1*g,0);for(let i=0;i<8;i++)klotz(p,.04,.05,w*.8,M.dk,L*.82-.5*g+i*.14*g,y1+.33*g,0);cyl(.08,.7,AN.schwarz,p,L*.66,y1+.6*g,w*.34,'y',12);cyl(.36*g,.1,M.dk,p,L*.92,y0+.95*g,w*.66,'z',20);
  for(const z of [-.16,.16])stab(p,[.95*g,.5,-w*.7+z-.1],[.95*g,y1-.3,-w*.7+z-.1],.022,M.ch);for(let i=0;i<7;i++)klotz(p,.06,.03,.34,M.st,.95*g,.55+i*.27,-w*.7-.1);
  /* Strohhäcksler hinten */
  ext([[0,0],[-.62*g,-.12],[-.66*g,-.5*g],[-.1,-.5*g]],w*.95,M.dk,p,xr+.3,y0+.62*g,0,.03);for(let i=0;i<6;i++)klotz(p,.3,.28*g,.03,M.st,xr-.4*g,y0+.1,(i-2.5)*w*.16).rotation.z=.4;lichtHinten(p,xr-.02,y0+1*g,w*.5);warntafel(p,xr+.02,y0+.95*g,w*.3);warntafel(p,xr+.02,y0+.95*g,-w*.3);
  /* Kabine vorn oben */
  const kb=[1.35*g,1.45*g,1.42*g];box(1.5*g,.1,w*1.1,M.dk,p,1.25*g,y0+.72*g,0);if(gross)Object.assign(v,tKabine(p,c,1.42*g,y0+.76*g,kb,{schraeg:-.12,holm:M.dk}));
  else{ /* Der Alte hat nur ein Sonnendach */ const X=1.3*g,Y=y0+.78*g;klotz(p,.46,.12,.46,AN.schwarz,X-.2,Y+.5,0);klotz(p,.4,.4,.3,M.dk,X-.2,Y+.22,0);klotz(p,.1,.5,.44,AN.schwarz,X-.45,Y+.78,0);stab(p,[X+.45,Y,0],[X+.3,Y+.72,0],.04,M.dk);const lr=bew(p,X+.28,Y+.76,0);lr.rotation.z=1.1;const t=new THREE.Mesh(new THREE.TorusGeometry(.2,.02,8,22),M.dk);t.rotation.y=Math.PI/2;lr.add(t);
    for(const x of [-.6,.62])for(const z of [-.62,.62])stab(p,[X+x,Y,z],[X+x*.9,Y+1.95,z*.95],.028,M.dk);ext([[-.8,0],[.9,-.05],[.92,.02],[0,.12],[-.82,.07]],1.5,M.wh,p,X,Y+1.95,0,.02);gelaender(p,X-.62,X+.62,Y,.66,M.ch);for(const z of [-1,1])spiegel(p,X+.72,Y+1.3,z*.9);cyl(.07,.16,BLINK,p,X-.4,Y+2.16,-.4,'y',12);Object.assign(v,{lr,sitz:[X-.2,Y+.56,0],auge:[X,Y+1.3,0]})}
  for(const z of [-1,1]){box(.08,.16,.24,WLICHT,p,1.02*g,y0+.4,z*w*.56);strahler(p,2*g,y0+(gross?2.2:.5)*g,z*.6*g)}
  /* Einzugskanal, an dem das Schneidwerk hängt */
  const k=v.kanal=bew(p,.75*g,y0+.42*g,0);ext([[0,-.3*g],[1.75*g,-.26*g],[1.75*g,.3*g],[0,.36*g]],.95*g,c,k,0,0,0,.05);box(.12,.66*g,1.2*g,M.dk,k,1.78*g,0,0);for(const z of [-.5,.5])for(let i=0;i<4;i++)klotz(k,.3,.04,.02,M.dk,.4+i*.3,0,z*.97*g);
  /* Abtankrohr links, schwenkt aus */
  const r=v.rohr=bew(p,-1.35*g,y1+.16*g,-w*.6);cyl(.17*g,.5*g,M.dk,r,0,0,0,'y',14);const len=(gross?5.2:3.7);stab(r,[0,.26*g,0],[-len,.46*g,0],.13*g,c);const e=new THREE.Mesh(new THREE.CylinderGeometry(.13*g,.17*g,.42*g,14),M.dk);e.position.set(-len-.02,.3*g,0);e.rotation.z=.15;r.add(e);v.rohrL=len;v.rohrY=y1+.3*g;v.rohrX=-1.35*g;v.rohrZ=-w*.6;
  v.kx=.75*g;v.ky=y0+.42*g;v.kl=1.84*g;v.lang=[xr-.6*g,1.9*g];v.breit=sp+d.rb/2+.1;v.auspuff=[L*.66,y1+1*g,w*.34];v.hoch=y1+1.6;v.kugel=xr-.4}
