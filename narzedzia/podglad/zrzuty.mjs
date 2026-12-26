/** Zrzuty okien: node podglad/zrzuty.mjs <katalog> [filtr] [szerokość=1240] [wysokość=940] [&dodatkowe=parametry] */
import {createRequire} from 'node:module';import fs from 'node:fs';import {start} from './serwer.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [,,kat='zrzuty',filtr='',w=1240,h=940,extra='']=process.argv;fs.mkdirSync(kat,{recursive:true});
const taby=['character','combat','equipment','maneuvers','talents','magic','development','effects139'];
const lista=[...taby.map(t=>['karta-'+t,'okno=karta&tab='+t]),['mag-magic','okno=karta&postac=mag&tab=magic'],['boss-combat','okno=karta&postac=boss&tab=combat'],['boss-edycja','okno=karta&postac=boss&tab=npcEdit'],['zolnierz','okno=karta&postac=zolnierz&tab=combat'],['lucznik','okno=karta&postac=lowca&tab=equipment'],
  ...['przedmiot','atak','czar','licznik','kreator','talenty','zdolnosc','starcia','narzedzia','skrzynka','sesja','wlasne','przedmioty','czat','zamach','refleks','dwiebronie','opcje','obrona','punkty'].map(o=>[o,'okno='+o]),['manewr','okno=zdolnosc&tryb=maneuver'],['walka-gracza','okno=walkakarta&gracz=1'],['wybor-broni','okno=karta&postac=szermierz&tab=character'],['zbroja','okno=przedmiot&typ=armor'],['talent','okno=przedmiot&typ=talent']].filter(([n])=>new RegExp(filtr).test(n));
/** Teksty wychodzące poza swoje pudełko albo okno i napisy poniżej 13 px. */
const uciete=()=>{const w=[],opis=e=>`${e.tagName.toLowerCase()}.${[...e.classList].slice(0,2).join('.')} „${(e.textContent||e.value||'').trim().replace(/\s+/g,' ').slice(0,40)}”`;
  for(const o of document.querySelectorAll('.application')){const wc=o.querySelector('.window-content');if(!wc)continue;const r=wc.getBoundingClientRect();if(wc.scrollWidth>wc.clientWidth+2)w.push('okno przewija się w bok o '+(wc.scrollWidth-wc.clientWidth));
    for(const e of wc.querySelectorAll('*')){if(!e.checkVisibility?.({visibilityProperty:true}))continue;const c=getComputedStyle(e),b=e.getBoundingClientRect();if(!b.width)continue;
      const tekst=[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());if(tekst&&parseFloat(c.fontSize)<13&&e.tagName!=='OPTION')w.push('mały tekst '+c.fontSize+' '+opis(e));
      if(tekst&&(b.right>r.right+2||b.left<r.left-2))w.push('poza oknem '+opis(e));
      if((e.tagName==='BUTTON'&&e.textContent.trim()||c.overflowX!=='visible')&&c.overflowX!=='auto'&&!['INPUT','SELECT'].includes(e.tagName)&&e.scrollWidth>e.clientWidth+2&&e!==wc)w.push('ucięte '+opis(e));}}
  return [...new Set(w)].slice(0,8);};
const s=await start(0),port=s.address().port,b=await chromium.launch();
const kolejka=[...lista];let zle=0;
await Promise.all(Array.from({length:8},async()=>{const k=await b.newContext({viewport:{width:+w,height:+h}});await k.route(u=>u.hostname!=='localhost',r=>r.abort());
  for(let x;x=kolejka.shift();){const[n,p]=x,st=await k.newPage(),bl=[];st.on('pageerror',e=>bl.push(e.message));st.on('console',m=>m.type()==='error'&&!/404|ERR_FAILED/.test(m.text())&&bl.push(m.text().slice(0,600)));
    await st.goto(`http://localhost:${port}/?${p}${extra}`);await st.waitForSelector('body[data-gotowe]',{timeout:20000}).catch(()=>bl.push('nie wystartowało'));await st.waitForTimeout(250);
    bl.push(...await st.evaluate(uciete));await st.screenshot({path:`${kat}/${n}.png`});if(bl.length){zle++;console.log('✗',n,bl.join('\n  '));}await st.close();}}));
await b.close();s.close();console.log(`${lista.length} okien, z błędami: ${zle}`);
