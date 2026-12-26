/**
 * Przechowywanie klucza MG do Gahla Web Studio.
 * Klucz jest tylko w przeglądarce MG. Ustawienia "client" są wspólne dla wszystkich światów
 * otwieranych w tej samej przeglądarce, dlatego każdy świat ma osobny wpis pod swoim ID.
 */
const SYSTEM_ID = "gahla-resurrected";
const SETTING = "studioGmKeys";
const LEGACY_KEY = `${SYSTEM_ID}.studioGmKey`;
export const MIN_KEY_LENGTH = 16;

export function registerStudioKeySetting() {
  game.settings.register(SYSTEM_ID, SETTING, { scope: "client", config: false, type: Object, default: {} });
}

export function studioWorldId() {
  return String(game.settings.get(SYSTEM_ID, "studioWorldId") || "").trim();
}

/** Wpis świata: key (klucz), next (nowy klucz w trakcie wymiany), leaked (klucz był widoczny dla graczy). */
export function studioKeyEntry(worldId = studioWorldId()) {
  const entry = worldId ? game.settings.get(SYSTEM_ID, SETTING)?.[worldId] : null;
  return { key: String(entry?.key || "").trim(), next: String(entry?.next || "").trim(), leaked: Boolean(entry?.leaked) };
}

export async function saveStudioKeyEntry(worldId, entry) {
  const all = { ...(game.settings.get(SYSTEM_ID, SETTING) || {}) };
  if (entry) all[worldId] = { key: entry.key, next: entry.next || "", leaked: Boolean(entry.leaked) };
  else delete all[worldId];
  await game.settings.set(SYSTEM_ID, SETTING, all);
  if (entry && studioKeyEntry(worldId).key !== entry.key) throw new Error("Przeglądarka nie zapisała klucza MG. Sprawdź, czy pozwala tej stronie zapisywać dane.");
}

function legacyDocuments() {
  const storage = game.settings.storage?.get?.("world");
  return Array.from(storage?.contents ?? storage ?? []).filter((doc) => doc?.key === LEGACY_KEY);
}

function legacyValue(doc) {
  const raw = doc._source?.value ?? doc.value ?? "";
  try { return String(JSON.parse(raw) ?? "").trim(); } catch { return String(raw).trim(); }
}

/**
 * Przenosi klucz z ustawień świata do przeglądarki MG i usuwa go z bazy świata.
 * Taki klucz widzieli wszyscy podłączeni, więc wpis dostaje znacznik leaked i czeka na wymianę.
 */
export async function moveLegacyStudioKey() {
  const docs = legacyDocuments();
  if (!docs.length) return false;
  const worldId = studioWorldId();
  const key = docs.map(legacyValue).find((value) => value.length >= MIN_KEY_LENGTH) || "";
  if (worldId && key && !studioKeyEntry(worldId).key) await saveStudioKeyEntry(worldId, { key, leaked: true });
  for (const doc of docs) await doc.delete();
  return true;
}
