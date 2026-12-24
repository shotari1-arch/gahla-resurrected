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
    {p:'Cel to 60, na kościach 28. Co się dzieje?',o:['Porażka','Sukces','Sukces z bonusem'],d:2,w:'Połowa z 60 to 30, a 28 jest niższe. To sukces z bonusem.'},
    {p:'MG mówi: „ciemno, −20 do testu”. Masz Percepcję 42. Co robisz?',o:['Rzucam i dodaję 20 do kości','Szukam wyniku 22 lub mniej','Rzucam dwa razy'],d:1,w:'Modyfikator zmienia cel: 42 − 20 = 22. Kości nie ruszasz.'}],
  ulatwienie:[
    {p:'Masz Utrudnienie, a na kościach 38. Jaki wynik się liczy?',o:['38','83','Rzucam ponownie'],d:1,w:'Odbiciem 38 jest 83. Utrudnienie bierze wyższy, czyli 83.'},
    {p:'Masz dwa Ułatwienia i jedno Utrudnienie. Jak rzucasz?',o:['Z Ułatwieniem','Zwykle','Trzy razy'],d:0,w:'Jedna para się znosi i zostaje jedno Ułatwienie.'}],
  segmenty:[
    {p:'Zostały ci 3 segmenty, twój cios kosztuje 6, a SZ masz 9. Co pozwoli ci uderzyć dwa razy w następnej rundzie i zachować reakcję?',o:['PAS','Przeniesienie','Akcja Długa'],d:1,w:'Przeniesione 3 obniżają pierwszy cios do 3. 3 + 6 = 9, czyli dokładnie twoja Szybkość. Akcja Długa też pozwoli uderzyć dwa razy, ale zabierze reakcję.'},
    {p:'Zbój rzucił już na trafienie i wypadło mu 12. Czy możesz teraz zrobić Unik?',o:['Tak, mam segmenty','Nie, reakcję deklaruje się przed rzutem'],d:1,w:'Najpierw decydujesz o reakcji, potem atakujący rzuca.'}],
  cios:[
    {p:'Atak trafia rzutem 80. W co?',o:['Prawa noga','Głowa','Lewa ręka'],d:1,w:'80 odwrócone to 08, a 1–9 to głowa.'},
    {p:'Masz ŻYW 8 i Odporność poniżej 10. Dostajesz 15 obrażeń. Ile to Ran?',o:['Żadna','1 Rana','2 Rany'],d:1,w:'Progi to 4, 16 i 24. Piętnaście mija tylko pierwszy.'}],
  postac:[
    {p:'Od czego zależy Szybkość nowej postaci?',o:['Od rasy i archetypu','Od rzutu 1k10','Od broni'],d:0,w:'Szybkość to suma rasy i archetypu. Na nią nie rzucasz.'},
    {p:'Bierzesz przy tworzeniu postaci talent archetypowy. Czy z tego samego wyboru dostajesz też ogólne?',o:['Tak, jeszcze dwa','Nie, to jedno albo drugie'],d:1,w:'Bierzesz jeden talent archetypowy albo dwa ogólne. Ludzie i Olagowie dostają dodatkowe ogólne losowo, z rasy.'}],
  rozwoj:[
    {p:'Masz 900 EXP. Czy możesz kupić sobie Poziom?',o:['Tak, jeśli starczy EXP','Nie, Poziom przyznaje MG'],d:1,w:'Poziom jest za kamień milowy w historii i nie kosztuje EXP.'},
    {p:'Jesteś w Tierze 1, a Zręczność została już raz rozwinięta. Co dalej?',o:['Mogę dokupić ją od razu','Czekam na Tier 2, rozwijam inne cechy'],d:1,w:'W Tierze 1 każdą cechę rozwijasz najwyżej raz. W Tierze 2 limit rośnie do 4.'}]
};
const zaliczony=id=>(PYTANIA[id]||[]).every((_,i)=>pamiec.odpowiedzi[id+i]);
const DO_ZALICZENIA=Object.keys(PYTANIA);
function postep(){
  const ile=DO_ZALICZENIA.filter(zaliczony).length;
  $('#postep-znak').style.setProperty('--zar-od',100-100*ile/DO_ZALICZENIA.length+'%');
  $('#postep').textContent=ile===DO_ZALICZENIA.length?'Feniks płonie. Umiesz grać.':ile?`Rozpalone rozdziały: ${ile} z ${DO_ZALICZENIA.length}`:'Odpowiedz na pytania, a feniks zapłonie';
  for(const a of $$('#spis a'))a.classList.toggle('gotowy',DO_ZALICZENIA.includes(a.dataset.id)&&zaliczony(a.dataset.id));
  $('#s-koniec').innerHTML=ile===DO_ZALICZENIA.length?'<b>Wszystkie pytania za tobą.</b> Możesz siadać do stołu.':`<b>Jeszcze ${DO_ZALICZENIA.length-ile} ${odm(DO_ZALICZENIA.length-ile,'rozdział czeka','rozdziały czekają','rozdziałów czeka')} na pytania.</b> Znajdziesz je na końcu każdego rozdziału.`;
}
function pytania(){
  for(const pole of $$('.pytania')){
    const id=pole.dataset.rozdzial;
    pole.innerHTML='<h2>Sprawdź się</h2>'+PYTANIA[id].map((q,i)=>{
      const ok=pamiec.odpowiedzi[id+i];
      return `<fieldset class="pytanie" data-nr="${i}"><legend>${q.p}</legend><div class="rzadek">${q.o.map((o,j)=>`<button type="button" class="lisc${ok&&j===q.d?' dobra':''}" data-odp="${j}">${o}</button>`).join('')}</div><p class="dlaczego" aria-live="polite">${ok?q.w:''}</p></fieldset>`;}).join('');
    pole.onclick=e=>{
      const b=e.target.closest('[data-odp]');if(!b)return;
      const f=b.closest('fieldset'),i=Number(f.dataset.nr),q=PYTANIA[id][i],dobrze=Number(b.dataset.odp)===q.d;
      $$('.lisc',f).forEach(x=>x.classList.remove('dobra','zla'));b.classList.add(dobrze?'dobra':'zla');
      $('.dlaczego',f).textContent=dobrze?'Tak. '+q.w:'Jeszcze nie. Zajrzyj wyżej i spróbuj ponownie.';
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
  const zdanie={ks:'Lepiej się nie dało. MG dorzuca coś ekstra od siebie.',b:'Udało się z nawiązką: szybciej, ciszej albo ładniej.',s:'Udało się.',p:'Nie tym razem. MG mówi, co się dzieje.',kp:'Wszystko poszło źle, i to naraz.'};
  const rysuj=()=>{
    $('#test-cechy').innerHTML=piora(DANE.bram.cechy,{wybor:true,wybrana:st.cecha});
    $('#test-mod').innerHTML=[[-20,'bardzo trudno'],[-10,'trudniej'],[0,'zwyczajnie'],[10,'łatwiej'],[20,'dużo łatwiej']].map(([m,o])=>`<button type="button" class="lisc" data-mod="${m}" aria-pressed="${m===st.mod}"><b>${znak(m)}</b> ${o}</button>`).join('');
    $('#test-cel').textContent=cel();$('#test-skad').textContent=`${SKROT[st.cecha]} ${DANE.bram.cechy[st.cecha]}${st.mod?` ${st.mod>0?'+':'−'} ${Math.abs(st.mod)}`:''}`;
    $('#test-skala').innerHTML=skala(cel(),st.rzut)+legenda;
    $('#test-kosci').innerHTML=st.rzut?paraKosci(st.rzut):kosc('?','dz')+kosc('?');
    const r=st.rzut&&rodzaj(st.rzut,cel()),polowa=Math.ceil(cel()/2);
    $('#test-wynik').className='wynik '+(r||'');
    $('#test-wynik').innerHTML=!st.rzut?`Szukasz wyniku ${cel()} lub niższego.`:`<b>${st.rzut}. ${NAZWA_WYNIKU[r]}.</b> ${{ks:'Wyniki 1–5 to zawsze krytyczny sukces.',kp:'Wyniki 96–100 to zawsze krytyczna porażka.',b:`${st.rzut} mieści się w połowie celu, czyli w ${polowa}.`,s:`${st.rzut} to nie więcej niż ${cel()}, ale więcej niż połowa (${polowa}).`,p:`${st.rzut} to więcej niż ${cel()}.`}[r]} ${zdanie[r]}`;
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
    $('#ul-saldo').textContent=s>0?'Rzucasz z Ułatwieniem: liczy się niższy wynik.':s<0?'Rzucasz z Utrudnieniem: liczy się wyższy wynik.':st.ul?'Ułatwienia i Utrudnienia się zniosły. Zwykły rzut.':'Zwykły rzut: odbicie nie ma znaczenia.';
    const w=d100Result(st.rzut,{advantage:s>0,disadvantage:s<0}),jeszczeRaz=s!==0&&dublet(st.rzut),odb=w.mirrorRoll;
    const strona=(n,opis,liczy)=>`<div class="${liczy&&!jeszczeRaz?'liczy':'odpada'}"><span>${opis}</span><div class="kosci">${paraKosci(n)}</div><b>${n}</b></div>`;
    const surowy=w.effectiveRoll===st.rzut;
    $('#ul-odbicie').innerHTML=strona(st.rzut,'Na kościach',surowy)+'<i class="lustro" aria-hidden="true"></i>'+strona(odb,'Po odwróceniu',!surowy);
    const r=rodzaj(w.effectiveRoll,st.cel);
    $('#ul-wynik').className='wynik '+(jeszczeRaz?'':r);
    $('#ul-wynik').innerHTML=jeszczeRaz?`<b>${st.rzut} to dublet.</b> Po odwróceniu jest taki sam, więc rzucasz jeszcze raz.`:`<b>Liczy się ${w.effectiveRoll}. ${NAZWA_WYNIKU[r]}</b> przy celu ${st.cel}.${s&&st.rzut===100?' Setka nie ma odbicia.':s&&rodzaj(st.rzut,st.cel)!==r?` Bez ${s>0?'Ułatwienia':'Utrudnienia'} byłoby ${st.rzut}: ${NAZWA_WYNIKU[rodzaj(st.rzut,st.cel)].toLowerCase()}.`:''}`;
    $('#ul-szanse').innerHTML=[[-1,'Utrudnienie'],[0,'Zwykły rzut'],[1,'Ułatwienie']].map(([k,n])=>{const z=rozklad(st.cel,k);return `<div class="${k===s?'on':''}"><span>${n}</span><i><em style="width:${z.sukces}%"></em></i><b>${proc(z.sukces)}</b></div>`;}).join('')+`<p>Szansa na sukces przy celu ${st.cel}.</p>`;
  };
  $('#ul-pokaz').innerHTML=[74,81,10,55,100].map(n=>`<button type="button" class="lisc" data-n="${n}">${n}</button>`).join('');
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
    if(w.rany[dr]>=d.cechy.zyw)w.koniec=dr==='z'?'Zbój pada. Wygrywasz tę walkę.':'Bram ma tyle Ran, ile Żywotności. Przy stole byłby w stanie śmiertelnym, więc czas uciekać.';
  }
  function zaplac(id,koszt,tryb='n'){const x=applyTrackerAction(w.stan[id],koszt,tryb);if(x.ok)w.stan[id]=x.state;return x;}
  /** Prowadzi walkę do miejsca, w którym decyzja należy do gracza. */
  function idz(){
    for(let i=0;i<20&&!w.koniec;i++){
      const kto=kolej();
      if(!kto){
        w.runda++;w.stan={b:swieza(B,w.stan.b),z:swieza(Z,w.stan.z)};
        notuj(`Runda ${w.runda}. Pule wracają do pełnej Szybkości.${w.stan.b.transferSegments?` Bram ma przeniesione ${segm(w.stan.b.transferSegments)}.`:''}`,'nowa');continue;
      }
      if(w.stan[kto].longReady){w.stan[kto]={...w.stan[kto],longReady:false,done:false};cios(kto,{opis:'Akcja Długa spłacona. '});continue;}
      if(kto==='b')break;
      const op=Z.op;
      if(effectiveSegments(w.stan.z)<op){w.stan.z=applyTrackerPass(w.stan.z).state;notuj('Zbójowi zostało za mało na cios. PAS, resztę trzyma na Unik.');continue;}
      zaplac('z',op);w.reakcja=true;notuj(`Zbój bierze zamach za ${segm(op)}.`);break;
    }
    rysuj();
  }
  /** Zbój wydaje na Unik to, co zostało mu po własnym ciosie. */
  function unikZboja(){const s=w.stan.z,u=Math.min(4,effectiveSegments(s));return effectiveSegments(s)<Z.op&&applyTrackerReaction(s,u).ok?u:0;}
  function atakBrama(tryb){
    const x=zaplac('b',B.op,tryb);if(!x.ok)return;
    if(tryb==='l'){notuj(`Bram zaczyna Akcję Długą: płaci ${x.cost}, zostaje dług ${x.state.longDebt}. Do końca bez reakcji.`);return idz();}
    const unik=unikZboja();
    if(unik){w.stan.z=applyTrackerReaction(w.stan.z,unik).state;notuj(`Zbój robi Unik za ${segm(unik)}: +${5*unik} Obrony.`);}
    cios('b',{unik,opis:x.cost<B.op?`Przeniesienie obniża koszt do ${x.cost}. `:''});idz();
  }
  function reakcja(rodz,ile=0){
    w.reakcja=null;
    if(rodz==='unik'){w.stan.b=applyTrackerReaction(w.stan.b,ile).state;notuj(`Bram robi Unik za ${segm(ile)}: +${5*ile} Obrony.`);cios('z',{unik:ile});}
    else if(rodz==='parowanie'){
      w.stan.b=applyTrackerReaction(w.stan.b,kosztParowania(B)).state;const cel=celParowania(B,Z),rzut=rollD100().rawRoll,r=rodzaj(rzut,cel);
      if(r==='p'||r==='kp'){notuj(`Parowanie nieudane: rzut ${rzut}, cel ${cel}.`);cios('z');}
      else{notuj(`Bram paruje: rzut ${rzut}, cel ${cel}. Cios zatrzymany.`);if(r==='b')cios('b',{opis:'Darmowy kontratak! '});}
    }else cios('z');
    idz();
  }
  const liscie=(s,wz)=>{
    const wolne=effectiveSegments(s),pula=wz.cechy.sz;
    return `<div class="liscie" role="img" aria-label="Zostało ${segm(wolne)} z ${pula}">${Array.from({length:pula},(_,i)=>`<i class="${i<wolne?'ma':i<wolne+s.reservedSZ?'reakcja':''}"></i>`).join('')}${Array.from({length:s.transferSegments},()=>'<i class="przeniesiony"></i>').join('')}</div>`;
  };
  const plyta=(id,teraz)=>{const x=wzor(id),s=w.stan[id],z=[];
    if(s.passedThisRound)z.push('PAS');if(s.done)z.push('koniec działań');if(s.longDebt||s.longReady)z.push(`Akcja Długa, dług ${s.longDebt}`);if(s.transferSegments)z.push(`przeniesione: ${s.transferSegments}`);z.push(s.reactionLeft?'reakcja gotowa':'bez reakcji');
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
      h=`<p><b>Zbój uderza.</b> ${moze?'Zdecyduj, zanim padnie rzut.':b.longDebt||b.longReady?'Trwa Akcja Długa, więc nie możesz reagować.':b.reactionLeft?'Nie masz już segmentów na reakcję.':'Reakcja w tej rundzie już wykorzystana.'}</p><div class="akcje">${akcja('nic','Bez reakcji',`Zbój trafia w ${szansa(0)}`)}${moze?Array.from({length:max},(_,i)=>akcja('unik'+(i+1),`Unik za ${i+1}`,`Zbój trafia w ${szansa(i+1)}`)).join('')+akcja('parowanie',`Parowanie za ${kp}`,`zatrzymasz cios w ${proc(rozklad(celParowania(B,Z)).sukces)}`,kp>wolne):''}</div>`;
    }else{
      const koszt=b.transferSegments?Math.max(2,B.op-b.transferSegments):B.op,stac=koszt<=wolne;
      h=`<p><b>Twój ruch.</b> ${wolne>Z.cechy.sz||effectiveSegments(w.stan.z)<wolne?'Masz najwięcej segmentów.':'Remis, ale Bram ma wyższą Zręczność.'} ${stac?'':`Cios kosztuje ${koszt}, a masz ${wolne}.`}</p><div class="akcje">${akcja('atak',`Cios mieczem za ${koszt}`,stac?`trafisz w ${proc(rozklad(celAtaku(B,Z.obrona+5*unikZboja())).sukces)}${unikZboja()?', bo Zbój zrobi Unik':''}, zostanie ${wolne-koszt}`:'za mało segmentów',!stac)}${stac?'':akcja('dluga','Akcja Długa',`płacisz ${wolne}, dług ${koszt-wolne}, bez reakcji`)}${akcja('przenies','Przeniesienie',`${wolne} na następną rundę, bez reakcji w tej`)}${akcja('pas','PAS',`${wolne} zostaje na reakcję`)}</div>`;
    }
    $('#w-decyzja').innerHTML=h;
    $('#w-kronika').innerHTML=w.log.slice(0,14).map(x=>`<li class="${x.klasa}">${x.t}</li>`).join('');
  }
  $('#w-decyzja').onclick=e=>{
    const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
    if(a==='atak')atakBrama('n');else if(a==='dluga')atakBrama('l');
    else if(a==='pas'){w.stan.b=applyTrackerPass(w.stan.b).state;notuj('Bram mówi PAS i czeka z mieczem w gardzie.');idz();}
    else if(a==='przenies'){const x=zaplac('b',0,'c');notuj(`Bram przenosi ${segm(x.cost)} na następną rundę.`);idz();}
    else reakcja(a==='nic'?'nic':a.startsWith('unik')?'unik':'parowanie',Number(a.slice(4))||0);
    $('#w-decyzja .akcja:not(:disabled)')?.focus({preventScroll:true});
  };
  $('#w-nowa').onclick=nowa;nowa();
}

