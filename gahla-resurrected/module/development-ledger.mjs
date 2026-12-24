import {NS} from './effects-engine.mjs';
import {LIFE_PATHS} from './content.mjs';
import {serial,requireCharacter,requireGM} from './automation-runtime.mjs';
/** Przeciętna nagroda za sesję: podpowiedź w oknach, MG wpisuje dowolną liczbę. */
export const SESSION_XP=100;
const copy=v=>structuredClone(v);
export const getPath=(o,p)=>p.split('.').reduce((v,k)=>v?.[k],o);
export function ledgerState(actor){
 const state=copy(actor.flags?.[NS]?.development??{schema:1,opening:Number(actor.system.xp||0),entries:[]});
 const sum=state.opening+state.entries.reduce((n,e)=>n+e.delta,0),difference=Number(actor.system.xp||0)-sum;
 if(difference)state.entries.push(entry('adjustment','Korekta salda poza historią',difference));
 return state;
}
function entry(kind,label,delta,extra={}){return {id:foundry.utils.randomID(),date:new Date().toISOString(),kind,label,delta,...extra};}
export function ledgerPatch(actor,kind,label,delta,extra={}){
 const state=ledgerState(actor);state.entries.push(entry(kind,label,delta,extra));
 return {['flags.'+NS+'.development']:state};
}
export function ledgerView(actor){
 const state=ledgerState(actor),latest=state.entries.findLast(e=>e.kind==='purchase'&&!e.reverted);
 return {...state,rows:[...state.entries].reverse().map(e=>({...e,dateLabel:new Date(e.date).toLocaleDateString('pl-PL'),amount:e.kind==='level'?'—':(e.delta>0?'+':'')+e.delta,canUndo:e.id===latest?.id})),earned:state.entries.filter(e=>e.kind==='session').reduce((n,e)=>n+e.delta,0)};
}
export async function awardSessionXP(actor,label,amount){
 requireCharacter(actor);const n=Number(amount);if(!String(label).trim()||!Number.isSafeInteger(n)||n<=0)throw Error('Podaj nazwę sesji i dodatnią całkowitą liczbę EXP.');
 return serial(actor.uuid,()=>actor.update({'system.xp':Number(actor.system.xp)+n,...ledgerPatch(actor,'session',String(label).trim(),n)}));
}
/**
 * Rozwój drużyny po sesji. EXP to mały krok, wydawany między sesjami; poziom to duży krok, który MG przyznaje za kamień milowy.
 * Jedno nie wynika z drugiego, więc oba pola są niezależne.
 */
