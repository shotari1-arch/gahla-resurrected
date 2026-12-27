import {registerUI147} from './module/ui147.mjs';
import {registerTutorialLinks} from './module/samouczek.mjs';
import {registerTurn146} from './module/turn-effects146.mjs';
import {registerSpellHotbar146,castEmbeddedSpell146,useEmbeddedManeuver} from './module/spell-hotbar146.mjs';
import {registerHands136} from './module/hands-runtime136.mjs';
import {migrateHands136} from './module/hands-migration136.mjs';
import {migrateBloodMemory135} from './module/blood-memory135.mjs';
import {migrateLifePaths134} from './module/life-path134.mjs';
import {registerViewState130} from './module/ui-state.mjs';
import {registerWindowPositions01236} from './module/window-position01236.mjs';
import {registerCharacterLink01237,migrateCharacterLinks01237} from './module/character-link01237.mjs';
import {migrateSource127} from './module/source127.mjs';
import {migrate126} from './module/rules-closure126.mjs';
import {migrate125} from './module/migration125.mjs';
import {registerHealingPass124,migrate124} from './module/healing-pass124.mjs';
import {migrate123} from './module/migration123.mjs';
import {registerBarrier123} from './module/barrier123.mjs';
import {registerSpell122,migrateSpells122} from './module/spell-runtime122.mjs';
import {migrate120,register120} from './module/migration120.mjs';
import {registerCraft120} from './module/craft120.mjs';
import {registerZones119} from './module/talent-zones119.mjs';
import {registerAura119} from './module/talent-aura119.mjs';
import {migrate119,register119} from './module/migration119.mjs';
import {registerArt119} from './module/talent-choices119.mjs';
import {registerWeaponMaster} from './module/mistrz-broni.mjs';
import {migrate118,register118} from './module/migration118.mjs';
import {migrateTalents117,registerTalents117} from './module/talent-migration117.mjs';
import {migrateCanon115,registerCanon115} from './module/canon-migration.mjs';
import { registerDevelopmentHooks, migrateDevelopment } from './module/development-ledger.mjs';
import { registerDefenseHooks, clearStaleDefenseRequests } from './module/defense-declarations.mjs';
import { registerCanonicalHooks, migrateCanonical } from './module/canonical-runtime.mjs';
import { registerAutomationHooks, migrateAutomation, authority } from "./module/automation-runtime.mjs";
import { registerSessionTools } from "./module/session-tools.mjs";
import { GahlaActor, GahlaItem } from "./module/documents.mjs";
import { GahlaActorData, GahlaItemData } from "./module/data-models.mjs";
import { GahlaActorSheet, GahlaItemSheet, registerStatusEffects, registerChatActions, registerHotbarActions, executeGahlaActorAction } from "./module/sheets.mjs";
import { GahlaCombat, registerCombatIntegration } from "./module/combat.mjs";
import { GahlaSetupApp, registerSettings } from "./module/setup.mjs";
import { GahlaCharacterCreator } from "./module/creator.mjs";
import { registerPlayerCreationSettings, registerPlayerCreation, playerCreatorEnabled } from "./module/player-creation.mjs";
import { RULES, ARCHETYPES, RACES, LIFE_PATHS, ALL_TALENTS, WEAPONS, ARMORS, SHIELDS, CONDITIONS, ELEMENTS } from "./module/rules.mjs";
import { RUNE_TYPES, METALS, FAILURE_TABLES } from "./module/content.mjs";
import { registerWebStudioSettings, registerWebStudioHooks, checkStudioInboxOnReady, openStudioInbox, openShareLinkDialog, openGmStudioWeb } from "./module/web-studio-sync.mjs";
import { registerCombatPanel, trackerForGM } from "./module/karta-walki.mjs";
import { migrateExistingItems } from "./module/item-data.mjs";

const SYSTEM_ID = "gahla-resurrected";
// Fallback only; the real version is read from system.json in init so the two can never drift.
let VERSION = "0.20.0-beta";
const ACTOR_TYPES = ["character", "minion", "standard", "elite", "boss", "bossPart"];
const ITEM_TYPES = ["weapon", "armor", "talent", "spell", "maneuver", "rune", "powerSource", "equipment"];

