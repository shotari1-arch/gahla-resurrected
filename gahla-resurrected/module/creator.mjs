import { resolvedByGM, GM_RESOLVED_NOTE } from "./talent-presentation.mjs";
import {RACE_IDENTITY,POWER_SOURCE_PACKAGES} from './creation-catalog147.mjs';
import { RACES, ARCHETYPES, LIFE_PATHS, WEAPONS, ARMORS, SHIELDS, RACIAL_TALENTS, GENERAL_TALENTS, ARCHETYPE_TALENTS, DEITY_TALENTS, DEITIES, ELEMENTS } from "./content.mjs";
import { talentAllowedForRace, talentAllowedForArchetype, archetypeTalentAvailableAtCreation } from "./talent-eligibility.mjs";
import { STAT_KEYS, STAT_METHODS, POINT_BUY_ZYW, POINT_BUY_POOL, POINT_BUY_MAX, allowedStatMethods, assignedRolls, freshStats, gmStatMethod, moveAssign, statDraftError, statMethodOf } from "./starting-stats.mjs";
import { captureApplicationScroll, restoreApplicationScroll } from "./ui-state.mjs";

const { HandlebarsApplicationMixin, ApplicationV2 } = foundry.applications.api;
const creatorVersion=()=>String(globalThis.game?.system?.version??"unknown");


/** Rasy, którym Jestestwo daje Mocną Skórę za darmo. Kreator nie proponuje im jej jako płatnego wyboru. */
export const FREE_THICK_SKIN=["tauros","dwarf","erusanin"];
export const STARTING_ARMORS=ARMORS.filter(a=>!a.name.startsWith("Szaty ") && a.name!=="Ciężka Zbroja");

export { POINT_BUY_ZYW, POINT_BUY_POOL, POINT_BUY_MAX, STAT_KEYS as POINT_BUY_STATS };

const DEFAULT_STATE={
  name:"",species:"human",archetype:"wojownik",sex:"M",lifePath:"",deity:"",deityTalent:"",experience:"",
  statMode:"random",rolls:{},manualRolls:false,powerSourcePackage:"test5Element",powerElement:"fire",racialTalent:"",therianFormTalent:"",archetypeTalent:"",generalTalent1:"",generalTalent2:"",
  weapon1:"",weapon2:"",armor:""
};

function itemFromTalent(def, category, extra={}){
  return {name:def.name,type:"talent",system:{category,level:1,maxLevel:Number(def.maxLevel||4),tier:1,learned:true,description:def.description||"",requirements:def.requirements||"",...extra}};
}

function phaseForSpecies(species){
  if(species==="vampir") return "day";
  if(species==="therian") return "human";
  return "normal";
}

/**
 * Validates a creator draft and builds the Actor data + starting items. Pure with respect to the
 * draft: used by the local wizard and, for players without the Foundry "create actor" permission,
 * again by the GM client so the character is always checked against the same rules.
 */
