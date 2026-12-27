const $=(s,o=document)=>o.querySelector(s),$$=(s,o=document)=>[...o.querySelectorAll(s)];
const czysty=t=>String(t).replace(/[&<>"]/g,z=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[z]));
const znak=n=>n>0?'+'+n:n<0?'−'+-n:'0';
/** Polska odmiana: odm(3,'segment','segmenty','segmentów'). */
const odm=(n,a,b,c)=>n===1?a:n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?b:c;
const segm=n=>`${n} ${odm(n,'segment','segmenty','segmentów')}`;
const ranT=n=>`${n} ${odm(n,'Rana','Rany','Ran')}`;
const proc=n=>n.toLocaleString('pl',{maximumFractionDigits:0})+'%';
const los=t=>t[Math.floor(randomUniform()*t.length)];

/* ── pamięć przeglądarki ── */
const KLUCZ='gahla-samouczek';
const PUSTA={odpowiedzi:{},szkic:null,gotowa:null,rozwoj:null};
let pamiec={...PUSTA};
try{pamiec={...PUSTA,...JSON.parse(localStorage.getItem(KLUCZ)||'{}')};}catch{}
const zapisz=()=>{try{localStorage.setItem(KLUCZ,JSON.stringify(pamiec));}catch{}};

/* ── wspólne klocki ── */
const NAZWA_WYNIKU={ks:'Krytyczny sukces',b:'Sukces z bonusem',s:'Sukces',p:'Porażka',kp:'Krytyczna porażka'};
const SKROT={zyw:'ŻYW',sf:'SF',zr:'ZR',per:'PER',er:'ER',um:'UM',og:'OG',wia:'WIA',sz:'SZ',bgl:'BGŁ'};
const pioro=(c,w,{wybor=false,on=false,stare=null}={})=>{
  const t=wybor?'button':'div',at=wybor?` type="button" data-cecha="${c}" aria-pressed="${on}"`:'';
  return `<${t} class="pioro ${c}${on?' on':''}${stare!==null&&stare!==w?' wzrost':''}"${at}><abbr title="${DANE.nazwy[c]}">${SKROT[c]}</abbr><b>${w}</b><span>${DANE.nazwy[c]}</span></${t}>`;
};
const piora=(cechy,o={})=>CECHY.map(c=>pioro(c,cechy[c],{...o,on:o.wybrana===c,stare:o.stare?.[c]??null})).join('');
const trojka=(cechy,opis={zyw:'Żywotność',sz:'Szybkość',bgl:'Biegłość'})=>`<div class="trojka">${['zyw','sz','bgl'].map(c=>`<div><b>${cechy[c]}</b><span>${opis[c]}</span></div>`).join('')}</div>`;
const kosc=(n,klasa='')=>`<span class="kosc ${klasa}">${n}</span>`;
const paraKosci=(n,klasa='')=>{const t=n%100;return kosc(Math.floor(t/10)*10||'00',klasa+' dz')+kosc(t%10,klasa);};
/** Skala 1–100 podzielona prawdziwą oceną testu. */
function skala(cel,rzut=null){
  const pola=[];for(let n=1;n<=100;n++){const r=rodzaj(n,cel),o=pola.at(-1);if(o?.r===r)o.do=n;else pola.push({r,od:n,do:n});}
  return `<div class="pas">${pola.map(p=>{const ile=p.do-p.od+1;return `<i class="${p.r}" style="flex:${ile}" title="${p.od}–${p.do}: ${NAZWA_WYNIKU[p.r]}">${ile>=9?`<span>${p.od}–${p.do}</span>`:''}</i>`;}).join('')}${rzut?`<em class="igla" style="left:${rzut-.5}%"></em>`:''}</div>`;
}
const legenda=`<p class="legenda">${Object.entries(NAZWA_WYNIKU).map(([k,n])=>`<span class="${k}">${n}</span>`).join('')}</p>`;
/** Rzut, który chwilę się toczy. Bez animacji, gdy ktoś jej nie chce. */
const spokojnie=matchMedia('(prefers-reduced-motion: reduce)');
function tocz(el){if(spokojnie.matches)return;el.classList.remove('toczy');void el.offsetWidth;el.classList.add('toczy');}

/* ── rozdziały ── */
const ROZDZIALY=$$('.rozdzial').map(s=>({id:s.id.slice(2),tytul:s.dataset.tytul,el:s}));
const PYTANIA={
  test:[
    {p:'Cel testu wynosi 60. Na kościach wypadło 28. Jaki to wynik?',o:['Porażka','Sukces','Sukces z bonusem'],d:2,w:'Połowa z 60 to 30. Wynik 28 mieści się w tym przedziale.'},
    {p:'Postać o Percepcji 42 wykonuje test w ciemności z modyfikatorem −20. Jaki wynik oznacza sukces?',o:['62 lub mniej','22 lub mniej','42 lub mniej, po dodaniu 20 do rzutu'],d:1,w:'Modyfikator zmienia cel testu: 42 − 20 = 22.'}],
  ulatwienie:[
    {p:'Test z Utrudnieniem, na kościach wypadło 38. Który wynik obowiązuje?',o:['38','83','Rzut należy powtórzyć'],d:1,w:'Wynik odwrócony to 83. Przy Utrudnieniu obowiązuje wyższy.'},
    {p:'Postać ma dwa Ułatwienia i jedno Utrudnienie. Jak wykonuje test?',o:['Z Ułatwieniem','Bez Ułatwienia i Utrudnienia','Trzema rzutami'],d:0,w:'Utrudnienie znosi jedno z Ułatwień, drugie pozostaje.'}],
  segmenty:[
    {p:'Postać o SZ 9 ma 3 segmenty, a jej atak kosztuje 6. Co pozwoli jej zaatakować dwa razy w następnej rundzie i nie stracić w niej reakcji?',o:['PAS','Przeniesienie','Akcja Długa'],d:1,w:'Przeniesione 3 segmenty obniżają koszt pierwszego ataku do 3, a dwa ataki kosztują razem 9. Akcja Długa także daje dwa ataki, ale do jej zakończenia postać nie może reagować.'},
    {p:'Atakujący wykonał rzut na trafienie i uzyskał 12. Czy broniący się może teraz zadeklarować Unik?',o:['Tak, jeżeli ma segmenty','Nie'],d:1,w:'Reakcję deklaruje się przed rzutem atakującego.'}],
  cios:[
    {p:'Atak trafił, a na kościach wypadło 80. Która część ciała została trafiona?',o:['Prawa noga','Głowa','Lewa ręka'],d:1,w:'Wynik odwrócony to 08. Przedział 1–9 oznacza głowę.'},
    {p:'Postać o ŻYW 8 i Odporności poniżej 10 otrzymuje 15 obrażeń. Ile to Ran?',o:['Brak Ran','1 Rana','2 Rany'],d:1,w:'Progi wynoszą 4, 16 i 24. Obrażenia osiągnęły tylko pierwszy.'}],
  postac:[
    {p:'Od czego zależy Szybkość nowej postaci?',o:['Od rasy i archetypu','Od rzutu 1k10','Od broni'],d:0,w:'Szybkość jest sumą wartości rasy i archetypu, bez rzutu.'},
    {p:'Gracz wybrał dla nowej postaci talent archetypowy. Czy w ramach tego samego wyboru otrzymuje także talenty ogólne?',o:['Tak, dwa','Nie'],d:1,w:'Wybiera się jeden talent archetypowy albo dwa ogólne. Ludzie i Olagowie otrzymują dodatkowe talenty ogólne z rasy, losowo.'}],
  rozwoj:[
    {p:'Postać ma 900 EXP. Czy gracz może kupić za nie Poziom?',o:['Tak','Nie'],d:1,w:'Poziom przyznaje Mistrz Gry za kamień milowy.'},
    {p:'Postać w Tierze 1 rozwinęła już raz Zręczność. Kiedy może zrobić to ponownie?',o:['Od razu, za kolejne 50 EXP','Po osiągnięciu Tieru 2'],d:1,w:'Limit wynosi 1 rozwinięcie cechy w Tierze 1 i 4 w Tierze 2.'}]
};
const zaliczony=id=>(PYTANIA[id]||[]).every((_,i)=>pamiec.odpowiedzi[id+i]);
const DO_ZALICZENIA=Object.keys(PYTANIA);
function postep(){
  const ile=DO_ZALICZENIA.filter(zaliczony).length;
  $('#postep').textContent=`Ukończone rozdziały: ${ile} z ${DO_ZALICZENIA.length}`;
  for(const a of $$('#spis a'))a.classList.toggle('gotowy',DO_ZALICZENIA.includes(a.dataset.id)&&zaliczony(a.dataset.id));
  $('#s-koniec').textContent=ile===DO_ZALICZENIA.length?'Pytania kontrolne ze wszystkich rozdziałów zostały rozwiązane.':`Rozdziały z nierozwiązanymi pytaniami kontrolnymi: ${DO_ZALICZENIA.length-ile}.`;
}
function pytania(){
  for(const pole of $$('.pytania')){
    const id=pole.dataset.rozdzial;
    pole.innerHTML='<h2>Pytania kontrolne</h2>'+PYTANIA[id].map((q,i)=>{
      const ok=pamiec.odpowiedzi[id+i];
      return `<fieldset class="pytanie" data-nr="${i}"><legend>${q.p}</legend><div class="rzadek">${q.o.map((o,j)=>`<button type="button" class="lisc${ok&&j===q.d?' dobra':''}" data-odp="${j}">${o}</button>`).join('')}</div><p class="dlaczego" aria-live="polite">${ok?q.w:''}</p></fieldset>`;}).join('');
    pole.onclick=e=>{
      const b=e.target.closest('[data-odp]');if(!b)return;
      const f=b.closest('fieldset'),i=Number(f.dataset.nr),q=PYTANIA[id][i],dobrze=Number(b.dataset.odp)===q.d;
      $$('.lisc',f).forEach(x=>x.classList.remove('dobra','zla'));b.classList.add(dobrze?'dobra':'zla');
      $('.dlaczego',f).textContent=dobrze?'Dobrze. '+q.w:'Odpowiedź błędna. Zasadę opisano w tym rozdziale.';
      if(dobrze){pamiec.odpowiedzi[id+i]=true;zapisz();postep();}
    };
  }
}
function pokazRozdzial(id,{przewin=true}={}){
  const nr=Math.max(0,ROZDZIALY.findIndex(r=>r.id===id)),r=ROZDZIALY[nr],n=ROZDZIALY[nr+1],w=ROZDZIALY[nr-1];
  for(const x of ROZDZIALY)x.el.hidden=x!==r;
  for(const a of $$('#spis a'))a.dataset.id===r.id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
  document.title=(nr?r.tytul+' · ':'')+'Gahla Resurrected: samouczek';
  $('#spis-przycisk').textContent=r.tytul;zamknijSpis();
  $('#dalej').innerHTML=(w?`<a class="lisc" href="#${w.id}">Wróć: ${w.tytul}</a>`:'<span></span>')+(n&&nr?`<a class="ostrze-przycisk" href="#${n.id}">Dalej: ${n.tytul}</a>`:'');
  if(przewin){scrollTo(0,0);$('#tresc').focus({preventScroll:true});}
}
const zamknijSpis=()=>{$('.szyna').classList.remove('otwarta');$('#spis-przycisk').setAttribute('aria-expanded','false');};
$('#spis').innerHTML=ROZDZIALY.map(r=>`<li><a href="#${r.id}" data-id="${r.id}">${r.tytul}</a></li>`).join('');
$('#spis-przycisk').onclick=()=>$('#spis-przycisk').setAttribute('aria-expanded',String($('.szyna').classList.toggle('otwarta')));
$('#spis').onclick=e=>{if(e.target.closest('a'))zamknijSpis();};
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(id==='tresc')return;pokazRozdzial(id);});

