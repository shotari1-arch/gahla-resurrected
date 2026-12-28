import {DialogV2} from "./okna.mjs";
import {resolveExtraTargets,sweepShare,giantSwingReady,consumeGiantSwing} from './wiele-celow.mjs';
import {isTrigger146,armedTrigger146,armTrigger146,triggerControls146} from './trigger146.mjs';
import {handsTier136,handsView136,handItem136,held136} from './hands136.mjs';
import {rollModifierField129,parseRollModifier129} from './roll-dialog129.mjs';
import {auraExhaustion126} from './rules-closure126.mjs';
import {maneuverItemSystem} from './ability-builder.mjs';
import {confirmActorCustom125,confirmCustom125} from './custom-ui125.mjs';
import {abilityState125,favouriteItems125} from './gm-custom125.mjs';
import {healingFromSpell124,directHealing124,passedInCombat124,ensureHolyHands124} from './healing-pass124.mjs';
import {absorbBarrier123,expireBarrier123} from './barrier123.mjs';
import {craftBonus120,promptCraft120} from './craft120.mjs';
import {checkRanged120} from './ranged120.mjs';
import {talentUsable119} from './talent-eligibility.mjs';
import {fullForm119,formResistance119,formRank119} from './form-canon119.mjs';
import {saveAuraManeuver119} from './talent-aura119.mjs';
import {infusion119} from './talent-infusion119.mjs';
import {chooseSpirit119} from './talent-spirit119.mjs';
import {defenseLabel119,payDefense119,reactionState,reflex119} from './talent-defense119.mjs';
import {aim119 as aimBonus,naturalAttack119,tier119,sequenceDiscount119,sequenceResult119} from './talent-values119.mjs';
import {promptArt} from './talent-choices119.mjs';
import {promptWeaponKind} from './mistrz-broni.mjs';
import {rankData,rankCost,currentRank,effectTier} from './talent-ranks.mjs';
import {monkAttack,promptMonkWeapon,monkTalent} from './monk118.mjs';
import {recordInjury,injuryContext} from './injury-runtime.mjs';
import {controlledSequence,sequenceNext,bodyRuneCost,spellCriticalFailureStart} from './canon-mechanics.mjs';
import { ledgerPatch, itemSnapshot } from './development-ledger.mjs';
import { effectRuleOf, effectRulesOf } from './effect-rule.mjs';
import { allocateSpellQuality, spellConditions, spellConditionDefinition, isOffensiveSpell } from './spell-quality.mjs';
import { holyFlameIgnoresResistance, elementKey, auraAccess, effectiveThresholds, thresholdWounds, powerSourceProfile, spellDamageType, preparationErrors } from './canonical-rules.mjs';
import { requestDefense } from "./defense-declarations.mjs";
import { modified, conditionLevel, activeRule } from "./effects-engine.mjs";
import { serial, rollWithDeclarations, resetResources, consumeStun, purchaseTalent } from "./automation-runtime.mjs";
import { talentErrors } from "./automation-rules.mjs";
import { calculateActorAbility } from "./ability-automation.mjs";
import { randomUniform, evaluateTest, naturalCritical, rollD100, rollDice, getAttackTarget, pickHitLocation, woundCountFromDamage, capWoundsPerHit, lingeringWoundScore, parseDiceFormula, damageFromAttack, getDamageResistance, applyIgnoreLow, tens, CONDITIONS, ELEMENTS } from "./rules.mjs";
import { effectiveSegments, normalizeTrackerState, applyTrackerAction, applyTrackerReaction, startTrackerRound, cancelTrackerLong } from "./tracker-rules.mjs";
import { explicitTalentPrerequisites } from "./talent-tree-rules.mjs";
import { maneuverAttackProfile, weaponMinimumDelay } from "./maneuver-rules.mjs";
import { spellStoredDelay } from "./item-data.mjs";
import { isScroll, schoolOfSpell } from "./splot.mjs";
import { dualProfile, dualLabel } from "./dwie-bronie.mjs";
import { weaveProfile, weaveTest, weaveStep, weaveLabel } from "./magiczny-manewr.mjs";
import { openingDelay, consumeOpening, quickOpening, spellElement, echoDice, rememberSpell, payBlood, raging, rageAfterWounds, strategySegments, talentTier } from "./talenty-walki.mjs";
import { woundHP, absorbBarrierHP } from "./rany-hp.mjs";
import { armorContributors, computeIgnoreLowAtLocation, shieldCovers, wearsSolidArmor } from "./armor-rules.mjs";
import { talentAllowedForRace, talentAllowedForArchetype, archetypeTalentTierForActor, talentAllowedForSpecial, minimumTalentTier, spellCostRank } from "./talent-eligibility.mjs";
import { weaponTrainingBonusPoints } from "./talent-balance.mjs";
import { attackChanceHtml } from "./szansa.mjs";
import { inferWoundProfile, profileLabel, resolveLingeringWound } from "./lingering-wounds.mjs";
import {combatOf} from './starcie.mjs';


function weaponMetalBonuses(item){
  const metal=String(item?.system?.metal||"").toLowerCase();
  return {
    delay:(metal.includes("lekki")||metal.includes("elficki"))?-1:0,
    hit:(metal.includes("zbalans"))?10:0,
    dice:(metal.includes("ciężki")||metal.includes("krasnoludzki"))?1:0,
    dragonFireDice:metal.includes("smoczy oddech")?3:0,
    penetration:metal.includes("ostrzejszy")?1:0,
    element:metal.includes("smoczy oddech")?"fire":"",
    magical:!metal.includes("antymagiczny")&&(metal.includes("umagiczniony")||metal.includes("magiczny"))||metal.includes("smoczy oddech"),
  };
}

function runeWeaponMods(item){
  const runes=Array.isArray(item?.system?.runes)?item.system.runes:[];
  const elementRune=runes.includes("Runa Elementu")?String(item.system.runeElement||""):"";
  return {
    damageDice:(runes.includes("Runa Obrażeń")?1:0)+(elementRune?1:0),
    penetration:runes.includes("Runa Penetracji")?1:0,
    magical:runes.includes("Runa Magiczna")||Boolean(elementRune),
    element:elementRune,
    advantage:runes.includes("Runa Ułatwienia w ataku / strzale")
  };
}

async function promptManualModifier({title="Modyfikator rzutu",automatic=0,info=""}={}){
  while(true){
  const fd=await DialogV2.input({
    window:{resizable:true,title},
    position:{width:520,height:"auto"},
    content:`<div class="gahla-roll-dialog"><label>Modyfikator od MG ${rollModifierField129}</label>${Number(automatic)?`<p>Karta dolicza już ${Number(automatic)>0?"+":"−"}${Math.abs(Number(automatic))}.</p>`:""}${info}</div>`,
    ok:{label:"Rzuć test"}
  });
  if(!fd) return null;
  try{return parseRollModifier129(fd.modifier);}catch(error){ui.notifications.warn(error.message);}
  }
}

function minDelayDefault(cost){ const c=Number(cost||0); return c<=5?4:c<=10?5:c<=15?6:7; }

