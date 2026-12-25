/* ---------- Die sechs anderen großen Welten ----------
   Je Welt ein Eintrag in WD. genesisWelt() baut daraus das Urgelände, immer in derselben Reihenfolge: Grundhöhe, Berge, form(), Lager, Seen, Wege, Flüsse, nach(), Plätze, Ausgrabung, Boden, Erz, Schnee.
   Gespeichert wird nur der Unterschied dazu. Wer Formeln, Wege, Seen, Adern, Felsen oder Ausgrabungen hier ändert, verschiebt gespeichertes Gelände.
   s: Versatz fürs Rauschen, rand: wie hoch die Hügel am Kartenrand sind, y(): Grundhöhe, berge: wie in berg(), fluss: m Mitte, b halbe Breite, u Ufer, furt: hier kommt man flach durch */
const breit=(l,x,z)=>{let d=99;for(const f of l)d=Math.min(d,Math.abs(z-f[0](x))-f[1]);return d}; // Abstand zu Bändern quer über die Karte, negativ heißt mittendrin
const MOOR=[[x=>66+8*Math.sin(x*.035)+6*Math.sin(x*.09+1),9],[x=>150+9*Math.sin(x*.028+1)+5*Math.sin(x*.08),18],[x=>264+8*Math.sin(x*.03+2)+5*Math.sin(x*.1),11]];
const TREIB=[[x=>84+6*Math.sin(x*.03)+3*Math.sin(x*.08),7.5],[x=>244+7*Math.sin(x*.027+2)+3*Math.sin(x*.07),7.5]];
const WINDB={x:120,z:236,r:78,h:28,p:1.2,s:44},TAFEL={x:120,z:250,r:52,h:26,p:.4,s:8},ZUCKER={x:112,z:196,r:84,h:46,p:1.15,s:61},MARMOR={x:118,z:120,r:88,h:36,p:1,s:23};
const wegWind=()=>spirale(WINDB,-2.87,1,3,25,.15),wegTafel=()=>spirale(TAFEL,-2.87,1,2.4,24.5,.16),wegZucker=()=>spirale(ZUCKER,3.14,1,19,42,.17),wegMarmor=()=>spirale(MARMOR,3.14,-1,3,33,.16);
const aufWeg=(l,y,r)=>{const p=l.find(q=>q[2]>=y);return[p[0],p[1],r]};
const EISSEE=[[-96,30,30,15],[100,62,22,16]],eisD=(x,z)=>Math.min(...EISSEE.map(([a,b,c,d])=>Math.hypot((x-a)/c,(z-b)/d)));
let lawineVoll=0;const LAWINE={x:-41,z:186,rx:13,rz:20}; // Schneebrett über der Passstraße, hält nur, solange keiner sprengt
const lawVol=()=>{let v=0;feld(LAWINE.x,LAWINE.z,LAWINE.rz,(k,x)=>{if(Math.abs(x-LAWINE.x)<LAWINE.rx-2)v+=loose[k]*sa[k]});return v}; // wie viel Schnee noch im Brett hängt
/* Crossstrecke auf der Wiese: Punkte der Runde und Sprünge [Meter ab Start, Art] */
const MX=[[70,20],[110,14],[150,22],[170,50],[158,80],[128,70],[108,92],[140,112],[120,132],[84,122],[66,96],[84,66],[62,44]],MXS=[[26,1],[58,2],[118,1],[168,3],[222,1],[262,2],[318,1],[352,3],[408,1]];
let mxBahn=null; // [{x,z,y,tx,tz}] jeden Meter ein Punkt, entsteht in genesis
const mxOrt=()=>map===9?MX.map(([a,b])=>[a+112,b-250]):MX; // im Riesenland liegt die Strecke in den Dünen
function mxBauen(){const P=mxOrt(),n=P.length,pl=[];for(let i=0;i<n;i++){const [a,b,c,d]=[-1,0,1,2].map(q=>P[(i+q+n)%n]),f=(p0,p1,p2,p3,u)=>.5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u*u*u);for(let q=0;q<60;q++)pl.push([f(a[0],b[0],c[0],d[0],q/60),f(a[1],b[1],c[1],d[1],q/60)])}
  const l=[];let acc=0,nx=0;for(let i=0;i<pl.length;i++){if(i)acc+=Math.hypot(pl[i][0]-pl[i-1][0],pl[i][1]-pl[i-1][1]);if(acc>=nx){l.push({x:pl[i][0],z:pl[i][1]});nx++}}
  const L=l.length,bo=l.map(p=>h0[cell0(p.x,p.z)]);l.forEach((p,i)=>{let y=0;for(let q=-9;q<10;q++)y+=bo[(i+q+L)%L]/19;p.y=y+.15;const a=l[(i+L-1)%L],b=l[(i+1)%L],m=Math.hypot(b.x-a.x,b.z-a.z)||1;p.tx=(b.x-a.x)/m;p.tz=(b.z-a.z)/m});
  for(const [s,a] of MXS)for(let q=0;q<34;q++){const p=l[(s+q)%L];p.y+=a===1?q<7?2.1*(q/7)**1.3:q<12?2.1:q<21?2.1*(1-(q-12)/9):0:a===2?q<6?1.8*(q/6)**1.2:q<8?1.8-(q-6)*.9:q<13?.2:q<15?.2+(q-13)*.75:q<24?1.7*(1-(q-15)/9):0:q<30?.55*(.5-.5*Math.cos(q*1.047)):0} // Tisch, Doppelsprung, Waschbrett
  return l}
