/* Dane pochodzą z postaci zbudowanej kreatorem systemu: Wojownik, poziom 5. */
const P={imie:'Bram Kruk',pula:14,
  pola:[['Rasa','Człowiek'],['Płeć','M'],['Archetyp','Wojownik'],['Ścieżka Życia','Bojownik'],['Poziom',5],['Tier',3],['EXP','4800']],
  /* skrót, nazwa, z rasy, ze ścieżki, z rozwoju, razem */
  cechy:[['SF','Siła Fizyczna',18,35,10,63],['ZR','Zręczność',13,25,10,48],['PER','Percepcja',16,20,10,46],['ER','Erudycja',22,5,3,30],['UM','Umiejętności Magiczne',17,5,3,25],['OG','Ogłada',13,5,2,20],['WIA','Wiara',7,5,2,14]],
  odp:[['Fizyczna',36],['Psychiczna',23],['Magiczna',22],['Duchowa',16]],
  sakwa:[['Złota',3],['Srebrna',12],['Miedziana',37]],
  bron:[['Miecz Półtoraręczny',140,'6k10',7],['Sztylet',140,'3k10',4]],
  manewry:[['Cięcie zza pleców',140,'8k10',9],['Podcięcie',140,'5k10',9]],
  progi:[['Fizyczne',34,48,96],['Magiczne',30,44,88],['Duchowe',29,43,86],['Psychiczne',30,44,88]],
  talenty:[['Celny Cios',3,'+15 do trafienia w zwarciu.'],['Szkolenie Oręża',2,'+2 punkty bonusu przy Sukcesie z Bonusem lub krytyku.'],['Doświadczony Wojak',2,'Przerzut trafienia w zwarciu.'],['Mocny Cios',1,'Do ataków wręcz dodajesz cyfrę dziesiątek SF.'],['Mocna Skóra',1,'Podnosi Fizyczne Progi I i II.'],['Żywotny',1,'Podnosi Żywotność.'],['Szybki',1,'+5 do Obrony.'],['Szybkie Dobycie',1,'Dobycie broni krótsze o 1 segment.'],['Czytanie/Pisanie',1,'Czytasz i piszesz w wybranym języku.']],
  pancerz:{glowa:2,lr:2,pr:2,tulow:2,ln:2,pn:2}};
