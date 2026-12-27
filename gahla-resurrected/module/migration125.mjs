import {customState125,NS125,abilityState125,favouriteTalent125} from './gm-custom125.mjs';
import {calculateActorAbility} from './ability-automation.mjs';
import {spellItemSystem,maneuverItemSystem} from './ability-builder.mjs';
import {normalizeSpell123} from './migration123.mjs';
import {ALL_TALENTS} from './content.mjs';
export async function migrateActor125(actor){
 if(actor.flags?.[NS125]?.migration125)return;
 const notes=[];
 for(const type of ['spell','maneuver']){
  const items=Array.from(actor.items??[]).filter(i=>i.type===type),candidates=items.filter(i=>{const s=abilityState125(i);return s.favourite||type==='maneuver'&&s.specialManeuver;});
  const selected=candidates.length===1?candidates[0]:null;
  if(favouriteTalent125(actor,type)&&!selected)notes.push('NEEDS USER SELECTION: '+type+' — wybierz ulubione w Kreatorze.');
  for(const i of items){
   const original=i.system.builderState,s0=abilityState125(i);if(!s0.mode){await i.update({['flags.'+NS125+'.favouriteReview125']:'LEGACY / REBUILD NEEDED: brak konstrukcji.'});continue;}
   const s=customState125(type==='spell'?normalizeSpell123(s0).state:s0);s.favourite=i===selected;s.specialManeuver=false;
   const calc=calculateActorAbility(s,actor),system=type==='spell'?spellItemSystem(s,calc):maneuverItemSystem(s,calc);
   await i.update({system:{...system,prepared:i.system.prepared},['flags.'+NS125+'.legacyAbility125']:original,['flags.'+NS125+'.favouriteReview125']:calc.valid?null:'LEGACY / REBUILD NEEDED: '+calc.errors.join('; ')},{gahlaAura119:true,gahlaPreparation:true});
  }
 }
 for(const i of actor.items??[])if(i.type==='talent'&&['Specjalny Manewr','Ulubione zaklęcie / cud'].includes(i.name)){const def=ALL_TALENTS.find(t=>t.name===i.name);await i.update({'system.description':def.description,['flags.'+NS125+'.legacyDescription125']:i.system.description});}
 await actor.update({['flags.'+NS125+'.favouriteMigration125']:notes,['flags.'+NS125+'.migration125']:true});
}
export async function migrate125(){
 const gm=Array.from(game.users??[]).filter(u=>u.isGM&&u.active).sort((a,b)=>a.id.localeCompare(b.id))[0];if(gm?.id!==game.user.id)return;
 const actors=new Map(Array.from(game.actors??[]).map(a=>[a.uuid,a]));for(const scene of game.scenes??[])for(const t of scene.tokens??[])if(t.actor&&!t.actorLink)actors.set(t.actor.uuid,t.actor);
 for(const actor of actors.values())await migrateActor125(actor);
 const item=async i=>{if(i.flags?.[NS125]?.migration125)return;if(i.type==='talent'&&['Specjalny Manewr','Ulubione zaklęcie / cud'].includes(i.name))await i.update({'system.description':ALL_TALENTS.find(t=>t.name===i.name).description,['flags.'+NS125+'.migration125']:true});if(['spell','maneuver'].includes(i.type))await i.update({['flags.'+NS125+'.migration125']:true,['flags.'+NS125+'.favouriteReview125']:'LEGACY / REBUILD NEEDED: otwórz na docelowej postaci, aby przeliczyć talenty i budżet.'});};
 for(const i of game.items??[])await item(i);
 for(const p of game.packs??[]){if(!['Actor','Item'].includes(p.documentName)||!['world',NS125].includes(p.metadata?.packageName))continue;const locked=p.locked;try{if(locked)await p.configure({locked:false});for(const d of await p.getDocuments())await(p.documentName==='Actor'?migrateActor125(d):item(d));}finally{if(locked)await p.configure({locked:true});}}
}