/* Die Strecke in den Boden drücken */
function mxLegen(){const d0=F32().fill(99),y0=F32();for(const p of mxBahn)feld(p.x,p.z,9,(k,x,z)=>{const d=Math.abs((x-p.x)*-p.tz+(z-p.z)*p.tx),e=Math.abs((x-p.x)*p.tx+(z-p.z)*p.tz),q=Math.hypot(d,e);if(q<d0[k]){d0[k]=q;y0[k]=p.y}});
  for(let k=0;k<NN;k++)if(d0[k]<9){h0[k]=lerp(y0[k],h0[k],smooth(3.4,8.6,d0[k]));if(d0[k]<4.4)pfad[k]=2}}
const cell0=(x,z)=>clamp(Math.round((z-Z0)/C),0,N-1)*N+clamp(Math.round((x+H)/C),0,N-1);

const WD=[
 {s:0,rand:6,y:(x,z,n1,n2)=>.5+n1*2.6+n2*1.1,berge:[{x:-118,z:104,r:58,h:17,p:1.15,s:12},WINDB], // Wiese: Bach, Mühlteich, Windberg, Crossstrecke, Erdwall
  form(){for(let k=0;k<NN;k++){const x=-H+k%N*C,z=Z0+(k/N|0)*C,d=Math.abs(z-276-5*Math.sin(x*.03));if(d<8)h0[k]+=clamp((1.2+4.5/1.6-d)*1.6,0,4.5)*smooth(0,9,Math.min(x+H,H-x))}},erde:(x,z)=>Math.abs(z-276)<16,
  nach(){mxBahn=mxBauen();mxLegen()},
  fluss:[{m:x=>172+12*Math.sin(x*.022)+5*Math.sin(x*.06+1),b:4,u:10,bett:-2.3,lv:-1.1,furt:[12,-120]}],
  seen:{muehl:{x:-58,z:222,rx:17,rz:13,lv:1.2,bett:-1,v0:0},tuempel:{x:-74,z:56,rx:8,rz:7,lv:.6,bett:-.5,v0:0}},lager:{x:22,z:206,y:2.4,name:'Windberg'},portal:{x:0,z:336,y:1.2},gipfel:WINDB,
  wege:()=>{const a=wegWind();return[[[0,-23,0],[3,8,1.2],[14,52,2],[18,100,2.2],[12,150,1.4]],[[12,194,1.4],[20,206,2.4],[16,240,2.4],[6,262,2.4]],[[0,292,2],[0,322,1.2]],[[18,92,2.2],[-20,98,2.4],[-58,126,3]],[[20,206,2.4],[40,212,2.6],a[0]],a,[[14,40,1.8],[40,34,1.8],[62,40,1.8]]]},
  brocken:()=>{const a=wegWind();return[aufWeg(a,9,2.2),aufWeg(a,17,2.5),[-112,200,2.2],[96,276,2.4]]},
  adern:[{art:13,x:-134,z:44,r:8,c:.3,d:4,wo:'Ziegelhang'},{art:13,x:44,z:150,r:7,c:.3,d:3.5,wo:'Bachufer'},{art:1,x:-132,z:200,r:7,c:.8,d:4,wo:'Westufer'},{art:2,x:104,z:262,r:6,c:.6,d:3.5,wo:'Rückseite vom Windberg'}],
  grab:{x:-66,z:142,y:-2,hoch:4,l:7.5,b:4,yaw:.4,name:'T-Rex',was:'ein T-Rex-Skelett'}},
 {s:40,rand:5,y:(x,z,n1,n2)=>{let y=.9+n1*2.4+n2;const o=smooth(118,134,x+8*(n1-.5))*smooth(0,30,z);if(o>0){const t=o*(4+11*smooth(125,180,x)*(.6+.8*n1))/3.4,f=Math.floor(t);y+=3.4*(f+smooth(.5,.95,t-f))}return y},berge:[], // Sumpftal: drei Moorbänder, Moorsee, Dünen im Westen, Felsen im Osten
  form(){for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=-H+i*C,z=Z0+j*C,d=breit(MOOR,x,z)+(nz(x*.06+3,z*.06)-.5)*7;if(x+14*(nz(x*.04+8,z*.04)-.5)<-126&&z>6+8*nz(x*.1,3))bio[k]=2;if(d>4)continue;const ins=smooth(.66,.76,nz(x*.05+60,z*.05+9)),sw=(1-smooth(0,4,d))*(1-ins);if(sw<=0)continue;h0[k]=lerp(h0[k],-.8+(nz(x*.45,z*.45)-.5)*.75,sw);if(sw>.4)bio[k]=1;if(sw>.6)wl[k]=-1.05}},
  seen:{moor:{x:-74,z:212,rx:24,rz:17,lv:.3,bett:-2.2,v0:0},altarm:{x:66,z:108,rx:12,rz:9,lv:.4,bett:-.7,v0:0}},lager:{x:16,z:208,y:2,name:'Moorinsel'},portal:{x:0,z:336,y:1.2},
  wege:()=>[[[0,-23,0],[3,8,1.2],[10,50,1.5]],[[6,84,1.5],[12,122,1.5]],[[12,178,1.6],[16,208,2],[10,244,1.6]],[[4,286,1.6],[0,322,1.2]],[[16,208,2],[58,204,2],[78,202,2.2]],[[8,100,1.5],[-60,104,1.6],[-104,106,1.6]]],
  brocken:()=>[[150,78,2.4],[146,104,2.6],[60,226,2.1]],
  adern:[{art:7,x:-116,z:108,r:9,c:.2,d:3,wo:'Torfstich West'},{art:7,x:62,z:240,r:8,c:.2,d:3,wo:'Torfstich Ost'},{art:8,x:-74,z:212,r:5,c:.6,d:2.4,wo:'Grund vom Moorsee'},{art:8,x:132,z:306,r:4.5,c:2.2,d:2.6,wo:'Alter Strand'},{art:1,x:158,z:90,r:7,c:.6,d:4,wo:'Felshang'}],
  grab:{x:94,z:204,y:-2,hoch:4.4,l:10,b:4,yaw:-.3,name:'Dampfer',was:'ein versunkener Raddampfer'}},
 {s:80,rand:5,sand:true,y:(x,z,n1,n2)=>{const q=1-Math.abs(2*nz(x*.021+z*.008+20,z*.034)-1);return .7+n1*1.6+q*q*4.2*smooth(0,40,z)},berge:[TAFEL,{x:-132,z:100,r:38,h:16,p:.4,s:30},{x:152,z:122,r:30,h:13,p:.35,s:70}], // Wüste: Dünen, zwei Treibsandbänder, große Schlucht, Tafelberge, Oase, Öl
  form(){for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=-H+i*C,z=Z0+j*C,d=breit(TREIB,x,z);if(d>5||bio[k]===3)continue;h0[k]=lerp(.1+(nz(x*.3,z*.3)-.5)*.25,h0[k],smooth(0,5,d));if(d<1.2)bio[k]=5}},
  fluss:[{m:x=>158+9*Math.sin(x*.025)+4*Math.sin(x*.06),b:4.5,u:11,bett:-6.4,lv:-99,furt:[-70]}],
  seen:{oase:{x:-60,z:206,rx:15,rz:12,lv:.9,bett:-1.5,v0:0}},lager:{x:18,z:206,y:2,name:'Karawanserei'},portal:{x:0,z:336,y:1.2},gipfel:TAFEL,
  wege:()=>{const a=wegTafel();return[[[0,-23,0],[3,8,1],[10,50,1.6],[12,72,1.2]],[[10,98,1.4],[2,130,1.6],[-40,130,1.6],[-68,132,1.2]],[[-68,186,1.2],[-20,198,1.8],[18,206,2],[10,230,1.4]],[[6,260,1.4],[0,322,1.2]],[[18,206,2],[48,226,2.2],a[0]],a]},
  brocken:()=>{const a=wegTafel();return[aufWeg(a,8,2.3),aufWeg(a,17,2.6),[-104,112,2.2],[100,214,2]]},oel:[[-96,44],[92,118],[-44,294]],
  adern:[{art:9,x:-150,z:186,r:9,c:.2,d:3,wo:'Salzpfanne'},{art:9,x:88,z:40,r:8,c:.3,d:3,wo:'Salzkruste'},{art:10,x:120,z:250,r:6,c:.6,d:3,wo:'Oben auf dem Tafelberg'},{art:5,x:-132,z:100,r:4.5,c:1.2,d:2.4,wo:'Kleiner Tafelberg'}],
  grab:{x:66,z:192,y:-2.6,hoch:5,l:7.5,b:7.5,yaw:0,name:'Tempel',was:'ein uralter Tempel'}},
 null, // war der Vulkan
 {s:120,rand:8,y:(x,z,n1,n2)=>1+n1*2+n2+16*smooth(62,180,z)*(1-smooth(222,312,z)),berge:[{x:-84,z:186,r:88,h:56,p:1,s:17},ZUCKER], // Schneepass: Passhöhe zwischen zwei Bergen, Eisseen, Wehen, Schneebrett
  form(){for(const [a,b,c,e] of EISSEE)feld(a,b,c*1.5,(k,x,z)=>{const d=Math.hypot((x-a)/c,(z-b)/e);if(d<1.4)h0[k]=lerp(.3,h0[k],smooth(.95,1.4,d));if(d<.95)bio[k]=8})},
  nach(){const l=LAWINE;feld(l.x,l.z,34,(k,x,z)=>{const m=(1-smooth(l.rx,l.rx+9,Math.abs(x-l.x)))*(1-smooth(l.rz-4,l.rz+8,Math.abs(z-l.z)));if(m>0)h0[k]=lerp(h0[k],18+(-28-x)*.9,m)})},
  schnee(k,x,z,st,n){const l=LAWINE,br=(1-smooth(l.rx-4,l.rx+1,Math.abs(x-l.x)))*(1-smooth(l.rz-6,l.rz,Math.abs(z-l.z)));if(br>0)return .3+1.6*br;if(st>.85)return 0;
    const w=Math.max(1-smooth(2,7,Math.abs(z-63-2.5*Math.sin(x*.07))),1-smooth(2,7,Math.abs(z-272-3*Math.sin(x*.05))))*(1.3+.5*n),la=Math.max(0,3.2-Math.abs(z-217-3*Math.sin(x*.06))*.62)*(1-smooth(40,60,Math.abs(x)));
    return(pdW[k]<3.8?.42:.18+.34*n)*(1-smooth(.5,.85,st))+(w+la)*(1-smooth(.3,.6,st))},
  seen:{},lager:{x:20,z:200,y:17.5,name:'Berghütte'},portal:{x:0,z:336,y:1.2},gipfel:ZUCKER,
  wege:()=>{const a=wegZucker();return[[[0,-23,0],[3,8,1.2],[14,46,2.2],[-14,86,5],[22,124,9.5],[-4,158,14.5],[14,184,17],[20,200,17.5]],[[20,200,17.5],[8,226,16.5],[24,256,11.5],[-6,288,5.5],[0,322,1.4]],[[20,200,17.5],[46,198,18.6],a[0]],a,[[-6,288,5.5],[40,300,3],[54,300,2.8]]]},
  brocken:()=>{const a=wegZucker();return[aufWeg(a,25,2.4),aufWeg(a,33,2.7),[-58,226,2.2],[-120,96,2.3]]},
  adern:[{art:1,x:-126,z:84,r:7.5,c:.6,d:4,wo:'Alter Stollen'},{art:4,x:-66,z:238,r:5.5,c:.6,d:3,wo:'Nordwand'},{art:11,x:112,z:196,r:5,c:.8,d:2.8,wo:'Gipfel vom Zuckerhut'}],
  grab:{x:66,z:302,y:-1.6,hoch:4,l:6,b:4,yaw:.5,name:'Mammut',was:'ein Mammut'}},
 {s:160,rand:7,y:(x,z,n1,n2)=>1+n1*3+n2*1.2,berge:[{x:-120,z:236,r:70,h:26,p:1.2,s:52},{x:116,z:96,r:54,h:15,p:1.1,s:9}], // Tiefer Wald: Fluss und Bach, dichter Wald überall, Sägewerk, Riesenbäume
  fluss:[{m:x=>150+10*Math.sin(x*.024)+4*Math.sin(x*.07),b:4,u:9,bett:-2.1,lv:-.75,furt:[-90]},{m:x=>262+9*Math.sin(x*.03+1)+3*Math.sin(x*.08),b:2.8,u:7,bett:-1.7,lv:-.75,furt:[]}],
  seen:{weiher:{x:-58,z:208,rx:14,rz:11,lv:1,bett:-1.2,v0:0},becken:{x:60,z:122,rx:13,rz:10,lv:-.95,bett:-3,v0:0}},lager:{x:18,z:196,y:2.4,name:'Forsthaus'},portal:{x:0,z:336,y:1.2},saege:{x:-34,z:104,y:2},gipfel:{x:-120,z:236},
  wege:()=>[[[0,-23,0],[3,8,1.2],[10,50,2],[0,92,2.2],[-20,104,2]],[[10,170,1.2],[18,196,2.4],[14,236,2]]],
  brocken:()=>[[-104,206,2.3],[100,104,2.4],[138,214,2.2]],
  adern:[{art:2,x:-118,z:214,r:6.5,c:.6,d:3.5,wo:'Bärenkopf'},{art:4,x:116,z:96,r:5,c:1,d:3,wo:'Eulenhügel'},{art:1,x:150,z:222,r:7.5,c:.5,d:4,wo:'Köhlerplatte'}],
  grab:{x:76,z:200,y:-2,hoch:4.2,l:7.5,b:3.4,yaw:.2,name:'Dampflok',was:'eine alte Dampflok'}},
 {s:200,rand:6,y:(x,z,n1,n2)=>1+n1*2+n2+13*smooth(270,297,z+4*Math.sin(x*.04)),berge:[MARMOR], // Steinbruch: Kessel mit Stufen, Grubensee, Marmorberg, Fluss, Dorf auf der Hochfläche
  form(){feld(-84,104,72,(k,x,z)=>{const d=Math.hypot(x+84,z-104)+(nz(x*.06+3,z*.06)-.5)*9,b=clamp((64-d)/10,0,3);if(b<=0)return;const f=Math.floor(b);h0[k]=lerp(h0[k],2,smooth(0,.6,b))-2.75*(Math.min(3,f)+(f<3?smooth(.7,.98,b-f):0));bio[k]=3})},
  fluss:[{m:x=>216+10*Math.sin(x*.025)+4*Math.sin(x*.06+2),b:5,u:10,bett:-2.5,lv:-.9,furt:[-130]}],
  seen:{grube:{x:-84,z:108,rx:13,rz:11,lv:-5.2,bett:-7.4,v0:0}},lager:{x:18,z:186,y:2.2,name:'Steinhof'},portal:{x:0,z:336,y:14},gipfel:MARMOR,
  wege:()=>{const a=wegMarmor();return[[[0,-23,0],[3,8,1.2],[10,50,2],[16,100,2.4],[14,150,2.4],[18,186,2.2]],[[10,46,2],[-26,54,1.2],[-52,66,-1.4],[-64,90,-4.6],[-68,100,-5.9]],[[16,104,2.4],[28,118,2.8],a[0]],a,[[12,246,2],[4,264,2.4]]]},
  brocken:()=>{const a=wegMarmor();return[aufWeg(a,8,2.4),aufWeg(a,8.6,2.2),aufWeg(a,18,2.6),aufWeg(a,18.6,2.3),aufWeg(a,27,2.8),[-60,112,2.2],[-108,90,2.4]]},
  adern:[{art:12,x:118,z:120,r:7,c:.4,d:4,wo:'Oben am Marmorberg'},{art:12,x:56,z:138,r:6.5,c:.7,d:4,wo:'Unterer Bruch'},{art:3,x:-112,z:122,r:6,c:.5,d:3.2,wo:'Kessel, Westseite'},{art:1,x:150,z:254,r:7,c:.7,d:4,wo:'Flusskohle'}],
  grab:{x:70,z:248,y:-2,hoch:3.6,l:7,b:7,yaw:0,name:'Ufo',was:'ein Ufo'}}];