console.info(`[Gahla Resurrected] module loaded (${VERSION})`);

function registerHandlebarsHelpers() {
  // Foundry core already ships variadic eq/or/and helpers that core templates rely on
  // (e.g. {{#if (or a b c)}}). Overriding them with 2-argument versions silently broke
  // such expressions, so only define a helper when nothing else has registered it, and keep
  // the fallbacks variadic. The last Handlebars argument is always the options hash.
  const define = (name, fn) => { if (!Handlebars.helpers?.[name]) Handlebars.registerHelper(name, fn); };
  define("eq", (a, b) => a === b);
  define("or", (...args) => args.slice(0, -1).some(Boolean));
  define("and", (...args) => args.slice(0, -1).every(Boolean));
  define("json", obj => JSON.stringify(obj));
  define("join", (value, separator) => Array.isArray(value) ? value.join(typeof separator === "string" ? separator : ", ") : String(value ?? ""));
  define("array", (...args) => args.slice(0, -1));
  define("multiply", (a, b) => Number(a || 0) * Number(b || 0));
}


function registerActorDirectoryCreatorButton() {
  const ActorDirectory = foundry.applications.sidebar?.tabs?.ActorDirectory;
  if (!ActorDirectory) return;
  Hooks.on("renderApplicationV2", (application, element, context) => {
    if (!(application instanceof ActorDirectory)) return;
    // Players without the core "create actor" permission still get the wizard: the GM client
    // creates the Actor for them (module/player-creation.mjs).
    if (!game.user?.isGM && !playerCreatorEnabled()) return;
    const root = element?.querySelector ? element : application.element;
    if (!root?.querySelector || root.querySelector("[data-gahla-character-creator]")) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "gahla-directory-creator";
    button.dataset.gahlaCharacterCreator = "true";
    button.innerHTML = '<i class="fas fa-user-plus"></i><span>Kreator postaci</span>';
    button.title = "Utwórz postać Gahla przez kreator";
    button.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      new GahlaCharacterCreator().render({force:true});
    });

    const encounterButton = document.createElement("button");
    encounterButton.type = "button";
    encounterButton.className = "gahla-directory-creator";
    encounterButton.dataset.gahlaEncounterBuilder = "true";
    encounterButton.innerHTML = '<i class="fas fa-dragon"></i><span>Generator Starć</span>';
    encounterButton.title = "Zbuduj starcie i utwórz gotowych przeciwników";
    encounterButton.addEventListener("click", async event => {
      event.preventDefault();
      event.stopPropagation();
      if (!game.user?.isGM) return ui.notifications.warn("Gahla: Generator Starć jest narzędziem MG.");
      const { GahlaEncounterBuilder } = await import("./module/encounter-builder.mjs");
      new GahlaEncounterBuilder().render({force:true});
    });

    const studioButton = document.createElement("button");
    studioButton.type = "button";
    studioButton.className = "gahla-directory-creator";
    studioButton.dataset.gahlaStudioInbox = "true";
    studioButton.innerHTML = '<i class="fas fa-inbox"></i><span>Web Studio</span>';
    studioButton.title = "Skrzynka zatwierdzeń Gahla Web Studio (zgłoszenia graczy i linki)";
    studioButton.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      if (!game.user?.isGM) return ui.notifications.warn("Gahla: Skrzynka Web Studio jest narzędziem MG.");
      openStudioInbox();
    });

    const createEntry = root.querySelector('[data-action="createEntry"]');
    if (createEntry) {
      if(game.user?.isGM) createEntry.insertAdjacentElement("afterend", studioButton);
      if(game.user?.isGM) createEntry.insertAdjacentElement("afterend", encounterButton);
      createEntry.insertAdjacentElement("afterend", button);
      return;
    }
    const header = root.querySelector(".directory-header, header.directory-header, [data-application-part='header']");
    if (header) { header.append(button); if(game.user?.isGM) { header.append(encounterButton); header.append(studioButton); } return; }
    const footer = root.querySelector(".directory-footer, footer, [data-application-part='footer']");
    if (footer) { footer.append(button); if(game.user?.isGM) { footer.append(encounterButton); footer.append(studioButton); } return; }
    root.prepend?.(button);
  });
}