/* ── początek ── */
$('#bram-piora').innerHTML=piora(DANE.bram.cechy);

/* ── test k100 ── */
{
  const st={cecha:'sf',mod:0,rzut:null};
  const cel=()=>DANE.bram.cechy[st.cecha]+st.mod;
  const rysuj=()=>{
    $('#test-cechy').innerHTML=piora(DANE.bram.cechy,{wybor:true,wybrana:st.cecha});
    $('#test-mod').innerHTML=[[-20,'bardzo trudny'],[-10,'trudny'],[0,'zwykły'],[10,'łatwy'],[20,'bardzo łatwy']].map(([m,o])=>`<button type="button" class="lisc" data-mod="${m}" aria-pressed="${m===st.mod}"><b>${znak(m)}</b> ${o}</button>`).join('');
    $('#test-cel').textContent=cel();$('#test-skad').textContent=`${SKROT[st.cecha]} ${DANE.bram.cechy[st.cecha]}${st.mod?` ${st.mod>0?'+':'−'} ${Math.abs(st.mod)}`:''}`;
    $('#test-skala').innerHTML=skala(cel(),st.rzut)+legenda;
    $('#test-kosci').innerHTML=st.rzut?paraKosci(st.rzut):kosc('?','dz')+kosc('?');
    const r=st.rzut&&rodzaj(st.rzut,cel()),polowa=Math.ceil(cel()/2);
    $('#test-wynik').className='wynik '+(r||'');
    $('#test-wynik').innerHTML=!st.rzut?`Sukces: wynik ${cel()} lub niższy.`:`<b>${st.rzut}. ${NAZWA_WYNIKU[r]}.</b> ${{ks:'Wyniki 1–5 są zawsze krytycznym sukcesem.',kp:'Wyniki 96–100 są zawsze krytyczną porażką.',b:`Wynik nie przekracza połowy celu, czyli ${polowa}.`,s:`Wynik nie przekracza celu ${cel()}, ale przekracza jego połowę (${polowa}).`,p:`Wynik przekracza cel ${cel()}.`}[r]}`;
  };
  $('#test-cechy').onclick=e=>{const b=e.target.closest('[data-cecha]');if(b){st.cecha=b.dataset.cecha;st.rzut=null;rysuj();$(`#test-cechy [data-cecha="${st.cecha}"]`).focus();}};
  $('#test-mod').onclick=e=>{const b=e.target.closest('[data-mod]');if(b){st.mod=Number(b.dataset.mod);st.rzut=null;rysuj();$(`#test-mod [data-mod="${st.mod}"]`).focus();}};
  $('#test-rzut').onclick=()=>{st.rzut=rollD100().rawRoll;rysuj();tocz($('#test-kosci'));};
  rysuj();
}

