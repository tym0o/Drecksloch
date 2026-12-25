/* ---------- Drecksloch-Farming: Aufträge vom Dorf ----------
   Mühle, Bahnhof, Hafen und Markt bestellen etwas und wollen es bis zu einer Frist haben. Den Preis gibt es wie immer beim Abladen, obendrauf kommt die Prämie, wenn alles rechtzeitig da ist.
   FS.dorf = {n: letzte Nummer, l: [[Nummer, Station, Ware, Liter, bis, Prämie, angenommen]]}, bis zählt in Tagen. Geliefertes steht in FS.lief[Nummer], das gleicht netz.js ab.
   Verwaltet wird alles beim Gastgeber (dorfTakt), Gäste bekommen die Liste mit infoPost und nehmen über netzTu('dorf') an */
const DORFZEIT=()=>FS.tag+FS.zeit,DORFMAX=3,DWER={bio:['Biogas-Benno','Die Bakterien haben Hunger'],muehle:['Müller Mahlzeit','Die Bäcker stehen Schlange'],bahn:['Güterbahnhof','Der Waggon ist noch halb leer'],hafen:['Hafenmeisterin Hilla','Das Schiff legt bald ab'],markt:['Edelkarl','Am Wochenende ist Hofmarkt'],saege:['Säge-Siggi','Ein Dachstuhl muss fertig werden']};
const dorfOk=o=>Array.isArray(o)&&o.length===7&&[0,3,4,5,6].every(i=>Number.isFinite(o[i]))&&!!DWER[o[1]]&&!!WARE[o[2]],dorfRest=o=>Math.max(0,o[3]-(FS.lief[o[0]]||0)),dorfMin=o=>Math.max(0,Math.ceil((o[4]-DORFZEIT())*20));
if(!Array.isArray(FS.dorf&&FS.dorf.l))FS.dorf={n:0,l:[]};FS.dorf.l=FS.dorf.l.filter(dorfOk);if(!FS.lief||typeof FS.lief!=='object')FS.lief={};
function dorfNeu(){const D=FS.dorf,n=++D.n,l=STAT.filter(s=>s.kauf&&DWER[s.id]),s=l[Math.floor(hash(n,2.3)*l.length)],w=Object.keys(s.kauf),q=w[Math.floor(hash(n,7.9)*w.length)],m=Math.round((1500+hash(n,5.1)*4500)*Math.min(4,.8+FS.land.length/6)/500)*500;
  D.l.push([n,s.id,q,m,DORFZEIT()+1+hash(n,9.7),Math.round((250+m*GRUND[q]*PREISF*.7*(hart()?.8:1))*(1+Math.min(.5,(FS.stat.auftraege||0)*.03))/50)*50,0])}
function dorfTakt(){const D=FS.dorf,z=DORFZEIT(),sag=t=>{toast(t,3.5);netzSag({t:'toast',x:t})};let neu=false;
  for(const o of [...D.l]){if(o[6]&&dorfRest(o)<.5){D.l.splice(D.l.indexOf(o),1);geld(o[5],'Aufträge vom Dorf');FS.stat.auftraege=(FS.stat.auftraege||0)+1;sag(`${DWER[o[1]][0]} ist zufrieden: +${eur(o[5])} Prämie`);beep([520,660,780,1040],.08);neu=true}
    else if(z>o[4]){D.l.splice(D.l.indexOf(o),1);neu=true;if(o[6]){const s=hart()?Math.round(o[5]*.3):0;if(s)geld(-s,'Strafe');sag('Zu spät! '+DWER[o[1]][0]+' hat woanders bestellt'+(s?', macht '+eur(s)+' Strafe':''))}}}
  while(D.l.filter(o=>!o[6]).length<3){dorfNeu();neu=true}
  if(neu){for(const k in FS.lief)if(!D.l.some(o=>o[0]===+k))delete FS.lief[k];hudNeu();if(offen==='menu'&&blatt==='dorf')blattMalen()}}
