import {powerSourceProfile} from './canonical-rules.mjs';
const NS='gahla-resurrected';
export function sourcePatch127(item){
 if(item.type!=='powerSource'||item.flags?.[NS]?.source127)return null;
 const profile=powerSourceProfile(item);
 if(profile.errors.length)return null; // Keep ambiguous legacy sources for their existing review flow.
 return {'system.sourceTestBonus':profile.test,['flags.'+NS+'.source127']:true,['flags.'+NS+'.legacySourceTest127']:item.system.sourceTestBonus};
}
export async function migrateSource127(){
 const gm=Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0];if(gm?.id!==game.user.id)return;
 const item=async i=>{const patch=sourcePatch127(i);if(patch)await i.update(patch);};
 const actor=async a=>{for(const i of a.items??[])await item(i);};
 const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));for(const scene of game.scenes??[])for(const t of scene.tokens??[])if(t.actor&&!t.actorLink)actors.set(t.actor.uuid,t.actor);
 for(const a of actors.values())await actor(a);for(const i of game.items??[])await item(i);
 for(const p of game.packs??[]){if(!['Actor','Item'].includes(p.documentName)||!['world',NS].includes(p.metadata?.packageName))continue;const locked=p.locked;try{if(locked)await p.configure({locked:false});for(const d of await p.getDocuments())await(p.documentName==='Actor'?actor(d):item(d));}finally{if(locked)await p.configure({locked:true});}}
}
