import {expireBarrier123} from './barrier123.mjs';
import {spellPatch122,readSpellState122} from './spell-runtime122.mjs';
const NS='gahla-resurrected';
export function normalizeSpell123(state){const s=structuredClone(state),notes=[];
 const aliases=['temphp','tempHp','temporaryHP','temporaryVitality'];const old=aliases.filter(k=>Number(s[k])>0);
 if(s.barrier==null&&old.length){s.barrier=Number(s[old[0]]);if(old.some(k=>Number(s[k])!==s.barrier))notes.push('Niejednoznaczne historyczne pola Bariery: sprawdź wartości.');}
 for(const k of aliases)delete s[k];
 if(s.risks?.r_delay){if(s.focus==null||Number(s.focus)===0)s.focus=Number(s.risks.r_delay);else notes.push('Skupienie i stare opóźnienie zapisane równolegle: zachowano Skupienie; wymaga decyzji MG.');}
 if(s.risks)delete s.risks.r_delay;
 s.barrier??=0;s.focus??=0;return {state:s,notes};
}
export function spellPatch123(item){const s=readSpellState122(item);const original={builderState:item.system.builderState,spellCost:item.system.spellCost,delay:item.system.delay};
 if(!s)return {['flags.'+NS+'.migration123']:true,['flags.'+NS+'.legacySpell123']:original,['flags.'+NS+'.costReview122']:['LEGACY / REBUILD NEEDED: brak czytelnej konstrukcji; ręcznie odtwórz czar.']};
 const {state,notes}=normalizeSpell123(s),patch=spellPatch122({system:{...item.system,builderState:JSON.stringify(state)},parent:item.parent,flags:item.flags});
 patch['flags.'+NS+'.costReview122'].push(...notes);return {...patch,['flags.'+NS+'.migration123']:true,['flags.'+NS+'.legacySpell123']:original};
}
export async function migrate123(){if(!game.user.isGM||Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0]?.id!==game.user.id)return;
 const item=async i=>{if(i.type==='spell'&&!i.flags?.[NS]?.migration123)await i.update(spellPatch123(i));};
 const actor=async a=>{if(!a.flags?.[NS]?.migration123)await a.update({...(!a.system.combat.barrier?{'system.combat.barrier':{value:0,max:0}}:{}),['flags.'+NS+'.migration123']:true});await expireBarrier123(a,game.combat);for(const i of a.items??[])await item(i);};
 const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));for(const scene of game.scenes??[])for(const t of scene.tokens??[])if(t.actor&&!t.actorLink)actors.set(t.actor.uuid,t.actor);
 for(const a of actors.values())await actor(a);for(const i of game.items??[])await item(i);
 for(const p of game.packs??[]){if(!['Actor','Item'].includes(p.documentName)||!['world',NS].includes(p.metadata?.packageName))continue;const locked=p.locked;try{if(locked)await p.configure({locked:false});for(const d of await p.getDocuments())await(p.documentName==='Actor'?actor(d):item(d));}finally{if(locked)await p.configure({locked:true});}}
}
