/**
 * Magiczny Manewr: gotowy Manewr spleciony z gotowym czarem lub cudem. Jeden rzut k100 porównuje się
 * z progiem trafienia i z progiem czaru. Czar działa tylko razem z trafieniem.
 */
import {NS,modified} from './effects-engine.mjs';
import {calculateActorAbility} from './ability-automation.mjs';
import {maneuverItemSystem} from './ability-builder.mjs';
import {magicAccessTierForSchool,spellCostRank} from './talent-eligibility.mjs';
import {abilityState125} from './gm-custom125.mjs';
import {isTrigger146} from './trigger146.mjs';
import {preparationErrors} from './canonical-rules.mjs';
import {spellCriticalFailureStart} from './canon-mechanics.mjs';
import {evaluateTest} from './rules.mjs';
import {talentTier} from './talenty-walki.mjs';
import {serial,requireOwner} from './automation-runtime.mjs';
import {weaveOf,wovenSpell,schoolOfSpell,spellSlotUsers} from './splot.mjs';

const TALENT='Magiczne Manewry',esc=text=>foundry.utils.escapeHTML(String(text??''));
/** Według Tieru dostępu do magii: najwyższa Złożoność czaru i zniżka jego kosztu OP. Czar zawsze dodaje co najmniej 1 OP. */
export const WEAVE_LIMIT=[0,3,5,8,10],WEAVE_DISCOUNT=[0,1,2,4,6],WEAVE_MIN_COST=1;
/** Wyniki jednego rzutu, tak jak opisuje je zasada. */
export const outcomeList=stat=>`<ul class="gahla-weave-outcomes"><li><b>Udane oba testy:</b> cel otrzymuje cios i czar.</li><li><b>Udany tylko test trafienia:</b> działa sam cios.</li><li><b>Udany tylko test ${esc(stat)}:</b> atak chybia, a czar przepada.</li><li><b>Oba testy nieudane:</b> atak chybia, a czar przepada.</li></ul>`;