/* ── Ułatwienie i Utrudnienie ── */
{
  const st={ul:1,ut:0,cel:47,rzut:74};
  const saldo=()=>Math.sign(st.ul-st.ut);
  const licznik=(id,nazwa,k)=>{$(id).innerHTML=`<span>${nazwa}</span><button type="button" data-o="-1" aria-label="Mniej: ${nazwa}"${st[k]?'':' disabled'}>−</button><b>${st[k]}</b><button type="button" data-o="1" aria-label="Więcej: ${nazwa}"${st[k]<3?'':' disabled'}>+</button>`;
    $(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;const o=b.dataset.o;st[k]=Math.max(0,Math.min(3,st[k]+Number(o)));rysuj();($(`${id} [data-o="${o}"]:not(:disabled)`)||$(`${id} button:not(:disabled)`)).focus();};};
  const rysuj=()=>{
    licznik('#ile-ul','Ułatwienia','ul');licznik('#ile-ut','Utrudnienia','ut');
    $('#ul-cel-liczba').textContent=st.cel;const s=saldo();
    $('#ul-saldo').textContent=s>0?'Test z Ułatwieniem: obowiązuje niższy wynik.':s<0?'Test z Utrudnieniem: obowiązuje wyższy wynik.':st.ul?'Ułatwienia i Utrudnienia znoszą się. Test wykonuje się normalnie.':'Test bez Ułatwienia i Utrudnienia: wyniku się nie odwraca.';
    const w=d100Result(st.rzut,{advantage:s>0,disadvantage:s<0}),jeszczeRaz=s!==0&&dublet(st.rzut),odb=w.mirrorRoll;
    const strona=(n,opis,liczy)=>`<div class="${liczy&&!jeszczeRaz?'liczy':'odpada'}"><span>${opis}</span><div class="kosci">${paraKosci(n)}</div><b>${n}</b></div>`;
    const surowy=w.effectiveRoll===st.rzut;
    $('#ul-odbicie').innerHTML=strona(st.rzut,'Na kościach',surowy)+'<i class="lustro" aria-hidden="true"></i>'+strona(odb,'Po odwróceniu',!surowy);
    const r=rodzaj(w.effectiveRoll,st.cel);
    $('#ul-wynik').className='wynik '+(jeszczeRaz?'':r);
    $('#ul-wynik').innerHTML=jeszczeRaz?`<b>${st.rzut} to dublet.</b> Rzut należy powtórzyć.`:`<b>Obowiązuje ${w.effectiveRoll}. ${NAZWA_WYNIKU[r]}</b> przy celu ${st.cel}.${s&&naturalCritical(st.rzut)?` Wyniku ${st.rzut} się nie odwraca.`:s&&rodzaj(st.rzut,st.cel)!==r?` Bez ${s>0?'Ułatwienia':'Utrudnienia'}: ${st.rzut}, ${NAZWA_WYNIKU[rodzaj(st.rzut,st.cel)].toLowerCase()}.`:''}`;
    $('#ul-szanse').innerHTML=[[-1,'Utrudnienie'],[0,'Zwykły rzut'],[1,'Ułatwienie']].map(([k,n])=>{const z=rozklad(st.cel,k);return `<div class="${k===s?'on':''}"><span>${n}</span><i><em style="width:${z.sukces}%"></em></i><b>${proc(z.sukces)}</b></div>`;}).join('')+`<p>Szansa na sukces przy celu ${st.cel}.</p>`;
  };
  $('#ul-pokaz').innerHTML=[74,81,10,55,3,98].map(n=>`<button type="button" class="lisc" data-n="${n}">${n}</button>`).join('');
  $('#ul-pokaz').onclick=e=>{const b=e.target.closest('[data-n]');if(b){st.rzut=Number(b.dataset.n);rysuj();}};
  $('#ul-cel').oninput=e=>{st.cel=Number(e.target.value);rysuj();};
  $('#ul-rzut').onclick=()=>{const s=saldo();st.rzut=rollD100({advantage:s>0,disadvantage:s<0}).rawRoll;rysuj();tocz($('#ul-odbicie'));};
  rysuj();
}

/* ── obrażenia wspólne dla walki i rozbioru ciosu ── */
function obrazenia(kto,cel,{bonus=0}={}){
  const razem=kto.kosci+bonus,zabrane=Math.min(razem,cel.pancerz),rzut=k(razem-zabrane),licza=applyIgnoreLow(rzut,cel.ignoruj),wynik=suma(licza)+(rzut.length?kto.stale:0);
  return {razem,zabrane,rzut,licza,wynik,rany:rany(wynik,cel.progi)};
}
const punktyBonusowe=r=>r==='ks'?4:r==='b'?2:0;