function registerDocumentSheets() {
  const DocumentSheetConfig = foundry.applications.apps.DocumentSheetConfig;

  // Remove generic core fallbacks for Gahla sub-types when present. Official V14 systems
  // commonly do this before registering their own default sheets. Both candidates are guarded
  // because V14 installations may expose the legacy appv1 fallback in addition to ActorSheetV2.
  const coreActorSheets = [foundry.applications.sheets?.ActorSheetV2, foundry.appv1?.sheets?.ActorSheet].filter(Boolean);
  const coreItemSheets = [foundry.applications.sheets?.ItemSheetV2, foundry.appv1?.sheets?.ItemSheet].filter(Boolean);
  for (const cls of coreActorSheets) {
    try { DocumentSheetConfig.unregisterSheet(foundry.documents.Actor, "core", cls, {types: ACTOR_TYPES}); } catch (err) { console.debug("[Gahla] core Actor sheet not registered", err); }
  }
  for (const cls of coreItemSheets) {
    try { DocumentSheetConfig.unregisterSheet(foundry.documents.Item, "core", cls, {types: ITEM_TYPES}); } catch (err) { console.debug("[Gahla] core Item sheet not registered", err); }
  }

  // Follow the V14 API literally: register against the core Actor/Item document classes.
  // CONFIG.Actor.documentClass may be our subclass, but sheet registration is keyed by the
  // document type itself, not by the system subclass constructor.
  DocumentSheetConfig.registerSheet(foundry.documents.Actor, game.system.id, GahlaActorSheet, {
    types: ACTOR_TYPES,
    makeDefault: true,
    canBeDefault: true,
    canConfigure: true,
    label: "Gahla Resurrected"
  });
  DocumentSheetConfig.registerSheet(foundry.documents.Item, game.system.id, GahlaItemSheet, {
    types: ITEM_TYPES,
    makeDefault: true,
    canBeDefault: true,
    canConfigure: true,
    label: "Gahla Resurrected"
  });
}

function getSheetDiagnostics() {
  const DocumentSheetConfig = foundry.applications.apps.DocumentSheetConfig;
  const actor = {};
  const item = {};
  for (const type of ACTOR_TYPES) actor[type] = DocumentSheetConfig.getSheetClassesForSubType("Actor", type);
  for (const type of ITEM_TYPES) item[type] = DocumentSheetConfig.getSheetClassesForSubType("Item", type);
  const pinnedActors = Array.from(game.actors ?? []).filter(a => String(a.getFlag?.("core", "sheetClass") ?? "").startsWith("core.")).map(a => ({id:a.id,name:a.name,sheetClass:a.getFlag?.("core", "sheetClass")}));
  const pinnedItems = Array.from(game.items ?? []).filter(i => String(i.getFlag?.("core", "sheetClass") ?? "").startsWith("core.")).map(i => ({id:i.id,name:i.name,sheetClass:i.getFlag?.("core", "sheetClass")}));
  return {
    version: VERSION,
    systemId: game.system?.id,
    actorDocumentClass: CONFIG.Actor.documentClass?.name,
    itemDocumentClass: CONFIG.Item.documentClass?.name,
    actor,
    item,
    coreSheetClasses: game.settings?.get?.("core", "sheetClasses") ?? {},
    pinnedActors,
    pinnedItems
  };
}

