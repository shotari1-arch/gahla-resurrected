import {DialogV2} from "./okna.mjs";
import {openAbilityImport} from './ability-import.mjs';
import {walletValue} from './wallet-value.mjs';
import {statusView147} from './status147.mjs';
import {manualDurationRound146} from './turn-effects146.mjs';
import {handleTrigger146,fireTrigger146,cancelTrigger146} from './trigger146.mjs';
import {bindSpellDrags146,bindManeuverDrags,dropSpell146,dropManeuver} from './spell-hotbar146.mjs';
import {bindGmRoll01238} from './gm-roll01238.mjs';
import {effectsView139,manageEffect139} from './effects-tab139.mjs';
import {handsView136} from './hands136.mjs';
import {handsDialog136} from './hands-runtime136.mjs';
import {fourHands133} from './four-hands133.mjs';
import {rollModifierField129,parseRollModifier129} from './roll-dialog129.mjs';
import {spellSourcePreview129} from './spell-preview129.mjs';
import {editFeatures125} from './custom-ui125.mjs';
import {handleHealing124} from './healing-pass124.mjs';
import {handleBarrier123} from './barrier123.mjs';
import {approveRisk122,readSpellState122,spellPatch122} from './spell-runtime122.mjs';
import {DAMAGE_NAMES,RESIST_NAMES,aspectDetails} from './magic-items120.mjs';
import {processSource120} from './source120.mjs';
import {chooseCraft120,craftProfile120} from './craft120.mjs';
import {RANGED120} from './ranged120.mjs';
import {fullForm119,formRank119} from './form-canon119.mjs';
import {resolveInfusion119,resolveFormBleeding119} from './talent-infusion119.mjs';
import {tier119} from './talent-values119.mjs';
import {artView,chooseArt,promptArt} from './talent-choices119.mjs';
import {masterView,weaponKindDialog} from './mistrz-broni.mjs';
import {levelView,changeLevel} from './progression118.mjs';
import {monkView,chooseMonkWeapon,promptMonkWeapon,WEAPON_PROFILES} from './monk118.mjs';
import {talentPresentation,canCreateMagic} from "./talent-presentation.mjs";
import {injuriesOf,injuryAction,movementFactor} from './injury-runtime.mjs';
import {chooseShield,reloadWeapon,rollRunecraft,setBodyRune} from './canon-actions.mjs';
import {shieldCovers} from './armor-rules.mjs';
import { ledgerView, awardSessionXP,SESSION_XP, undoPurchase } from './development-ledger.mjs';
import { handleSpellCondition } from './spell-quality.mjs';
import { auraAccess, effectiveThresholds, DAMAGE_TYPES, elementKey, spellDamageType } from './canonical-rules.mjs';
import { togglePreparationPlan, configureSource, equipItem } from './canonical-runtime.mjs';
import { handleContextAction, filterContextButtons, handleDamageCard } from "./context-reactions.mjs";
import { buyGrowth } from "./automation-runtime.mjs";
import { growthOffer } from "./automation-rules.mjs";
import { STAT_LABELS, STAT_KEYS, ARCHETYPES, RACES, CONDITIONS } from "./rules.mjs";
import { SPELL_ASPECTS, MANEUVER_ASPECTS, RUNE_TYPES, METALS, ELEMENTS, DEITIES } from "./content.mjs";
import { attackChanceHtml } from "./szansa.mjs";
import { secondaryArchetypeBridge } from "./talent-eligibility.mjs";
import { TALENT_CATEGORY_ORDER, TALENT_CATEGORY_LABELS } from "./talent-tree-rules.mjs";
import { GahlaCharacterCreator } from "./creator.mjs";
import { maneuverOverlayFromSystem } from "./maneuver-rules.mjs";
import { armorMaterialBonus } from "./armor-rules.mjs";
import { normalizeItemSubmitData, spellStoredDelay } from "./item-data.mjs";
import { captureApplicationScroll, restoreApplicationScroll } from "./ui-state.mjs";
import { effectRuleOf } from "./effect-rule.mjs";
import { spellConditions, spellConditionDefinition } from "./spell-quality.mjs";
import { WOUND_PROFILE_OPTIONS } from "./lingering-wounds.mjs";

import { bindCombatPanel, combatPanelAction, combatPanelHTML, refreshCombatPanels, trackerForGM } from "./karta-walki.mjs";
import { dualProfile, dualLabel, secondWeapons } from "./dwie-bronie.mjs";
import { weaveProfile, weaveHtml, weaveView, handleWeave } from "./magiczny-manewr.mjs";
import { spellSlotUsers, schoolOfSpell } from "./splot.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2, ItemSheetV2 } = foundry.applications.sheets;
// Full character-sheet names sourced from the canonical Almanach statistics table.
const STAT_FULL_LABELS=Object.freeze({"zyw":"Żywotność (ŻYW)","sf":"Siła Fizyczna (SF)","zr":"Zręczność (ZR)","sz":"Szybkość (SZ)","per":"Percepcja (PER)","er":"Erudycja (ER)","um":"Umiejętności Magiczne (UM)","og":"Ogłada (OG)","wia":"Wiara (WIA)","bgl":"Biegłość (BGL)"});


