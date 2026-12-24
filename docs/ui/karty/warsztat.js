/* Warsztat: karta złożona z sześciu wymiennych części. Kod zestawu to po jednej literze z każdej części. */
const CZESCI={
  papier:['Papier',['Pergamin','Szary','Smolisty','Zakrwawiony']],
  rama:['Rama',['Ciernie','Okucia','Czaszki','Narożniki','Bez ramy']],
  nagl:['Nagłówki',['Pędzel','Czarny pas','Wstęga','Linia']],
  pismo:['Pismo',['Stary druk','Gotyk','Kapitaliki','Odręczne']],
  rany:['Rany',['Kratki','Czaszki','Krople']],
  uklad:['Układ',['Tabela','Profil','Tabliczki']]};
const KLUCZE=Object.keys(CZESCI);
const GOTOWE=[['Smoła i ciernie','CAAABA'],['Kute okucia','ABBABB'],['Nocna straż','CBDCCC'],['Krwawy kontrakt','DDCDAA'],['Grobowa','BCDBBC'],['Cierniowy zwój','AACBCB']];
let zestaw=GOTOWE[0][1],otwarty=false;
const nr=k=>zestaw.charCodeAt(KLUCZE.indexOf(k))-65;
const poprawny=k=>k.length===KLUCZE.length&&KLUCZE.every((c,i)=>CZESCI[c][1][k.charCodeAt(i)-65]);
/* ── części karty ── */
const wartosc=(a,b)=>`<div class="wart"><b>${b}</b><span>${a}</span></div>`;
const obronne=[['Obrona',80],['Szybkość',10],['Biegłość',120],['Aura','13/13'],['Bariera',0]],losy=[['Los',2],['Los grupy',0]];
const blokRan=kl=>blok('Rany',`<p class="ile"><b>${S.rany}</b> z ${P.pula}</p>${rany(nr('rany')===1?ik('czaszka'):nr('rany')===2?ik('kropla'):'')}`,kl);
const cechyTabela=()=>`<table class="cechy poziomo"><thead><tr><td></td>${m(P.cechy,c=>`<th title="${c[1]}">${c[0]}</th>`)}</tr></thead><tbody>
  ${m([['Rasa',2],['Ścieżka',3],['Rozwój',4]],([n,k])=>`<tr><th>${n}</th>${m(P.cechy,c=>`<td>${c[k]}</td>`)}</tr>`)}
  <tr class="razem"><th>Razem</th>${m(P.cechy,c=>`<td><button data-rzut="${c[5]}" data-nazwa="${c[1]}" aria-label="${c[1]} ${c[5]}">${c[5]}</button></td>`)}</tr>
  <tr><th>Z Bonusem</th>${m(P.cechy,c=>`<td>${pol(c[5])}</td>`)}</tr></tbody></table>`;
const cechyProfil=()=>`<table class="cechy pionowo"><thead><tr><th>Cecha</th><th>Start</th><th>Rozwój</th><th>Razem</th></tr></thead><tbody>${m(P.cechy,c=>`<tr><th><b>${c[0]}</b><span>${c[1]}</span></th><td>${c[2]+c[3]}</td><td>${c[4]}</td><td><button data-rzut="${c[5]}" data-nazwa="${c[1]}">${c[5]}</button></td></tr>`)}</tbody></table>`;
const cechyTabliczki=()=>`<div class="tabliczki">${m(P.cechy,c=>`<button data-rzut="${c[5]}" data-nazwa="${c[1]}"><svg aria-hidden="true"><use href="#tabliczka"/></svg><span>${c[1]}</span><abbr>${c[0]}</abbr><b>${c[5]}</b><i>${pol(c[5])}</i></button>`)}</div>`;
const UKLADY=[
  ()=>blok('Cechy',cechyTabela(),'szeroki')+`<div class="stos">${blokRan()}${blok('Odporności',lista(P.odp))}</div>`+blok('Pancerz',pancerz())+blok('Obrona i Los',lista([...obronne,...losy]))
    +blok('Broń',oreze(P.bron),'szeroki')+blok('Talenty',talenty(4),'dwa')+blok('Sakwa',lista(P.sakwa)),
  ()=>blok('Profil główny',cechyProfil(),'lewy')+blok('Pancerz',pancerz(),'srodek')+`<div class="stos">${blok('Profil drugorzędny',lista([...obronne,...losy]))}${blok('Odporności',lista(P.odp))}</div>`
    +blokRan('szeroki')+blok('Broń',oreze(P.bron),'dwa')+blok('Sakwa',lista(P.sakwa))+blok('Talenty',talenty(4),'szeroki'),
  ()=>cechyTabliczki()+`<div class="stos"><div class="herby"><div class="tarcza"><svg aria-hidden="true"><use href="#tarcza"/></svg><b>80</b><span>Obrona</span></div>${m([['Szybkość',10],['Biegłość',120],['Pancerz',2]],x=>wartosc(...x))}</div>${blokRan()}${blok('Ataki',oreze([...P.bron,...P.manewry]))}${blok('Progi obrażeń',progi())}</div>
    <div class="stos">${blok('Odporności',lista(P.odp))}${blok('Los i Aura',lista([...losy,['Aura','13/13'],['Bariera',0]]))}${blok('Sakwa',lista(P.sakwa))}${blok('Talenty',lista(P.talenty.slice(0,6).map(t=>[t[0],t[1]])))}</div>`];
