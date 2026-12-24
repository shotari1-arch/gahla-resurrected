/** Samouczek HTML: te same liczby i zasady co system, plik zgodny ze źródłami. */
import test from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';
import*as F from'../silnik/wezel.mjs';import{DANE,zrodloZasad,zloz}from'../samouczek.mjs';
const{postacie:K}=F,M='../../gahla-resurrected/module/';
const[Pr,Au,Tr]=await Promise.all(['progression118','automation-rules','tracker-rules'].map(n=>import(M+n+'.mjs')));
const strona=await zloz(),liczenie=await readFile(new URL('../../docs/samouczek/zrodlo/liczenie.js',import.meta.url),'utf8');
const L=new Function('DANE',zrodloZasad+'\n'+liczenie+'\nreturn{rodzaj,rozklad,celAtaku,kosztParowania,celParowania,rany,policzPostac,uczestnik,ktoTeraz,NOWY_ROZWOJ,kupPakiet,kupRange,wolnoRozwinac,poRozwoju,rollD100,startTrackerRound,applyTrackerAction,applyTrackerReaction,applyTrackerPass,effectiveSegments,CECHY};')(DANE);

test('plik samouczka jest złożony z aktualnych źródeł i zasad',async()=>{
  assert.equal(await readFile(new URL('../../gahla-resurrected/samouczek/gahla-samouczek.html',import.meta.url),'utf8'),strona,'uruchom: node narzedzia/samouczek.mjs');
});
test('samouczek jest jednym plikiem bez adresów zewnętrznych i niewypełnionych miejsc',()=>{
  assert.doesNotMatch(strona,/(?:src|href)="https?:|url\((?!"?data:)|@import|\/\*(?:STYL|ZASADY|DANE|LICZENIE|SKRYPT)\*\/|\{\{WERSJA/);
});
test('każdy wynik k100 ma w samouczku ten sam rodzaj co w systemie',()=>{
  for(const cel of[-5,3,10,47,59,99,120])for(let n=1;n<=100;n++){
    const w=K.zasady.evaluateTest(n,cel),r=L.rodzaj(n,cel);
    assert.equal(['ks','b','s'].includes(r),w.success,`${n}/${cel}`);assert.equal(r==='b',w.bonus);assert.equal(r==='ks',w.criticalSuccess);assert.equal(r==='kp',w.criticalFailure);
  }
});
test('szanse z Ułatwieniem i Utrudnieniem zgadzają się z rzutami systemu',()=>{
  F.ustawLos(F.los(5));
  for(const[saldo,o]of[[0,{}],[1,{advantage:true}],[-1,{disadvantage:true}]])for(const cel of[30,47,70]){
    let ile=0;const n=60000;for(let i=0;i<n;i++)if(K.zasady.evaluateTest(K.zasady.rollD100(o).effectiveRoll,cel).success)ile++;
    assert.ok(Math.abs(100*ile/n-L.rozklad(cel,saldo).sukces)<1,`${saldo}/${cel}`);
  }
});
test('wartości nowej postaci są takie same jak z prawdziwego kreatora dla każdej Ścieżki',async()=>{
  const rzut={zyw:2,sf:6,zr:3,per:9,er:1,um:10,og:5,wia:7};
  const bron=['Długi Miecz','Młot Dwuręczny','Maczuga'],zbroje=['Ubranie','Lekka Zbroja','Średnia Zbroja'];
  assert.ok(DANE.sciezki.length>=35);
  for(const[i,s]of DANE.sciezki.entries())for(const plec of['M','K']){
    const bojowy=DANE.archetypy.find(a=>a.id===s.arch).bojowy,b=bron[i%3],z=zbroje[(i+(plec==='K'))%3],r=DANE.rasy.find(x=>x.id===s.rasa);
    const a=await K.postac({rasa:s.rasa,plec,archetyp:s.arch,sciezka:s.nazwa,rasowy:r.talenty.find(t=>t.nazwa==='Widzenie w Ciemności')?.nazwa??r.talenty[0].nazwa,ogolne:['Czytanie/Pisanie','Pierwsza Pomoc'],rzut,bron:b,zbroja:z,...(s.arch==='kaplan'?{bostwo:K.zasady.ALL_TALENTS.find(t=>t.deity).deity}:{})});
    // Ludzie i Olagowie dostają losowe talenty; te, które zmieniają liczby, zdejmujemy.
    for(const t of[...a.items].filter(t=>t.type==='talent'))await t.delete();
    const p=L.policzPostac({rasa:s.rasa,plec,sciezka:s.nazwa,rzuty:rzut,bron:b,zbroja:z}),opis=`${s.rasa} ${s.nazwa} ${plec}`;
    for(const c of['zyw','sz','bgl',...L.CECHY])assert.equal(p.cechy[c],a.system.stats[c],`${opis} ${c}`);
    assert.equal(p.trafienie,a.system.derived.hitMelee,opis+' trafienie');
    assert.equal(p.obrona,a.system.derived.defense,`${opis} Obrona, ${bojowy?b+', '+z:'szaty'}`);
  }
});
test('do wyboru są tylko talenty, które przyjmuje kreator',async()=>{
  for(const a of DANE.archetypy)for(const t of a.talenty){const s=DANE.sciezki.find(x=>x.arch===a.id),r=DANE.rasy.find(x=>x.id===s.rasa);
    await K.postac({rasa:s.rasa,archetyp:a.id,sciezka:s.nazwa,rasowy:r.talenty[0].nazwa,archetypowy:t.nazwa,...(a.id==='kaplan'?{bostwo:K.zasady.ALL_TALENTS.find(x=>x.deity).deity}:{})});}
  for(const r of DANE.rasy)for(const t of r.talenty){const s=DANE.sciezki.find(x=>x.rasa===r.id);await K.postac({rasa:r.id,archetyp:s.arch,sciezka:s.nazwa,rasowy:t.nazwa,...(s.arch==='kaplan'?{bostwo:K.zasady.ALL_TALENTS.find(x=>x.deity).deity}:{})});}
  for(const t of DANE.ogolne)await K.postac({rasowy:'Widzenie w Ciemności',ogolne:[t.nazwa,DANE.ogolne.find(x=>x!==t).nazwa]});
});
test('przykład z pytania: przeniesione 3 segmenty dają dwa ciosy i reakcję, Akcja Długa zabiera reakcję',()=>{
  const start=L.startTrackerRound({reactionMax:1},9),po=L.applyTrackerAction(start,6).state;
  let c=L.startTrackerRound(L.applyTrackerAction(po,0,'c').state,9);assert.equal(c.reactionLeft,1);
  c=L.applyTrackerAction(c,6);assert.equal(c.cost,3);c=L.applyTrackerAction(c.state,6);assert.ok(c.ok);assert.equal(L.effectiveSegments(c.state),0);
  const d=L.startTrackerRound(L.applyTrackerAction(po,6,'l').state,9);assert.equal(d.longReady,true);assert.equal(L.effectiveSegments(d),6);assert.equal(d.reactionLeft,0);
});
test('kolejka: więcej segmentów, przy remisie wyższa ZR',()=>{
  const s=n=>L.startTrackerRound({reactionMax:1},n),u=(id,n)=>L.uczestnik(id,id==='b'?DANE.bram:DANE.zbir,s(n));
  assert.equal(L.ktoTeraz(u('b',9),u('z',8)),'b');assert.equal(L.ktoTeraz(u('b',3),u('z',8)),'z');assert.equal(L.ktoTeraz(u('b',3),u('z',3)),'b');assert.equal(L.ktoTeraz(u('b',0),u('z',0)),null);
});
test('rozwój: pakiet, limity Tieru i poziomy takie jak w systemie',async()=>{
  const s=DANE.sciezki.find(x=>x.nazwa==='Bojownik'),rzut={zyw:2,sf:5,zr:5,per:5,er:5,um:5,og:5,wia:5};
  for(const poziom of[1,2,3,5,6,8,11]){
    const a=await K.postac({sciezka:'Bojownik',rasowy:'Widzenie w Ciemności',ogolne:['Czytanie/Pisanie','Pierwsza Pomoc'],rzut,poziom});for(const t of[...a.items].filter(t=>t.type==='talent'))await t.delete();
    await a.update({'system.xp':5000});let st={...L.NOWY_ROZWOJ,exp:5000,poziom};
    for(;;){const n=L.kupPakiet(st,s,['sf','zr','per']);let system=true;try{await a.update(Au.growthUpdate(a,['sf','zr','per']));}catch{system=false;}assert.equal(!!n,system,`poziom ${poziom}`);if(!n)break;st=n;}
    const p=L.poRozwoju(L.policzPostac({rasa:'human',sciezka:'Bojownik',rzuty:rzut,bron:'Długi Miecz'}).cechy,s,st);
    for(const c of['zyw','sz','bgl',...L.CECHY])assert.equal(p[c],a.system.stats[c],`poziom ${poziom} ${c}`);
    assert.equal(st.exp,a.system.xp);
  }
  assert.equal(L.kupPakiet(L.NOWY_ROZWOJ,s,['sf','sf','zr']),null);assert.equal(L.kupPakiet({...L.NOWY_ROZWOJ,exp:49},s,['sf','zr','per']),null);
});
test('kolejna ranga talentu wymaga Tieru i EXP',()=>{
  const t=DANE.archetypy.find(a=>a.id==='wojownik').talenty.find(x=>x.nazwa==='Mistrz Broni');
  const a=L.kupRange(L.NOWY_ROZWOJ,t);assert.equal(a.exp,0);assert.equal(L.kupRange({...a,exp:900},t),null);assert.equal(L.kupRange({...a,exp:900,poziom:2},t).exp,700);
});