/** Broń dwuręczna zajmuje obie ręce: drugim przedmiotem jest wtedy schowany Sztylet. */
export function startingWeapons(draft){
  const all=[...WEAPONS,...SHIELDS],first=WEAPONS.find(w=>w.name===draft.weapon1)||WEAPONS[0],second=all.find(w=>w.name===draft.weapon2)||all[0];
  const twoHanded=[first,second].find(w=>Number(w?.system?.hands)>=2);
  return twoHanded?[twoHanded,WEAPONS.find(w=>w.name==="Sztylet")]:[first,second];
}
/** Początkowa amunicja: 12 strzał do łuku, 12 bełtów do kuszy. */
export const STARTING_AMMO=12;
export function startingAmmo(weapons){
  const kinds=new Set(weapons.filter(w=>w?.system?.isRanged).map(w=>/kusza/i.test(w.name)?"Bełty":"Strzały"));
  return [...kinds].map(name=>({name,type:"equipment",img:"icons/svg/item-bag.svg",system:{description:name==="Bełty"?"Amunicja do kuszy.":"Amunicja do łuku.",quantity:STARTING_AMMO}}));
}
export function buildCreation(draft,{folderId=null}={}){
  const species=draft.species||"human", sex=draft.sex||"M", archetype=draft.archetype||"wojownik";
  const race=RACES[species], arch=ARCHETYPES[archetype];
  const path=LIFE_PATHS.find(p=>p.species===species&&p.archetype===archetype&&p.lifePath===draft.lifePath);
  if(!race||!race.playable) return {error:"Wybrana rasa nie jest gotową rasą grywalną."};
  const allowedArchetypeKeys=[...new Set(LIFE_PATHS.filter(p=>p.species===species&&!p.special).map(p=>p.archetype))];
  if(!allowedArchetypeKeys.includes(archetype)) return {error:"Wybrany archetyp nie ma gotowej startowej Ścieżki Życia dla tej rasy."};
  if(!arch||!path) return {error:"Wybór rasy, archetypu lub Ścieżki Życia jest niepełny."};
  if(path.special) return {error:"Ta Ścieżka Życia jest specjalna i wymaga rytuału; nie można jej wybrać na starcie."};
  const raceStats=race.usesHumanBase?RACES.human.stats[sex]:race.stats?.[sex];
  if(!raceStats) return {error:"Brak gotowych statystyk rasy dla wybranej płci."};

  const pickedRacial=RACIAL_TALENTS.find(t=>t.name===draft.racialTalent);
  if(pickedRacial&&/WIP/i.test(pickedRacial.description))return {error:"Ten talent pozostaje WIP — nie można go wybrać."};
  if(!pickedRacial) return {error:"Wybierz 1 talent rasowy."};
  if(!talentAllowedForRace(pickedRacial,species)) return {error:"Wybrany talent rasowy nie jest dostępny dla tej rasy."};
  const therianFormTalent=species==="therian"?RACIAL_TALENTS.find(t=>t.name===draft.therianFormTalent&&["Bestialska Hybryda","Zmiennokształtny"].includes(t.name)):null;
  if(species==="therian" && !therianFormTalent) return {error:"Therianin otrzymuje za darmo Zmiennokształtnego albo Bestialską Hybrydę — wybierz jeden z nich."};
  if(species==="therian" && ["Zmiennokształtny","Bestialska Hybryda"].includes(pickedRacial.name)) return {error:"Zmiennokształtny/Bestialska Hybryda są darmowym wyborem Jestestwa Therianina. Jako normalny talent rasowy wybierz inny talent."};

  const generalNames=[draft.generalTalent1,draft.generalTalent2].filter(Boolean);
  const archetypeTalent=ARCHETYPE_TALENTS.find(t=>t.name===draft.archetypeTalent);
  if(archetypeTalent && generalNames.length) return {error:"Wybierz albo 1 talent archetypowy, albo 2 talenty ogólne — nie oba warianty."};
  if(!archetypeTalent && generalNames.length!==2) return {error:"Wybierz 2 talenty ogólne albo 1 talent archetypowy."};
  if(new Set(generalNames).size!==generalNames.length) return {error:"Nie wybieraj dwa razy tego samego talentu ogólnego."};
  if(archetypeTalent && !talentAllowedForArchetype(archetypeTalent,archetype)) return {error:"Wybrany talent archetypowy nie pasuje do archetypu."};
  if(archetypeTalent && !archetypeTalentAvailableAtCreation(archetypeTalent,archetype)) return {error:"W kreatorze startowym można wybrać tylko bazowy talent archetypowy dostępny na Tierze 1, bez wcześniejszego talentu jako wymogu."};
  const generals=generalNames.map(n=>GENERAL_TALENTS.find(t=>t.name===n));
  if(generals.some(x=>!x)) return {error:"Nie udało się odnaleźć jednego z talentów ogólnych."};

  let deityTalent=null;
  if(archetype==="kaplan"){
    if(!draft.deity) return {error:"Kapłan musi wybrać bóstwo."};
    deityTalent=DEITY_TALENTS.find(t=>t.deity===draft.deity&&t.name===draft.deityTalent) || DEITY_TALENTS.find(t=>t.deity===draft.deity);
    if(!deityTalent) return {error:"Wybrane bóstwo nie ma gotowego talentu w materiale źródłowym."};
  }

  const startItems=[];
  const identity=RACE_IDENTITY[species];
  if(identity) startItems.push({name:identity.name,type:"talent",system:{category:"racial",level:1,tier:1,learned:true,description:identity.description,requirements:"Talent startowy rasy"}});
  startItems.push(itemFromTalent(pickedRacial,"racial"));
  if(species==="therian" && therianFormTalent && therianFormTalent.name!==pickedRacial.name) startItems.push(itemFromTalent(therianFormTalent,"racial"));
  // Darmowe talenty wynikające wprost z Jestestwa rasy.
  if(FREE_THICK_SKIN.includes(species) && !startItems.some(i=>i.name==="Mocna Skóra")){
    const free=RACIAL_TALENTS.find(t=>t.name==="Mocna Skóra"); if(free) startItems.push(itemFromTalent(free,"racial"));
  }
  if(species==="therian" && therianFormTalent?.name==="Bestialska Hybryda"){
    const free=ARCHETYPE_TALENTS.find(t=>t.name==="Blokada Aury"); if(free) startItems.push(itemFromTalent(free,"archetype"));
  }
  if(species==="therian" && therianFormTalent?.name==="Zmiennokształtny"){
    for(const name of ["Pazury i Kły","Blokada Aury","Naturalna Obrona","Zwierzęcy Szał"]){
      const free=ARCHETYPE_TALENTS.find(t=>t.name===name); if(free) startItems.push(itemFromTalent(free,"archetype"));
    }
  }
  if(archetypeTalent) startItems.push(itemFromTalent(archetypeTalent,"archetype"));
  else startItems.push(...generals.map(t=>itemFromTalent(t,"general")));
  let drawnTalents=[];
  if(species==="human" || species==="olag"){
    const occupied=new Set(startItems.map(i=>i.name));
    const pool=GENERAL_TALENTS.filter(t=>!occupied.has(t.name));
    const extra=species==="human"?2:1;
    // Postać buduje komputer gracza, a potem MG: drugie budowanie bierze wynik pierwszego losowania.
    const drawn=draft.drawnTalents?pool.filter(t=>draft.drawnTalents.includes(t.name)):pool.sort(()=>Math.random()-0.5).slice(0,extra);
    if(drawn.length!==extra)return {error:"Nieprawidłowy wynik losowania talentów ogólnych."};
    for(const t of drawn)startItems.push(itemFromTalent(t,"general"));
    drawnTalents=drawn.map(t=>t.name);
  }
  if(pickedRacial.name==="Szczęście Niziołka"&&!startItems.some(i=>i.name.toLocaleLowerCase('pl')==='kowal własnego losu'))startItems.push({...itemFromTalent(GENERAL_TALENTS.find(t=>t.name.toLocaleLowerCase('pl')==='kowal własnego losu'),"general"),flags:{"gahla-resurrected":{grant145:{source:"Szczęście Niziołka",exclusive:true}}}});
  if(deityTalent) startItems.push(itemFromTalent(deityTalent,"deity",{deity:draft.deity}));

  if(arch.combat){
    if(draft.armor && !STARTING_ARMORS.some(a=>a.name===draft.armor))return {error:"Ta zbroja nie jest dostępna na start. Wybierz ubranie, lekką lub średnią zbroję."};
    const armor=STARTING_ARMORS.find(a=>a.name===draft.armor) || STARTING_ARMORS[0];
    const weapons=startingWeapons(draft),bothHands=Number(weapons[0].system.hands)>=2;
    weapons.forEach((item,index)=>startItems.push({...item,system:{...item.system,equipped:!(bothHands&&index)}}));
    startItems.push(...startingAmmo(weapons));
    if(armor) startItems.push({...armor,system:{...armor.system,equipped:true}});
  } else {
    const robeName=archetype==="polmag"?"Szaty Półmaga":"Szaty Kapłana";
    const robe=ARMORS.find(a=>a.name===robeName);
    if(robe) startItems.push({...robe,system:{...robe.system,equipped:true}});
    const pkg=draft.powerSourcePackage||"test5Element";
    startItems.push({name:"Źródło Mocy — Własne (T1)",type:"powerSource",system:{
      tier:1,description:"Źródło Mocy T1",sourceTier:1,equipped:true,
      sourceTestBonus:pkg==="test15"?10:5,
      sourceBonusPoints:pkg==="quality"?1:0,sourceElement:pkg==="test5Element"?(draft.powerElement||"fire"):"",
      enchantments:[pkg==="test15"?"test":pkg==="quality"?"quality":pkg==="aura"?"aura":"element:"+(draft.powerElement||"fire")]
    }});
  }

  const statError=statDraftError(draft);
  if(statError) return {error:statError};
  const stat={};
  for(const k of ["zyw","sf","zr","per","er","um","og","wia"]) stat[k]=Number(raceStats[k]||0)+(k==="zyw"?Number(path.zyw||0):0)+Number(path.values?.[k]||0)+Number(draft.rolls[k]||0);
  stat.sz=Number(raceStats.sz||0)+Number(arch.speed||0); stat.bgl=Number(arch.bgl||0);
  const actorData={
    name:draft.name?.trim()||"Gahla — Nowa Postać",type:"character",folder:folderId||undefined,flags:{"gahla-resurrected":{selfTrigger:String(draft.selfTrigger||"")}},
    system:{species,sex,phase:phaseForSpecies(species),archetype,lifePath:path.lifePath,deity:draft.deity||"",creation:{completed:true,version:creatorVersion(),wizard:true},level:1,xp:100,appliedLevel:1,
      base:{race:{...raceStats},lifePath:{zyw:path.zyw,...path.values},growth:{...path.growth},rolls:{...draft.rolls},raceResist:{...(race.resist||{})},archetypeResist:{...(arch.resist||{})},startBgl:arch.bgl,startDefense:arch.defense,startSpeed:arch.speed,statUpgradeCounts:{zyw:0,sf:0,zr:0,sz:0,per:0,er:0,um:0,og:0,wia:0}},
      stats:stat,fate:{personal:0,group:0},experiences:[draft.experience||"Doświadczenie do uzupełnienia"],options:{lingeringWounds:true,deadlyCrits:false},combat:{wounds:{value:0,max:stat.zyw},hp:{value:10,max:10},aura:{value:0,max:0}}
    }
  };
  return {actorData,startItems,stat,drawnTalents};
}