/* Beim Abladen: zählt für den ersten passenden Auftrag, der noch nicht voll ist */
function dorfLiefer(s,w,m){const o=FS.dorf.l.find(o=>o[6]&&o[1]===s.id&&o[2]===w&&dorfRest(o)>0);if(o)FS.lief[o[0]]=(FS.lief[o[0]]||0)+Math.min(m,dorfRest(o))}
const dorfText=o=>`${zahl(FS.lief[o[0]]||0)} von ${zahl(o[3])} l ${WARE[o[2]]}, noch ${dorfMin(o)} min`,dorfHier=s=>FS.dorf.l.filter(o=>o[6]&&o[1]===s.id).map(o=>'<br>Auftrag: '+dorfText(o)).join('');
const dorfZiel=()=>{const l=FS.dorf.l.filter(o=>o[6]).sort((a,b)=>a[4]-b[4]);return l.length?`<br><b>${ST(l[0][1]).name}:</b> ${dorfText(l[0])}`+(l.length>1?` (und ${l.length-1} mehr)`:''):''};
BLATT.dorf=()=>{const l=FS.dorf.l,an=l.filter(o=>o[6]),k=o=>`${DWER[o[1]][1]}. ${ST(o[1]).name}, Prämie ${eur(o[5])} auf den normalen Preis. `;return zeile('Aufträge vom Dorf',`Bring die Ware rechtzeitig hin, dann gibt es eine Prämie obendrauf. Geschafft: ${FS.stat.auftraege||0}. Stammkunden zahlen besser${hart()?'. Wer zu spät kommt, zahlt Strafe':''}`)+(an.length?'<h3>Läuft</h3>'+an.map(o=>zeile(DWER[o[1]][0]+' wartet auf '+WARE[o[2]],k(o)+dorfText(o),knopf('dorf:'+o[0],'Absagen'))).join(''):'')+
  '<h3>Angebote</h3>'+l.filter(o=>!o[6]).map(o=>zeile(`${DWER[o[1]][0]} braucht ${zahl(o[3])} l ${WARE[o[2]]}`,k(o)+(o[2]in FS.lager&&FS.lager[o[2]]>=o[3]?'<b>Liegt schon in deinem Lager.</b> ':'')+`Du hast ${dorfFrist(o)} Minuten Zeit`,knopf('dorf:'+o[0],'Annehmen',an.length>=DORFMAX?'disabled':''))).join('')+lohnBlatt()};
const dorfFrist=o=>Math.round(24+hash(o[0],3.3)*16);
MTU.dorf=q=>{if(NET.gast)return netzTu('dorf',+q);const o=FS.dorf.l.find(o=>o[0]===+q);if(!o)return;if(o[6])FS.dorf.l.splice(FS.dorf.l.indexOf(o),1);else{if(FS.dorf.l.filter(o=>o[6]).length>=DORFMAX)return toast('Drei Aufträge auf einmal reichen');o[6]=1;o[4]=DORFZEIT()+dorfFrist(o)/20;toast('Abgemacht! Ab damit zu: '+ST(o[1]).name,3);beep([420,560,700],.05)}dorfTakt();hudNeu();save()};
NTU.dorf=(nr,q)=>MTU.dorf(q);
/* Baggerpass (js/pass.js): der Hof sammelt für dasselbe Konto, abgeholt wird im Hauptmenü */
let pHof=null,pHofT=0;function passHof(dt){if((pHofT-=dt)>0)return;pHofT=4;const t=FS.stat,n={id:modus+NET.an,geld:t.verkauft||0,ernte:t.ernte||0,dorf:t.auftraege||0},a=pHof;pHof=n;if(!a||a.id!==n.id||frei())return;const z={};for(const k of ['geld','ernte','dorf'])if(n[k]>a[k])z[k]=Math.min(n[k]-a[k],k==='geld'?24000:k==='ernte'?2400:3);if(Object.keys(z).length)passPlusSanft(z)}