/** Zapis czaru trzyma klucz stanu; na ekranie pokazujemy jego nazwę. */
const aspectLabel=label=>String(label).replace(/^Stan: (.+?)(?= \(|$)/,(_,keys)=>"Stan: "+keys.split(" / ").map(k=>CONDITIONS[k]?.label??k).join(" / "));
const STAT_USES=Object.freeze({zyw:"Tyle Ran wprowadza postać w stan śmiertelny.",sf:"Dźwiganie, wspinaczka, wyważanie drzwi.",zr:"Skradanie, równowaga, refleks.",sz:"Pośpiech i liczba segmentów na rundę.",per:"Wzrok, słuch, tropienie, celność.",er:"Wiedza, nauka, część magii.",um:"Czary i ich rozpoznawanie.",og:"Przekonywanie, kłamstwo, targowanie się.",wia:"Cuda i więź z bóstwem.",bgl:"Zwiększa Trafienie i parowanie."});
const RESISTANCES=Object.freeze({physicalResistance:"Fizyczna",mentalResistance:"Psychiczna",magicalResistance:"Magiczna",spiritualResistance:"Duchowa"});
const minus=value=>`${Number(value)>0?"+":"−"}${Math.abs(Number(value))}`;
/** Tylko te liczby ataku, które manewr naprawdę zmienia. */
const maneuverChanges=mv=>[["Obrażenia",mv.damageDiceDelta,"k10"],["Opóźnienie",mv.delayDelta," OP"],["Trafienie",mv.hitMod,""],["Penetracja",mv.penetrationBonus,""]].filter(([,v])=>Number(v)).map(([label,v,unit])=>({label,text:minus(v)+unit}));
const weaponOption=w=>`${w.name}, ${w.system.damage||"bez obrażeń"}, ${Number(w.system.delay||0)} OP`;
/** Lista wyboru z polskimi nazwami. Zapisana wartość spoza listy zostaje jako osobna pozycja. */
function choiceList(options,current,{empty="Brak",key=v=>v}={}){
  const now=String(current??""),match=now&&key(now),list=[...(empty===null?[]:[{value:"",label:empty,selected:!now}]),...Object.entries(options).map(([value,label])=>({value:match===value?now:value,label:label.charAt(0).toUpperCase()+label.slice(1),selected:match===value}))];
  if(now&&!list.some(o=>o.selected))list.push({value:now,label:now,selected:true});
  return list;
}

function talentCategory(value){
  const key=String(value||"").toLowerCase();
  return TALENT_CATEGORY_LABELS[key] ? key : "special";
}

function groupKnownTalents(list){
  const buckets=new Map(TALENT_CATEGORY_ORDER.map(key=>[key,[]]));
  for(const talent of list){
    const category=talentCategory(talent.category);
    const entry={...talent,category,categoryLabel:TALENT_CATEGORY_LABELS[category],requirements:talent.requirements||"",deity:talent.deity||""};
    buckets.get(category)?.push(entry);
  }
  return TALENT_CATEGORY_ORDER.map(key=>({
    key,label:TALENT_CATEGORY_LABELS[key],count:buckets.get(key)?.length||0,
    talents:(buckets.get(key)||[]).sort((a,b)=>String(a.name).localeCompare(String(b.name),"pl"))
  })).filter(group=>group.count>0);
}




function safeOption(value,label,selected=false){
  return `<option value="${foundry.utils.escapeHTML(String(value))}" ${selected?"selected":""}>${foundry.utils.escapeHTML(String(label))}</option>`;
}

/** location: wylosowana lokacja krytycznego trafienia. Tylko wtedy można ją zmienić za 2 punkty. */
export async function promptAttackBonusAllocation(maxPoints,{location=""}={}){
  const max=Math.max(0,Number(maxPoints||0)),rolled=ARMOR_LOCATIONS.find(l=>l.key===location);
  const read=fd=>({damageDice:Math.max(0,Math.floor(Number(fd.damageDice||0))),penetration:Math.max(0,Math.floor(Number(fd.penetration||0))),prone:Boolean(fd.prone),location:rolled?String(fd.location||""):""});
  const priceWithoutDice=a=>2*a.penetration+(a.prone?3:0)+(a.location?2:0);
  while(true){
    const fd=await DialogV2.input({
      window:{resizable:true,title:`Rozdziel ${max} pkt bonusu`},
      position:{width:620,height:"auto"},
      content:`<div class="gahla-roll-dialog gahla-bonus-dialog"><div class="gahla-dialog-kpis"><span><small>Punkty do wydania</small><b>${max}</b></span></div><div class="gahla-bonus-fields"><label><span>Dodatkowe kości</span><input type="number" name="damageDice" value="${max}" min="0" max="${max}"><small>1 punkt za +1k10</small></label><label><span>Dodatkowa Penetracja</span><input type="number" name="penetration" value="0" min="0" max="${Math.floor(max/2)}"><small>2 punkty za +1</small></label><label class="gahla-check-line"><span>Powalenie</span><input type="checkbox" name="prone"><small>3 punkty</small></label>${rolled?`<label><span>Lokacja</span><select name="location"><option value="">${foundry.utils.escapeHTML(rolled.label)} (z rzutu)</option>${ARMOR_LOCATIONS.filter(l=>l!==rolled).map(l=>safeOption(l.key,l.label)).join("")}</select><small>2 punkty za zmianę, tylko po krytycznym sukcesie</small></label>`:""}</div><p class="gahla-note">Niewydane punkty przepadają.</p></div>`,
      render:(_event,dialog)=>{
        const root=dialogRoot(dialog),dice=root?.querySelector?.('[name="damageDice"]');if(!dice)return;
        const field=n=>root.querySelector(`[name="${n}"]`);
        // Reszta punktów wraca w kości, więc zmiana innego pola nie wymaga przeliczania.
        for(const n of ["penetration","prone","location"])field(n)?.addEventListener("input",()=>{dice.value=String(Math.max(0,max-priceWithoutDice(read({penetration:field("penetration").value,prone:field("prone").checked,location:field("location")?.value}))));});
      },
      ok:{label:"Rzuć obrażenia"}
    });
    if(!fd)return null;
    const allocation=read(fd),spent=allocation.damageDice+priceWithoutDice(allocation);
    if(spent<=max)return {...allocation,spent,remaining:max-spent};
    ui.notifications.warn(`Gahla: wybrano opcje za ${spent} pkt, ale dostępne jest tylko ${max}.`);
  }
}

function spellEffectList(item){
  let state={};try{state=JSON.parse(item.system.builderState||"{}");}catch{}
  const set=spellConditions(state);
  return [...new Set([...set.keys,...set.choices])].map(key=>({key,label:spellConditionDefinition(key).label,auto:effectRuleOf(item,key)==="auto"}));
}
function shortText(value,max=900){
  const text=String(value||"").trim()||"Brak opisu.";
  return text.length>max?`${text.slice(0,max-1)}…`:text;
}

function itemChoicePreview(item,{weapon=false}={}){
  if(!item) return `<div class="gahla-choice-empty">Wybierz pozycję z listy.</div>`;
  const esc=foundry.utils.escapeHTML;
  const description=esc(shortText(item.system?.description));
  if(item.type==="spell"){
    const aspects=(item.system?.aspects||[]).slice(0,8).map(x=>`<span>${esc(aspectLabel(x))}</span>`).join("");
    return `<div class="gahla-choice-card"><div class="gahla-choice-head"><b>${esc(item.name)}</b><span>koszt ${Number(item.system?.spellCost||0)}, ${spellStoredDelay(item.system||{})} OP</span></div><div class="gahla-choice-meta"><span>Zasięg: ${esc(item.system?.range||"—")}</span><span>Cel: ${esc(item.system?.target||"—")}</span>${item.system?.duration?`<span>Czas: ${esc(item.system.duration)}</span>`:""}</div><p>${description}</p>${aspects?`<div class="gahla-choice-tags">${aspects}</div>`:""}</div>`;
  }
  if(item.type==="maneuver"){
    const mv=maneuverDisplay(item.system||{}),changes=[...maneuverChanges(mv).map(c=>`${c.label} ${c.text}`),mv.halfWeaponDice?"Połowa kości broni więcej":"",mv.extraTargets?`Dodatkowe cele: ${Number(mv.extraTargets)}`:""].filter(Boolean);
    return `<div class="gahla-choice-card"><div class="gahla-choice-head"><b>${esc(item.name)}</b></div>${changes.length?`<div class="gahla-choice-meta">${changes.map(c=>`<span>${esc(c)}</span>`).join("")}</div>`:""}<p>${description}</p>${weaveHtml(weaveProfile(item.parent,item))}</div>`;
  }
  if(item.type==="weapon"||weapon){
    const traits=(item.system?.traits||[]).slice(0,6).map(x=>`<span>${esc(String(x))}</span>`).join(""),hands=Number(item.system?.hands||1),pen=Number(item.system?.penetration||0);
    return `<div class="gahla-choice-card compact"><div class="gahla-choice-meta">${pen?`<span>Penetracja ${pen}</span>`:""}<span>${hands===1?"1 ręka":hands===2?"2 ręce":`${String(hands).replace(".",",")} ręki`}</span>${traits}</div></div>`;
  }
  return `<div class="gahla-choice-card"><div class="gahla-choice-head"><b>${esc(item.name)}</b></div><p>${description}</p></div>`;
}

function dialogRoot(dialog){ return (typeof HTMLElement!=="undefined" && dialog?.element instanceof HTMLElement) ? dialog.element : dialog?.element?.[0] || dialog?.element; }


/** Wybór drugiej broni: widoczny tylko wtedy, gdy postać ma legalną parę. */
const offhandField=`<div data-offhand hidden><label>Druga broń <select name="offhandId"><option value="">Tylko jedna broń</option></select></label><p class="gahla-note" data-offhand-note>Jeden test trafienia, połowa kości i połowa kosztu drugiej broni.</p></div>`;
function bindOffhand(actor,root){
  const box=root.querySelector("[data-offhand]"),select=root.querySelector('[name="offhandId"]'),main=root.querySelector('[name="weaponId"]'),note=root.querySelector("[data-offhand-note]");if(!box||!select)return;
  const weapon=()=>actor.items.get(String(main?.value||""));
  const describe=()=>{const w=weapon(),second=select.value?actor.items.get(select.value):null;if(note)note.textContent=second?dualLabel(dualProfile(actor,w,second)):"Jeden test trafienia, połowa kości i połowa kosztu drugiej broni.";};
  const fill=()=>{const keep=select.value,list=secondWeapons(actor,weapon());select.innerHTML='<option value="">Tylko jedna broń</option>'+list.map(w=>safeOption(w.id,w.name,w.id===keep)).join("");box.hidden=!list.length;describe();};
  main?.addEventListener("change",fill);select.addEventListener("change",describe);fill();
}

export async function openAttackAction(actor,weaponId=""){
  if(!actor) return ui.notifications.warn("Gahla: nie wybrano postaci, która atakuje.");
  const target=actor.getTokenTargetActor?.();
  if(!target) return ui.notifications.warn("Gahla: wskaż cel przed atakiem.");
  const weapons=actor.items.filter(i=>i.type==="weapon"&&i.system.equipped);
  if(!weapons.length) return ui.notifications.warn("Gahla: brak wyposażonej broni.");
  const maneuvers=actor.items.filter(i=>i.type==="maneuver"&&i.system.prepared);
  const content=`<div class="gahla-roll-dialog gahla-action-dialog gahla-attack-dialog">
    <div class="gahla-dialog-section">
      <label>Broń <select name="weaponId">${weapons.map((w,i)=>safeOption(w.id,weaponOption(w),weapons.some(x=>x.id===weaponId)?w.id===weaponId:i===0)).join("")}</select></label>
      <div data-preview="weapon"></div>
      ${offhandField}
    </div>
    <div class="gahla-dialog-section">
      <label>Manewr <select name="maneuverId"><option value="">Zwykły atak</option>${maneuvers.map(m=>safeOption(m.id,m.name)).join("")}</select></label>
      <div data-preview="maneuver"><div class="gahla-choice-empty">Zwykły atak bez manewru.</div></div>
    </div>
    <div class="gahla-dialog-section gahla-dialog-options">
      <label>Przycelowanie (do ${tier119(actor,"Celny Strzał")?6:4} segmentów, tylko dystans)<input name="aimSegments" type="number" min="0" max="${tier119(actor,"Celny Strzał")?6:4}" value="0"></label>
      <details class="gahla-sequence-options"><summary>Sekwencja manewrów</summary><label>Który to manewr Sekwencji (0: poza Sekwencją)<input name="sequenceIndex" type="number" min="0" max="4" value="0"></label><label>Długość Sekwencji<input name="sequenceLength" type="number" min="1" max="4" value="4"></label><label><input name="sequenceIgnore" type="checkbox"> Kontrolowana Sekwencja T3: bez kary za celowanie</label><label><input name="promoteSequenceBonus" type="checkbox"> Mistrz Sekwencji T4: trafienie staje się trafieniem z Bonusem</label><label>Mistrz Sekwencji T4, czwarty manewr<select name="finisher"><option value="">Bez efektu</option><option value="armor">Ignoruj Pancerz</option><option value="wound">+1 Rana</option></select></label><p class="gahla-note">Numery muszą iść po kolei od 1, a 0 kończy Sekwencję. Z każdego talentu skorzystasz raz na Sekwencję, ale nie przy pierwszym manewrze.</p></details>
      <label>Modyfikator rzutu ${rollModifierField129}</label>
      <label class="gahla-check-line"><span>Atak celowany (−30)</span><input type="checkbox" name="calledShot"></label>
      <label data-called-location>Lokacja <select name="calledShotLocation" disabled>${ARMOR_LOCATIONS.map(loc=>safeOption(loc.key,loc.label,loc.key==="body")).join("")}</select></label>
    </div>
    <div data-chance aria-live="polite"></div>
  </div>`;
  const fd=await DialogV2.input({window:{resizable:true,title:`Atak na cel: ${target.name}`},position:{width:780,height:"auto"},content,render:(_event,dialog)=>{
    const root=dialogRoot(dialog);if(!root)return;
    const weaponSel=root.querySelector('[name="weaponId"]'),maneuverSel=root.querySelector('[name="maneuverId"]'),wp=root.querySelector('[data-preview="weapon"]'),mp=root.querySelector('[data-preview="maneuver"]'),shot=root.querySelector('[name="calledShot"]'),loc=root.querySelector('[data-called-location]');
    const update=()=>{const w=actor.items.get(String(weaponSel?.value||""));const m=actor.items.get(String(maneuverSel?.value||""));if(w&&wp)wp.innerHTML=itemChoicePreview(w,{weapon:true});if(mp)mp.innerHTML=m?itemChoicePreview(m):'<div class="gahla-choice-empty">Zwykły atak bez manewru.</div>';if(loc)loc.querySelector("select").disabled=!shot?.checked;};
    const chance=root.querySelector("[data-chance]"),value=n=>root.querySelector(`[name="${n}"]`);
    const updateChance=()=>{
      const w=actor.items.get(String(weaponSel?.value||""));if(!w||!chance)return;
      let modifier=0;try{modifier=parseRollModifier129(value("modifier")?.value);}catch{/* niedokończona liczba */}
      chance.innerHTML=attackChanceHtml(actor.attackPreview(target,w,{modifier,maneuver:actor.items.get(String(maneuverSel?.value||""))??null,aimSegments:Number(value("aimSegments")?.value||0),calledShot:Boolean(shot?.checked),ignoreCalled:Boolean(Number(value("sequenceIndex")?.value)&&value("sequenceIgnore")?.checked),offhand:String(value("offhandId")?.value||"")}));
    };
    bindOffhand(actor,root);
    weaponSel?.addEventListener("change",update);maneuverSel?.addEventListener("change",update);shot?.addEventListener("change",update);update();
    for(const field of root.querySelectorAll("input,select"))for(const type of ["input","change"])field.addEventListener(type,updateChance);updateChance();
  },ok:{label:"Atakuj"}});
  if(!fd) return;
  const weapon=actor.items.get(String(fd.weaponId||""));
  if(!weapon) return ui.notifications.warn("Gahla: nie wybrano poprawnej broni.");
  let modifier;try{modifier=parseRollModifier129(fd.modifier);}catch(error){return ui.notifications.warn(error.message);}
  const maneuver=fd.maneuverId?actor.items.get(String(fd.maneuverId)):null;
  const attackOptions={offhand:String(fd.offhandId||""),promoteSequenceBonus:Boolean(fd.promoteSequenceBonus),aimSegments:Number(fd.aimSegments||0),sequence:Number(fd.sequenceIndex)?{index:Number(fd.sequenceIndex),length:Number(fd.sequenceLength),ignoreCalled:Boolean(fd.sequenceIgnore),finisher:String(fd.finisher||"")}:null,modifier,promptModifier:false,calledShot:Boolean(fd.calledShot),calledShotLocation:String(fd.calledShotLocation||"body")};
  if(maneuver) return maneuver.roll({weapon,target,...attackOptions});
  return actor.rollAttack(target,weapon,attackOptions);
}

export async function openSpellAction(actor){
  if(!actor) return ui.notifications.warn("Gahla: nie wybrano postaci, która rzuca zaklęcie.");
  const spells=actor.items.filter(i=>i.type==="spell"&&i.system.prepared);
  const sec=secondaryArchetypeBridge(actor);
  const hasCleric=actor.system.archetype==="kaplan"||sec.archetype==="kaplan";
  const hasMage=actor.system.archetype==="polmag"||sec.archetype==="polmag";
  const onlyCleric=hasCleric&&!hasMage;
  const onlyMage=hasMage&&!hasCleric;
  if(!spells.length) return ui.notifications.warn(`Gahla: brak przygotowanych ${onlyCleric?"cudów":onlyMage?"zaklęć":"zaklęć/cudów"}.`);
  const content=`<div class="gahla-roll-dialog gahla-action-dialog gahla-spell-dialog">
    <div class="gahla-dialog-section">
      <label>${onlyCleric?"Cud":onlyMage?"Zaklęcie":"Zaklęcie / cud"} <select name="spellId">${spells.map((sp,i)=>safeOption(sp.id,sp.name,i===0)).join("")}</select></label>
      <div data-preview="spell"></div>
    </div>
    <div class="gahla-dialog-section gahla-dialog-options">
      <label>Modyfikator rzutu ${rollModifierField129}</label>
      <label class="gahla-check-line" data-reaction-cast hidden><span>Rzuć jako reakcję (4 segmenty)</span><input type="checkbox" name="asReaction"></label>
    </div>
  </div>`;
  const fd=await DialogV2.input({window:{resizable:true,title:onlyCleric?"Rzuć cud":onlyMage?"Rzuć zaklęcie":"Rzuć zaklęcie / cud"},position:{width:760,height:"auto"},content,render:(_event,dialog)=>{
    const root=dialogRoot(dialog);if(!root)return;
    const select=root.querySelector('[name="spellId"]'),preview=root.querySelector('[data-preview="spell"]'),reactionLine=root.querySelector('[data-reaction-cast]'),reactionInput=root.querySelector('[name="asReaction"]');
    const update=()=>{const spell=actor.items.get(String(select?.value||""));if(preview)preview.innerHTML=itemChoicePreview(spell)+spellSourcePreview129(spell,actor);const canReact=Boolean(spell?.system?.aspects?.some?.(x=>String(x).includes("Reakcja")));if(reactionLine)reactionLine.hidden=!canReact;if(!canReact&&reactionInput)reactionInput.checked=false;};
    select?.addEventListener("change",update);update();
  },ok:{label:onlyCleric?"Rzuć cud":"Rzuć zaklęcie"}});
  if(!fd) return;
  const spell=actor.items.get(String(fd.spellId||""));
  if(!spell) return;
  let modifier;try{modifier=parseRollModifier129(fd.modifier);}catch(error){return ui.notifications.warn(error.message);}
  return spell.roll({modifier,promptModifier:false,asReaction:Boolean(fd.asReaction)});
}

export async function openManeuverDialog(actor,maneuver){
  if(!actor||!maneuver||maneuver.type!=="maneuver") return null;
  if(!maneuver.system?.prepared) return ui.notifications.warn("Ta zdolność nie jest przygotowana. Użyj przycisku „Przygotuj” na karcie.");
  const target=actor.getTokenTargetActor?.(); if(!target) return ui.notifications.warn("Gahla: wskaż cel przed użyciem manewru.");
  const weapons=actor.items.filter(i=>i.type==="weapon"&&i.system.equipped); if(!weapons.length) return ui.notifications.warn("Gahla: brak wyposażonej broni.");
  const content=`<div class="gahla-roll-dialog gahla-action-dialog"><label>Broń <select name="weaponId">${weapons.map((w,i)=>safeOption(w.id,weaponOption(w),i===0)).join("")}</select></label><div data-preview="weapon"></div>${offhandField}<div data-preview="maneuver">${itemChoicePreview(maneuver)}</div><label>Modyfikator rzutu ${rollModifierField129}</label><label class="gahla-check-line"><span>Atak celowany (−30)</span><input type="checkbox" name="calledShot"></label><label data-called-location>Lokacja <select name="calledShotLocation" disabled>${ARMOR_LOCATIONS.map(loc=>safeOption(loc.key,loc.label,loc.key==="body")).join("")}</select></label></div>`;
  const fd=await DialogV2.input({window:{resizable:true,title:`${maneuver.name}, cel: ${target.name}`},position:{width:760,height:"auto"},content,render:(_event,dialog)=>{const root=dialogRoot(dialog);if(!root)return;const weaponSel=root.querySelector('[name="weaponId"]'),wp=root.querySelector('[data-preview="weapon"]'),shot=root.querySelector('[name="calledShot"]'),loc=root.querySelector('[data-called-location]');const updateWeapon=()=>{const w=actor.items.get(String(weaponSel?.value||""));if(w&&wp)wp.innerHTML=itemChoicePreview(w,{weapon:true});};const updateShot=()=>{if(loc)loc.querySelector("select").disabled=!shot?.checked;};bindOffhand(actor,root);weaponSel?.addEventListener("change",updateWeapon);shot?.addEventListener("change",updateShot);updateWeapon();updateShot();},ok:{label:"Wykonaj manewr"}});
  if(!fd) return null;
  const weapon=actor.items.get(String(fd.weaponId||"")); if(!weapon) return null;
  let modifier;try{modifier=parseRollModifier129(fd.modifier);}catch(error){return ui.notifications.warn(error.message);}
  return maneuver.roll({weapon,offhand:String(fd.offhandId||""),modifier,promptModifier:false,target,calledShot:Boolean(fd.calledShot),calledShotLocation:String(fd.calledShotLocation||"body")});
}

export async function executeGahlaActorAction(actorUuid,action){
  let actor=null;
  try{ actor=actorUuid?await fromUuid(actorUuid):null; }catch(_err){}
  actor=actor?.actor ?? actor ?? canvas?.tokens?.controlled?.[0]?.actor ?? game.user?.character ?? null;
  if(!actor) return ui.notifications.warn("Gahla: makro nie znalazło postaci. Zaznacz żeton albo przypisz postać użytkownikowi.");
  if(action==="attack") return openAttackAction(actor);
  if(action==="spell") return openSpellAction(actor);
  if(action==="tracker") return game.gahla?.openTracker?.();
  return ui.notifications.warn(`Gahla: nieznana akcja makra „${action}”.`);
}

export function registerHotbarActions(){
  // Hook handlers must return false *synchronously* to stop core's default drop handling;
  // an async handler returns a Promise (truthy), so core also processed the drop.
  Hooks.on("hotbarDrop",(_hotbar,data,slot)=>{
    if(data?.type!=="GahlaAction") return;
    const actorUuid=String(data.actorUuid||"");
    const action=String(data.action||"");
    if(!["attack","spell","tracker"].includes(action)) return false;
    const label=String(data.label||({attack:"Atak / manewr",spell:"Zaklęcie / cud",tracker:"Tracker"}[action]||action));
    const command=`await game.gahla.executeAction(${JSON.stringify(actorUuid)}, ${JSON.stringify(action)});`;
    void (async()=>{
      try{
        let macro=game.macros.find(m=>m.isOwner&&m.getFlag?.("gahla-resurrected","actorUuid")===actorUuid && m.getFlag?.("gahla-resurrected","action")===action);
        if(!macro){
          macro=await Macro.create({
            name:label,
            type:"script",
            command,
            img:action==="attack"?"icons/svg/sword.svg":action==="spell"?"icons/svg/book.svg":"icons/svg/clockwork.svg",
            flags:{"gahla-resurrected":{actorUuid,action}}
          });
        }
        if(macro) await game.user.assignHotbarMacro(macro,slot);
      }catch(error){console.error("[Gahla] hotbarDrop",error);ui.notifications?.error?.(error.message);}
    })();
    return false;
  });
}

const ARMOR_LOCATIONS=[
  {key:"head",label:"Głowa"},{key:"leftArm",label:"Lewa ręka"},{key:"rightArm",label:"Prawa ręka"},
  {key:"body",label:"Korpus"},{key:"leftLeg",label:"Lewa noga"},{key:"rightLeg",label:"Prawa noga"}
];

function maneuverDisplay(system={}){ return maneuverOverlayFromSystem(system); }

function describeSpellAspect(label, builderData={}){
  const text=String(label||"").trim();
  const low=text.toLowerCase();
  for(const [k,v] of Object.entries(CONDITIONS)){
    if(low.includes(v.label.toLowerCase()) || low.includes(k.toLowerCase())) return `${v.label}: ${v.description}`;
  }
  if(low.startsWith("element:")){
    for(const v of Object.values(ELEMENTS)){
      if(low.includes(v.label.toLowerCase())) return `${v.label}: ${v.description}`;
    }
    return "Nadaje zaklęciu żywioł i efekt elementu (poziomy 1/2/3).";
  }
  const exact=SPELL_ASPECTS.find(a=>low.startsWith(a.name.toLowerCase()));
  if(exact?.description) return exact.description;
  const rules=[
    ["obrażenia","Zadaje wskazaną liczbę kości k10 obrażeń magicznych/duchowych."],
    ["penetracja","Ignoruje wskazaną liczbę punktów Pancerza celu."],
    ["dziesiętna","Dodaje cyfrę dziesiątek UM (Półmag) lub WIA (Kapłan) jako stałe obrażenia."],
    ["leczenie","Leczy wskazaną liczbę Ran celu."],
    ["bariera","Pochłania Rany przed normalnymi Ranami. Nie zwiększa ŻYW ani Progów. Wymaga Długości."],
    ["trafienie +","Zwiększa trafienie celu o +10 za poziom."],
    ["pancerz celu","Obniża Pancerz celu na całym ciele."],
    ["trafienie celu","Obniża trafienie lub obronę celu o −10 za poziom."],
    ["odp celu","Obniża test odporności celu na efekt o −10 za poziom."],
    ["obszar","Zaklęcie obszarowe obejmujące strefę (3 kosztu za 10 m²)."],
    ["czas:","Czas trwania efektu zaklęcia wyrażony w rundach."],
    ["reakcja","Można rzucić jako Reakcję (koszt reakcji 4; końcowe OP musi wynosić 4)."],
    ["odjęcie op","Obniża końcowe OP rzucania o 1 za poziom (koszt 2 → −1 OP efektywnie, nie poniżej minimum OP)."],
    ["redukcja op","Obniża końcowe OP rzucania (nie poniżej normalnego minimum OP)."],
    ["z księgi","Rzucane z księgi lub zwoju (+1 OP)."],
    ["usunięcie / odporność na wszystkie","Usuwa wszystkie stany lub daje odporność na ich aplikację."],
    ["usunięcie / odporność na stan","Usuwa wybrany stan lub daje odporność na następną jego aplikację."],
    ["bonus wybranej cechy","Zwiększa wybraną cechę o +10 za poziom."],
    ["bonus obrażeń","Dodaje +1k10 obrażeń za poziom."],
    ["jedna odporność","Zwiększa jedną wybraną odporność o +10 za poziom."],
    ["wszystkie odporności","Zwiększa wszystkie odporności o +10 za poziom."],
    ["obrona +10","Zwiększa Obronę o +10 za poziom."],
    ["pancerz +1","Zwiększa Pancerz na całym ciele o +1 (maks. 2)."],
    ["próg obrażeń +1","Zwiększa Próg Obrażeń o +1 za poziom."],
    ["próg obrażeń −1","Zmniejsza Próg Obrażeń o −1 za poziom."],
    ["pancerz odporny na żywioł","Nadaje pancerzowi odporność na wybrany żywioł."],
    ["szybkość","Modyfikuje Szybkość (SZ) celu."],
    ["umagicznienie","Nadaje broni lub zbroi właściwość magiczną / żywiołu."],
    ["test jednej cechy","Nakłada karę −10 do testów wybranej cechy."],
    ["testy wszystkich cech","Nakłada karę −10 do testów wszystkich cech."],
    ["nadwrażliwość","Po nieudanym teście odporności cel zyskuje nadwrażliwość na wybrany żywioł."],
    ["trigger","Zaklęcie uruchamiane po spełnieniu zadeklarowanego warunku (nie jest Reakcją)."]
  ];
  for(const [needle,desc] of rules) if(low.includes(needle)) return desc;
  return builderData?.customDesc ? `Własny aspekt: ${builderData.customDesc}` : "Aspekt składowy zaklęcia / cudu.";
}

function describeSpellRisk(label, builderData={}){
  const text=String(label||"").trim();
  const low=text.toLowerCase();
  if(low.includes("dublet")) return "Każdy dublet w teście rzucania liczy się jako krytyczna porażka (Pech). Obniża koszt konstrukcji o 2.";
  if(low.includes("8,9,10")||low.includes("8, 9, 10")) return "Wyniki 8, 9 i 10 na kościach obrażeń liczą się jako 7. Obniża koszt konstrukcji o 1.";
  if(low.includes("wybrana cyfra")) return "Wskazana cyfra na kościach oznacza Pech. Obniża koszt konstrukcji o 1.";
  if(low.includes("jedynka")||low.includes("1 rani")) return "Każda 1 na kościach obrażeń zadaje Ranę rzucającemu. Obniża koszt konstrukcji o 1.";
  if(low.includes("wyczerpanie aury")) return "Po sukcesie rzucający traci 2 Aury (brakujące punkty = bezpośrednie Rany; przy 0 Aury: Oszołomienie). Obniża koszt konstrukcji o 2.";
  if(low.includes("mega skupienie")) return "Wymaga pełnego skupienia podczas rzucania. Obniża koszt konstrukcji o 1.";
  if(low.includes("destabilizacja")) return "Ryzyko destabilizacji magii podczas rzucania. Obniża koszt konstrukcji o 3.";
  if(low.includes("zmęczenie")) return "Po rzuceniu zaklęcia postać otrzymuje stan Zmęczenie. Obniża koszt konstrukcji o 4.";
  if(low.includes("własne ryzyko")){
    const custom=String(builderData?.risks?.r_custom_desc||"").trim();
    return custom ? `Własne Ryzyko MG: ${custom}` : "Własne ryzyko ustalone z MG (wymaga akceptacji MG).";
  }
  return "Ryzyko Półmaga obniżające koszt konstrukcji zaklęcia.";
}

function itemView(i){
  const materialBonus=armorMaterialBonus(i);
  const armorRuneBonus=(i.system?.runes||[]).includes?.("Runa Pancerza") ? 1 : 0;
  const armorLocations=ARMOR_LOCATIONS.map(loc=>{
    let value=Number(i.system?.isShield?(shieldCovers(i,loc.key)?i.system?.armor||0:0):i.system?.locations?.[loc.key]||0);
    if(value>0) value+=materialBonus;
    if(armorRuneBonus && i.system?.runeArmorLocation===loc.key) value+=1;
    return {key:loc.key,label:loc.label,value};
  }).filter(x=>x.value>0);
  const maneuver=maneuverDisplay(i.system||{});
  let spellBuilderData={};
  if(i.type==="spell"&&i.system?.builderState){try{spellBuilderData=JSON.parse(i.system.builderState)||{};}catch(_e){}}
  const spellAspectTags=i.type==="spell"?(Array.isArray(i.system?.aspects)?i.system.aspects:[]).filter(Boolean).map(label=>({label:aspectLabel(label),description:describeSpellAspect(label,spellBuilderData)})):[];
  const spellRiskTags=i.type==="spell"?(Array.isArray(i.system?.risks)?i.system.risks:[]).filter(Boolean).map(label=>({label:String(label),description:describeSpellRisk(label,spellBuilderData)})):[];
  return {
    id:i.id,name:i.name,type:i.type,
    typeLabel:{weapon:"Broń",armor:"Pancerz",talent:"Talent",spell:"Zaklęcie / cud",maneuver:"Manewr",rune:"Runa",powerSource:"Źródło Mocy",equipment:"Ekwipunek"}[i.type]||i.type,
    equipped:Boolean(i.system?.equipped),prepared:Boolean(i.system?.prepared),learned:Boolean(i.system?.learned),
    quantity:Number(i.system?.quantity??1),counted:i.type==="equipment"&&(Number(i.system?.quantity??1)!==1||["Strzały","Bełty"].includes(i.name)),
    level:Number(i.system?.level||0),tier:Number(i.system?.tier||0),damage:i.system?.damage||"",delay:i.type==="spell"?spellStoredDelay(i.system||{}):Number(i.system?.delay||0),
    description:i.system?.description||"",maneuverHitMod:Number(maneuver.hitMod||0),spellCost:Number(i.system?.spellCost||0),
    spellAspectTags,spellRiskTags,
    isRanged:Boolean(i.system?.isRanged||i.system?.reload),isRune:i.type==="rune",armor:Number(i.system?.armor||0),element:i.system?.element||"",isShield:Boolean(i.system?.isShield),shieldLocation:i.system?.shieldLocation||"",ignoreLow:Number(i.system?.ignoreLow||0),
    armorLocations,maneuverDamageDiceDelta:maneuver.damageDiceDelta,maneuverDelayDelta:maneuver.delayDelta,maneuverPenetrationBonus:maneuver.penetrationBonus,
    maneuverHalfWeaponDice:maneuver.halfWeaponDice,maneuverExtraTargets:maneuver.extraTargets,maneuverChanges:i.type==="maneuver"?maneuverChanges(maneuver):[],
    maneuverDamageText:Number(maneuver.damageDiceDelta)?`${minus(maneuver.damageDiceDelta)}k10`:"0",
    maneuverDelayText:`${Number(maneuver.delayDelta)>=0?"+":""}${Number(maneuver.delayDelta)} OP`,
    maneuverHitText:`${Number(maneuver.hitMod)>=0?"+":""}${Number(maneuver.hitMod)} traf.`,
    hitSigned:Number(maneuver.hitMod)?minus(maneuver.hitMod):"0",penSigned:Number(maneuver.penetrationBonus)?minus(maneuver.penetrationBonus):"0",delaySigned:Number(maneuver.delayDelta)?minus(maneuver.delayDelta):"0",penetration:Number(i.system?.penetration||0),
    maneuverPenText:`+${Number(maneuver.penetrationBonus||0)} Pen.`
  };
}

export class GahlaActorSheet extends HandlebarsApplicationMixin(ActorSheetV2){
  static DEFAULT_OPTIONS={
    classes:["gahla","sheet","actor"],tag:"form",position:{width:1160,height:880},
    form:{submitOnChange:true,closeOnSubmit:false},window:{resizable:true,icon:"fas fa-dice-d20",title:"Gahla Resurrected"},
    actions:{
      editPortrait:GahlaActorSheet.#editPortrait,
      durationRound:GahlaActorSheet.#durationRound,triggerFire:GahlaActorSheet.#triggerFire,triggerCancel:GahlaActorSheet.#triggerCancel,
      effect139:GahlaActorSheet.#effect139,chooseArt:GahlaActorSheet.#chooseArt,changeLevel:GahlaActorSheet.#changeLevel,chooseMonk:GahlaActorSheet.#chooseMonk,chooseWeaponKind:GahlaActorSheet.#chooseWeaponKind,sheetTool:GahlaActorSheet.#sheetTool,useActiveTalent:GahlaActorSheet.#useActiveTalent,toggleDarkness:GahlaActorSheet.#toggleDarkness,
      rollStat:GahlaActorSheet.#rollStat,rollDerived:GahlaActorSheet.#rollDerived,spendFate:GahlaActorSheet.#spendFate,adjustFate:GahlaActorSheet.#adjustFate,adjustResource:GahlaActorSheet.#adjustResource,adjustQuantity:GahlaActorSheet.#adjustQuantity,
      injury:GahlaActorSheet.#injury,reload:GahlaActorSheet.#reload,runecraft:GahlaActorSheet.#runecraft,bodyRune:GahlaActorSheet.#bodyRune,awardSessionXP:GahlaActorSheet.#awardSessionXP,undoPurchase:GahlaActorSheet.#undoPurchase,longRest:GahlaActorSheet.#longRest,levelUp:GahlaActorSheet.#levelUp,addExperience:GahlaActorSheet.#addExperience,customFeatures125:GahlaActorSheet.#customFeatures125,addFeature:GahlaActorSheet.#addFeature,
      removeExperience:GahlaActorSheet.#removeExperience,removeFeature:GahlaActorSheet.#removeFeature,
      rollExperience:GahlaActorSheet.#rollExperience,itemRoll:GahlaActorSheet.#itemRoll,spellToHotbar:GahlaActorSheet.#spellToHotbar,maneuverToHotbar:GahlaActorSheet.#maneuverToHotbar,openItem:GahlaActorSheet.#openItem,
      removeItem:GahlaActorSheet.#removeItem,toggleEquip:GahlaActorSheet.#toggleEquip,togglePrepared:GahlaActorSheet.#togglePrepared,
      toggleCondition:GahlaActorSheet.#toggleCondition,openCreator:GahlaActorSheet.#openCreator,openAbilityBuilder:GahlaActorSheet.#openAbilityBuilder,importAbility:GahlaActorSheet.#importAbility,
      hands136:GahlaActorSheet.#hands136,walka:GahlaActorSheet.#walka,openTracker:GahlaActorSheet.#openTracker,openTalentTree:GahlaActorSheet.#openTalentTree,spendXp:GahlaActorSheet.#spendXp,attack:GahlaActorSheet.#attack,castSpell:GahlaActorSheet.#castSpell,
      editAbility:GahlaActorSheet.#editAbility,useManeuver:GahlaActorSheet.#useManeuver,moveShield:GahlaActorSheet.#moveShield,npcBasicAttack:GahlaActorSheet.#npcBasicAttack,
      studioShare:GahlaActorSheet.#studioShare,studioInbox:GahlaActorSheet.#studioInbox
    }
  };
  static PARTS={form:{template:"systems/gahla-resurrected/templates/actor/character-sheet.hbs",scrollable:[""]}};

  async _prepareContext(options){
    captureApplicationScroll(this);
    const context=await super._prepareContext(options);
    const actor=this.actor ?? this.document;
    if(!actor) throw new Error("GahlaActorSheet: brak dokumentu Actor.");
    const system=actor.system ?? {};
    const isNPC=actor.type!=="character";
    const isMinion=actor.type==="minion";
    const usesHP=actor.type==="minion"||actor.type==="standard";
    const npcTypeLabel={minion:"Płotka",standard:"Żołnierz",elite:"Elita",boss:"Boss",bossPart:"Część Bossa"}[actor.type]||"Przeciwnik";
    const statData=system.stats ?? {}, base=system.base ?? {};
    const baseRace=base.race ?? {}, basePath=base.lifePath ?? {}, baseRolls=base.rolls ?? {}, baseGrowth=base.growth ?? {}, upgradeCounts=base.statUpgradeCounts ?? {};
    const stats=STAT_KEYS.map(key=>({
      key,label:STAT_LABELS[key],displayLabel:STAT_FULL_LABELS[key]??STAT_LABELS[key],use:STAT_USES[key]??"",fullName:(STAT_FULL_LABELS[key]??STAT_LABELS[key]).replace(/ \(.*/,""),value:Number(statData[key]??0),race:Number(baseRace[key]??0),path:Number(basePath[key]??0),
      roll:Number(baseRolls[key]??0),growth:Number(baseGrowth[key]??0),upgrades:Number(upgradeCounts[key]??0)
    }));
    const hasCreationBase=Boolean(system.lifePath) && Object.values(baseRolls).some(v=>Number(v)!==0);
    const creationComplete=isNPC || Boolean(system.creation?.completed || hasCreationBase);
    const actorItems=Array.from(actor.items?.contents ?? actor.items ?? []);
    const knownTalents=Array.from(actor.knownTalents ?? actorItems.filter(i=>i.type==="talent"&&i.system?.learned));
    const talents=knownTalents.map(i=>({...talentPresentation(actor,i),id:i.id,name:i.name,level:Number(i.system?.level||1),tier:Number(i.system?.tier||1),category:i.system?.category,description:i.system?.description||"",requirements:i.system?.requirements||"",deity:i.system?.deity||""}));
    const talentGroups=groupKnownTalents(talents);
    const conditionKeys=Array.isArray(system.conditions)?system.conditions:[];
    const conditions=Object.entries(CONDITIONS).map(([key,v])=>({key,...v,active:Boolean(actor.statuses?.has?.(`gahla-${key}`)||conditionKeys.includes(key))}));

    const mapped=actorItems.map(itemView);
    const weapons=mapped.filter(i=>i.type==="weapon");
    const armors=mapped.filter(i=>i.type==="armor");
    const powerSources=mapped.filter(i=>i.type==="powerSource");
    const otherEquipment=mapped.filter(i=>i.type==="equipment");
    const runeItems140=mapped.filter(i=>i.type==="rune");
    const maneuvers=mapped.filter(i=>i.type==="maneuver");
    const spells=mapped.filter(i=>i.type==="spell");
    const secBridge=secondaryArchetypeBridge(actor);
    const secModeLabels={half:"połowa Tieru",full:"pełny Tier",fixed:"stały Tier"};
    const secondaryArchetypeView={
      active:Boolean(secBridge.archetype && secBridge.tier>0),
      archetype:secBridge.archetype,
      label:ARCHETYPES[secBridge.archetype]?.label||"",
      tier:secBridge.tier,
      mode:secBridge.mode,
      modeLabel:secModeLabels[secBridge.mode]||secModeLabels.half,
      fixedTier:secBridge.fixedTier,
      isFixed:secBridge.mode==="fixed",
      isClericBridge:secBridge.archetype==="kaplan",
      note:secBridge.note
    };
    const secondaryArchetypeOptions=Object.entries(ARCHETYPES)
      .filter(([key])=>key!==system.archetype)
      .map(([key,v])=>({key,label:v.label,selected:secBridge.archetype===key}));
    const hasMageAccess=system.archetype==="polmag"||secBridge.archetype==="polmag";
    const hasClericAccess=system.archetype==="kaplan"||secBridge.archetype==="kaplan";
    const isDualCaster=hasMageAccess&&hasClericAccess;
    const preparedManeuvers=maneuvers.filter(i=>i.prepared);
    // Czar wpleciony w Magiczny Manewr też zajmuje slot.
    const slotUsers=spellSlotUsers(actorItems);
    const preparedSpells=hasMageAccess?slotUsers.filter(i=>!isDualCaster||schoolOfSpell(i)!=="Kapłan"):[];
    const preparedMiracles=hasClericAccess?slotUsers.filter(i=>!isDualCaster||schoolOfSpell(i)==="Kapłan"):[];
    for(const row of maneuvers)row.weave=weaveView(actor,actorItems.find(i=>i.id===row.id));
    const armorLocations=ARMOR_LOCATIONS.map(loc=>({key:loc.key,label:loc.label,value:Number(system.derived?.armor?.[loc.key]||0)}));
    const woundBands=Object.keys(DAMAGE_TYPES).map(type=>{const t=effectiveThresholds(actor,type);return {...t,key:type,range:'I: '+t.one+', II: '+t.two,threshold:t.one+' / '+t.two};});
    let groupFate=0;
    try{groupFate=Number(game.settings.get("gahla-resurrected","groupFatePool")||0);}catch(e){console.warn("[Gahla] Nie można odczytać groupFatePool.",e);}
    return {
      ...context,walkaHTML:combatPanelHTML(actor),hasCharacterChoices140:artView(actor).has||monkView(actor).has||masterView(actor).has,weaponMaster:masterView(actor),runeItems140,status147:statusView147(actor),effects139:effectsView139(actor),art:artView(actor),levelProgress:levelView(actor),sessionXP:SESSION_XP,monk:monkView(actor),canCreateMagic:canCreateMagic(actor),hasActiveTalents:talents.some(t=>t.active),creatureOfDarkness:Boolean(actor.flags?.["gahla-resurrected"]?.creatureOfDarkness),movementFactor:movementFactor(actor),dead:Boolean(actor.flags?.["gahla-resurrected"]?.dead),injuries:injuriesOf(actor).map(i=>({...i,locationLabel:ARMOR_LOCATIONS.find(l=>l.key===i.location)?.label??i.location})),developmentLedger:ledgerView(actor),auraAccess:auraAccess(actor),isGM:game.user.isGM,document:actor,actor,system,stats,talents,talentGroups,conditions,classFeatures:system.classFeatures||[],groupFate,
             nameLength:Math.max(1,this.actor.name.length),longName:this.actor.name.length>26,mortal:!isNPC&&Number(system.combat?.wounds?.value||0)>=Math.max(1,Number(system.stats?.zyw)||1),walletSummary:walletValue(system.wallet),archetypeLabel:ARCHETYPES[system.archetype]?.label||system.archetype||"Postać",speciesLabel:RACES[system.species]?.label||system.species||"—",editable:this.isEditable,creatorLabel:"Kreator postaci",creationComplete,isNPC,isMinion,usesHP,npcTypeLabel,
      secondaryArchetypeView,secondaryArchetypeOptions,deityOptions:DEITIES,
      armorDefenseText:Number(actor.system.derived.armorDefense)?minus(actor.system.derived.armorDefense):"0",statTiles:actor.isNPC?stats:stats.filter(s=>!["sz","bgl"].includes(s.key)),weapons,armors,powerSources,otherEquipment,maneuvers,spells,preparedManeuvers,preparedSpells,preparedMiracles,armorLocations,woundBands,hands136:handsView136(actor),
      equippedWeapons:weapons.filter(i=>i.equipped).map(w=>({...w,hit:Number(system.derived?.[w.isRanged?"hitRanged":"hitMelee"]||0)})),
      resistances:Object.entries(RESISTANCES).map(([stat,label])=>({stat,label,value:Number(system.derived?.[stat]||0)})),activeConditions:conditions.filter(c=>c.active),hasPreparedMagic:(preparedSpells.length+preparedMiracles.length)>0,
      hasMagicAction:Boolean(spells.length || hasMageAccess || hasClericAccess),
      preparedMagic:spells.filter(i=>i.prepared),
      isMage:hasMageAccess,isCleric:hasClericAccess&&!hasMageAccess,isDualCaster,talentCount:talents.length
    };
  }

  async _onRender(context,options){
    await super._onRender(context,options);
    const root=this.element;
    // Krew na papirusie dopływa od poprzedniej liczby Ran do obecnej.
    const godlo=root.querySelector('.gahla-feniks'),ile=godlo?.style.getPropertyValue('--ile');
    if(godlo&&this._krew!==undefined&&this._krew!==ile){godlo.style.setProperty('--ile',this._krew);void godlo.offsetWidth;godlo.style.setProperty('--ile',ile);}
    this._krew=ile;
    // Live, read-only exchange-rate preview. The actual balances are saved
    // only by Foundry's existing form handling; preview never converts coins.
    const walletInputs=[...root.querySelectorAll('.gahla-wallet-grid input[name^="system.wallet."]')];
    const walletOutput=root.querySelector('[data-wallet-summary]');
    const refreshWallet=()=>{
      if(!walletOutput)return;
      try{
        const draft={};
        for(const input of walletInputs)draft[input.name.slice('system.wallet.'.length)]=input.value;
        const result=walletValue(draft);
        walletOutput.textContent=result.breakdown+' (łącznie '+result.copperText+' miedzianych)';
      }catch(e){
        walletOutput.textContent='Wpisz prawidłową, nieujemną liczbę monet w każdym polu.';
      }
    };
    walletInputs.forEach(el=>el.addEventListener('input',refreshWallet));
    if(walletOutput)refreshWallet();
    bindCombatPanel(this);
    bindSpellDrags146(root,this.actor);
    bindManeuverDrags(root,this.actor);
    bindGmRoll01238(root,this.actor);
    const filter=key=>{this._talentFilter=key;root.querySelectorAll('[data-sheet-talent]').forEach(card=>{card.hidden=key==='active'?!card.dataset.activeTalent.includes('true'):key==='passive'?card.dataset.activeTalent==='true':key!=='all'&&card.dataset.category!==key;});root.querySelectorAll('[data-talent-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.talentFilter===key)));};
    root.querySelectorAll('[data-talent-filter]').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.talentFilter)));filter(this._talentFilter??'all');
    root.querySelectorAll('[data-sheet-tool]').forEach(b=>{b.draggable=true;b.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',JSON.stringify({type:'GahlaTool',action:b.dataset.sheetTool,actorUuid:this.actor.uuid,label:b.textContent.trim()})));});
    root.querySelectorAll('[data-action="useActiveTalent"]').forEach(b=>{b.draggable=true;b.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',JSON.stringify({type:'GahlaTool',action:'talent',actorUuid:this.actor.uuid,itemId:b.dataset.itemId,label:this.actor.items.get(b.dataset.itemId)?.name??b.textContent.trim()})));});
    for(const [selector,key]of [['[data-session-name]','label'],['[data-session-xp]','amount']]){
      const input=root.querySelector(selector);if(!input)continue;
      if(this._xpDraft?.[key]!==undefined)input.value=this._xpDraft[key];
      input.addEventListener('input',()=>{this._xpDraft??={};this._xpDraft[key]=input.value;});
      input.addEventListener('change',event=>event.stopPropagation());
    }
    const nav=[...root.querySelectorAll("[data-gahla-tab]")], panels=[...root.querySelectorAll(".gahla-tab-content")];
    const activate=tab=>{
      panels.forEach(p=>p.classList.toggle("active",p.dataset.tab===tab));
      nav.forEach(b=>{b.classList.toggle("active",b.dataset.gahlaTab===tab);b.setAttribute("aria-pressed",String(b.dataset.gahlaTab===tab));});
      root.dataset.activeTab=tab;
      this._activeTab=tab;
    };
    nav.forEach(btn=>btn.addEventListener("click",e=>{e.preventDefault();activate(btn.dataset.gahlaTab);}));
    // Wiersz ekwipunku otwiera przedmiot, wiersz zdolności rozwija opis. Przyciski i pola w wierszu działają po swojemu.
    const rowClick=(selector,run)=>root.querySelectorAll(selector).forEach(row=>row.addEventListener("click",e=>{if(!e.target.closest("button,a,input,select,textarea,label,summary,details")&&!String(getSelection?.()??""))run(row);}));
    rowClick("[data-row-item]",row=>GahlaActorSheet.#openItem.call(this,null,{dataset:{itemId:row.dataset.rowItem}}));
    rowClick("[data-row-expand]",row=>{const d=row.querySelector("details");if(d)d.open=!d.open;});
    root.querySelectorAll("[data-edit-array]").forEach(input=>input.addEventListener("change",async()=>{
      const collection=input.dataset.editArray;
      const index=Number(input.dataset.index);
      if(!["experiences","classFeatures"].includes(collection) || !Number.isInteger(index)) return;
      const values=[...(this.actor.system?.[collection]||[])];
      if(index<0 || index>=values.length) return;
      values[index]=String(input.value||"").trim();
      await this.actor.update({[`system.${collection}`]:values});
    }));
    root.querySelectorAll("[data-gahla-macro-action]").forEach(button=>{
      button.setAttribute("draggable","true");
      button.addEventListener("dragstart",event=>{
        const action=button.dataset.gahlaMacroAction;
        if(!action||!event.dataTransfer)return;
        const label=button.dataset.gahlaMacroLabel||`${this.actor.name}: ${action==="attack"?"atak":action==="spell"?"magia":"Gahla"}`;
        event.dataTransfer.setData("text/plain",JSON.stringify({type:"GahlaAction",actorUuid:this.actor.uuid,action,label}));
        event.dataTransfer.effectAllowed="copy";
      });
    });
    activate(this._activeTab||root.dataset.activeTab||"character");
    if(this._focusDevelopment){const input=[...root.querySelectorAll('[data-edit-array="'+this._focusDevelopment+'"]')].at(-1);requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{input?.scrollIntoView({block:"center"});input?.focus();})));this._focusDevelopment=null;}
    restoreApplicationScroll(this);
  }

  static async #durationRound(){try{await manualDurationRound146(this.actor);await this.render({force:true});}catch(e){ui.notifications.warn(e.message);}}
  static async #triggerFire(){try{await fireTrigger146(this.actor);await this.render({force:true});}catch(e){ui.notifications.warn(e.message);}}
  static async #triggerCancel(){try{await cancelTrigger146(this.actor);await this.render({force:true});}catch(e){ui.notifications.warn(e.message);}}
  static async #editPortrait(){
    if(!this.isEditable || !this.actor.isOwner)return;
    const picker=new foundry.applications.apps.FilePicker.implementation({
      type:"image",current:this.actor.img,document:this.actor,
      callback:async path=>{if(path && this.isEditable && this.actor.isOwner)await this.actor.update({img:path});}
    });
    await picker.browse();
  }
  static async #effect139(_e,t){try{await manageEffect139(this.actor,t.dataset.kind,t.dataset.id,t.dataset.operation);await this.render({force:true});}catch(error){ui.notifications.error(error.message);}}
  static async #changeLevel(_e,t){
 captureApplicationScroll(this);
 try{await changeLevel(this.actor,Number(t.dataset.delta),{confirm:({old,next,tierDrop})=>DialogV2.confirm({window:{resizable:true,title:'Obniżenie poziomu'},yes:{label:'Obniż poziom'},no:{label:'Zostaw poziom '+old},content:'<p>Obniżyć poziom z '+old+' na '+next+'?</p>'+(tierDrop?'<p>Tier też spadnie. Kupione talenty zostają, ale nie rozwiniesz ich ponad nowy Tier.</p>':'')}),announce:async level=>{await DialogV2.wait({window:{resizable:true,title:'Awans na poziom '+level},content:'<p>Postać zyskuje 1 punkt Szybkości, nowe Doświadczenie i nową Cechę Specjalną. Możesz je wpisać teraz albo później w zakładce Rozwój.</p>',buttons:[{action:'experience',label:'Dodaj Doświadczenie',callback:()=>{this._activeTab='development';this._focusDevelopment='experiences';}},{action:'feature',label:'Dodaj Cechę Specjalną',callback:()=>{this._activeTab='development';this._focusDevelopment='classFeatures';}},{action:'later',label:'Później',default:true}]});}});await this.render({force:true});}catch(error){ui.notifications.warn(error.message);}
 }
 static async #chooseArt(){try{const choice=await promptArt();if(choice){captureApplicationScroll(this);await chooseArt(this.actor,choice);await this.render({force:true});}}catch(error){ui.notifications.warn(error.message);}}
 static async #chooseWeaponKind(){try{captureApplicationScroll(this);if(await weaponKindDialog(this.actor))await this.render({force:true});}catch(error){ui.notifications.warn(error.message);}}
 static async #chooseMonk(){try{const type=await promptMonkWeapon();if(type){captureApplicationScroll(this);await chooseMonkWeapon(this.actor,type);await this.render({force:true});}}catch(error){ui.notifications.warn(error.message);}}
 static async #rollStat(_e,t){await this.actor.rollTest(t.dataset.stat);}
  static async #sheetTool(_e,t){const key=t.dataset.sheetTool;if(['audit','session','boss','library','npc','encounter'].includes(key)&&!game.user.isGM)return ui.notifications.warn('Narzędzie dostępne tylko MG.');return game.gahla.executeTool(key,this.actor.uuid);}
  static async #useActiveTalent(_e,t){return game.gahla.executeTool('talent',this.actor.uuid,t.dataset.itemId);}
  static async #toggleDarkness(){if(!game.user.isGM)return ui.notifications.warn('Oznaczenie Mroku ustala MG.');await this.actor.setFlag('gahla-resurrected','creatureOfDarkness',!this.actor.flags?.['gahla-resurrected']?.creatureOfDarkness);}
  static async #rollDerived(_e,t){const stat=t.dataset.stat;let againstCondition="";if(stat==='physicalResistance'&&fullForm119(this.actor)&&formRank119(this.actor,'Zmiennokształtny')>=2){const fd=await DialogV2.input({window:{resizable:true,title:'Zmiennokształtny: test Odporności'},content:'<label>Przeciw czemu?<select name="againstCondition"><option value="">Inny efekt</option><option value="prone">Powalenie (Ułatwienie)</option><option value="pushed">Pchnięcie (Ułatwienie)</option></select></label>',ok:{label:'Rzuć test'}});if(!fd)return;againstCondition=fd.againstCondition??"";}await this.actor.rollTest(stat,{label:`Odporność ${RESISTANCES[stat]??stat}`,againstCondition});}
  static async #spendFate(){if(await this.actor.spendFate())ui.notifications.info("Wydano Punkt Losu.");else ui.notifications.warn("Brak Punktów Losu.");}
  /** Przyciski − i + na szynie: Rany, HP albo Bariera. */
  static async #adjustResource(_e,t){
    const key=t.dataset.resource,delta=Number(t.dataset.delta||0);if(!["wounds","hp","barrier"].includes(key)||!delta)return;
    const {value,max}=this.actor.system.combat[key],next=Math.max(0,Number(value||0)+delta);
    captureApplicationScroll(this);
    await this.actor.update({[`system.combat.${key}.value`]:key==="hp"?Math.min(Number(max||0),next):next});
  }
  /** Liczba sztuk w ekwipunku, na przykład strzał. */
  static async #adjustQuantity(_e,t){
    const item=this.actor.items.get(t.dataset.itemId);if(!item)return;
    captureApplicationScroll(this);await item.update({"system.quantity":Math.max(0,Number(item.system.quantity??1)+Number(t.dataset.delta||0))});
  }
  static async #adjustFate(_e,t){
    const delta=Number(t.dataset.delta||0);if(!Number.isFinite(delta)||delta===0)return;
    const current=Math.max(0,Number(this.actor.system.fate?.personal||0));
    const next=Math.max(0,current+delta);
    captureApplicationScroll(this);
    await this.actor.update({"system.fate.personal":next});
  }
  static async #longRest(){const r=await this.actor.longRest();ui.notifications.info(`Długi odpoczynek: odzyskane Rany: ${r.heal}, Aura odnowiona.`);}
  static async #injury(_e,t){try{await injuryAction(this.actor,t.dataset.id,t.dataset.kind);}catch(e){ui.notifications.warn(e.message);}}
  static async #reload(_e,t){try{await reloadWeapon(this.actor,this.actor.items.get(t.dataset.itemId));}catch(e){ui.notifications.warn(e.message);}}
  static async #runecraft(){try{await rollRunecraft(this.actor);}catch(e){ui.notifications.warn(e.message);}}
  static async #bodyRune(_e,t){try{await setBodyRune(this.actor,this.actor.items.get(t.dataset.itemId));}catch(e){ui.notifications.warn(e.message);}}
  static async #awardSessionXP(){try{const root=this.element;this._xpDraft={label:"",amount:String(SESSION_XP)};await awardSessionXP(this.actor,root.querySelector('[data-session-name]').value,root.querySelector('[data-session-xp]').value);}catch(e){ui.notifications.warn(e.message);}}
  static async #undoPurchase(_e,t){try{if(await DialogV2.confirm({window:{resizable:true,title:'Cofnięcie zakupu'},yes:{label:'Cofnij zakup'},no:{label:'Zostaw zakup'},content:'<p>Cofnąć ostatni zakup i odzyskać jego EXP?</p>'}))await undoPurchase(this.actor,t.dataset.id);}catch(e){ui.notifications.warn(e.message);}}
  static async #levelUp(){await this.actor.applyLevelProgression(Number(this.actor.system.level||1));}
  static async #addExperience(){const arr=[...(this.actor.system.experiences||[]),""];await this.actor.update({"system.experiences":arr});}
  static async #customFeatures125(){await editFeatures125(this.actor);await this.render({force:true});}
  static async #addFeature(){const arr=[...(this.actor.system.classFeatures||[]),""];await this.actor.update({"system.classFeatures":arr});}
  static async #removeExperience(_e,t){const idx=Number(t.dataset.index),arr=[...(this.actor.system.experiences||[])];if(Number.isInteger(idx)&&idx>=0&&idx<arr.length&&await confirmTextRemoval("Doświadczenie",arr[idx])){arr.splice(idx,1);await this.actor.update({"system.experiences":arr});}}
  static async #removeFeature(_e,t){const idx=Number(t.dataset.index),arr=[...(this.actor.system.classFeatures||[])];if(Number.isInteger(idx)&&idx>=0&&idx<arr.length&&await confirmTextRemoval("Cechę Specjalną",arr[idx])){arr.splice(idx,1);await this.actor.update({"system.classFeatures":arr});}}
  static async #rollExperience(_e,t){const idx=Number(t.dataset.index);const exp=this.actor.system.experiences?.[idx];if(exp){const fd=await DialogV2.input({window:{resizable:true,title:'Test z Doświadczeniem'},content:'<label>Która cecha?<select name="stat">'+Object.entries(STAT_LABELS).map(([k,v])=>safeOption(k,v)).join('')+'</select></label>',ok:{label:'Rzuć test z Ułatwieniem'}});if(fd)await this.actor.rollTest(fd.stat,{label:'Doświadczenie: '+exp,advantage:true});}}
  static async #spellToHotbar(_e,t){const item=this.actor.items.get(t.dataset.itemId);if(!item)return;try{const m=await dropSpell146({actorUuid:this.actor.uuid,itemUuid:item.uuid});if(m)ui.notifications.info(`Dodano „${item.name}” do paska makr.`);}catch(error){ui.notifications.warn(error.message);}}
  static async #maneuverToHotbar(_e,t){const item=this.actor.items.get(t.dataset.itemId);if(!item)return;try{const m=await dropManeuver({actorUuid:this.actor.uuid,itemUuid:item.uuid});if(m)ui.notifications.info(`Dodano „${item.name}” do paska makr.`);}catch(error){ui.notifications.warn(error.message);}}
  static async #itemRoll(_e,t){const item=this.actor.items.get(t.dataset.itemId);if(item)await item.roll();}
  static async #openItem(_e,t){const item=this.actor.items.get(t.dataset.itemId);if(!item)return;const sheet=item.sheet||new GahlaItemSheet({document:item});await sheet.render({force:true});}
  static async #removeItem(_e,t){const item=this.actor.items.get(t.dataset.itemId);if(item&&await DialogV2.confirm({window:{resizable:true,title:"Usuwanie z karty"},yes:{label:`Usuń: ${item.name}`},no:{label:"Zostaw"},content:`<p>Usunąć <b>${foundry.utils.escapeHTML(item.name)}</b>?</p>`}))await item.delete();}
  static async #toggleEquip(_e,t){const item=this.actor.items.get(t.dataset.itemId);if(item)await equipItem(item);}
  static async #togglePrepared(_e,t){const item=this.actor.items.get(t.dataset.itemId);if(item)await togglePreparationPlan(item);}
  static async #toggleCondition(_e,t){await this.actor.toggleCondition(t.dataset.condition);}
  static async #openCreator(){await new GahlaCharacterCreator().render({force:true});}
  static async #openTalentTree(){
    try{const {GahlaTalentTree}=await import("./talent-tree.mjs");await new GahlaTalentTree({actor:this.actor}).render({force:true});}
    catch(err){console.error("[Gahla] talent tree failed",err);ui.notifications.error("Gahla: nie udało się otworzyć drzewka talentów. Szczegóły są w konsoli F12.");}
  }
  static async #openAbilityBuilder(_e,t){
    try{const {GahlaAbilityBuilder}=await import("./ability-builder.mjs");await new GahlaAbilityBuilder({actor:this.actor,mode:t?.dataset?.mode||"spell"}).render({force:true});}
    catch(err){console.error("[Gahla] ability builder failed",err);ui.notifications.error("Gahla: nie udało się otworzyć kreatora zdolności. Szczegóły są w konsoli F12.");}
  }
  static #importAbility(){
    try{
      // Keep the File picker inside the original user-activation event.
      openAbilityImport(this.actor);
    }catch(err){
      console.error("[Gahla] Ability Import",err);
      ui.notifications.warn("Gahla: nie udało się uruchomić importu. "+err.message);
    }
  }
  static async #moveShield(_e,t){
    const item=this.actor.items.get(t.dataset.itemId); if(!item||item.type!=="armor"||!item.system.isShield)return;
    try{await chooseShield(item);}catch(e){ui.notifications.warn(e.message);}
  }
  static async #editAbility(_e,t){
    const item=this.actor.items.get(t.dataset.itemId); if(!item||!["spell","maneuver"].includes(item.type)) return;
    try{const {GahlaAbilityBuilder}=await import("./ability-builder.mjs");await new GahlaAbilityBuilder({actor:this.actor,item,mode:item.type}).render({force:true});}
    catch(err){console.error("[Gahla] edit ability failed",err);ui.notifications.error("Gahla: nie udało się otworzyć kreatora do edycji. Szczegóły są w konsoli F12.");}
  }
  static async #useManeuver(_e,t){
    const maneuver=this.actor.items.get(t.dataset.itemId);
    return openManeuverDialog(this.actor,maneuver);
  }
  static async #npcBasicAttack(){
    if(!this.actor?.isNPC) return;
    const dice=Math.max(1,Number(this.actor.system.npc?.damageDice||1));
    const delay=Math.max(3,dice+1);
    let item=this.actor.items.find(i=>i.type==="weapon"&&i.getFlag?.("gahla-resurrected","npcBasicAttack"));
    const data={name:"Atak bazowy",type:"weapon",system:{damage:`${dice}k10`,damageType:"physical",delay,hands:1,penetration:0,equipped:true,traits:["Podstawowa"],description:"Bazowy atak przeciwnika. Możesz edytować go jak zwykłą broń."},flags:{"gahla-resurrected":{npcBasicAttack:true}}};
    if(item) await item.update({"name":data.name,"system.damage":data.system.damage,"system.delay":delay,"system.equipped":true});
    else [item]=await this.actor.createEmbeddedDocuments("Item",[data]);
    if(item) ui.notifications.info(`Gahla: ${this.actor.name} ma atak ${dice}k10, ${delay} OP.`);
  }
  static async #walka(_event,button){try{await combatPanelAction(this.actor,button.dataset.walka,this.element.querySelector('[data-walka-koszt]')?.value);}catch(error){ui.notifications.warn(error.message);}finally{refreshCombatPanels();}}
  static async #openTracker(){
    if(!trackerForGM())return;
    try{const {GahlaInitiativeTracker}=await import("./tracker.mjs");await new GahlaInitiativeTracker().render({force:true});}
    catch(err){console.error("[Gahla] tracker failed",err);ui.notifications.error("Gahla: nie udało się otworzyć trackera. Szczegóły są w konsoli F12.");}
  }
  static async #spendXp(_e,t){
    const offer=growthOffer(this.actor);
    const content='<p>Wybierz '+Number(offer.count)+' różne cechy.</p>'+offer.choices.map(c=>'<label><input type="checkbox" name="'+foundry.utils.escapeHTML(String(c.key))+'"> '+foundry.utils.escapeHTML(String(c.label))+' +'+Number(c.growth)+'</label>').join('<br>');
    const fd=await DialogV2.input({window:{resizable:true,title:"Rozwój cech"},position:{width:620,height:"auto"},content,ok:{label:"Kup przyrost cech za 50 EXP"}});if(!fd)return;
    try{await buyGrowth(this.actor,offer.choices.filter(c=>Boolean(fd[c.key])).map(c=>c.key));}catch(e){ui.notifications.warn(e.message);}
  }
  static async #attack(_e,t){ return openAttackAction(this.actor,t?.dataset?.itemId); }

  static async #hands136(){try{return await handsDialog136(this.actor);}catch(error){ui.notifications.warn(error.message);}}
  static async #castSpell(){ return openSpellAction(this.actor); }
  static async #studioShare(){ const {openShareLinkDialog}=await import("./web-studio-sync.mjs"); return openShareLinkDialog(this.actor); }
  static async #studioInbox(){ const {openStudioInbox}=await import("./web-studio-sync.mjs"); return openStudioInbox(); }
}

