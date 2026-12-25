/* ---------- Zusammenstöße: Maschinen, Gebäude und Fußgänger ----------
   Jede Maschine ist ein gedrehter Kasten: STOSS=[nach hinten, nach vorn, halbe Breite, Gewicht in t]. Geprüft wird über die Achsen beider Kästen (SAT).
   Jeder schiebt nur, was er selbst rechnet (netzMein), den Rest macht drüben der andere */
const STOSS=[[2.35,2.35,1.75,20],[2.5,3,1.95,18],[1.05,1.05,.36,.25],[3.9,4.45,1.45,13],[2.75,2.75,1.3,11],[3.55,3.5,1.5,16],[3.7,3.4,1.5,17]],SLASTER=[4.6,4.6,1.4,60],STEER=[3.5,3.3,1.45,15];
const BAUTEN=[]; // feste Kästen {x,z,yaw,l,b,h}: halbe Länge, halbe Breite, Höhe
const kasten=(v,[h1,v1,b,m],g=v.g||1)=>{const [fx,fz]=fwd(v.yaw),c=(v1-h1)/2*g;return{v,x:v.x+fx*c,z:v.z+fz*c,fx,fz,l:(h1+v1)/2*g,b:b*g,m:m*g*g,y:v.y||0}};
const bauKasten=o=>{const [fx,fz]=fwd(o.yaw||0);return{x:o.x,z:o.z,fx,fz,l:o.l,b:o.b,m:1e9,y:o.y||0,h:o.h||9}};
/* Wie tief stecken a und b ineinander? Liefert [Tiefe, nx, nz], Richtung von b nach a, oder null */
function kastenStoss(a,b){const dx=a.x-b.x,dz=a.z-b.z;if(dx*dx+dz*dz>(a.l+a.b+b.l+b.b)**2)return null;let best=1e9,nx=0,nz=0;
  for(const [x,z] of [[a.fx,a.fz],[-a.fz,a.fx],[b.fx,b.fz],[-b.fz,b.fx]]){const r=Math.abs(a.fx*x+a.fz*z)*a.l+Math.abs(-a.fz*x+a.fx*z)*a.b+Math.abs(b.fx*x+b.fz*z)*b.l+Math.abs(-b.fz*x+b.fx*z)*b.b,d=dx*x+dz*z,t=r-Math.abs(d);if(t<=0)return null;if(t<best){best=t;const s=d<0?-1:1;nx=x*s;nz=z*s}}
  return[best,nx,nz]}
const ecken=k=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([q,w])=>[k.x+k.fx*k.l*q-k.fz*k.b*w,k.z+k.fz*k.l*q+k.fx*k.b*w]);
const drinK=(k,x,z,r=0)=>{const dx=x-k.x,dz=z-k.z;return Math.abs(dx*k.fx+dz*k.fz)<k.l+r&&Math.abs(dz*k.fx-dx*k.fz)<k.b+r};
/* Wo berühren sie sich ungefähr? Mittel aller Ecken, die im anderen stecken */
function stossOrt(a,b){let x=0,z=0,n=0;for(const [p,q] of [[a,b],[b,a]])for(const [ex2,ez2] of ecken(p))if(drinK(q,ex2,ez2,.05)){x+=ex2;z+=ez2;n++}return n?[x/n,z/n]:[(a.x+b.x)/2,(a.z+b.z)/2]}
let stossT=0;
function kracht(x,z,y,v,selbst){if(v<1.2||time<stossT)return;stossT=time+.18;const s=clamp((v-1)/9,.08,1)*nah(x,z,70);rausch(900,140,.28,.5*s,{q:.6});klang(210+Math.random()*90,70,.32,.4*s,{typ:'square'});klang(1250+Math.random()*500,420,.12,.16*s,{typ:'triangle'});
  if(selbst){shake=Math.max(shake,clamp(v/8,.2,1.4));}for(let i=0;i<Math.min(6,v|0);i++)puff(x+(Math.random()-.5)*1.4,y+.6+Math.random(),z+(Math.random()-.5)*1.4,.8)}
/* Eine Maschine bekommt einen Schubs: Tempo entlang der Wand weg, am Rand getroffen dreht sie sich */
function schubs(k,nx,nz,d,teil,ort,vn){const v=k.v,q=d*teil;v.x+=nx*q;v.z+=nz*q;const rx=ort[0]-v.x,rz=ort[1]-v.z,dreh=clamp((rz*nx-rx*nz)*q/(k.l*k.l)*.8,-.05,.05);if(v!==truck&&!v.fest)v.yaw+=dreh;
  const [fx,fz]=fwd(v.yaw),a=v.v*(fx*nx+fz*nz);if(a<0)v.v*=1-Math.min(1,Math.abs(fx*nx+fz*nz)*teil*(k.m>1e8?1:1.15));
  if(vn>.4&&teil>.02&&!v.fest){const w=Math.min(9,vn*teil*(v===bi?.9:.55));v.kx=(v.kx||0)+nx*w;v.kz=(v.kz||0)+nz*w}
  if(v===bi&&vn>8&&!bi.air&&!(bi.dead>0)&&netzMein(bi)){bi.dead=1.1;bi.v*=.2;if(V[cur]===bi&&playing&&!fuss.an)toast('Autsch! Gegen die Wand')}}
