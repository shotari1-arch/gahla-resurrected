import {serial,requireOwner,authority,automation} from './automation-runtime.mjs';
import {conditionLevel,NS} from './effects-engine.mjs';
import {expireBarrier123} from './barrier123.mjs';

export const TURN_RULES146=Object.freeze({
  bleeding:{name:'Krwawienie',timing:'endRound',damageType:'physical',dicePerStack:1},
  burning:{name:'Podpalenie',timing:'startRound',damageType:'magical',dicePerStack:1}
});
const definitions146=new Map(Object.entries(TURN_RULES146));
/** Extension point for a future explicitly defined poison; no default poison damage. */
export function registerTurnRule146(type,rule){
  if(!/^[a-z][a-z0-9_-]*$/i.test(type)||definitions146.has(type)||!rule?.name||!['startTurn','endTurn','startRound','endRound'].includes(rule.timing)||!['physical','magical','spiritual'].includes(rule.damageType)||!Number.isInteger(rule.dicePerStack)||rule.dicePerStack<1)throw Error('Nieprawidłowa definicja efektu tury.');
  definitions146.set(type,Object.freeze({...rule}));
}

/** Receipts live outside tracker snapshots. Repeated hooks and Undo never erase them. */
export async function processTurnEffects146(actor,{combatId,round,turn,timing}={}){
  requireOwner(actor);
  if(!combatId||!Number.isInteger(round)||!Number.isInteger(turn)||!['startTurn','endTurn','startRound','endRound'].includes(timing))throw Error('Niepełny kontekst tury.');
  return serial('turn-effects146:'+actor.uuid,async()=>{
    const results=[];
    for(const [type,rule]of definitions146){
      if(rule.timing!==timing)continue;
      const receiptTurn=(timing==='startRound'||timing==='endRound')?0:turn;
      const id=[combatId,round,receiptTurn,timing,type].join('_').replaceAll('.','_');
      let receipt=actor.flags?.[NS]?.turnEffects146?.[id];
      if(receipt?.done)continue;
      if(!receipt){
        const stacks=conditionLevel(actor,type);
        const total=stacks?Number((await new Roll(`${stacks*rule.dicePerStack}d10`).evaluate()).total):0;
        receipt={source:rule.name,sourceUuid:Array.from(actor.effects??[]).find(e=>e.statuses?.has?.('gahla-'+type))?.origin??null,type,stacks,timing,actor:actor.uuid,combatId,round,turn:receiptTurn,total,manualOutsideCombat:true,done:false};
        // Persist the roll before applying damage: reconnect reuses this exact total.
        await actor.update({[`flags.${NS}.turnEffects146.${id}`]:receipt});
      }
      if(receipt.stacks&&!actor.flags?.[NS]?.resolvedDamage?.[id]){
        await actor.applyDamage(receipt.total,{source:rule.name,damageType:rule.damageType,resolutionId:id});
      }
      await actor.update({[`flags.${NS}.turnEffects146.${id}.done`]:true});
      results.push(receipt);
      if(receipt.stacks)await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:`<div class="gahla-chat"><h3>${rule.name}</h3><p>${receipt.stacks}k10: ${receipt.total}. Progi i Bariera zastosowane. Pancerz i Aura nie pochłaniają tych obrażeń.</p></div>`});
    }
    return results;
  });
}

export async function manualDurationRound146(actor){
  requireOwner(actor);
  if(game.combat?.started&&game.combat.combatants?.some(c=>c.actor?.uuid===actor.uuid))throw Error('W walce czas odmierza Tracker.');
  return serial('duration146:'+actor.uuid,async()=>{
    for(const e of Array.from(actor.effects??[])){
      const d=e.flags?.[NS]?.spellDuration;if(!d?.manualOutsideCombat||!d.remainingRounds)continue;
      if(d.remainingRounds<=1){
        await e.delete();
        if(d.key&&!Array.from(actor.effects??[]).some(other=>!other.disabled&&other.statuses?.has?.('gahla-'+d.key)))await actor.update({'system.conditions':(actor.system.conditions??[]).filter(k=>k!==d.key)});
      }else await e.update({[`flags.${NS}.spellDuration.remainingRounds`]:d.remainingRounds-1});
    }
    const b=actor.flags?.[NS]?.barrier123;
    if(b?.manualOutsideCombat&&b.remainingRounds){
      if(b.remainingRounds<=1)await actor.update({'system.combat.barrier.value':0,[`flags.${NS}.barrier123`]:null});
      else await actor.update({[`flags.${NS}.barrier123.remainingRounds`]:b.remainingRounds-1});
    }
    const t=actor.flags?.[NS]?.trigger146;
    if(t?.status==='armed'&&t.manualOutsideCombat&&t.remainingRounds)await actor.setFlag(NS,'trigger146',{...t,remainingRounds:t.remainingRounds-1,status:t.remainingRounds===1?'expired':'armed'});
  });
}

