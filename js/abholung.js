/* ---------- Abholplatz, Bauwagen und Sonderfahrzeuge vom Händler ----------
   Beim Händler gibt es jedes Fahrzeug. Gekauftes springt einem nicht unter den Hintern, es rollt auf den Abholplatz neben dem Laden (ABHOL) und wartet dort: hinlaufen und einsteigen.
   Kategorien 0 bis 6 sind die Arten aus MODELLE (geliefert wird eine Kopie, PARK), 7 die Schaufelräder (SRM), ab 8 die Sondermaschinen (SPEZ, Reihenfolge und id nie ändern).
   Gespeichert: S.abm=[Kürzel] was einem gehört (der Tankwagen hat S.tkw), W.hal=[Kürzel] was in dieser Welt in der Halle steht. S.abk 1 heißt: Kran, Teermaschine und Brecher kosten seit 2.4 Geld, ältere Stände haben sie geschenkt bekommen (ladeStand).
   Alles über abhTu(): Es rechnet der Gastgeber, Gäste schicken 'laden'. taxi() fährt einen zu einer Maschine, nur in der Sandbox springt man direkt hinein */
const SP_IDS=['lul','bro','ber','aro','kran','teer','br','tkw'],spLies=l=>Array.isArray(l)?SP_IDS.filter(q=>l.includes(q)):[];
const spHat=id=>frei()||(id==='tkw'?!!S.tkw:Array.isArray(S.abm)&&S.abm.includes(id)),spHalle=id=>Array.isArray(W.hal)&&W.hal.includes(id);
const teDa=()=>NET.gast?!te.weg:spHat('teer')&&!spHalle('teer'),brDa=()=>!!W.brPos;
const mTempo=v=>Math.round(v*3.6)+' km/h';
const SPEZ=[[
  {id:'bro',sm:bro,marke:'Brocki',name:'ferngesteuert',preis:4000,cam:[8.6,1.35,-.5,2.7,1],pose:[bro,1.15,-1.9,-.5],text:'Klein, rot und stur. Passt durch die Haustür und nimmt das Haus von innen auseinander. E wechselt zwischen Hammer, Zange und Greifer.',w:()=>[['Reicht hoch',de(4.6)+' m',.22],['Wucht','150',.42],['Tempo',mTempo(3.2),.62],['Schläge','flott',.95]]},
  {id:'aro',sm:aro,marke:'Abroller',name:'Roll & Weg',preis:8000,cam:[17,1.9,0,5.6,1.2],text:'Laster mit Haken und Container. Container abstellen, vollmachen, wieder aufladen, wegfahren. Nimmt Schutt und Brocken mit.',w:()=>[['Container',MU_CAP+' m³',.85],['Tempo',mTempo(11),.8],['Kippt','von allein',.9]]},
  {id:'ber',sm:ber,marke:'Dicke Berta',name:'mit Abrissbirne',preis:9000,cam:[44,8,-5.5,8.5,3],pose:[ber,.78],text:'Seilbagger mit fünf Tonnen Kugel. Schwung holen, loslassen, Bumm. Häuser und Felsen haben Angst vor ihr.',w:()=>[['Kugel','5 t',.95],['Ausleger','22 m',.95],['Wucht','sehr viel',1],['Tempo',mTempo(3),.3]]},
  {id:'lul',sm:lul,marke:'Langer Lulatsch',name:'Longfront',preis:12000,cam:[31,6,-2.4,6,2.2],pose:[lul,1.2,-1.75,-.75],text:'Abbruchbagger mit einem Arm bis in den sechsten Stock. Knabbert Häuser von oben ab. E wechselt zwischen Zange, Hammer und Greifer.',w:()=>[['Reicht hoch','21 m',.95],['Wucht','240',.7],['Tempo',mTempo(3.6),.35],['Werkzeuge','drei',.8]]}],[
  {id:'br',marke:'Brecher',name:'Krümel 80',preis:2900,cam:[17,2.3,-2,5.8,1.2],text:'Oben Steine rein, unten Schotter raus. Rollt auf Ketten hinter dir her, wenn du ihn an der Fernbedienung mitnimmst.',w:()=>[['Frisst','jeden',.8],['Macht','Schotter',.9],['Tempo',mTempo(3.4),.3]]},
  {id:'teer',marke:'Teermaschine',name:'Pechvogel',preis:3900,cam:[13,1.5,0,4.3,1],text:'Setz Pflöcke, ruf sie, geh einen Kaffee trinken. Sie teert die ganze Trasse allein, oder du fährst sie selbst.',w:()=>[['Breite','5 m',.8],['Fährt','allein',1],['Teer','5 €/m',.4]]},
  {id:'kran',sm:kran,marke:'Mobilkran',name:'Liebfrau LT 40',preis:7500,cam:[20,2.4,0,6.8,1.4],text:'Vier Achsen, vier Teleskopstufen und ein Haken. Hebt festgefahrene Maschinen aus jedem Loch und stellt sie woanders wieder ab.',w:()=>[['Ausleger','31 m',1],['Hebt','40 t',.8],['Tempo',mTempo(9),.6]]},
  {id:'tkw',sm:tkw,marke:'Tankwagen',name:'Schluckspecht',preis:TKW_PREIS,cam:[17,2,0,5.4,1.2],text:'3000 Liter Diesel auf Rädern. An der Tanke füllen, zur Baustelle fahren, hinten zapfen.',w:()=>[['Tank',TKW_CAP+' l',.9],['Zapft',TKW_RATE+' l/s',.8],['Tempo',mTempo(11),.8]]}]];
