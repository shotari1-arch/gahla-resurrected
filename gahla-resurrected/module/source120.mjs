import {DialogV2} from "./okna.mjs";
import {NS} from './effects-engine.mjs';
import {requireOwner,serial} from './automation-runtime.mjs';
import {talentRank} from './canon-names.mjs';
import {rollD100,evaluateTest} from './rules.mjs';
import {secondaryArchetypeBridge} from './talent-eligibility.mjs';
export const sourceQualitySlot120=result=>Boolean(result?.success&&(result.bonus||result.criticalSuccess))?1:0;
export function sourceCreationTarget120(actor){
  const s=actor.system.stats,sec=secondaryArchetypeBridge(actor);
  const hasCleric=actor.system.archetype==='kaplan'||sec.archetype==='kaplan';
  const hasMage=actor.system.archetype==='polmag'||sec.archetype==='polmag';
  const mainStat=hasCleric&&hasMage?Math.max(Number(s.um||0),Number(s.wia||0)):Number(hasCleric?s.wia:s.um);
  return Math.ceil((mainStat+Number(s.er||0))/2)+5*talentRank(actor,'Nasycenie Źródła Mocy');
}
export async function recordSourceProcess120(item,result,processId){requireOwner(item.parent??item);if(!processId)throw Error('Brak identyfikatora procesu.');return serial('source:'+item.uuid,async()=>{const history=structuredClone(item.flags?.[NS]?.sourceProcesses120??[]);if(history.some(p=>p.id===processId))return false;const extra=sourceQualitySlot120(result);history.push({id:processId,roll:result.effectiveRoll??result.roll,target:result.target,success:!!result.success,bonus:!!result.bonus,critical:!!result.criticalSuccess,extra});await item.update({'system.sourceExtraSlots':Math.max(0,Number(item.system.sourceExtraSlots||0))+extra,['flags.'+NS+'.sourceProcesses120']:history},{gahlaSourceProcess120:true});return extra;});}
export async function processSource120(item){const actor=item.parent;requireOwner(actor);if(!talentRank(actor,'Nasycenie Źródła Mocy'))throw Error('Brak Nasycenia Źródła Mocy.');return serial('source-process:'+actor.uuid,async()=>{if(actor.flags?.[NS]?.sourceProcess120)throw Error('Próba Nasycenia została już wykorzystana przed odpoczynkiem.');const confirm=await DialogV2.confirm({window:{resizable:true,title:'Tworzenie / ulepszanie Źródła'},content:'<p>Test '+sourceCreationTarget120(actor)+'. Sukces z Bonusem lub Krytyk: maksymalnie jedna permanentna dodatkowa opcja ponad Tier. Materiały i warunki procesu potwierdza gracz/MG. Wykorzystuje próbę przed odpoczynkiem.</p>'});if(!confirm)return null;const id=foundry.utils.randomID(),roll=rollD100(),target=sourceCreationTarget120(actor),result={...evaluateTest(roll.final,target),...roll,target};await actor.setFlag(NS,'sourceProcess120',{id,item:item.uuid});await recordSourceProcess120(item,result,id);await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:'<p>Nasycenie Źródła: '+roll.final+' / '+target+'. Dodatkowe permanentne opcje: '+sourceQualitySlot120(result)+'. Bazowy bonus rzucania pozostaje +5.</p>'});return result;});}
