/** Samouczek z kreatora, wybór broni i druga reakcja, na komputerze i telefonie: node podglad/nowosci.mjs [katalog zrzutów] */
import {createRequire} from 'node:module';import fs from 'node:fs';import assert from 'node:assert/strict';import {start} from './serwer.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const kat=process.argv[2]??new URL('../../docs/ui/nowosci/',import.meta.url).pathname;fs.mkdirSync(kat,{recursive:true});
const s=await start(0),port=s.address().port,b=await chromium.launch();let zle=0;
const sceny={
  async splot(st,klik,zrzut){
    const okno=st.locator('.gahla-okno',{hasText:'Czar lub cud'}),podglad=okno.locator('[data-weave-preview]'),polacz=okno.getByRole('button',{name:'Połącz'});await okno.waitFor();
    await okno.locator('[name=spellId]').selectOption({label:'Kula żaru (nie pasuje)'});await podglad.getByText('Zasięg czaru to Dotyk').waitFor();assert.ok(await polacz.isDisabled());
    await okno.locator('[name=spellId]').selectOption({label:'Płonące ostrze (+3 OP)'});await podglad.getByText('cel otrzymuje cios i czar').waitFor();await zrzut(st);await polacz.scrollIntoViewIfNeeded();await klik(polacz);
    await st.waitForFunction(async()=>(await daj('runiarz')).items.some(i=>i.name==='Mocne cięcie + Płonące ostrze'&&i.system.prepared));
  },
  async splotczat(st,klik,zrzut){
    const karta=st.locator('.gahla-attack-card'),b=karta.getByRole('button',{name:'Rozlicz czar'});assert.match(await karta.textContent(),/Próg UM/);await b.scrollIntoViewIfNeeded();await zrzut(st);await klik(b);
    await klik(st.locator('.gahla-okno',{hasText:'Jakość czaru'}).getByRole('button',{name:'Wydaj punkty'}));await st.locator('.gahla-chat',{hasText:'opłacony w ataku'}).waitFor();
  },
  async kreator(st,klik,zrzut){
    const link=st.getByRole('link',{name:'Samouczek'});await zrzut(st);
    // Strona samouczka jest poza systemem, więc podgląd podstawia plik z repozytorium.
    await st.context().route('https://gahlaspeedtracker.neocities.org/**',r=>r.fulfill({path:new URL('../../gahla-resurrected/samouczek/gahla-samouczek.html',import.meta.url).pathname,contentType:'text/html'}));
    const [nowa]=await Promise.all([st.context().waitForEvent('page'),klik(link)]);await nowa.waitForLoadState();assert.match(nowa.url(),/^https:\/\/gahlaspeedtracker\.neocities\.org\/samouczek$/);
    assert.equal(await nowa.title(),'Gahla Resurrected: samouczek');assert.ok(await nowa.locator('h1').first().isVisible());
  },
  async wybor(st,klik,zrzut){
    const wiersz=st.locator('.gahla-choice-row',{hasText:'Mistrz Broni'}),prog=()=>st.evaluate(async()=>{const a=await daj('szermierz');const{modified}=await import('/systems/gahla-resurrected/module/effects-engine.mjs');return modified(a,0,'hit',{weaponKind:a.mainWeapon.system.profileId});});
    await wiersz.getByText('Wymagany wybór').waitFor();const przed=await prog();await wiersz.scrollIntoViewIfNeeded();await zrzut(st);await klik(wiersz.getByRole('button',{name:'Wybierz'}));
    const okno=st.locator('.gahla-okno',{hasText:'+10 do trafienia tą bronią'});assert.equal(await okno.locator('select').inputValue(),'longSword','podpowiedź to broń główna');await zrzut(st,'-okno');
    await klik(okno.getByRole('button',{name:'Wybierz rodzaj broni'}));await wiersz.getByText('Długi Miecz').waitFor();assert.equal(await prog(),przed+10);assert.equal(await wiersz.getByText('Wymagany wybór').count(),0);
  },
  async dwiebronie(st,klik,zrzut){
    const pole=st.locator('[data-offhand]'),opis=st.locator('[data-offhand-note]');await pole.waitFor();await st.selectOption('[name=offhandId]',{label:'Sztylet'});
    assert.match(await opis.textContent(),/Sztylet: \+2k10, \+2 OP, −20 trafienia/);await opis.scrollIntoViewIfNeeded();await zrzut(st);
    // Wybór innej broni głównej nie może zostawić jej samej jako drugiej.
    await st.selectOption('[name=weaponId]',{label:await st.locator('[name=weaponId] option',{hasText:'Sztylet'}).textContent()});assert.equal(await st.locator('[name=offhandId]').inputValue(),'');assert.equal(await st.locator('[name=offhandId] option',{hasText:'Długi Miecz'}).count(),1);
  },
  async walka(st,klik,zrzut){
    const panel=st.locator('.gahla-walka'),sz=()=>panel.locator('dd').first().textContent();await panel.waitFor();await zrzut(st);
    assert.equal(await st.locator('[data-action=openTracker]').count(),0,'gracz nie ma przycisku licznika');assert.equal((await sz()).trim(),'14');
    await panel.locator('[data-walka-koszt]').fill('3');await klik(panel.getByRole('button',{name:/^Inna akcja/}));await st.waitForFunction(()=>document.querySelector('.gahla-walka dd').textContent.trim()==='11');
    await klik(panel.getByRole('button',{name:/^Cofnij/}));await st.waitForFunction(()=>document.querySelector('.gahla-walka dd').textContent.trim()==='14');
    // Zmiana z zewnątrz (MG, licznik) od razu widoczna na karcie, a wpisany koszt zostaje.
    await panel.locator('[data-walka-koszt]').fill('5');await st.evaluate(async()=>{await(await daj('zolnierz')).update({'system.combat.currentSegments':20});});await panel.getByText('Czekasz na swoją kolej').waitFor();assert.equal(await panel.locator('[data-walka-koszt]').inputValue(),'5');
    await st.evaluate(async()=>{await(await daj('zolnierz')).update({'system.combat.currentSegments':0});});await panel.getByText('Twoja kolej').waitFor();await klik(panel.getByRole('button',{name:/^PAS/}));await panel.getByText('PAS do końca rundy').waitFor();
  },
  async licznik(st,klik,zrzut){
    // Ten sam stan w obie strony: rozliczenie w liczniku MG widać na karcie, a rozliczenie na karcie w liczniku.
    const lic=st.locator('.gahla-tracker'),karta=lic.locator('article',{hasText:'Jarda'});await karta.waitFor();await karta.locator('input[id^=gahla-cost]').fill('4');await karta.locator('[data-action=act]').evaluate(e=>e.click());
    await st.waitForFunction(()=>document.querySelector('.gahla-walka dd').textContent.trim()==='10');await st.evaluate(async()=>{await(await daj('szermierz')).trackerReaction(2,'');});
    await st.waitForFunction(()=>[...document.querySelectorAll('.gahla-tracker article')].some(a=>/Jarda/.test(a.textContent)&&a.querySelector('.gahla-tracker-sz-ring strong').textContent.trim()==='8'));await st.waitForFunction(()=>document.querySelector('.gahla-walka dd').textContent.trim()==='8');
  },
  async zakladka(st,klik,zrzut){
    const pasek=st.locator('#combat [data-gahla-turn]'),pas=pasek.getByRole('button',{name:/^PAS/});await pasek.getByText('Twoja kolej').waitFor();
    assert.equal(await st.locator('#combat [data-gahla-open-tracker]').count(),0,'gracz nie ma przycisku licznika MG');assert.ok(await pasek.getByRole('button',{name:/^Skok na żyrandol/}).isEnabled());await zrzut(st);
    await klik(pas);await pasek.getByText('PAS do końca rundy').waitFor();assert.ok(await pas.isDisabled());assert.equal(await st.evaluate(async()=>(await daj('szermierz')).system.combat.passedThisRound),true);
    // Ponowne wyświetlenie zakładki nie dokłada drugiego paska.
    await st.evaluate(()=>foundry.applications.instances.get('combat').render());assert.equal(await pasek.count(),1);
  },
  async zakladkamg(st,klik,zrzut){
    await st.locator('#combat [data-gahla-open-tracker]').waitFor();assert.equal(await st.locator('#combat [data-gahla-turn]').count(),0,'MG ma swój licznik, nie pasek gracza');
  },
  async refleks(st,klik,zrzut){
    const p=st.getByRole('button',{name:'Parowanie (Szybki Refleks)'});await p.scrollIntoViewIfNeeded();assert.ok(await p.isEnabled());await zrzut(st);
    const karta=st.locator('article',{has:p});await karta.locator('input[id^=gahla-cost]').fill('3');await klik(p);await p.waitFor({state:'detached'});
    assert.deepEqual(await st.evaluate(async()=>{const c=(await daj('szermierz')).system.combat;return[c.reservedSZ,c.reactionLeft,c.reactionKind];}),[5,0,'both']);
  }
};
const adres={splot:'okno=splot',splotczat:'okno=splotczat&sam',kreator:'okno=kreator',wybor:'okno=karta&postac=szermierz&tab=character',refleks:'okno=refleks',dwiebronie:'okno=dwiebronie',walka:'okno=walkakarta&gracz=1',licznik:'okno=walkakarta&licznik=1',zakladka:'okno=zakladka&gracz=1',zakladkamg:'okno=zakladka'};
await Promise.all([['komputer',{viewport:{width:1366,height:900},deviceScaleFactor:2}],['telefon',{viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true}]].flatMap(([urz,o])=>Object.entries(sceny).map(async([n,f])=>{
  const st=await(await b.newContext(o)).newPage(),bledy=[];st.on('pageerror',e=>bledy.push(e.message));st.setDefaultTimeout(8000);
  try{
    await st.goto(`http://localhost:${port}/?${adres[n]}`);await st.waitForSelector('body[data-gotowe]',{timeout:25000});
    await f(st,x=>o.hasTouch?x.tap():x.click(),async(p,d='')=>{await p.screenshot({path:`${kat}/${n}${d}-${urz}.jpg`,quality:85,type:'jpeg'});});assert.deepEqual(bledy,[]);console.log('✓',n,urz);
  }catch(e){zle++;console.log('✗',n,urz,e.message.slice(0,600),bledy.join('; '));}
})));
await b.close();s.close();process.exitCode=zle?1:0;