for(const l of SPEZ)for(const m of l){m.g=1;if(m.sm)delete m.sm.kauf}
const spMod=id=>SPEZ[0].find(m=>m.id===id)||SPEZ[1].find(m=>m.id===id);
const ladHat=(i,m)=>i>7?spHat(m.id):hat(m);
/* Wo steht die Maschine zum Modell? null: gar nicht (in dieser Welt) */
const brOrt=()=>W.brPos&&{x:W.brPos[0],z:W.brPos[1],yaw:W.brPos[2],rad:5,br:1};
const spObj=m=>m.id==='teer'?teDa()?te:null:m.id==='br'?brOrt():m.sm.da?m.sm:null;
const abhObj=(i,m)=>i===7?srb.da&&srb.m===m?srb:null:i>7?spObj(m):V[i].m===m?V[i]:PARK.find(p=>p.i===i&&p.id===m.id&&!p.leih)||null;
const abhDrin=o=>!!o&&(o===smIch||o===te&&te.ich||!fuss.an&&o===V[cur]);
/* ---- Abholplatz: zwei Plätze auf dem Pflaster links und rechts vom Händler, der Rest dahinter, dann vorm Bauhof ---- */
const ABHOL=[[16.5,-48.9,Math.PI],[16.5,-70.4,Math.PI],[52.5,-53.4,-Math.PI/2],[60,-53.4,-Math.PI/2],[82.5,-53.4,-Math.PI/2]],abhNeu={o:null,root:null,s:0,t:0,x:0,z:0,y:0};
const abhFrei=(x,z,yaw,s,g)=>{const q=kasten({x,z,yaw,g:g*1.12,y:0},s);return !BAUTEN.some(b=>kastenStoss(q,bauKasten(b)))&&!stossAlle().some(b=>kastenStoss(q,b))};
const abhPlatz=(s,g,i)=>{if(g<=1.35)for(const p of ABHOL)if(abhFrei(p[0],p[1],p[2],s,g))return p;return pkPlatz(i??1,Math.max(g,s[1]/3))};
/* Hinstellen. Gibt den Satz zurück, den man dazu zu lesen kriegt */
function abhBring(i,m){let o,root,p;const wo=q=>q&&ABHOL.includes(q)?'wartet beim Händler':'wartet vorm Bauhof',voll=' Draußen ist alles voll, die Halle hebt sie auf';
  if(i===7){srHin(m,true);return map===8?'steht an der Wand im Tagebau':'steht im Maschinenpark'}
  if(i<7){if(S.park.length>=PK_MAX)return voll;p=abhPlatz(STOSS[i],m.g,i);if(!p)return voll;const e={i,id:m.id,n:S.park.reduce((a,q)=>Math.max(a,q.n+1),1)};S.park.push(e);o=pkStell(e,p);root=o.root}
  else{const s=m.id==='br'?BR_KASTEN:m.id==='teer'?STEER:m.sm.stoss;p=abhPlatz(s,1);if(!p)return voll;if(Array.isArray(W.hal))W.hal=W.hal.filter(q=>q!==m.id);
    if(m.id==='br'){W.brPos=[...p];brHoehe();o=brOrt();root=brG}else if(m.id==='teer'){if(teOk(W.teer))teWeg();W.teP=[...p];o=te;root=teG;[te.x,te.z,te.yaw]=p}
    else{o=m.sm;Object.assign(o,{x:p[0],z:p[1],yaw:p[2],v:0,neu:true,da:true});if(o.stand)o.stand();if(o===aro&&map!==10)W.mul=null;smMerk(o);if(o===aro)muDress();root=o.root}}
  Object.assign(abhNeu,{o,root,s:p===ABHOL[0]||p===ABHOL[1]?13:8,t:0,x:p[0],z:p[1],yaw:p[2],h:i>7?(m.id==='ber'?9:m.id==='lul'?7:4.6):2.6*m.g+1.8,ton:0});changed=true;return wo(p)}
