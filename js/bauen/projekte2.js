/* ---------- Bauprojekte der anderen Welten: Brücke, Raffinerie, Passstraße, Sägewerk, Zementwerk, Mine ----------
   Aufbau wie in projekte.js. sperren sind Betonplatten (Boden kommt mindestens auf die Höhe), trimm schneidet drüber ab, deck ist eine Fahrbahn in der Luft, rodet räumt Bäume, sobald gebaut wird */
const PB2={rost:mat(0x9a5230,{roughness:.9}),alu:mat(0xc9d0d4,{roughness:.35,metalness:.55}),ziegel:mat(0xa4513a,{roughness:.95}),kalk:mat(0xd8d2c4,{roughness:1}),teer:mat(0x3c3b3a,{roughness:.95}),rinde:mat(0x7a5230,{roughness:1}),brett:mat(0xc99a62,{roughness:.9}),braun:mat(0x7d5836,{roughness:.95}),halde:mat(0x57504a,{roughness:1}),
  flamme:new THREE.MeshBasicMaterial({color:0xff9a2a,transparent:true,opacity:.85,depthWrite:false}),flamme2:new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.9,depthWrite:false})};for(const n of ['flamme','flamme2'])PB2[n].userData.ohneSchatten=true;
const pbKies=p=>p.g>.45;
/* Tank mit Ringen, Leiter und Geländer oben */
const pbTank=(p,x,y,z,r,hh,m=BH.weiss,ring=BH.gelb)=>{cyl(r,hh,m,p,x,y+hh/2,z,'y',32);const d=new THREE.Mesh(new THREE.ConeGeometry(r*1.02,r*.22,32),PB.beton2);d.position.set(x,y+hh+r*.11,z);p.add(d);for(const q of [.04,.36,.68])cyl(r+.05,.12,m,p,x,y+hh*q,z,'y',32);cyl(r+.06,.5,ring,p,x,y+hh*.86,z,'y',32);cyl(r+.35,.25,PB.beton2,p,x,y+.1,z,'y',32);
  const n=Math.round(r*4);for(let i=0;i<n;i++){const a=i/n*6.283;klotz(p,.06,.8,.06,M.st,x+Math.cos(a)*r*.97,y+hh+.4,z+Math.sin(a)*r*.97)}const t=new THREE.Mesh(new THREE.TorusGeometry(r*.97,.04,6,40),M.st);t.rotation.x=1.5708;t.position.set(x,y+hh+.8,z);p.add(t);for(const s of [-.25,.25])klotz(p,.06,hh,.06,M.st,x+s,y+hh/2,z+r+.2);for(let i=0;i<hh*2;i++)klotz(p,.5,.05,.05,M.st,x,y+.3+i*.5,z+r+.2)};
const pbSchlot=(p,x,y,z,r,hh,m,m2=BH.gelb,n=5)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r*.78,r,hh,24),m);o.position.set(x,y+hh/2,z);p.add(o);for(let i=1;i<=n;i++)cyl(r*lerp(1,.78,i/n)+.06,.35,m2,p,x,y+hh*i/n-.2,z,'y',24)};
/* Kolonne: Rohrturm mit Laufstegen */
const pbKolonne=(p,x,y,z,r,hh)=>{cyl(r,hh,PB2.alu,p,x,y+hh/2,z,'y',24);kugel(r,PB2.alu,p,x,y+hh,z,1,.6,1);cyl(r+.5,.5,PB.beton2,p,x,y+.25,z,'y',20);for(let i=1;i*3.2<hh;i++){const a=y+i*3.2;cyl(r+.75,.1,M.dk,p,x,a,z,'y',20);const t=new THREE.Mesh(new THREE.TorusGeometry(r+.7,.04,6,28),BH.gelb);t.rotation.x=1.5708;t.position.set(x,a+.95,z);p.add(t);for(let q=0;q<8;q++)klotz(p,.05,.95,.05,BH.gelb,x+Math.cos(q*.785)*(r+.7),a+.48,z+Math.sin(q*.785)*(r+.7))}klotz(p,.1,hh,.4,M.st,x-r-.25,y+hh/2,z)};
/* Förderband von a nach b auf Stützen */
const pbBand=(p,a,b,br=1.3,m=BH.blau)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],w=Math.hypot(dx,dz),l=Math.hypot(w,dy),g=new THREE.Group();g.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);g.rotation.order='YXZ';g.rotation.y=-Math.atan2(dz,dx);g.rotation.z=Math.atan2(dy,w);p.add(g);klotz(g,l,.14,br*.8,BH.reifen,0,.12,0);for(const s of [-1,1]){klotz(g,l,.4,.08,m,0,0,s*br/2);klotz(g,l,.05,.05,M.st,0,1,s*br/2);const n=Math.round(l/1.8);for(let i=0;i<=n;i++)klotz(g,.05,1,.05,M.st,-l/2+l*i/n,.5,s*br/2)}
  const n=Math.max(1,Math.round(w/7));for(let i=1;i<=n;i++){const t=i/(n+.3),x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t),z=lerp(a[2],b[2],t),u=Math.min(a[1],b[1])-1.5;klotz(p,.22,y-u,.22,M.st,x,(y+u)/2,z)}};
const pbHalle=(p,x,y,z,w,hh,d,m,m2,dach=BH.dach,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);klotz(g,w,hh,d,m,0,hh/2,0);klotz(g,w+.2,.7,d+.2,PB.beton2,0,.35,0);ext([[-w/2-.5,0],[w/2+.5,0],[w/2+.5,.25],[0,w*.17],[-w/2-.5,.25]],d+1,dach,g,0,hh,0,.03);rippen(g,-w/2+.3,w/2-.3,hh/2,hh-.2,d/2+.03,m2);rippen(g,-w/2+.3,w/2-.3,hh/2,hh-.2,-d/2-.03,m2);for(const s of [-1,1])rippenZ(g,-d/2+.3,d/2-.3,hh/2,hh-.2,s*(w/2+.02),m2);return g};
const pbTor=(g,x,w,hh,z,m=BH.wand2)=>{klotz(g,w+.4,hh+.3,.16,M.dk,x,(hh+.3)/2,z);for(let i=0;i<hh/.5;i++)klotz(g,w,.42,.1,i%2?m:BH.weiss,x,.26+i*.5,z+.08)};
const pbPlatte=(g,x,y,z,w,d)=>{klotz(g,w,1.6,d,PB.beton,x,y-.77,z);klotz(g,w+.3,.5,d+.3,PB.beton2,x,y-.5,z)};
const pbRauch=(x,y,z,c=0xe6e2da,s=1.6)=>puff(x+(Math.random()-.5)*.5,y,z+(Math.random()-.5)*.5,s,c,1.8);

