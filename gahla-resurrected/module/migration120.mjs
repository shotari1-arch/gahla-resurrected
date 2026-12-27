import {ALL_TALENTS} from './content.mjs';
import {RANGED120} from './ranged120.mjs';
import {runWorldMigration} from './migration-helpers.mjs';
const NS='gahla-resurrected',updated=new Set(['Runotwórstwo','Rzemieślnik (wybrany fach)','Przeczucie Przyszłości','Pamięć Krwi','Nasycenie Źródła Mocy','Ostoja Wędrowca']);
export function itemPatch120(item){if(item.flags?.[NS]?.migration120)return null;const patch={['flags.'+NS+'.migration120']:true};if(updated.has(item.name)&&item.type==='talent'){const def=ALL_TALENTS.find(t=>t.name===item.name);if(def){patch['flags.'+NS+'.previousDescription120']=item.system.description;patch['system.description']=def.description;}}
 if(item.type==='weapon'){if(!['quick','packed'].includes(item.system.accessibility))patch['system.accessibility']='quick';const profile=Object.entries(RANGED120).find(([,p])=>p.name===item.name);if(profile){if(!item.system.profileId)patch['system.profileId']=profile[0];if(!(item._source?.system??item.system).maxRangeMeters)patch['system.maxRangeMeters']=profile[1].max;}}
 return patch;}
export function ledger120(ledger){const next=structuredClone(ledger);for(const e of next.entries??[])for(const change of e.undo?.items??[])for(const key of ['before','after'])if(change[key]){const patch=itemPatch120(change[key]);for(const [path,value]of Object.entries(patch??{})){const keys=path.split('.');let ref=change[key];for(const k of keys.slice(0,-1))ref=ref[k]??={};ref[keys.at(-1)]=value;}}return next;}
export async function migrate120(){
 const migrateItem=async item=>{const patch=itemPatch120(item);if(patch)await item.update(patch,{gahlaMigration120:true});};
 const migrateActor=async actor=>{for(const item of actor.items??[])await migrateItem(item);if(!actor.flags?.[NS]?.migration120)await actor.update({['flags.'+NS+'.migration120']:true,...(actor.flags?.[NS]?.development?{['flags.'+NS+'.development']:ledger120(actor.flags[NS].development)}:{}),['flags.'+NS+'.legacyPreparationPlan120']:actor.flags?.[NS]?.preparationPlan??null,['flags.'+NS+'.preparationPlan']:Array.from(actor.items??[]).filter(i=>i.system.prepared).map(i=>i.id)});};
 await runWorldMigration({actor:migrateActor,item:migrateItem});
}
export function register120(){Hooks.on('preUpdateItem',(item,changes,options={})=>{if(options.gahlaMigration120||game.user.isGM)return;for(const key of ['accessibility','maxRangeMeters','sourceExtraSlots'])if(Object.hasOwn(changes,'system.'+key)||Object.hasOwn(changes.system??{},key)){const value=changes['system.'+key]??changes.system?.[key];if(value!==item.system[key]&&!(key==='sourceExtraSlots'&&options.gahlaSourceProcess120)&&!(key==='accessibility'&&options.gahlaHands136&&value==='quick')){ui.notifications.warn('Administracyjną zmianę '+key+' wykonuje MG.');return false;}}});}
