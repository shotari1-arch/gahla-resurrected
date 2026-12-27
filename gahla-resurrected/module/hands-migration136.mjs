import {ALL_TALENTS} from './content.mjs';
import {rankData} from './talent-ranks.mjs';
import {runWorldMigration} from './migration-helpers.mjs';
const NS='gahla-resurrected';
export function handsPatch136(i){
 if(i.type!=='talent'||i.name!=='Cztery Ręce'||i.flags?.[NS]?.hands136)return null;
 const def=ALL_TALENTS.find(t=>t.name===i.name),rank=Number(i.system.rank)>=2||Number(i.system.level)>=3?2:1;
 return {...Object.fromEntries(Object.entries(rankData(def,rank)).map(([k,v])=>['system.'+k,v])),'system.description':def.description,'system.category':'racial','system.requirements':'Erusanin',['flags.'+NS+'.hands136']:{previousSystem:JSON.parse(JSON.stringify(i.system)),freeHands133:i.flags?.[NS]?.freeHands133??null,modifiers:i.flags?.[NS]?.modifiers??[]},['flags.'+NS+'.freeHands133']:null,['flags.'+NS+'.modifiers']:(i.flags?.[NS]?.modifiers??[]).filter(m=>m.target!=='defense')};
}
export async function migrateHands136(){
 await runWorldMigration({
  item:async i=>{const p=handsPatch136(i);if(p)await i.update(p,{gahlaMigration136:true});}
 });
}
