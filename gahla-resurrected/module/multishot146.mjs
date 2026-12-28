import {DialogV2} from "./okna.mjs";
import {NS} from './effects-engine.mjs';
import {requireOwner} from './automation-runtime.mjs';

export function validateSalvo146(shots,points,allocation){
  if(!Number.isInteger(shots)||shots<2||shots>10)throw Error('Nieprawidłowa liczba pocisków.');
  if(!Number.isInteger(allocation?.flatShot)||allocation.flatShot<0||allocation.flatShot>=shots||allocation.hits?.length!==shots)throw Error('Wybierz trafienie dla premii stałych.');
  let spent=0;
  for(const hit of allocation.hits){
    if(![hit.damageDice,hit.penetration].every(n=>Number.isInteger(n)&&n>=0)||typeof hit.prone!=='boolean')throw Error('Premie salwy wymagają nieujemnych liczb całkowitych.');
    spent+=hit.damageDice+2*hit.penetration+(hit.prone?3:0);
  }
  if(allocation.location)spent+=2;
  if(spent>Math.max(0,Number(points)||0))throw Error('Przekroczono wspólną pulę bonusu całej salwy.');
  return {...structuredClone(allocation),spent};
}

async function chooseSalvo146(shots,points,location=''){
  const names={head:'Głowa',leftArm:'Lewa ręka',rightArm:'Prawa ręka',body:'Korpus',rightLeg:'Prawa noga',leftLeg:'Lewa noga'},rolled=names[location];
  const esc=v=>foundry.utils.escapeHTML(String(v??''));
  const content=`<div class="gahla"><p>Wspólna pula: <b>${Number(points)}</b>. Premie stałe stosujesz raz w całej salwie.</p><label>Premie stałe do pocisku<select name="flatShot">${Array.from({length:shots},(_,i)=>`<option value="${i}">Pocisk ${i+1}</option>`).join('')}</select></label>${Array.from({length:shots},(_,i)=>`<fieldset><legend>Pocisk ${i+1}</legend><label>+k10 (1 pkt)<input type="number" name="dice${i}" value="0" min="0" step="1"></label><label>+Pen. (2 pkt)<input type="number" name="pen${i}" value="0" min="0" step="1"></label><label><input type="checkbox" name="prone${i}"> Powalenie (3 pkt)</label></fieldset>`).join('')}${rolled?`<label>Lokacja całej salwy (zmiana: 2 pkt)<select name="location"><option value="">${esc(rolled)} (z rzutu)</option>${Object.entries(names).filter(([k])=>k!==location).map(([k,n])=>`<option value="${esc(k)}">${esc(n)}</option>`).join('')}</select></label>`:''}</div>`;
  const answer=await DialogV2.input({window:{resizable:true,title:'Wielostrzał — podział bonusów'},content,ok:{label:'Rozlicz salwę'}});
  if(!answer)return null;
  return validateSalvo146(shots,points,{flatShot:Number(answer.flatShot),location:rolled?String(answer.location||''):'',hits:Array.from({length:shots},(_,i)=>({damageDice:Number(answer['dice'+i]),penetration:Number(answer['pen'+i]),prone:!!answer['prone'+i]}))});
}

/** Caller holds the existing per-attack chat lock. Progress persists after each projectile. */
export async function resolveSalvo146(message,attack,attacker,defender,weapon){
  requireOwner(attacker);
  if(!attack.success||attack.stopped)throw Error('Salwa nie trafiła.');
  const saved=attacker.flags?.[NS]?.attacks?.[message.id]??{};
  let allocation=saved.salvo146?.allocation;
  if(!allocation){allocation=await chooseSalvo146(Number(attack.shots),Number(attack.bonusPoints||0),attack.critical&&attack.locationRoll!==null?attack.location:'');if(!allocation)return false;}
  allocation=validateSalvo146(Number(attack.shots),Number(attack.bonusPoints||0),allocation);
  const progress={allocation,completed:[...(saved.salvo146?.completed??[])]};
  await attacker.update({[`flags.${NS}.attacks.${message.id}.salvo146`]:progress});
  const maneuver=attack.maneuver?await fromUuid(attack.maneuver):null;
  for(let i=0;i<attack.shots;i++){
    const projectileId=message.id+'_'+i;
    const existing=Array.from(game.messages?.values?.()??game.messages??[]).some(m=>m.flags?.[NS]?.damage?.projectileId===projectileId);
    if(progress.completed.includes(i)||existing)continue;
    const result=await attacker.rollDamageAgainst(defender,weapon,{...attack,location:allocation.location||attack.location,criticalSuccess:attack.critical,maneuver},{...allocation.hits[i],applyProne:allocation.hits[i].prone,maneuver,singleAttackFlat146:i===allocation.flatShot,projectileId});
    if(!result)return false;
    progress.completed.push(i);
    await attacker.update({[`flags.${NS}.attacks.${message.id}.salvo146`]:progress});
  }
  await attacker.update({[`flags.${NS}.attacks.${message.id}.damageRolled`]:true});return true;
}
