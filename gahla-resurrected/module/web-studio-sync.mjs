import {DialogV2} from "./okna.mjs";
import { calculateActorAbility } from "./ability-automation.mjs";
import { spellItemSystem, maneuverItemSystem } from "./ability-builder.mjs";
import { saveAuraManeuver119 } from "./talent-aura119.mjs";
import { bindManeuverWeapon } from "./ability-import-core.mjs";
import { preparationErrors } from "./canonical-rules.mjs";
import { STAT_METHODS, allowedStatMethods, gmStatMethod, statMethodOf } from "./starting-stats.mjs";
import { growthOffer, talentErrors, teacherRequirement } from "./automation-rules.mjs";
import { buyGrowth, purchaseTalent, requireGM } from "./automation-runtime.mjs";
import { ALL_TALENTS, WEAPONS, ARMORS, SHIELDS } from "./content.mjs";
import { rankCost } from "./talent-ranks.mjs";
import { buildCreation } from "./creator.mjs";
import { validateMagic120, buildMagicItem120 } from "./magic-items120.mjs";
import { buildRules137, createCustom137 } from "./custom137.mjs";
import { createGeneratedEnemyActors } from "./encounter-builder.mjs";
import { saveEncounterTemplate } from "./session-tools.mjs";
import { captureApplicationScroll, restoreApplicationScroll } from "./ui-state.mjs";
import { MIN_KEY_LENGTH, registerStudioKeySetting, studioWorldId, studioKeyEntry, saveStudioKeyEntry, moveLegacyStudioKey } from "./studio-klucz.mjs";
import { registerStudioSyncSetting, studioSyncState, saveStudioSyncState, forgetSyncedActor, assertStudioSyncIdle, sendCharactersInChunks } from "./studio-wysylka.mjs";

const SYSTEM_ID = "gahla-resurrected";
export const DEFAULT_STUDIO_URL = "https://gahla-studio.gahla-resurrected.workers.dev";
const esc = (v) => foundry.utils.escapeHTML(String(v ?? ""));

export const INBOX_CATEGORIES = [
  { key: "all", label: "Wszystkie" },
  { key: "character", label: "Nowe postacie" },
  { key: "spell", label: "Czary i cuda" },
  { key: "maneuver", label: "Manewry" },
  { key: "loadout", label: "Ekwipunek i przygotowanie" },
  { key: "xp", label: "Rozwój (EXP)" },
  { key: "gm_tool", label: "Strefa MG" }
];

const CATEGORY_LABELS = Object.fromEntries(INBOX_CATEGORIES.map((c) => [c.key, c.label]));
const syncTimers = new Map();

function randomHex(bytes = 24) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function registerWebStudioSettings() {
  game.settings.register(SYSTEM_ID, "studioUrl", {
    name: "Gahla Web Studio — adres URL",
    hint: "Adres strony i API Gahla Web Studio na Cloudflare Workers.",
    scope: "world",
    config: true,
    type: String,
    default: DEFAULT_STUDIO_URL
  });
  game.settings.register(SYSTEM_ID, "studioWorldId", {
    name: "Gahla Web Studio — ID świata",
    hint: "Unikalny identyfikator tego świata w chmurze (generowany automatycznie przy pierwszym użyciu).",
    scope: "world",
    config: true,
    type: String,
    default: ""
  });
  registerStudioKeySetting();
  registerStudioSyncSetting();
  game.settings.registerMenu(SYSTEM_ID, "studioKey", {
    name: "Gahla Web Studio — klucz MG",
    label: "Klucz MG",
    hint: "Klucz jest zapisany tylko w tej przeglądarce. Tutaj go skopiujesz na inne urządzenie, wkleisz albo wymienisz.",
    icon: "fas fa-key",
    type: StudioKeyMenu,
    restricted: true
  });
  game.settings.register(SYSTEM_ID, "studioAutoSync", {
    name: "Gahla Web Studio — automatyczna synchronizacja postaci",
    hint: "Automatycznie wysyła aktualny stan udostępnionych postaci graczy do Web Studio po zmianach na karcie.",
    scope: "world",
    config: true,
    type: Boolean,
    default: true
  });
}

export function studioBaseUrl() {
  const raw = String(game.settings?.get?.(SYSTEM_ID, "studioUrl") || DEFAULT_STUDIO_URL).trim();
  return raw.replace(/\/+$/, "") || DEFAULT_STUDIO_URL;
}

function newWorldId() {
  return `world-${(game.world?.id || "gahla").replace(/[^A-Za-z0-9_-]/g, "")}-${randomHex(6)}`;
}

function initStudioWorld(worldId, gmKey) {
  return studioApi("/api/gm/world/init", {
    method: "POST",
    body: { worldId, gmKey, worldName: game.world?.title || "Gahla Resurrected" },
    worldId,
    gmKey
  });
}

export async function ensureStudioCredentials() {
  requireGM();
  let worldId = studioWorldId();
  let gmKey = studioKeyEntry(worldId).key;
  if (worldId && !gmKey) {
    throw new Error("W tej przeglądarce nie ma klucza MG do tego świata. Skopiuj go z urządzenia, na którym działa, i wklej w ustawieniach systemu pod „Klucz MG”. Możesz tam też założyć nowe połączenie.");
  }
  if (!worldId) {
    worldId = newWorldId();
    gmKey = randomHex(32);
    await saveStudioKeyEntry(worldId, { key: gmKey });
    await game.settings.set(SYSTEM_ID, "studioWorldId", worldId);
  }
  const initRes = await initStudioWorld(worldId, gmKey);
  return { worldId, inviteCode: initRes.inviteCode, baseUrl: studioBaseUrl() };
}

