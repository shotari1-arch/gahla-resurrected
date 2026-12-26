#!/usr/bin/env node
/** Czy Magiczny Manewr mieści się w jednej rundzie: koszty prawdziwych postaci przy różnych zniżkach. node splot.mjs [fragment nazwy] */
import './silnik/wezel.mjs';
const{HYBRYDY,hybryda}=await import('./silnik/magiczne-manewry.mjs'),{magicAccessTierForSchool,spellCostRank}=await import('../gahla-resurrected/module/talent-eligibility.mjs');
console.log('| Postać | Poziom | Tier magii | SZ | Koszt ciosu | 1/2/4/6: czar, razem OP | 1/2/3/4: czar, razem OP | Trafienie | UM/WIA |\n|---|---:|---:|---:|---:|---|---|---:|---:|');
const filtr=process.argv[2]??'';for(const h of Object.keys(HYBRYDY).filter(x=>x.includes(filtr)))for(const poziom of[5,8,11]){
  const x={};let a;for(const w of['D','E']){a=await hybryda(h,poziom,w);x[w]=a.opis.mm[0];}
  const opis=m=>m?`${m.czar.dmg}k10 za +${m.doplata}, ${m.op}`:'brak',s=HYBRYDY[h].szkola,t=Math.min(magicAccessTierForSchool(a,s),spellCostRank(a,s).rank);
  console.log(`| ${h} | ${poziom} | T${t} | ${a.system.derived.speedBase} | ${Number(a.mainWeapon.system.delay)+Number(a.system.derived.actionDelayMod||0)} | ${opis(x.D)} | ${opis(x.E)} | ${Math.round(100*x.D.szansaTrafienia)}% | ${Math.round(100*x.D.szansaCzaru)}% |`);
}