const ELEMENT_NAMES=Object.fromEntries(Object.entries(ELEMENTS).map(([k,v])=>[k,v.label]));
const STAT_CHOICES=Object.fromEntries(["zyw","sf","zr","per","er","um","og","wia"].map(k=>[k,STAT_FULL_LABELS[k]]));
/** Puste pole znika od razu, wpisany tekst dopiero po potwierdzeniu. */
const confirmTextRemoval=(what,text)=>!String(text||"").trim()||DialogV2.confirm({window:{resizable:true,title:`Usuwanie: ${what}`},yes:{label:`Usuń ${what}`},no:{label:"Zostaw"},content:`<p>Usunąć „${foundry.utils.escapeHTML(String(text))}”?</p>`});
const itemChoices=system=>({damageType:choiceList(DAMAGE_NAMES,system.damageType),category:choiceList(TALENT_CATEGORY_LABELS,system.category,{empty:"Nie wybrano"}),runeStat:choiceList(STAT_CHOICES,system.runeStat),runeResistance:choiceList(RESIST_NAMES,system.runeResistance),
  ...Object.fromEntries(["element","runeElement","armorElementResistance"].map(k=>[k,choiceList(ELEMENT_NAMES,system[k],{key:v=>elementKey(v)??v})]))});

export class GahlaItemSheet extends HandlebarsApplicationMixin(ItemSheetV2){
  static DEFAULT_OPTIONS={classes:["gahla","sheet","item"],tag:"form",position:{width:860,height:760},form:{submitOnChange:true,closeOnSubmit:false},window:{resizable:true,icon:"fas fa-scroll"},actions:{approveRisk:GahlaItemSheet.#approveRisk,processSource:GahlaItemSheet.#processSource,chooseCraft:GahlaItemSheet.#chooseCraft,craftTest:GahlaItemSheet.#craftTest,configureSource:GahlaItemSheet.#configureSource,deleteItem:GahlaItemSheet.#deleteItem,roll:GahlaItemSheet.#roll,equip:GahlaItemSheet.#equip,prepare:GahlaItemSheet.#prepare,openBuilder:GahlaItemSheet.#openBuilder,toggleAspect:GahlaItemSheet.#toggleAspect,recalculate:GahlaItemSheet.#recalculate,setShieldLocation:GahlaItemSheet.#setShieldLocation}}
  static PARTS={form:{template:"systems/gahla-resurrected/templates/item/item-sheet.hbs",scrollable:[""]}};
  async _prepareContext(){
    captureApplicationScroll(this);
    const context=await super._prepareContext();
    const system=this.item.system;
    const spellAspects=SPELL_ASPECTS.map(a=>({...a,selected:(system.aspects||[]).includes(a.name)}));
    const maneuverAspects=MANEUVER_ASPECTS.map(a=>({...a,selected:(system.aspects||[]).includes(a.name)}));
    const runes=RUNE_TYPES.map(r=>({...r,selected:(system.runes||[]).includes(r.name)}));
    const locations=ARMOR_LOCATIONS;
    const maneuver=maneuverDisplay(system||{});
    const maneuverView={...maneuver,changes:maneuverChanges(maneuver)};
    const type=this.item.type;
    const typeLabel={weapon:"Broń",armor:"Pancerz / tarcza",talent:"Talent",spell:"Zaklęcie / cud",maneuver:"Manewr",rune:"Runa",powerSource:"Źródło Mocy",equipment:"Ekwipunek"}[type]||type;
    const embedded=Boolean(this.item.parent);
    const canEquip=embedded&&["weapon","armor","powerSource","equipment"].includes(type);
    const canPrepare=embedded&&["spell","maneuver"].includes(type);
    const canUse=embedded&&["weapon","spell","maneuver"].includes(type);
    return {...context,fourHands:fourHands133(this.item),magic120:this.item.flags?.["gahla-resurrected"]?.magic120,craftItem:this.item.name==="Rzemieślnik (wybrany fach)",craftView:craftProfile120(this.item),weaponProfiles:Object.entries({...WEAPON_PROFILES,...Object.fromEntries(Object.entries(RANGED120).map(([k,v])=>[k,v.name]))}).map(([id,label])=>({id,label})),isGM:game.user.isGM,monkItem:this.item.name==="Szkolenie Mnicha",magicAspects:(this.item.flags?.["gahla-resurrected"]?.magic120?.aspects??[]).map(a=>({label:a.label,details:aspectDetails(a),proposal:a.proposal})),owner:this.item.parent?.name??"",useLabel:{weapon:"Atakuj",spell:"Rzuć zaklęcie",maneuver:"Wykonaj manewr"}[type]??"",customRisk:type==="spell"&&Number(readSpellState122(this.item)?.risks?.r_custom_cost)>0,choices:itemChoices(system),monkWeaponLabel:WEAPON_PROFILES[system.monkWeaponType]??"Nie wybrano",item:this.item,system,type,typeLabel,isEditable:this.isEditable,embedded,canEquip,canPrepare,canUse,
      spellAspects,maneuverAspects,runes,metals:METALS,locations,maneuverView,woundProfiles:WOUND_PROFILE_OPTIONS,effectRules:type==="spell"?spellEffectList(this.item):[],
      runesText:(system.runes||[]).join(", "),traitsText:(system.traits||[]).join(", ")};
  }
  async _onRender(context,options){
    await super._onRender(context,options);
    restoreApplicationScroll(this);
  }
  _processFormData(event,form,formData){
    const data=super._processFormData(event,form,formData);
    return normalizeItemSubmitData(this.item.type,data,this.item.system);
  }
  static async #deleteItem(){
    const item=this.item;if(!item)return;
    const place=item.parent?`z karty: ${item.parent.name}`:"z biblioteki świata";
    const ok=await DialogV2.confirm({window:{resizable:true,title:"Usuwanie przedmiotu"},yes:{label:`Usuń: ${item.name}`},no:{label:"Zostaw"},content:`<p>Usunąć <b>${foundry.utils.escapeHTML(item.name)}</b> ${foundry.utils.escapeHTML(place)}?</p><p>Tego nie można cofnąć.</p>`});
    if(!ok)return; await item.delete(); await this.close();
  }
  static async #roll(){await this.item.roll();}
  static async #openBuilder(){
    if(!["spell","maneuver"].includes(this.item.type)) return;
    try{
      const {GahlaAbilityBuilder}=await import("./ability-builder.mjs");
      await new GahlaAbilityBuilder({actor:this.item.parent,item:this.item,mode:this.item.type}).render({force:true});
    }catch(err){
      console.error("[Gahla] item ability editor failed",err);
      ui.notifications.error("Gahla: nie udało się otworzyć kreatora do edycji. Szczegóły są w konsoli F12.");
    }
  }
  static async #equip(){await equipItem(this.item);}
  static async #prepare(){await togglePreparationPlan(this.item);}
  static async #approveRisk(){try{await approveRisk122(this.item);await this.render({force:true});}catch(e){ui.notifications.warn(e.message);}}
  static async #processSource(){try{await processSource120(this.item);await this.render({force:true});}catch(e){ui.notifications.warn(e.message);}}
  static async #chooseCraft(){try{await chooseCraft120(this.item);await this.render({force:true});}catch(e){ui.notifications.warn(e.message);}}
  static async #craftTest(){const p=craftProfile120(this.item);if(!p.craft||!this.item.parent)return ui.notifications.warn('Wybierz fach i umieść talent na postaci.');const fd=await DialogV2.input({window:{resizable:true,title:'Test fachu: '+p.craft},content:'<label>Cecha<select name="stat"><option value="sf">SF</option><option value="zr">ZR</option><option value="er">ER</option><option value="um">UM</option><option value="wia">WIA</option></select></label>',ok:{label:'Rzuć test'}});if(fd)await this.item.parent.rollTest(fd.stat,{craft:p.craft,label:p.craft});}
  static async #configureSource(){await configureSource(this.item);}
  static async #toggleAspect(_e,t){const name=t.dataset.aspect;const current=[...(this.item.system.aspects||[])];const next=current.includes(name)?current.filter(x=>x!==name):[...current,name];await this.item.update({"system.aspects":next});}
  static async #recalculate(){
    if(this.item.type!=="spell" && this.item.type!=="maneuver") return;
    if(this.item.type==="spell"){await this.item.update(spellPatch122(this.item));return ui.notifications.info("Przeliczono koszt i OP. Jeśli czegoś brakuje, uzupełnij to w kreatorze.");}
    if(this.item.type==="maneuver") ui.notifications.info("Gahla: zapisano aspekty manewru. Koszt własnych efektów ustala MG.");
  }
  static async #setShieldLocation(){try{await chooseShield(this.item);}catch(e){ui.notifications.warn(e.message);}}
}

