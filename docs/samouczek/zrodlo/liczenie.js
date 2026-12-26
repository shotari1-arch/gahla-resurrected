/* Liczenie bez strony: korzysta z zasad i danych wstawionych powyżej z systemu. */
const CECHY=['sf','zr','per','er','um','og','wia'];
const suma=t=>t.reduce((a,b)=>a+Number(b||0),0);
const k=(ile,scian=10)=>Array.from({length:ile},()=>Math.floor(randomUniform()*scian)+1);
const dublet=n=>n%11===0&&!naturalCritical(n);
const dwieCyfry=n=>String(n%100).padStart(2,'0');

/** Rodzaj wyniku: ks krytyczny sukces, b sukces z bonusem, s sukces, p porażka, kp krytyczna porażka. */
function rodzaj(rzut,cel){const w=evaluateTest(rzut,cel);return w.criticalFailure?'kp':w.criticalSuccess?'ks':w.bonus?'b':w.success?'s':'p';}
/** Dokładny rozkład wyników w procentach. saldo > 0 to Ułatwienie, saldo < 0 to Utrudnienie. */
function rozklad(cel,saldo=0){
  const w={ks:0,b:0,s:0,p:0,kp:0};let ile=0;
  for(let n=1;n<=100;n++){if(saldo&&dublet(n))continue;ile++;w[rodzaj(d100Result(n,{advantage:saldo>0,disadvantage:saldo<0}).effectiveRoll,cel)]++;}
  for(const r in w)w[r]=100*w[r]/ile;return {...w,sukces:w.ks+w.b+w.s};
}
const celAtaku=(kto,obrona,mod=0)=>ceil10(kto.cechy.per)+kto.cechy.bgl-obrona+mod;
const kosztParowania=kto=>Math.max(1,Math.ceil(kto.op/2));
const celParowania=(obronca,atakujacy)=>obronca.cechy.zr+obronca.cechy.bgl-atakujacy.cechy.bgl+obronca.parujaca;
const rany=(obrazenia,p)=>thresholdWounds(obrazenia,{baseI:p.baseI,baseII:p.baseII,passive:p.passive,life:p.life});

/** Wartości nowej postaci na 1. Poziomie, bez premii z talentów. */
function policzPostac({rasa,plec='M',sciezka,rzuty={},bron='',zbroja='Ubranie'}){
  const r=DANE.rasy.find(x=>x.id===rasa),s=DANE.sciezki.find(x=>x.rasa===rasa&&x.nazwa===sciezka),a=DANE.archetypy.find(x=>x.id===s.arch),baza=r.cechy[plec];
  const cechy={zyw:baza.zyw+s.zyw+(rzuty.zyw||0),sz:baza.sz+a.sz,bgl:a.bgl};
  for(const c of CECHY)cechy[c]=baza[c]+s.cechy[c]+(rzuty[c]||0);
  let obrona=a.obrona+ceil10(cechy.zr);
  const z=DANE.zbroje.find(x=>x.nazwa===zbroja),b=DANE.bron.find(x=>x.nazwa===bron);
  if(a.bojowy){
    if(z)obrona+=z.obrona;
    if(b?.cechy.includes('Nieporęczna'))obrona-=10;
    if(b?.cechy.includes('Ciężka'))obrona-=cechy.sf<40?25:cechy.sf<50?10:0;
  }
  return {cechy,obrona:Math.max(0,obrona),trafienie:ceil10(cechy.per)+a.bgl,bron:a.bojowy?b:null,zbroja:a.bojowy?z:null};
}

/** Uczestnik walki w kształcie, którego oczekuje kolejka systemu. */
const uczestnik=(id,wzor,stan)=>({id,name:wzor.nazwa,initiative:effectiveSegments(stan),actor:{type:'character',flags:{},system:{stats:wzor.cechy,combat:stan}}});
const ktoTeraz=(a,b)=>nextGahlaCombatant([a,b])?.id??null;

/** Rozwój: pakiet cech za 50 EXP i poziom od MG. */
const NOWY_ROZWOJ={exp:100,sesje:0,poziom:1,kupione:{},talenty:{}};
const wolnoRozwinac=(st,sciezka,c)=>sciezka.przyrost[c]>0&&(st.kupione[c]||0)<statUpgradeLimit(tierFromLevel(st.poziom));
function kupPakiet(st,sciezka,wybrane){
  if(new Set(wybrane).size!==3||st.exp<50||!wybrane.every(c=>wolnoRozwinac(st,sciezka,c)))return null;
  const kupione={...st.kupione};for(const c of wybrane)kupione[c]=(kupione[c]||0)+1;
  return {...st,exp:st.exp-50,kupione};
}
function kupRange(st,talent){
  const nastepna=talent.rangi[st.talenty[talent.nazwa]||0];
  if(!nastepna||nastepna.tier>tierFromLevel(st.poziom)||nastepna.koszt>st.exp)return null;
  return {...st,exp:st.exp-nastepna.koszt,talenty:{...st.talenty,[talent.nazwa]:(st.talenty[talent.nazwa]||0)+1}};
}
function poRozwoju(cechy,sciezka,st){
  const w=levelBenefits(st.poziom),n={...cechy,zyw:cechy.zyw+w.zyw,bgl:cechy.bgl+w.bgl,sz:cechy.sz+w.speed};
  for(const c of CECHY)n[c]+=(st.kupione[c]||0)*sciezka.przyrost[c];
  return n;
}
