import {DialogV2} from "./okna.mjs";
import {specialActionDialog125,executeSpecial125} from './special-action125.mjs';
import {setPass124} from './healing-pass124.mjs';
import {reflex119} from './talent-defense119.mjs';
import { applyTrackerAction, effectiveSegments, nextGahlaCombatant, bossPauseActive, combatantHealthSummary } from "./tracker-rules.mjs";
import { captureApplicationScroll, restoreApplicationScroll } from "./ui-state.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

function isBoss(actor){ return Boolean(actor?.system?.combat?.trackerBoss || actor?.type === "boss" || actor?.type === "bossPart"); }

export class GahlaInitiativeTracker extends HandlebarsApplicationMixin(ApplicationV2){
  static DEFAULT_OPTIONS={
    classes:["gahla","gahla-tool120","gahla-tracker"],tag:"form",form:{handler:GahlaInitiativeTracker.#submit,closeOnSubmit:false},position:{width:980,height:820},window:{resizable:true,title:"Gahla Resurrected — Tracker Inicjatywy",icon:"fas fa-stopwatch"},
    actions:{special125:GahlaInitiativeTracker.#special125,pass:GahlaInitiativeTracker.#pass,unpass:GahlaInitiativeTracker.#unpass,newRound:GahlaInitiativeTracker.#newRound,undo:GahlaInitiativeTracker.#undo,refresh:GahlaInitiativeTracker.#refresh,sync:GahlaInitiativeTracker.#sync,adjustBase:GahlaInitiativeTracker.#adjustBase,toggleBoss:GahlaInitiativeTracker.#toggleBoss,act:GahlaInitiativeTracker.#act,react:GahlaInitiativeTracker.#react,cancelLong:GahlaInitiativeTracker.#cancelLong}
  };
  static PARTS={form:{template:"systems/gahla-resurrected/templates/apps/initiative-tracker.hbs",scrollable:[""]}};
  constructor(options={}){ super(options); this.undoStack=[]; this.undoLimit=30; }
  async _prepareContext(){
    captureApplicationScroll(this);
    const combat=game.combat;
    if(!combat) return {hasCombat:false,round:0,characters:[]};
    const entries=combat.combatants.contents.filter(c=>c.actor).map(c=>{
      const a=c.actor, s=a.system.combat;
      const current=Number(s.currentSegments||0); const reserved=Number(s.reservedSZ||0);
      const effective=effectiveSegments(s); const initiative=Math.max(0,Number(c.initiative||0));
      const health=combatantHealthSummary(a,{isGM:Boolean(game.user?.isGM)});
      const usesHP=health.usesHP;
      const hpValue=usesHP?health.value:0;
      const hpMax=usesHP?health.max:1;
      const woundsValue=usesHP?0:health.value;
      const woundsMax=usesHP?1:health.max;
      const barrierValue=health.barrier;
      const healthCritical=health.critical;
      const showHealth=health.visible;
      return {combatantId:c.id,actorId:a.id,uuid:a.uuid,name:a.name,baseSZ:a.trackerBaseSZ,currentSegments:current,effective,initiative,inSync:initiative===current,zr:Number(a.system.stats.zr||0),isBoss:isBoss(a),usesHP,showHealth,hpValue,hpMax,woundsValue,woundsMax,barrierValue,healthCritical,reactionLeft:Number(s.reactionLeft||0),reactionMax:Number(s.reactionMax||(isBoss(a)?3:1)),reflexLabel:{dodge:'Unik',parry:'Parowanie'}[reflex119(a)]??'',reservedSZ:reserved,normalDebt:Number(s.normalDebt||0),longDebt:Number(s.longDebt||0),longReady:!!s.longReady,transferSegments:Number(s.transferSegments||0),canEdit:game.user.isGM||a.isOwner,passedThisRound:Boolean(s.passedThisRound),done:Boolean(s.done),justActed:Boolean(s.justActed)};
    }).sort((a,b)=>b.currentSegments-a.currentSegments||b.zr-a.zr||a.name.localeCompare(b.name,"pl"));
    const selected=nextGahlaCombatant(combat.combatants);
    const active=entries.find(e=>e.combatantId===selected?.id);
    for(const e of entries){e.active=Boolean(active&&active.actorId===e.actorId);e.canPass=e.canEdit&&e.active&&!e.passedThisRound;e.canUnpass=game.user.isGM&&e.passedThisRound;e.paused=!e.passedThisRound&&!e.active&&e.currentSegments>0&&bossPauseActive(combat.combatants.get(e.combatantId),combat.combatants);e.costPlaceholder=e.normalDebt>0?String(e.normalDebt):"";}
    return {hasCombat:true,round:Number(combat.round||1),combatName:combat.name||"Walka",characters:entries,combatantCount:entries.length,activeName:active?.name||"—",allInSync:entries.every(e=>e.inSync),canGM:game.user.isGM};
  }
  async _onRender(context,options){ await super._onRender(context,options); restoreApplicationScroll(this); }

  // Live refresh: other users' actions (GM or players) used to require pressing "Odśwież".
  // Hooks are attached only while the window is open and renders are debounced.
  #liveHooks=[];
  #liveRender(){
    if(!this.rendered)return;
    // Never wipe a cost the user is typing: retry once the field loses focus.
    const active=globalThis.document?.activeElement;
    if(active&&this.element?.contains?.(active)&&active.matches?.("input,select,textarea"))return void setTimeout(()=>this.#queueRender(),600);
    this.render();
  }
  #queueRender=foundry.utils?.debounce?foundry.utils.debounce(()=>this.#liveRender(),150):()=>this.#liveRender();
  _onFirstRender(context,options){
    super._onFirstRender?.(context,options);
    const inCombat=actor=>Boolean(actor&&game.combat?.combatants?.some?.(c=>c.actor?.uuid===actor.uuid));
    const on=(name,fn)=>this.#liveHooks.push([name,Hooks.on(name,fn)]);
    for(const name of ["updateCombat","deleteCombat","createCombat","combatStart","createCombatant","updateCombatant","deleteCombatant"])on(name,()=>this.#queueRender());
    on("updateActor",actor=>{if(inCombat(actor))this.#queueRender();});
  }
  _onClose(options){
    for(const [name,id] of this.#liveHooks)Hooks.off(name,id);
    this.#liveHooks=[];
    super._onClose?.(options);
  }
    static async #submit(){ /* Tracker uses explicit action buttons. */ }
  #snapshot(){
    const combat=game.combat; if(!combat)return;
    const state={turnCursor146:foundry.utils.deepClone(combat.flags?.["gahla-resurrected"]?.turnCursor146??null),round:Number(combat.round||1),turn:combat.turn,actors:combat.combatants.contents.filter(c=>c.actor).map(c=>({actor:c.actor,combatantId:c.id,combat:c.actor.system.combat?foundry.utils.deepClone(c.actor.system.combat):null,pauseFlags:Object.fromEntries(['bossPauseId','releasedBossPauses','pendingMainAction','activation136','handsSwitch136'].map(k=>[k,foundry.utils.deepClone(c.actor.flags?.['gahla-resurrected']?.[k]??null)]))}))};
    this.undoStack.push(state); if(this.undoStack.length>this.undoLimit)this.undoStack.shift();
  }
  static async #special125(_e,t){try{const actor=await fromUuid(t.dataset.actor),answer=await specialActionDialog125(actor);if(!answer)return;if(game.user.isGM)await actor.update({'flags.gahla-resurrected.specialAction125':answer.entry});if(answer.run){this.#snapshot();await executeSpecial125(actor,answer.entry);}await this.render({force:true});}catch(e){ui.notifications.warn(e.message);}}
  static async #pass(_e,t){try{const actor=await fromUuid(t.dataset.actor);this.#snapshot();await setPass124(actor,true);await this.render({force:true});}catch(e){this.undoStack.pop();ui.notifications.warn(e.message);}}
  static async #unpass(_e,t){try{const actor=await fromUuid(t.dataset.actor);this.#snapshot();await setPass124(actor,false);await this.render({force:true});}catch(e){this.undoStack.pop();ui.notifications.warn(e.message);}}
  static async #refresh(){ await this.render({force:true}); }
  static async #sync(){ if(game.combat?.syncAllFromActors) await game.combat.syncAllFromActors(); await this.render({force:true}); }
  static async #undo(){
    const snap=this.undoStack.pop(); if(!snap||!game.combat)return ui.notifications.info("Gahla: nie ma czego cofać.");
    game.combat._gahlaUndo146=true;
    try{
      for(const row of snap.actors){ if((game.user.isGM||row.actor?.isOwner)&&row.combat) await row.actor.update({"system.combat":{...row.combat,...Object.fromEntries(["wounds","hp","barrier","deadly"].filter(k=>row.actor.system.combat[k]!==undefined).map(k=>[k,foundry.utils.deepClone(row.actor.system.combat[k])]))},...Object.fromEntries(Object.entries(row.pauseFlags??{}).map(([k,v])=>['flags.gahla-resurrected.'+k,v]))},{gahlaTrackerSync:true,skipPassAdvance:true}); }
      await game.combat.syncAllFromActors?.();
      if(game.user.isGM)await game.combat.update({round:snap.round,turn:snap.turn,'flags.gahla-resurrected.turnCursor146':snap.turnCursor146},{gahlaUndo146:true});
    }finally{game.combat._gahlaUndo146=false;}
    await this.render({force:true});
  }
  static async #newRound(_e,_t){const app=this; if(!game.combat)return; app.#snapshot(); await game.combat.nextRound(); await app.render({force:true});}
  static async #adjustBase(_e,t){const actor=await fromUuid(t.dataset.actor); if(!actor)return; this.#snapshot(); await actor.adjustTrackerBaseSZ(Number(t.dataset.amt||0)); await this.render({force:true});}
  static async #toggleBoss(_e,t){const actor=await fromUuid(t.dataset.actor); if(!actor)return; this.#snapshot(); await actor.setTrackerBoss(!isBoss(actor)); await this.render({force:true});}
  static async #act(_e,t){const actor=await fromUuid(t.dataset.actor); if(!actor)return; const input=this.element.querySelector(`#gahla-cost-${CSS.escape(actor.id)}`); const mode=this.element.querySelector(`input[name="gahla-mode-${CSS.escape(actor.id)}"]:checked`)?.value||"n"; const raw=input?.value??""; const cost=Number(raw); const bossPauseEligible=Boolean(this.element.querySelector(`[name="gahla-offensive-${CSS.escape(actor.id)}"]`)?.checked); if(mode!=="c"&&(!Number.isInteger(cost)||cost<=0))return ui.notifications.warn("Gahla: koszt musi być dodatnią liczbą całkowitą."); if(mode==="n"&&!applyTrackerAction(actor.system.combat,cost,"n").ok){this.#snapshot();const choice=await actor.promptShortAction?.(cost);if(choice==="transfer"){await this.render({force:true});return;}if(choice==="long"){const res=await actor.trackerAction(cost,"l",{bossPauseEligible});if(!res.ok)this.undoStack.pop();else await this.render({force:true});return;}this.undoStack.pop();return;} this.#snapshot(); const result=await actor.trackerAction(cost,mode,{bossPauseEligible}); if(result.ok) await this.render({force:true});}
  static async #react(_e,t){const actor=await fromUuid(t.dataset.actor); if(!actor)return; const input=this.element.querySelector(`#gahla-cost-${CSS.escape(actor.id)}`); const cost=Number(input?.value||0); if(!Number.isInteger(cost)||cost<=0)return ui.notifications.warn("Gahla: koszt reakcji musi być dodatnią liczbą całkowitą."); this.#snapshot(); const result=await actor.trackerReaction(cost,reflex119(actor)); if(result.ok) await this.render({force:true});}
  static async #cancelLong(_e,t){const actor=await fromUuid(t.dataset.actor); if(!actor)return; const yes=await DialogV2.confirm({window:{resizable:true,title:"Przerwać akcję długą?"},content:"<p>Zainwestowana Szybkość przepada; akcja zostaje przerwana.</p>",rejectClose:false}); if(!yes) return; this.#snapshot(); const result=await actor.trackerCancelLong(); if(result.ok) await this.render({force:true});}
}
