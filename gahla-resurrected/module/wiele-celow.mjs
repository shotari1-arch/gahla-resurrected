import {DialogV2} from "./okna.mjs";
import {NS,itemsOf,modified,resourceState} from './effects-engine.mjs';
import {automation,requireOwner,serial,consumeStun,rollWithDeclarations} from './automation-runtime.mjs';
import {tier119,profile119} from './talent-values119.mjs';
import {effectiveSegments} from './tracker-rules.mjs';
import {checkRanged120} from './ranged120.mjs';
import {pickHitLocation,randomUniform,evaluateTest} from './rules.mjs';
import {combatOf} from './starcie.mjs';
/** Jeden atak przeciw kilku celom, każdy broni się osobno. Zamaszysty ma osobny test trafienia na każdy cel, Grad Strzał jeden wspólny. */
const esc=v=>foundry.utils.escapeHTML(String(v??''));
const markedActors=()=>Array.from(game.user?.targets??[]).map(t=>t.actor).filter(Boolean);
export const twoHandedMelee=weapon=>weapon?.type==='weapon'&&Number(weapon.system.hands)===2&&!weapon.system.isRanged&&!weapon.system.reload;

/** Cele dodatkowe: podane wprost (przerzut, Akcja Długa) albo pozostałe cele zaznaczone przez gracza. */
export async function resolveExtraTargets(actor,main,given,limit,{useMarked=true}={}){
  const list=[];
  for(const x of given?.length?given:useMarked&&limit>0?markedActors():[]){
    const target=typeof x==='string'?await fromUuid(x):x?.uuid&&!x.system?await fromUuid(x.uuid):x;
    if(target&&target.uuid!==main.uuid&&target.uuid!==actor.uuid&&!list.some(e=>e.actor.uuid===target.uuid))list.push({actor:target,declaredDefense:x.declaredDefense??null});
  }
  if(limit>0&&useMarked&&!list.length)ui.notifications.info(`Ten atak może trafić także ${limit===1?'jeden dodatkowy cel':`dodatkowe cele (do ${limit})`}. Zaznacz tokeny przed atakiem.`);
  return list.slice(0,limit);
}
/** Obrona dodatkowego celu Zamaszystego: ZR z premią za Unik. Śpiący nie broni się wcale. */
export async function sweepDodge(target,bonus=0){
  if(target.hasCondition?.('asleep'))return {success:false,roll:100,target:0,bonus:0};
  const context={kind:'test',stat:'zr',movement:true},threshold=Number(target.system.stats?.zr||0)+Number(bonus||0)+modified(target,0,'test',context);
  const r=await rollWithDeclarations(target,{advantage:modified(target,0,'advantage',context)>0,disadvantage:modified(target,0,'disadvantage',context)>0||Boolean(target.hasCondition?.('frozen'))});
  return {success:evaluateTest(r.final,threshold).success,roll:r.final,target:threshold,bonus:Number(bonus||0)};
}
/** Ułamek obrażeń kolejnego celu Zamaszystego. index 0 to pierwszy cel dodatkowy. */
export function sweepShare(actor,weapon,index){
  const full=twoHandedMelee(weapon)?Number(profile119('Rozmach Olbrzyma',tier119(actor,'Rozmach Olbrzyma'))?.fullTargets??1):1;
  return index+2<=full?1:.5;
}
/** Karty ataku należące do tego samego rzutu: przerzut unieważnia je razem. Karta z osobnym testem do nich nie należy. */
export const sharedAttackCards=messageId=>Array.from(game.messages?.contents??game.messages?.values?.()??[]).filter(m=>{const a=m.flags?.[NS]?.attack;return a?.sharedFrom===messageId&&!a.ownRoll;});
export const sharedDamageRolled=(actor,messageId)=>sharedAttackCards(messageId).some(m=>actor.flags?.[NS]?.attacks?.[m.id]?.damageRolled);
export async function replaceSharedCards(actor,cards){if(cards.length)await actor.update(Object.fromEntries(cards.map(m=>[`flags.${NS}.attacks.${m.id}`,{damageRolled:true,replaced:true}])));}

