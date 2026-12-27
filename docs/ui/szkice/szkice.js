/* Dane pochodzą z postaci zbudowanej prawdziwym kreatorem systemu: Wojownik, poziom 5. */
const P={imie:'Bram Kruk',opis:'Człowiek, Wojownik, Bojownik. Poziom 5, Tier 3',pula:14,
  cechy:[['SF','Siła Fizyczna',63],['ZR','Zręczność',48],['PER','Percepcja',46],['ER','Erudycja',30],['UM','Umiejętności Magiczne',25],['OG','Ogłada',20],['WIA','Wiara',14]],
  inne:[['ŻYW','Żywotność',14],['SZ','Szybkość',10],['BGŁ','Biegłość',120]],
  obrona:[['Obrona',80],['Pancerz','2k10'],['Bariera',0]],los:[['Aura','13/13'],['Los grupy',0],['Los',2]],
  dane:[['Rasa','Człowiek'],['Archetyp','Wojownik'],['Ścieżka Życia','Bojownik'],['Płeć','M']],
  sakwa:[['Złota',3],['Srebrna',12],['Miedziana',37]],
  bron:[['Miecz Półtoraręczny','6k10','OP 7',140],['Sztylet','3k10','OP 4',140]],
  manewry:[['Cięcie zza pleców','8k10','OP 9',140],['Podcięcie','5k10, Powalenie','OP 9',140]],
  progi:[['Fizyczne',34,48,96],['Magiczne',30,44,88],['Duchowe',29,43,86],['Psychiczne',30,44,88]]};
