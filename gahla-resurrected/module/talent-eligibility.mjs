import { ARCHETYPE_TALENTS } from "./content.mjs";

// Locale-aware lowercasing is comparatively slow and is called for every talent on every
// derived-data pass; the set of distinct strings is small, so memoise it (bounded).
const NORM_CACHE=new Map();
const norm=s=>{const key=String(s??"");let v=NORM_CACHE.get(key);if(v===undefined){v=key.toLocaleLowerCase("pl");if(NORM_CACHE.size>5000)NORM_CACHE.clear();NORM_CACHE.set(key,v);}return v;};
const ALL_ARCHETYPES=["wojownik","lowca","bestia","polmag","kaplan"];
const ARCH_WORDS=[
  ["wojownik","wojownik"],["łowca","lowca"],["lowca","lowca"],["bestia","bestia"],
  ["półmag","polmag"],["polmag","polmag"],["mag","polmag"],["kapłan","kaplan"],["kaplan","kaplan"]
];

export function talentAllowedForRace(talent,species){
  const req=norm(talent?.requirements);
  if(species==="niziolek")return req.includes("niziołek");
  if(req.includes("niziołek"))return false;
  if(!req || req==="wszyscy" || req==="wszyscy (rasowy)" || req==="–" || req==="-") return true;
  if(req.includes("tauros")) return species==="tauros";
  if(req.includes("krasnolud")) return species==="dwarf";
  if(req.includes("erus")) return species==="erusanin";
  if(req.includes("kastian")) return species==="kastianin";
  if(req.includes("sharii")) return species==="sharii";
  if(req.includes("vampir")||req.includes("wampir")) return species==="vampir";
  if(req.includes("therian")) return species==="therian";
  if(req.includes("kevru")) return species==="kevru";
  if(req.includes("ludzie, olagowie") || req.includes("ludzie / olagowie")) return species==="human" || species==="olag";
  if(req.includes("olag")) return species==="olag";
  if(req.includes("ludzie") || req.includes("człowiek")) return species==="human";
  return true;
}

function directArchetypes(requirements){
  const req=norm(requirements);
  const found=new Set();
  for(const [word,key] of ARCH_WORDS){
    if(req.includes(word)) found.add(key);
  }
  // "Mag" appears inside Półmag; after normalization both resolve to polmag and are de-duplicated.
  return found;
}

const KEYS_CACHE=new Map(),TIER_CACHE=new Map();
const defCacheKey=t=>t?.name+"\u0000"+String(t?.requirements??"");
export function archetypeKeysForTalent(talent,definitions=ARCHETYPE_TALENTS,seen=new Set()){
  // Pure function of the static catalogue for top-level calls: cache those results.
  if(definitions===ARCHETYPE_TALENTS&&!seen.size&&talent){const k=defCacheKey(talent);let v=KEYS_CACHE.get(k);if(!v){v=archetypeKeysForTalentRaw(talent,definitions,seen);KEYS_CACHE.set(k,v);}return new Set(v);}
  return archetypeKeysForTalentRaw(talent,definitions,seen);
}
function archetypeKeysForTalentRaw(talent,definitions=ARCHETYPE_TALENTS,seen=new Set()){
  if(!talent) return new Set(ALL_ARCHETYPES);
  if(seen.has(talent.name)) return new Set();
  const nextSeen=new Set(seen); nextSeen.add(talent.name);
  const req=String(talent.requirements||"");
  const direct=directArchetypes(req);
  if(direct.size) return direct;
  const reqNorm=norm(req);
  const parents=definitions
    .filter(t=>t?.name && t.name!==talent.name && reqNorm.includes(norm(t.name)))
    .sort((a,b)=>String(b.name).length-String(a.name).length);
  if(parents.length){
    const inherited=new Set();
    for(const parent of parents){
      for(const key of archetypeKeysForTalent(parent,definitions,nextSeen)) inherited.add(key);
    }
    if(inherited.size) return inherited;
  }
  // Brak jawnego ograniczenia archetypu w źródle = talent nie jest filtrowany przez archetyp.
  return new Set(ALL_ARCHETYPES);
}

