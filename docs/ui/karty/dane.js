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
