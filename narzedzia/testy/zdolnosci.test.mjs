import{test}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';import*as W from'../silnik/walka.mjs';import*as B from'../silnik/bohaterowie.mjs';
const K=F.postacie,g=F.los(21),r=n=>Math.floor(g()*n);
for(const klasa of['polmag','kaplan'])test(`${klasa}: 60 losowych poprawnych zaklęć da się rzucić i rozliczyć bez błędu`,async()=>{
  const m=W.migawka(await B.bohater(klasa,8,{zdolnosci:false,talenty:[[klasa==='kaplan'?'Modlitwa':'Umiejętności Magiczne',4]]})),w=W.migawka((await K.przeciwnicy({poziom:8,kategoria:'elita_lieutenant'}))[0]);let ile=0,proby=0;
  while(ile<60&&proby++<3000){const s={range:r(4),dmg:r(6),pen:r(3),focus:r(3),minusop:r(4),duration:r(3),barrier:r(4)===0?1+r(2):0,heal:klasa==='kaplan'&&r(4)===0?1+r(2):0,element:r(3)===0?1+r(2):0,elName:['ogień','lód','elektryczność','wiatr','ziemia','woda','cień','światło'][r(8)],hitminus:r(5)===0?1:0,armorminus:r(5)===0?1:0,statdmg:r(2)===0};
    if(!s.element)s.elName='';F.wyczyscSwiat();const a=await W.odtworz(m);let c;try{c=await K.czar(a,'Próba',s);}catch(e){assert.match(e.message,/^Próba: /);continue;}ile++;
    const x=await W.walka([[W.migawka(a)],[w]],{ziarno:ile,rundy:3});assert.deepEqual(x.bledy,[],JSON.stringify(s));assert.deepEqual(x.ostrzezenia.filter(o=>!/^Zasięg:|Stan ma długość 0/.test(o)),[],JSON.stringify(s));}
  assert.equal(ile,60,'kreator odrzucił prawie wszystko');
});
test('60 losowych poprawnych manewrów działa w walce, a niezbilansowane kreator odrzuca',async()=>{
  const m=W.migawka(await B.bohater('wojownik',5,{zdolnosci:false})),w=W.migawka((await K.przeciwnicy({poziom:5}))[0]);let ile=0,proby=0;
  while(ile<60&&proby++<6000){const s={strong:r(3),accurate:r(3),pen:r(3),fast:r(3),sweep:r(5)===0?1:0,knockdown:r(5)===0,stun:r(6)===0,bloody:r(6)===0,pay_op:r(5),pay_dmg:r(4),pay_hit:r(3)},cena=s.strong+s.accurate+2*s.pen+2*s.sweep+(s.knockdown?3:0)+4*(s.stun+s.bloody);
    F.wyczyscSwiat();const a=await W.odtworz(m);let ok=true;try{await K.manewr(a,'Próba',s);}catch{ok=false;}
    if(cena!==s.pay_op+s.pay_dmg+s.pay_hit){assert.equal(ok,false,'przeszedł niezbilansowany '+JSON.stringify(s));continue;}if(!ok)continue;ile++;
    const x=await W.walka([[W.migawka(a)],[w]],{ziarno:ile,rundy:3});assert.deepEqual(x.bledy,[],JSON.stringify(s));}
  assert.ok(ile>=40,'poprawnych: '+ile);
});
