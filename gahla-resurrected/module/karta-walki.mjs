/**
 * Panel walki na karcie: gracz widzi i rozlicza własne segmenty, a licznik MG pokazuje to samo.
 * Stan jest zapisany w Aktorze, więc obie strony czytają jedno źródło.
 */
import {DialogV2} from './okna.mjs';
import {applyTrackerAction,effectiveSegments,nextGahlaCombatant,bossPauseActive} from './tracker-rules.mjs';
import {setPass124} from './healing-pass124.mjs';
import {reflex119} from './talent-defense119.mjs';
import {specialActionDialog125,executeSpecial125} from './special-action125.mjs';
import {requireOwner} from './automation-runtime.mjs';
import {combatOf} from './starcie.mjs';

const NS='gahla-resurrected',PAUSE=['bossPauseId','releasedBossPauses','pendingMainAction'];
const SPENT=['currentSegments','reservedSZ','reactionLeft','reactionUsed','reactionKind','longDebt','longReady','transferSegments','passedThisRound','done','justActed'];
const combatantOf=actor=>combatOf(actor)?.started?Array.from(combatOf(actor).combatants??[]).find(c=>c.actor?.uuid===actor.uuid)??null:null;
const undo=new Map();
const spent=actor=>JSON.stringify(SPENT.map(k=>actor.system.combat[k]??null));
const canUndo=actor=>{const u=undo.get(actor.uuid);return Boolean(u&&u.combatId===combatOf(actor)?.id&&u.round===Number(combatOf(actor).round)&&u.after===spent(actor));};

