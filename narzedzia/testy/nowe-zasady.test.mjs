import{test}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';import*as W from'../silnik/walka.mjs';
const M='../../gahla-resurrected/module/',K=F.postacie;
const[AA,WC,ER,SQ,EE]=await Promise.all(['ability-automation','wiele-celow','automation-runtime','spell-quality','effects-engine'].map(n=>import(M+n+'.mjs')));
const NS='gahla-resurrected',talent=(a,n)=>a.items.find(i=>i.type==='talent'&&i.name===n&&i.system.learned);
const okna=f=>F.ustawDialog((typ,c)=>f?.(c.window?.title??'',c)??((c.window?.title??'').startsWith('Reakcja przed')?{kind:'none'}:/^Rozdziel /.test(c.window?.title??'')?{damageDice:0,penetration:0,prone:false}:typ==='confirm'?true:typ==='input'?{modifier:'0',points:0,choice:'',shots:'1'}:'transfer'));
const ataki=()=>[...game.messages].filter(m=>m.flags?.[NS]?.attack).map(m=>({m,...m.flags[NS].attack}));
const kliknij=async(m,akcja,i=0)=>{const b=W.przyciski(m).filter(x=>x.action===akcja)[i];assert.ok(b,'brak przycisku '+akcja);await F.kliknij(m,b);};
/** Bohater i wrogowie w rozpoczętej walce; pierwszy działa bohater. */
async function arena(bohater,{ile=2,poziom=11,segmenty=40,los=null}={}){
  F.wyczyscSwiat();F.ustawLos(los??(()=>.2));okna();
  const a=await bohater(),w=await K.przeciwnicy({archetyp:'bestia_brutal',poziom,ile});
  const c=await F.utworzWalke([a,...w]);await c.startCombat();await a.update({'system.combat.currentSegments':segmenty});return{a,w,c};
}
const wojownik=(o={})=>()=>K.postac({archetyp:'wojownik',sciezka:'Bojownik',rasowy:'Mocna Skóra',archetypowy:'Walka Wręcz',nacisk:['sf','zr','per'],poziom:11,...o});
const z=async(f,...t)=>{const a=await f();for(const[n,r]of t){const w=await K.kupTalent(a,n,r);assert.ok(w.ok,n+': '+w.bledy?.join('; '));}return a;};