/* Tagebau: der Dicke Brocken mit drei Abbaustufen im Westen, davor eine ebene Sohle fürs Schaufelrad, dazu zwei Berge und ein Restloch */
const SOHLE={x:17,z:190,l:19,b:48,y:2.4},BROCKENB={x:112,z:190,r:104,h:54,p:.75,s:71};
WD[8]={s:240,rand:10,y:(x,z,n1,n2)=>1+n1*2.4+n2,berge:[BROCKENB,{x:-118,z:262,r:84,h:42,p:.9,s:33},{x:-136,z:66,r:50,h:21,p:1,s:12}],
  form(){const s=SOHLE;feld(60,s.z,110,(k,x,z)=>{const q=Math.abs(z-s.z)+(nz(x*.07,z*.07+4)-.5)*9;if(x<s.x-s.l-9||x>112||q>s.b+14)return;
      if(x<s.x+s.l){h0[k]=lerp(s.y,h0[k],Math.max(smooth(0,9,s.x-s.l-x),smooth(s.b-2,s.b+14,q)));return}
      const w=x+(nz(z*.06+8,2.5)-.5)*6,st=[[s.x+s.l+2,10],[s.x+s.l+18,19],[s.x+s.l+35,29]];let y=s.y;for(const [a,b] of st)y=lerp(y,b,smooth(a-1.6,a+1.6,w));if(x<88)h0[k]=lerp(Math.min(h0[k],y+(h0[k]-y)*smooth(84,90,x)),h0[k],smooth(s.b,s.b+12,q))})},
  seen:{restloch:{x:-62,z:170,rx:21,rz:15,lv:.6,bett:-3.4,v0:0}},lager:{x:-26,z:112,y:2.2,name:'Tagesanlagen'},
  wege:()=>[[[0,-23,0],[3,8,1.2],[8,50,1.8],[6,100,2.2],[4,146,2.4],[4,236,2.4],[2,276,2],[0,322,1.2]],[[6,104,2.2],[-12,110,2.2]]],
  brocken:()=>[[-90,110,2.3],[-60,230,2.4],[70,60,2.5]],
  adern:[{art:1,x:47,z:176,r:8,c:.5,d:5,wo:'Erste Sohle'},{art:1,x:64,z:206,r:8,c:.5,d:5,wo:'Zweite Sohle'},{art:1,x:-118,z:244,r:8,c:.6,d:4,wo:'Alter Schacht'}]};
