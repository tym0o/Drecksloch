/* ---------- Mehrspieler: zusammen auf einer Baustelle, bis zu fuenf Leute ----------
   Browser reden direkt miteinander (WebRTC). Nur zum Finden laeuft es kurz ueber den oeffentlichen PeerJS-Server, einen eigenen Server gibt es nicht.
   Wer eine Maschine faehrt, rechnet sie auch. Alles ohne Fahrer, der Laster und das Geld gehoeren dem Gastgeber.
   Boden: Gaeste schicken, was sie veraendert haben (als Unterschied, mit Nummer). Der Gastgeber verrechnet das und schickt den echten Stand zurueck,
   samt der letzten verarbeiteten Nummer. Was noch unterwegs ist, rechnet der Gast obendrauf, deshalb springt sein eigenes Loch nicht */
const NV=24,NPLATZ=10,NPRE='dreckspatz-'+NV+'-',NFARBE=['#ffb700','#4db4ff','#ff6ba8','#7ddc5a','#c79bff','#ff7a3c','#3fe0d0','#f3efe4','#e8e04a','#ff5252'],PEERJS='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';
const NET={an:false,duell:false,gast:false,nr:0,code:'',peer:null,leute:[],sitze:[0,null,null,null,null,null,null],mid:V.map((_,i)=>i),leih:V.map(()=>0),wer:{},sitzQ:{},weiter:new Map(),gesagt:new Map(),verb:new Map(),fuell:[],klumpen:[],seil:null,ack:{},seq:0,offen:[],stand:V.map(()=>[]),alt:{},t:0,tb:0,ti:0,trek:0,zuf:new Map(),gT:0,gAn:false};
const netzMein=v=>{if(!NET.an)return true;if(v===truck)return !NET.gast;if(NET.duell)return v===V[0];const s=NET.sitze[V.indexOf(v)];return s===NET.nr||!NET.gast&&s==null};
const zahl=(v,d=0)=>Number.isFinite(v)?v:d,auf3=v=>Math.round(zahl(v)*1000)/1000;
const netzLaden=()=>new Promise((ja,nein)=>{if(window.Peer)return ja();const s=document.createElement('script');s.src=PEERJS;s.onload=ja;s.onerror=()=>nein(new Error('laden'));document.head.appendChild(s)});
const schick=(c,m)=>{if(c&&c.open)try{c.send(m)}catch(e){}};
/* Gast: an den Gastgeber. Gastgeber: an alle, ausser an den, von dem es kam */
const netzSag=(m,ohne)=>{if(!NET.an)return;for(const [nr,c] of NET.verb)if(nr!==ohne)schick(c,m)};
const netzText=e=>({'peer-unavailable':'Mit dem Code läuft gerade kein Spiel','unavailable-id':'Code schon vergeben, versuch es nochmal',network:'Keine Verbindung zum Vermittlungsserver',laden:'Der Mehrspieler-Teil lädt nicht, bist du online?','browser-incompatible':'Dieser Browser kann keinen Mehrspieler'}[e.type||e.message]||'Verbindung klappt nicht');
const nName=()=>(($('nName').value||'').trim()||'Baggerfahrer').slice(0,16);
const netzModPaket=()=>Object.fromEntries(Object.keys(MODI).map(m=>[m,typeof modhubAktiv==='function'?modhubAktiv(m):[]]));
const netzModGleich=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length<=200&&a.every(id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,40}$/.test(id))&&JSON.stringify([...new Set(a)].sort())===JSON.stringify([...new Set(b)].sort());

/* ---------- Bodenblock: je Feld 11 Byte. abs: echte Werte, sonst Unterschied zu dem, was schon verschickt ist ---------- */
/* Erst da, wenn wirklich zusammen gespielt wird (netzRef), das sind 11 MB */
let NH=null,NL=null,NM=null,NW=null,muss=null,nPuf=null;
const q16=v=>Math.round(clamp(v*HFEIN,-32767,32767)),misch=k=>(clamp(gr[k]*255+.5,0,255)|clamp(mu[k]*255+.5,0,255)<<8|clamp(sa[k]*255+.5,0,255)<<16|clamp(comp[k]*255+.5,0,255)<<24)>>>0,deck=k=>clamp(wild[k]*255,0,255)&248|road[k]&3;
function netzRef(){if(!NH){NH=new Int16Array(NN);NL=new Int16Array(NN);NM=new Uint32Array(NN);NW=new Uint16Array(NN);muss=new Uint8Array(NN);nPuf=new DataView(new ArrayBuffer(400000))}for(let k=0;k<NN;k++){NH[k]=q16(h[k]);NL[k]=q16(loose[k]);NM[k]=misch(k);NW[k]=deck(k)}netD.fill(0);muss.fill(0);NET.offen=[]}
let nBlock=0;
function bodenPacken(abs,max){let p=0,n=0;const weg=abs?null:new Map();
  for(let z=0;z<CN*CN&&n<max;z++){const c=nBlock;nBlock=(nBlock+1)%(CN*CN);if(!netD[c])continue;netD[c]=0;const kopf=p;p+=4;let m=0;const ci=c%CN,cj=c/CN|0;
    for(let j=cj*CH;j<Math.min(N,cj*CH+CH);j++)for(let i=ci*CH;i<Math.min(N,ci*CH+CH);i++){const k=j*N+i,a=q16(h[k]),b=q16(loose[k]),q=misch(k),w=deck(k),da=a-NH[k],db=b-NL[k];if(!da&&!db&&q===NM[k]&&w===NW[k]&&!(abs&&muss[k]))continue;
      nPuf.setUint8(p,(j-cj*CH)*CH+i-ci*CH);nPuf.setInt16(p+1,abs?a:clamp(da,-32767,32767));nPuf.setInt16(p+3,abs?b:clamp(db,-32767,32767));nPuf.setUint32(p+5,q);nPuf.setUint16(p+9,w);p+=11;m++;if(weg)weg.set(k,[da,db]);NH[k]=a;NL[k]=b;NM[k]=q;NW[k]=w;muss[k]=0}
    if(m){nPuf.setUint16(kopf,c);nPuf.setUint16(kopf+2,m);n+=m}else p=kopf}
  if(!p)return null;if(weg)NET.offen.push({nr:++NET.seq,weg});return new Uint8Array(nPuf.buffer.slice(0,p))}
function bodenLesen(u,abs){const d=u instanceof ArrayBuffer?new DataView(u):new DataView(u.buffer,u.byteOffset,u.byteLength);let p=0;
  while(p+4<=d.byteLength){const c=d.getUint16(p),m=d.getUint16(p+2);p+=4;if(c>=CN*CN||m>256||p+m*11>d.byteLength)return;const ci=c%CN,cj=c/CN|0;
    for(let z=0;z<m;z++,p+=11){const f=d.getUint8(p),k=(cj*CH+(f/CH|0))*N+ci*CH+f%CH;if(k>=NN)continue;const a=d.getInt16(p+1),b=d.getInt16(p+3),q=d.getUint32(p+5),w=d.getUint16(p+9);let mix=true;
      if(abs){const ph=q16(h[k])-NH[k],pl=q16(loose[k])-NL[k];let ih=0,il=0;for(const o of NET.offen){const e=o.weg.get(k);if(e){ih+=e[0];il+=e[1]}}
        NH[k]=clamp(a+ih,-32767,32767);NL[k]=Math.max(0,b+il);h[k]=(NH[k]+ph)/HFEIN;loose[k]=Math.max(0,(NL[k]+pl)/HFEIN);mix=!ph&&!ih}
      else{h[k]=clamp(h[k]+a/HFEIN,ROCK,HMAX);if(fix[k])h[k]=Math.max(h[k],h0[k]);loose[k]=Math.max(0,loose[k]+b/HFEIN);muss[k]=1}
      if(ea[k])eo[k]=Math.min(eo[k],h[k]-loose[k]);
      if(mix){gr[k]=(q&255)/255;mu[k]=(q>>8&255)/255;sa[k]=(q>>16&255)/255;comp[k]=(q>>>24)/255;road[k]=w&3;wild[k]=(w&248)/248;if(abs){NM[k]=misch(k);NW[k]=deck(k)}}
      if(!abs)wake(k)}
    if(abs){dirty[c]=1;if(ci)dirty[c-1]=1;if(cj)dirty[c-CN]=1;if(ci<CN-1)dirty[c+1]=1;if(cj<CN-1)dirty[c+CN]=1}}}