async function migrateGeneratedNpcHealth() {
  if (!game.user?.isGM) return {updated:0};
  let updated = 0;
  for (const actor of Array.from(game.actors ?? [])) {
    if (!["minion", "standard"].includes(actor?.type)) continue;
    if (!actor.system?.npc?.generated) continue;
    const factor = actor.type === "minion" ? 5 : 10;
    const vitality = Math.max(1, Number(actor.system?.stats?.zyw || 1));
    const nextMax = Math.max(1, Math.round(vitality * factor));
    const oldMax = Math.max(1, Number(actor.system?.combat?.hp?.max || actor.system?.npc?.hpMax || 1));
    const rawValue = Number(actor.system?.combat?.hp?.value);
    const oldValue = Math.max(0, Number.isFinite(rawValue) ? rawValue : oldMax);
    const damageTaken = Math.max(0, oldMax - oldValue);
    const nextValue = Math.max(0, nextMax - damageTaken);
    const alreadyMigrated = oldMax === nextMax
      && Number(actor.system?.npc?.hpMax || 0) === nextMax
      && actor.system?.options?.lingeringWounds === false;
    if (alreadyMigrated) continue;
    await actor.update({
      "system.npc.hpMax": nextMax,
      "system.combat.hp.max": nextMax,
      "system.combat.hp.value": nextValue,
      "system.options.lingeringWounds": false,
      "system.combat.deadly": nextValue <= 0
    });
    updated++;
  }
  if (updated) console.info(`[Gahla Resurrected] migracja HP Płotek/Żołnierzy: ${updated} Actor(ów)`);
  return {updated};
}

async function migrateGeneratedBossProtection() {
  if (!game.user?.isGM) return {updated:0};
  let updated = 0;
  for (const actor of Array.from(game.actors ?? [])) {
    if (actor?.type !== "boss" || !actor.system?.npc?.generated) continue;
    const cap = Number(actor.system?.npc?.singleHitWoundCap || 0);
    const combatLevel = Math.max(1, Math.min(11, Number(actor.system?.npc?.combatLevel || actor.system?.level || 1)));
    if (cap === 3 && Number(actor.system?.npc?.combatLevel || 0) === combatLevel) continue;
    await actor.update({
      "system.npc.singleHitWoundCap": 3,
      "system.npc.combatLevel": combatLevel
    });
    updated++;
  }
  if (updated) console.info(`[Gahla Resurrected] migracja ochrony Bossów: ${updated} Actor(ów)`);
  return {updated};
}


async function migrateTalentBalanceData() {
  if (!game.user?.isGM) return {updated:0,granted:0};
  const defs=new Map(ALL_TALENTS.map(t=>[t.name,t]));
  const items=[
    ...Array.from(game.items ?? []),
    ...Array.from(game.actors ?? []).flatMap(actor=>Array.from(actor.items?.contents ?? actor.items ?? []))
  ];
  let updated=0,granted=0;
  for(const item of items){
    if(item?.type!=="talent" || typeof item.update!=="function") continue;
    const def=defs.get(item.name); if(!def) continue;
    const patch={};
    if(String(item.system?.description||"")!==String(def.description||"")) patch["system.description"]=String(def.description||"");
    if(String(item.system?.requirements||"")!==String(def.requirements||"")) patch["system.requirements"]=String(def.requirements||"");
    if(Number(item.system?.maxLevel||4)!==Number(def.maxLevel||4)) patch["system.maxLevel"]=Number(def.maxLevel||4);
    if(Object.keys(patch).length){ try{await item.update(patch,{gahlaTalentBalanceMigration:true});updated++;}catch(err){console.warn(`[Gahla] nie udało się zsynchronizować talentu ${item.name}`,err);} }
  }
  const meleeDef=defs.get("Walka Wręcz");
  for(const actor of Array.from(game.actors ?? [])){
    if(actor?.type!=="character" || typeof actor.createEmbeddedDocuments!=="function") continue;
    const actorItems=Array.from(actor.items?.contents ?? actor.items ?? []);
    const monk=actorItems.find(i=>i.type==="talent"&&i.name==="Szkolenie Mnicha"&&i.system?.learned);
    const melee=actorItems.find(i=>i.type==="talent"&&i.name==="Walka Wręcz"&&i.system?.learned);
    if(monk&&!melee&&meleeDef){
      await actor.createEmbeddedDocuments("Item",[{name:"Walka Wręcz",type:"talent",system:{category:"archetype",description:meleeDef.description,requirements:"Darmowo z talentu Szkolenie Mnicha",tier:1,level:1,maxLevel:Number(meleeDef.maxLevel||4),costXP:0,learned:true,deity:""}}]);
      granted++;
    }
  }
  if(updated||granted) console.info(`[Gahla Resurrected] migracja balansu talentów: ${updated} zsynchronizowanych, ${granted} darmowych Walka Wręcz.`);
  return {updated,granted};
}