export const CRAFT_TALENT='Rzemieślnik (wybrany fach)';

/** True when this client may create the Actor itself (GM, or a player granted "Create New Actors"). */
export function canCreateActorsLocally(user=game.user){
  if(user?.isGM)return true;
  try{return Boolean(user?.can?.("ACTOR_CREATE"));}catch(_e){return false;}
}

export function applyCraftChoice(built,craftChoice){
  if(!craftChoice)return built;
  const choice=String(craftChoice).trim().slice(0,80);
  for(const item of built.startItems.filter(i=>i.name===CRAFT_TALENT)){
    item.flags??={};item.flags['gahla-resurrected']={...item.flags['gahla-resurrected'],craftChoice:choice};
  }
  return built;
}

/** Creates the Actor and its starting items, then sets wound/aura maxima. Returns the Actor. */
export async function finalizeCreation(built,{ownerId=null,fate=null}={}){
  const actorData=foundry.utils.deepClone?foundry.utils.deepClone(built.actorData):structuredClone(built.actorData);
  actorData.system.fate.personal=Number.isFinite(fate)?fate:(await new Roll("1d3+1").evaluate()).total;
  if(ownerId){
    const OWNER=globalThis.CONST?.DOCUMENT_OWNERSHIP_LEVELS?.OWNER??3;
    actorData.ownership={...(actorData.ownership??{}),[ownerId]:OWNER};
  }
  let actor;
  try{
    actor=await Actor.create(actorData,{gahlaCreator:true,renderSheet:false});
    if(!actor)return null;
    if(built.startItems.length) await actor.createEmbeddedDocuments("Item",built.startItems);
    actor.prepareData();
    const initialAura=Number(actor.system.derived.auraMax||0);
    const updates={"system.combat.wounds.max":Number(actor.system.stats.zyw||built.stat.zyw||0)};
    if(initialAura>0){updates["system.combat.aura.value"]=initialAura;updates["system.combat.aura.max"]=initialAura;}
    await actor.update(updates,{gahlaCreator:true});
    return actor;
  }catch(err){
    if(actor) err.message=`postać „${actor.name}” została utworzona, ale kreator nie ukończył wyposażenia (${err.message}).`;
    throw err;
  }
}

