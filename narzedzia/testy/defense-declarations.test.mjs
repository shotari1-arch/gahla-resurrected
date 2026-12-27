/** Testy modułu defense-declarations.mjs: właściciel obrony, podgląd szans, deklaracje lokalne/zdalne i czyszczenie. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../silnik/wezel.mjs';

const NS = 'gahla-resurrected';
const M = '../../gahla-resurrected/module/';
const DD = await import(M + 'defense-declarations.mjs');
const K = F.postacie;

const wojownik = (o = {}) => K.postac({
  archetyp: 'wojownik',
  sciezka: 'Bojownik',
  rasowy: 'Wytrzymały',
  archetypowy: 'Walka Wręcz',
  bron: 'Długi Miecz',
  zbroja: 'Lekka Zbroja',
  poziom: 2,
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

test('defense-declarations: defenseOwner wybiera przypisanego gracza, potem innego właściciela, potem MG', async () => {
  F.wyczyscSwiat();
  const gm = game.user;
  const wlascicielB = dodajUzytkownika({ _id: 'GraczDD000000002', name: 'B', isGM: false, active: true });
  const wlascicielA = dodajUzytkownika({ _id: 'GraczDD000000001', name: 'A', isGM: false, active: true });
  const postronny = dodajUzytkownika({ _id: 'GraczDD000000000', name: 'Postronny', isGM: false, active: true });
  try {
    const a = await wojownik({ nazwa: 'Obrońca' });
    // Tylko MG ma uprawnienia -> zwraca MG
    assert.equal(DD.defenseOwner(a)?.id, gm.id);

    // Dwóch aktywnych właścicieli-graczy: wygrywa niższe id (A)
    await a.update({ [`ownership.${wlascicielA.id}`]: 3, [`ownership.${wlascicielB.id}`]: 3, [`ownership.${postronny.id}`]: 0 });
    assert.equal(DD.defenseOwner(a)?.id, wlascicielA.id);

    // Gdy gracz B ma tę postać przypisaną jako user.character, ma priorytet nad A
    await wlascicielB.update({ character: a.id });
    assert.equal(DD.defenseOwner(a)?.id, wlascicielB.id);

    // Nieaktywny B -> wraca do aktywnego A
    wlascicielB._source.active = false;
    assert.equal(DD.defenseOwner(a)?.id, wlascicielA.id);

    // Wszyscy nieaktywni -> undefined
    wlascicielA._source.active = false;
    gm._source.active = false;
    assert.equal(DD.defenseOwner(a), undefined);
  } finally {
    gm._source.active = true;
    game.users.delete(wlascicielA.id);
    game.users.delete(wlascicielB.id);
    game.users.delete(postronny.id);
  }
});

test('defense-declarations: defenseChance przelicza Unik, Zamaszysty, Parowanie i Osłonę Koncentracji', async () => {
  F.wyczyscSwiat();
  const obronca = await wojownik({ nazwa: 'Tarcza' });
  const atakujacy = await wojownik({ nazwa: 'Napastnik' });
  const baza = { threshold: 60, advantage: false, disadvantage: false, target: 60 };

  const bez = DD.defenseChance(obronca, atakujacy, baza, { kind: 'none' });
  const unik = DD.defenseChance(obronca, atakujacy, baza, { kind: 'dodge', segments: 2 });
  const unikZamaszysty = DD.defenseChance(obronca, atakujacy, baza, { kind: 'dodge', segments: 2, sweep: true });
  const koncentracja = DD.defenseChance(obronca, atakujacy, baza, { kind: 'none', concentration: true });
  const parowanie = DD.defenseChance(obronca, atakujacy, baza, { kind: 'parry' });

  assert.notEqual(unik, bez, 'Unik powinien zmieniać podgląd szansy trafienia');
  assert.equal(unikZamaszysty, bez, 'Przy Zamaszystym premia za Unik nie zmienia Obrony (idzie na test ZR)');
  assert.notEqual(koncentracja, bez, 'Osłona Koncentracji (+10 Obrony) powinna zmieniać podgląd');
  assert.match(parowanie, /Parowanie/i);
});

test('defense-declarations: chooseDefense obsługuje brak reakcji, Unik, Parowanie, anulowanie i Zamaszystego', async () => {
  F.wyczyscSwiat();
  const obronca = await wojownik({ nazwa: 'Obrońca' });
  const atakujacy = await wojownik({ nazwa: 'Atakujący' });
  const combat = await F.utworzWalke([atakujacy, obronca]);
  await combat.startCombat();

  try {
    // 1. Brak reakcji
    F.ustawDialog(() => ({ kind: 'none', concentration: false }));
    const brak = await DD.chooseDefense(obronca, atakujacy);
    assert.equal(brak.kind, 'none');
    assert.equal(brak.defenseBonus, 0);

    // 2. Anulowanie okna (dialog zwraca null)
    F.ustawDialog(() => null);
    const anul = await DD.chooseDefense(obronca, atakujacy);
    assert.deepEqual(anul, { cancelled: true });

    // 3. Unik (rezerwuje segmenty w reservedSZ i zużywa reakcję, daje defenseBonus)
    const rezPrzed = Number(obronca.system.combat.reservedSZ || 0);
    const reakPrzed = obronca.system.combat.reactionLeft;
    F.ustawDialog(() => ({ kind: 'dodge', segments: 2, concentration: false }));
    const unik = await DD.chooseDefense(obronca, atakujacy);
    assert.equal(unik.kind, 'dodge');
    assert.ok(unik.defenseBonus > 0);
    assert.equal(obronca.system.combat.reservedSZ, rezPrzed + 2);
    assert.equal(obronca.system.combat.reactionLeft, reakPrzed - 1);

    // 4. Próba nielegalnej reakcji gdy brak reakcji -> ostrzeżenie i ponowienie pętli
    let kroki = 0;
    F.ustawDialog(() => (++kroki === 1 ? { kind: 'dodge', segments: 1 } : { kind: 'none' }));
    const poBloku = await DD.chooseDefense(obronca, atakujacy);
    assert.equal(kroki, 2);
    assert.equal(poBloku.kind, 'none');
    assert.ok(F.powiadomienia.some((p) => p.typ === 'warn' && /nie jest już dostępna/.test(p.tekst)));

    // 5. Zamaszysty + Unik: premia przechodzi z defenseBonus do sweepTest
    await obronca.trackerStartRound({ sync: false });
    F.ustawLos(() => 0.01); // niski rzut -> sukces testu ZR
    F.ustawDialog(() => ({ kind: 'dodge', segments: 2, concentration: false }));
    const zam = await DD.chooseDefense(obronca, atakujacy, { sweep: true });
    assert.equal(zam.kind, 'dodge');
    assert.equal(zam.defenseBonus, 0, 'przy Zamaszystym premia Uniku przechodzi na test ZR, nie do Obrony');
    assert.equal(zam.stopped, true);
    assert.ok(zam.sweepTest?.success);

    // 6. Parowanie
    await obronca.trackerStartRound({ sync: false });
    F.ustawLos(() => 0.01); // sukces parowania
    F.ustawDialog(() => ({ kind: 'parry', concentration: false }));
    const par = await DD.chooseDefense(obronca, atakujacy);
    assert.equal(par.kind, 'parry');
    assert.equal(par.stopped, true);
  } finally {
    F.ustawLos(F.los(1));
    F.ustawDialog(null);
  }
});

test('defense-declarations: zdalna deklaracja przez ChatMessage + odrzucanie podszytych odpowiedzi + clearStaleDefenseRequests', async () => {
  F.wyczyscSwiat();
  const gm = game.user;
  const gracz = dodajUzytkownika({ _id: 'GraczDD000000009', name: 'ObrońcaGracz', isGM: false, active: true });
  const intruz = dodajUzytkownika({ _id: 'GraczDD000000010', name: 'Intruz', isGM: false, active: true });
  try {
    const atakujacy = await wojownik({ nazwa: 'Ork' });
    const obronca = await wojownik({ nazwa: 'Bohater' });
    await obronca.update({ [`ownership.${gracz.id}`]: 3 });
    await gracz.update({ character: obronca.id });

    // Brak aktywnego właściciela i MG -> rzuca błąd
    gracz._source.active = false;
    gm._source.active = false;
    await assert.rejects(DD.requestDefense(atakujacy, obronca), /Brak aktywnego właściciela/);
    gracz._source.active = true;
    gm._source.active = true;

    // Zdalna prośba wysłana przez MG do gracza
    const obietnica = DD.requestDefense(atakujacy, obronca, { ranged: false });
    await F.spokoj();

    const reqMsg = Array.from(game.messages).find((m) => m.flags?.[NS]?.defenseRequest?.status === 'pending');
    assert.ok(reqMsg, 'requestDefense powinno utworzyć szeptaną wiadomość z defenseRequest');
    const { nonce } = reqMsg.flags[NS].defenseRequest;

    // Fałszywa odpowiedź od intruza jest ignorowana
    const fakeMsg = await jako(intruz, () => ChatMessage.create({
      content: 'fake',
      flags: { [NS]: { defenseResponse: { requestId: reqMsg.id, nonce, decision: { kind: 'dodge', defenseBonus: 20 } } } },
    }));
    await DD.receiveDefenseMessage(fakeMsg);
    assert.equal(reqMsg.flags[NS].defenseRequest.status, 'pending', 'odpowiedź od intruza nie może zamknąć prośby');

    // Odpowiedź z niedozwolonym defenseBonus (>80) od właściciela jest ignorowana
    const badBonusMsg = await jako(gracz, () => ChatMessage.create({
      content: 'bad',
      flags: { [NS]: { defenseResponse: { requestId: reqMsg.id, nonce, decision: { kind: 'dodge', defenseBonus: 999 } } } },
    }));
    await DD.receiveDefenseMessage(badBonusMsg);
    assert.equal(reqMsg.flags[NS].defenseRequest.status, 'pending', 'nieprawidłowa premia Obrony musi zostać odrzucona');

    // Gracz odbiera request przez receiveDefenseMessage i odsyła poprawną odpowiedź
    F.ustawDialog(() => ({ kind: 'dodge', segments: 1, concentration: false }));
    await jako(gracz, () => DD.receiveDefenseMessage(reqMsg));
    const respMsg = Array.from(game.messages).reverse().find((m) => m.flags?.[NS]?.defenseResponse?.nonce === nonce && m.author?.id === gracz.id && m.id !== badBonusMsg.id);
    assert.ok(respMsg, 'obrońca powinien utworzyć defenseResponse');

    // Inicjator (MG) odbiera odpowiedź -> obietnica rozwiązuje się, status zmienia na complete
    await DD.receiveDefenseMessage(respMsg);
    const wynik = await obietnica;
    assert.equal(wynik.kind, 'dodge');
    assert.ok(wynik.defenseBonus > 0);
    assert.equal(reqMsg.flags[NS].defenseRequest.status, 'complete');

    // clearStaleDefenseRequests anuluje tylko własne zaległe pending, nie rusza cudzych ani complete
    const mojPending = await ChatMessage.create({
      content: 'stale',
      flags: { [NS]: { defenseRequest: { nonce: 'n1', initiator: gm.id, recipient: gracz.id, status: 'pending' } } },
    });
    const cudzyPending = await jako(gracz, () => ChatMessage.create({
      content: 'other',
      flags: { [NS]: { defenseRequest: { nonce: 'n2', initiator: gracz.id, recipient: gm.id, status: 'pending' } } },
    }));
    await DD.clearStaleDefenseRequests();
    assert.equal(mojPending.flags[NS].defenseRequest.status, 'cancelled');
    assert.equal(cudzyPending.flags[NS].defenseRequest.status, 'pending');
    assert.equal(reqMsg.flags[NS].defenseRequest.status, 'complete');
  } finally {
    gm._source.active = true;
    F.ustawDialog(null);
    game.users.delete(gracz.id);
    game.users.delete(intruz.id);
  }
});

test('defense-declarations: usunięcie wiadomości defenseRequest anuluje oczekującą deklarację', async () => {
  F.wyczyscSwiat();
  const gracz = dodajUzytkownika({ _id: 'GraczDD000000011', name: 'Oczekujacy', isGM: false, active: true });
  try {
    const atakujacy = await wojownik({ nazwa: 'Bandzior' });
    const obronca = await wojownik({ nazwa: 'Wartownik' });
    await obronca.update({ [`ownership.${gracz.id}`]: 3 });
    await gracz.update({ character: obronca.id });

    const obietnica = DD.requestDefense(atakujacy, obronca);
    await F.spokoj();
    const reqMsg = Array.from(game.messages).find((m) => m.flags?.[NS]?.defenseRequest?.status === 'pending');
    assert.ok(reqMsg);
    await reqMsg.delete();
    const wynik = await obietnica;
    assert.deepEqual(wynik, { cancelled: true });
  } finally {
    game.users.delete(gracz.id);
  }
});
