/* ---------- Sandbox: Cheats und Pinsel ---------- */
const kasse=()=>frei()?'∞ €':eur(S.cash);
const CHEATS=[['fest','Nie einsinken',[[true,'An'],[false,'Aus']]],['sprit','Unendlich Sprit',[[true,'An'],[false,'Aus']]],['tempo','Tempo',[[1,'1x'],[2,'2x'],[4,'4x']]],['loeffel','Riesenlöffel',[[1,'Normal'],[3,'3x'],[6,'6x']]],['arm','Arm und Kran',[[1,'1x'],[1.6,'Flott'],[2.4,'Irre']]],['mond','Mondschwerkraft',[[true,'An'],[false,'Aus']]],['flug','Fliegen (Shift hoch, X runter)',[[true,'An'],[false,'Aus']]]];
const PART=[['hoch','Hoch'],['runter','Runter'],['glatt','Glätten'],['mat','Material'],['weg','Wegräumen']],PMAT=[['Erde',0,0,0],['Schotter',1,0,0],['Matsch',0,1,0],['Sand',0,0,1]];
const pinsel={an:false,art:'hoch',mat:0,r:3,ziel:0};
function pinselUm(an=!pinsel.an){pinsel.an=an&&frei();ptr.down=false;$('pinsel').hidden=!pinsel.an;$('bPinsel').setAttribute('aria-pressed',pinsel.an);pinselMalen();pRing.visible=false}
function pinselMalen(){$('pinsel').innerHTML='<div>'+PART.map(([k,n])=>`<button data-p="${k}" aria-pressed="${pinsel.art===k}">${n}</button>`).join('')+'</div><div>'+PMAT.map(([n],i)=>`<button data-pm="${i}" aria-pressed="${pinsel.mat===i}">${i===3&&map===4?'Schnee':n}</button>`).join('')+'</div><div><span>Größe</span>'+[[1.5,'S'],[3,'M'],[6,'L'],[11,'XL']].map(([r,n])=>`<button data-pr="${r}" aria-pressed="${pinsel.r===r}">${n}</button>`).join('')+'<button data-pw="1">Bäume '+(map!==2&&map!==4?'nachwachsen':'gibt’s hier nicht')+'</button><button data-px="1">Fertig</button></div>'}
$('pinsel').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.p)pinsel.art=d.p;if(d.pm)pinsel.mat=+d.pm;if(d.pr)pinsel.r=+d.pr;if(d.px)return pinselUm(false);if(d.pw&&map!==2&&map!==4&&!NET.an){W.weg=[];for(let k=0;k<NN;k++)if(bio[k]===0&&loose[k]<.05&&!fix[k])wild[k]=Math.max(wild[k],.9);dirty.fill(1);dressWald();toast('Alles wieder grün')}pinselMalen()};
$('bPinsel').onclick=e=>{pinselUm();e.target.blur()};
const pRing=new THREE.Mesh(new THREE.TorusGeometry(1,.045,6,56).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:0x8dff5a,depthTest:false,transparent:true,opacity:.9}));pRing.renderOrder=9;pRing.visible=false;scene.add(pRing);
function pinseln(dt){if(!pinsel.an||!playing||paused){pRing.visible=false;return}pick();const r=pinsel.r,x=aim.x,z=aim.z;pRing.visible=true;pRing.position.set(x,hAt(x,z)+.15,z);pRing.scale.set(r,1,r);
  if(!ptr.down){pinsel.ziel=hAt(x,z);return}ptr.fresh=false;const m=PMAT[pinsel.mat],q=Math.ceil(r/C),a0=Math.round((x+H)/C),b0=Math.round((z-Z0)/C);crunch=Math.max(crunch,.3);
  for(let b=-q;b<=q;b++)for(let a=-q;a<=q;a++){const d=Math.hypot(a,b)*C/r,i=a0+a,j=b0+b;if(d>1||i<3||j<3||i>N-4||j>N-4)continue;const k=j*N+i,w=smooth(1,.15,d)*dt;if(fix[k]&&pinsel.art!=='weg')continue;
    if(pinsel.art==='hoch'){if(h[k]<HMAX-4)put(k,w*3.2,m[1],m[2],m[3]);comp[k]=Math.max(comp[k],.5)}
    else if(pinsel.art==='runter')cut(k,ROCK+1,w*3.2);
    else if(pinsel.art==='glatt'){const t=(pinsel.ziel-h[k])*Math.min(1,w*5);if(t<0)cut(k,ROCK,-t);else if(t>0){put(k,t,m[1],m[2],m[3]);}comp[k]=Math.min(1,comp[k]+w*4);wake(k)}
    else if(pinsel.art==='mat'){if(loose[k]<.35)loose[k]=Math.min(.35,loose[k]+w*2);gr[k]=lerp(gr[k],m[1],Math.min(1,w*6));mu[k]=lerp(mu[k],m[2],Math.min(1,w*6));sa[k]=lerp(sa[k],m[3],Math.min(1,w*6));wild[k]=0;road[k]=0;wake(k)}
    else{if(loose[k]>0)cut(k,h[k]-loose[k],w*6);comp[k]=0;wake(k)}}
  if(pinsel.art==='weg'){for(const l of LG)if(l.st===1&&Math.hypot(l.x-x,l.z-z)<r)l.st=0;wald.forEach((t,i)=>{if(!t.st&&Math.hypot(t.x-x,t.z-z)<r)baumWeg(i)})}}
/* T: die Maschine dahin stellen, wo die Maus hinzeigt */
function hierher(){if(!flDarf())return;const v=V[cur];pick();if(!inMap(aim.x,aim.z,-4))return;v.x=aim.x;v.z=aim.z;v.v=v.w=0;v.sunk=v.soft=0;v.fest=false;v.hoch=v.hoch||0;v.y=hAt(v.x,v.z)+.6;v.gy=undefined;if(v===bi){bi.air=bi.vy=bi.pitch=0;bi.dead=0}cabO.neu=true;beep([500,900],.05)}
/* Fliegen: v.hoch ist der Abstand zum Boden */
function hebe(v,on,dt){if(!cheat.flug){if(v.hoch)v.hoch=v.hoch<.05?0:damp(v.hoch,0,2,dt);return}if(!on)return;v.hv=damp(v.hv||0,(shiftAn()&&!(v===ex&&hebelT()&&(K.KeyW||K.KeyA||K.KeyS||K.KeyD))?7:0)-(K.KeyX?7:0),5,dt);v.hoch=clamp((v.hoch||0)+v.hv*dt,0,40)}
function cheatsMalen(){$('cheats').hidden=$('tabCheats').hidden=!frei();if(!frei()&&$('tabCheats').getAttribute('aria-pressed')==='true')document.querySelector('[data-tab=spiel]').click();$('cheats').innerHTML=frei()?CHEATS.map(([f,n,w])=>`<div class="row"><span>${n}</span><div class="wahl">${w.map(([v,t],i)=>`<button data-c="${f}" data-i="${i}" aria-pressed="${cheat[f]===v}" ${NET.gast?'disabled':''}>${t}</button>`).join('')}</div></div>`).join(''):''}
$('cheats').onclick=e=>{const b=e.target.closest('[data-c]');if(!b||b.disabled)return;cheat[b.dataset.c]=CHEATS.find(c=>c[0]===b.dataset.c)[2][+b.dataset.i][0];S.cheat=cheat;changed=true;cheatsMalen();hud(true)};