export function combatPanel(actor){
  const combatant=combatantOf(actor);if(!combatant)return null;
  const s=actor.system.combat,active=nextGahlaCombatant(combatOf(actor).combatants)?.id===combatant.id,long=Number(s.longDebt)>0||Boolean(s.longReady);
  const over=Boolean(s.passedThisRound||s.done),reflex={dodge:'Unik',parry:'Parowanie'}[reflex119(actor)]??'';
  const paused=!over&&!active&&Number(s.currentSegments)>0&&bossPauseActive(combatant,combatOf(actor).combatants);
  const status=s.passedThisRound?'PAS do końca rundy':s.done?'Koniec działań w tej rundzie':s.longReady?'Akcja Długa opłacona, czeka na swoją kolej':long?'Trwa Akcja Długa: zostało '+Number(s.longDebt)+' OP':active?'Twoja kolej':paused?'Czekasz: Pauza Bossa':'Czekasz na swoją kolej';
  return {round:Number(combatOf(actor).round),status,active,long,effective:effectiveSegments(s),position:Number(s.currentSegments||0),base:Number(actor.trackerBaseSZ),burned:Number(s.reservedSZ||0),reactionLeft:Number(s.reactionLeft||0),reactionMax:Number(s.reactionMax||1),reflex,transfer:Number(s.transferSegments||0),canAct:!over&&!long,canReact:!over&&!long&&(Number(s.reactionLeft)>0||Boolean(reflex)),canPass:active&&!over&&!long,canUndo:canUndo(actor)};
}
const esc=v=>foundry.utils.escapeHTML(String(v??''));
const button=(action,label,enabled,title='',primary=false)=>`<button type="button" class="${primary?'gahla-toolbar-primary':'gahla-toolbar-secondary'}" data-action="walka" data-walka="${esc(action)}" title="${esc(title)}" aria-label="${esc(label)}. ${esc(title)}" ${enabled?'':'disabled'}>${esc(label)}</button>`;
export function combatPanelHTML(actor){
  const p=combatPanel(actor);if(!p)return '';
  return `<section class="gahla-panel gahla-walka ${p.active?'gahla-walka-kolej':''}" aria-live="polite"><header><h2>Runda ${Number(p.round)}</h2><strong>${esc(p.status)}</strong></header>
  <dl><div><dt>Dostępna SZ</dt><dd>${Number(p.effective)}</dd></div><div><dt>Pozycja</dt><dd>${Number(p.position)}<small> / ${Number(p.base)}</small></dd></div><div><dt>Reakcje</dt><dd>${Number(p.reactionLeft)}<small> / ${Number(p.reactionMax)}</small></dd></div>${p.burned?`<div><dt>Spalone reakcjami</dt><dd>${Number(p.burned)}</dd></div>`:''}${p.transfer?`<div><dt>Zaliczka na akcję</dt><dd>${Number(p.transfer)}</dd></div>`:''}</dl>
  <p class="gahla-note">Ataki, czary, uniki i parowania odejmują segmenty same. Tu rozliczysz resztę.</p>
  <div class="gahla-walka-akcje"><label>Koszt OP<input type="number" min="1" step="1" data-walka-koszt placeholder="np. 3"></label>
  ${button('n','Inna akcja',p.canAct,'Wydaj podany koszt na akcję spoza listy',true)}${button('l','Akcja Długa',p.canAct,'Podany koszt spłacasz w kolejnych rundach')}${button('r','Reakcja'+(p.reactionLeft<=0&&p.reflex?': '+p.reflex:''),p.canReact,'Podany koszt spala dolne segmenty')}${button('c','Przeniesienie',p.canAct&&p.effective>0,'Zakończ rundę i przenieś wolne segmenty na pierwszą akcję')}
  ${button('special','Akcja Specjalna',p.canAct,'Akcja, której koszt i warunki zapisał MG')}${button('pass','PAS',p.canPass,'Kończysz własne działania w tej rundzie; Reakcje zostają')}${p.long?button('cancel','Przerwij Akcję Długą',true,'Wydane segmenty przepadają'):''}${p.canUndo?button('undo','Cofnij',true,'Cofnij ostatnie rozliczenie z tego panelu'):''}</div></section>`;
}
async function remember(actor,run){
  const before={combat:Object.fromEntries(SPENT.map(k=>['system.combat.'+k,foundry.utils.deepClone(actor.system.combat[k]??null)])),flags:Object.fromEntries(PAUSE.map(k=>['flags.'+NS+'.'+k,foundry.utils.deepClone(actor.flags?.[NS]?.[k]??null)]))};
  const round=Number(combatOf(actor).round),old=spent(actor);
  // Koszt jest zapisany, zanim MG potwierdzi efekty tury. Gdy potwierdzenie nie dojdzie, gracz nadal może go cofnąć.
  try{return await run();}
  finally{if(combatOf(actor)&&Number(combatOf(actor).round)===round&&spent(actor)!==old)undo.set(actor.uuid,{...before,combatId:combatOf(actor).id,round,after:spent(actor)});}
}
/** Jedno rozliczenie z panelu. Zwraca wynik metody Aktora albo null. */
export async function combatPanelAction(actor,action,rawCost){
  requireOwner(actor);if(!combatantOf(actor))throw Error('Postać nie uczestniczy w rozpoczętym starciu.');
  if(action==='undo'){
    const u=undo.get(actor.uuid);if(!canUndo(actor))throw Error('Nie ma czego cofnąć: od tego czasu stan się zmienił. Poproś MG.');
    undo.delete(actor.uuid);await actor.update({...u.combat,...u.flags},{gahlaTrackerSync:true,skipPassAdvance:true});
    await combatOf(actor).syncCombatantFromActor?.(combatantOf(actor));return {ok:true};
  }
  if(action==='pass')return remember(actor,()=>setPass124(actor,true));
  if(action==='c')return remember(actor,()=>actor.trackerAction(1,'c'));
  if(action==='cancel')return await DialogV2.confirm({window:{resizable:true,title:'Przerwanie Akcji Długiej'},yes:{label:'Przerwij akcję'},no:{label:'Kontynuuj akcję'},content:'<p>Przerwać Akcję Długą? Wydane segmenty przepadną.</p>',rejectClose:false})?actor.trackerCancelLong():null;
  if(action==='special'){const answer=await specialActionDialog125(actor);if(!answer)return null;if(game.user.isGM)await actor.update({['flags.'+NS+'.specialAction125']:answer.entry});return answer.run?executeSpecial125(actor,answer.entry):null;}
  const cost=Number(rawCost);if(!Number.isInteger(cost)||cost<1)throw Error('Wpisz koszt w polu „Koszt OP”: liczba całkowita od 1.');
  if(action==='r')return remember(actor,()=>actor.trackerReaction(cost,reflex119(actor)));
  if(action==='l')return remember(actor,()=>actor.trackerAction(cost,'l'));
  if(action!=='n')throw Error('Nieznana akcja panelu.');
  if(applyTrackerAction(actor.system.combat,cost,'n').ok)return remember(actor,()=>actor.trackerAction(cost,'n'));
  return remember(actor,async()=>{const choice=await actor.promptShortAction(cost);return choice==='long'?actor.trackerAction(cost,'l'):choice==='transfer'?{ok:true}:null;});
}