/** Rozmach Olbrzyma T4: zadeklarowany atak bronią dwuręczną z bazowym kosztem 4 OP. */
export const giantSwingReady=(actor,weapon)=>twoHandedMelee(weapon)&&Boolean(combatOf(actor)?.id)&&actor.flags?.[NS]?.automation?.giantSwing?.combatId===combatOf(actor).id;
export async function consumeGiantSwing(actor){const a=automation(actor);a.giantSwing=null;await actor.setFlag(NS,'automation',a);}

async function spendUse(actor,item){
  const a=automation(actor),state=resourceState(actor,item),key=item.flags?.[NS]?.resourcePool118??item.id;a.resources??={};
  a.resources[key]={...(a.resources[key]??{}),remaining:state.remaining-1,combatId:combatOf(actor)?.id};await actor.setFlag(NS,'automation',a);
}
const mainTarget=async(actor,uuid)=>(uuid?await fromUuid(uuid):null)??markedActors().find(t=>t.uuid!==actor.uuid)??null;

export async function shieldBash(actor,item,{targetUuid=''}={}){
  if(!combatOf(actor)?.started)throw Error('Uderzenie Tarczą wymaga rozpoczętej walki.');
  const tier=tier119(actor,'Uderzenie Tarczą'),p=profile119('Uderzenie Tarczą',tier),state=resourceState(actor,item);
  if(!(state?.remaining>0))throw Error('Uderzenie Tarczą zostało już wykorzystane w tej walce.');
  const shield=actor.activeArmor.find(i=>i.system.isShield);if(!shield)throw Error('Wyposaż tarczę.');
  const target=await mainTarget(actor,targetUuid);if(!target)throw Error('Zaznacz cel uderzenia tarczą.');
  const result=await actor.rollAttack(target,shield,{promptModifier:false,declaredShots:1,special:{name:'Uderzenie Tarczą',cost:p.segments,conditions:['stunned'],bonusConditions:tier>=p.proneTier?['prone']:[],resistDisadvantage:tier>=p.disadvantageTier}});
  if(result&&!result.transferred&&(result.queued!==false))await spendUse(actor,item);
  return result;
}

