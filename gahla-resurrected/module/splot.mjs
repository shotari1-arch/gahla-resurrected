/** Powiązanie Magicznego Manewru z jego czarem. Osobny plik bez importów, bo korzystają z niego reguły slotów. */
const NS='gahla-resurrected';
export const weaveOf=item=>item?.type==='maneuver'?item.flags?.[NS]?.weave??null:null;
/** Czar lub cud wpięty w Magiczny Manewr albo null. */
export function wovenSpell(item,items=item?.parent?.items??[]){
  const weave=weaveOf(item);return weave?Array.from(items).find(i=>i.id===weave.spell&&i.type==='spell')??null:null;
}
/** Zwój wydany przez MG: można go użyć bez talentu szkoły i nie zajmuje slotu. */
export function isScroll(item){
  if(item?.type!=='spell')return false;
  try{return JSON.parse(item.system?.builderState||'{}').scroll===true;}catch{return false;}
}
export const schoolOfSpell=spell=>spell?.system?.school||(spell?.system?.rollStat==='wia'?'Kapłan':'Półmag');
/** Czary zajmujące sloty: przygotowane oraz wpięte w przygotowany Magiczny Manewr. */
export function spellSlotUsers(items){
  const all=Array.from(items??[]);
  return [...all.filter(i=>i.type==='spell'&&i.system.prepared&&!isScroll(i)),...all.filter(i=>i.system?.prepared).map(i=>wovenSpell(i,all)).filter(Boolean)];
}
