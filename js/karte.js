/* ---------- Gelaende: Hoehenfeld mit lockerem Material ---------- */
const N=361,C=.4,H=(N-1)*C/2,CH=16,CN=Math.ceil(N/CH),ROCK=-9,YARD=-25,NN=N*N;
const Z0=-48,Z1=Z0+2*H;       // x geht von -H bis H, z von Z0 (hinterm Bauhof) bis Z1 (hinterm Zieltor)
const OLDN=241,OLDI=(N-OLDN)/2; // altes Raster bis 0.2.1, liegt mittig an der Bauhofkante
const inMap=(x,z,m=0)=>Math.abs(x)<H+m&&z>Z0-m&&z<Z1+m;
const F32=()=>new Float32Array(NN),U8=()=>new Uint8Array(NN);
const h=F32(),h0=F32(),loose=F32(),wild=F32(),tint=F32(),grain=F32(),
  gr=F32(),mu=F32(),sa=F32(), // Anteil Schotter, Matsch, Sand in der lockeren Schicht (Rest ist Erde)
  comp=F32(),                 // wie fest gewalzt
  mb=F32(),wl=F32(),          // Unterkante Sumpfschlamm, Grundwasserspiegel (Vulkan: Lava)
  bio=U8(),                   // 0 Wiese, 1 Sumpf, 2 Sand, 3 Fels, 4 Beton, 5 Treibsand, 6 Asche, 7 Lavabett
  uneb=F32(),                 // Buckel und Dellen obendrauf, gehoert nicht zu h und wird nicht gespeichert
  road=U8(),fix=U8(),mob=U8();
const live=new Uint8Array(CN*CN),dirty=new Uint8Array(CN*CN);
const ZONE={x:-1,z:35},PORTAL={x:0,z:84};
const WELT=['Wiese','Sumpftal','Treibsandwüste','Vulkan'],NACH=['auf die Wiese','ins Sumpftal','in die Wüste','zum Vulkan'];
const HART=[1,1,1.3,1.6];     // wie schnell man versinkt

/* Abstand zur Mitte der weichen Baender, quer ueber die ganze Karte */
const swampD=(x,z)=>Math.min(Math.abs(z-(-1+4*Math.sin(x*.08)+(noise(x*.1+40,7)-.5)*4)),Math.abs(z-(66+2.5*Math.sin(x*.07+1)))+1.5);
const sandD=(x,z)=>Math.min(Math.abs(z-(6+4*Math.sin(x*.06))),Math.abs(z-(64+3*Math.sin(x*.05+2)))+1);
const lavaD=(x,z)=>Math.min(Math.abs(z-(3+4*Math.sin(x*.07))),Math.abs(z-(62+3*Math.sin(x*.05)))-1);
const wlAt=(x,z)=>map===1?lerp(-4,-1.05,1-smooth(9,15,swampD(x,z))):map===3?lerp(-4,-.6,1-smooth(5.5,9,lavaD(x,z))):-4;
const wall=(d,hg,top)=>clamp((top+hg/1.6-Math.abs(d))*1.6,0,hg); // Wall quer ueber die Karte, zu steil zum Hochfahren