/* Kaufen, bringen, einlagern, verkaufen. Gibt [geklappt, Satz] zurück */
function abhTu(w,i,m){const mein=ladHat(i,m),o=abhObj(i,m),nein=t=>[false,t],sitzt=q=>q&&(q===smIch||q.fahrer!=null||q===te&&(te.ich||te.wer!==null)||q.last||!q.sm&&q.x!==undefined&&q!==te&&!q.br&&(NET.an?flFahrer(q)!==null:q===V[cur]&&!fuss.an));
  if(w==='kauf'){if(mein||m.pass)return nein('');const c=preis(m.preis);if(S.cash<c)return nein('Es fehlen '+eur(Math.ceil(c-S.cash)));S.cash-=c;if(m.id==='tkw')S.tkw=1;else if(i>7)S.abm=spLies([...(S.abm||[]),m.id]);else{S.kauf.push(m.id);(S.bez=S.bez||{})[m.id]=m.preis}return[true,m.marke+' '+abhBring(i,m)]}
  if(!mein)return nein('Die gehört euch noch gar nicht');
  if(w==='bring'){if(i<7&&!frei()&&pkSteht(i,m)>=pkHab(i,m)||(i>=7&&o&&i!==7))return nein('Steht schon draußen');return[true,m.marke+' '+abhBring(i,m)]}
  if(w==='noch'){if(i>6)return nein('');const c=pkPreis(i,m);if(S.cash<c)return nein('Es fehlen '+eur(Math.ceil(c-S.cash)));if(S.park.length>=PK_MAX)return nein('Mehr passen nicht auf die Baustelle');S.cash-=c;if(!frei())S.mehr[pkKey(i,m)]=pkMehr(i,m)+1;return[true,'Noch eine! '+m.marke+' '+abhBring(i,m)]}
  if(w==='halle'){if(i<7){const p=PARK.filter(p=>p.i===i&&p.id===m.id&&!p.leih&&!sitzt(p)).pop();if(!p)return nein('Die braucht gerade jemand');pkWeg(p)}else if(i>7){if(!o)return nein('');if(sitzt(o))return nein('Da sitzt noch jemand drin');if(m.id==='br'){if(steine.some(s=>s.st===DRIN))return nein('Erst fertig mahlen lassen');brFolgt=false;W.brPos=null}else if(m.id==='teer'){if(teOk(W.teer))teWeg();W.teP=null}else{o.da=false;if(W.sm)delete W.sm[m.id]}W.hal=[...(W.hal||[]).filter(q=>q!==m.id),m.id];if(o===aro)muDress()}else return nein('');changed=true;return[true,m.marke+' steht in der Halle']}
  if(w==='weg'){if(frei()||m.pass||!m.id)return nein('');if(i>7){if(o){if(sitzt(o))return nein('Da sitzt noch jemand drin');const r=abhTu('halle',i,m);if(!r[0])return r}if(m.id==='tkw')S.tkw=0;else S.abm=spLies(S.abm.filter(q=>q!==m.id));for(const j of [0,...WKEY.keys()])if(weltOf(j)&&Array.isArray(weltOf(j).hal))weltOf(j).hal=weltOf(j).hal.filter(q=>q!==m.id);S.cash+=preis(m.preis)/2}
    else if(i<7&&pkMehr(i,m))pkVerkauf(i,m);
    else{if(NET.an&&sitzt(o))return nein('Da sitzt noch jemand drin');if(i<7){for(const p of PARK.filter(p=>p.i===i&&p.id===m.id))pkWeg(p);if(V[i].m===m){const p=PARK.find(p=>p.i===i&&!p.leih&&(!NET.an||flFahrer(p)===null));if(p&&pkGeht(p)){flTausch(p);pkWeg(p)}else nimm(i,'')}}else if(srb.m===m){if(smIch===srb)smAb(true);S.srad='';srb.stand();if(map!==8){srb.da=false;if(W.sm)delete W.sm.rad}}S.kauf=S.kauf.filter(q=>q!==m.id);S.cash+=preis(rueck(m))/2;if(S.bez)delete S.bez[m.id]}changed=true;return[true,'Verkauft']}
  return nein('')}
