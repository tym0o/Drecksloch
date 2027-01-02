/* ---------- Drecksloch-Farming: Cloud-Konto ----------
   Angemeldet wird im Hauptmenü (js/netz/konto.js). Wer dort ein Konto hat, dessen Stand sichert auch der Hof alle drei Minuten, samt allen Baustellen im selben Profil.
   KMUSTER und CLOUD stehen hier ein zweites Mal, weil js/netz/konto.js am Menü vom Hauptspiel hängt. Beides immer an beiden Stellen ändern */
const CLOUD={url:'https://qnfpslzvktbvhxxymnza.supabase.co',key:'sb_publishable_t--Fkjex0Vq_pSZ9XF7bdw_TBS9O6tM'},KMUSTER=/^dreckspatz-(s|1(-[a-z]+)?|(frei|hart)-(s|\d+)|mod-(karriere|frei|hart)-[a-f0-9]{16}-(s|\d+)|modus|grafik|figur|hof(-(frei|hart))?|hofmodus|zuletzt|neu|battle|pass|gc|kontotipp|modhub)$/;
const cloudKonto=()=>rd('dreckspatz-cloud');let cloudLauf=false;
const kEigene=()=>Object.keys(localStorage).filter(k=>KMUSTER.test(k)?!profilId:!!profilId&&k.startsWith('dreckspatz@'+profilId+'-')&&KMUSTER.test(k.replace('@'+profilId,'')));
async function cloudHoch(laut){const k=cloudKonto();if(!k||!CLOUD.url||!navigator.onLine||cloudLauf||NET.gast||speichernAus)return;cloudLauf=true;try{save();const daten={};for(const q of kEigene())daten[profilId?q.replace('@'+profilId,''):q]=localStorage.getItem(q);const name=profilId?(JSON.parse(localStorage.getItem('dreckspatz-profile')||'[]').find(p=>p.id===profilId)||{}).name||'Spieler':localStorage.getItem('dreckspatz-profil0')||'Spieler 1';
    const roh=new TextEncoder().encode(JSON.stringify({was:'drecksloch',v:1,name,zeit:Date.now(),daten})),u=new Uint8Array(await new Response(new Blob([roh]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));
    const r=await fetch(CLOUD.url+'/rest/v1/rpc/konto_sichern',{method:'POST',headers:{'content-type':'application/json',apikey:CLOUD.key},body:JSON.stringify({p_name:k.name,p_schluessel:k.schluessel,p_daten:btoa(s),p_kenne:k.zeit||0,p_trotzdem:false})}),j=await r.json().catch(()=>null);
    if(!r.ok||!j||j.fehler)throw Error(j&&(j.fehler||j.code==='P0001'&&j.message)||'Die Cloud antwortet gerade nicht richtig');if(j.neuer){if(laut)toast('In der Cloud liegt ein neuerer Stand. Hol ihn im Hauptmenü unter Konto',4)}else{k.zeit=j.zeit;if(rd('dreckspatz-cloud')?.schluessel===k.schluessel)wr('dreckspatz-cloud',k); /* nur wenn noch angemeldet */if(laut)toast('In der Cloud gesichert')}}
  catch(e){if(laut)toast(e.message==='Failed to fetch'?'Keine Verbindung zur Cloud':e.message,3)}cloudLauf=false;if(laut&&offen==='menu')blattMalen()}
setInterval(()=>{if(playing&&!paused)cloudHoch(false)},180000);
/* Beim Verlassen oder App-Wechsel gleich sichern, wenn seit dem letzten Mal gespielt wurde */
let hofGespielt=false;setInterval(()=>{if(playing)hofGespielt=true},5000);
const hofWegSichern=()=>{if(!hofGespielt)return;hofGespielt=false;try{save()}catch(e){}cloudHoch(false)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)hofWegSichern()});addEventListener('pagehide',hofWegSichern);