function genesis(){
  for(const a of [loose,tint,gr,mu,sa,comp,bio,road,fix,mob])a.fill(0);mb.fill(999);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const k=j*N+i,x=-H+i*C,z=Z0+j*C,rand=Math.min(x+H,H-x,z-Z0,Z1-z);
    const edge=smooth(0,9,rand),yard=smooth(YARD+1,YARD+9,z),pd=Math.max(Math.abs(x-ZONE.x),Math.abs(z-ZONE.z)),pp=Math.max(Math.abs(x-PORTAL.x),Math.abs(z-PORTAL.z));
    const ziel=y=>lerp(1,y,smooth(9,14,pp)); // rund ums Zieltor ist es eben
    let y,g=1;
    if(map===0){y=(noise(x*.06+9,z*.06)*2.4-.7)*edge*yard;
      y+=5.5*Math.exp(-((x-24)**2+(z-26)**2)/130)*edge+4*Math.exp(-((x+28)**2+(z-18)**2)/110)*edge;
      y+=(5*Math.exp(-((x-56)**2+(z-42)**2)/120)+6*Math.exp(-((x+54)**2+(z-46)**2)/140))*edge;
      y=ziel(y)+wall(z-(62+2.5*Math.sin(x*.07)),3.7,1)*smooth(0,2.5,rand)}
    else if(map===1){const sw=1-smooth(7,10,swampD(x,z)),weg=1-smooth(48,56,z),so=smooth(12,20,z)*weg,we=1-smooth(-12,-4,x),ea=smooth(7,15,x);
      y=(noise(x*.07+3,z*.07)*1.5-.3)*yard+so*.7;
      y+=so*we*(1.3+.9*Math.sin(x*.33+z*.2)+noise(x*.12,z*.12)*1.6);
      const t=so*ea*(3.5+noise(x*.09,z*.09)*6)*smooth(12,30,z+x*.35),st=1.5;y+=Math.floor(t/st)*st+st*smooth(.55,1,t/st-Math.floor(t/st));
      y=ziel(lerp(1,y,smooth(4,8,pd)))*edge;
      y=lerp(y,-.8+(noise(x*.45,z*.45)-.5)*.75,sw);
      if(sw>.4){bio[k]=1;mb[k]=y-1.5}else if(so*we>.45)bio[k]=2;else if(so*ea>.12)bio[k]=3}
    else if(map===2){const sw=1-smooth(7.5,9.5,sandD(x,z)),cd=Math.abs(z-(48+1.5*Math.sin(x*.06)));g=0;
      y=(noise(x*.06+20,z*.06)*1.6+.5+.6*Math.sin(x*.2+z*.13+noise(x*.05,z*.05)*5))*yard;
      y=ziel(lerp(1,lerp(.7,y,smooth(5,11,cd)),smooth(4,8,pd)))*edge;
      y=lerp(y,.1+(noise(x*.3,z*.3)-.5)*.25,sw);y=lerp(y,-2.3,1-smooth(3.2,3.9,cd)); // Schlucht
      bio[k]=cd<5.5?3:2;if(sw>.4){bio[k]=5;mb[k]=y-1.6}if(z<YARD+6)bio[k]=2}
    else{const ld=lavaD(x,z),la=1-smooth(3.6,5.2,ld),fl=smooth(.62,.8,noise(x*.11+60,z*.11))*smooth(9,16,Math.abs(x));g=0;
      y=(noise(x*.08+50,z*.08)*1.7+.15+fl*3)*yard;
      y=ziel(lerp(1,y,smooth(4,8,pd)))*edge;const wd=z-(47+Math.sin(x*.09)),wh=wall(wd,3.9,1.2)*smooth(0,2.5,rand);
      y=lerp(Math.max(y,ld<12?.25*yard*edge:0),-1.8,la)+wh;bio[k]=fl*yard>.3||wh>.2?3:6;if(y<-.6&&ld<8)bio[k]=7}
    if(map&&pd<3.8||pp<8.3){bio[k]=4;fix[k]=1;g=0}
    if(z<YARD){fix[k]=1;g=0}
    uneb[k]=fix[k]?0:((noise(x*.3+5,z*.3)-.5)*.6+(noise(x*.85,z*.85+9)-.5)*.34)*smooth(0,6,rand)*smooth(YARD,YARD+5,z)*smooth(8.3,11,pp)*(map?smooth(3.8,6,pd):1);
    h0[k]=h[k]=y;wl[k]=wlAt(x,z);wild[k]=g;grain[k]=noise(x*.9,z*.9)*.6+hash(i,j)*.4;
  }
  const add=(x,z,f,r)=>{for(let j=2;j<N-2;j++)for(let i=2;i<N-2;i++){const px=-H+i*C,pz=Z0+j*C,a=f(px-x,pz-z);if(a>.02){const k=j*N+i;h[k]+=a;loose[k]+=r?a:a*.1;wild[k]=0;uneb[k]=0;if(map===2)sa[k]=1}}};
  add(10,map?-18:-17,(x,z)=>2.4-Math.hypot(x,z*.9)*.62,true);
  if(!map){ // Startrampe und Landehuegel fuers Bike
    add(-6,8,(x,z)=>Math.abs(z)<2.4&&x>0&&x<7?2.1*(x/7)**1.5:0,false);
    add(13,8,(x,z)=>Math.abs(z)<3&&x>0&&x<9?1.9*(1-x/9):0,false)}
  live.fill(1);dirty.fill(1);snapshot();
}
