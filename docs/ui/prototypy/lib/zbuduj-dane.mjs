// Buduje dane.js z modułów systemu: node docs/ui/prototypy/lib/zbuduj-dane.mjs
// Reguły (kości, tracker, Rany) są wklejane bez zmian z modułów, żeby prototypy liczyły tak samo.
import {writeFileSync} from 'node:fs';
const h={get:(t,k)=>k in t?t[k]:(t[k]=atrapa())};function atrapa(){return new Proxy(function(){return class{}},h);}
class B{static DEFAULT_OPTIONS={};static defineSchema(){return {};}}
Object.assign(globalThis,{foundry:{applications:{api:{HandlebarsApplicationMixin:c=>c,ApplicationV2:B,DialogV2:B,DocumentSheetV2:B},sheets:{ActorSheetV2:B,ItemSheetV2:B},handlebars:{}},abstract:{TypeDataModel:B},data:{fields:atrapa()},utils:{deepClone:structuredClone,escapeHTML:s=>s,mergeObject:Object.assign}},
 Hooks:{on(){},once(){}},game:{user:{isGM:true},settings:{get(){}}},Actor:class{},Item:class{},Combat:class{},Combatant:class{},ui:{},CONFIG:{},CONST:{}});
const M=new URL('../../../../gahla-resurrected/module/',import.meta.url);
const [C,R,T,K,I]=await Promise.all(['content','rules','tracker-rules','canonical-rules','creation-catalog147'].map(f=>import(new URL(f+'.mjs',M))));
const rasy=Object.values(C.RACES).filter(r=>r.playable).map(r=>({key:r.key,label:r.label,stats:r.usesHumanBase?C.RACES.human.stats:r.stats,resist:r.resist,opis:I.RACE_IDENTITY[r.key].description}));
const dane={rasy,
 archetypy:Object.values(C.ARCHETYPES).map(({key,label,bgl,speed,defense,resist})=>({key,label,bgl,speed,defense,resist})),
 sciezki:C.LIFE_PATHS.filter(p=>!p.special).map(({species,archetype,lifePath,zyw,values})=>({species,archetype,lifePath,zyw,values})),
 bronie:C.WEAPONS.filter(w=>!w.system.isRanged&&w.system.delay&&w.name!=='Walka bez broni').map(w=>({name:w.name,damage:w.system.damage,op:w.system.delay,hands:w.system.hands,traits:w.system.traits,pen:w.system.penetration||0})),
 stany:Object.fromEntries(Object.entries(C.CONDITIONS).map(([k,v])=>[k,{label:v.label,opis:v.description}]))};
const f=[R.ceil10,R.reverseD100,R.d100Result,R.evaluateTest,R.parseDiceFormula,R.pickHitLocation,R.tierFromLevel,K.thresholdWounds,
 T.effectiveSegments,T.trackerReactionMax,T.normalizeTrackerState,T.startTrackerRound,T.applyTrackerReaction,T.applyTrackerAction,T.applyTrackerPass];
const src='// Plik generowany przez zbuduj-dane.mjs. Nie edytuj ręcznie.\nconst DANE='+JSON.stringify(dane)+';\nconst TIERS='+JSON.stringify(C.TIERS??[{tier:1,min:1,max:1}])+';\n'+f.map(x=>x.toString()).join('\n')+'\n';
writeFileSync(new URL('dane.js',import.meta.url),src);
console.log('dane.js',src.length,'B; rasy',rasy.length,'ścieżki',dane.sciezki.length,'bronie',dane.bronie.length);
