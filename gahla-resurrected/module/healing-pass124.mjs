import {ALL_TALENTS} from './content.mjs';
import {rankData,currentRank} from './talent-ranks.mjs';
import {serial,requireOwner,authority} from './automation-runtime.mjs';
import {applyTrackerPass,nextGahlaCombatant} from './tracker-rules.mjs';
const NS='gahla-resurrected';
export function holyHandsRank124(actor){
 if(actor?.system?.archetype!=='kaplan')return 0;
 const items=Array.from(actor.items??[]).filter(i=>i.type==='talent'&&i.system.learned);
 const owned=Math.max(0,...items.filter(i=>i.name==='Święte Dłonie').map(i=>currentRank(i)));
 const gift=actor.system.deity==='Eruel'&&items.some(i=>i.name==='Dotyk Litości')?1:0;
 return Math.max(0,Math.min(4,Number(actor.system.derived?.tier||0),Math.max(owned,gift)));
}
export function directHealing124(s={}){return !s.periodic&&!s.hot&&!s.healingOverTime&&!s.regeneration&&!s.passive&&!s.sanctuary&&!s.zone&&!['hot','periodic','regeneration','passive','zone','sanctuary'].includes(String(s.healingMode??'').toLowerCase());}
export function holyHandsBonus124(actor,{kind,base=0,state={}}={}){
 if(!(Number(base)>0)||!directHealing124(state))return 0;
 if(kind==='firstAid')return holyHandsRank124(actor);
 if(kind!=='miracle'||state.spellClass!=='Kapłan'||![0,"0"].includes(state.range)||state.aoe||Number(state.areaUnits||0)>1)return 0;
 return holyHandsRank124(actor);
}
export function healingFromSpell124(actor,state){const base=Math.max(0,Number(state.heal)||0);return {base,bonus:holyHandsBonus124(actor,{kind:'miracle',base,state})};}
export async function handleHealing124(button){
 if(button.dataset.action!=='gahla-spell-heal')return false;
 const id=button.closest('[data-message-id]')?.dataset.messageId,cast=game.messages.get(id)?.flags?.[NS]?.spellCast;
 if(!cast?.success||!directHealing124(cast.state)||!(Number(cast.healing?.base)>0))throw Error('Brak bezpośredniego leczenia na tej karcie.');
 const target=await fromUuid(cast.healingTarget??cast.target);requireOwner(target);if(target.usesHP)throw Error('Leczenie Ran nie ma określonego przelicznika HP.');
 return serial('barrier123:'+target.uuid,async()=>{
  if(target.flags?.[NS]?.healingCards124?.[id])throw Error('Leczenie z tej karty zostało już zastosowane.');
  const before=Math.max(0,Number(target.system.combat.wounds.value)||0),amount=Math.max(0,Number(cast.healing.base)+Number(cast.healing.bonus||0)),after=Math.max(0,before-amount);
  await target.update({'system.combat.wounds.value':after,['flags.'+NS+'.healingCards124.'+id]:true});
  ui.notifications.info('Uleczono '+(before-after)+' Ran (baza '+cast.healing.base+', Święte Dłonie +'+Number(cast.healing.bonus||0)+').');return true;
 });
}
export async function ensureHolyHands124(actor){
 if(actor?.system?.archetype!=='kaplan'||actor.system.deity!=='Eruel'||!Array.from(actor.items??[]).some(i=>i.name==='Dotyk Litości'&&i.type==='talent'&&i.system.learned))return;
 return serial('holy-grant124:'+actor.uuid,async()=>{
  const existing=Array.from(actor.items??[]).find(i=>i.name==='Święte Dłonie'&&i.type==='talent'&&i.system.learned);
  if(existing?.system.learned)return;
  const def=ALL_TALENTS.find(d=>d.name==='Święte Dłonie');const system={category:def.category,description:def.description,requirements:def.requirements,...rankData(def,1),tier:1,costXP:0,learned:true};
  await actor.createEmbeddedDocuments('Item',[{name:def.name,type:'talent',system,flags:{[NS]:{grantedBy124:'Dotyk Litości'}}}],{gahlaGrant124:true});
 });
}
export async function setPass124(actor,passed=true){
 requireOwner(actor);const combat=game.combat;if(!combat?.started)throw Error('PAS wymaga rozpoczętej walki.');
 const c=Array.from(combat.combatants?.contents??combat.combatants??[]).find(c=>c.actor?.uuid===actor.uuid);if(!c)throw Error('Postać nie uczestniczy w tym Encounterze.');
 if(!passed&&!game.user.isGM)throw Error('Ręczne anulowanie PAS wymaga MG; właściciel może użyć Cofnij.');
 if(passed){if(nextGahlaCombatant(combat.combatants)?.id!==c.id)throw Error('PAS wybiera aktywny uczestnik.');const result=applyTrackerPass(actor.system.combat);if(!result.ok)throw Error(result.error);}
 await actor.update({'system.combat.passedThisRound':Boolean(passed)},{gahlaPass124:true,skipPassAdvance:game.user.isGM});
 // Do not begin another round automatically: unused reactions / transfer remain available.
 if(game.user.isGM)await combat.advanceGahlaTurn?.({allowRoundAdvance:false});return true;
}
export function registerHealingPass124(){
 const run=async(item,_options,userId)=>{if(_options?.gahlaTalentPurchase124||_options?.gahlaGrant124)return;if(item.parent&&(authority()||(!Array.from(game.users??[]).some(u=>u.isGM&&u.active)&&userId===game.user.id)))await ensureHolyHands124(item.parent);};
 Hooks.on('createItem',run);Hooks.on('updateItem',(item,_changes,options,userId)=>run(item,options,userId));
 Hooks.on('createActor',async(actor,_options,userId)=>{if(authority()||(!Array.from(game.users??[]).some(u=>u.isGM&&u.active)&&userId===game.user.id))await ensureHolyHands124(actor);});
 Hooks.on('preUpdateItem',(item,changes)=>{if(item.name!=='Święte Dłonie'||!item.parent)return;const rank=changes['system.rank']??changes.system?.rank??changes['system.level']??changes.system?.level??changes['system.effectTier']??changes.system?.effectTier;if(rank!==undefined&&Number(rank)>Math.min(4,Number(item.parent.system.derived?.tier||1))){ui.notifications.warn('Ranga Świętych Dłoni nie może przekroczyć Tieru postaci.');return false;}});
}
export async function migrate124(){
 if(!authority())return;
 const item=async i=>{if(i.type!=='talent'||!['Święte Dłonie','Dotyk Litości'].includes(i.name)||i.flags?.[NS]?.healing124)return;const def=ALL_TALENTS.find(d=>d.name===i.name);await i.update({'system.description':def.description,['flags.'+NS+'.healing124']:true,['flags.'+NS+'.legacyHealingDescription124']:i.system.description});};
 const actor=async a=>{if(a.system.combat.passedThisRound===undefined)await a.update({'system.combat.passedThisRound':false});for(const i of Array.from(a.items??[]))await item(i);await ensureHolyHands124(a);};
 const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));for(const scene of game.scenes??[])for(const t of scene.tokens??[])if(t.actor&&!t.actorLink)actors.set(t.actor.uuid,t.actor);
 for(const a of actors.values())await actor(a);for(const i of game.items??[])await item(i);
 for(const p of game.packs??[]){if(!['Actor','Item'].includes(p.documentName)||!['world',NS].includes(p.metadata?.packageName))continue;const locked=p.locked;try{if(locked)await p.configure({locked:false});for(const d of await p.getDocuments())await(p.documentName==='Actor'?actor(d):item(d));}finally{if(locked)await p.configure({locked:true});}}
}

export function passedInCombat124(actor){return Boolean(actor?.system?.combat?.passedThisRound&&game.combat?.started&&Array.from(game.combat.combatants?.contents??game.combat.combatants??[]).some(c=>c.actor?.uuid===actor.uuid));}