/* ---------- Maschinen ---------- */
const NZUS=[()=>[auf3(ex.slew),auf3(ex.a1),auf3(ex.a2),auf3(ex.a3),ex.loe,auf3(ex.kipp),auf3(ex.ldreh)],()=>[auf3(dz.blade),auf3(dz.push)],()=>[auf3(bi.air),auf3(bi.st),auf3(bi.rot),auf3(bi.dead)],()=>[auf3(kp.tilt),kp.holz.slice()],()=>[auf3(wz.cp)],()=>[auf3(hf.slew),auf3(hf.r),auf3(hf.y2),auf3(hf.kipp),auf3(hf.zu),hf.st,hf.baum,auf3(hf.baum>=0&&wald[hf.baum]?wald[hf.baum].zug:0),hf.hat.slice()],()=>[auf3(rl.arm),auf3(rl.tilt),auf3(rl.knick)]];
const netzPack=i=>{const v=V[i];return[NET.mid[i],auf3(v.x),auf3(v.y),auf3(v.z),auf3(v.yaw),auf3(v.pitch),auf3(v.roll),auf3(v.v),auf3(v.w),auf3(v.sunk),auf3(v.soft),auf3(v.load),...(v.mx||[0,0,0]).map(auf3),auf3(v.hoch),v.m.id,NZUS[i](),auf3(S.tank[i])]};
function netzStand(a){if(!Array.isArray(a)||!Array.isArray(a[17]))return;for(let i=1;i<16;i++)if(!Number.isFinite(a[i]))return;const q=NET.mid.indexOf(a[0]),l=q>=0?NET.stand[q]:PARK.find(p=>p.mid===a[0])?.stand;if(!l)return;l.push({t:performance.now(),a});if(l.length>8)l.shift()}
/* Fremde Maschine zeigen: 130 ms hinterher, dafuer fluessig */
const nListe=(l,n)=>Array.isArray(l)?l.filter(i=>Number.isInteger(i)&&LG[i]).slice(0,n):[];
function netzZeig(i,dt,sofort){const v=V[i],l=NET.stand[i];if(!l.length)return;const jetzt=performance.now()-130;let a=l[0],b=l[l.length-1];
  if(!sofort)for(let q=l.length-1;q>0;q--)if(l[q-1].t<=jetzt){a=l[q-1];b=l[q];break}
  const A=a.a,B=b.a,t=sofort||a===b?1:clamp((jetzt-a.t)/Math.max(1,b.t-a.t),0,1.4),m=n=>lerp(A[n],B[n],t),w=n=>A[n]+wrap(B[n]-A[n])*t,x=v.x,z=v.z,y=v.yaw;
  if(v.m.id!==B[16]&&MODELLE[i].some(q=>q.id===B[16]))nimm(i,B[16],true);
  v.x=clamp(m(1),-H,H);v.y=m(2);v.z=clamp(m(3),hinten(m(1)),Z1);v.yaw=w(4);v.pitch=w(5);v.roll=w(6);v.v=B[7];v.w=B[8];v.sunk=B[9];v.soft=B[10];v.fest=v.sunk>FEST;v.hoch=B[15];if(Number.isFinite(B[18]))S.tank[i]=clamp(B[18],0,1);v.gy=v.y+(v.tiefe||0);if(v.mx){v.load=m(11);v.mx[0]=B[12];v.mx[1]=B[13];v.mx[2]=B[14]}
  const [fx,fz]=fwd(v.yaw),s=(v.x-x)*fx+(v.z-z)*fz,dw=wrap(v.yaw-y),e=A[17],f=B[17],n=q=>lerp(zahl(e[q]),zahl(f[q]),t);if(Math.abs(s)<3){v.tl=(v.tl||0)+s-dw*1.3;v.tr=(v.tr||0)+s+dw*1.3}
  v.lenk=clamp(Math.abs(s)>.005?-dw/s*3*-1:0,-.5,.5);place(v);
  if(i===0){ex.slew=zahl(e[0])+wrap(zahl(f[0])-zahl(e[0]))*t;up.rotation.y=ex.slew;ex.a1=bm.rotation.z=n(1);ex.a2=stick.rotation.z=n(2);ex.a3=bucket.rotation.z=n(3);const r=L1*Math.cos(ex.a1)+L2*Math.cos(ex.a1+ex.a2);ex.r=r;ex.y2=L1*Math.sin(ex.a1)+L2*Math.sin(ex.a1+ex.a2);ex.phi=ex.a1+ex.a2+ex.a3;ex.tip=null;if((f[4]?1:0)!==ex.loe)loeffelUm(f[4]?1:0);ex.kipp=n(5);ex.ldreh=n(6);tiltSetzen();ex.spin(ex.tl/ex.g,ex.tr/ex.g);zeigLoeffel()}
  else if(i===1){dz.blade=n(0);dz.push=n(1);if(dz.m.art==='grader'){arm.rotation.z=0;arm.position.y=ARM_Y+clamp(dz.blade/dz.g-.02,-.15,.5);artRad(dz,dz.m,s/dz.g)}else{arm.rotation.z=Math.asin(clamp((dz.blade-.05)/3/dz.g,-.2,.5));dz.spin(dz.tl/dz.g,dz.tr/dz.g)}}
  else if(i===2){bi.air=f[0];bi.st=n(1);bi.rot=f[2];bi.dead=f[3];bi.wh-=s/.38;for(const q of wheels)q.rotation.z=bi.wh;artRad(bi,bi.m,s);rider.rotation.x=bi.roll*-.25}
  else if(i===3){kp.tilt=n(0);bed.rotation.z=kp.tilt;for(const q of kp.wh)q.rotation.z-=s/(q.r0||.7)/kp.g;zeigMulde();if(kp.m.trommel)kp.m.trommel.rotation.x+=dt*(kp.load>0?1.3:.25);netzHolz(kp,'holz',f[1],3,30);pflug.visible=map===4;pflug.position.y=damp(pflug.position.y,kp.v>.25?.6:1.05,7,dt)}
  else if(i===4){wz.cp=n(0);for(const q of drums)q.rotation.z-=s/.8/wz.g}
  else if(i===6){rl.arm=n(0);rl.tilt=n(1);rl.knick=n(2);rlLa.rotation.z=rl.arm;rlSch.rotation.z=rl.tilt-rl.arm;rlVw.rotation.y=rl.knick/2;rlHw.rotation.y=-rl.knick/2;if(rl.m.art==='tele')teleAus();for(const q of rl.wh)q.rotation.z-=s/.9/rl.g}
  else{hf.slew=zahl(e[0])+wrap(zahl(f[0])-zahl(e[0]))*t;hf.r=n(1);hf.y2=n(2);hf.kipp=n(3);hf.zu=n(4);hf.st=f[5]|0;hf.ziel=null;for(const q of hf.wh)q.rotation.z-=s/.74/hf.g;zeigHolzer();netzHolz(hf,'hat',f[8],2,3);const b=Number.isInteger(f[6])?f[6]:-1;hf.baum=b;const q=wald[b];if(q&&hf.st===2&&q.st!==2){q.st=3;q.zug=zahl(f[7]);if(!q.stumpf){q.stumpf=true;stuempfe()}stell(b)}}
  v.root.updateMatrixWorld(true)}
