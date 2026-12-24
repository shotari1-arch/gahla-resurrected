import{test}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';import*as W from'../silnik/walka.mjs';
const M='../../gahla-resurrected/module/',K=F.postacie,NS='gahla-resurrected';
const[PR,ER,DL,PG,CR,SS,PC,CT]=await Promise.all(['automation-rules','automation-runtime','development-ledger','progression118','creator','starting-stats','player-creation','content'].map(n=>import(M+n+'.mjs')));
const wojownik=(o={})=>K.postac({archetyp:'wojownik',sciezka:'Bojownik',rasowy:'Mocna Skóra',archetypowy:'Walka Wręcz',nacisk:['sf','zr','per'],poziom:1,...o});
const def=n=>CT.ALL_TALENTS.find(t=>t.name===n);
const jakoGracz=async f=>{const stary=game.user,g=new Proxy(stary,{get:(t,k)=>k==='isGM'?false:Reflect.get(t,k,t)});game.user=g;try{return await f();}finally{game.user=stary;}};
const ustaw=(k,v)=>game.settings.set(NS,k,v);
const szkic=(o={})=>({name:'Test',species:'human',sex:'M',archetype:'wojownik',lifePath:'Bojownik',racialTalent:'Mocna Skóra',archetypeTalent:'Mocny Cios',generalTalent1:'',generalTalent2:'',weapon1:'Długi Miecz',weapon2:'Sztylet',armor:'Lekka Zbroja',statMode:'random',rolls:{zyw:2,sf:5,zr:5,per:5,er:5,um:5,og:5,wia:5},...o});

