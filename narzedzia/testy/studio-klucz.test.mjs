/** Klucz MG do Web Studio: miejsce zapisu, wymiana i logowanie bez klucza w adresie. */
import{test,beforeEach}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';
const NS='gahla-resurrected',ST=await import('../../gahla-resurrected/module/web-studio-sync.mjs'),KL=await import('../../gahla-resurrected/module/studio-klucz.mjs');
const STARY='s'.repeat(64),SWIAT='world-test-1';
let serwer,adresy,dokumenty,okna,powiadomienia,menu;

/** Zastępczy serwer. nowy=true zna wymianę klucza i tokeny opisane w docs/STUDIO-LOGOWANIE-MG.md. */
function postawSerwer({nowy=true}={}){
  const s={nowy,swiaty:new Map(),tokeny:new Map(),zapytania:[],zerwij:null};
  s.fetch=async(url,{method='GET',headers={},body}={})=>{
    const sciezka=new URL(url).pathname,dane=body?JSON.parse(body):{},wid=headers['X-Gahla-World-Id'],klucz=headers['X-Gahla-Gm-Key'];
    s.zapytania.push({url,method,sciezka,dane,klucz,wid});
    const odp=(status,json)=>({ok:status<400,status,json:async()=>json});
    if(s.offline)throw TypeError('fetch failed');
    if(sciezka==='/api/gm/world/init'){if(!s.swiaty.has(wid))s.swiaty.set(wid,{klucz:dane.gmKey,postacie:[]});return s.swiaty.get(wid).klucz===klucz?odp(200,{inviteCode:'abc'}):odp(403,{error:'Zły klucz'});}
    if(!nowy&&['/api/gm/key/rotate','/api/gm/login-token'].includes(sciezka))return odp(404,{error:'Nie znaleziono endpointu API.'});
    const w=s.swiaty.get(wid);if(!w||w.klucz!==klucz)return odp(403,{error:'Zły klucz'});
    if(sciezka==='/api/gm/key/rotate'){w.klucz=dane.newGmKey;if(s.zerwij){s.zerwij=null;throw TypeError('zerwane');}return odp(200,{ok:true});}
    if(sciezka==='/api/gm/login-token'){const t='t'.repeat(42)+s.tokeny.size;s.tokeny.set(t,wid);return odp(200,{loginToken:t,expiresIn:60});}
    if(sciezka==='/api/gm/snapshot/bulk'){w.postacie=dane.characters.map(c=>c.actorId);return odp(200,{count:w.postacie.length});}
    if(sciezka==='/api/gm/inbox')return odp(200,{totalPending:0,pending:[]});
    return odp(200,{ok:true});
  };
  globalThis.fetch=s.fetch;return s;
}
const ustaw=(k,v)=>game.settings.set(NS,k,v);
async function staryKlucz(){
  await ustaw('studioWorldId',SWIAT);serwer.swiaty.set(SWIAT,{klucz:STARY,postacie:[]});
  dokumenty.push({key:NS+'.studioGmKey',_source:{value:JSON.stringify(STARY)},async delete(){dokumenty.splice(dokumenty.indexOf(this),1);}});
}
beforeEach(async()=>{
  F.wyczyscSwiat();serwer=postawSerwer();adresy=[];dokumenty=[];okna=[];powiadomienia=[];
  game.settings.storage=new Map([['world',{get contents(){return dokumenty;}}]]);
  const register=game.settings.registerMenu;game.settings.registerMenu=(_n,k,d)=>{if(k==='studioKey')menu=d;};ST.registerWebStudioSettings();game.settings.registerMenu=register;
  await ustaw('studioWorldId','');await ustaw('studioGmKeys',{});
  globalThis.window??={};window.open=u=>{adresy.push(u);return null;};
  for(const t of['info','warn','error'])ui.notifications[t]=m=>{powiadomienia.push([t,m]);};
  F.ustawDialog((typ,c)=>{okna.push(c);return 'later';});
});