/* Globale Orte der Welt setzen. Läuft vor jedem genesis() */
function weltDaten(m){const d=m===GROSSW?ERZTAL:WD[m];ADERN=d.adern;SEEN=d.seen;LAGER=d.lager;GIPFEL=d.gipfel||null;GRAB=d.grab||null;OEL=d.oel||[];SAEGE=d.saege||null;Object.assign(PORTAL,d.portal||{x:0,z:-900,y:1});mxBahn=null}
const brockenListe=()=>map===GROSSW?BROCKEN():WD[map].brocken();

function flussBauen(f){for(let i=0;i<N;i++){const x=-H+i*C,m=f.m(x),u=f.furt.reduce((a,q)=>Math.max(a,1-smooth(8,19,Math.abs(x-q))),0),w=lerp(f.u,f.lv<-50?25:f.u+10,u),bett=lerp(f.bett,f.lv<-50?f.bett:f.lv-.3,u);
    for(let j=Math.max(0,Math.ceil((m-w-Z0)/C));j<=Math.min(N-1,Math.floor((m+w-Z0)/C));j++){const k=j*N+i,d=Math.abs(Z0+j*C-m),n=(nz(x*.2+5,j*.1)-.5)*1.4;h0[k]=Math.min(h0[k],lerp(bett,h0[k],smooth(lerp(f.b,f.b-1,u),w+n*(1-u)-.7,d)));
      if(f.lv<-50){if(d<w-.5)bio[k]=3}else{if(d<f.b+1.6)wl[k]=f.lv;if(d<f.b+.8)bio[k]=u>.35?3:1}}}}

