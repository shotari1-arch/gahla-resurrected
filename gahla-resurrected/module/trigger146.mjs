import {requireOwner,serial} from './automation-runtime.mjs';
import {NS} from './effects-engine.mjs';
import {spellConditions,spellConditionDefinition} from './spell-quality.mjs';
import {combatOf} from './starcie.mjs';
const esc=s=>foundry.utils.escapeHTML(String(s??''));
export const isTrigger146=state=>Number(state?.extraAspects?.trigger||0)>0;
export function armedTrigger146(actor){const t=actor.flags?.[NS]?.trigger146;return t&&['armed','firing'].includes(t.status)?t:null;}
export async function armTrigger146(actor,snapshot){
  requireOwner(actor);
  return serial('trigger146:'+actor.uuid,async()=>{
    if(armedTrigger146(actor))throw Error('Masz już uzbrojony Trigger. Najpierw uruchom go lub anuluj.');
    if(!snapshot.cast?.success||!isTrigger146(snapshot.cast.state))throw Error('Trigger wymaga udanego rzucenia odpowiedniej konstrukcji.');
    const rounds=Number(snapshot.cast.state.duration||0),combat=combatOf(actor)?.started?combatOf(actor):null;
    const trigger={...structuredClone(snapshot),id:foundry.utils.randomID(),status:'armed',actor:actor.uuid,createdAt:Date.now(),combatId:combat?.id??null,round:combat?.round??null,turn:combat?.turn??null,expiresRound:combat&&rounds?Number(combat.round)+rounds:null,remainingRounds:rounds||null,manualOutsideCombat:!combat};
    await actor.setFlag(NS,'trigger146',trigger);return trigger;
  });
}
export async function cancelTrigger146(actor){requireOwner(actor);return serial('trigger146:'+actor.uuid,async()=>{const t=armedTrigger146(actor);if(t)await actor.setFlag(NS,'trigger146',{...t,status:'cancelled'});});}
export async function fireTrigger146(actor){
  requireOwner(actor);
  return serial('trigger146:'+actor.uuid,async()=>{
    const t=armedTrigger146(actor);if(!t)throw Error('Brak uzbrojonego Triggera.');
    const old=Array.from(game.messages?.values?.()??game.messages??[]).find(m=>m.flags?.[NS]?.trigger146===t.id);
    if(old){await actor.setFlag(NS,'trigger146',{...t,status:'consumed'});return old;}
    const target=t.cast.state.selfTarget?actor:t.cast.target?await fromUuid(t.cast.target):actor.getTokenTargetActor?.();
    if(t.cast.target&&!target)throw Error('Zapisany cel już nie istnieje. Anuluj Trigger lub przywróć cel.');
    const cast=structuredClone(t.cast);cast.target=target?.uuid;cast.triggerSnapshot146=true;cast.name=t.name;
    const recipient=cast.state.selfTarget?actor:target;
    cast.healingTarget=recipient?.uuid;cast.barrierTarget=recipient?.uuid;
    const conditions=spellConditions(cast.state);
    const buttons=[];
    if(target&&cast.system.damage)buttons.push(`<button type="button" data-action="gahla-spell-damage" data-attacker="${esc(actor.uuid)}" data-target="${esc(target.uuid)}" data-spell="${esc(t.itemUuid)}" data-bonus="${!!t.result.bonus}" data-critical="${!!t.result.criticalSuccess}" data-roll="${Number(t.result.roll||100)}" data-statchar="${Number(t.statDamage||0)}">Rzuć obrażenia na cel</button>`);
    if(target)for(const key of [...conditions.keys,...conditions.choices])buttons.push(`<button type="button" data-action="gahla-spell-condition" data-target="${esc(target.uuid)}" data-condition="${esc(key)}">${esc(spellConditionDefinition(key).label)} ${cast.effectRules?.[key]==='auto'?'— bez testu':'— test odporności'}</button>`);
    if(recipient&&cast.state.barrier>0)buttons.push('<button type="button" data-action="gahla-spell-barrier">Nałóż Barierę</button>');
    if(recipient&&t.directHealing&&cast.healing?.base>0)buttons.push('<button type="button" data-action="gahla-spell-heal">Lecz Rany</button>');
    if(!target&&!cast.state.selfTarget)throw Error('Zaznacz cel do uruchomienia Triggera.');
    await actor.setFlag(NS,'trigger146',{...t,status:'firing'});
    const message=await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:`<div class="gahla-chat"><h3>Trigger: ${esc(t.name)}</h3><p>${esc(t.condition)}</p><p>Uruchomiono zapisany efekt. Bez ponownego testu i opłacania akcji.</p>${buttons.join('')}</div>`,flags:{[NS]:{trigger146:t.id,spellCast:cast}}});
    await actor.setFlag(NS,'trigger146',{...t,status:'consumed',messageId:message?.id});return message;
  });
}
export async function handleTrigger146(button){
  if(!['gahla-trigger-fire','gahla-trigger-cancel'].includes(button.dataset.action))return false;
  const actor=await fromUuid(button.dataset.actor);requireOwner(actor);
  if(button.dataset.action==='gahla-trigger-fire')await fireTrigger146(actor);else await cancelTrigger146(actor);
  return true;
}
export function triggerControls146(actor){
  const t=armedTrigger146(actor);if(!t)return '';
  return `<section class="gahla-panel"><h3>Uzbrojony Trigger: ${esc(t.name)}</h3><p>${esc(t.condition)}</p><p>Źródło: ${esc(t.source?.name||'—')}. ${t.expiresRound!=null?'Do rundy '+t.expiresRound:t.remainingRounds?'Pozostało '+t.remainingRounds+' rund (ręcznie)':'Do uruchomienia lub anulowania'}.</p><button type="button" data-action="gahla-trigger-fire" data-actor="${esc(actor.uuid)}">Uruchom Trigger</button><button type="button" data-action="gahla-trigger-cancel" data-actor="${esc(actor.uuid)}">Anuluj Trigger</button></section>`;
}