/* Klick beim Händler, auch als Gast */
function abhKlick(w,i,m){if(NET.gast){netzSag({t:'laden',w,i,id:m.id});beep([440,520],.05);toast('Der Händler kümmert sich');return false}const [ok,x]=abhTu(w,i,m);if(x)toast(x,3);if(ok){beep(w==='weg'||w==='halle'?[660,440]:[440,550,660,880]);if(NET.an&&w==='kauf')netzSag({t:'toast',x:m.marke+' gehört jetzt euch!'});hud(true);save()}else beep([240,200],.08);return ok}
function abhVonGast(m){const i=m.i|0,l=i>=0&&i<8+SPEZ.length?ladL(i):null,q=l&&l.find(q=>q.id===m.id),wer=NET.leute.find(l=>l.nr===m.nr)?.name||'Jemand';if(!q||!['kauf','bring','noch','halle','weg'].includes(m.w))return;const [ok,x]=abhTu(m.w,i,q);if(ok){const t=wer+': '+x;toast(t,3);netzSag({t:'toast',x:t});hud(true);save()}return ok?'':x}
/* ---- Ankunft: rollt das letzte Stück selbst, piept, wirbelt Staub auf, dann zeigt ein Pfeil drauf ---- */
const abhPfeil=new THREE.Group();{const c=new THREE.Mesh(new THREE.ConeGeometry(.55,1.1,4),M.or);c.rotation.x=Math.PI;const k=new THREE.Mesh(new THREE.BoxGeometry(.36,.8,.36),M.or);k.position.y=.9;abhPfeil.add(c,k);abhPfeil.visible=false;scene.add(abhPfeil)}
function abhTakt(dt){const n=abhNeu;if(!n.o)return;n.t+=dt;const [fx,fz]=fwd(n.yaw),o=n.o,weg=!o.br&&Math.hypot(o.x-n.x,o.z-n.z)>2||o.park&&!PARK.includes(o)||abhDrin(o)||o.sm&&!o.da||n.t>150;if(weg){n.o=null;abhPfeil.visible=false;return}
  const wer=fuss.an?fuss:V[cur],L=nah(n.x,n.z,60);if(n.s>0){n.s=Math.max(0,n.s-dt*(n.s*.8+.9));n.root.position.x-=fx*n.s;n.root.position.z-=fz*n.s;n.root.updateMatrixWorld(true);if((n.ton-=dt)<0){n.ton=.55;if(L>.05)klang(980,980,.16,.09*L)}if(Math.random()<dt*9)puff(n.x-fx*(n.s+2),rhAt(n.x,n.z)+.2,n.z-fz*(n.s+2)+(Math.random()-.5)*2,1);if(!n.s&&L>.05){for(let i=0;i<6;i++)puff(n.x+(Math.random()-.5)*4,rhAt(n.x,n.z)+.3,n.z+(Math.random()-.5)*4,1.6);klang(130,70,.3,.3*L)}}
  const d=Math.hypot(wer.x-n.x,wer.z-n.z);abhPfeil.visible=playing&&!kino.T&&d>4.5&&d<160;if(abhPfeil.visible){abhPfeil.position.set(n.x-fx*n.s,rhAt(n.x,n.z)+n.h+1.4+Math.sin(time*4)*.25,n.z-fz*n.s);abhPfeil.rotation.y=time*1.6;abhPfeil.scale.setScalar(clamp(d/22,.7,2.4))}}