/* Sumpftal: Bogenbrücke über den Moorfluss. Fahrbahn in der Luft, das Wasser läuft drunter durch */
{const ra=(u,v)=>lerp(1.6,2.4,(v+4.5)/9);
PROJ.push({id:'bruecke',map:1,name:'Moorbrücke',titel:'Die Moorbrücke',giver:'Straßenmeisterei Sumpftal',lohn:70000,ruf:6,schild:[19,122],dreh:-.5,mitte:[12,4,157],r:36,kran:[21,136],weit:420,
  text:'Nie wieder absaufen: Widerlager ausheben, Rampe schütten, Kies für den Beton ranfahren. Dann kommt ein Stahlbogen übers Moor.',
  schritte:[{art:'tief',t:'Widerlager ausheben',kurz:'Grube am Ufer',tipp:'Ein tiefes Loch direkt am Ufer, darin steht später die Brücke. Rot ist zu hoch',z:[12,136.4,3,2,0,.7]},
    {art:'hoch',t:'Rampe aufschütten',kurz:'bis zum gelben Rahmen',tipp:'Sanft hoch zur Brücke. Raupe und Planierlöffel halten die Schräge von allein',z:[12,129,3,4.5,0,ra]},
    {art:'fest',t:'Rampe walzen',kurz:'auf 90 %',tipp:'Mit der Walze drüber, bis alles fest ist',z:[12,129,2.8,4.5,0,ra]},
    {art:'liefern',t:'Kies für den Beton',kurz:'am grünen Strahl abkippen',tipp:'24 m³ Kies am Strahl abkippen, am besten im Stand. Kalle kann das auch',ort:[4,121,4.5],menge:24,einheit:' m³',mag:pbKies},
    {art:'kies',t:'Kies auf die Rampe',kurz:'im Fahren abkippen',tipp:'Im Fahren abkippen streut gleichmäßig, 10 cm reichen',z:[12,129,2.4,4.5,0,ra]}],
  sperren:[[12,136.4,3.6,3,0,2.38],[12,179.4,3.4,4,0,(u,v)=>lerp(2.38,1.65,clamp((v+4)/8,0,1))]],trimm:[[12,160,4.6,8,0,1.3],[12,136.4,3.6,3,0,2.39]],deck:[[12,157,3.5,19.6,0,2.42]],deckAb:3,
  waende:[[8.3,157,0,.15,18.6,4.4],[15.7,157,0,.15,18.6,4.4],[12,136.6,0,3.2,.25,4.4,3],[12,177.6,0,3.2,.25,4.4,3]],ohneBaum:[[12,136,9],[12,178,9]],
  bau(r){const b=PB.beton,b2=PB.beton2,X=12,Z=157,Y=2.4;
    r.teil(0,.25,6,g=>{for(const z of [138.6,175.6]){klotz(g,8.4,5,2.2,b,X,-.35,z);for(const s of [-1,1]){klotz(g,.7,4.2,5,b2,X+s*4.1,.9,z+(z<Z?-2.4:2.4));klotz(g,.9,.25,5.2,b,X+s*4.1,3.05,z+(z<Z?-2.4:2.4))}}});
    for(const [i,z] of [150.5,163.5].entries())r.teil(.12+i*.1,.42+i*.1,9,g=>{klotz(g,8.6,.9,3,b2,X,-.6,z);for(const s of [-1,1])cyl(.62,5,b,g,X+s*2.7,-.4,z,'y',20);klotz(g,7.6,.8,1.7,b,X,1.5,z)});
    r.teil(.4,.66,6,g=>{klotz(g,7.6,.5,38.6,b2,X,Y-.29,Z);klotz(g,6.5,.06,38.8,PB2.teer,X,Y-.01,Z);for(let i=0;i<13;i++)klotz(g,.16,.02,1.5,BH.weiss,X,Y+.03,Z-18+i*3);for(const s of [-1,1]){klotz(g,.5,.75,38.6,M.rd,X+s*3.75,Y-.25,Z);klotz(g,.3,.22,38.6,b,X+s*3.4,Y+.1,Z);pbGelaender(g,X+s*3.45,Z-19.2,X+s*3.45,Z+19.2,Y+.1,M.st)}for(let i=0;i<14;i++)klotz(g,7.4,.35,.22,M.dk,X,Y-.7,Z-18.2+i*2.8)});
    r.teil(.6,.95,16,g=>{const n=22,L=18.4,hh=9.5,P=t=>[Z-L+2*L*t,Y+hh*4*t*(1-t)];for(const s of [-1,1]){for(let i=0;i<n;i++){const [z0,y0]=P(i/n),[z1,y1]=P((i+1)/n),o=klotz(g,.55,.75,Math.hypot(z1-z0,y1-y0)+.12,M.rd,X+s*3.75,(y0+y1)/2,(z0+z1)/2);o.rotation.x=-Math.atan2(y1-y0,z1-z0)}for(let i=1;i<12;i++){const [z,y]=P(i/12);cyl(.05,y-Y,M.st,g,X+s*3.75,(y+Y)/2,z,'y',8)}}
      for(const t of [.36,.5,.64]){const [z,y]=P(t);klotz(g,7.5,.4,.4,M.rd,X,y,z)}for(const [a,e] of [[.36,.5],[.5,.64]]){const [z0,y0]=P(a),[z1,y1]=P(e);for(const s of [-1,1])klotz(g,Math.hypot(7.4,z1-z0),.18,.18,M.rd,X,(y0+y1)/2,(z0+z1)/2,s*Math.atan2(z1-z0,7.4))}});
    r.teil(.85,1,4,g=>{for(const z of [Z-19.6,Z+19.6])for(const s of [-1,1])pbLampe(g,X+s*4.4,Y-.2,z,-s*1.5708);klotz(g,.14,3.6,.14,M.st,17.4,2.4,132);klotz(g,3.4,1,.12,BH.gruen,17.4,4.4,132);schrift(g,'MOORBRÜCKE',3,.6,17.4,4.4,131.9,Math.PI,'#ffffff')});
    r.geruest(g=>{for(const s of [-1,1]){pjGeruest(g,X+s*5,-1,150.5,6,4.6,1.5708);pjGeruest(g,X+s*5,-1,163.5,6,4.6,1.5708)}pjGeruest(g,X,-.4,138,8,3)});
    r.geruest(g=>{for(const z of [136.6,177.6]){for(const y of [.7,1.15])for(let i=0;i<8;i++)klotz(g,.8,.26,.08,i%2?M.rd:BH.weiss,X-2.8+i*.8,Y+y,z);for(const s of [-2.6,0,2.6]){klotz(g,.1,1.4,.1,M.dk,X+s,Y+.65,z);klotz(g,.3,.2,.3,BH.licht,X+s,Y+1.45,z)}}},0,3)}})}