const ZAKLADKI=['Postać','Walka','Ekwipunek','Manewry','Talenty','Magia','Rozwój','Efekty'];
const S={styl:'kodeks',tab:'Postać',rany:4};
const $=q=>document.querySelector(q),m=(l,f)=>l.map(f).join('');
/* ── wspólne kawałki ── */
const zakladki=(kl='')=>`<nav class="zakladki ${kl}" aria-label="Zakładki karty">${m(ZAKLADKI,z=>`<button data-tab="${z}" ${z===S.tab?'aria-current="page"':''}>${z}</button>`)}</nav>`;
const rany=(kl='')=>`<div class="rany ${kl}" role="group" aria-label="Rany: ${S.rany} z ${P.pula}">${m([...Array(P.pula).keys()],i=>`<button data-rana="${i+1}" class="${i<S.rany?'jest':''}" aria-label="Rana ${i+1}"></button>`)}</div>`;
const lista=(l,kl='')=>`<dl class="lista ${kl}">${m(l,([a,b])=>`<div class="rz"><dt>${a}</dt><i></i><dd>${b}</dd></div>`)}</dl>`;
const oreze=l=>`<ul class="oreze">${m(l,([n,k,o,p])=>`<li><div><h3>${n}</h3><p>${k}, ${o}</p></div><button class="atak" data-rzut="${p}" data-nazwa="${n}">Atakuj</button></li>`)}</ul>`;
const progi=()=>`<table class="progi"><thead><tr><th>Obrażenia</th><th>1 Rana</th><th>2 Rany</th><th>4 Rany</th></tr></thead><tbody>${m(P.progi,r=>`<tr><th>${r[0]}</th>${m(r.slice(1),x=>`<td>${x}</td>`)}</tr>`)}</tbody></table>`;
const walka=()=>`<section><h2>Broń</h2>${oreze(P.bron)}</section><section><h2>Manewry</h2>${oreze(P.manewry)}</section><section class="szeroka"><h2>Progi obrażeń</h2>${progi()}</section>`;
const puste=()=>`<section class="szeroka puste"><h2>${S.tab}</h2><p>W szkicu działają zakładki Postać i Walka.</p></section>`;
const tresc=postac=>S.tab==='Postać'?postac():S.tab==='Walka'?walka():puste();
const osobiste=()=>`<section><h2>Postać</h2>${lista(P.dane)}</section><section><h2>Sakwa</h2>${lista(P.sakwa)}</section>`;
const los=ziarno=>()=>(ziarno=(ziarno*16807)%2147483647)/2147483647;
/* ── ornament marginesu: łodyga z piórami i złotymi kroplami ── */
function margines(w,h){
  const r=los(77),sr=w/2,x=y=>sr+Math.sin(y/74)*w*.17;let d='',pi='',kr='';
  let lod=`M${x(0)} 0`;for(let y=10;y<=h;y+=10)lod+=`L${x(y).toFixed(1)} ${y}`;
  const pioro=(px,py,k,L,kol)=>{let s=`<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${k.toFixed(0)})"><path class="${kol}" d="M0 0C${L*.2} ${-L*.2} ${L*.66} ${-L*.22} ${L} ${-L*.06}C${L*.76} ${L*.02} ${L*.7} ${L*.12} ${L*.52} ${L*.08}L${L*.46} ${L*.15}C${L*.3} ${L*.13} ${L*.12} ${L*.1} 0 0Z"/><path class="zyla" d="M0 0L${L*.93} 0"/>`;for(let i=2;i<7;i++)s+=`<path class="zyla" d="M${L*i*.13} 0l${L*.09} ${-L*.12}M${L*i*.13} 0l${L*.09} ${L*.09}"/>`;return s+'</g>';};
  const kol=['nieb','krew','zlo'];let n=0;
  for(let y=26;y<h-20;y+=46,n++){const st=n%2?1:-1,px=x(y),L=w*(.30+.10*r());
    d+=`<path class="lod" d="M${px} ${y}c${st*L*.5} ${-6} ${st*L*1.05} ${8} ${st*L*.9} ${26}s${-st*L*.62} ${12} ${-st*L*.50} ${-4}s${st*L*.34} ${-10} ${st*L*.32} 0"/>`;
    pi+=pioro(px,y+6,st>0?-38-r()*14:218+r()*14,w*(.46+.10*r()),kol[n%3])+pioro(px+st*L*.86,y+20,st>0?40+r()*30:140-r()*30,w*.30,kol[(n+1)%3]);
    for(let i=0;i<4;i++){const kx=Math.max(4,Math.min(w-4,px-st*(w*.10+r()*w*.32))),ky=y+r()*42;kr+=`<circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="${(1.1+r()*1.5).toFixed(1)}"/><path class="wlos" d="M${kx.toFixed(1)} ${ky.toFixed(1)}q${(px-kx)*.3} ${-9} ${((px-kx)*.8).toFixed(1)} ${-3}"/>`;}}
  return `<svg class="margines" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path class="lod gl" d="${lod}"/>${d}${pi}<g class="kr">${kr}</g></svg>`;
}
/* ── cztery szkice ── */
const SZKICE={
  kodeks:['Czarny kodeks',()=>`<article class="kodeks">
    <div class="brzeg">${margines(120,1500)}</div>
    <div class="strona">
      <header><div class="inicjal"><i class="feniks"></i></div><div><h1>${P.imie}</h1><p>${P.opis}</p></div></header>
      <div class="stan"><p class="ile"><b>${S.rany}</b> z ${P.pula} Ran</p>${rany()}${lista([...P.obrona,...P.los],'drobna')}</div>
      <div class="tresc">${tresc(()=>`<section class="szeroka wiersze">${m([...P.cechy,...P.inne],([s,n,w])=>`<button class="wiersz" data-rzut="${w}" data-nazwa="${n}"><abbr>${s}</abbr><span>${n}</span><i></i><b>${w}</b></button>`)}</section>${osobiste()}`)}</div>
    </div>${zakladki('zakladnice')}</article>`],
  tusz:['Ochra i tusz',()=>`<article class="tusz"><i class="feniks" aria-hidden="true"></i>
    <header><h1>${P.imie}</h1><p>${P.opis}</p></header>${zakladki()}
    <div class="stan"><div class="ile"><b>${S.rany}</b><span>z ${P.pula} Ran</span></div>${rany('kreski')}${lista([...P.obrona,...P.los],'drobna')}</div>
    <div class="tresc">${tresc(()=>`<section class="szeroka plamy">${m([...P.cechy,...P.inne],([s,n,w],i)=>`<button class="plama p${i%4+1}" style="--w:${Math.min(w,74)};--o:${[-5,3,-2,6,-7,4,-3,5,-4,2][i]}deg;--y:${[0,22,-4,18,2,-6,14,-8,12,-4][i]}px" data-rzut="${w}" data-nazwa="${n}"><b>${w}</b><span>${n}</span></button>`)}</section>${osobiste()}`)}</div></article>`],
  ognisko:['Ognisko',()=>{const w=[...P.cechy,...P.inne],kreski=m([...Array(100).keys()],i=>`<path d="M0-292V${i%10?-298:-306}" transform="rotate(${i*3.6})"/>`),
      luk=i=>{const a=(i/P.pula*2*Math.PI)-Math.PI/2+.03,b=((i+1)/P.pula*2*Math.PI)-Math.PI/2-.03,R=168;return `M${R*Math.cos(a)} ${R*Math.sin(a)}A${R} ${R} 0 0 1 ${R*Math.cos(b)} ${R*Math.sin(b)}`;};
      return `<article class="ognisko"><header><h1>${P.imie}</h1><p>${P.opis}</p></header>${zakladki()}
      ${S.tab==='Postać'?`<div class="krag-uklad">${lista(P.obrona,'bok lewy')}
        <div class="krag"><svg viewBox="-330 -330 660 660" aria-hidden="true"><g class="podz">${kreski}</g><circle r="288"/><circle r="186"/><circle r="150"/><g class="luki">${m([...Array(P.pula).keys()],i=>`<path class="${i<S.rany?'jest':''}" d="${luk(i)}"/>`)}</g></svg>
          <div class="srodek"><i class="feniks"></i><p><b>${S.rany}</b>/${P.pula}<span>Rany</span></p></div>
          ${m(w,([s,n,x],i)=>`<button class="cecha" style="--k:${i*36-90}deg" data-rzut="${x}" data-nazwa="${n}"><b>${x}</b><span class="pelna">${n==='Umiejętności Magiczne'?'Umiejętności<br>Magiczne':n==='Siła Fizyczna'?'Siła<br>Fizyczna':n}</span><span class="skrot">${s}</span></button>`)}</div>
        ${lista(P.los,'bok prawy')}</div><div class="ranki">${rany()}<p>Dotknij, żeby zaznaczyć Ranę</p></div>`:''}
      <div class="tresc">${tresc(osobiste)}</div></article>`;}],
  sztandar:['Sztandar i lak',()=>`<article class="sztandar"><div class="drzewce" aria-hidden="true"></div>
    <div class="plotno"><i class="feniks" aria-hidden="true"></i><header><h1>${P.imie}</h1><p>${P.opis}</p><div class="stan"><p class="ile"><b>${S.rany}</b> z ${P.pula} Ran</p>${rany('ciecia')}</div></header>${lista([...P.obrona,...P.los],'haft')}</div>
    ${zakladki('jezyki')}
    <div class="tresc">${tresc(()=>`<section class="szeroka pieczecie">${m(P.cechy,([s,n,w],i)=>`<button class="pieczec" style="--o:${[-3,2,-1,3,-2,1,-3][i]}deg;--d:${[0,22,8,30,4,24,10][i]}px;--lak:url(obrazy/lak${i%3+1}.webp)" data-rzut="${w}" data-nazwa="${n}"><b>${w}</b><span>${n}</span></button>`)}</section><section class="szeroka">${lista(P.inne.map(x=>[x[1],x[2]]),'trojka')}</section>${osobiste()}`)}</div></article>`]
};
/* ── działanie ── */
function rysuj(){
  document.body.className=S.styl;$('#karta').innerHTML=SZKICE[S.styl][1]();
  $('#wybor').innerHTML=m(Object.entries(SZKICE),([k,[n]])=>`<button data-styl="${k}" aria-pressed="${k===S.styl}">${n}</button>`);
}
let zegar;
function rzuc(prog,nazwa){
  const k=1+Math.floor(Math.random()*100),w=k<=5?'Krytyczny sukces':k>=96?'Krytyczna porażka':k<=Math.ceil(prog/2)?'Sukces z Bonusem':k<=prog?'Sukces':'Porażka';
  const e=$('#wynik');e.innerHTML=`<b>${String(k).padStart(2,'0')}</b>${w}<br><small>${nazwa}, próg ${prog}</small>`;e.hidden=false;clearTimeout(zegar);zegar=setTimeout(()=>e.hidden=true,3200);
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.styl){S.styl=d.styl;S.tab='Postać';$('#wynik').hidden=true;history.replaceState(null,'','#'+d.styl);rysuj();scrollTo(0,0);}
  else if(d.tab){S.tab=d.tab;rysuj();document.querySelector('[aria-current]')?.focus({preventScroll:true});}
  else if(d.rana){const n=+d.rana;S.rany=S.rany===n?n-1:n;rysuj();document.querySelector(`[data-rana="${n}"]`)?.focus({preventScroll:true});}
  else if(d.rzut)rzuc(+d.rzut,d.nazwa);});
const zAdresu=()=>{const h=location.hash.slice(1);if(Object.hasOwn(SZKICE,h))S.styl=h;rysuj();};
addEventListener('hashchange',zAdresu);zAdresu();