/* ---- Bauwagen: bringt einen neben die Maschine, eingestiegen wird selbst ---- */
const taxiEl=document.createElement('div');taxiEl.id='taxi';taxiEl.hidden=true;taxiEl.setAttribute('role','status');taxiEl.innerHTML='<div class="txW"><svg viewBox="0 0 120 64" aria-hidden="true"><path fill="#f4ead0" d="M6 12h66a4 4 0 0 1 4 4v32H4V14z"/><path fill="var(--mach)" d="M4 34h72v14H4zM76 20h20c4 0 7 2 9 5l9 14v13H76z"/><path fill="#8fd0e8" d="M82 25h13c3 0 4 1 6 4l6 10H82zM12 18h16v11H12zM34 18h16v11H34zM56 18h14v11H56z"/><path fill="#26201b" d="M2 48h114v5H2z"/><g class="txR"><circle cx="24" cy="53" r="9" fill="#26201b"/><circle cx="24" cy="53" r="4" fill="#d9d2c4"/></g><g class="txR"><circle cx="92" cy="53" r="9" fill="#26201b"/><circle cx="92" cy="53" r="4" fill="#d9d2c4"/></g></svg></div><i></i><b></b>';document.body.append(taxiEl);
let taxiAn=false;
/* Freie Stelle neben o: links, rechts, hinten, vorn */
function taxiPlatz(o){const [fx,fz]=fwd(o.yaw||0),s=o.br?BR_KASTEN:o===te?STEER:o.sm?o.stoss:STOSS[o.park?o.i:V.indexOf(o)]||[3,3,2],g=o.br||o===te?1:o.g||1,k=kasten({x:o.x,z:o.z,yaw:o.yaw||0,g,y:0},s),a=k.b+1.5,l=k.l+1.8;for(const [u,w] of [[0,-a],[0,a],[-l,0],[l,0]]){const x=k.x+fx*u-fz*w,z=k.z+fz*u+fx*w;if(!inMap(x,z,-2)||wd[cell(x,z)]>.8)continue;const q=kasten({x,z,yaw:0,g:1,y:0},[.5,.5,.5,1]);if(!BAUTEN.some(b=>kastenStoss(q,bauKasten(b)))&&!stossAlle().some(b=>kastenStoss(q,b)))return[x,z,Math.atan2(z-k.z,k.x-x)]}return[k.x-fz*a,k.z+fx*a,o.yaw||0]}
function taxiHin(o){if(cab)kabineUm();V[cur].v=V[cur].w=0;einsteigen();const [x,z,a]=taxiPlatz(o);Object.assign(fuss,{an:true,x,z,yaw:a,v:0,luft:0,vy:0,wink:0,auf:false});fuss.y=fuss.gy=rhAt(x,z);ich.visible=true;ptr.down=false;orb.d=9;orb.pitch=.3;orb.yaw=a;look.set(x,fuss.y+1.4,z);schalter();hud(true)}
function taxi(o,name){if(taxiAn||!o||!playing||imBattle()||NET.duell)return;if(hart())return toast('In Knallhart gibt es keinen Bauwagen. Laufen hält fit',2.6);if(abhDrin(o)){panel(null);return toast('Da sitzt du schon drin')}if(!fuss.an&&(V[cur].air||V[cur].hoch>1))return toast('Erst landen');
  panel(null);taxiAn=true;taxiEl.querySelector('b').textContent='Der Bauwagen bringt dich zu: '+name;taxiEl.hidden=false;void taxiEl.offsetWidth;taxiEl.classList.add('an');klang(90,150,.7,.16,{typ:'sawtooth'});
  setTimeout(()=>{if(playing&&!imBattle())taxiHin(o.br?brOrt()||o:o)},460);setTimeout(()=>{taxiEl.classList.remove('an')},1000);setTimeout(()=>{taxiEl.hidden=true;taxiAn=false},1380)}
