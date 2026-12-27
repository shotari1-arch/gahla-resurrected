/**
 * Fabryka postaci i przeciwników. Woła prawdziwy kreator, sklep z talentami, kreator zdolności
 * i Generator Starć systemu; sama nie liczy żadnych statystyk.
 */
const M='../../gahla-resurrected/module/';
const [C,P,A,B,AA,E,PR]=await Promise.all(['creator','rules','automation-runtime','ability-builder','ability-automation','encounter-builder','automation-rules'].map(n=>import(M+n+'.mjs')));
export const zasady=P,kreator=C,starcia=E;

/** Rozdział punktów z kreatora: 40 pkt, wszystkim po równo albo z naciskiem na wybrane cechy. */
export function rzuty(nacisk=[]){
  const r={zyw:2,sf:0,zr:0,per:0,er:0,um:0,og:0,wia:0};let pula=40;
  for(const k of nacisk){const n=Math.min(10,pula);r[k]=n;pula-=n;}
  const reszta=C.POINT_BUY_STATS.filter(k=>!nacisk.includes(k));
  for(let i=0;pula>0;i++){const k=reszta[i%reszta.length];if(r[k]<10){r[k]++;pula--;}}
  return r;
}
const talent=n=>P.ALL_TALENTS.find(t=>t.name===n);
function losuj(f){const m=Math.random;Math.random=P.randomUniform;try{return f();}finally{Math.random=m;}}

