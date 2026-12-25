import{test}from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';
import*as F from'../silnik/wezel.mjs';
const P=F.postacie,HBS=await readFile(new URL('../../gahla-resurrected/templates/actor/character-sheet.hbs',import.meta.url),'utf8');
const wojownik=async()=>{F.wyczyscSwiat();const a=await P.postac({nazwa:'Bram',sciezka:'Bojownik',rasowy:'Mocna Skóra',poziom:5,nacisk:['sf','zr','per'],bron:'Miecz Półtoraręczny',druga:'Sztylet'});await P.ekwipunek(a,'Krótki Łuk',{zaloz:false});await P.manewr(a,'Podcięcie',{knockdown:true,pay_dmg:1,pay_op:2});return a;};
const akcje=a=>a.sheet.constructor.DEFAULT_OPTIONS.actions,klik=(a,n,d)=>akcje(a)[n].call(a.sheet,{},{dataset:d});
test('przyciski na szynie zmieniają Rany i HP w dozwolonych granicach',async()=>{
  const a=await wojownik(),rany=()=>a.system.combat.wounds.value;
  await klik(a,'adjustResource',{resource:'wounds',delta:'-1'});assert.equal(rany(),0);
  await klik(a,'adjustResource',{resource:'wounds',delta:'1'});assert.equal(rany(),1);
  await klik(a,'adjustResource',{resource:'aura',delta:'5'});await klik(a,'adjustResource',{resource:'wounds',delta:'0'});assert.equal(rany(),1);
  const[z]=await P.przeciwnicy({kategoria:'zolnierz_standard',poziom:4,ile:1}),max=z.system.combat.hp.max;
  await klik(z,'adjustResource',{resource:'hp',delta:'1'});assert.equal(z.system.combat.hp.value,max);
  await klik(z,'adjustResource',{resource:'hp',delta:'-1'});assert.equal(z.system.combat.hp.value,max-1);
});
test('karta podaje broń w ręku, Odporności i aktywne stany',async()=>{
  const a=await wojownik();await a.toggleCondition('bleeding',true);const c=await a.sheet._prepareContext({}),d=a.system.derived;
  assert.deepEqual(c.equippedWeapons.map(w=>w.hit),c.equippedWeapons.map(w=>w.isRanged?d.hitRanged:d.hitMelee));assert.ok(c.equippedWeapons.length&&!c.equippedWeapons.some(w=>w.name==='Krótki Łuk'));
  assert.deepEqual(c.resistances.map(r=>r.value),[d.physicalResistance,d.mentalResistance,d.magicalResistance,d.spiritualResistance]);
  assert.deepEqual(c.activeConditions.map(s=>s.key),['bleeding']);
  const m=c.preparedManeuvers.find(m=>m.name==='Podcięcie');assert.equal(m.delaySigned,'+2');assert.match(m.hitSigned,/^(0|[+−]\d+)$/);
});
test('Odporność rzuca się z karty pod polską nazwą',async()=>{
  const a=await wojownik();F.ustawDialog(t=>t==='input'?{modifier:'0'}:undefined);const n=game.messages.size;
  try{await klik(a,'rollDerived',{stat:'mentalResistance'});}finally{F.ustawDialog(null);}
  assert.equal(game.messages.size,n+1);assert.match([...game.messages].at(-1).content,/Odporność Psychiczna/);
});
test('„Atak” przy broni otwiera okno ataku z tą bronią',async()=>{
  const a=await wojownik(),[w]=await P.przeciwnicy({kategoria:'zolnierz_standard',poziom:4,ile:1}),sztylet=a.items.find(i=>i.name==='Sztylet');await sztylet.update({'system.equipped':true},{gahlaEquip:true});
  game.user.targets.add({id:'cel',name:w.name,actor:w,document:{actor:w,name:w.name}});let okno='';F.ustawDialog((t,c)=>{okno=c.content;return null;});
  try{await klik(a,'attack',{itemId:sztylet.id});assert.match(okno,new RegExp(`value="${sztylet.id}" selected`));assert.equal(okno.split('<select name="maneuverId"')[0].split(' selected').length,2);}
  finally{F.ustawDialog(null);game.user.targets.clear();}
});
test('każde pole zapisu jest na karcie gracza raz, a każda akcja ma obsługę',()=>{
  for(const n of['system.combat.wounds.value','system.combat.hp.value','system.combat.aura.value','system.combat.barrier.value','system.combat.transferSegments','system.notes','system.wallet.gold'])assert.equal(HBS.split(`name="${n}"`).length-1,1,n);
  const znane=Object.keys(akcje([...game.actors][0]));for(const[,n]of HBS.matchAll(/data-action="([\w]+)"/g))assert.ok(znane.includes(n),n);
});
test('stan w czarze ma na karcie polską nazwę',async()=>{
  F.wyczyscSwiat();const a=await P.postac({nazwa:'Selka',archetyp:'polmag',sciezka:'Dimidiagus',rasowy:'Mocna Skóra',poziom:5,nacisk:['um','er','per']});await P.kupTalent(a,'Umiejętności Magiczne',3);await P.czar(a,'Ściana mrozu',{dmg:3,state:'stunned'});
  const[c]=(await a.sheet._prepareContext({})).spells,n=c.spellAspectTags.map(t=>t.label).find(l=>l.startsWith('Stan: '));assert.match(n,/^Stan: Oszołomienie \(\d+\)$/);
});
test('Barierę zmienia się przyciskami i wpisem, także u wroga na HP',async()=>{
  const a=await wojownik(),bariera=()=>a.system.combat.barrier.value,czas=()=>a.flags['gahla-resurrected']?.barrier123??null,{grantBarrier123}=await import('../../gahla-resurrected/module/barrier123.mjs');
  await klik(a,'adjustResource',{resource:'barrier',delta:'-1'});assert.equal(bariera(),0);
  await grantBarrier123(a,1,3);assert.equal(bariera(),1);assert.equal(czas().rounds,3);
  await klik(a,'adjustResource',{resource:'barrier',delta:'1'});assert.equal(bariera(),2);assert.equal(czas().rounds,3);
  await a.update({'system.combat.barrier.value':0});await klik(a,'adjustResource',{resource:'barrier',delta:'1'});assert.equal(bariera(),1);assert.equal(czas(),null,'czas dawnego czaru');
  await grantBarrier123(a,4,2);assert.equal(czas().rounds,2);await a.update({system:{combat:{barrier:{value:0}}}});await a.update({system:{combat:{barrier:{value:5}}}});assert.equal(bariera(),5);assert.equal(czas(),null);
  const[z]=await P.przeciwnicy({kategoria:'zolnierz_standard',poziom:4,ile:1});await klik(z,'adjustResource',{resource:'barrier',delta:'1'});assert.equal(z.system.combat.barrier.value,1);
});
test('każdy przycisk rzutu na karcie ma znak kości',()=>{
  const rzuty=[...HBS.matchAll(/<button[^>]*data-action="(rollStat|rollDerived|rollExperience|attack|useManeuver|itemRoll|castSpell)"[^>]*>.*?<\/button>/gs)].map(m=>[m[1],m.index,m[0]]).filter(([,i])=>i<HBS.indexOf('data-tab="equipment"'));
  assert.equal(new Set(rzuty.map(r=>r[0])).size,7);
  for(const[akcja,i,b]of rzuty)assert.ok((akcja==='rollStat'?HBS.slice(i-90,i)+b:b).includes('gahla-kosc'),akcja);
});
test('karta oznacza stan śmiertelny, gdy Rany dorównują Żywotności',async()=>{
  const a=await wojownik(),smiertelny=async()=>(await a.sheet._prepareContext({})).mortal,zyw=a.system.stats.zyw;
  await a.update({'system.combat.wounds.value':zyw-1});assert.equal(await smiertelny(),false);
  await a.update({'system.combat.wounds.value':zyw});assert.equal(await smiertelny(),true);
});