function netzHolz(v,n,neu,st,max){neu=nListe(neu,max);for(const i of v[n])if(!neu.includes(i)&&LG[i].st===st)LG[i].st=0;for(const i of neu)LG[i].st=st;v[n]=neu}
function netzLaster(dt){const a=NET.laster,t=truck;if(!a)return;t.v=a[1];t.x=Math.abs(t.x-a[0])>8?a[0]:damp(t.x+t.v*dt,a[0],4,dt);t.stay=!!a[2];t.load=damp(t.load,a[3],8,dt);t.mx=a[4].slice(0,3).map(q=>zahl(q))}

/* ---------- Leute zu Fuß ----------
   Wer aussteigt, schickt {t:'geh',p:[x,y,z,yaw,v,Schritt,luft,wink,auf]}, beim Einsteigen p:null. Wer die Teermaschine fährt, hängt te:[x,z,yaw,v,Teer] dran (auf ist dann 1), ein sechster Wert heißt: gerade abgestiegen */
const leuteLies=l=>Array.isArray(l)?l.slice(0,NPLATZ).map(q=>({nr:q.nr|0,name:String(q.name).slice(0,16),fig:figLies(q.fig)})):[];
function netzFigur(){const l=NET.leute.find(q=>q.nr===NET.nr);if(l)l.fig=meinAus;netzSag(NET.gast?{t:'fig',f:meinAus}:{t:'leute',l:NET.leute})}
const zufRaus=nr=>{const z=NET.zuf.get(nr);if(z){if(z.g)figurWeg(z.g);NET.zuf.delete(nr)}},zufWeg=()=>{for(const nr of [...NET.zuf.keys()])zufRaus(nr)};
const fussLeute=()=>NET.an?[...NET.zuf.values()].filter(z=>!z.auf&&z.l.length):[];
function netzGeh(nr,m){if(nr===NET.nr||!Number.isInteger(nr))return;const tl=m.te;
  if(Array.isArray(tl)&&tl.length>4&&tl.every(Number.isFinite)&&inMap(tl[0],tl[1],-2)&&!te.ich&&(te.wer===null||te.wer===nr)){if(tl[5]){te.wer=null;if(!teOk(W.teer)){W.teP=tl.slice(0,3);changed=true}}else{te.wer=nr;te.f=tl;te.hoer=performance.now()}}
  if(!Array.isArray(m.p)||m.p.length!==9||!m.p.every(Number.isFinite))return zufRaus(nr);
  let z=NET.zuf.get(nr);if(!z){z={nr,l:[],g:null,k:'',x:m.p[0],y:m.p[1],z:m.p[2],auf:false};NET.zuf.set(nr,z)}z.wz=Array.isArray(m.wz)&&[1,2,3,4,5].includes(m.wz[0])?m.wz:null;z.l.push({t:performance.now(),p:m.p});if(z.l.length>8)z.l.shift()}
function netzGehPost(ab){const f=fuss,t=ab?1:0;netzSag({t:'geh',nr:NET.nr,p:[f.x,f.y,f.z,f.yaw,f.v,f.t,f.luft,f.wink,f.auf?1:0].map(auf3),...(raubHand>0?{wz:[4,1]}:WKZ.nr?{wz:[WKZ.nr,WKZ.an?1:0]}:{}),...(te.ich||ab?{te:[te.x,te.z,te.yaw,te.v,te.an&&!te.warn?1:0,...(t?[1]:[])].map(auf3)}:{})})}
function zufuss(dt){const a=fuss.an&&NET.nr>=0;NET.gT+=dt;if(a){const ruhig=!te.ich&&Math.abs(fuss.v)<.05&&fuss.luft<=0&&fuss.wink<=0&&Math.abs(wrap(fuss.yaw-(NET.gY||0)))<.01;if(NET.gT>(ruhig?.5:.066)){NET.gT=0;NET.gY=fuss.yaw;netzGehPost()}}else if(NET.gAn)netzSag({t:'geh',nr:NET.nr,p:null});NET.gAn=a;
  const jetzt=performance.now();for(const [nr,z] of NET.zuf){const l=NET.leute.find(q=>q.nr===nr),L=z.l;if(!l||jetzt-L[L.length-1].t>6000){zufRaus(nr);continue}const k=String(l.fig);if(z.k!==k){if(z.g)figurWeg(z.g);z.k=k;z.g=figurBauen(l.fig);scene.add(z.g)}
    const s=jetzt-130;let A=L[0],B=L[L.length-1];for(let q=L.length-1;q>0;q--)if(L[q-1].t<=s){A=L[q-1];B=L[q];break}const t=A===B?1:clamp((s-A.t)/Math.max(1,B.t-A.t),0,1),m=i=>lerp(A.p[i],B.p[i],t);
    z.auf=!!B.p[8];if(z.auf&&te.wer===nr){teG.updateMatrixWorld();z.g.visible=true;teSitz(z.g,dt);z.x=te.x;z.y=te.y;z.z=te.z;continue}
    z.x=m(0);z.y=m(1);z.z=m(2);z.g.position.set(z.x,z.y+m(6)+.02,z.z);z.g.visible=!z.auf;z.g.rotation.set(0,A.p[3]+wrap(B.p[3]-A.p[3])*t,0);figurLauf(z.g,m(4),m(5),m(6),B.p[7],dt);wkHand(z.g,z.wz?z.wz[0]:0,!!(z.wz&&z.wz[1]),dt)}}

/* ---------- Sitze ---------- */
/* netzSitz() und wer wo sitzt: flotte.js */
/* Maschine uebernehmen: letzten Stand genau setzen und Federung beruhigen */
function netzUeber(i){const v=V[i];if(NET.stand[i].length)netzZeig(i,.016,true);NET.stand[i]=[];v.gy=undefined;v.fy=v.fp=v.fr=0;v.vA=v.v;if(i===5&&hf.st){hf.st=0;hf.baum=-1}}

