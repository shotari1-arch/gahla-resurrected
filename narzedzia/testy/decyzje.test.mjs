import{test}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';import*as W from'../silnik/walka.mjs';
const M='../../gahla-resurrected/module/',K=F.postacie,NS='gahla-resurrected';
const[TR,AR,DB,RH,TW,BA,AA,KW,TP,SQ,DD]=await Promise.all(['tracker-rules','armor-rules','dwie-bronie','rany-hp','talenty-walki','barrier123','ability-automation','karta-walki','talent-presentation','spell-quality','weapon-access120'].map(n=>import(M+n+'.mjs')));
const okna=(o={})=>F.ustawDialog((typ,c)=>{const t=c.window?.title??'';for(const[k,v]of Object.entries(o))if(t.includes(k))return v;return t.startsWith('Reakcja przed')?{kind:'none'}:/^Rozdziel /.test(t)?{damageDice:0,penetration:0,prone:false}:typ==='confirm'?true:typ==='input'?{modifier:'0',points:0,choice:'',shots:'1'}:'long';});
const ataki=()=>[...game.messages].filter(m=>m.flags?.[NS]?.attack).map(m=>({m,...m.flags[NS].attack}));
const wez=(a,n)=>a.items.find(i=>i.name===n),tresc=()=>[...game.messages].map(m=>m.content).join('\n');
const kliknij=async(m,akcja)=>{const b=W.przyciski(m).find(x=>x.action===akcja);assert.ok(b,'brak przycisku '+akcja);await F.kliknij(m,b);};
const daj=async(a,...t)=>{for(const[n,r]of t){const w=await K.kupTalent(a,n,r);assert.ok(w.ok,n+': '+w.bledy?.join('; '));}};
/** Talent spoza listy archetypu testowej postaci: wpisany wprost, żeby sprawdzić samą regułę. */
const wpisz=(a,name,level)=>a.createEmbeddedDocuments('Item',[{name,type:'talent',system:{learned:true,level,rank:level,effectTier:level}}]);
/** Ustawia SF przez bazę: cechy bohatera są zawsze liczone od nowa. */
const silaNa=async(a,sf)=>{const klucz='system.base.rolls.sf',teraz=Number(foundry.utils.getProperty(a,klucz)||0);await a.update({[klucz]:teraz+sf-Number(a.system.stats.sf)});assert.equal(a.system.stats.sf,sf);};
const dalej=async(a,c,gotowe)=>{for(let i=0;i<6&&!gotowe();i++){await c.nextRound();if(a.system.combat.longReady)await a.resolveLongAction();}};
const noszona=(i,na)=>i.update({'system.equipped':na},{gahlaEquip:true});
async function arena(o={},...talenty){
  F.wyczyscSwiat();F.ustawLos(()=>.2);okna();
  const a=await K.postac({archetyp:'wojownik',sciezka:'Bojownik',rasowy:'Mocna Skóra',archetypowy:'Walka Wręcz',nacisk:['sf','zr','per'],poziom:11,...o});await daj(a,...talenty);
  const w=await K.przeciwnicy({archetyp:'bestia_brutal',poziom:11,ile:1,...(o.wrog??{})});const c=await F.utworzWalke([a,...w]);await c.startCombat();
  await a.update({'system.combat.currentSegments':40});return{a,w:w[0],c};
}
async function cios(a,cel,bron,{los=.11,opcje={}}={}){
  F.ustawLos(()=>los);await a.update({'system.combat.currentSegments':40,'system.combat.reservedSZ':0});const n=ataki().length;
  const wynik=await a.rollAttack(cel,bron,{promptModifier:false,...opcje});if(ataki().length===n)return{wynik};
  const at=ataki().at(-1),koszt=40-a.system.combat.currentSegments;
  if(at.success)await kliknij(at.m,at.bonusPoints?'gahla-auto-bonus':'gahla-auto-damage');
  const karta=[...game.messages].at(-1);return{at,karta,koszt,kosci:Number(karta.content.match(/Pula ataku<\/small><b>(\d+)k10/)?.[1])};
}

