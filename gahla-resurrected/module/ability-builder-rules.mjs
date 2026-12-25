import {conditionCost122,conditionKeys122} from './spell-costs122.mjs';
function i(v,d=0){const x=Number(v);return Number.isInteger(x)?x:d;}
function bool(v){return v===true||v==="true"||v===1||v==="1";}
/** Czar większy, niż pozwala jego Tier, liczy minimum OP jak czar Tieru odpowiadającego złożoności. */
/** Liczba gwiazdek manewru słowami: 1 gwiazdka, 2 gwiazdki, 5 gwiazdek. */
export const starsText=n=>{const a=Math.abs(Number(n)||0),t=a%100,u=a%10;return `${n} ${a===1?"gwiazdka":u>=2&&u<=4&&(t<12||t>14)?"gwiazdki":"gwiazdek"}`;};
export function spellMinimumOp(tier,complexity){
  const t=Math.min(4,Math.max(Number(tier)||1,Math.ceil(complexity/5)));
  return t>1&&complexity>5*(t-1)?t+3:4;
}
export function calculateSpell(state){
  const tier=i(state.tier,2),maxCost=i(state.costLimit,tier*5); let baseCost=0; const bullets=[]; const risksList=[]; let effectStr=""; let opReduction=0;
  const dmg=i(state.dmg); if(dmg>0){baseCost+=dmg;bullets.push(`Obrażenia ${dmg}k10`);effectStr+=`${dmg}k10 obrażeń. `;}
  const pen=i(state.pen); if(pen>0){baseCost+=pen*2;bullets.push(`Penetracja ${pen}`);}
  const elLevel=i(state.element); if(elLevel>0){baseCost+=elLevel===1?2:elLevel===2?5:9;const elName=state.elName||"Żywioł";bullets.push(`Element: ${elName} (Poz. ${elLevel})`);}
  if(bool(state.statdmg)){baseCost+=1;bullets.push("+dziesiętna UM/Wia do obr.");}
  const heal=i(state.heal); if(heal>0){baseCost+=3+heal;bullets.push(`Leczenie ${heal} ran`);effectStr+=`Leczy ${heal} ran. `;}
  const barrierPoints=i(state.barrier); if(barrierPoints>0){baseCost+=barrierPoints*2;bullets.push(`+${barrierPoints} Bariera`);}
  const hitB=i(state.hitbonus); if(hitB>0){baseCost+=hitB;bullets.push(`Trafienie +${hitB*10}`);}
  if(bool(state.haste)){baseCost+=9;bullets.push("Stan: Przyspieszenie");}
  const stateVal=conditionCost122(state.state); if(stateVal>0){baseCost+=stateVal;bullets.push(`Stan: ${conditionKeys122(state.state).join(" / ")} (${stateVal})`);}
  const armorMinus=i(state.armorminus); if(armorMinus>0){baseCost+=armorMinus*3;bullets.push(`Pancerz celu -${armorMinus}`);}
  const hitMinus=i(state.hitminus); if(hitMinus>0){baseCost+=hitMinus;bullets.push(`Trafienie celu -${hitMinus*10}`);}
  const odpMinus=i(state.odpminus); if(odpMinus>0){baseCost+=odpMinus*2;bullets.push(`ODP celu -${odpMinus*10}`);}
  const range=i(state.range); baseCost+=range;
  const isAoe=bool(state.aoe); if(isAoe){baseCost+=3;bullets.push("Obszar 10m²");}else baseCost+=1;
  const dur=i(state.duration); if(dur>0){baseCost+=dur;bullets.push(`Czas: ${dur} rund`);}
  if(bool(state.reaction)){baseCost+=5;bullets.push("Reakcja (Wymaga 4 OP)");}
  const minusOp=i(state.minusop); if(minusOp>0){baseCost+=minusOp*2;opReduction=minusOp*3;bullets.push(`Odjęcie OP -${minusOp} (koszt ${minusOp*2})`);}
  const custom=i(state.customCost); if(custom>0){baseCost+=custom;bullets.push(`${state.customDesc||"Własny efekt"} (+${custom})`);}
  let riskDiscount=0;
  if(state.spellClass==="Półmag"){
    const r=state.risks||{};
    if(bool(r.r_double)){riskDiscount+=2;risksList.push("Dublet = Pech (-2)");}
    if(bool(r.r_dmg7)){riskDiscount+=1;risksList.push("Obr. 8,9,10 to 7 (-1)");}
    if(bool(r.r_numpech)){riskDiscount+=1;risksList.push("Wybrana cyfra = pech (-1)");}
    if(bool(r.r_1dmg)){riskDiscount+=1;risksList.push("Jedynka = rana w siebie (-1)");}
    if(bool(r.r_aura)){riskDiscount+=2;risksList.push("Wyczerpanie aury (-2)");}
    if(bool(r.r_focus)){riskDiscount+=1;risksList.push("Mega skupienie (-1)");}
    if(bool(r.r_destab)){riskDiscount+=3;risksList.push("Destabilizacja Mocy (-3)");}
    if(bool(r.r_fatigue)){riskDiscount+=4;risksList.push("Zmęczenie po rzuceniu (-4)");}
    const rc=i(r.r_custom_cost); if(rc>0){riskDiscount+=rc;risksList.push(`Własne Ryzyko GM (-${rc})`);}
  }
  const focusReduction=Math.max(0,i(state.focus));
  // Skupienie buys extra construction budget BEFORE the Tier check; never deduct it twice.
  const complexityCost=Math.max(0,baseCost-focusReduction-riskDiscount),finalCost=complexityCost;
  let op=finalCost+1+3*focusReduction+(bool(state.book)?1:0)-opReduction;
  if(bool(state.book))bullets.push("Z księgi (+1 OP)");
  const minOp=spellMinimumOp(tier,complexityCost);
  op=Math.max(op,minOp);
  return {tier,maxCost,baseCost,riskDiscount,finalCost,op,minOp,range,rangeLabel:["Dotyk","Bliski","Średni","Daleki"][range]||"Daleki",target:isAoe?"Obszar":"1",bullets,risksList,effectStr,complexityCost,riskReduction:riskDiscount,constructionCost:finalCost,constructionBudget:maxCost,focusReduction,finalCastingCost:finalCost,valid:complexityCost<=maxCost&&focusReduction<=Math.max(1,i(state.magicAccessTier,tier))&&(!i(state.barrier)||dur>0)};
}

