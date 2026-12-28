import {combatOf} from './starcie.mjs';
const NS='gahla-resurrected';
const items=a=>Array.from(a?.items??[]);
export function handsTier136(a){if(a?.system?.species!=='erusanin')return 0;const t=items(a).find(i=>i.type==='talent'&&i.name==='Cztery Ręce'&&i.system.learned);return t?(Number(t.system.rank)>=2||Number(t.system.level)>=3?3:1):0;}
export const handItem136=i=>!i.flags?.[NS]?.custom137?.wornAccessory&&(['weapon','powerSource','equipment'].includes(i.type)||(i.type==='armor'&&i.system.isShield));
export function handsRequired136(i){if(!handItem136(i))return 0;if(i.system.isShield)return 1;if(i.type==='weapon')return Math.max(1,Number(i.system.hands)||1);return Math.max(1,Number(i.flags?.[NS]?.handsRequired136??i.system.hands)||1);}
export function held136(i){if(!handItem136(i)||i.flags?.[NS]?.onGround)return false;const value=i.flags?.[NS]?.held136;return value===true||(value===undefined&&i.system.equipped===true);}
export function validateHands136(a,heldIds,activeIds){
 const all=items(a),held=all.filter(i=>heldIds.includes(i.id)),active=all.filter(i=>activeIds.includes(i.id)),tier=handsTier136(a),errors=[];
 if(!tier)return ['Wymagany talent Cztery Ręce Erusanina.'];
 if(held.length!==new Set(heldIds).size||active.length!==new Set(activeIds).size)errors.push('Nieznany przedmiot.');
 if(held.some(i=>!handItem136(i)))errors.push('Ten przedmiot nie jest przedmiotem trzymanym.');
 if(held.some(i=>!Number.isInteger(handsRequired136(i))||handsRequired136(i)<1))errors.push('Liczba wymaganych rąk musi być dodatnią liczbą całkowitą.');
 if(held.reduce((n,i)=>n+handsRequired136(i),0)>4)errors.push('Przedmioty wymagają więcej niż 4 rąk.');
 if(active.some(i=>!heldIds.includes(i.id)))errors.push('Aktywny przedmiot musi być już trzymany.');
 if(tier<3&&active.some(i=>handsRequired136(i)>=2)&&active.reduce((n,i)=>n+handsRequired136(i),0)>2)errors.push('2H wraz z innymi aktywnymi przedmiotami wymaga Czterech Rąk II (T3).');
 const weapons=active.filter(i=>i.type==='weapon');
 if(weapons.length>1&&weapons.some(i=>handsRequired136(i)>=2)){
  const titan=items(a).find(i=>i.type==='talent'&&i.name==='Chwyt Tytana'&&i.system.learned);
  if(!titan||Number(titan.system.level)<3||Number(a.system.stats?.sf)<(Number(titan.system.level)>=4?60:50))errors.push('Dwie ofensywne bronie z 2H wymagają Chwytu Tytana T3 i odpowiedniego SF; Cztery Ręce tego nie zastępują.');
 }
 return errors;
}
export function activationKey136(a,combat){return combat?.started?[combat.id,combat.round,a.flags?.[NS]?.activation136??0].join(':'):'outside';}
export function freeSwitch136(a,selected,combat){return !!handsTier136(a)&&selected.length>0&&selected.every(i=>held136(i)&&i.system.accessibility!=='packed'&&!i.flags?.[NS]?.onGround)&&(!combat?.started||a.flags?.[NS]?.handsSwitch136!==activationKey136(a,combat));}
export function handsView136(a){const tier=handsTier136(a),all=items(a).filter(handItem136),held=all.filter(held136);return {has:!!tier,tier,freeAvailable:!combatOf(a)?.started||a.flags?.[NS]?.handsSwitch136!==activationKey136(a,combatOf(a)),used:held.reduce((n,i)=>n+handsRequired136(i),0),items:all.map(i=>({id:i.id,name:i.name,hands:handsRequired136(i),held:held136(i),active:!!i.system.equipped,status:i.flags?.[NS]?.onGround?'Ziemia':held136(i)?i.system.equipped?'Trzymany, aktywny':'Trzymany, gotowy':i.system.accessibility==='packed'?'Plecak':'Ekwipunek'})),errors:tier?validateHands136(a,held.map(i=>i.id),all.filter(i=>i.system.equipped).map(i=>i.id)):[]};}
