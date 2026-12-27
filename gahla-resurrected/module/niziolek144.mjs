import {DialogV2} from "./okna.mjs";
import {GENERAL_TALENTS} from './content.mjs';
import {itemsOf} from './effects-engine.mjs';

const pending=new WeakMap();
const fortune=i=>i?.type==='talent'&&String(i.name).toLocaleLowerCase('pl')==='kowal własnego losu';
/** Explicit document lifecycle reconciliation; never called from derived preparation. */
export async function ensureFortune144(actor){
  if(!actor?.createEmbeddedDocuments)return false;
  if(pending.has(actor))return false;
  const operation=Promise.resolve().then(async()=>{
    const items=itemsOf(actor);
    if(!items.some(i=>i.type==='talent'&&i.system?.learned&&i.name==='Szczęście Niziołka')){
      const owned=items.filter(i=>fortune(i)&&i.flags?.['gahla-resurrected']?.grant145?.exclusive===true&&i.flags['gahla-resurrected'].grant145.source==='Szczęście Niziołka');
      if(owned.length)await actor.deleteEmbeddedDocuments('Item',owned.map(i=>i.id));
      return false;
    }
    const existing=items.find(fortune);
    if(existing){if(!existing.system?.learned)await existing.update({'system.learned':true});return false;}
    const def=GENERAL_TALENTS.find(fortuneName=>fortune({type:'talent',name:fortuneName.name}));
    if(!def)throw Error('Brak Kowala Własnego Losu w katalogu.');
    await actor.createEmbeddedDocuments('Item',[{name:def.name,type:'talent',flags:{'gahla-resurrected':{grant145:{source:'Szczęście Niziołka',exclusive:true}}},system:{category:'general',learned:true,level:1,rank:1,effectTier:1,maxLevel:1,maxRank:1,description:def.description,requirements:def.requirements}}]);
    return true;
  });
  pending.set(actor,operation);
  try{return await operation;}finally{pending.delete(actor);}
}

/** The player explicitly identifies the test; no inference from free-text labels. */
export async function testContext144(actor,stat,context){
  const has=name=>itemsOf(actor).some(i=>i.type==='talent'&&i.system?.learned&&i.name===name);
  let options;
  if(stat==='zr'&&!context.task&&has('Zręczne Palce'))options=[['','Zwykły test ZR'],['lock','Otwieranie zamka'],['trap','Rozbrajanie pułapki'],['pickpocket','Kradzież kieszonkowa'],['smallObject','Precyzyjna manipulacja małym przedmiotem']];
  if(stat==='mentalResistance'&&!context.againstCondition&&has('Twardy jak Korzeń'))options=[['','Zwykła Odporność Psychiczna'],['frightened','Przerażenie'],['intimidation','Zastraszanie']];
  if(['mentalResistance','spiritualResistance'].includes(stat)&&!context.againstCondition&&has('Niosący Sprawiedliwość'))options=[...(options??[['','Zwykła Odporność']]),['darkness','Wpływ Mroku (Ułatwienie)']];
  if(!options)return context;
  const esc=v=>foundry.utils.escapeHTML(String(v??''));
  const result=await DialogV2.input({window:{resizable:true,title:'Czego dotyczy test?'},content:'<label>Rodzaj testu<select name="context">'+options.map(([key,label])=>`<option value="${esc(key)}">${esc(label)}</option>`).join('')+'</select></label>',ok:{label:'Rzuć test'}});
  if(!result)return null;
  if(!options.some(([key])=>key===result.context))throw Error('Nieprawidłowy kontekst testu.');
  return {...context,[stat==='zr'?'task':'againstCondition']:result.context};
}