/* ── walka ── */
{
  const B=DANE.bram,Z=DANE.zbir;let w;
  const swieza=(wzor,stan={})=>startTrackerRound({reactionMax:1,...stan},wzor.cechy.sz);
  const nowa=()=>{w={runda:1,stan:{b:swieza(B),z:swieza(Z)},rany:{b:0,z:0},log:[],atak:false,koniec:'',reakcja:null};notuj(`Runda 1. ${B.nazwa} ma ${B.cechy.sz} segmentów, ${Z.nazwa} ${Z.cechy.sz}.`,'nowa');idz();};
  const notuj=(t,klasa='')=>w.log.unshift({t,klasa});
  const kolej=()=>ktoTeraz(uczestnik('b',B,w.stan.b),uczestnik('z',Z,w.stan.z));
  const wzor=id=>id==='b'?B:Z;
  function cios(kto,{unik=0,opis=''}={}){
    const a=wzor(kto),dr=kto==='b'?'z':'b',d=wzor(dr),cel=celAtaku(a,d.obrona+5*unik),rzut=rollD100().rawRoll,r=rodzaj(rzut,cel);
    if(r==='p'||r==='kp'){notuj(`${opis}${a.nazwa} chybia: rzut ${rzut}, cel ${cel}.`);return;}
    const bonus=punktyBonusowe(r),o=obrazenia(a,d,{bonus});w.rany[dr]+=o.rany;
    notuj(`${opis}${a.nazwa} trafia: rzut ${rzut}, cel ${cel}${bonus?`, ${NAZWA_WYNIKU[r].toLowerCase()} i ${bonus} dodatkowe kości`:''}. ${o.wynik} obrażeń, ${o.rany?ranT(o.rany):'bez Rany'}.`,o.rany?'krew':'');
    if(w.rany[dr]>=d.cechy.zyw)w.koniec=dr==='z'?'Zbój otrzymał tyle Ran, ile wynosi jego Żywotność. Koniec walki.':'Bram otrzymał tyle Ran, ile wynosi jego Żywotność, i jest w stanie śmiertelnym. Koniec walki.';
  }
  function zaplac(id,koszt,tryb='n'){const x=applyTrackerAction(w.stan[id],koszt,tryb);if(x.ok)w.stan[id]=x.state;return x;}
  /** Prowadzi walkę do miejsca, w którym decyzja należy do gracza. */
  function idz(){
    for(let i=0;i<20&&!w.koniec;i++){
      const kto=kolej();
      if(!kto){
        w.runda++;w.stan={b:swieza(B,w.stan.b),z:swieza(Z,w.stan.z)};
        notuj(`Runda ${w.runda}. Segmenty odnawiają się do wartości SZ.${w.stan.b.transferSegments?` Bram ma przeniesione ${segm(w.stan.b.transferSegments)}.`:''}`,'nowa');continue;
      }
      if(w.stan[kto].longReady){w.stan[kto]={...w.stan[kto],longReady:false,done:false};cios(kto,{opis:'Akcja Długa opłacona. '});continue;}
      if(kto==='b')break;
      const op=Z.op;
      if(effectiveSegments(w.stan.z)<op){w.stan.z=applyTrackerPass(w.stan.z).state;notuj('Zbój ma za mało segmentów na atak. Zgłasza PAS i może wykonać Unik.');continue;}
      zaplac('z',op);w.reakcja=true;notuj(`Zbój atakuje. Koszt: ${segm(op)}.`);break;
    }
    rysuj();
  }
  /** Zbój wydaje na Unik to, co zostało mu po własnym ciosie. */
  function unikZboja(){const s=w.stan.z,u=Math.min(4,effectiveSegments(s));return effectiveSegments(s)<Z.op&&applyTrackerReaction(s,u).ok?u:0;}
  function atakBrama(tryb){
    const x=zaplac('b',B.op,tryb);if(!x.ok)return;
    if(tryb==='l'){notuj(`Bram rozpoczyna Akcję Długą. Opłacono ${x.cost}, pozostało ${x.state.longDebt}. Do jej zakończenia nie może reagować.`);return idz();}
    const unik=unikZboja();
    if(unik){w.stan.z=applyTrackerReaction(w.stan.z,unik).state;notuj(`Zbój wykonuje Unik za ${segm(unik)}: +${5*unik} Obrony.`);}
    cios('b',{unik,opis:x.cost<B.op?`Przeniesienie obniża koszt do ${x.cost}. `:''});idz();
  }
  function reakcja(rodz,ile=0){
    w.reakcja=null;
    if(rodz==='unik'){w.stan.b=applyTrackerReaction(w.stan.b,ile).state;notuj(`Bram wykonuje Unik za ${segm(ile)}: +${5*ile} Obrony.`);cios('z',{unik:ile});}
    else if(rodz==='parowanie'){
      w.stan.b=applyTrackerReaction(w.stan.b,kosztParowania(B)).state;const cel=celParowania(B,Z),rzut=rollD100().rawRoll,r=rodzaj(rzut,cel);
      if(r==='p'||r==='kp'){notuj(`Bram nie paruje ataku: rzut ${rzut}, cel ${cel}.`);cios('z');}
      else{notuj(`Bram paruje: rzut ${rzut}, cel ${cel}. Atak zatrzymany.`);if(r==='b')cios('b',{opis:'Darmowy kontratak. '});}
    }else cios('z');
    idz();
  }
  const liscie=(s,wz)=>{
    const wolne=effectiveSegments(s),pula=wz.cechy.sz;
    return `<div class="liscie" role="img" aria-label="Zostało ${segm(wolne)} z ${pula}">${Array.from({length:pula},(_,i)=>`<i class="${i<wolne?'ma':i<wolne+s.reservedSZ?'reakcja':''}"></i>`).join('')}${Array.from({length:s.transferSegments},()=>'<i class="przeniesiony"></i>').join('')}</div>`;
  };
  const plyta=(id,teraz)=>{const x=wzor(id),s=w.stan[id],z=[];
    if(s.passedThisRound)z.push('PAS');if(s.done)z.push('zakończył działania');if(s.longDebt||s.longReady)z.push(`Akcja Długa, do opłacenia ${s.longDebt}`);if(s.transferSegments)z.push(`przeniesione: ${s.transferSegments}`);z.push(s.reactionLeft?'reakcja dostępna':'reakcja wykorzystana');
    return `<div class="wojak${teraz?' teraz':''}"><h3>${x.nazwa}</h3><p class="ile"><b>${effectiveSegments(s)}</b> ${odm(effectiveSegments(s),'segment','segmenty','segmentów')}</p>${liscie(s,x)}<div class="rany-rzad" role="img" aria-label="Rany: ${w.rany[id]} z ${x.cechy.zyw}">${Array.from({length:x.cechy.zyw},(_,i)=>`<i class="${i<w.rany[id]?'rana':''}"></i>`).join('')}<span>Rany ${w.rany[id]} z ${x.cechy.zyw}</span></div><p class="stany">${z.join(', ')}</p></div>`;};
  const akcja=(kod,nazwa,opis,wyl=false)=>`<button type="button" class="akcja" data-a="${kod}"${wyl?' disabled':''}><b>${nazwa}</b><span>${opis}</span></button>`;
  function rysuj(){
    const teraz=w.koniec||w.reakcja?'':kolej(),b=w.stan.b,wolne=effectiveSegments(b);
    $('#w-runda').textContent=`Runda ${w.runda}`;
    $('#w-szranki').innerHTML=plyta('b',teraz==='b')+plyta('z',!!w.reakcja);
    let h='';
    if(w.koniec)h=`<p class="wynik"><b>${w.koniec}</b></p>`;
    else if(w.reakcja){
      const max=Math.min(4,wolne),moze=b.reactionLeft>0&&!b.longDebt&&!b.longReady&&!b.done&&wolne>0,szansa=u=>proc(rozklad(celAtaku(Z,B.obrona+5*u)).sukces),kp=kosztParowania(B);
      h=`<p><b>Zbój atakuje.</b> ${moze?'Zadeklaruj reakcję przed rzutem.':b.longDebt||b.longReady?'Bram wykonuje Akcję Długą i nie może reagować.':b.reactionLeft?'Bram nie ma segmentów na reakcję.':'Bram wykorzystał już reakcję w tej rundzie.'}</p><div class="akcje">${akcja('nic','Bez reakcji',`szansa trafienia: ${szansa(0)}`)}${moze?Array.from({length:max},(_,i)=>akcja('unik'+(i+1),`Unik za ${i+1}`,`szansa trafienia: ${szansa(i+1)}`)).join('')+akcja('parowanie',`Parowanie za ${kp}`,`szansa powodzenia: ${proc(rozklad(celParowania(B,Z)).sukces)}`,kp>wolne):''}</div>`;
    }else{
      const koszt=b.transferSegments?Math.max(2,B.op-b.transferSegments):B.op,stac=koszt<=wolne;
      h=`<p><b>Działa Bram.</b> ${wolne>Z.cechy.sz||effectiveSegments(w.stan.z)<wolne?'Ma najwięcej segmentów.':'Liczba segmentów jest równa, ale Bram ma wyższą Zręczność.'} ${stac?'':`Atak kosztuje ${koszt}, a pozostało ${wolne}.`}</p><div class="akcje">${akcja('atak',`Atak mieczem za ${koszt}`,stac?`szansa trafienia: ${proc(rozklad(celAtaku(B,Z.obrona+5*unikZboja())).sukces)}${unikZboja()?' (Zbój wykona Unik)':''}, pozostanie ${wolne-koszt}`:'za mało segmentów',!stac)}${stac?'':akcja('dluga','Akcja Długa',`teraz ${wolne}, do opłacenia ${koszt-wolne}, bez reakcji`)}${akcja('przenies','Przeniesienie',`${segm(wolne)} na następną rundę, bez reakcji`)}${akcja('pas','PAS',`${segm(wolne)} na reakcję`)}</div>`;
    }
    $('#w-decyzja').innerHTML=h;
    $('#w-kronika').innerHTML=w.log.slice(0,14).map(x=>`<li class="${x.klasa}">${x.t}</li>`).join('');
  }
  $('#w-decyzja').onclick=e=>{
    const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
    if(a==='atak')atakBrama('n');else if(a==='dluga')atakBrama('l');
    else if(a==='pas'){w.stan.b=applyTrackerPass(w.stan.b).state;notuj('Bram zgłasza PAS. Może jeszcze zareagować.');idz();}
    else if(a==='przenies'){const x=zaplac('b',0,'c');notuj(`Bram przenosi ${segm(x.cost)} na następną rundę.`);idz();}
    else reakcja(a==='nic'?'nic':a.startsWith('unik')?'unik':'parowanie',Number(a.slice(4))||0);
    $('#w-decyzja .akcja:not(:disabled)')?.focus({preventScroll:true});
  };
  $('#w-nowa').onclick=nowa;nowa();
}

