import{test}from'node:test';import assert from'node:assert/strict';import{readFile,access,readdir}from'node:fs/promises';
import*as F from'../silnik/wezel.mjs';
const SYS=new URL('../../gahla-resurrected/',import.meta.url),{wczytajWyglad}=await import(new URL('module/wyglad.mjs',SYS));
const ARKUSZE=['gahla.css','motyw-wspolne.css','motyw-ciernie.css'],CSS=Object.fromEntries(await Promise.all(ARKUSZE.map(async n=>[n,await readFile(new URL('styles/'+n,SYS),'utf8')])));
test('system ma jeden wygląd, bez wyboru w ustawieniach',()=>{assert.ok(!game.settings.settings.has('gahla-resurrected.motyw'));assert.deepEqual(F.bledy,[]);});
test('arkusz wyglądu dokłada się raz',()=>{
  const bylo=globalThis.document,glowa=[];globalThis.document={head:{append:e=>glowa.push(e)},createElement:()=>({}),getElementById:id=>glowa.find(e=>e.id===id)??null};
  try{wczytajWyglad();wczytajWyglad();assert.deepEqual(glowa.map(e=>e.href),['systems/gahla-resurrected/styles/motyw-ciernie.css']);}finally{globalThis.document=bylo;}
});
test('arkusze odwołują się tylko do plików z paczki i znanych zmiennych',async()=>{
  const razem=Object.values(CSS).join('\n');
  for(const[n,css]of Object.entries(CSS)){
    assert.equal(css.split('{').length,css.split('}').length,n+': nawiasy');assert.doesNotMatch(css,/https?:\/\/(?!www\.w3\.org)/,n);
    for(const[,sciezka]of css.matchAll(/(?:url\(|@import ")(?!["']?data:)([^)"]+)/g))await access(new URL('styles/'+sciezka,SYS)).catch(()=>assert.fail(`${n}: brak ${sciezka}`));
  }
  for(const n of ARKUSZE.slice(1))for(const[,v]of CSS[n].matchAll(/var\((--[\w-]+)/g))assert.ok(['--ile','--pula','--znaki'].includes(v)||razem.includes(v+':'),`${n}: nieznana zmienna ${v}`);
});
test('w paczce nie ma krojów ani tekstur, których nic nie używa',async()=>{
  const razem=Object.values(CSS).join('\n');
  for(const k of['kroje','motyw','motywy'])for(const p of await readdir(new URL(`assets/${k}/`,SYS)))assert.ok(razem.includes(`assets/${k}/${p}`),`${k}/${p}`);
});