/* Odświeżanie na żywo: kolej zależy też od cudzych segmentów, a karta sama reaguje tylko na własnego Aktora. */
const open=new Set();
export function bindCombatPanel(sheet){
  const box=sheet.element?.querySelector?.('[data-gahla-walka]');if(!box)return;
  open.add(sheet);
  // Pole kosztu nie należy do danych Aktora: nie zapisuje karty.
  box.addEventListener('change',event=>event.stopPropagation());
}
export const unbindCombatPanel=sheet=>open.delete(sheet);
export function refreshCombatPanels(){
  refreshTurnBars();
  for(const sheet of open){
    const box=sheet.element?.querySelector?.('[data-gahla-walka]');if(!box){open.delete(sheet);continue;}
    const typed=box.querySelector?.('[data-walka-koszt]'),focused=Boolean(typed&&typed===globalThis.document?.activeElement),value=typed?.value??'';
    box.innerHTML=combatPanelHTML(sheet.actor??sheet.document);
    const field=box.querySelector?.('[data-walka-koszt]');if(field&&value)field.value=value;if(field&&focused)field.focus?.();
  }
}
/* Zakładka walki u gracza: PAS własnej postaci i akcja zapisana przez MG. Rozliczenie jest to samo co na karcie. */
export function trackerTurnHTML(combat){
  if(game.user?.isGM||!combat?.started)return '';
  const own=Array.from(combat.combatants??[]).filter(c=>c.actor?.isOwner&&combatOf(c.actor)?.id===combat.id).map(c=>({actor:c.actor,panel:combatPanel(c.actor)})).filter(x=>x.panel);
  const {actor,panel:p}=own.find(x=>x.panel.active)??own[0]??{};if(!p)return '';
  const special=actor.flags?.[NS]?.specialAction125;
  return `<p><b>${esc(actor.name)}</b> <span>${esc(p.status)}</span></p><div data-aktor="${esc(actor.uuid)}">${button('pass','PAS',p.canPass,'Kończysz własne działania w tej rundzie; Reakcje zostają. Cofniesz to na karcie, w zakładce Walka')}${special?.approved?button('special',special.name||'Akcja Specjalna',p.active&&p.canAct,'Akcja, której koszt i warunki zapisał MG'):''}</div>`;
}
const turnBars=new Map();
function drawTurnBar(box,application){box.innerHTML=trackerTurnHTML(application?.viewed??game.combat);box.hidden=!box.innerHTML;}
/** Pasek w zakładce; wstawia go combat.mjs, a odświeża każda zmiana w starciu. */
export function trackerTurnBar(application){
  const box=document.createElement('div');box.className='gahla-combat-tracker-toolbar gahla-combat-tracker-turn';box.dataset.gahlaTurn='true';box.setAttribute('aria-live','polite');
  box.addEventListener('click',async event=>{
    const pressed=event.target.closest?.('[data-walka]');if(!pressed||pressed.disabled)return;
    event.preventDefault();event.stopPropagation();pressed.disabled=true;
    try{await combatPanelAction(await fromUuid(pressed.closest('[data-aktor]').dataset.aktor),pressed.dataset.walka);}
    catch(error){ui.notifications.warn(error.message);}
    finally{refreshCombatPanels();}
  });
  turnBars.set(box,application);drawTurnBar(box,application);return box;
}
export function refreshTurnBars(){for(const [box,application] of turnBars)if(box.isConnected)drawTurnBar(box,application);else turnBars.delete(box);}

export function registerCombatPanel(){
  const refresh=foundry.utils.debounce?foundry.utils.debounce(refreshCombatPanels,100):refreshCombatPanels;
  for(const name of ['updateCombat','createCombat','deleteCombat','combatStart','createCombatant','updateCombatant','deleteCombatant'])Hooks.on(name,()=>{refresh();});
  Hooks.on('updateActor',actor=>{if(combatOf(actor)?.combatants&&combatantOf(actor))refresh();});
}
/** Pełny licznik prowadzi MG; gracz ma swój panel na karcie. */
export function trackerForGM(){
  if(game.user?.isGM)return true;
  ui.notifications.info('Licznik inicjatywy prowadzi MG. Swoje segmenty, Reakcje i PAS masz na karcie, w zakładce Walka. PAS jest też w zakładce walki na pasku bocznym.');
  return false;
}