function rysuj(){
  const kl=KLUCZE.map(k=>k+nr(k)).join(' ');document.body.className=`${kl} ${nr('papier')===2?'ciemny':'jasny'} ${otwarty?'otwarty':''}`;
  $('#karta').innerHTML=`<article class="karta"><i class="rama" aria-hidden="true"></i>${m(['a','b','c','d'],r=>`<i class="rog ${r}" aria-hidden="true"></i>`)}
    <header><i class="feniks" aria-hidden="true"></i><div><h1>${P.imie}</h1>${pola(P.pola)}</div></header>${zakladki()}
    <div class="siatka ${S.tab==='Postać'?'glowna':''}">${S.tab==='Postać'?UKLADY[nr('uklad')]():inne()}</div></article>`;
  const n=$('.zakladki'),a=n.querySelector('[aria-current]');n.scrollLeft=a.offsetLeft-n.clientWidth/2+a.offsetWidth/2;
}
function rysujPaski(){
  $('#wybor').innerHTML=m(GOTOWE,([n,k])=>`<button data-zestaw="${k}" aria-pressed="${k===zestaw}">${n}</button>`);
  const w=$('#warsztat'),y=[...w.querySelectorAll('.opcje')].map(e=>e.scrollLeft);
  w.innerHTML=`<button id="uchwyt" aria-expanded="${otwarty}">${otwarty?'Schowaj warsztat':'Złóż własną'}</button>
    <div class="szafka" ${otwarty?'':'hidden'}>${m(KLUCZE,k=>`<div class="grupa" role="group" aria-label="${CZESCI[k][0]}"><h2>${CZESCI[k][0]}</h2><div class="opcje">${m(CZESCI[k][1].map((n,i)=>[n,i]),([n,i])=>`<button data-czesc="${k}" data-nr="${i}" aria-pressed="${nr(k)===i}">${n}</button>`)}</div></div>`)}
    <p class="kod">Kod zestawu <output>${zestaw}</output><button id="kopiuj">Kopiuj kod</button></p></div>`;
  w.querySelectorAll('.opcje').forEach((e,i)=>{e.scrollLeft=y[i]||0;});
}
const ustaw=k=>{zestaw=k;history.replaceState(null,'','#'+k);rysuj();rysujPaski();};
let zegar;
function rzuc(prog,nazwa){
  const k=1+Math.floor(Math.random()*100),w=k<=5?'Krytyczny sukces':k>=96?'Krytyczna porażka':k<=pol(prog)?'Sukces z Bonusem':k<=prog?'Sukces':'Porażka';
  const e=$('#wynik');e.innerHTML=`<b>${String(k).padStart(2,'0')}</b>${w}<br><small>${nazwa}, próg ${prog}</small>`;e.hidden=false;clearTimeout(zegar);zegar=setTimeout(()=>e.hidden=true,3200);
}
async function kopiuj(b){
  try{await navigator.clipboard.writeText(zestaw);b.textContent='Skopiowano';}
  catch{const z=document.createRange();z.selectNodeContents($('.kod output'));getSelection().removeAllRanges();getSelection().addRange(z);b.textContent='Kod zaznaczony';}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.zestaw){S.tab='Postać';ustaw(d.zestaw);scrollTo(0,0);$(`[data-zestaw="${d.zestaw}"]`).focus({preventScroll:true});}
  else if(d.czesc){const i=KLUCZE.indexOf(d.czesc);ustaw(zestaw.slice(0,i)+String.fromCharCode(65+ +d.nr)+zestaw.slice(i+1));$(`[data-czesc="${d.czesc}"][data-nr="${d.nr}"]`).focus({preventScroll:true});}
  else if(b.id==='uchwyt'){otwarty=!otwarty;rysuj();rysujPaski();$('#uchwyt').focus({preventScroll:true});}
  else if(b.id==='kopiuj')kopiuj(b);
  else if(d.tab){S.tab=d.tab;rysuj();$('.zakladki [aria-current]').focus({preventScroll:true});}
  else if(d.rana){const n=+d.rana;S.rany=S.rany===n?n-1:n;rysuj();$(`[data-rana="${n}"]`)?.focus({preventScroll:true});}
  else if(d.rzut)rzuc(+d.rzut,d.nazwa);});
const zAdresu=()=>{const h=location.hash.slice(1);if(poprawny(h))zestaw=h;rysuj();rysujPaski();};
addEventListener('hashchange',zAdresu);zAdresu();
