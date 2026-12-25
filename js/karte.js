/* ---------- Gelaende: Hoehenfeld mit lockerem Material ---------- */
const GROSSW=7,RASTER=1041; // GROSSW: Nummer vom Erztal. RASTER steht im Spielstand (S.raster), ältere Stände mit 521 behalten nur Kohle, Upgrades, Fahrzeuge und freie Welten
/* Welt 9 (Riesenland) ist größer. Das Raster steht fest, sobald die Seite lädt, darum lädt der Wechsel die Seite neu (groesseWechseln in riese.js) */
/* Wohin geht es? Erst das Ziel vom Kartenwechsel, dann die Karte aus dem Spielstand. Nur auf dreckspatz-riese hören reicht nicht: Nach einem Absturz passt das nicht mehr zum Stand, und die Seite lud zweimal */
const RIESE=(()=>{try{const L=localStorage,z=sessionStorage.getItem('dreckspatz-ziel'),alt=L.getItem('dreckspatz-riese')==='1';if(sessionStorage.getItem('dreckspatz-gast'))return alt;if(z)return z==='9';
  const p=(L.getItem('dreckspatz-profil')||'').replace(/[^a-z0-9]/g,''),lies=k=>JSON.parse(L.getItem(p?k.replace('dreckspatz-','dreckspatz@'+p+'-'):k)||'null'),m=lies('dreckspatz-modus'),s=lies(m==='frei'||m==='hart'?'dreckspatz-'+m+'-s':'dreckspatz-s');return!!s&&s.raster===RASTER&&s.map===9}catch(e){return false}})();
const N=RIESE?1537:RASTER,C=.4,H=(N-1)*C/2,HMAX=78,HFEIN=400,CH=16,CN=Math.ceil(N/CH),ROCK=-9,YARD=-25,NN=N*N;
const Z0=RIESE?-336:-48,Z1=Z0+2*H;       // x geht von -H bis H, z von Z0 (hinterm Bauhof) bis Z1 (ganz hinten)
/* Abstand zum Bauhof, negativ heißt auf dem Hof. Sonst ist das der ganze Streifen hinter z=YARD, im Riesenland ein Rechteck mitten auf der Karte */
/* Der Platz auf dem Bauhof reicht weiter nach hinten als das Gelände (dort liegt eine feste Platte auf Höhe 0, hAt() liefert am Rand dasselbe) */
const PLATZ_X=46,PLATZ_Z=-88,aufPlatz=(x,z,m=0)=>!RIESE&&Math.abs(x)<PLATZ_X+m&&z>PLATZ_Z-m&&z<Z0+8,hinten=x=>!RIESE&&Math.abs(x)<PLATZ_X?PLATZ_Z+1:Z0-10;
const hofD=RIESE?(x,z)=>Math.min(Math.max(z-YARD,-66-z,x-118,-140-x),Math.max(z-YARD,PLATZ_Z-z,Math.abs(x)-PLATZ_X)):(x,z)=>z-YARD,YV=RIESE?Z0+4:YARD; // YV: ab hier wird Zeug verstreut
const inMap=(x,z,m=0)=>Math.abs(x)<H+m&&z>Z0-m&&z<Z1+m||aufPlatz(x,z,m);
const F32=()=>new Float32Array(NN),U8=()=>new Uint8Array(NN),U8K=()=>new Uint8ClampedArray(NN); // U8K rundet und bleibt bei 0 bis 255. grain und trock liegen so, beim Lesen mal B8
const h=F32(),h0=F32(),loose=F32(),wild=F32(),tint=F32(),grain=U8K(),
  gr=F32(),mu=F32(),sa=F32(), // Anteil Schotter, Matsch, Sand in der lockeren Schicht (Rest ist Erde). Auf dem Schneepass ist Sand Schnee
  comp=F32(),                 // wie fest gewalzt
  mb=F32(),wl=F32(),          // Unterkante Sumpfschlamm, Wasserstand beim Start (-99: trocken)
  bio=U8(),                   // 0 Wiese, 1 Sumpf, 2 Sand, 3 Fels, 4 Beton, 5 Treibsand, 8 Eis (6 und 7 waren mal der Vulkan)
  uneb=F32(),                 // Buckel und Dellen obendrauf, gehoert nicht zu h und wird nicht gespeichert
  pfad=U8(),                  // 1 auf den Wegen vom Urgelände, da stehen keine Bäume und es schneit nach
  kies=F32(),                 // Kiesvorkommen im Boden, 0 bis 1. Entsteht nach genesis(), wird nicht gespeichert (kiesLegen in erde.js)
  grT=F32(),                  // tiefer als hier gräbt niemand: Unterkante der Ausgrabung, sonst -99
  road=U8(),fix=U8(),mob=U8();
