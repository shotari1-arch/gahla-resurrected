/** Talenty, których działanie zależy od przebiegu walki: tańsza akcja, Powidoki, Energia Krwi, Szał, Strateg. */
import {NS,itemsOf,levelOf} from './effects-engine.mjs';
import {talentUsable119} from './talent-eligibility.mjs';
import {elementKey} from './canonical-rules.mjs';
import {woundHP} from './rany-hp.mjs';
import {combatOf} from './starcie.mjs';

const combatId=actor=>{const combat=combatOf(actor);return combat?.started?combat.id:'';};
const say=(actor,text)=>ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:'<p>'+foundry.utils.escapeHTML(text)+'</p>'});
/** Skutek talentu (1–4) albo 0, gdy postać go nie ma lub nie może używać. */
export function talentTier(actor,name){
  const item=itemsOf(actor).find(i=>i.type==='talent'&&i.system?.learned&&i.name===name);
  return item&&talentUsable119(actor,item)?Math.max(1,Math.min(4,levelOf(item))):0;
}

/* Błyskawiczne Otwarcie: w pierwszej rundzie jedna akcja −3 segmenty, minimum 2. */
export const quickOpening=actor=>Boolean(combatId(actor))&&Number(combatOf(actor).round)===1&&actor?.flags?.[NS]?.automation?.quickOpening?.combatId===combatId(actor);
export const openingDelay=(actor,delay)=>quickOpening(actor)?Math.max(Math.min(delay,2),delay-3):delay;
export async function consumeOpening(actor){if(quickOpening(actor))await actor.setFlag(NS,'automation',{...structuredClone(actor.flags[NS].automation),quickOpening:null});}

/* Magiczne Powidoki: kości z poprzedniego udanego czaru tego samego żywiołu w tej walce. */
export const spellElement=(state,system)=>elementKey(state?.mode==='spell'?(Number(state.element)>0?state.elName:''):system?.element);
export function echoDice(actor,element,castId){
  const tier=talentTier(actor,'Magiczne Powidoki'),echo=actor?.flags?.[NS]?.spellEcho;
  if(!tier||!element||!combatId(actor)||echo?.combatId!==combatId(actor))return 0;
  return (echo.castId===castId?echo.previous:echo.element)===element?1+tier:0;
}
export async function rememberSpell(actor,element,castId){
  if(!combatId(actor)||!talentTier(actor,'Magiczne Powidoki'))return;
  const echo=actor.flags?.[NS]?.spellEcho,current=echo?.combatId===combatId(actor)?echo:null;
  // Przerzut tego samego czaru nie jest własnym powidokiem.
  await actor.setFlag(NS,'spellEcho',{combatId:combatId(actor),castId,element,previous:current?.castId===castId?current.previous:current?.element??''});
}

/* Energia Krwi: Rana w zamian za 2–5 punktów kosztu aspektów. */
export const bloodPoints=actor=>{const tier=talentTier(actor,'Energia Krwi');return tier?1+tier:0;};
export async function payBlood(actor){
  const c=actor.system.combat;
  if(actor.usesHP){const hp=Math.max(0,Number(c.hp.value)-woundHP(actor));await actor.update({'system.combat.hp.value':hp,'system.combat.deadly':hp<=0});}
  else{const wounds=Number(c.wounds.value||0)+1;await actor.update({'system.combat.wounds.value':wounds,...(wounds>=Number(actor.system.stats.zyw)?{'system.combat.deadly':true}:{})});}
  await say(actor,'Energia Krwi: '+actor.name+' zadaje sobie 1 Ranę (bez Pancerza, Aury i Progów).');
}