function escapeHtml(value){ return foundry.utils.escapeHTML(String(value??"")); }
const LOCATION_LABELS={head:"Głowa",leftArm:"Lewa ręka",rightArm:"Prawa ręka",body:"Korpus",rightLeg:"Prawa noga",leftLeg:"Lewa noga"};
function locationLabel(key){ return LOCATION_LABELS[String(key||"")]||String(key||"—"); }
/** Liczba ze znakiem, z prawdziwym minusem. */
const signedMinus=value=>`${Number(value)>0?"+":"−"}${Math.abs(Number(value))}`;
/** Forma rzeczownika przy liczbie, na przykład 1 Ranę, 2 Rany, 5 Ran. */
const plural=(n,one,few,many)=>n===1?one:[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?few:many;
function resultLabel(result){
  if(result?.criticalSuccess)return "KRYTYCZNY SUKCES";
  if(result?.criticalFailure)return "KRYTYCZNA PORAŻKA";
  if(result?.bonus)return "SUKCES Z BONUSEM";
  return result?.success?"SUKCES":"PORAŻKA";
}
function resultClass(result){ return result?.success?"success":result?.criticalFailure?"critical-failure":"failure"; }

async function promptDefensiveAura(targetActor,dice,{dicePerPoint=1}={}){
  const incoming=Math.max(0,Number(dice||0));
  const available=auraAccess(targetActor).allowed?Math.max(0,Number(targetActor?.system?.combat?.aura?.value||0)):0;
  const perPoint=Math.max(1,Number(dicePerPoint||1));
  if(incoming<=0||available<=0)return {points:0,reducedDice:0,remainingDice:incoming,dicePerPoint:perPoint};
  const usefulMax=Math.min(available,Math.ceil(incoming/perPoint));
  const fd=await DialogV2.input({
    window:{resizable:true,title:`Aura: ${targetActor.name}`},
    position:{width:580,height:"auto"},
    content:`<div class="gahla-roll-dialog gahla-aura-dialog"><div class="gahla-dialog-kpis"><span><small>Kości przed Aurą</small><b>${incoming}k10</b></span><span><small>Dostępna Aura</small><b>${available}</b></span><span><small>Za 1 punkt</small><b>−${perPoint}k10</b></span></div><label>Ile Aury wydać? <input type="number" name="points" min="0" max="${usefulMax}" value="0" autofocus></label><p class="gahla-note">Najwięcej przyda się ${usefulMax}. Zostanie wtedy ${Math.max(0,incoming-usefulMax*perPoint)}k10 obrażeń.</p></div>`,
    ok:{label:"Wydaj Aurę i rzuć obrażenia"}
  });
  if(!fd)return null;
  const points=Math.max(0,Math.min(usefulMax,Number(fd.points||0)));
  if(points>0){
    const spent=await targetActor.spendAura(points);
    if(!spent)return ui.notifications.warn("Gahla: nie udało się wydać Aury."),null;
  }
  const reducedDice=Math.min(incoming,points*perPoint);
  return {points,reducedDice,remainingDice:Math.max(0,incoming-reducedDice),dicePerPoint:perPoint};
}

export class GahlaActor extends Actor {
  get activeArmor(){ return this.items.filter(i=>i.type==="armor" && i.system.equipped&&!fullForm119(this)); }
  get weapons(){ return this.items.filter(i=>i.type==="weapon"); }
  get mainWeapon(){ return this.weapons.find(i=>i.system.equipped) ?? this.weapons[0]; }
  get powerSource(){ return this.items.find(i=>i.type==="powerSource" && i.system.equipped); }
  get knownTalents(){ return this.items.filter(i=>i.type==="talent" && i.system.learned); }
  get effectiveTalents(){return this.knownTalents.filter(i=>talentUsable119(this,i));}
  get isMinion(){ return this.type==="minion"; }
  get usesHP(){ return this.type==="minion" || this.type==="standard"; }
  get isNPC(){ return ["minion","standard","elite","boss","bossPart"].includes(this.type); }
  get armorIgnoreLow(){ return this.activeArmor.reduce((m,i)=>Math.max(m,Number(i.system.ignoreLow||0)),0); }

  hasCondition(key){ return conditionLevel(this,key)>0; }

  get trackerBaseSZ(){ return Math.max(1, Number(this.system.combat.speedOverride||0) || Number(this.system.derived.speedBase||1)); }
  get trackerIsBoss(){ return Boolean(this.system.combat.trackerBoss || this.type === "boss" || this.type === "bossPart"); }

  async #syncTrackerInitiative(){
    const combat=combatOf(this);
    if(!combat) return;
    const combatant=combat.combatants.find(c=>c.actor?.id===this.id);
    if(!combatant) return;
    // Use the same synchronization path as weapon/spell actions. Avoid core
    // updateTurn semantics because Gahla initiative is a spendable pool, not
    // a fixed one-turn-per-combatant list.
    if(combat.syncCombatantFromActor) return combat.syncCombatantFromActor(combatant,{advance:false});
    const initiative=Number(this.system.combat.currentSegments)||0;
    if(combat.setInitiative) return combat.setInitiative(combatant.id,initiative);
    return combat.updateEmbeddedDocuments("Combatant",[{_id:combatant.id,initiative}],{gahlaSync:true});
  }

  async setTrackerBoss(value){
    const trackerBoss=Boolean(value);
    const reactionMax=trackerBoss?3:1;
    const reactionLeft=Math.min(reactionMax,Math.max(0,Number(this.system.combat.reactionLeft||0)));
    await this.update({"system.combat.trackerBoss":trackerBoss,"system.combat.reactionMax":reactionMax,"system.combat.reactionLeft":reactionLeft},{gahlaTrackerSync:true});
    await this.#syncTrackerInitiative();
  }

  async adjustTrackerBaseSZ(delta){
    const oldBase=this.trackerBaseSZ;
    const nextBase=Math.max(1,oldBase+Number(delta||0));
    const appliedDelta=nextBase-oldBase;
    if(!appliedDelta) return nextBase;
    const current=Math.max(0,Number(this.system.combat.currentSegments||0)+appliedDelta);
    const reserved=Math.min(current,Number(this.system.combat.reservedSZ||0));
    await this.update({"system.combat.speedOverride":nextBase,"system.combat.currentSegments":current,"system.combat.reservedSZ":reserved},{gahlaTrackerSync:true});
    await this.#syncTrackerInitiative();
    return nextBase;
  }

  /** Atak / czar / akcja droższa niż dostępne segmenty — wybór: Akcja Długa, Przeniesienie albo Anuluj. */
  async promptShortAction(cost,{allowConfirmFallback=false}={}){
    const s=normalizeTrackerState({...this.system.combat,trackerBoss:this.trackerIsBoss},{reactionMax:this.trackerIsBoss?3:1,currentSegments:this.system.combat.currentSegments});
    const available=effectiveSegments(s),n=Number(cost);
    if(s.longDebt>0||s.longReady||s.done||s.passedThisRound||!Number.isInteger(n)||n<1)return null;
    const wait=DialogV2.wait;
    const actual=s.transferSegments>0?Math.max(2,n-s.transferSegments):n;
    if(typeof wait!=="function"){
      if(allowConfirmFallback&&typeof DialogV2.confirm==="function"){
        const yes=await DialogV2.confirm({window:{resizable:true,title:"Akcja Długa"},yes:{label:"Rozpocznij Akcję Długą"},no:{label:"Nie zaczynaj"},content:`<p>Rozpocząć Akcję Długą za ${actual} OP? Rozstrzygniesz ją, gdy zapłacisz całość. Do tego czasu nie masz Reakcji.</p>`,rejectClose:false});
        return yes?"long":null;
      }
      return null;
    }
    const buttons=[{action:"long",label:`Akcja Długa (teraz ${Math.min(actual,available)} z ${actual} OP)`,default:true}];
    if(available>0)buttons.push({action:"transfer",label:`Przenieś segmenty (${available})`});
    buttons.push({action:"cancel",label:"Anuluj"});
    const choice=await wait({window:{resizable:true,title:"Za mało segmentów"},content:`<p>Akcja kosztuje <b>${actual} OP</b>, dostępne segmenty: <b>${available}</b>.</p><p><b>Akcja Długa</b>: teraz płacisz tyle, ile masz, resztę w następnej rundzie. Akcję rozstrzygasz po zapłaceniu całości i do tego czasu nie masz Reakcji.</p>${available>0?'<p><b>Przeniesienie</b>: kończysz rundę, a te segmenty obniżą koszt pierwszej akcji w następnej (najmniej do 2 OP).</p>':''}`,buttons,rejectClose:false});
    if(choice==="transfer"){const res=await this.trackerAction(n,"c");return res?.ok?"transfer":null;}
    return choice==="long"?"long":null;
  }

  async promptTransferIfShort(cost){
    const s=normalizeTrackerState({...this.system.combat,trackerBoss:this.trackerIsBoss},{reactionMax:this.trackerIsBoss?3:1,currentSegments:this.system.combat.currentSegments});
    const available=effectiveSegments(s);
    const n=Number(cost);
    const actual=s.transferSegments>0?Math.max(2,n-s.transferSegments):n;
    if(s.longDebt>0||s.longReady||s.done||s.passedThisRound||available<=0||!Number.isInteger(n)||n<1||actual<=available) return {offered:false,transferred:false};
    const confirmFn=DialogV2.confirm;
    if(typeof confirmFn!=="function") return {offered:false,transferred:false};
    const yes=await confirmFn({
      window:{resizable:true,title:"Przeniesienie Akcji"},
      content:`<p>Brakuje segmentów SZ na wykonanie akcji (koszt: <b>${actual} OP</b>, dostępna SZ: <b>${available}</b>).</p><p>Czy wykonać <b>Przeniesienie Akcji</b>? Pozostałe <b>${available}</b> segmentów przejdzie jako zaliczka na pierwszą akcję w następnej rundzie (koszt min. 2 OP) i zakończy Twoje działania w tej rundzie.</p>`,
      rejectClose:false
    });
    if(!yes) return {offered:true,transferred:false};
    const res=await this.trackerAction(n,"c");
    if(res?.ok) ui.notifications?.info?.(`Gahla: Przeniesienie Akcji (${available} OP zaliczki na następną rundę).`);
    return {offered:true,transferred:Boolean(res?.ok),result:res};
  }

  async trackerAction(cost,mode="n",{bossPauseEligible=false}={}){
    if(this.system.combat.passedThisRound&&mode!=="c")return {ok:false,error:"PAS: własne działania zakończone do końca rundy."};
    if(await consumeStun(this))return {ok:false,error:"Oszołomienie — stracona akcja"};
    const state=normalizeTrackerState({...this.system.combat,trackerBoss:this.trackerIsBoss},{reactionMax:this.trackerIsBoss?3:1,currentSegments:this.system.combat.currentSegments});
    const result=applyTrackerAction(state,cost,mode);
    if(!result.ok){ ui.notifications.warn(`Gahla: ${result.error}`); return result; }
    const s=result.state;
    const update={
      "system.combat.currentSegments":s.currentSegments,
      "system.combat.reservedSZ":s.reservedSZ,
      "system.combat.reactionMax":s.reactionMax,
      "system.combat.reactionLeft":s.reactionLeft,
      "system.combat.reactionUsed":s.reactionUsed,
      "system.combat.normalDebt":s.normalDebt,
      "system.combat.longDebt":s.longDebt,
      "system.combat.longReady":s.longReady,
      "system.combat.transferSegments":s.transferSegments,
      "system.combat.justActed":s.justActed,
      "system.combat.done":s.done,
      "system.combat.reactionPenalty":0
    };
    await this.update(update,{gahlaTrackerSync:true});
    if(mode!=="n" || result.cost>0) await this.#syncTrackerInitiative();
    if(mode==="n")await combatOf(this)?.completeGahlaAction?.(this,{bossPauseEligible});
    if(mode==="l"&&!this.flags?.["gahla-resurrected"]?.pendingSpell&&!this.flags?.["gahla-resurrected"]?.pendingAttack&&!this.flags?.["gahla-resurrected"]?.pendingZone)await this.setFlag("gahla-resurrected","pendingMainAction",{bossPauseEligible});
    // An action recorded from the full Gahla tracker is a real initiative action.
    // Re-evaluate the active combatant by remaining SZ, just like weapon/spell actions.
    if(combatOf(this)?.advanceGahlaTurn && (mode!=="n" || result.cost>0)) {
      await combatOf(this).advanceGahlaTurn({allowRoundAdvance:true});
    }
    return result;
  }

  async trackerReaction(cost,kind=""){
    cost=modified(this,cost,"reactionCost",{},1);
    const state=normalizeTrackerState(reactionState(this),{reactionMax:this.trackerIsBoss?3:1,currentSegments:this.system.combat.currentSegments});
    const result=applyTrackerReaction(state,cost,kind);
    if(!result.ok){ ui.notifications.warn(`Gahla: ${result.error}`); return result; }
    const s=result.state;
    await this.update({
      "system.combat.currentSegments":s.currentSegments,
      "system.combat.reservedSZ":s.reservedSZ,
      "system.combat.reactionMax":s.reactionMax,
      "system.combat.reactionLeft":s.reactionLeft,
      "system.combat.reactionUsed":s.reactionUsed,
      "system.combat.reactionKind":s.reactionKind??""
    },{gahlaTrackerSync:true});
    await this.#syncTrackerInitiative();
    return result;
  }

  async trackerCancelLong(){
    const result=cancelTrackerLong({...this.system.combat,trackerBoss:this.trackerIsBoss});
    if(!result.ok){ ui.notifications.warn(`Gahla: ${result.error}`); return result; }
    await this.update({"system.combat.longDebt":0,"system.combat.longReady":false,"system.combat.done":true,"flags.gahla-resurrected.pendingSpell":null,"flags.gahla-resurrected.pendingReload":null,"flags.gahla-resurrected.pendingAttack":null,"flags.gahla-resurrected.pendingZone":null},{gahlaTrackerSync:true});
    await this.#syncTrackerInitiative();
    return result;
  }

  async resolveLongAction(){
    return serial('long-resolution:'+this.uuid,async()=>{
    if(!this.system.combat.longReady)return false;
    const pending=this.flags?.['gahla-resurrected']?.pendingSpell,pendingReload=this.flags?.['gahla-resurrected']?.pendingReload,pendingAttack=this.flags?.['gahla-resurrected']?.pendingAttack,pendingZone=this.flags?.['gahla-resurrected']?.pendingZone;
    // Po opłaceniu Akcji Długiej pozostałe segmenty bieżącej rundy pozostają do dyspozycji (done zostaje false).
    await this.update({'system.combat.longReady':false,'system.combat.done':false,'flags.gahla-resurrected.pendingSpell':null,'flags.gahla-resurrected.pendingReload':null,'flags.gahla-resurrected.pendingAttack':null,...(pendingZone?{'flags.gahla-resurrected.pendingZone':null}:{})});
    if(pendingZone){const {placeZone119}=await import('./talent-zones119.mjs');await placeZone119(this,pendingZone);await combatOf(this)?.completeGahlaAction?.(this);return true;}
    if(pendingAttack){
      const weapon=this.items.get(pendingAttack.weaponId),maneuver=pendingAttack.maneuverId?this.items.get(pendingAttack.maneuverId):null,target=pendingAttack.targetUuid?await fromUuid(pendingAttack.targetUuid):null;
      if(weapon&&target)await this.rollAttack(target,weapon,{...pendingAttack.options,maneuver,longResolution:true,promptModifier:false});
      else {await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:this}),content:'<p>Akcja Długa opłacona, ale broń lub cel ataku już nie istnieje — rozstrzygnij ręcznie.</p>'});await combatOf(this)?.completeGahlaAction?.(this);}
      return true;
    }
    if(pendingReload){const weapon=this.items.get(pendingReload.itemId);if(weapon?.type==='weapon')await weapon.update({'flags.gahla-resurrected.loadedShots':pendingReload.shots});await combatOf(this)?.completeGahlaAction?.(this);return true;}
    if(pending){const item=this.items.get(pending.itemId);if(item)await item.roll({...pending.options,target:pending.targetUuid?await fromUuid(pending.targetUuid):null,longResolution:true,promptModifier:false});}
    else {await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:this}),content:'<p>Akcja Długa opłacona. Rozstrzygnij jej efekt; pozostałe segmenty tej rundy pozostają do dyspozycji.</p>'});await combatOf(this)?.completeGahlaAction?.(this,this.flags?.['gahla-resurrected']?.pendingMainAction??{});await this.setFlag('gahla-resurrected','pendingMainAction',null);}
    return true;
    });
  }

  async trackerStartRound({sync=true}={}){
    const state=normalizeTrackerState({...this.system.combat,trackerBoss:this.trackerIsBoss},{reactionMax:this.trackerIsBoss?3:1});
    const result=startTrackerRound(state,this.trackerBaseSZ+strategySegments(this));
    await this.update({
      "system.combat.passedThisRound":false,
      "system.combat.currentSegments":result.currentSegments,
      "system.combat.reservedSZ":result.reservedSZ,
      "system.combat.reactionMax":result.reactionMax,
      "system.combat.reactionLeft":result.reactionLeft,
      "system.combat.reactionUsed":result.reactionUsed,
      "system.combat.reactionKind":result.reactionKind,
      "system.combat.reactionPenalty":0,
      "system.combat.normalDebt":result.normalDebt,
      "system.combat.longDebt":result.longDebt,
      "system.combat.longReady":result.longReady,
      "system.combat.transferSegments":result.transferSegments,
      "system.combat.justActed":result.justActed,
      "system.combat.done":result.done
    },{gahlaTrackerSync:true});
    if(sync) await this.#syncTrackerInitiative();
    return result;
  }

  async rollTest(stat,{modifier=0,advantage=false,disadvantage=false,label=null,promptModifier=true,casting=false,actingLocation="",movement=false,againstCondition="",craft="",task="",rerollBonus146=0}={}){
    const context=await injuryContext(this,{location:actingLocation,movement,prompt:promptModifier});if(!context)return null;
    if(promptModifier&&!casting){
      const {testContext144}=await import('./niziolek144.mjs');const chosen=await testContext144(this,stat,{task,againstCondition});if(!chosen)return null;({task,againstCondition}=chosen);
    }
    if(againstCondition==="darkness")advantage=true;
    advantage=advantage||modified(this,0,"advantage",{kind:"test",stat,task})>0||formResistance119(this,stat,againstCondition);
    const suppliedModifier=Number(modifier||0)+craftBonus120(this,craft);
    let conditionModifier=modified(this,0,"test",{kind:"test",stat,againstCondition,...context});
    disadvantage=disadvantage||modified(this,0,"disadvantage",{kind:"test",stat})>0;
    if(this.hasCondition("frozen") && stat==="zr") disadvantage=true;
    if(this.hasCondition("auraWeak") && stat==="per") disadvantage=true;
    const automaticModifier=suppliedModifier+conditionModifier+Number(rerollBonus146||0);
    const manualModifier=promptModifier?await promptManualModifier({title:`${label??String(stat).toUpperCase()} — modyfikator`,automatic:automaticModifier}):0;
    if(manualModifier===null) return null;
    const finalModifier=automaticModifier+Number(manualModifier||0);
    const target=Number(this.system.stats?.[stat]??this.system.derived?.[stat]??0)+finalModifier;
    const r=await rollWithDeclarations(this,{advantage,disadvantage});
    const result=evaluateTest(r.final,target);
    if(casting&&r.final>=spellCriticalFailureStart(this,stat))Object.assign(result,{success:false,bonus:false,criticalSuccess:false,criticalFailure:true});
    const rerollModifier=suppliedModifier+Number(manualModifier||0);
    const fateButton=Number(this.system.fate.personal||0)>0?`<button type="button" data-action="gahla-fate-test" data-actor="${escapeHtml(this.uuid)}" data-stat="${escapeHtml(stat)}" data-casting="${Boolean(casting)}" data-acting-location="${escapeHtml(context.location)}" data-movement="${Boolean(context.movement)}" data-modifier="${Number(rerollModifier)}" data-advantage="${Boolean(advantage)}" data-disadvantage="${Boolean(disadvantage)}" data-label="${escapeHtml(label??stat.toUpperCase())}">Przerzuć test za Punkt Losu</button>`:"";
    const testStatus=resultLabel(result);
    const content=`<div class="gahla-chat gahla-chat-card gahla-test-card"><header class="gahla-chat-header"><div><h3>Test: ${foundry.utils.escapeHTML(label??stat.toUpperCase())}</h3></div><span class="gahla-chat-status ${resultClass(result)}">${testStatus}</span></header><div class="gahla-chat-kpis"><span><small>Rzut</small><b>${String(r.final).padStart(2,"0")}</b></span><span><small>Próg</small><b>${target}</b></span>${finalModifier?`<span><small>Modyfikator</small><b>${finalModifier>0?"+":"−"}${Math.abs(finalModifier)}</b></span>`:""}</div>${(advantage||disadvantage)?`<p class="gahla-chat-muted">${advantage?"Ułatwienie":"Utrudnienie"}: ${naturalCritical(r.raw)?`wynik ${r.raw} liczy się bez zamiany cyfr`:`z ${r.raw} i ${r.alternate} liczy się ${r.final}`}.</p>`:""}${fateButton?`<div class="gahla-chat-actions gahla-chat-fate">${fateButton}</div>`:""}</div>`;
    await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:this}),content});
    await this.setFlag?.("gahla-resurrected","lastRoll",{kind:"test",combatId:combatOf(this)?.id,success:result.success,stat,againstCondition,options:{modifier:rerollModifier,advantage,disadvantage,label,casting,actingLocation:context.location,movement:context.movement,againstCondition,craft:"",task}});
    return {...result,...r,modifier:finalModifier,manualModifier};
  }

  /** Próg trafienia oraz Ułatwienie i Utrudnienie przed Reakcją celu. Niczego nie zmienia i o nic nie pyta. */
  attackThreshold(targetActor,weapon,{modifier=0,calledShot=false,ignoreCalled=false,advantage=false,disadvantage=false,injuryCtx={},maneuverHit=0,aiming={},rangeCategory}={}){
    const smithing=weapon.type==="armor"?{system:{}}:weapon,ranged=Boolean(weapon.system.isRanged||weapon.system.reload),natural=naturalAttack119(weapon),flags=targetActor.flags?.["gahla-resurrected"]??{};
    const targetDefense=Number(targetActor.system.derived.defense||0)+modified(targetActor,0,"rangedDefense",{kind:"attack",ranged});
    const gida=(this.flags?.["gahla-resurrected"]?.automation?.temporary??[]).some(e=>e.name==="Gniew Gidy"&&e.effectTier>=4&&e.weaponId===weapon.id);
    let up=Boolean(advantage||runeWeaponMods(smithing).advantage||gida&&flags.creatureOfDarkness&&!ranged),down=Boolean(disadvantage);
    if(!ranged&&Number(weapon.system.hands)===2&&tier119(this,"Łamacz Zbroi")>=4&&wearsSolidArmor(targetActor))up=true;
    const asleep=targetActor.hasCondition?.("asleep");
    if(asleep)up=false;
    if(targetActor.hasCondition?.("prone")){if(ranged)down=true;else up=true;}
    if(targetActor.hasCondition?.("stunned")||asleep||raging(this)||raging(targetActor))up=true;
    if(modified(this,0,"disadvantage",{kind:"attack",targetUuid:targetActor.uuid})>0||modified(this,0,"disadvantage",{kind:"attack",ranged,targetUuid:targetActor.uuid})>0)down=true;
    const called=calledShot&&!ignoreCalled?Math.min(0,-30+Number(aiming.calledShotReduction||0)):0;
    let threshold=getAttackTarget(this,targetDefense,Number(modifier||0)+monkAttack(this,weapon).bgl+maneuverHit+called+weaponMetalBonuses(smithing).hit+modified(this,0,"hit",{kind:"attack",ranged,natural,weaponId:weapon.id,weaponKind:weapon.system.profileId,rangeCategory}));
    if(asleep)threshold=100;
    threshold=Math.ceil((threshold+modified(this,0,"test",{kind:"attack",...injuryCtx}))*modified(this,1,"hitMultiplier",{kind:"attack"}));
    return {threshold,advantage:up,disadvantage:down};
  }
  /** To samo dla wyboru z okna ataku; błędny wybór daje opis błędu zamiast Progu. */
  attackPreview(targetActor,weapon,{modifier=0,maneuver=null,aimSegments=0,calledShot=false,ignoreCalled=false,offhand=""}={}){
    try{
      const ranged=Boolean(weapon.system.isRanged||weapon.system.reload),aiming=aimBonus(this,ranged?Number(aimSegments):0),dual=offhand?dualProfile(this,weapon,this.items.get(offhand)):null,weave=weaveProfile(this,maneuver);
      if(dual&&!dual.ok)return {error:dual.error};
      const maneuverHit=Number(maneuver?maneuverAttackProfile(weapon,maneuver).hitMod||0:0)+aiming.hit+Number(dual?.hit||0);
      return {...this.attackThreshold(targetActor,weapon,{modifier,calledShot,ignoreCalled,maneuverHit,aiming,rangeCategory:checkRanged120(this,targetActor,weapon)?.category}),weave:weave?.ok?weave:null};
    }catch(error){return {error:error.message};}
  }

  async rollAttack(targetActor=this.getTokenTargetActor(),weapon=this.mainWeapon,{modifier=0,calledShot=false,calledShotLocation="body",advantage=false,disadvantage=false,free=false,promptModifier=true,maneuver=null,declaredDefense=null,aimSegments=0,sequence=null,declaredShots=null,actingLocation="",promoteSequenceBonus=false,declaredSpirit=undefined,sequence119Previous=undefined,longResolution=false,extraTargets=[],special=null,sharedRoll=null,damageShare=1,offhand=""}={}){
    if(maneuver?.flags?.['gahla-resurrected']?.favouriteReview125)return ui.notifications.warn(maneuver.flags['gahla-resurrected'].favouriteReview125);
    if(!free&&passedInCombat124(this))return ui.notifications.warn("PAS: własne ataki są zakończone do następnej rundy.");
    if(await consumeStun(this))return null;
    if(!weapon) return ui.notifications.warn("Gahla: wybierz broń.");
    if(handsTier136(this)){const view=handsView136(this);if(view.errors.length)return ui.notifications.warn(view.errors.join(' '));if(handItem136(weapon)&&!naturalAttack119(weapon)&&(!held136(weapon)||!weapon.system.equipped))return ui.notifications.warn('Aktywuj trzymaną broń w panelu Cztery Ręce.');}
    if(!targetActor) return ui.notifications.warn("Gahla: wskaż cel, zaznaczając jego żeton.");
    // sharedRoll z polem roll to wspólny rzut, bez niego: kolejny cel z osobnym testem.
    const ownRoll=Boolean(sharedRoll&&!sharedRoll.roll);
    if(!sharedRoll)await confirmActorCustom125(this);
    const injuryCtx=await injuryContext(this,{location:actingLocation,attack:true,weapon,prompt:!free});if(!injuryCtx)return null;
    const overlay=maneuver?maneuverAttackProfile(weapon,maneuver):null;
    const extras=sharedRoll?[]:await resolveExtraTargets(this,targetActor,extraTargets,Number(special?.extraTargets??overlay?.extraTargets??0),{useMarked:!free&&!special});
    // Tarcza jest pancerzem: jej metal i runy chronią, ale nie wzmacniają ciosu.
    const smithing=weapon.type==="armor"?{system:{}}:weapon;
    const ranged=Boolean(weapon.system.isRanged||weapon.system.reload);
    const range120=checkRanged120(this,targetActor,weapon);if(range120?.manual)ui.notifications.warn("Zasięg: nie da się zmierzyć odległości, ustal ją z MG.");
    const aiming=aimBonus(this,ranged?Number(aimSegments):0);
    const natural=naturalAttack119(weapon);
    const infusion=infusion119(this,weapon);
    const formBleeding119=fullForm119(this)&&formRank119(this,"Zmiennokształtny")>=3;
    const spirit=declaredSpirit??await chooseSpirit119(this,weapon);if(spirit===null)return null;
    if(spirit&&infusion&&spirit.element!==infusion.element)throw Error('Duchowa Pięść i nasycenie broni mają różne żywioły. Łączenie wymaga rozstrzygnięcia MG.');
    const sequenceEffect=sequence?controlledSequence(this,sequence):{};
    const nextSequence=!free?sequenceNext(this,sequence):sequence?{...structuredClone(this.flags?.["gahla-resurrected"]?.sequence??{}),complete:sequence.index===sequence.length}:null;
    if(sequence&&!maneuver)throw Error("Sekwencja wymaga manewru.");
    if(sequence&&fullForm119(this))throw Error("Bestia w pełnej przemianie używa Manewrów, ale nie Sekwencji.");
    if(ranged&&!free&&weapon.flags?.["gahla-resurrected"]?.loadedShots===0)return ui.notifications.warn("Przeładuj broń przed strzałem.");
    if(overlay?.halfWeaponDice && Number(weapon.system.hands||1)<1.5){
      return ui.notifications.warn(`Gahla: aspekt „Użycie obu rąk” wymaga broni 1,5- lub 2-ręcznej. ${weapon.name} nie spełnia tego wymogu.`);
    }
    let dual=null;
    if(offhand&&!special){
      if(overlay?.halfWeaponDice)return ui.notifications.warn("Gahla: „Użycie obu rąk” wymaga obu rąk na jednej broni. Wybierz jedno: ten aspekt albo drugą broń.");
      dual=dualProfile(this,weapon,this.items.get(offhand));
      if(!dual.ok)return ui.notifications.warn("Gahla: "+dual.error);
    }
    // Czar w splocie dotyczy głównego celu; dodatkowe cele Zamaszystego dostają sam cios.
    const weave=sharedRoll?null:weaveProfile(this,maneuver);
    if(weave&&!weave.ok)return ui.notifications.warn("Magiczny Manewr: "+weave.errors.join(" "));
    const maneuverHit=Number(overlay?.hitMod||0)+aiming.hit+Number(dual?.hit||0);
    const monkBonus=monkAttack(this,weapon);
    const thresholdOf=target=>this.attackThreshold(target,weapon,{modifier,calledShot,ignoreCalled:sequenceEffect.ignoreCalled,advantage,disadvantage,injuryCtx,maneuverHit,aiming,rangeCategory:range120?.category});
    const automaticPrompt=Number(modifier||0)+monkBonus.bgl+maneuverHit+(calledShot&&!sequenceEffect.ignoreCalled?Math.min(0,-30+aiming.calledShotReduction):0);
    const title=maneuver?`Atak: ${weapon.name} + ${maneuver.name} — modyfikator`:`Atak: ${weapon.name} — modyfikator`;
    const manualModifier=promptModifier?await promptManualModifier({title,automatic:automaticPrompt,info:attackChanceHtml({...thresholdOf(targetActor),weave})}):0;
    if(manualModifier===null) return null;
    modifier=Number(modifier||0)+Number(manualModifier||0);
    const isRanged=ranged,metalMods=weaponMetalBonuses(smithing),aimed=thresholdOf(targetActor);
    let targetNumber=aimed.threshold,effectiveAdvantage=aimed.advantage,effectiveDisadvantage=aimed.disadvantage;
    const legacyReactionPenalty=Number(this.system.combat.reactionPenalty||0);
    const weaponTraits=(weapon.system.traits||[]).map(t=>String(t).toLowerCase());
    const sfVal=Number(this.system.stats?.sf||0);
    const heavyStrengthPenalty=weaponTraits.includes("ciężka") ? (sfVal<40 ? 2 : sfVal<50 ? 1 : 0) : 0;
    const giantSwing=!free&&!special&&!longResolution&&giantSwingReady(this,weapon);
    const rawDelay=(giantSwing?4:Number(weapon.system.delay||3))+metalMods.delay+Number(this.system.derived.actionDelayMod||0)+heavyStrengthPenalty+Number(overlay?.delayDelta||0);
    const talentDelay=modified(this,0,"attackDelay",{natural,ranged,weaponId:weapon.id})-sequenceDiscount119(this,maneuver);
    const minimumDelay=giantSwing?Math.min(4,weaponMinimumDelay(weapon)):weaponMinimumDelay(weapon);
    const fullDelay=special?Math.max(1,modified(this,Number(special.cost),"delay",{kind:"special"})):Math.max(modified(this,minimumDelay,"minimumDelay"),rawDelay+talentDelay)+aiming.segments+Number(dual?.cost||0)+Number(weave?.cost||0);
    const delay=free?0:longResolution?fullDelay:openingDelay(this,fullDelay);
    const payingCombatant=!free&&!longResolution&&combatOf(this)?.started?combatOf(this).combatants.find(c=>c.actor?.id===this.id):null;
    if(payingCombatant){
      const payingActor=payingCombatant.actor??this;
      const check=applyTrackerAction(payingActor.system.combat,delay,'n');
      if(!check.ok){
        const choice=await payingActor.promptShortAction(delay);
        if(choice==='long'){
          await payingActor.setFlag('gahla-resurrected','pendingAttack',{weaponId:weapon.id,maneuverId:maneuver?.id??null,targetUuid:targetActor.uuid,name:special?.name??maneuver?.name??weapon.name,total:delay,options:{extraTargets:extras.map(x=>x.actor.uuid),special,declaredShots,modifier,calledShot,calledShotLocation,advantage,disadvantage,aimSegments,sequence,actingLocation,promoteSequenceBonus,offhand}});
          const queued=await payingActor.trackerAction(delay,'l');
          if(queued.ok&&giantSwing)await consumeGiantSwing(payingActor);
          if(queued.ok)await consumeOpening(payingActor);
          if(!queued.ok)await payingActor.setFlag('gahla-resurrected','pendingAttack',null);
          else await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:payingActor}),content:`<p><b>Akcja Długa:</b> ${foundry.utils.escapeHTML(special?.name??maneuver?.name??weapon.name)}, cel: ${foundry.utils.escapeHTML(targetActor.name)}. Rzut nastąpi po zapłaceniu ${delay} OP.</p>`});
          return {queued:Boolean(queued.ok)};
        }
        if(choice==='transfer')return {transferred:true};
        ui.notifications.warn(check.error);
        return null;
      }
    }
    const defense=declaredDefense??await requestDefense(this,targetActor,{ranged:isRanged,chance:aimed});
    if(defense.cancelled)return null;
    const alsoTargeted=[];
    for(const x of extras){const answer=x.declaredDefense??await requestDefense(this,x.actor,{ranged:isRanged,sweep:!special,chance:thresholdOf(x.actor)});if(!answer.cancelled)alsoTargeted.push({actor:x.actor,defense:answer});}
    if(payingCombatant&&!await combatOf(this).spendSegments(delay,payingCombatant.id,{advance:false}))return null;
    if(giantSwing)await consumeGiantSwing(this);
    if(payingCombatant)await consumeOpening(this);
    targetNumber-=Number(defense.defenseBonus||0);
    if(defense.attackDisadvantage)effectiveDisadvantage=true;
    const shots=declaredShots??(ranged?Number(weapon.flags?.["gahla-resurrected"]?.loadedShots??1):1);
    if(ranged&&!free)await weapon.update({"flags.gahla-resurrected.loadedShots":0});
    
    const r=sharedRoll?.roll??await rollWithDeclarations(this,{advantage:effectiveAdvantage,disadvantage:effectiveDisadvantage});
    let result=evaluateTest(r.final,targetNumber);
    if(targetActor.hasCondition?.("asleep") && !result.criticalFailure){ result={...result,success:true,bonus:false,criticalSuccess:true,criticalFailure:false}; }
    const weaveCast=weave?{...weaveTest(this,weave,r.final),uuid:this.items.get(weave.id)?.uuid,name:weave.name,cost:weave.cost,threshold:weave.threshold,stat:weave.stat}:null;
    const locationRoll=calledShot?null:r.locationRoll;
    const location=result.success?(calledShot?String(calledShotLocation||"body"):pickHitLocation(r.locationRoll,true)):null;
    const training=this.effectiveTalents.find(i=>i.name.toLowerCase()==="szkolenie oręża");
    const previousSequence=sequence119Previous??structuredClone(this.flags?.["gahla-resurrected"]?.sequence??{});
    const mastery=sequenceResult119(this,sequence,nextSequence??{},result,{promote:promoteSequenceBonus,previous:previousSequence});result=mastery.result;
    const trainingBonus=training?weaponTrainingBonusPoints(Number(training.system.level||1),result):0;
    // Punkty bonusu przysługują raz na atak, na głównym celu.
    const bonusPoints=sharedRoll?0:(result.criticalSuccess?4:result.bonus?2:0)+trainingBonus+mastery.points;
    if(!free||sequence&&sequence119Previous!==undefined&&this.flags?.["gahla-resurrected"]?.sequence?.index===sequence.index){if(sequence||this.flags?.["gahla-resurrected"]?.sequence)await this.setFlag("gahla-resurrected","sequence",nextSequence);if(maneuver||mastery.state)await this.setFlag("gahla-resurrected","sequence119",mastery.state??null);}
    const maneuverUuid=maneuver?.uuid||"";
    const fateButton=Number(this.system.fate.personal||0)>0&&(!sharedRoll||ownRoll)?`<button type="button" data-action="gahla-fate-attack" data-actor="${escapeHtml(this.uuid)}" data-target="${escapeHtml(targetActor.uuid)}" data-weapon="${escapeHtml(weapon.uuid)}" data-maneuver="${escapeHtml(maneuverUuid)}" data-modifier="${Number(modifier)}" data-called-shot="${Boolean(calledShot)}" data-called-shot-location="${escapeHtml(String(calledShotLocation||"body"))}" data-advantage="${Boolean(effectiveAdvantage)}" data-disadvantage="${Boolean(effectiveDisadvantage)}">Przerzuć trafienie za Punkt Losu</button>`:"";

    let failureHtml="";
    if(result.criticalFailure&&!sharedRoll){
      const { FAILURE_TABLES }=await import("./content.mjs");
      const tableKey=(maneuver||!isRanged)?"maneuver":"ranged"; const table=FAILURE_TABLES[tableKey]||[];
      const fr=Math.floor(randomUniform()*100)+1; const row=table.find(([min,max])=>fr>=min&&fr<=max);
      if(row) failureHtml=`<div class="gahla-note"><b>Pech przy ${maneuver?"manewrze":isRanged?"ataku dystansowym":"ataku"}</b>: k100 ${Number(fr)} (${escapeHtml(row[2])})<br>${escapeHtml(row[3])}</div>`;
    }
    const maneuverBits=maneuver?[overlay.damageDiceDelta&&`obrażenia ${signedMinus(overlay.damageDiceDelta)}k10`,overlay.delayDelta&&`${signedMinus(overlay.delayDelta)} OP`,overlay.hitMod&&`trafienie ${signedMinus(overlay.hitMod)}`,overlay.penetrationBonus&&`Penetracja ${signedMinus(overlay.penetrationBonus)}`,overlay.halfWeaponDice&&`połowa kości broni: +${overlay.halfBonus}k10`].filter(Boolean):[];
    const maneuverHtml=(maneuverBits.length?`<div class="gahla-note"><b>Manewr:</b> ${maneuverBits.map(escapeHtml).join(", ")}</div>`:"")+(dual?`<div class="gahla-note"><b>Dwie bronie:</b> ${escapeHtml(dualLabel(dual))}</div>`:"")+(weave?`<div class="gahla-note"><b>Magiczny Manewr:</b> ${escapeHtml(weaveLabel(weave))}</div>`:"");
    const damageAttrs=`data-attacker="${escapeHtml(this.uuid)}" data-target="${escapeHtml(targetActor.uuid)}" data-weapon="${escapeHtml(weapon.uuid)}" data-maneuver="${escapeHtml(maneuverUuid)}" data-roll="${Number(r.final)}" data-location="${escapeHtml(location||"body")}" data-bonus="${Boolean(result.bonus)}" data-critical="${Boolean(result.criticalSuccess)}"`;
    const attackSource=`${special?`${escapeHtml(special.name)}, `:""}${escapeHtml(weapon.name)}${dual?` i ${escapeHtml(dual.name)}`:""}${maneuver?` + ${escapeHtml(maneuver.name)}`:""}`;
    const status=defense.sweepTest?.success?"UNIK":defense.stopped?"SPAROWANO":resultLabel(result);
    const defenseStep='<section class="gahla-chat-step gahla-defense-summary"><div><b>Obrona</b><p>'+escapeHtml(defenseLabel119(defense))+'</p></div></section>';
    const damageStep=result.success&&!defense.stopped&&shots===1?`<section class="gahla-chat-step"><div><div class="gahla-chat-actions">${bonusPoints?`<button type="button" class="gahla-chat-primary" data-action="gahla-auto-bonus" ${damageAttrs} data-points="${bonusPoints}">Wydaj punkty bonusu: ${bonusPoints}</button>`:`<button type="button" class="gahla-chat-primary" data-action="gahla-auto-damage" ${damageAttrs}>Rzuć obrażenia</button>`}</div></div></section>`:"";
    const rollExplanation=(effectiveAdvantage||effectiveDisadvantage||r.effectiveRoll!==r.rawRoll)?'<p class="gahla-chat-explain">'+(effectiveAdvantage?'Ułatwienie':effectiveDisadvantage?'Utrudnienie':'Zamiana cyfr')+(naturalCritical(r.rawRoll)?': wynik '+r.rawRoll+' liczy się bez zamiany cyfr.':': z '+r.rawRoll+' i '+r.mirrorRoll+' liczy się '+r.effectiveRoll+'.')+(calledShot?' Atak celowany.':' Lokację wskazuje '+locationRoll+'.')+'</p>':'';
    const fateStep=fateButton?`<div class="gahla-chat-actions gahla-chat-fate">${fateButton}</div>`:"";
    const html=`<div class="gahla-chat gahla-chat-card gahla-attack-card"><header class="gahla-chat-header"><div><h3>Atak na cel: ${escapeHtml(targetActor.name)}</h3><p>${attackSource}${sharedRoll?`, ${ownRoll?"dodatkowy cel z osobnym testem":"kolejny cel tego samego rzutu"}${damageShare<1?", połowa obrażeń":""}`:""}</p></div><span class="gahla-chat-status ${resultClass(result)}">${status}</span></header><div class="gahla-chat-kpis"><span><small>Rzut</small><b>${String(r.final).padStart(2,"0")}</b></span><span><small>Próg trafienia</small><b>${targetNumber}</b></span>${weave?`<span><small>Próg ${escapeHtml(weave.stat)}</small><b>${Number(weave.threshold)}</b></span>`:""}<span><small>OP</small><b>${delay}</b></span>${location?`<span><small>Lokacja</small><b>${escapeHtml(locationLabel(location))}</b></span>`:""}</div>${rollExplanation}${monkBonus.bgl?`<p class="gahla-note">Szkolenie Mnicha: Biegłość +${monkBonus.bgl}</p>`:""}${maneuverHtml}${failureHtml}${bonusPoints?`<div class="gahla-chat-callout"><b>Punkty bonusu: ${bonusPoints}</b><span>1 punkt: +1k10 obrażeń. 2 punkty: +1 Penetracji. 3 punkty: Powalenie.${result.criticalSuccess&&!calledShot?' Po krytycznym sukcesie za 2 punkty wybierasz też lokację.':''}</span></div>`:""}${defenseStep}${shots>1?`<p>Wielostrzał, pociski: ${shots}. Test i punkty bonusu są wspólne, obrażenia osobne.</p>${result.success&&!defense.stopped?'<button type="button" class="gahla-chat-primary" data-action="gahla-auto-salvo">Rzuć obrażenia salwy</button>':''}`:""}${damageStep}${weaveCast?weaveStep(weaveCast,{hit:result.success&&!defense.stopped}):""}${result.success&&result.bonus&&!defense.stopped&&infusion?.name==="Gniew Gidy"&&infusion.tier>=3?'<button type="button" data-action="gahla-gida119">Gniew Gidy: test Odporności na Podpalenie (rzuca obrońca albo MG)</button>':""}${result.success&&result.bonus&&!defense.stopped&&formBleeding119?'<button type="button" data-action="gahla-form-bleeding119">Zmiennokształtny T3: test Odporności Fizycznej na Krwawienie (rzuca obrońca albo MG)</button>':""}${fateStep}</div>`;
    // Przerzut powtarza tylko cele wspólnego rzutu; osobne testy zostają bez zmian.
    const sameRoll=special?alsoTargeted:[];
    const attackMessage=await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:this}),content:html,flags:{"gahla-resurrected":{attack:{attacker:this.uuid,defender:targetActor.uuid,weapon:weapon.uuid,maneuver:maneuverUuid,rawRoll:r.rawRoll,mirrorRoll:r.mirrorRoll,effectiveRoll:r.effectiveRoll,locationRoll,range120,ranged:isRanged,actingLocation:injuryCtx.location,aiming,sequence,sequenceEffect,spirit,infusion,dual,weave:weaveCast,formBleeding119,sequence119Previous:previousSequence,promoteSequenceBonus,shots,special,damageShare,sharedFrom:sharedRoll?.messageId??null,ownRoll,extraTargets:sameRoll.map(x=>({uuid:x.actor.uuid,declaredDefense:{...x.defense,parryChat:null}})),reacted:true,stopped:Boolean(defense.stopped),declaredDefense:defense,success:result.success,roll:r.final,targetNumber,location,bonusPoints,bonus:result.bonus,critical:result.criticalSuccess},combatEvent:{type:"attack",actor:this.uuid,name:this.name,target:targetActor.uuid,success:result.success}}}});
    if(defense.parryChat)await ChatMessage.create(defense.parryChat);
    if(!sharedRoll)await this.setFlag?.("gahla-resurrected","lastRoll",{kind:"attack",combatId:combatOf(this)?.id,round:Number(combatOf(this)?.round),messageId:attackMessage?.id,target:targetActor.uuid,weapon:weapon.uuid,maneuver:maneuverUuid,options:{special,extraTargets:sameRoll.map(x=>({uuid:x.actor.uuid,declaredDefense:{...x.defense,parryChat:null}})),declaredSpirit:spirit,sequence119Previous:previousSequence,promoteSequenceBonus,modifier,calledShot,calledShotLocation,advantage,disadvantage,declaredDefense:{...defense,parryChat:null},aimSegments,sequence,declaredShots:shots,actingLocation:injuryCtx.location,offhand:dual?.id??""}});
    for(const [i,x] of alsoTargeted.entries())await this.rollAttack(x.actor,weapon,{modifier,advantage,disadvantage,maneuver,aimSegments,free:true,promptModifier:false,declaredDefense:x.defense,declaredShots:1,declaredSpirit:spirit,actingLocation:injuryCtx.location,special,offhand:dual?.id??"",sharedRoll:{roll:special?r:null,messageId:attackMessage?.id},damageShare:special?1:sweepShare(this,weapon,i)});
    if(!free&&combatOf(this)?.started){
      const combatant=combatOf(this)?.combatants.find(c=>c.actor?.id===this.id);
      if(combatant) { await combatOf(this).completeGahlaAction?.(this,{bossPauseEligible:true}); if(!longResolution)await combatOf(this).advanceGahlaTurn({allowRoundAdvance:true}); if(legacyReactionPenalty>0) await this.update({"system.combat.reactionPenalty":0},{gahlaTrackerSync:true}); }
    }
    return {...result,...r,weave:weaveCast,locationRoll,location,bonusPoints,weapon,maneuver,targetActor,delay,overlay,aiming,sequenceEffect,spirit,infusion,shots};
  }

  /** Premie broni, tarczy i talentów do Parowania. */
  parryModifier(weapon=this.mainWeapon){
    let modifier=0; const traits=(weapon.system.traits||[]).map(t=>String(t).toLowerCase());
    if(traits.includes("parująca")) modifier+=10;
    const parryMaster=this.effectiveTalents.find(i=>i.name.toLowerCase()==="mistrz parowania"); if(parryMaster) modifier+=5*Math.max(1,Math.min(4,Number(parryMaster.system.level||1)));
    const shield=this.activeArmor.find(i=>i.system.isShield&&Number(i.system.armor||0)>0); if(shield?.system?.traits?.some?.(t=>String(t).toLowerCase().includes("parująca"))) modifier+=10;
    if(shield)modifier+=5*talentTier(this,"Mistrz Bloku");
    return modifier;
  }
  parryThreshold(attacker,modifier=this.parryModifier()){return Number(this.system.stats.zr||0)+Number(this.system.stats.bgl||0)-Number(attacker.system.stats.bgl||0)+modifier;}

  async rollParry(attacker,{deferChat=false,concentration=false}={}){
    if(!attacker) return ui.notifications.warn("Gahla: brak atakującego.");
    if(Number(this.system.combat.reactionLeft||0)<=0&&reflex119(this)!=="parry") return ui.notifications.warn("Gahla: brak reakcji w tej rundzie.");
    const weapon=this.mainWeapon; if(!weapon) return ui.notifications.warn("Gahla: brak broni do parowania.");
    let modifier=this.parryModifier(weapon);
    const manualModifier=await promptManualModifier({title:"Parowanie — modyfikator",automatic:modifier});
    if(manualModifier===null) return null;
    modifier+=Number(manualModifier||0);
    const target=this.parryThreshold(attacker,modifier);
    const cost=Math.max(1,Math.ceil(Number(weapon.system.delay||3)/2));
    const concentrationResult=concentration?await payDefense119(this,'parry',{concentration:true}):null;
    const reaction=concentrationResult?{ok:true}:await this.trackerReaction(cost,"parry");
    if(!reaction.ok) return reaction;
    const r=await rollWithDeclarations(this,{disadvantage:modified(this,0,"disadvantage",{kind:"test",stat:"zr"})>0}); const result=evaluateTest(r.final,target+modified(this,0,"test",{kind:"test",stat:"zr"}));
    // trackerReaction already reserves this cost against available SZ; do not also
    // add it to reactionPenalty or the same reaction would be charged twice.
    const freeAttack=result.bonus?`<button type="button" data-action="gahla-free-counterattack" data-defender="${escapeHtml(this.uuid)}" data-attacker="${escapeHtml(attacker.uuid)}" data-weapon="${escapeHtml(weapon.uuid)}">Darmowy kontratak</button>`:"";
    const parryStatus=result.criticalSuccess?"KRYTYCZNE PAROWANIE":result.bonus?"PAROWANIE + KONTRATAK":result.success?"SPAROWANO":"PAROWANIE NIEUDANE";
    const chatData={speaker:ChatMessage.getSpeaker({actor:this}),content:`<div class="gahla-chat gahla-chat-card gahla-parry-card"><header class="gahla-chat-header"><div><h3>Parowanie</h3><p>przeciw: ${escapeHtml(attacker.name)}</p></div><span class="gahla-chat-status ${result.success?"success":"failure"}">${parryStatus}</span></header><div class="gahla-chat-kpis"><span><small>Rzut</small><b>${String(r.final).padStart(2,"0")}</b></span><span><small>Próg</small><b>${target}</b></span><span><small>Koszt reakcji</small><b>${cost}</b></span></div><p class="gahla-chat-explain">${result.success?"Atak nie zadaje obrażeń.":"Atak trafia. Obrażenia rzuca się z karty ataku."}</p>${freeAttack?`<div class="gahla-chat-actions">${freeAttack}</div>`:""}</div>`};
    if(deferChat)return {...result,chatData,concentration:concentrationResult};
    await ChatMessage.create(chatData);
    return result;
  }

  getTokenTargetActor(){
    const token=game.user?.targets?.first();
    return token?.actor ?? null;
  }

  async resolveAttackBonus(targetActor,weapon,attackResult,{damageDice=0,penetration=0,applyProne=false}={}){
    const damage=await this.rollDamageAgainst(targetActor,weapon,attackResult,{damageDice,penetration,applyProne});
    return damage;
  }

  async rollDamageAgainst(targetActor,weapon=this.mainWeapon,attackResult={},opts={}){
    if(!weapon||!targetActor) return null;
    const smithing=weapon.type==="armor"?{system:{}}:weapon;
    const metalMods=weaponMetalBonuses(smithing);
    const runeMods=runeWeaponMods(smithing);
    const isSpell=Boolean(opts.isSpell);
    const maneuver=opts.maneuver||attackResult.maneuver||null;
    const profile=maneuver?maneuverAttackProfile(weapon,maneuver):null;
    const infusion=!isSpell?(attackResult.infusion??infusion119(this,weapon)):null;
    const effectiveWeapon={system:{...weapon.system,damage:profile?.damage||weapon.system.damage,penetration:Number(weapon.system.penetration||0)+Number(profile?.penetrationBonus||0),element:attackResult.spirit?.element||infusion?.element||weapon.system.element||runeMods.element||metalMods.element,magical:Boolean(weapon.system.magical||runeMods.magical||metalMods.magical)}};
    const mode=damageFromAttack({weapon:effectiveWeapon,attackResult,bonusDamageDice:(opts.damageDice||0)+Number(attackResult.aiming?.dice||0)+metalMods.dice+metalMods.dragonFireDice+runeMods.damageDice,bonusPenetration:(opts.penetration||0)+metalMods.penetration+runeMods.penetration,magical:isSpell||runeMods.magical||metalMods.magical,isSpell});
    mode.dice+=Number(attackResult.spirit?.dice||0)+Number(infusion?.dice||0);
    mode.dice=modified(this,mode.dice,"damageDice",{kind:isSpell?"spell":"attack"},0);
    mode.penetration=modified(this,mode.penetration,"penetration",{kind:isSpell?"spell":"attack",natural:!isSpell&&naturalAttack119(weapon),weaponId:weapon.id,twoHanded:!isSpell&&Number(weapon.system.hands)===2,ranged:isSpell||Boolean(weapon.system.isRanged||weapon.system.reload),targetStunned:conditionLevel(targetActor,"stunned")>0},0);
    if(!isSpell)mode.dice=modified(this,mode.dice,"attackDice",{natural:naturalAttack119(weapon),ranged:Boolean(weapon.system.isRanged||weapon.system.reload),unarmed:weapon.system.profileId==="unarmed",weaponId:weapon.id,twoHanded:Number(weapon.system.hands)===2,targetProne:conditionLevel(targetActor,"prone")>0},0);
    // Kość Mnicha należy do puli ataku, więc Pancerz ją zatrzymuje.
    if(!opts.fixedDice)mode.dice+=monkAttack(this,weapon).dice+Number(attackResult.dual?.dice||0);
    if(attackResult.special?.diceDelta)mode.dice=Math.max(0,mode.dice+Number(attackResult.special.diceDelta));
    // Obrażenia podane wprost w zasadzie (np. 3k10) nie korzystają z kości ani premii broni.
    if(opts.fixedDice)Object.assign(mode,{dice:Number(opts.fixedDice),flat:0,penetration:0});
    const location=attackResult.location||"body";
    const originalArmor=Math.max(0,modified(targetActor,Number(targetActor.system.derived.armor?.[location]||0),"armor",{location}));
    let armor=originalArmor;
    const matchingArmor=targetActor.activeArmor.find(i=>{
      const covered=i.system.isShield ? shieldCovers(i,location,targetActor) : Number(i.system.locations?.[location]||0)>0;
      const value=i.system.isShield?Number(i.system.armor||0):Number(i.system.locations?.[location]||0);
      return covered && value>=originalArmor;
    }) ?? targetActor.activeArmor.find(i=>i.system.isShield?shieldCovers(i,location,targetActor):Number(i.system.locations?.[location]||0)>0) ?? targetActor.activeArmor[0];
    const magical=mode.magical;
    const armorHasMagicRune=Boolean(matchingArmor?.system?.runes?.includes?.("Runa Magiczna"));
    if(magical && (matchingArmor?.system.magical||armorHasMagicRune)) { /* pełny pancerz */ }
    else if(magical) armor=Math.ceil(armor/2);
    const element=effectiveWeapon.system.element;
    const armorElementRune=matchingArmor?.system?.runes?.includes?.("Runa Elementu") ? String(matchingArmor.system.runeElement||"") : "";
    const matchingElementResistance=Boolean(element && (matchingArmor?.system.armorElementResistance===element || armorElementRune===element));
    if(matchingElementResistance) armor*=2;
    armor=attackResult.sequenceEffect?.ignoreArmor?0:Math.max(0,armor-mode.penetration);
    const overflow=Math.max(0,mode.penetration-originalArmor)*5;
    const attackDice=Math.max(0,Number(mode.dice||0));
    const armorDiceRemoved=Math.min(attackDice,armor);
    let dice=Math.max(0,attackDice-armor);
    const diceAfterArmor=dice;
    let forcedMax=0; let extraDice=0; let deadlyMultiplier=1;
    // Quality grants spendable points only; no legacy dice multiplier.
    const diceBeforeAura=Math.max(0,dice);

    let auraSpent=Math.max(0,Number(opts.auraSpent||0));
    let auraDiceReduced=Math.max(0,Number(opts.auraDiceReduced||0));
    let auraDicePerPoint=Math.max(1,Number(opts.auraDicePerPoint||1));
    if(opts.skipAuraPrompt){
      dice=Math.max(0,dice-auraDiceReduced);
    }else if(dice>0){
      auraDicePerPoint=matchingElementResistance?2:1;
      const aura=await promptDefensiveAura(targetActor,dice,{dicePerPoint:auraDicePerPoint});
      if(aura===null)return null;
      auraSpent=aura.points;auraDiceReduced=aura.reducedDice;dice=aura.remainingDice;
    }

    const resolution={
      isSpell,damageDice:Number(opts.damageDice||0),penetration:Number(opts.penetration||0),applyProne:Boolean(opts.applyProne),
      auraSpent,auraDiceReduced,auraDicePerPoint,skipAuraPrompt:true,singleAttackFlat146:opts.singleAttackFlat146,projectileId:opts.projectileId
    };
    if(dice<=0){
      const wounds=targetActor.usesHP?0:capWoundsPerHit(Number(attackResult.sequenceEffect?.extraWound||0),Number(targetActor.system.npc?.singleHitWoundCap||0));
      const lwBonus=this.effectiveTalents.some(i=>i.name.toLowerCase()==="śmiertelny cios")?10:0;
      const woundDamage=targetActor.usesHP?Number(attackResult.sequenceEffect?.extraWound||0)*woundHP(targetActor):0;
      await this.#postDamage(targetActor,weapon,location,0,woundDamage,{armor,originalArmor,armorDiceRemoved,overflow,resistanceReduction:0,flatReduction:0,dice:0,attackDice,diceAfterArmor,diceBeforeAura,auraSpent,auraDiceReduced,auraDicePerPoint,rollsRaw:[],rolls:[]},attackResult,wounds,lwBonus,maneuver,resolution);
      return {damage:woundDamage,wounds,location,dice:0,auraSpent,auraDiceReduced};
    }
    const raw=rollDice(`${dice}k10`);
    const armorIgnore=attackResult.sequenceEffect?.ignoreArmor?0:computeIgnoreLowAtLocation(targetActor.activeArmor,location,targetActor);
    const deadlyRolls=raw.rolls.map((v,idx)=>idx<forcedMax?10:v);
    const ignored=applyIgnoreLow(deadlyRolls,armorIgnore);
    const rangedLike=Boolean(weapon.system.isRanged||weapon.system.reload);
    const talentFlat=opts.singleAttackFlat146===false||opts.fixedDice?0:Number(this.system.derived[rangedLike?"flatRanged":"flatMelee"]||0)+(rangedLike&&weapon.system.damageStat==="sf"?tens(this.system.stats.sf):0);
    if(opts.singleAttackFlat146===false)mode.flat=0;
    const rawTotal=ignored.reduce((a,b)=>a+b,0)+mode.flat+overflow+talentFlat;
    const resType=isSpell?weapon.system.damageType:(mode.magical?'magical':weapon.system.damageType||'physical');
    const resReduction=0; // Resistance contributes to thresholds, never subtracts damage (including HP actors).
    const flatReduction=0; // Legacy flat resistance fields are preserved in saved data, not applied.
    const share=Number(attackResult.damageShare??1);
    const extraWoundDamage=targetActor.usesHP?Number(attackResult.sequenceEffect?.extraWound||0)*woundHP(targetActor):0;
    const finalDamage=Math.ceil(Math.max(0,rawTotal-resReduction-flatReduction)*share)+extraWoundDamage;
    const uncappedWounds=targetActor.usesHP?0:thresholdWounds(finalDamage,effectiveThresholds(targetActor,resType,{ignoreResistanceBonus:holyFlameIgnoresResistance(this,targetActor,weapon,{isSpell})}));
    const woundCap=targetActor.usesHP?0:Number(targetActor.system.npc?.singleHitWoundCap||0);
    const wounds=targetActor.usesHP?0:capWoundsPerHit(uncappedWounds+Number(attackResult.sequenceEffect?.extraWound||0),woundCap);
    const deathBlow=this.effectiveTalents.find(i=>i.name.toLowerCase()==="śmiertelny cios");
    const lwBonus=deathBlow?10:0;
    await this.#postDamage(targetActor,weapon,location,rawTotal,finalDamage,{armor,originalArmor,armorDiceRemoved,overflow,resistanceReduction:resReduction,flatReduction,dice,attackDice,diceAfterArmor,diceBeforeAura,auraSpent,auraDiceReduced,auraDicePerPoint,rollsRaw:raw.rolls,rolls:ignored,armorIgnore,modeFlat:mode.flat,talentFlat,share,uncappedWounds,woundCap,armorIds:armorDiceRemoved>0?armorContributors(targetActor.activeArmor,location,targetActor):[]},attackResult,wounds,lwBonus,maneuver,resolution);
    return {damage:finalDamage,wounds,location,dice,rolls:ignored,rawRolls:raw.rolls,auraSpent,auraDiceReduced};
  }

  async #postDamage(targetActor,weapon,location,rawDamage,finalDamage,reduction,attackResult,wounds=0,lwBonus=0,maneuver=null,resolution={}){
    const lwProfile=inferWoundProfile(weapon);
    const lwElement=String(weapon?.system?.element||"").trim().toLowerCase();
    const lwSuccessType=attackResult?.criticalSuccess?"crit":attackResult?.bonus?"bonus":"normal";
    const lwAttrs=`data-lw-bonus="${Number(lwBonus||0)}" data-lw-profile="${escapeHtml(lwProfile)}" data-lw-location="${escapeHtml(location)}" data-lw-element="${escapeHtml(lwElement)}" data-lw-success="${escapeHtml(lwSuccessType)}"`;
    const armorButtons=wounds>0&&reduction.armorIds?.length>0?`<div class="gahla-chat-actions gahla-armor-actions"><button type="button" data-action="gahla-save-armor" data-actor="${escapeHtml(targetActor.uuid)}" data-location="${escapeHtml(location)}" data-damage="${Number(finalDamage)}" data-wounds-to-apply="${Math.max(0,wounds-1)}" ${lwAttrs}>Uszkodź pancerz: o 1 Ranę mniej</button></div>`:"";
    const maneuverUuid=maneuver?.uuid||"";
    let maneuverState={};try{maneuverState=JSON.parse(maneuver?.system?.builderState||'{}');}catch{}
    // Stany z Manewru dotyczą głównego celu; kolejne cele Zamaszystego dostają same obrażenia.
    if(attackResult?.shared)maneuverState={};
    const special=attackResult?.special,strong=Boolean(attackResult?.bonus||attackResult?.criticalSuccess);
    // Runa Elementu: „efekt na bonusie”, czyli test Odporności na stan żywiołu po mocnym trafieniu.
    const runeCondition=strong&&!attackResult?.shared&&!resolution.isSpell&&weapon?.type==="weapon"?ELEMENTS[runeWeaponMods(weapon).element]?.condition:null;
    const effectKeys=[...new Set([...(runeCondition?[runeCondition]:[]),...(resolution.applyProne||maneuverState.knockdown?['prone']:[]),...(maneuverState.bloody?['bleeding']:[]),...(maneuverState.stun?['stunned']:[]),...(special?.conditions??[]),...(strong?special?.bonusConditions??[]:[])])];
    const effectCast={mode:'weapon',resistDisadvantage:Boolean(special?.resistDisadvantage),target:targetActor.uuid,attacker:this.uuid,state:{extraAspects:Object.fromEntries(effectKeys.map(k=>[k,1]))}};
    const effectButtons=effectKeys.map(key=>'<button type="button" data-action="gahla-spell-condition" data-target="'+escapeHtml(targetActor.uuid)+'" data-condition="'+escapeHtml(key)+'">'+escapeHtml(CONDITIONS[key]?.label??key)+': rzuć test Odporności</button>').join('');
    const sourceName=special?`${special.name} (${weapon.name})`:maneuver?`${weapon.name} + ${maneuver.name}`:weapon.name;
    const rawRolls=Array.isArray(reduction.rollsRaw)?reduction.rollsRaw:[];
    const effectiveRolls=Array.isArray(reduction.rolls)?reduction.rolls:[];
    const diceHtml=rawRolls.length?rawRolls.map((raw,i)=>{const effective=Number(effectiveRolls[i]??raw);const changed=effective!==Number(raw);return `<span class="gahla-die ${changed?"modified":""}" title="${changed?`Wynik ${raw} został rozliczony jako ${effective}`:`Wynik ${raw}`}">${changed?`<s>${raw}</s>`:""}<b>${effective}</b></span>`;}).join(""):'<span class="gahla-chat-muted">Brak kości do rzutu</span>';
    const auraPart=Number(reduction.auraDiceReduced||0)>0?`<span class="aura"><small>Aura (wydano ${reduction.auraSpent})</small><b>−${reduction.auraDiceReduced}k10</b></span>`:"";
    const modifierDelta=Number(reduction.diceBeforeAura||0)-Number(reduction.diceAfterArmor||0);
    const modifierPart=modifierDelta?`<span><small>Efekty trafienia</small><b>${modifierDelta>0?"+":""}${modifierDelta}k10</b></span>`:"";
    const pipeline=`<div class="gahla-damage-pipeline"><span><small>Pula ataku</small><b>${Number(reduction.attackDice||0)}k10</b></span><span><small>Pancerz</small><b>${Number(reduction.armorDiceRemoved||0)?`−${Number(reduction.armorDiceRemoved)}k10`:"0"}</b></span>${modifierPart}${auraPart}<span class="final"><small>Rzut</small><b>${Number(reduction.dice||0)}k10</b></span></div>`;
    const mathBits=[];
    const diceSum=effectiveRolls.reduce((a,b)=>a+Number(b||0),0);
    mathBits.push(`kości ${diceSum}`);
    const flatTotal=Number(reduction.modeFlat||0)+Number(reduction.overflow||0)+Number(reduction.talentFlat||0);
    if(flatTotal)mathBits.push(`stała premia +${flatTotal}`);
    if(Number(reduction.resistanceReduction||0))mathBits.push(`odporność −${reduction.resistanceReduction}`);
    if(Number(reduction.flatReduction||0))mathBits.push(`zmniejszenie −${reduction.flatReduction}`);
    if(Number(reduction.share??1)<1)mathBits.push("połowa obrażeń");
    const mathLine=mathBits.join(", ");
    const fateAttrs=weapon?.uuid?`data-action="gahla-fate-damage" data-attacker="${escapeHtml(this.uuid)}" data-target="${escapeHtml(targetActor.uuid)}" data-weapon="${escapeHtml(weapon.uuid)}" data-maneuver="${escapeHtml(maneuverUuid)}" data-roll="${Number(attackResult.roll||100)}" data-location="${escapeHtml(location)}" data-bonus="${Boolean(attackResult.bonus)}" data-critical="${Boolean(attackResult.criticalSuccess)}" data-damage-dice="${Number(resolution.damageDice||0)}" data-penetration="${Number(resolution.penetration||0)}" data-prone="${Boolean(resolution.applyProne)}" data-aura-spent="${Number(reduction.auraSpent||0)}" data-aura-dice-reduced="${Number(reduction.auraDiceReduced||0)}" data-aura-dice-per-point="${Number(reduction.auraDicePerPoint||1)}"`:"";
    const fateButton=Number(this.system.fate.personal||0)>0&&weapon?.uuid?`<button type="button" ${fateAttrs}>Przerzuć obrażenia za Punkt Losu</button>`:"";
    const applyLabel=targetActor.usesHP?(finalDamage?`Odejmij ${finalDamage} HP`:"Zapisz trafienie bez obrażeń"):wounds?`Zadaj ${wounds} ${plural(wounds,"Ranę","Rany","Ran")}`:"Zapisz trafienie bez Ran";
    const html=`<div class="gahla-chat gahla-chat-card gahla-damage-card"><header class="gahla-chat-header"><div><h3>Obrażenia: ${escapeHtml(targetActor.name)}</h3><p>${escapeHtml(sourceName)}, ${escapeHtml(locationLabel(location))}</p></div></header><p class="gahla-chat-wynik"><b>${finalDamage}</b> ${plural(finalDamage,"obrażenie","obrażenia","obrażeń")}</p><details class="gahla-chat-liczenie"><summary>Jak to policzono</summary>${pipeline}<div class="gahla-dice-results">${diceHtml}</div><p class="gahla-chat-math">${escapeHtml(mathLine)}</p></details>${effectButtons}${armorButtons}<div class="gahla-chat-actions gahla-chat-final-actions">${fateButton}<button type="button" class="gahla-chat-primary" data-action="gahla-apply-damage" data-actor="${escapeHtml(targetActor.uuid)}" data-damage="${Number(finalDamage)}" data-wounds="${Number(wounds)}" ${lwAttrs} data-source="${escapeHtml(this.name)}: ${escapeHtml(sourceName)}">${escapeHtml(applyLabel)}</button></div></div>`;
    await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:this}),content:html,flags:{"gahla-resurrected":{effectCast,damage:{singleAttackFlat146:resolution.singleAttackFlat146,projectileId:resolution.projectileId,attackContext:{dual:attackResult.dual,aiming:attackResult.aiming,sequenceEffect:attackResult.sequenceEffect,special:attackResult.special,damageShare:attackResult.damageShare,shared:attackResult.shared},target:targetActor.uuid,amount:finalDamage,wounds,location,armorIds:reduction.armorIds,options:{source:sourceName,lwBonus,lingeringProfile:lwProfile,lingeringLocation:location,lingeringElement:lwElement,successType:lwSuccessType}}}}});
  }

  async applyDamage(damage,{wounds=null,source="",damageType="physical",lwBonus=0,lingeringProfile="none",lingeringLocation="body",lingeringElement="",successType="normal",resolutionId="",damagePipeline=false}={}){
    return serial('barrier123:'+this.uuid,()=>this._applyDamage123(damage,{wounds,source,damageType,lwBonus,lingeringProfile,lingeringLocation,lingeringElement,successType,resolutionId,damagePipeline}));
  }
  async _applyDamage123(damage,{wounds,source,damageType,lwBonus,lingeringProfile,lingeringLocation,lingeringElement,successType,resolutionId,damagePipeline}){
    await expireBarrier123(this,combatOf(this));
    if(resolutionId&&this.flags?.["gahla-resurrected"]?.resolvedDamage?.[resolutionId])throw Error("Obrażenia już zastosowane.");
    const resolved=resolutionId?{[`flags.gahla-resurrected.resolvedDamage.${resolutionId}`]:true}:{};
    const amount=Math.max(0,Number(damage||0));
    if(this.usesHP){
      const shielded=absorbBarrierHP(amount,this.system.combat.barrier?.value,woundHP(this));
      const hp=Math.max(0,Number(this.system.combat.hp.value??0)-shielded.damage);
      await this.update({...resolved,"system.combat.hp.value":hp,"system.combat.deadly":hp<=0,...(shielded.absorbed?{"system.combat.barrier.value":shielded.barrier}:{})});
      return {hp,defeated:hp<=0,barrierAbsorbed:shielded.absorbed,barrier:shielded.barrier};
    }
    const rawComputed=wounds==null?thresholdWounds(amount,effectiveThresholds(this,damageType)):Number(wounds||0);
    const woundCap=Number(this.system.npc?.singleHitWoundCap||0);
    const pipeline=wounds==null||damagePipeline;
    const barrierResult=pipeline?absorbBarrier123(capWoundsPerHit(rawComputed,woundCap),this.system.combat.barrier?.value):{absorbed:0,barrier:Number(this.system.combat.barrier?.value||0),wounds:Math.max(0,rawComputed)};
    const computed=barrierResult.wounds;
    const total=Math.max(0,Number(this.system.combat.wounds.value||0)+computed);
    const updates={...resolved,"system.combat.wounds.value":total,"system.combat.barrier.value":barrierResult.barrier};
    const max=this.type!=="character"?Math.max(1,Number(this.system.combat.wounds.max||this.system.npc?.woundMax||this.system.stats.zyw||1)):Number(this.system.stats.zyw||0);
    if(total>=max && computed>0){ updates["system.combat.deadly"]=true; }
    const previous=Number(this.system.combat.wounds.value||0);
    if(computed>0)await rageAfterWounds(this,previous,total);
    if(total>max && computed>0 && this.system.options.lingeringWounds){
      const over=total-max;
      const roll=Math.floor(randomUniform()*100)+1;
      const normalizedSuccess=["normal","bonus","crit"].includes(String(successType))?String(successType):"normal";
      const successBonus=normalizedSuccess==="crit"?20:normalizedSuccess==="bonus"?10:0;
      const talentBonus=Number(lwBonus||0);
      const score=lingeringWoundScore({roll,woundsOverMax:over,successType:normalizedSuccess})+talentBonus;
      updates["system.combat.lingeringScore"]=score;
      await this.update(updates);
      let resolved=null;
      try{ resolved=await resolveLingeringWound({score,profile:lingeringProfile,location:lingeringLocation,element:lingeringElement}); }
      catch(err){ console.warn("[Gahla] Nie udało się odczytać tabel Trwałych Ran.",err); }
      const injury=resolved?await recordInjury(this,resolved,{location:lingeringLocation,score,source}):null;
      const resolvedBlock=resolved?`<section class="gahla-chat-section gahla-lw-result"><h4>${escapeHtml(resolved.profileLabel||profileLabel(lingeringProfile))}${String(resolved.tableStatus||"ACTIVE").toUpperCase()==="WIP"?" (wersja robocza)":""}</h4><div class="gahla-lw-range">Wiersz tabeli ${escapeHtml(resolved.range||"brak")}, ${resolved.element?`żywioł: ${escapeHtml(resolved.element)}`:`lokacja: ${escapeHtml(locationLabel(lingeringLocation))}`}</div><h3>${escapeHtml(resolved.title||"Trwała Rana")}</h3><p>${escapeHtml(resolved.effect||"")}</p>${resolved.tableNote?`<p class="gahla-lw-note">${escapeHtml(resolved.tableNote)}</p>`:""}</section>`:`<section class="gahla-chat-section"><h4>Skutek</h4><p>To źródło obrażeń nie ma swojej tabeli Trwałych Ran. Skutek ustala MG.</p></section>`;
      const calculation=[`k100 ${roll}`,`${over} × 10 = ${over*10} za Rany ponad Żywotność`,successBonus?`+${successBonus} za ${normalizedSuccess==="crit"?"krytyczny sukces":"sukces z bonusem"}`:"",talentBonus?`${talentBonus>=0?"+":""}${talentBonus} z talentów/efektów`:""].filter(Boolean).join(", ");
      const lwHtml=`<div class="gahla-chat gahla-chat-card gahla-lw-card"><header class="gahla-chat-header"><div><h3>Trwała Rana: ${escapeHtml(this.name)}</h3>${source?`<p>${escapeHtml(source)}</p>`:""}</div><span class="gahla-chat-status danger">wynik ${score}</span></header>${resolvedBlock}<details class="gahla-chat-liczenie"><summary>Jak to policzono</summary><p class="gahla-chat-math">${escapeHtml(calculation)}</p></details>${injury?`<button type="button" data-action="gahla-injury-apply" data-actor="${escapeHtml(this.uuid)}" data-injury="${escapeHtml(injury.id)}">Zastosuj skutki Trwałej Rany</button>`:""}</div>`;
      await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:this}),content:lwHtml});
      return {barrierAbsorbed:barrierResult.absorbed,barrier:barrierResult.barrier,wounds:computed,totalWounds:total,lingeringScore:score,lingeringWound:resolved};
    }
    await this.update(updates);
    return {wounds:computed,totalWounds:total,previous};
  }

  async toggleCondition(key,enabled=null){
    if(!CONDITIONS[key]) return false;
    const statusId=`gahla-${key}`;
    const existing=this.effects.find(e=>e.statuses?.has?.(statusId)||Array.from(e.statuses||[]).includes(statusId));
    if(enabled===true&&existing&&!existing.disabled)return;
    if(enabled===false&&!existing&&!this.hasCondition(key))return;
    if(existing) await existing.delete();
    if((enabled===null&&!existing)||enabled===true) {
      const effects=CONFIG.statusEffects,status=Array.isArray(effects)?effects.find(e=>e?.id===statusId):effects?.[statusId];
      await this.createEmbeddedDocuments("ActiveEffect",[{name:CONDITIONS[key].label,img:status?.img||status?.icon||"icons/svg/aura.svg",statuses:[statusId],changes:[],showIcon:1}]);
    }
    if(key==="frightened"&&!((enabled===null&&!existing)||enabled===true)&&this.flags?.["gahla-resurrected"]?.conditionSources?.frightened)await this.update({"flags.gahla-resurrected.conditionSources.frightened":""});
    if(key==="shocked"&&enabled!==false&&(this.system.combat.longDebt||this.system.combat.longReady))await this.trackerCancelLong();
    if(key==="stunned")await this.update({"flags.gahla-resurrected.stunConsumed":false,"flags.gahla-resurrected.stunnedRound":Number(combatOf(this)?.round??0),"flags.gahla-resurrected.stunnedCombat":combatOf(this)?.id??""});
    const list=Array.from(this.effects.filter(e=>!e.disabled).flatMap(e=>Array.from(e.statuses||[]))).filter(s=>s.startsWith("gahla-")).map(s=>s.replace(/^gahla-/,""));
    await this.update({"system.conditions":list});
    return list;
  }

  async spendFate(kind="personal"){
    if(kind==="group"){
      const current=Number(game.settings.get("gahla-resurrected","groupFatePool")||0); if(current<=0) return false;
      await game.settings.set("gahla-resurrected","groupFatePool",current-1); return true;
    }
    const current=Number(this.system.fate.personal||0); if(current<=0) return false;
    await this.update({"system.fate.personal":current-1}); return true;
  }
  async recoverFate(amount=1,kind="personal"){
    if(kind==="group"){
      const current=Number(game.settings.get("gahla-resurrected","groupFatePool")||0); await game.settings.set("gahla-resurrected","groupFatePool",Math.max(0,current+Number(amount||0))); return true;
    }
    await this.update({"system.fate.personal":Number(this.system.fate.personal||0)+Number(amount||0)}); return true;
  }
  async spendAura(points=1){ if(!auraAccess(this).allowed)return false; const spend=Math.max(0,Number(points||0)); const cur=Number(this.system.combat.aura.value||0); if(cur<spend)return false; await this.update({"system.combat.aura.value":cur-spend}); return {points:spend}; }
  async longRest(){
    const heal=Math.floor(randomUniform()*3)+1; const wounds=Math.max(0,Number(this.system.combat.wounds.value||0)-heal); const aura=auraAccess(this).regenerate?Number(this.system.combat.aura.max||0):Number(this.system.combat.aura.value||0);
    const updates={"system.combat.wounds.value":wounds,"system.combat.aura.value":aura,"system.combat.reactionUsed":false,"system.combat.deadly":wounds>=Number(this.system.combat.wounds.max),"system.combat.lingeringScore":0};
    await this.update(updates);
    for(const item of this.items.filter(i=>i.flags?.['gahla-resurrected']?.pendingAbility)){const draft=item.flags['gahla-resurrected'].pendingAbility;const applyDraft=item.type==='maneuver'?(data)=>saveAuraManeuver119(this,item,data):(data)=>item.update(data,{gahlaPreparation:true});await applyDraft({name:draft.name,system:{...draft.system,prepared:item.system.prepared},'flags.gahla-resurrected.pendingAbility':null,'flags.gahla-resurrected.schoolNeedsReview':false,'flags.gahla-resurrected.illegalElement':false},{gahlaPreparation:true});}
    await resetResources(this,"rest"); return {heal,aura};
  }
  async applyLevelProgression(targetLevel){
    if(this.type!=="character"||!game.user.isGM)return ui.notifications.warn("Gahla: poziom postaci gracza przyznaje MG.");
    const target=Math.max(1,Number(targetLevel||1)); const old=Number(this.system.appliedLevel||1); if(target<=old)return;
    const experiences=[...(this.system.experiences||[])]; const features=[...(this.system.classFeatures||[])];
    for(const lvl of [3,6,11]){
      if(lvl>old&&lvl<=target){
        experiences.push(`Doświadczenie z Poziomu ${lvl} (do wpisania)`);
        features.push(`Cecha Specjalna z Poziomu ${lvl} (do ustalenia z MG)`);
      }
    }
    await this.update({"system.level":target,"system.appliedLevel":target,"system.experiences":experiences,"system.classFeatures":features});
    ui.notifications.info(`Gahla: poziom ${target} zastosowany. Bonusy +ŻYW/+BGŁ wynikają automatycznie z poziomu; SZ rośnie automatycznie na 3/6/11. Cechę Specjalną wpisuje gracz; system zapisuje jej treść, ale nie nadaje jej mechaniki.`);
  }

  async buyTalent(name,targetLevel=1,{teacher=false,requirementMet=false}={}){
    try{return await purchaseTalent(this,name,targetLevel,teacher,{requirementMet});}catch(e){ui.notifications.warn(e.message);return false;}
  }

  async _buyTalentUnchecked(name,targetLevel=1,{teacher=false,requirementMet=false}={}){
    const def=await import("./rules.mjs").then(m=>m.talentDefinition(name));
    if(!def)return ui.notifications.warn("Gahla: nie znaleziono talentu.");
    const legality=talentErrors(this,def,Number(targetLevel),{purchase:true,teacher,requirementMet});
    if(legality.length)return ui.notifications.warn(legality.join("; "));
    const tier=Number(this.system.derived.tier||1);
    const progression=rankData(def,targetLevel); const maxLevel=Number(def.maxRank??def.maxLevel);
    if(progression.requiredTier>tier)return ui.notifications.warn("Gahla: wymagany wyższy Tier.");
    if(Number(targetLevel)>maxLevel)return ui.notifications.warn(`Gahla: ten talent ma maksymalnie ${maxLevel} poziom${maxLevel===1?"":"y"}.`);
    const existing=this.items.find(i=>i.type==="talent"&&i.name===name);
    if(existing?.system.learned && currentRank(existing,def)>=maxLevel)return ui.notifications.warn(`Gahla: talent osiągnął maksymalny ${maxLevel}. poziom.`);
    if(def.category==="deity" && String(this.system.archetype||"")!=="kaplan") return ui.notifications.warn("Gahla: Talenty Boskie są dostępne wyłącznie dla Kapłanów.");
    if(def.category==="deity" && (!this.system.deity || def.deity!==this.system.deity)) return ui.notifications.warn("Gahla: ten Talent Boski należy do innego bóstwa.");
    if(def.category==="racial" && !talentAllowedForRace(def,String(this.system.species||""))) return ui.notifications.warn(`Gahla: ten talent rasowy nie jest dostępny dla Twojej rasy (${def.requirements}).`);
    if(def.category==="archetype") {
      const accessTier=archetypeTalentTierForActor(def,this);
      if(accessTier<=0) return ui.notifications.warn(`Gahla: ten talent wymaga innego archetypu lub aktywnego mostu archetypów (${def.requirements}).`);
      if(minimumTalentTier(def)>accessTier || progression.requiredTier>accessTier) return ui.notifications.warn(`Gahla: przez obecny archetyp/most możesz kupować ten talent najwyżej do Tieru ${accessTier}.`);
    }
    if(def.category==="special" && !talentAllowedForSpecial(def,this)) return ui.notifications.warn(`Gahla: ten talent specjalny nie jest dostępny dla Twojej Ścieżki Życia (${def.requirements}).`);
    const req=String(def.requirements||"").toLowerCase();
    const tierReqs=[...req.matchAll(/t(?:ier)?\s*(\d)/g)].map(m=>Number(m[1]));
    if(tierReqs.some(t=>tier<t)) return ui.notifications.warn(`Gahla: wymagany jest co najmniej Tier ${Math.max(...tierReqs)}.`);
    // Source-grounded talent prerequisites: enforce only dependencies which explicitly name
    // another known talent in the source requirement string. Free-form/WIP requirements remain descriptive.
    for(const prerequisite of explicitTalentPrerequisites(def)){
      const owned=this.knownTalents.find(i=>i.name.toLowerCase()===prerequisite.name.toLowerCase());
      const level=effectTier(owned);
      if(level<prerequisite.level) return ui.notifications.warn(`Gahla: najpierw wymagany talent: ${prerequisite.name}${prerequisite.level>1?` T${prerequisite.level}`:""}.`);
    }
    const cost=rankCost(def,targetLevel,teacher);
    let monkWeaponType=existing?.system.monkWeaponType??null;
    if(name==="Szkolenie Mnicha"&&!monkWeaponType){monkWeaponType=await promptMonkWeapon();if(!monkWeaponType)return false;}
    if(Number(this.system.xp||0)<cost)return ui.notifications.warn(`Gahla: potrzeba ${cost} EXP.`);
    let weaponKinds=existing?.flags?.["gahla-resurrected"]?.weaponKinds??null;
    if(name==="Mistrz Broni"){const kind=await promptWeaponKind(this,weaponKinds??[]);if(!kind)return false;weaponKinds=[...(weaponKinds??[]),kind];}
    let artChoice=existing?.flags?.["gahla-resurrected"]?.artChoice??null;
    if(name==="Uzdolnienie Artystyczne"&&!artChoice){artChoice=await promptArt();if(!artChoice)return false;}
    let craftChoice=existing?.flags?.['gahla-resurrected']?.craftChoice??null;if(name==='Rzemieślnik (wybrany fach)'&&!craftChoice){craftChoice=await promptCraft120();if(!craftChoice)return false;}
    const artFlags=artChoice?{"gahla-resurrected":{...existing?.flags?.["gahla-resurrected"],artChoice}}:{};
    if(craftChoice){artFlags['gahla-resurrected']??={...existing?.flags?.['gahla-resurrected']};artFlags['gahla-resurrected'].craftChoice=craftChoice;}
    if(weaponKinds){artFlags['gahla-resurrected']??={...existing?.flags?.['gahla-resurrected']};artFlags['gahla-resurrected'].weaponKinds=weaponKinds;}
    const update={"system.xp":Number(this.system.xp||0)-cost};
    const beforeItems=new Set(this.items.map(i=>i.id)),oldItem=existing?.toObject?.(),oldXP=Number(this.system.xp),historyBefore=existing?itemSnapshot(existing):null;
    try{
    if(existing) await existing.update({flags:artFlags,system:{...existing.system,...progression,monkWeaponType,learned:true,description:def.description,requirements:def.requirements,costXP:cost}},{gahlaTalentPurchase124:true});
    else await this.createEmbeddedDocuments("Item",[{name,type:"talent",flags:artFlags,system:{category:def.category,description:def.description,requirements:def.requirements,tier,...progression,monkWeaponType,costXP:cost,learned:true,deity:def.deity||""}}],{gahlaTalentPurchase124:true});
    if(name==="Dotyk Litości")await ensureHolyHands124(this);
    if(name==="Szkolenie Mnicha" && Number(targetLevel)>=1 && !this.knownTalents.some(i=>i.name==="Walka Wręcz")){
      const meleeDef=await import("./rules.mjs").then(m=>m.talentDefinition("Walka Wręcz"));
      if(meleeDef) await this.createEmbeddedDocuments("Item",[{name:"Walka Wręcz",type:"talent",system:{category:"archetype",description:meleeDef.description,requirements:"Darmowo z talentu Szkolenie Mnicha",tier:1,level:1,maxLevel:Number(meleeDef.maxLevel||4),costXP:0,learned:true,deity:""}}]);
    }
    const changes=this.items.filter(i=>!beforeItems.has(i.id)||i.id===existing?.id).map(i=>({id:i.id,before:i.id===existing?.id?historyBefore:null,after:itemSnapshot(i)}));
    await this.update({...update,...ledgerPatch(this,'purchase',name+' R'+targetLevel+' (T'+progression.effectTier+')',-cost,{rank:targetLevel,costLevel:progression.costLevel,requiredTier:progression.requiredTier,teacher,undo:{before:{},after:{},items:changes}})}); return true;
    }catch(error){
      for(const item of this.items.filter(i=>!beforeItems.has(i.id)))await item.delete();
      if(existing&&oldItem)await existing.update(oldItem);
      if(Number(this.system.xp)!==oldXP)await this.update({"system.xp":oldXP});
      throw error;
    }
  }
}

