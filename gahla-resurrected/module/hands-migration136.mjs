import {ALL_TALENTS} from './content.mjs';
import {rankData} from './talent-ranks.mjs';
const NS='gahla-resurrected';
export function handsPatch136(i){
 if(i.type!=='talent'||i.name!=='Cztery Ręce'||i.flags?.[NS]?.hands136)return null;
 const def=ALL_TALENTS.find(t=>t.name===i.name),rank=Number(i.system.rank)>=2||Number(i.system.level)>=3?2:1;
 return {...Object.fromEntries(Object.entries(rankData(def,rank)).map(([k,v])=>['system.'+k,v])),'system.description':def.description,'system.category':'racial','system.requirements':'Erusanin',['flags.'+NS+'.hands136']:{previousSystem:JSON.parse(JSON.stringify(i.system)),freeHands133:i.flags?.[NS]?.freeHands133??null,modifiers:i.flags?.[NS]?.modifiers??[]},['flags.'+NS+'.freeHands133']:null,['flags.'+NS+'.modifiers']:(i.flags?.[NS]?.modifiers??[]).filter(m=>m.target!=='defense')};
}
export async function migrateHands136(){
 const gm=Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0];if(gm?.id!==game.user.id)return;
 const item=async i=>{const p=handsPatch136(i);if(p)await i.update(p,{gahlaMigration136:true});};
 const actor=async a=>{for(const i of a.items??[])await item(i);};
 const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));for(const s of game.scenes??[])for(const t of s.tokens??[])if(t.actor&&!t.actorLink)actors.set(t.actor.uuid,t.actor);
 for(const a of actors.values())await actor(a);for(const i of game.items??[])await item(i);
 for(const p of game.packs??[]){if(!['Actor','Item'].includes(p.documentName)||!['world',NS].includes(p.metadata?.packageName))continue;const locked=p.locked;try{if(locked)await p.configure({locked:false});for(const d of await p.getDocuments())await(p.documentName==='Actor'?actor(d):item(d));}finally{if(locked)await p.configure({locked:true});}}
}