/* ── cios na części ── */
{
  const B=DANE.bram,Z=DANE.zbir;
  $('#c-wzor').innerHTML=`${ceil10(B.cechy.per)} + ${B.cechy.bgl}, czyli <b>${ceil10(B.cechy.per)+B.cechy.bgl}</b> przed odjęciem Obrony. Przeciwko Zbójowi o Obronie ${Z.obrona} cel wynosi <b>${celAtaku(B,Z.obrona)}</b>.`;
  const p=B.progi;$('#c-odp').innerHTML=`Odporność Fizyczną, która daje +${p.passive-2}, oraz talent Wytrzymały (+2). Jego progi wynoszą ${p.minimum}, ${p.baseI+p.passive} i ${p.baseII+p.passive}.`;
  const zakres={};for(let n=1;n<=100;n++){const m=pickHitLocation(n,true);(zakres[m]??=[n,n])[1]=n;}
  const miejsca=on=>{$('#c-miejsca').innerHTML=Object.entries(zakres).map(([m,[a,b]])=>`<div class="${m===on?'on':''}" style="flex:${b-a+1}"><b>${DANE.miejsca[m]}</b><span>${a}–${b}</span></div>`).join('');};
  miejsca();
  $('#c-rzut').onclick=()=>{
    const cel=celAtaku(Z,B.obrona),rzut=rollD100().rawRoll,r=rodzaj(rzut,cel),kroki=[`<b>Trafienie.</b> ${ceil10(Z.cechy.per)} + ${Z.cechy.bgl} − ${B.obrona} daje cel ${cel}. Rzut ${rzut}: ${NAZWA_WYNIKU[r].toLowerCase()}.`];
    if(r==='p'||r==='kp'){miejsca();kroki.push('<b>Koniec ataku.</b> Chybienie nie zadaje obrażeń.');}
    else{
      const m=pickHitLocation(rzut),bonus=punktyBonusowe(r),o=obrazenia(Z,B,{bonus});miejsca(m);
      kroki.push(`<b>Miejsce trafienia.</b> Wynik ${rzut} po odwróceniu: ${dwieCyfry(reverseD100(rzut))==='00'?100:dwieCyfry(reverseD100(rzut))}, ${DANE.miejsca[m].toLowerCase()}.`,
        `<b>Kości.</b> Topór zadaje ${Z.kosci}k10.${bonus?` Punkty Bonusowe: +${bonus}k10.`:''} Pancerz Brama odejmuje ${o.zabrane}, pozostaje ${o.rzut.length}k10.`,
        `<b>Obrażenia.</b> <span class="kosci male">${o.rzut.map((n,i)=>kosc(n,o.licza[i]?'':'nic')).join('')}</span> Suma: ${o.wynik}.${o.rzut.some((n,i)=>!o.licza[i])?' Średnia Zbroja ignoruje jedynki.':''}`,
        `<b>Progi.</b> Progi Brama: ${p.minimum}, ${p.baseI+p.passive} i ${p.baseII+p.passive}. Wynik: ${o.rany?ranT(o.rany):'brak Ran'}.`);
    }
    $('#c-przebieg').innerHTML=kroki.map(x=>`<li>${x}</li>`).join('');tocz($('#c-przebieg'));
  };
  const st={zyw:9,obr:17};
  const rysuj=()=>{
    const g=[Math.ceil(st.zyw/2),2*st.zyw,3*st.zyw],n=thresholdWounds(st.obr,{baseI:g[1],baseII:g[2],life:st.zyw}),max=4*st.zyw;
    $('#r-zyw-liczba').textContent=st.zyw;$('#r-obr-liczba').textContent=st.obr;
    $('#r-progi').innerHTML=`<div class="tor"><i style="width:${Math.min(100,100*st.obr/max)}%"></i>${g.map((x,i)=>`<em class="${st.obr>=x?'przebity':''}" style="left:${100*x/max}%"><b>${x}</b><span>${ranT(i+1)}</span></em>`).join('')}</div>`;
    $('#r-wynik').innerHTML=`<b>${n?ranT(n):'Brak Ran'}.</b> ${st.obr} obrażeń przy Żywotności ${st.zyw}. Progi: połowa ŻYW to ${g[0]}, dwukrotność ${g[1]}, trzykrotność ${g[2]}.`;
  };
  $('#r-zyw').oninput=e=>{st.zyw=Number(e.target.value);rysuj();};$('#r-obr').oninput=e=>{st.obr=Number(e.target.value);rysuj();};rysuj();
}

