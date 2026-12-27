/** Zamach w kilka celów w przeglądarce, na komputerze i telefonie: node podglad/zamach.mjs [katalog zrzutów] */
import {createRequire} from 'node:module';import fs from 'node:fs';import assert from 'node:assert/strict';import {start} from './serwer.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const kat=process.argv[2]??new URL('../../docs/ui/zamach/',import.meta.url).pathname;fs.mkdirSync(kat,{recursive:true});
const s=await start(0),port=s.address().port,b=await chromium.launch();let zle=0;
const karty=st=>st.evaluate(()=>[...game.messages].filter(m=>m.flags?.['gahla-resurrected']?.attack).map(m=>{const a=m.flags['gahla-resurrected'].attack;return{id:m.id,cel:a.defender,rzut:a.rawRoll,osobny:a.ownRoll,czesc:a.damageShare,punkty:a.bonusPoints};}));
await Promise.all([['komputer',{viewport:{width:1366,height:900},deviceScaleFactor:2}],['telefon',{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true}]].map(async([nazwa,o])=>{
  const st=await(await b.newContext(o)).newPage(),bledy=[];st.on('pageerror',e=>bledy.push(e.message));
  try{
    await st.goto(`http://localhost:${port}/?okno=zamach`);await st.waitForSelector('body[data-gotowe]',{timeout:20000});
    const przed=await karty(st);assert.equal(przed.length,3);assert.deepEqual(przed.map(k=>k.osobny),[false,true,true]);assert.ok(new Set(przed.map(k=>k.rzut)).size>1,'wszystkie cele mają ten sam rzut');
    assert.deepEqual(przed.slice(1).map(k=>[k.czesc,k.punkty]),[[.5,0],[.5,0]]);
    for(const k of przed.slice(1))await st.locator(`[data-message-id="${k.id}"]`,{hasText:'dodatkowy cel z osobnym testem, połowa obrażeń'}).waitFor();
    const szer=await st.evaluate(()=>[...document.querySelectorAll('.gahla-chat *')].filter(e=>!e.matches('.gahla-chat-header')&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline').map(e=>e.className||e.tagName));assert.deepEqual(szer,[]);
    await st.locator(`[data-message-id="${przed[1].id}"]`).scrollIntoViewIfNeeded();await st.locator('#czat').screenshot({path:`${kat}/${nazwa}.jpg`,quality:85,type:'jpeg'});
    const przycisk=st.locator(`[data-message-id="${przed[1].id}"] [data-action="gahla-fate-attack"]`);if(o.hasTouch)await przycisk.tap();else await przycisk.click();
    await st.waitForFunction(()=>[...game.messages].filter(m=>m.flags?.['gahla-resurrected']?.attack).length===4);await st.evaluate(()=>F.spokoj());
    const po=await karty(st);assert.equal(po[3].cel,przed[1].cel);assert.deepEqual([po[3].osobny,po[3].czesc,po[3].punkty],[true,.5,0]);
    const stan=await st.evaluate(async()=>{const a=await daj('miecznik');return{los:a.system.fate.personal,ataki:a.flags['gahla-resurrected'].attacks};});
    assert.equal(stan.los,2);assert.equal(stan.ataki[przed[1].id].replaced,true);assert.ok(!stan.ataki[przed[0].id]?.replaced&&!stan.ataki[przed[2].id]?.replaced);assert.deepEqual(bledy,[]);console.log('✓',nazwa);
  }catch(e){zle++;console.log('✗',nazwa,e.message,bledy.join('; '));}
}));
await b.close();s.close();process.exitCode=zle?1:0;
