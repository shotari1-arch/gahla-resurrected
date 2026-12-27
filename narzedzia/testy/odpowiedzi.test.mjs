/** Zasady z odpowiedzi na pytania P75–P80 i U2. */
import{test}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';import*as W from'../silnik/walka.mjs';
const M='../../gahla-resurrected/module/',K=F.postacie,NS='gahla-resurrected';
const[R,TE,CR,SH,DD,ER,AA,{spellItemSystem},SZ,MS]=await Promise.all(['rules','talent-eligibility','creator','sheets','defense-declarations','automation-runtime','ability-automation','ability-builder','szansa','multishot146'].map(n=>import(M+n+'.mjs')));
const ataki=()=>[...game.messages].filter(m=>m.flags?.[NS]?.attack),ostatni=()=>ataki().at(-1);
const okna=f=>F.ustawDialog((typ,c)=>f?.(c.window?.title??'',c,typ)??((c.window?.title??'').startsWith('Obrona: ')?{kind:'none'}:/^Rozdziel /.test(c.window?.title??'')?{damageDice:0,penetration:0,prone:false}:typ==='confirm'?true:typ==='input'?{modifier:'0',points:0,choice:'',shots:'1'}:'transfer'));
async function arena(o={},...talenty){
  F.wyczyscSwiat();F.ustawLos(()=>.3);okna();const a=await K.postac({sciezka:'Bojownik',rasowy:'Wytrzymały',archetypowy:'Walka Wręcz',nacisk:['sf','zr','per'],poziom:11,...o});
  for(const[n,r]of talenty)assert.ok((await K.kupTalent(a,n,r)).ok,n);
  const w=await K.przeciwnicy({archetyp:'bestia_brutal',poziom:11,ile:2}),c=await F.utworzWalke([a,...w]);await c.startCombat();await a.update({'system.combat.currentSegments':40});return{a,w};
}

