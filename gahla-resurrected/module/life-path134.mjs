import {LIFE_PATHS} from './content.mjs';
const NS='gahla-resurrected';
export const OLD_LIFE_PATHS134={
  "human|wojownik|Święty Rycerz": 3,
  "human|wojownik|Błędny Rycerz": 3,
  "human|wojownik|Czarny Rycerz": 3,
  "human|wojownik|Bojownik": 3,
  "human|polmag|Biały Magik": 2,
  "human|polmag|Dimidiagus": 1,
  "human|polmag|Czarnoksiężnik": 0,
  "human|lowca|Ręka Boga": 2,
  "human|lowca|Tropiciel": 1,
  "human|lowca|Oprawca": 1,
  "human|lowca|Bard": 2,
  "human|kaplan|Namiestnik Światła": 2,
  "human|kaplan|Ojczulek / Księżyna": 1,
  "human|kaplan|Kultysta": 1,
  "olag|wojownik|Wandal": 4,
  "olag|polmag|Szaman": 2,
  "tauros|wojownik|Święty Topór": 3,
  "tauros|wojownik|Sprawiedliwy Sędzia": 3,
  "tauros|wojownik|Krwawy Rzemieślnik": 3,
  "tauros|polmag|Dziki Czarownik": 1,
  "tauros|kaplan|Guślarz": 1,
  "dwarf|wojownik|Wartownik": 3,
  "dwarf|wojownik|Burzyciel Spokoju": 3,
  "dwarf|polmag|Pionier": 2, // ★6
  "dwarf|polmag|Mistyk Płomieni": 1,
  "dwarf|polmag|Eratyk": 2,
  "dwarf|polmag|Magnetyk": 1,
  "dwarf|kaplan|Znawca Run": 2,
  "dwarf|lowca|Śpiewak": 3,
  "erusanin|lowca|Ostrze Lasu": 2,
  "erusanin|polmag|Pierwotny Głos": 0,
  "erusanin|bestia|Starodrzew": 20,
  "kastianin|lowca|Dłoń Mroku": 2,
  "kastianin|polmag|Dezerter Grozy": 2,
  "kastianin|bestia|Pradawny Cień": 20,
  "sharii|lowca|Ramię Odnowy": 2,
  "sharii|polmag|Lśniący Odnowiciel": 2,
  "vampir|wojownik|Wyklęty": 2,
  "vampir|polmag|Zaklinacz": 1,
  "vampir|kaplan|Okultysta": 1,
  "vampir|lowca|Nemrod": 1,
  "therian|bestia|Mieszaniec": 3
};
export function lifePathPatch134(actor){
 if(actor.type!=='character'||!actor.system?.creation?.completed||actor.flags?.[NS]?.lifePath134)return null;
 const s=actor.system,key=[s.species,s.archetype,s.lifePath].join('|');
 const path=LIFE_PATHS.find(p=>[p.species,p.archetype,p.lifePath].join('|')===key);
 if(!path)return null;
 const current=s.base?.lifePath?.zyw,old=OLD_LIFE_PATHS134[key];
 if(current!==old&&current!==path.zyw)return {['flags.'+NS+'.lifePath134']:{review:true,previous:current??null,expected:path.zyw,path:key}};
 return {'system.base.lifePath.zyw':path.zyw,['flags.'+NS+'.lifePath134']:{previous:current,value:path.zyw,path:key}};
}
export async function migrateLifePaths134(){
 const gm=Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0];if(gm?.id!==game.user.id)return;
 let review=0;const migrate=async a=>{const patch=lifePathPatch134(a);if(patch){await a.update(patch);if(patch['flags.'+NS+'.lifePath134']?.review)review++;}};
 const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));
 for(const scene of game.scenes??[])for(const t of scene.tokens??[])if(t.actor&&!t.actorLink)actors.set(t.actor.uuid,t.actor);
 for(const a of actors.values())await migrate(a);
 for(const p of game.packs??[]){if(p.documentName!=='Actor'||!['world',NS].includes(p.metadata?.packageName))continue;const locked=p.locked;try{if(locked)await p.configure({locked:false});for(const a of await p.getDocuments())await migrate(a);}finally{if(locked)await p.configure({locked:true});}}
 if(review)ui.notifications.warn(`ŻYW Ścieżek Życia: ${review} postaci ma niestandardową wartość. Zachowano ją; szczegóły we flagach lifePath134.`);
}