test('przeciwnikom ZR rośnie o 2 za poziom, a pozostałe cechy o 5',async()=>{
  for(const kategoria of['plotka_minion','zolnierz_standard','elita_lieutenant','boss'])for(const archetyp of['bestia_brutal','czolg_obronca','skrytobojca_lowca','adept_mroku_mag']){
    const s=[];for(const poziom of[1,6,11])s.push((await K.przeciwnicy({archetyp,kategoria,poziom})).opis.stats.attributes);
    const od=(n,k)=>Math.min(95,Math.max(5,n+k));for(const[i,L]of[[1,5],[2,10]]){if(s[0].zr>5)assert.equal(s[i].zr,od(s[0].zr,2*L));if(s[0].sf>5)assert.equal(s[i].sf,od(s[0].sf,5*L));}}
});
test('kreator: do broni dwuręcznej dochodzi schowany Sztylet, jednoręczna pozwala wybrać drugi przedmiot',async()=>{
  const bron=a=>a.items.filter(i=>(i.type==='weapon'||i.system.isShield)&&i.system.profileId!=='unarmed').map(i=>i.name);
  assert.deepEqual(bron(await wojownik({bron:'Dwuręczny Miecz',druga:'Sztylet',poziom:1})()),['Dwuręczny Miecz','Sztylet']);
  assert.deepEqual(bron(await wojownik({bron:'Sztylet',druga:'Halabarda',poziom:1})()),['Halabarda','Sztylet']);
  assert.deepEqual(bron(await wojownik({bron:'Długi Miecz',druga:'Lekka Tarcza',poziom:1})()),['Długi Miecz','Lekka Tarcza']);
  assert.deepEqual(bron(await wojownik({bron:'Miecz Półtoraręczny',druga:'Sztylet',poziom:1})()),['Miecz Półtoraręczny','Sztylet']);
  const a=await wojownik({bron:'Dwuręczny Miecz',poziom:1})();assert.equal(a.items.find(i=>i.name==='Sztylet').system.equipped,false);assert.equal(a.mainWeapon.name,'Dwuręczny Miecz');
});
test('kreator: łuk zaczyna z 12 strzałami, kusza z 12 bełtami, a broń do walki wręcz bez amunicji',async()=>{
  const amunicja=async bron=>(await wojownik({bron,druga:'Sztylet',poziom:1})()).items.filter(i=>i.type==='equipment').map(i=>[i.name,i.system.quantity]);
  assert.deepEqual(await amunicja('Długi Łuk'),[['Strzały',12]]);assert.deepEqual(await amunicja('Kusza Lekka'),[['Bełty',12]]);assert.deepEqual(await amunicja('Kusza Ręczna'),[['Bełty',12]]);assert.deepEqual(await amunicja('Długi Miecz'),[]);
});
test('złożoność czaru ogranicza ranga talentu, nie Tier',async()=>{
  for(const[archetyp,nazwa,o]of[['polmag','Umiejętności Magiczne',{}],['kaplan','Modlitwa',{bostwo:'Gida'}]])for(const ranga of[1,2,3,4]){
    const a=await K.postac({archetyp,rasowy:'Mocna Skóra',poziom:11,...o});assert.ok((await K.kupTalent(a,nazwa,ranga)).ok);
    const limit=5*ranga,czar=dmg=>AA.calculateActorAbility({mode:'spell',name:'x',spellClass:archetyp==='kaplan'?'Kapłan':'Półmag',tier:4,dmg,range:1,risks:{},state:'0'},a);
    // zasięg 1 i jeden cel kosztują razem 2
    assert.equal(czar(limit-2).valid,true,nazwa+' '+ranga);assert.equal(czar(limit-2).maxCost,limit);const za=czar(limit-1);assert.equal(za.valid,false);assert.match(za.errors.join(),new RegExp('limit rangi talentu '+nazwa));}
  const n=await K.przeciwnicy({archetyp:'adept_mroku_mag',poziom:8});assert.equal(AA.calculateActorAbility({mode:'spell',name:'x',spellClass:'Półmag',tier:3,dmg:13,range:1,risks:{},state:'0'},n[0]).maxCost,15,'przeciwnicy zostają przy Tierze');
});
test('bez talentu szkoły nie ma czarów ani cudów, ale zwój wydany przez MG działa po udanym teście',async()=>{
  const stan=(o={})=>({mode:'spell',name:'x',spellClass:'Półmag',tier:2,dmg:4,range:1,risks:{},state:'0',...o});
  for(const[archetyp,szkola,nazwa,o]of[['polmag','Półmag','Umiejętności Magiczne',{}],['kaplan','Kapłan','Modlitwa',{bostwo:'Gida'}]]){
    F.wyczyscSwiat();const a=await K.postac({archetyp,rasowy:'Mocna Skóra',ogolne:['Szybki','Żywotny'],poziom:4,...o}),c=AA.calculateActorAbility(stan({spellClass:szkola}),a);
    assert.equal(c.valid,false);assert.deepEqual(c.errors,[`Potrzebny talent ${nazwa}. Bez niego postać może tylko używać zwojów.`]);assert.equal(AA.calculateActorAbility(stan({spellClass:szkola,scroll:true}),a).valid,true);}
  const{a}=await arena(wojownik({poziom:5})),zwykly=AA.calculateActorAbility(stan(),a),zwoj=AA.calculateActorAbility(stan({scroll:true}),a);
  assert.equal(zwykly.valid,false);assert.equal(zwoj.valid,true,zwoj.errors.join());assert.equal(zwoj.maxCost,10);assert.equal(AA.calculateActorAbility(stan({scroll:true,dmg:20}),a).valid,false,'limit z Tieru zwoju');
  const{spellSlotUsers}=await import(M+'splot.mjs'),{spellItemSystem}=await import(M+'ability-builder.mjs'),[z]=await a.createEmbeddedDocuments('Item',[{name:'Zwój ognia',type:'spell',system:spellItemSystem(stan({scroll:true}),zwoj)}]);
  assert.equal(spellSlotUsers(a.items).length,0,'zwój nie zajmuje slotu');F.ustawLos(()=>.01);const r=await z.roll({promptModifier:false});assert.equal(r.success,true);
});
/** Kolejne wartości losowe podane wprost; ostatnia powtarza się bez końca. */
const kolejno=(...l)=>{let i=0;return()=>l[Math.min(i++,l.length-1)];};
const zamach=async(o={})=>{const s=await arena(()=>z(wojownik({bron:'Dwuręczny Miecz'}),...(o.talenty??[])),{ile:o.ile??2});return{...s,m:await K.manewr(s.a,'Zamach',{sweep:1,pay_op:2})};};
test('Zamaszysty: każdy cel ma osobny test trafienia i osobną lokację, koszt jest jeden',async()=>{
  const{a,w,m}=await zamach();F.ustawLos(kolejno(.98,.20,.98));
  const przed=a.system.combat.currentSegments,r=await a.rollAttack(w[0],a.mainWeapon,{maneuver:m,promptModifier:false,extraTargets:[w[1].uuid]});
  assert.equal(przed-a.system.combat.currentSegments,r.delay);const l=ataki();assert.equal(l.length,2);
  assert.deepEqual(l.map(x=>x.rawRoll),[21,99]);assert.deepEqual(l.map(x=>x.locationRoll),[12,99]);assert.deepEqual(l.map(x=>x.success),[true,false]);
  assert.equal(l[1].sharedFrom,l[0].m.id);assert.match(l[1].m.content,/osobnym testem/);
});
test('Zamaszysty: dodatkowy cel dostaje połowę obrażeń, a Punkty Bonusowe ma tylko główny',async()=>{
  const{a,w,m}=await zamach();F.ustawLos(kolejno(.98,.02));await a.rollAttack(w[0],a.mainWeapon,{maneuver:m,promptModifier:false,extraTargets:[w[1].uuid]});
  const l=ataki();assert.ok(l[0].bonusPoints>0);assert.equal(l[1].bonusPoints,0);assert.equal(l[1].damageShare,.5);
  await kliknij(l[1].m,'gahla-auto-damage');const d=[...game.messages].at(-1);assert.equal(d.flags[NS].damage.target,w[1].uuid);assert.match(d.content,/połowa obrażeń/);
});
test('Zamaszysty: Utrudnienie ataku działa w teście przeciw każdemu celowi, a Powalenie tylko przeciw powalonemu',async()=>{
  const{a,w,m}=await zamach();F.ustawLos(()=>.20);await a.rollAttack(w[0],a.mainWeapon,{maneuver:m,promptModifier:false,disadvantage:true,extraTargets:[w[1].uuid]});
  assert.deepEqual(ataki().map(x=>x.effectiveRoll),[21,21]);F.ustawLos(()=>.11);await a.rollAttack(w[0],a.mainWeapon,{maneuver:m,promptModifier:false,disadvantage:true,extraTargets:[w[1].uuid]});
  assert.deepEqual(ataki().slice(2).map(x=>x.effectiveRoll),[21,21]);
  await w[1].toggleCondition('prone',true);assert.ok(w[1].hasCondition('prone'));
  F.ustawLos(()=>.20);await a.rollAttack(w[0],a.mainWeapon,{maneuver:m,promptModifier:false,extraTargets:[w[1].uuid]});assert.deepEqual(ataki().slice(4).map(x=>x.effectiveRoll),[21,12]);
});
test('Zamaszysty: przerzut głównego testu nie rusza testów przeciw pozostałym celom',async()=>{
  const{a,w,m}=await zamach({talenty:[['Doświadczony Wojak',1]]});F.ustawLos(kolejno(.98,.02));await a.rollAttack(w[0],a.mainWeapon,{maneuver:m,promptModifier:false,extraTargets:[w[1].uuid]});
  const stare=ataki();await kliknij(stare[1].m,'gahla-auto-damage');
  await ER.activateTalent(a,talent(a,'Doświadczony Wojak').id);const l=ataki();assert.equal(l.length,3);assert.equal(l[2].defender,w[0].uuid);
  assert.equal(a.flags[NS].attacks[stare[0].m.id].replaced,true);assert.ok(!a.flags[NS].attacks[stare[1].m.id]?.replaced);
});
test('Zamaszysty: Punkt Losu przerzuca test przeciw dodatkowemu celowi bez zmiany głównego',async()=>{
  const{a,w,m}=await zamach();await a.update({'system.fate.personal':2});F.ustawLos(()=>.98);await a.rollAttack(w[0],a.mainWeapon,{maneuver:m,promptModifier:false,extraTargets:[w[1].uuid]});
  const stare=ataki(),op=a.system.combat.currentSegments;F.ustawLos(()=>.02);await kliknij(stare[1].m,'gahla-fate-attack');
  const l=ataki();assert.equal(l.length,3);assert.equal(l[2].defender,w[1].uuid);assert.equal(l[2].success,true);assert.equal(l[2].damageShare,.5);assert.equal(l[2].bonusPoints,0);assert.equal(l[2].sharedFrom,stare[0].m.id);
  assert.equal(a.system.fate.personal,1);assert.equal(a.system.combat.currentSegments,op);assert.equal(a.flags[NS].attacks[stare[1].m.id].replaced,true);assert.ok(!a.flags[NS].attacks[stare[0].m.id]?.replaced);assert.equal(a.flags[NS].lastRoll.messageId,stare[0].m.id);
});
test('Zamaszysty: dodatkowy cel broni się testem ZR, a Unik dodaje premię do tego testu zamiast do Obrony',async()=>{
  const bij=async(wybor,...los)=>{const{a,w,m}=await zamach();okna((t,c)=>t.startsWith('Reakcja przed')&&/dodatkowy cel Zamaszystego/.test(c.content)?wybor:undefined);await w[1].update({'system.combat.currentSegments':20});F.ustawLos(kolejno(...los));await a.rollAttack(w[0],a.mainWeapon,{maneuver:m,promptModifier:false,extraTargets:[w[1].uuid]});return{zr:w[1].system.stats.zr,w,l:ataki()};};
  const bez=await bij({kind:'none'},.98,.02);assert.equal(bez.l[0].declaredDefense.sweepTest,undefined,'główny cel nie ma tego testu');assert.equal(bez.l[1].declaredDefense.sweepTest.target,bez.zr);assert.equal(bez.l[1].stopped,false);
  const tak=await bij({kind:'none'},.05,.02);assert.equal(tak.l[1].stopped,true);assert.match(tak.l[1].m.content,/UNIK/);assert.equal(W.przyciski(tak.l[1].m).some(b=>/damage|bonus/.test(b.action)),false);assert.equal(tak.l[0].stopped,false);
  const unik=await bij({kind:'dodge',segments:2},.98,.02),t=unik.l[1].declaredDefense;assert.equal(t.sweepTest.target,unik.zr+10);assert.equal(t.sweepTest.bonus,10);assert.equal(t.defenseBonus,0);assert.equal(unik.l[1].targetNumber,bez.l[1].targetNumber,'Unik nie liczy się drugi raz');assert.equal(unik.w[1].system.combat.reactionLeft,0);
});
test('Zamaszysty nie obejmuje nikogo ponad limit Manewru ani samego atakującego',async()=>{
  const{a,w}=await arena(()=>z(wojownik({bron:'Dwuręczny Miecz'})),{ile:4});const m=await K.manewr(a,'Zamach',{sweep:1,pay_op:2});
  await a.rollAttack(w[0],a.mainWeapon,{maneuver:m,promptModifier:false,extraTargets:[a.uuid,w[0].uuid,w[1].uuid,w[2].uuid]});assert.deepEqual(ataki().map(x=>x.defender),[w[0].uuid,w[1].uuid]);
});
test('Rozmach Olbrzyma: zniżka, czwarty cel, −10 Obrony, pełne obrażenia i atak za 4 OP raz na walkę',async()=>{
  const koszt=(a,sweep)=>AA.calculateActorAbility({mode:'maneuver',weaponId:a.mainWeapon.id,w_op:9,w_dmg:8,w_hands:2,w_min_op:5,sweep,pay_op:2*sweep-1},a);
  const goly=await wojownik({bron:'Długi Miecz',druga:'Lekka Tarcza'})();await K.kupTalent(goly,'Rozmach Olbrzyma',4);assert.equal(koszt(goly,1).valid,false,'broń jednoręczna bez zniżki');
  for(const ranga of[1,2,3,4]){const a=await wojownik({bron:'Dwuręczny Topór Bojowy'})(),przed=a.system.derived.defense;assert.equal(koszt(a,1).valid,false);assert.ok((await K.kupTalent(a,'Rozmach Olbrzyma',ranga)).ok);
    assert.equal(koszt(a,1).valid,true);assert.equal(koszt(a,1).stars,1);assert.equal(koszt(a,4).valid,ranga>=2);assert.equal(a.system.derived.defense,przed-(ranga>=2?10:0));
    assert.deepEqual([0,1,2].map(i=>WC.sweepShare(a,a.mainWeapon,i)),ranga>=3?[1,1,.5]:[.5,.5,.5]);}
  const{a,w}=await arena(()=>z(wojownik({bron:'Dwuręczny Topór Bojowy'}),['Rozmach Olbrzyma',4]),{segmenty:60}),t=talent(a,'Rozmach Olbrzyma');
  const zwykly=(await a.rollAttack(w[0],a.mainWeapon,{promptModifier:false})).delay;await ER.activateTalent(a,t.id);
  const tani=(await a.rollAttack(w[0],a.mainWeapon,{promptModifier:false})).delay;assert.equal(zwykly-tani,Number(a.mainWeapon.system.delay)-4);
  assert.equal((await a.rollAttack(w[0],a.mainWeapon,{promptModifier:false})).delay,zwykly);await assert.rejects(()=>ER.activateTalent(a,t.id),/Brak dostępnych użyć/);
});
test('Uderzenie Tarczą: koszt 5/5/3, liczba użyć, Oszołomienie po teście, Powalenie z bonusem, Utrudnienie na czwartej randze',async()=>{
  for(const[ranga,op,uzyc]of[[1,5,1],[2,5,2],[3,3,2]]){
    const{a,w}=await arena(()=>z(wojownik({bron:'Długi Miecz',druga:'Lekka Tarcza'}),['Uderzenie Tarczą',ranga]),{segmenty:60,los:()=>.06}),t=talent(a,'Uderzenie Tarczą');
    for(let i=0;i<uzyc;i++){const r=await ER.activateTalent(a,t.id,{targetUuid:w[0].uuid});assert.equal(r.delay,op);assert.equal(r.success,true);}
    await assert.rejects(()=>ER.activateTalent(a,t.id,{targetUuid:w[0].uuid}),/wykorzystane/);
    const at=ataki()[0];await kliknij(at.m,at.bonusPoints?'gahla-auto-bonus':'gahla-auto-damage');
    const kar=[...game.messages].findLast(m=>m.flags?.[NS]?.damage);assert.ok(kar,'brak karty obrażeń');const stany=W.przyciski(kar).filter(b=>b.action==='gahla-spell-condition').map(b=>b.condition);
    assert.deepEqual(stany,at.bonus&&ranga>=2?['stunned','prone']:['stunned']);assert.equal(kar.flags[NS].effectCast.resistDisadvantage,ranga===3);
    F.ustawLos(()=>.97);await kliknij(kar,'gahla-spell-condition');assert.ok(EE.conditionLevel(w[0],'stunned')>0);
    const inny={attacker:a.uuid,mode:'weapon'};assert.equal(WC.controlDisadvantage(w[0],inny,'prone','physical'),ranga===3);assert.equal(WC.controlDisadvantage(w[0],inny,'prone','mental'),false);assert.equal(WC.controlDisadvantage(w[0],{attacker:'Actor.inny'},'prone','physical'),false);}
  const{a,w}=await arena(()=>z(wojownik({bron:'Długi Miecz',druga:'Sztylet'}),['Uderzenie Tarczą',1]));await assert.rejects(()=>ER.activateTalent(a,talent(a,'Uderzenie Tarczą').id,{targetUuid:w[0].uuid}),/Wyposaż tarczę/);
});
const lowca=()=>K.postac({archetyp:'lowca',sciezka:'Tropiciel',rasowy:'Mocna Skóra',archetypowy:'Cichy Ruch',nacisk:['per','zr'],bron:'Długi Łuk',zbroja:'Lekka Zbroja',poziom:11});
test('Grad Strzał: 3 OP, Utrudnienie do drugiej rangi, 2 lub 3 cele, −1k10 na pierwszej randze i zużyty strzał',async()=>{
  for(const ranga of[1,2,3]){const max=ranga>=3?3:2,{a,w}=await arena(()=>z(lowca,['Grad Strzał',ranga]),{ile:4,los:()=>.11}),t=talent(a,'Grad Strzał'),b=a.items.find(i=>i.name==='Długi Łuk');
    await assert.rejects(()=>ER.activateTalent(a,t.id,{targetUuids:w.slice(0,max+1).map(x=>x.uuid)}),/najwyżej/);
    const r=await ER.activateTalent(a,t.id,{targetUuids:w.slice(0,max).map(x=>x.uuid)});assert.equal(r.delay,Math.max(1,3+0));const l=ataki();assert.equal(l.length,max);assert.ok(l.every(x=>x.roll===l[0].roll&&x.damageShare===1));assert.equal(l[0].special.diceDelta,ranga===1?-1:0);assert.equal(l[0].effectiveRoll,ranga>=3?12:21);
    assert.equal(b.flags[NS].loadedShots,0);await assert.rejects(()=>ER.activateTalent(a,t.id,{targetUuids:[w[0].uuid]}),/Przeładuj/);}
});
test('Grad Strzał na obszar: 5 OP, każdy testuje Unik raz, porażka to 3k10',async()=>{
  const{a,w}=await arena(()=>z(lowca,['Grad Strzał',4]),{ile:4}),t=talent(a,'Grad Strzał'),przed=a.system.combat.currentSegments;
  await ER.activateTalent(a,t.id,{targetUuids:w.map(x=>x.uuid),area:true});assert.equal(przed-a.system.combat.currentSegments,5);
  const karta=[...game.messages].find(m=>m.flags?.[NS]?.hail);assert.equal(W.przyciski(karta).length,4);
  F.ustawLos(()=>.98);await kliknij(karta,'gahla-hail-dodge',0);const d=[...game.messages].at(-1).flags[NS].damage;assert.equal(d.target,w[0].uuid);assert.ok(d.amount<=30);
  F.ustawLos(()=>.02);const n=[...game.messages].length;await kliknij(karta,'gahla-hail-dodge',1);assert.equal([...game.messages].slice(n).some(m=>m.flags?.[NS]?.damage),false);
  const nn=[...game.messages].length;await F.kliknij(karta,W.przyciski(karta)[0]).catch(()=>null);assert.equal([...game.messages].slice(nn).some(m=>m.flags?.[NS]?.damage),false,'drugi test tej samej karty');
});
test('przerzut ataku w kilka celów unieważnia wszystkie stare karty, a po rozliczeniu obrażeń jest niedostępny',async()=>{
  const start=()=>arena(()=>z(lowca,['Grad Strzał',2],['Doświadczenie Strzelca',1])),strzel=async({a,w})=>{F.ustawLos(()=>.02);await ER.activateTalent(a,talent(a,'Grad Strzał').id,{targetUuids:w.map(x=>x.uuid)});};
  let s=await start();await strzel(s);const stare=ataki();await ER.activateTalent(s.a,talent(s.a,'Doświadczenie Strzelca').id);
  assert.equal(ataki().length,4);for(const x of stare)assert.equal(s.a.flags[NS].attacks[x.m.id].replaced,true);
  s=await start();await strzel(s);const l=ataki();await s.a.update({[`flags.${NS}.attacks.${l[1].m.id}`]:{damageRolled:true}});await assert.rejects(()=>ER.activateTalent(s.a,talent(s.a,'Doświadczenie Strzelca').id),/już rozliczone/);
});
test('oznaczenie „rozstrzyga MG” zgadza się z kodem: ma je każdy talent bez reguły i żaden z regułą',async()=>{
  const{maRegule}=await import('../silnik/opis-talentow.mjs'),{resolvedByGM}=await import(M+'talent-presentation.mjs'),{buildTalentTree}=await import(M+'talent-tree-rules.mjs');
  // Wszechstronny liczy się przy zakupie rozwoju cech, poza plikami z regułami walki.
  for(const t of K.zasady.ALL_TALENTS)if(t.name!=='Wszechstronny')assert.equal(resolvedByGM(t.name),!await maRegule(t.name),t.name);
  const wezly=buildTalentTree(await wojownik()()).groups.flatMap(g=>g.nodes);assert.equal(wezly.find(n=>n.name==='Krok Widma').byGM,false);assert.equal(wezly.find(n=>n.name==='Rozmach Olbrzyma').byGM,false);
});
test('Generator Starć: Boss liczy się ×7, a „Śmiertelne” zaczyna się od stosunku 2,5',async()=>{
  const info=(await K.bestie()).system_info,{difficultyFor}=K.starcia,id=s=>difficultyFor(info.system_info?info:{system_info:info},s).id;
  assert.equal(info.tag_budget_rules.boss.mc_multiplier,7);assert.deepEqual([.69,.7,1.2,1.21,2.49,2.5,4].map(id),['easy','balanced','balanced','hard','hard','deadly','deadly']);
  F.wyczyscSwiat();const[b,z]=await Promise.all(['boss','zolnierz_standard'].map(async kategoria=>K.starcia.monsterCostV3({...(await K.przeciwnicy({kategoria,poziom:5,druzyna:4})).opis,count:1})));assert.ok(Math.abs(b/z-7)<.01,b+'/'+z);
});
test('Krok Widma: raz na walkę test ZR',async()=>{
  const{a}=await arena(wojownik());await a.createEmbeddedDocuments('Item',[{name:'Krok Widma',type:'talent',system:{learned:true,level:1,rank:1}}]);const t=talent(a,'Krok Widma');
  F.ustawLos(()=>.02);await ER.activateTalent(a,t.id);assert.equal(a.flags[NS].lastRoll.stat,'zr');assert.match([...game.messages].at(-1).content,/niewidzialny/);await assert.rejects(()=>ER.activateTalent(a,t.id),/Brak dostępnych użyć/);
});
test('Trwałe Rany nóg od 61 wzwyż zawsze zmniejszają ruch o połowę, a pazury ranią jak broń sieczna',async()=>{
  const{readFile}=await import('node:fs/promises'),d=JSON.parse(await readFile(new URL('../../gahla-resurrected/data/lingering-wounds.json',import.meta.url),'utf8')),LW=await import(M+'lingering-wounds.mjs');
  for(const[k,p]of Object.entries(d.profiles))if(k!=='firearm')for(const e of p.locations.leg)assert.equal(e.halfMovement,parseInt(e.range)>=61,k+' '+e.range);
  assert.equal(LW.inferWoundProfile({name:'Pazury',system:{}}),'slashing');assert.equal(LW.inferWoundProfile({name:'Maczuga',system:{}}),'blunt');
});
test('Stan ma jedną Odporność niezależnie od źródła',async()=>{const{ELEMENTS,CONDITIONS}=await import(M+'content.mjs');for(const e of Object.values(ELEMENTS))if(CONDITIONS[e.condition])assert.equal(e.resist,CONDITIONS[e.condition].resist,e.label);});
test('Maczuga nie jest Nieporęczna, Włócznia ma większy zasięg, a stare egzemplarze dostają te same cechy',async()=>{
  const{itemMigrationPatch}=await import(M+'item-data.mjs'),{WEAPONS}=await import(M+'content.mjs'),cechy=n=>WEAPONS.find(w=>w.name===n).system.traits,stare=(name,traits)=>itemMigrationPatch({name,type:'weapon',system:{traits,woundProfile:'blunt'}})['system.traits'];
  assert.deepEqual(cechy('Maczuga'),['Podstawowa']);assert.deepEqual(cechy('Włócznia'),['2-ręczna','Zasięg +2 m']);
  assert.deepEqual(stare('Maczuga',['Podstawowa','Nieporęczna']),cechy('Maczuga'));assert.deepEqual(stare('Włócznia',['2-ręczna']),cechy('Włócznia'));assert.equal(stare('Maczuga',['Podstawowa','Nieporęczna','Runiczna']),undefined);
});