/* Name einer Maschine, so wie man sie kennt */
const abhName=o=>o===te?'Teermaschine':o.br?'Brecher':o.sm?o.name:o.park?o.m.name||MNAME[o.i]:o.m.name||MNAME[V.indexOf(o)];
/* Direkt hinein, nur in der Sandbox und allein */
const direkt=()=>frei()&&!NET.an;
function abhRein(o){panel(null);if(o.br){taxiHin(o);return}if(o.park)return pkTausch(o);const i=V.indexOf(o);if(i>=0)return go(i);if(o===smIch)return;taxiHin(o);o===te?teAuf():smAuf(o)}
const abhHin=o=>direkt()?abhRein(o):taxi(o,abhName(o));
/* Maschine der Art i: im Mehrspieler eine, in der keiner sitzt. Sind alle besetzt, gibt es ein Leihgerät (netzSitz) */
let taxiF=-1,taxiZ=0;
function taxiZu(i,sofort){if(!NET.an){if(!sofort&&(taxiF!==i||time>taxiZ)){taxiF=i;taxiZ=time+3;return toast(isTouch?'Noch mal antippen, dann bringt dich der Bauwagen hin':'Noch mal '+(i+1)+' drücken, dann bringt dich der Bauwagen hin',2.6)}taxiF=-1;return taxi(V[i],abhName(V[i]))}
  const wer=NET.sitze[i];if(wer===NET.nr&&cur===i&&!fuss.an)return;const o=wer===null||wer===NET.nr?V[i]:PARK.find(p=>p.i===i&&flFahrer(p)===null);o?taxi(o,abhName(o)):go(i)}
/* ---- Fuhrpark im Pausenmenü: alles, was gerade dasteht ---- */
const fuhrAlle=()=>[...V.map((v,i)=>[v,i,v.m]),...PARK.filter(p=>!p.leih&&(!NET.an||flFahrer(p)===null)).map(p=>[p,p.i,p.m]),...SPEZ.flatMap((l,j)=>l.map(m=>[spObj(m),8+j,m])).filter(e=>e[0]),...(srb.da?[[srb,7,srb.m]]:[])];
let fuhrL=[];
function fuhrMalen(){const el=$('mListe');if(hart()){el.innerHTML='<p class="klein">Knallhart: Hier wechselst du nur zu Fuß. Aussteigen, hinlaufen, einsteigen.</p>';return}const v=fuss.an||smIch?smIch||fuss:V[cur];fuhrL=fuhrAlle();
  el.innerHTML=fuhrL.map(([o,i,m],n)=>{const d=Math.hypot(o.x-v.x,o.z-v.z),b=lad.fotos['k'+fotoKey(i,m)],drin=abhDrin(o);return`<button data-n="${n}" aria-pressed="${drin}"><img alt="" ${b?`src="${b}"`:'class="leer"'}><span>${abhName(o).replace('radb','rad&shy;b').replace('masch','&shy;masch')}</span><small>${drin?'drin':d<1000?Math.round(d)+' m':de(d/1000)+' km'}</small></button>`}).join('');fuhrBilder()}