/* Wüste: Ölraffinerie mit Kolonnen, Tanks und Fackel */
PROJ.push({id:'raffinerie',map:2,name:'Ölraffinerie',titel:'Die Raffinerie',giver:'Wüstenöl & Co.',lohn:85000,ruf:7,schild:[92,12],dreh:1.2,mitte:[114,6,14],r:38,kran:[95,24],weit:420,
  text:'Aus dem schwarzen Zeug soll Sprit werden. Platz ebnen, Ölgrube graben, Straße teeren, den Rest schweißen die Profis.',
  schritte:[{art:'platt',t:'Bauplatz ebnen',kurz:'Sand glattziehen',tipp:'Mit der Raupe auf eine Höhe ziehen. Rot muss weg, Blau braucht Sand',z:[106,14,6,4.5,0,1.5]},
    {art:'tief',t:'Ölgrube ausheben',kurz:'für die dicken Rohre',tipp:'Zwei Meter runter, Rot ist zu hoch',z:[121,14,4,3,0,-.5]},
    {art:'liefern',t:'Kies fürs Fundament',kurz:'am grünen Strahl abkippen',tipp:'30 m³ Kies am Strahl abkippen. Kalle kann das auch',ort:[106,14,5],menge:30,einheit:' m³',mag:pbKies},
    {art:'fest',t:'Zufahrt walzen',kurz:'auf 90 %',tipp:'Kies glattziehen, dann mit der Walze drüber',z:[105,14,6,2.2,0,1.5]},
    {art:'teer',t:'Zufahrt teeren',kurz:'Teermaschine rufen',tipp:'Abgesteckt ist schon, die Teermaschine fährt allein. Huckel vorher glattziehen',z:[105,14,5.5,2,0,1.5],bahn:[[99,14,1.5],[105,14,1.5],[111,14,1.5]]}],
  sperren:[[122,14,10.5,12,0,1.5],[105,23,7,3.5,0,1.5],[105,5,7,3.5,0,1.5]],trimm:[[115,14,17.5,12.5,0,1.5]],
  waende:[[106,23,0,3.1,3.1,9],[106,5,0,3.1,3.1,9],[115,23,0,2.7,2.7,9],[114.5,5,0,3.2,2.3,6],[123,8.5,0,5,2.4,20],[128,20,0,3.2,3.2,9],[130.5,12,0,.8,.8,20],[121,21,0,2.6,1.6,9]],
  bau(r){const Y=1.5;
    r.teil(0,.14,2,g=>{pbPlatte(g,122,Y,14,21,24);pbPlatte(g,105,Y,23,14,7);pbPlatte(g,105,Y,5,14,7);for(const z of [1.9,26.1])pbGelaender(g,98.5,z,132,z,Y,M.st,1.6);pbGelaender(g,132.2,2,132.2,26,Y,M.st,1.6)});
    for(const [i,[x,z,q,hh]] of [[106,23,2.9,6.5],[106,5,2.9,6.5],[115,23,2.5,5.4]].entries())r.teil(.1+i*.08,.36+i*.08,9,g=>pbTank(g,x,Y,z,q,hh,i===1?PB2.alu:BH.weiss));
    r.teil(.3,.62,22,g=>{pbKolonne(g,119.5,Y,8.5,1.1,17);pbKolonne(g,123,Y,8.5,1.45,13);pbKolonne(g,126.6,Y,8.5,.9,19.5)});
    r.teil(.44,.7,8,g=>{const x=128,z=20;kugel(3,BH.weiss,g,x,Y+4.2,z);for(let i=0;i<8;i++){const a=i*.785;cyl(.14,4,M.st,g,x+Math.cos(a)*2.7,Y+2,z+Math.sin(a)*2.7,'y',8)}const t=new THREE.Mesh(new THREE.TorusGeometry(3.05,.12,8,40),BH.gelb);t.rotation.x=1.5708;t.position.set(x,Y+4.2,z);g.add(t);klotz(g,5.2,3,3.2,PB.beton,121,Y+1.5,21);for(const a of [119.5,121,122.5])cyl(.5,3.4,PB2.alu,g,a,Y+4.7,21,'y',16)});
    r.teil(.5,.76,7,g=>{const q=pbHaus(g,114.5,Y,5,6,4.2,4.2,BH.weiss,BH.blau);pbFenster(q,3,5.4,2.6,2.12,1.2,1.4);klotz(q,1,2.1,.1,M.dk,2.2,1.1,2.12);klotz(q,5.4,1,.14,M.dk,0,5,1.8);schrift(q,'RAFFINERIE',5,.8,0,5,1.89,0,'#ffb700')});
    /* Rohrbrücke quer durch die Anlage */
    r.teil(.62,.86,8,g=>{for(let i=0;i<7;i++){const x=109+i*3.2;for(const s of [-1,1])klotz(g,.2,5.2,.2,M.st,x,Y+2.6,17+s*.9);klotz(g,.2,.2,2.4,M.st,x,Y+5.2,17)}for(const [i,m] of [M.rd,BH.gelb,PB2.alu,BH.blau].entries())rohr([[107,Y+3,20+i*.3],[108,Y+5.4,17.6-i*.4],[112,Y+5.5,17.75-i*.5],[124,Y+5.5,17.75-i*.5],[128.6,Y+5.5,17.75-i*.5],[129.4,Y+4,18.6]],.15,m,g,40);for(const [x,m] of [[119.5,M.rd],[123,BH.blau],[126.6,BH.gelb]])rohr([[x,Y+5.5,16.5],[x,Y+6,13],[x,Y+9,10.4],[x,Y+9,9]],.16,m,g,20);rohr([[119.5,Y+17.4,8.5],[121,Y+18.6,8.5],[123,Y+13.6,8.5]],.2,PB2.alu,g,20);rohr([[126.6,Y+19.8,8.5],[129.6,Y+20.4,9.5],[130.5,Y+14,11.6],[130.5,Y+1,12]],.17,PB2.alu,g,24)});
    const f=[];r.teil(.74,1,24,g=>{pbSchlot(g,130.5,Y,12,.45,17,M.st,M.rd,4);for(const a of [0,2.1,4.2])rohr([[130.5,Y+13,12],[130.5+Math.cos(a)*3,Y+.2,12+Math.sin(a)*3]],.03,M.dk,g,2);for(const [w,hh,m] of [[.7,3,PB2.flamme],[.4,1.9,PB2.flamme2]]){const o=new THREE.Mesh(new THREE.ConeGeometry(w,hh,10).translate(0,hh/2,0),m);o.position.set(130.5,Y+17,12);o.userData.einzeln=true;g.add(o);BEWEGT.add(o);f.push(o)}for(const [x,z] of [[99,17.5],[112,10.4],[118,25]])pbLampe(g,x,Y,z,x<110?3.14:0)});
    r.geruest(g=>{pjGeruest(g,123,Y,11.4,10,11);pjGeruest(g,106,Y,19.4,7,6);pjGeruest(g,106,Y,8.8,7,6)});
    r.tick=(dt,da)=>{f.forEach((o,i)=>{o.visible=da;const q=.8+Math.sin(time*(11+i*4))*.16+Math.sin(time*27+i)*.1;o.scale.set(q,q*1.15,q);o.rotation.z=Math.sin(time*2.3+i)*.16});if(da&&Math.random()<dt*3)pbRauch(130.5,Y+20.5,12,0x4a4642,1.4)}}});

