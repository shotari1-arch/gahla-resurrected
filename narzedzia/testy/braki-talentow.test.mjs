import{test}from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';
import*as F from'../silnik/wezel.mjs';import*as W from'../silnik/walka.mjs';
const M='../../gahla-resurrected/module/',K=F.postacie,NS='gahla-resurrected';
const[TR,CR,TP]=await Promise.all(['tracker-rules','context-reactions','talent-presentation'].map(n=>import(M+n+'.mjs')));
let rodzaje=[];
const okna=(obrona={kind:'none'})=>F.ustawDialog((typ,c)=>{const t=c.window?.title??'';return t.startsWith('Obrona: ')?obrona:t.startsWith('Mistrz Broni')?{weaponKind:rodzaje.shift()}:/^Rozdziel /.test(t)?{damageDice:0,penetration:0,prone:false}:typ==='confirm'?true:typ==='input'?{modifier:'0',points:0,choice:'',shots:'1'}:'transfer';});
const ataki=()=>[...game.messages].filter(m=>m.flags?.[NS]?.attack).map(m=>({m,...m.flags[NS].attack}));
const kliknij=async(m,akcja,i=0)=>{const b=W.przyciski(m).filter(x=>x.action===akcja)[i];assert.ok(b,'brak przycisku '+akcja);await F.kliknij(m,b);};
async function arena(o={},...talenty){
  F.wyczyscSwiat();F.ustawLos(()=>.2);okna();
  const a=await K.postac({archetyp:'wojownik',sciezka:'Bojownik',rasowy:'Wytrzymały',archetypowy:'Walka Wręcz',nacisk:['sf','zr','per'],poziom:11,...o});
  for(const[n,r]of talenty){const w=await K.kupTalent(a,n,r);assert.ok(w.ok,n+': '+w.bledy?.join('; '));}
  const w=await K.przeciwnicy({archetyp:'bestia_brutal',poziom:11,ile:1});const c=await F.utworzWalke([a,...w]);await c.startCombat();
  await a.update({'system.combat.currentSegments':40});return{a,w:w[0],c};
}
/** Uderza wskazaną bronią stałym rzutem (nie dubletem: ten przy Ułatwieniu rzuca się od nowa) i zwraca dane ataku oraz pulę ataku z karty obrażeń. */
async function cios(a,cel,bron,{los=.11,opcje={}}={}){
  F.ustawLos(()=>los);await a.update({'system.combat.currentSegments':40,'system.combat.reservedSZ':0});
  await a.rollAttack(cel,bron,{promptModifier:false,...opcje});const at=ataki().at(-1);
  if(at.success)await kliknij(at.m,at.bonusPoints?'gahla-auto-bonus':'gahla-auto-damage');
  const karta=[...game.messages].at(-1);return{at,karta,kosci:Number(karta.content.match(/Pula ataku<\/small><b>(\d+)k10/)?.[1]),pancerz:Number(karta.content.match(/Pancerz<\/small><b>−(\d+)k10/)?.[1])};
}

