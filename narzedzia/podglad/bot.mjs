/** Bot klikający: naciska każdy przycisk każdego okna i zbiera wyjątki.
 *  node podglad/bot.mjs [filtr okien] */
import {createRequire} from 'node:module';import {start} from './serwer.mjs';
/** Odmowy zapisane w zasadach, nie awarie. */
const odmowy=/Starcie jest puste|nie zna Pierwszej Pomocy/;
const {chromium}=createRequire(import.meta.url)('playwright');
const filtr=new RegExp(process.argv[2]??'');
const taby=['character','combat','equipment','maneuvers','talents','magic','development','effects139'];
const lista=[...taby.map(t=>`karta&tab=${t}`),'karta&postac=mag&tab=magic','karta&postac=mag&tab=combat','karta&postac=boss&tab=combat','karta&postac=boss&tab=npcEdit','karta&postac=zolnierz&tab=combat','przedmiot','przedmiot&typ=armor','przedmiot&typ=talent','atak','czar','licznik','kreator','talenty','zdolnosc','zdolnosc&tryb=maneuver','starcia','narzedzia','sesja','wlasne','przedmioty','czat','zamach'].filter(x=>filtr.test(x));
const s=await start(0),port=s.address().port,b=await chromium.launch(),kolejka=[...lista];let klik=0,zle=0;const akcje=new Set();
await Promise.all(Array.from({length:8},async()=>{const k=await b.newContext({viewport:{width:1240,height:940}});await k.route(u=>u.hostname!=='localhost',r=>r.abort());
  for(let o;o=kolejka.shift();){const st=await k.newPage(),bl=[];let co='start';st.on('pageerror',e=>bl.push(`[${co}] ${e.message}`));st.on('console',m=>m.type()==='error'&&!/404|ERR_FAILED|Failed to fetch/.test(m.text())&&bl.push(`[${co}] ${m.text().slice(0,300)}`));
    await st.goto(`http://localhost:${port}/?okno=${o}`);await st.waitForSelector('body[data-gotowe]',{timeout:20000});await st.evaluate(()=>{window.open=()=>null;window.print=()=>{};HTMLAnchorElement.prototype.click=()=>{};});
    const glowne=await st.evaluate(()=>{const a=document.querySelector('.application');if(a)a.dataset.badane='1';return !!a;});
    const wybierz=glowne?'[data-badane] .window-content button':'.gahla-chat button',n=await st.locator(wybierz).count();
    for(let i=0;i<n;i++){
      const op=await st.evaluate(([w,i])=>{let e=document.querySelectorAll(w)[i];if(!e||e.disabled||(!e.checkVisibility()&&!e.closest('details')))return null;const z=e.dataset.action||e.dataset.gahlaTab||e.type||'';if(z==='close')return null;e.click();return z+' „'+e.textContent.trim().replace(/\s+/g,' ').slice(0,30)+'”';},[wybierz,i]);
      if(!op)continue;co=op;klik++;akcje.add(op.split(' ')[0]);await st.waitForTimeout(45);
      await st.evaluate(()=>{for(const d of document.querySelectorAll('.application:not([data-badane])')){const x=d.querySelector('[data-action="close"],.header-control');x?.click();}});await st.waitForTimeout(15);
      if(!await st.locator('[data-badane]').count()&&glowne){await st.reload();await st.waitForSelector('body[data-gotowe]');await st.evaluate(()=>{window.open=()=>null;window.print=()=>{};const a=document.querySelector('.application');if(a)a.dataset.badane='1';});}
    }
    const zostalo=await st.evaluate(()=>(window.F?.bledy??[]).map(e=>String(e?.message??e).slice(0,300)));bl.push(...zostalo);
    for(let i=bl.length;i--;)if(odmowy.test(bl[i]))bl.splice(i,1);if(bl.length){zle++;console.log('✗',o,'\n   '+[...new Set(bl)].slice(0,8).join('\n   '));}await st.close();}}));
await b.close();s.close();console.log(`${lista.length} okien, ${klik} kliknięć, ${akcje.size} różnych akcji, okna z wyjątkami: ${zle}`);process.exitCode=zle?1:0;
