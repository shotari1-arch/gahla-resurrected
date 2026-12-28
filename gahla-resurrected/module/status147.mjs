import {NS,conditionLevel} from './effects-engine.mjs';
import {CONDITIONS} from './content.mjs';
import {armedTrigger146} from './trigger146.mjs';
import {combatOf} from './starcie.mjs';
export function statusView147(actor){
  const combat=combatOf(actor),rows=[];
  const duration=d=>d?.expiresRound!=null&&d.combatId===combat?.id?Math.max(0,d.expiresRound-Number(combat.round))+' rund':d?.remainingRounds?d.remainingRounds+' rund (ręcznie)':d?.combatId?'do końca walki':'ręczny';
  for(const [key,def]of Object.entries(CONDITIONS)){
    const activeLevel=conditionLevel(actor,key);
    const recorded=(actor.system.conditions??[]).includes(key)||actor.statuses?.has?.('gahla-'+key);
    if(!activeLevel&&!recorded)continue;
    const level=activeLevel||Number(actor.flags?.[NS]?.conditionLevels?.[key])||1;
    const effect=Array.from(actor.effects??[]).find(e=>!e.disabled&&e.statuses?.has?.('gahla-'+key));
    const d=effect?.flags?.[NS]?.spellDuration;
    rows.push({name:def.label,source:effect?.name??'Stan postaci',level,time:duration(d),timing:!activeLevel?'kary czasowo ignorowane':key==='bleeding'?'koniec rundy':key==='burning'?'początek rundy':'efekt ciągły'});
  }
  for(const t of actor.flags?.[NS]?.automation?.temporary??[])rows.push({name:t.name,source:'Talent',time:duration({combatId:t.combat,expiresRound:t.expiresRound}),timing:'efekt ciągły'});
  if(actor.system.combat.barrier?.value>0)rows.push({name:'Bariera',source:'Czar / efekt',level:actor.system.combat.barrier.value,time:duration(actor.flags?.[NS]?.barrier123),timing:'pochłanianie Ran z obrażeń'});
  const pending=actor.flags?.[NS]?.pendingSpell;
  const casting=pending?{name:pending.name||actor.items?.get?.(pending.itemId)?.name||'Zaklęcie / cud',total:Number(pending.total)||0,remaining:Math.max(0,Number(actor.system.combat.longDebt)||0)}:null;
  if(casting)casting.spent=Math.max(0,casting.total-casting.remaining);
  const trigger=armedTrigger146(actor);
  return {rows,casting,trigger:trigger?{name:trigger.name,condition:trigger.condition,source:trigger.source?.name||'Bez Źródła Mocy',owner:actor.name,time:duration(trigger)}:null,manual:!combat?.started||!combat.combatants?.some(c=>c.actor?.uuid===actor.uuid)};
}
