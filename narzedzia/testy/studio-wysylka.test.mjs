/** Wysyłka postaci do Web Studio w częściach: limity serwera, przerwanie i wznowienie. */
import{test,beforeEach}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';
const NS='gahla-resurrected',M='../../gahla-resurrected/module/',ST=await import(M+'web-studio-sync.mjs'),KL=await import(M+'studio-klucz.mjs'),WY=await import(M+'studio-wysylka.mjs');
let serwer,powiadomienia,paski,wzor;
const bajty=t=>new TextEncoder().encode(t).length;

/** Zastępczy serwer z limitami Workera: 524 288 bajtów i 30 postaci. awaria(nr) może przerwać daną paczkę przed zapisem albo po nim. */
function postawSerwer(){
  const s={paczki:[],swiaty:new Map(),awaria:()=>null};
  globalThis.fetch=async(url,{body,headers={}}={})=>{
    const sciezka=new URL(url).pathname,odp=(status,json)=>({ok:status<400,status,json:async()=>json}),wid=headers['X-Gahla-World-Id'];
    if(sciezka.endsWith('/key/rotate'))return odp(404,{error:'Nie znaleziono endpointu API.'});
    if(sciezka.endsWith('/gm/state'))return odp(403,{error:'Zły klucz'});
    if(sciezka.endsWith('/world/init')){if(!s.swiaty.has(wid))s.swiaty.set(wid,new Map());return odp(200,{inviteCode:'abc'});}
    if(sciezka.endsWith('/snapshot/bulk')){
      if(bajty(body)>524288)return odp(413,{error:'Payload przekracza limit 512 KB.'});
      const d=JSON.parse(body),nr=s.paczki.push({ids:d.characters.map(c=>c.actorId),bajty:bajty(body)}),kiedy=s.awaria(nr);
      if(kiedy==='przed')throw TypeError('fetch failed');if(kiedy==='500')return odp(500,{});
      const synced=[];for(const c of d.characters.slice(0,30)){const p=s.swiaty.get(wid),juz=p.get(c.actorId);if(!juz&&!d.createMissing)continue;p.set(c.actorId,{token:juz?.token??'t'+Math.random(),zapisy:(juz?.zapisy??0)+1,stan:JSON.stringify(c.snapshot)});synced.push({actorId:c.actorId});}
      if(kiedy==='po')throw TypeError('zerwane po zapisie');
      return odp(200,{ok:true,count:synced.length,synced});
    }
    if(sciezka.endsWith('/snapshot')){const d=JSON.parse(body);s.swiaty.get(wid).set(d.actorId,{token:'x',zapisy:1,stan:JSON.stringify(d.snapshot)});return odp(200,{playerToken:'x'});}
    if(sciezka.endsWith('/inbox'))return odp(200,{totalPending:0,pending:[]});
    return odp(200,{ok:true});
  };
  return s;
}
/** Drużyna z kopii prawdziwej postaci. */
async function druzyna(ile){
  const d=wzor.toObject();delete d._id;
  return Actor.createDocuments(Array.from({length:ile},(_,i)=>({...structuredClone(d),name:`Postać ${i+1}`,flags:{[NS]:{studioShared:true}}})));
}
const zapisane=()=>serwer.swiaty.get(KL.studioWorldId()),stan=()=>WY.studioSyncState(KL.studioWorldId());
const wszystkieAktualne=l=>{assert.equal(zapisane().size,l.length);for(const a of l)assert.equal(zapisane().get(a.id).stan,JSON.stringify(ST.serializeActorSnapshot(a)),a.name);};
beforeEach(async()=>{
  F.wyczyscSwiat();serwer=postawSerwer();powiadomienia=[];paski=[];ST.registerWebStudioSettings();
  for(const k of['studioGmKeys','studioPendingSync'])await game.settings.set(NS,k,{});await game.settings.set(NS,'studioWorldId','');
  wzor=await F.postacie.postac({sciezka:'Bojownik',rasowy:'Wytrzymały',archetypowy:'Walka Wręcz',nacisk:['sf','zr','per'],poziom:11});await wzor.delete();
  for(const t of['info','warn','error'])ui.notifications[t]=(m,o)=>{powiadomienia.push([t,m]);if(!o?.progress)return{};const p={kroki:[m]};paski.push(p);return{update:({message})=>p.kroki.push(message)};};
  ui.notifications.remove=()=>{};F.ustawDialog(()=>'create');
});

