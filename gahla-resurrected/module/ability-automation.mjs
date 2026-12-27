import {customState125,customTotal125,activeCustom125,featureEntries125,favouriteBudget125,favouriteTalent125} from './gm-custom125.mjs';
import {conditionCost122,conditionKeys122,directTimedConditions122,customRiskSignature122} from './spell-costs122.mjs';
import {validateAuraPayment119} from './talent-aura119.mjs';
import {profile119,tier119} from './talent-values119.mjs';
import {talentTier,bloodPoints} from './talenty-walki.mjs';
import { powerSourceProfile, elementKey } from './canonical-rules.mjs';
import { calculateSpell, calculateManeuver, spellMinimumOp, starsText } from "./ability-builder-rules.mjs";
import { collectModifiers, resolveModifiers, itemsOf, modified } from "./effects-engine.mjs";
import { CONDITIONS } from "./rules.mjs";
import { magicAccessTierForSchool, spellCostRank } from "./talent-eligibility.mjs";
export const EXTRA_ASPECTS={
  removeCondition:{label:"Usunięcie / odporność na stan",cost:2,max:1},removeAll:{label:"Usunięcie / odporność na wszystkie stany",cost:5,max:1},
  statBonus:{label:"Bonus wybranej cechy +10",cost:1},damageBonus:{label:"Bonus obrażeń +1k10",cost:2},resistance:{label:"Jedna odporność +10",cost:1},allResistance:{label:"Wszystkie odporności +10",cost:3},
  defenseBonus:{label:"Obrona +10",cost:1},armorBonus:{label:"Pancerz +1",cost:3,max:2},threshold:{label:"Próg obrażeń +1",cost:1},elementArmor:{label:"Pancerz odporny na żywioł",cost:3,max:1},
  speedBonus:{label:"Szybkość: +1/+2/+3 SZ kosztuje 2/4/8 łącznie",cost:2,exponential:true},enchant:{label:"Umagicznienie broni / zbroi",cost:2,max:1},
  statPenalty:{label:"Test jednej cechy −10",cost:1},allTestsPenalty:{label:"Testy wszystkich cech −10",cost:3},speedPenalty:{label:"Szybkość −1",cost:2},thresholdPenalty:{label:"Próg obrażeń −1",cost:1},
  vulnerability:{label:"Nadwrażliwość na element",cost:6,max:1},trigger:{label:"Trigger (nie reakcja)",cost:1,max:1},
  asleep:{label:"Uśpienie",cost:7,max:1},blind:{label:"Ślepota",cost:5,max:1},fatigued:{label:"Zmęczenie",cost:6,max:1},burning:{label:"Podpalenie",cost:2,max:1},stunned:{label:"Oszołomienie",cost:4,max:1},frightened:{label:"Przerażenie",cost:4,max:1}
};
/** Rozmach Olbrzyma: tańszy Zamaszysty i dodatkowy cel, tylko z dwuręczną bronią do walki wręcz. */
export function sweepTalent(actor,weapon){
  const p=weapon&&Number(weapon.system.hands)===2&&!weapon.system.isRanged&&!weapon.system.reload?profile119('Rozmach Olbrzyma',tier119(actor,'Rozmach Olbrzyma')):null;
  return {discount:Number(p?.sweepDiscount||0),targets:Number(p?.extraTargets||0)};
}
export function calculateActorAbility(state,actor,{customRiskApproval=null}={}){
  const errors=[],warnings=[],trace=[],s=customState125(state),modifiers=collectModifiers(actor),mode=s.mode??"spell";
  for(const [key,value] of Object.entries(s))if(typeof value==="number"&&(!Number.isFinite(value)||value<0||(!Number.isInteger(value)&&!(key==="w_hands"&&value===1.5))))errors.push(`Niepoprawna wartość: ${key}`);
  const entries=[...featureEntries125(actor),...(s.gmCustom??[])],cx=mode==='maneuver'?'maneuver':'spell',custom=key=>customTotal125(mode==='maneuver'?(s.gmCustom??[]):entries,key,cx),favouriteBudget=favouriteBudget125(actor,s);
  if(s.favourite&&!favouriteTalent125(actor,mode))errors.push("Ulubione wymaga odpowiedniego talentu.");
  for(const m of activeCustom125(entries,cx))trace.push({source:m.source+" ("+m.target+")",before:0,after:m.value});
  if(mode==="maneuver"){
    const weapon=itemsOf(actor).find(i=>i.id===s.weaponId&&i.type==="weapon"&&i.system.equipped),giant=sweepTalent(actor,weapon);
    for(const [key,max]of Object.entries({strong:2,accurate:2,pen:2,sweep:3+giant.targets,fast:2}))if(Number(s[key]??0)>max+(s.favourite&&favouriteBudget>0?1:0))errors.push(`Aspekt ${key}: limit ${max+(s.favourite&&favouriteBudget>0?1:0)}.`);
    const c=calculateManeuver({...s,favourite:Boolean(s.favourite&&favouriteBudget>0),sweepLimit:3+giant.targets});
    if(giant.discount&&c.extraTargets){const saved=Math.min(giant.discount,2*c.extraTargets-1);c.stars-=saved;c.bullets.push('Rozmach Olbrzyma: Zamaszysty tańszy o '+starsText(saved).replace('gwiazdka','gwiazdkę'));}
    c.normalStars=c.stars;c.customStars=custom('stars');c.baseStars=c.normalStars+c.customStars;
    c.favouriteBudget=favouriteBudget;c.favouriteCovered=Math.max(0,Math.min(c.baseStars,favouriteBudget));
    c.stars=Math.max(0,c.baseStars-c.favouriteCovered);
    // Wojak: pierwszy bonus tańszy o 1. Zapisany wcześniej Manewr opłacony w całości pozostaje legalny.
    const cheaper=c.stars>0&&talentTier(actor,'Wojak')?1:0;c.stars-=cheaper;if(cheaper)c.bullets.push('Wojak: pierwszy efekt tańszy o 1 gwiazdkę');
    const paid=()=>c.totalPaid===c.stars||cheaper>0&&c.totalPaid===c.stars+cheaper;c.balanced=paid();c.hasModification=c.hasModification||c.baseStars>0;
    c.damageDiceDelta+=custom('dice');c.finalDmg=Math.max(0,c.finalDmg+custom('dice'));c.modHit+=custom('hit');c.penetrationBonus+=custom('pen');c.extraTargets+=custom('targets');c.delayDelta+=custom('op');c.finalOp=Math.max(c.minOp,c.baseOp+c.delayDelta);
    if(s.favourite)warnings.push("Ulubiony Manewr zajmuje normalny slot. Numeryczne limity aspektów +1; minimum OP broni nadal obowiązuje.");
    const aura=Number(s.pay_aura||0);try{if(aura)validateAuraPayment119(actor,aura,s.reservationItemId);}catch(error){errors.push(error.message);}c.totalPaid+=aura;c.balanced=paid();if(aura)c.bullets.push('Skupienie Bojowe: '+aura+' Aury zablokowane do zmiany Manewru');
    if(actor&&!weapon)errors.push("Wybierz wyposażoną broń postaci.");
    if(!c.balanced)errors.push("Koszt gwiazdek nie został dokładnie opłacony.");
    if(!c.hasModification)errors.push("To czysty atak — wybierz modyfikację.");
    if(Number(c.baseDmg)+Number(c.damageDiceDelta)<0)errors.push("Płatność wymaga więcej kości niż posiada broń.");
    if(s.customCost)warnings.push("Kreatywny: efekt i koszt wymagają ustalenia z MG.");
    const finalOp=modified(actor,c.finalOp,"delay",{kind:"maneuver"},Math.max(0,modified(actor,c.minOp??s.w_min_op,"minimumDelay")));
    return {...c,finalOp,errors,warnings,trace,valid:errors.length===0};
  }
  const school=s.spellClass;
  if(s.state&&String(s.state)!=='0'&&!conditionKeys122(s.state).length)errors.push('Nieznany Stan: wybierz efekt z listy.');
  for(const key of ['r_custom_cost']){const n=Number(s.risks?.[key]??0);if(!Number.isInteger(n)||n<0||(key==='r_delay'&&n>2))errors.push('Niepoprawna wartość Ryzyka: '+key);}

  if(Number(s.element)>0&&["light","shadow"].includes(elementKey(s.elName))&&school!=="Kapłan")errors.push("Światło i Cień są dostępne tylko Kapłanowi.");
  if(Number(s.element)>0&&!String(s.elName??"").trim())errors.push("Podaj nazwę wybranego elementu.");
  if(Number(s.range??0)>3||Number(s.element??0)>3)errors.push("Zasięg lub poziom elementu poza zakresem kreatora.");
  if(!["Półmag","Kapłan"].includes(school))errors.push("Wybierz Półmaga albo Kapłana.");
  if(!Number.isInteger(Number(s.tier))||Number(s.tier)<1||Number(s.tier)>4)errors.push("Tier musi być w zakresie 1–4.");
  const schoolAccessTier=actor&&actor.type==="character"?magicAccessTierForSchool(actor,school):Number(actor?.system?.derived?.tier??s.tier);
  const scroll=s.scroll===true;if(scroll)s.book=true;
  if(actor&&!scroll){
    if(actor.type==="character"&&schoolAccessTier<=0)errors.push("Archetyp nie daje bezpośredniego dostępu do tej szkoły. Opisowy most wymaga rozstrzygnięcia MG.");
    else if(Number(s.tier)>Number(schoolAccessTier||actor.system.derived.tier))errors.push("Tier zdolności przekracza dostępny Tier postaci dla tej szkoły.");
  }
  const costRank=actor?.type==="character"&&!scroll?spellCostRank(actor,school):null;
  if(costRank&&!costRank.rank)errors.push(`Potrzebny talent ${costRank.talent}. Bez niego postać może tylko używać zwojów.`);
  const c=calculateSpell(costRank?.rank?{...s,costLimit:costRank.limit}:s),context={school},discount=(aspect,cost,extra={})=>{
    const r=resolveModifiers(cost,"aspectCost",modifiers,{...context,aspect,...extra},0);trace.push(...r.trace);return r.value-cost;
  };
  let change=0,extraCost=0;
  if(s.selfTarget){change-=s.aoe?3:1;c.target="Rzucający";if(Number(s.range)>0)errors.push("Cel: rzucający wymaga zasięgu Dotyk.");}
  else if(s.aoe){const n=Number(s.areaUnits??1);if(!Number.isInteger(n)||n<1||n>100)errors.push("Obszar: wybierz 1–100 jednostek po 10 m².");else{extraCost+=3*(n-1);c.target=`Obszar ${n*10} m²`;}}
  else{const n=Number(s.targetCount??1);if(!Number.isInteger(n)||n<1||n>100)errors.push("Wybierz 1–100 celów.");else{extraCost+=n-1;c.target=String(n);}}
  if(Number(s.element)>0)change+=discount("element",([0,2,5,9][Number(s.element)]??9),{element:String(s.elName||"").toLowerCase()});
  if(Number(s.minusop)>0)change+=discount("minusop",Number(s.minusop)*2);
  if(Number(s.hitbonus)>=2)change+=discount("battleHit",1);
  if(Number(s.extraAspects?.damageBonus)>0)change+=discount("battleDamage",1);
  if(Number(s.heal)>0)change+=discount("heal",3+Number(s.heal));
  if(conditionCost122(s.state)>0)change+=discount("condition",conditionCost122(s.state),{condition:conditionKeys122(s.state).length===1?conditionKeys122(s.state)[0]:null});
  for(const [key,value] of Object.entries(s.extraAspects??{})){
    const def=EXTRA_ASPECTS[key],n=Number(value);if(!n)continue;
    if(!def||!Number.isInteger(n)||n<0||n>Number(def.max??100)){errors.push(`Niepoprawny aspekt ${key}`);continue;}
    const cost=def.exponential?2**n:def.cost*n;
    const chosenStat=key==="statPenalty"?(s.extraStatDebuff||s.extraStat):s.extraStat;
    extraCost+=cost;change+=discount(key,cost,{condition:s.removeCondition,stat:chosenStat});
    if(["asleep","blind","fatigued","burning","stunned","frightened"].includes(key)){change+=discount("condition",cost,{condition:key});}
    let detail="";
    if(key==="removeCondition"&&s.removeCondition)detail=` [${CONDITIONS[s.removeCondition]?.label??s.removeCondition}]`;
    else if((key==="statBonus"||key==="statPenalty")&&chosenStat)detail=` [${String(chosenStat).toUpperCase()}]`;
    c.bullets.push(`${def.label}${detail} ×${n} (${cost})`);
  }
  if(s.extraAspects?.removeCondition&&!s.removeCondition)errors.push("Wybierz stan usuwany lub blokowany przez zdolność.");
  const baseAspectCost=Math.max(0,c.baseCost+extraCost+change+custom('complexity')+custom(school==='Kapłan'?'miracleComplexity':'spellComplexity')),favouriteCovered=Math.min(baseAspectCost,favouriteBudget),blood=s.bloodEnergy?bloodPoints(actor):0,riskReduction=c.riskDiscount+blood,complexityCost=Math.max(0,baseAspectCost-favouriteCovered-Number(s.focus||0)-riskReduction);
  const focusReduction=Number(s.focus||0);
  if(s.bloodEnergy&&actor&&!blood)errors.push('Energia Krwi wymaga talentu.');
  if(blood)c.bullets.push('Energia Krwi: −'+blood+' kosztu, 1 Rana przy rzuceniu');
  // Native casters obtain access from their archetype tier; secondary archetype bridge
  // grants explicit cross-archetype access up to its computed bridge tier.
  const focusLimit=actor&&actor.type==="character"&&schoolAccessTier>0?schoolAccessTier:Number(s.tier);
  if(!Number.isInteger(focusReduction)||focusReduction<0||focusReduction>focusLimit)errors.push("Skupienie: poziom musi być od 0 do Tieru dającego dostęp do magii.");
  if(Number(s.barrier)>0&&!(Number(s.duration)>0))errors.push("Bariera wymaga osobno wykupionej Długości co najmniej 1 rundy.");
  const finalCost=Math.max(0,complexityCost+custom('finalCost'));
  const minOp=spellMinimumOp(s.tier,complexityCost);
  const book=s.book?resolveModifiers(1,"bookDelay",modifiers,context,0).value:0;
  const extraDelay=3*focusReduction;
  const rawDelay=finalCost+1+extraDelay+book-Number(s.minusop||0)*3;
  const delayResult=resolveModifiers(rawDelay,"spellDelay",modifiers,context);trace.push(...delayResult.trace);
  const minimum=Math.max(0,modified(actor,minOp,"minimumDelay",{kind:"spell"}));
  const op=Math.max(minimum,modified(actor,delayResult.value,"delay",{kind:"spell"})+customTotal125(s.gmCustom??[],"op","spell"));
  if(scroll)c.bullets.push("Zwój");
  if(complexityCost>c.maxCost&&(!costRank||costRank.rank))errors.push(`Złożoność przekracza ${costRank?`limit rangi talentu ${costRank.talent}`:"limit Tieru"}: ${complexityCost} / ${c.maxCost}.${costRank&&costRank.rank<4?` Wyższą złożoność daje ranga ${Math.min(4,Math.ceil(complexityCost/5))} tego talentu.`:""} Skupienie jest już odjęte; nie obniża kosztu drugi raz.`);
  if(conditionKeys122(s.state).length>1)errors.push("Historyczny wspólny Stan: wybierz jeden konkretny efekt w kreatorze.");
  if(directTimedConditions122(s).length&&!(Number(s.duration)>0))errors.push("Stan bez naturalnego końca wymaga Długości co najmniej 1 rundy.");
  if(school==="Półmag"&&Number(s.risks?.r_custom_cost)>0&&customRiskApproval!==customRiskSignature122(s))warnings.push("Własne Ryzyko: WYMAGA AKCEPTACJI MG; zapis jako projekt, rzucanie zablokowane.");
  if(s.reaction&&op!==4)errors.push("Zaklęcie reakcyjne musi mieć OP równe 4.");
  const sources=itemsOf(actor).filter(i=>i.type==="powerSource"&&i.system.equipped),source=s.sourceId?itemsOf(actor).find(i=>i.id===s.sourceId&&i.type==="powerSource"&&i.system.equipped):sources[0];
  if(s.sourceId&&!source)errors.push("Wybrane Źródło Mocy nie jest wyposażone / dostępne.");
  if(sources.length>1&&!s.sourceId)errors.push("Wybierz jedno z wyposażonych Źródeł Mocy.");
  if(!source)warnings.push("Brak wyposażonego Źródła Mocy: brak premii źródła.");
  if(s.customCost||s.risks?.r_custom_cost)warnings.push("Własny efekt / Ryzyko: koszt i działanie zatwierdza MG.");

  const sourceProfile=powerSourceProfile(source,Number(s.element)>0?s.elName:'');errors.push(...sourceProfile.errors);
  return {...c,bloodEnergy:blood>0,baseAspectCost,favouriteBudget,favouriteCovered,baseCost:c.baseCost+extraCost,complexityCost,riskReduction,constructionCost:finalCost,constructionBudget:c.maxCost,focusReduction,finalCastingCost:finalCost,requiredTier:Math.max(1,Math.ceil(complexityCost/5)),customRiskPending:school==="Półmag"&&Number(s.risks?.r_custom_cost)>0&&customRiskApproval!==customRiskSignature122(s),finalCost,minOp:minimum,op,errors,warnings,trace,sourceId:source?.id??"",sourceBonus:sourceProfile.test,sourcePoints:sourceProfile.bonus,sourceCriticalPoints:sourceProfile.critical,sourceDice:sourceProfile.dice,valid:errors.length===0};
}