/** Dlaczego tego czaru nie da się spleść, ile dodaje OP i jaki ma próg. */
export function weaveSpell(actor,spell){
  if(spell?.type!=='spell')return {ok:false,errors:['Brak czaru: został usunięty.']};
  const school=schoolOfSpell(spell),access=magicAccessTierForSchool(actor,school),tier=Math.min(access,Math.max(1,spellCostRank(actor,school).rank)),miracle=school==='Kapłan',key=miracle?'wia':'um';
  const base={id:spell.id,name:spell.name,school,tier,stat:miracle?'WIA':'UM',key,limit:WEAVE_LIMIT[tier]??0};
  if(!access)return {...base,ok:false,errors:['Postać nie ma dostępu do tej szkoły.']};
  if(!spell.system.builderState)return {...base,ok:false,errors:['Zapisz ten czar w Kreatorze Zdolności.']};
  const state=abilityState125(spell),c=calculateActorAbility(state,actor,{customRiskApproval:spell.flags?.[NS]?.customRiskApproval122}),errors=[...c.errors];
  // Ulubiony czar ma w splocie połowę swojego darmowego budżetu.
  const complexity=Math.max(0,c.baseAspectCost-Math.min(c.baseAspectCost,Math.ceil(c.favouriteBudget/2))-c.focusReduction);
  if(state.scroll)errors.push('Czaru ze zwoju nie można wpleść w Manewr.');
  if(Number(state.range)>0)errors.push('Zasięg czaru to Dotyk albo Rzucający.');
  if(Number(state.duration)>0)errors.push('Czar musi być Natychmiastowy.');
  if(state.reaction||isTrigger146(state))errors.push('Czar nie może być Reakcją ani mieć Triggera.');
  if(Number(state.minusop)>0)errors.push('Czar nie może korzystać z aspektu „Odjęcie OP”.');
  if(state.bloodEnergy||school==='Półmag'&&Object.values(state.risks??{}).some(v=>v&&v!=='0'))errors.push('Czar nie może korzystać z Ryzyk ani Energii Krwi.');
  if(complexity>base.limit)errors.push(`Złożoność czaru wynosi ${complexity}, a dozwolona to najwyżej ${base.limit}.`);
  const cost=Math.max(WEAVE_MIN_COST,complexity+(c.finalCost-c.complexityCost)+3*c.focusReduction+(state.book?1:0)-(WEAVE_DISCOUNT[tier]??0));
  const threshold=Number(actor.system.stats?.[key]||0)+Number(c.sourceBonus||0)+Number(spell.system.testBonus||0)+modified(actor,0,'test',{kind:'test',stat:key});
  return {...base,ok:!errors.length,errors,complexity,cost,threshold};
}
/** Splot zapisany w Manewrze: null dla zwykłego Manewru. */
export function weaveProfile(actor,maneuver){
  if(!weaveOf(maneuver)||!actor)return null;
  if(!talentTier(actor,TALENT))return {ok:false,errors:['Potrzebny talent Magiczne Manewry.'],name:wovenSpell(maneuver)?.name??''};
  return weaveSpell(actor,wovenSpell(maneuver));
}
/** Ten sam wynik k100, który rozstrzygnął trafienie, porównany z progiem czaru. */
export function weaveTest(actor,weave,roll){
  const r=evaluateTest(roll,weave.threshold);
  return Number(roll)>=spellCriticalFailureStart(actor,weave.key)?{...r,success:false,bonus:false,criticalSuccess:false,criticalFailure:true}:r;
}
export const weaveLabel=w=>`${w.name}: +${w.cost} OP, próg ${w.stat} ${w.threshold}`;
/** Opis splotu na karcie, w oknie ataku i w oknie łączenia. */
export function weaveHtml(w){
  if(!w)return '';
  if(!w.ok)return `<div class="gahla-weave gahla-weave-error"><b>Tego Magicznego Manewru nie można użyć.</b> ${esc(w.errors.join(' '))}</div>`;
  return `<div class="gahla-weave"><p><b>${esc(w.name)}</b>: +${Number(w.cost)} OP, Złożoność ${Number(w.complexity)} z ${Number(w.limit)}</p><p>Rzuć raz k100. Porównaj wynik z progiem trafienia oraz z progiem ${esc(w.stat)} <b>${Number(w.threshold)}</b>.</p>${outcomeList(w.stat)}</div>`;
}

/** Dane wiersza w zakładce Manewry. */
export function weaveView(actor,maneuver){
  const w=weaveProfile(actor,maneuver);
  return w?{...w,html:weaveHtml(w),error:w.ok?'':w.errors.join(' '),cost:w.ok?w.cost:0}:null;
}
/** Część karty ataku: wynik czaru i przycisk rozliczenia. */
export function weaveStep(cast,{hit}){
  const works=hit&&cast.success;
  const text=works?'Oba testy udane: cel otrzymuje cios i czar.':hit?(cast.criticalFailure?'Działa sam cios, a czar kończy się Pechem.':'Test '+cast.stat+' nieudany: działa sam cios.'):'Atak chybia, a czar przepada.';
  const button=works||hit&&cast.criticalFailure?`<div class="gahla-chat-actions"><button type="button" class="gahla-chat-primary" data-action="gahla-weave-cast">${works?'Rozlicz czar':'Rozlicz Pech czaru'}</button></div>`:'';
  return `<section class="gahla-chat-step"><div><b>Czar: ${esc(cast.name)}</b><small>Rzut ${String(cast.roll).padStart(2,'0')}, próg ${esc(cast.stat)} ${Number(cast.threshold)}. ${esc(text)}</small>${button}</div></section>`;
}
export async function handleWeave(button){
  if(button.dataset.action!=='gahla-weave-cast')return false;
  const message=game.messages.get(button.closest('[data-message-id]')?.dataset.messageId),attack=message?.flags?.[NS]?.attack,cast=attack?.weave;
  if(!cast)throw Error('Brak danych czaru na tej karcie.');
  const [attacker,target,spell]=await Promise.all([fromUuid(attack.attacker),fromUuid(attack.defender),fromUuid(cast.uuid)]);
  if(!attacker||!spell)throw Error('Postać lub czar nie są już dostępne.');
  requireOwner(attacker);
  if(!attack.success||attack.stopped)throw Error('Atak chybił, więc czar przepada.');
  await serial(`weave:${message.id}`,async()=>{
    const state=()=>attacker.flags?.[NS]?.attacks?.[message.id]??{};
    if(state().replaced)throw Error('Ta karta została zastąpiona przerzutem.');
    if(state().weaveDone)throw Error('Ten czar jest już rozliczony.');
    const result=await spell.roll({target,promptModifier:false,woven:cast});
    if(result){await attacker.update({[`flags.${NS}.attacks.${message.id}.weaveDone`]:true});button.disabled=true;}
  });
  return true;
}

