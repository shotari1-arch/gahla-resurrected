import{test}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';import*as W from'../silnik/walka.mjs';import*as B from'../silnik/bohaterowie.mjs';
const K=F.postacie,KAT=['plotka_minion','zolnierz_standard','elita_lieutenant','boss'],ARCH=['bestia_brutal','czolg_obronca','skrytobojca_lowca','adept_mroku_mag'];
/** Strażnik niezmienników: sprawdza każdą zmianę każdego uczestnika. */
const zle=[];F.Hooks.on('updateActor',a=>{if(!game.combat?.started)return;const c=a.system.combat,w=(t,x)=>{if(!x&&zle.length<20)zle.push(`${a.name}: ${t} ${JSON.stringify({s:c.currentSegments,r:c.reservedSZ,rl:c.reactionLeft,hp:c.hp.value,w:c.wounds.value,au:c.aura.value})}`);};
  w('HP poniżej zera',!a.usesHP||c.hp.value>=0);w('Rany ujemne',c.wounds.value>=0);w('segmenty ujemne',c.currentSegments-c.reservedSZ>=0);w('Reakcje ujemne',c.reactionLeft>=0);w('Aura ujemna',c.aura.value>=0);
  for(const k of[c.hp.value,c.wounds.value,c.currentSegments,c.aura.value])w('nieliczbowa wartość',Number.isFinite(k));});
for(const klasa of Object.keys(B.KLASY))test(`${klasa}: walka z każdą kategorią kończy się bez błędów i bez łamania zasad`,async()=>{
  for(const poziom of[1,8]){const m=W.migawka(await B.bohater(klasa,poziom));for(const[i,k]of KAT.entries()){const w=(await K.przeciwnicy({archetyp:ARCH[i],kategoria:k,poziom}))[0],x=await W.walka([[m],[W.migawka(w)]],{ziarno:poziom+i,rundy:12});
    const e=`${klasa} ${poziom} ${k}`;assert.deepEqual(x.bledy,[],e);assert.equal(x.bezZmian,0,e+': bot nie mógł nic zrobić');assert.ok(x.staty.some(s=>s.ataki+s.czary>0),e+': nikt nie zaatakował');
    assert.deepEqual(x.ostrzezenia.filter(o=>!/^Zasięg:/.test(o)),[],e);}}
  assert.deepEqual(zle,[]);
});
test('ta sama walka z tym samym ziarnem przebiega identycznie, a inne ziarno daje inny przebieg',async()=>{
  const m=W.migawka(await B.bohater('wojownik',3)),w=W.migawka((await K.przeciwnicy({poziom:3}))[0]),a=await W.walka([[m],[w]],{ziarno:4});await W.walka([[m],[w]],{ziarno:5});
  const b=await W.walka([[m],[w]],{ziarno:4}),c=await W.walka([[m],[w]],{ziarno:6});assert.deepEqual(a,b);assert.notDeepEqual(a,c);
});
test('Akcja Długa: czar droższy niż SZ rozstrzyga się w kolejnej rundzie',async()=>{
  const m=W.migawka(await B.bohater('polmag',5)),w=W.migawka((await K.przeciwnicy({poziom:5}))[0]);let dlugie=0;const id=F.Hooks.on('updateActor',a=>{if(a.system.combat.longReady)dlugie++;});
  for(let i=1;i<9;i++)await W.walka([[m],[w]],{ziarno:i,taktyka:{brak:'long'}});F.Hooks.off('updateActor',id);assert.ok(dlugie>0,'żadna Akcja Długa nie doszła do końca');assert.deepEqual(zle,[]);
});
test('łuk trzeba przeładować: między strzałami zawsze jest przeładowanie',async()=>{
  const m=W.migawka(await B.bohater('lowca',5,{exp:0,rozwoj:[]})),w=W.migawka((await K.przeciwnicy({poziom:5}))[0]);let gotowy=true,strzaly=0;const zlamane=[];
  const id=F.Hooks.on('createChatMessage',x=>{const t=x.flags?.['gahla-resurrected']?.attack;if(t?.ranged){if(!gotowy)zlamane.push(strzaly);gotowy=false;strzaly++;}else if(/Przeładowano/.test(x._source.content))gotowy=true;});
  // Długie przeładowanie kończy się bez karty, więc drugim sygnałem jest zmiana amunicji.
  const id2=F.Hooks.on('updateItem',(i,z)=>{if(Number(z.flags?.['gahla-resurrected']?.loadedShots)>0)gotowy=true;});
  const x=await W.walka([[m],[w]],{ziarno:2});F.Hooks.off('createChatMessage',id);F.Hooks.off('updateItem',id2);assert.ok(strzaly>1);assert.deepEqual(zlamane,[]);assert.deepEqual(x.bledy,[]);
});