/* ── tworzenie postaci ── */
const SWIEZY={krok:0,rasa:'',plec:'M',arch:'',sciezka:'',rzuty:{},rasowy:'',tryb:'arch',archetypowy:'',ogolne:[],bron:'',zbroja:'',imie:'',dosw:'',los:0};
const OPIS_ARCH={wojownik:'Specjalizuje się w walce wręcz i noszeniu pancerza.',lowca:'Specjalizuje się w walce na dystans i skradaniu.',polmag:'Rzuca zaklęcia. Zamiast pancerza chroni go Aura.',kaplan:'Sprowadza cuda swojego bóstwa: leczy, chroni i karze.'};
const mojaSciezka=s=>DANE.sciezki.find(x=>x.rasa===s.rasa&&x.nazwa===s.sciezka);
{
  let s={...SWIEZY,...(pamiec.szkic||{})};
  const KROKI=['Rasa','Archetyp','Ścieżka','Cechy','Talenty','Ekwipunek','Imię','Karta'];
  const rasa=()=>DANE.rasy.find(r=>r.id===s.rasa),arch=()=>DANE.archetypy.find(a=>a.id===s.arch);
  const karta=(kod,w,nazwa,opis,on)=>`<button type="button" class="karta" data-${kod}="${czysty(w)}" aria-pressed="${on}"><b>${nazwa}</b>${opis?`<span>${opis}</span>`:''}</button>`;
  const brak=()=>[
    !s.rasa&&'Wybierz rasę.',!s.arch&&'Wybierz archetyp.',!s.sciezka&&'Wybierz Ścieżkę Życia.',Object.keys(s.rzuty).length<8&&'Rzuć na wszystkie cechy.',
    !s.rasowy?'Wybierz talent rasowy.':s.tryb==='arch'?!s.archetypowy&&'Wybierz talent archetypowy.':s.ogolne.length<2&&'Wybierz dwa talenty ogólne.',
    arch()?.bojowy&&(!s.bron?'Wybierz broń.':!s.zbroja&&'Wybierz zbroję.'),!s.imie.trim()&&'Wpisz imię postaci.',false][s.krok]||'';
  const cechaMax=x=>CECHY.slice().sort((a,b)=>x.cechy[b]-x.cechy[a]).slice(0,3).map(c=>`${SKROT[c]} +${x.cechy[c]}`).join(', ');
  const talentKarta=(t,kod,on)=>karta(kod,t.nazwa,t.nazwa,czysty(t.opis),on);
  const widoki=[
    ()=>`<h2>Wybór rasy</h2><p>Rasa określa podstawowe wartości cech, Szybkość i Jestestwo, czyli wrodzoną właściwość postaci.</p><div class="rzadek" role="group" aria-label="Płeć"><button type="button" class="lisc" data-plec="M" aria-pressed="${s.plec==='M'}">Mężczyzna</button><button type="button" class="lisc" data-plec="K" aria-pressed="${s.plec==='K'}">Kobieta</button></div><div class="karty">${DANE.rasy.map(r=>karta('rasa',r.id,r.nazwa,r.jestestwo,s.rasa===r.id)).join('')}</div>`,
    ()=>`<h2>Wybór archetypu</h2><p>Archetyp określa Biegłość, podstawową Obronę, premię do Szybkości i dostępne talenty. Archetypy dostępne dla rasy ${rasa().nazwa}:</p><div class="karty">${DANE.archetypy.filter(a=>DANE.sciezki.some(x=>x.rasa===s.rasa&&x.arch===a.id)).map(a=>karta('arch',a.id,a.nazwa,`${OPIS_ARCH[a.id]}<br>Biegłość ${a.bgl}, Obrona ${a.obrona}, +${a.sz} Szybkości`,s.arch===a.id)).join('')}</div>`,
    ()=>`<h2>Wybór Ścieżki Życia</h2><p>Ścieżka Życia zwiększa cechy i określa, o ile będą rosły podczas rozwoju postaci.</p><div class="karty">${DANE.sciezki.filter(x=>x.rasa===s.rasa&&x.arch===s.arch).map(x=>karta('sciezka',x.nazwa,x.nazwa,`Najwyższe premie: ${cechaMax(x)}`,s.sciezka===x.nazwa)).join('')}</div>`,
    ()=>{const x=mojaSciezka(s),b=rasa().cechy[s.plec],w=policzPostac(s).cechy;
      return `<h2>Rzuty na cechy</h2><p>Wartość cechy to suma rasy, Ścieżki Życia i rzutu 1k10. Na Żywotność rzuca się 1k3. Rzutów nie powtarza się.</p><button type="button" class="ostrze-przycisk" id="k-rzuty"${Object.keys(s.rzuty).length===8?' disabled':''}>Rzuć na wszystkie</button><div class="przewin"><table class="skladowe"><thead><tr><th>Cecha</th><th>Rasa</th><th>Ścieżka</th><th>Rzut</th><th>Razem</th></tr></thead><tbody>${['zyw',...CECHY].map(c=>`<tr><th>${DANE.nazwy[c]}</th><td>${b[c]}</td><td>+${c==='zyw'?x.zyw:x.cechy[c]}</td><td>${s.rzuty[c]?`+${s.rzuty[c]}`:`<button type="button" class="lisc maly" data-rzuc="${c}">1k${c==='zyw'?3:10}</button>`}</td><td><b>${s.rzuty[c]?w[c]:'?'}</b></td></tr>`).join('')}<tr><th>Szybkość</th><td>${b.sz}</td><td colspan="2">+${arch().sz} z archetypu</td><td><b>${w.sz}</b></td></tr></tbody></table></div>`;},
    ()=>`<h2>Talenty początkowe</h2><h3>Talent rasowy</h3>${rasa().darmowaSkora?'<p>Rasa zapewnia dodatkowo talent Mocna Skóra.</p>':''}<div class="karty">${rasa().talenty.map(t=>talentKarta(t,'rasowy',s.rasowy===t.nazwa)).join('')}</div><h3>Talent archetypowy lub dwa ogólne</h3><div class="rzadek" role="group" aria-label="Rodzaj talentu"><button type="button" class="lisc" data-tryb="arch" aria-pressed="${s.tryb==='arch'}">1 talent archetypowy</button><button type="button" class="lisc" data-tryb="ogolne" aria-pressed="${s.tryb==='ogolne'}">2 talenty ogólne</button></div><div class="karty przewijane">${s.tryb==='arch'?arch().talenty.map(t=>talentKarta(t,'archetypowy',s.archetypowy===t.nazwa)).join(''):DANE.ogolne.map(t=>talentKarta(t,'ogolny',s.ogolne.includes(t.nazwa))).join('')}</div>${['human','olag'].includes(s.rasa)?`<p>${s.rasa==='human'?'Dwa dodatkowe talenty ogólne':'Dodatkowy talent ogólny'} losuje kreator w Foundry.</p>`:''}${s.arch==='kaplan'?'<p>Kapłan wybiera także bóstwo i otrzymuje jego talent. Wyboru dokonuje się w kreatorze w Foundry.</p>':''}`,
    ()=>arch().bojowy?`<h2>Ekwipunek początkowy</h2><p>Kości określają obrażenia broni, a OP koszt ataku w segmentach. Postać ma ${segm(policzPostac(s).cechy.sz)} na rundę.</p><h3>Broń</h3><div class="karty broni">${DANE.bron.map(b=>karta('bron',b.nazwa,b.nazwa,`${b.kosci}, OP ${b.op}${b.przeladowanie?`, przeładowanie ${b.przeladowanie}`:''}<br>${b.cechy.join(', ')}`,s.bron===b.nazwa)).join('')}</div><h3>Zbroja</h3><div class="karty">${DANE.zbroje.map(z=>karta('zbroja',z.nazwa,z.nazwa,`Pancerz ${z.pancerz}, Obrona ${znak(z.obrona)}`,s.zbroja===z.nazwa)).join('')}</div><p>Broń dwuręczna zajmuje obie ręce, a postać dostaje do niej schowany Sztylet. Do łuku ma 12 strzał, do kuszy 12 bełtów. Postać z bronią jednoręczną może w kreatorze w Foundry otrzymać także drugą broń albo tarczę.</p>`
      :`<h2>Ekwipunek początkowy</h2><p>${arch().nazwa} rozpoczyna grę w szatach, które nie blokują Aury, i ze Źródłem Mocy. Właściwość Źródła wybiera się w kreatorze w Foundry.</p>`,
    ()=>`<h2>Imię i Doświadczenie</h2><label class="pole">Imię<input id="k-imie" maxlength="40" value="${czysty(s.imie)}" autocomplete="off"></label><label class="pole">Doświadczenie<input id="k-dosw" maxlength="80" value="${czysty(s.dosw)}" placeholder="na przykład: trzy zimy na szlaku kupieckim" autocomplete="off"></label><p>Doświadczenie opisuje w kilku słowach przeszłość postaci. Jeżeli dotyczy wykonywanego testu, MG może przyznać Ułatwienie albo premię.</p>`,
    ()=>{const w=policzPostac(s),a=arch();
      return `<div class="gotowa"><h2>${czysty(s.imie)}</h2><p>${rasa().nazwa}, ${a.nazwa}, ${s.sciezka}</p>${s.dosw?`<p><b>Doświadczenie:</b> ${czysty(s.dosw)}</p>`:''}<div class="piora">${piora(w.cechy)}</div>${trojka(w.cechy)}<dl class="cennik"><div><dt>${w.obrona}</dt><dd>Obrona${a.bojowy?' z ekwipunkiem':''}</dd></div><div><dt>${w.trafienie}</dt><dd>Trafienie (przed odjęciem Obrony celu)</dd></div><div><dt>${s.los}</dt><dd>${odm(s.los,'Punkt Losu','Punkty Losu','Punktów Losu')} (1 + 1k3)</dd></div><div><dt>100</dt><dd>EXP początkowe</dd></div></dl><p><b>Talenty:</b> ${[...(rasa().darmowaSkora?['Mocna Skóra']:[]),s.rasowy,...(s.tryb==='arch'?[s.archetypowy]:s.ogolne)].join(', ')}.${w.bron?` <b>Broń:</b> ${w.bron.nazwa}, ${w.bron.kosci}, OP ${w.bron.op}. <b>Zbroja:</b> ${w.zbroja.nazwa}.`:''}</p><p>Karta nie uwzględnia premii z talentów. W Foundry system dolicza je samodzielnie.</p><a class="ostrze-przycisk" href="#rozwoj">Przejdź do rozwoju postaci</a></div>`;}
  ];
  const rysuj=()=>{
    if(s.krok===7){s.los||=1+suma(k(1,3));pamiec.gotowa={...s};}
    pamiec.szkic=s;zapisz();
    $('#k-kroki').innerHTML=KROKI.map((n,i)=>`<li${i===s.krok?' aria-current="step"':i<s.krok?' class="zrobiony"':''}>${n}</li>`).join('');
    $('#k-krok').innerHTML=widoki[s.krok]();stopka();
  };
  const stopka=()=>{const b=brak();$('#k-wstecz').hidden=!s.krok;$('#k-dalej').textContent=s.krok===7?'Stwórz kolejną postać':s.krok===6?'Pokaż kartę':'Dalej';$('#k-dalej').className=s.krok===7?'lisc':'ostrze-przycisk';$('#k-dalej').disabled=!!b;$('#k-brak').textContent=b;};
  const zmiana=(p)=>{const y=scrollY;s={...s,...p};rysuj();scrollTo(0,y);};
  const doGory=()=>{$('#stol-postac').scrollIntoView({block:'start'});$('#k-krok h2').tabIndex=-1;$('#k-krok h2').focus({preventScroll:true});};
  $('#k-krok').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset,wroc=Object.entries(d)[0];
    if(d.plec)zmiana({plec:d.plec});
    else if(d.rasa)zmiana(d.rasa===s.rasa?{}:{rasa:d.rasa,arch:'',sciezka:'',rasowy:'',archetypowy:''});
    else if(d.arch)zmiana(d.arch===s.arch?{}:{arch:d.arch,sciezka:'',archetypowy:''});
    else if(d.sciezka)zmiana({sciezka:d.sciezka});
    else if(d.rzuc)zmiana({rzuty:{...s.rzuty,[d.rzuc]:suma(k(1,d.rzuc==='zyw'?3:10))}});
    else if(b.id==='k-rzuty')zmiana({rzuty:Object.fromEntries(['zyw',...CECHY].map(c=>[c,s.rzuty[c]||suma(k(1,c==='zyw'?3:10))]))});
    else if(d.rasowy)zmiana({rasowy:d.rasowy});else if(d.tryb)zmiana({tryb:d.tryb});else if(d.archetypowy)zmiana({archetypowy:d.archetypowy});
    else if(d.ogolny)zmiana({ogolne:s.ogolne.includes(d.ogolny)?s.ogolne.filter(x=>x!==d.ogolny):[...s.ogolne,d.ogolny].slice(-2)});
    else if(d.bron)zmiana({bron:d.bron});else if(d.zbroja)zmiana({zbroja:d.zbroja});
    if(wroc)$$(`#k-krok [data-${wroc[0]}]`).find(x=>x.dataset[wroc[0]]===wroc[1])?.focus({preventScroll:true});
  };
  $('#k-krok').oninput=e=>{if(e.target.id==='k-imie')s.imie=e.target.value;if(e.target.id==='k-dosw')s.dosw=e.target.value;pamiec.szkic=s;zapisz();stopka();};
  $('#k-dalej').onclick=()=>{if(brak())return;if(s.krok===7)s={...SWIEZY};else{s={...s,krok:s.krok+1};if(s.krok===7)pamiec.rozwoj=null;}rysuj();if(s.krok===7)rysujRozwoj();doGory();};
  $('#k-wstecz').onclick=()=>{s={...s,krok:s.krok-1};rysuj();doGory();};
  $('#k-punkty').textContent=`${DANE.punkty.pula} punktów (najwyżej ${DANE.punkty.max} na cechę, a ŻYW zawsze +${DANE.punkty.zyw})`;
  queueMicrotask(rysuj);
}