async function studioApi(path, { method = "GET", body = null, worldId = null, gmKey = null, timeout = 0 } = {}) {
  const baseUrl = studioBaseUrl();
  const wid = worldId || studioWorldId();
  const key = gmKey || studioKeyEntry(wid).key;
  let res;
  try {
    res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(wid ? { "X-Gahla-World-Id": wid } : {}),
        ...(key ? { "X-Gahla-Gm-Key": key } : {})
      },
      body: body ? JSON.stringify(body) : null,
      ...(timeout ? { signal: AbortSignal.timeout(timeout) } : {})
    });
  } catch {
    throw new Error("Brak połączenia z Web Studio. Sprawdź internet i adres Web Studio w ustawieniach systemu, potem spróbuj ponownie.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Błąd Web Studio (${res.status})`), { status: res.status });
  return data;
}

const refused = (err) => [401, 403, 404, 405].includes(err?.status);

/**
 * Wymienia klucz na serwerze. Nowy klucz jest zapisany przed wysłaniem, więc zerwane połączenie
 * w trakcie wymiany nie odcina MG: następna próba sprawdza, czy serwer już go przyjął.
 */
export async function rotateStudioKey() {
  requireGM();
  const worldId = studioWorldId();
  const entry = studioKeyEntry(worldId);
  if (!entry.key) throw new Error("W tej przeglądarce nie ma klucza MG, który można wymienić.");
  const next = entry.next || randomHex(32);
  await saveStudioKeyEntry(worldId, { ...entry, next });
  try {
    await studioApi("/api/gm/key/rotate", { method: "POST", body: { newGmKey: next }, worldId, gmKey: entry.key });
  } catch (err) {
    if (!refused(err)) throw err;
    try { await studioApi("/api/gm/state", { worldId, gmKey: next }); }
    catch (check) { throw refused(check) ? err : check; }
  }
  await saveStudioKeyEntry(worldId, { key: next });
}

/** Nowe ID świata i nowy klucz. Gdy wysyłka postaci się nie uda, połączenie zostaje, a wynik ma pole error. Stary klucz pasuje już tylko do porzuconego zapisu, z którego Foundry nie korzysta. */
export async function createStudioConnection() {
  requireGM();
  assertStudioSyncIdle();
  const oldId = studioWorldId();
  const worldId = newWorldId();
  const key = randomHex(32);
  await initStudioWorld(worldId, key);
  await saveStudioKeyEntry(worldId, { key });
  await game.settings.set(SYSTEM_ID, "studioWorldId", worldId);
  if (oldId) {
    await saveStudioKeyEntry(oldId, null);
    await saveStudioSyncState(oldId, null);
  }
  const shared = Array.from(game.actors ?? []).filter((a) => a.type === "character" && a.flags?.[SYSTEM_ID]?.studioShared);
  try { return await sendCharacters(shared, true); }
  catch (error) { return { count: error.count ?? 0, total: shared.length, tooLarge: [], error }; }
}

async function offerStudioConnection(reason) {
  const choice = await DialogV2.wait({
    window: { title: "Web Studio: nowe połączenie", resizable: true },
    content: `<p>${esc(reason)}</p>
      <p>Nowe połączenie nadaje światu nowe ID i nowy klucz. Udostępnione postacie zostaną wysłane ponownie.</p>
      <p><b>Co zrobić przed i po:</b></p>
      <ul>
        <li>Najpierw rozpatrz zgłoszenia w Skrzynce Web Studio. Nie przejdą do nowego połączenia.</li>
        <li>Biblioteka zapisana na stronie w Strefie MG też nie przejdzie.</li>
        <li>Potem wyślij graczom nowe linki do postaci. Stare pokazują tylko dawny stan.</li>
      </ul>`,
    buttons: [
      { action: "create", label: "Załóż nowe połączenie", icon: "fas fa-link" },
      { action: "later", label: "Później", default: true }
    ],
    rejectClose: false
  });
  if (choice !== "create") return false;
  const res = await createStudioConnection();
  ui.notifications.info(`Web Studio ma nowe połączenie. Stary klucz już do niego nie pasuje. Wysłano ponownie postacie: ${res.count} z ${res.total}. Wyślij graczom nowe linki.`, { permanent: true });
  if (res.error) ui.notifications.warn(`Gahla Web Studio: ${res.error.message}`, { permanent: true });
  warnTooLarge(res);
  return true;
}

async function rotateOrOffer() {
  try {
    await rotateStudioKey();
    ui.notifications.info("Wymieniono klucz MG do Web Studio. Stary klucz przestał działać.");
    return true;
  } catch (err) {
    if (!refused(err)) throw err;
    return offerStudioConnection("Klucz MG tego świata trzeba wymienić, ale serwer Web Studio nie wykonał wymiany. Stary klucz może nadal działać.");
  }
}

/** Przy starcie świata: klucz z ustawień świata trafia do przeglądarki MG i od razu jest wymieniany. */
export async function secureStudioKey() {
  if (!game.user?.isGM) return;
  const active = game.users?.activeGM;
  if (active && active.id !== game.user.id) return;
  try {
    await moveLegacyStudioKey();
    if (!studioKeyEntry().leaked) return;
    if (!await rotateOrOffer()) ui.notifications.warn("Klucz MG do Web Studio nie jest jeszcze wymieniony. Gracze mogli go odczytać. Przypomnienie wróci przy następnym uruchomieniu świata.", { permanent: true });
  } catch (err) {
    console.error("[Gahla Web Studio] wymiana klucza MG", err);
    ui.notifications.warn(`Nie udało się zabezpieczyć klucza MG do Web Studio: ${err.message}`, { permanent: true });
  }
}

async function copyText(text) {
  if (game.clipboard?.copyPlainText) await game.clipboard.copyPlainText(text);
  else await navigator.clipboard.writeText(text);
}

function bindCopyButtons(dialog, values) {
  const root = dialog?.element ?? dialog;
  for (const button of root?.querySelectorAll?.("[data-gahla-copy]") ?? []) button.addEventListener("click", async () => {
    try { await copyText(values[button.dataset.gahlaCopy]); ui.notifications.info("Skopiowano do schowka."); }
    catch { ui.notifications.warn("Przeglądarka nie pozwoliła skopiować tekstu."); }
  });
}

const copyButton = (name, label) => `<button type="button" data-gahla-copy="${esc(name)}"><i class="fas fa-copy"></i> ${esc(label)}</button>`;

export async function openStudioKeyDialog() {
  requireGM();
  const worldId = studioWorldId();
  if (!worldId) return ui.notifications.info("Ten świat nie jest jeszcze połączony z Web Studio. Klucz powstanie przy pierwszym otwarciu Skrzynki Web Studio.");
  const { key } = studioKeyEntry(worldId);
  try {
    const result = await DialogV2.wait({
      window: { title: "Web Studio: klucz MG", resizable: true },
      content: `<p>${key ? "Klucz MG jest zapisany w tej przeglądarce. Inny MG albo inne urządzenie potrzebuje jego kopii." : "W tej przeglądarce nie ma klucza MG. Wklej go z urządzenia, na którym działa, albo załóż nowe połączenie."}</p>
        <label>Klucz MG<input type="password" name="gmKey" autocomplete="new-password" placeholder="${key ? "Zapisany. Wklej inny, żeby go zastąpić" : "Wklej klucz"}"></label>
        ${key ? copyButton("key", "Kopiuj klucz") : ""}`,
      render: (_event, dialog) => bindCopyButtons(dialog, { key }),
      buttons: [
        { action: "save", label: "Zapisz wklejony klucz", icon: "fas fa-save", default: true, callback: (_event, button) => ({ gmKey: button.form.elements.gmKey.value }) },
        ...(key ? [{ action: "rotate", label: "Wymień klucz", icon: "fas fa-rotate" }] : []),
        { action: "connect", label: "Nowe połączenie", icon: "fas fa-link" }
      ],
      rejectClose: false
    });
    if (result === "rotate") return await rotateOrOffer();
    if (result === "connect") return await offerStudioConnection("Tego użyj, gdy klucz zaginął albo mógł trafić w niepowołane ręce.");
    if (!result?.gmKey) return;
    const gmKey = String(result.gmKey).trim();
    if (gmKey.length < MIN_KEY_LENGTH) return ui.notifications.warn("To nie wygląda na klucz MG. Skopiuj go w całości.");
    await studioApi("/api/gm/state", { worldId, gmKey });
    await saveStudioKeyEntry(worldId, { key: gmKey });
    ui.notifications.info("Zapisano klucz MG w tej przeglądarce.");
  } catch (err) {
    ui.notifications.error(`Gahla Web Studio: ${err.message}`);
  }
}

/** Pozycja w ustawieniach systemu, która otwiera okno klucza. */
class StudioKeyMenu extends foundry.applications.api.ApplicationV2 {
  async render() { await openStudioKeyDialog(); return this; }
}

export function serializeActorSnapshot(actor) {
  const sys = actor.system?.toObject ? actor.system.toObject(false) : structuredClone(actor.system || {});
  // Preserve prepared derived values so the Web Studio shows identical derived numbers
  sys.derived = structuredClone(actor.system?.derived || {});
  const items = Array.from(actor.items?.contents ?? actor.items ?? []).map((it) => ({
    id: it.id,
    _id: it.id,
    name: it.name,
    type: it.type,
    img: it.img,
    system: it.system?.toObject ? it.system.toObject(false) : structuredClone(it.system || {}),
    flags: structuredClone(it.flags || {})
  }));
  return {
    id: actor.id,
    name: actor.name,
    type: actor.type,
    system: sys,
    flags: { [SYSTEM_ID]: structuredClone(actor.flags?.[SYSTEM_ID] || {}) },
    items
  };
}

export async function pushActorSnapshot(actor, { rotateToken = false, markShared = true } = {}) {
  requireGM();
  if (!actor || actor.type !== "character") throw new Error("Do Web Studio można wysłać tylko postać gracza.");
  await ensureStudioCredentials();
  const res = await studioApi("/api/gm/snapshot", {
    method: "POST",
    body: {
      actorId: actor.id,
      actorName: actor.name,
      rotateToken,
      systemVersion: String(game.system?.version || "0.12.42-beta"),
      snapshot: serializeActorSnapshot(actor)
    }
  });
  if (markShared && !actor.flags?.[SYSTEM_ID]?.studioShared) {
    await actor.setFlag(SYSTEM_ID, "studioShared", true);
  }
  await forgetSyncedActor(studioWorldId(), actor.id);
  const link = `${studioBaseUrl()}/#token=${res.playerToken}`;
  return { ...res, link };
}

export async function syncAllCharactersToStudio({ createMissing = false } = {}) {
  requireGM();
  await ensureStudioCredentials();
  const chars = Array.from(game.actors ?? []).filter((a) => a.type === "character" && (createMissing || a.flags?.[SYSTEM_ID]?.studioShared));
  return sendCharacters(chars, createMissing);
}

/** Dokańcza przerwaną wysyłkę: te same postacie, bez tych, które serwer już potwierdził. */
export async function resumeStudioSync() {
  requireGM();
  const state = studioSyncState(studioWorldId());
  if (!state) return { count: 0, total: 0, tooLarge: [] };
  await ensureStudioCredentials();
  const ids = new Set(state.ids);
  return sendCharacters(Array.from(game.actors ?? []).filter((a) => ids.has(a.id)), state.createMissing);
}

async function sendCharacters(actors, createMissing) {
  const worldId = studioWorldId();
  const progress = progressNotice();
  try {
    return await sendCharactersInChunks({
      worldId,
      actors,
      createMissing,
      serialize: serializeActorSnapshot,
      onProgress: progress.update,
      send: (characters) => studioApi("/api/gm/snapshot/bulk", {
        method: "POST",
        worldId,
        timeout: 60000,
        body: { createMissing, systemVersion: String(game.system?.version || "0.12.42-beta"), characters }
      })
    });
  } finally {
    progress.close();
  }
}

/** Pasek postępu. Błąd samego powiadomienia nie może przerwać wysyłki. */
function progressNotice() {
  let notice = null;
  return {
    update: (ready, total) => {
      const message = `Web Studio: wysłano ${ready} z ${total} postaci. Nie zamykaj Foundry.`;
      try {
        notice ??= ui.notifications.info(message, { progress: true });
        notice?.update?.({ pct: total ? ready / total : 1, message });
      } catch (err) { console.debug("[Gahla Web Studio] pasek postępu", err.message); }
    },
    close: () => {
      try { if (notice) ui.notifications.remove?.(notice); } catch { /* powiadomienie zniknęło samo */ }
    }
  };
}

function warnTooLarge({ tooLarge }) {
  if (tooLarge?.length) ui.notifications.warn(`Za duże, żeby wysłać do Web Studio (ponad 512 KB): ${tooLarge.join(", ")}. Skróć opisy i notatki na karcie.`, { permanent: true });
}

export async function syncPartyRosterToStudio() {
  requireGM();
  const creds = await ensureStudioCredentials();
  const party = Array.from(game.actors ?? [])
    .filter((a) => a.type === "character")
    .map((a) => ({
      id: a.id,
      name: a.name,
      level: Number(a.system?.level || 1),
      tier: Number(a.system?.derived?.tier || 1),
      speedBase: Number(a.system?.derived?.speedBase || a.system?.stats?.sz || 7),
      archetype: String(a.system?.archetype || "")
    }));
  await studioApi("/api/gm/party", { method: "POST", body: { party } });
  return { ...creds, partyCount: party.length };
}

/** Jednorazowy token z serwera albo null, gdy serwer nie zna jeszcze takiego logowania. */
async function requestLoginToken() {
  let data;
  try { data = await studioApi("/api/gm/login-token", { method: "POST" }); }
  catch (err) { if ([404, 405].includes(err.status)) return null; throw err; }
  const token = String(data.loginToken || "");
  const { key } = studioKeyEntry();
  if (!/^[A-Za-z0-9_-]{32,}$/.test(token) || token.includes(key)) throw new Error("Serwer Web Studio zwrócił niepoprawny token logowania.");
  return token;
}

/** Klucz MG nigdy nie trafia do adresu. Bez tokenu MG loguje się na stronie, wklejając dane z tego okna. */
async function openManualLogin(info) {
  const { key } = studioKeyEntry(info.worldId);
  let opened = false;
  await DialogV2.wait({
    window: { title: "Strefa MG: logowanie", resizable: true },
    content: `<p>Jeśli ta przeglądarka jest już zalogowana do Strefy MG, wystarczy otworzyć stronę.</p>
      <p>Przy pierwszym logowaniu rozwiń na stronie „Ręczne logowanie MG” i wklej tam oba teksty. To okno zostaje otwarte.</p>
      <p><button type="button" data-gahla-open><i class="fas fa-arrow-up-right-from-square"></i> Otwórz Strefę MG</button></p>
      <p>${copyButton("worldId", "Kopiuj World ID")} ${copyButton("key", "Kopiuj klucz MG")}</p>`,
    render: (_event, dialog) => {
      bindCopyButtons(dialog, { worldId: info.worldId, key });
      (dialog?.element ?? dialog)?.querySelector?.("[data-gahla-open]")?.addEventListener("click", () => {
        opened = true;
        window.open(`${info.baseUrl}/`, "_blank", "noopener");
      });
    },
    buttons: [{ action: "close", label: "Zamknij", default: true }],
    rejectClose: false
  });
  return opened;
}

export async function openGmStudioWeb() {
  requireGM();
  const info = await syncPartyRosterToStudio();
  const token = await requestLoginToken();
  if (token) window.open(`${info.baseUrl}/#gm-login=${token}`, "_blank", "noopener");
  else if (!await openManualLogin(info)) return info;
  ui.notifications.info(`Otwarto Strefę MG w przeglądarce (wysłano ${info.partyCount} postaci drużyny).`);
  return info;
}

export async function openShareLinkDialog(actor) {
  requireGM();
  if (!actor || actor.type !== "character") {
    return ui.notifications.warn("Link Web Studio można wygenerować wyłącznie dla postaci gracza.");
  }
  try {
    const info = await pushActorSnapshot(actor);
    const esc = foundry.utils.escapeHTML;
    const choice = await DialogV2.wait({
      window: { title: `Gahla Web Studio — link dla ${actor.name}`, resizable: true },
      content: `
        <p>Stan postaci <b>${esc(actor.name)}</b> został wysłany do Web Studio.</p>
        <p>Wyślij poniższy prywatny link graczowi (daje dostęp wyłącznie do tej postaci):</p>
        <input type="text" readonly value="${esc(info.link)}" style="width:100%;padding:6px;margin:6px 0;font-family:monospace" onclick="this.select()">
        <p><small>Wszystkie propozycje gracza (czary, manewry, ekwipunek, EXP) trafią do Skrzynki Web Studio i tam czekają na decyzję MG.</small></p>
      `,
      buttons: [
        { action: "copy", label: "Kopiuj link postaci", icon: "fas fa-copy", default: true },
        { action: "rotate", label: "Nowy link (stary przestanie działać)", icon: "fas fa-rotate" },
        { action: "close", label: "Zamknij" }
      ],
      rejectClose: false
    });
    if (choice === "copy") {
      await navigator.clipboard?.writeText?.(info.link);
      ui.notifications.info(`Skopiowano link Web Studio dla ${actor.name}.`);
    } else if (choice === "rotate") {
      const next = await pushActorSnapshot(actor, { rotateToken: true });
      await navigator.clipboard?.writeText?.(next.link);
      ui.notifications.info(`Wygenerowano i skopiowano nowy link dla ${actor.name}. Poprzedni link przestał działać.`);
    }
  } catch (err) {
    console.error("[Gahla Web Studio] share link", err);
    ui.notifications.error(`Gahla Web Studio: ${err.message}`);
  }
}

/**
 * Pure Foundry-side validation of an untrusted submission from the Web Studio.
 * Never trusts client-computed numbers; always recalculates against the live Actor.
 */
export function validateStudioSubmission(sub, actorsLookup = game.actors) {
  const errors = [];
  const warnings = [];
  const details = [];
  const category = sub.category;
  const payload = sub.payload || {};

  if (category === "character") {
    const built = buildCreation(payload.draft || {});
    if (built.error) {
      errors.push(built.error);
    } else {
      const d = payload.draft;
      details.push(`Rasa: ${d.species}, Archetyp: ${d.archetype}, Ścieżka: ${d.lifePath}`);
      details.push(`Cechy startowe: ${STAT_METHODS[statMethodOf(d)]}`);
      if (!allowedStatMethods({ isGM: false }).includes(statMethodOf(d))) warnings.push(`Dla graczy obowiązuje inny sposób ustalania cech: ${STAT_METHODS[gmStatMethod()]}.`);
      details.push(`Przedmioty startowe: ${built.startItems.length}`);
    }
    return { ok: errors.length === 0, errors, warnings, details, built: errors.length ? null : built };
  }

  if (category === "gm_tool") {
    const gmKind = payload.gmKind || sub.gmKind;
    const targetActor = payload.targetActorId
      ? (actorsLookup?.get ? actorsLookup.get(payload.targetActorId) : Array.from(actorsLookup ?? []).find((a) => a.id === payload.targetActorId))
      : null;
    if (gmKind === "gm_encounter") {
      const entries = Array.isArray(payload.entries) ? payload.entries : [];
      if (!entries.length) errors.push("Starcie nie zawiera żadnych przeciwników.");
      const total = entries.reduce((s, e) => s + Number(e.count || 1), 0);
      details.push(`Nazwa starcia: ${payload.name || "Starcie"} (${total} przeciwników)`);
      for (const e of entries.slice(0, 6)) {
        details.push(`${e.name} ×${e.count} (${e.categoryLabel || e.category}, poziom ${e.stats?.combatLevel || 1}, cechy: ${e.tags?.length || 0})`);
      }
      details.push("Po zatwierdzeniu przeciwnicy trafią do folderu „Gahla — Przeciwnicy”, a starcie do zapisanych szablonów.");
      return { ok: errors.length === 0, errors, warnings, details, gmKind, entries, name: payload.name || "Starcie", partyIds: payload.partyIds || [], partyCount: Number(payload.partyCount || 1) };
    }
    if (gmKind === "gm_item") {
      const draft = payload.draft;
      if (!draft) return { ok: false, errors: ["Brak danych przedmiotu."], warnings, details };
      const errs = validateMagic120(draft, { creating: true });
      errors.push(...errs);
      details.push(`Przedmiot: ${draft.name} (Tier ${draft.tier}, ${(draft.aspects || []).length} aspektów)`);
      details.push(`Odbiorca: ${targetActor ? `Postać ${targetActor.name}` : "Biblioteka MG (folder: Gahla — Skarby MG)"}`);
      return { ok: errors.length === 0, errors, warnings, details, gmKind, draft, targetActor };
    }
    if (gmKind === "gm_talent") {
      const draft = payload.draft;
      if (!draft || !String(draft.name || "").trim()) return { ok: false, errors: ["Brak nazwy talentu / efektu."], warnings, details };
      try {
        const rules = buildRules137(draft.values || {}, draft.presets || [], Number(draft.tier || 1));
        details.push(`Typ: ${draft.kind}, Tier ${draft.tier}, Modyfikatory: ${rules.length}`);
        if (draft.secondaryArchetype) details.push(`Nadaje drugi archetyp: ${draft.secondaryArchetype} (${draft.secondaryMode || "half"})`);
        details.push(`Odbiorca: ${targetActor ? `Postać ${targetActor.name}` : "Biblioteka MG (folder: Gahla — Talenty MG)"}`);
        if (["buff", "debuff"].includes(draft.kind) && !targetActor) errors.push("Efekt ActiveEffect (Błogosławieństwo/Klątwa) wymaga wybranej postaci gracza.");
        return { ok: errors.length === 0, errors, warnings, details, gmKind, draft, rules, targetActor };
      } catch (e) {
        return { ok: false, errors: [e.message], warnings, details };
      }
    }
    return { ok: false, errors: [`Nieznany typ pakietu Strefy MG: ${gmKind}`], warnings, details };
  }

  const actor = actorsLookup?.get ? actorsLookup.get(sub.actorId) : Array.from(actorsLookup ?? []).find((a) => a.id === sub.actorId);
  if (!actor) {
    return { ok: false, errors: ["Nie znaleziono tej postaci w bieżącym świecie Foundry."], warnings, details };
  }

  if (category === "spell") {
    const rawState = payload.state;
    if (!rawState || typeof rawState !== "object") return { ok: false, errors: ["Brak danych konstrukcji czaru."], warnings, details };
    if ((Array.isArray(rawState.gmCustom) && rawState.gmCustom.length > 0) || Number(rawState.customCost || 0) !== 0) {
      errors.push("Zgłoszenie zawiera GM Custom / własny koszt — takie efekty wymagają utworzenia bezpośrednio przez MG.");
    }
    const safeState = { ...rawState, mode: "spell", gmCustom: [], customCost: 0 };
    delete safeState.calculated;
    delete safeState.scroll; // Zwoje wydaje MG.
    const calc = calculateActorAbility(safeState, actor, { customRiskApproval: null });
    if (!calc.valid) errors.push(...calc.errors);
    warnings.push(...(calc.warnings || []));
    const existingItem = payload.itemId ? actor.items?.get?.(payload.itemId) || Array.from(actor.items ?? []).find((i) => i.id === payload.itemId) : null;
    if (payload.itemId && !existingItem) warnings.push("Pierwotny przedmiot nie istnieje już na karcie — zostanie utworzony jako nowy.");
    details.push(existingItem ? `Aktualizacja istniejącego czaru „${existingItem.name}” (makro na pasku pozostanie aktywne)` : "Nowy przedmiot czaru / cudu");
    details.push(`${safeState.spellClass} T${safeState.tier}, Złożoność ${calc.complexityCost}/${calc.maxCost}, ${calc.op} OP`);
    return { ok: errors.length === 0, errors, warnings, details, actor, safeState, calc, existingItem };
  }

  if (category === "maneuver") {
    const rawState = payload.state;
    if (!rawState || typeof rawState !== "object") return { ok: false, errors: ["Brak danych konstrukcji manewru."], warnings, details };
    if ((Array.isArray(rawState.gmCustom) && rawState.gmCustom.length > 0) || Number(rawState.customCost || 0) !== 0) {
      errors.push("Zgłoszenie zawiera GM Custom — wymaga utworzenia przez MG.");
    }
    const items = Array.from(actor.items?.contents ?? actor.items ?? []);
    const weapon = items.find((i) => i.id === rawState.weaponId && i.type === "weapon" && i.system?.equipped)
      || items.find((i) => i.type === "weapon" && i.system?.equipped && i.name === rawState.w_name);
    if (!weapon) return { ok: false, errors: ["Wskazana broń nie jest obecnie wyposażona na postaci."], warnings, details };
    let safeState;
    try {
      safeState = bindManeuverWeapon({ ...rawState, mode: "maneuver", gmCustom: [], customCost: 0 }, weapon);
      delete safeState.calculated;
    } catch (e) {
      return { ok: false, errors: [e.message], warnings, details };
    }
    const existingItem = payload.itemId ? items.find((i) => i.id === payload.itemId && i.type === "maneuver") : null;
    safeState.reservationItemId = existingItem?.id || "";
    const calc = calculateActorAbility(safeState, actor);
    if (!calc.valid) errors.push(...calc.errors);
    if (!calc.balanced || !calc.hasModification) errors.push("Manewr nie jest dokładnie zbilansowany.");
    warnings.push(...(calc.warnings || []));
    details.push(existingItem ? `Aktualizacja manewru „${existingItem.name}” (makro zachowane)` : "Nowy manewr");
    details.push(`Broń: ${weapon.name}, ${calc.finalDmg}k10, ${calc.finalOp} OP, Gwiazdki ${calc.stars}/${calc.totalPaid}`);
    return { ok: errors.length === 0, errors, warnings, details, actor, safeState, calc, existingItem };
  }

  if (category === "loadout") {
    const preparedIds = Array.isArray(payload.preparedIds) ? payload.preparedIds : [];
    const equippedIds = Array.isArray(payload.equippedIds) ? payload.equippedIds : [];
    const newItems = Array.isArray(payload.newItems) ? payload.newItems : [];
    const prepErrs = preparationErrors(actor, preparedIds);
    errors.push(...prepErrs);
    const ownedIds = new Set(Array.from(actor.items?.contents ?? actor.items ?? []).map((i) => i.id));
    for (const id of [...preparedIds, ...equippedIds]) {
      if (!ownedIds.has(id)) warnings.push(`Pominięto nieistniejący przedmiot (${id}).`);
    }
    details.push(`Przygotowane zdolności: ${preparedIds.length}`);
    details.push(`Założone elementy ekwipunku: ${equippedIds.length}`);
    if (newItems.length) {
      details.push(`Nowe przedmioty z katalogu do dodania: ${newItems.map((x) => x.name).join(", ")}`);
      warnings.push("Zatwierdzenie doda wskazane przedmioty z katalogu do ekwipunku postaci (sprawdź rozliczenie Sakwy z graczem).");
    }
    return { ok: errors.length === 0, errors, warnings, details, actor, preparedIds, equippedIds, newItems };
  }

  if (category === "xp") {
    const growthStats = Array.isArray(payload.growthStats) ? payload.growthStats : [];
    const talents = Array.isArray(payload.talents) ? payload.talents : [];
    const xpNow = Number(actor.system?.xp || 0);
    let totalCost = 0;
    if (growthStats.length > 0) {
      const offer = growthOffer(actor);
      const unique = new Set(growthStats);
      if (unique.size !== offer.count) errors.push(`Rozwój cech wymaga dokładnie ${offer.count} różnych cech.`);
      for (const k of unique) {
        if (!offer.choices.some((c) => c.key === k)) errors.push(`Cecha ${k.toUpperCase()} nie może zostać teraz rozwinięta.`);
      }
      totalCost += offer.cost;
      details.push(`Rozwój cech (${growthStats.map((k) => k.toUpperCase()).join(", ")}) — 50 EXP`);
    }
    for (const req of talents) {
      const def = ALL_TALENTS.find((t) => t.name === req.name);
      if (!def) { errors.push(`Nieznany talent: ${req.name}`); continue; }
      const teacher = Boolean(req.teacher);
      const tErrs = talentErrors(actor, def, Number(req.rank), { purchase: true, teacher, requirementMet: true });
      if (tErrs.length) errors.push(`${def.name}: ${tErrs.join("; ")}`);
      const lesson = Number(req.rank) === 1 ? teacherRequirement(def, actor) : null;
      if (lesson?.other && !teacher) warnings.push(`${def.name} wymaga: ${lesson.text}. Zatwierdzenie potwierdza ten warunek.`);
      const cost = rankCost(def, Number(req.rank), teacher);
      totalCost += cost;
      details.push(`Talent: ${def.name} R${req.rank}${teacher ? " (nauczyciel ×0,5)" : ""} — ${cost} EXP`);
    }
    if (totalCost === 0) errors.push("Plan rozwoju nie zawiera żadnych zakupów.");
    if (totalCost > xpNow) errors.push(`Brak wystarczającego EXP (potrzeba ${totalCost}, postać ma ${xpNow}).`);
    return { ok: errors.length === 0, errors, warnings, details, actor, growthStats, talents, totalCost };
  }

  return { ok: false, errors: [`Nieobsługiwana kategoria: ${category}`], warnings, details };
}

export async function applyStudioSubmission(sub) {
  requireGM();
  const v = validateStudioSubmission(sub);
  if (!v.ok) throw new Error(`Odrzucono przez walidator Foundry: ${v.errors.join("; ")}`);

  if (sub.category === "character") {
    const { actorData, startItems } = v.built;
    const created = await Actor.create(actorData, { gahlaCreator: true });
    if (startItems.length) await created.createEmbeddedDocuments("Item", startItems);
    await pushActorSnapshot(created).catch(() => {});
    return { actor: created, message: `Utworzono nową postać: ${created.name}` };
  }

  if (sub.category === "gm_tool") {
    const ensureItemFolder = async (name) => {
      let f = game.folders.find((x) => x.type === "Item" && x.name === name && !x.folder);
      if (!f) f = await Folder.create({ name, type: "Item" });
      return f;
    };
    if (v.gmKind === "gm_encounter") {
      let createdCount = 0;
      for (const entry of v.entries) {
        const made = await createGeneratedEnemyActors(entry, { partyCount: v.partyCount || 1 });
        createdCount += made.length;
      }
      await saveEncounterTemplate(v.name, v.entries, v.partyIds || []);
      return { message: `Utworzono ${createdCount} przeciwników i zapisano szablon starcia „${v.name}”.` };
    }
    if (v.gmKind === "gm_item") {
      const docData = buildMagicItem120(v.draft);
      if (v.targetActor) {
        await v.targetActor.createEmbeddedDocuments("Item", [docData]);
        await pushActorSnapshot(v.targetActor).catch(() => {});
        return { actor: v.targetActor, message: `Dodano przedmiot „${docData.name}” na kartę ${v.targetActor.name}.` };
      }
      const folder = await ensureItemFolder("Gahla — Skarby MG");
      await Item.create({ ...docData, folder: folder.id });
      return { message: `Dodano przedmiot „${docData.name}” do folderu Gahla — Skarby MG.` };
    }
    if (v.gmKind === "gm_talent") {
      const d = v.draft;
      if (["buff", "debuff"].includes(d.kind)) {
        await createCustom137(v.targetActor, { name: d.name, description: d.description || "", kind: d.kind, values: d.values || {}, presets: d.presets || [], tier: Number(d.tier || 1) });
        await pushActorSnapshot(v.targetActor).catch(() => {});
        return { actor: v.targetActor, message: `Nałożono efekt „${d.name}” na ${v.targetActor.name}.` };
      }
      if (d.kind === "item") {
        if (v.targetActor) {
          await createCustom137(v.targetActor, { name: d.name, description: d.description || "", kind: "item", values: d.values || {}, presets: d.presets || [], tier: Number(d.tier || 1) });
          await pushActorSnapshot(v.targetActor).catch(() => {});
          return { actor: v.targetActor, message: `Dodano przedmiot specjalny „${d.name}” na kartę ${v.targetActor.name}.` };
        }
        const folder = await ensureItemFolder("Gahla — Skarby MG");
        await Item.create({
          name: d.name, type: "equipment", img: "icons/svg/item-bag.svg", folder: folder.id,
          system: { description: d.description || "", equipped: false, quantity: 1 },
          flags: { [SYSTEM_ID]: { custom137: { kind: "item", wornAccessory: true, description: d.description || "", tier: Number(d.tier || 1), presets: d.presets || [] }, modifiers: v.rules } }
        });
        return { message: `Dodano przedmiot specjalny „${d.name}” do folderu Gahla — Skarby MG.` };
      }
      const talentDoc = {
        name: d.name, type: "talent", img: "icons/svg/book.svg",
        system: { category: "special", description: d.description || "", requirements: d.requirements || "Nagroda MG", tier: Number(d.tier || 1), level: Number(d.tier || 1), effectTier: Number(d.tier || 1), maxLevel: 4, costXP: Number(d.costXP || 0), learned: Boolean(v.targetActor) },
        flags: { [SYSTEM_ID]: { modifiers: v.rules, gmCustomTalent: true } }
      };
      if (v.targetActor) {
        await v.targetActor.createEmbeddedDocuments("Item", [talentDoc]);
        if (d.secondaryArchetype) {
          await v.targetActor.update({
            "system.secondaryArchetype.archetype": d.secondaryArchetype,
            "system.secondaryArchetype.mode": d.secondaryMode || "half",
            "system.secondaryArchetype.tier": Number(d.secondaryTier || 1),
            "system.secondaryArchetype.note": d.name
          });
        }
        await pushActorSnapshot(v.targetActor).catch(() => {});
        return { actor: v.targetActor, message: `Nadano talent specjalny „${d.name}” postaci ${v.targetActor.name}.` };
      }
      const folder = await ensureItemFolder("Gahla — Talenty MG");
      await Item.create({ ...talentDoc, folder: folder.id });
      return { message: `Zapisano talent specjalny „${d.name}” w folderze Gahla — Talenty MG.` };
    }
  }

  const actor = v.actor;
  if (sub.category === "spell") {
    const sys = spellItemSystem(v.safeState, v.calc);
    if (v.existingItem) {
      sys.prepared = Boolean(v.existingItem.system?.prepared);
      await v.existingItem.update({ name: v.safeState.name, system: sys });
    } else {
      await actor.createEmbeddedDocuments("Item", [{ name: v.safeState.name, type: "spell", img: "icons/svg/book.svg", system: sys }]);
    }
  } else if (sub.category === "maneuver") {
    const sys = maneuverItemSystem(v.safeState, v.calc);
    if (v.existingItem) {
      sys.prepared = Boolean(v.existingItem.system?.prepared);
      await saveAuraManeuver119(actor, v.existingItem, { name: v.safeState.name, type: "maneuver", system: sys });
    } else {
      await saveAuraManeuver119(actor, null, { name: v.safeState.name, type: "maneuver", img: "icons/svg/sword.svg", system: sys });
    }
  } else if (sub.category === "loadout") {
    const prepSet = new Set(v.preparedIds);
    const equipSet = new Set(v.equippedIds);
    const updates = [];
    for (const item of Array.from(actor.items ?? [])) {
      if (["spell", "maneuver"].includes(item.type)) {
        const want = prepSet.has(item.id);
        if (Boolean(item.system?.prepared) !== want) updates.push({ _id: item.id, "system.prepared": want });
      } else if (["weapon", "armor", "powerSource"].includes(item.type)) {
        const want = equipSet.has(item.id);
        if (Boolean(item.system?.equipped) !== want) updates.push({ _id: item.id, "system.equipped": want });
      }
    }
    if (updates.length) await actor.updateEmbeddedDocuments("Item", updates, { gahlaEquip: true, gahlaPreparation: true });
    const toCreate = [];
    const catalogGear = [...WEAPONS, ...ARMORS, ...SHIELDS];
    for (const req of v.newItems) {
      const def = catalogGear.find((g) => g.name === req.name);
      if (def) toCreate.push(structuredClone(def));
    }
    if (toCreate.length) await actor.createEmbeddedDocuments("Item", toCreate);
  } else if (sub.category === "xp") {
    if (v.growthStats.length > 0) await buyGrowth(actor, v.growthStats);
    for (const t of v.talents) await purchaseTalent(actor, t.name, Number(t.rank), Boolean(t.teacher), { requirementMet: true });
  }

  await pushActorSnapshot(actor).catch(() => {});
  return { actor, message: `Zatwierdzono: ${sub.title}` };
}

const { HandlebarsApplicationMixin, ApplicationV2 } = foundry.applications.api;

export async function checkStudioPending({ notify = false } = {}) {
  requireGM();
  const creds = await ensureStudioCredentials();
  const data = await studioApi("/api/gm/inbox");
  const total = Number(data.totalPending || 0);
  if (notify) {
    if (total > 0) {
      const parts = INBOX_CATEGORIES
        .filter((c) => c.key !== "all" && Number(data.counts?.[c.key] || 0) > 0)
        .map((c) => `${c.label}: ${data.counts[c.key]}`);
      ui.notifications.info(`Gahla Web Studio: czeka ${total} zgłoszeń (${parts.join(", ")}).`);
    } else {
      ui.notifications.info("Gahla Web Studio: brak nowych zgłoszeń — wszystko jest aktualne.");
    }
  }
  return { ok: true, totalPending: total, counts: data.counts || {}, inviteCode: data.inviteCode || creds.inviteCode };
}

export async function checkSystemUpdate({ notify = true } = {}) {
  const current = String(game.system?.version || "0.12.43-beta").trim();
  const manifestUrl = String(game.system?.manifest || "https://github.com/shotari1-arch/gahla-resurrected/releases/latest/download/system.json").trim();
  const res = await fetch(`${manifestUrl}?t=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Nie udało się sprawdzić GitHuba (HTTP ${res.status}). Upewnij się, że repo jest Public i ma opublikowany Release.`);
  const remote = await res.json();
  const latest = String(remote?.version || "").trim();
  const hasUpdate = Boolean(latest && latest !== current && foundry.utils.isNewerVersion(latest, current));
  if (notify) {
    if (hasUpdate) ui.notifications.info(`Gahla: dostępna nowsza wersja ${latest} (obecna: ${current}). Zaktualizujesz system na ekranie startowym Foundry, w zakładce systemów gry.`);
    else ui.notifications.info(`Gahla: masz najnowszą wersję systemu (${current}).`);
  }
  return { current, latest, hasUpdate };
}

export async function pinToolMacro({ flagKey, name, img = "icons/svg/chest.svg", command }) {
  let slot = 1;
  for (let s = 1; s <= 50; s++) {
    if (!game.user.hotbar?.[s]) { slot = s; break; }
  }
  let macro = game.macros.find((m) => m.isOwner && m.getFlag?.(SYSTEM_ID, "studioToolMacro") === flagKey);
  if (!macro) {
    macro = await Macro.create({ name, img, type: "script", command, flags: { [SYSTEM_ID]: { studioToolMacro: flagKey } } });
  } else if (macro.name !== name || macro.command !== command) {
    await macro.update({ name, img, command });
  }
  if (macro) await game.user.assignHotbarMacro(macro, slot);
  ui.notifications.info(`Dodano makro „${name}” na pasek makr (miejsce ${slot}).`);
  return macro;
}

export class GahlaStudioInbox extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "gahla-studio-inbox",
    classes: ["gahla", "gahla-studio-inbox"],
    position: { width: 920, height: 740 },
    window: { resizable: true, title: "Skrzynka Web Studio", icon: "fas fa-inbox" },
    actions: {
      selectCategory: GahlaStudioInbox.#selectCategory,
      refresh: GahlaStudioInbox.#refresh,
      syncAll: GahlaStudioInbox.#syncAll,
      copyInvite: GahlaStudioInbox.#copyInvite,
      rotateInvite: GahlaStudioInbox.#rotateInvite,
      openWeb: GahlaStudioInbox.#openWeb,
      pinMacro: GahlaStudioInbox.#pinMacro,
      approveOne: GahlaStudioInbox.#approveOne,
      rejectOne: GahlaStudioInbox.#rejectOne,
      approveCategory: GahlaStudioInbox.#approveCategory
    }
  };
  static PARTS = { body: { template: "systems/gahla-resurrected/templates/apps/studio-inbox.hbs", scrollable: [".gahla-inbox-scroll"] } };

  constructor(options = {}) {
    super(options);
    this.activeCategory = "all";
    this.inboxData = null;
    this.loading = false;
    this.error = "";
  }

  async #load() {
    if (this.loading) return;
    this.loading = true;
    this.error = "";
    await this.render();
    try {
      const creds = await ensureStudioCredentials();
      const data = await studioApi("/api/gm/inbox");
      this.inboxData = { ...data, inviteCode: data.inviteCode || creds.inviteCode, baseUrl: creds.baseUrl };
    } catch (err) {
      this.error = err.message;
    } finally {
      this.loading = false;
    }
    await this.render();
  }

  async _prepareContext() {
    captureApplicationScroll(this);
    const rawPending = this.inboxData?.pending || [];
    const enriched = rawPending.map((sub) => {
      const v = validateStudioSubmission(sub);
      return {
        ...sub,
        categoryLabel: CATEGORY_LABELS[sub.category] || sub.category,
        createdLabel: sub.createdAt ? new Date(sub.createdAt).toLocaleString("pl-PL", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—",
        valid: v.ok,
        validationErrors: v.errors,
        validationWarnings: v.warnings,
        details: v.details
      };
    });
    const visible = this.activeCategory === "all" ? enriched : enriched.filter((x) => x.category === this.activeCategory);
    const counts = this.inboxData?.counts || {};
    const categories = INBOX_CATEGORIES.map((c) => ({
      ...c,
      count: c.key === "all" ? enriched.length : Number(counts[c.key] || 0),
      active: this.activeCategory === c.key
    }));
    const validVisibleCount = visible.filter((x) => x.valid).length;
    const sync = studioSyncState(studioWorldId());
    return {
      error: this.error,
      loading: this.loading && !this.inboxData,
      ready: Boolean(this.inboxData),
      syncLeft: sync ? { left: sync.ids.filter((id) => !(id in sync.done)).length, total: sync.ids.length } : null,
      baseUrl: studioBaseUrl(),
      inviteCode: this.inboxData?.inviteCode || "",
      inviteUrl: this.inboxData?.inviteCode ? `${studioBaseUrl()}/?invite=${this.inboxData.inviteCode}` : "",
      categories,
      activeCategory: this.activeCategory,
      visible,
      validVisibleCount,
      resolved: (this.inboxData?.resolved || []).slice(0, 10).map((r) => ({
        ...r,
        categoryLabel: CATEGORY_LABELS[r.category] || r.category,
        approved: r.status === "approved"
      }))
    };
  }

  _onRender(context, options) {
    super._onRender(context, options);
    restoreApplicationScroll(this);
    if (!this.inboxData && !this.error) this.#load();
  }

  static #selectCategory(_ev, target) {
    this.activeCategory = target.dataset.category || "all";
    this.render();
  }
  static #refresh() { return this.#load(); }
  static async #syncAll() {
    try {
      const res = studioSyncState(studioWorldId()) ? await resumeStudioSync() : await syncAllCharactersToStudio({ createMissing: true });
      ui.notifications.info(`Gahla Web Studio: wysłano ${res.count} postaci graczy.`);
      warnTooLarge(res);
      await this.#load();
    } catch (err) {
      ui.notifications.error(err.message);
      this.render();
    }
  }
  static async #copyInvite() {
    if (!this.inboxData?.inviteCode) return;
    const url = `${studioBaseUrl()}/?invite=${this.inboxData.inviteCode}`;
    await navigator.clipboard?.writeText?.(url);
    ui.notifications.info(`Skopiowano link dla nowego gracza: ${url}`);
  }
  static async #rotateInvite() {
    try {
      await studioApi("/api/gm/world/rotate-invite", { method: "POST" });
      ui.notifications.info("Wygenerowano nowy kod zaproszenia dla nowych graczy.");
      await this.#load();
    } catch (err) { ui.notifications.error(err.message); }
  }
  static async #openWeb() {
    try { await openGmStudioWeb(); }
    catch (err) { ui.notifications.error(`Gahla Web Studio: ${err.message}`); }
  }
  static async #pinMacro() {
    await pinToolMacro({
      flagKey: "studioInbox",
      name: "Skrzynka Web Studio",
      img: "icons/svg/book.svg",
      command: "game.gahla.openStudioInbox();"
    });
  }

  static async #approveOne(_ev, target) {
    const id = target.dataset.id;
    const sub = (this.inboxData?.pending || []).find((x) => x.id === id);
    if (!sub) return;
    try {
      const res = await applyStudioSubmission(sub);
      await studioApi(`/api/gm/inbox/${encodeURIComponent(id)}/resolve`, { method: "POST", body: { status: "approved" } });
      ui.notifications.info(`Gahla Web Studio: ${res.message}`);
      await this.#load();
    } catch (err) {
      ui.notifications.error(`Nie udało się zatwierdzić: ${err.message}`);
    }
  }

  static async #rejectOne(_ev, target) {
    const id = target.dataset.id;
    const fd = await DialogV2.input({
      window: { title: "Odrzuć zgłoszenie gracza", resizable: true },
      content: `<label>Powód dla gracza (opcjonalny)<input type="text" name="reason" style="width:100%;margin-top:6px" placeholder="np. Ten czar wymaga jeszcze doprecyzowania fabularnego"></label>`,
      ok: { label: "Odrzuć zgłoszenie" }
    });
    if (!fd) return;
    try {
      await studioApi(`/api/gm/inbox/${encodeURIComponent(id)}/resolve`, {
        method: "POST",
        body: { status: "rejected", reason: String(fd.reason || "").trim() }
      });
      ui.notifications.info("Zgłoszenie zostało odrzucone.");
      await this.#load();
    } catch (err) { ui.notifications.error(err.message); }
  }

  static async #approveCategory() {
    const list = (this.inboxData?.pending || []).filter((x) => this.activeCategory === "all" || x.category === this.activeCategory);
    let okCount = 0;
    for (const sub of list) {
      const v = validateStudioSubmission(sub);
      if (!v.ok) continue;
      try {
        await applyStudioSubmission(sub);
        await studioApi(`/api/gm/inbox/${encodeURIComponent(sub.id)}/resolve`, { method: "POST", body: { status: "approved" } });
        okCount++;
      } catch (err) {
        ui.notifications.warn(`Pominięto ${sub.title}: ${err.message}`);
      }
    }
    ui.notifications.info(`Gahla Web Studio: zatwierdzono zgłoszenia (${okCount}).`);
    await this.#load();
  }
}

