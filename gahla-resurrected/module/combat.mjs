import {requestTurn146,beginTurn146,endTurn146,processTurnEffects146} from './turn-effects146.mjs';
import {handsTier136} from './hands136.mjs';
import {tickInjuries} from './injury-runtime.mjs';
import { applyTrackerAction, nextGahlaCombatant, isBossCombatant, bossPauseKey, combatantHealthSummary } from './tracker-rules.mjs';
export { combatantHealthSummary };
import { expireRound, authority } from "./automation-runtime.mjs";
import {combatOf} from "./starcie.mjs";
import {trackerTurnBar} from "./karta-walki.mjs";
function effectiveFromActor(actor){
  return Math.max(0,Number(actor?.system?.combat?.currentSegments||0));
}

export class GahlaCombat extends Combat {
  async syncCombatantFromActor(combatant,{advance=false}={}){
    if(!combatant?.actor) return null;
    const initiative=effectiveFromActor(combatant.actor);
    if(Number(combatant.initiative??-1)!==initiative){
      // Public V14 API. setInitiative preserves the currently-active Combatant while
      // the initiative order is re-sorted. The fallback keeps tests/older shims robust.
      if(this.setInitiative) await this.setInitiative(combatant.id,initiative);
      else await this.updateEmbeddedDocuments?.("Combatant",[{_id:combatant.id,initiative}],{gahlaSync:true});
      combatant.initiative=initiative;
    }
    if(advance) await this.advanceGahlaTurn({allowRoundAdvance:false});
    return initiative;
  }

  async syncAllFromActors({advance=false}={}){
    let count=0;
    for(const combatant of this.combatants.contents){
      if(!combatant.actor) continue;
      const initiative=effectiveFromActor(combatant.actor);
      if(Number(combatant.initiative??-1)!==initiative){
        if(this.setInitiative) await this.setInitiative(combatant.id,initiative);
        else await this.updateEmbeddedDocuments?.("Combatant",[{_id:combatant.id,initiative}],{gahlaSync:true});
        combatant.initiative=initiative;
        count++;
      }
    }
    if(advance) await this.advanceGahlaTurn({allowRoundAdvance:false});
    return count;
  }

  async _onEnter(combatant){
    await super._onEnter(combatant);
    // Entering a turn is NOT the start of a Gahla round. Initiative is a spendable
    // pool and re-sorting the Combat can cause Foundry to enter the same Combatant
    // several times during one round. Never restore SZ here; _onStartRound is the
    // single place which replenishes every participant.
    // _onEnter runs on every client; only one (the primary GM) may write the combatant.
    if(combatant?.actor&&authority()) await this.syncCombatantFromActor(combatant);
  }

  async _onStartRound(context){
    await super._onStartRound(context);
    const previous146=this.flags?.["gahla-resurrected"]?.turnCursor146;
    if(previous146&&!previous146.closed)await endTurn146(this,await fromUuid(previous146.actor));
    for(const c of this.combatants){
      if(!c.actor)continue;
      if(c.defeated){if(c.actor.system.combat.passedThisRound)await c.actor.update({"system.combat.passedThisRound":false},{gahlaTrackerSync:true});continue;}
      // One shared clock: end previous round, then start current round.
       // Receipts in turn-effects146 prevent double processing on retries.
       if(Number(this.round)>1)await processTurnEffects146(c.actor,{combatId:this.id,round:Number(this.round)-1,turn:0,timing:'endRound'});
       await processTurnEffects146(c.actor,{combatId:this.id,round:Number(this.round),turn:0,timing:'startRound'});
       const injuryTick=await tickInjuries(c.actor,this);
      if(injuryTick.dead){await c.update({defeated:true});continue;}
      await expireRound(c.actor,this);
      await c.actor.trackerStartRound?.({sync:false});
    }
    await this.syncAllFromActors();
    await this.advanceGahlaTurn({allowRoundAdvance:false});
  }

