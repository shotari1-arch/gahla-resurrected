import {serial,requireOwner} from './automation-runtime.mjs';
import {ALL_TALENTS} from './content.mjs';
const NS='gahla-resurrected';
export async function auraExhaustion126(actor,state,result,castId){
 if(!result?.success||state.spellClass!=='Półmag'||!state.risks?.r_aura)return null;
 requireOwner(actor);
 return serial('barrier123:'+actor.uuid,async()=>{
  if(castId&&actor.flags?.[NS]?.auraExhaustion126?.[castId])return {alreadyApplied:true};
  const before=Math.max(0,Number(actor.system.combat.aura.value)||0),spent=Math.min(2,before),missing=2-spent,after=before-spent;
  const wounds=Number(actor.system.combat.wounds.value||0)+missing;
  await actor.update({'system.combat.aura.value':after,'system.combat.wounds.value':wounds,...(missing&&wounds>=Number(actor.system.stats.zyw||actor.system.combat.wounds.max)?{'system.combat.deadly':true}:{}),...(castId?{['flags.'+NS+'.auraExhaustion126.'+castId]:true}:{})});
  if(after===0)await actor.toggleCondition('stunned',true);
  await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:'<div class="gahla-chat"><h3>Wyczerpanie Aury</h3><p>Aura: '+before+', zostaje '+after+'. Bezpośrednie Rany: '+missing+' (omijają Barierę, Pancerz i Progi).'+(after===0?' Oszołomienie.':'')+'</p></div>'});
  return {spent,missing,after,stunned:after===0};
 });
}
export async function migrate126(){
 const gm=Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0];if(gm?.id!==game.user.id)return;
 const item=async i=>{if(i.type!=='talent'||i.name!=='Specjalny Manewr'||i.flags?.[NS]?.migration126)return;await i.update({'system.description':ALL_TALENTS.find(t=>t.name===i.name).description,['flags.'+NS+'.migration126']:true,['flags.'+NS+'.legacyDescription126']:i.system.description});};
 const actor=async a=>{for(const i of a.items??[])await item(i);};
 const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));for(const scene of game.scenes??[])for(const t of scene.tokens??[])if(t.actor&&!t.actorLink)actors.set(t.actor.uuid,t.actor);
 for(const a of actors.values())await actor(a);for(const i of game.items??[])await item(i);
 for(const p of game.packs??[]){if(!['Actor','Item'].includes(p.documentName)||!['world',NS].includes(p.metadata?.packageName))continue;const locked=p.locked;try{if(locked)await p.configure({locked:false});for(const d of await p.getDocuments())await(p.documentName==='Actor'?actor(d):item(d));}finally{if(locked)await p.configure({locked:true});}}
}
