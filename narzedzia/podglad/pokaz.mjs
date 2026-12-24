/** Strona pokazowa motywu „Smoła i ciernie”: node podglad/pokaz.mjs <katalog>. Zapisuje prawdziwe okna systemu jako zwykły HTML. */
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {start} from './serwer.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const kat=process.argv[2];if(!kat)throw new Error('Podaj katalog na stronę.');
const tu=path.dirname(fileURLToPath(import.meta.url)),sys=path.resolve(tu,'../../gahla-resurrected'),fa=path.resolve(tu,'../node_modules/@fortawesome/fontawesome-free');
const WIDOKI=[['Karta','okno=karta'],['Karta maga','okno=karta&postac=mag&tab=magic'],['Czat',''],['Atak','okno=atak'],['Zaklęcie','okno=czar'],['Ustawienia','okno=opcje'],['Licznik walki','okno=licznik'],['Drzewko talentów','okno=talenty'],['Kreator postaci','okno=kreator'],['Kreator zdolności','okno=zdolnosc'],['Przedmiot','okno=przedmiot'],['Starcia','okno=starcia'],['Narzędzia MG','okno=narzedzia'],['Drobiazgi',null]];
/* wartości pól żyją w pamięci strony, a zapis HTML widzi tylko atrybuty */
const zdejmij=()=>{for(const e of document.querySelectorAll('input,textarea,option')){if(e.tagName==='OPTION')e.toggleAttribute('selected',e.selected);else if(e.tagName==='TEXTAREA')e.textContent=e.value;else if(/checkbox|radio/.test(e.type))e.toggleAttribute('checked',e.checked);else e.setAttribute('value',e.value);}
  return [...document.querySelectorAll('.application')].map(a=>{const r=a.getBoundingClientRect();a.style.cssText=`--sz:${Math.round(r.width)}px;--wy:${Math.round(r.height)}px`;a.removeAttribute('open');return a.outerHTML.replace(/<dialog /,'<div ').replace(/<\/dialog>$/,'</div>').replace(/ data-(?:actor|target|weapon|maneuver|attacker|item-id|uuid)="[^"]*"/g,'');}).join('');};
/* Czat: rzuty wykonuje system, wynik kości jest ustawiony, żeby zobaczyć każdy rodzaj wpisu. */
const rzuty=async()=>{const czat=document.querySelector('#czat');czat.hidden=false;F.ustawDialog(t=>t==='input'?{kind:'none'}:t==='confirm'?true:undefined);const los=n=>F.ustawLos(()=>(n-1)/100+.001);
  const a=await daj('wojownik'),b=await daj('boss');czat.replaceChildren();los(71);await a.rollTest('zr',{promptModifier:false});los(3);await a.rollTest('per',{promptModifier:false});los(18);
  const w=await a.rollAttack(b,a.mainWeapon,{promptModifier:false,maneuver:a.items.find(i=>i.type==='maneuver')});let k=0;F.ustawLos(()=>[.62,.95,.31,.77,.12,.58,.84,.43,.7,.26][k++%10]);
  await a.rollDamageAgainst(b,a.mainWeapon,w,{damageDice:w.bonusPoints,skipAuraPrompt:true});await F.spokoj();
  return [...czat.children].map(e=>e.outerHTML.replace(/ data-(?:actor|target|weapon|maneuver|attacker|message-id)="[^"]*"/g,''));};
const s=await start(0),b=await chromium.launch(),widoki={};
const kolejka=WIDOKI.filter(([,adres])=>adres!==null);
await Promise.all([0,1,2,3].map(async()=>{for(let w;w=kolejka.shift();){const[n,adres]=w;const p=await b.newPage({viewport:{width:1240,height:920}});await p.goto(`http://localhost:${s.address().port}/?${adres}&motyw=ciernie`);await p.waitForSelector('body[data-gotowe]',{timeout:20000});widoki[n]=await p.evaluate(adres?zdejmij:rzuty);await p.close();}}));
await b.close();s.close();
const gracz=(kto,tekst)=>`<li class="chat-message message"><header class="message-header"><h4 class="message-sender">${kto}</h4></header><div class="message-content"><p>${tekst}</p></div></li>`;
const c=widoki.Czat;widoki.Czat=`<section class="pasek-czatu" aria-label="Czat"><ol>${gracz('Selka z Popielisk','Sprawdzam, czy ktoś idzie za nami.')}${c[0]}${c[1]}${gracz('Bram Kruk','Teraz! Zachodzę ją od tyłu.')}${c.slice(2).join('')}</ol><label class="pisz"><span>Wiadomość</span><textarea rows="2" placeholder="Napisz do drużyny"></textarea></label></section>`;
widoki.Drobiazgi=`<div class="drobiazgi"><section><h2>Powiadomienia</h2><ol id="notifications"><li class="notification info">Zapisano kartę: Bram Kruk.</li><li class="notification warning">Za mało segmentów na ten manewr.</li><li class="notification error">Nie wybrano celu ataku.</li></ol></section><section><h2>Menu pod prawym przyciskiem</h2><nav id="context-menu"><ol class="context-items"><li class="context-item">Otwórz kartę</li><li class="context-item">Zmień awatar</li><li class="context-item">Powiel</li><li class="context-item">Usuń</li></ol></nav></section><section><h2>Dymek z podpowiedzią</h2><aside id="tooltip" class="active">Bariera pochłania Rany, zanim otrzyma je postać. Nie zwiększa Żywotności ani progów obrażeń.</aside></section></div>`;
/* pliki: układ katalogów jak w paczce, żeby ścieżki w arkuszach działały bez zmian */
const kopia=(z,d)=>{const c=path.join(kat,d);fs.mkdirSync(path.dirname(c),{recursive:true});fs.copyFileSync(z,c);};
const arkusze=['gahla.css','motyw-wspolne.css','motyw-ciernie.css'];for(const a of arkusze){kopia(path.join(sys,'styles',a),'styles/'+a);for(const[,u]of fs.readFileSync(path.join(sys,'styles',a),'utf8').matchAll(/url\(\.\.\/(assets\/[^)]+)\)/g))kopia(path.join(sys,u),u);}
kopia(path.join(sys,'assets/LICENCJE.txt'),'assets/LICENCJE.txt');kopia(path.join(fa,'css/all.min.css'),'fa/css/all.min.css');kopia(path.join(fa,'webfonts/fa-solid-900.woff2'),'fa/webfonts/fa-solid-900.woff2');kopia(path.join(fa,'LICENSE.txt'),'fa/LICENSE.txt');kopia(path.join(tu,'foundry-baza.css'),'foundry-baza.css');kopia(path.join(tu,'pokaz.css'),'pokaz.css');kopia(path.join(tu,'pokaz.js'),'pokaz.js');
fs.writeFileSync(path.join(kat,'widoki.js'),'const WIDOKI='+JSON.stringify(Object.fromEntries(WIDOKI.map(([n])=>[n,widoki[n]])))+';\n');
fs.writeFileSync(path.join(kat,'index.html'),`<!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><title>Gahla: Smoła i ciernie</title>
<meta name="claude:search" content="Motyw Smoła i ciernie dla systemu Gahla Resurrected na prawdziwych oknach: karta postaci, czat z rzutami, okna ataku i zaklęcia, ustawienia, licznik walki, drzewko talentów, kreatory i narzędzia Mistrza Gry.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="fa/css/all.min.css"><link rel="stylesheet" href="foundry-baza.css">${arkusze.filter(a=>a!=='motyw-wspolne.css').map(a=>`<link rel="stylesheet" href="styles/${a}">`).join('')}<link rel="stylesheet" href="pokaz.css">
</head><body class="theme-dark"><svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="druk" x="-2%" y="-6%" width="104%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
<nav id="wybor" aria-label="Okna"></nav><main id="stol"></main><script src="widoki.js"></script><script src="pokaz.js"></script></body></html>
`);
console.log('Gotowe:',Object.keys(widoki).length,'widoków');