  async _onStartTurn(combatant, context){
    await super._onStartTurn(combatant, context);
    // Do not reset or grant any segments here. A Foundry "turn" in Gahla is only
    // the pointer to the creature with the greatest currently-available SZ.
    if(combatant?.actor){await this.syncCombatantFromActor(combatant);await beginTurn146(this,combatant.actor);}
  }

  /**
   * Foundry normally advances one fixed initiative slot per nextTurn() call and
   * starts a new round after the final slot. Gahla is different: initiative is a
   * spendable pool. Recompute the actor with the greatest remaining effective SZ
   * and only start a new round when every non-defeated combatant reaches 0.
   */
  async nextTurn(){
    if(!this.started) return super.nextTurn();
    return this.advanceGahlaTurn({allowRoundAdvance:true});
  }

  async advanceGahlaTurn({allowRoundAdvance=true}={}){
    const eligible=nextGahlaCombatant(this.combatants);
    if(!eligible){
      if(!allowRoundAdvance){if(this.turn!==null)await this.update({turn:null},{gahlaTurnAdvance:true});return this;}
      return super.nextRound();
    }

    // Bosses can have much larger SZ pools. The original tracker deliberately
    // prevents a boss from monopolising successive actions until somebody else
    // acts, while normal combatants simply follow remaining SZ.
    const idx=this.turns.findIndex(c=>c.id===eligible.id);
    if(idx<0) return this;
    if(Number(this.turn)!==idx) await this.update({turn:idx},{gahlaTurnAdvance:true});
    if(this.setFlag)await requestTurn146(this,eligible.actor,"start");
    if(eligible.actor.system.combat.longReady){
      await eligible.actor.resolveLongAction();
      return this.advanceGahlaTurn({allowRoundAdvance});
    }
    return this;
  }

  async spendSegments(cost,combatantId=this.combatant?.id,{advance=true}={}){
    const c=this.combatants.get(combatantId); if(!c?.actor)return false;
    const actor=c.actor;
    const n=Math.max(0,Number(cost||0));
    const result=applyTrackerAction(actor.system.combat,n,'n');
    if(!result.ok){ui.notifications.warn(result.error);return false;}
    await actor.update({'system.combat.currentSegments':result.state.currentSegments,'system.combat.transferSegments':0},{gahlaTrackerSync:true});
    await this.syncCombatantFromActor(c);

    if(advance) await this.advanceGahlaTurn({allowRoundAdvance:true});
    return true;
  }

  /** Called on completion of a main action, never by a reaction or raw segment payment. */
  async completeGahlaAction(actor,{bossPauseEligible=false}={}){
    const c=this.combatants.find(c=>c.actor?.id===actor.id);if(!c)return;
    if(this.setFlag)await requestTurn146(this,actor,"end");
    if(handsTier136(actor))await actor.setFlag('gahla-resurrected','activation136',Number(actor.flags?.['gahla-resurrected']?.activation136||0)+1);
    if(isBossCombatant(c)){
      if(bossPauseEligible)await actor.update({'system.combat.justActed':true,'flags.gahla-resurrected.bossPauseId':foundry.utils.randomID()},{gahlaTrackerSync:true});
    }else{
      const paused=Array.from(this.combatants).filter(c=>isBossCombatant(c)&&c.actor.system.combat.justActed);
      // A player can acknowledge pauses on their own Actor without editing an unowned Boss.
      await actor.update({'flags.gahla-resurrected.releasedBossPauses':paused.map(bossPauseKey)},{gahlaTrackerSync:true});
      for(const other of paused)if(game.user?.isGM||other.actor.isOwner)await other.actor.update({'system.combat.justActed':false},{gahlaTrackerSync:true});
    }
  }

  async resetGahlaRound(){ return this.nextRound(); }
}

function getCombatantIdFromElement(li){
  return li?.dataset?.combatantId || li?.closest?.("[data-combatant-id]")?.dataset?.combatantId || "";
}

function applicationRoot(application, element){
  const direct=element?.querySelector?element:null;
  if(direct)return direct;
  const appEl=application?.element;
  if(appEl?.querySelector)return appEl;
  return appEl?.[0]?.querySelector?appEl[0]:null;
}