/* Zwierzęcy Szał: ataki postaci i ataki na nią mają Ułatwienie. */
export const raging=actor=>{const r=actor?.flags?.[NS]?.rage;return Boolean(r?.active&&r.combatId===combatId(actor)&&talentTier(actor,'Zwierzęcy Szał'));};
export async function startRage(actor,{forced=false,reason=''}={}){
  await actor.setFlag(NS,'rage',{active:true,forced,combatId:combatId(actor)});
  await say(actor,actor.name+' wpada w Zwierzęcy Szał'+(reason?' ('+reason+')':'')+'. Ataki postaci i ataki na nią mają Ułatwienie.'+(forced?' Następna akcja to atak na najbliższą postać.':''));
}
export async function toggleRage(actor){
  if(!raging(actor))return startRage(actor);
  const result=await actor.rollTest('mentalResistance',{label:'Zwierzęcy Szał — opanowanie',promptModifier:false});
  if(!result)return null;
  if(result.success){await actor.setFlag(NS,'rage',null);await say(actor,actor.name+' opanowuje Szał.');}
  else await say(actor,actor.name+' nie opanowuje Szału. Ponowna próba po wymuszonym ataku.');
  return result;
}
/** Po obrażeniach: Szał automatyczny ponad połową Ran, a po 2+ Ranach naraz przypomnienie o teście. */
export async function rageAfterWounds(actor,before,after){
  if(after<=before||!talentTier(actor,'Zwierzęcy Szał')||raging(actor))return;
  const half=Number(actor.system.stats.zyw)/2;
  if(after>half&&before<=half)return startRage(actor,{forced:true,reason:'ponad połowa maksymalnych Ran'});
  if(after-before>=2)await say(actor,actor.name+': co najmniej 2 Rany naraz. MG może wymagać testu Odporności Psychicznej; porażka to mimowolny Szał.');
}

/* Strateg T3: 5 segmentów daje sojusznikowi +1 segment w następnej rundzie. */
const plans=(actor,combat)=>(actor?.flags?.[NS]?.strategy??[]).filter(p=>p.combat===combat.id&&p.round>=Number(combat.round));
/** Zapis jest u Stratega, więc gracz nie musi edytować cudzej postaci. Segmenty kilku planów się nie sumują. */
export const strategySegments=(actor,combat=combatOf(actor))=>combat?.started&&Array.from(combat.combatants??[]).some(c=>plans(c.actor,combat).some(p=>p.round===Number(combat.round)&&p.ally===actor.uuid))?1:0;
export async function strategyAction(actor,dialog){
  const combat=combatOf(actor),combatant=Array.from(combat?.combatants??[]).find(c=>c.actor?.uuid===actor.uuid);
  if(!combat?.started||!combatant)throw Error('Strateg wymaga aktywnego starcia.');
  const next=Number(combat.round)+1,taken=new Set(Array.from(combat.combatants).flatMap(c=>plans(c.actor,combat)).filter(p=>p.round===next).map(p=>p.ally));
  const allies=Array.from(combat.combatants).map(c=>c.actor).filter(a=>a&&a.uuid!==actor.uuid&&!taken.has(a.uuid));
  if(!allies.length)throw Error('Brak sojusznika, który może jeszcze dostać segment w następnej rundzie.');
  const esc=foundry.utils.escapeHTML,fd=await dialog.input({window:{resizable:true,title:'Strateg — sojusznik'},content:'<p>Wydajesz 5 segmentów. Sojusznik ma +1 segment w następnej rundzie.</p><label>Sojusznik<select name="ally">'+allies.map(a=>'<option value="'+esc(a.uuid)+'">'+esc(a.name)+'</option>').join('')+'</select></label>',ok:{label:'Wydaj 5 segmentów'}});
  if(!fd)return false;
  const ally=allies.find(a=>a.uuid===fd.ally);if(!ally)throw Error('Nieprawidłowy sojusznik.');
  if(!await combat.spendSegments(5,combatant.id,{advance:false}))return false;
  await actor.setFlag(NS,'strategy',[...plans(actor,combat),{combat:combat.id,round:next,ally:ally.uuid}]);
  await say(actor,'Strateg: '+ally.name+' ma +1 segment w następnej rundzie.');
  await combat.completeGahlaAction?.(actor);await combat.advanceGahlaTurn?.({allowRoundAdvance:true});return true;
}

/* Odporności: Żelazne Natarcie i Niosący Sprawiedliwość. */
export function resistanceAdvantage(target,{key='',resist='',attacker=null,element=''}={}){
  const flags=target?.flags?.[NS]??{},s=flags.sequence;
  if(['prone','pushed'].includes(key)&&s&&!s.complete&&combatId(target)&&talentTier(target,'Żelazne Natarcie'))return true;
  return ['mental','spiritual'].includes(resist)&&(attacker?.flags?.[NS]?.creatureOfDarkness===true||elementKey(element)==='shadow')&&talentTier(target,'Niosący Sprawiedliwość')>0;
}
