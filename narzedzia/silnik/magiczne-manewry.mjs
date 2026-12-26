/**
 * Magiczne Manewry (P67): propozycje do porównania w symulacji. W grze działa wariant D (moduł magiczny-manewr.mjs).
 *   A   dwie części z budową od zera: limit połowy Złożoności, wymiana gwiazdek na punkty, osobny test trafienia i UM/WIA
 *   A0  to samo bez wymiany; pokazuje, ile w wariancie A robi sama wymiana
 *   B   splot dwóch gotowych zdolności: przygotowany Manewr + przygotowany czar, jeden wspólny rzut k100
 *   D   wariant B ze zniżką OP 1/2/4/6 i co najmniej +1 OP za czar; D0 to samo bez tego minimum
 *   E   wariant D ze zniżką OP 1/2/3/4
 *   C   zaklęty cios: dopłata OP za kości według stałej tabeli, bez czaru i bez drugiego testu
 * Część bojową rozlicza prawdziwy atak systemu, a magiczną prawdziwy czar rzucony bez dodatkowego kosztu.
 */
import * as F from './wezel.mjs';import * as B from './bohaterowie.mjs';
const K=F.postacie,M='../../gahla-resurrected/module/',NS='gahla-resurrected';
const[{calculateActorAbility},{maneuverItemSystem,spellItemSystem},{magicAccessTierForSchool,spellCostRank},{powerSourceProfile,effectiveThresholds,thresholdWounds}]=await Promise.all(['ability-automation','ability-builder','talent-eligibility','canonical-rules'].map(n=>import(M+n+'.mjs')));
/** Spodziewany ubytek przeciętnego żołnierza tego poziomu z puli kości: prawdziwe Progi czterech archetypów. */
const wzory=new Map();
async function miara(poziom){
  if(!wzory.has(poziom)){const l=[];for(const archetyp of['bestia_brutal','czolg_obronca','skrytobojca_lowca','adept_mroku_mag'])l.push((await K.przeciwnicy({archetyp,kategoria:'zolnierz_standard',poziom}))[0]);
    const dane=l.map(x=>({pr:{physical:effectiveThresholds(x,'physical'),magical:effectiveThresholds(x,'magical')},max:x.usesHP?0:Math.max(1,x.system.combat.wounds.max||x.system.stats.zyw),hp:x.usesHP?x.system.combat.hp.max:0,obrona:x.system.derived.defense,pancerz:Number(x.system.derived.armor?.body||0)})),pam=new Map();
    wzory.set(poziom,{obrona:dane.reduce((s,x)=>s+x.obrona,0)/dane.length,rany:(k,typ,pen=0)=>{const kl=[k,typ,pen].join();if(!pam.has(kl)){let s=0;for(const x of dane){const n=Math.max(0,k-Math.max(0,x.pancerz*(typ==='physical'?1:.5)-pen));if(!n)continue;for(const z of[-1.2,0,1.2]){const d=Math.max(0,5.5*n+z*2.87*Math.sqrt(n));s+=(x.hp?Math.min(d,x.hp)/x.hp:Math.min(x.max,thresholdWounds(d,x.pr[typ]))/x.max)/3;}}pam.set(kl,s/dane.length);}return pam.get(kl);}});}
  return wzory.get(poziom);
}
export const WARIANTY=['A','A0','B','C','D','D0','E'];
/** Kontrola: ten sam sposób szukania i to samo wymuszanie, ale sam Manewr, bez części magicznej. */
export const KONTROLA='M';
/** Limit Złożoności części magicznej i zniżka OP według Tieru dostępu (Almanach). */
export const LIMIT=[0,3,5,8,10],ZNIZKA=[0,0,1,2,3];
/** Dopłata OP za część magiczną. D: zniżka 1/2/4/6 i najmniej +1 OP, D0: ta sama zniżka bez minimum. */
const dopl=(w,koszt,t)=>w==='D'?Math.max(1,koszt-[0,1,2,4,6][t]):w==='E'?Math.max(1,koszt-t):w==='D0'?Math.max(0,koszt-[0,1,2,4,6][t]):Math.max(0,koszt-ZNIZKA[t]);
/** Wariant C: ile kości można dopłacić, po 1 OP za kość. */
export const DOPLATA=[0,2,3,4,5];
/** Postacie z dwoma dostępami. Różnią się od klas wzorcowych tylko cechą magiczną i drugim archetypem. */
export const HYBRYDY={
  'wojownik-mag':{klasa:'wojownik',drugi:'polmag',tryb:'half',szkola:'Półmag',baza:{nacisk:['sf','um','per']}},
  'łowca-mag':{klasa:'lowca',drugi:'polmag',tryb:'half',szkola:'Półmag',baza:{nacisk:['per','um','zr']}},
  'święty rycerz':{klasa:'wojownik',drugi:'kaplan',tryb:'half',szkola:'Kapłan',baza:{sciezka:'Święty Rycerz',nacisk:['sf','wia','per']}},
  'mag bojowy':{klasa:'polmag',drugi:'wojownik',tryb:'full',szkola:'Półmag',baza:{nacisk:['um','per','sf']},bron:'Długi Miecz'},
  'półmag z mieczem':{klasa:'polmag',drugi:'wojownik',tryb:'half',szkola:'Półmag',baza:{nacisk:['um','per','sf']},bron:'Długi Miecz',ranga:4},
  'kapłan wojownik':{klasa:'kaplan',drugi:'wojownik',tryb:'half',szkola:'Kapłan',baza:{nacisk:['wia','per','sf']},bron:'Długi Miecz',ranga:4}
};
const pusty=(h,t,s)=>({mode:'spell',name:'x',spellClass:h.szkola,tier:t,desc:'',focus:0,dmg:0,pen:0,elName:'',element:0,statdmg:false,heal:0,barrier:0,hitbonus:0,haste:false,state:'0',armorminus:0,hitminus:0,odpminus:0,range:0,aoe:false,duration:0,reaction:false,book:false,minusop:0,customCost:0,risks:{},...s});
const manewrStan=(b,s)=>{const c=[...b.system.traits].map(t=>t.toLowerCase()),r=Number(b.system.hands||1);return{mode:'maneuver',name:'x',weaponId:b.id,w_name:b.name,w_op:Number(b.system.delay),w_dmg:parseInt(b.system.damage)||1,w_hands:r,w_min_op:Number(b.system.delay)<=3||c.some(t=>t.includes('lekka'))?3:r>=2?5:4,weaponHeavy:c.some(t=>t.includes('ciężka')),weaponTwoHandCapable:r>=1.5,strong:0,accurate:0,pen:0,knockdown:false,bloody:false,stun:false,sweep:0,customCost:0,twoHanded:false,fast:0,pay_dmg:0,pay_op:0,pay_hit:0,...s};};
const sz=n=>Math.min(95,Math.max(5,n))/100;
/** Tier części magicznej: niższa z wartości dostępu archetypu i rangi talentu magicznego. */
const dostep=(a,h)=>Math.min(magicAccessTierForSchool(a,h.szkola),Math.max(1,spellCostRank(a,h.szkola).rank));
/** Czary, które mieszczą się w części magicznej, razem z ich ceną. */
function czary(a,h,t,doLimitu){
  const l=[];for(let dmg=1;dmg<=doLimitu;dmg++)for(const statdmg of[false,true])for(let pen=0;pen<=1;pen++)for(const element of[0,1])for(let focus=0;focus<=1;focus++){
    const s={dmg,statdmg,pen,focus,...(element?{element,elName:'ogień'}:{})},c=calculateActorAbility(pusty(h,t,s),a);if(c.errors.some(e=>!/^Złożoność/.test(e))||c.complexityCost>doLimitu)continue;l.push({s,koszt:c.complexityCost,skup:3*focus,kosci:dmg+Number(c.sourceDice||0),c});}
  return l;
}
/** Ta sama postać dostaje tę samą konstrukcję: szukanie trwa sekundy, a serie walk powtarzają bohatera setki razy. */
const znane=new Map(),odcisk=(a,...x)=>JSON.stringify([a.system.stats,a.system.derived.speedBase,a.system.derived.actionDelayMod,a.items.filter(i=>['talent','weapon','armor','shield'].includes(i.type)).map(i=>[i.name,i.system.level,i.system.rank,i.system.equipped]),...x]);
/** Najwydajniejsza konstrukcja: spodziewany ubytek celu na segment. maxOP ogranicza koszt, nr odróżnia kolejne zdolności. */
export async function dodajMagiczny(a,h,w,nr=1,maxOP=99){
  const b=a.mainWeapon,t=dostep(a,h),limit=LIMIT[t],{obrona,rany}=await miara(a.system.level),baza=Math.ceil(a.system.stats.per/10)+a.system.stats.bgl-obrona,k=parseInt(b.system.damage)||1,op=Number(b.system.delay)+Number(a.system.derived.actionDelayMod||0);
  const cecha=h.szkola==='Kapłan'?a.system.stats.wia:a.system.stats.um,prog=cecha+powerSourceProfile(a.powerSource,'').test,stat=cecha/10,typ=b.system.magical?'magical':b.system.damageType||'physical',penB=Number(b.system.penetration||0);
  const wymiana=w==='A'?limit:0,mag=w===KONTROLA?[{doplata:0}]:w==='C'?Array.from({length:DOPLATA[t]},(_,i)=>({doplata:i+1})):null,klucz=odcisk(a,h.szkola,w,maxOP);let naj=znane.get(klucz)??null;
  const gotowe=znane.has(klucz),lista=gotowe?[]:mag??czary(a,h,t,limit+wymiana),boj=[];if(!gotowe)for(const twoHanded of Number(b.system.hands||1)>=1.5?[false,true]:[false])for(let strong=0;strong<=2;strong++)for(let accurate=0;accurate<=2;accurate++)for(const dod of[{},{knockdown:true},{stun:true}])for(let fast=0;fast<=2;fast++)for(let x=0;x<=wymiana;x++){
    const cena=strong+accurate+(dod.knockdown?3:0)+(dod.stun?4:0)+x;for(let po=0;po<=cena;po++)for(let d=0;d+po<=cena;d++){const s={twoHanded,strong,accurate,fast,...dod,customCost:x,pay_op:po,pay_dmg:d,pay_hit:cena-po-d},c=calculateActorAbility(manewrStan(b,s),a);
      if(c.errors.some(e=>!/czysty atak/.test(e)))continue;const kk=k+Number(c.damageDiceDelta||0)+(twoHanded?Math.ceil(k/2):0),o=op+Number(c.delayDelta||0),n=baza+Number(c.modHit||0);if(kk>=1&&o>=1)boj.push({s,c,x,kk,o,n});}}
  for(const m of boj)for(const z of lista){
    let v,o;const st=(m.s.stun?.04:0)+(m.s.knockdown?.025:0);
    if(mag){o=m.o+z.doplata;v=sz(m.n)*(rany(m.kk+z.doplata,typ,penB)+st);}
    else{const koszt=z.koszt-m.x;if(koszt<0||koszt>limit)continue;o=m.o+dopl(w,koszt+z.skup,t);const q=['B','D','D0','E'].includes(w)?Math.min(sz(m.n),sz(prog+10*z.s.focus)):sz(m.n)*sz(prog+10*z.s.focus);v=sz(m.n)*(rany(m.kk,typ,penB)+st)+q*(rany(z.kosci+(z.s.statdmg?stat/5.5:0),'magical',z.s.pen||0)+(z.s.element?.01:0));}
    if(o<=maxOP&&(!naj||v/o>naj.v+1e-9))naj={v:v/o,m,z,o};}
  znane.set(klucz,naj);if(!naj)return null;const{m,z}=naj,doplata=mag?z.doplata:dopl(w,z.koszt-m.x+z.skup,t),c={...m.c,delayDelta:Number(m.c.delayDelta||0)+doplata,damageDiceDelta:Number(m.c.damageDiceDelta||0)+(mag?z.doplata:0)};let czar=null;
  if(!mag){ // kości ponad zwykły limit rangi (możliwe tylko dzięki wymianie) idą jako premia do puli czaru
    let s={...z.s},ponad=0,cc=calculateActorAbility(pusty(h,t,s),a);while(!cc.valid&&s.dmg>1){s={...s,dmg:s.dmg-1};ponad++;cc=calculateActorAbility(pusty(h,t,s),a);}if(!cc.valid)throw Error('Część magiczna: '+cc.errors.join('; '));
    [czar]=await a.createEmbeddedDocuments('Item',[{name:'Część magiczna '+nr,type:'spell',system:{...spellItemSystem(pusty(h,t,s),cc),prepared:true,damageBonusDice:ponad}}],{gahlaPreparation:true});}
  await a.createEmbeddedDocuments('Item',[{name:'Magiczny Manewr '+nr,type:'maneuver',flags:{[NS]:{badanieMM:{wariant:w,nr,kosci:mag?0:z.kosci,pen:Number(z.s?.pen||0),stat:z.s?.statdmg?stat:0,prog:mag?0:prog+10*z.s.focus,wspolny:['B','D','D0','E'].includes(w)}}},system:{...maneuverItemSystem(manewrStan(b,m.s),c),prepared:true}}],{gahlaPreparation:true});
  return{wariant:w,tier:t,manewr:m.s,czar:z.s??null,doplata,op:naj.o,szansaTrafienia:sz(m.n),szansaCzaru:mag?1:sz(prog+10*(z.s.focus||0)),wymiana:m.x,wynik:+naj.v.toFixed(4)};
}
/** Zwykły czar bojowy hybrydy, taki sam w każdym wariancie i w punkcie odniesienia. Mieści się w jednej rundzie: droższego bot nie kończy, bo wydaje segmenty na obronę. */
async function zwyklyCzar(a,h){
  const t=dostep(a,h),{rany}=await miara(a.system.level),kap=h.szkola==='Kapłan',cecha=kap?a.system.stats.wia:a.system.stats.um,zr=powerSourceProfile(a.powerSource,'').test,klucz=odcisk(a,h.szkola,'zwykly');let naj=znane.get(klucz)??null;
  if(!naj)for(let dmg=1;dmg<=14;dmg++)for(let pen=0;pen<=2;pen++)for(const statdmg of[false,true])for(let focus=0;focus<=1;focus++)for(let minusop=0;minusop<=2;minusop++){const s=pusty(h,t,{dmg,pen,statdmg,focus,minusop,range:1}),c=calculateActorAbility(s,a);if(!c.valid||c.op+Number(a.system.derived.actionDelayMod||0)>a.system.derived.speedBase)continue;
    const w=sz(cecha+zr+10*focus)*rany(dmg+Number(c.sourceDice||0)+(statdmg?cecha/55:0),'magical',pen)/c.op;if(!naj||w>naj.w)naj={w,s,c};}
  if(naj)znane.set(klucz,naj);if(naj)await a.createEmbeddedDocuments('Item',[{name:'Czar bojowy',type:'spell',system:{...spellItemSystem(naj.s,naj.c),prepared:true}}],{gahlaPreparation:true});return naj?.s??null;
}
/** Bohater z dwoma dostępami. wariant: '' to ta sama postać z tymi samymi talentami, która Magicznych Manewrów nie używa; 'inne' wydała te 100 EXP na resztę listy. */
export async function hybryda(nazwa,poziom,wariant=''){
  const h=HYBRYDY[nazwa],talent=h.szkola==='Kapłan'?'Modlitwa':'Umiejętności Magiczne',lista=[...(wariant!=='inne'?['Magiczne Manewry:1']:[]),talent+':'+(h.ranga??3),...B.KLASY[h.klasa].rozwoj.filter(x=>!x.includes(':')&&x!==talent)];
  const zr=(await K.postac({...B.KLASY.polmag.baza,nazwa:'Źródło'})).powerSource.toObject();delete zr._id;
  const a=await B.bohater(h.klasa,poziom,{baza:h.baza,zdolnosci:false,rozwoj:lista,poprzed:async a=>{await a.update({'system.secondaryArchetype':{archetype:h.drugi,mode:h.tryb,tier:1,note:'Badanie P67'}});if(!a.powerSource)await a.createEmbeddedDocuments('Item',[zr]);if(h.bron)await K.ekwipunek(a,h.bron);}});
  const czar=await zwyklyCzar(a,h),op=[];
  // Najwydajniejsza konstrukcja, którą da się opłacić w jednej rundzie; droższa tylko wtedy, gdy żadna się nie mieści.
  if([...WARIANTY,KONTROLA].includes(wariant))op.push(await dodajMagiczny(a,h,wariant,1,a.system.derived.speedBase)??await dodajMagiczny(a,h,wariant,1));
  const man=await B.dobierzManewry(a,Math.max(0,a.system.derived.maneuverSlots-op.length));
  await a.update({'system.combat.aura.value':a.system.derived.auraMax});return Object.assign(a,{opis:{...a.opis,czary:[czar],manewry:man,mm:op}});
}