/* Schneepass: breite Passstraße mit Lawinengalerie */
{const A=-.812,X=-1,Z=100,c=Math.cos(A),s=Math.sin(A),P=(u,v)=>[X+u*c+v*s,Z-u*s+v*c],yy=u=>7.3+u*.083;
PROJ.push({id:'pass',map:4,name:'Passstraße',titel:'Die Passstraße',giver:'Alpenverein Rutschfest',lohn:80000,ruf:7,schild:P(-19,7.5),dreh:.3,mitte:[X,9,Z],r:38,kran:P(-4,11),weit:420,
  text:'Rauf ohne Rutschen: Trasse auf Höhe bringen, walzen, Kies, Teer. Obendrauf kommt eine Galerie, da donnert die Lawine drüber weg.',
  schritte:[{art:'hoch',t:'Trasse aufschütten',kurz:'bis zum gelben Rahmen',tipp:'Eine gerade Rampe den Hang hoch. Raupe und Planierlöffel halten die Schräge von allein',z:[X,Z,13,3,A,yy]},
    {art:'fest',t:'Trasse walzen',kurz:'auf 90 %',tipp:'Schnee und Erde festwalzen, dann rutscht nichts',z:[X,Z,13,2.6,A,yy]},
    {art:'kies',t:'Frostschutz aus Kies',kurz:'im Fahren abkippen',tipp:'Im Fahren abkippen streut gleichmäßig, 10 cm reichen',z:[X,Z,13,2.3,A,yy]},
    {art:'teer',t:'Passstraße teeren',kurz:'Teermaschine rufen',tipp:'Kies glattziehen, walzen, dann die Teermaschine rufen. Abgesteckt ist schon',z:[X,Z,12.5,2,A,yy],bahn:[-13.2,0,13.2].map(u=>[...P(u,0).map(q=>+q.toFixed(2)),yy(u)])},
    {art:'liefern',t:'Kies für die Galerie',kurz:'am grünen Strahl abkippen',tipp:'20 m³ Kies unten am Strahl abkippen',ort:[...P(-19,-1),4.5],menge:20,einheit:' m³',mag:pbKies}],
  sperren:[[...P(0,-4.6),13.4,.7,A,u=>yy(u)+.1],[...P(0,4.6),13.4,.7,A,u=>yy(u)+.1]],trimm:[[...P(0,-4),13.4,1.4,A,u=>yy(u)+.1],[...P(0,4),13.4,1.4,A,u=>yy(u)+.1]],
  waende:[[...P(0,-4.7),A,13.3,.4,18],...[-12,-6,0,6,12].map(u=>[...P(u,4.6),A,.4,.4,18])],ohneBaum:[[...P(-9,0),8],[...P(0,0),8],[...P(9,0),8]],
  bau(r){const b=PB.beton,b2=PB.beton2,G=(g,f)=>{const q=new THREE.Group();q.position.set(X,yy(0),Z);q.rotation.order='YXZ';q.rotation.y=A;q.rotation.z=Math.atan(.083);g.add(q);f(q)};
    r.teil(0,.35,9,g=>G(g,q=>{klotz(q,26.6,7.4,.8,b,0,2.6,-4.7);for(let i=0;i<9;i++)klotz(q,.5,7.2,.4,b2,-12.4+i*3.1,2.5,-4.2);klotz(q,27,1.2,1.2,b2,0,-.5,4.6);klotz(q,26.6,.9,.3,b2,0,.4,-4.15)}));
    for(let i=0;i<5;i++)r.teil(.2+i*.06,.48+i*.06,9,g=>G(g,q=>{const u=-12+i*6;klotz(q,.8,6.6,.8,b,u,3,4.6);klotz(q,1.1,.5,1.1,b2,u,.2,4.6);for(const w of [-1,1])klotz(q,1.6,.35,.6,b2,u+w*.75,5.75,4.6).rotation.z=w*.785}));
    r.teil(.5,.8,12,g=>G(g,q=>{klotz(q,27.4,.8,11.4,b,0,6.7,-.2);klotz(q,27.6,1.1,.5,b2,0,6.9,5.4);for(let i=0;i<10;i++)klotz(q,.5,.6,9.4,b2,-12.6+i*2.8,6.1,0);klotz(q,27.2,.5,11,BH.schnee,0,7.35,-.3);for(const w of [-1,1]){klotz(q,.5,1.5,9.6,b2,w*13.7,6.9,0);schrift(q,'PASSSTRASSE',6.4,1,w*13.97,6.95,0,w*1.5708,'#ffb700','#26302f')}}));
    r.teil(.72,.92,3,g=>G(g,q=>{pbGelaender(q,-13,4.1,13,4.1,.1,BH.gelb,.9);for(let i=0;i<8;i++)klotz(q,1.1,.1,.22,BH.licht,-12+i*3.4,5.75,-1.8);for(const a of [-13.2,13.2])for(const v of [-3.7,3.7]){klotz(q,.16,1.3,.16,M.or,a,.7,v);klotz(q,.18,.3,.18,BH.weiss,a,1.1,v)}}));
    r.teil(.85,1,5,g=>{const [x,z]=P(-15.5,5.2),y=hAt(x,z);klotz(g,.12,3.4,.12,M.st,x,y+1.6,z);const t=new THREE.Group();t.position.set(x,y+3,z);t.rotation.y=A-1.5708;g.add(t);klotz(t,1.9,1.2,.08,BH.blau,0,0,0);schrift(t,'PASS OFFEN',1.7,.4,0,.25,.05,0,'#ffffff');schrift(t,'GUTE FAHRT',1.7,.34,0,-.25,.05,0,'#ffffff')});
    r.geruest(g=>G(g,q=>{pjGeruest(q,-6,0,5.8,11,6);pjGeruest(q,7,0,5.8,11,6)}))}})}

