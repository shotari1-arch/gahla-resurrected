import {DialogV2} from "./okna.mjs";
import {healPatch,isWounded} from './rany-hp.mjs';
import {profile119} from './talent-values119.mjs';
import {applyTrackerAction} from './tracker-rules.mjs';
import {combatOf} from './starcie.mjs';
const NS='gahla-resurrected';
function sceneFor(combat){return combat?.scene??globalThis.canvas?.scene;}
function tokenCenter(token,scene){const size=Number(scene.grid?.size||100);return {x:Number(token.x)+Number(token.width||1)*size/2,y:Number(token.y)+Number(token.height||1)*size/2};}
// The candidate list (world actors + combatant actors) is rebuilt at most once per task:
// derived-data preparation calls zonesFor119() for every actor in the same synchronous pass.
let SOURCES_CACHE=null;
function sources(){if(SOURCES_CACHE)return SOURCES_CACHE;const list=[...new Map([...(globalThis.game?.actors??[]),...Array.from(globalThis.game?.combats??[globalThis.game?.combat]).flatMap(k=>Array.from(k?.combatants??[])).map(c=>c.actor).filter(Boolean)].map(a=>[a.uuid,a])).values()];SOURCES_CACHE=list;(globalThis.queueMicrotask??(fn=>Promise.resolve().then(fn)))(()=>{SOURCES_CACHE=null;});return list;}
export function zonesFor119(actor){const combat=combatOf(actor),scene=sceneFor(combat);if(!combat?.started||!scene)return [];const zones=sources().flatMap(a=>a.flags?.[NS]?.zones119??[]);if(!zones.length)return [];const tokens=Array.from(scene.tokens??[]).filter(t=>t.actor?.uuid===actor?.uuid);return zones.filter(z=>z.combat===combat.id&&z.scene===scene.id&&Number(combat.round)<z.expiresRound&&z.allies.includes(actor.uuid)&&tokens.some(t=>{const p=tokenCenter(t,scene);return Math.hypot(p.x-z.x,p.y-z.y)/Number(scene.grid?.size||100)*Number(scene.grid?.distance||1)<=z.radius;}));}
export function zoneModifiers119(actor){return zonesFor119(actor).flatMap(z=>z.modifiers.map((m,i)=>({...m,source:z.name,id:'zone119:'+z.id+':'+i})));}
/** Strefy Kapłana: promień, czas i premie pochodzą z opisu talentu. */
const ZONES={
 'Sanktuarium Eruela':tier=>{const p=profile119('Sanktuarium Eruela',tier);return {...p,heal:p.heal,modifiers:['physical','magical','spiritual','mental'].map(type=>({target:type+'Resistance',op:'add',value:p.resistance})),note:'+'+p.resistance+' do Odporności.'+(p.heal?' Sojusznik leczy 1 Ranę na początku swojej tury, raz na rundę.':'')};},
 'Ostoja Wędrowca':tier=>{const p=profile119('Ostoja Wędrowca',tier);return {...p,heal:0,modifiers:[{target:'defense',op:'add',value:p.defense}],note:'+'+p.defense+' Obrony, sojusznicy ignorują trudny teren.'+(tier>=p.rerollTier?' Każdy sojusznik ma jeden przerzut; zasady w opisie talentu.':'')};}
};
const combatantOf=actor=>Array.from(combatOf(actor)?.combatants??[]).find(c=>c.actor?.uuid===actor.uuid);
const tokenOf=(actor,scene)=>Array.from(scene?.tokens??[]).find(t=>t.actor?.uuid===actor.uuid);
const esc=v=>foundry.utils.escapeHTML(String(v??''));
/** Stawia opłaconą strefę wokół obecnej pozycji rzucającego. */
export async function placeZone119(actor,{name,tier,allies}){
 const combat=combatOf(actor),scene=sceneFor(combat),caster=tokenOf(actor,scene);
 if(!combat?.started||!caster){await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:'<p>'+esc(name)+': opłacona, ale brakuje tokena rzucającego. Efekt rozstrzyga MG.</p>'});return false;}
 const z=ZONES[name](tier),zone={id:foundry.utils.randomID(),name,combat:combat.id,scene:scene.id,...tokenCenter(caster,scene),radius:z.radius,expiresRound:Number(combat.round)+z.rounds,allies,heal:z.heal,modifiers:z.modifiers};
 await actor.setFlag(NS,'zones119',[...(actor.flags?.[NS]?.zones119??[]).filter(x=>x.combat===combat.id&&x.expiresRound>combat.round),zone]);
 await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:'<p>'+esc(name)+': promień '+Number(z.radius)+' m, rundy: '+Number(z.rounds)+'. '+esc(z.note)+'</p>'});return true;
}
/** Zwykła akcja, a gdy brakuje segmentów: Akcja Długa albo Przeniesienie. */
export async function createZone119(actor,name,tier){
 const combat=combatOf(actor),scene=sceneFor(combat),combatant=combatantOf(actor);
 if(!combat?.started||!tokenOf(actor,scene)||!combatant)throw Error(name+' wymaga tokena i aktywnego starcia na scenie.');
 const z=ZONES[name](tier),cost=z.segments;
 const actors=[...new Map(Array.from(scene.tokens).filter(t=>t.actor).map(t=>[t.actor.uuid,t.actor])).values()];
 const fd=await DialogV2.input({window:{resizable:true,title:name+' — sojusznicy'},content:'<p>Strefa '+Number(z.radius)+' m wokół rzucającego, rundy: '+Number(z.rounds)+'. '+esc(z.note)+' Wybierz sojuszników; premia działa tylko wewnątrz strefy.</p>'+actors.map((a,i)=>'<label><input type="checkbox" name="ally'+i+'" '+(a.uuid===actor.uuid?'checked':'')+'>'+esc(a.name)+'</label>').join(''),ok:{label:'Utwórz — '+cost+' segmentów'}});
 if(!fd)return false;
 const allies=actors.filter((a,i)=>fd['ally'+i]).map(a=>a.uuid);if(!allies.length)throw Error('Wybierz co najmniej jednego sojusznika.');
 const plan={name,tier,allies},check=applyTrackerAction(actor.system.combat,cost,'n');
 if(!check.ok){
  const choice=await actor.promptShortAction(cost);
  if(choice==='transfer')return {transferred:true};
  if(choice!=='long'){ui.notifications.warn('Gahla: '+check.error);return false;}
  await actor.setFlag(NS,'pendingZone',plan);
  const queued=await actor.trackerAction(cost,'l');
  if(!queued.ok)await actor.setFlag(NS,'pendingZone',null);
  else await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:'<p><b>Akcja Długa:</b> '+esc(name)+' ('+Number(cost)+' OP). Strefa powstanie po opłaceniu segmentów.</p>'});
  return {queued:Boolean(queued.ok)};
 }
 if(!await combat.spendSegments(cost,combatant.id,{advance:false}))return false;
 await placeZone119(actor,plan);
 await combat.completeGahlaAction?.(actor);await combat.advanceGahlaTurn?.({allowRoundAdvance:true});return true;
}
export const createSanctuary119=(actor,tier)=>createZone119(actor,'Sanktuarium Eruela',tier);
export async function healSanctuary119(actor,combat){const zones=zonesFor119(actor).filter(z=>z.heal),stamp=combat.id+':'+combat.round;if(!zones.length||!isWounded(actor)||actor.flags?.[NS]?.sanctuaryHeal119===stamp)return false;await actor.update({['flags.'+NS+'.sanctuaryHeal119']:stamp,...healPatch(actor,1).patch});return true;}
function renderOpenApps(doc){const apps=Object.values(doc?.apps??{});if(!apps.length&&doc?._sheet)apps.push(doc._sheet);for(const app of apps)if(app?.rendered)app.render?.(false);}
// Only actors listed as allies of some zone (now or at the previous refresh) can change; everyone
// else is left alone instead of re-preparing and re-rendering the whole world on each token move.
let lastZoneAllies=new Set();
export function registerZones119(){const refresh=()=>{const allies=new Set();for(const a of sources())for(const z of a.flags?.[NS]?.zones119??[])for(const u of z.allies??[])allies.add(u);const affected=new Set([...allies,...lastZoneAllies]);lastZoneAllies=allies;if(!affected.size)return;for(const actor of sources()){if(!affected.has(actor.uuid))continue;actor.prepareData?.();renderOpenApps(actor);}};Hooks.on('updateToken',(_token,changes)=>{if(['x','y','width','height'].some(k=>Object.hasOwn(changes??{},k)))refresh();});Hooks.on('updateActor',(_actor,changes)=>{if(changes['flags.'+NS+'.zones119']!==undefined||changes.flags?.[NS]?.zones119!==undefined)refresh();});Hooks.on('updateCombat',async(combat,changes)=>{if(!Object.hasOwn(changes,'round')&&!Object.hasOwn(changes,'turn'))return;refresh();const gm=Array.from(game.users??[]).filter(u=>u.active&&u.isGM).sort((a,b)=>a.id.localeCompare(b.id))[0];if(gm?.id!==game.user.id)return;const actor=combat.combatant?.actor??combat.turns?.[combat.turn]?.actor;if(actor){const {serial}=await import('./automation-runtime.mjs');await serial('sanctuary119:'+actor.uuid,()=>healSanctuary119(actor,combat));}});}
