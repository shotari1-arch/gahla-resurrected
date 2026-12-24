/**
 * Wzorcowi bohaterowie do porównań. Każda klasa dostaje ten sam zestaw reguł budowy:
 * 40 punktów cech, wyposażenie z kreatora, EXP startowe i z sesji i tyle zdolności, ile ma slotów.
 * Manewry i czary dobiera automat: przegląda poprawne konstrukcje kreatora zdolności i bierze najwydajniejsze.
 */
import * as F from './wezel.mjs';
const K=F.postacie,P=K.zasady,M='../../gahla-resurrected/module/';
const [{calculateActorAbility,sweepTalent},{powerSourceProfile},{sweepShare}]=await Promise.all(['ability-automation','canonical-rules','wiele-celow'].map(n=>import(M+n+'.mjs')));
/**
 * Mała i duża progresja są niezależne: EXP wpada po sesjach, a poziom przyznaje MG za kamień milowy.
 * Ile sesji dzieli poziomy, zależy od kampanii, więc to założenie symulacji, a nie zasada gry.
 */
export const EXP_STARTOWE=100,EXP_ZA_SESJE=100,SESJE_NA_POZIOM=2;
export const expNaPoziomie=(poziom,sesje=SESJE_NA_POZIOM)=>EXP_STARTOWE+EXP_ZA_SESJE*sesje*(poziom-1);
export const KLASY={
  wojownik:{nazwa:'Wojownik',baza:{archetyp:'wojownik',sciezka:'Bojownik',rasowy:'Mocna Skóra',archetypowy:'Mocny Cios',nacisk:['sf','zr','per'],bron:'Miecz Półtoraręczny',druga:'Sztylet',zbroja:'Średnia Zbroja'},
    rozwoj:['Celny Cios','Żywotny','Większa Muskulatura','Doświadczony Wojak','Garda Weterana','Mistrz Parowania','Szybki','Mocny Cios','Śmiertelny Cios','Odporny Fizycznie']},
  lowca:{nazwa:'Łowca (łuk)',baza:{archetyp:'lowca',sciezka:'Tropiciel',rasowy:'Mocna Skóra',archetypowy:'Szybkie Przeładowanie',nacisk:['per','zr'],bron:'Długi Łuk',druga:'Sztylet',zbroja:'Lekka Zbroja'},
    rozwoj:['Precyzyjny Strzał','Doświadczenie Strzelca','Żywotny','Akrobatyczny Unik','Wielostrzał','Gibkość','Szybki','Przycelowanie','Szybkie Przeładowanie','Taktyczny Wybór']},
  bestia:{nazwa:'Bestia',baza:{rasa:'therian',archetyp:'bestia',sciezka:'Mieszaniec',rasowy:'Mocna Skóra',archetypowy:'Pazury i Kły',nacisk:['sf','zr','per'],bron:'Długi Miecz',druga:'Sztylet',zbroja:'Lekka Zbroja'},faza:'beast',
    rozwoj:['Naturalna Obrona','Żywotny','Pazury i Kły','Szybka Regeneracja','Mocny Cios','Celny Cios','Większa Muskulatura','Szybki','Śmiertelny Cios']},
  pazury:{nazwa:'Bestia (pazury)',klasa:'bestia',piesci:true},
  polmag:{nazwa:'Półmag',baza:{archetyp:'polmag',sciezka:'Dimidiagus',rasowy:'Mocna Skóra',archetypowy:'Umiejętności Magiczne',nacisk:['um','er','per'],bron:'Sztylet',druga:'Krótki Miecz',zbroja:'Szaty Półmaga'},
    rozwoj:['Umiejętności Magiczne:2','Uczony','Żywotny','Biegłość Magiczna','Doświadczenie Magiczne / Kapłańskie','Szybki','Osłona Koncentracji','Potencjał Magiczny','Mistrzostwo Aury']},
  kaplan:{nazwa:'Kapłan',baza:{archetyp:'kaplan',sciezka:'Namiestnik Światła',rasowy:'Mocna Skóra',archetypowy:'Modlitwa',bostwo:'Gida',nacisk:['wia','er','per'],bron:'Krótki Miecz',druga:'Sztylet',zbroja:'Szaty Kapłana'},
    rozwoj:['Modlitwa:3','Święty Płomień','Niezłomna Wiara','Żywotny','Doświadczenie Magiczne / Kapłańskie','Święte Dłonie','Szybki','Osłona Koncentracji','Potencjał Duchowy']}
};
/**
 * Kupuje talenty za EXP. Najpierw cele z zapisem „nazwa:ranga”, w podanej kolejności, bo na drogą rangę trzeba oszczędzać;
 * potem resztę listy po kolei, ranga po randze, tak długo jak starcza EXP i pozwalają wymogi.
 */