test('01–05 to zawsze krytyczny sukces, a 96–100 krytyczna porażka, także z Ułatwieniem i Utrudnieniem',()=>{
  for(const tryb of[{},{advantage:true},{disadvantage:true}])for(let n=1;n<=100;n++){
    const w=R.evaluateTest(R.d100Result(n,tryb).final,50);if(n<=5)assert.ok(w.criticalSuccess,n);if(n>=96)assert.ok(w.criticalFailure,n);}
  assert.equal(R.d100Result(74,{disadvantage:true}).final,74);assert.equal(R.d100Result(47,{disadvantage:true}).final,74);assert.equal(R.d100Result(10,{advantage:true}).final,1);assert.equal(R.d100Result(69,{disadvantage:true}).final,96);
  // 99 jest krytyczną porażką, więc nie powtarza się jak inne dublety.
  const rzut=(...l)=>R.rollD100({advantage:true,rng:()=>(l.shift()-.5)/100}).raw;assert.equal(rzut(99,20),99);assert.equal(rzut(44,20),20);
});
test('szansa z okien zgadza się z ręcznym przeliczeniem wszystkich wyników',()=>{
  assert.equal(R.successChance(55),55);assert.equal(R.successChance(-10),5);assert.equal(R.successChance(120),95);
  let ok=0;for(let n=1;n<=100;n++)if(n%11||n===99)ok+=R.evaluateTest(n<=5||n>=96?n:Math.max(n,R.reverseD100(n)),55).success?1:0;assert.equal(R.successChance(55,{disadvantage:true}),Math.round(100*ok/92));
});
test('krytyczny sukces: za 2 punkty wybór lokacji; po zwykłym bonusie i w ataku celowanym go nie ma',async()=>{
  for(const[los,o,jest]of[[.02,{},true],[.1,{},false],[.02,{calledShot:true,calledShotLocation:'leftLeg'},false]]){
    const{a,w}=await arena();let html='';okna((t,c)=>/^Rozdziel /.test(t)?(html=c.content,{damageDice:0,penetration:0,prone:false,location:'head'}):undefined);F.ustawLos(()=>los);
    await a.rollAttack(w[0],a.mainWeapon,{promptModifier:false,modifier:20,...o});const m=ostatni(),b=W.przyciski(m).find(x=>x.action==='gahla-auto-bonus');assert.ok(b);await F.kliknij(m,b);
    assert.equal(html.includes('name="location"'),jest);const d=[...game.messages].at(-1).flags[NS].damage;assert.equal(d.location,jest?'head':m.flags[NS].attack.location);}
});
test('podział punktów: lokacja kosztuje 2, a za drogi wybór wraca do okna',async()=>{
  const odp=[{damageDice:3,penetration:0,location:'head'},{damageDice:2,penetration:0,location:'head'}];let ile=0;F.ustawDialog(()=>{ile++;return odp.shift();});
  const x=await SH.promptAttackBonusAllocation(4,{location:'body'});assert.equal(ile,2);assert.equal(x.location,'head');assert.equal(x.spent,4);
  F.ustawDialog(()=>({damageDice:2,location:'head'}));assert.equal((await SH.promptAttackBonusAllocation(2)).location,'');
  const h=[{damageDice:1,penetration:0,prone:false},{damageDice:1,penetration:0,prone:false}];assert.equal(MS.validateSalvo146(2,4,{flatShot:0,location:'head',hits:h}).spent,4);assert.throws(()=>MS.validateSalvo146(2,3,{flatShot:0,location:'head',hits:h}));
});
test('Krok Widma: jedno użycie na walkę, od drugiej rangi dwa',async()=>{
  for(const ranga of[1,2]){const{a}=await arena();await a.createEmbeddedDocuments('Item',[{name:'Krok Widma',type:'talent',system:{learned:true,level:ranga,rank:ranga}}]);const t=a.items.find(i=>i.name==='Krok Widma');
    for(let i=0;i<ranga;i++)await ER.activateTalent(a,t.id);await assert.rejects(()=>ER.activateTalent(a,t.id),/Brak dostępnych użyć/);}
});
const stan=o=>({mode:'spell',name:'x',spellClass:'Półmag',tier:2,desc:'',focus:0,dmg:3,pen:0,elName:'',element:0,statdmg:false,heal:0,barrier:0,hitbonus:0,haste:false,state:'0',armorminus:0,hitminus:0,odpminus:0,range:1,aoe:false,duration:0,reaction:false,book:false,minusop:0,customCost:0,risks:{},scroll:true,...o});
test('zwój: po rzucie pytanie o usunięcie, a karta usuniętego zwoju nadal zadaje obrażenia',async()=>{
  for(const[los,usun]of[[.02,true],[.02,false],[.9,true]]){
    const{a,w}=await arena();const[z]=await a.createEmbeddedDocuments('Item',[{name:'Zwój ognia',type:'spell',system:spellItemSystem(stan(),AA.calculateActorAbility(stan(),a))}]),pytania=[];
    okna((t,c,typ)=>typ==='confirm'&&t.startsWith('Zwój: ')?(pytania.push(c.content),usun):undefined);F.ustawLos(()=>los);
    await z.roll({target:w[0],promptModifier:false});assert.equal(pytania.length,1);assert.equal(/przerzucić/.test(pytania[0]),los>.5);assert.equal(Boolean(a.items.get(z.id)),!usun);
    const m=[...game.messages].filter(m=>m.flags?.[NS]?.spellCast).at(-1),b=W.przyciski(m).find(x=>x.action==='gahla-spell-damage');assert.equal(Boolean(b),los<.5);
    if(b){const n=[...game.messages].length;F.ustawLos(()=>.5);await F.kliknij(m,b);assert.ok([...game.messages].slice(n).some(x=>x.flags?.[NS]?.damage?.amount>0));}}
});
test('zwykły czar nie pyta o usunięcie',async()=>{
  const{a,w}=await arena({archetyp:'polmag',sciezka:'Dimidiagus',archetypowy:'Umiejętności Magiczne'});await K.czar(a,'Iskra',{dmg:1,range:1});let pyta=false;okna((t)=>{if(t.startsWith('Zwój'))pyta=true;});
  assert.ok(await a.items.find(i=>i.name==='Iskra').roll({target:w[0],promptModifier:false}));assert.equal(pyta,false);
});
test('talenty rasowe: każda rasa ma swoją listę, a darmowej Mocnej Skóry się nie wybiera',()=>{
  const w={human:'W',olag:'WM',tauros:'WM',dwarf:'CWM',erusanin:'CM',kastianin:'C',sharii:'W',vampir:'CW',therian:'CWM',niziolek:'CW'},t=n=>R.ALL_TALENTS.find(x=>x.name===n);
  for(const[r,l]of Object.entries(w))for(const[k,n]of[['C','Widzenie w Ciemności'],['W','Wytrzymały'],['M','Mocna Skóra']])assert.equal(TE.talentAllowedForRace(t(n),r),l.includes(k),r+' '+n);
  for(const[n,r]of[['Pamięć Krwi','vampir'],['Cztery Ręce','erusanin'],['Plotkowanie','human'],['Niski Profil','niziolek']])assert.deepEqual(Object.keys(R.RACES).filter(x=>TE.talentAllowedForRace(t(n),x)),[r]);
  assert.deepEqual(Object.keys(R.RACES).filter(x=>TE.talentAllowedForRace(t('Wszechstronny'),x)),['human','olag']);assert.deepEqual(CR.FREE_THICK_SKIN,['tauros','dwarf','erusanin']);
});
test('Próg w oknach jest tym samym Progiem, którym rozlicza się atak',async()=>{
  const{a,w}=await arena({bron:'Dwuręczny Miecz'},['Celny Cios',1]);await K.manewr(a,'Celne cięcie',{accurate:1,pay_dmg:1});const mv=a.items.find(i=>i.name==='Celne cięcie');
  for(const o of[{},{modifier:15},{calledShot:true},{maneuver:mv}]){await a.update({'system.combat.currentSegments':40});const p=a.attackPreview(w[0],a.mainWeapon,o);let obrona='';okna((t,c)=>t.startsWith('Obrona: ')?(obrona=c.content,{kind:'none'}):undefined);
    await a.rollAttack(w[0],a.mainWeapon,{promptModifier:false,...o});assert.equal(ostatni().flags[NS].attack.targetNumber,p.threshold,JSON.stringify(Object.keys(o)));assert.match(obrona,new RegExp(`Próg trafienia atakującego <b>${p.threshold}</b>`));}
  await w[0].toggleCondition('prone',true);const p=a.attackPreview(w[0],a.mainWeapon);assert.equal(p.advantage,true);assert.match(SZ.attackChanceHtml(p),/z Ułatwieniem/);
});
test('okno obrony: Unik obniża Próg, Parowanie pokazuje swój, a MG może ukryć szanse graczom',async()=>{
  const{a,w}=await arena(),ch={threshold:55,advantage:false,disadvantage:false},okno=o=>DD.defenseChance(a,w[0],ch,o);
  assert.match(okno({}),/<b>55<\/b>, szansa <b>55%/);assert.match(okno({kind:'dodge',segments:2}),/<b>45<\/b>/);assert.match(okno({kind:'dodge',segments:2,sweep:true}),/<b>55<\/b>/);assert.match(okno({kind:'tactical'}),/z Utrudnieniem/);
  let prog=null;okna(t=>t.startsWith('Parowanie')?{modifier:'0'}:undefined);const r=await a.rollParry(w[0]);prog=r.target;assert.match(okno({kind:'parry'}),new RegExp(`Twój Próg Parowania <b>${prog}</b>`));
  const{user,settings}=game,get=settings.get,gm=user.isGM;
  try{settings.get=(n,k)=>k==='showHitChance'?false:get.call(settings,n,k);assert.notEqual(okno({}),'','MG widzi zawsze');Object.defineProperty(user,'isGM',{value:false,configurable:true,writable:true});assert.equal(okno({}),'');assert.equal(SZ.attackChanceHtml(ch),'');}
  finally{settings.get=get;Object.defineProperty(user,'isGM',{value:gm,configurable:true,writable:true});}
});