test('Runa Obrażeń i Runa Elementu dodają po 1k10, a inna runa nie dodaje kości',async()=>{
  const{a,w}=await arena(),b=a.mainWeapon,z=async(runes,runeElement='')=>{await b.update({'system.runes':runes,'system.runeElement':runeElement});return(await cios(a,w,b)).kosci;};
  const baza=await z([]);assert.ok(baza>0);
  assert.equal(await z(['Runa Obrażeń']),baza+1);assert.equal(await z(['Runa Elementu'],'fire'),baza+1);
  assert.equal(await z(['Runa Obrażeń','Runa Elementu'],'ice'),baza+2);assert.equal(await z(['Runa Penetracji']),baza);assert.equal(await z(['Runa Elementu']),baza,'żywioł nie został wybrany');
});
test('Runa Elementu: po trafieniu z bonusem cel testuje Odporność na stan żywiołu',async()=>{
  const{a,w}=await arena(),b=a.mainWeapon;await b.update({'system.runes':['Runa Elementu'],'system.runeElement':'fire'});
  const stany=k=>W.przyciski(k).filter(x=>x.action==='gahla-spell-condition').map(x=>x.condition);
  const mocny=await cios(a,w,b,{los:.04,opcje:{modifier:60}});assert.ok(mocny.at.bonus||mocny.at.critical);assert.deepEqual(stany(mocny.karta),['burning']);
  const zwykly=await cios(a,w,b,{los:.66,opcje:{modifier:30}});assert.ok(zwykly.at.success&&!zwykly.at.bonus&&!zwykly.at.critical,JSON.stringify(zwykly.at));assert.deepEqual(stany(zwykly.karta),[]);
});
test('Boss ma Pulę Ran ×2,5, zawsze w całych Ranach',async()=>{
  F.wyczyscSwiat();const reg=JSON.parse(await readFile(new URL('../../gahla-resurrected/data/bestiary_tags.json',import.meta.url),'utf8')),boss=reg.system_info.tag_budget_rules.boss;
  assert.equal(boss.stat_mods.wounds_multiplier,2.5);assert.match(boss.description,/Pula Ran ×2,5/);
  const baza={bestia_brutal:3,skrytobojca_lowca:2,adept_mroku_mag:2,czolg_obronca:4};
  for(const poziom of[1,2,5,8,11])for(const archetyp in baza){const[b]=await K.przeciwnicy({archetyp,kategoria:'boss',poziom});assert.equal(b.system.combat.wounds.max,Math.ceil((baza[archetyp]+poziom-1)*2.5),archetyp+' '+poziom);}
});
test('Łamacz Zbroi: Penetracja broni dwuręcznej 1, potem 2; innej broni nie zmienia',async()=>{
  for(const[ranga,pen]of[[0,0],[1,1],[2,2],[3,2]])for(const[bron,ma]of[['Dwuręczny Miecz',1],['Długi Miecz',0]]){
    const{a,w}=await arena({bron},...(ranga?[['Łamacz Zbroi',ranga]]:[]));await w.update({'system.npc.armor':4});const p0=Number(w.system.derived.armor.body);assert.equal(p0,4);
    const r=await cios(a,w,a.mainWeapon);assert.equal(r.pancerz,p0-ma*pen,`${bron}, ranga ${ranga}`);}
});
test('Łamacz Zbroi T4: Ułatwienie tylko bronią dwuręczną i tylko przeciw średniej lub ciężkiej zbroi',async()=>{
  for(const[ranga,bron,zbroja,ulatwienie]of[[3,'Dwuręczny Miecz','Ciężka Zbroja',true],[3,'Dwuręczny Miecz','Średnia Zbroja',true],[3,'Dwuręczny Miecz','Lekka Zbroja',false],[2,'Dwuręczny Miecz','Ciężka Zbroja',false],[3,'Długi Miecz','Ciężka Zbroja',false]]){
    const{a}=await arena({bron},['Łamacz Zbroi',ranga]);const cel=await K.postac({nazwa:'Cel',archetyp:'wojownik',sciezka:'Bojownik',rasowy:'Wytrzymały',archetypowy:'Walka Wręcz',poziom:1,zbroja:'Ubranie'});await K.ekwipunek(cel,zbroja);
    // 31: bez Ułatwienia zostaje 31, z Ułatwieniem odwrócone na 13.
    const r=await cios(a,cel,a.mainWeapon,{los:.30});assert.equal(r.at.effectiveRoll,ulatwienie?13:31,[ranga,bron,zbroja].join());}
  for(const[pancerz,ma]of[[2,false],[3,true],[4,true]]){const{a,w}=await arena({bron:'Dwuręczny Miecz'},['Łamacz Zbroi',3]);await w.update({'system.npc.armor':pancerz});const r=await cios(a,w,a.mainWeapon,{los:.30});assert.equal(r.at.effectiveRoll,ma?13:31,'Pancerz przeciwnika '+pancerz);}
});
test('Mistrz Broni: +10 trafienia tylko wybranymi rodzajami, po jednym na rangę',async()=>{
  const{a,w}=await arena({bron:'Długi Miecz',druga:'Sztylet'}),prog=async b=>(await cios(a,w,b)).at.targetNumber,[m,s]=['Długi Miecz','Sztylet'].map(n=>a.items.find(i=>i.name===n));
  const m0=await prog(m),s0=await prog(s);rodzaje=['longSword','dagger'];
  assert.ok((await K.kupTalent(a,'Mistrz Broni',1)).ok);assert.equal(await prog(m),m0+10);assert.equal(await prog(s),s0);
  assert.ok((await K.kupTalent(a,'Mistrz Broni',2)).ok);assert.equal(await prog(m),m0+10);assert.equal(await prog(s),s0+10);
  assert.deepEqual(a.items.find(i=>i.name==='Mistrz Broni').flags[NS].weaponKinds,['longSword','dagger']);assert.equal(TP.resolvedByGM('Mistrz Broni'),false);
});
test('Mistrz Broni: ten sam rodzaj dwa razy ani nieznany rodzaj nie przechodzi, a gracz nie zmienia wyboru',async()=>{
  const{chooseWeaponKind,masterView}=await import(M+'mistrz-broni.mjs');const{a}=await arena();rodzaje=['longSword'];await K.kupTalent(a,'Mistrz Broni',1);
  assert.deepEqual(masterView(a).names,['Długi Miecz']);assert.equal(masterView(a).missing,0);
  await assert.rejects(()=>chooseWeaponKind(a,'dagger'),/rangi/);
  rodzaje=['longSword'];const w=await K.kupTalent(a,'Mistrz Broni',2).catch(e=>({ok:false,e}));assert.equal(w.ok,false,'powtórzony rodzaj');
  rodzaje=['nieznana'];assert.equal((await K.kupTalent(a,'Mistrz Broni',2).catch(e=>({ok:false,e}))).ok,false);
  assert.equal(a.items.find(i=>i.name==='Mistrz Broni').system.rank,1);
});
test('Mistrz Broni: każda broń jest osobnym rodzajem, także każdy łuk',async()=>{
  const{modified}=await import(M+'effects-engine.mjs'),{a}=await arena({bron:'Krótki Łuk'});rodzaje=['shortBow'];await K.kupTalent(a,'Mistrz Broni',1);
  for(const[weaponKind,ile]of[['shortBow',10],['longBow',0],['lightCrossbow',0],['longSword',0]])assert.equal(modified(a,0,'hit',{kind:'attack',weaponKind}),ile,weaponKind);
});
test('Mistrz Broni z kreatora czeka na wybór na karcie',async()=>{
  const{chooseWeaponKind,masterView}=await import(M+'mistrz-broni.mjs');const{a,w}=await arena({archetypowy:'Mistrz Broni'}),p0=(await cios(a,w,a.mainWeapon)).at.targetNumber;
  assert.equal(masterView(a).missing,1);await chooseWeaponKind(a,'longSword');assert.equal(masterView(a).missing,0);assert.equal((await cios(a,w,a.mainWeapon)).at.targetNumber,p0+10);
});
test('Szybki Refleks: w rundzie jeden Unik i jedno Parowanie, nigdy dwa takie same',()=>{
  const s0={currentSegments:20,reservedSZ:0,reactionLeft:1,reactionMax:1,quickReflex:true},u=TR.applyTrackerReaction(s0,2,'dodge');assert.ok(u.ok);
  assert.equal(TR.reflexReaction(u.state),'parry');assert.equal(TR.applyTrackerReaction(u.state,2,'dodge').ok,false);
  const p=TR.applyTrackerReaction(u.state,3,'parry');assert.ok(p.ok);assert.equal(p.state.reservedSZ,5);assert.equal(p.state.reactionLeft,0);
  for(const k of['dodge','parry',''])assert.equal(TR.applyTrackerReaction(p.state,1,k).ok,false);
  const odwrotnie=TR.applyTrackerReaction(s0,2,'parry').state;assert.equal(TR.reflexReaction(odwrotnie),'dodge');
  assert.equal(TR.reflexReaction(TR.applyTrackerReaction(s0,4).state),'','inna reakcja zużywa jedyną reakcję');
  assert.equal(TR.reflexReaction({...u.state,quickReflex:false}),'');const n=TR.startTrackerRound(p.state,9);assert.equal(n.reactionLeft,1);assert.equal(TR.reflexReaction(n),'');
});
test('Szybki Refleks w walce: po Uniku okno obrony daje już tylko Parowanie, a nowa runda odnawia obie reakcje',async()=>{
  for(const ma of[true,false]){const{a,w}=await arena({},...(ma?[['Szybki Refleks',1]]:[])),id=()=>CR.availableReactions(a).map(r=>r.id);
    F.ustawLos(()=>.99);assert.deepEqual(id(),['dodge','parry']);okna({kind:'dodge',segments:1});await w.update({'system.combat.currentSegments':40});await w.rollAttack(a,w.mainWeapon,{promptModifier:false});
    assert.deepEqual(id(),ma?['parry']:[]);
    if(ma){okna({kind:'parry'});await w.update({'system.combat.currentSegments':40});await w.rollAttack(a,w.mainWeapon,{promptModifier:false});assert.deepEqual(id(),[]);assert.equal(ataki().at(-1).declaredDefense.kind,'parry');}
    await a.trackerStartRound({sync:false});assert.deepEqual(id(),['dodge','parry']);}
});
test('trzy zautomatyzowane talenty nie mają już dopisku „rozstrzyga MG”',()=>{for(const n of['Szybki Refleks','Mistrz Broni','Łamacz Zbroi'])assert.equal(TP.resolvedByGM(n),false,n);assert.equal(TP.resolvedByGM('Plotkowanie'),true);});
