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
