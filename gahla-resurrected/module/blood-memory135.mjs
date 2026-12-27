import {ALL_TALENTS} from './content.mjs';
import {runWorldMigration} from './migration-helpers.mjs';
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
 await runWorldMigration({
  actor:a=>reconcileBloodMemory135(a.items,async ds=>a.deleteEmbeddedDocuments('Item',ds.map(d=>d.id))),
  items:docs=>reconcileBloodMemory135(docs,async ds=>{for(const d of ds)await d.delete();})
 });
}
