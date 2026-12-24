import{test}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';
const K=F.postacie,P=K.zasady,RASOWY={niziolek:'Niski Profil'};
const BOSTWO='Gida',opcje=p=>({nazwa:p.lifePath,rasa:p.species,archetyp:p.archetype,sciezka:p.lifePath,rasowy:RASOWY[p.species]??'Mocna Skóra',...(p.archetype==='kaplan'?{bostwo:BOSTWO}:{})});
const grywalne=P.LIFE_PATHS.filter(p=>!p.special&&P.RACES[p.species]);
test(`kreator przyjmuje każdą z ${grywalne.length} Ścieżek Życia, a cechy są liczbami`,async()=>{
  for(const p of grywalne){const a=await K.postac(opcje(p)),s=a.system;
    for(const k of['zyw','sf','zr','per','er','um','og','wia','sz','bgl'])assert.ok(Number.isFinite(s.stats[k])&&s.stats[k]>=0,`${p.lifePath}: ${k}=${s.stats[k]}`);
    assert.ok(s.stats.zyw>=1&&s.stats.sz>=1&&Number.isFinite(s.derived.defense),p.lifePath);assert.equal(s.level,1);}
  assert.deepEqual(F.bledy,[]);
});
test('awans 1–11 dodaje dokładnie +1 ŻYW, +10 BGŁ i +10 Obrony za poziom oraz SZ na 3, 6 i 11',async()=>{
  for(const arch of['wojownik','lowca','polmag','kaplan','bestia']){const p=grywalne.find(x=>x.archetype===arch),baza=await K.postac({...opcje(p),nacisk:['per','zr']}),b=baza.system;const pocz={zyw:b.stats.zyw,bgl:b.stats.bgl,sz:b.stats.sz,obr:b.derived.defense};
    for(const poz of[2,3,5,6,8,11]){const m=baza.toObject();delete m._id;const a=await Actor.create(m);await a.applyLevelProgression(poz);const s=a.system,e=`${arch} ${poz}`;
      // U Therian mnożnik formy obejmuje też ŻYW z poziomów, więc przyrost jest przeskalowany.
      if(arch==='bestia')assert.ok(s.stats.zyw>=pocz.zyw,e+' ŻYW');else assert.equal(s.stats.zyw-pocz.zyw,poz-1,e+' ŻYW');assert.equal(s.stats.bgl-pocz.bgl,10*(poz-1),e+' BGŁ');assert.equal(s.derived.defense-pocz.obr,10*(poz-1),e+' Obrona');assert.equal(s.stats.sz-pocz.sz,[3,6,11].filter(n=>poz>=n).length,e+' SZ');}}
});
test('generator buduje każdego przeciwnika, a pula życia zgadza się z opisem kategorii',async()=>{
  const d=await K.bestie();for(const a of d.archetypes)for(const kat of Object.keys(d.system_info.tag_budget_rules))for(const poziom of[1,4,8,11]){
    const l=await K.przeciwnicy({archetyp:a.id,kategoria:kat,poziom,druzyna:4,ile:2}),x=l[0],s=x.system,e=[a.id,kat,poziom].join('/');assert.equal(l.length,2,e);
    assert.ok(x.mainWeapon,e+': brak broni');if(kat==='plotka_minion')assert.equal(s.combat.hp.max,s.stats.zyw*5,e);if(kat==='zolnierz_standard')assert.equal(s.combat.hp.max,s.stats.zyw*10,e);
    if(kat==='boss'){assert.equal(s.npc.singleHitWoundCap,3,e);assert.ok(x.trackerIsBoss,e);}if(!x.usesHP)assert.ok(s.combat.wounds.max>0,e);}
  assert.deepEqual(F.bledy,[]);
});
test('atrapa: cofnięty licznik identyfikatorów nie nadpisuje istniejących przedmiotów',async()=>{
  F.wyczyscSwiat();F.numerujOd(5e8);const a=await K.postac(opcje(grywalne[0])),przed=a.items.size;F.numerujOd(5e8);
  await a.createEmbeddedDocuments('Item',Array.from({length:5},(_,i)=>({name:'Lina '+i,type:'equipment',system:{}})));assert.equal(a.items.size,przed+5);
});