/** Dane nowego Magicznego Manewru albo powody, dla których nie powstanie. */
export function weaveData(actor,maneuver,spell,{name='',release=false}={}){
  const errors=[];
  if(!talentTier(actor,TALENT))errors.push('Potrzebny talent Magiczne Manewry.');
  if(maneuver?.type!=='maneuver'||weaveOf(maneuver))errors.push('Wybierz zwykły Manewr.');
  const weave=weaveSpell(actor,spell);errors.push(...weave.errors);
  let system=null;
  if(!errors.length){
    if(!maneuver.system.builderState)errors.push('Zapisz ten Manewr w Kreatorze Zdolności.');
    else{
      // Kopia nie jest drugim Ulubionym Manewrem i nie blokuje Aury po raz drugi.
      const state={...abilityState125(maneuver),favourite:false};
      if(Number(state.pay_aura||0))errors.push('Manewru opłaconego Aurą nie można połączyć z czarem.');
      const c=calculateActorAbility(state,actor);errors.push(...c.errors.map(e=>'Manewr: '+e));
      if(!errors.length)system={...maneuverItemSystem({...state,name:name||maneuver.name},c),prepared:false};
    }
  }
  if(errors.length)return {ok:false,errors,weave};
  const id=foundry.utils.randomID(),data={_id:id,name:name||`${maneuver.name} + ${spell.name}`,type:'maneuver',img:maneuver.img,system,flags:{[NS]:{weave:{spell:spell.id,source:maneuver.id}}}};
  const drop=release?[maneuver.id,spell.id]:[],items=[...Array.from(actor.items).filter(i=>i.system?.prepared&&!drop.includes(i.id)),{...data,system:{...system,prepared:true}}];
  const slots=preparationErrors({system:actor.system,flags:actor.flags,type:actor.type,items:[...Array.from(actor.items).filter(i=>i.id!==id),data]},items.map(i=>i.id??i._id));
  return {ok:true,errors:[],weave,data,slots,drop};
}
export async function createWeave(actor,maneuver,spell,options={}){
  requireOwner(actor);const draft=weaveData(actor,maneuver,spell,options);if(!draft.ok)throw Error(draft.errors.join(' '));
  if(draft.drop.length)await actor.updateEmbeddedDocuments('Item',draft.drop.map(_id=>({_id,'system.prepared':false})),{gahlaPreparation:true});
  const [item]=await actor.createEmbeddedDocuments('Item',[{...draft.data,system:{...draft.data.system,prepared:!draft.slots.length}}],{keepId:true,gahlaPreparation:true});
  await actor.setFlag(NS,'preparationPlan',Array.from(actor.items).filter(i=>i.system?.prepared).map(i=>i.id));
  ui.notifications.info(draft.slots.length?`Utworzono „${item.name}”, ale brakuje slotu. Zwolnij go i kliknij „Przygotuj” w zakładce Manewry.`:`„${item.name}” jest gotowy. Znajdziesz go w zakładce Manewry i w oknie ataku.`);
  return item;
}
/** Okno otwierane z talentu: wybór Manewru i czaru z podglądem gotowej zdolności. */
export async function weaveDialog(actor,dialog){
  requireOwner(actor);
  const maneuvers=Array.from(actor.items).filter(i=>i.type==='maneuver'&&!weaveOf(i)),spells=Array.from(actor.items).filter(i=>i.type==='spell').map(i=>[i,weaveSpell(actor,i)]).sort((a,b)=>Number(b[1].ok)-Number(a[1].ok));
  if(!maneuvers.length)throw Error('Najpierw zbuduj Manewr w zakładce Manewry.');
  if(!spells.length)throw Error('Najpierw zbuduj czar albo cud w zakładce Magia.');
  const option=(i,label=i.name)=>`<option value="${esc(i.id)}">${esc(label)}</option>`;
  const best=spells[0][1],tier=best.tier||1;
  const content=`<div class="gahla-roll-dialog gahla-action-dialog gahla-weave-dialog"><label>Manewr <select name="maneuverId">${maneuvers.map(m=>option(m)).join('')}</select></label><label>Czar lub cud <select name="spellId">${spells.map(([s,w])=>option(s,s.name+(w.ok?` (+${w.cost} OP)`:' (nie pasuje)'))).join('')}</select></label><label>Nazwa <input name="name" type="text" placeholder="Manewr + czar"></label><label class="gahla-check-line"><span>Odznacz przygotowanie obu składników</span><input name="release" type="checkbox" checked></label><div data-weave-preview aria-live="polite"></div><details><summary>Jaki czar pasuje</summary><p>Czar musi mieć zasięg Dotyk albo Rzucający i być Natychmiastowy. Nie może korzystać z Ryzyk, być Reakcją, mieć Triggera ani aspektu „Odjęcie OP”. Jego Złożoność nie przekracza ${WEAVE_LIMIT.slice(1).join('/')} na T1/T2/T3/T4 (Twój limit: ${WEAVE_LIMIT[tier]}).</p></details></div>`;
  const read=root=>({maneuver:actor.items.get(root.querySelector('[name="maneuverId"]').value),spell:actor.items.get(root.querySelector('[name="spellId"]').value),name:root.querySelector('[name="name"]').value.trim(),release:root.querySelector('[name="release"]').checked});
  const fd=await dialog.input({window:{resizable:true,title:'Połącz Manewr z czarem'},position:{width:680,height:'auto'},content,render:(_event,d)=>{
    const root=d?.element?.[0]??d?.element;if(!root?.querySelector)return;
    const box=root.querySelector('[data-weave-preview]'),ok=root.querySelector('button[data-action="ok"],button[type="submit"]');
    const update=()=>{const {maneuver,spell,...options}=read(root),draft=weaveData(actor,maneuver,spell,options);if(ok)ok.disabled=!draft.ok;box.innerHTML=draft.ok?weaveHtml(draft.weave)+(draft.slots.length?`<p class="gahla-note">Brakuje slotu. Magiczny Manewr zajmuje jeden slot Manewru i jeden slot czaru. Powstanie nieprzygotowany.</p>`:''):`<div class="gahla-weave gahla-weave-error"><b>Tego nie da się połączyć.</b> ${esc(draft.errors.join(' '))}</div>`;};
    for(const el of root.querySelectorAll('select,input'))el.addEventListener('change',update);update();
  },ok:{label:'Połącz'}});
  if(!fd)return null;
  return createWeave(actor,actor.items.get(String(fd.maneuverId)),actor.items.get(String(fd.spellId)),{name:String(fd.name??'').trim(),release:Boolean(fd.release)});
}
export {weaveOf,spellSlotUsers};
