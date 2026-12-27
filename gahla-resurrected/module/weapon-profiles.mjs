import {RANGED120} from './ranged120.mjs';
export const WEAPON_PROFILES=Object.freeze({dagger:'Sztylet',parryingDagger:'Lewak',shortSword:'Krótki Miecz',longSword:'Długi Miecz',bastardSword:'Miecz Półtoraręczny',greatSword:'Dwuręczny Miecz',hatchet:'Toporek',battleAxe:'Topór Bojowy',greatAxe:'Dwuręczny Topór Bojowy',club:'Maczuga',mace:'Buzdygan',warHammer:'Młot Bojowy',greatHammer:'Młot Dwuręczny',spear:'Włócznia',halberd:'Halabarda'});
/** Rodzaje broni do wyboru w talencie Mistrz Broni: każda broń z katalogu, także dystansowa. */
export const MASTER_KINDS=Object.freeze({...WEAPON_PROFILES,...Object.fromEntries(Object.entries(RANGED120).map(([id,p])=>[id,p.name]))});
export const masterKinds=item=>[...(item?.flags?.['gahla-resurrected']?.weaponKinds??[])].filter(k=>MASTER_KINDS[k]).slice(0,Math.max(1,Number(item?.system?.level)||1));
/** Mistrz Broni: +10 trafienia każdym wybranym rodzajem broni. */
export function masterRules(item){const weaponKind=item?.name==='Mistrz Broni'?masterKinds(item):[];return weaponKind.length?[{target:'hit',op:'add',value:10,when:{weaponKind}}]:[];}
export function profileForName(name){return name==='Walka bez broni'?'unarmed':Object.entries(WEAPON_PROFILES).find(([,v])=>v===name)?.[0]??Object.entries(RANGED120).find(([,p])=>p.name===name)?.[0]??'';}