function genesisWelt(w){const sand=!!w.sand;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=-H+i*C,z=Z0+j*C,rand=Math.min(x+H,H-x,z-Z0,Z1-z),n1=nz(x*.03+9+w.s,z*.03),n2=nz(x*.085+31,z*.085+7+w.s);
    let y=w.y(x,z,n1,n2)*smooth(YARD+1,YARD+14,z)+smooth(58,22,rand)*smooth(-12,34,z)*w.rand*(.5+n1);if(sand)bio[k]=2;
    for(const b of w.berge){const e=berg(b,x,z,b.s);if(e>y){if(sand&&e>y+.4)bio[k]=3;y=e}}
    h0[k]=y*smooth(0,24,rand);wl[k]=-99}
  if(w.form)w.form();
  feld(LAGER.x,LAGER.z,30,(k,x,z)=>{h0[k]=lerp(LAGER.y,h0[k],smooth(0,9,Math.max(Math.abs(x-LAGER.x)-15,Math.abs(z-LAGER.z)-9)))});
  if(SAEGE)feld(SAEGE.x,SAEGE.z,30,(k,x,z)=>{const d=Math.max(Math.abs(x-SAEGE.x)-13,Math.abs(z-SAEGE.z)-11);h0[k]=lerp(SAEGE.y,h0[k],smooth(0,8,d));if(d<3)pfad[k]=1});
  seenBauen();wegeBauen(w.wege());for(const f of w.fluss||[])flussBauen(f);if(w.nach)w.nach();
  /* Ebene Plätze: Abladeplatz, Steinbrecher, Zieltor, Ölfelder */
  feld(ZONE.x,ZONE.z,12,(k,x,z)=>{const d=Math.max(Math.abs(x-ZONE.x),Math.abs(z-ZONE.z));h0[k]=lerp(1,h0[k],smooth(4,8.5,d));if(d<3.8){bio[k]=4;fix[k]=1}});
  feld(-34.5,-20,13,(k,x,z)=>{h0[k]=lerp(0,h0[k],smooth(0,4,Math.max(Math.abs(x+34.5)-7,Math.abs(z+20)-4)))});
  feld(PORTAL.x,PORTAL.z,24,(k,x,z)=>{const d=Math.max(Math.abs(x-PORTAL.x),Math.abs(z-PORTAL.z));h0[k]=lerp(PORTAL.y,h0[k],smooth(9,16,d));if(d<8.3){bio[k]=4;fix[k]=1}});
  for(const [a,b] of OEL)feld(a,b,14,(k,x,z)=>{h0[k]=lerp(1.4,h0[k],smooth(5,13,Math.hypot(x-a,z-b)))});
  /* Ausgrabung: ein Hügel, darunter liegt etwas */
  if(GRAB){const g=GRAB,cs=Math.cos(g.yaw),sn=Math.sin(g.yaw);feld(g.x,g.z,g.l+18,(k,x,z)=>{const u=(x-g.x)*cs-(z-g.z)*sn,v=(x-g.x)*sn+(z-g.z)*cs,e=Math.hypot(Math.max(0,Math.abs(u)-g.l),Math.max(0,Math.abs(v)-g.b));h0[k]=Math.max(h0[k],g.y+g.hoch+.7+.5*nz(x*.2,z*.2)-e*.48);if(e<9)wl[k]=-99;if(!e)grT[k]=g.y;if(e<3&&bio[k]!==2)bio[k]=0})}
  for(let k=0;k<NN;k++)if(Z0+(k/N|0)*C<YARD){fix[k]=1;h0[k]=0}
  hangGrenze(k=>bio[k]===2||bio[k]===5?.6:bio[k]===1?1:3.3);if(sand||map===1)hangGrenze(k=>bio[k]===2||bio[k]===5?.6:bio[k]===1?1:3.3);
  /* Boden, Bewuchs */
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=-H+i*C,z=Z0+j*C,a=i>1?k-2:k,b=i<N-2?k+2:k,c=j>1?k-2*N:k,d=j<N-2?k+2*N:k,y=h0[k],st=Math.hypot(h0[b]-h0[a],h0[d]-h0[c])/(4*C),n=nz(x*.13+50,z*.13+20),d4=Math.min(Math.max(Math.abs(x-LAGER.x)-13,Math.abs(z-LAGER.z)-7),SAEGE?Math.max(Math.abs(x-SAEGE.x)-10,Math.abs(z-SAEGE.z)-8):99),rand=Math.min(x+H,H-x,z-Z0,Z1-z);
    let g=map===4?0:1;if(fix[k])g=0;else if(bio[k]===1){g=map===1?1:0;if(st>.8){bio[k]=3;g=0}}else if(bio[k])g=0;else if(wl[k]>-50&&y<wl[k]-.3&&st<.7){bio[k]=1;g=0}else if(st>.62+.2*n&&!(w.erde&&w.erde(x,z))){bio[k]=3;g=0}
    if(pfad[k]&&!fix[k]&&(pfad[k]===2||pdW[k]<3.6)){g=0;comp[k]=pfad[k]===2?.5:.85;if(bio[k]===1)bio[k]=0}
    if(d4<15&&!bio[k]){g*=smooth(0,4,d4+n*3-2);comp[k]=Math.max(comp[k],.8*(1-smooth(0,3,d4)))}
    mb[k]=bio[k]===1?h0[k]-(map===1?1.5:1.1):bio[k]===5?h0[k]-1.6:999;wild[k]=g;grain[k]=255*(nz(x*.9,z*.9)*.6+hash(i,j)*.4);
    uneb[k]=fix[k]?0:(bio[k]===8?.12:1.3)*((nz(x*.3+5,z*.3)-.5)*.6+(nz(x*.85,z*.85+9)-.5)*.34)*smooth(0,6,rand)*smooth(YARD,YARD+5,z)*(pfad[k]?.6:1);h[k]=h0[k];
    if(w.schnee&&!fix[k]&&z>YARD+2&&rand>1.5){const e=w.schnee(k,x,z,st,n)*smooth(1.5,5,rand)*smooth(YARD+2,YARD+8,z)*smooth(4,6.5,Math.max(Math.abs(x-ZONE.x),Math.abs(z-ZONE.z)))*smooth(8.8,12,Math.max(Math.abs(x-PORTAL.x),Math.abs(z-PORTAL.z)))*(bio[k]===8?.3+1.2*smooth(.5,.75,nz(x*.16+3,z*.16)):1)*smooth(0,3,Math.max(Math.abs(x+34.5)-7,Math.abs(z+20)-4));if(e>.02){loose[k]=e;sa[k]=1;h[k]+=e}}}
  adernLegen();for(let k=0;k<NN;k++)if(ea[k]&&loose[k]>.3){h[k]-=loose[k]-.2;loose[k]=.2}
  if(GRAB){let v=0;feld(GRAB.x,GRAB.z,GRAB.l+12,k=>{if(grT[k]>-50)v+=(h[k]-grT[k])*C*C});GRAB.v0=v}
  if(map===4)lawineVoll=lawVol();
  if(w.ende)w.ende();seenMessen();genesisEnde()}

