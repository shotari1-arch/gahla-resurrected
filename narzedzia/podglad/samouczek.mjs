#!/usr/bin/env node
/**
 * Przeklikuje samouczek w przeglądarce na komputerze i telefonie, sprawdza układ i robi zrzuty.
 * Wymaga Playwrighta. Zrzuty trafiają do docs/samouczek/zrzuty/.
 */
import{createRequire}from'node:module';import{mkdirSync}from'node:fs';import{fileURLToPath}from'node:url';
const{chromium}=createRequire(import.meta.url)('playwright');
const plik=new URL('../../gahla-resurrected/samouczek/gahla-samouczek.html',import.meta.url).href,cel=fileURLToPath(new URL('../../docs/samouczek/zrzuty/',import.meta.url));mkdirSync(cel,{recursive:true});
const ROZDZIALY=['poczatek','test','ulatwienie','segmenty','cios','postac','rozwoj','sciaga'];
const bledy=[];let klikniecia=0;const zle=(gdzie,t)=>bledy.push(`${gdzie}: ${t}`);
const b=await chromium.launch();
async function przebieg(nazwa,opcje){
  const ctx=await b.newContext(opcje),p=await ctx.newPage();p.setDefaultTimeout(5000);
  p.on('pageerror',e=>zle(nazwa,e.message));p.on('console',m=>{if(m.type()==='error')zle(nazwa,m.text());});p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))zle(nazwa,'żądanie do sieci: '+r.url());});
  // Stałe ziarno, żeby zrzuty wychodziły takie same.
  await p.addInitScript(()=>{let s=20261224;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};});
  const klik=async s=>{await p.locator(s).first().click();klikniecia++;},ile=s=>p.locator(s).count(),tekst=s=>p.locator(s).first().innerText();
  const idz=async r=>{await p.evaluate(x=>{location.hash=x;},r);await p.waitForSelector(`#r-${r}:not([hidden])`);};
  const uklad=async r=>{const w=await p.evaluate(()=>{
    const el=[...document.querySelectorAll('.rozdzial:not([hidden]) *,.szyna *,.dalej *')].filter(e=>e.checkVisibility({visibilityProperty:true}));
    return{wystaje:document.documentElement.scrollWidth-innerWidth,male:el.filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<13).map(e=>e.className||e.tagName),
      cele:el.filter(e=>e.matches('button,.lisc,.ostrze-przycisk,.spis a,input')&&e.offsetHeight<44&&!e.closest('.znak')).map(e=>(e.id||e.className)+' '+e.offsetHeight),
      uciete:el.filter(e=>e.matches('button,.pioro,td,th,.trojka div,.miejsca div')&&e.scrollWidth>e.clientWidth+1).map(e=>(e.className||e.tagName)+' '+e.textContent.slice(0,30)),
      dziwne:/undefined|NaN|\[object|null/.test(document.querySelector('.rozdzial:not([hidden])').innerText)};});
    if(w.wystaje>0)zle(`${nazwa} ${r}`,`strona wystaje o ${w.wystaje}px`);for(const k of['male','cele','uciete'])if(w[k].length)zle(`${nazwa} ${r}`,`${k}: ${[...new Set(w[k])].slice(0,4).join('; ')}`);if(w.dziwne)zle(`${nazwa} ${r}`,'pusta wartość w tekście');};
  const zrzut=async(r,sel)=>{await p.mouse.move(0,0);await p.waitForTimeout(650);await uklad(r);
    if(sel)await p.locator(sel).evaluate((e,n)=>{scrollTo(0,e.getBoundingClientRect().top+scrollY-n);},opcje.isMobile?74:24);else await p.evaluate(()=>scrollTo(0,0));
    await p.waitForTimeout(80);await p.screenshot({path:`${cel}${nazwa}-${r}.jpg`,type:"jpeg",quality:80});};

  await p.goto(plik);await zrzut('poczatek');
  await klik('.okladka .ostrze-przycisk');await p.waitForSelector('#r-test:not([hidden])');
  // test k100
  for(let i=0;i<7;i++){await p.locator('#test-cechy button').nth(i).click();await p.locator('#test-mod button').nth(i%5).click();await klik('#test-rzut');klikniecia+=2;if(!/\d+\. (Sukces|Porażka|Krytyczn)/.test(await tekst('#test-wynik')))zle(nazwa,'brak wyniku testu');}
  await p.locator('#test-cechy button').first().click();await klik('[data-mod="0"]');await klik('#test-rzut');await zrzut('test','#stol-test');
  // Ułatwienie: znane przykłady
  await idz('ulatwienie');const wynik=async(n,wzor)=>{await klik(`#ul-pokaz [data-n="${n}"]`);const t=await tekst('#ul-wynik');if(!wzor.test(t))zle(nazwa,`rzut ${n}: ${t}`);};
  await wynik(74,/Obowiązuje 47\. Sukces/);await wynik(10,/Obowiązuje 1\. Krytyczny sukces/);await wynik(55,/dublet/);await wynik(100,/Obowiązuje 100\. Krytyczna porażka/);
  await klik('#ile-ut [data-o="1"]');await wynik(74,/Obowiązuje 74\. Porażka/);await klik('#ile-ul [data-o="-1"]');await wynik(81,/Obowiązuje 81/);
  for(let i=0;i<20;i++){await klik('#ul-rzut');if(/dublet/.test(await tekst('#ul-wynik')))zle(nazwa,'dublet mimo przerzutu');}
  await klik('#ile-ut [data-o="-1"]');await klik('#ile-ul [data-o="1"]');await wynik(74,/47/);await zrzut('ulatwienie','#stol-ulatwienie');
  // walka: kilka pełnych starć, także z celowym wyborem Przeniesienia i Akcji Długiej
  const ciosy=new Set(),decyzja=async a=>{
    const obiecane=a==='atak'?(await tekst('[data-a="atak"]')).match(/szansa trafienia: (\d+)%/)?.[1]:null;await klik(`#w-decyzja [data-a="${a}"]`);if(!obiecane)return;
    const wpis=(await p.locator('#w-kronika li').allInnerTexts()).find(t=>/Bram Kruk (trafia|chybia)/.test(t));ciosy.add(obiecane);
    if(wpis?.match(/cel (\d+)/)?.[1]!==obiecane)zle(nazwa,`przycisk obiecał ${obiecane}%, a wpis mówi: ${wpis}`);};
  await idz('segmenty');const plan=['przenies','dluga','unik2','parowanie','pas'];let konce=0,widziane=new Set(),zdjecie=false;
  for(let i=0;i<220;i++){
    if(!await ile('#w-decyzja .akcja')){konce++;await klik('#w-nowa');continue;}
    const mozliwe=await p.locator('#w-decyzja .akcja:not(:disabled)').evaluateAll(l=>l.map(e=>e.dataset.a)),brakuje=plan.find(a=>mozliwe.includes(a)&&!widziane.has(a));
    if(!zdjecie&&mozliwe.includes('unik1')&&konce>0){await zrzut('segmenty','#stol-walka');zdjecie=true;}
    const a=brakuje??mozliwe[(i*7)%mozliwe.length];widziane.add(a);
    await decyzja(a);
  }
  // Przeniesienie pozwala uderzyć drugi raz, gdy Zbojowi zostały segmenty na Unik.
  for(let proba=0;proba<12&&ciosy.size<2;proba++){await klik('#w-nowa');for(const a of['atak','nic','przenies','atak','nic','atak']){if(!await ile(`#w-decyzja [data-a="${a}"]:not(:disabled)`))break;await decyzja(a);}}
  if(ciosy.size<2)zle(nazwa,'nie sprawdzono ciosu przeciw Unikowi');
  if(!konce)zle(nazwa,'żadna walka się nie skończyła');for(const a of plan)if(!widziane.has(a))zle(nazwa,'nie pojawiło się: '+a);await uklad('segmenty');
  // cios
  await idz('cios');for(let i=0;i<15;i++)await klik('#c-rzut');for(let i=0;i<30&&await ile('#c-przebieg li')<5;i++)await klik('#c-rzut');await zrzut('cios','#stol-cios');
  for(const[z,o]of[[4,60],[16,0],[9,17]]){await p.locator('#r-zyw').fill(String(z));await p.locator('#r-obr').fill(String(o));const nachodza=await p.locator('.tor em span').evaluateAll(l=>{const r=l.map(e=>e.getBoundingClientRect());return r.some((x,i)=>i&&x.left<r[i-1].right);});if(nachodza)zle(nazwa,`podpisy progów nachodzą na siebie przy ŻYW ${z}`);}if(!/1 Rana/.test(await tekst('#r-wynik')))zle(nazwa,'zły próg');await zrzut('rany','#stol-rany');
  // tworzenie: każda rasa, na zmianę oba warianty talentów
  await idz('postac');const rasy=await p.locator('[data-rasa]').evaluateAll(l=>l.map(e=>e.dataset.rasa));
  for(const[i,r]of[...rasy.filter(x=>x!=='human'),'human'].entries()){
    const ostatnia=r==='human',dalej=()=>klik('#k-dalej'),los=async s=>{const n=await ile(s);await p.locator(s).nth(i%n).click();klikniecia++;};
    if(!await p.locator('#k-dalej').isDisabled())zle(nazwa,'można iść dalej bez rasy');
    await klik(`[data-plec="${i%2?'K':'M'}"]`);await klik(`[data-rasa="${r}"]`);await uklad('postac 1');await dalej();
    if(ostatnia)await klik('[data-arch="wojownik"]');else await los('[data-arch]');await uklad('postac 2');await dalej();if(ostatnia)await klik('[data-sciezka="Błędny Rycerz"]');else await los('[data-sciezka]');await uklad('postac 3');await dalej();
    await klik('[data-rzuc="zyw"]');await klik('#k-rzuty');if(!await p.locator('#k-rzuty').isDisabled())zle(nazwa,'można rzucać drugi raz');if(ostatnia)await zrzut('postac-cechy','#stol-postac');else await uklad('postac 4');await dalej();
    await los('[data-rasowy]');if(i%2){await klik('[data-tryb="ogolne"]');await p.locator('[data-ogolny]').nth(i).click();await p.locator('[data-ogolny]').nth(i+3).click();}else{await klik('[data-tryb="arch"]');await los('[data-archetypowy]');}
    if(ostatnia)await zrzut('postac-talenty','#stol-postac');else await uklad('postac 5');await dalej();
    if(await ile('[data-bron]')){if(ostatnia)await klik('[data-bron="Długi Miecz"]');else await los('[data-bron]');await los('[data-zbroja]');}await uklad('postac 6');await dalej();
    await p.locator('#k-imie').fill(ostatnia?'Mira z Brodu':'<b>Próba</b> & spółka');await p.locator('#k-dosw').fill('trzy zimy na szlaku');await dalej();
    if(!await ile('.gotowa'))zle(nazwa,'brak gotowej karty: '+r);if(!ostatnia&&!(await tekst('.gotowa h2')).includes('<b>Próba</b>'))zle(nazwa,'imię nie jest traktowane jak tekst');
    if(ostatnia)await zrzut('postac-karta','#stol-postac');else{await uklad('postac 8');await klik('#k-dalej');}
  }
  // rozwój: własna postać, pakiet, limit Tieru, poziomy
  await klik('.gotowa .ostrze-przycisk');await p.waitForSelector('#r-rozwoj:not([hidden])');if(!(await tekst('#x-kto')).includes('Mira z Brodu'))zle(nazwa,'rozwój nie prowadzi własnej postaci');
  for(const c of['sf','zr','per'])await klik(`[data-c="${c}"]`);await klik('[data-x="pakiet"]');if(!await p.locator('[data-c="sf"]').isDisabled())zle(nazwa,'limit Tieru 1 nie działa');
  await klik('[data-x="sesja"]');await klik('[data-x="sesja"]');await klik('[data-x="poziom"]');await klik('[data-x="poziom"]');for(const c of['sf','og'])await klik(`[data-c="${c}"]`);await zrzut('rozwoj','#stol-rozwoj');
  for(let i=0;i<8;i++){await klik('[data-x="sesja"]');await klik('[data-x="poziom"]');}if(!await p.locator('[data-x="poziom"]').isDisabled())zle(nazwa,'Poziom ponad 11');
  for(let i=0;i<12;i++){const t=p.locator('[data-x="talent"]:not(:disabled)');if(!await t.count())break;await t.first().click();klikniecia++;}await uklad('rozwoj po');
  // pytania: najpierw źle, potem dobrze
  for(const r of ROZDZIALY.slice(1,-1)){await idz(r);for(let q=0;q<await ile(`#r-${r} fieldset`);q++){const f=p.locator(`#r-${r} fieldset`).nth(q),n=await f.locator('button').count();let ok=0;for(let j=0;j<n;j++){await f.locator('button').nth(j).click();klikniecia++;if((await f.locator('.dlaczego').innerText()).startsWith('Dobrze.'))ok++;}if(ok!==1)zle(`${nazwa} ${r}`,`pytanie ${q+1} ma ${ok} dobrych odpowiedzi`);}await uklad(r+' pytania');}
  await p.reload();await idz('sciaga');if(!/6 z 6/.test(await p.locator('#postep').textContent()))zle(nazwa,'postęp nie przetrwał odświeżenia');await zrzut('sciaga');
  if(await p.locator('#spis-przycisk').isVisible()){await klik('#spis-przycisk');await p.waitForTimeout(100);await p.screenshot({path:`${cel}${nazwa}-spis.jpg`,type:"jpeg",quality:80});await klik('#spis a[data-id="poczatek"]');if(await p.locator('#spis').isVisible())zle(nazwa,'spis został otwarty');}
  await idz('sciaga');await klik('#s-od-nowa');await p.waitForSelector('#r-poczatek:not([hidden])');if(!/0 z 6/.test(await p.locator('#postep').textContent()))zle(nazwa,'postęp się nie wyczyścił');
  await ctx.close();
}
await Promise.all([przebieg('komputer',{viewport:{width:1366,height:900},deviceScaleFactor:2}),przebieg('telefon',{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})]);
await b.close();
console.log(`Kliknięcia: ${klikniecia}, błędy: ${bledy.length}`);for(const x of new Set(bledy))console.log(' - '+x);process.exit(bledy.length?1:0);