test('klucz nie jest ustawieniem świata, a jego okno jest tylko dla MG i ma pole hasła',async()=>{
  const opisy=[...game.settings.settings].filter(([k])=>k.startsWith(NS+'.studio'));
  assert.equal(opisy.find(([k])=>k.endsWith('.studioGmKeys'))[1].scope,'client');assert.ok(!opisy.some(([k])=>k.endsWith('.studioGmKey')));
  await ST.ensureStudioCredentials();const{key}=KL.studioKeyEntry();assert.equal(key.length,64);
  for(const[k,d]of opisy)if(d.scope!=='client')assert.ok(!JSON.stringify(game.settings.get(...k.split(/\.(.*)/).slice(0,2))).includes(key),k);
  assert.equal(menu.restricted,true);await new menu.type().render(true);
  assert.match(okna.at(-1).content,/type="password" name="gmKey"/);assert.ok(!okna.at(-1).content.includes(key));
  Object.defineProperty(game.user,'isGM',{value:false,configurable:true});try{await assert.rejects(new menu.type().render(true));await assert.rejects(ST.openGmStudioWeb());}finally{delete game.user.isGM;}
});
test('dwa światy w jednej przeglądarce mają osobne klucze',async()=>{
  await ST.ensureStudioCredentials();const a=KL.studioWorldId(),ka=KL.studioKeyEntry().key;
  await ustaw('studioWorldId','');await ST.ensureStudioCredentials();assert.notEqual(KL.studioKeyEntry().key,ka);assert.equal(KL.studioKeyEntry(a).key,ka);
});
test('stary klucz: znika z bazy świata, jest wymieniany i serwer go odrzuca',async()=>{
  await staryKlucz();await ST.checkStudioInboxOnReady();
  assert.equal(dokumenty.length,0);const e=KL.studioKeyEntry();assert.notEqual(e.key,STARY);assert.equal(e.leaked,false);assert.equal(serwer.swiaty.get(SWIAT).klucz,e.key);
  assert.equal((await serwer.fetch('https://x/api/gm/inbox',{headers:{'X-Gahla-World-Id':SWIAT,'X-Gahla-Gm-Key':STARY}})).status,403);
  const ile=serwer.zapytania.filter(z=>z.sciezka.endsWith('/rotate')).length;await ST.checkStudioInboxOnReady();assert.equal(serwer.zapytania.filter(z=>z.sciezka.endsWith('/rotate')).length,ile);
});
test('zerwane połączenie w trakcie wymiany i brak sieci nie gubią klucza',async()=>{
  await staryKlucz();serwer.offline=true;await ST.checkStudioInboxOnReady();
  assert.equal(dokumenty.length,0);assert.equal(KL.studioKeyEntry().key,STARY);assert.ok(KL.studioKeyEntry().leaked);
  serwer.offline=false;serwer.zerwij=true;await ST.checkStudioInboxOnReady();assert.ok(KL.studioKeyEntry().leaked);
  await ST.checkStudioInboxOnReady();assert.equal(KL.studioKeyEntry().leaked,false);assert.equal(KL.studioKeyEntry().key,serwer.swiaty.get(SWIAT).klucz);
});
test('serwer bez wymiany: przypomnienie, a nowe połączenie odcina stary klucz',async()=>{
  serwer=postawSerwer({nowy:false});await staryKlucz();const{postacie}=F,a=await postacie.postac({sciezka:'Bojownik',rasowy:'Wytrzymały',archetypowy:'Walka Wręcz',nacisk:['sf','zr','per'],poziom:1});
  await a.setFlag(NS,'studioShared',true);
  await ST.checkStudioInboxOnReady();assert.ok(KL.studioKeyEntry().leaked);assert.ok(powiadomienia.some(([t,m])=>t==='warn'&&/nie jest jeszcze wymieniony/.test(m)));
  F.ustawDialog(()=>'create');await ST.checkStudioInboxOnReady();
  const id=KL.studioWorldId();assert.notEqual(id,SWIAT);assert.equal(KL.studioKeyEntry().leaked,false);assert.equal(KL.studioKeyEntry(SWIAT).key,'');
  assert.deepEqual(serwer.swiaty.get(id).postacie,[a.id]);assert.equal((await serwer.fetch('https://x/api/gm/inbox',{headers:{'X-Gahla-World-Id':id,'X-Gahla-Gm-Key':STARY}})).status,403);
});
test('Strefa MG otwiera się z tokenem, nigdy z kluczem w adresie',async()=>{
  const info=await ST.openGmStudioWeb(),{key}=KL.studioKeyEntry();
  assert.match(adresy[0],/\/#gm-login=t{42}0$/);assert.ok(!JSON.stringify(info).includes(key));
  await ST.openGmStudioWeb();assert.notEqual(adresy[1],adresy[0]);
  for(const u of[...adresy,...serwer.zapytania.map(z=>z.url)])assert.ok(!u.includes(key));
});
test('serwer bez tokenów: ręczne logowanie, adres i treść okna bez klucza; błędny token jest odrzucany',async()=>{
  serwer=postawSerwer({nowy:false});F.ustawDialog((typ,c)=>{okna.push(c);c.render({},{element:{querySelectorAll:()=>[],querySelector:()=>({addEventListener:(_t,f)=>f()})}});return "close";});await ST.openGmStudioWeb();const{key}=KL.studioKeyEntry();
  assert.deepEqual(adresy,[ST.DEFAULT_STUDIO_URL+'/']);assert.ok(!okna[0].content.includes(key));
  const f=globalThis.fetch;for(const loginToken of[key,'krótki','x'.repeat(40)+'&gm=1']){globalThis.fetch=async(u,o)=>u.endsWith('/login-token')?{ok:true,status:200,json:async()=>({loginToken})}:serwer.fetch(u,o);await assert.rejects(ST.openGmStudioWeb(),/token/);}
  globalThis.fetch=f;assert.equal(adresy.length,1);
});
test('brak klucza w tej przeglądarce nie tworzy nowego po cichu, a wklejony klucz jest sprawdzany',async()=>{
  await ustaw('studioWorldId',SWIAT);serwer.swiaty.set(SWIAT,{klucz:STARY,postacie:[]});await assert.rejects(ST.ensureStudioCredentials(),/nie ma klucza MG/);assert.equal(serwer.zapytania.length,0);
  F.ustawDialog(()=>({gmKey:'z'.repeat(64)}));await ST.openStudioKeyDialog();assert.equal(KL.studioKeyEntry().key,'');
  F.ustawDialog(()=>({gmKey:` ${STARY} `}));await ST.openStudioKeyDialog();assert.equal(KL.studioKeyEntry().key,STARY);
});