async function repairPinnedCoreSheets() {
  if (!game.user?.isGM) return {actors:0, items:0};
  let actors = 0;
  let items = 0;
  for (const actor of Array.from(game.actors ?? [])) {
    const flag = String(actor.getFlag?.("core", "sheetClass") ?? "");
    if (flag.startsWith("core.") && actor.unsetFlag) { await actor.unsetFlag("core", "sheetClass"); actors++; }
  }
  for (const item of Array.from(game.items ?? [])) {
    const flag = String(item.getFlag?.("core", "sheetClass") ?? "");
    if (flag.startsWith("core.") && item.unsetFlag) { await item.unsetFlag("core", "sheetClass"); items++; }
  }
  if (actors || items) console.info(`[Gahla Resurrected] usunięto przypięcie do core sheet: Actor ${actors}, Item ${items}`);
  return {actors, items};
}

function preferGahlaOverCoreDefaults() {
  // core.sheetClasses is a world setting: only a GM may write it (players got an unhandled rejection).
  if (!game.user?.isGM) return false;
  const DocumentSheetConfig = foundry.applications.apps.DocumentSheetConfig;
  const current = foundry.utils.deepClone?.(game.settings?.get?.("core", "sheetClasses") ?? {}) ?? {};
  let changed = false;
  const actorDefaults = current.Actor ??= {};
  const itemDefaults = current.Item ??= {};
  const gahlaActor = `${game.system.id}.GahlaActorSheet`;
  const gahlaItem = `${game.system.id}.GahlaItemSheet`;
  for (const type of ACTOR_TYPES) {
    const info = DocumentSheetConfig.getSheetClassesForSubType("Actor", type);
    if (!info.defaultClass || String(info.defaultClass).startsWith("core.")) { actorDefaults[type] = gahlaActor; changed = true; }
  }
  for (const type of ITEM_TYPES) {
    const info = DocumentSheetConfig.getSheetClassesForSubType("Item", type);
    if (!info.defaultClass || String(info.defaultClass).startsWith("core.")) { itemDefaults[type] = gahlaItem; changed = true; }
  }
  if (changed) DocumentSheetConfig.updateDefaultSheets(current);
  return changed;
}

/** True for exactly one connected client: the GM selected by automation-runtime's authority(). */
function isPrimaryGM() {
  try { return Boolean(authority()); } catch (_err) { return Boolean(game.user?.isGM); }
}

/**
 * Every historic migration is idempotent and flag-gated per document, but each of them walks the
 * whole world and most unlock + load every world compendium. Running ~20 of them on every GM login
 * was the main source of slow world start-up, so the chain now runs once per system version
 * (or on demand through game.gahla.runMigrations({force:true})).
 */
async function runMigrations({force = false} = {}) {
  if (!isPrimaryGM()) return {ran:false, reason:"not-primary-gm"};
  const current = String(game.system?.version ?? VERSION);
  let stored = "";
  try { stored = String(game.settings.get(SYSTEM_ID, "migrationVersion") ?? ""); } catch (_err) {}
  if (!force && stored === current) return {ran:false, reason:"up-to-date", version:current};
  const started = performance.now();
  const errors = [];
  const step = async (label, fn) => {
    try { await fn(); }
    catch (error) { errors.push(label); console.error(`[Gahla] migracja ${label} nieukończona`, error); }
  };
  ui.notifications?.info?.(`Gahla: migracja danych do ${current}…`);
  await step("0.10 rozwój", migrateDevelopment);
  await step("0.10.0 automatyka", migrateAutomation);
  await step("HP NPC", migrateGeneratedNpcHealth);
  await step("ochrona Bossów", migrateGeneratedBossProtection);
  await step("balans talentów", migrateTalentBalanceData);
  await step("Itemy", migrateExistingItems);
  await step("0.11", migrateCanonical);
  await step("0.11.5", migrateCanon115);
  await step("talenty 0.11.7", migrateTalents117);
  await step("0.11.8", migrate118);
  // 0.11.9 → 0.12.16 were always run as one dependent chain: stop at the first failure.
  await step("0.11.9–0.12.16", async () => {
    await migrate119(); await migrate120(); await migrateSpells122(); await migrate123(); await migrate124();
    await migrate125(); await migrate126(); await migrateSource127(); await migrateLifePaths134();
    await migrateBloodMemory135(); await migrateHands136();
  });
  await step("0.12.37 tokeny postaci", migrateCharacterLinks01237);
  const seconds = ((performance.now() - started) / 1000).toFixed(1);
  if (errors.length) {
    game.gahla.migrationError = errors.join(", ");
    ui.notifications?.error?.(`Gahla: nieukończone migracje (${errors.join(", ")}). Szczegóły w konsoli F12; ponowne uruchomienie świata wznowi pracę.`);
    return {ran:true, ok:false, errors, seconds};
  }
  await game.settings.set(SYSTEM_ID, "migrationVersion", current);
  console.info(`[Gahla Resurrected] migracje zakończone w ${seconds} s (wersja danych ${current}).`);
  return {ran:true, ok:true, seconds, version:current};
}