/* Tiefer Wald: großes Sägewerk. Vorher muss der Holzfäller ran */
PROJ.push({id:'holzwerk',map:5,name:'Großes Sägewerk',titel:'Das große Sägewerk',giver:'Holz vor der Hütte GmbH',lohn:80000,ruf:7,schild:[-36,60],dreh:-.9,mitte:[-54,4,64],r:36,kran:[-38,72],weit:420,baeume:true,
  text:'Aus Bäumen werden Bretter, aus Brettern wird Kohle. Erst roden, dann ebnen, dann steht hier das größte Sägewerk vom ganzen Wald.',
  schritte:[{art:'roden',t:'Bauplatz roden',kurz:'mit dem Holzfäller',tipp:'Alle Bäume in der orangen Fläche fällen. Das kann nur der Holzfäller',z:[-54,64,9,7,0,2.1],einheit:' Bäumen'},
    {art:'platt',t:"Bauplatz ebnen",kurz:"auffüllen und glattziehen",tipp:'30 cm Erde drauf und glattziehen. Stümpfe stören nicht',z:[-54,64,8,5.5,0,2.1]},
    {art:'kies',t:'Platz schottern',kurz:'im Fahren abkippen',tipp:'Im Fahren abkippen streut gleichmäßig, 10 cm reichen',z:[-54,64,7.5,4.5,0,2.1]},
    {art:'fest',t:'Platz walzen',kurz:'auf 90 %',tipp:'Mit der Walze drüber, bis alles zu 90 % fest ist',z:[-54,64,7.5,4.5,0,2.1]},
    {art:'liefern',t:'Kies für den Beton',kurz:'am grünen Strahl abkippen',tipp:'20 m³ Kies am Strahl abkippen. Kalle kann das auch',ort:[-41,64,4],menge:20,einheit:' m³',mag:pbKies}],
  rodet:[[-61,64,11],[-54,64,12],[-47,64,11]],sperren:[[-58,58,9.5,4.8,0,2.1],[-64.5,68,4,5,0,2.1]],trimm:[[-54.5,64,14,11,0,2.1]],
  waende:[[-58,57.5,0,8.2,4,10],[-65,68.5,0,2.6,2.6,10],[-45.6,57,0,2.2,3,4],[-47,71.6,0,4.8,1.8,3],[-57.5,72.2,0,4,1.8,3]],
  bau(r){const Y=2.1;
    r.teil(0,.12,2,g=>{pbPlatte(g,-58,Y,58,19,9.6);pbPlatte(g,-64.5,Y,68,8,10)});
    r.teil(.08,.42,10,g=>{const q=pbHalle(g,-58,Y,57.5,16,6,8,BH.holz,PB2.braun,BH.gruen);pbTor(q,-3.6,5,4.2,4.02);klotz(q,4.6,3.6,.14,M.dk,4,2.5,4.02);klotz(q,4,.5,1,M.st,4,1.2,4.4);klotz(q,9.4,1.3,.16,M.dk,0,7.3,4.6);schrift(q,'SÄGEWERK',8.4,1.1,0,7.3,4.7,0,'#ffb700');pbFenster(q,5,15,5.2,-4.05,1.6,.8);for(const a of [-5,0,5]){cyl(.3,1.6,M.st,q,a,8,0,'y',12);cyl(.42,.14,M.dk,q,a,8.9,0,'y',12)}});
    r.teil(.3,.62,13,g=>{cyl(2.2,7.5,PB2.alu,g,-65,Y+5.2,68.5,'y',28);const k=new THREE.Mesh(new THREE.ConeGeometry(2.2,2,28),PB2.alu);k.rotation.x=Math.PI;k.position.set(-65,Y+.9,68.5);g.add(k);const d=new THREE.Mesh(new THREE.ConeGeometry(2.4,1.3,28),BH.gruen);d.position.set(-65,Y+9.5,68.5);g.add(d);for(const a of [-1,1])for(const b of [-1,1])klotz(g,.22,3,.22,M.st,-65+a*1.7,Y+1.5,68.5+b*1.7);schrift(g,'SPÄNE',2.6,.8,-65,Y+6.4,70.8,0,'#1f1a15');rohr([[-61,Y+6.6,60],[-62,Y+10.6,62],[-64.6,Y+11.6,66],[-65,Y+10,68.5]],.35,PB2.alu,g,24)});
    const blatt=[];r.teil(.5,.8,5,g=>{klotz(g,3.4,1.5,4.6,BH.gruen,-45.6,Y+.2,57);klotz(g,3.6,.1,4.8,M.st,-45.6,Y+.95,57);const o=new THREE.Group();o.position.set(-45.6,Y+1.1,57);g.add(o);const s=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,.06,36),M.ch);s.rotation.x=1.5708;o.add(s);for(let i=0;i<18;i++)klotz(o,.16,.16,.07,M.ch,Math.cos(i*.349)*1.32,Math.sin(i*.349)*1.32,0).rotation.z=i*.349;cyl(.2,.3,M.dk,o,0,0,0,'z',12);BEWEGT.add(o);blatt.push(o);cyl(.42,4,PB2.rinde,g,-43.9,Y+1.4,57.9,'x',14);pbBand(g,[-49.8,Y+2,57],[-47.4,Y+1,57],1.4,BH.gruen)});
    r.teil(.62,.9,4,g=>{for(let q=0;q<3;q++)for(let i=0;i<5-q;i++)cyl(.42,9,PB2.rinde,g,-47,hAt(-47,71.6)+.42+q*.74,70.1+i*.86+q*.43,'x',12);for(let k=0;k<3;k++)for(let i=0;i<5;i++)for(const e of [0,1])klotz(g,2.2,.1,1.5,i%2?BH.holz:PB2.brett,-60.2+k*2.7,hAt(-57.5,72.2)+.2+i*.22+e*.11,71.4+e*1.6);const c=new THREE.Mesh(new THREE.ConeGeometry(2,1.8,16),PB2.brett);c.position.set(-64.6,Y+.8,64.2);g.add(c);for(const [x,z] of [[-50,52.4],[-66,74.6],[-43,61]])pbLampe(g,x,hAt(x,z),z,z>70?3.14:0)});
    r.geruest(g=>{pjGeruest(g,-58,Y,62.6,16,6);pjGeruest(g,-65,Y,72,6,9)});
    r.tick=(dt,da)=>{for(const o of blatt)o.rotation.z-=dt*(da?16:0);if(da&&Math.random()<dt*5)puff(-46.6,Y+1.6,57.2,.6,0xe0bf8a,1);if(da&&Math.random()<dt*2)pbRauch(-58,Y+9.2,57.5,0xe8e4dc,1.1)}}});