export async function rozwin(a,lista,exp){
  await a.update({'system.xp':exp});let postep=true;const kupione=[],ma=n=>a.items.filter(i=>i.type==='talent'&&i.name===n&&i.system.learned).reduce((m,i)=>Math.max(m,Number(i.system.rank)||1),0);
  const kup=async(n,r)=>{const w=await K.kupTalent(a,n,r,{gratis:false}).catch(()=>({ok:false}));if(w.ok)kupione.push(n+' '+r);return w.ok;};
  for(const c of lista.filter(x=>x.includes(':'))){const[n,r]=c.split(':');while(ma(n)<+r&&await kup(n,ma(n)+1));}
  while(postep){postep=false;for(const n of lista)if(!n.includes(':')&&await kup(n,ma(n)+1))postep=true;}
  return kupione;
}
/** Gracz, który po każdej sesji wydaje wszystko, na co go stać: idzie po liście i nie odkłada na drogie rangi. */
export async function rozwinOdRazu(a,lista,poziom,sesje=SESJE_NA_POZIOM){
  const kupione=[],nazwy=lista.map(x=>x.split(':')[0]),ma=n=>a.items.filter(i=>i.type==='talent'&&i.name===n&&i.system.learned).reduce((m,i)=>Math.max(m,Number(i.system.rank)||1),0);
  await a.update({'system.xp':0});
  for(let s=0;s<=sesje*(poziom-1);s++){
    await a.update({'system.level':1+Math.floor(s/sesje),'system.xp':Number(a.system.xp)+(s?EXP_ZA_SESJE:EXP_STARTOWE)});
    for(let postep=true;postep;){postep=false;for(const n of nazwy){const r=ma(n)+1,w=await K.kupTalent(a,n,r,{gratis:false}).catch(()=>({ok:false}));if(w.ok&&ma(n)===r){kupione.push(n+' '+r);postep=true;}}}
  }
  await a.update({'system.level':poziom});return kupione;
}
KLASY.pazury={...KLASY.bestia,...KLASY.pazury};
const wzorzec=(poziom)=>({obrona:60+10*(poziom-1),zyw:7+Math.floor((poziom-1)/2)});
/** Najwydajniejsze manewry: spodziewane Rany na segment przeciw przeciętnemu przeciwnikowi tego poziomu. */
export async function dobierzManewry(a,ile=a.system.derived.maneuverSlots){
  const b=a.mainWeapon;if(!b||ile<1)return[];const {obrona,zyw}=wzorzec(a.system.level),baza=Math.ceil(a.system.stats.per/10)+a.system.stats.bgl-obrona,k=parseInt(b.system.damage)||1,op=Number(b.system.delay)+Number(a.system.derived.actionDelayMod||0);
  const l=[],proby=[],zniz=sweepTalent(a,b).discount;
  for(const twoHanded of Number(b.system.hands||1)>=1.5?[false,true]:[false])for(let sweep=0;sweep<=1;sweep++)for(let strong=0;strong<=2;strong++)for(let accurate=0;accurate<=2;accurate++)for(let pen=0;pen<=1;pen++)for(const dod of[{},{knockdown:true},{stun:true},{bloody:true}])for(let fast=0;fast<=2;fast++){
    const cena=strong+accurate+2*pen+(dod.knockdown?3:0)+(dod.stun||dod.bloody?4:0)+(sweep?Math.max(1,2-zniz):0);
    for(let op1=0;op1<=cena;op1++)for(let d=0;d+op1<=cena;d++)proby.push({twoHanded,strong,accurate,pen,fast,sweep,...dod,pay_op:op1,pay_dmg:d,pay_hit:cena-op1-d});
  }
  for(const s of proby){const c=stanManewru(a,s);if(!c.valid)continue;
    const kk=k+Number(c.damageDiceDelta||0)+(s.twoHanded?Math.ceil(k/2):0),o=op+Number(c.delayDelta||0),h=Math.min(95,Math.max(5,baza+Number(c.modHit||0)))/100;if(kk<1||o<1)continue;
    const rany=5.5*kk/(3*zyw)+.35,stany=(s.stun?.45:0)+(s.knockdown?.3:0)+(s.bloody?.35:0);l.push({s,w:h*(rany*(1+(s.sweep?sweepShare(a,b,0):0))+stany)/o});}
  l.sort((x,y)=>y.w-x.w);const wyb=[],znane=new Set();
  for(const{s}of l){const klucz=[s.strong>0,s.accurate>0,s.pen>0,s.knockdown,s.stun,s.bloody,s.fast>0,s.sweep>0,s.twoHanded].join();if(znane.has(klucz))continue;znane.add(klucz);
    const n='Manewr '+(wyb.length+1);try{await K.manewr(a,n,s);wyb.push(s);}catch{continue;}if(wyb.length>=ile)break;}
  return wyb;
}
function stanManewru(a,s){const b=a.mainWeapon,rece=Number(b.system.hands||1),c=[...b.system.traits].map(t=>t.toLowerCase());
  return calculateActorAbility({mode:'maneuver',name:'x',weaponId:b.id,w_name:b.name,w_op:Number(b.system.delay),w_dmg:parseInt(b.system.damage)||1,w_hands:rece,w_min_op:Number(b.system.delay)<=3||c.some(t=>t.includes('lekka'))?3:rece>=2?5:4,weaponHeavy:c.some(t=>t.includes('ciężka')),weaponTwoHandCapable:rece>=1.5,strong:0,accurate:0,pen:0,knockdown:false,bloody:false,stun:false,sweep:0,customCost:0,twoHanded:false,fast:0,pay_dmg:0,pay_op:0,pay_hit:0,...s},a);}