/* ---------- Geld, Fortschritt, Fundstuecke ---------- */
const NS=['cash','loads','dug'],NWZ=['sold','rock','zug','holz','faell','oel','grab','feg','ruin'];
const netzInfo=()=>({t:'info',s:Object.fromEntries([...NS,'lv','kauf','lack','tun','mehr','srad','tkw','abm'].map(k=>[k,S[k]??0])),w:Object.fromEntries([...NWZ,'goals','found','gates','trassen','pumpen','best','fertig','weg','proj','haus'].map(k=>[k,W[k]??0]).concat([['fuhre',W.fuhre?{...W.fuhre,m:fuTraeger()?flMid(fuTraeger()):null}:0]])),c:cheat,f:S.firma,ho:S.hof,lt:leute(),tm:team(),l:[auf3(truck.x),auf3(truck.v),+truck.stay,auf3(truck.load),truck.mx.map(auf3)]});
const merkAlt=()=>{NET.alt={s:Object.fromEntries(NS.map(k=>[k,S[k]||0])),w:Object.fromEntries(NWZ.map(k=>[k,W[k]||0])),found:W.found.length,gates:JSON.stringify(W.gates),tr:JSON.stringify(W.trassen),pu:JSON.stringify(W.pumpen),best:W.best,lv:S.lv.join(),kauf:S.kauf.join()}};
const ganze=l=>Array.isArray(l)?l.filter(Number.isInteger):[],tore=l=>Array.isArray(l)?l.filter(g=>Array.isArray(g)&&g.length===3&&g.every(Number.isFinite)).slice(0,12):[],kuerzel=l=>Array.isArray(l)?l.filter(q=>[...MODELLE,SRM].some(r=>r.some(m=>m.id&&m.id===q))):[];
function netzInfoLesen(d){const s=d.s||{},w=d.w||{},a=NET.alt,torAlt=JSON.stringify(W.gates),trAlt=JSON.stringify(W.trassen),puNeu=JSON.stringify(W.pumpen)!==a.pu;for(const k of NS){const offen=(S[k]||0)-(a.s[k]||0);S[k]=zahl(s[k])+offen;}for(const k of NWZ){const offen=(W[k]||0)-(a.w[k]||0);W[k]=zahl(w[k])+offen}
  const os=NS.map(k=>S[k]-zahl(s[k])),ow=NWZ.map(k=>W[k]-zahl(w[k])),eigen=W.found.slice(a.found),torNeu=torAlt!==a.gates,trNeu=trAlt!==a.tr;S.lv=[0,1,2].map(i=>clamp(Math.max(zahl(s.lv?.[i]),S.lv[i]),0,3));const lK=JSON.stringify([S.abm,S.kauf,S.mehr,S.tkw,S.srad]);if(S.kauf.join()===a.kauf)S.kauf=kuerzel(s.kauf);S.abm=spLies(s.abm);S.tkw=s.tkw?1:0;S.srad=String(s.srad||'');S.mehr={};if(s.mehr&&typeof s.mehr==='object')for(const k in s.mehr)S.mehr[k]=zahl(s.mehr[k])|0;if(!$('laden').hidden&&lK!==JSON.stringify([S.abm,S.kauf,S.mehr,S.tkw,S.srad]))setTimeout(()=>{if(!$('laden').hidden)ladenMalen()},350);const la=lackLies(s.lack);if(JSON.stringify(la)!==JSON.stringify(lackLies(S.lack))){S.lack=la;V.forEach((v,i)=>nimm(i,v.m.id,true));bildchen()}tunNetz(s.tun);
  W.goals=zahl(w.goals)|0;W.found=ganze(w.found);W.fertig=!!w.fertig;W.haus=bpLies(w.haus);W.proj=pjLies(w.proj);W.fuhre=fuLies(w.fuhre);for(const f of finds)if(W.found.includes(f.i)&&!f.got){f.got=true;f.t=0}
  if(!torNeu){W.gates=tore(w.gates);W.best=zahl(w.best);if(JSON.stringify(W.gates)!==torAlt)drawGates()}
  if(!trNeu)W.trassen=trLies(w.trassen);if(!puNeu){W.pumpen=puLies(w.pumpen);pumpenNeu()}
  if(map===5)for(const i of ganze(w.weg))if(wald[i]&&!wald[i].st&&!wald[i].stumpf)baumWeg(i,true);
  if(d.c)for(const k in OHNE)if(typeof d.c[k]===typeof OHNE[k])cheat[k]=d.c[k];if(Array.isArray(d.l)&&d.l.slice(0,4).every(Number.isFinite)&&Array.isArray(d.l[4]))NET.laster=d.l;
  S.hof=Array.isArray(d.ho)?HOFIDS.filter(x=>d.ho.includes(x)):[...HOFALT];S.leute=TL.map((_,n)=>Array.isArray(d.lt)&&d.lt[n]?1:0);W.team=teamLies(d.tm);
  if(JSON.stringify(d.f||null)!==fiAlt){S.firma=d.f||null;firmaAn()}
  const lv=S.lv.join(),ka=S.kauf.join();merkAlt();NS.forEach((k,i)=>NET.alt.s[k]-=os[i]);NWZ.forEach((k,i)=>NET.alt.w[k]-=ow[i]);for(const f of eigen)if(!W.found.includes(f))W.found.push(f);if(torNeu)NET.alt.gates=a.gates;if(trNeu)NET.alt.tr=a.tr;if(puNeu)NET.alt.pu=a.pu;hud()}
/* Gast: was hab ich verdient, gefunden, gekauft? Nur der Unterschied geht raus */
function netzBeitrag(){const a=NET.alt,m={t:'plus',s:{},w:{}};let da=false;for(const k of NS){const d=(S[k]||0)-a.s[k];if(d){m.s[k]=d;da=true}}for(const k of NWZ){const d=(W[k]||0)-a.w[k];if(d){m.w[k]=d;da=true}}
  if(W.found.length>a.found){m.found=W.found.slice(a.found);da=true}if(JSON.stringify(W.gates)!==a.gates){m.gates=W.gates;da=true}if(JSON.stringify(W.trassen)!==a.tr){m.trassen=W.trassen;da=true}if(JSON.stringify(W.pumpen)!==a.pu){m.pumpen=W.pumpen;da=true}if(W.best!==a.best){m.best=W.best;da=true}if(S.lv.join()!==a.lv){m.lv=S.lv;da=true}if(S.kauf.join()!==a.kauf){m.kauf=S.kauf;da=true}
  const r=[auf3(bestAir),flips,auf3(depth),+hitW,auf3(eisZeit)].join();if(r!==a.rek){m.rek=r.split(',').map(Number);da=true}if(da){netzSag(m);merkAlt()}NET.alt.rek=r}
function netzPlus(m){for(const k of NS)if(m.s)S[k]=(S[k]||0)+zahl(m.s[k]);for(const k of NWZ)if(m.w)W[k]=(W[k]||0)+zahl(m.w[k]);for(const i of ganze(m.found)){if(W.found.includes(i))continue;W.found.push(i);const f=finds.find(q=>q.i===i);if(f&&!f.got){f.got=true;f.t=0}}
  if(m.trassen)W.trassen=trLies(m.trassen);if(m.pumpen){W.pumpen=puLies(m.pumpen);pumpenNeu()}  if(m.gates){W.gates=tore(m.gates);drawGates()}if(Number.isFinite(m.best))W.best=m.best;if(Array.isArray(m.lv))S.lv=[0,1,2].map(i=>clamp(Math.max(S.lv[i],zahl(m.lv[i])|0),0,3));if(m.kauf)S.kauf=kuerzel(m.kauf);
  if(Array.isArray(m.rek)){const [a,b,c,d,e]=m.rek.map(q=>zahl(q));bestAir=Math.max(bestAir,a);flips=Math.max(flips,b);depth=Math.max(depth,c);hitW=hitW||!!d;eisZeit=Math.max(eisZeit,e)}changed=true;hud(true)}