/** Tworzy postać przez kreator, potem podnosi poziom. Zwraca aktora. */
/** Talent rasowy dostępny dla rasy, możliwie obojętny w walce. */
export const rasowyDla=rasa=>({niziolek:'Niski Profil',human:'Plotkowanie',olag:'Wszechstronny',tauros:'Silnoręki',sharii:'Ciało Światła'})[rasa]??'Widzenie w Ciemności';
export async function postac({nazwa='Postać',rasa='human',plec='M',archetyp='wojownik',sciezka='',rasowy='',forma='',archetypowy='',ogolne=[],bostwo='',boski='',nacisk=[],rzut=null,bron='Długi Miecz',druga='Sztylet',zbroja='Średnia Zbroja',zrodlo='test5Element',zywiol='fire',poziom=1,faza='',los=2}={}){
  const sc=P.LIFE_PATHS.find(p=>p.species===rasa&&p.archetype===archetyp&&!p.special&&(!sciezka||p.lifePath===sciezka));
  if(!sc)throw Error(`Brak Ścieżki Życia: ${rasa}/${archetyp}/${sciezka}`);
  const szkic={name:nazwa,species:rasa,sex:plec,archetype:archetyp,lifePath:sc.lifePath,racialTalent:rasowy,therianFormTalent:forma||(rasa==='therian'?'Bestialska Hybryda':''),archetypeTalent:archetypowy,generalTalent1:archetypowy?'':ogolne[0]??'Żywotny',generalTalent2:archetypowy?'':ogolne[1]??'Szybki',deity:bostwo,deityTalent:boski,experience:'Dawna służba na szlaku',weapon1:bron,weapon2:druga,armor:zbroja,powerSourcePackage:zrodlo,powerElement:zywiol,rolls:rzut??rzuty(nacisk),statMode:rzut?'random':'pointbuy'};
  const w=losuj(()=>C.buildCreation(szkic));if(w.error)throw Error(`${nazwa}: ${w.error}`);
  const a=await C.finalizeCreation(w,{fate:los});
  if(poziom>1)await a.applyLevelProgression(poziom);
  if(faza)await a.update({'system.phase':faza});
  await a.update({'system.combat.aura.value':a.system.derived.auraMax});
  return a;
}
/** Kupuje kolejne rangi talentu prawdziwym zakupem (wymogi, koszt, Tier). */
export async function kupTalent(a,nazwa,ranga=1,{gratis=true,nauczyciel=false}={}){
  const d=talent(nazwa);if(!d)throw Error('Nieznany talent: '+nazwa);
  const ma=()=>Number(a.items.find(i=>i.type==='talent'&&i.name===nazwa&&i.system.learned)?.system.rank)||(a.items.some(i=>i.type==='talent'&&i.name===nazwa&&i.system.learned)?1:0);
  for(let r=ma()+1;r<=ranga;r++){
    if(gratis)await a.update({'system.xp':5000});
    const bledy=PR.talentErrors(a,d,r,{purchase:true,requirementMet:true,teacher:nauczyciel});if(bledy.length)return{ok:false,ranga:r-1,bledy};
    await A.purchaseTalent(a,nazwa,r,nauczyciel,{requirementMet:true});if(ma()<r)return{ok:false,ranga:ma(),bledy:['zakup odrzucony']};
  }
  return{ok:true,ranga:ma()};
}
/** Dokłada broń, pancerz lub tarczę z katalogu systemu. */
export async function ekwipunek(a,nazwa,{zaloz=true,zmien={}}={}){
  const w=[...P.WEAPONS,...P.ARMORS,...P.SHIELDS].find(x=>x.name===nazwa);if(!w)throw Error('Brak w katalogu: '+nazwa);
  const [i]=await a.createEmbeddedDocuments('Item',[{...structuredClone(w),system:{...structuredClone(w.system),...zmien,equipped:zaloz}}]);return i;
}
/** Manewr z prawdziwego kreatora zdolności; niepoprawna konstrukcja to błąd, nie cicha poprawka. */
export async function manewr(a,nazwa,stan){
  const b=a.mainWeapon,ile=Number(String(b.system.damage).match(/^(\d+)/)?.[1]??1),cechy=[...b.system.traits].map(t=>t.toLowerCase()),rece=Number(b.system.hands||1);
  const s={mode:'maneuver',name:nazwa,weaponId:b.id,w_name:b.name,w_op:Number(b.system.delay),w_dmg:ile,w_hands:rece,w_min_op:Number(b.system.delay)<=3||cechy.some(t=>t.includes('lekka'))?3:rece>=2?5:4,weaponHeavy:cechy.some(t=>t.includes('ciężka')),weaponTwoHandCapable:rece>=1.5,strong:0,accurate:0,pen:0,knockdown:false,bloody:false,stun:false,sweep:0,customCost:0,twoHanded:false,fast:0,pay_dmg:0,pay_op:0,pay_hit:0,...stan};
  const c=AA.calculateActorAbility(s,a);if(!c.valid)throw Error(`${nazwa}: ${c.errors?.join('; ')}`);
  const [i]=await a.createEmbeddedDocuments('Item',[{name:nazwa,type:'maneuver',system:{...B.maneuverItemSystem(s,c),prepared:true}}],{gahlaPreparation:true});return i;
}
/** Zaklęcie lub cud z prawdziwego kreatora zdolności. */
export async function czar(a,nazwa,stan){
  const s={mode:'spell',name:nazwa,spellClass:a.system.archetype==='kaplan'?'Kapłan':'Półmag',tier:a.system.derived.tier,desc:'',focus:0,dmg:0,pen:0,elName:'',element:0,statdmg:false,heal:0,barrier:0,hitbonus:0,haste:false,state:'0',armorminus:0,hitminus:0,odpminus:0,range:2,aoe:false,duration:0,reaction:false,book:false,minusop:0,customCost:0,risks:{},...stan};
  const c=AA.calculateActorAbility(s,a);if(!c.valid)throw Error(`${nazwa}: ${c.errors?.join('; ')}`);
  const [i]=await a.createEmbeddedDocuments('Item',[{name:nazwa,type:'spell',system:{...B.spellItemSystem(s,c),prepared:true}}],{gahlaPreparation:true});return i;
}
let bestiariusz=null;
export async function bestie(){return bestiariusz??=await(await fetch('systems/gahla-resurrected/data/bestiary_tags.json')).json();}
/** Przeciwnicy z prawdziwego Generatora Starć. */
export async function przeciwnicy({archetyp='bestia_brutal',kategoria='zolnierz_standard',poziom=1,druzyna=1,ile=1,tagi=[],nazwa=''}={}){
  const d=await bestie(),a=d.archetypes.find(x=>x.id===archetyp),r=d.system_info.tag_budget_rules[kategoria];
  if(!a||!r)throw Error(`Nieznany przeciwnik: ${archetyp}/${kategoria}`);
  const tier=P.tierFromLevel(poziom),rule={key:kategoria,name:r.name,tp:Number(r.tag_points||0),maxTier:Number(r.max_tag_tier??4),mult:Number(r.mc_multiplier??1),mods:r.stat_mods||{},reactions:Number.isFinite(r.reactions)?Number(r.reactions):null,description:r.description||''};
  const stats=E.computeEncounterMonsterStats(d,a,rule,tier,druzyna,poziom);
  const opis={name:nazwa||a.name,count:ile,category:kategoria,categoryLabel:r.name,ruleMult:rule.mult,ruleDescription:rule.description,tier,archetypeId:a.id,archetypeName:a.name,role:a.role||'',baseBonus:{...a.base_bonus},tags:tagi,tpBudget:rule.tp,tagSpent:tagi.reduce((n,t)=>n+Number(t.cost||0),0),stats};
  const lista=await E.createGeneratedEnemyActors(opis,{partyCount:druzyna});
  return Object.assign(lista,{opis});
}