/** Sets User#character when the user has none yet (players then get their token/sheet shortcuts). */
export async function assignCharacterIfNone(user,actor){
  if(!user||!actor||user.character)return false;
  try{await user.update({character:actor.id});return true;}catch(err){console.debug("[Gahla] nie przypisano postaci użytkownikowi",err);return false;}
}

export class GahlaCharacterCreator extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS={
    classes:["gahla","gahla-tool120","character-creator"],tag:"form",
    form:{handler:GahlaCharacterCreator.#submit,closeOnSubmit:false},
    position:{width:980,height:820},
    window:{resizable:true,title:"Kreator postaci",icon:"fas fa-dice-d20"},
    actions:{create:GahlaCharacterCreator.#create,refreshPath:GahlaCharacterCreator.#refreshPath,randomize:GahlaCharacterCreator.#randomize,pointbuyEven:GahlaCharacterCreator.#pointbuyEven}
  };
  static PARTS={form:{template:"systems/gahla-resurrected/templates/apps/character-creator.hbs",scrollable:[""]}};

  constructor(options={}){
    const {folderId=null,folder=null,seedName="",...appOptions}=options;
    super(appOptions);
    this.folderId=folderId||folder||null;
    this.draft=structuredClone(DEFAULT_STATE);
    this.draft.statMode=allowedStatMethods()[0];
    if(seedName) this.draft.name=String(seedName);
  }

  #captureForm(){
    const root=this.element;
    if(!root) return;
    const value=name=>root.querySelector(`[name="${name}"]`)?.value ?? "";
    const generals=[...root.querySelectorAll('[name="generalTalent"]')].map(e=>e.value||"");
    const previous=statMethodOf(this.draft),statMode=value("statMode")||previous,number=key=>{const el=root.querySelector(`[name="roll_${key}"]`);return el?Number(el.value||0):null;};
    let stats={rolls:{...this.draft.rolls},pool:this.draft.pool,assign:this.draft.assign};
    // Wyniki każdego sposobu czekają osobno, więc zmiana sposobu niczego nie kasuje.
    this._stats??={};
    if(statMode!==previous){
      this._stats[previous]=stats;
      stats=this._stats[statMode]??{rolls:statMode==="manual"?stats.rolls:{}};
    }else if(statMode==="pointbuy"||statMode==="manual"){
      const max=statMode==="pointbuy"?POINT_BUY_MAX:99;
      for(const key of ["zyw",...STAT_KEYS]){const v=number(key);if(v!==null)stats.rolls[key]=Math.max(0,Math.min(max,Math.trunc(v)));}
      if(statMode==="pointbuy")stats.rolls.zyw=POINT_BUY_ZYW;
    }else if(statMode==="assign"&&stats.pool){
      for(const key of STAT_KEYS){
        const el=root.querySelector(`[name="assign_${key}"]`);
        if(el&&el.value!==String(this.draft.assign?.[key]??""))stats.assign=moveAssign(stats.assign,key,el.value);
      }
      stats.rolls=assignedRolls(stats.rolls,stats.pool,stats.assign);
    }
    this.draft={...this.draft,
      name:value("name"),species:value("species")||this.draft.species,sex:value("sex")||this.draft.sex,
      archetype:value("archetype")||this.draft.archetype,lifePath:value("lifePath"),deity:value("deity"),deityTalent:value("deityTalent"),
      selfTrigger:value("selfTrigger"),experience:value("experience"),powerSourcePackage:value("powerSourcePackage")||this.draft.powerSourcePackage,powerElement:value("powerElement")||this.draft.powerElement,
      racialTalent:value("racialTalent"),therianFormTalent:value("therianFormTalent"),archetypeTalent:value("archetypeTalent"),generalTalent1:generals[0]||"",generalTalent2:generals[1]||"",
      weapon1:value("weapon1"),weapon2:value("weapon2"),armor:value("armor"),statMode,manualRolls:false,rolls:stats.rolls,pool:stats.pool,assign:stats.assign
    };
  }