/* ---------- Nachrichten ---------- */
const netzKlumpen=(x,y,z,a,b,c,s,g,m,q)=>{if(NET.klumpen.length<360)NET.klumpen.push(x,y,z,a,b,c,s,g,m,q)};
function netzAlle(m,von){ // was Gast und Gastgeber gleich behandeln
  if(/^du/.test(m.t))return duPost(m,von);if(NET.duell&&/^(z|schub|fuell)$/.test(m.t))return;
  switch(m.t){
   case'z':if(Array.isArray(m.l))for(const roh1 of m.l){const a=flAus(roh1);if(!a)continue;const w=NET.wer[a[0]]??null;if(w===NET.nr||!NET.gast&&w!==von)continue;netzStand(a);if(!NET.gast)NET.weiter.set(a[0],roh1)}if(m.seil!==undefined){const s=m.seil;NET.seil=Array.isArray(s)&&flObj(s[0])&&flObj(s[1])&&Number.isFinite(s[2])?s:null}break;
   case'k':{const d=m.d instanceof ArrayBuffer?new Float32Array(m.d):new Float32Array(m.d.buffer.slice(m.d.byteOffset,m.d.byteOffset+m.d.byteLength));if(d.every(Number.isFinite))for(let i=0;i+9<d.length&&i<400;i+=10)clump(d[i],d[i+1],d[i+2],d[i+3],d[i+4],d[i+5],0,clamp(d[i+6],.02,.5),d[i+7],d[i+8],d[i+9],true);break}
   case'baum':if(wald[m.i])baumWeg(m.i,true);break;
   case'stamm':if(Array.isArray(m.l))for(const a of m.l){const l=Array.isArray(a)&&LG[a[0]];if(!l||!a.every(Number.isFinite))continue;if(!a[1]){if(l.st===1)l.st=0;continue}if(l.st===1&&Math.hypot(l.x-a[2],l.z-a[4])<.3)continue;Object.assign(l,{st:1,x:a[2],y:a[3],z:a[4],yaw:a[5],vy:-.1,rest:false,hoch:0,neu:false});kp.holz=kp.holz.filter(i=>i!==a[0]);hf.hat=hf.hat.filter(i=>i!==a[0])}break;
   case'schub':{const v=flObj(m.i);if(!v||!Array.isArray(m.d)||!m.d.every(Number.isFinite)||!flMein(v))return false;const c=q=>clamp(q,-1,1);v.x+=c(m.d[0]);v.z+=c(m.d[1]);v.yaw+=c(m.d[2]);v.sunk=clamp((v.sunk||0)+m.d[3],0,1);if(m.d[3]>.5&&NET.gast)ruZu(v);if(m.frei){v.sunk=0;v.fest=false;hud(true)}return true}
   case'fuell':if(Array.isArray(m.l))for(const f of m.l){if(!Array.isArray(f)||!f.every(Number.isFinite))continue;const o=f[0]===9?truck:flObj(f[0]===8?f[2]:f[0]);if(!o||!flMein(o)){if(!NET.gast&&o)schick(NET.verb.get(flFahrer(o)),{t:'fuell',l:[f]});continue}
     if(f[0]===8){if(o.park){if(LG[f[1]]&&o.i===3)flStaemme(o,o.zus=[0,[...(o.holz||[]),f[1]].slice(0,30)])}else if(LG[f[1]]&&!kp.holz.includes(f[1])&&kp.holz.length<holzMax()){LG[f[1]].st=3;kp.holz.push(f[1])}}else if(o.mx&&f[1]>0)fillUp(o,Math.min(f[1],10),clamp(f[2],0,1),clamp(f[3],0,1),clamp(f[4],0,1))}break;
   case'teer':if(!NET.gast&&Array.isArray(m.o)&&m.o.length===3&&m.o.every(Number.isFinite))teerRuf({x:m.o[0],z:m.o[1],yaw:m.o[2],rad:m.nah?-3.4:2,nah:m.nah?1:0});break;
   case'geh':netzGeh(von??m.nr,m);break;case'bkr':sbPost(m);break;
   case'text':netzChat(von??m.nr,m.x);break;case'emo':netzEmo(m.nr,m.e);break;case'raub':raubLos(m);break;
   case'toast':toast(String(m.x).slice(0,60),2.4);break}
  return true}
/* Gastgeber bekommt Post von Gast nr */
function netzVonGast(nr,m,c){if(!m||typeof m!=='object')return;const ich=NET.leute.find(l=>l.nr===nr);
  if(m.t==='hallo'){if(NET.duell)return schick(c,{t:'nein',x:'Da läuft gerade ein Duell, probier es gleich nochmal'});if(ich||m.v!==NV||m.mv!==MODHUB_REV)return schick(c,{t:'nein',x:'Andere Spielversion, ladet beide neu'});const mods=netzModPaket()[modus];if(!netzModGleich(m.mods?.[modus],mods))return schick(c,{t:'nein',x:'Eure Mod-Auswahl passt nicht zusammen. Aktiviert dieselben Mods.'});NET.leute.push({nr,name:String(m.name||'Gast').slice(0,16),fig:figLies(m.fig)});schick(c,netzWeltPost(nr));netzSag({t:'leute',l:NET.leute},nr);raubStand(c);netzMalen();toast(String(m.name||'Gast').slice(0,16)+' ist dabei!',2.2);beep([440,660,880]);return}
  if(!ich)return;if(/^du/.test(m.t))return duPost(m,nr);
  switch(m.t){
   case'raub':return raubChef(m.i|0,nr,BHLEUTE[m.i|0]?.x-1);
   case'eskD':{const d=Number(m.m);if(ESK.an&&d>0&&d<=200)ESK.gm+=d;return}
   case'sitz':case'leih':{flFrei(nr,m.l);let o=m.t==='leih'?null:flObj(m.m);/* War jemand schneller, gibt es eine andere derselben Art */const i=o?flArt(o):m.i;if(V[i]&&(!o||flFahrer(o)!==null)){o=PARK.find(p=>p.i===i&&flFahrer(p)===null)||(flFahrer(V[i])===null?V[i]:flLeih(i));netzSag({t:'flotte',l:flListe()})}
     if(o&&flFahrer(o)===null){NET.wer[flMid(o)]=nr;if(o.park)o.stand=[];else NET.stand[V.indexOf(o)]=[]}NET.sitzQ[nr]=m.q|0;flSitze();flSag();netzMalen();return}
   case'boden':NET.ack[nr]=zahl(m.nr);if(m.d)bodenLesen(m.d,false);return;
   case'plus':return netzPlus(m);
   case'text':m={t:'text',nr,x:String(m.x).slice(0,120)};netzSag(m,nr);return netzChat(nr,m.x);case'emo':if(!EMO[m.e|0]||emoZeit(nr))return;m={t:'emo',nr,e:m.e|0};netzSag(m,nr);return netzEmo(nr,m.e);
   case'schub':{const o=flObj(m.i);if(o&&!flMein(o))return schick(NET.verb.get(flFahrer(o)),m)}return void netzAlle(m,nr);
   case'fuell':case'teer':return void netzAlle(m,nr);
   case'laden':{const x=abhVonGast({...m,nr});if(x)schick(c,{t:'toast',x});return}
   case'proj':return projVonGast(m,nr);
   case'team':return teamVonGast(m);
   case'tehalt':if(te.wer===nr&&teOk(W.teer)){teWeg();W.teP=[te.x,te.z,te.yaw];changed=true}return;
   case'tief':{const o=flVon(nr);if(o&&flArt(o)===3&&tiefDa(o))tiefTaste(o);return}case'fig':ich.fig=figLies(m.f);return netzSag({t:'leute',l:NET.leute});
   case'wz':return wkPost(m,nr);
   case'bkr':sbPost(m,nr);m.nr=nr;return netzSag(m,nr);
   case'bks':return sbPostSetz(m);
   case'geh':m={t:'geh',nr,p:m.p,te:m.te,wz:m.wz};netzAlle(m,nr);return netzSag(m,nr);
   case'abh':case'abt':return anVonGast(m);
   case'sma':case'smb':case'smz':case'smh':return anGastFahrt(nr,m,c);
   case'erz':if(m.a!==0&&ERZ[m.a]&&[m.v,m.x,m.y,m.z].every(Number.isFinite)&&inMap(m.x,m.z,-2))erzStein(m.a,clamp(m.v,.05,.6),m.x,clamp(m.y,ROCK,HMAX+2),m.z);return;
   case'z':/* Stände gehen gesammelt mit dem nächsten Takt raus, sonst schickt der Gastgeber bei zehn Leuten über tausend Pakete die Sekunde */netzAlle(m,nr);if(m.seil!==undefined)netzSag({t:'z',seil:m.seil},nr);return;
   case'k':case'baum':case'stamm':netzAlle(m,nr);return netzSag(m,nr)}}
