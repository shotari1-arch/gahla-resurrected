/** Liczby postaci i przeciwników prosto z kodu systemu, jako JSON dla policz.py. */
import*as F from'../silnik/wezel.mjs';import{bohater}from'../silnik/bohaterowie.mjs';import{hybryda}from'../silnik/magiczne-manewry.mjs';
const K=F.postacie,M='../../gahla-resurrected/module/',[{effectiveThresholds},{computeIgnoreLowAtLocation},{calculateActorAbility},{WEAVE_LIMIT,WEAVE_DISCOUNT,WEAVE_MIN_COST}]=await Promise.all(['canonical-rules','armor-rules','ability-automation','magiczny-manewr'].map(n=>import(M+n+'.mjs')));
const LOK=['head','leftArm','rightArm','body','rightLeg','leftLeg'];
const opis=a=>{const s=a.system,b=a.mainWeapon,p=effectiveThresholds(a,'physical');return{hp:a.usesHP?s.combat.hp.max:0,rany:a.usesHP?0:a.type==='character'?s.stats.zyw:Math.max(1,s.combat.wounds.max||s.npc?.woundMax||s.stats.zyw),progi:[p.minimum,p.one,p.two],obrona:s.derived.defense,
  pancerz:LOK.map(l=>Number(s.derived.armor?.[l]||0)),pomija:LOK.map(l=>computeIgnoreLowAtLocation(a.activeArmor,l,a)),trafienie:Math.ceil(s.stats.per/10)+s.stats.bgl,zr:s.stats.zr,bgl:s.stats.bgl,sz:s.derived.speedBase,parujaca:(b?.system.traits??[]).some(x=>/parująca/i.test(x))?10:0,
  kosci:parseInt(b?.system.damage)||0,op:Number(b?.system.delay||0),pen:Number(b?.system.penetration||0),stale:Number(s.derived[b?.system.isRanged||b?.system.reload?'flatRanged':'flatMelee']||0),bron:b?.name};};
const bron=n=>{const s=K.zasady.WEAPONS.find(w=>w.name===n).system;return{kosci:parseInt(s.damage),op:Number(s.delay),pen:Number(s.penetration||0)};};
const wyn={poziomy:{},czary:{},bronie:Object.fromEntries(['Sztylet','Długi Miecz','Miecz Półtoraręczny','Dwuręczny Miecz','Dwuręczny Topór Bojowy'].map(n=>[n,bron(n)])),splot:{limit:WEAVE_LIMIT,znizka:WEAVE_DISCOUNT,minimum:WEAVE_MIN_COST}};
for(const poziom of[1,3,5,8,11]){const w=wyn.poziomy[poziom]={wojownik:opis(await bohater('wojownik',poziom)),lowca:opis(await bohater('lowca',poziom))};
  for(const archetyp of['bestia_brutal','czolg_obronca','skrytobojca_lowca','adept_mroku_mag'])w[archetyp]=opis((await K.przeciwnicy({archetyp,kategoria:'zolnierz_standard',poziom}))[0]);}
// Złożoność i koszt samych kości obrażeń: zasięg Rzucający, Natychmiastowy, bez dodatków.
const a=await hybryda('mag bojowy',11,'');
for(let dmg=1;dmg<=10;dmg++){const c=calculateActorAbility({mode:'spell',name:'x',spellClass:'Półmag',tier:4,desc:'',focus:0,dmg,pen:0,elName:'',element:0,statdmg:false,heal:0,barrier:0,hitbonus:0,haste:false,state:'0',armorminus:0,hitminus:0,odpminus:0,range:0,aoe:false,duration:0,reaction:false,book:false,minusop:0,customCost:0,risks:{}},a);wyn.czary[dmg]=c.complexityCost;}
console.log(JSON.stringify(wyn));process.exit();