test('Broń ciężka: SF 50 bez kary, 40–49 −10, poniżej 40 −25',async()=>{
  const{a}=await arena({bron:'Młot Bojowy'}),b=wez(a,'Młot Bojowy');assert.ok(b.system.traits.includes('Ciężka'));
  const obrona=async(sf,na)=>{await silaNa(a,sf);await noszona(b,na);return a.system.derived.defense;};
  for(const[sf,kara]of[[55,0],[50,0],[45,10],[35,25]])assert.equal(await obrona(sf,false)-await obrona(sf,true),kara,'SF '+sf);
});
test('Metal zbroi: +10 zostaje także przy karze za małą SF',async()=>{
  const{a}=await arena();await K.ekwipunek(a,'Ciężka Zbroja');const z=wez(a,'Ciężka Zbroja');
  for(const sf of[55,45,35]){await silaNa(a,sf);await z.update({'system.metal':''});const bez=a.system.derived.defense;await z.update({'system.metal':'Zbalansowany'});assert.equal(a.system.derived.defense,bez+10,'SF '+sf);}
});
test('Metale: kowal run +1 Pancerza, a metal antymagiczny zadaje obrażenia fizyczne',async()=>{
  assert.equal(AR.armorMaterialBonus({system:{metal:'Metal krasnoludzkiego kowala run'}}),1);assert.equal(AR.armorMaterialBonus({system:{metal:'Krasnoludzki'}}),1);
  for(const[metal,typ]of[['Metal Antymagiczny',false],['Metal Umagiczniony',true]]){const{a,w}=await arena(),b=a.mainWeapon;await b.update({'system.metal':metal});await w.update({'system.npc.armor':4});
    const r=await cios(a,w,b);assert.equal(Number(r.karta.content.match(/Pancerz<\/small><b>−(\d+)k10/)[1]),typ?2:4,metal);}
});
test('Rany na HP: jedna Rana to ŻYW punktów, leczenie i Bariera liczą tak samo',async()=>{
  const{w}=await arena(),z=w.system.stats.zyw;assert.ok(w.usesHP);const max=w.system.combat.hp.max;assert.equal(RH.woundHP(w),z);
  await w.update({'system.combat.hp.value':1});await w.update(RH.healPatch(w,2).patch);assert.equal(w.system.combat.hp.value,Math.min(max,1+2*z));
  assert.deepEqual(RH.absorbBarrierHP(z+1,3,z),{damage:0,barrier:1,absorbed:2});assert.deepEqual(RH.absorbBarrierHP(5*z,2,z),{damage:3*z,barrier:0,absorbed:2});
  await w.update({'system.combat.hp.value':max,'system.combat.barrier.value':1});await w.applyDamage(z+3);assert.equal(w.system.combat.hp.value,max-3);assert.equal(w.system.combat.barrier.value,0);
});
test('Przerażenie od czaru zapisuje rzucającego jako źródło, a zdjęcie stanu je czyści',async()=>{
  const{a,w}=await arena();F.ustawLos(()=>.97);
  const m=await ChatMessage.create({content:'<button data-action="gahla-spell-condition" data-target="'+w.uuid+'" data-condition="frightened">x</button>',flags:{[NS]:{spellCast:{success:true,mode:'spell',state:{state:'frightened',duration:2},system:{},target:w.uuid,attacker:a.uuid}}}});
  await kliknij(m,'gahla-spell-condition');assert.equal(w.flags[NS].conditionSources?.frightened,a.uuid);assert.ok(w.hasCondition('frightened'));
  await w.toggleCondition('frightened',false);assert.ok(!w.flags[NS].conditionSources?.frightened);
});
test('Strefy Kapłana: zwykła akcja albo Akcja Długa, strefa staje po opłaceniu',async()=>{
  for(const nazwa of['Sanktuarium Eruela','Ostoja Wędrowca'])for(const segmenty of[40,6]){
    const{a,w,c}=await arena();canvas.scene={id:'scena',grid:{size:100,distance:2},tokens:[a,w].map((actor,i)=>({actor,x:100*i,y:0,width:1,height:1}))};await wpisz(a,nazwa,2);await a.update({'system.combat.currentSegments':segmenty});okna({sojusznicy:{ally0:true,ally1:true}});
    await game.gahla.executeTool('talent',a.uuid,wez(a,nazwa).id);const strefy=()=>(a.flags[NS].zones119??[]).filter(z=>z.combat===c.id);
    if(segmenty===6){assert.equal(strefy().length,0);assert.equal(a.flags[NS].pendingZone.name,nazwa);assert.equal(a.system.combat.longDebt,4);
      await dalej(a,c,()=>strefy().length);}
    assert.equal(strefy().length,1,nazwa+' '+segmenty);assert.equal(strefy()[0].name,nazwa);assert.ok(!a.flags[NS].pendingZone);
    if(nazwa.startsWith('Ostoja'))assert.deepEqual(strefy()[0].modifiers,[{target:'defense',op:'add',value:5}]);
  }
});
test('Dwie bronie bez talentu: −20 trafienia, połowa kości i połowa kosztu drugiej',async()=>{
  const{a,w}=await arena({bron:'Sztylet',druga:'Lewak'}),s=wez(a,'Sztylet'),l=wez(a,'Lewak');await noszona(l,true);await w.update({'system.npc.armor':0});
  const r1=await cios(a,w,s,{opcje:{modifier:40}}),r2=await cios(a,w,s,{opcje:{modifier:40,offhand:l.id}});
  assert.equal(r2.at.targetNumber,r1.at.targetNumber-20);assert.equal(r2.kosci,r1.kosci+1);assert.equal(r2.koszt,r1.koszt+2);
  assert.deepEqual(DB.dualProfile(a,s,l),{ok:true,id:l.id,name:'Lewak',dice:1,cost:2,hit:-20});
});
test('Dwie bronie: Oburęczny i Chwyt Tytana na kolejnych rangach, bez sumowania premii',async()=>{
  const{a}=await arena({bron:'Sztylet',druga:'Sztylet'});const s=a.items.filter(i=>i.name==='Sztylet');if(s.length<2)await a.createEmbeddedDocuments('Item',[{...s[0].toObject(),_id:undefined}]);
  const[x,y]=a.items.filter(i=>i.name==='Sztylet');await noszona(y,true);await silaNa(a,60);
  const licz=()=>{const{hit,cost,dice}=DB.dualProfile(a,x,y);return[hit,cost,dice];};
  await wpisz(a,'Oburęczny',1);const o=wez(a,'Oburęczny');const ranga=async(i,n)=>i.update({'system.level':n,'system.rank':n,'system.effectTier':n});
  for(const[n,ma]of[[1,[0,2,2]],[2,[0,1,2]],[3,[10,1,2]],[4,[20,1,2]]]){await ranga(o,n);assert.deepEqual(licz(),ma,'Oburęczny '+n);}
  await wpisz(a,'Chwyt Tytana',4);assert.deepEqual(licz(),[20,1,3]);await ranga(o,1);assert.deepEqual(licz(),[20,1,3]);
  await silaNa(a,45);assert.deepEqual(licz(),[10,1,2],'SF 45 pozwala tylko na T2');
});
test('Dwie bronie: niedozwolone pary mają podany powód',async()=>{
  const{a}=await arena({bron:'Długi Miecz',druga:'Sztylet'}),d=wez(a,'Długi Miecz'),s=wez(a,'Sztylet');await noszona(s,true);await silaNa(a,60);
  assert.match(DB.dualError(a,d,s),/Chwytu Tytana T1/);await wpisz(a,'Chwyt Tytana',1);assert.equal(DB.dualError(a,d,s),'');assert.match(DB.dualError(a,d,d),/dwie różne/);
  await noszona(s,false);assert.match(DB.dualError(a,d,s),/wyposażone/);await noszona(s,true);
  await K.ekwipunek(a,'Lekka Tarcza');for(const i of a.items.filter(i=>i.system.isShield))await noszona(i,true);assert.match(DB.dualError(a,d,s),/Tarcza/);
});
test('Dwie bronie przechodzą przez Akcję Długą i przerzut Punktem Losu',async()=>{
  const{a,w,c}=await arena({bron:'Sztylet',druga:'Lewak'}),s=wez(a,'Sztylet'),l=wez(a,'Lewak');await noszona(l,true);
  await a.update({'system.combat.currentSegments':3,'system.fate.personal':2});F.ustawLos(()=>.11);
  const q=await a.rollAttack(w,s,{promptModifier:false,modifier:40,offhand:l.id});assert.ok(q.queued);assert.equal(a.flags[NS].pendingAttack.options.offhand,l.id);
  await dalej(a,c,()=>ataki().length);assert.equal(ataki().at(-1).dual?.id,l.id);
  await kliknij(ataki().at(-1).m,'gahla-fate-attack');assert.equal(ataki().length,2);assert.equal(ataki().at(-1).dual?.id,l.id);
});
test('Mistrz Bloku: +5 na rangę do Parowania, tylko z tarczą',async()=>{
  const{a,w}=await arena(),prog=async()=>{await a.update({'system.combat.currentSegments':40,'system.combat.reservedSZ':0,'system.combat.reactionLeft':1,'system.combat.reactionUsed':false});const r=await a.rollParry(w);return Number([...game.messages].at(-1).content.match(/Próg[^<]*<\/small><b>(\d+)/)?.[1]??r.target);};
  const p0=await prog();assert.ok(Number.isFinite(p0));await wpisz(a,'Mistrz Bloku',3);assert.equal(await prog(),p0);
  await K.ekwipunek(a,'Lekka Tarcza');const t=a.items.find(i=>i.system.isShield);await noszona(t,true);const pd=t.system.traits.some(x=>/parująca/i.test(x))?10:0;assert.equal(await prog(),p0+pd+15);
});
test('Wojak: Manewr tańszy o 1, a wcześniej opłacony w całości zostaje legalny',async()=>{
  const{a}=await arena(),b=a.mainWeapon,m=x=>AA.calculateActorAbility({mode:'maneuver',weaponId:b.id,w_dice:5,w_op:Number(b.system.delay),w_min_op:2,w_hands:1,accurate:1,...x},a);
  const bez=m({});await wpisz(a,'Wojak',1);const z=m({});assert.ok(bez.stars>0);assert.equal(z.stars,bez.stars-1);
  // Każda oddana kość opłaca jedną gwiazdkę.
  const y={strong:0,accurate:2,pen:1},pelny=m(y).stars+1;for(const[kosci,ok]of[[pelny-1,true],[pelny,true],[pelny+1,false],[pelny-2,false]])assert.equal(m({...y,pay_dmg:kosci}).balanced,ok,kosci+' z '+pelny);
});
test('Szybka Wymiana: zmiana broni jako Reakcja za 3, tylko z talentem',async()=>{
  const{a}=await arena({bron:'Długi Miecz',druga:'Sztylet'}),d=wez(a,'Długi Miecz'),s=wez(a,'Sztylet');await noszona(s,false);await noszona(d,true);await s.update({'system.accessibility':'quick'});
  await assert.rejects(DD.accessWeapon120(s,'swap'),/wymaga talentu/);await wpisz(a,'Szybka Wymiana',1);await DD.accessWeapon120(s,'swap');
  assert.ok(s.system.equipped&&!d.system.equipped);assert.equal(a.system.combat.reservedSZ,3);assert.equal(a.system.combat.currentSegments,40);assert.equal(a.system.combat.reactionLeft,0);
});
test('Błyskawiczne Otwarcie: jeden atak −3 (minimum 2) w pierwszej rundzie',async()=>{
  const{a,w,c}=await arena(),b=a.mainWeapon,k=(await cios(a,w,b)).koszt;await wpisz(a,'Błyskawiczne Otwarcie',2);const id=wez(a,'Błyskawiczne Otwarcie').id;
  await a.update({'system.combat.currentSegments':40});await game.gahla.executeTool('talent',a.uuid,id);assert.equal((await cios(a,w,b)).koszt,Math.max(2,k-3));assert.equal((await cios(a,w,b)).koszt,k);
  assert.equal(TW.openingDelay({flags:{[NS]:{automation:{quickOpening:{combatId:c.id}}}}},4),2);await c.nextRound();assert.equal(TW.quickOpening({flags:{[NS]:{automation:{quickOpening:{combatId:c.id}}}}}),false);
});
test('Magiczne Powidoki: kości tylko po czarze tego samego żywiołu, przerzut nie liczy siebie',async()=>{
  const{a}=await arena();await wpisz(a,'Magiczne Powidoki',3);const e=(z,id)=>TW.echoDice(a,z,id);
  assert.equal(e('fire','1'),0);await TW.rememberSpell(a,'fire','1');assert.equal(e('fire','1'),0);assert.equal(e('fire','2'),4);assert.equal(e('ice','2'),0);assert.equal(e('','2'),0);
  await TW.rememberSpell(a,'fire','2');assert.equal(e('fire','2'),4);await TW.rememberSpell(a,'ice','3');assert.equal(e('fire','4'),0);
});
test('Energia Krwi: koszt czaru −(1 + ranga), Rana przy rzuceniu',async()=>{
  const{a}=await arena({archetyp:'polmag',sciezka:'Mag Bojowy',archetypowy:'Umiejętności Magiczne',nacisk:['um','zyw','sz']}).catch(()=>arena());
  const stan={mode:'spell',spellClass:'Półmag',tier:1,dmg:3,pen:1,range:1,risks:{},extraAspects:{},targetCount:1};
  const bez=AA.calculateActorAbility(stan,a);assert.match(AA.calculateActorAbility({...stan,bloodEnergy:true},a).errors.join(),/Energia Krwi/);
  await wpisz(a,'Energia Krwi',1);const z=AA.calculateActorAbility({...stan,bloodEnergy:true},a);assert.equal(z.finalCost,Math.max(0,bez.finalCost-2));assert.equal(z.bloodEnergy,true);
  const r=a.system.combat.wounds.value;await TW.payBlood(a);assert.equal(a.system.combat.wounds.value,r+1);
});
test('Prawdziwe czary: Powidoki dodają kości drugiemu, Energia Krwi rani raz na rzucenie, a Otwarcie skraca koszt',async()=>{
  F.wyczyscSwiat();F.ustawLos(()=>.02);okna();
  const a=await K.postac({archetyp:'polmag',sciezka:'Dimidiagus',rasowy:'Mocna Skóra',poziom:11,nacisk:['um','er','per']});await daj(a,['Umiejętności Magiczne',4]);await wpisz(a,'Magiczne Powidoki',2);await wpisz(a,'Energia Krwi',2);await wpisz(a,'Błyskawiczne Otwarcie',2);
  const[w]=await K.przeciwnicy({poziom:5}),ogien={dmg:3,range:1,element:1,elName:'fire'},s=await K.czar(a,'Iskra',ogien),k=await K.czar(a,'Krew',{...ogien,bloodEnergy:true}),c=await F.utworzWalke([a,w]);await c.startCombat();
  const rzuc=async i=>{await a.update({'system.combat.currentSegments':60,'system.combat.done':false});const n=game.messages.size;assert.ok((await i.roll({target:w,promptModifier:false}))?.success);return{koszt:60-a.system.combat.currentSegments,cast:[...game.messages].slice(n).findLast(m=>m.flags?.[NS]?.spellCast).flags[NS].spellCast,rany:a.system.combat.wounds.value};};
  const r1=await rzuc(s),r2=await rzuc(s),r3=await rzuc(k);assert.equal(r2.cast.system.damageBonusDice,r1.cast.system.damageBonusDice+3);assert.equal(r2.rany,0);assert.equal(r3.rany,1);assert.ok(r3.koszt<=r2.koszt);
  await game.gahla.executeTool('talent',a.uuid,wez(a,'Błyskawiczne Otwarcie').id);assert.equal((await rzuc(s)).koszt,Math.max(2,r1.koszt-3));assert.equal((await rzuc(s)).koszt,r1.koszt);
});
test('Żelazne Natarcie i Niosący Sprawiedliwość: Ułatwienie tylko w swoim przypadku',async()=>{
  const{a,w}=await arena();await wpisz(a,'Żelazne Natarcie',1);await a.update({'system.deity':'Gida'});await wpisz(a,'Niosący Sprawiedliwość',1);
  assert.equal(TW.resistanceAdvantage(a,{key:'prone'}),false);await a.setFlag(NS,'sequence',{index:1,length:3,complete:false});
  assert.equal(TW.resistanceAdvantage(a,{key:'prone'}),true);assert.equal(TW.resistanceAdvantage(a,{key:'burning',resist:'physical'}),false);
  assert.equal(TW.resistanceAdvantage(a,{key:'frightened',resist:'mental',attacker:w}),false);await w.setFlag(NS,'creatureOfDarkness',true);
  assert.equal(TW.resistanceAdvantage(a,{key:'frightened',resist:'mental',attacker:w}),true);assert.equal(TW.resistanceAdvantage(a,{key:'x',resist:'physical',attacker:w}),false);
});
test('Zwierzęcy Szał: Ułatwienie w obie strony, sam rusza ponad połową Ran, wyjście wymaga testu',async()=>{
  const{a,w}=await arena(),b=a.mainWeapon;await wpisz(a,'Zwierzęcy Szał',1);
  assert.equal((await cios(a,w,b,{los:.30})).at.effectiveRoll,31);const z=Number(a.system.stats.zyw);await a.applyDamage(0,{wounds:Math.floor(z/2)});assert.ok(!TW.raging(a));
  await a.applyDamage(0,{wounds:1});assert.ok(TW.raging(a));assert.equal((await cios(a,w,b,{los:.30})).at.effectiveRoll,13);
  F.ustawLos(()=>.95);await TW.toggleRage(a);assert.ok(TW.raging(a));F.ustawLos(()=>.02);await TW.toggleRage(a);assert.ok(!TW.raging(a));
});
test('Strateg T3: 5 segmentów, sojusznik ma +1 segment w następnej rundzie i tylko w niej',async()=>{
  F.wyczyscSwiat();F.ustawLos(()=>.2);const o={archetyp:'wojownik',sciezka:'Bojownik',rasowy:'Mocna Skóra',archetypowy:'Walka Wręcz',poziom:5};
  const a=await K.postac({nazwa:'A',...o}),b=await K.postac({nazwa:'B',...o}),c=await F.utworzWalke([a,b]);await c.startCombat();await wpisz(a,'Strateg',3);await a.update({'system.combat.currentSegments':20});okna({Strateg:{ally:b.uuid}});
  await game.gahla.executeTool('talent',a.uuid,wez(a,'Strateg').id);const r=c.round;if(r===1)await c.nextRound();
  assert.equal(b.system.combat.currentSegments,b.trackerBaseSZ+1);assert.equal(a.system.combat.currentSegments,a.trackerBaseSZ);await c.nextRound();assert.equal(b.system.combat.currentSegments,b.trackerBaseSZ);
});
test('Panel walki na karcie: te same dane co licznik, wszystkie rozliczenia i Cofnij',async()=>{
  const{a,c}=await arena();const p=()=>KW.combatPanel(a),reset=()=>a.update({'system.combat.currentSegments':40,'system.combat.reservedSZ':0,'system.combat.reactionLeft':1,'system.combat.reactionUsed':false,'system.combat.longDebt':0,'system.combat.longReady':false,'system.combat.done':false,'system.combat.passedThisRound':false,'system.combat.transferSegments':0});
  assert.equal(p().effective,40);assert.ok(p().active&&p().canPass);assert.equal(p().status,'Twoja kolej');assert.match(KW.combatPanelHTML(a),/data-walka="pass"/);
  await KW.combatPanelAction(a,'n','3');assert.equal(a.system.combat.currentSegments,37);assert.ok(p().canUndo);await KW.combatPanelAction(a,'undo');assert.equal(a.system.combat.currentSegments,40);assert.ok(!p().canUndo);
  const krok=c.advanceGahlaTurn;c.advanceGahlaTurn=async()=>{throw Error('brak MG');};await assert.rejects(KW.combatPanelAction(a,'n','3'),/brak MG/);c.advanceGahlaTurn=krok;assert.ok(p().canUndo,'koszt wydany mimo błędu da się cofnąć');await KW.combatPanelAction(a,'undo');assert.equal(p().effective,40);
  await KW.combatPanelAction(a,'r','2');assert.equal(p().effective,38);assert.equal(p().reactionLeft,0);await reset();assert.ok(!p().canUndo,'zmiana z zewnątrz unieważnia cofnięcie');
  await assert.rejects(KW.combatPanelAction(a,'n',''),/Koszt OP/);await KW.combatPanelAction(a,'pass');assert.ok(a.system.combat.passedThisRound);
  await reset();if(c.round===1){await KW.combatPanelAction(a,'l','45');assert.equal(a.system.combat.longDebt,5);assert.ok(p().long);await KW.combatPanelAction(a,'cancel');assert.ok(a.system.combat.done);}
});
test('Licznik inicjatywy otwiera tylko MG, a karta gracza nie ma jego przycisku',async()=>{
  const mg=game.user;assert.equal(KW.trackerForGM(),true);game.user=new Proxy(mg,{get:(t,k)=>k==='isGM'?false:Reflect.get(t,k,t)});
  try{assert.equal(KW.trackerForGM(),false);assert.equal(await game.gahla.openTracker(),null);}finally{game.user=mg;}
});
test('Talenty z tej listy nie mają już dopisku „Rozstrzyga MG”',()=>{
  for(const n of['Oburęczny','Mistrz Bloku','Wojak','Szybka Wymiana','Błyskawiczne Otwarcie','Magiczne Powidoki','Energia Krwi','Żelazne Natarcie','Niosący Sprawiedliwość','Zwierzęcy Szał','Strateg','Ostoja Wędrowca'])assert.equal(TP.resolvedByGM(n),false,n);
  assert.equal(TP.resolvedByGM('Plotkowanie'),true);assert.equal(TP.resolvedByGM('Magiczne Manewry'),false);
});