Hooks.once("init", () => {
  VERSION = game.system?.version ?? VERSION;
  console.info(`[Gahla Resurrected] init start (${VERSION})`);

  // Register sheets first. A later optional integration must never be able to prevent
  // the Gahla character sheet from existing.
  registerDocumentSheets();
  console.info("[Gahla Resurrected] Gahla sheets registered");

  registerHandlebarsHelpers();
  registerViewState130();registerWindowPositions01236();registerCharacterLink01237();registerHands136();registerTutorialLinks();
  registerActorDirectoryCreatorButton();

  CONFIG.Actor.documentClass = GahlaActor;
  CONFIG.Item.documentClass = GahlaItem;
  CONFIG.Combat.documentClass = GahlaCombat;
  CONFIG.Actor.dataModels = Object.fromEntries(ACTOR_TYPES.map(type => [type, GahlaActorData]));
  CONFIG.Item.dataModels = Object.fromEntries(ITEM_TYPES.map(type => [type, GahlaItemData]));

  registerStatusEffects();
  registerSettings();
  registerPlayerCreationSettings();
  game.settings.register(SYSTEM_ID, "migrationVersion", {name:"Gahla — wersja migracji danych", scope:"world", config:false, type:String, default:""});
  registerCombatIntegration();
  registerChatActions();
  registerDefenseHooks();
  registerDevelopmentHooks();
  registerHotbarActions();
  registerSpellHotbar146();
  registerTurn146();
  registerUI147();

  game.gahla = {
    castEmbeddedSpell:castEmbeddedSpell146,
    useEmbeddedManeuver,
    rules: RULES,
    archetypes: ARCHETYPES,
    races: RACES,
    lifePaths: LIFE_PATHS,
    talents: ALL_TALENTS,
    weapons: WEAPONS,
    armors: ARMORS,
    shields: SHIELDS,
    conditions: CONDITIONS,
    elements: ELEMENTS,
    version: VERSION,
    runes: RUNE_TYPES,
    metals: METALS,
    failureTables: FAILURE_TABLES,
    repairSheets: async () => { const cleared = await repairPinnedCoreSheets(); preferGahlaOverCoreDefaults(); return {...cleared, diagnostics:getSheetDiagnostics()}; },
    openSetup: () => new GahlaSetupApp().render({force:true}),
    openCharacterCreator: (options = {}) => new GahlaCharacterCreator(options).render({force:true}),
    openTalentTree: async (actor = game.user?.character ?? null) => {
      const { GahlaTalentTree } = await import("./module/talent-tree.mjs");
      return new GahlaTalentTree({actor}).render({force:true});
    },
    openTracker: async () => {
      if(!trackerForGM())return null;
      const { GahlaInitiativeTracker } = await import("./module/tracker.mjs");
      return new GahlaInitiativeTracker().render({force:true});
    },
    openEncounterBuilder: async () => {
      const { GahlaEncounterBuilder } = await import("./module/encounter-builder.mjs");
      return new GahlaEncounterBuilder().render({force:true});
    },
    openStudioInbox: () => openStudioInbox(),
    openGmStudioWeb: () => openGmStudioWeb(),
    shareActorToStudio: (actor) => openShareLinkDialog(actor),
    executeAction: executeGahlaActorAction,
    openAbilityBuilder: async (options = {}) => {
      try{
        const { GahlaAbilityBuilder } = await import("./module/ability-builder.mjs");
        return await new GahlaAbilityBuilder(options).render({force:true});
      }catch(err){
        console.error("[Gahla] openAbilityBuilder failed",err);
        ui.notifications.error("Gahla: nie udało się otworzyć kreatora zdolności. Szczegóły są w konsoli F12.");
        return null;
      }
    },
    debugSheets: getSheetDiagnostics,
    runMigrations
  };

  registerSessionTools();
  registerWebStudioSettings();
  registerWebStudioHooks();
  registerAutomationHooks();
  registerCanonicalHooks();
  register120();registerSpell122();registerBarrier123();registerHealingPass124();registerCombatPanel();registerCraft120();registerCanon115(); registerTalents117();register118();register119();registerArt119();registerWeaponMaster();registerAura119();registerZones119();

  // Character creation is wizard-first. The cancellable preCreateActor hook is synchronous,
  // so it can stop the blank character document and open our wizard on the next task.
  Hooks.on("preCreateActor", (actor, data, options = {}, userId) => {
    if (actor?.type !== "character") return;
    if (options.gahlaCreator || options.gahlaBypassWizard) return;
    if (actor?.pack || options.fromCompendium || options.keepId) return;
    // Only intercept the blank "Create Actor" dialog. Duplicates, imports and scripted
    // creation arrive with system data or embedded items and must not be swallowed.
    const hasSystemData = data?.system && typeof data.system === "object" && Object.keys(data.system).length > 0;
    const hasItems = Array.isArray(data?.items) && data.items.length > 0;
    if (hasSystemData || hasItems) return;
    if (userId && game.user?.id && userId !== game.user.id) return;
    let enabled = true;
    try { enabled = game.settings.get(SYSTEM_ID, "useCharacterCreator") !== false; } catch (_err) {}
    if (!enabled) return;
    const seedName = actor?.name && actor.name !== "New Actor" ? actor.name : "";
    const folderId = actor?.folder?.id ?? data?.folder ?? null;
    setTimeout(() => new GahlaCharacterCreator({seedName,folderId}).render({force:true}), 0);
    ui.notifications.info("Gahla: tworzenie postaci odbywa się przez Kreator postaci.");
    return false;
  });

  console.info(`[Gahla Resurrected] initialized (${VERSION})`);
});

