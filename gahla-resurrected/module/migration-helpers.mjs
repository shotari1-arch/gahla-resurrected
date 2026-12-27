import { authority, collectWorldActors } from "./automation-runtime.mjs";

const SYSTEM_ID = "gahla-resurrected";

export { collectWorldActors };

/**
 * Wspólna pętla migracji dokumentów świata (aktorzy świata, niepowiązane tokeny ze scen,
 * przedmioty świata oraz paczki kompendiów świata i systemu). Działa wyłącznie na kliencie głównego MG.
 */
export async function runWorldMigration({ actor, item, items, packs = true, shouldMigratePack } = {}) {
  if (!authority()) return false;
  const actorFn = actor ?? (item ? async (a) => {
    for (const i of a.items ?? []) await item(i);
  } : null);

  if (actorFn) {
    for (const a of collectWorldActors()) await actorFn(a);
  }
  if (items) {
    await items(game.items ?? [], null);
  } else if (item) {
    for (const i of game.items ?? []) await item(i);
  }

  if (packs) {
    const allowedTypes = [];
    if (actorFn) allowedTypes.push("Actor");
    if (item || items) allowedTypes.push("Item");
    if (allowedTypes.length) {
      for (const pack of game.packs ?? []) {
        if (!allowedTypes.includes(pack.documentName)) continue;
        if (!["world", SYSTEM_ID].includes(pack.metadata?.packageName)) continue;
        const docs = await pack.getDocuments();
        if (shouldMigratePack && !shouldMigratePack(docs, pack)) continue;
        const locked = pack.locked;
        try {
          if (locked) await pack.configure({ locked: false });
          if (pack.documentName === "Actor") {
            for (const doc of docs) await actorFn(doc);
          } else if (items) {
            await items(docs, pack);
          } else {
            for (const doc of docs) await item(doc);
          }
        } finally {
          if (locked) await pack.configure({ locked: true });
        }
      }
    }
  }
  return true;
}