/* Steinbruch: Zementwerk mit Drehofen und Wärmetauscherturm */
{const ra=u=>lerp(4.1,2.7,(u+5)/10);
PROJ.push({id:'zement',map:6,name:'Zementwerk',titel:'Das Zementwerk',giver:'Grau & Staub KG',lohn:90000,ruf:8,schild:[-50,231],dreh:-.8,mitte:[-66,7,241],r:42,kran:[-50,249],weit:450,
  text:'Steine gibt es hier genug, jetzt wird Zement draus. Grube für die Silos, Rampe für die Kipper, Schotter ranfahren, fertig ist das graue Gold.',
  schritte:[{art:'tief',t:'Silogrube ausheben',kurz:'Rot muss raus',tipp:'Knapp zwei Meter runter, da stehen später die Silos',z:[-74,236,3.5,3.2,0,.9]},
    {art:'hoch',t:'Kipperrampe aufschütten',kurz:'bis zum gelben Rahmen',tipp:'Die Rampe steigt zum Brecher an. Raupe und Planierlöffel halten die Schräge von allein',z:[-58,241,5,2.8,0,ra]},
    {art:'fest',t:'Rampe walzen',kurz:'auf 90 %',tipp:'Mit der Walze drüber, sonst bricht sie unter den Kippern weg',z:[-58,241,5,2.4,0,ra]},
    {art:'kies',t:'Rampe schottern',kurz:'im Fahren abkippen',tipp:'Im Fahren abkippen streut gleichmäßig, 10 cm reichen',z:[-58,241,5,2.2,0,ra]},
    {art:'liefern',t:'Schotter für den Ofen',kurz:'am grünen Strahl abkippen',tipp:'36 m³ Schotter am Strahl abkippen. Kalle kann das auch',ort:[-62,230,4.5],menge:36,einheit:' m³',mag:pbKies}],
  sperren:[[-74,236,4.6,5,0,2.8],[-72,247,8,4.5,0,2.8],[-65.6,241,2.4,3.4,0,4.1]],trimm:[[-74.4,241,7.6,11,0,2.8]],ohneBaum:[[-72,238,10],[-70,248,10],[-60,241,8],[-50,231,6]],
  waende:[[-77,235,0,2.1,2.1,14],[-72,235,0,2.1,2.1,14],[-66,241,0,2.2,3.2,7.5],[-79,243.5,0,2.6,2.6,26],[-69,248.5,0,9,1.8,6.5],[-57.5,249,0,2.6,2.6,9]],
  bau(r){const Y=2.8;
    r.teil(0,.12,2,g=>{pbPlatte(g,-74,Y,241,16.4,20.4);pbPlatte(g,-60,Y-.1,248.6,13,5)});
    for(const [i,x] of [-77,-72].entries())r.teil(.08+i*.1,.4+i*.08,16,g=>{pbTank(g,x,Y,235,2.1,12,i?PB.beton:PB2.kalk);schrift(g,'ZEMENT',2.8,.9,x,Y+7,232.8,Math.PI,'#1f1a15')});
    /* Wärmetauscherturm mit Zyklonen */
    r.teil(.22,.6,28,g=>{const x=-79,z=243.5;for(const a of [-1,1])for(const b of [-1,1])klotz(g,.5,22,.5,M.st,x+a*2.3,Y+11,z+b*2.3);for(let i=1;i<=5;i++){klotz(g,5.6,.25,5.6,PB.beton2,x,Y+i*4.4,z);pbGelaender(g,x-2.7,z+2.7,x+2.7,z+2.7,Y+i*4.4+.1,BH.gelb);pbGelaender(g,x+2.7,z-2.7,x+2.7,z+2.7,Y+i*4.4+.1,BH.gelb);if(i<5){const s=i%2?1:-1;cyl(1.1,1.9,PB2.alu,g,x+s*.9,Y+i*4.4+2.4,z,'y',20);const k=new THREE.Mesh(new THREE.ConeGeometry(1.1,1.7,20),PB2.alu);k.rotation.x=Math.PI;k.position.set(x+s*.9,Y+i*4.4+.7,z);g.add(k);rohr([[x+s*.9,Y+i*4.4+3.4,z],[x,Y+i*4.4+4.1,z+.6],[x-s*.9,Y+i*4.4+5.4,z]],.36,PB2.alu,g,12)}}for(let i=0;i<5;i++)klotz(g,.8,.12,6.2,M.st,x-3.1,Y+i*4.4+2.2,z).rotation.x=(i%2?1:-1)*.75});
    /* Drehofen: liegt schräg auf Rollen und dreht sich */
    const ofen=[];r.teil(.36,.7,9,g=>{for(const x of [-75,-69.5,-64]){const y=2.9-(x+69.5)*.06;klotz(g,1.6,y,3.4,PB.beton,x,Y+y/2,248.5);klotz(g,1,.5,3,M.dk,x,Y+y+.1,248.5)}const o=new THREE.Group();o.position.set(-69.5,Y+4.4,248.5);o.rotation.z=-.06;g.add(o);const d=new THREE.Group();o.add(d);cyl(1.3,17,PB2.rost,d,0,0,0,'x',28);for(const a of [-5.5,0,5.5])cyl(1.46,.6,M.st,d,a,0,0,'x',28);cyl(1.62,.3,M.dk,d,2.6,0,0,'x',28);for(let i=0;i<24;i++)klotz(d,.3,.22,.22,M.dk,2.6,Math.cos(i*.262)*1.66,Math.sin(i*.262)*1.66).rotation.x=i*.262;for(let i=0;i<3;i++)klotz(d,16.6,.06,.25,BH.gelb,0,Math.cos(i*2.09)*1.31,Math.sin(i*2.09)*1.31).rotation.x=i*2.09;BEWEGT.add(o);BEWEGT.add(d);ofen.push(d)});
    r.teil(.5,.8,21,g=>{const q=pbHaus(g,-57.5,Y-.1,249,5,5.2,5,BH.wand,M.dk);pbFenster(q,3,4.6,3.4,-2.52,1,1.2);klotz(q,1,2.1,.1,M.dk,1.5,1.1,-2.52);klotz(q,5.2,1.1,.14,M.dk,0,6.1,-2.4);schrift(q,'ZEMENTWERK',4.8,.85,0,6.1,-2.49,Math.PI,'#ffb700');pbSchlot(g,-61.6,Y,250.8,.8,19,PB2.ziegel,BH.weiss,4)});
    /* Brecher mit Trichter am Ende der Rampe, Bänder zu Silo und Turm */
    r.teil(.62,.9,24,g=>{klotz(g,4,4.2,6,PB.beton,-66.2,Y+1.2,241);for(const s of [-1,1])ext([[-2.2,0],[2.2,0],[2.2,1.9],[-2.2,2.6]],.3,BH.gelb,g,-66.2,Y+3.3,241+s*2.9);klotz(g,.3,2.6,6,BH.gelb,-68.3,Y+4.6,241);klotz(g,3.8,.2,5.6,M.dk,-66.2,Y+3.4,241);pbBand(g,[-68.4,Y+1,241.6],[-77,Y+22.4,243],1.3);pbBand(g,[-68.4,Y+1,239.4],[-73,Y+13.4,236],1.2)});
    r.teil(.8,1,5,g=>{for(const [x,z] of [[-66.4,231.6],[-53,245.4],[-82.6,249]])pbLampe(g,x,hAt(x,z),z);for(let i=0;i<3;i++){const x=-70+i*1.5;palette(g,x,232.2,Y);klotz(g,1.1,.9,.8,PB2.kalk,x,Y+.6,232.2)}});
    r.geruest(g=>{pjGeruest(g,-74.5,Y,231.8,10,11);pjGeruest(g,-69,Y,245.6,16,4);pjGeruest(g,-79,Y,239.8,6,18)});
    r.tick=(dt,da)=>{if(!da)return;for(const o of ofen)o.rotation.x+=dt*.8;if(Math.random()<dt*7)pbRauch(-61.6,Y+19.3,250.8,0xd9d5cd,2.2);if(Math.random()<dt*2)puff(-66.2,Y+4.4,241,1.2,0xc9c2b4,.8)}}})}

