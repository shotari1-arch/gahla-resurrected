import {DialogV2} from "./okna.mjs";
import {handsTier136,handItem136} from './hands136.mjs';
import {handsDialog136} from './hands-runtime136.mjs';
import {accessWeapon120,quickSwap} from './weapon-access120.mjs';
import { NS, itemsOf } from './effects-engine.mjs';
import { preparationErrors, powerSourceProfile, elementKey, spellDamageType } from './canonical-rules.mjs';
const dialog=()=>DialogV2;
const esc=v=>foundry.utils.escapeHTML(String(v??''));
const own=doc=>{if(!doc?.isOwner&&!game.user.isGM)throw Error('Brak uprawnień.');};
export async function togglePreparationPlan(item){
 const actor=item.parent;if(!actor||!['spell','maneuver'].includes(item.type))return;own(actor);
 const next=itemsOf(actor).filter(i=>i.system.prepared&&i.id!==item.id).map(i=>i.id);if(!item.system.prepared)next.push(item.id);
 const errors=preparationErrors(actor,next);if(errors.length)ui.notifications.warn(errors.join('; '));
 await item.update({'system.prepared':!item.system.prepared},{gahlaPreparation:true});
 await actor.setFlag(NS,'preparationPlan',next);

}
export async function configureSource(item){
 own(item);const tier=Math.max(1,Math.min(4,Number(item.system.sourceTier)||1));
 const capacity=tier+Math.max(0,Number(item.system.sourceExtraSlots||0));
 const choices={'':'Niewybrane',test:'+5 UM/WIA',aura:'+1 maksimum Aury',quality:'+1 pkt bonus / +2 krytyk',...Object.fromEntries(['fire','water','earth','wind','light','shadow','lightning','ice'].map(e=>['element:'+e,'+1k10: '+e]))};
 const content='<p>Baza +5 do UM/WIA. Każdy slot jest jednym wyborem.</p>'+Array.from({length:capacity},(_,i)=>'<label>Slot '+(i+1)+' <select name="slot'+i+'">'+Object.entries(choices).map(([k,v])=>'<option value="'+esc(k)+'" '+(item.system.enchantments?.[i]===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>').join('');
 const fd=await dialog().input({window:{resizable:true,title:'Umagicznienie Źródła Mocy'},content,ok:{label:'Zapisz wybory'}});if(!fd)return;
 const slots=Array.from({length:capacity},(_,i)=>fd['slot'+i]).filter(Boolean),p=powerSourceProfile({system:{sourceTier:tier,sourceExtraSlots:item.system.sourceExtraSlots,enchantments:slots}});
 await item.update({'system.enchantments':slots,'system.sourceTestBonus':p.test,'system.sourceBonusPoints':p.bonus,[`flags.${NS}.sourceNeedsReview`]:false});
}
export async function equipItem(item){
 own(item);const actor=item.parent;if(!actor)return;
 if(handsTier136(actor)&&handItem136(item))return handsDialog136(actor);
 if(item.type==='powerSource'&&!item.system.equipped)await actor.updateEmbeddedDocuments('Item',itemsOf(actor).filter(i=>i.type==='powerSource'&&i.id!==item.id&&i.system.equipped).map(i=>({_id:i.id,'system.equipped':false})));
 if(item.type!=='weapon')return item.update({'system.equipped':!item.system.equipped});
 const fd=await dialog().input({window:{resizable:true,title:'Broń w ręku: '+item.name},content:'<p>'+(item.system.accessibility==='packed'?'Broń jest w plecaku, dobycie kosztuje 6 segmentów':'Broń jest pod ręką, dobycie kosztuje 3 segmenty')+'. Poza walką nic nie kosztuje.</p><label>Co zrobić?<select name="mode"><option value="draw">Dobądź</option><option value="switch">Zmień zestaw</option>'+(quickSwap(actor,item)?'<option value="swap">Szybka Wymiana: reakcja za 3 segmenty</option>':'')+'<option value="drop">Upuść za darmo</option><option value="pickup">Podnieś z ziemi za 3 segmenty</option></select></label>',ok:{label:'Wykonaj wybrane'}});if(fd)return accessWeapon120(item,fd.mode);
}
export function itemCanonicalPatch(item,actor){
 if(Number(item.flags?.[NS]?.canonicalVersion)>=11)return null;
 const s=item.system??{},patch={[`flags.${NS}.canonicalVersion`]:11};
 if(item.type==='powerSource'){
  const backup=JSON.parse(JSON.stringify(s));const slots=s.enchantments??[];
  const valid=slots.every(v=>['test','aura','quality'].includes(v)||/^element:(fire|water|earth|wind|light|shadow|lightning|ice)$/.test(v));
  let chosen=valid&&slots.length?[...slots]:null;
  if(!slots.length&&Number(s.sourceTestBonus)<=5&&!Number(s.sourceBonusPoints)&&!s.sourceElement)chosen=[];
  // Only unambiguous old presets can be translated. Never invent mixed allocations.
  if(!chosen&&Number(s.sourceTestBonus)===15&&!Number(s.sourceBonusPoints)&&!s.sourceElement)chosen=['test'];
  if(!chosen&&Number(s.sourceTestBonus)===5&&!Number(s.sourceBonusPoints)&&s.sourceElement)chosen=['element:'+elementKey(s.sourceElement)];
  patch[`flags.${NS}.legacySource`]=backup;
  patch['system.enchantments']=chosen??[];
  patch[`flags.${NS}.sourceNeedsReview`]=!chosen||chosen.length>Number(s.sourceTier||1);
  const p=powerSourceProfile({system:{...s,enchantments:chosen??[]}});patch['system.sourceTestBonus']=p.test;patch['system.sourceBonusPoints']=p.bonus;
 }
 if(item.type==='spell'){
  const school=s.school||actor?.system?.archetype;
  if(school)patch['system.damageType']=spellDamageType(school);
  else patch[`flags.${NS}.schoolNeedsReview`]=true;
  if(['light','shadow'].includes(elementKey(s.element))&&spellDamageType(school)!=='spiritual')patch[`flags.${NS}.illegalElement`]=true;
 }
 if(typeof s.description==='string')patch['system.description']=s.description.replace(/Półmag może używać elementu (Cienia|Światła)\. ?/g,'').replace(/15 × Rany ponad ŻYW/g,'10 × aktualne Rany ponad ŻYW');
 return patch;
}
export function effectCanonicalPatch(effect){
 const d=effect._source?.duration??effect.duration??{};
 if(Number(d.rounds)>0)return {duration:{units:'rounds',value:Number(d.rounds),expiry:'roundStart'},start:{combat:effect.start?.combat??null,round:Number(d.startRound)||0,time:Number(d.startTime)||0},[`flags.${NS}.legacyDuration`]:JSON.parse(JSON.stringify(d))};
 return null;
}
export async function migrateCanonical(){
 if(!game.user.isGM||Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>String(a.id).localeCompare(String(b.id)))[0]?.id!==game.user.id)return;
 const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));
 for(const scene of game.scenes??[])for(const token of scene.tokens??[])if(token.actor&&!token.actorLink)actors.set(token.actor.uuid,token.actor);
 const migrateItem=async(item,actor)=>{const patch=itemCanonicalPatch(item,actor);if(patch)await item.update(patch,{gahlaCanonicalMigration:true});};
 for(const item of game.items??[])await migrateItem(item);
 for(const actor of actors.values()){
  for(const item of itemsOf(actor))await migrateItem(item,actor);
  for(const effect of actor.effects??[]){if(effect.flags?.[NS]?.legacyDuration)continue;const patch=effectCanonicalPatch(effect);if(patch)await effect.update(patch);}
  if(Number(actor.flags?.[NS]?.canonicalVersion)>=11)continue;
  const c=actor.system.combat??{},patch={[`flags.${NS}.canonicalVersion`]:11,[`flags.${NS}.legacyTracker`]:JSON.parse(JSON.stringify(c)),'system.combat.normalDebt':0,'system.combat.reactionPenalty':0,'system.combat.longReady':false,[`flags.${NS}.preparationPlan`]:itemsOf(actor).filter(i=>i.system.prepared).map(i=>i.id)};
  // Old long actions already rolled their effects. Do not replay them as new casts.
  if(c.longDebt>0||c.normalDebt>0){patch[`flags.${NS}.trackerNeedsReview`]=true;patch['system.combat.longDebt']=0;patch['system.combat.done']=true;}
  await actor.update(patch,{gahlaCanonicalMigration:true});
 }
}
export async function awardOptionalFateXP(){
 if(!game.user.isGM||!game.settings.get(NS,'fateXPOptional'))return;
 const actors=Array.from(game.actors??[]).filter(a=>a.type==='character');
 const fd=await dialog().input({window:{resizable:true,title:'Opcjonalne EXP za Punkt Losu'},content:'<p>MG zatwierdza nagrodę i odbiorców. Tymczasowe Punkty Losu nie dają EXP.</p><select name="amount"><option value="10">Indywidualny — 10 EXP</option><option value="100">Grupowy — 100 EXP</option></select>'+actors.map(a=>'<label><input type="checkbox" name="actor_'+esc(a.id)+'" '+(a.hasPlayerOwner?'checked':'')+'>'+esc(a.name)+'</label>').join(''),ok:{label:'Przyznaj EXP'}});
 if(!fd)return;const amount=Number(fd.amount);if(![10,100].includes(amount))return;
 for(const actor of actors)if(fd['actor_'+actor.id])await actor.update({'system.xp':Number(actor.system.xp||0)+amount});
}
export function registerCanonicalHooks(){
 game.settings.register(NS,'fateXPOptional',{name:'Opcjonalne EXP za Punkty Losu (10 / 100)',hint:'Zasada MG; nie jest obowiązkową regułą core.',scope:'world',config:true,type:Boolean,default:false});
 Hooks.on('preUpdateItem',(item,changes,options={})=>{
  if(options.gahlaCanonicalMigration||options.gahlaMigration)return;
  if(item.parent?.flags?.[NS]?.pendingSpell?.itemId===item.id){ui.notifications.warn('Nie zmieniaj czaru podczas jego Akcji Długiej.');return false;}
  const prepared=changes['system.prepared']??changes.system?.prepared;
  const equipped=changes['system.equipped']??changes.system?.equipped;
  if(item.type==='weapon'&&item.parent&&equipped!==undefined&&equipped!==item.system.equipped&&!options.gahlaEquip){ui.notifications.warn('Użyj przycisku dobycia / zmiany zestawu.');return false;}
 });
 Hooks.on('preCreateItem',(item,data,options={})=>{
  const patch=itemCanonicalPatch(item,item.parent);if(patch)item.updateSource(patch);
 });
}