/* Gast bekommt Post vom Gastgeber */
function netzVonChef(m){if(!m||typeof m!=='object')return;
  switch(m.t){
   case'esk':{const n=m.n|0;if(n>1&&ESK.an&&n>ESK.n)toast('Eskalation! Stufe '+n+': '+(m.z|0)+' m³',3.5);ESK.an=n>0;if(ESK.an){ESK.n=n;ESK.z=Math.max(1,Number(m.z)||1);ESK.i=Math.max(0,Number(m.i)||0)}eskMalen();return}
   case'nein':return netzEnde(String(m.x).slice(0,80));
   case'welt':return netzWeltLesen(m);
   case'boden':if(!NET.bereit)return;{const a=zahl(m.a?.[NET.nr]);NET.offen=NET.offen.filter(o=>o.nr>a);if(m.d)bodenLesen(m.d,true)}return;
   case'wasser':if(NET.bereit&&m.d)wasserLesen(m.d);return;
   case'bumm':if([m.x,m.y,m.z,m.g].every(Number.isFinite))m.s?felsKnack(m.x,m.y,m.z,2):knallBild(m.x,m.y,m.z,clamp(m.g,1,5));return;
   case'steine':if(NET.bereit)steineLesen(m);return;
   case'abr':if(NET.bereit)anLesen(m);return;
   case'leute':if(Array.isArray(m.l))NET.leute=leuteLies(m.l);return netzMalen();
   case'sitze':return flSitzeLesen(m);
   case'flotte':if(NET.bereit&&!NET.duell)flLesen(m.l);return;
   case'info':if(NET.bereit)netzInfoLesen(m);return;
   default:if(NET.bereit)netzAlle(m)}}
/* Ganze Welt fuer Neue */
function netzWeltPost(nr){flushClods();const o={v:4,gel};for(const [n,a,f] of FELD)o[n]=packFeld(n,a,f);merke();NET.ack[nr]=0;wGesagt?.fill(-1);anVoll();
  return{t:'welt',nr,map,modus,mv:MODHUB_REV,mods:netzModPaket(),S:JSON.parse(JSON.stringify(S)),W:JSON.parse(JSON.stringify(W)),o,leute:NET.leute,mid:NET.mid,wer:NET.wer,info:netzInfo(),fl:flListe()}}
function netzWelt(){for(const nr of NET.verb.keys())if(PARK.includes(flVon(nr)))delete NET.wer[flSitz(nr)];const w=NET.sitze;fuhrpark(0);flNeu();w.forEach((n,i)=>{if(n!=null)NET.wer[i]=n});flSitze();netzRef();for(const [nr,c] of NET.verb)if(NET.leute.some(l=>l.nr===nr)){for(const i in NET.stand)NET.stand[i]=[];schick(c,netzWeltPost(nr))}}
function netzWeltLesen(m){const i=m.map|0;if(!WELT[i]||!MODI[m.modus])return;if(m.mv!==MODHUB_REV||!netzModGleich(m.mods?.[m.modus],netzModPaket()[m.modus]))return netzEnde('Eure Mod-Auswahl passt nicht zusammen. Aktiviert dieselben Mods.');if((i===9)!==RIESE){/* andere Kartengröße: einmal neu laden und gleich wieder beitreten */merkSitz('dreckspatz-gast',NET.code);merkSitz('dreckspatz-gname',nName());NET.an=false;NET.peer?.destroy();try{localStorage.setItem('dreckspatz-riese',i===9?'1':'')}catch(e){}wechselt=true;location.hash='';location.reload();return}
  NET.nr=m.nr|0;NET.leute=leuteLies(m.leute);modus=m.modus;const s=m.S||{};
  S.cash=zahl(s.cash);S.loads=zahl(s.loads);S.dug=zahl(s.dug);S.lv=[0,1,2].map(q=>clamp(zahl(s.lv?.[q])|0,0,3));S.kauf=kuerzel(s.kauf);S.lack={};S.tun={};S.frei=6;S.abm=[];map=i;W=i?(S[WKEY[i]]=leer()):Object.assign(S,leer());const w=m.W||{};
  W.haus=bpLies(w.haus);Object.assign(W,{goals:zahl(w.goals)|0,found:ganze(w.found),gates:tore(w.gates),trassen:trLies(w.trassen),pumpen:puLies(w.pumpen),best:zahl(w.best),fertig:!!w.fertig,proj:pjLies(w.proj),weg:ganze(w.weg),teP:tePOk(w.teP)?w.teP:null,staemme:Array.isArray(w.staemme)?w.staemme.filter(Array.isArray):[],pos:Array.isArray(w.pos)?w.pos:null});for(const k of NWZ)W[k]=zahl(w[k]);
  cheat={...OHNE};genesis();restore(m.o);for(const p of [...PARK])flRaus(p);flNeu();if(Array.isArray(m.mid)&&m.mid.length===V.length&&m.mid.every(Number.isInteger))NET.mid=m.mid.slice();for(const k in m.wer||{})if(Number.isInteger(m.wer[k]))NET.wer[k]=m.wer[k];flSitze();NET.seq=0;NET.seil=null;dress();netzRef();NET.stand=V.map(()=>[]);{const l=Array.isArray(m.fl)?m.fl.filter(flOk):[];for(const e of l)if(NET.mid.includes(e[1][0]))netzStand(e[1]);for(let q=0;q<V.length;q++)if(NET.stand[q].length)netzZeig(q,.016,true);pkMap=map;flLesen(l)}
  merkAlt();NET.bereit=true;netzStatus('');netzInfoLesen(m.info||{});if(!playing)begin();const meiner=flSitz(NET.nr);if(meiner!==null)flHin(meiner);else flZuFuss();panel(null);toast(WELT[map]+(meiner===null?isTouch?'. Such dir eine Maschine aus: hinlaufen und einsteigen, oder über das Menü':'. Such dir eine Maschine aus: hinlaufen und F, oder 1 bis 7':''),4);netzMalen();cheatsMalen()}

/* ---------- Auf- und zumachen ---------- */
function peerAuf(id){return new Promise((ja,nein)=>{const p=id?new Peer(id):new Peer();NET.peer=p;p.on('open',()=>ja(p));p.on('error',nein);setTimeout(()=>nein({type:'network'}),15000)})}
async function netzHosten(){if(NET.an)return;netzStatus('Baustelle wird aufgemacht …');const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(5)),code=[...r].map(q=>A[q%A.length]).join('');
  try{await netzLaden();const p=await peerAuf(NPRE+code);Object.assign(NET,{an:true,gast:false,nr:0,code,leute:[{nr:0,name:nName(),fig:meinAus}],ack:{},fuell:[],klumpen:[],seil:null});flNeu();NET.wer[cur]=0;flSitze();netzRef();
    p.on('connection',c=>{let nr=1;while(NET.verb.has(nr))nr++;if(nr>=NPLATZ){c.on('open',()=>{schick(c,{t:'nein',x:'Die Baustelle ist voll'});setTimeout(()=>c.close(),500)});return}
      NET.verb.set(nr,c);c.on('data',m=>{try{netzVonGast(nr,m,c)}catch(e){console.warn('Netz',e)}});const weg=()=>{if(NET.verb.get(nr)!==c)return;NET.verb.delete(nr);const l=NET.leute.find(q=>q.nr===nr);NET.leute=NET.leute.filter(q=>q.nr!==nr);flFrei(nr);anFrei(nr);delete NET.sitzQ[nr];NET.seil=null;flSag();netzSag({t:'leute',l:NET.leute});netzMalen();if(l)toast(l.name+' ist weg')};
      c.on('close',weg);c.on('error',weg);c.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')weg()});
      /* Geister raus: Wer nie richtig ankommt oder ohne Abschied verschwindet (Tab zu, Handy gesperrt), hielt sonst den Platz für immer */
      const seit=performance.now();let lose=0;const iv=setInterval(()=>{if(NET.verb.get(nr)!==c)return clearInterval(iv);const s=c.peerConnection?.iceConnectionState;if(!c.open?performance.now()-seit>20000:s==='disconnected'?(lose+=5)>=20:(lose=0,false)){clearInterval(iv);weg();try{c.close()}catch(e){}}},5000)});
    p.on('disconnected',()=>{if(NET.an&&!p.destroyed)p.reconnect()});netzStatus('');if(!playing)begin();netzMalen();taktAn();toast('Code: '+code,4)}
  catch(e){NET.peer?.destroy();NET.peer=null;netzStatus(netzText(e))}}