/* ── cios na części ── */
{
  const B=DANE.bram,Z=DANE.zbir;
  $('#c-wzor').innerHTML=`${ceil10(B.cechy.per)} + ${B.cechy.bgl}, czyli <b>${ceil10(B.cechy.per)+B.cechy.bgl}</b> przed odjęciem Obrony. Zbój ma Obronę ${Z.obrona}, więc zostaje cel <b>${celAtaku(B,Z.obrona)}</b>.`;
  const p=B.progi;$('#c-odp').innerHTML=`Odporność Fizyczną, która daje +${p.passive-1}, i talent Mocna Skóra za +1, dlatego jego progi to ${p.minimum}, ${p.baseI+p.passive} i ${p.baseII+p.passive}.`;
  const zakres={};for(let n=1;n<=100;n++){const m=pickHitLocation(n,true);(zakres[m]??=[n,n])[1]=n;}
  const miejsca=on=>{$('#c-miejsca').innerHTML=Object.entries(zakres).map(([m,[a,b]])=>`<div class="${m===on?'on':''}" style="flex:${b-a+1}"><b>${DANE.miejsca[m]}</b><span>${a}–${b}</span></div>`).join('');};
  miejsca();
  $('#c-rzut').onclick=()=>{
    const cel=celAtaku(Z,B.obrona),rzut=rollD100().rawRoll,r=rodzaj(rzut,cel),kroki=[`<b>Trafienie.</b> ${ceil10(Z.cechy.per)} + ${Z.cechy.bgl} − ${B.obrona} daje cel ${cel}. Rzut ${rzut}: ${NAZWA_WYNIKU[r].toLowerCase()}.`];
    if(r==='p'||r==='kp'){miejsca();kroki.push('<b>Koniec.</b> Chybienie nie robi nic. Rzuć jeszcze raz.');}
    else{
      const m=pickHitLocation(rzut),bonus=punktyBonusowe(r),o=obrazenia(Z,B,{bonus});miejsca(m);
      kroki.push(`<b>Miejsce.</b> ${rzut} odwrócone to ${dwieCyfry(reverseD100(rzut))==='00'?100:dwieCyfry(reverseD100(rzut))}: ${DANE.miejsca[m].toLowerCase()}.`,
        `<b>Kości.</b> Topór ma ${Z.kosci}k10.${bonus?` Punkty Bonusowe dokładają ${bonus}k10.`:''} Pancerz Brama zabiera ${o.zabrane}, zostaje ${o.rzut.length}k10.`,
        `<b>Obrażenia.</b> <span class="kosci male">${o.rzut.map((n,i)=>kosc(n,o.licza[i]?'':'nic')).join('')}</span> Razem ${o.wynik}.${o.rzut.some((n,i)=>!o.licza[i])?' Średnia Zbroja ignoruje jedynki.':''}`,
        `<b>Progi.</b> Bram ma ${p.minimum}, ${p.baseI+p.passive} i ${p.baseII+p.passive}. ${o.wynik} to ${o.rany?ranT(o.rany):'za mało na Ranę'}.`);
    }
    $('#c-przebieg').innerHTML=kroki.map(x=>`<li>${x}</li>`).join('');tocz($('#c-przebieg'));
  };
  const st={zyw:9,obr:17};
  const rysuj=()=>{
    const g=[Math.ceil(st.zyw/2),2*st.zyw,3*st.zyw],n=thresholdWounds(st.obr,{baseI:g[1],baseII:g[2],life:st.zyw}),max=4*st.zyw;
    $('#r-zyw-liczba').textContent=st.zyw;$('#r-obr-liczba').textContent=st.obr;
    $('#r-progi').innerHTML=`<div class="tor"><i style="width:${Math.min(100,100*st.obr/max)}%"></i>${g.map((x,i)=>`<em class="${st.obr>=x?'przebity':''}" style="left:${100*x/max}%"><b>${x}</b><span>${ranT(i+1)}</span></em>`).join('')}</div>`;
    $('#r-wynik').innerHTML=`<b>${n?ranT(n):'Bez Rany'}.</b> ${st.obr} obrażeń przy Żywotności ${st.zyw}. Progi: połowa ŻYW to ${g[0]}, dwukrotność ${g[1]}, trzykrotność ${g[2]}.`;
  };
  $('#r-zyw').oninput=e=>{st.zyw=Number(e.target.value);rysuj();};$('#r-obr').oninput=e=>{st.obr=Number(e.target.value);rysuj();};rysuj();
}