const wd=F32(),trock=U8K(); // Wassertiefe und wie trocken ein Bachbett ist, beides aus wasser.js
const live=new Uint8Array(CN*CN),dirty=new Uint8Array(CN*CN),netD=new Uint8Array(CN*CN); // Bloecke, die rutschen, neu gemalt oder uebers Netz geschickt werden muessen
const ZONE={x:-1,z:35},PORTAL={x:0,z:-900,y:1}; // Zieltor, steht in jeder Welt woanders (weltDaten). Im Erztal gibt es keins
/* Welt 3 war der Vulkan. Die Nummer bleibt leer, weil Spielstände nur Nummern speichern. REIHE ist die Reihenfolge zum Freischalten */
const WELT=['Wiese','Sumpftal','Treibsandwüste','','Schneepass','Tiefer Wald','Steinbruch','Erztal','Tagebau','Riesenland','Grauhausen'],REIHE=[0,1,2,4,5,6],NACH=['auf die Wiese','ins Sumpftal','in die Wüste','','auf den Schneepass','in den tiefen Wald','in den Steinbruch'];
const naechsteWelt=m=>REIHE[REIHE.indexOf(m)+1];
const HART=[1,1,1.3,1,1,1.1,1.1,1.1,1,1,1];     // wie schnell man versinkt
/* Wasserstand beim Start der Welt. Danach fliesst das Wasser, wlAt ist der Stand jetzt (-99: trocken) */
const wl0At=(x,z)=>wl[clamp(Math.round((z-Z0)/C),0,N-1)*N+clamp(Math.round((x+H)/C),0,N-1)];
/* Fahrbahnen in der Luft (Brücken): dk Höhe je Feld, -99 heißt keine. Darunter bleiben Boden und Wasser, wie sie sind */
const dk=F32().fill(-99);let dkN=0;const deckY=(x,z)=>{const i=Math.round((x+H)/C),j=Math.round((z-Z0)/C);return i<0||j<0||i>=N||j>=N?-99:dk[j*N+i]};
const wlAt=(x,z)=>{const i=Math.round((x+H)/C),j=Math.round((z-Z0)/C),k=j*N+i;if(dkN&&dk[k]>-50)return -99;return i<0||j<0||i>=N||j>=N||wd[k]<.02?-99:h[k]+wd[k]};
const PEGEL=[-1.1,-1.05,-99,-99,-99,-.75,-.9,-1.9,-99,-1.1,-.9],pegel=k=>wl[k]; // PEGEL: Flüsse laufen am Kartenrand auf diese Höhe nach
let wdDa=false; // Wasserstand kam aus dem Spielstand
function wasserStart(){wdDa=false;for(let k=0;k<NN;k++)wd[k]=Math.max(0,wl[k]-h[k])}
/* Geländestand `gel`: wird gespeichert, damit spätere Änderungen an den Formeln alte Löcher nicht verschieben. Bisher gibt es nur 1 */
let gel=1;
function genesis(){gel=1;weltDaten(map);
  for(const a of [loose,tint,gr,mu,sa,comp,bio,road,fix,mob,pfad])a.fill(0);mb.fill(999);grT.fill(-99);if(dkN){dk.fill(-99);dkN=0}
  if(map===9)genesisRiese();else if(map===GROSSW)genesisGross();else genesisWelt(WD[map]);kiesLegen()}