export function registerStatusEffects(){
  const icons={prone:"icons/svg/falling.svg",bleeding:"icons/svg/blood.svg",poisoned:"icons/svg/poison.svg",frightened:"icons/svg/terror.svg",stunned:"icons/svg/daze.svg",blind:"icons/svg/blind.svg",frozen:"icons/svg/frozen.svg",shocked:"icons/svg/daze.svg",auraWeak:"icons/svg/lightning.svg",burning:"icons/svg/fire.svg",asleep:"icons/svg/sleep.svg",fatigued:"icons/svg/downgrade.svg",slowed:"icons/svg/hourglass.svg",hasted:"icons/svg/wingfoot.svg"};
  // Foundry V12+ expects CONFIG.statusEffects to be an ARRAY of {id,name,img}. Core code
  // (Token HUD, Actor#toggleStatusEffect, ActiveEffect.fromStatusEffect) calls .find()/iterates it,
  // so converting it to a keyed object breaks the HUD. Append Gahla statuses, keep core ones.
  const current=CONFIG.statusEffects;
  const list=Array.isArray(current)?current:Object.entries(current||{}).map(([id,value])=>({id,...value}));
  for(const [key,v] of Object.entries(CONDITIONS)){
    const id=`gahla-${key}`,entry={id,name:v.label,img:icons[key]||"icons/svg/question-mark.svg"};
    const index=list.findIndex(e=>e?.id===id);
    if(index>=0)list[index]={...list[index],...entry};else list.push(entry);
  }
  CONFIG.statusEffects=list;
}