export function injectGahlaTrackerButton(application, element){
  // Pełny licznik jest oknem MG; gracz ma panel walki na karcie.
  if(!game.user?.isGM)return false;
  const CombatTracker=foundry.applications.sidebar?.tabs?.CombatTracker;
  if(!CombatTracker || !(application instanceof CombatTracker))return false;
  const root=applicationRoot(application,element);
  if(!root?.querySelector || root.querySelector("[data-gahla-open-tracker]"))return false;

  const toolbar=document.createElement("div");
  toolbar.className="gahla-combat-tracker-toolbar";
  toolbar.dataset.gahlaOpenTracker="true";
  const button=document.createElement("button");
  button.type="button";
  button.className="gahla-combat-tracker-button";
  button.innerHTML='<i class="fas fa-stopwatch"></i><span>Tracker inicjatywy</span>';
  button.title="Otwórz Tracker inicjatywy";
  button.addEventListener("click",event=>{
    event.preventDefault();
    event.stopPropagation();
    game.gahla?.openTracker?.();
  });
  toolbar.append(button);
  return placeToolbar(root,toolbar);
}

/** Gracz: PAS własnej postaci nad listą uczestników. Kontrolki MG zostają w injectGahlaTrackerButton. */
export function injectPlayerTurnBar(application, element){
  if(game.user?.isGM)return false;
  const CombatTracker=foundry.applications.sidebar?.tabs?.CombatTracker;
  if(!CombatTracker || !(application instanceof CombatTracker))return false;
  const root=applicationRoot(application,element);
  if(!root?.querySelector)return false;
  root.querySelectorAll("[data-gahla-turn]").forEach(node=>node.remove());
  return placeToolbar(root,trackerTurnBar(application));
}

function placeToolbar(root,toolbar){
  // V14 zmieniało markup sidebara między buildami, więc szukamy kilku stabilnych
  // punktów zaczepienia. Zawsze ma to być tylko jeden pasek nad listą uczestników.
  const list=root.querySelector(".combat-tracker, ol.combat-tracker, [data-application-part='combatants'], .directory-list");
  const header=root.querySelector(".combat-tracker-header, .encounter-header, .directory-header, [data-application-part='header']");
  if(list?.parentElement)list.insertAdjacentElement("beforebegin",toolbar);
  else if(header)header.insertAdjacentElement("afterend",toolbar);
  else root.prepend(toolbar);
  return true;
}

export function injectCombatTrackerHealth(application, element){
  const CombatTracker=foundry.applications.sidebar?.tabs?.CombatTracker;
  if(!CombatTracker || !(application instanceof CombatTracker))return 0;
  const root=applicationRoot(application,element);
  if(!root?.querySelectorAll)return 0;
  const combat=application?.viewed??game.combat;
  if(!combat?.combatants)return 0;
  const isGM=Boolean(game.user?.isGM);
  let rendered=0;
  for(const li of root.querySelectorAll("li[data-combatant-id], .combatant[data-combatant-id]")){
    li.querySelectorAll("[data-gahla-tracker-health]").forEach(n=>n.remove());
    const cid=getCombatantIdFromElement(li);
    const combatant=combat.combatants.get(cid);
    const summary=combatantHealthSummary(combatant?.actor,{isGM});
    if(!summary.visible)continue;
    const badge=document.createElement("span");
    badge.className=`gahla-ct-health ${summary.usesHP?"is-hp":"is-wounds"}${summary.critical?" critical":""}`;
    badge.dataset.gahlaTrackerHealth="true";
    badge.title=summary.usesHP?`Wytrzymałość (HP, widoczne tylko dla MG): ${summary.text}`:`Rany: ${summary.text}${summary.barrier?`, Bariera: ${summary.barrier}`:""}`;
    badge.textContent=`${summary.label} ${summary.text}${summary.barrier?`, B${summary.barrier}`:""}`;
    const targetSlot=li.querySelector(".token-initiative, .combatant-controls, .token-name");
    if(targetSlot?.classList?.contains("token-initiative")) targetSlot.insertAdjacentElement("beforebegin",badge);
    else if(targetSlot) targetSlot.append(badge);
    else li.append(badge);
    rendered++;
  }
  return rendered;
}