/* ── rozwój ── */
let rysujRozwoj;
{
  let wybrane=[],komunikat='';
  const kto=()=>{
    const g=pamiec.gotowa,sc=g&&mojaSciezka(g);
    if(sc){const a=DANE.archetypy.find(x=>x.id===g.arch);return{imie:g.imie,moja:true,cechy:policzPostac(g).cechy,sciezka:sc,talenty:[a.talenty.find(t=>t.nazwa===g.archetypowy)||a.talenty[0],DANE.ogolne.find(t=>t.nazwa==='Żywotny'),DANE.ogolne.find(t=>t.nazwa==='Szybki')],ma:g.tryb==='arch'?{[g.archetypowy]:1}:Object.fromEntries(g.ogolne.map(n=>[n,1]))};}
    const a=DANE.archetypy.find(x=>x.id==='wojownik');
    return{imie:DANE.bram.nazwa,cechy:DANE.bram.cechy,sciezka:DANE.sciezki.find(x=>x.nazwa===DANE.bram.sciezka),talenty:[a.talenty.find(t=>t.nazwa==='Mistrz Broni'),DANE.ogolne.find(t=>t.nazwa==='Żywotny'),DANE.ogolne.find(t=>t.nazwa==='Szybki')],ma:{}};
  };
  rysujRozwoj=()=>{
    const p=kto(),st=pamiec.rozwoj||(pamiec.rozwoj={...NOWY_ROZWOJ,kupione:{},talenty:{...p.ma}});zapisz();
    const tier=tierFromLevel(st.poziom),limit=statUpgradeLimit(tier),w=poRozwoju(p.cechy,p.sciezka,st),dodatek=levelBenefits(st.poziom);
    wybrane=wybrane.filter(c=>wolnoRozwinac(st,p.sciezka,c));
    $('#x-kto').textContent=p.moja?`Ćwiczenie dotyczy postaci: ${p.imie}.`:`Ćwiczenie dotyczy Brama. Po stworzeniu własnej postaci w poprzednim rozdziale ćwiczenie obejmie właśnie ją.`;
    $('#x-panel').innerHTML=`<div class="stan-rozwoju"><div><b>${st.exp}</b><span>EXP do wydania</span></div><div><b>${st.poziom}</b><span>Poziom</span></div><div><b>T${tier}</b><span>Tier</span></div><div><b>${st.sesje}</b><span>${odm(st.sesje,'sesja','sesje','sesji')}</span></div></div>
    <ol class="poziomy" aria-label="Poziomy i Tiery">${Array.from({length:11},(_,i)=>{const n=i+1;return `<li class="t${tierFromLevel(n)}${n<=st.poziom?' ma':''}${[3,6,11].includes(n)?' kamien':''}"${n===st.poziom?' aria-current="true"':''}>${n}</li>`;}).join('')}</ol>
    <div class="rzadek"><button type="button" class="ostrze-przycisk" data-x="sesja">Koniec sesji: +100 EXP</button><button type="button" class="lisc" data-x="poziom"${st.poziom<11?'':' disabled'}>MG przyznaje Poziom</button><button type="button" class="lisc" data-x="zeruj">Wyzeruj</button></div>
    <p class="wynik" id="x-komunikat" aria-live="polite">${komunikat||'Nowa postać ma 100 EXP do wydania.'}</p>
    ${trojka(w,{zyw:`Żywotność${dodatek.zyw?` (+${dodatek.zyw})`:''}`,sz:`Szybkość${dodatek.speed?` (+${dodatek.speed})`:''}`,bgl:`Biegłość${dodatek.bgl?` (+${dodatek.bgl})`:''}`})}
    <h3>Pakiet cech za 50 EXP</h3><p>Wybierz trzy różne cechy. Limit rozwinięć cechy w Tierze ${tier}: ${limit}.</p>
    <div class="piora wybor">${CECHY.map(c=>`<button type="button" class="pioro ${c}${wybrane.includes(c)?' on':''}" data-x="cecha" data-c="${c}" aria-pressed="${wybrane.includes(c)}"${wolnoRozwinac(st,p.sciezka,c)?'':' disabled'}><abbr title="${DANE.nazwy[c]}">${SKROT[c]}</abbr><b>${w[c]}</b><span>+${p.sciezka.przyrost[c]}<br>${st.kupione[c]||0} z ${limit}</span></button>`).join('')}</div>
    <button type="button" class="ostrze-przycisk" data-x="pakiet"${wybrane.length===3&&st.exp>=50?'':' disabled'}>${st.exp<50?'Za mało EXP':wybrane.length===3?'Rozwiń trzy cechy':`Wybrano ${wybrane.length} z 3`}</button>
    <h3>Talenty</h3><div class="karty">${p.talenty.map(t=>{const r=st.talenty[t.nazwa]||0,n=t.rangi[r],zaWysoki=n&&n.tier>tier;return `<button type="button" class="karta" data-x="talent" data-t="${t.nazwa}"${!n||zaWysoki||n.koszt>st.exp?' disabled':''}><b>${t.nazwa}, ranga ${r}</b><span>${czysty(t.opis)}</span><em>${!n?'Najwyższa ranga':zaWysoki?`Następna ranga od Tieru ${n.tier}`:`Ranga ${r+1}: ${n.koszt} EXP${n.koszt>st.exp?`, brakuje ${n.koszt-st.exp}`:''}`}</em></button>`;}).join('')}</div><p>Pełna lista talentów i ich wymagań znajduje się na karcie postaci w Foundry.</p>`;
  };
  $('#x-panel').onclick=e=>{
    const b=e.target.closest('[data-x]');if(!b)return;const p=kto(),st=pamiec.rozwoj,x=b.dataset.x;let nowy=st;
    if(x==='sesja'){nowy={...st,exp:st.exp+100,sesje:st.sesje+1};komunikat='<b>+100 EXP.</b>';}
    else if(x==='poziom'){nowy={...st,poziom:st.poziom+1};const n=nowy.poziom,t=tierFromLevel(n);komunikat=`<b>Poziom ${n}.</b> +1 ŻYW, +10 BGŁ, +10 Obrony${[3,6,11].includes(n)?', +1 SZ, nowe Doświadczenie i Cecha Specjalna':''}. EXP bez zmian.${t>tierFromLevel(st.poziom)?` Postać osiąga Tier ${t}. Limit rozwinięć cechy: ${statUpgradeLimit(t)}.`:''}`;}
    else if(x==='zeruj'){nowy=null;komunikat='';wybrane=[];}
    else if(x==='cecha'){const c=b.dataset.c;wybrane=wybrane.includes(c)?wybrane.filter(y=>y!==c):[...wybrane,c].slice(-3);}
    else if(x==='pakiet'){const n=kupPakiet(st,p.sciezka,wybrane);if(n){nowy=n;komunikat=`<b>−50 EXP.</b> ${wybrane.map(c=>`${SKROT[c]} +${p.sciezka.przyrost[c]}`).join(', ')}.`;wybrane=[];}}
    else if(x==='talent'){const n=kupRange(st,p.talenty.find(t=>t.nazwa===b.dataset.t));if(n){komunikat=`<b>−${st.exp-n.exp} EXP.</b> ${b.dataset.t}: ranga ${n.talenty[b.dataset.t]}.`;nowy=n;}}
    pamiec.rozwoj=nowy;rysujRozwoj();
    const sel=x==='cecha'?`[data-c="${b.dataset.c}"]`:x==='talent'?`[data-t="${b.dataset.t}"]`:`[data-x="${x}"]`,f=$('#x-panel '+sel);(f&&!f.disabled?f:$('#x-panel [data-x="sesja"]')).focus({preventScroll:true});
  };
  rysujRozwoj();
}

/* ── ściąga ── */
$('#s-bron').innerHTML='<thead><tr><th>Broń</th><th>Obrażenia</th><th>OP</th><th>Ręce</th><th>Cechy</th></tr></thead><tbody>'+DANE.bron.map(b=>`<tr><th>${b.nazwa}</th><td>${b.kosci}</td><td>${b.op}${b.przeladowanie?` + ${b.przeladowanie} za przeładowanie`:''}</td><td>${String(b.rece).replace('.',',')}</td><td>${b.cechy.join(', ')}</td></tr>`).join('')+'</tbody>';
$('#s-od-nowa').onclick=()=>{try{localStorage.removeItem(KLUCZ);}catch{}location.hash='poczatek';location.reload();};

pytania();postep();pokazRozdzial(location.hash.slice(1),{przewin:false});