const ZAKLADKI=['Postać','Walka','Ekwipunek','Manewry','Talenty','Magia','Rozwój','Efekty'];
const S={styl:'kronika',tab:'Postać',rany:4};
const $=q=>document.querySelector(q),m=(l,f)=>l.map(f).join(''),pol=x=>Math.ceil(x/2);
const ik=n=>`<svg class="ik" viewBox="0 0 512 512" aria-hidden="true">${IKONY[n]}</svg>`;
/* ── wspólne kawałki ── */
const zakladki=()=>`<nav class="zakladki" aria-label="Zakładki karty">${m(ZAKLADKI,z=>`<button data-tab="${z}" ${z===S.tab?'aria-current="page"':''}>${z}</button>`)}</nav>`;
const pola=l=>`<dl class="pola">${m(l,([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`)}</dl>`;
const lista=l=>`<dl class="lista">${m(l,([a,b])=>`<div class="rz"><dt>${a}</dt><dd>${b}</dd></div>`)}</dl>`;
const blok=(t,tr,kl='')=>`<section class="blok ${kl}"><h2><span>${t}</span></h2><div class="wn">${tr}</div></section>`;
const rany=znak=>`<div class="rany" role="group" aria-label="Rany: ${S.rany} z ${P.pula}">${m([...Array(P.pula).keys()],i=>`<button data-rana="${i+1}" class="${i<S.rany?'jest':''}" aria-label="Rana ${i+1}">${znak}</button>`)}</div>`;
const oreze=l=>`<table class="oreze"><thead><tr><th>Nazwa</th><th>Trafienie</th><th>Obrażenia</th><th>OP</th><th></th></tr></thead><tbody>${m(l,([n,t,o,op])=>`<tr><th>${n}</th><td>${t}</td><td>${o}</td><td>${op}</td><td><button class="atak" data-rzut="${t}" data-nazwa="${n}">Atakuj</button></td></tr>`)}</tbody></table>`;
const progi=()=>`<table class="progi"><thead><tr><th>Obrażenia</th><th>1 Rana</th><th>2 Rany</th><th>4 Rany</th></tr></thead><tbody>${m(P.progi,r=>`<tr><th>${r[0]}</th>${m(r.slice(1),x=>`<td>${x}</td>`)}</tr>`)}</tbody></table>`;
const talenty=n=>`<table class="talenty"><thead><tr><th>Talent</th><th>Tier</th><th>Działanie</th></tr></thead><tbody>${m(P.talenty.slice(0,n),([a,b,c])=>`<tr><th>${a}</th><td>${b}</td><td>${c}</td></tr>`)}</tbody></table>`;
const pancerz=()=>{const p=P.pancerz,w=(k,i,n,kl)=>`<div class="${kl}"><i>${ik(i)}</i><b>${p[k]}</b><span>${n}</span></div>`;
  return `<div class="pancerz">${w('glowa','helm','Głowa','glowa')}${w('lr','reka','Lewa ręka','lr')}${w('tulow','tors','Tułów','tulow')}${w('pr','reka','Prawa ręka','pr')}<div class="nogi"><i>${ik('nogi')}</i><b>${p.ln}</b><b>${p.pn}</b><span>Nogi</span></div></div>`;};
const inne=()=>S.tab==='Walka'?blok('Broń',oreze(P.bron),'szeroki')+blok('Manewry',oreze(P.manewry),'szeroki')+blok('Progi obrażeń',progi(),'dwa')+blok('Pancerz',pancerz())
  :S.tab==='Talenty'?blok('Talenty',talenty(9),'szeroki')
  :S.tab==='Ekwipunek'?blok('Broń',oreze(P.bron),'szeroki')+blok('Zbroja: Średnia Zbroja',pancerz(),'dwa')+blok('Sakwa',lista(P.sakwa))
  :blok(S.tab,'<p class="puste">Tu działają zakładki Postać, Walka, Ekwipunek i Talenty.</p>','szeroki');
/* ── trzy karty ── */
const KARTY={
  kronika:['Pergamin',()=>`<article class="kronika"><div class="karta"><i class="rog a"></i><i class="rog b"></i><i class="rog c"></i><i class="rog d"></i>
    <header><i class="feniks" aria-hidden="true"></i><div><h1>${P.imie}</h1>${pola(P.pola)}</div></header>${zakladki()}
    <div class="siatka">${S.tab!=='Postać'?inne():`
      ${blok('Cechy',`<div class="zwoj"><table class="cechy"><thead><tr><td></td>${m(P.cechy,c=>`<th title="${c[1]}">${c[0]}</th>`)}</tr></thead><tbody>
        ${m([['Rasa',2],['Ścieżka',3],['Rozwój',4]],([n,k])=>`<tr><th>${n}</th>${m(P.cechy,c=>`<td>${c[k]}</td>`)}</tr>`)}
        <tr class="razem"><th>Razem</th>${m(P.cechy,c=>`<td><button data-rzut="${c[5]}" data-nazwa="${c[1]}" aria-label="${c[1]} ${c[5]}">${c[5]}</button></td>`)}</tr>
        <tr class="bonus"><th>Z Bonusem</th>${m(P.cechy,c=>`<td>${pol(c[5])}</td>`)}</tr></tbody></table></div>`,'szeroki')}
      ${blok('Rany',`<p class="ile"><b>${S.rany}</b> z ${P.pula}</p>${rany('')}${lista([['Obrona',80],['Szybkość',10],['Biegłość',120],['Aura','13/13'],['Bariera',0]])}`)}
      ${blok('Pancerz',pancerz())}
      ${blok('Odporności',lista(P.odp)+`<h3>Los</h3>`+lista([['Osobisty',2],['Grupy',0]]))}
      ${blok('Broń',oreze(P.bron),'szeroki')}${blok('Talenty',talenty(4),'dwa')}${blok('Sakwa',lista(P.sakwa))}`}</div></div></article>`],
  druk:['Czarny druk',()=>`<article class="druk"><div class="karta">
    <header><h1>${P.imie}</h1><i class="przer" aria-hidden="true"></i>${pola(P.pola)}</header>${zakladki()}
    <div class="siatka">${S.tab!=='Postać'?inne():`
      ${blok('Profil główny',`<table class="cechy"><thead><tr><th>Cecha</th><th>Start</th><th>Rozwój</th><th>Razem</th></tr></thead><tbody>${m(P.cechy,c=>`<tr><th><b>${c[0]}</b><span>${c[1]}</span></th><td>${c[2]+c[3]}</td><td>${c[4]}</td><td><button data-rzut="${c[5]}" data-nazwa="${c[1]}">${c[5]}</button></td></tr>`)}</tbody></table>`,'lewy')}
      ${blok('Pancerz',pancerz(),'srodek')}
      <div class="prawy">${blok('Profil drugorzędny',lista([['Obrona',80],['Szybkość',10],['Biegłość',120],['Aura','13/13'],['Bariera',0],['Los',2],['Los grupy',0]]))}${blok('Odporności',lista(P.odp))}</div>
      ${blok(`Rany: ${S.rany} z ${P.pula}`,rany(ik('czaszka')),'szeroki')}
      ${blok('Broń',oreze(P.bron),'dwa')}${blok('Sakwa',lista(P.sakwa))}${blok('Talenty',talenty(4),'szeroki')}`}</div></div></article>`],
  bohater:['Karta bohatera',()=>`<article class="bohater"><div class="karta">
    <header><div class="imie"><h1>${P.imie}</h1></div>${pola(P.pola)}</header>${zakladki()}
    <div class="siatka">${S.tab!=='Postać'?inne():`
      <div class="tabliczki">${m(P.cechy,c=>`<button data-rzut="${c[5]}" data-nazwa="${c[1]}"><svg aria-hidden="true"><use href="#tabliczka"/></svg><span>${c[1]}</span><abbr>${c[0]}</abbr><b>${c[5]}</b><i>${pol(c[5])}</i></button>`)}</div>
      <div class="srodek"><div class="herby"><div class="tarcza"><svg aria-hidden="true"><use href="#tarcza"/></svg><b>80</b><span>Obrona</span></div>${m([['Szybkość',10],['Biegłość',120],['Pancerz',2]],([a,b])=>`<div class="ramka"><b>${b}</b><span>${a}</span></div>`)}</div>
        ${blok('Rany',`<p class="ile"><b>${S.rany}</b> z ${P.pula}</p>${rany(ik('kropla'))}`)}${blok('Ataki',oreze([...P.bron,...P.manewry]))}${blok('Progi obrażeń',progi())}<div class="para">${blok('Los i Aura',lista([['Los',2],['Los grupy',0],['Aura','13/13'],['Bariera',0]]))}${blok('Sakwa',lista(P.sakwa))}</div></div>
      <div class="prawy">${blok('Odporności',lista(P.odp))}${blok('Talenty',`<ul class="wpisy">${m(P.talenty,([a,b,c])=>`<li><b>${a} ${b}.</b> ${c}</li>`)}</ul>`)}</div>`}</div></div></article>`]
};
/* ── działanie ── */
function rysuj(){
  document.body.className=S.styl;$('#karta').innerHTML=KARTY[S.styl][1]();
  $('#wybor').innerHTML=m(Object.entries(KARTY),([k,[n]])=>`<button data-styl="${k}" aria-pressed="${k===S.styl}">${n}</button>`);
  const a=$('.zakladki [aria-current]'),n=$('.zakladki');n.scrollLeft=a.offsetLeft-n.clientWidth/2+a.offsetWidth/2;
}
let zegar;
function rzuc(prog,nazwa){
  const k=1+Math.floor(Math.random()*100),w=k<=5?'Krytyczny sukces':k>=96?'Krytyczna porażka':k<=pol(prog)?'Sukces z Bonusem':k<=prog?'Sukces':'Porażka';
  const e=$('#wynik');e.innerHTML=`<b>${String(k).padStart(2,'0')}</b>${w}<br><small>${nazwa}, próg ${prog}</small>`;e.hidden=false;clearTimeout(zegar);zegar=setTimeout(()=>e.hidden=true,3200);
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.styl){S.styl=d.styl;S.tab='Postać';$('#wynik').hidden=true;history.replaceState(null,'','#'+d.styl);rysuj();scrollTo(0,0);$(`[data-styl="${d.styl}"]`).focus({preventScroll:true});}
  else if(d.tab){S.tab=d.tab;rysuj();$('.zakladki [aria-current]').focus({preventScroll:true});}
  else if(d.rana){const n=+d.rana;S.rany=S.rany===n?n-1:n;rysuj();$(`[data-rana="${n}"]`)?.focus({preventScroll:true});}
  else if(d.rzut)rzuc(+d.rzut,d.nazwa);});
const zAdresu=()=>{const h=location.hash.slice(1);if(Object.hasOwn(KARTY,h))S.styl=h;rysuj();};
addEventListener('hashchange',zAdresu);zAdresu();
