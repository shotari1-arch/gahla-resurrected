import{test}from'node:test';import assert from'node:assert/strict';import{readFile,access}from'node:fs/promises';
import*as F from'../silnik/wezel.mjs';
const SYS=new URL('../../gahla-resurrected/',import.meta.url),{MOTYWY,zastosujMotyw}=await import(new URL('module/motywy.mjs',SYS));
const arkusze=Object.keys(MOTYWY).filter(m=>m!=='piora').map(m=>`motyw-${m}.css`);
test('motyw wybiera użytkownik u siebie, a domyślny to Smoła i ciernie',()=>{
  const u=game.settings.settings.get('gahla-resurrected.motyw');assert.equal(u.scope,'client');assert.equal(u.config,true);assert.equal(u.default,'ciernie');assert.deepEqual(Object.keys(u.choices),Object.keys(MOTYWY));assert.equal(game.settings.get('gahla-resurrected','motyw'),'ciernie');
  assert.deepEqual(F.bledy,[]);
});
test('przełączenie podmienia jeden arkusz, Pióra go zdejmują, a nieznany wraca do domyślnego',()=>{
  const bylo=globalThis.document,glowa=[];globalThis.document={head:{append:e=>glowa.push(e)},createElement:()=>({remove(){glowa.splice(glowa.indexOf(this),1);}}),getElementById:id=>glowa.find(e=>e.id===id)??null};
  try{for(const m of Object.keys(MOTYWY)){zastosujMotyw(m);assert.deepEqual(glowa.map(e=>e.href),m==='piora'?[]:[`systems/gahla-resurrected/styles/motyw-${m}.css`]);}
    for(const zly of['nieznany','constructor',undefined]){zastosujMotyw('piora');zastosujMotyw(zly);assert.deepEqual(glowa.map(e=>e.href),['systems/gahla-resurrected/styles/motyw-ciernie.css'],String(zly));}
  }finally{globalThis.document=bylo;}
});
test('arkusze motywów istnieją i odwołują się tylko do plików z paczki',async()=>{
  for(const n of[...arkusze,'motyw-wspolne.css']){const css=await readFile(new URL('styles/'+n,SYS),'utf8');
    assert.equal(css.split('{').length,css.split('}').length,n+': nawiasy');assert.doesNotMatch(css,/https?:\/\/(?!www\.w3\.org)/,n);
    for(const[,sciezka]of css.matchAll(/(?:url\(|@import ")(?!["']?data:)([^)"]+)/g))await access(new URL('styles/'+sciezka,SYS)).catch(()=>assert.fail(`${n}: brak ${sciezka}`));
    const zmienne=new Set([...css.matchAll(/(--[\wąćęłńóśźż-]+)\s*:/g)].map(m=>m[1])),baza=await readFile(new URL('styles/gahla.css',SYS),'utf8')+await readFile(new URL('styles/motyw-wspolne.css',SYS),'utf8');
    for(const[,v]of css.matchAll(/var\((--[\w-]+)/g))assert.ok(['--ile','--pula'].includes(v)||zmienne.has(v)||baza.includes(v+':'),`${n}: nieznana zmienna ${v}`);}
});
