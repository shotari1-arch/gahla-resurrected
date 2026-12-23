import * as C from './content.mjs';
import {RACE_IDENTITY,POWER_SOURCE_PACKAGES} from './creation-catalog147.mjs';
import {rankSteps,rankCost} from './talent-ranks.mjs';
import {RULES,tierFromLevel} from './rules.mjs';
import {levelBenefits} from './progression118.mjs';
import {EXTRA_ASPECTS} from './ability-automation.mjs';
import {calculateSpell} from './ability-builder-rules.mjs';
import {powerSourceProfile} from './canonical-rules.mjs';
import {RANGED120} from './ranged120.mjs';
import {loadLingeringWounds} from './lingering-wounds.mjs';

const entries=x=>Array.isArray(x)?x:Object.entries(x).map(([id,value])=>typeof value==='object'?{id,...value}:{id,description:value});
const riskKeys=['r_double','r_dmg7','r_numpech','r_1dmg','r_aura','r_focus','r_destab','r_fatigue','r_custom_cost'];
export function woundRows147(data){
  const rows=[];
  function visit(value,path){
    if(Array.isArray(value))value.forEach((v,i)=>visit(v,path+'/'+i));
    else if(value&&typeof value==='object'){
      if(value.title&&value.effect)rows.push({id:path,range:value.range,name:value.title,description:value.effect,resolution:value.status==='MANUAL BY DESIGN'?'Rozstrzyga MG':undefined,note:value.note});
      else for(const [k,v]of Object.entries(value))visit(v,path+'/'+k);
    }
  }
  visit(data,'LW');return rows;
}

