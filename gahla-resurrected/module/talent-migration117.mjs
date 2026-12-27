import {ALL_TALENTS} from './content.mjs';
import {runWorldMigration} from './migration-helpers.mjs';
const NS='gahla-resurrected';
const names=new Set(['Mocna Skóra','Naturalna Obrona','Bestialska Hybryda','Święty Płomień']);
export function talent117Patch(item){
 if(item.type!=='talent'||item.flags?.[NS]?.talent117)return null;
 const def=names.has(item.name)?ALL_TALENTS.find(t=>t.name===item.name):null;
 const race=['Jestestwo Taurosa','Jestestwo Krasnoluda','Jestestwo Erusanina'].includes(item.name);
 if(!def&&!race)return null;
 const old=String(item.system?.description??''),description=def?.description??old.replace('Mocna Skóra za darmo.','Mocna Skóra za darmo: +Tier do Fizycznego Progu I i II, bez zmiany Pancerza i testów Odporności.');
 return {['flags.'+NS+'.talent117']:true,['flags.'+NS+'.talent117Previous']:{description:old,maxLevel:item.system?.maxLevel??4},'system.description':description,...(def?{'system.maxLevel':def.maxLevel}:{})};
}
function patchObject(object,patch){for(const [path,value]of Object.entries(patch)){const keys=path.split('.');let ref=object;for(const k of keys.slice(0,-1))ref=ref[k]??={};ref[keys.at(-1)]=structuredClone(value);}return object;}
export function talent117Ledger(ledger){
 const next=structuredClone(ledger);
 for(const entry of next.entries??[])for(const change of entry.undo?.items??[])for(const key of ['before','after'])if(change[key]){const p=talent117Patch(change[key]);if(p)patchObject(change[key],p);}
 return next;
}
export async function migrateTalents117(){
 const migrateItem=async item=>{const p=talent117Patch(item);if(p)await item.update(p,{gahlaCanonicalMigration:true});};
 const migrateActor=async actor=>{
  for(const item of actor.items??[])await migrateItem(item);
  if(actor.flags?.[NS]?.development&&!actor.flags?.[NS]?.ledger117)await actor.update({['flags.'+NS+'.development']:talent117Ledger(actor.flags[NS].development),['flags.'+NS+'.ledger117']:true});
 };
 // World/system-owned Gahla packs, preserving their original lock setting even on failure.
 await runWorldMigration({
  actor:migrateActor,
  item:migrateItem,
  shouldMigratePack:(docs,pack)=>docs.some(d=>pack.documentName==='Item'?talent117Patch(d):Array.from(d.items??[]).some(talent117Patch))
 });
}
export function registerTalents117(){Hooks.on('preCreateItem',item=>{const p=talent117Patch(item);if(p)item.updateSource(p);});}
