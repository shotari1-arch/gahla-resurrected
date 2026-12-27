// Kreator postaci dla graczy.
//
// Foundry pozwala tworzyć Aktorów tylko użytkownikom z uprawnieniem „Tworzenie nowych aktorów”
// (domyślnie: Asystent MG i wyżej). Gracz bez tego uprawnienia wypełnia kreator u siebie, a jego
// wybory (draft) trafiają uwierzytelnionym zapytaniem User#query do głównego MG. Klient MG
// ponownie waliduje draft tymi samymi regułami (buildCreation), ustala nadawcę wyłącznie z
// kontekstu serwera (queryOptions.user), tworzy postać z graczem jako właścicielem i przypisuje ją graczowi.
import { buildCreation, finalizeCreation, applyCraftChoice, assignCharacterIfNone, canCreateActorsLocally, CRAFT_TALENT } from "./creator.mjs";
import { authority, authorityUser, authenticatedSender } from "./automation-runtime.mjs";
import { STAT_KEYS, STAT_METHODS, allowedStatMethods, assignRolls, gmStatMethod, registerStartStatSettings, statDraftError, statMethodOf } from "./starting-stats.mjs";

const NS = "gahla-resurrected";
export const CREATE_CHARACTER_QUERY = `${NS}.createCharacter`;
const TIMEOUT_MS = 30000;
const HANDLED_LIMIT = 500;
const handled = new Set();
const LIMITS = {random:[1,10], assign:[1,10], pointbuy:[0,10], manual:[0,99]};

const setting = (key, fallback) => { try { return game.settings.get(NS, key); } catch (_e) { return fallback; } };
export const playerCreatorEnabled = () => setting("playerCharacterCreator", true) !== false;

function registerQueryHandler() {
  globalThis.CONFIG ??= {};
  CONFIG.queries ??= {};
  CONFIG.queries[CREATE_CHARACTER_QUERY] = handleCreateCharacterQuery;
}

