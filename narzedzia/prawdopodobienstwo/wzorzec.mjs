/** Wypisuje rozstrzygnięcia prawdziwego kodu systemu jako JSON. Porównuje je z modelem test_gahla.py. */
import{d100Result,evaluateTest,pickHitLocation,applyIgnoreLow}from'../../gahla-resurrected/module/rules.mjs';
import{thresholdWounds}from'../../gahla-resurrected/module/canonical-rules.mjs';
const l=n=>Array.from({length:n},(_,i)=>i),kod=w=>w.criticalFailure?'kp':w.criticalSuccess?'ks':w.bonus?'b':w.success?'s':'p';
const rzuty=[1,0,-1].map(t=>l(100).map(i=>{const r=d100Result(i+1,{advantage:t>0,disadvantage:t<0});return[r.effectiveRoll,r.locationRoll];}));
const progi=[[2,8,12],[3,12,18],[6,27,39],[7,31,45],[11,50,71]];
console.log(JSON.stringify({
  rzuty,testy:l(131).map(t=>l(100).map(i=>kod(evaluateTest(i+1,t-10)))),lokacje:l(100).map(i=>pickHitLocation(i+1,true)),
  niskie:[0,1,2].map(p=>applyIgnoreLow([1,2,3,4,5,6,7,8,9,10],p)),
  progi,rany:progi.map(([minimum,baseI,baseII])=>l(200).map(d=>thresholdWounds(d,{baseI,baseII,minimum})))
}));