/* ── tworzenie postaci ── */
const SWIEZY={krok:0,rasa:'',plec:'M',arch:'',sciezka:'',rzuty:{},rasowy:'',tryb:'arch',archetypowy:'',ogolne:[],bron:'',zbroja:'',imie:'',dosw:'',los:0};
const OPIS_ARCH={wojownik:'Walczy wręcz, nosi pancerz i wytrzymuje najwięcej.',lowca:'Szybki i celny. Strzela, skrada się, uderza pierwszy.',polmag:'Rzuca zaklęcia i osłania się Aurą zamiast pancerza.',kaplan:'Prosi bóstwo o cuda: leczy, chroni, karze.'};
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
    ()=>`<h2>Kim jesteś z urodzenia?</h2><p>Rasa daje podstawę cech, Szybkość i Jestestwo, czyli wrodzoną właściwość.</p><div class="rzadek" role="group" aria-label="Płeć"><button type="button" class="lisc" data-plec="M" aria-pressed="${s.plec==='M'}">Mężczyzna</button><button type="button" class="lisc" data-plec="K" aria-pressed="${s.plec==='K'}">Kobieta</button></div><div class="karty">${DANE.rasy.map(r=>karta('rasa',r.id,r.nazwa,r.jestestwo,s.rasa===r.id)).join('')}</div>`,
    ()=>`<h2>Jak radzisz sobie z kłopotami?</h2><p>Archetyp ustala, czym walczysz i jakich talentów się uczysz. ${rasa().nazwa} ma do wyboru:</p><div class="karty">${DANE.archetypy.filter(a=>DANE.sciezki.some(x=>x.rasa===s.rasa&&x.arch===a.id)).map(a=>karta('arch',a.id,a.nazwa,`${OPIS_ARCH[a.id]}<br>Biegłość ${a.bgl}, Obrona ${a.obrona}, +${a.sz} Szybkości`,s.arch===a.id)).join('')}</div>`,
    ()=>`<h2>Co robisz, zanim zaczyna się historia?</h2><p>Ścieżka Życia dokłada wartości do cech i mówi, jak szybko będą rosnąć później.</p><div class="karty">${DANE.sciezki.filter(x=>x.rasa===s.rasa&&x.arch===s.arch).map(x=>karta('sciezka',x.nazwa,x.nazwa,`Najwięcej daje: ${cechaMax(x)}`,s.sciezka===x.nazwa)).join('')}</div>`,
    ()=>{const x=mojaSciezka(s),b=rasa().cechy[s.plec],w=policzPostac(s).cechy;
      return `<h2>Rzuć na cechy</h2><p>Dodaj rasę, Ścieżkę i rzut. Na każdą cechę rzucasz 1k10, na Żywotność 1k3. Każdy rzut jest jeden i zostaje.</p><button type="button" class="ostrze-przycisk" id="k-rzuty"${Object.keys(s.rzuty).length===8?' disabled':''}>Rzuć na wszystkie</button><div class="przewin"><table class="skladowe"><thead><tr><th>Cecha</th><th>Rasa</th><th>Ścieżka</th><th>Rzut</th><th>Razem</th></tr></thead><tbody>${['zyw',...CECHY].map(c=>`<tr><th>${DANE.nazwy[c]}</th><td>${b[c]}</td><td>+${c==='zyw'?x.zyw:x.cechy[c]}</td><td>${s.rzuty[c]?`+${s.rzuty[c]}`:`<button type="button" class="lisc maly" data-rzuc="${c}">1k${c==='zyw'?3:10}</button>`}</td><td><b>${s.rzuty[c]?w[c]:'?'}</b></td></tr>`).join('')}<tr><th>Szybkość</th><td>${b.sz}</td><td colspan="2">+${arch().sz} z archetypu</td><td><b>${w.sz}</b></td></tr></tbody></table></div>`;},
    ()=>`<h2>Co umiesz wyjątkowo dobrze?</h2><h3>Talent rasowy</h3>${rasa().darmowaSkora?'<p>Mocną Skórę masz już za darmo z rasy.</p>':''}<div class="karty">${rasa().talenty.map(t=>talentKarta(t,'rasowy',s.rasowy===t.nazwa)).join('')}</div><h3>Teraz jedno z dwojga</h3><div class="rzadek" role="group" aria-label="Rodzaj talentu"><button type="button" class="lisc" data-tryb="arch" aria-pressed="${s.tryb==='arch'}">1 talent archetypowy</button><button type="button" class="lisc" data-tryb="ogolne" aria-pressed="${s.tryb==='ogolne'}">2 talenty ogólne</button></div><div class="karty przewijane">${s.tryb==='arch'?arch().talenty.map(t=>talentKarta(t,'archetypowy',s.archetypowy===t.nazwa)).join(''):DANE.ogolne.map(t=>talentKarta(t,'ogolny',s.ogolne.includes(t.nazwa))).join('')}</div>${['human','olag'].includes(s.rasa)?`<p>Do tego ${s.rasa==='human'?'dwa talenty ogólne':'jeden talent ogólny'} wylosuje kreator w Foundry.</p>`:''}${s.arch==='kaplan'?'<p>Kapłan wybiera też bóstwo i dostaje jego talent. Zrobisz to w kreatorze w Foundry.</p>':''}`,
    ()=>arch().bojowy?`<h2>Czym walczysz?</h2><p>Więcej kości to mocniejszy cios, ale wyższy OP to wolniejszy. Masz ${policzPostac(s).cechy.sz} segmentów na rundę.</p><div class="karty broni">${DANE.bron.map(b=>karta('bron',b.nazwa,b.nazwa,`${b.kosci}, OP ${b.op}${b.przeladowanie?`, przeładowanie ${b.przeladowanie}`:''}<br>${b.cechy.join(', ')}`,s.bron===b.nazwa)).join('')}</div><h3>Zbroja</h3><div class="karty">${DANE.zbroje.map(z=>karta('zbroja',z.nazwa,z.nazwa,`Pancerz ${z.pancerz}, Obrona ${znak(z.obrona)}`,s.zbroja===z.nazwa)).join('')}</div><p>Broń dwuręczna zajmuje obie ręce, więc zaczynasz tylko z nią. Przy jednoręcznej dobierzesz w kreatorze drugą broń albo tarczę.</p>`
      :`<h2>Twoje Źródło Mocy</h2><p>${arch().nazwa} zaczyna w szatach, które nie blokują Aury, i ze Źródłem Mocy, przez które płynie magia. W kreatorze w Foundry wybierzesz jego właściwość. Tutaj możesz iść dalej.</p>`,
    ()=>`<h2>Kto to właściwie jest?</h2><label class="pole">Imię<input id="k-imie" maxlength="40" value="${czysty(s.imie)}" autocomplete="off"></label><label class="pole">Doświadczenie, czyli kawałek przeszłości<input id="k-dosw" maxlength="80" value="${czysty(s.dosw)}" placeholder="na przykład: trzy zimy na szlaku kupieckim" autocomplete="off"></label><p>Doświadczenie przydaje się w grze. Gdy pasuje do sytuacji, MG może dać ci za nie Ułatwienie albo premię.</p>`,
    ()=>{const w=policzPostac(s),a=arch();
      return `<div class="gotowa"><h2>${czysty(s.imie)}</h2><p>${rasa().nazwa}, ${a.nazwa}, ${s.sciezka}</p>${s.dosw?`<p><b>Doświadczenie:</b> ${czysty(s.dosw)}</p>`:''}<div class="piora">${piora(w.cechy)}</div>${trojka(w.cechy)}<dl class="cennik"><div><dt>${w.obrona}</dt><dd>Obrona${a.bojowy?' z ekwipunkiem':''}</dd></div><div><dt>${w.trafienie}</dt><dd>Trafienie, od którego odejmujesz Obronę celu</dd></div><div><dt>${s.los}</dt><dd>${odm(s.los,'Punkt Losu','Punkty Losu','Punktów Losu')} (1 + 1k3)</dd></div><div><dt>100</dt><dd>EXP na początek</dd></div></dl><p><b>Talenty:</b> ${[...(rasa().darmowaSkora?['Mocna Skóra']:[]),s.rasowy,...(s.tryb==='arch'?[s.archetypowy]:s.ogolne)].join(', ')}.${w.bron?` <b>Broń:</b> ${w.bron.nazwa}, ${w.bron.kosci}, OP ${w.bron.op}. <b>Zbroja:</b> ${w.zbroja.nazwa}.`:''}</p><p>Premie z talentów doliczy karta w Foundry. Przepisz wybory do kreatora albo pokaż tę kartę MG.</p><a class="ostrze-przycisk" href="#rozwoj">Zobacz, jak rozwija się ta postać</a></div>`;}
  ];
  const rysuj=()=>{
    if(s.krok===7){s.los||=1+suma(k(1,3));pamiec.gotowa={...s};}
    pamiec.szkic=s;zapisz();
    $('#k-kroki').innerHTML=KROKI.map((n,i)=>`<li${i===s.krok?' aria-current="step"':i<s.krok?' class="zrobiony"':''}>${n}</li>`).join('');
    $('#k-krok').innerHTML=widoki[s.krok]();stopka();
  };
  const stopka=()=>{const b=brak();$('#k-wstecz').hidden=!s.krok;$('#k-dalej').textContent=s.krok===7?'Zrób kolejną postać':s.krok===6?'Pokaż kartę':'Dalej';$('#k-dalej').className=s.krok===7?'lisc':'ostrze-przycisk';$('#k-dalej').disabled=!!b;$('#k-brak').textContent=b;};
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
    $('#x-kto').textContent=p.moja?`Prowadzisz teraz: ${p.imie}. Zagraj sesję, wydaj EXP i sprawdź, co zmienia Poziom od MG.`:`Prowadzisz teraz Brama. Gdy zrobisz własną postać w poprzednim rozdziale, zajmie jego miejsce.`;
    $('#x-panel').innerHTML=`<div class="stan-rozwoju"><div><b>${st.exp}</b><span>EXP w sakiewce</span></div><div><b>${st.poziom}</b><span>Poziom</span></div><div><b>T${tier}</b><span>Tier</span></div><div><b>${st.sesje}</b><span>${odm(st.sesje,'sesja','sesje','sesji')}</span></div></div>
    <ol class="poziomy" aria-label="Poziomy i Tiery">${Array.from({length:11},(_,i)=>{const n=i+1;return `<li class="t${tierFromLevel(n)}${n<=st.poziom?' ma':''}${[3,6,11].includes(n)?' kamien':''}"${n===st.poziom?' aria-current="true"':''}>${n}</li>`;}).join('')}</ol>
    <div class="rzadek"><button type="button" class="ostrze-przycisk" data-x="sesja">Zagraj sesję: +100 EXP</button><button type="button" class="lisc" data-x="poziom"${st.poziom<11?'':' disabled'}>MG przyznaje Poziom</button><button type="button" class="lisc" data-x="zeruj">Od początku</button></div>
    <p class="wynik" id="x-komunikat" aria-live="polite">${komunikat||'Na start masz 100 EXP. Możesz je wydać od razu.'}</p>
    ${trojka(w,{zyw:`Żywotność${dodatek.zyw?` (+${dodatek.zyw})`:''}`,sz:`Szybkość${dodatek.speed?` (+${dodatek.speed})`:''}`,bgl:`Biegłość${dodatek.bgl?` (+${dodatek.bgl})`:''}`})}
    <h3>Pakiet cech za 50 EXP</h3><p>Wybierz trzy pióra. Limit w Tierze ${tier}: ${limit} na cechę.</p>
    <div class="piora wybor">${CECHY.map(c=>`<button type="button" class="pioro ${c}${wybrane.includes(c)?' on':''}" data-x="cecha" data-c="${c}" aria-pressed="${wybrane.includes(c)}"${wolnoRozwinac(st,p.sciezka,c)?'':' disabled'}><abbr title="${DANE.nazwy[c]}">${SKROT[c]}</abbr><b>${w[c]}</b><span>+${p.sciezka.przyrost[c]}<br>${st.kupione[c]||0} z ${limit}</span></button>`).join('')}</div>
    <button type="button" class="ostrze-przycisk" data-x="pakiet"${wybrane.length===3&&st.exp>=50?'':' disabled'}>${st.exp<50?'Za mało EXP':wybrane.length===3?'Rozwiń trzy cechy':`Wybrano ${wybrane.length} z 3`}</button>
    <h3>Talenty</h3><div class="karty">${p.talenty.map(t=>{const r=st.talenty[t.nazwa]||0,n=t.rangi[r],zaWysoki=n&&n.tier>tier;return `<button type="button" class="karta" data-x="talent" data-t="${t.nazwa}"${!n||zaWysoki||n.koszt>st.exp?' disabled':''}><b>${t.nazwa}, ranga ${r}</b><span>${czysty(t.opis)}</span><em>${!n?'Najwyższa ranga':zaWysoki?`Następna ranga od Tieru ${n.tier}`:`Ranga ${r+1}: ${n.koszt} EXP${n.koszt>st.exp?`, brakuje ${n.koszt-st.exp}`:''}`}</em></button>`;}).join('')}</div><p>To tylko trzy przykłady. Pełną listę z wymaganiami znajdziesz na karcie w Foundry. Skutki talentów karta dolicza sama.</p>`;
  };
  $('#x-panel').onclick=e=>{
    const b=e.target.closest('[data-x]');if(!b)return;const p=kto(),st=pamiec.rozwoj,x=b.dataset.x;let nowy=st;
    if(x==='sesja'){nowy={...st,exp:st.exp+100,sesje:st.sesje+1};komunikat='<b>+100 EXP.</b> Wydaj je teraz albo zbieraj dalej.';}
    else if(x==='poziom'){nowy={...st,poziom:st.poziom+1};const n=nowy.poziom,t=tierFromLevel(n);komunikat=`<b>Kamień milowy. Poziom ${n}.</b> +1 ŻYW, +10 BGŁ, +10 Obrony${[3,6,11].includes(n)?', +1 SZ, nowe Doświadczenie i Cecha Specjalna':''}. EXP bez zmian.${t>tierFromLevel(st.poziom)?` To już Tier ${t}, więc limit na cechę rośnie do ${statUpgradeLimit(t)}.`:''}`;}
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