test('EXP nie podnosi poziomu, a poziom nie daje ani nie zabiera EXP',async()=>{
  F.wyczyscSwiat();const a=await wojownik();await a.update({'system.xp':0});
  await DL.awardSessionXP(a,'Sesja 1',1000);assert.equal(a.system.level,1);assert.equal(a.system.xp,1000);
  await PG.changeLevel(a,1);assert.equal(a.system.level,2);assert.equal(a.system.xp,1000);assert.equal(a.system.appliedLevel,2);
  assert.equal(DL.ledgerState(a).entries.at(-1).kind,'level');assert.equal(DL.ledgerView(a).rows[0].amount,'—');
});
test('poziom przyznaje tylko MG, także przy bezpośredniej zmianie pola',async()=>{
  F.wyczyscSwiat();const a=await wojownik();DL.registerDevelopmentHooks();
  await jakoGracz(async()=>{assert.equal(PG.levelView(a).canRaise,false);await assert.rejects(()=>PG.changeLevel(a,1),/tylko dla MG/);await a.update({'system.level':5});});
  assert.equal(a.system.level,1);await PG.changeLevel(a,1);assert.equal(a.system.level,2);
});
test('rozwój drużyny: EXP i awans za kamień milowy działają osobno i omijają przeciwników',async()=>{
  F.wyczyscSwiat();const a=await wojownik(),b=await wojownik({poziom:11}),[w]=await K.przeciwnicy({archetyp:'bestia_brutal',poziom:3});for(const x of[a,b])await x.update({'system.xp':0});
  assert.deepEqual(await DL.advanceParty([a,b,w],{label:'Sesja',xp:100}),{xp:2,level:0,max:[]});assert.deepEqual([a.system.level,a.system.xp],[1,100]);
  const r=await DL.advanceParty([a,b],{label:'Kamień milowy',level:true});assert.equal(r.level,1);assert.deepEqual(r.max,[b.name]);assert.deepEqual([a.system.level,a.system.xp,b.system.level],[2,100,11]);
  await assert.rejects(()=>DL.advanceParty([a],{label:'',xp:100}),/Podaj nazwę/);await assert.rejects(()=>DL.advanceParty([a],{label:'x'}),/Podaj EXP albo/);await assert.rejects(()=>DL.advanceParty([w],{label:'x',xp:5}),/postacie graczy/);
});
test('EXP można zbierać przez kilka sesji na drogi talent albo wydać od razu',async()=>{
  F.wyczyscSwiat();const a=await K.postac({archetyp:'polmag',rasowy:'Mocna Skóra',poziom:5}),n='Umiejętności Magiczne';for(const r of[1,2])assert.ok((await K.kupTalent(a,n,r)).ok);
  await a.update({'system.xp':0});for(const s of[1,2]){await DL.awardSessionXP(a,'Sesja '+s,100);await assert.rejects(()=>ER.purchaseTalent(a,n,3),/Za mało EXP: potrzeba 300, masz /);}
  await DL.awardSessionXP(a,'Sesja 3',100);await ER.purchaseTalent(a,n,3);assert.equal(a.system.xp,0);
  await DL.awardSessionXP(a,'Sesja 4',100);await ER.buyGrowth(a,PR.growthOffer(a).choices.slice(0,3).map(c=>c.key));assert.equal(a.system.xp,50);
});
test('każdą cechę da się rozwinąć na każdej Ścieżce Życia, bez warunku użycia',async()=>{
  for(const p of CT.LIFE_PATHS)for(const k of PR.GROWTH_STATS)assert.ok(Number(p.growth[k])>0,`${p.lifePath}: ${k}`);
  F.wyczyscSwiat();const a=await wojownik();await a.update({'system.xp':100});assert.deepEqual(PR.growthOffer(a).choices.map(c=>c.key),PR.GROWTH_STATS);
  const k=await K.postac({archetyp:'kaplan',sciezka:'Kultysta',rasowy:'Mocna Skóra',bostwo:'Gida',poziom:1});await k.update({'system.base.growth.zr':0});assert.deepEqual(DL.missingGrowthPatch(k),{'system.base.growth.zr':1});
});
test('nowa umiejętność wymaga archetypu albo nauczyciela, a „lub” dopuszcza drugą drogę',async()=>{
  F.wyczyscSwiat();const a=await wojownik();await a.update({'system.xp':1000});const b=(n,o={})=>PR.talentErrors(a,def(n),1,{purchase:true,...o}).join('; ');
  assert.match(b('Umiejętności Magiczne'),/Niewłaściwa rasa, archetyp/);
  assert.match(b('Czytanie/Pisanie'),/Wymaga: Nauczyciel/);assert.equal(b('Czytanie/Pisanie',{teacher:true}),'');assert.match(b('Czytanie/Pisanie',{requirementMet:true}),/Wymaga: Nauczyciel/);
  assert.match(b('Rzemieślnik (wybrany fach)'),/Nauczyciel \/ historia/);assert.equal(b('Rzemieślnik (wybrany fach)',{requirementMet:true}),'');
  assert.deepEqual(PR.teacherRequirement(def('Runotwórstwo'),{system:{lifePath:'Znawca Run'}}),{text:'Znawca Run lub nauczyciel',other:'',met:true});assert.equal(PR.teacherRequirement(def('Runotwórstwo'),a).met,false);
  assert.equal(PR.teacherRequirement(def('Mocny Cios')),null);
  await assert.rejects(()=>ER.purchaseTalent(a,'Czytanie/Pisanie',1),/Wymaga/);await ER.purchaseTalent(a,'Czytanie/Pisanie',1,true);assert.ok(a.items.some(i=>i.name==='Czytanie/Pisanie'));
  assert.equal(PR.talentErrors(a,def('Czytanie/Pisanie'),1).join(),'','audyt nie czepia się talentu startowego');
});
test('zasady rozwoju dotyczą tylko postaci graczy',async()=>{
  F.wyczyscSwiat();const[w]=await K.przeciwnicy({archetyp:'bestia_brutal',poziom:3});
  await assert.rejects(()=>ER.buyGrowth(w,['sf','zr','per']),/tylko postaci graczy/);await assert.rejects(()=>ER.purchaseTalent(w,'Mocny Cios',1),/tylko postaci graczy/);await assert.rejects(()=>DL.awardSessionXP(w,'x',100),/tylko postaci graczy/);await assert.rejects(()=>PG.changeLevel(w,1),/Niepoprawna/);
  assert.match(PR.talentErrors(w,def('Mocny Cios'),1,{purchase:true}).join(),/tylko postaci graczy/);
});
test('cechy startowe: gracz ma sposób wybrany przez MG, MG ma każdy',async()=>{
  try{const g={isGM:false},mg={isGM:true};assert.deepEqual(SS.allowedStatMethods(g),['random']);assert.equal(SS.allowedStatMethods(mg).length,4);
    for(const m of['assign','pointbuy','manual']){await ustaw('startStatMethod',m);assert.deepEqual(SS.allowedStatMethods(g),[m]);assert.equal(SS.allowedStatMethods(mg)[0],m);}
    await ustaw('startStatMethod','choice');assert.equal(SS.allowedStatMethods(g).length,4);
  }finally{await ustaw('startStatMethod','random');}
});
test('rzuty do przydzielenia: liczba rzutów od MG, każdy wynik najwyżej raz',async()=>{
  try{await ustaw('startStatRolls',10);const s=await SS.freshStats('assign');assert.equal(s.pool.length,10);assert.ok(s.pool.every(v=>v>=1&&v<=10));
    let assign={};SS.STAT_KEYS.forEach((k,i)=>{assign=SS.moveAssign(assign,k,i);});const d=szkic({statMode:'assign',pool:s.pool,assign,rolls:SS.assignedRolls(s.rolls,s.pool,assign)});
    assert.equal(CR.buildCreation(d).error,undefined);assert.equal(CR.buildCreation(d).actorData.system.base.rolls.wia,s.pool[6]);
    const z=SS.moveAssign(assign,'sf',6);assert.equal(z.sf,6);assert.equal(z.wia,0);assert.equal(SS.moveAssign({},'sf','').sf,undefined);
    assert.match(CR.buildCreation({...d,assign:{...assign,wia:0}}).error,/tylko do jednej/);assert.match(CR.buildCreation({...d,assign:{sf:0}}).error,/do każdej cechy/);assert.match(CR.buildCreation({...d,rolls:{...d.rolls,sf:d.rolls.sf+1}}).error,/nie zgadzają/);
    assert.match(SS.statDraftError(d,{rolls:7}),/MG ustalił 7/);
  }finally{await ustaw('startStatRolls',7);}
});
test('postać gracza wysłana do MG: sprawdzany sposób, zakres kości i punkty równe zero',async()=>{
  F.wyczyscSwiat();const gracz=[...game.users].find(u=>!u.isGM&&u.active)??await(async()=>{const u={id:'graczTestowy0001',name:'Gracz',isGM:false,active:true,update:async()=>{}};return u;})(),stary=game.users;
  const get=game.users.get.bind(game.users);game.users.get=id=>id===gracz.id?gracz:get(id);
  const wyslij=(d,craftChoice=null)=>PC.createCharacterForPlayer({userId:gracz.id,draft:{drawnTalents:['Uczony','Wnikliwość'],...d},craftChoice});
  try{const a=await wyslij(szkic());for(const n of['Uczony','Wnikliwość'])assert.ok(a.items.some(i=>i.name===n),n);
    const fach=szkic({drawnTalents:['Rzemieślnik (wybrany fach)','Uczony']});await assert.rejects(()=>wyslij(fach),/wybranego fachu/);const rzem=await wyslij(fach,'Kowal');assert.equal(rzem.items.find(i=>/^Rzemieślnik/.test(i.name)).flags[NS].craftChoice,'Kowal');
    for(const zle of[['Uczony'],['Uczony','Uczony'],['Uczony','Mocny Cios'],[]])await assert.rejects(()=>wyslij(szkic({drawnTalents:zle})),/losowania talentów/);await assert.rejects(()=>wyslij(szkic({rolls:{...szkic().rolls,sf:11}})),/poza zakresem/);
    const punkty=szkic({statMode:'pointbuy',rolls:{zyw:2,sf:10,zr:10,per:10,er:10,um:0,og:0,wia:0}});await assert.rejects(()=>wyslij(punkty),/MG wybrał inny sposób/);
    await assert.rejects(()=>wyslij(szkic({manualRolls:true})),/MG wybrał inny sposób/);
    await ustaw('startStatMethod','pointbuy');assert.ok(await wyslij(punkty));
  }finally{await ustaw('startStatMethod','random');game.users.get=get;}
});
test('limit rozwinięć jednej cechy: Tier 1 daje 1, Tier 2 daje 4, a dalej najwyżej 5',async()=>{
  F.wyczyscSwiat();for(const[poziom,limit]of[[1,1],[2,4],[5,5],[8,5],[11,5]]){const a=await wojownik({poziom});assert.equal(PR.growthOffer(a).limit,limit);
    await a.update({'system.xp':100,'system.base.statUpgradeCounts.sf':limit-1});assert.ok(PR.growthOffer(a).choices.some(c=>c.key==='sf'));await a.update({'system.base.statUpgradeCounts.sf':limit});assert.ok(!PR.growthOffer(a).choices.some(c=>c.key==='sf'));assert.ok(!PR.auditBuild(a).some(x=>/limit rozwinięć/.test(x.message)));
    await a.update({'system.base.statUpgradeCounts.sf':limit+1});assert.ok(PR.auditBuild(a).some(x=>/limit rozwinięć/.test(x.message)));}
});
test('efekt czaru: zwykle po nieudanym teście celu, a wyjątek MG działa tylko dla wskazanego stanu',async()=>{
  for(const[regula,rzut,wchodzi]of[[null,.01,false],[null,.99,true],['stunned',.01,true],['burning',.01,false]]){
    F.wyczyscSwiat();F.ustawLos(()=>.4);F.ustawDialog((typ,c)=>(c.window?.title??'').startsWith('Reakcja przed')?{kind:'none'}:typ==='confirm'?false:{choice:''});
    const a=await K.postac({archetyp:'polmag',sciezka:'Dimidiagus',rasowy:'Mocna Skóra',poziom:11,nacisk:['um','er','per']});await K.kupTalent(a,'Umiejętności Magiczne',4);await a.update({'system.combat.aura.value':a.system.derived.auraMax});
    const[w]=await K.przeciwnicy({archetyp:'bestia_brutal',poziom:5}),s=await K.czar(a,'Grom',{dmg:2,range:1,state:'stunned',duration:1});if(regula)await s.update({[`flags.${NS}.effectRules.${regula}`]:'auto'});
    const c=await F.utworzWalke([a,w]);await c.startCombat();await a.update({'system.combat.currentSegments':60});await s.roll({target:w,promptModifier:false});if(a.system.combat.longReady)await a.resolveLongAction();
    const k=[...game.messages].reverse().find(x=>W.przyciski(x).some(b=>b.action==='gahla-spell-condition'));assert.ok(k,'brak karty czaru');F.ustawLos(()=>rzut);await F.kliknij(k,W.przyciski(k).find(b=>b.action==='gahla-spell-condition'));
    assert.match(k.content,regula==='stunned'?/bez testu/:/test odporności/);const ma=(w.system.conditions??[]).includes('stunned')||[...w.effects].some(e=>e.statuses?.has?.('gahla-stunned')||[...(e.statuses??[])].includes('gahla-stunned'));assert.equal(ma,wchodzi,regula+' '+rzut);
  }
});
