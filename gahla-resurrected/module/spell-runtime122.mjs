import {DialogV2} from "./okna.mjs";
import {calculateActorAbility} from './ability-automation.mjs';
import {customRiskSignature122} from './spell-costs122.mjs';
const NS='gahla-resurrected';
export function readSpellState122(item){try{const s=JSON.parse(item.system?.builderState||'null');return s&&s.mode==='spell'?s:null;}catch{return null;}}
export function spellPatch122(item,{migration=false}={}){
 const state=readSpellState122(item);if(!state)return {['flags.'+NS+'.costReview122']:['Brak czytelnej konstrukcji: odtwórz w Kreatorze.'],['flags.'+NS+'.migration122']:true};
 if(String(state.state)==='5')state.state='slowed';else if(state.state!=null)state.state=String(state.state);
 const calc=calculateActorAbility(state,item.parent,{customRiskApproval:item.flags?.[NS]?.customRiskApproval122});
 return {'system.barrier':Number(state.barrier||0),'system.focusReduction':calc.focusReduction,'system.complexityCost':calc.complexityCost,'system.riskReduction':calc.riskReduction,'system.constructionCost':calc.constructionCost,'system.constructionBudget':calc.constructionBudget,'system.finalCastingCost':calc.finalCastingCost,'system.spellCost':calc.finalCost,'system.aspectCost':calc.finalCost,'system.delay':calc.op,'system.minDelay':calc.minOp,'system.maxCost':calc.maxCost,'system.builderState':JSON.stringify({...state,calculated:calc}),['flags.'+NS+'.costReview122']:calc.errors,['flags.'+NS+'.migration122']:true,...(migration?{['flags.'+NS+'.legacyCost122']:{spellCost:item.system.spellCost,delay:item.system.delay,builderState:item.system.builderState}}:{})};
}
export async function approveRisk122(item){
 if(!game.user.isGM)throw Error('Akceptację własnego Ryzyka nadaje tylko MG.');
 const state=readSpellState122(item);if(!state||!Number(state.risks?.r_custom_cost))throw Error('Brak własnego Ryzyka.');
 if(!String(state.risks.r_custom_desc??'').trim())throw Error('Najpierw zapisz opis własnego Ryzyka w kreatorze.');
 const yes=await DialogV2.confirm({window:{resizable:true,title:'Własne Ryzyko'},yes:{label:'Zatwierdź Ryzyko'},no:{label:'Nie zatwierdzaj'},content:'<p>'+foundry.utils.escapeHTML(state.risks.r_custom_desc)+'</p><p>Obniża koszt czaru o '+Number(state.risks.r_custom_cost)+'.</p>'});
 if(yes)await item.update({['flags.'+NS+'.customRiskApproval122']:customRiskSignature122(state)});
}
export function registerSpell122(){
 Hooks.on('preUpdateItem',(item,changes)=>{
  if(item.type!=='spell')return;
  const approval=changes['flags.'+NS+'.customRiskApproval122']??changes.flags?.[NS]?.customRiskApproval122;
  if(approval!==undefined&&!game.user.isGM){ui.notifications.warn('Własne Ryzyko zatwierdza MG.');return false;}
  // The signature is matched against current amount + description at cast time.
 });
 Hooks.on('preCreateItem',(item,data)=>{
  if(item.type!=='spell')return;
  if(!game.user.isGM)item.updateSource?.({['flags.'+NS+'.customRiskApproval122']:null});
  const state=readSpellState122({system:data.system??item.system});if(!state)return; // Legacy/imported manual items cannot claim a checked construction.
  const c=calculateActorAbility(state,item.parent);if(!c.valid){ui.notifications.warn(c.errors.join('; '));return false;}
 });
}
export async function migrateSpells122(){
 if(!game.user.isGM||Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0]?.id!==game.user.id)return;
 const item=async i=>{if(i.type==='spell'&&!i.flags?.[NS]?.migration122)await i.update(spellPatch122(i,{migration:true}));};
 const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));for(const scene of game.scenes??[])for(const t of scene.tokens??[])if(t.actor&&!t.actorLink)actors.set(t.actor.uuid,t.actor);
 for(const a of actors.values())for(const i of a.items??[])await item(i);for(const i of game.items??[])await item(i);
 for(const pack of game.packs??[]){if(!['Actor','Item'].includes(pack.documentName)||!['world','gahla-resurrected'].includes(pack.metadata?.packageName))continue;const locked=pack.locked;try{if(locked)await pack.configure({locked:false});for(const d of await pack.getDocuments())if(pack.documentName==='Actor'){for(const i of d.items??[])await item(i);}else await item(d);}finally{if(locked)await pack.configure({locked:true});}}
}