let fuhrT=0;function fuhrBilder(){clearTimeout(fuhrT);if($('menu').hidden)return;const l=fuhrL.findIndex(([o,i,m])=>!lad.fotos['k'+fotoKey(i,m)]);if(l<0)return;fuhrT=setTimeout(()=>{if($('menu').hidden||lad.tot)return;const [,i,m]=fuhrL[l];bildKlein(i,m);fuhrL.forEach(([,j,q],n)=>{const im=$('mListe').querySelector(`[data-n="${n}"] img`),s=lad.fotos['k'+fotoKey(j,q)];if(im&&s&&im.className){im.src=s;im.className=''}});fuhrBilder()},60)}
$('mListe').onclick=e=>{const b=e.target.closest('[data-n]'),o=b&&fuhrL[+b.dataset.n];if(!o)return;if(abhDrin(o[0]))return panel(null);abhHin(o[0].br?brOrt()||o[0]:o[0])};
/* ---- Maschinenleiste am PC: klein, nur die aktuelle. Maus drauf oder 1 bis 7 klappt sie auf ---- */
let leisteT=0;const leisteAuf=(s=2.6)=>{$('cars').classList.add('auf');leisteT=time+s};
const leisteTakt=()=>{if(leisteT&&time>leisteT){leisteT=0;$('cars').classList.remove('auf')}};
/* ---- Vorschau einer Sondermaschine: Kopie in schöner Haltung ---- */
function spKopie(m){const r=m.sm?m.sm.root:m.id==='teer'?teG:brG,g=new THREE.Group(),p=r.position.clone(),q=r.rotation.clone(),v=r.visible,s=m.pose,t=s?[s[0].oben,s[0].a1,s[0].a2,s[0].a3].filter(Boolean):m.sm===aro?[aro.haken]:[],alt=t.map(o=>[o.rotation.y,o.rotation.z]);standWeg(r);
  r.position.set(0,0,0);r.rotation.set(0,0,0);r.visible=true;if(s){t[0].rotation.y=0;for(let i=1;i<t.length;i++)t[i].rotation.z=s[i]}else for(const o of t)o.rotation.z=0;r.updateMatrixWorld(true);if(s)for(const f of s[0].heb||[])f();r.updateMatrixWorld(true);const k=r.clone();k.visible=true;g.add(k);
  if(m.sm===aro){const c=MU[0].g.clone();c.visible=true;c.position.set(-4.7,1.42,0);c.rotation.set(0,0,0);c.children.forEach(o=>o.visible=true);g.add(c)}
  if(m.sm===ber){const T=new THREE.Vector3(BER_L+.3,-.35,0);ber.a1.localToWorld(T);const b=berK.clone();b.visible=true;b.position.set(T.x,T.y-8,0);b.quaternion.identity();g.add(b);const seil=(a,c)=>{const o=berS[0].clone();amSeil(o,a,c);o.matrixAutoUpdate=true;g.add(o)};seil(T,new THREE.Vector3(T.x,T.y-6.6,0));for(const e of [-1,1]){const a=new THREE.Vector3(-2.2,4.6,e*.4),c=new THREE.Vector3(BER_L-.4,.35,e*.3);ber.oben.localToWorld(a);ber.a1.localToWorld(c);seil(a,c)}}
  t.forEach((o,i)=>{[o.rotation.y,o.rotation.z]=alt[i]});r.position.copy(p);r.rotation.copy(q);r.visible=v;r.updateMatrixWorld(true);if(s)for(const f of s[0].heb||[])f();r.updateMatrixWorld(true);return g}
/* ---- Aussehen: Striche und Schrift auf dem Pflaster ---- */
{const g=new THREE.Group();scene.add(g);for(const [x,z] of ABHOL.slice(0,2)){const a=5.6,b=3;for(const e of [-1,1]){strich(g,x-a,z+e*b,x+a,z+e*b)}strich(g,x+a,z-b,x+a,z+b);bodenText(g,'ABHOLUNG',3.6,.8,x-a+2.2,z+b-.55)}for(const [x,z] of ABHOL.slice(2)){for(const e of [-1,1])strich(g,x+e*3.1,z-5,x+e*3.1,z+5);strich(g,x-3.1,z-5,x+3.1,z-5);bodenText(g,'ABHOLUNG',3.6,.8,x,z+4.4)}fest(g)}