export function openStudioInbox() {
  requireGM();
  return new GahlaStudioInbox().render({ force: true });
}

function scheduleAutoSync(actor) {
  if (!game.user?.isGM) return;
  if (!actor || actor.type !== "character") return;
  if (!actor.flags?.[SYSTEM_ID]?.studioShared) return;
  try {
    if (!game.settings.get(SYSTEM_ID, "studioAutoSync")) return;
    if (!studioKeyEntry().key) return;
  } catch { return; }
  clearTimeout(syncTimers.get(actor.id));
  syncTimers.set(actor.id, setTimeout(() => {
    syncTimers.delete(actor.id);
    pushActorSnapshot(actor, { markShared: false }).catch((err) => console.debug("[Gahla Web Studio] auto-sync", err.message));
  }, 4000));
}

export async function checkStudioInboxOnReady() {
  if (!game.user?.isGM) return;
  await secureStudioKey();
  try {
    if (!studioKeyEntry().key) return;
    if (studioSyncState(studioWorldId())) ui.notifications.warn("Wysyłka postaci do Web Studio została przerwana. Otwórz Skrzynkę Web Studio i kliknij „Dokończ wysyłkę”.");
    const data = await studioApi("/api/gm/inbox");
    if (Number(data.totalPending || 0) > 0) {
      ui.notifications.info(`Gahla Web Studio: zgłoszenia graczy do zatwierdzenia: ${data.totalPending}. Otwórz Skrzynkę Web Studio w panelu Aktorów.`);
    }
  } catch (err) {
    console.debug("[Gahla Web Studio] startup inbox check skipped", err.message);
  }
}

export function registerWebStudioHooks() {
  Hooks.on("updateActor", (actor) => scheduleAutoSync(actor));
  Hooks.on("createItem", (item) => { if (item?.parent) scheduleAutoSync(item.parent); });
  Hooks.on("updateItem", (item) => { if (item?.parent) scheduleAutoSync(item.parent); });
  Hooks.on("deleteItem", (item) => { if (item?.parent) scheduleAutoSync(item.parent); });
}
