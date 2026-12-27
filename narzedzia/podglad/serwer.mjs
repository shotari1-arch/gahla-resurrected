/** Serwer podglądu: http://localhost:8123 — prawdziwe okna systemu na atrapie Foundry. */
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const repo=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const mapa=[['/systems/gahla-resurrected/','gahla-resurrected/'],['/gahla-resurrected/','gahla-resurrected/'],['/narzedzia/','narzedzia/'],['/hb/','narzedzia/node_modules/handlebars/dist/'],['/fa/','narzedzia/node_modules/@fortawesome/fontawesome-free/']];
const typy={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.ttf':'font/ttf','.hbs':'text/plain'};
const serwer=http.createServer((q,o)=>{
  const s=decodeURIComponent(new URL(q.url,'http://x').pathname);
  const m=mapa.find(([a])=>s.startsWith(a));const p=s==='/'?path.join(repo,'narzedzia/podglad/index.html'):m?path.join(repo,m[1],s.slice(m[0].length)):null;
  if(!p||!p.startsWith(repo+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){o.writeHead(404).end();return;}
  o.writeHead(200,{'content-type':(typy[path.extname(p)]??'application/octet-stream')+(/\.(html|mjs|js|css|json|svg|hbs)$/.test(p)?'; charset=utf-8':''),'cache-control':'no-store'});fs.createReadStream(p).pipe(o);
});
export const start=(port=Number(process.env.PORT)||8123)=>new Promise(r=>serwer.listen(port,()=>r(serwer)));
if(process.argv[1]===fileURLToPath(import.meta.url)){await start();console.log('Podgląd: http://localhost:'+serwer.address().port);}