export function buildPlayerCore147({version,wounds}){
  const talents=C.ALL_TALENTS.map(t=>({name:t.name,category:t.category,requirements:t.requirements,deity:t.deity,description:t.description,ranks:rankSteps(t).map(s=>({...s,costEXP:rankCost(t,s.rank),costEXPWithTeacher:rankCost(t,s.rank,true)}))}));
  const risks=riskKeys.map(id=>{const c=calculateSpell({mode:'spell',spellClass:'Półmag',tier:4,risks:{[id]:id==='r_custom_cost'?1:true}});return {id,description:c.risksList.join('; '),costReduction:c.riskDiscount,...(id==='r_aura'?{consequence:'Po udanym rzuceniu −2 Aura; brakujące punkty = bezpośrednie Rany, bez Bariery. Przy 0 Aura Oszołomienie.'}:{}),...(id==='r_custom_cost'?{description:'Własne Ryzyko: koszt i konsekwencje zatwierdza MG; liczba jest ustalana indywidualnie.'}:{})};});
  const sections=[
    ['races','Rasy',entries(C.RACES).filter(r=>r.playable!==false).map(r=>({...r,identity:RACE_IDENTITY[r.key??r.id]})),Object.values(C.RACES).filter(r=>r.playable!==false).length,'content.RACES + creation-catalog.RACE_IDENTITY'],
    ['archetypes','Archetypy',entries(C.ARCHETYPES),Object.keys(C.ARCHETYPES).length,'content.ARCHETYPES'],
    ['paths','Ścieżki Życia',C.LIFE_PATHS,C.LIFE_PATHS.length,'content.LIFE_PATHS'],
    ['talents','Talenty',talents,C.ALL_TALENTS.length,'content.ALL_TALENTS + talent-ranks'],
    ['conditions','Stany',entries(C.CONDITIONS),Object.keys(C.CONDITIONS).length,'content.CONDITIONS'],
    ['weapons','Broń',C.WEAPONS.map(w=>({name:w.name,...w.system,...(RANGED120[w.system.profileId]?{maxRangeMeters:RANGED120[w.system.profileId].max}:{})})),C.WEAPONS.length,'content.WEAPONS + ranged120'],
    ['armors','Pancerze',C.ARMORS.map(w=>({name:w.name,...w.system})),C.ARMORS.length,'content.ARMORS'],
    ['shields','Tarcze',C.SHIELDS.map(w=>({name:w.name,...w.system})),C.SHIELDS.length,'content.SHIELDS'],
    ['runes','Runy',C.RUNE_TYPES,C.RUNE_TYPES.length,'content.RUNE_TYPES'],
    ['metals','Metale',C.METALS,C.METALS.length,'content.METALS'],
    ['maneuvers','Aspekty manewrów',C.MANEUVER_ASPECTS,C.MANEUVER_ASPECTS.length,'content.MANEUVER_ASPECTS'],
    ['spells','Aspekty czarów i cudów',C.SPELL_ASPECTS,C.SPELL_ASPECTS.length,'content.SPELL_ASPECTS'],
    ['additionalAspects','Dodatkowe aspekty kreatora',entries(EXTRA_ASPECTS),Object.keys(EXTRA_ASPECTS).length,'ability-automation.EXTRA_ASPECTS'],
    ['risks','Ryzyka Półmaga',risks,riskKeys.length,'ability-builder-rules.calculateSpell'],
    ['elements','Elementy',entries(C.ELEMENTS),Object.keys(C.ELEMENTS).length,'content.ELEMENTS'],
    ['sources','Pakiety Źródeł Mocy',entries(POWER_SOURCE_PACKAGES),Object.keys(POWER_SOURCE_PACKAGES).length,'creation-catalog.POWER_SOURCE_PACKAGES'],
    ['sourceProgress','Źródła Mocy — poziomy i umagicznienia',Array.from({length:4},(_,i)=>({tier:i+1,baseCastingBonus:powerSourceProfile({system:{sourceTier:i+1,enchantments:[]}}).test,enchantmentChoices:i+1,testEnchantmentBonus:powerSourceProfile({system:{sourceTier:i+1,enchantments:['test']}}).test-5})),4,'canonical-rules.powerSourceProfile'],
    ['levels','Poziomy 1–11',Array.from({length:11},(_,i)=>({level:i+1,tier:tierFromLevel(i+1),cumulativeBenefits:levelBenefits(i+1),newExperienceAndFeature:[3,6,11].includes(i+1)})),11,'rules.tierFromLevel + progression118.levelBenefits'],
    ['deities','Bóstwa',C.DEITIES,C.DEITIES.length,'content.DEITIES'],
    ['failures','Tabele Pecha',Object.entries(C.FAILURE_TABLES).flatMap(([table,rows])=>rows.map(([min,max,name,description])=>({table,min,max,name,description}))),Object.values(C.FAILURE_TABLES).reduce((n,r)=>n+r.length,0),'content.FAILURE_TABLES'],
    ['wounds','Trwałe Rany',woundRows147(wounds),woundRows147(wounds).length,'data/lingering-wounds.json'],
    ['rules','Podstawowe reguły',entries(RULES),Object.keys(RULES).length,'rules.RULES']
  ].map(([id,title,rows,sourceCount,source])=>({id,title,rows:structuredClone(rows),sourceCount,source}));
  const core={title:'Gahla Resurrected — zasady gracza',version,sections,excluded:C.RACES?entries(C.RACES).filter(r=>r.playable===false).map(r=>({name:r.label,reason:'Niegrywalny placeholder WIP; bez kompletu zasad gracza.'})):[]};
  core.completeness=sections.map(s=>({section:s.title,source:s.source,sourceCount:s.sourceCount,exportCount:s.rows.length,status:s.sourceCount===s.rows.length?'PASS':'FAIL'}));
  core.completeness.push({section:'Unikalne talenty',source:'Nazwy wszystkich definicji',sourceCount:C.ALL_TALENTS.length,exportCount:new Set(talents.map(t=>t.name)).size,status:new Set(talents.map(t=>t.name)).size===C.ALL_TALENTS.length?'PASS':'FAIL'});
  core.completeness.push({section:'Jestestwa ras',source:'RACE_IDENTITY',sourceCount:Object.values(C.RACES).filter(r=>r.playable!==false).length,exportCount:sections[0].rows.filter(r=>r.identity).length,status:sections[0].rows.every(r=>r.identity)?'PASS':'FAIL'});
  return core;
}
const labels={description:'Opis',name:'Nazwa',label:'Nazwa',requirements:'Wymagania',stats:'Statystyki',growth:'Przyrosty',values:'Statystyki startowe',resist:'Odporności',identity:'Jestestwo',ranks:'Rangi',costEXP:'Koszt EXP',costEXPWithTeacher:'EXP z nauczycielem',requiredTier:'Wymagany Tier',effectTier:'Tier efektu',rank:'Ranga',level:'Poziom',tier:'Tier',cost:'Koszt',traits:'Cechy',lifePath:'Ścieżka Życia',species:'Rasa',archetype:'Archetyp',damage:'Obrażenia',delay:'OP',maxRangeMeters:'Maksymalny zasięg (m)',duration:'Czas',range:'Zakres',note:'Uwagi',source:'Źródło',consequence:'Konsekwencje',cumulativeBenefits:'Łączne bonusy poziomów'};
function readable(value){
  if(Array.isArray(value))return value.map(readable).join('; ');
  if(value&&typeof value==='object')return Object.entries(value).filter(([,v])=>v!==undefined).map(([k,v])=>(labels[k]??k)+': '+readable(v)).join(' · ');
  return value===true?'tak':value===false?'nie':String(value??'—');
}
export function playerCoreMarkdown147(core){
  const out=['# '+core.title+' '+core.version,'','Eksport aktualnych definicji systemu. Nie obejmuje sekretów świata, NPC ani danych postaci.',''];
  for(const s of core.sections){out.push('## '+s.title,'');for(const row of s.rows){out.push('### '+(row.name??row.label??row.lifePath??(row.level?'Poziom '+row.level:row.id)??s.title),'');for(const [k,v]of Object.entries(row))if(v!==undefined&&!['id','name','label'].includes(k))out.push('**'+(labels[k]??k)+':** '+readable(v)+'  ');out.push('');}}
  return out.join('\n');
}
export function completenessMarkdown147(core){return '# Kompletność Player Core '+core.version+'\n\n| Sekcja | Źródło | W źródle | Wyeksportowano | Wynik |\n|---|---|---:|---:|---|\n'+core.completeness.map(r=>`| ${r.section} | ${r.source} | ${r.sourceCount} | ${r.exportCount} | ${r.status} |`).join('\n')+'\n\nLiczby dotyczą faktycznie wyeksportowanych definicji, a nie wystąpień nazw w tekście.\n\nWyłączone niegrywalne placeholdery: '+core.excluded.map(e=>e.name+' — '+e.reason).join('; ')+'.\n';}
export async function exportPlayerCore147(){
  const core=buildPlayerCore147({version:game.system.version,wounds:await loadLingeringWounds()});
  if(core.completeness.some(r=>r.status!=='PASS'))throw Error('Eksport niekompletny — sprawdź raport kompletności.');
  for(const [name,body,mime]of [['PLAYER-CORE-DATA.json',JSON.stringify(core,null,2),'application/json'],['PLAYER-CORE-DATA.md',playerCoreMarkdown147(core),'text/markdown'],['PLAYER-CORE-COMPLETENESS.md',completenessMarkdown147(core),'text/markdown']])foundry.utils.saveDataToFile(body,mime,name);
  return core;
}
