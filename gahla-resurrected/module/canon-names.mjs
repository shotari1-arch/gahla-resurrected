export const TALENT_ALIASES={
 'John Cena':'Krok Widma','Trzy Szybkie':'Wielostrzał','3 szybkie':'Wielostrzał','3 szybkie XD':'Wielostrzał','Czatownik':'Błyskawiczne Otwarcie','Czatownik(XD)':'Błyskawiczne Otwarcie','Doświadczone Wojaczkowe':'Doświadczony Wojak','Doświadczone Wojaczkowe / Doświadczenie Strzelca':'Doświadczony Wojak / Doświadczenie Strzelca','Mistrz Bloków':'Garda Weterana','Unik Specjalny':'Akrobatyczny Unik'
};
// First matching alias wins (same order as Object.entries), keyed by the lowercased alias.
const ALIAS_BY_LOWER=new Map();for(const [old,name] of Object.entries(TALENT_ALIASES)){const k=old.toLocaleLowerCase('pl');if(!ALIAS_BY_LOWER.has(k))ALIAS_BY_LOWER.set(k,name);}
const CANON_CACHE=new Map();
export function canonicalTalentName(name){const key=String(name);let v=CANON_CACHE.get(key);if(v===undefined){v=ALIAS_BY_LOWER.get(key.trim().toLocaleLowerCase('pl'));if(CANON_CACHE.size>5000)CANON_CACHE.clear();CANON_CACHE.set(key,v===undefined?null:v);}else if(v===null)v=undefined;return v??name;}
export function normalizeCanonText(text){let out=String(text??'').replaceAll('Łotr','Łowca').replaceAll('łotr','łowca');for(const [old,name]of Object.entries(TALENT_ALIASES).sort((a,b)=>b[0].length-a[0].length))out=out.replaceAll(old,name);return out;}
export function talentRank(actor,name){return Math.max(0,...Array.from(actor?.items??[]).filter(i=>i.type==='talent'&&i.system.learned&&canonicalTalentName(i.name)===name).map(i=>Number(i.system.level)||1));}
