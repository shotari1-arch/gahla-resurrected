import {calculateActorAbility} from './ability-automation.mjs';
import {powerSourceProfile} from './canonical-rules.mjs';
export function spellSourcePreview129(spell,actor){
 if(!spell)return '';
 const esc=v=>foundry.utils.escapeHTML(String(v??''));
 let source=actor.powerSource,profile;
 try{
  const state=JSON.parse(spell.system?.builderState||'null');
  if(state?.mode==='spell'){
   const live=calculateActorAbility(state,actor,{customRiskApproval:spell.flags?.['gahla-resurrected']?.customRiskApproval122});
   source=Array.from(actor.items??[]).find(i=>i.id===live.sourceId);
   profile={test:live.sourceBonus,dice:live.sourceDice,bonus:live.sourcePoints,critical:live.sourceCriticalPoints};
   const sources=Array.from(actor.items??[]).filter(i=>i.type==='powerSource'&&i.system.equipped);
   if((state.sourceId&&!source)||(!state.sourceId&&sources.length>1))return '<div class="gahla-choice-card"><b>Źródło Mocy</b><p>Wybierz dostępne Źródło Mocy w kreatorze tego zaklęcia przed rzutem.</p></div>';
  }
  profile??=powerSourceProfile(source,spell.system?.element);
 }catch{return '<div class="gahla-choice-card"><b>Źródło Mocy</b><p>Nie można odczytać konstrukcji zaklęcia — sprawdź ją w kreatorze.</p></div>';}
 if(!source)return '<div class="gahla-choice-card"><b>Źródło Mocy: brak</b><p>Premia Źródła do testu: +0.</p></div>';
 const sign=v=>Number(v)>=0?'+'+Number(v):String(Number(v));
 return `<div class="gahla-choice-card" data-source-preview><div class="gahla-choice-head"><b>Źródło Mocy: ${esc(String(source.name).replace(/^Źródło Mocy\s*[—:-]\s*/,''))}</b><span>${esc(sign(profile.test))} do testu</span></div><div class="gahla-choice-meta">${profile.dice?`<span>Obrażenia: +${esc(profile.dice)}k10 pasującego żywiołu</span>`:''}${profile.bonus?`<span>Bonus: +${esc(profile.bonus)} pkt</span>`:''}${profile.critical?`<span>Krytyk: +${esc(profile.critical)} pkt</span>`:''}</div><p>Premia Źródła jest doliczana automatycznie. Pole modyfikatora poniżej służy do dodatkowych premii i kar.</p></div>`;
}
