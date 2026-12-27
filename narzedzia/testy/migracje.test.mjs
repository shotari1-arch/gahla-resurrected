/** Testy wspólnego helpera migracji (migration-helpers.mjs) i wyboru głównego MG (authority). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../silnik/wezel.mjs';

const M = '../../gahla-resurrected/module/';
const MH = await import(M + 'migration-helpers.mjs');
const AR = await import(M + 'automation-runtime.mjs');

function dodajUzytkownika(dane) {
  const u = new User(dane);
  game.users.set(u.id, u);
  return u;
}

async function jako(user, fn) {
  const poprzedni = game.user;
  game.user = user;
  try {
    return await fn();
  } finally {
    game.user = poprzedni;
  }
}

test('migracje: runWorldMigration uruchamia się wyłącznie u głównego MG (authority)', async () => {
  F.wyczyscSwiat();
  const gmGlowny = game.user;
  const gmDrugi = dodajUzytkownika({ _id: 'ZZZZZ_DrugiMG0001', name: 'MG2', isGM: true, active: true });
  const gracz = dodajUzytkownika({ _id: 'AAAA_Gracz0000001', name: 'Gracz', isGM: false, active: true });
  try {
    assert.equal(AR.authority(), true);
    let wywolania = 0;

    const rGracz = await jako(gracz, () => MH.runWorldMigration({ actor: async () => { wywolania++; } }));
    assert.equal(rGracz, false);

    const rDrugiGm = await jako(gmDrugi, () => MH.runWorldMigration({ actor: async () => { wywolania++; } }));
    assert.equal(rDrugiGm, false);
    assert.equal(wywolania, 0);

    const rGlowny = await jako(gmGlowny, () => MH.runWorldMigration({ actor: async () => { wywolania++; } }));
    assert.equal(rGlowny, true);
  } finally {
    game.users.delete(gmDrugi.id);
    game.users.delete(gracz.id);
  }
});

test('migracje: collectWorldActors i runWorldMigration obejmują aktorów, niepowiązane tokeny, itemy i paczki kompendiów', async () => {
  F.wyczyscSwiat();
  const swiatowy = await F.postacie.postac({ nazwa: 'Swiatowy', rasowy: 'Wytrzymały' });
  const niepowiazany = { uuid: 'Scene.s1.Token.t1.Actor.u1', name: 'Niepowiazany', items: [{ id: 'it-tok', name: 'P' }] };
  const powiazanyToken = { actor: swiatowy, actorLink: true };
  const niepowiazanyToken = { actor: niepowiazany, actorLink: false };
  const scena = { id: 'scena1', tokens: [powiazanyToken, niepowiazanyToken] };
  game.scenes.set('scena1', scena);

  const worldItem = await Item.create({ name: 'Miecz świata', type: 'weapon' });

  const lockLog = [];
  const makePack = (id, documentName, packageName, docs, locked = true) => {
    const pack = {
      collection: id,
      documentName,
      metadata: { packageName },
      locked,
      async getDocuments() { return docs; },
      async configure(cfg) { this.locked = cfg.locked; lockLog.push([id, cfg.locked]); },
    };
    game.packs.set(id, pack);
    return pack;
  };

  const packActorDoc = { uuid: 'Compendium.world.a.1', name: 'ZKompendium', items: [{ id: 'it-pack-a' }] };
  const packItemDoc = { uuid: 'Compendium.gahla.i.1', name: 'PrzedmiotZKompendium' };
  const foreignPackDoc = { uuid: 'Compendium.obcy.i.1', name: 'Obcy' };

  const pActor = makePack('world.actors', 'Actor', 'world', [packActorDoc], true);
  const pItem = makePack('gahla.items', 'Item', 'gahla-resurrected', [packItemDoc], true);
  const pSkip = makePack('world.skip', 'Item', 'world', [{ uuid: 'skip', needs: false }], true);
  makePack('other.mod', 'Item', 'other-module', [foreignPackDoc], true);

  try {
    // collectWorldActors bez duplikatów powiązanego tokenu
    const zebrani = MH.collectWorldActors();
    assert.deepEqual(zebrani.map((a) => a.uuid), [swiatowy.uuid, niepowiazany.uuid]);

    // runWorldMigration z actor + item + shouldMigratePack
    const odwiedzeniAktorzy = [];
    const odwiedzoneItemy = [];
    await MH.runWorldMigration({
      actor: async (a) => { odwiedzeniAktorzy.push(a.uuid); },
      item: async (i) => { odwiedzoneItemy.push(i.id ?? i.uuid); },
      shouldMigratePack: (_docs, pack) => pack.collection !== 'world.skip',
    });

    assert.deepEqual(odwiedzeniAktorzy, [swiatowy.uuid, niepowiazany.uuid, packActorDoc.uuid]);
    assert.deepEqual(odwiedzoneItemy, [worldItem.id, packItemDoc.uuid]);
    assert.equal(pActor.locked, true, 'zablokowana paczka wraca do locked=true');
    assert.equal(pItem.locked, true);
    assert.equal(pSkip.locked, true);
    assert.ok(!lockLog.some(([id]) => id === 'world.skip'), 'pominięta paczka nie powinna być odblokowywana');
    assert.ok(!lockLog.some(([id]) => id === 'other.mod'), 'obcy moduł nie powinien być dotykany');

    // Przy błędzie w trakcie migracji blokada paczki jest mimo wszystko przywracana (finally)
    await assert.rejects(
      MH.runWorldMigration({
        item: async (i) => { if (i === packItemDoc) throw new Error('boom'); },
      }),
      /boom/
    );
    assert.equal(pItem.locked, true, 'po błędzie blokada paczki musi zostać przywrócona');

    // packs: false pomija kompendia, a brak actor automatycznie przechodzi po a.items
    lockLog.length = 0;
    const itemyZBezPaczek = [];
    await MH.runWorldMigration({
      item: async (i) => { itemyZBezPaczek.push(i.id); },
      packs: false,
    });
    assert.equal(lockLog.length, 0);
    assert.ok(itemyZBezPaczek.includes('it-tok'));
    assert.ok(itemyZBezPaczek.includes(worldItem.id));
  } finally {
    game.scenes.clear();
    game.packs.clear();
  }
});
