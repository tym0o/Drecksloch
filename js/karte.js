/* ---------- Gelaende: Hoehenfeld mit lockerem Material ---------- */
/* Das Erztal (GROSSW) ist viermal so groß und braucht deshalb ein eigenes Raster. Die Rastergröße steht beim Laden der Seite fest, der Wechsel dahin und zurück lädt neu (weltWechsel in hud.js).
   dreckspatz-gross im sessionStorage: ein Gast muss das Raster vom Gastgeber nehmen, egal was im eigenen Spielstand steht */
const GROSSW=7,RASTER=521,GROSS=(()=>{const lies=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};try{const z=sessionStorage.getItem('dreckspatz-gross');if(z!==null){sessionStorage.removeItem('dreckspatz-gross');return z==='1'}const m=lies('dreckspatz-modus')||'karriere',s=lies(m==='karriere'?'dreckspatz-s':'dreckspatz-'+m+'-s');return !!s&&s.map===GROSSW}catch(e){return false}})();
const N=GROSS?1041:RASTER,C=.4,H=(N-1)*C/2,HMAX=GROSS?78:32,HFEIN=GROSS?400:1000,CH=16,CN=Math.ceil(N/CH),ROCK=-9,YARD=-25,NN=N*N;
const Z0=-48,Z1=Z0+2*H;       // x geht von -H bis H, z von Z0 (hinterm Bauhof) bis Z1 (hinterm Zieltor)
const inMap=(x,z,m=0)=>Math.abs(x)<H+m&&z>Z0-m&&z<Z1+m;
const F32=()=>new Float32Array(NN),U8=()=>new Uint8Array(NN);
const h=F32(),h0=F32(),loose=F32(),wild=F32(),tint=F32(),grain=F32(),
  gr=F32(),mu=F32(),sa=F32(), // Anteil Schotter, Matsch, Sand in der lockeren Schicht (Rest ist Erde). Auf dem Schneepass ist Sand Schnee
  comp=F32(),                 // wie fest gewalzt
  mb=F32(),wl=F32(),          // Unterkante Sumpfschlamm, Grundwasserspiegel (Vulkan: Lava)
  bio=U8(),                   // 0 Wiese, 1 Sumpf, 2 Sand, 3 Fels, 4 Beton, 5 Treibsand, 6 Asche, 7 Lavabett, 8 Eis
  uneb=F32(),                 // Buckel und Dellen obendrauf, gehoert nicht zu h und wird nicht gespeichert
  road=U8(),fix=U8(),mob=U8();
const wd=F32(),trock=F32(); // Wassertiefe und wie trocken ein Bachbett ist, beides aus wasser.js
const live=new Uint8Array(CN*CN),dirty=new Uint8Array(CN*CN),netD=new Uint8Array(CN*CN); // Bloecke, die rutschen, neu gemalt oder uebers Netz geschickt werden muessen
const ZONE={x:-1,z:35},PORTAL={x:0,z:GROSS?-900:148}; // im Erztal gibt es kein Zieltor
const WELT=['Wiese','Sumpftal','Treibsandwüste','Vulkan','Schneepass','Tiefer Wald','Steinbruch','Erztal'],KETTE=7,NACH=['auf die Wiese','ins Sumpftal','in die Wüste','zum Vulkan','auf den Schneepass','in den tiefen Wald','in den Steinbruch'];
const HART=[1,1,1.3,1.6,1,1.1,1.1,1.1];     // wie schnell man versinkt

