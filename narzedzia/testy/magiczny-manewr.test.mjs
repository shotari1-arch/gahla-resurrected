import{test}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';import*as W from'../silnik/walka.mjs';import{hybryda}from'../silnik/magiczne-manewry.mjs';
const M='../../gahla-resurrected/module/',K=F.postacie,NS='gahla-resurrected';
const{magicAccessTierForSchool}=await import(M+'talent-eligibility.mjs');
const[MM,ER,AR,SP,TP]=await Promise.all(['magiczny-manewr','automation-runtime','automation-rules','splot','talent-presentation'].map(n=>import(M+n+'.mjs')));
let obrona={kind:'none'};
const okna=()=>F.ustawDialog((typ,c)=>{const t=c.window?.title??'';return t.startsWith('Reakcja przed')?obrona:/^Rozdziel /.test(t)?{damageDice:0,penetration:0,prone:false}:typ==='confirm'?true:typ==='input'?{modifier:'0',points:0,choice:'',shots:'1'}:'transfer';});
const ataki=()=>[...game.messages].filter(m=>m.flags?.[NS]?.attack),kart=()=>[...game.messages].length,ostatnia=()=>[...game.messages].at(-1);
const przycisk=(m,akcja)=>W.przyciski(m).find(x=>x.action===akcja),kliknij=(m,akcja)=>{const b=przycisk(m,akcja);assert.ok(b,'brak '+akcja);return F.kliknij(m,b);};
/** Czar pasujący do Magicznego Manewru; w najwyższym Tierze dostępnym postaci. */
const czar=(a,nazwa,s={})=>K.czar(a,nazwa,{spellClass:'Półmag',dmg:3,range:0,tier:magicAccessTierForSchool(a,s.spellClass??'Półmag'),...s});
/** Rzut k100 o podanym wyniku. */
const rzuc=n=>F.ustawLos(()=>(n-1)/100+.001);
async function arena(nazwa='wojownik-mag',{poziom=8,stan={},segmenty=60,wrog='bestia_brutal'}={}){
  F.wyczyscSwiat();rzuc(20);obrona={kind:'none'};okna();
  const a=await hybryda(nazwa,poziom),[w]=await K.przeciwnicy({archetyp:wrog,poziom,ile:1}),c=await F.utworzWalke([a,w]);await c.startCombat();
  for(const i of a.items.filter(i=>['spell','maneuver'].includes(i.type)))await i.delete();
  const manewr=await K.manewr(a,'Mocny cios',{strong:1,pay_op:1}),spell=await czar(a,'Iskra',{spellClass:nazwa==='święty rycerz'?'Kapłan':'Półmag',dmg:2,...stan});
  await a.update({'system.combat.currentSegments':segmenty});
  const mm=await MM.createWeave(a,manewr,spell,{release:true}),p=MM.weaveProfile(a,mm);
  // Premie dobierają progi tak, żeby przykład z podręcznika był czytelny.
  const atak=async(n,opcje={})=>{rzuc(n);await a.update({'system.combat.currentSegments':segmenty,'system.combat.reservedSZ':0});const probe=opcje.modifier??0;return a.rollAttack(w,a.mainWeapon,{promptModifier:false,maneuver:mm,modifier:probe,...opcje});};
  return{a,w,c,manewr,spell,mm,p,atak};
}
/** Ustawia próg trafienia na 70 i próg czaru na 37. */
async function przyklad(...x){
  const s=await arena(...x),r=await s.atak(98),m=70-ataki().at(-1).flags[NS].attack.targetNumber;
  const i=s.spell;await i.update({'system.testBonus':37-s.p.threshold});
  return{...s,p:MM.weaveProfile(s.a,s.mm),atak:(n,o={})=>s.atak(n,{modifier:m,...o})};
}
test('jeden rzut i dwa progi: cztery wyniki z podręcznika',async()=>{
  const s=await przyklad();assert.equal(s.p.threshold,37);
  for(const[n,cios,czar]of[[30,true,true],[50,true,false],[80,false,false]]){
    const r=await s.atak(n),k=ataki().at(-1),a=k.flags[NS].attack;assert.equal(a.targetNumber,70);
    assert.equal(a.weave.roll??r.weave.roll,n);assert.equal(r.success,cios,'cios '+n);assert.equal(a.weave.success,czar,'czar '+n);assert.equal(Boolean(przycisk(k,'gahla-weave-cast')),cios&&czar,'przycisk '+n);
    assert.match(k.content,/Próg UM<\/small><b>37/);
  }
  // Próg czaru wyższy od progu trafienia: udany test UM przy chybieniu nic nie daje.
  await s.spell.update({'system.testBonus':s.spell.system.testBonus+50});await s.atak(80);const k=ataki().at(-1);
  assert.equal(k.flags[NS].attack.weave.success,true);assert.equal(k.flags[NS].attack.success,false);assert.equal(przycisk(k,'gahla-weave-cast'),undefined);assert.match(k.content,/Atak chybia, a czar przepada/);
  await assert.rejects(()=>MM.handleWeave({dataset:{action:'gahla-weave-cast'},closest:()=>({dataset:{messageId:k.id}})}),/czar przepada/);
});
test('czar rozlicza się raz, bez drugiego rzutu i drugiego kosztu',async()=>{
  const s=await przyklad();await s.atak(30);const k=ataki().at(-1),seg=s.a.system.combat.currentSegments,ile=kart();
  await kliknij(k,'gahla-weave-cast');assert.equal(kart(),ile+1);const karta=ostatnia(),cast=karta.flags[NS].spellCast;
  assert.equal(cast.success,true);assert.match(karta.content,/30/);assert.equal(s.a.system.combat.currentSegments,seg);assert.ok(przycisk(karta,'gahla-spell-damage'));
  assert.equal(s.a.flags[NS].lastRoll.kind,'attack');
  await kliknij(k,'gahla-weave-cast');assert.equal(kart(),ile+1,'drugie kliknięcie nic nie robi');
  const rany=s.w.system.combat.wounds.value;await kliknij(karta,'gahla-spell-damage');assert.ok(ostatnia().flags[NS].damage);assert.equal(s.w.system.combat.wounds.value,rany);
});
test('zniżka OP 1/2/4/6, limit Złożoności 3/5/8/10 i najmniej 1 OP za czar',async()=>{
  assert.deepEqual(MM.WEAVE_DISCOUNT,[0,1,2,4,6]);assert.deepEqual(MM.WEAVE_LIMIT,[0,3,5,8,10]);
  for(const poziom of[2,5,8,11]){
    const s=await arena('wojownik-mag',{poziom,stan:{dmg:1}}),t=s.p.tier;
    for(const dmg of[1,MM.WEAVE_LIMIT[t]-1]){const c=await czar(s.a,'C'+dmg,{dmg}),w=MM.weaveSpell(s.a,c);assert.ok(w.ok,w.errors.join());assert.equal(w.complexity,dmg+1);assert.equal(w.cost,Math.max(1,dmg+1-MM.WEAVE_DISCOUNT[t]));}
    const zwykly=await s.a.rollAttack(s.w,s.a.mainWeapon,{promptModifier:false,maneuver:s.manewr}),z=await s.a.rollAttack(s.w,s.a.mainWeapon,{promptModifier:false,maneuver:s.mm});
    assert.equal(z.delay-zwykly.delay,s.p.cost,'poziom '+poziom);
  }
});
test('czar spoza zasad nie wchodzi do Magicznego Manewru, a okno mówi dlaczego',async()=>{
  const s=await arena();
  for(const[stan,powod]of[[{range:1},/Zasięg/],[{duration:1,hitbonus:1},/Natychmiastowy/],[{minusop:1},/Odjęcie OP/],[{risks:{r_double:true}},/Ryzyk/],[{dmg:9},/Złożoność czaru wynosi 10/]]){
    const c=await czar(s.a,'Zły',stan),w=MM.weaveSpell(s.a,c);assert.equal(w.ok,false);assert.match(w.errors.join(' '),powod);assert.equal(MM.weaveData(s.a,s.manewr,c).ok,false);await c.delete();}
  await s.spell.update({'system.builderState':JSON.stringify({...JSON.parse(s.spell.system.builderState),reaction:true})});assert.match(MM.weaveSpell(s.a,s.spell).errors.join(' '),/Reakcją/);
  assert.equal(MM.weaveData(s.a,s.mm,s.spell).ok,false,'Magicznego Manewru nie łączy się drugi raz');
});
test('zajmuje slot Manewru i slot czaru, a składniki nie muszą być przygotowane',async()=>{
  const s=await arena();assert.equal(s.mm.system.prepared,true);assert.equal(s.manewr.system.prepared,false);assert.equal(s.spell.system.prepared,false);
  assert.deepEqual(SP.spellSlotUsers(s.a.items).map(i=>i.name),['Iskra']);
  const max=s.a.system.derived.spellSlotsMage;for(let i=0;i<max;i++){const c=await czar(s.a,'Z'+i,{dmg:1});await c.update({'system.prepared':true},{gahlaPreparation:true});}
  assert.match(JSON.stringify(AR.auditBuild(s.a)),new RegExp(`Przygotowane Półmag: ${max+1}/${max}`));
  const drugi=MM.weaveData(s.a,s.manewr,s.spell);assert.equal(drugi.ok,true);assert.ok(drugi.slots.length);
});
test('sparowany atak nie niesie czaru, a bez czaru Magiczny Manewr nie działa',async()=>{
  const s=await przyklad('wojownik-mag',{wrog:'czolg_obronca'});await s.w.update({'system.combat.currentSegments':40,'system.modifiers.hitMelee':60});obrona={kind:'parry'};await s.atak(12);
  const k=ataki().at(-1);assert.equal(k.flags[NS].attack.stopped,true);assert.equal(k.flags[NS].attack.weave.success,true);assert.equal(przycisk(k,'gahla-weave-cast'),undefined);assert.match(k.content,/czar przepada/);obrona={kind:'none'};
  await s.spell.delete();const ile=ataki().length;await s.atak(30);assert.equal(ataki().length,ile,'bez czaru atak się nie zaczyna');assert.match(MM.weaveProfile(s.a,s.mm).errors.join(),/usunięty/);
});
test('przerzut ataku rozstrzyga oba testy od nowa, ale nie po rozliczeniu czaru',async()=>{
  const s=await przyklad();await s.a.update({'system.fate.value':3});await s.atak(50);let k=ataki().at(-1);assert.equal(k.flags[NS].attack.weave.success,false);
  rzuc(30);await kliknij(k,'gahla-fate-attack');const n=ataki().at(-1);assert.notEqual(n.id,k.id);assert.equal(n.flags[NS].attack.weave.success,true);
  await kliknij(n,'gahla-weave-cast');const ile=ataki().length;await kliknij(n,'gahla-fate-attack');assert.equal(ataki().length,ile);
});
test('Akcja Długa: opłacony atak zachowuje czar i oba progi',async()=>{
  const s=await przyklad();await s.a.update({'system.combat.currentSegments':3});F.ustawDialog((typ,c)=>/^Reakcja przed/.test(c.window?.title??'')?{kind:'none'}:typ==='confirm'?true:typ==='input'?{modifier:'0',shots:'1'}:'long');
  rzuc(30);const q=await s.a.rollAttack(s.w,s.a.mainWeapon,{promptModifier:false,modifier:30,maneuver:s.mm}),ile=ataki().length;assert.ok(q.queued);assert.equal(s.a.flags[NS].pendingAttack.maneuverId,s.mm.id);
  await s.a.update({'system.combat.longDebt':0,'system.combat.longReady':true});await s.a.resolveLongAction?.();
  for(let i=0;i<12&&ataki().length===ile;i++){await s.c.nextTurn();await s.a.refreshTracker?.();}
  assert.equal(ataki().length,ile+1);const w=ataki().at(-1).flags[NS].attack.weave;assert.equal(w.roll,30);assert.equal(w.threshold,37);
});
test('Kapłan używa WIA, a cud na siebie leczy używającego',async()=>{
  const s=await arena('święty rycerz',{stan:{dmg:0,heal:1,selfTarget:true}});assert.equal(s.p.stat,'WIA');assert.ok(s.p.ok,s.p.errors.join());
  await s.spell.update({'system.testBonus':60});await s.atak(8,{modifier:60});await kliknij(ataki().at(-1),'gahla-weave-cast');assert.equal(ostatnia().flags[NS].spellCast.healingTarget,s.a.uuid);
});
test('przycisk w talencie otwiera okno i tworzy gotowy Magiczny Manewr',async()=>{
  const s=await arena(),t=s.a.items.find(i=>i.name==='Magiczne Manewry'),v=TP.talentPresentation(s.a,t);assert.equal(v.canActivate,true);assert.equal(v.useLabel,'Połącz Manewr z czarem');assert.equal(TP.resolvedByGM('Magiczne Manewry'),false);
  let html='';F.ustawDialog((typ,c)=>{html=c.content;return{maneuverId:s.manewr.id,spellId:s.spell.id,name:'Płonące ostrze',release:true};});
  const n=await ER.activateTalent(s.a,t.id);assert.equal(n.name,'Płonące ostrze');assert.equal(SP.wovenSpell(n)?.id,s.spell.id);assert.match(html,/Iskra/);
});
test('edycja Manewru zostawia połączenie z czarem',async()=>{
  const s=await arena(),{saveAuraManeuver119}=await import(M+'talent-aura119.mjs');await saveAuraManeuver119(s.a,s.mm,{name:'Po zmianie',system:s.mm.system.toObject?.()??structuredClone(s.mm.system)});
  assert.equal(SP.wovenSpell(s.a.items.get(s.mm.id))?.id,s.spell.id);
});