const readyBow=actor=>itemsOf(actor).find(i=>i.type==='weapon'&&i.system.equipped&&(i.system.isRanged||i.system.reload));
export async function arrowHail(actor,item,{targetUuids=[],area=null}={}){
  const tier=tier119(actor,'Grad Strzał'),p=profile119('Grad Strzał',tier),weapon=readyBow(actor);
  if(!weapon)throw Error('Wyposaż broń dystansową.');
  if(weapon.flags?.[NS]?.loadedShots===0)throw Error('Przeładuj broń przed Gradem Strzał.');
  const targets=targetUuids.length?(await Promise.all(targetUuids.map(u=>fromUuid(u)))).filter(Boolean):markedActors().filter(t=>t.uuid!==actor.uuid);
  if(!targets.length)throw Error('Zaznacz cele Gradu Strzał.');
  if(area===null&&tier>=p.areaTier){
    const fd=await DialogV2.input({window:{resizable:true,title:'Grad Strzał'},content:`<label>Sposób<select name="mode"><option value="targets">Wybrane cele (do ${p.targets}) — ${p.segments} segmenty</option><option value="area">Obszar ${p.areaRadius} m — ${p.segments+p.areaExtraCost} segmentów, ${p.areaDice}k10 po nieudanym teście ZR</option></select></label>`,ok:{label:'Strzelaj'}});
    if(!fd)return null;area=fd.mode==='area';
  }
  for(const t of targets){const r=checkRanged120(actor,t,weapon);if(r?.category&&r.category!=='bliski')throw Error(`Grad Strzał działa w bliskim zasięgu. ${t.name}: ${r.category}.`);}
  if(area){if(tier<p.areaTier)throw Error('Ostrzał obszaru daje dopiero czwarta ranga.');return hailArea(actor,weapon,targets,p);}
  if(targets.length>p.targets)throw Error(`Grad Strzał obejmuje najwyżej ${p.targets} cele.`);
  const [main,...rest]=targets;
  return actor.rollAttack(main,weapon,{promptModifier:false,declaredShots:1,extraTargets:rest.map(t=>t.uuid),special:{name:'Grad Strzał',cost:p.segments,extraTargets:p.targets-1,diceDelta:p.dicePenalty}});
}
async function hailArea(actor,weapon,targets,p){
  const s=actor.system.combat,cost=Math.max(1,modified(actor,p.segments+p.areaExtraCost,'delay',{kind:'special'}));
  if(combatOf(actor)?.started){
    if(s.passedThisRound||s.done||s.longDebt||s.longReady)throw Error('Akcja własna nie jest teraz dostępna.');
    if(effectiveSegments(s)<cost){const t=await actor.promptTransferIfShort?.(cost);if(t?.transferred)return {transferred:true};throw Error('Za mało segmentów na Grad Strzał.');}
    if(await consumeStun(actor))return null;
    const paid=await actor.trackerAction(cost,'n');if(!paid.ok)throw Error(paid.error);
  }
  await weapon.update({[`flags.${NS}.loadedShots`]:0});
  const buttons=targets.map(t=>`<button type="button" data-action="gahla-hail-dodge" data-target="${esc(t.uuid)}">${esc(t.name)}: rzuć test ZR</button>`).join('');
  await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:`<div class="gahla-chat gahla-chat-card"><header class="gahla-chat-header"><div><h3>Grad Strzał, obszar ${p.areaRadius} m</h3><p>${esc(weapon.name)}, ${cost} OP</p></div></header><p>Każda istota w obszarze wykonuje test ZR. Porażka: ${p.areaDice}k10 obrażeń.</p><div class="gahla-chat-actions">${buttons}</div></div>`,flags:{[NS]:{hail:{attacker:actor.uuid,weapon:weapon.uuid,targets:targets.map(t=>t.uuid),dice:p.areaDice}}}});
  return {area:true,delay:cost};
}
export async function handleHail(button){
  if(button.dataset.action!=='gahla-hail-dodge')return false;
  const message=game.messages.get(button.closest('[data-message-id]')?.dataset.messageId),hail=message?.flags?.[NS]?.hail;
  if(!hail||!hail.targets.includes(button.dataset.target))throw Error('Cel nie należy do tej karty.');
  const target=await fromUuid(button.dataset.target),attacker=await fromUuid(hail.attacker),weapon=await fromUuid(hail.weapon);requireOwner(target);
  if(!attacker||!weapon)throw Error('Strzelec lub broń nie jest już dostępna.');
  return serial('hail:'+target.uuid,async()=>{
    if(target.flags?.[NS]?.spellEffects?.[message.id])throw Error('Ten test już wykonano.');
    const result=await target.rollTest('zr',{label:'Grad Strzał — test ZR',promptModifier:false,movement:true});if(!result)return true;
    await target.setFlag(NS,'spellEffects',{...target.flags?.[NS]?.spellEffects,[message.id]:true});button.disabled=true;
    if(!result.success)await attacker.rollDamageAgainst(target,weapon,{success:true,location:pickHitLocation(Math.floor(randomUniform()*100)+1,true),special:{name:'Grad Strzał'}},{fixedDice:hail.dice});
    return true;
  });
}

/** Uderzenie Tarczą T4: do końca następnej rundy cel ma Utrudnienie przeciw fizycznym efektom kontroli tego atakującego. */
const CONTROL=new Set(['stunned','prone','pushed','slowed','frozen','shocked','blind','asleep']);
export function controlDisadvantage(target,cast,key,resist){
  if(resist!=='physical')return false;if(cast.resistDisadvantage)return true;
  const g=target.flags?.[NS]?.shieldGrip;
  return Boolean(g&&CONTROL.has(key)&&g.source===cast.attacker&&g.combatId===combatOf(target)?.id&&Number(combatOf(target)?.round)<=g.expiresRound);
}
export async function holdControl(target,cast){if(cast.resistDisadvantage&&combatOf(target)?.started)await target.setFlag(NS,'shieldGrip',{source:cast.attacker,combatId:combatOf(target).id,expiresRound:Number(combatOf(target).round)+1});}
