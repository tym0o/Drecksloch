/* ---------- Gelaende: Hoehenfeld mit lockerem Material ---------- */
const N=241,C=.4,H=(N-1)*C/2,CH=16,CN=Math.ceil(N/CH),ROCK=-9,YARD=-25,NN=N*N;
const F32=()=>new Float32Array(NN),U8=()=>new Uint8Array(NN);
const h=F32(),h0=F32(),loose=F32(),wild=F32(),tint=F32(),grain=F32(),
  gr=F32(),mu=F32(),sa=F32(), // Anteil Schotter, Matsch, Sand in der lockeren Schicht (Rest ist Erde)
  comp=F32(),                 // wie fest gewalzt
  mb=F32(),wl=F32(),          // Unterkante Sumpfschlamm, Grundwasserspiegel
  bio=U8(),                   // 0 Wiese, 1 Sumpf, 2 Sand, 3 Fels, 4 Beton
  road=U8(),fix=U8(),mob=U8();
const live=new Uint8Array(CN*CN),dirty=new Uint8Array(CN*CN);
const ZONE={x:-1,z:35};
const swampD=(x,z)=>Math.abs(z-(-1+4*Math.sin(x*.08)+(noise(x*.1+40,7)-.5)*4));
const wlAt=(x,z)=>map?lerp(-4,-1.05,1-smooth(9,15,swampD(x,z))):-4;
function genesis(){
  for(const a of [loose,tint,gr,mu,sa,comp,bio,road,fix,mob])a.fill(0);mb.fill(999);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const k=j*N+i,x=-H+i*C,z=-H+j*C;
    const edge=smooth(0,9,Math.min(x+H,H-x,z+H,H-z)),yard=smooth(YARD+1,YARD+9,z);
    let y;
    if(!map){y=(noise(x*.06+9,z*.06)*2.4-.7)*edge*yard;
      y+=5.5*Math.exp(-((x-24)**2+(z-26)**2)/130)*edge+4*Math.exp(-((x+28)**2+(z-18)**2)/110)*edge}
    else{const sw=1-smooth(7,10,swampD(x,z)),so=smooth(12,20,z),we=1-smooth(-12,-4,x),ea=smooth(7,15,x);
      y=(noise(x*.07+3,z*.07)*1.5-.3)*yard+so*.7;
      y+=so*we*(1.3+.9*Math.sin(x*.33+z*.2)+noise(x*.12,z*.12)*1.6);
      const t=so*ea*(3.5+noise(x*.09,z*.09)*6)*smooth(12,30,z+x*.35),st=1.5;y+=Math.floor(t/st)*st+st*smooth(.55,1,t/st-Math.floor(t/st));
      const pd=Math.max(Math.abs(x-ZONE.x),Math.abs(z-ZONE.z));y=lerp(1,y,smooth(4,8,pd))*edge;
      y=lerp(y,-.8+(noise(x*.45,z*.45)-.5)*.75,sw);
      if(sw>.4){bio[k]=1;mb[k]=y-1.5}else if(so*we>.45)bio[k]=2;else if(so*ea>.12)bio[k]=3;
      if(pd<3.8){bio[k]=4;fix[k]=1}}
    if(z<YARD)fix[k]=1;
    h0[k]=h[k]=y;wl[k]=wlAt(x,z);wild[k]=z<YARD||bio[k]===4?0:1;grain[k]=noise(x*.9,z*.9)*.6+hash(i,j)*.4;
  }
  const add=(x,z,f,r)=>{for(let j=2;j<N-2;j++)for(let i=2;i<N-2;i++){const px=-H+i*C,pz=-H+j*C,a=f(px-x,pz-z);if(a>.02){const k=j*N+i;h[k]+=a;loose[k]+=r?a:a*.1;wild[k]=0}}};
  add(10,map?-18:-17,(x,z)=>2.4-Math.hypot(x,z*.9)*.62,true);
  if(!map){ // Startrampe und Landehuegel fuers Bike
    add(-6,8,(x,z)=>Math.abs(z)<2.4&&x>0&&x<7?2.1*(x/7)**1.5:0,false);
    add(13,8,(x,z)=>Math.abs(z)<3&&x>0&&x<9?1.9*(1-x/9):0,false)}
  live.fill(1);dirty.fill(1);
}