Hooks.once("ready", async () => {
  // Per-session cleanup (each client clears its own stale defence requests).
  try { await clearStaleDefenseRequests(); } catch (err) { console.warn("[Gahla] czyszczenie próśb o obronę nie powiodło się", err); }
  if (game.user?.isGM) {
    try { await repairPinnedCoreSheets(); } catch (err) { console.warn("[Gahla] naprawa przypiętych arkuszy nie powiodła się", err); }
  }
  try { registerPlayerCreation({openCreator: () => new GahlaCharacterCreator().render({force:true})}); }
  catch (err) { console.warn("[Gahla] kreator dla graczy nie został zarejestrowany", err); }
  try { await runMigrations(); }
  catch (error) { game.gahla.migrationError = error.message; console.error("[Gahla] migracje", error); }
  try { preferGahlaOverCoreDefaults(); } catch (err) { console.warn("[Gahla] ustawienie domyślnych arkuszy nie powiodło się", err); }
  void checkStudioInboxOnReady();
  const diagnostics = getSheetDiagnostics();
  console.debug("[Gahla Resurrected] sheet diagnostics", diagnostics);

  const characterDefault = diagnostics.actor.character?.defaultClass ?? "";
  if (!String(characterDefault).includes("GahlaActorSheet")) {
    console.warn("[Gahla Resurrected] GahlaActorSheet is registered but is not the current default for Actor.character.", diagnostics.actor.character);
  }

  console.info("[Gahla Resurrected] Gotowe. game.gahla.debugSheets() pokazuje diagnostykę arkuszy.");
});