  _onFirstRender(context, options){
    super._onFirstRender?.(context, options);
    // Tell a player up front (not after filling the whole form) when nobody can create the Actor.
    if(!canCreateActorsLocally()&&!Array.from(game.users??[]).some(u=>u.isGM&&u.active))
      ui.notifications?.warn?.("Gahla: postać możesz przygotować, ale utworzy ją dopiero zalogowany MG.");
  }

  async _onRender(context, options){
    await super._onRender(context, options);
    const rerender=async()=>{this.#captureForm(); captureApplicationScroll(this); await this.render({force:true});};
    this.element.querySelectorAll("[name=species],[name=archetype],[name=sex],[name=deity],[name=lifePath],[name=statMode],[name=racialTalent],[name=archetypeTalent],[name=therianFormTalent],[name^=roll_],[name^=assign_]").forEach(el=>el.addEventListener("change",rerender,{once:true}));
    this.element.querySelectorAll("[data-creator-step]").forEach(b=>b.addEventListener("click",()=>{
      const part=this.element.querySelector(`[data-creator-section="${b.dataset.creatorStep}"]`);
      part?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
      part?.querySelector("input,select,button")?.focus({preventScroll:true});
    }));
    restoreApplicationScroll(this);
  }

  async _prepareContext(){
    captureApplicationScroll(this);
    if(Object.keys(this.draft.rolls||{}).length<8) Object.assign(this.draft,await freshStats(statMethodOf(this.draft),this.draft.rolls));
    const species=this.draft.species||"human";
    const sex=this.draft.sex||"M";
    const race=RACES[species];
    const allowedArchetypeKeys=[...new Set(LIFE_PATHS.filter(p=>p.species===species&&!p.special).map(p=>p.archetype))];
    let arch=this.draft.archetype||allowedArchetypeKeys[0]||"wojownik";
    if(!allowedArchetypeKeys.includes(arch)){
      arch=allowedArchetypeKeys[0]||"wojownik";
      this.draft.archetype=arch;
      this.draft.archetypeTalent="";
    }
    const paths=LIFE_PATHS.filter(p=>p.species===species&&p.archetype===arch&&!p.special);
    const path=paths.find(p=>p.lifePath===this.draft.lifePath)||paths[0]||null;
    if(path && this.draft.lifePath!==path.lifePath) this.draft.lifePath=path.lifePath;
    const raceStats=race?.usesHumanBase?RACES.human.stats[sex]:race?.stats?.[sex];
    const preview={};
    if(raceStats&&path){
      for(const k of ["zyw","sf","zr","per","er","um","og","wia"]){
        preview[k]=Number(raceStats[k]||0)+(k==="zyw"?Number(path.zyw||0):0)+Number(path.values?.[k]||0)+Number(this.draft.rolls[k]||0);
      }
      preview.sz=Number(raceStats.sz||0)+Number(ARCHETYPES[arch]?.speed||0);
      preview.bgl=Number(ARCHETYPES[arch]?.bgl||0);
    }
    const archetypeTalents=ARCHETYPE_TALENTS.filter(t=>archetypeTalentAvailableAtCreation(t,arch));
    if(this.draft.archetypeTalent && !archetypeTalents.some(t=>t.name===this.draft.archetypeTalent)) this.draft.archetypeTalent="";
    const labels={zyw:"ŻYW",sf:"SF",zr:"ZR",sz:"SZ",per:"PER",er:"ER",um:"UM",og:"OG",wia:"WIA"};
    const raceBaseStats=["zyw","sf","zr","sz","per","er","um","og","wia"].map(key=>({key,label:labels[key],value:Number(raceStats?.[key]||0)}));
    const pathBaseStats=["zyw","sf","zr","per","er","um","og","wia"].map(key=>({key,label:labels[key],value:key==="zyw"?Number(path?.zyw||0):Number(path?.values?.[key]||0)}));
    const deityTalentOptions=DEITY_TALENTS.filter(t=>t.deity===this.draft.deity);
    const statMethod=statMethodOf(this.draft),isPointBuy=statMethod==="pointbuy",methods=allowedStatMethods(),pool=this.draft.pool??[],assign=this.draft.assign??{};
    const pointBuySpent=isPointBuy?STAT_KEYS.reduce((sum,k)=>sum+Number(this.draft.rolls?.[k]||0),0):0;
    const pointBuyRemaining=POINT_BUY_POOL-pointBuySpent;
    const mark=t=>t&&{...t,byGM:resolvedByGM(t.name)};
    return {gmNote:GM_RESOLVED_NOTE,
      raceOptions:Object.values(RACES).filter(r=>r.playable),archetypeOptions:allowedArchetypeKeys.map(key=>ARCHETYPES[key]).filter(Boolean),pathOptions:paths,
      state:this.draft,isPointBuy,isManual:statMethod==="manual",isAssign:statMethod==="assign",statMethods:methods.map(key=>({key,label:STAT_METHODS[key],selected:key===statMethod})),onlyMethod:methods.length===1?STAT_METHODS[methods[0]]:"",gmMethod:game.user?.isGM&&gmStatMethod()!=="choice"?STAT_METHODS[gmStatMethod()]:"",
      pool:pool.map((value,index)=>({value,used:Object.values(assign).includes(index)})),assignRows:STAT_KEYS.map(key=>({key,label:labels[key],options:pool.map((value,index)=>({index,text:`${value}${STAT_KEYS.some(k=>k!==key&&assign[k]===index)?" (zamień z "+labels[STAT_KEYS.find(k=>k!==key&&assign[k]===index)]+")":""}`,selected:assign[key]===index}))})),pointBuySpent,pointBuyRemaining,pointBuyPool:POINT_BUY_POOL,pointBuyMax:POINT_BUY_MAX,pointBuyZyw:POINT_BUY_ZYW,previewStats:preview,previewGrowth:{...(path?.growth||{})},raceBaseStats,pathBaseStats,path,race,archetype:ARCHETYPES[arch],raceIdentity:RACE_IDENTITY[species]||null,
      racialTalents:RACIAL_TALENTS.filter(t=>!/WIP/i.test(t.description)&&talentAllowedForRace(t,species) && !(FREE_THICK_SKIN.includes(species)&&t.name==="Mocna Skóra") && !(species==="therian"&&["Zmiennokształtny","Bestialska Hybryda"].includes(t.name))).map(mark),generalTalents:GENERAL_TALENTS.map(mark),archetypeTalents:archetypeTalents.map(mark),
      selectedRacialTalent:mark(RACIAL_TALENTS.find(t=>t.name===this.draft.racialTalent))||null,
      isTherian:species==="therian",therianFormTalents:RACIAL_TALENTS.filter(t=>["Zmiennokształtny","Bestialska Hybryda"].includes(t.name)),
      selectedArchetypeTalent:mark(ARCHETYPE_TALENTS.find(t=>t.name===this.draft.archetypeTalent))||null,
      racialTalentNote:species==="niziolek"?"Każdy talent Niziołka ma dwie rangi: pierwszą od T1, drugą od T3.":"Lista pokazuje talenty dostępne dla twojej rasy.",
      weapons:WEAPONS,startingWeapons:[...WEAPONS,...SHIELDS],armors:STARTING_ARMORS,
      deities:DEITIES,deityTalentOptions:deityTalentOptions.map(mark),powerSourcePackages:Object.entries(POWER_SOURCE_PACKAGES).map(([key,label])=>({key,label})),
      elements:Object.entries(ELEMENTS).map(([key,v])=>({key,label:v.label})),hasDeity:arch==="kaplan",isCombat:Boolean(ARCHETYPES[arch]?.combat)
    };
  }

  static async #submit(){ /* Actions handle creation; this prevents native form navigation. */ }
  static async #refreshPath(){ this.#captureForm(); captureApplicationScroll(this); await this.render({force:true}); }
  static async #randomize(){
    this.#captureForm();
    Object.assign(this.draft,await freshStats(statMethodOf(this.draft)));this.draft.rerolls=Number(this.draft.rerolls||0)+1;
    captureApplicationScroll(this);await this.render({force:true});
  }
  static async #pointbuyEven(){ this.#captureForm(); this.draft.statMode="pointbuy"; this.draft.rolls={zyw:POINT_BUY_ZYW,sf:6,zr:6,per:6,er:6,um:6,og:5,wia:5}; captureApplicationScroll(this); await this.render({force:true}); }

