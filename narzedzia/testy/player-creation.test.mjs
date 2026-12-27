/** Testy modułu player-creation.mjs: kreator postaci dla graczy, walidacja draftu, limity, query i auto-otwieranie. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../silnik/wezel.mjs';

const NS = 'gahla-resurrected';
const M = '../../gahla-resurrected/module/';
const PC = await import(M + 'player-creation.mjs');
const { CRAFT_TALENT } = await import(M + 'creator.mjs');

const szkic = (o = {}) => ({
  name: 'Aldric',
  species: 'human',
  sex: 'M',
  archetype: 'wojownik',
  lifePath: 'Bojownik',
  racialTalent: 'Wytrzymały',
  archetypeTalent: 'Mocny Cios',
  generalTalent1: '',
  generalTalent2: '',
  drawnTalents: ['Uczony', 'Wnikliwość'],
  weapon1: 'Długi Miecz',
  weapon2: 'Sztylet',
  armor: 'Lekka Zbroja',
  statMode: 'random',
  rolls: { zyw: 2, sf: 6, zr: 5, per: 4, er: 3, um: 2, og: 7, wia: 5 },
  ...o,
});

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

async function przywrocUstawienia() {
  PC.registerPlayerCreationSettings();
  await game.settings.set(NS, 'playerCharacterCreator', true);
  await game.settings.set(NS, 'playerCreatorAutoOpen', true);
  await game.settings.set(NS, 'playerCharacterLimit', 0);
  await game.settings.set(NS, 'playerCharacterFolder', 'Postacie graczy');
  await game.settings.set(NS, 'startStatMethod', 'random');
  await game.settings.set(NS, 'startStatAssignRolls', 7);
}

test('player-creation: registerPlayerCreationSettings i playerCreatorEnabled respektują ustawienia świata', async () => {
  F.wyczyscSwiat();
  await przywrocUstawienia();
  assert.equal(CONFIG.queries[PC.CREATE_CHARACTER_QUERY], PC.handleCreateCharacterQuery);
  assert.equal(PC.playerCreatorEnabled(), true);

  await game.settings.set(NS, 'playerCharacterCreator', false);
  assert.equal(PC.playerCreatorEnabled(), false);

  await game.settings.set(NS, 'playerCharacterCreator', true);
  assert.equal(PC.playerCreatorEnabled(), true);
});

test('player-creation: createCharacterForPlayer tworzy postać z właścicielem, folderem, przypisaniem i szeptem do MG', async () => {
  F.wyczyscSwiat();
  await przywrocUstawienia();
  const gracz = dodajUzytkownika({ _id: 'GraczPC000000001', name: 'Ania', isGM: false, active: true });
  try {
    const actor = await PC.createCharacterForPlayer({ userId: gracz.id, draft: szkic({ name: 'Bram <Test>', rerolls: 2 }) });
    assert.equal(actor.type, 'character');
    assert.equal(actor.name, 'Bram <Test>');
    assert.equal(actor.ownership[gracz.id], 3);
    assert.equal(gracz.character?.id, actor.id, 'pierwsza postać powinna zostać przypisana graczowi');

    const folder = Array.from(game.folders).find((f) => f.type === 'Actor' && f.name === 'Postacie graczy');
    assert.ok(folder, 'powinien powstać folder Postacie graczy');
    assert.equal(actor._source.folder, folder.id);

    const szept = Array.from(game.messages).at(-1);
    assert.ok(szept, 'powinna powstać wiadomość z podsumowaniem rzutów dla MG');
    assert.ok(szept._source.whisper.includes(game.user.id));
    assert.match(szept.content, /Bram &lt;Test&gt;/);
    assert.match(szept.content, /Ponowne rzuty: 2/);

    // Druga postać używa tego samego folderu i nie nadpisuje przypisanego user.character
    const druga = await PC.createCharacterForPlayer({ userId: gracz.id, draft: szkic({ name: 'Drugi' }) });
    const foldery = Array.from(game.folders).filter((f) => f.type === 'Actor' && f.name === 'Postacie graczy');
    assert.equal(foldery.length, 1);
    assert.equal(druga._source.folder, folder.id);
    assert.equal(gracz.character?.id, actor.id);
  } finally {
    game.users.delete(gracz.id);
  }
});

test('player-creation: metody cech (assign, pointbuy) oraz błędy walidacji rzutów i fachu Rzemieślnika', async () => {
  F.wyczyscSwiat();
  await przywrocUstawienia();
  const gracz = dodajUzytkownika({ _id: 'GraczPC000000002', name: 'Kuba', isGM: false, active: true });
  try {
    // Niezgodna metoda cech
    await assert.rejects(
      PC.createCharacterForPlayer({ userId: gracz.id, draft: szkic({ statMode: 'pointbuy', rolls: { zyw: 2, sf: 10, zr: 10, per: 10, er: 10, um: 0, og: 0, wia: 0 } }) }),
      /MG wybrał inny sposób ustalania cech/
    );

    // Poprawny pointbuy po zmianie ustawienia świata
    await game.settings.set(NS, 'startStatMethod', 'pointbuy');
    const pb = await PC.createCharacterForPlayer({
      userId: gracz.id,
      draft: szkic({ name: 'Punktowy', statMode: 'pointbuy', rolls: { zyw: 2, sf: 10, zr: 8, per: 7, er: 5, um: 4, og: 3, wia: 3 } }),
    });
    assert.equal(pb.name, 'Punktowy');

    // Poprawny assign (pula 7 rzutów)
    await game.settings.set(NS, 'startStatMethod', 'assign');
    const pool = [9, 8, 7, 6, 5, 4, 3];
    const asg = await PC.createCharacterForPlayer({
      userId: gracz.id,
      draft: szkic({
        name: 'Przydziałowy',
        statMode: 'assign',
        pool,
        assign: { sf: 0, zr: 1, per: 2, er: 3, um: 4, og: 5, wia: 6 },
        rolls: { zyw: 2, sf: 9, zr: 8, per: 7, er: 6, um: 5, og: 4, wia: 3 },
      }),
    });
    assert.equal(asg.name, 'Przydziałowy');

    // Błędny zakres kości i niekompletne rzuty
    await game.settings.set(NS, 'startStatMethod', 'random');
    await assert.rejects(PC.createCharacterForPlayer({ userId: gracz.id, draft: null }), /Nieprawidłowe dane kreatora/);
    await assert.rejects(PC.createCharacterForPlayer({ userId: gracz.id, draft: szkic({ rolls: { zyw: 4, sf: 5, zr: 5, per: 5, er: 5, um: 5, og: 5, wia: 5 } }) }), /poza zakresem kości/);
    await assert.rejects(PC.createCharacterForPlayer({ userId: gracz.id, draft: szkic({ rolls: { zyw: 2, sf: 5.5, zr: 5, per: 5, er: 5, um: 5, og: 5, wia: 5 } }) }), /Brak kompletnych rzutów/);

    // Rzemieślnik wymaga wyboru fachu
    const zRzemioslem = szkic({ drawnTalents: [CRAFT_TALENT, 'Uczony'] });
    await assert.rejects(PC.createCharacterForPlayer({ userId: gracz.id, draft: zRzemioslem }), /Rzemieślnik wymaga wybranego fachu/);
    const kowal = await PC.createCharacterForPlayer({ userId: gracz.id, draft: zRzemioslem, craftChoice: 'Kowalstwo' });
    const rzem = Array.from(kowal.items).find((i) => i.name === CRAFT_TALENT);
    assert.equal(rzem?.flags?.[NS]?.craftChoice, 'Kowalstwo');
  } finally {
    game.users.delete(gracz.id);
  }
});

test('player-creation: limity postaci, wyłączony kreator, użytkownik GM oraz offline', async () => {
  F.wyczyscSwiat();
  await przywrocUstawienia();
  const gracz = dodajUzytkownika({ _id: 'GraczPC000000003', name: 'Marek', isGM: false, active: true });
  const offline = dodajUzytkownika({ _id: 'GraczPC000000004', name: 'Offline', isGM: false, active: false });
  try {
    await assert.rejects(PC.createCharacterForPlayer({ userId: 'nieznany', draft: szkic() }), /Nieznany lub niepodłączony/);
    await assert.rejects(PC.createCharacterForPlayer({ userId: offline.id, draft: szkic() }), /Nieznany lub niepodłączony/);
    await assert.rejects(PC.createCharacterForPlayer({ userId: game.user.id, draft: szkic() }), /MG tworzy postacie bezpośrednio/);

    await game.settings.set(NS, 'playerCharacterLimit', 1);
    await PC.createCharacterForPlayer({ userId: gracz.id, draft: szkic({ name: 'Pierwsza' }) });
    await assert.rejects(PC.createCharacterForPlayer({ userId: gracz.id, draft: szkic({ name: 'Druga' }) }), /Osiągnięto limit postaci na gracza \(1\)/);

    await game.settings.set(NS, 'playerCharacterCreator', false);
    await assert.rejects(PC.createCharacterForPlayer({ userId: gracz.id, draft: szkic() }), /MG wyłączył kreator/);
  } finally {
    game.users.delete(gracz.id);
    game.users.delete(offline.id);
  }
});

test('player-creation: requestCharacterFromGM i handleCreateCharacterQuery (pełny obieg, deduplikacja, brak MG)', async () => {
  F.wyczyscSwiat();
  await przywrocUstawienia();
  const gmGlowny = game.user;
  const graczA = dodajUzytkownika({ _id: 'GraczPC000000005', name: 'Ola', isGM: false, active: true });
  const graczB = dodajUzytkownika({ _id: 'GraczPC000000006', name: 'Tomek', isGM: false, active: true });
  try {
    // Pełny obieg requestCharacterFromGM przez gm.query
    const utworzony = await jako(graczA, () => PC.requestCharacterFromGM(szkic({ name: 'PrzezQuery' })));
    assert.equal(utworzony.name, 'PrzezQuery');
    assert.equal(utworzony.ownership[graczA.id], 3);

    // Deduplikacja tego samego requestId dla tego samego nadawcy, ale nie blokuje innego gracza
    const reqId = 'req-dedup-test-1';
    const r1 = await PC.handleCreateCharacterQuery({ requestId: reqId, draft: szkic({ name: 'Dedup1' }) }, { user: graczA });
    assert.equal(r1.ok, true);
    const r2 = await PC.handleCreateCharacterQuery({ requestId: reqId, draft: szkic({ name: 'Dedup2' }) }, { user: graczA });
    assert.equal(r2.ok, false);
    assert.match(r2.error, /już przetworzone/);
    const r3 = await PC.handleCreateCharacterQuery({ requestId: reqId, draft: szkic({ name: 'DedupInny' }) }, { user: graczB });
    assert.equal(r3.ok, true);

    // Wyłączony kreator po stronie gracza
    await game.settings.set(NS, 'playerCharacterCreator', false);
    await assert.rejects(jako(graczA, () => PC.requestCharacterFromGM(szkic())), /MG wyłączył kreator/);
    await game.settings.set(NS, 'playerCharacterCreator', true);

    // Brak aktywnego MG
    gmGlowny._source.active = false;
    await assert.rejects(jako(graczA, () => PC.requestCharacterFromGM(szkic())), /potrzebny jest zalogowany MG/);
  } finally {
    gmGlowny._source.active = true;
    game.users.delete(graczA.id);
    game.users.delete(graczB.id);
  }
});

test('player-creation: registerPlayerCreation otwiera kreator tylko nowemu graczowi bez postaci', async () => {
  F.wyczyscSwiat();
  await przywrocUstawienia();
  const gmGlowny = game.user;
  const gracz = dodajUzytkownika({ _id: 'GraczPC000000007', name: 'Nowy', isGM: false, active: true });
  const origSetTimeout = globalThis.setTimeout;
  let otwarte = 0;
  globalThis.setTimeout = (fn) => { fn(); return 0; };
  try {
    // Dla MG nigdy nie otwiera
    PC.registerPlayerCreation({ openCreator: () => { otwarte++; } });
    assert.equal(otwarte, 0);

    // Dla nowego gracza bez postaci (gdy MG jest aktywny) -> otwiera
    await jako(gracz, () => PC.registerPlayerCreation({ openCreator: () => { otwarte++; } }));
    assert.equal(otwarte, 1);

    // Gdy autoOpen wyłączone -> nie otwiera
    await game.settings.set(NS, 'playerCreatorAutoOpen', false);
    await jako(gracz, () => PC.registerPlayerCreation({ openCreator: () => { otwarte++; } }));
    assert.equal(otwarte, 1);
    await game.settings.set(NS, 'playerCreatorAutoOpen', true);

    // Gdy brak aktywnego MG -> nie otwiera, informuje gracza
    gmGlowny._source.active = false;
    await jako(gracz, () => PC.registerPlayerCreation({ openCreator: () => { otwarte++; } }));
    assert.equal(otwarte, 1);
    assert.ok(F.powiadomienia.some((p) => p.typ === 'info' && /gdy dołączy MG/.test(p.tekst)));
    gmGlowny._source.active = true;

    // Gdy gracz ma już postać -> nie otwiera
    await PC.createCharacterForPlayer({ userId: gracz.id, draft: szkic({ name: 'MaPostac' }) });
    await jako(gracz, () => PC.registerPlayerCreation({ openCreator: () => { otwarte++; } }));
    assert.equal(otwarte, 1);
  } finally {
    gmGlowny._source.active = true;
    globalThis.setTimeout = origSetTimeout;
    game.users.delete(gracz.id);
  }
});
