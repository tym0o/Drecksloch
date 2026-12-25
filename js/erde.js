const hAt=(x,z)=>{const u=clamp((x+H)/C,0,N-1.001),v=clamp((z-Z0)/C,0,N-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i,y=lerp(lerp(h[k],h[k+1],a),lerp(h[k+N],h[k+N+1],a),b);return dkN?Math.max(y,deckY(x,z)):y};
const cell=(x,z)=>{const i=Math.round((x+H)/C),j=Math.round((z-Z0)/C);return i<3||j<3||i>N-4||j>N-4?-1:j*N+i};
const wake=k=>{const i=k%N,j=k/N|0,c=(j/CH|0)*CN+(i/CH|0);live[c]=dirty[c]=netD[c]=wAn[c]=1;
  const a=i%CH,b=j%CH;if(!a&&i)dirty[c-1]=wAn[c-1]=1;if(a===CH-1&&i<N-1)dirty[c+1]=wAn[c+1]=1;if(!b&&j)dirty[c-CN]=wAn[c-CN]=1;if(b===CH-1&&j<N-1)dirty[c+CN]=wAn[c+CN]=1;
  // Kanten werden über 2 Zellen weichgezeichnet, deshalb auch die Nachbarblöcke neu malen
  if(a<3&&i>2)dirty[c-1]=1;if(a>CH-4&&i<N-3)dirty[c+1]=1;if(b<3&&j>2)dirty[c-CN]=1;if(b>CH-4&&j<N-3)dirty[c+CN]=1;changed=true};
const floorOf=k=>Math.max(fix[k]?h0[k]:ROCK,grT[k]);
const CM=[0,0,0]; // Mischung des zuletzt abgetragenen Materials: Schotter, Matsch, Sand
const KTIEF=3.6,kiesHier=k=>kies[k]>.12&&h[k]-loose[k]>h0[k]-KTIEF*kies[k];
const base=k=>{const b=bio[k];CM[0]=b===3||kiesHier(k)?1:0;CM[1]=b===1&&h[k]-loose[k]>mb[k]?1:0;CM[2]=b===2||b===5?1:0};
function cut(k,y,max){ // traegt Material bis y ab, gibt Volumen zurueck
  const d=Math.min(h[k]-Math.max(y,floorOf(k)),max);if(d<=0)return 0;
  const l=Math.min(d,loose[k])/d;base(k);CM[0]=lerp(CM[0],gr[k],l);CM[1]=lerp(CM[1],mu[k],l);CM[2]=lerp(CM[2],sa[k],l);
  if(ea[k])erzCut(k,h[k],d);
  h[k]-=d;loose[k]=Math.max(0,loose[k]-d);wild[k]=0;tint[k]*=.5;comp[k]=0;road[k]=0;mob[k]=20;wake(k);return d*C*C}
function put(k,d,g,m,s){ // legt Material obendrauf, oberste 25 cm bestimmen die Mischung
  const a=d/(Math.min(loose[k],.25)+d);gr[k]=lerp(gr[k],g,a);mu[k]=lerp(mu[k],m,a);sa[k]=lerp(sa[k],s,a);
  h[k]+=d;loose[k]+=d;comp[k]*=Math.max(0,1-d*12);if(d>.006)road[k]=0;wild[k]=Math.max(0,wild[k]-d*30);tint[k]*=.9;wake(k)}
const KER=[[0,0,4],[1,0,2],[-1,0,2],[0,1,2],[0,-1,2],[1,1,1],[1,-1,1],[-1,1,1],[-1,-1,1]];
function pour(x,z,vol,g=0,m=0,s=0){const k=cell(x,z);if(k<0)return;for(const [a,b,w] of KER){const q=k+a+b*N;put(q,vol*w/16/(C*C),g,m,s);mob[q]=10}}
// 0 = traegt, 1 = bodenloser Sumpf. Schotter hilft schnell, Erde braucht viel mehr Hoehe
const softK=k=>{if(k<0||road[k]||dkN&&dk[k]>-50)return 0;if(map===4)return smooth(.45,1.15,loose[k]*sa[k])*(1-smooth(.35,.75,comp[k]))*.95;let s=bio[k]===1||bio[k]===5?smooth(.1,.6,h[k]-loose[k]-mb[k])*(1-.9*B8*trock[k]):0;
  s*=1-clamp(loose[k]*(1-mu[k])*(gr[k]>.45?2.7:.9)*(1+.4*comp[k]),0,1);return Math.max(s,mu[k]*clamp(loose[k]*2,0,.9))};
const NBA=[1,0,1,-1],NBB=[0,1,1,1],NBQ=[1,N,N+1,N-1],NBL=[C,C,C*1.414,C*1.414],NBG=NBL.map(l=>.26*l); // rechts, unten, schraeg: Richtung, Schritt im Feld, Abstand, ab hier lohnt das Hinsehen
let crumbs=0,rumble=0;
function settle(){ // Ruhe haelt steiler als Bewegung, dadurch entstehen richtige Rutschungen. Steile Waende brechen als Scholle ab
  for(let cj=0;cj<CN;cj++)for(let ci=0;ci<CN;ci++){const c=cj*CN+ci;if(!live[c])continue;let act=false;
    for(let j=Math.max(3,cj*CH);j<Math.min(N-4,cj*CH+CH);j++)for(let i=Math.max(3,ci*CH);i<Math.min(N-4,ci*CH+CH);i++){const k=j*N+i;
      if(mob[k]){mob[k]--;act=true}
      for(let e=0;e<4;e++){const q=k+NBQ[e];let t=k,o=q,d=h[k]-h[q];if(d<0){t=q;o=k;d=-d}
        if(d<NBG[e])continue;const a=NBA[e],b=NBB[e],l=NBL[e];
        const lo=loose[t]>.02&&comp[t]<.5;let li;
        // Kies rieselt: kaum Unterschied zwischen Ruhe und Bewegung, Kegel mit gut 33 Grad. Erde klebt: hält fast 45 Grad und rutscht dann in einem Schwung nach
        if(lo)li=lerp(mob[t]?.82:.97,.67+(mob[t]?-.02:.05),gr[t])+(map===4?.22:-.1)*sa[t]-.34*mu[t];
        else li=bio[t]===2||bio[t]===5?.66:kies[t]>.12&&kiesHier(t)?.72:bio[t]===3?6:bio[t]===1&&h[t]-loose[t]>mb[t]?1.1:2.9;
        const ex=d-li*l;if(ex<(mob[t]?.01:.004))continue;
        if(!lo){if(fix[t]&&loose[t]<.02)continue;act=true;const rieselt=bio[t]===2||bio[t]===5||li===.72,th=rieselt?.15:.3+hash(i,j)*.35;
          for(const [u,v] of KER){const w=t+u+v*N;if(fix[w])continue;comp[w]=0;road[w]=0;base(w);if(loose[w]<.02){gr[w]=CM[0];mu[w]=CM[1];sa[w]=CM[2]}loose[w]=Math.max(loose[w],th);wild[w]*=.4;mob[w]=30;wake(w)}
          comp[t]=0;if(crumbs>0&&!rieselt){crumbs--;let vol=0; // echte Scholle: das Material fehlt danach in der Wand
            for(let n=0;n<5;n++){const w=t+KER[n][0]+KER[n][1]*N,m=Math.min(.16,loose[w]-.02,h[w]-h[o]);if(m>0&&!fix[w]){h[w]-=m;loose[w]-=m;vol+=m*C*C}}
            if(vol>.004){const s=t===k?1:-1;clump(-H+(t%N)*C,h[t]+.35,Z0+(t/N|0)*C,a*s*.6,.2,b*s*.6,vol,0,gr[t],mu[t],sa[t])}}continue}
        act=true;const m=Math.min(ex*(.17+.13*gr[t]),loose[t]);h[t]-=m;loose[t]-=m;wild[t]=Math.max(0,wild[t]-m*25);road[t]=0;put(o,m,gr[t],mu[t],sa[t]);mob[t]=mob[o]=14;wake(t);rumble+=m;
        if(m>.01&&crumbs>0&&Math.random()<.008){crumbs--;const s=t===k?1:-1,v=Math.min(loose[t],.06+Math.random()*.12);h[t]-=v;loose[t]-=v;clump(-H+(t%N)*C,h[t]+.3,Z0+(t/N|0)*C,a*s*.6,.2,b*s*.6,v*C*C,0,gr[t],mu[t],sa[t])}}
      }
    if(!act)live[c]=0}}