test('mała drużyna: jedno zapytanie, bez paska i bez zapisu stanu',async()=>{
  for(const ile of[1,5,WY.CHUNK_CHARACTERS]){
    F.wyczyscSwiat();serwer=postawSerwer();const l=await druzyna(ile),r=await ST.syncAllCharactersToStudio({createMissing:true});
    assert.equal(serwer.paczki.length,1);assert.deepEqual(serwer.paczki[0].ids,l.map(a=>a.id));assert.deepEqual(r,{count:ile,total:ile,tooLarge:[]});wszystkieAktualne(l);
  }
  assert.equal(paski.length,0);assert.equal(stan(),null);
});
test('25 i 50 postaci: paczki po 15, każda poniżej limitu, wszystkie dochodzą raz',async()=>{
  for(const[ile,paczki]of[[25,[15,10]],[50,[15,15,15,5]]]){
    F.wyczyscSwiat();serwer=postawSerwer();const l=await druzyna(ile),razem=bajty(JSON.stringify(l.map(a=>({actorId:a.id,actorName:a.name,snapshot:ST.serializeActorSnapshot(a)}))));
    assert.ok(razem>524288,'dawna wysyłka przekraczała limit');
    const r=await ST.syncAllCharactersToStudio({createMissing:true});assert.equal(r.count,ile);
    assert.deepEqual(serwer.paczki.map(p=>p.ids.length),paczki);assert.ok(serwer.paczki.every(p=>p.bajty<=420000));
    wszystkieAktualne(l);assert.ok([...zapisane().values()].every(p=>p.zapisy===1));assert.equal(stan(),null);
  }
  assert.match(paski[1].kroki[0],/wysłano 0 z 50 postaci/);assert.match(paski[1].kroki.at(-1),/wysłano 50 z 50 postaci/);assert.ok(paski[1].kroki.some(k=>/30 z 50/.test(k)));
});
test('przerwanie w połowie: wznowienie wysyła tylko resztę i niczego nie powiela',async()=>{
  const l=await druzyna(50);serwer.awaria=nr=>nr===3?'przed':null;
  await assert.rejects(ST.syncAllCharactersToStudio({createMissing:true}),/Wysłano 30 z 50 postaci\. Brak połączenia.*Dokończ wysyłkę/);
  assert.equal(zapisane().size,30);assert.equal(Object.keys(stan().done).length,30);
  await ST.checkStudioInboxOnReady();assert.ok(powiadomienia.some(([t,m])=>t==='warn'&&/została przerwana/.test(m)));
  serwer.paczki.length=0;serwer.awaria=()=>null;const linki=new Map([...zapisane()].map(([id,p])=>[id,p.token]));
  assert.deepEqual(await ST.resumeStudioSync(),{count:50,total:50,tooLarge:[]});
  assert.deepEqual(serwer.paczki.map(p=>p.ids.length),[15,5]);assert.deepEqual(serwer.paczki.flatMap(p=>p.ids),l.slice(30).map(a=>a.id));
  wszystkieAktualne(l);for(const[id,t]of linki)assert.equal(zapisane().get(id).token,t);assert.ok([...zapisane().values()].every(p=>p.zapisy===1));assert.equal(stan(),null);
});
test('zgubione potwierdzenie: paczka idzie drugi raz, ale postać i link są te same',async()=>{
  const l=await druzyna(50);serwer.awaria=nr=>nr===2?'po':null;await assert.rejects(ST.syncAllCharactersToStudio({createMissing:true}),/Wysłano 15 z 50/);
  assert.equal(zapisane().size,30);const linki=[...zapisane()].map(([id,p])=>[id,p.token]);await ST.resumeStudioSync();wszystkieAktualne(l);for(const[id,t]of linki)assert.equal(zapisane().get(id).token,t);
});
test('postać zmieniona albo usunięta między przerwaniem a wznowieniem',async()=>{
  const l=await druzyna(50);serwer.awaria=nr=>nr===3?'500':null;await assert.rejects(ST.syncAllCharactersToStudio({createMissing:true}),/Błąd Web Studio \(500\)\. Aby/);
  await l[0].update({name:'Zmieniona','system.resources.fate.value':0});await ST.pushActorSnapshot(l[1]);const usun=l.pop();await usun.delete();
  serwer.paczki.length=0;serwer.awaria=()=>null;const r=await ST.resumeStudioSync();assert.equal(r.count,49);
  const ids=serwer.paczki.flatMap(p=>p.ids);assert.deepEqual(ids,[l[0].id,l[1].id,...l.slice(30).map(a=>a.id)]);wszystkieAktualne(l);
});
test('wznowienie nie wysyła postaci spoza przerwanej wysyłki',async()=>{
  const l=await druzyna(20);await ST.syncAllCharactersToStudio({createMissing:true});for(const a of l)await a.update({name:a.name+' II'});
  const obca=await Actor.create({...wzor.toObject(),_id:undefined,name:'Nieudostępniona'});serwer.awaria=nr=>nr===4?'przed':null;
  await assert.rejects(ST.syncAllCharactersToStudio(),/Wysłano 15 z 20/);await ST.resumeStudioSync();assert.ok(!zapisane().has(obca.id));wszystkieAktualne(l);
});
test('duże karty: o podziale decyduje rozmiar, a za duża postać nie blokuje reszty',async()=>{
  const l=await druzyna(8);for(const a of l.slice(0,6))await a.update({'system.notes':'ż'.repeat(50000)});await l[6].update({'system.notes':'x'.repeat(420000)});await l[7].update({'system.notes':'x'.repeat(530000)});
  const r=await ST.syncAllCharactersToStudio({createMissing:true});assert.deepEqual([r.count,r.total,r.tooLarge],[7,8,['Postać 8']]);
  assert.deepEqual(serwer.paczki.map(p=>p.ids.length),[3,3,1]);assert.ok(serwer.paczki.every(p=>p.bajty<=524288));assert.equal(zapisane().size,7);assert.equal(stan(),null);
});
test('nowe połączenie z 50 postaciami: wysyła wszystkie, a przerwane da się dokończyć',async()=>{
  const l=await druzyna(50);await game.settings.set(NS,'studioWorldId','stary');await game.settings.set(NS,'studioGmKeys',{stary:{key:'s'.repeat(64),leaked:true}});serwer.swiaty.set('stary',new Map());
  serwer.awaria=nr=>nr===2?'przed':null;await ST.secureStudioKey();
  assert.notEqual(KL.studioWorldId(),'stary');assert.equal(KL.studioKeyEntry().leaked,false);assert.ok(powiadomienia.some(([t,m])=>t==='info'&&/nowe połączenie.*15 z 50/.test(m)));assert.ok(powiadomienia.some(([t,m])=>t==='warn'&&/Dokończ wysyłkę/.test(m)));
  assert.ok(!powiadomienia.some(([,m])=>/Nie udało się zabezpieczyć/.test(m)));
  serwer.awaria=()=>null;await ST.resumeStudioSync();wszystkieAktualne(l);
});
test('druga wysyłka w trakcie pierwszej jest odrzucana i niczego nie psuje',async()=>{
  const l=await druzyna(20),p=ST.syncAllCharactersToStudio({createMissing:true}),d=ST.syncAllCharactersToStudio({createMissing:true});
  const w=await Promise.allSettled([p,d]);assert.deepEqual(w.map(x=>x.status).sort(),['fulfilled','rejected']);assert.match(w.find(x=>x.reason).reason.message,/już trwa/);wszystkieAktualne(l);assert.equal(stan(),null);
});
