/**
 * Wysyłka postaci do Gahla Web Studio w częściach.
 * Serwer przyjmuje do 512 KB i 30 postaci w jednym zapytaniu, a postać zajmuje zwykle około 21 KB.
 * Część ma najwyżej 15 postaci i 400 KB, więc mała drużyna nadal wysyła się jednym zapytaniem.
 */
const SYSTEM_ID = "gahla-resurrected";
const SETTING = "studioPendingSync";
const SERVER_BYTES = 512 * 1024;
/** Miejsce na resztę zapytania poza postaciami. */
const ENVELOPE_BYTES = 1024;
export const CHUNK_CHARACTERS = 15;
export const CHUNK_BYTES = 400 * 1024;

let running = false;

export function registerStudioSyncSetting() {
  game.settings.register(SYSTEM_ID, SETTING, { scope: "client", config: false, type: Object, default: {} });
}

/** Niedokończona wysyłka świata: ids (wszystkie postacie), done (potwierdzone, ze skrótem wysłanego stanu), createMissing. */
export function studioSyncState(worldId) {
  const state = worldId ? game.settings.get(SYSTEM_ID, SETTING)?.[worldId] : null;
  return state ? { ids: state.ids ?? [], done: state.done ?? {}, createMissing: Boolean(state.createMissing) } : null;
}

export async function saveStudioSyncState(worldId, state) {
  const all = { ...(game.settings.get(SYSTEM_ID, SETTING) || {}) };
  if (!state && !(worldId in all)) return;
  if (state) all[worldId] = state;
  else delete all[worldId];
  await game.settings.set(SYSTEM_ID, SETTING, all);
}

/** Postać wysłana osobno ma na serwerze nowszy stan niż ten z przerwanej wysyłki. */
export async function forgetSyncedActor(worldId, actorId) {
  const state = studioSyncState(worldId);
  if (!state || !(actorId in state.done)) return;
  const { [actorId]: _sent, ...done } = state.done;
  await saveStudioSyncState(worldId, { ...state, done });
}

export function assertStudioSyncIdle() {
  if (running) throw new Error("Wysyłanie postaci już trwa. Poczekaj, aż się skończy.");
}

const byteLength = (text) => new TextEncoder().encode(text).length;

/** Skrót stanu postaci (cyrb53). Służy tylko do sprawdzenia, czy zmieniła się od potwierdzonej wysyłki. */
function fingerprint(text) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `${text.length}-${(4294967296 * (2097151 & b) + (a >>> 0)).toString(36)}`;
}

/**
 * Wysyła postacie po kolei, następną część dopiero po potwierdzeniu poprzedniej.
 * Po błędzie zapamiętuje potwierdzone postacie. Następne wywołanie pomija te, które się od tego czasu nie zmieniły.
 * send(characters) zwraca odpowiedź serwera z listą synced, onProgress(gotowe, wszystkie) działa tylko przy kilku częściach.
 */
export async function sendCharactersInChunks({ worldId, actors, createMissing, serialize, send, onProgress = () => {} }) {
  assertStudioSyncIdle();
  running = true;
  const saved = studioSyncState(worldId);
  const done = { ...saved?.done };
  const ids = actors.map((actor) => actor.id);
  const total = actors.length, tooLarge = [];
  let ready = 0, many = Boolean(saved), chunk = [], bytes = 0;
  const save = () => saveStudioSyncState(worldId, { ids, done: { ...done }, createMissing });

  const flush = async () => {
    if (!chunk.length) return;
    if (many) { await save(); onProgress(ready, total); }
    const res = await send(chunk.map((x) => x.entry));
    const confirmed = new Set((res.synced ?? []).map((x) => x.actorId));
    let missing = 0;
    for (const { entry, hash } of chunk) {
      if (confirmed.has(entry.actorId)) { done[entry.actorId] = hash; ready++; }
      else missing++;
    }
    if (missing && createMissing) throw new Error(`Serwer nie potwierdził zapisu postaci: ${missing}.`);
    chunk = [];
    bytes = 0;
    if (many) { await save(); onProgress(ready, total); }
  };

  try {
    for (const actor of actors) {
      const entry = { actorId: actor.id, actorName: actor.name, snapshot: serialize(actor) };
      const text = JSON.stringify(entry), size = byteLength(text) + 1, hash = fingerprint(text);
      if (done[actor.id] === hash) { ready++; continue; }
      if (size + ENVELOPE_BYTES > SERVER_BYTES) { tooLarge.push(actor.name); continue; }
      if (chunk.length && (chunk.length >= CHUNK_CHARACTERS || bytes + size > CHUNK_BYTES)) {
        many = true;
        await flush();
      }
      chunk.push({ entry, hash });
      bytes += size;
    }
    await flush();
    await saveStudioSyncState(worldId, null);
    return { count: ready, total, tooLarge };
  } catch (err) {
    await save();
    const reason = /[.!?]$/.test(err.message) ? err.message : `${err.message}.`;
    throw Object.assign(new Error(`Wysłano ${ready} z ${total} postaci. ${reason} Aby wysłać resztę, otwórz Skrzynkę Web Studio i kliknij „Dokończ wysyłkę”.`), { status: err.status, count: ready, total });
  } finally {
    running = false;
  }
}