export function registerPlayerCreationSettings() {
  registerStartStatSettings();
  registerQueryHandler();
  game.settings.register(NS, "playerCharacterCreator", {
    name: "Gahla — Kreator postaci dla graczy",
    hint: "Każdy gracz może otworzyć Kreator postaci (przycisk w zakładce Aktorzy). Gracz bez uprawnienia „Tworzenie nowych aktorów” wysyła gotową postać do aktywnego MG, który tworzy ją automatycznie i oddaje graczowi.",
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register(NS, "playerCreatorAutoOpen", {
    name: "Gahla — Otwórz kreator nowym graczom",
    hint: "Gdy gracz dołącza do świata i nie ma jeszcze żadnej postaci, kreator otwiera się sam.",
    scope: "world", config: true, type: Boolean, default: true
  });
  game.settings.register(NS, "playerCharacterLimit", {
    name: "Gahla — Limit postaci na gracza",
    hint: "Ile postaci gracz może utworzyć przez MG (liczą się postacie, których jest właścicielem). 0 = bez limitu.",
    scope: "world", config: true, type: Number, default: 0
  });
  game.settings.register(NS, "playerCharacterFolder", {
    name: "Gahla — Folder postaci graczy",
    hint: "Folder w zakładce Aktorzy, do którego trafiają postacie utworzone przez graczy. Puste pole = bez folderu.",
    scope: "world", config: true, type: String, default: "Postacie graczy"
  });
}

/** Player side: send the draft to the primary GM via User#query and wait for the created Actor. */
export async function requestCharacterFromGM(draft, {craftChoice = null} = {}) {
  if (!playerCreatorEnabled()) throw new Error("MG wyłączył kreator postaci dla graczy.");
  const gm = authorityUser();
  if (!gm) throw new Error("Do utworzenia postaci potrzebny jest zalogowany MG (albo uprawnienie „Tworzenie nowych aktorów”).");
  if (typeof gm.query !== "function") throw new Error("Tworzenie postaci przez MG wymaga Foundry VTT V14 (User#query).");
  const requestId = foundry.utils.randomID();
  const response = await gm.query(CREATE_CHARACTER_QUERY, {requestId, draft, craftChoice}, {timeout: TIMEOUT_MS});
  if (!response?.ok || !response.actorId) throw new Error(response?.error || "MG odrzucił postać.");
  const actorId = response.actorId;
  // The createActor broadcast normally arrives before the reply; wait briefly if it does not.
  for (let i = 0; i < 20 && !game.actors.get(actorId); i++) await new Promise(r => setTimeout(r, 100));
  const actor = game.actors.get(actorId);
  if (!actor) throw new Error("Postać została utworzona, ale nie jest jeszcze widoczna. Odśwież zakładkę Aktorzy.");
  return actor;
}

function sanitizeDraft(draft) {
  if (!draft || typeof draft !== "object" || Array.isArray(draft)) throw new Error("Nieprawidłowe dane kreatora.");
  const clean = {};
  for (const [key, value] of Object.entries(draft)) {
    if (key === "rolls") continue;
    if (typeof value === "string") clean[key] = value.slice(0, 200);
    else if (typeof value === "boolean") clean[key] = value;
  }
  clean.name = String(clean.name ?? "").trim().slice(0, 80);
  const method = clean.statMode = statMethodOf(draft);
  clean.manualRolls = false;
  if (!allowedStatMethods({isGM: false}).includes(method)) throw new Error(`MG wybrał inny sposób ustalania cech: ${STAT_METHODS[gmStatMethod()]}.`);
  clean.rolls = {};
  for (const key of ["zyw", ...STAT_KEYS]) {
    const [min, max] = key === "zyw" && ["random", "assign"].includes(method) ? [1, 3] : LIMITS[method];
    const value = Number(draft.rolls?.[key]);
    if (!Number.isInteger(value)) throw new Error("Brak kompletnych rzutów startowych.");
    if (value < min || value > max) throw new Error(`Rzut ${key.toUpperCase()} poza zakresem kości.`);
    clean.rolls[key] = value;
  }
  if (method === "assign") {
    clean.pool = Array.isArray(draft.pool) ? draft.pool.slice(0, 50).map(Number) : [];
    clean.assign = Object.fromEntries(STAT_KEYS.map(k => [k, Number(draft.assign?.[k] ?? NaN)]));
  }
  const problem = statDraftError(clean, {rolls: assignRolls()});
  if (problem) throw new Error(problem);
  if (Array.isArray(draft.drawnTalents)) clean.drawnTalents = draft.drawnTalents.slice(0, 5).map(String);
  clean.rerolls = Math.max(0, Math.trunc(Number(draft.rerolls) || 0));
  return clean;
}

async function playerFolderId() {
  const name = String(setting("playerCharacterFolder", "Postacie graczy") ?? "").trim();
  if (!name) return null;
  const existing = Array.from(game.folders ?? []).find(f => f.type === "Actor" && f.name === name);
  if (existing) return existing.id;
  const folder = await Folder.create({name, type: "Actor"});
  return folder?.id ?? null;
}

const ownedCharacters = userId => Array.from(game.actors ?? []).filter(a => a.type === "character" && Number(a.ownership?.[userId] ?? 0) >= (CONST?.DOCUMENT_OWNERSHIP_LEVELS?.OWNER ?? 3));

/** GM side: validate and create. Returns the new Actor. */
export async function createCharacterForPlayer({userId, draft, craftChoice = null}) {
  if (!playerCreatorEnabled()) throw new Error("MG wyłączył kreator postaci dla graczy.");
  const user = game.users.get(userId);
  if (!user || !user.active) throw new Error("Nieznany lub niepodłączony użytkownik.");
  if (user.isGM) throw new Error("MG tworzy postacie bezpośrednio.");
  const limit = Math.max(0, Number(setting("playerCharacterLimit", 0)) || 0);
  if (limit && ownedCharacters(user.id).length >= limit) throw new Error(`Osiągnięto limit postaci na gracza (${limit}). Poproś MG o zmianę ustawienia.`);
  const clean = sanitizeDraft(draft);
  const built = buildCreation(clean, {folderId: await playerFolderId()});
  if (built.error) throw new Error(built.error);
  if (built.startItems.some(i => i.name === CRAFT_TALENT)) {
    const choice = typeof craftChoice === "string" ? craftChoice.trim() : "";
    if (!choice || choice.length > 80) throw new Error("Rzemieślnik wymaga wybranego fachu.");
    applyCraftChoice(built, choice);
  }
  const actor = await finalizeCreation(built, {ownerId: user.id});
  if (!actor) throw new Error("Tworzenie postaci zostało przerwane.");
  await assignCharacterIfNone(user, actor);
  const esc = foundry.utils.escapeHTML;
  const rolls = Object.entries(clean.rolls).map(([k, v]) => `${k.toUpperCase()} ${v}`).join(", ");
  await ChatMessage.create({
    whisper: Array.from(game.users ?? []).filter(u => u.isGM).map(u => u.id),
    content: `<p><b>Kreator postaci:</b> ${esc(user.name)} utworzył(a) postać „${esc(actor.name)}”.</p><p><small>${esc(STAT_METHODS[clean.statMode])}: ${esc(rolls)}${clean.pool ? `. Pula: ${esc(clean.pool.map(Number).join(", "))}` : ""}${clean.rerolls ? `. Ponowne rzuty: ${Number(clean.rerolls)}` : ""}${built.drawnTalents.length ? `. Wylosowane talenty: ${esc(built.drawnTalents.join(", "))}` : ""}</small></p>`
  });
  return actor;
}

/** Authenticated Foundry V14 CONFIG.queries handler. Never trusts message.userId. */
export async function handleCreateCharacterQuery(message, queryOptions = {}) {
  if (!authority()) return {ok: false, error: "Tworzenie postaci przez MG obsługuje wyłącznie główny MG."};
  if (!message || typeof message !== "object" || Array.isArray(message)) return {ok: false, error: "Nieprawidłowe dane kreatora."};
  const sender = authenticatedSender(queryOptions?.user);
  if (!sender) return {ok: false, error: "Nieznany lub niepodłączony użytkownik."};
  const requestId = typeof message.requestId === "string" && message.requestId.trim() ? message.requestId.trim() : null;
  if (requestId) {
    const key = `${sender.id}:${requestId}`;
    if (handled.has(key)) return {ok: false, error: "To żądanie zostało już przetworzone."};
    if (handled.size >= HANDLED_LIMIT) handled.delete(handled.values().next().value);
    handled.add(key);
  }
  try {
    const actor = await createCharacterForPlayer({
      userId: sender.id,
      draft: message.draft,
      craftChoice: message.craftChoice ?? null
    });
    ui.notifications?.info?.(`Gahla: gracz ${sender.name ?? ""} utworzył postać „${actor.name}”.`);
    return {ok: true, actorId: actor.id};
  } catch (error) {
    console.warn("[Gahla] kreator gracza odrzucony", error);
    return {ok: false, error: error.message};
  }
}

/** Called once in ready: query handler registration and auto-open for players without a character. */
export function registerPlayerCreation({openCreator}) {
  registerQueryHandler();
  if (game.user?.isGM || !playerCreatorEnabled() || setting("playerCreatorAutoOpen", true) === false) return;
  const hasCharacter = Boolean(game.user.character) || Array.from(game.actors ?? []).some(a => a.type === "character" && a.isOwner);
  if (hasCharacter) return;
  if (!canCreateActorsLocally() && !authorityUser()) {
    ui.notifications?.info?.("Gahla: nie masz jeszcze postaci. Kreator postaci zadziała, gdy dołączy MG.");
    return;
  }
  setTimeout(() => openCreator(), 500);
}