/** Czar ofensywny o najlepszym stosunku obrażeń do kosztu oraz mocny czar na Akcję Długą. */
export async function dobierzCzary(a){
  const kap=a.system.archetype==='kaplan',el=a.powerSource?.system?.element??'',nazwy={fire:'ogień'};const l=[];
  const st=s=>({mode:'spell',name:'x',spellClass:kap?'Kapłan':'Półmag',tier:a.system.derived.tier,desc:'',focus:0,dmg:0,pen:0,elName:'',element:0,statdmg:false,heal:0,barrier:0,hitbonus:0,haste:false,state:'0',armorminus:0,hitminus:0,odpminus:0,range:1,aoe:false,duration:0,reaction:false,book:false,minusop:0,customCost:0,risks:{},...s});
  const {zyw}=wzorzec(a.system.level),cecha=kap?a.system.stats.wia:a.system.stats.um,zr=powerSourceProfile(a.powerSource,el).test,wiad=P.ceil10(a.system.stats.per);
  for(let dmg=1;dmg<=14;dmg++)for(let pen=0;pen<=2;pen++)for(const statdmg of[false,true])for(const element of[0,1])for(let focus=0;focus<=2;focus++)for(let minusop=0;minusop<=3;minusop++){
    const s={dmg,pen,statdmg,focus,minusop,...(element?{element,elName:nazwy[el]??'ogień'}:{})},c=calculateActorAbility(st(s),a);if(!c.valid)continue;
    const h=Math.min(95,cecha+zr+10*focus)/100,moc=5.5*(dmg+Number(c.sourceDice||0))+(statdmg?cecha/10:0)+pen;l.push({s,op:c.op,w:h*(moc/(3*zyw)+.35+(element?.1:0))/c.op});}
  l.sort((x,y)=>y.w-x.w);const wyb=[],sloty=(kap?a.system.derived.spellSlotsCleric:a.system.derived.spellSlotsMage)||1;
  for(const x of[l[0],l.find(y=>y.op<=(l[0]?.op??99)-2),l.find(y=>y.s.dmg>=(l[0]?.s.dmg??0)+2),l.find(y=>y.s.dmg>=(l[0]?.s.dmg??0)+5)])if(x&&!wyb.includes(x)&&wyb.length<sloty){await K.czar(a,'Czar '+(wyb.length+1),{range:1,...x.s});wyb.push(x);}
  if(kap)for(const s of[{heal:2,range:1},{heal:1,range:1},{heal:1,range:0}])if(wyb.length<sloty&&calculateActorAbility(st(s),a).valid){await K.czar(a,'Leczenie',s);wyb.push({s});break;}
  if(wyb.length<sloty)for(const s of[{barrier:2,duration:2,selfTarget:true,range:0},{barrier:1,duration:2,selfTarget:true,range:0}])if(calculateActorAbility(st(s),a).valid){await K.czar(a,'Bariera',s);wyb.push({s});break;}
  return wyb.map(x=>x.s);
}
/** Walka bez broni, więc liczą się pazury, kły i talenty ataków naturalnych. */
export async function piesci(a){for(const i of a.items)if(i.type==='weapon'&&i.system.profileId!=='unarmed')await i.update({'system.equipped':false},{gahlaEquip:true});const p=a.items.find(i=>i.system.profileId==='unarmed');if(p)await p.update({'system.equipped':true},{gahlaEquip:true});else await K.ekwipunek(a,'Walka bez broni');}
/** Gotowy bohater. dodatki.talenty: [[nazwa,ranga]] ponad budżet, dodatki.baza: zmiany w kreatorze. */
export async function bohater(klasa,poziom=1,{baza={},talenty=[],sesje=SESJE_NA_POZIOM,exp=expNaPoziomie(poziom,sesje),odRazu=false,zdolnosci=true,rozwoj=null,poprzed=null,losowe=false}={}){
  F.ustawLos(F.los(17));const k=KLASY[klasa],a0={...k.baza,...baza},a=await K.postac({nazwa:k.nazwa,poziom,faza:k.faza,...a0});
  // Człowiek losuje dwa talenty ogólne; w porównaniach usuwamy je, by nie rozstrzygał los.
  if(!losowe){const z=new Set([a0.rasowy,a0.archetypowy,a0.boski,a0.forma,...(a0.archetypowy?[]:a0.ogolne??['Żywotny','Szybki'])]);const zb=a.items.filter(i=>i.type==='talent'&&i.system.category==='general'&&!z.has(i.name)).map(i=>i.id);if(zb.length)await a.deleteEmbeddedDocuments('Item',zb);}
  if(k.piesci)await piesci(a);
  await poprzed?.(a);
  const kupione=odRazu?await rozwinOdRazu(a,rozwoj??k.rozwoj,poziom,sesje):await rozwin(a,rozwoj??k.rozwoj,exp),nieudane=[];
  for(const[n,r]of talenty){const w=await K.kupTalent(a,n,r);if(!w.ok)nieudane.push(n+': '+w.bledy.join('; '));}
  const cz=zdolnosci&&['polmag','kaplan'].includes(a.system.archetype)?await dobierzCzary(a):[],mn=zdolnosci&&!cz.length?await dobierzManewry(a):[];
  await a.update({'system.xp':0,'system.combat.aura.value':a.system.derived.auraMax});
  return Object.assign(a,{opis:{kupione,nieudane,czary:cz,manewry:mn}});
}