/* Abstand zur Mitte der weichen Baender, quer ueber die ganze Karte */
const swampD=(x,z)=>Math.min(Math.abs(z-(-1+4*Math.sin(x*.08)+(noise(x*.1+40,7)-.5)*4)),Math.abs(z-(66+2.5*Math.sin(x*.07+1)))+1.5,Math.abs(z-(112+3*Math.sin(x*.06+2))));
const sandD=(x,z)=>Math.min(Math.abs(z-(6+4*Math.sin(x*.06))),Math.abs(z-(64+3*Math.sin(x*.05+2)))+1,Math.abs(z-(92+3*Math.sin(x*.06+4))));
const lavaD=(x,z)=>Math.min(Math.abs(z-(3+4*Math.sin(x*.07))),Math.abs(z-(62+3*Math.sin(x*.05)))-1,Math.abs(z-(92+4*Math.sin(x*.06+1))));
const flussD=(x,z)=>Math.abs(z-(64+3*Math.sin(x*.06)+(noise(x*.09+55,3)-.5)*2));
const bachD=(x,z)=>Math.min(Math.abs(z-(50.5+2*Math.sin(x*.06)+(noise(x*.09+20,3)-.5)*2.5)),Math.abs(z-(106+4*Math.sin(x*.05+1))));
const seeD=(x,z)=>Math.min(Math.hypot((x+22)/1.4,z-24),Math.hypot((x-6)/3.4,z-64),Math.hypot((x+58)/2.2,z-96),Math.hypot((x-62)/2,z-40)); // zugefrorene Seen
/* Wasserstand beim Start der Welt. Danach fliesst das Wasser, wlAt ist der Stand jetzt (-99: trocken) */
const wl0At=(x,z)=>map===GROSSW?wl[clamp(Math.round((z-Z0)/C),0,N-1)*N+clamp(Math.round((x+H)/C),0,N-1)]:map===1?lerp(-4,-1.05,1-smooth(9,15,swampD(x,z))):map===3?lerp(-4,-.6,1-smooth(5.5,9,lavaD(x,z))):map===5?lerp(-4,-.75,1-smooth(4.5,8,bachD(x,z))):map===6?lerp(-4,-.7,1-smooth(4,7,flussD(x,z))):-4;
const wlAt=(x,z)=>{if(map===3)return wl0At(x,z);const i=Math.round((x+H)/C),j=Math.round((z-Z0)/C),k=j*N+i;return i<0||j<0||i>=N||j>=N||wd[k]<.02?-99:h[k]+wd[k]};
const PEGEL=[-4,-1.05,-4,-.6,-4,-.75,-.7,-1.9],pegel=k=>map===GROSSW?wl[k]:wl[k]>-3.9?PEGEL[map]:-4; // ebener Wasserstand, wl faellt zum Ufer hin ab
let wdDa=false; // Wasserstand kam aus dem Spielstand
function wasserStart(){wdDa=false;for(let k=0;k<NN;k++)wd[k]=map===3?0:Math.max(0,pegel(k)-h[k])}
const weit=(x,z)=>Math.max(smooth(62,80,Math.abs(x)),smooth(76,90,z))*(Math.max(0,noise(x*.04+map*17,z*.04+5)-.42)*15+noise(x*.09,z*.09+30)*.8)*smooth(6,20,map===1?swampD(x,z)-3:map===2?sandD(x,z)-3:map===3?lavaD(x,z):map===5?bachD(x,z):map===6?flussD(x,z)+8:99); // Huegel draussen, wo frueher die Karte zu Ende war
/* Geländestand: 0 sind die Karten bis 0.6, 1 ist buckliger. Gespeichertes Gelände ist nur der Unterschied zu genesis(), deshalb behält es seinen Stand (`gel` im Spielstand) */
let gel=1;
const RAU=[1,.75,.6,.8,.8,1,.8];
const rau=(x,z)=>{const m=map*37,a=noise(x*.043+300+m,z*.043+11)-.5,b=noise(x*.1+140+m,z*.1+71)-.5,c=Math.abs(noise(x*.06+77+m,z*.06+19)-.5);return(a*7+b*2.9+(x*.16*(noise(z*.02+m,4)-.5))-(map===2||map===4?0:.75)*(1-smooth(.01,.09,c)))*RAU[map]}; // Kuppen, Buckel, Schräglage, Rinnen
const rauM=(x,z,rand,pd,pp)=>smooth(2,14,rand)*smooth(YARD+4,YARD+19,z)*smooth(10,19,pp)*(map?smooth(5,14,pd):smooth(3,9,Math.max(Math.abs(x-4)-18,Math.abs(z-8)-3)))*
  (map===1?smooth(8,17,swampD(x,z)):map===2?smooth(9,16,sandD(x,z))*smooth(5,12,Math.min(Math.abs(z-(48+1.5*Math.sin(x*.06))),Math.abs(z-(118+3*Math.sin(x*.05))))):map===3?smooth(6,14,lavaD(x,z)):map===4?smooth(8,16,seeD(x,z))*smooth(8,15,Math.abs(z-6)):map===5?smooth(5,12,bachD(x,z)):map===6?smooth(6,14,flussD(x,z)):1); // Wasser, Plätze und Rampe bleiben, wie sie sind
const wall=(d,hg,top)=>clamp((top+hg/1.6-Math.abs(d))*1.6,0,hg); // Wall quer ueber die Karte, zu steil zum Hochfahren

