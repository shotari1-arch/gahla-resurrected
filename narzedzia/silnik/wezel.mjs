/** Start silnika w Node: atrapa Foundry + prawdziwy system z katalogu gahla-resurrected/. */
import fs from 'node:fs';
import * as F from './atrapa-foundry.mjs';
const korzen=new URL('../../gahla-resurrected/',import.meta.url);
console.info=console.debug=()=>{};
F.zalozSwiat({ziarno:1,cicho:true,wersja:JSON.parse(fs.readFileSync(new URL('system.json',korzen),'utf8')).version});
globalThis.fetch=async u=>{const t=fs.readFileSync(new URL(String(u).replace(/^\/?systems\/gahla-resurrected\//,''),korzen),'utf8');return{ok:true,json:async()=>JSON.parse(t),text:async()=>t};};
await F.uruchomSystem(new URL('gahla-resurrected.mjs',korzen).href);
export * from './atrapa-foundry.mjs';
export const postacie=await import('./postacie.mjs');
