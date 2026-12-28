import {serial,requireOwner} from './automation-runtime.mjs';
import {combatOf} from './starcie.mjs';
const NS='gahla-resurrected';
export function absorbBarrier123(incoming,current){const wounds=Math.max(0,Math.floor(Number(incoming)||0)),barrier=Math.max(0,Math.floor(Number(current)||0)),absorbed=Math.min(wounds,barrier);return {absorbed,barrier:barrier-absorbed,wounds:wounds-absorbed};}
export function barrierReplacement123(current,incoming){return Number(incoming)>=Number(current);}
export async function grantBarrier123(actor,value,rounds,{source='',manualDuration=false}={}){
 requireOwner(actor);
 value=Number(value);rounds=Number(rounds);if(!Number.isInteger(value)||value<1||!manualDuration&&(!Number.isInteger(rounds)||rounds<1))throw Error('Bariera wymaga dodatniej wartości i wykupionej Długości.');
 return serial('barrier123:'+actor.uuid,async()=>{
  await expireBarrier123(actor,combatOf(actor));
  const current=Number(actor.system.combat.barrier?.value||0);if(!barrierReplacement123(current,value))return {replaced:false,value:current};
  const combat=combatOf(actor)?.started?combatOf(actor):null;
  const duration=manualDuration?{source,rounds:null,manualOutsideCombat:true,manualDuration:true,combatId:null,expiresRound:null,expiresTime:null}:{source,rounds,combatId:combat?.id??null,expiresRound:combat?Number(combat.round)+rounds:null,manualOutsideCombat:!combat,remainingRounds:rounds,expiresTime:null};
  await actor.update({'system.combat.barrier':{value,max:value},['flags.'+NS+'.barrier123']:duration});
  if(!combat&&!duration.expiresTime)ui.notifications.warn('Bariera: poza walką odmierz Długość ręcznie w rundach.');
  return {replaced:true,value,duration};
 });
}
export async function expireBarrier123(actor,combat,{end=false}={}){
 const d=actor.flags?.[NS]?.barrier123;if(!d)return;
 const roundEnd=d.combatId&&combat?.id===d.combatId&&(end||Number(combat.round)>=d.expiresRound);
 const timeEnd=!d.combatId&&d.expiresTime!=null&&Number(game.time?.worldTime||0)>=d.expiresTime;
 if(roundEnd||timeEnd)await actor.update({'system.combat.barrier.value':0,['flags.'+NS+'.barrier123']:null});
}
export async function handleBarrier123(button){
 if(button.dataset.action!=='gahla-spell-barrier')return false;
 const id=button.closest('[data-message-id]')?.dataset.messageId,message=game.messages.get(id),cast=message?.flags?.[NS]?.spellCast;
 if(!cast||!cast.success||!(Number(cast.state?.barrier)>0))throw Error('Brak udanego czaru Bariery.');
 const target=await fromUuid(cast.barrierTarget??cast.target);requireOwner(target);
 return serial('barrier-card:'+target.uuid,async()=>{
  if(target.flags?.[NS]?.barrierCards123?.[id])throw Error('Bariera z tej karty została rozstrzygnięta.');
  const result=await grantBarrier123(target,Number(cast.state.barrier),Number(cast.state.duration),{source:id});
  await target.update({['flags.'+NS+'.barrierCards123.'+id]:true});
  ui.notifications.info(result.replaced?'Bariera: '+result.value:'Słabsza Bariera: wartość i czas bez zmian.');return true;
 });
}
/** Bariera wpisana ręcznie od zera nie dziedziczy czasu po dawnym czarze, więc nie zniknie razem z nim. */
export function manualBarrier123(actor,changes){
 const next=foundry.utils.getProperty(changes,'system.combat.barrier.value'),flag='flags.'+NS+'.barrier123';
 if(Number(next)>0&&!(Number(actor.system.combat.barrier?.value)>0)&&actor.flags?.[NS]?.barrier123&&!foundry.utils.hasProperty(changes,flag))foundry.utils.setProperty(changes,flag,null);
}
export function registerBarrier123(){Hooks.on('preUpdateActor',manualBarrier123);Hooks.on('updateWorldTime',async()=>{const gm=Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0];if(gm?.id!==game.user.id)return;const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));for(const scene of game.scenes??[])for(const token of scene.tokens??[])if(token.actor&&!token.actorLink)actors.set(token.actor.uuid,token.actor);for(const a of actors.values())if(a.flags?.[NS]?.barrier123)await expireBarrier123(a,combatOf(a));});}
