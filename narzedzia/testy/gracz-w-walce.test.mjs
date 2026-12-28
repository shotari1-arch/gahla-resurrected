/** Walka oczami gracza: MG i gracz to osobne klienty z własną kopią świata i uprawnieniami. */
import{test,before,after}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';import*as B from'../silnik/bohaterowie.mjs';import{otworzStol,MG,GRACZ}from'../silnik/dwaj-klienci.mjs';
let stol,b,w;
before(async()=>{
  b=(await B.bohater('wojownik',3)).toObject();w=(await F.postacie.przeciwnicy({poziom:3}))[0].toObject();
  b.ownership={default:0,[GRACZ]:3};w.ownership={default:0};
  stol=await otworzStol();
  for(const kto of[MG,GRACZ])await stol.wykonaj(kto,({b,w},F)=>{
    for(const d of[b,w])F.przyjmijDokument('Actor',d,{haki:false});
    F.ustawDialog((typ,okno)=>/^Obrona/.test(okno.window.title)?{kind:'none'}:typ==='input'?{}:null);
  },{b,w});
});
after(()=>stol?.zamknij());
/** Nowe starcie bohatera z potworem, zaczęte przez MG. Bohater ma więcej segmentów, więc działa pierwszy. */
async function starcie(){
  await stol.wykonaj(MG,async ids=>{for(const c of[...game.combats])await c.delete();const c=await Combat.create({});await c.createEmbeddedDocuments('Combatant',ids.map(id=>({actorId:id,name:game.actors.get(id).name})));await c.startCombat();},[b._id,w._id]);
  await stol.spokoj();
}
/** To samo, co widzi licznik MG i zakładka walki: segmenty Aktora, pozycja uczestnika i czyja kolej. */
const licznik=async(kto=MG)=>stol.wykonaj(kto,id=>{const c=[...game.combats].find(x=>x.started),u=c.combatants.find(x=>x.actor.id===id);return{runda:c.round,segmenty:u.actor.system.combat.currentSegments,pozycja:u.initiative,kolej:c.combatant?.actor.id??null};},b._id);
const atak=kto=>stol.wykonaj(kto,async([a,c])=>{const x=game.actors.get(a),r=await x.rollAttack(game.actors.get(c),x.mainWeapon,{promptModifier:false});return r&&{koszt:r.delay};},[b._id,w._id]);
const bezBledow=async()=>{for(const kto of[MG,GRACZ]){const s=await stol.stan(kto);assert.deepEqual([...s.bledy,...s.niezlapane],[],kto);}};
/** Co gracz ogląda w zakładce walki. Rdzeń podaje to jako game.combat. */
const PODGLADY={
  'zakładka pokazuje to starcie':()=>{},
  'zakładka walki nie była jeszcze otwarta':()=>{game.combat=null;},
  'zakładka pokazuje inne, nierozpoczęte starcie':(_,F)=>{game.combat=F.przyjmijDokument('Combat',{_id:'InneStarcie00001'},{haki:false});}
};
async function wzorzecMG(){await starcie();const przed=await licznik(),{koszt}=await atak(MG);await stol.spokoj();return{przed,koszt,po:await licznik()};}

