/**
 * Atak dwiema brońmi: jeden test trafienia, kości pierwszej broni i połowa kości drugiej,
 * koszt pierwszej i połowa kosztu drugiej. Tak samo liczy narzedzia/dwie-bronie.mjs.
 */
import {parseDiceFormula} from './rules.mjs';
import {profile119,tier119,naturalAttack119} from './talent-values119.mjs';
import {handsTier136} from './hands136.mjs';
/** Kara do trafienia bez talentu Oburęczny. */
export const DUAL_PENALTY=-20;
/** Premie Oburęcznego na kolejnych rangach. */
const OBURECZNY={hit:[0,0,10,20],discount:[0,1,2,2]};
const traits=weapon=>(weapon?.system?.traits??[]).map(t=>String(t).toLowerCase());
const isMelee=weapon=>weapon?.type==='weapon'&&!weapon.system.isRanged&&!weapon.system.reload&&!naturalAttack119(weapon);
/** light: Lekka lub Szybka, basic: Podstawowa lub Prosta, heavy: każda inna. */
export function weaponWeight(weapon){
  const t=traits(weapon);
  return t.some(x=>x.includes('lekka')||x.includes('szybka'))?'light':t.some(x=>x.includes('podstawowa')||x.includes('prosta'))?'basic':'heavy';
}
/** Ranga Chwytu Tytana, na którą pozwala SF postaci. */
export function titanRank(actor){
  const sf=Number(actor?.system?.stats?.sf)||0;let rank=tier119(actor,'Chwyt Tytana');
  while(rank>0&&sf<profile119('Chwyt Tytana',rank).sf)rank--;
  return rank;
}
/** Powód, dla którego tej pary broni nie można użyć razem, albo pusty tekst. */
export function dualError(actor,main,second){
  if(!main||!second||main.id===second.id)return 'Wybierz dwie różne bronie.';
  if(!isMelee(main)||!isMelee(second))return 'Atak dwiema brońmi wymaga dwóch broni do walki wręcz.';
  if(!main.system.equipped||!second.system.equipped)return 'Obie bronie muszą być wyposażone.';
  const rank=titanRank(actor),need={light:0,basic:1,heavy:3},needed=Math.max(need[weaponWeight(main)],need[weaponWeight(second)]);
  if(rank<needed)return needed===1?'Dwie bronie podstawowe wymagają Chwytu Tytana T1 i SF 40. Bez niego: tylko Lekkie lub Szybkie.':'Taka para broni wymaga Chwytu Tytana T3 i SF 50.';
  const shields=Array.from(actor.items??[]).filter(i=>i.type==='armor'&&i.system.isShield&&i.system.equipped).length;
  if(2+shields>(handsTier136(actor)?4:2))return 'Tarcza zajmuje rękę potrzebną na drugą broń.';
  return '';
}
/** Druga broń w ataku: dodatkowe kości, segmenty i modyfikator trafienia. */
export function dualProfile(actor,main,second){
  const error=dualError(actor,main,second);if(error)return {ok:false,error};
  const rank=tier119(actor,'Oburęczny'),titan=titanRank(actor),p=titan?profile119('Chwyt Tytana',titan):null;
  const heavy=[main,second].filter(w=>weaponWeight(w)==='heavy').length,light=heavy===0;
  const count=parseDiceFormula(second.system.damage||'0').count,full=Boolean(p?.fullSecondDice&&light);
  // Premie obu talentów się nie sumują: liczy się wyższa.
  const bonus=Math.max(rank?OBURECZNY.hit[rank-1]:0,light?p?.lightHit??0:heavy===2?p?.heavyHit??0:0);
  const discount=Math.max(rank?OBURECZNY.discount[rank-1]:0,light||titan>=4?p?.secondDiscount??0:0);
  return {ok:true,id:second.id,name:second.name,dice:full?count:Math.ceil(count/2),cost:Math.max(1,Math.ceil(Number(second.system.delay||3)/2)-discount),hit:(rank?0:DUAL_PENALTY)+bonus};
}
/** Bronie, które można dodać do wskazanej. */
export const secondWeapons=(actor,main)=>Array.from(actor?.items??[]).filter(i=>i.type==='weapon'&&!dualError(actor,main,i));
export const dualLabel=d=>`${d.name}: +${d.dice}k10, +${d.cost} OP, ${d.hit<0?'−':'+'}${Math.abs(d.hit)} trafienia`;