export function registerChatActions(){
  Hooks.on("renderChatMessageHTML",filterContextButtons);
  // One delegated listener for all Gahla chat-card buttons. Ignore every other data-action
  // in the UI (core and other applications) and swallow double clicks while a button's
  // previous click is still being resolved (prevents e.g. applying the same damage twice).
  const busy=new WeakSet();
  document.addEventListener("click",async event=>{
    const button=event.target?.closest?.("[data-action]"); if(!button)return;
    const action=button.dataset.action;
    if(!action?.startsWith("gahla-"))return;
    if(busy.has(button))return;
    busy.add(button);
    try{await handleGahlaChatAction(button,action);}
    catch(e){console.error("[Gahla] chat action",action,e);ui.notifications.warn(e.message);}
    finally{busy.delete(button);}
  });
}

/** Czar zapisany na karcie czatu. Zastępuje usunięty zwój i czar z Triggera. */
const spellSnapshot=cast=>cast?.system&&cast.name?{name:cast.name,uuid:"",system:cast.system}:null;
async function handleGahlaChatAction(button,action){
  {
    try{if(await handleDamageCard(button))return;}catch(e){ui.notifications.warn(e.message);return;}
    if(action?.startsWith("gahla-auto-")){try{await handleContextAction(button);}catch(e){ui.notifications.warn(e.message);}return;}
    if(action==="gahla-apply-damage"){
      const actor=await fromUuid(button.dataset.actor); if(actor) await actor.applyDamage(Number(button.dataset.damage||0),{damagePipeline:true,wounds:Number(button.dataset.wounds||0),lwBonus:Number(button.dataset.lwBonus||0),source:button.dataset.source||"czat",lingeringProfile:button.dataset.lwProfile||"none",lingeringLocation:button.dataset.lwLocation||"body",lingeringElement:button.dataset.lwElement||"",successType:button.dataset.lwSuccess||"normal"});
    }
    if(action==='gahla-form-bleeding119'){try{await resolveFormBleeding119(game.messages.get(button.closest('[data-message-id]')?.dataset.messageId));}catch(error){ui.notifications.warn(error.message);}return;}
    if(action==='gahla-gida119'){try{await resolveInfusion119(game.messages.get(button.closest('[data-message-id]')?.dataset.messageId));}catch(error){ui.notifications.warn(error.message);}return;}
    if(action==="gahla-injury-apply"){const actor=await fromUuid(button.dataset.actor);try{await injuryAction(actor,button.dataset.injury,"apply");}catch(e){ui.notifications.warn(e.message);}return;}
    if(action==="gahla-fate-test"){
      const actor=await fromUuid(button.dataset.actor); if(!actor||!(await actor.spendFate())) return;
      await actor.rollTest(button.dataset.stat,{casting:button.dataset.casting==="true",actingLocation:button.dataset.actingLocation,movement:button.dataset.movement==="true",modifier:Number(button.dataset.modifier||0),advantage:button.dataset.advantage==="true",disadvantage:button.dataset.disadvantage==="true",label:button.dataset.label,promptModifier:false});
    }
    if(action==="gahla-fate-attack"){
      const message=game.messages.get(button.closest('[data-message-id]')?.dataset.messageId),attack=message?.flags?.['gahla-resurrected']?.attack;
      const attacker=await fromUuid(button.dataset.actor),target=await fromUuid(button.dataset.target),weapon=await fromUuid(button.dataset.weapon),maneuver=button.dataset.maneuver?await fromUuid(button.dataset.maneuver):null;
      if(!attacker||!target||!weapon||!attacker.isOwner||!attack?.declaredDefense)return;
      const shared=await import('./wiele-celow.mjs'),sharedCards=shared.sharedAttackCards(message.id);
      if(attacker.flags?.['gahla-resurrected']?.attacks?.[message.id]?.damageRolled||attacker.flags?.['gahla-resurrected']?.attacks?.[message.id]?.weaveDone||shared.sharedDamageRolled(attacker,message.id))return;
      if(!(await attacker.spendFate()))return;
      await attacker.rollAttack(target,weapon,{modifier:Number(button.dataset.modifier||0),calledShot:button.dataset.calledShot==="true",calledShotLocation:button.dataset.calledShotLocation||"body",advantage:button.dataset.advantage==="true",disadvantage:button.dataset.disadvantage==="true",promptModifier:false,maneuver,free:true,actingLocation:attack.actingLocation,aimSegments:Number(attack.aiming?.segments||0),sequence:attack.sequence,sequence119Previous:attack.sequence119Previous,promoteSequenceBonus:attack.promoteSequenceBonus,declaredSpirit:attack.spirit,declaredShots:attack.shots,special:attack.special,offhand:attack.dual?.id??"",extraTargets:attack.extraTargets,damageShare:attack.damageShare??1,sharedRoll:attack.ownRoll?{messageId:attack.sharedFrom}:null,declaredDefense:{...attack.declaredDefense,parryChat:null}});
      await attacker.update({["flags.gahla-resurrected.attacks."+message.id]:{damageRolled:true,replaced:true}});
      await shared.replaceSharedCards(attacker,sharedCards);
    }
    if(action==="gahla-fate-damage"){
      const attacker=await fromUuid(button.dataset.attacker),target=await fromUuid(button.dataset.target),weapon=await fromUuid(button.dataset.weapon),maneuver=button.dataset.maneuver?await fromUuid(button.dataset.maneuver):null; if(!attacker||!target||!weapon||!(await attacker.spendFate())) return;
      const damageMessage=game.messages.get(button.closest('[data-message-id]')?.dataset.messageId);
      await attacker.rollDamageAgainst(target,weapon,{...damageMessage?.flags?.['gahla-resurrected']?.damage?.attackContext,bonus:button.dataset.bonus==="true",criticalSuccess:button.dataset.critical==="true",location:button.dataset.location,roll:Number(button.dataset.roll||100),maneuver},{singleAttackFlat146:damageMessage?.flags?.['gahla-resurrected']?.damage?.singleAttackFlat146,maneuver,damageDice:Number(button.dataset.damageDice||0),penetration:Number(button.dataset.penetration||0),applyProne:button.dataset.prone==="true",skipAuraPrompt:true,auraSpent:Number(button.dataset.auraSpent||0),auraDiceReduced:Number(button.dataset.auraDiceReduced||0),auraDicePerPoint:Number(button.dataset.auraDicePerPoint||1)});
    }
    if(action==='gahla-hail-dodge'){await (await import('./wiele-celow.mjs')).handleHail(button);return;}
    if(action==='gahla-weave-cast'){try{await handleWeave(button);}catch(error){ui.notifications.warn(error.message);}return;}
    if(await handleHealing124(button))return;
    if(action==='gahla-duration-round'){await manualDurationRound146(await fromUuid(button.dataset.actor));return;}
    if(await handleTrigger146(button))return;
    if(await handleBarrier123(button))return;
    if(await handleSpellCondition(button))return;
    if(action==="gahla-desperate-cast"){
      const messageId=button.closest("[data-message-id]")?.dataset.messageId;
      const origMsg=game.messages.get(messageId), origCast=origMsg?.flags?.["gahla-resurrected"]?.spellCast;
      const actor=await fromUuid(button.dataset.actor), spell=await fromUuid(button.dataset.spell)??spellSnapshot(origCast);
      if(!actor||!spell||!origCast)return;
      if(!actor.isOwner&&!game.user.isGM)return;
      if(messageId&&actor.flags?.["gahla-resurrected"]?.attacks?.[messageId]?.desperateUsed)return ui.notifications.warn("Desperacka Inkantacja została już wykorzystana dla tego rzutu.");
      if(!(await actor.spendFate()))return;
      if(messageId)await actor.update({[`flags.gahla-resurrected.attacks.${messageId}.desperateUsed`]:true});
      const halfDown=(v)=>Math.max(1,Math.floor(Number(v||0)/2));
      const origSys=structuredClone(origCast.system??spell.system);
      const dmgStr=String(origSys.damage||"").trim();
      const dmgMatch=dmgStr.toLowerCase().replace(/d/g,"k").match(/^(\d+)k(\d+)(?:\s*([+-])\s*(\d+))?$/);
      let halfDmgStr=dmgStr;
      if(dmgMatch){
        const totalDice=Number(dmgMatch[1])+Number(origSys.damageBonusDice||0);
        const halfDice=totalDice>0?halfDown(totalDice):0;
        const flatPart=dmgMatch[4]?Math.floor(Number(dmgMatch[4])/2):0;
        halfDmgStr=halfDice>0?`${halfDice}k${dmgMatch[2]}${flatPart?`${dmgMatch[3]}${flatPart}`:""}`:"";
        origSys.damageBonusDice=0;
      }else if(Number(origSys.damageBonusDice||0)>0){
        origSys.damageBonusDice=halfDown(origSys.damageBonusDice);
      }
      origSys.damage=halfDmgStr;
      if(Number(origSys.penetration||0)>0)origSys.penetration=halfDown(origSys.penetration);
      const halfStatChar=Math.floor(Number(button.dataset.statchar||0)/2);
      const halfState=structuredClone(origCast.state??{});
      if(Number(halfState.barrier||0)>0)halfState.barrier=halfDown(halfState.barrier);
      const halfHealing=origCast.healing?.base>0?{base:halfDown(origCast.healing.base),bonus:Math.floor(Number(origCast.healing.bonus||0)/2)}:{base:0,bonus:0};
      const targetUuid=button.dataset.target||origCast.target||"";
      const target=targetUuid?await fromUuid(targetUuid):actor.getTokenTargetActor?.();
      const esc=v=>foundry.utils.escapeHTML(String(v??""));
      const dmgBtn=halfDmgStr&&target?`<button type="button" data-action="gahla-spell-damage" data-attacker="${esc(actor.uuid)}" data-target="${esc(target.uuid)}" data-spell="${esc(spell.uuid)}" data-bonus="false" data-critical="false" data-roll="50" data-statchar="${Number(halfStatChar)}">Rzuć obrażenia (${esc(halfDmgStr)})</button>`:"";
      const healBtn=halfHealing.base>0&&(origCast.healingTarget||target)?`<button type="button" data-action="gahla-spell-heal">Lecz ${halfHealing.base} Ran${halfHealing.bonus?` +${halfHealing.bonus} Święte Dłonie`:""}</button>`:"";
      const barrierBtn=Number(halfState.barrier||0)>0&&(origCast.barrierTarget||target)?`<button type="button" data-action="gahla-spell-barrier">Nałóż Barierę ${Number(halfState.barrier)}</button>`:"";
      const nonNumericNote=!dmgBtn&&!healBtn&&!barrierBtn?`<p class="gahla-note">Efekty nieliczbowe (stany, premie, utrudnienia) — rozstrzygnięcie połowy mocy po stronie MG.</p>`:"";
      await ChatMessage.create({
        speaker:ChatMessage.getSpeaker({actor}),
        content:`<div class="gahla-chat"><h3>${foundry.utils.escapeHTML(spell.name)} — Desperacka Inkantacja (½ mocy)</h3><p>Wydano <b>1 Punkt Losu</b>. Efekt wchodzi z połową mocy (bez punktów jakości).</p>${nonNumericNote}${dmgBtn}${healBtn}${barrierBtn}</div>`,
        flags:{"gahla-resurrected":{spellCast:{healing:halfHealing,healingTarget:origCast.healingTarget??target?.uuid,barrierTarget:origCast.barrierTarget??target?.uuid,name:spell.name,success:true,desperate:true,effectRules:origCast.effectRules??{},system:origSys,state:halfState,qualityPoints:0,target:target?.uuid,attacker:actor.uuid}}}
      });
      return;
    }
    if(action==="gahla-spell-damage"){
      const triggerCast146=game.messages.get(button.closest('[data-message-id]')?.dataset.messageId)?.flags?.['gahla-resurrected']?.spellCast;
      const attacker=await fromUuid(button.dataset.attacker),target=await fromUuid(button.dataset.target),spell=await fromUuid(button.dataset.spell)??spellSnapshot(triggerCast146); if(attacker&&target&&spell){
        if(!attacker.isOwner&&!game.user.isGM)return;
        const messageId=button.closest("[data-message-id]")?.dataset.messageId;
        if(messageId&&attacker.flags?.["gahla-resurrected"]?.attacks?.[messageId]?.damageRolled)return ui.notifications.warn("Ta karta została już wykorzystana lub zastąpiona przerzutem.");
        const cast=game.messages.get(messageId)?.flags?.["gahla-resurrected"]?.spellCast?.system??spell.system;
        const fakeWeapon={name:spell.name,system:{...cast,magical:true,damageType:cast.damageType||spellDamageType(spell.system.school||attacker.system.archetype),flatDamage:Number(cast.flatDamage||0)+Number(button.dataset.statchar||0)}};
        const damageResult=await attacker.rollDamageAgainst(target,fakeWeapon,{success:true,bonus:button.dataset.bonus==="true",criticalSuccess:button.dataset.critical==="true",location:"body",roll:Number(button.dataset.roll||100)},{isSpell:true});
        if(damageResult&&messageId)await attacker.update({[`flags.gahla-resurrected.attacks.${messageId}`]:{damageRolled:true}});
      }
    }
    if(action==="gahla-parry"){
      ui.notifications.warn("Parowanie trzeba zadeklarować przed rzutem trafienia. Rozpocznij nowy atak.");
    }
    if(action==="gahla-tracker-reaction"){
      const actor=await fromUuid(button.dataset.actor); if(actor) await actor.trackerReaction(Number(button.dataset.cost||4));
    }
    if(action==="gahla-free-counterattack"){
      const defender=await fromUuid(button.dataset.defender),attacker=await fromUuid(button.dataset.attacker),weapon=await fromUuid(button.dataset.weapon); if(defender&&attacker&&weapon) await defender.rollAttack(attacker,weapon,{free:true});
    }
    if(action==="gahla-break-armor")return ui.notifications.warn("Pełne zniszczenie pancerza nie anuluje Ran. Stara karta jest nieaktualna.");
    if(action==="gahla-save-armor"){
      const actor=await fromUuid(button.dataset.actor); const loc=button.dataset.location; if(!actor||!loc)return;
      const armor=actor.activeArmor.find(i=>i.system.isShield ? shieldCovers(i,loc) : Number(i.system.locations?.[loc]||0)>0); if(!armor)return ui.notifications.warn("Brak pancerza na tej lokacji.");
      const isShield=Boolean(armor.system.isShield); const current=isShield?Number(armor.system.armor||0):Number(armor.system.locations?.[loc]||0);
      if(current<=0)return ui.notifications.warn("Ta część pancerza nie ma już pancerza do uszkodzenia.");
      const nextArmor=Math.max(0,current-1);
      await armor.update(isShield?{"system.armor":nextArmor}:{[`system.locations.${loc}`]:nextArmor});
      const damage=Number(button.dataset.damage||0); const woundsToApply=Number(button.dataset.woundsToApply||0);
      await actor.applyDamage(damage,{damagePipeline:true,wounds:woundsToApply,lwBonus:Number(button.dataset.lwBonus||0),source:`Uszkodzenie pancerza — ${action}`,lingeringProfile:button.dataset.lwProfile||"none",lingeringLocation:button.dataset.lwLocation||loc||"body",lingeringElement:button.dataset.lwElement||"",successType:button.dataset.lwSuccess||"normal"});
    }
    if(action==="gahla-damage"){
      const attacker=await fromUuid(button.dataset.attacker),target=await fromUuid(button.dataset.target),weapon=await fromUuid(button.dataset.weapon),maneuver=button.dataset.maneuver?await fromUuid(button.dataset.maneuver):null; if(attacker&&target&&weapon) await attacker.rollDamageAgainst(target,weapon,{success:true,bonus:button.dataset.bonus==="true",criticalSuccess:button.dataset.critical==="true",location:button.dataset.location,roll:Number(button.dataset.roll||100),maneuver},{maneuver});
    }
    if(action==="gahla-bonus-dialog"){
      const attacker=await fromUuid(button.dataset.attacker),target=await fromUuid(button.dataset.target),weapon=await fromUuid(button.dataset.weapon),maneuver=button.dataset.maneuver?await fromUuid(button.dataset.maneuver):null;if(!attacker||!target||!weapon)return;
      const allocation=await promptAttackBonusAllocation(Number(button.dataset.points||0),{location:button.dataset.critical==="true"?button.dataset.location:""});
      if(!allocation)return;
      await attacker.rollDamageAgainst(target,weapon,{criticalSuccess:button.dataset.critical==="true",bonus:button.dataset.bonus==="true",location:allocation.location||button.dataset.location,roll:Number(button.dataset.roll||100),maneuver},{damageDice:allocation.damageDice,penetration:allocation.penetration,applyProne:allocation.prone,maneuver});
    }
  }
}