export function registerCombatIntegration(){
  // Keep Foundry's native Encounter sidebar clean: inject only the Gahla Tracker shortcut
  // button and compact GM/owner health badges (Rany / HP).
  const renderTrackerUI=(application,element)=>{
    injectGahlaTrackerButton(application,element);
    injectPlayerTurnBar(application,element);
    injectCombatTrackerHealth(application,element);
  };
  Hooks.on("renderApplicationV2",renderTrackerUI);
  Hooks.on("renderCombatTracker",renderTrackerUI);

  // Keep Foundry's own tracker visually native. Gahla-specific controls live in
  // the dedicated tracker window; the core encounter still mirrors live SZ.
  // V13+/V14 ApplicationV2 context menus fire get{Document}ContextOptions(application, menuItems);
  // the old getCombatTrackerEntryContext hook is no longer called by the AppV2 Combat Tracker
  // (and the previous 3-argument handler would have thrown on options.push in older cores).
  const addSegmentEntries=menuItems=>{
    if(!Array.isArray(menuItems))return;
    for(const cost of [1,2,3]){
      const label=`Gahla: wydaj ${cost} segment${cost===1?"":"y"}`;
      menuItems.push({
        name:label,label,
        icon:"<i class='fas fa-forward'></i>",
        condition:li=>{const c=game.combat?.combatants.get(getCombatantIdFromElement(li));return Boolean(c&&(game.user?.isGM||c.actor?.isOwner));},
        callback:li=>game.combat?.spendSegments(cost,getCombatantIdFromElement(li))
      });
    }
  };
  Hooks.on("getCombatantContextOptions",(_application,menuItems)=>addSegmentEntries(menuItems));
  Hooks.on("getCombatTrackerEntryContext",(_html,menuItems)=>addSegmentEntries(menuItems));

  // If the GM edits initiative directly in Foundry, treat it as currently
  // available SZ (current minus reaction reserve), then reflect it to the Actor.
  // Document hooks fire on every connected client: only the client that made the change
  // writes the follow-up updates (previously every client tried, causing duplicate writes
  // and permission errors for players).
  Hooks.on("updateCombatant",async(combatant,changes,options={},userId)=>{
    if(userId&&userId!==game.user?.id) return;
    if(options.gahlaSync || changes?.initiative===undefined || !combatant?.actor) return;
    const initiative=Math.max(0,Number(changes.initiative||0));
    await combatant.actor.update({"system.combat.currentSegments":initiative},{gahlaCombatantSync:true});
    await (combatant.combat??game.combat)?.advanceGahlaTurn?.({allowRoundAdvance:false});
  });

  // Keep native initiative and sidebar health badges fresh when Gahla combat data changes.
  Hooks.on("updateActor",async(actor,changes,options={},userId)=>{
    const passChanged=changes?.['system.combat']?.passedThisRound!==undefined||changes?.system?.combat?.passedThisRound!==undefined||changes?.['system.combat.passedThisRound']!==undefined;
    if(passChanged&&!options.skipPassAdvance&&authority())await combatOf(actor)?.advanceGahlaTurn?.({allowRoundAdvance:false});
    const combat=combatOf(actor);
    const combatant=combat?.combatants?.find?.(c=>c.actor?.id===actor.id);
    const combatChanges=changes?.system?.combat;
    if(combatant&&combatChanges&&["wounds","hp","barrier"].some(k=>Object.prototype.hasOwnProperty.call(combatChanges,k))){
      globalThis.ui?.combat?.render?.();
    }
    if(options.gahlaCombatantSync || options.gahlaTrackerSync) return;
    if(userId&&userId!==game.user?.id) return;
    if(!combatChanges) return;
    if(!["currentSegments","reservedSZ","speedOverride"].some(k=>Object.prototype.hasOwnProperty.call(combatChanges,k))) return;
    if(combatant) await combat.syncCombatantFromActor?.(combatant,{advance:false});
  });
}