/** Po użyciu zwoju pyta, czy go usunąć. Karta na czacie działa dalej, bo ma własny zapis czaru. */
async function askScrollRemoval(scroll,result){
  const yes=await DialogV2.confirm({window:{resizable:true,title:`Zwój: ${scroll.name}`},yes:{label:"Usuń zwój"},no:{label:"Zostaw zwój"},content:`<p>Zwój „${escapeHtml(scroll.name)}” został użyty. Usunąć go?</p>${result.success?"":"<p>Test jest nieudany. Jeżeli chcesz go przerzucić, zostaw zwój. Pytanie wróci po przerzucie.</p>"}`});
  if(yes)await scroll.delete();
}

export class GahlaItem extends Item {
  get dice(){return parseDiceFormula(this.system.damage||"0").count;}
  get displayDamage(){return this.system.damage||"—";}
  async roll({weapon=null,modifier=0,promptModifier=true,target=null,calledShot=false,calledShotLocation="body",asReaction=false,reroll=false,longResolution=false,longAction=false,aimSegments=0,sequence=null,offhand="",promoteSequenceBonus=false,bossPauseEligible=null,triggerCondition146="",woven=null}={}){
    if(this.type==="talent"&&activeRule(this))return game.gahla.executeTool("talent",this.parent?.uuid,this.id);
    if(this.type==="weapon") return this.parent?.rollAttack?.(target||this.parent.getTokenTargetActor?.(),this,{modifier,promptModifier});
    if(["spell","maneuver"].includes(this.type)&&this.parent&&!this.system.prepared&&!longResolution&&!woven&&!isScroll(this))return ui.notifications.warn("Zdolność nie jest przygotowana. Włącz „Przygotowany” na karcie.");
    if(['spell','maneuver'].includes(this.type)&&this.flags?.['gahla-resurrected']?.favouriteReview125)return ui.notifications.warn(this.flags['gahla-resurrected'].favouriteReview125);
    if(['spell','maneuver'].includes(this.type)&&abilityState125(this).favourite&&favouriteItems125(this.parent,this.type).length!==1)return ui.notifications.warn('Wybierz dokładnie jedną ulubioną zdolność w Kreatorze.');
    if(this.type==="maneuver") {
      const actor=this.parent; if(!actor) return;
      target=target||actor.getTokenTargetActor?.();
      if(!target) return ui.notifications.warn("Gahla: wskaż cel dla manewru.");
      const attackWeapon=weapon||actor.mainWeapon;
      if(!attackWeapon) return ui.notifications.warn("Gahla: wybierz / wyposaż broń, na którą ma zostać nałożony manewr.");
      if(this.system.builderState){const state=abilityState125(this);state.gmCustom=await confirmCustom125(state.gmCustom??[]);const live=calculateActorAbility(state,actor);if(!live.valid)return ui.notifications.warn(live.errors.join('; '));await this.update({system:{...maneuverItemSystem(state,live),prepared:this.system.prepared}},{gahlaAura119:true,gahlaPreparation:true});}
      return actor.rollAttack(target,attackWeapon,{modifier:Number(modifier||0),promptModifier,calledShot,calledShotLocation,maneuver:this,aimSegments,sequence,offhand,promoteSequenceBonus});
    }
    if(this.type==="spell"){
      const actor=this.parent; if(!actor) return;
      if(!asReaction&&!reroll&&!longResolution&&!woven&&passedInCombat124(actor))return ui.notifications.warn("PAS: własne czary są zakończone do następnej rundy.");
      // Czar ze splotu jest częścią opłaconego już ataku: bez drugiego kosztu, rzutu i Szoku.
      if(!woven&&await consumeStun(actor))return null;
      if(!woven)await confirmActorCustom125(actor);
      let live=null;
      if(this.system.builderState){try{const state=JSON.parse(this.system.builderState);state.gmCustom=await confirmCustom125(state.gmCustom??[]);if(state.mode==="spell")live=calculateActorAbility(state,actor,{customRiskApproval:this.flags?.["gahla-resurrected"]?.customRiskApproval122});}catch(e){return ui.notifications.warn("Uszkodzony zapis kreatora: "+e.message);}}
      if(this.flags?.["gahla-resurrected"]?.schoolNeedsReview||this.flags?.["gahla-resurrected"]?.illegalElement)return ui.notifications.warn("Zdolność wymaga sprawdzenia szkoły / elementu w kreatorze.");
      if(live?.customRiskPending)return ui.notifications.warn("Własne Ryzyko wymaga akceptacji MG na karcie czaru.");
      if(this.flags?.["gahla-resurrected"]?.costReview122?.length)return ui.notifications.warn("Tę zdolność zapisano według starszych zasad. Otwórz ją w Kreatorze zdolności i zapisz jeszcze raz.");
      if(live&&!live.valid)return ui.notifications.warn(live.errors.join("; "));
      const triggerState146=this.system.builderState?JSON.parse(this.system.builderState):{};
      if(isTrigger146(triggerState146)){
        if(armedTrigger146(actor))return ui.notifications.warn('Masz już uzbrojony Trigger. Najpierw uruchom go lub anuluj.');
        if(!triggerCondition146){
          const answer=await DialogV2.input({window:{resizable:true,title:'Warunek Wyzwalacza'},content:'<label>Co wyzwala czar?<textarea name="condition" required></textarea></label>',ok:{label:'Ustaw Wyzwalacz'}});
          if(!answer||!String(answer.condition??'').trim())return null;
          triggerCondition146=String(answer.condition).trim();
        }
      }
      if(!live&&actor.type==="character"&&!spellCostRank(actor,schoolOfSpell(this)).rank)return ui.notifications.warn(`Potrzebny talent ${spellCostRank(actor,schoolOfSpell(this)).talent}.`);
      if(!live){const source=powerSourceProfile(actor.powerSource,this.system.element);if(source.errors.length)return ui.notifications.warn(source.errors.join('; '));if(['light','shadow'].includes(elementKey(this.system.element))&&spellDamageType(this.system.school||actor.system.archetype)!=='spiritual')return ui.notifications.warn('Światło i Cień są wyłącznie kapłańskie.');}
      const reactionSpell=Array.isArray(this.system.aspects)&&this.system.aspects.some(x=>String(x).includes("Reakcja"));
      if(asReaction && !reactionSpell) return ui.notifications.warn("Gahla: to zaklęcie/cud nie ma aspektu Reakcja.");

      const isMiracle=spellDamageType(this.system.school||(this.system.rollStat==="wia"?"Kapłan":actor.system.archetype))==="spiritual";
      const rollStat=isMiracle?"wia":(this.system.rollStat||"um");
      const sourceBonus=live?.sourceBonus??powerSourceProfile(actor.powerSource,this.system.element).test;
      const ownBonus=Number(this.system.testBonus||0);
      const magicalRuneAdvantage=actor.items.some(i=>i.system.equipped && Array.isArray(i.system.runes) && i.system.runes.includes("Runa Ułatwienia w testach magicznych/modlitwy"));
      if(promptModifier&&!longResolution){const chosen=await promptManualModifier({title:this.name+' — modyfikator',automatic:sourceBonus+ownBonus+Number(modifier||0)});if(chosen===null)return null;modifier=Number(modifier||0)+Number(chosen);promptModifier=false;}
      const cost=live?.finalCost??Number(this.system.spellCost||this.system.aspectCost||0); const magicTalent=actor.knownTalents.find(i=>i.name.toLowerCase()==="biegłość magiczna"); const magicReduction=magicTalent?Math.max(0,Math.min(3,Number(magicTalent.system.level||1)-1)):0; const minDelay=live?.minOp??Math.max(4,Number(this.system.minDelay||minDelayDefault(cost))); const storedDelay=spellStoredDelay(this.system); const fullDelay=live?.op??Math.max(modified(actor,minDelay,"minimumDelay"),storedDelay-magicReduction+Number(actor.system.derived.actionDelayMod||0)),baseDelay=asReaction||longResolution||reroll?fullDelay:openingDelay(actor,fullDelay);
      const combatant=combatOf(actor)?.combatants.find(c=>c.actor?.id===actor.id);
      if(asReaction&&!reroll){const rr=await actor.trackerReaction(4);if(!rr?.ok)return null;}
      if(combatant&&!asReaction&&!reroll&&!longResolution&&!woven){
        const payingActor=combatant.actor??actor;
        const combatState=payingActor.system.combat;
        if(combatState.longDebt||combatState.longReady||combatState.done)return ui.notifications.warn('Postać nie może teraz rozpocząć akcji.');
        const payable=applyTrackerAction(combatState,baseDelay,'n');
        if(longAction||!payable.ok){
          let choice=null;
          if(longAction){
            const yes=await DialogV2.confirm({window:{resizable:true,title:'Akcja Długa'},yes:{label:'Rozpocznij Akcję Długą'},no:{label:'Nie zaczynaj'},content:`<p>Rozpocząć Akcję Długą? Rzucasz dopiero po zapłaceniu ${baseDelay} OP. Do tego czasu nie masz Reakcji, a Szok przerywa akcję.</p>`});
            choice=yes?'long':null;
          }else{
            choice=await payingActor.promptShortAction(baseDelay,{allowConfirmFallback:true});
          }
          if(choice==='transfer')return {transferred:true};
          if(choice!=='long')return null;
          await payingActor.setFlag('gahla-resurrected','pendingSpell',{itemId:this.id,name:this.name,total:baseDelay,targetUuid:target?.uuid??payingActor.getTokenTargetActor?.()?.uuid??null,startedAt:Date.now(),options:{modifier,asReaction:false,bossPauseEligible,triggerCondition146}});
          const queued=await payingActor.trackerAction(baseDelay,'l');
          if(!queued.ok)await payingActor.setFlag('gahla-resurrected','pendingSpell',null);
          else await consumeOpening(payingActor);
          return {queued:queued.ok};
        }
        if(!await combatOf(actor).spendSegments(baseDelay,combatant.id,{advance:false}))return null;
        await consumeOpening(payingActor);
      }
      if(!reroll&&live?.bloodEnergy)await payBlood(actor);
      const result=woven?{...woven}:await actor.rollTest(rollStat,{label:`${this.name} – rzucanie`,modifier:sourceBonus+ownBonus+Number(modifier||0),advantage:magicalRuneAdvantage,promptModifier,casting:true});
      if(!result)return null;

      target=target||actor.getTokenTargetActor?.();
      let builderData={}; try{builderData=this.system.builderState?JSON.parse(this.system.builderState):{};}catch(_e){}
      const castId126=reroll&&actor.flags?.['gahla-resurrected']?.lastRoll?.item===this.uuid?actor.flags['gahla-resurrected'].lastRoll.castId126??foundry.utils.randomID():foundry.utils.randomID();
      await auraExhaustion126(actor,builderData,result,castId126);
      const qualityPoints=result.criticalSuccess?4+(live?.sourceCriticalPoints??powerSourceProfile(actor.powerSource).critical):result.bonus?2+(live?.sourcePoints??powerSourceProfile(actor.powerSource).bonus):0;
      let allocation={state:builderData,spent:[],remaining:qualityPoints};
      if(result.success&&qualityPoints&&this.system.builderState)allocation=await allocateSpellQuality(builderData,actor,qualityPoints);
      builderData=allocation.state;
      const sourceDice=live?.sourceDice??powerSourceProfile(actor.powerSource,this.system.element).dice;
      const echoElement=spellElement(builderData,this.system),echo=echoDice(actor,echoElement,castId126);
      const castSystem={...this.system.toObject?.()??this.system,damageType:spellDamageType(this.system.school||actor.system.archetype),damage:this.system.builderState&&Number(builderData.dmg)>0?builderData.dmg+'k10':this.system.damage,penetration:Number(builderData.pen??this.system.penetration),damageBonusDice:Number(this.system.damageBonusDice||0)+sourceDice+echo};
      if(result.success)await rememberSpell(actor,echoElement,castId126);
      const conditionSet=spellConditions(builderData),effectRules=effectRulesOf(this,[...conditionSet.keys,...conditionSet.choices]);
      const barrierTarget=builderData.selfTarget?actor:target;
      const healing=healingFromSpell124(actor,builderData),healingTarget=barrierTarget;
      const healingButton=result.success&&healingTarget&&healing.base>0&&directHealing124(builderData)?'<button type="button" data-action="gahla-spell-heal">Lecz '+healing.base+' Ran'+(healing.bonus?' +'+healing.bonus+' Święte Dłonie':'')+'</button>':'';
      const barrierButton=result.success&&barrierTarget&&Number(builderData.barrier)>0?'<button type="button" data-action="gahla-spell-barrier">Nałóż Barierę '+Number(builderData.barrier)+'</button>':'';
      const conditionButtons=result.success&&target?[...conditionSet.keys,...conditionSet.choices].map(key=>'<button type="button" data-action="gahla-spell-condition" data-target="'+escapeHtml(target.uuid)+'" data-condition="'+escapeHtml(key)+'">Efekt: '+escapeHtml(spellConditionDefinition(key).label)+(effectRuleOf(this,key)==='auto'?' — bez testu':' — test odporności')+'</button>').join(''):'';
      const dynamicStatDamage=builderData?.statdmg ? Math.floor(Math.abs(Number(actor.system.stats?.[rollStat]||0))/10) : 0;
      const damageButton=result.success&&String(this.system.damage||"").trim()&&target?`<button type="button" data-action="gahla-spell-damage" data-attacker="${escapeHtml(actor.uuid)}" data-target="${escapeHtml(target.uuid)}" data-spell="${escapeHtml(this.uuid)}" data-bonus="${Boolean(result.bonus)}" data-critical="${Boolean(result.criticalSuccess)}" data-roll="${Number(result.roll)}" data-statchar="${Number(dynamicStatDamage)}">Rzuć obrażenia czaru na cel</button>`:"";
      const hasDesperateCast=actor.effectiveTalents?.some?.(i=>i.name.toLowerCase()==="desperacka inkantacja");
      const desperateButton=!result.success&&!result.criticalFailure&&hasDesperateCast&&Number(actor.system.fate?.personal||0)>0?`<button type="button" data-action="gahla-desperate-cast" data-actor="${escapeHtml(actor.uuid)}" data-spell="${escapeHtml(this.uuid)}" data-target="${escapeHtml(target?.uuid||"")}" data-statchar="${Number(dynamicStatDamage)}">Desperacka Inkantacja — 1 PL (połowa mocy)</button>`:"";
      let armed146=null;
      if(result.success&&isTrigger146(builderData))armed146=await armTrigger146(actor,{name:this.name,itemUuid:this.uuid,condition:triggerCondition146,result:{bonus:!!result.bonus,criticalSuccess:!!result.criticalSuccess,roll:result.roll??result.final},source:actor.powerSource?{uuid:actor.powerSource.uuid,name:actor.powerSource.name,system:structuredClone(actor.powerSource.system.toObject?.()??actor.powerSource.system)}:null,statDamage:dynamicStatDamage,directHealing:directHealing124(builderData),cast:{healing,healingTarget:healingTarget?.uuid,barrierTarget:barrierTarget?.uuid,success:true,effectRules,system:castSystem,state:builderData,qualityPoints,target:target?.uuid,attacker:actor.uuid}});
      if(combatant&&!asReaction&&!reroll&&!woven){
        const offensive=Boolean(bossPauseEligible??isOffensiveSpell(castSystem,builderData));
        await combatOf(actor).completeGahlaAction?.(actor,{bossPauseEligible:offensive});
        if(!longResolution)await combatOf(actor).advanceGahlaTurn({allowRoundAdvance:true});
      }
      const reactionInfo=reactionSpell?`<div class="gahla-note">Aspekt Reakcja: ${asReaction?"rzucono jako reakcję za 4 segmenty":"możesz wybrać rzut jako reakcję w oknie wyboru czaru"}.</div>`:"";
      const spellMessage=await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:`<div class="gahla-chat"><h3>${escapeHtml(this.name)}</h3><p>${woven?`Czar opłacony w ataku: <b>+${Number(woven.cost)} OP</b>.`:asReaction?"Rzucony jako reakcja za <b>4</b> segmenty.":`Koszt: <b>${Number(baseDelay)} OP</b>.`}</p>${reactionInfo}${qualityPoints?`<p>Punkty jakości: ${Number(qualityPoints)}. ${allocation.spent.length?`Wzmocniono: ${allocation.spent.map(escapeHtml).join(", ")}.`:"Bez wzmocnień."}</p>`:""}<details class="gahla-chat-liczenie"><summary>Jak to policzono</summary><p>Złożoność ${escapeHtml(live?.complexityCost??this.system.complexityCost??"nieznana")}, Ryzyka −${Number(live?.riskReduction??this.system.riskReduction??0)}, Skupienie ${Number(live?.focusReduction??this.system.focusReduction??0)} (po 3 OP), koszt czaru ${Number(cost)}, najmniej ${Number(minDelay)} OP.</p><p>Źródło Mocy: premia +${Number(sourceBonus)}, punkty +${Number(live?.sourcePoints??Number(actor.powerSource?.system?.sourceBonusPoints||0))}.</p></details>${echo&&damageButton?`<p>Magiczne Powidoki: +${Number(echo)}k10 obrażeń.</p>`:""}${armed146?triggerControls146(actor):damageButton+conditionButtons+barrierButton+healingButton+desperateButton}</div>`,flags:{"gahla-resurrected":{spellCast:{name:this.name,healing,healingTarget:healingTarget?.uuid,barrierTarget:barrierTarget?.uuid,success:Boolean(result.success),effectRules,system:castSystem,state:builderData,qualityPoints,target:target?.uuid,attacker:actor.uuid}}}});
      if(result?.criticalFailure){
        const tableKey=isMiracle?"divine":"magic";
        const table=(await import("./content.mjs")).FAILURE_TABLES[tableKey]||[];
        const roll=Math.floor(randomUniform()*100)+1; const row=table.find(([min,max])=>roll>=min&&roll<=max);
        if(row) await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:`<div class="gahla-chat"><h3>Pech: ${escapeHtml(row[2])}</h3><div>k100: <b>${Number(roll)}</b></div><p>${escapeHtml(row[3])}</p></div>`});
      }
      if(!woven)await actor.setFlag?.("gahla-resurrected","lastRoll",{kind:"spell",castId126,item:this.uuid,messageId:spellMessage?.id,combatId:combatOf(actor)?.id,round:Number(combatOf(actor)?.round),options:{modifier,asReaction,triggerCondition146}});
      if(isScroll(this))await askScrollRemoval(this,result);
      return result;
    }
    await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor:this.parent}),content:`<div class="gahla-chat"><h3>${foundry.utils.escapeHTML(this.name)}</h3><p>${foundry.utils.escapeHTML(this.system.description||"")}</p></div>`});
  }
}

