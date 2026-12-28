/** Numer wersji jest wszędzie taki sam jak w system.json. Samouczek sprawdza samouczek.test.mjs. */
import test from'node:test';import assert from'node:assert/strict';import{readFile}from'node:fs/promises';
const czytaj=p=>readFile(new URL('../../'+p,import.meta.url),'utf8');
const{version:W,download}=JSON.parse(await czytaj('gahla-resurrected/system.json'));
test('numer wersji zgadza się w manifeście, kodzie i opisach',async()=>{
  assert.ok(download.endsWith(`/v${W}/gahla-resurrected.zip`),download);
  assert.ok((await czytaj('gahla-resurrected/gahla-resurrected.mjs')).includes(`let VERSION = "${W}"`),'gahla-resurrected.mjs');
  assert.ok((await czytaj('README.md')).includes(`**Aktualna wersja: ${W}**`),'README.md');
  for(const p of['CHANGELOG.md','README.md'])assert.ok((await czytaj('gahla-resurrected/'+p)).startsWith(`# Gahla Resurrected ${W} `),'gahla-resurrected/'+p);
});
