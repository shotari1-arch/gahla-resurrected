import {DialogV2} from "./okna.mjs";
import {NS,itemsOf,TALENT_RULES,ruleValue,conditionLevel} from './effects-engine.mjs';
import {ALL_TALENTS,CONDITIONS} from './rules.mjs';
import {rankData,rankSteps} from './talent-ranks.mjs';
import {requireGM,serial} from './automation-runtime.mjs';
import {talentErrors} from './automation-rules.mjs';
import {captureApplicationScroll,restoreApplicationScroll} from './ui-state.mjs';
const {ApplicationV2,HandlebarsApplicationMixin}=foundry.applications.api;
export const GROUPS137=[
 ['Cechy',{sf:'SF',zr:'ZR',per:'PER',er:'ER',um:'UM',wia:'WIA',og:'OG',zyw:'ŻYW',bgl:'BGŁ'}],
 ['Obrona i zasoby',{defense:'Obrona',speed:'SZ',auraMax:'Maksymalna Aura',physicalResistance:'Odporność Fizyczna',mentalResistance:'Odporność Psychiczna',magicalResistance:'Odporność Magiczna',spiritualResistance:'Odporność Duchowa',threshold:'Wszystkie Progi I / II'}],
 ['Ataki i testy',{hit:'Trafienie ataku',test:'Testy cech i ataki',attackDice:'Kości obrażeń ataku',penetration:'Penetracja',disadvantage:'Utrudnienia'}],
 ['Opóźnienia i miejsca',{delay:'OP akcji (z zachowaniem minimum)',attackDelay:'OP ataku',spellDelay:'OP czaru / cudu',mageSlots:'Miejsca na zaklęcia',maneuverSlots:'Miejsca na manewry'}]
];
const targets=new Set(GROUPS137.flatMap(([,v])=>Object.keys(v)));
export function buildRules137(values={},presets=[],tier=1){
 if(!Number.isInteger(tier)||tier<1||tier>4)throw Error('Tier efektów musi wynosić 1–4.');
 const rules=[];
 for(const [target,raw]of Object.entries(values)){
  if(!targets.has(target))throw Error('Nieznany modyfikator.');
  if(raw===''||raw==null)continue;
  const value=Number(String(raw).replace('−','-'));
  if(!Number.isSafeInteger(value))throw Error('Modyfikatory muszą być całkowitymi liczbami ±X.');
  if(value)rules.push({target,op:'add',value,when:target==='hit'?{kind:'attack'}:{}});
 }
 for(const name of new Set(presets)){
  if(!Object.hasOwn(TALENT_RULES,name))throw Error('Nieznany szablon efektu.');
  for(const r of TALENT_RULES[name]){const rule=structuredClone(r);rule.value=ruleValue(r.value,tier)*(r.scale==='tier'?tier:1);delete rule.scale;rules.push(rule);}
 }
 return rules;
}
export async function createCustom137(actor,{name,description='',kind='buff',values={},presets=[],tier=1}={}){
 requireGM();if(!actor)throw Error('Wybierz postać.');
 if(!['item','buff','debuff'].includes(kind)||!String(name??'').trim())throw Error('Podaj nazwę i typ.');
 const modifiers=buildRules137(values,presets,Number(tier));
 if(!modifiers.length&&!String(description).trim())throw Error('Dodaj efekt lub opis zasady rozstrzyganej przez MG.');
 const flags={[NS]:{custom137:{kind,wornAccessory:kind==='item',description:String(description),createdBy:game.user.id,presets:[...presets],tier:Number(tier)},modifiers}};
 return serial(actor.uuid,()=>kind==='item'?actor.createEmbeddedDocuments('Item',[{name:String(name).trim(),type:'equipment',img:'icons/svg/item-bag.svg',system:{description:String(description),equipped:true,quantity:1},flags}]):actor.createEmbeddedDocuments('ActiveEffect',[{name:String(name).trim(),img:'icons/svg/aura.svg',disabled:false,transfer:false,changes:[],flags}]));
}
export async function grantTalent137(actor,name,rank,reason){
 requireGM();if(!actor||!String(reason??'').trim())throw Error('Wybierz postać i podaj uzasadnienie MG.');
 return serial(actor.uuid,async()=>{
  const def=ALL_TALENTS.find(d=>d.name===name);if(!def||/WIP/i.test(def.description))throw Error('Brak ukończonej definicji talentu.');
  if(itemsOf(actor).some(i=>i.type==='talent'&&i.name===name))throw Error('Postać ma już ten talent. Zmień istniejący wpis zamiast tworzyć duplikat.');
  if(def.rankNeedsDecision&&Number(rank)>1)throw Error('Kolejne rangi tego talentu nie są jeszcze dostępne.');
  const data=rankData(def,Number(rank));
  const errors=talentErrors(actor,def,Number(rank)).filter(e=>!(def.category==='archetype'&&['Niewłaściwa rasa, archetyp, bóstwo lub Ścieżka Życia','Przekroczony Tier mostu archetypów'].includes(e)));
  if(errors.length)throw Error(errors.join('; '));
  return actor.createEmbeddedDocuments('Item',[{name:def.name,type:'talent',img:'icons/svg/book.svg',system:{...def,...data,learned:true},flags:{[NS]:{gmGrant137:{archetypeException:def.category==='archetype',reason:String(reason),by:game.user.id,rank:Number(rank)}}}}]);
 });
}
export class GahlaCustom137 extends HandlebarsApplicationMixin(ApplicationV2){
 static DEFAULT_OPTIONS={classes:['gahla','gahla-tool120','gahla-custom137'],tag:'div',position:{width:820,height:760},window:{resizable:true,title:'Własne przedmioty i efekty'},actions:{create:GahlaCustom137.create,grant:GahlaCustom137.grant,state:GahlaCustom137.state,toggle:GahlaCustom137.toggle}};
 static PARTS={main:{template:`systems/${NS}/templates/apps/custom137.hbs`,scrollable:[""]}};
 constructor({actor=null,...options}={}){super(options);this.actor=actor;}
 async _prepareContext(){requireGM();captureApplicationScroll(this);const a=this.actor;return {ready:Boolean(a),
  actors:Array.from(game.actors??[]).map(x=>({uuid:x.uuid,name:x.name,selected:x.uuid===a?.uuid})),
  groups:GROUPS137.map(([name,fields])=>({name,fields:Object.entries(fields).map(([key,label])=>({key,label}))})),
  presets:Object.keys(TALENT_RULES).map(name=>({name,description:ALL_TALENTS.find(d=>d.name===name)?.description??''})),
  talents:ALL_TALENTS.filter(d=>!/WIP/i.test(d.description)).map(d=>({name:d.name,steps:rankSteps(d).map(s=>({value:d.name+'|'+s.rank,label:d.name+', ranga '+s.rank}))})),
  conditions:Object.entries(CONDITIONS).map(([key,v])=>({key,label:v.label,description:v.description??'',active:!!conditionLevel(a,key)})),
  entries:[...itemsOf(a),...Array.from(a?.effects??[])].filter(i=>i.flags?.[NS]?.custom137).map(i=>({id:i.id,kind:i.documentName==='ActiveEffect'||i.disabled!==undefined?'ActiveEffect':'Item',name:i.name,enabled:i.disabled!==undefined?!i.disabled:!!i.system?.equipped,description:i.flags[NS].custom137.description}))
 };}
 async _onRender(c,o){await super._onRender(c,o);restoreApplicationScroll(this);this.element.querySelector('[name="actor137"]').addEventListener('change',async e=>{this.actor=await fromUuid(e.target.value);await this.render({force:true});});}
 value(name){return this.element.querySelector(`[name="${name}"]`)?.value??'';}
 async guard(fn){try{requireGM();if(!this.actor)throw Error('Wybierz postać.');await fn();await this.render({force:true});}catch(e){ui.notifications.error(e.message);}}
 static async create(){await this.guard(async()=>{const values=Object.fromEntries([...this.element.querySelectorAll('[data-mod137]')].map(e=>[e.dataset.mod137,e.value]));await createCustom137(this.actor,{name:this.value('name137'),description:this.value('description137'),kind:this.value('kind137'),values,tier:this.value('tier137'),presets:[...this.element.querySelectorAll('[name="preset137"]:checked')].map(e=>e.value)});ui.notifications.info('Dodano do postaci: '+this.actor.name+'.');});}
 static async grant(){await this.guard(async()=>{const [name,rank]=this.value('talent137').split('|');await grantTalent137(this.actor,name,Number(rank),this.value('reason137'));ui.notifications.info('Nadano talent: '+name+'.');});}
 static async state(e,t){await this.guard(()=>this.actor.toggleCondition(t.dataset.key));}
 static async toggle(e,t){await this.guard(async()=>{const collection=t.dataset.kind==='Item'?itemsOf(this.actor):Array.from(this.actor.effects??[]),entry=collection.find(i=>i.id===t.dataset.id);if(!entry?.flags?.[NS]?.custom137)throw Error('Brak wpisu.');await entry.update(t.dataset.kind==='Item'?{'system.equipped':!entry.system.equipped}:{disabled:!entry.disabled});});}
}