async function netzBeitreten(code){code=String(code||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==5)return netzStatus('Der Code hat fünf Zeichen');if(NET.an)return;netzStatus('Verbinde …');
  try{await netzLaden();const p=await peerAuf();const c=p.connect(NPRE+code,{reliable:true});
    await new Promise((ja,nein)=>{c.on('open',ja);c.on('error',nein);p.on('error',nein);setTimeout(()=>nein({type:'zeit'}),20000)});
    if(playing)save();Object.assign(NET,{an:true,gast:true,nr:-1,code,bereit:false,verb:new Map([[0,c]]),fuell:[],klumpen:[]});S=JSON.parse(JSON.stringify(S));W=weltOf(map);
    c.on('data',m=>{try{netzVonChef(m)}catch(e){console.warn('Netz',e)}});c.on('close',()=>netzEnde('Die Verbindung ist weg'));c.on('iceStateChanged',s=>{if(s==='failed')netzEnde('Die Verbindung ist weg')});schick(c,{t:'hallo',v:NV,mv:MODHUB_REV,mods:netzModPaket(),name:nName(),fig:meinAus});netzStatus('Welt wird geladen …');taktAn()}
  catch(e){if((S.map===9)!==RIESE){merkSitz('dreckspatz-grund',netzText(e));wechselt=true;return location.reload()}NET.peer?.destroy();NET.peer=null;netzStatus(netzText(e))}}
/* Gast: alles war nur geliehen, neu laden holt den eigenen Spielstand zurueck */
function netzEnde(grund){if(!NET.an)return;if(NET.duell)duAus();const gast=NET.gast;if(gast){NET.an=false;try{sessionStorage.setItem('dreckspatz-grund',grund||'')}catch(e){}NET.peer?.destroy();location.hash='';location.reload();return}
  NET.an=NET.lobby=false;NET.peer?.destroy();NET.peer=null;NET.verb.clear();anFrei();flEnde();NET.leute=[];NET.seil=null;NET.klumpen=[];zufWeg();NET.stand=V.map(()=>[]);netzMalen();if(grund)toast(grund)}

/* ---------- Takt ---------- */
function netz(dt){if(!NET.an)return;eskTakt(dt);if(!NET.duell&&(NET.t+=dt)>.066){NET.t=0;const l=[];for(let i=0;i<V.length;i++)if(netzMein(V[i])){if(i===cur||!NET.gast&&(Math.abs(V[i].v)+Math.abs(V[i].w||0)>.02||(NET.ruhe=(NET.ruhe||0)+1)%9===0))l.push(flEin(netzPack(i)))}
    /* Wer steht, wird nur jedes achte Mal weitergesagt */
    for(const [n,a] of NET.weiter){const k=a.join(),q=NET.gesagt.get(n);if(q&&q.k===k&&++q.z<8)continue;NET.gesagt.set(n,{k,z:0});l.push(a)}NET.weiter.clear();
    if(l.length||rope)netzSag({t:'z',l,...(rope?{seil:[flMid(rope.a),flMid(rope.b),auf3(rope.len)]}:NET.hatte?{seil:null}:{})});NET.hatte=!!rope;
    if(NET.klumpen.length){netzSag({t:'k',d:new Float32Array(NET.klumpen)});NET.klumpen=[]}if(NET.fuell.length){const f=NET.fuell;NET.fuell=[];if(NET.gast)netzSag({t:'fuell',l:f});else netzAlle({t:'fuell',l:f})}
    const s=[];LG.forEach((q,i)=>{if(q.neu&&q.st===1){q.neu=false;s.push([i,1,auf3(q.x),auf3(q.y),auf3(q.z),auf3(q.yaw)])}});if(s.length)netzSag({t:'stamm',l:s})}
  if((NET.tb+=dt)>.16){NET.tb=0;if(NET.gast?NET.bereit:NET.leute.length>1){const d=bodenPacken(!NET.gast,3000);if(NET.gast){if(d)netzSag({t:'boden',nr:NET.seq,d})}else if(d||NET.ackAlt!==JSON.stringify(NET.ack)){NET.ackAlt=JSON.stringify(NET.ack);netzSag({t:'boden',a:NET.ack,d})}}}
  if((NET.ti+=dt)>.4){NET.ti=0;if(NET.gast){if(NET.bereit)netzBeitrag()}else if(NET.leute.length>1){netzSag(netzInfo());const d=wasserPacken();if(d)netzSag({t:'wasser',d})}}
  flTakt(dt);zufuss(dt);schildchen()}
/* Liegt der Tab hinten, schlaeft requestAnimationFrame. Dann gibt ein Worker den Takt, sonst steht die Baustelle fuer alle still */
let takt=null;function taktAn(){if(takt)return;try{takt=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'],{type:'text/javascript'})));let l=0;takt.onmessage=()=>{const t=performance.now();if(NET.an&&t-letztesBild>200){step(clamp((t-l)/1000,.001,.034))}l=t}}catch(e){}}

/* ---------- Namen, Liste, Chat ---------- */
const nSchild=Array.from({length:NPLATZ},()=>{const c=document.createElement('canvas');c.width=256;c.height=56;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false,toneMapped:false}));s.visible=false;s.renderOrder=8;scene.add(s);return{c,t,s,x:''}});
function schildchen(){nSchild.forEach((q,nr)=>{const l=nr!==NET.nr&&NET.leute.find(a=>a.nr===nr),f=l&&NET.zuf.get(nr),o=l&&!f?flVon(nr):null,i=o?flArt(o):-1,v=f||o;q.s.visible=!!(l&&v);if(!l||!v)return;const em=emoJetzt.get(nr),et=em&&em.bis>performance.now()?EMO[em.e]:l.name,x=et+l.nr;if(q.x!==x){q.x=x;const g=q.c.getContext('2d');g.clearRect(0,0,256,56);g.font='700 30px '+SCHRIFT;const w=Math.min(250,g.measureText(et).width+34);g.fillStyle=NFARBE[l.nr]||'#fff';g.beginPath();g.roundRect(128-w/2,4,w,46,10);g.fill();g.fillStyle='#1f1a15';g.textAlign='center';g.textBaseline='middle';g.fillText(et,128,28,230);q.t.needsUpdate=true}
    const d=Math.hypot(cam.position.x-v.x,cam.position.y-v.y,cam.position.z-v.z),k=clamp(d*.11,f?.45:1,9);q.s.scale.set(k*2.3,k*.5,1);q.s.position.set(v.x,v.y+(f?(f.auf?4.2:2.15)+k*.25:i===2?3:5),v.z)})}
const netzStatus=t=>{$('nStatus').textContent=t};
function netzMalen(){const an=NET.an;eskMalen();if(typeof duMalen==='function')duMalen();$('nAus').hidden=an;$('nAn').hidden=!an;$('nCode').textContent=NET.code;$('nCodeBox').hidden=!an;
  $('nListe').replaceChildren(...NET.leute.map(l=>{const d=document.createElement('div'),o=flVon(l.nr),i=o?flArt(o):-1;d.className='mann';const p=document.createElement('i');p.style.background=NFARBE[l.nr]||'#fff';const b=document.createElement('b');b.textContent=l.name+(l.nr===NET.nr?' (du)':'');const s=document.createElement('span');s.textContent=i<0?'zu Fuß':NAME[i];d.append(p,b,s);return d}));
  $('nEnde').textContent=NET.gast?'Baustelle verlassen':'Baustelle schließen';$('bEmo').hidden=!an;if(!an)$('emoWahl').hidden=true;$('bLeute').hidden=!an;$('bLeute').textContent=NET.leute.length+(NET.leute.length===1?' Spieler':' Spieler');if(an)weltListe()}