/** Single owner for existing spell, temporary talent and barrier durations. */
export async function expireDurations146(actor,combat,{end=false}={}){
  if(!combat)return;
  return serial('duration146:'+actor.uuid,async()=>{
    await expireBarrier123(actor,combat,{end});
    const trigger=actor.flags?.[NS]?.trigger146;
    if(trigger?.status==='armed'&&trigger.combatId===combat.id&&trigger.expiresRound!=null&&Number(combat.round)>=trigger.expiresRound)await actor.setFlag(NS,'trigger146',{...trigger,status:'expired'});
    const expiredKeys=[];
    for(const effect of Array.from(actor.effects??[])){
      const d=effect.flags?.[NS]?.spellDuration;
      if(d?.combatId===combat.id&&(end||Number(combat.round)>=Number(d.expiresRound))){await effect.delete();expiredKeys.push(d.key);}
    }
    if(expiredKeys.length)await actor.update({'system.conditions':(actor.system.conditions??[]).filter(k=>!expiredKeys.includes(k)||Array.from(actor.effects??[]).some(e=>!e.disabled&&e.statuses?.has?.('gahla-'+k)))});
    if(conditionLevel(actor,'stunned')&&!Array.from(actor.effects??[]).some(e=>e.flags?.[NS]?.spellDuration?.key==='stunned')&&actor.flags?.[NS]?.stunnedCombat===combat.id&&(end||Number(actor.flags?.[NS]?.stunnedRound)<Number(combat.round)))await actor.toggleCondition('stunned',false);
    const a=automation(actor),expired=(a.temporary??[]).filter(e=>e.combat===combat.id&&(end||Number(e.expiresRound??Number(e.round)+1)<=Number(combat.round)));
    if(expired.length){
      a.temporary=a.temporary.filter(e=>!expired.includes(e));await actor.setFlag(NS,'automation',a);
      for(const effect of expired)if(effect.after)await actor.toggleCondition(effect.after,true);
    }
  });
}

/** Stable Gahla activation, independent of sorted Foundry turn indexes. */
export async function beginTurn146(combat,actor){
  if(!authority()||!combat?.started||combat._gahlaUndo146||!actor)return;
  return serial('turn-cursor146:'+combat.id,async()=>{
    let cursor=combat.flags?.[NS]?.turnCursor146;
    if(cursor?.actor!==actor.uuid||cursor?.round!==combat.round||cursor?.closed){
      if(cursor&&!cursor.closed){
        const previous=await fromUuid(cursor.actor);
        // Periodic effects are resolved by the single shared round hook, not turns.
      }
      cursor={actor:actor.uuid,round:Number(combat.round),turn:Number(cursor?.turn||0)+1,closed:false};
      await combat.setFlag(NS,'turnCursor146',cursor);
    }
    // The round hook owns periodic effects; cursor tracks only activations.
  });
}

export async function endTurn146(combat,actor){
  if(!authority()||!combat?.started||combat._gahlaUndo146||!actor)return;
  return serial('turn-cursor146:'+combat.id,async()=>{
    const cursor=combat.flags?.[NS]?.turnCursor146;
    if(!cursor||cursor.closed||cursor.actor!==actor.uuid)return;
    // A turn finishing never triggers the global end-of-round DoT.
    await combat.setFlag(NS,'turnCursor146',{...cursor,closed:true});
  });
}

const pending146=new Map(),CHANNEL='system.gahla-resurrected';
export async function requestTurn146(combat,actor,phase){
  if(!combat?.started||!actor)return;
  if(authority())return phase==='start'?beginTurn146(combat,actor):endTurn146(combat,actor);
  if(phase==='end')requireOwner(actor);
  if(!game.socket||!Array.from(game.users??[]).some(u=>u.isGM&&u.active))throw Error('Rozliczenie efektów tury wymaga połączonego MG.');
  const requestId=foundry.utils.randomID();
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>{pending146.delete(requestId);reject(Error('MG nie potwierdził efektów tury. Ponów akcję po sprawdzeniu połączenia.'));},15000);
    pending146.set(requestId,{resolve,reject,timeout});
    game.socket.emit(CHANNEL,{type:'turn146',requestId,userId:game.user.id,combatId:combat.id,actorUuid:actor.uuid,phase});
  });
}
export function registerTurn146(){
  game.socket?.on(CHANNEL,async message=>{
    if(message?.type==='turn146-result'&&message.target===game.user.id){
      const gm=Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0];
      if(message.gm!==gm?.id)return;
      const p=pending146.get(message.requestId);if(!p)return;
      clearTimeout(p.timeout);pending146.delete(message.requestId);
      if(message.error)p.reject(Error(message.error));else p.resolve();return;
    }
    if(message?.type!=='turn146'||!authority())return;
    let error;
    try{
      const user=game.users.get(message.userId),combat=game.combats.get(message.combatId),actor=await fromUuid(message.actorUuid);
      if(!user?.active||!combat?.started||!actor||!combat.combatants.some(c=>c.actor?.uuid===actor.uuid)||!(user.isGM||(message.phase==='start'?combat.combatants.some(c=>c.actor?.testUserPermission(user,'OWNER')):actor.testUserPermission(user,'OWNER'))))throw Error('Brak uprawnień do rozliczenia tury.');
      if(message.phase==='start'){
        if(combat.combatant?.actor?.uuid!==actor.uuid)throw Error('To nie jest bieżąca tura tej postaci.');
        await beginTurn146(combat,actor);
      }else if(message.phase==='end')await endTurn146(combat,actor);
      else throw Error('Nieznana faza tury.');
    }catch(e){error=e.message;}
    game.socket.emit(CHANNEL,{type:'turn146-result',requestId:message.requestId,target:message.userId,gm:game.user.id,error});
  });
  Hooks.on('ready',async()=>{if(authority()&&game.combat?.started)await beginTurn146(game.combat,game.combat.combatant?.actor);});
}
