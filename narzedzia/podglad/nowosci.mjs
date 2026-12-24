/** Samouczek z kreatora, wybór broni i druga reakcja, na komputerze i telefonie: node podglad/nowosci.mjs [katalog zrzutów] */
import {createRequire} from 'node:module';import fs from 'node:fs';import assert from 'node:assert/strict';import {start} from './serwer.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const kat=process.argv[2]??new URL('../../docs/ui/nowosci/',import.meta.url).pathname;fs.mkdirSync(kat,{recursive:true});
const s=await start(0),port=s.address().port,b=await chromium.launch();let zle=0;
const sceny={
  async kreator(st,klik,zrzut){
    const link=st.getByRole('link',{name:'Samouczek dla nowego gracza'});await zrzut(st);
    const [nowa]=await Promise.all([st.context().waitForEvent('page'),klik(link)]);await nowa.waitForLoadState();assert.match(nowa.url(),/\/systems\/gahla-resurrected\/samouczek\/gahla-samouczek\.html$/);
    assert.equal(await nowa.title(),'Gahla Resurrected: samouczek');assert.ok(await nowa.locator('h1').first().isVisible());
  },
  async wybor(st,klik,zrzut){
    const wiersz=st.locator('.gahla-choice-row',{hasText:'Mistrz Broni'}),prog=()=>st.evaluate(async()=>{const a=await daj('szermierz');const{modified}=await import('/systems/gahla-resurrected/module/effects-engine.mjs');return modified(a,0,'hit',{weaponKind:a.mainWeapon.system.profileId});});
    await wiersz.getByText('Wymagany wybór').waitFor();const przed=await prog();await wiersz.scrollIntoViewIfNeeded();await zrzut(st);await klik(wiersz.getByRole('button',{name:'Wybierz'}));
    const okno=st.locator('.gahla-okno',{hasText:'+10 do trafienia tą bronią'});assert.equal(await okno.locator('select').inputValue(),'longSword','podpowiedź to broń główna');await zrzut(st,'-okno');
    await klik(okno.getByRole('button',{name:'Zatwierdź'}));await wiersz.getByText('Długi Miecz').waitFor();assert.equal(await prog(),przed+10);assert.equal(await wiersz.getByText('Wymagany wybór').count(),0);
  },
  async refleks(st,klik,zrzut){
    const p=st.getByRole('button',{name:'Parowanie (Szybki Refleks)'});await p.scrollIntoViewIfNeeded();assert.ok(await p.isEnabled());await zrzut(st);
    const karta=st.locator('article',{has:p});await karta.locator('input[id^=gahla-cost]').fill('3');await klik(p);await p.waitFor({state:'detached'});
    assert.deepEqual(await st.evaluate(async()=>{const c=(await daj('szermierz')).system.combat;return[c.reservedSZ,c.reactionLeft,c.reactionKind];}),[5,0,'both']);
  }
};
const adres={kreator:'okno=kreator',wybor:'okno=karta&postac=szermierz&tab=character',refleks:'okno=refleks'};
await Promise.all([['komputer',{viewport:{width:1366,height:900},deviceScaleFactor:2}],['telefon',{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true}]].flatMap(([urz,o])=>Object.entries(sceny).map(async([n,f])=>{
  const st=await(await b.newContext(o)).newPage(),bledy=[];st.on('pageerror',e=>bledy.push(e.message));st.setDefaultTimeout(8000);
  try{
    await st.goto(`http://localhost:${port}/?${adres[n]}`);await st.waitForSelector('body[data-gotowe]',{timeout:25000});
    await f(st,x=>o.hasTouch?x.tap():x.click(),async(p,d='')=>{await p.screenshot({path:`${kat}/${n}${d}-${urz}.jpg`,quality:85,type:'jpeg'});});assert.deepEqual(bledy,[]);console.log('✓',n,urz);
  }catch(e){zle++;console.log('✗',n,urz,e.message.slice(0,600),bledy.join('; '));}
})));
await b.close();s.close();process.exitCode=zle?1:0;