function netzChat(nr,x){const l=NET.leute.find(q=>q.nr===nr),d=document.createElement('div'),b=document.createElement('b');b.style.color=NFARBE[nr]||'#fff';b.textContent=(l?l.name:'?')+': ';d.append(b,String(x).slice(0,120));$('chat').append(d);while($('chat').children.length>6)$('chat').firstChild.remove();setTimeout(()=>d.remove(),12000);beep([720],.04)}
function chatAuf(){$('chatZeile').hidden=false;for(const k in K)K[k]=false;$('chatText').focus()}
$('chatZeile').onsubmit=e=>{e.preventDefault();const x=$('chatText').value.trim().slice(0,120);$('chatText').value='';$('chatZeile').hidden=true;if(x&&NET.an){netzSag({t:'text',nr:NET.nr,x});netzChat(NET.nr,x)}$('chatText').blur()};
$('chatText').onkeydown=e=>{if(e.key==='Escape'){$('chatZeile').hidden=true;e.target.blur()}e.stopPropagation()};
/* Was aufgemacht wird: Baustelle, Bagger-Duell (Baustelle mit Wartezimmer, duell.js) oder der Hof auf seiner eigenen Seite. Gilt auch beim Mitmachen, ein Hof hat eigene Codes */
let nWas='bau';const NWAS={bau:['Baustelle aufmachen','Deine aktuelle Welt, bis zu neun Leute können dazukommen'],duell:['Bagger-Duell aufmachen','Du bekommst einen Code, ihr wartet zusammen und du startest die Runde'],hof:['Hof aufmachen','Dein Hof, bis zu vier Leute können dazukommen']};
function wasWahl(w){nWas=NWAS[w]?w:'bau';for(const b of $('nWas').children)b.setAttribute('aria-pressed',b.dataset.was===nWas);[$('nWasT').textContent,$('nWasS').textContent]=NWAS[nWas]}
$('nWas').onclick=e=>{const b=e.target.closest('[data-was]');if(b)wasWahl(b.dataset.was)};
function hofNetz(h){if(playing){flushClods();save()}nName();location.href='farming.html#'+h}
$('nHost').onclick=async()=>{if(nWas==='hof')return hofNetz('auf');const d=nWas==='duell';await netzHosten();if(d&&NET.an&&!NET.gast)dlAuf()};
$('nJoin').onclick=()=>{const c=$('nText').value.trim().toUpperCase();nWas==='hof'&&/^[A-Z0-9]{5}$/.test(c)?hofNetz(c):netzBeitreten(c)};$('nText').onkeydown=e=>{if(e.key==='Enter')$('nJoin').click()};$('nEnde').onclick=()=>netzEnde(NET.gast?'':'Baustelle geschlossen');
$('nKopie').onclick=async e=>{const l=/^http/.test(location.protocol)?location.origin+location.pathname+'#'+NET.code:NET.code;try{await navigator.clipboard.writeText(l);e.target.textContent='Kopiert!'}catch(_){e.target.textContent=NET.code}setTimeout(()=>{e.target.textContent='Einladung kopieren'},1500)};
try{$('nName').value=localStorage.getItem('dreckspatz-name')||''}catch(e){}$('nName').onchange=()=>{try{localStorage.setItem('dreckspatz-name',nName())}catch(e){}};
addEventListener('beforeunload',()=>{NET.peer?.destroy()});
/* ---------- Eskalation: gemeinsame Runde, jede Stufe will doppelt so viel Dreck ----------
   Nur für diese Sitzung, nichts wird gespeichert. Der Gastgeber zählt und sagt den Stand jede Sekunde an,
   Gäste melden ihre bewegten m³ (eskD). ESK.m zählt, was man selbst bewegt (simulation, laden, schaufelrad) */
const ESK={an:false,n:0,z:0,i:0,t:0,m:0,gm:0},ESK_TXT=['Zum Warmwerden','Jetzt wird’s ernst','Der Bauleiter guckt zu','Das Amt ruft an','Der Boden zittert','Die Nachbarn packen','Geologen sind besorgt','Man sieht euch vom All','Der Planet beschwert sich','Ihr seid nicht mehr aufzuhalten'];
const eskZiel=n=>25*2**(n-1),eskSag=()=>netzSag({t:'esk',n:ESK.an?ESK.n:0,z:ESK.z,i:Math.round(ESK.i)});
function eskMalen(){if(!NET.an)ESK.an=false;const e=$('esk');e.hidden=!ESK.an;if(ESK.an)e.innerHTML=`<b>Eskalation, Stufe ${ESK.n}</b><small>${ESK_TXT[Math.min(ESK.n,ESK_TXT.length)-1]}. Bewegt zusammen ${Math.round(ESK.i)} von ${ESK.z} m³</small><div><i style="width:${Math.min(100,ESK.i/ESK.z*100)}%"></i></div>`;
  $('nEsk').hidden=!NET.an||NET.gast;$('nEskB').textContent=ESK.an?'Beenden':'Starten'}
$('nEskB').onclick=()=>{if(!NET.an||NET.gast)return;if(ESK.an)ESK.an=false;else{Object.assign(ESK,{an:true,n:1,z:eskZiel(1),i:0,gm:0,m:0});toast('Eskalation! Stufe 1: '+eskZiel(1)+' m³ zusammen bewegen',3.5)}eskSag();eskMalen()};
function eskTakt(dt){if(!ESK.an)return;if((ESK.t+=dt)<1)return;ESK.t=0;const d=ESK.m;ESK.m=0;
  if(NET.gast){if(d>0)netzSag({t:'eskD',m:Math.min(d,200)});return}
  ESK.i+=d+ESK.gm;ESK.gm=0;if(ESK.i>=ESK.z){earn(150*ESK.n,'Stufe '+ESK.n+' geschafft!');ESK.n++;ESK.i=0;ESK.z=eskZiel(ESK.n);toast('Eskalation! Stufe '+ESK.n+': '+ESK.z+' m³',3.5)}eskSag();eskMalen()}
/* Emotes: kurz statt des Namens über der Maschine, dazu eine Zeile im Chat. Höchstens eins pro Sekunde je Spieler */
const EMO=['👋 Moin!','😂 Haha','👍 Läuft','😤 Grrr','🎉 Juhu','📯 Tröööt','🙈 Ups','🍺 Feierabend','🔥 Baggerkönig','🕺 Disco!','🏆 Legende'],EMO_PASS={8:'emo1',9:'emo2',10:'emo3'},emoJetzt=new Map(),emoLetzt=new Map();
const emoZeit=nr=>{const t=performance.now(),a=emoLetzt.get(nr)||0;if(t-a<1000)return true;emoLetzt.set(nr,t);return false};
function netzEmo(nr,e){e=e|0;if(!EMO[e])return;emoJetzt.set(nr,{e,bis:performance.now()+3500});netzChat(nr,EMO[e])}
function emoSchick(e){if(!NET.an||emoZeit(NET.nr))return;$('emoWahl').hidden=true;netzSag({t:'emo',nr:NET.nr,e});netzEmo(NET.nr,e)}
function emoMalen(){$('emoWahl').innerHTML=EMO.map((t,i)=>passFrei(EMO_PASS[i])?`<button data-emo="${i}">${t}</button>`:'').join('')}emoMalen();$('emoWahl').onclick=e=>{const b=e.target.closest('[data-emo]');if(b)emoSchick(+b.dataset.emo)};
$('bEmo').onclick=()=>{panel(null);$('emoWahl').hidden=!$('emoWahl').hidden};