export function talentAllowedForArchetype(talent,archetype){
  return archetypeKeysForTalent(talent).has(archetype);
}


export function minimumTalentTier(talent,definitions=ARCHETYPE_TALENTS,seen=new Set()){
  if(definitions===ARCHETYPE_TALENTS&&!seen.size&&talent){const k=defCacheKey(talent);let v=TIER_CACHE.get(k);if(v===undefined){v=minimumTalentTierRaw(talent,definitions,seen);TIER_CACHE.set(k,v);}return v;}
  return minimumTalentTierRaw(talent,definitions,seen);
}
function minimumTalentTierRaw(talent,definitions=ARCHETYPE_TALENTS,seen=new Set()){
  if(!talent)return 1;
  if(seen.has(talent.name))return 1;
  const nextSeen=new Set(seen);nextSeen.add(talent.name);
  const req=String(talent.requirements||"");
  const direct=[...req.matchAll(/(?:\bTier\s*|\bT\s*)([1-4])\b/gi)].map(m=>Number(m[1]));
  let minimum=direct.length?Math.max(...direct):1;
  const reqNorm=norm(req);
  const parents=definitions.filter(t=>t?.name&&t.name!==talent.name&&reqNorm.includes(norm(t.name)));
  for(const parent of parents) minimum=Math.max(minimum,minimumTalentTier(parent,definitions,nextSeen));
  return Math.max(1,Math.min(4,minimum));
}

export function hasNamedArchetypePrerequisite(talent,definitions=ARCHETYPE_TALENTS){
  const req=norm(talent?.requirements);
  return definitions.some(t=>t?.name&&t.name!==talent?.name&&req.includes(norm(t.name)));
}

export function archetypeTalentAvailableAtCreation(talent,archetype){
  return talentAllowedForArchetype(talent,archetype) && minimumTalentTier(talent)<=1 && !hasNamedArchetypePrerequisite(talent);
}


function learnedTalentLevel(actor,name){
  const items=Array.from(actor?.items?.contents ?? actor?.items ?? []);
  const item=items.find(i=>i?.type==="talent" && i?.system?.learned && norm(i.name)===norm(name));
  return Math.max(0,Number(item?.system?.level||0));
}

export function monkBridgeTier(actor){
  const archetype=String(actor?.system?.archetype||"");
  const lifePath=norm(actor?.system?.lifePath||"");
  if(archetype!=="kaplan" || (!lifePath.includes("ojczulek") && !lifePath.includes("księżyna"))) return 0;
  if(learnedTalentLevel(actor,"Szkolenie Mnicha")<1) return 0;
  const tier=Math.max(1,Number(actor?.system?.derived?.tier||1));
  return Math.ceil(tier/2);
}

export function secondaryArchetypeBridge(actor){
  const sec=actor?.system?.secondaryArchetype;
  const primary=String(actor?.system?.archetype||"");
  const archetype=String(sec?.archetype||"");
  if(!archetype || !ALL_ARCHETYPES.includes(archetype) || archetype===primary){
    return {archetype:"",tier:0,mode:String(sec?.mode||"half"),fixedTier:Math.max(1,Math.min(4,Number(sec?.tier||1))),note:String(sec?.note||"")};
  }
  const baseTier=Math.max(1,Math.min(4,Number(actor?.system?.derived?.tier||1)));
  const mode=["half","full","fixed"].includes(sec?.mode)?sec.mode:"half";
  const fixedTier=Math.max(1,Math.min(4,Number(sec?.tier||1)));
  const tier=mode==="full"?baseTier:(mode==="fixed"?fixedTier:Math.max(1,Math.ceil(baseTier/2)));
  return {archetype,tier,mode,fixedTier,note:String(sec?.note||"")};
}

export function magicAccessTierForSchool(actor,school){
  if(!actor) return 4;
  const targetArch=school==="Kapłan"?"kaplan":"polmag";
  const baseTier=Math.max(1,Math.min(4,Number(actor?.system?.derived?.tier||1)));
  if(String(actor?.system?.archetype||"")===targetArch) return baseTier;
  const bridge=secondaryArchetypeBridge(actor);
  if(bridge.archetype===targetArch && bridge.tier>0) return bridge.tier;
  return 0;
}