export function calculateManeuver(state){
  let stars=0;const bullets=[];
  const baseOp=i(state.w_op),baseDmg=i(state.w_dmg);
  const extraLimit=state.favourite?1:0;
  const strong=Math.max(0,Math.min(2+extraLimit,i(state.strong))),accurate=Math.max(0,Math.min(2+extraLimit,i(state.accurate))),pen=Math.max(0,Math.min(2+extraLimit,i(state.pen))),sweep=Math.max(0,Math.min(i(state.sweepLimit,3)+extraLimit,i(state.sweep)));
  const heavyWeapon=bool(state.weaponHeavy);
  const twoHandCapable=state.weaponTwoHandCapable===undefined?true:bool(state.weaponTwoHandCapable);

  if(strong>0){stars+=strong;bullets.push(`Silny ×${strong} (+${strong}k10): ${starsText(strong)}`);}
  if(accurate>0){stars+=accurate;bullets.push(`Celny ×${accurate} (+${accurate*10} do trafienia): ${starsText(accurate)}`);}
  if(pen>0){stars+=pen*2;bullets.push(`Penetrujący ×${pen} (+${pen} Penetracji): ${starsText(pen*2)}`);}
  if(bool(state.knockdown)){
    const cost=Math.max(0,3-(heavyWeapon?1:0)); stars+=cost;
    bullets.push(`Powalający ${heavyWeapon?" (broń Ciężka)":""}: ${starsText(cost)}`);
  }
  if(bool(state.bloody)){stars+=4;bullets.push("Krwawy: 4 gwiazdki");}
  if(bool(state.stun)){
    const cost=Math.max(0,4-(heavyWeapon?1:0)); stars+=cost;
    bullets.push(`Ogłuszający ${heavyWeapon?" (broń Ciężka)":""}: ${starsText(cost)}`);
  }
  if(sweep>0){stars+=sweep*2;bullets.push(`Zamaszysty (dodatkowe cele: ${sweep}, połowa obrażeń): ${starsText(sweep*2)}`);}
  const cc=i(state.customCost);if(cc!==0){stars+=cc;bullets.push(`${state.customDesc||"Własny efekt"}: ${starsText(cc)}`);}

  // Gwiazdki płaci się DOPIERO po wybraniu aspektów. Każda jednostka płatności to 1*.
  // Płatności są niezależne od bazowego ataku broni i nie są domyślną częścią manewru.
  const pDmg=Math.max(0,i(state.pay_dmg)),pOp=Math.max(0,i(state.pay_op)),pHit=Math.max(0,i(state.pay_hit));
  const totalPaid=pDmg+pOp+pHit;
  const fastRequested=Math.max(0,Math.min(2+extraLimit,i(state.fast)));
  const requestedTwoHanded=bool(state.twoHanded);
  const halfWeaponDice=requestedTwoHanded&&twoHandCapable;
  const minOp=Math.max(0,i(state.w_min_op));
  const delayBeforeFast=baseOp+pOp+(halfWeaponDice?2:0);
  const maxUsefulFast=minOp>0?Math.max(0,delayBeforeFast-minOp):2+extraLimit;
  const fast=Math.min(fastRequested,maxUsefulFast);
  const damageDiceDelta=strong-pDmg-fast;
  const delayDelta=pOp-fast+(halfWeaponDice?2:0);
  const modHit=(accurate*10)-(pHit*10);
  const penetrationBonus=pen;
  const extraTargets=sweep;

  if(pDmg>0) bullets.push(`−${pDmg}k10 obrażeń opłaca: ${starsText(pDmg)}`);
  if(pOp>0) bullets.push(`+${pOp} OP opłaca: ${starsText(pOp)}`);
  if(pHit>0) bullets.push(`−${pHit*10} do trafienia opłaca: ${starsText(pHit)}`);
  if(fast>0) bullets.push(`Szybki ×${fast}: −${fast}k10 obrażeń, −${fast} OP`);
  if(fastRequested>fast) bullets.push(`Szybki działa tylko ×${fast}, bo broń ma najmniejsze możliwe OP`);
  let halfDiceText="";
  if(halfWeaponDice){halfDiceText=" + 1/2 kości broni";bullets.push("Użycie obu rąk: +2 OP i połowa kości broni więcej");}
  else if(requestedTwoHanded&&!twoHandCapable){bullets.push("Użycie obu rąk: niedostępne dla tej broni");}

  // finalOp/finalDmg to podgląd aktualnej broni + świadomie wybrane delty.
  const rawFinalOp=Math.max(0,baseOp+delayDelta);
  const finalOp=Math.max(minOp,rawFinalOp);
  if(minOp>0 && rawFinalOp<minOp) bullets.push(`Minimalne OP tej broni: ${minOp}`);
  const modifiedDice=Math.max(0,baseDmg+damageDiceDelta);
  const halfBonus=halfWeaponDice?Math.ceil(baseDmg/2):0;
  const finalDmg=modifiedDice+halfBonus;
  stars=Math.max(0,stars);
  const hasModification=stars>0||totalPaid>0||fast>0||halfWeaponDice;
  const balanced=stars===totalPaid;
  return {
    stars,totalPaid,balanced,hasModification,
    baseOp,baseDmg,minOp,rawFinalOp,modifiedDice,halfBonus,finalOp,finalDmg,modHit,halfDiceText,bullets,weaponName:state.w_name||"Broń",
    damageDiceDelta,delayDelta,penetrationBonus,halfWeaponDice,extraTargets,
    heavyWeapon,twoHandCapable,fastRequested,fast
  };
}