const stossAlle=()=>{const l=V.map((v,i)=>kasten(v,STOSS[i]));if(kp.load)l[3].m+=kp.load*1.6;if(Math.abs(truck.x)<H+5)l.push(kasten(truck,SLASTER));if(teDa())l.push(kasten(teOrt(),STEER,1));for(const m of SM)if(m.da)l.push(kasten(m,m.stoss));for(const p of PARK)l.push(kasten(p,STOSS[p.i]));return l};
let stossL=[];
function stossen(){const l=stossL=stossAlle(),flach=k=>!(k.v.air&&k.v.y>rhAt(k.v.x,k.v.z)+1.6)&&!(k.v.hoch>2.6),mein=k=>k.v===te?teMein():k.v.sm?smMein(k.v):flMein(k.v),tempo=k=>{const v=k.v,t=v.v||0;return[k.fx*t+(v.kx||0),k.fz*t+(v.kz||0)]};
  for(let i=0;i<l.length;i++){const a=l[i];if(!flach(a))continue;
    for(let j=i+1;j<l.length;j++){const b=l[j];if(!flach(b)||Math.abs(a.y-b.y)>3.2||tiefPaar(a.v,b.v))continue;const ma=mein(a),mb=mein(b);if(!ma&&!mb)continue;const s=kastenStoss(a,b);if(!s)continue;const [d,nx,nz]=s,ort=stossOrt(a,b),[ax,az]=tempo(a),[bx,bz]=tempo(b),vn=-((ax-bx)*nx+(az-bz)*nz);
      // Wer steht, bremst mit: Handbremse und Ketten halten dagegen. Laster und Teermaschine bleiben in der Spur
      const last=k=>k.v===truck?1e7:k.v===te?te.faehrt?k.m:1e6:k.m*(Math.abs(k.v.v||0)<.15?k.v.hand||k.v.fest?3:1.6:1),A=last(a),B=last(b),ta=B/(A+B);
      // Rechnet drüben ein anderer, bleibt ein Rest stehen. Den sieht er und weicht aus, sonst ließe sich nichts Fremdes schieben
      const de=ma&&mb?d:Math.max(0,d-.14);if(ma&&a.v!==truck)schubs(a,nx,nz,de,ta,ort,vn);if(mb&&b.v!==truck)schubs(b,-nx,-nz,d,1-ta,ort,vn);if(vn>1.2)kracht(ort[0],ort[1],a.y,vn,playing&&(smIch?a.v===smIch||b.v===smIch:!fuss.an&&(a.v===V[cur]||b.v===V[cur])))}
    if(!mein(a)||a.v.traeg||a.v===truck||a.v===te&&!te.faehrt)continue;
    for(const o of BAUTEN){if(Math.abs(a.x-o.x)>o.l+o.b+9||Math.abs(a.z-o.z)>o.l+o.b+9||a.y>(o.h||9))continue;const k=bauKasten(o),s=kastenStoss(a,k);if(!s)continue;const [ax,az]=tempo(a),vn=-(ax*s[1]+az*s[2]),ort=stossOrt(a,k);schubs(a,s[1],s[2],s[0],1,ort,0);if(a.v.kx||a.v.kz){const q=(a.v.kx||0)*s[1]+(a.v.kz||0)*s[2];if(q<0){a.v.kx-=q*s[1];a.v.kz-=q*s[2]}}if(a.v===bi&&vn>8&&!bi.dead){bi.dead=1.1;if(V[cur]===bi&&!fuss.an&&playing)toast('Autsch! Das war eine Wand')}if(vn>1.2)kracht(ort[0],ort[1],a.y,vn,a.v===V[cur]&&playing&&!fuss.an)}}}
/* Fußgänger: raus aus Maschinen, Wänden und anderen Leuten. Wer angefahren wird, fliegt ein Stück */
function rausAus(f,k,r){const dx=f.x-k.x,dz=f.z-k.z,a=dx*k.fx+dz*k.fz,b=dz*k.fx-dx*k.fz,da=k.l+r-Math.abs(a),db=k.b+r-Math.abs(b);if(da<=0||db<=0)return null;let nx,nz,d;if(da<db){const s=Math.sign(a||1);nx=k.fx*s;nz=k.fz*s;d=da}else{const s=Math.sign(b||1);nx=-k.fz*s;nz=k.fx*s;d=db}f.x+=nx*d;f.z+=nz*d;return[nx,nz]}
function stossFuss(f){for(const k of stossL){if(f.y+f.luft>k.y+2.2)continue;const n=rausAus(f,k,.32);if(!n)continue;const v=(k.v.v||0)*(k.fx*n[0]+k.fz*n[1])+(k.v.kx||0)*n[0]+(k.v.kz||0)*n[1];if(v>2&&f.luft<=0){f.kx=n[0]*v*.9;f.kz=n[1]*v*.9;f.vy=Math.min(6.5,2.2+v*.45);f.luft=.01;kracht(f.x,f.z,f.y,v*.7,true);toast(['Autsch!','Hey, pass auf!','Aua!'][Math.random()*3|0])}}
  for(const o of BAUTEN)if(Math.abs(f.x-o.x)<o.l+o.b+2&&Math.abs(f.z-o.z)<o.l+o.b+2)rausAus(f,bauKasten(o),.32);
  for(const p of fussLeute()){const dx=f.x-p.x,dz=f.z-p.z,d=Math.hypot(dx,dz)||1;if(d<.62){f.x=p.x+dx/d*.62;f.z=p.z+dz/d*.62}}
  if(f.kx||f.kz){const x=f.x+f.kx*.016,z=f.z+f.kz*.016;if(inMap(x,z,-2)){f.x=x;f.z=z}const q=f.luft>0?.99:.82;f.kx*=q;f.kz*=q;if(Math.abs(f.kx)+Math.abs(f.kz)<.1)f.kx=f.kz=0}}
