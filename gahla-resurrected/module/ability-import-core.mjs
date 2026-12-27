import {calculateActorAbility} from "./ability-automation.mjs";
import {spellItemSystem,maneuverItemSystem} from "./ability-builder.mjs";
import {weaponMinimumDelay} from "./maneuver-rules.mjs";

const NS="gahla-resurrected";
const MAX_FILE_BYTES=256*1024;

/**
 * Import only data needed to rebuild an Item. Do not inherit ID, ownership,
 * approval flags, prepared state or computed costs from an untrusted JSON file.
 */
export function parseAbilityExport(input,{maxBytes=MAX_FILE_BYTES}={}){
  let raw=input;
  if(typeof input==="string"){
    if(new TextEncoder().encode(input).length>maxBytes)throw Error("Plik JSON przekracza limit 256 KB.");
    try{raw=JSON.parse(input.replace(/^\uFEFF/,""));}catch{throw Error("Niepoprawny plik JSON.");}
  }
  if(!raw||typeof raw!=="object"||Array.isArray(raw))throw Error("Plik nie zawiera przedmiotu Foundry.");
  if(!["spell","maneuver"].includes(raw.type))throw Error("Wybierz przedmiot typu spell lub maneuver z Kreatora Zdolności.");
  if(!raw.system||typeof raw.system!=="object"||Array.isArray(raw.system))throw Error("Brak danych system przedmiotu.");
  if(typeof raw.system.builderState!=="string"||!raw.system.builderState.trim())throw Error("Brak system.builderState. Eksportuj plik funkcją »Eksport do Foundry«.");
  let state;
  try{state=JSON.parse(raw.system.builderState);}catch{throw Error("Uszkodzony system.builderState.");}
  if(!state||typeof state!=="object"||Array.isArray(state)||state.mode!==raw.type)
    throw Error("Typ i konstrukcja zdolności są niezgodne.");

  // GM Custom rules are not safe to approve by importing an external file.
  // Foundry has a separate GM-authorized workflow for creating these modifiers.
  if((Array.isArray(state.gmCustom)&&state.gmCustom.length>0)||
      Number(state.customCost||0)!==0||Number(state.customStars||0)!==0)
    throw Error("Eksport zawiera GM Custom / własny efekt. Ustal go z MG w kreatorze Foundry — importer nie przenosi automatycznie takich modyfikatorów.");
  if(state.gmCustom!=null&&!Array.isArray(state.gmCustom))throw Error("Niepoprawne pole gmCustom.");

  const originalDraft=raw.flags?.[NS]?.creatorDraftV1;
  if(originalDraft?.hybridExchange||originalDraft?.maneuver?.gmStars||
     originalDraft?.spell?.gmComplexity||originalDraft?.spell?.gmFinal||
     originalDraft?.spell?.customCost||originalDraft?.maneuver?.creativeCost)
    throw Error("Plik zawiera ustawienia hybrydowe lub niestandardowe decyzje MG, które wymagają osobnego zatwierdzenia.");

  const name=String(raw.name??state.name??"").trim();
  if(!name||name.length>160)throw Error("Nazwa zdolności musi mieć od 1 do 160 znaków.");
  const safe={...state,name,gmCustom:[],customCost:0,customStars:0};
  delete safe.calculated;
  delete safe.reservationItemId;
  delete safe.sourceId;
  return {type:raw.type,name,state:safe,originalSourceId:String(state.sourceId??""),format:raw.flags?.[NS]?.creatorContract??null};
}

export function equippedAbilityWeapons(actor){
  return Array.from(actor?.items?.contents??actor?.items??[])
    .filter(item=>item?.type==="weapon"&&item.system?.equipped===true);
}

function traitsOf(weapon){
  return Array.from(weapon.system?.traits??[]).map(value=>String(value).toLocaleLowerCase("pl").normalize("NFD").replace(/[\u0300-\u036f]/g,""));
}

export function bindManeuverWeapon(state,weapon){
  if(!weapon||weapon.type!=="weapon"||!weapon.system?.equipped)throw Error("Wybierz wyposażoną broń tej postaci.");
  const formula=String(weapon.system?.damage??"").replace(/\s+/g,"");
  const dice=/^(\d+)k10(?:[+-]\d+)?$/i.exec(formula);
  if(!dice)throw Error("Wybrana broń musi mieć obrażenia k10 (np. 5k10).");
  const traits=traitsOf(weapon),hands=Number(weapon.system?.hands??1);
  const capable=hands>=1.5||traits.some(t=>/(?:^|\W)(?:2[\s-]?reczna|1[,.]5[\s-]?reczna)/.test(t));
  if(state.twoHanded&&!capable)throw Error("Ten manewr wymaga użycia obu rąk, ale wskazana broń nie ma takiej opcji.");
  return {...state,weaponId:weapon.id,w_name:weapon.name,
    w_op:Math.max(1,Number(weapon.system?.delay??4)),
    w_dmg:Number(dice[1]),w_hands:hands,
    w_min_op:weaponMinimumDelay(weapon),
    weaponHeavy:traits.some(t=>t.includes("ciezka")),
    weaponTwoHandCapable:capable};
}

/**
 * Shared by importer UI and unit tests; all costs and overlay fields
 * come from the canonical Foundry calculator/builders.
 */
export function prepareAbilityImport(exported,actor,{weapon=null}={}){
  if(!actor?.system)throw Error("Import wymaga karty postaci.");
  const parsed=typeof exported==="string"||!exported?.state?parseAbilityExport(exported):exported;
  const {type,name}=parsed;
  const warnings=[];
  let state={...parsed.state};
  if(type==="spell"){
    delete state.scroll; // Zwoje wydaje MG.
    // Access Tier comes from the receiving actor, never from the external file.
    state.magicAccessTier=Number(actor.system?.derived?.tier??state.tier);
    // Existing auto-selection of equipped Power Source stays authoritative.
    if(parsed.originalSourceId)warnings.push("Źródło Mocy zostanie dobrane z wyposażenia postaci.");
  }else{
    state=bindManeuverWeapon(state,weapon);
  }
  const calc=calculateActorAbility(state,actor,{customRiskApproval:null});
  if(!calc.valid)throw Error("Nie można zaimportować zdolności: "+calc.errors.join("; "));
  if(type==="maneuver"&&(!calc.balanced||!calc.hasModification))
    throw Error("Manewr jest niezbilansowany lub nie zawiera modyfikacji.");

  warnings.push(...calc.warnings);
  if(type==="spell"&&calc.customRiskPending)warnings.push("Własne Ryzyko wymaga zatwierdzenia MG na karcie czaru przed użyciem.");

  const system=type==="spell"?spellItemSystem(state,calc):maneuverItemSystem(state,calc);
  system.prepared=false;
  const data={
    name,type,
    img:type==="spell"?"icons/svg/book.svg":"icons/svg/sword.svg",
    system,
    flags:{[NS]:{
      customRiskApproval122:null,
      abilityImportedFromHTML:true
    }}
  };
  const summary=type==="spell"
    ?{complexity:calc.complexityCost,limit:calc.maxCost,finalCost:calc.finalCost,op:calc.op,tier:Number(state.tier)}
    :{stars:calc.stars,paid:calc.totalPaid,damageDelta:calc.damageDiceDelta,delayDelta:calc.delayDelta,
      weapon:weapon?.name||"",aura:Number(state.pay_aura||0),op:calc.finalOp};
  return {data,summary,warnings:[...new Set(warnings)],state,calc};
}
