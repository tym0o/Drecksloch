/* ---------- Drecksloch-Farming: Wetter ----------
   Jeder Tag hat vier Abschnitte zu fünf Minuten. Welches Wetter kommt, steht mit Tag und Uhrzeit fest (hwArt), darum sehen im Mehrspieler alle dasselbe und der Wetterbericht stimmt.
   w: Wuchs mal, e: Kornernte mal, nass: Heu trocknet nicht. Bild und Ton wie auf der Baustelle: f Nebelfarbe, h Himmel mal, sicht, n Nebelanfang (Anteil), s Sonne mal, r Teilchen */
const HWETTER={heiter:{name:'Heiter',w:1,e:1,an:'Ganz normales Wetter',tipp:'Gut für alles'},
  sonne:{name:'Sonnenschein',w:1,e:1.1,an:'Die Sonne brennt das Korn trocken: 10 % mehr Ernte',tipp:'Dreschen bringt 10 % mehr'},
  hitze:{name:'Hitze',w:.6,e:1.15,an:'Hitze! Auf den Feldern wächst fast nichts, aber das Korn ist knochentrocken',tipp:'Dreschen bringt 15 % mehr, Felder wachsen langsam',bild:1,f:0xe0c79a,h:[1.12,1,.82],sicht:300,n:.25,s:1.12},
  regen:{name:'Regen',w:1.7,e:.8,nass:1,an:'Es regnet: Alles wächst schneller, aber nasses Korn bringt 20 % weniger',tipp:'Felder wachsen schneller. Dreschen bringt 20 % weniger, Heu trocknet nicht',bild:1,f:0x8b9aa3,h:[.88,.76,.68],sicht:260,n:.2,s:.55,r:[0xb8c8d4,[3,-22,1.5]],laut:.25,zisch:.8},
  gewitter:{name:'Gewitter',w:1.7,e:.7,nass:1,an:'Gewitter! Lass den Drescher stehen, das Korn ist klatschnass',tipp:'Felder wachsen schneller. Dreschen bringt 30 % weniger, Heu trocknet nicht',bild:1,f:0x556068,h:[.56,.48,.43],sicht:210,n:.15,s:.42,r:[0xb8c8d4,[3,-22,1.5]],laut:1,zisch:1,blitz:1},
  nebel:{name:'Nebel',w:1,e:.95,an:'Nebel im Tal. Mach das Licht an',tipp:'Schlechte Sicht, Dreschen bringt 5 % weniger',bild:1,f:0xc3ccd0,h:[1.35,1.06,.86],sicht:85,n:.05,s:.5}};
Object.assign(WETTER,HWETTER);const HWFARBE=new THREE.Color(),hwT=()=>FS.tag*4+Math.floor(FS.zeit*4);
/* n: laufende Nummer vom Abschnitt. Der allererste Vormittag ist immer trocken, damit die erste Ernte klappt */
function hwArt(n){if(n<7)return n%2?'sonne':'heiter';const q=hash(n*1.71,4.3);return q<.26?'sonne':q<.5?'heiter':q<.72?'regen':q<.82?'gewitter':q<.9?'nebel':'hitze'}
const hwJetzt=()=>HWETTER[G.wetter?wetter.test||hwArt(hwT()):'heiter'],hwWuchs=()=>hwJetzt().w;
/* Nach dem Regen bleibt das Korn noch eine Minute feucht */
const hwFeucht=()=>G.wetter&&!wetter.test&&!hwJetzt().nass&&HWETTER[hwArt(hwT()-1)].nass&&FS.zeit*4%1<.2,hwErnte=()=>hwFeucht()?Math.min(.9,hwJetzt().e):hwJetzt().e;
function wetterBericht(){if(!G.wetter)return zeile('Wetter','Ausgeschaltet in den Einstellungen');const n=hwT(),j=hwJetzt();return zeile('Wetter: '+j.name,(hwFeucht()?'Das Korn ist noch feucht vom Regen. ':'')+j.tipp)+zeile('Wetterbericht',[1,2,3,4].map(i=>`${i+n%4>3?'Morgen':'Heute'} ab ${String((n+i)%4*6).padStart(2,'0')} Uhr: <b>${HWETTER[hwArt(n+i)].name}</b>`).join('<br>'))}
Object.assign(wetter,{an:'',nass:0,bogen:0,blitz:0,bt:5,alt:0,nassAlt:0});
function hofWetter(dt){const j=hwJetzt(),id=j.name;if(playing&&wetter.an!==id){const vor=wetter.an;wetter.an=id;if(vor){hinweis(j.an,6);if((vor==='Regen'||vor==='Gewitter')&&!j.nass&&R.toneMappingExposure>.8)wetter.bogen=50}}
  /* Erst ausblenden, dann das nächste */
  const ziel=playing&&j.bild?Object.keys(HWETTER).find(k=>HWETTER[k]===j):'',weg=wetter.art!==ziel;if(weg&&wetter.st<.03)wetter.art=ziel;wetter.st=damp(wetter.st,weg||!ziel?0:1,.7,dt);if(wetter.st<.004)wetter.st=0;
  const s=wetter.st,k=HWETTER[wetter.art],nass=k&&k.nass&&s>.3;wetter.nass=clamp(wetter.nass+(nass?dt/14:-dt/60),0,1);wetter.bogen=Math.max(0,wetter.bogen-dt);if(nass&&!paused)for(const v of FL)v.dreck=Math.max(0,v.dreck-dt*.006);
  const ns=Math.round(wetter.nass*40)/40;if(ns!==wetter.nassAlt){wetter.nassAlt=ns;bodenMat.roughness=1-.5*ns;bodenMat.color.setScalar(1-.26*ns)}
  const nacht=R.toneMappingExposure<.8,[a,b]=SICHT[G.sicht];bogenBild(nacht?0:Math.min(1,wetter.bogen/8,(50-wetter.bogen)/6));regen.visible=s>.02&&!!(k&&k.r);
  if(!s||!k){if(wetter.alt){wetter.alt=0;scene.fog.near=a;scene.fog.far=b;tagK=''}return}
  wetter.alt=1;const w=Math.min(b,k.sicht),q=sky.material.uniforms.f.value;scene.fog.near=lerp(a,w*k.n,s);scene.fog.far=lerp(b,w,s);scene.fog.color.lerp(HWFARBE.setHex(k.f).multiplyScalar(nacht?.16:1),s*.85);q.set(q.x*lerp(1,k.h[0],s),q.y*lerp(1,k.h[1],s),q.z*lerp(1,k.h[2],s));sun.intensity*=lerp(1,k.s,s);tagK=''; // tageszeit() rechnet dann im nächsten Bild wieder vom Grundwert aus
  if(k.blitz&&s>.6&&!paused&&(wetter.bt-=dt)<0){wetter.bt=6+Math.random()*10;wetter.blitz=1;if(AC&&hoer())knall(90+Math.random()*120)}
  wetter.blitz=Math.max(0,wetter.blitz-dt*3.2);if(wetter.blitz>0&&!calm)R.toneMappingExposure*=1+wetter.blitz*1.6*(Math.sin(wetter.blitz*30)>-.3?1:.2);if(regen.visible)regenBild(s,k.r,dt)}