  #readCreationData(){
    this.#captureForm();
    return buildCreation(this.draft,{folderId:this.folderId});
  }

  static async #create(){
    const built=this.#readCreationData();
    if(built.error) return ui.notifications.warn(`Gahla: ${built.error}`);
    const method=statMethodOf(this.draft);
    if(!allowedStatMethods().includes(method)) return ui.notifications.warn(`Gahla: MG wybrał inny sposób ustalania cech: ${STAT_METHODS[gmStatMethod()]}.`);
    let craftChoice=null;
    if(built.startItems.some(i=>i.name===CRAFT_TALENT)){
      const {promptCraft120}=await import('./craft120.mjs');craftChoice=await promptCraft120();if(!craftChoice)return;
    }
    if(this.#busy)return;
    this.#busy=true;
    try{
      let actor;
      if(canCreateActorsLocally()){
        applyCraftChoice(built,craftChoice);
        actor=await finalizeCreation(built);
        if(!actor)return;
        await assignCharacterIfNone(game.user,actor);
      }else{
        // Players without the core "Create New Actors" permission: the GM client builds the actor.
        const {requestCharacterFromGM}=await import('./player-creation.mjs');
        ui.notifications.info("Gahla: wysyłam postać do MG…");
        actor=await requestCharacterFromGM({...structuredClone(this.draft),drawnTalents:built.drawnTalents},{craftChoice});
      }
      ui.notifications.info(`Gahla: utworzono gotową postać „${actor.name}”.`);
      await this.close();
      await actor.sheet?.render({force:true});
    }catch(err){
      console.error("[Gahla] character creator failed",err);
      ui.notifications.error(`Gahla: ${err?.message||"nie udało się utworzyć postaci. Szczegóły są w konsoli przeglądarki (F12)."}`);
    }finally{this.#busy=false;}
  }
  #busy=false;
}

