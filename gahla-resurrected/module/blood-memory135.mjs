import {ALL_TALENTS} from './content.mjs';
const NS='gahla-resurrected';
export const bloodDefinition135=()=>ALL_TALENTS.find(t=>t.name==='Pamięć Krwi'&&t.category==='racial'); // ★5
export async function reconcileBloodMemory135(items,remove){
 const list=Array.from(items??[]).filter(i=>i.type==='talent'&&i.name==='Pamięć Krwi');if(!list.length)return;
 list.sort((a,b)=>Number(Boolean(b.system.learned))-Number(Boolean(a.system.learned))||Number(b.system.category==='racial')-Number(a.system.category==='racial')||String(a.id).localeCompare(String(b.id)));
 const keep=list[0],duplicates=list.slice(1),def=bloodDefinition135();
 const previous=keep.flags?.[NS]?.bloodMemory135;
 if(!previous||duplicates.length||keep.system.category!=='racial'||keep.system.requirements!=='Wampir'){
  const snapshots=duplicates.map(i=>i.toObject?i.toObject():{_id:i.id,name:i.name,type:i.type,system:structuredClone(i.system),flags:structuredClone(i.flags??{})});
  await keep.update({'system.category':'racial','system.requirements':'Wampir','system.description':def.description,'system.costXP':def.costBase,['flags.'+NS+'.bloodMemory135']:{...previous,previous:previous?.previous??{category:keep.system.category,requirements:keep.system.requirements,description:keep.system.description},duplicates:[...(previous?.duplicates??[]),...snapshots.filter(s=>!(previous?.duplicates??[]).some(x=>x._id===s._id))]}});
 }
 if(duplicates.length)await remove(duplicates);
}
export async function migrateBloodMemory135(){
 const gm=Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0];if(gm?.id!==game.user.id)return;
 const actor=async a=>reconcileBloodMemory135(a.items,async ds=>a.deleteEmbeddedDocuments('Item',ds.map(d=>d.id)));
 const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));for(const s of game.scenes??[])for(const t of s.tokens??[])if(t.actor&&!t.actorLink)actors.set(t.actor.uuid,t.actor);
 for(const a of actors.values())await actor(a);
 await reconcileBloodMemory135(game.items,async ds=>{for(const d of ds)await d.delete();});
 for(const p of game.packs??[]){if(!['Actor','Item'].includes(p.documentName)||!['world',NS].includes(p.metadata?.packageName))continue;const locked=p.locked;try{if(locked)await p.configure({locked:false});const docs=await p.getDocuments();if(p.documentName==='Actor'){for(const a of docs)await actor(a);}else await reconcileBloodMemory135(docs,async ds=>{for(const d of ds)await d.delete();});}finally{if(locked)await p.configure({locked:true});}}
}
