import {currentRank,effectTier} from './talent-ranks.mjs';
import {activeRule,resourceState,TALENT_RULES,ACTIVE_RULES} from './effects-engine.mjs';
import {secondaryArchetypeBridge} from './talent-eligibility.mjs';
const calculated=new Set(['Oburęczny','Mistrz Bloku','Wojak','Szybka Wymiana','Magiczne Powidoki','Energia Krwi','Żelazne Natarcie','Niosący Sprawiedliwość','Mistrz Broni','Szybki Refleks','Cztery Ręce','Święte Dłonie','Żywotny','Potencjał Magiczny','Potencjał Duchowy','Wnikliwość','Większa Muskulatura','Gibkość','Uczony','Większa Ogłada','Skóra jak Kora','Szybki','Celny Cios','Mocny Cios','Precyzyjny Strzał','Mistrzostwo Aury','Wytrzymały','Szkolenie Mnicha','Blokada Aury','Mistrz Run','Mistrz Tarczy','Szybkie Przeładowanie','Przycelowanie','Sokole Oko','Kontrolowana Sekwencja','Śmiertelny Cios','Szkolenie Oręża','Mistrz Parowania','Wszechstronny','Runotwórstwo','Mistrz Sekwencji','Duchowa Pięść','Celny Strzał','Uzdolnienie Artystyczne','Ruch Cienia','Taktyczny Wybór','Garda Weterana','Szczęście Niziołka','Pamięć Krwi','Bestialska Hybryda','Szybkie Dobycie','Umiejętności Magiczne','Modlitwa','Ulubione zaklęcie / cud','Desperacka Inkantacja','Walka Wręcz','Wielostrzał','Akrobatyczny Unik','Chwyt Tytana','Wybraniec Boży','Święty Wojownik','Błogosławiony','Rzemieślnik (wybrany fach)','Zielarstwo','Nasycenie Źródła Mocy','Ziarna Czasu']);
/** Talent, którego działania system nie liczy: gracz ma to wiedzieć przed zakupem. */
export const GM_RESOLVED_NOTE='Rozstrzyga MG: system nie liczy tego talentu. Ustal z MG, kiedy i jak działa.';
export const resolvedByGM=name=>!(name in ACTIVE_RULES)&&!(name in TALENT_RULES)&&!calculated.has(name);
const resets={combat:'na walkę',round:'na rundę',scene:'na scenę',session:'na sesję',manual:'przyznaje MG'};
export function talentPresentation(actor,item){
 const rule=activeRule(item),state=resourceState(actor,item),description=String(item.system?.description??'');
 const automated=Boolean(rule)||!resolvedByGM(item.name);
 return {rank:currentRank(item),effectTier:effectTier(item),active:Boolean(rule),automationLabel:/WIP/i.test(description)?'WIP — bez automatyzacji':automated?'Automatyzacja całości lub części — szczegóły w audycie':'Rozstrzyga MG',
  useLabel:rule?.gmOnly?'Włącz T4 (MG)':rule?.action==='resistHit'?'Test stanu po trafieniu':rule?.label??'Użyj',canActivate:Boolean(rule&&(!rule.gmOnly||globalThis.game?.user?.isGM)),
  resetLabel:rule?rule.gmOnly?'Włącza MG · 2 rundy':(resets[rule.reset]??'Według opisu talentu'):'Według opisu',
  usesLabel:state?.max!=null?state.remaining+' / '+state.max:rule?'Bez licznika użyć':'—',shortEffect:description.length>210?description.slice(0,207)+'…':description};
}
export function canCreateMagic(actor){
 const known=Array.from(actor.items??[]).filter(i=>i.type==='talent'&&i.system.learned);
 const sec=secondaryArchetypeBridge(actor);
 return ['polmag','kaplan','mag'].includes(actor.system.archetype)||['polmag','kaplan'].includes(sec.archetype)||Array.from(actor.items??[]).some(i=>i.type==='spell')||known.some(i=>['Umiejętności Magiczne','Modlitwa','Wybraniec Boży','Błogosławiony','Magiczne Manewry'].includes(i.name));
}