/* ---------- Kiesvorkommen: Flecken, in denen der Boden selbst Kies ist, bis KTIEF tief ----------
   Höhen bleiben, wie sie sind, darum passen alte Spielstände. Die Orte hängen nur von hash() und dem Urgelände ab. KIESE: {x,z,r} der aktuellen Welt */
let KIESE=[];const kZelle=(x,z)=>{const i=Math.round((x+H)/C),j=Math.round((z-Z0)/C);return i<3||j<3||i>N-4||j>N-4?-1:j*N+i};
function kiesLegen(){kies.fill(0);KIESE=[];const weg=[[ZONE.x,ZONE.z,14],[PORTAL.x,PORTAL.z,20],[LAGER.x,LAGER.z,24],...ADERN.map(a=>[a.x,a.z,a.r+5]),...OEL.map(a=>[a[0],a[1],16]),...Object.values(SEEN).map(s=>[s.x,s.z,Math.max(s.rx,s.rz)*1.4]),...(GRAB?[[GRAB.x,GRAB.z,GRAB.l+16]]:[]),...(SAEGE?[[SAEGE.x,SAEGE.z,22]]:[])];
  const gut=k=>k>=0&&!fix[k]&&!pfad[k]&&!ea[k]&&wl[k]<-50&&(bio[k]===0||bio[k]===2||bio[k]===3)&&Math.abs(h0[k+2]-h0[k-2])<.85&&Math.abs(h0[k+2*N]-h0[k-2*N])<.85;
  for(let i=0;i<900&&KIESE.length<9;i++){const nah=KIESE.length<2,x=(hash(i+map*31,11.3)*2-1)*(nah?75:H-34),z=nah?4+hash(i+map*31,27.1)*70:20+hash(i+map*31,27.1)*(Z1-60),r=7+hash(i+map*31,5.9)*6;
    if(KIESE.some(o=>Math.hypot(o.x-x,o.z-z)<(nah?30:46))||weg.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+r))continue;let n=0,g=0;for(let a=0;a<24;a++){const q=r*(a%3+1)/3,w=a*.82;n++;if(gut(kZelle(x+Math.cos(w)*q,z+Math.sin(w)*q)))g++}if(g<n*.86)continue;
    KIESE.push({x,z,r});feld(x,z,r*1.5,(k,a,b)=>{const d=Math.hypot(a-x,b-z)/(r*(.7+.6*nz(a*.16+x,b*.16))),f=(1-smooth(.72,1.08,d))*(.82+.36*nz(a*1.1,b*1.1+9));if(f>.1&&gut(k))kies[k]=Math.max(kies[k],Math.min(1,f))})}}
