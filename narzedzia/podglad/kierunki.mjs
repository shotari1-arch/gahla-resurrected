/** Zrzuty porównawcze motywów: node podglad/kierunki.mjs [katalog=../docs/ui/kierunki] [motyw…]. Karta, kreator, panel walki, licznik MG i okno ataku. */
import {createRequire} from 'node:module';import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {start} from './serwer.mjs';
import {MOTYWY} from '../../gahla-resurrected/module/motywy.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [,,kat=fileURLToPath(new URL('../../docs/ui/kierunki',import.meta.url)),...wybrane]=process.argv,motywy=wybrane.length?wybrane:Object.keys(MOTYWY).filter(m=>m!=='piora');
const okna=[['karta','okno=karta&tab=character'],['kreator','okno=kreator'],['walka','okno=walkakarta&gracz=1'],['licznik','okno=licznik'],['atak','okno=atak']];
const s=await start(0),b=await chromium.launch(),k=await b.newContext({viewport:{width:1280,height:980},deviceScaleFactor:2});await k.route(u=>u.hostname!=='localhost',r=>r.abort());
const kolej=motywy.flatMap(m=>okna.map(([n,p])=>[m,n,p]));let zle=0;
await Promise.all(Array.from({length:3},async()=>{for(let x;x=kolej.shift();){const[m,n,p]=x,st=await k.newPage();fs.mkdirSync(`${kat}/${m}`,{recursive:true});
  await st.goto(`http://localhost:${s.address().port}/?${p}&motyw=${m}`);await st.waitForSelector('body[data-gotowe]',{timeout:30000});await st.waitForTimeout(300);
  const o=await st.locator('.application').last().boundingBox(),z=14,x0=Math.max(0,o.x-z),y0=Math.max(0,o.y-z);
  await st.screenshot({path:`${kat}/${m}/${n}.jpg`,type:'jpeg',quality:82,clip:{x:x0,y:y0,width:Math.min(1280,o.x+o.width+z)-x0,height:Math.min(980,o.y+o.height+z)-y0}}).catch(e=>{zle++;console.log('✗',m,n,e.message);});await st.close();}}));
await b.close();s.close();console.log(`${motywy.length} motywów × ${okna.length} okien, z błędami: ${zle}`);
