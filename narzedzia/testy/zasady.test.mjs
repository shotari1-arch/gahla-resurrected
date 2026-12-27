import{test}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';
const P=F.postacie.zasady,T=await import('../../gahla-resurrected/module/tracker-rules.mjs'),C=await import('../../gahla-resurrected/module/canonical-rules.mjs');

test('lustro k100: zamiana cyfr jest odwracalna, a 100 zostaje 100',()=>{
  for(let n=1;n<=100;n++){const m=P.reverseD100(n);assert.ok(m>=1&&m<=100);assert.equal(P.reverseD100(m),n);}
  assert.equal(P.reverseD100(1),10);assert.equal(P.reverseD100(47),74);assert.equal(P.reverseD100(100),100);
});
test('Ułatwienie nigdy nie szkodzi, Utrudnienie nigdy nie pomaga, razem się znoszą',()=>{
  for(let n=1;n<=100;n++){const z=P.d100Result(n).final,u=P.d100Result(n,{advantage:true}).final,t=P.d100Result(n,{disadvantage:true}).final;assert.ok(u<=z&&t>=z);assert.equal(P.d100Result(n,{advantage:true,disadvantage:true}).final,z);}
});
test('test k100: 1–5 zawsze krytyk, 96–100 zawsze krytyczna porażka, bonus do połowy progu',()=>{
  for(let prog=-50;prog<=250;prog+=5)for(let r=1;r<=100;r++){const w=P.evaluateTest(r,prog);
    assert.equal(w.criticalSuccess,r<=5);assert.equal(w.criticalFailure,r>=96);
    assert.equal(w.success,r<=5||r<96&&r<=prog);if(w.bonus)assert.ok(w.success&&r<=Math.ceil(prog/2));}
});
test('szansa z rzutów zgadza się z dokładnym rachunkiem',()=>{
  const g=F.los(5);for(const[adv,dis]of[[0,0],[1,0],[0,1]])for(const prog of[30,60]){
    let ile=0,wsz=0;for(let n=1;n<=100;n++){if(adv!==dis&&n<100&&n%11===0)continue;wsz++;if(P.evaluateTest(P.d100Result(n,{advantage:!!adv,disadvantage:!!dis}).final,prog).success)ile++;}
    let s=0;const N=40000;for(let i=0;i<N;i++)if(P.evaluateTest(P.rollD100({advantage:!!adv,disadvantage:!!dis,rng:g}).final,prog).success)s++;
    assert.ok(Math.abs(s/N-ile/wsz)<.012,`${adv}${dis} ${prog}: ${s/N} zamiast ${ile/wsz}`);}
});
test('Progi: więcej obrażeń nigdy nie daje mniej Ran, a wartości graniczne są zgodne z opisem',()=>{
  for(let z=1;z<=30;z++)for(const b of[0,2,8])for(const o of[0,3]){const pr={life:z,baseI:2*z+b,baseII:3*z+b,passive:o};let p=0;
    for(let d=0;d<=400;d++){const w=C.thresholdWounds(d,pr);assert.ok(w>=p);p=w;}
    assert.equal(C.thresholdWounds(Math.ceil(z/2)-1,pr),0);assert.equal(C.thresholdWounds(Math.ceil(z/2),pr),1);assert.equal(C.thresholdWounds(2*z+b+o,pr),Math.max(2,2));assert.equal(C.thresholdWounds(3*z+b+o,pr),3);assert.equal(C.thresholdWounds(2*(3*z+b+o),pr),4);}
});
test('segmenty: żadna kolejność akcji, reakcji i Przeniesień nie tworzy segmentów z niczego',()=>{
  const g=F.los(9),r=n=>Math.floor(g()*n);
  for(let i=0;i<4000;i++){const start=6+r(12);let s={currentSegments:start,reservedSZ:0,reactionLeft:1,reactionMax:1,longDebt:0},wydane=0;
    for(let k=0;k<8;k++){const rodzaj=r(4),n=1+r(9),przed=T.effectiveSegments(s);const w=rodzaj===0?T.applyTrackerReaction(s,n):rodzaj===3?T.applyTrackerPass(s):T.applyTrackerAction(s,n,rodzaj===1?'n':'l');
      if(!w.ok){assert.equal(T.effectiveSegments(w.state),przed);continue;}
      s=w.state;assert.ok(T.effectiveSegments(s)>=0&&T.effectiveSegments(s)<=przed);if(rodzaj===1)wydane+=n;}
    assert.ok(wydane<=start);}
});
test('Reakcja jest jedna na rundę, a u Bossa trzy',()=>{
  for(const[boss,max]of[[false,1],[true,3]]){let s={currentSegments:30,reservedSZ:0,reactionMax:max,reactionLeft:max,trackerBoss:boss},n=0;for(let i=0;i<6;i++){const w=T.applyTrackerReaction(s,2);if(w.ok){n++;s={...w.state,trackerBoss:boss};}}assert.equal(n,max);}
});
