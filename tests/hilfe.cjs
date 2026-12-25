/* Gemeinsames für alle Tests: kleiner Server auf das Projekt, Browser, Seite, Ergebnis melden. Braucht nur Playwright */
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const wurzel=path.join(__dirname,'..'),art={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.md':'text/plain','.webmanifest':'application/manifest+json'};
const GL=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding'];
async function start(){const server=http.createServer((q,a)=>{let f=path.join(wurzel,decodeURIComponent(q.url.split(/[?#]/)[0]));if(f.endsWith(path.sep))f+='index.html';if(!f.startsWith(wurzel)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':art[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(a)});
  await new Promise(r=>server.listen(0,r));const b=await chromium.launch({args:GL});return{url:'http://localhost:'+server.address().port,b,server}}
/* Führt einen Test aus: tu({url,b,pruef}), pruef(Name,stimmt,mehr) meldet ein Ergebnis */
async function test(tu){const o=await start();let kaputt=0,n=0;const pruef=(name,ok,mehr='')=>{n++;if(!ok)kaputt++;console.log((ok?'ok     ':'FEHLER ')+name+(ok||!mehr?'':'\n  '+mehr))};
  try{await tu({...o,pruef})}catch(e){pruef('Ablauf',false,String(e.message).slice(0,400))}await o.b.close();o.server.closeAllConnections?.();o.server.close();process.exit(kaputt||!n?1:0)}
module.exports={start,test};
