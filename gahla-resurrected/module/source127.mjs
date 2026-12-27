import {powerSourceProfile} from './canonical-rules.mjs';
import {runWorldMigration} from './migration-helpers.mjs';
const NS='gahla-resurrected';
export function sourcePatch127(item){
 if(item.type!=='powerSource'||item.flags?.[NS]?.source127)return null;
 const profile=powerSourceProfile(item);
 if(profile.errors.length)return null; // Keep ambiguous legacy sources for their existing review flow.
 return {'system.sourceTestBonus':profile.test,['flags.'+NS+'.source127']:true,['flags.'+NS+'.legacySourceTest127']:item.system.sourceTestBonus};
}
export async function migrateSource127(){
 await runWorldMigration({
  item:async i=>{const patch=sourcePatch127(i);if(patch)await i.update(patch);}
 });
}