function genesis(stand){
  if(stand===undefined){const d=rd(wKey(map));stand=d&&d.h&&d.v===3?d.gel|0:1}gel=stand;
  for(const a of [loose,tint,gr,mu,sa,comp,bio,road,fix,mob])a.fill(0);mb.fill(999);if(map===GROSSW)return genesisGross();
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const k=j*N+i,x=-H+i*C,z=Z0+j*C,rand=Math.min(x+H,H-x,z-Z0,Z1-z);
    const edge=smooth(0,9,rand),yard=smooth(YARD+1,YARD+9,z),pd=Math.max(Math.abs(x-ZONE.x),Math.abs(z-ZONE.z)),pp=Math.max(Math.abs(x-PORTAL.x),Math.abs(z-PORTAL.z));
    const ziel=y=>lerp(1,y+weit(x,z)*edge*yard,smooth(9,14,pp)); // rund ums Zieltor ist es eben
    let y,g=1,snee=0;
    if(map===0){y=(noise(x*.06+9,z*.06)*2.4-.7)*edge*yard;
      y+=5.5*Math.exp(-((x-24)**2+(z-26)**2)/130)*edge+4*Math.exp(-((x+28)**2+(z-18)**2)/110)*edge;
      y+=(5*Math.exp(-((x-56)**2+(z-42)**2)/120)+6*Math.exp(-((x+54)**2+(z-46)**2)/140))*edge;
      y=ziel(y)+Math.max(wall(z-(62+2.5*Math.sin(x*.07)),3.7,1),wall(z-(112+5*Math.sin(x*.05+2)),4.2,1.4))*smooth(0,2.5,rand)}
    else if(map===1){const sw=1-smooth(7,10,swampD(x,z)),weg=1-smooth(48,56,z),so=smooth(12,20,z)*weg,we=1-smooth(-12,-4,x),ea=smooth(7,15,x);
      y=(noise(x*.07+3,z*.07)*1.5-.3)*yard+so*.7;
      y+=so*we*(1.3+.9*Math.sin(x*.33+z*.2)+noise(x*.12,z*.12)*1.6);
      const t=so*ea*(3.5+noise(x*.09,z*.09)*6)*smooth(12,30,z+x*.35),st=1.5;y+=Math.floor(t/st)*st+st*smooth(.55,1,t/st-Math.floor(t/st));
      y=ziel(lerp(1,y,smooth(4,8,pd)))*edge;
      y=lerp(y,-.8+(noise(x*.45,z*.45)-.5)*.75,sw);
      if(sw>.4){bio[k]=1;mb[k]=y-1.5}else if(so*we>.45)bio[k]=2;else if(so*ea>.12)bio[k]=3}
    else if(map===2){const sw=1-smooth(7.5,9.5,sandD(x,z)),cd=Math.min(Math.abs(z-(48+1.5*Math.sin(x*.06))),Math.abs(z-(118+3*Math.sin(x*.05))));g=0;
      y=(noise(x*.06+20,z*.06)*1.6+.5+.6*Math.sin(x*.2+z*.13+noise(x*.05,z*.05)*5))*yard;
      y=ziel(lerp(1,lerp(.7,y,smooth(5,11,cd)),smooth(4,8,pd)))*edge;
      y=lerp(y,.1+(noise(x*.3,z*.3)-.5)*.25,sw);y=lerp(y,-2.3,1-smooth(3.2,3.9,cd)); // Schlucht
      bio[k]=cd<5.5?3:2;if(sw>.4){bio[k]=5;mb[k]=y-1.6}if(z<YARD+6)bio[k]=2}
    else if(map===3){const ld=lavaD(x,z),la=1-smooth(3.6,5.2,ld),fl=smooth(.62,.8,noise(x*.11+60,z*.11))*smooth(9,16,Math.abs(x));g=0;
      y=(noise(x*.08+50,z*.08)*1.7+.15+fl*3)*yard;
      y=ziel(lerp(1,y,smooth(4,8,pd)))*edge;const wh=Math.max(wall(z-(47+Math.sin(x*.09)),3.9,1.2),wall(z-(118+2*Math.sin(x*.07)),4.2,1.6))*smooth(0,2.5,rand);
      y=lerp(Math.max(y,ld<12?.25*yard*edge:0),-1.8,la)+wh;bio[k]=fl*yard>.3||wh>.2?3:6;if(y<-.6&&ld<8)bio[k]=7}
    else if(map===4){const wehe=(1-smooth(5.5,9,Math.abs(z-(6+2.5*Math.sin(x*.07)))))*(1.35+.5*noise(x*.15,z*.15)),law=Math.max(wall(z-(49+2*Math.sin(x*.06)),3.3,1.6),wall(z-(118+3*Math.sin(x*.05)),3.3,2.2))*.95,see=1-smooth(6,8,seeD(x,z));g=0; // Schneewehe, Lawine, See
      y=(noise(x*.06+31,z*.06)*2.6-.6)*yard;y+=(4.5*Math.exp(-((x-40)**2+(z-26)**2)/150)+4*Math.exp(-((x+42)**2+(z-30)**2)/160));
      y=ziel(lerp(1,y,smooth(4,8,pd)))*edge;y=lerp(y,.2,see);y=lerp(y,.6*edge,smooth(10,5,Math.abs(z-6))*.8);
      bio[k]=see>.6?8:noise(x*.1+70,z*.1)>.72&&see<.01?3:0;
      snee=z<YARD+2||pd<4.2||pp<8.8?0:(.16+.34*noise(x*.13+8,z*.13)+Math.max(wehe,law))*smooth(0,3,rand)*smooth(YARD+2,YARD+8,z)*smooth(4.2,6.5,pd)*smooth(8.8,12,pp)*(see>.5?.35+1.1*smooth(.45,.7,noise(x*.16+3,z*.16)):1)}
    else if(map===6){const fl=flussD(x,z),b=1-smooth(3,5,fl),sx=Math.abs(x),stufe=(smooth(30,34,sx)+smooth(44,48,sx)+smooth(58,62,sx))*3*smooth(2,8,z)*(1-smooth(70,78,z)),dorf=9*smooth(80,100,z+3*Math.sin(x*.05))*(1-smooth(122,138,z));g=0; // Steinbruch: Grube mit Felsstufen, Fluss, Dorf auf dem Huegel
      y=noise(x*.08+90,z*.08)*.9*yard+stufe+dorf;y=ziel(lerp(1,y,smooth(4,8,pd)))*edge;y=lerp(y,-1.2+(noise(x*.4,z*.4)-.5)*.5,b);
      bio[k]=b>.45?1:(stufe>.4&&z<76)||(dorf>.6&&dorf<8.4)?3:0;if(b>.45)mb[k]=y-1.2}
    else{const b=1-smooth(2.6,4.4,bachD(x,z)); // Tiefer Wald mit Bach
      y=(noise(x*.07+80,z*.07)*2.2-.4)*yard;y+=(3.5*Math.exp(-((x-34)**2+(z-18)**2)/140)+4*Math.exp(-((x+38)**2+(z-66)**2)/150));
      y=ziel(lerp(1,y,smooth(4,8,pd)))*edge;y=lerp(y,-1.2+(noise(x*.4,z*.4)-.5)*.5,b);if(b>.45){bio[k]=1;mb[k]=y-1.2}}
    let sl=0;if(gel){const m=rauM(x,z,rand,pd,pp);if(m>0){y+=rau(x,z)*m;if(map===0||map===5){sl=smooth(.64,.86,noise(x*.1+210,z*.1+33+map))*smooth(.6,1,m);if(sl>0)sl*=1-smooth(.12,.3,Math.hypot(rau(x+1.5,z)-rau(x-1.5,z),rau(x,z+1.5)-rau(x,z-1.5))/3)}}
      y=lerp(0,y,smooth(0,4,Math.max(Math.abs(x+34.5)-7,Math.abs(z+20)-4)))} // unterm Steinbrecher ist es eben
    if(map&&pd<3.8||pp<8.3){bio[k]=4;fix[k]=1;g=0}
    if(z<YARD){fix[k]=1;g=0}
    uneb[k]=fix[k]?0:(bio[k]===8?.12:gel?1.45:1)*((noise(x*.3+5,z*.3)-.5)*.6+(noise(x*.85,z*.85+9)-.5)*.34)*smooth(0,6,rand)*smooth(YARD,YARD+5,z)*smooth(8.3,11,pp)*(map?smooth(3.8,6,pd):1);
    h0[k]=y;h[k]=y+snee;if(snee>.01){loose[k]=snee;sa[k]=1}if(sl>.05){h0[k]=y-.42*sl;h[k]=y-.1*sl;loose[k]=.32*sl;mu[k]=Math.min(1,sl*1.6);g=0}wl[k]=wl0At(x,z);wild[k]=g;grain[k]=noise(x*.9,z*.9)*.6+hash(i,j)*.4;
  }
  const add=(x,z,f,r)=>{for(let j=2;j<N-2;j++)for(let i=2;i<N-2;i++){const px=-H+i*C,pz=Z0+j*C,a=f(px-x,pz-z);if(a>.02){const k=j*N+i;h[k]+=a;loose[k]+=r?a:a*.1;wild[k]=0;uneb[k]=0;if(map===2)sa[k]=1}}};
  add(10,map?-18:-17,(x,z)=>2.4-Math.hypot(x,z*.9)*.62,true);
  if(!map){ // Startrampe und Landehuegel fuers Bike
    add(-6,8,(x,z)=>Math.abs(z)<2.4&&x>0&&x<7?2.1*(x/7)**1.5:0,false);
    add(13,8,(x,z)=>Math.abs(z)<3&&x>0&&x<9?1.9*(1-x/9):0,false)}
  live.fill(1);dirty.fill(1);wasserStart();snapshot();
}