/* Erztal: Mine mit Förderturm, Seilscheiben und Grubenbahn */
PROJ.push({id:'mine',map:7,name:'Tiefe Mine',titel:'Die Mine',giver:'Zeche Glück Tief',lohn:95000,ruf:8,schild:[-1,91],dreh:-.7,mitte:[-15,7,98],r:38,kran:[-28,108],weit:420,
  text:'Unten liegt das gute Zeug. Schacht anfangen, Damm für die Grubenbahn schütten, Kies drauf. Dann dreht sich der Förderturm.',
  schritte:[{art:'tief',t:'Schacht anfangen',kurz:'Rot muss raus',tipp:'Zwei Meter runter, den Rest machen die Bergleute',z:[-19,95,3,3,0,.4]},
    {art:'hoch',t:'Bahndamm aufschütten',kurz:'bis zum gelben Rahmen',tipp:'Darauf fährt die Grubenbahn. Raupe und Planierlöffel halten die Höhe von allein',z:[-11,104,6,2.2,0,3.1]},
    {art:'fest',t:'Bahndamm walzen',kurz:'auf 90 %',tipp:'Mit der Walze drüber, bis alles zu 90 % fest ist',z:[-11,104,6,2,0,3.1]},
    {art:'kies',t:'Gleisbett schottern',kurz:'im Fahren abkippen',tipp:'Im Fahren abkippen streut gleichmäßig, 10 cm reichen',z:[-11,104,6,1.8,0,3.1]},
    {art:'liefern',t:'Kies für den Beton',kurz:'am grünen Strahl abkippen',tipp:'30 m³ Kies am Strahl abkippen. Kalle kann das auch',ort:[-7,95,4.5],menge:30,einheit:' m³',mag:pbKies}],
  sperren:[[-19,95,5,4.6,0,2.7],[-26.5,95,2.8,4.6,0,2.7],[-19.4,104,2.6,2.4,0,3.15]],trimm:[[-22,95,8,5,0,2.7]],ohneBaum:[[-20,96,10],[-28,96,8],[-10,104,8],[-1,91,6]],
  waende:[[-19,95,0,2.6,2.6,20],[-27,95,0,2.8,3.4,8],[-3.6,104,0,1.7,2.4,8]],
  bau(r){const Y=2.7;
    r.teil(0,.12,2,g=>{pbPlatte(g,-21.6,Y,95,15.6,9.4)});
    /* Förderturm: vier Beine, Streben zum Maschinenhaus, oben die Seilscheiben */
    const rad=[];r.teil(.1,.5,24,g=>{const x=-19,z=95,hh=17;for(const a of [-1,1])for(const b of [-1,1])klotz(g,.45,hh,.45,M.rd,x+a*1.9,Y+hh/2,z+b*1.9);for(let i=0;i<=6;i++){const y=Y+1+i*2.6;for(const a of [-1,1]){klotz(g,3.8,.22,.22,M.rd,x,y,z+a*1.9);klotz(g,.22,.22,3.8,M.rd,x+a*1.9,y,z);if(i<6){klotz(g,.16,4.5,.16,M.rd,x,y+1.3,z+a*1.9).rotation.z=a*(i%2?1:-1)*.97;klotz(g,.16,4.5,.16,M.rd,x+a*1.9,y+1.3,z).rotation.x=(i%2?1:-1)*.97}}}
      for(const b of [-1,1])klotz(g,.5,Math.hypot(7,hh),.5,M.rd,x-5.4,Y+hh/2,z+b*2.3).rotation.z=-Math.atan2(7,hh);klotz(g,5.4,.3,5.4,M.dk,x,Y+hh,z);pbGelaender(g,x-2.6,z+2.6,x+2.6,z+2.6,Y+hh+.1,BH.gelb);pbGelaender(g,x-2.6,z-2.6,x+2.6,z-2.6,Y+hh+.1,BH.gelb);klotz(g,5,.25,5,BH.gruen,x,Y+hh+4.6,z);for(const a of [-1,1])for(const b of [-1,1])klotz(g,.2,4.5,.2,M.st,x+a*2.2,Y+hh+2.3,z+b*2.2);klotz(g,4.6,2.2,4.6,PB.beton,x,Y+1,z);klotz(g,2,1.9,.1,M.dk,x,Y+1.1,z+2.32);schrift(g,'GLÜCK AUF',3.8,.9,x,Y+3,z+2.3,0,'#ffb700','#26302f')});
    r.teil(.46,.66,24,g=>{for(const b of [-.8,.8]){const o=new THREE.Group();o.position.set(-19,Y+18.9,95+b);g.add(o);o.add(new THREE.Mesh(new THREE.TorusGeometry(1.5,.13,8,36),M.dk));for(let i=0;i<6;i++)klotz(o,.1,2.9,.1,BH.gelb,0,0,0).rotation.z=i*.524;cyl(.2,.4,M.st,o,0,0,0,'z',12);BEWEGT.add(o);rad.push(o);rohr([[-20.3,Y+19.5,95+b],[-25.6,Y+4.4,95+b]],.035,M.dk,g,2);rohr([[-17.5,Y+18.9,95+b],[-17.5,Y+2,95+b]],.035,M.dk,g,2)}});
    r.teil(.3,.62,9,g=>{const q=pbHalle(g,-27,Y,95,5.4,5,6.6,PB2.ziegel,PB2.ziegel,BH.dach);for(const s of [-1.5,1.5]){klotz(q,1.1,2,.12,BH.fenster,s,2.6,3.36);klotz(q,1.3,.12,.24,BH.weiss,s,1.55,3.38)}klotz(q,3.6,.8,.12,M.dk,0,4.3,3.4);schrift(q,'ZECHE',3,.66,0,4.3,3.48,0,'#ffb700');cyl(.3,3,PB2.ziegel,q,-1.7,7,-2,'y',12)});
    /* Verladebunker und Gleise */
    r.teil(.55,.82,10,g=>{for(const a of [-1,1])for(const b of [-1,1])klotz(g,.3,5,.3,M.st,-3.6+a*1.5,Y+1.6,104+b*2.1);klotz(g,3.6,2.6,4.8,BH.gelb,-3.6,Y+5.3,104);rippen(g,-5.2,-2,Y+5.3,2.4,106.43,BH.gelb);ext([[-1.7,0],[1.7,0],[.6,-1.2],[-.6,-1.2]],4.4,M.dk,g,-3.6,Y+4,104);schrift(g,'ERZ',2.4,1.2,-3.6,Y+5.3,106.52,0,'#1f1a15');pbBand(g,[-16.4,Y+2,96],[-5,Y+7,103],1.2,BH.gelb)});
    const lore=[];r.teil(.66,.94,2,g=>{for(const s of [-.5,.5])klotz(g,17,.12,.1,M.st,-13.2,3.42,104+s);for(let i=0;i<26;i++)klotz(g,.26,.1,1.7,BH.holz,-21.4+i*.66,3.32,104);for(let k=0;k<3;k++){const o=new THREE.Group();o.position.set(-18+k*2.1,3.48,104);g.add(o);ext([[-.6,.3],[.6,.3],[.85,1.15],[-.85,1.15]],1.3,k?BH.blau:M.rd,o,0,0,0);klotz(o,1.5,.1,1.1,PB2.rost,0,1.15,0);for(const a of [-.5,.5])for(const b of [-.5,.5])cyl(.2,.1,M.dk,o,a,.2,b,'z',12);BEWEGT.add(o);lore.push(o)}});
    r.teil(.8,1,6,g=>{const c=new THREE.Mesh(new THREE.ConeGeometry(3.4,3,18),PB2.halde);c.position.set(-28,hAt(-28,102)+1.2,102);g.add(c);for(const [x,z] of [[-13.4,98.6],[-23,100.6],[-6,100]])pbLampe(g,x,hAt(x,z),z)});
    r.geruest(g=>{pjGeruest(g,-19,Y,98.6,6,14);pjGeruest(g,-15.2,Y,95,6,10,1.5708)});
    r.tick=(dt,da)=>{if(!da)return;for(const [i,o] of rad.entries())o.rotation.z+=dt*2.4*Math.sin(time*.25)*(i?1:-1);const p=(Math.sin(time*.22)+1)/2;lore.forEach((o,k)=>{o.position.x=lerp(-19.6,-9.4,p)+k*2.1});if(Math.random()<dt*3)pbRauch(-28.7,Y+8.7,93,0xcfc9c0,1.2)}}});