for(const [opis,ustaw] of Object.entries(PODGLADY))test('atak gracza przesuwa go na liczniku tak samo jak atak MG: '+opis,async()=>{
  const mg=await wzorzecMG();assert.ok(mg.koszt>0);assert.equal(mg.po.segmenty,mg.przed.segmenty-mg.koszt);
  await starcie();await stol.wykonaj(GRACZ,ustaw);
  assert.deepEqual(await licznik(),mg.przed);
  const {koszt}=await atak(GRACZ);await stol.spokoj();
  assert.equal(koszt,mg.koszt);
  for(const kto of[MG,GRACZ])assert.deepEqual(await licznik(kto),mg.po,'licznik u: '+kto);
  assert.equal(mg.po.pozycja,mg.po.segmenty);assert.equal(mg.po.kolej,w._id,'kolej przechodzi na potwora');
  await bezBledow();
});
test('obrona gracza nie odnawia mu segmentów, gdy zakładka walki nie była otwarta',async()=>{
  await starcie();await atak(GRACZ);await stol.spokoj();const przed=await licznik();
  await stol.wykonaj(GRACZ,()=>{game.combat=null;});
  await stol.wykonaj(MG,async([a,c])=>{const x=game.actors.get(c);await x.rollAttack(game.actors.get(a),x.mainWeapon,{promptModifier:false});},[b._id,w._id]);await stol.spokoj();
  const po=await licznik();assert.equal(po.runda,przed.runda);assert.equal(po.segmenty,przed.segmenty);
  await bezBledow();
});
test('gracz nadal nie zmieni starcia ani cudzej postaci',async()=>{
  await starcie();
  for(const f of[id=>game.combat.setFlag('gahla-resurrected','x',1),id=>game.actors.get(id).update({'system.combat.currentSegments':1}),id=>game.combat.combatants.find(c=>c.actor.id===id).update({initiative:0})])
    await assert.rejects(stol.wykonaj(GRACZ,f,w._id),/brak uprawnień/);
});
/** Pasek gracza w zakładce walki: treść, którą system wstawia nad listą uczestników. */
const pasek=(kto=GRACZ)=>stol.wykonaj(kto,async()=>{const{trackerTurnHTML}=await import('../../gahla-resurrected/module/karta-walki.mjs');return trackerTurnHTML([...game.combats].find(c=>c.started));});
const guzik=(html,co)=>html.match(new RegExp('<button[^>]*data-walka="'+co+'"[^>]*>'))?.[0]??'';
const klik=(co,id=b._id)=>stol.wykonaj(GRACZ,async([co,id])=>{const{combatPanelAction}=await import('../../gahla-resurrected/module/karta-walki.mjs');return combatPanelAction(game.actors.get(id),co);},[co,id]);
test('PAS z zakładki walki: gracz kończy działania własnej aktywnej postaci i kolej przechodzi dalej',async()=>{
  await starcie();const html=await pasek();
  assert.match(html,/Twoja kolej/);assert.match(guzik(html,'pass'),/^<button/);assert.doesNotMatch(guzik(html,'pass'),/disabled/);
  assert.ok((await klik('pass')));await stol.spokoj();
  assert.equal((await licznik()).kolej,w._id);assert.equal((await licznik()).segmenty,(await licznik(GRACZ)).segmenty);
  assert.equal(await stol.wykonaj(MG,id=>game.actors.get(id).system.combat.passedThisRound,b._id),true);
  const po=await pasek();assert.match(po,/PAS do końca rundy/);assert.match(guzik(po,'pass'),/disabled/);
  await bezBledow();
});
test('PAS z zakładki walki działa tylko w swojej kolejce i tylko dla własnej postaci',async()=>{
  await starcie();await atak(GRACZ);await stol.spokoj();
  const html=await pasek();assert.match(html,/Czekasz na swoją kolej/);assert.match(guzik(html,'pass'),/disabled/);assert.ok(!html.includes(w._id));
  await assert.rejects(klik('pass'),/PAS wybiera aktywny uczestnik/);await assert.rejects(klik('pass',w._id),/Brak uprawnień/);
});
test('PAS działa też wtedy, gdy MG ogląda inne starcie',async()=>{
  await starcie();await stol.wykonaj(MG,PODGLADY['zakładka pokazuje inne, nierozpoczęte starcie']);
  await klik('pass');await stol.spokoj();assert.equal((await licznik(GRACZ)).kolej,w._id);await bezBledow();
});
test('Akcja Specjalna jest w zakładce dopiero wtedy, gdy zapisał ją MG',async()=>{
  await starcie();assert.equal(guzik(await pasek(),'special'),'');
  await stol.wykonaj(MG,id=>game.actors.get(id).setFlag('gahla-resurrected','specialAction125',{name:'Skok',approved:true,action:{},modifiers:[{target:'op',value:2}]}),b._id);await stol.spokoj();
  assert.match(guzik(await pasek(),'special'),/^<button/);
  await stol.wykonaj(MG,id=>game.actors.get(id).setFlag('gahla-resurrected','specialAction125',null),b._id);await stol.spokoj();
});
test('gracz nie dostaje w zakładce kontrolek MG, a MG nie dostaje paska gracza',async()=>{
  await starcie();
  const html=await pasek();assert.deepEqual([...html.matchAll(/data-walka="(\w+)"/g)].map(m=>m[1]),['pass']);assert.doesNotMatch(html,/data-gahla-open-tracker|Tracker inicjatywy/);
  assert.equal(await pasek(MG),'');
  assert.equal(await stol.wykonaj(GRACZ,async()=>(await import('../../gahla-resurrected/module/combat.mjs')).injectGahlaTrackerButton({},{})),false);
});