export async function advanceParty(actors,{label='',xp=0,level=false}={}){
 requireGM();const name=String(label).trim(),n=Number(xp)||0;
 if(!name)throw Error('Podaj nazwę sesji albo kamienia milowego.');
 if(!Number.isSafeInteger(n)||n<0||!n&&!level)throw Error('Podaj EXP albo zaznacz awans na kolejny poziom.');
 const party=[...actors].filter(a=>a.type==='character');if(!party.length)throw Error('Wybierz postacie graczy.');
 const done={xp:0,level:0,max:[]};
 for(const actor of party){
  if(n){await awardSessionXP(actor,name,n);done.xp++;}
  if(level){if(Number(actor.system.level)>=11){done.max.push(actor.name);continue;}
   await serial(actor.uuid,()=>{const next=Number(actor.system.level)+1;return actor.update({'system.level':next,...levelProgressionPatch(actor,next),...ledgerPatch(actor,'level','Poziom '+next+': '+name,0)});});done.level++;}
 }
 return done;
}
export function itemSnapshot(item){const raw=item.toObject?.()??item;return copy({name:raw.name,type:raw.type??item.type,system:raw.system,flags:raw.flags??{}});}
export async function undoPurchase(actor,id){
 requireCharacter(actor);return serial(actor.uuid,async()=>{
  const state=ledgerState(actor),purchase=state.entries.findLast(e=>e.kind==='purchase'&&!e.reverted);
  if(!purchase||purchase.id!==id)throw Error('Cofaj zakupy od najnowszego, aby zachować wymagania późniejszych zakupów.');
  const undo=purchase.undo;if(!undo)throw Error('Ten stary zakup nie ma danych do cofnięcia.');
  for(const [key,v]of Object.entries(undo.after??{}))if(JSON.stringify(getPath(actor,key))!==JSON.stringify(v))throw Error('Zmieniono rozwój poza historią. Cofnięcie mogłoby nadpisać późniejsze zmiany.');
  for(const change of undo.items??[]){const item=actor.items.find(i=>i.id===change.id);if(!item||JSON.stringify(itemSnapshot(item))!==JSON.stringify(change.after))throw Error('Talent został zmieniony poza historią. Nie można bezpiecznie cofnąć zakupu.');}
  const completed=[];
  try{
   for(const change of undo.items??[]){const item=actor.items.find(i=>i.id===change.id);if(change.before)await item.update(change.before);else await item.delete();completed.push(change);}
   purchase.reverted=true;state.entries.push(entry('refund','Cofnięto: '+purchase.label,-purchase.delta,{purchaseId:id}));
   await actor.update({...undo.before,'system.xp':Number(actor.system.xp)-purchase.delta,['flags.'+NS+'.development']:state});
  }catch(error){
   for(const change of completed.reverse()){const item=actor.items.find(i=>i.id===change.id);if(item)await item.update(change.after);else await actor.createEmbeddedDocuments('Item',[{_id:change.id,...change.after}],{keepId:true});}
   throw error;
  }
 });
}
export function levelProgressionPatch(actor,target){
 if(actor.type!=='character')return {};
 const old=Number(actor.system.appliedLevel||1),level=Number(target);
 if(!Number.isInteger(level)||level<=old||level>11)return {};
 const experiences=[...(actor.system.experiences??[])],features=[...(actor.system.classFeatures??[])];
 for(const lvl of [3,6,11])if(lvl>old&&lvl<=level){experiences.push('Experience poziomu '+lvl+' — wpisz własne doświadczenie');features.push('Osobny Feature Ścieżki — poziom '+lvl+' — ustal z MG na podstawie wydarzeń, relacji i treningu');}
 return {'system.appliedLevel':level,'system.experiences':experiences,'system.classFeatures':features};
}
/** Każdą cechę można rozwijać: postać z zerowym przyrostem dostaje przyrost ze swojej Ścieżki Życia. */
export function missingGrowthPatch(actor){
 const growth=actor.system.base?.growth??{},path=LIFE_PATHS.find(p=>p.species===actor.system.species&&p.archetype===actor.system.archetype&&p.lifePath===actor.system.lifePath);
 if(!path||!Object.values(growth).some(v=>Number(v)>0))return {};
 return Object.fromEntries(Object.entries(path.growth).filter(([k,v])=>Number(v)>0&&!(Number(growth[k])>0)).map(([k,v])=>['system.base.growth.'+k,Number(v)]));
}
export function registerDevelopmentHooks(){
 Hooks.on('preUpdateActor',(actor,changes)=>{
  if(actor.type!=='character')return;
  const level=changes['system.level']??changes.system?.level;
  if(level!==undefined&&Number(level)!==Number(actor.system.level)&&!game.user?.isGM){ui.notifications.warn('Poziom postaci przyznaje MG za kamień milowy.');return false;}
  if(level!==undefined&&changes['system.appliedLevel']===undefined&&changes.system?.appliedLevel===undefined)Object.assign(changes,levelProgressionPatch(actor,level));
  const xp=changes['system.xp']??changes.system?.xp;
  if(xp!==undefined&&!changes['flags.'+NS+'.development']&&!changes.flags?.[NS]?.development){const delta=Number(xp)-Number(actor.system.xp);if(delta)Object.assign(changes,ledgerPatch(actor,'adjustment','Zmiana EXP poza zakupami',delta));}
 });
}
export async function migrateDevelopment(){
 if(!game.user?.isGM)return;
 const gm=Array.from(game.users??[]).filter(u=>u.active&&u.isGM).sort((a,b)=>String(a.id).localeCompare(String(b.id)))[0];
 if(gm&&gm.id!==game.user.id)return;
 for(const actor of game.actors??[]){if(actor.type!=='character')continue;const patch={...levelProgressionPatch(actor,actor.system.level),...missingGrowthPatch(actor)};if(!actor.flags?.[NS]?.development)patch['flags.'+NS+'.development']=ledgerState(actor);if(Object.keys(patch).length)await actor.update(patch);}
}