/** Najwyższa złożoność czaru: 5 za rangę talentu szkoły. Bez talentu postać nie tworzy ani nie rzuca czarów, może tylko użyć zwoju. */
export const SPELL_COST_TALENTS={"Półmag":"Umiejętności Magiczne","Kapłan":"Modlitwa"};
export function spellCostRank(actor,school){
  const talent=SPELL_COST_TALENTS[school]??SPELL_COST_TALENTS["Półmag"];
  const rank=Math.min(4,Array.from(actor?.items??[]).filter(i=>i.type==="talent"&&i.name===talent&&i.system.learned).reduce((m,i)=>Math.max(m,Number(i.system.rank)||Number(i.system.level)||1),0));
  return {talent,rank,limit:5*rank};
}

export function archetypeTalentTierForActor(talent,actor){
  const tier=Math.max(1,Number(actor?.system?.derived?.tier||1));
  const archetype=String(actor?.system?.archetype||"");
  if(talentAllowedForArchetype(talent,archetype)) return tier;
  const keys=archetypeKeysForTalent(talent);
  const minTier=minimumTalentTier(talent);
  let granted=0;
  const secondary=secondaryArchetypeBridge(actor);
  if(secondary.tier>0 && keys.has(secondary.archetype) && minTier<=secondary.tier) granted=Math.max(granted,secondary.tier);
  const hybrid=archetype==='bestia'&&learnedTalentLevel(actor,'Bestialska Hybryda')>0&&keys.has('wojownik')?Math.ceil(tier/2):0;
  if(hybrid>0 && minTier<=hybrid) granted=Math.max(granted,hybrid);
  const bridge=monkBridgeTier(actor);
  if(bridge>0 && (keys.has("wojownik")||keys.has("lowca")) && minTier<=bridge) granted=Math.max(granted,bridge);
  return granted;
}

const ARCHETYPE_DEF_BY_NAME=new Map();for(const t of [...ARCHETYPE_TALENTS].reverse())if(t?.name)ARCHETYPE_DEF_BY_NAME.set(t.name,t);
// Purchased Warrior talents remain on the sheet/history; only their effects are gated.
export function talentUsable119(actor,item){
 // Cheap checks first: only a Bestia with Bestialska Hybryda is ever gated.
 if(actor?.system?.archetype!=='bestia')return true;
 const def=ARCHETYPE_DEF_BY_NAME.get(item?.name);
 if(!def||!learnedTalentLevel(actor,'Bestialska Hybryda'))return true;
 const keys=archetypeKeysForTalent(def);
 return keys.has('bestia')||!keys.has('wojownik')||actor.system.phase==='beast';
}

export function talentAllowedForSpecial(talent,actor){
  const name=norm(talent?.name);
  const archetype=String(actor?.system?.archetype||"");
  const lifePath=norm(actor?.system?.lifePath||"");
  if(name==="mistrz run")return lifePath.includes("znawca run");
  if(name==="szkolenie mnicha" || name==="duchowa pięść") return archetype==="kaplan" && (lifePath.includes("ojczulek")||lifePath.includes("księżyna"));
  if(norm(talent?.requirements).includes("ścieżka: święty rycerz")) return lifePath.includes("święty rycerz");
  return true;
}

export function talentRelevantToActor(talent,actor){
  const category=String(talent?.category||"");
  if(category==="racial") return talentAllowedForRace(talent,String(actor?.system?.species||""));
  if(category==="archetype") return archetypeTalentTierForActor(talent,actor)>0;
  if(category==="special") return talentAllowedForSpecial(talent,actor);
  if(category==="deity") {
    const archetype=String(actor?.system?.archetype||"");
    const secondary=secondaryArchetypeBridge(actor);
    if(archetype!=="kaplan" && secondary.archetype!=="kaplan") return false;
    return !talent?.deity || String(talent.deity)===String(actor?.system?.deity||"");
  }
  return true;
}
