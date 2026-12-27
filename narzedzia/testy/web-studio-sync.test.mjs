/** Testy modułu web-studio-sync.mjs: serializacja snapshotu, walidacja i zatwierdzanie wszystkich kategorii zgłoszeń, API. */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../silnik/wezel.mjs';

const NS = 'gahla-resurrected';
const M = '../../gahla-resurrected/module/';
const ST = await import(M + 'web-studio-sync.mjs');
const { WEAPONS } = await import(M + 'content.mjs');
const K = F.postacie;

const szkicPostaci = (o = {}) => ({
  name: 'Caleb',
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
  rolls: { zyw: 2, sf: 6, zr: 5, per: 4, er: 4, um: 3, og: 5, wia: 4 },
  ...o,
});

function ustawFetch(odpowiedzi = {}) {
  globalThis.fetch = async (url, opts = {}) => {
    const u = new URL(url);
    const sciezka = u.pathname;
    if (typeof odpowiedzi.custom === 'function') {
      const r = await odpowiedzi.custom(u, opts);
      if (r) return r;
    }
    const odp = (status, json) => ({ ok: status < 400, status, json: async () => json });
    if (sciezka.endsWith('/world/init')) return odp(200, { inviteCode: 'INV123' });
    if (sciezka.endsWith('/snapshot')) return odp(200, { playerToken: 'tok_' + Math.random().toString(36).slice(2) });
    if (sciezka.endsWith('/inbox')) return odp(200, odpowiedzi.inbox ?? { totalPending: 0, counts: {}, pending: [], inviteCode: 'INV123' });
    return odp(200, { ok: true });
  };
}

beforeEach(async () => {
  F.wyczyscSwiat();
  ST.registerWebStudioSettings();
  await game.settings.set(NS, 'studioWorldId', '');
  await game.settings.set(NS, 'studioGmKeys', {});
  await game.settings.set(NS, 'studioPendingSync', {});
  await game.settings.set(NS, 'startStatMethod', 'random');
  ustawFetch();
});

test('web-studio-sync: serializeActorSnapshot zwraca spójny obraz postaci i jej przedmiotów', async () => {
  const woj = await K.postac({ nazwa: 'Gerard', archetyp: 'wojownik', sciezka: 'Bojownik', rasowy: 'Wytrzymały', archetypowy: 'Mocny Cios', bron: 'Długi Miecz', zbroja: 'Średnia Zbroja', poziom: 3 });
  const snap = ST.serializeActorSnapshot(woj);
  assert.equal(snap.id, woj.id);
  assert.equal(snap.name, 'Gerard');
  assert.equal(snap.type, 'character');
  assert.equal(snap.system.archetype, 'wojownik');
  assert.equal(snap.system.level, 3);
  assert.equal(snap.system.stats.sf, woj.system.stats.sf);
  assert.ok(snap.system.derived?.defense != null);
  assert.ok(snap.items.some((i) => i.type === 'weapon' && i.name === 'Długi Miecz'));
  assert.ok(snap.items.some((i) => i.type === 'talent' && i.name === 'Mocny Cios'));
});

test('web-studio-sync: kategoria character — walidacja (bez podwójnego losowania), ostrzeżenie metody cech i zatwierdzenie', async () => {
  const sub = { category: 'character', title: 'Nowy bohater', payload: { draft: szkicPostaci() } };

  // Sprawdzenie, że validateStudioSubmission wywołuje buildCreation tylko raz (nie losuje talentów dwukrotnie)
  const subBezLosu = { category: 'character', title: 'Nowy bohater', payload: { draft: szkicPostaci({ drawnTalents: undefined }) } };
  const zmierzLosowania = (fn) => {
    let ile = 0;
    const orig = Math.random;
    Math.random = () => { ile++; return 0.1; };
    try { return [fn(), ile]; } finally { Math.random = orig; }
  };
  const { buildCreation } = await import(M + 'creator.mjs');
  const [, jednoWywolanie] = zmierzLosowania(() => buildCreation(subBezLosu.payload.draft));
  const [vBezLosu, walidacjaLosowania] = zmierzLosowania(() => ST.validateStudioSubmission(subBezLosu));
  assert.equal(vBezLosu.ok, true);
  assert.ok(jednoWywolanie > 0);
  assert.equal(walidacjaLosowania, jednoWywolanie, 'validateStudioSubmission powinno wywołać buildCreation dokładnie raz');

  const v = ST.validateStudioSubmission(sub);
  assert.equal(v.ok, true);
  assert.ok(v.built?.actorData);
  assert.equal(v.errors.length, 0);

  // Ostrzeżenie, gdy statMode różni się od dozwolonej metody MG
  await game.settings.set(NS, 'startStatMethod', 'pointbuy');
  const vWarn = ST.validateStudioSubmission(sub);
  assert.equal(vWarn.ok, true);
  assert.ok(vWarn.warnings.some((w) => /inny sposób ustalania cech/.test(w)));
  await game.settings.set(NS, 'startStatMethod', 'random');

  // Błędny draft (brak wymaganych pól)
  const vBad = ST.validateStudioSubmission({ category: 'character', payload: { draft: { name: '' } } });
  assert.equal(vBad.ok, false);
  assert.equal(vBad.built, null);

  // Zatwierdzenie tworzy nowego Aktora z przedmiotami startowymi
  const res = await ST.applyStudioSubmission(sub);
  assert.equal(res.actor.name, 'Caleb');
  assert.equal(res.actor.type, 'character');
  assert.ok(Array.from(res.actor.items).some((i) => i.name === 'Długi Miecz'));
});

test('web-studio-sync: kategoria spell — przeliczanie po stronie Foundry, blokada gmCustom/scroll, tworzenie i aktualizacja', async () => {
  const mag = await K.postac({ nazwa: 'Alaric', archetyp: 'polmag', sciezka: 'Biały Magik', rasowy: 'Wytrzymały', archetypowy: 'Umiejętności Magiczne', poziom: 2 });

  const stanCzaru = {
    mode: 'spell',
    name: 'Ognista Iskra',
    spellClass: 'Półmag',
    tier: 1,
    desc: '',
    focus: 0,
    dmg: 2,
    pen: 0,
    elName: '',
    element: 0,
    statdmg: false,
    heal: 0,
    barrier: 0,
    hitbonus: 0,
    haste: false,
    state: '0',
    armorminus: 0,
    hitminus: 0,
    odpminus: 0,
    range: 2,
    aoe: false,
    duration: 0,
    reaction: false,
    book: false,
    minusop: 0,
    customCost: 0,
    risks: {},
    scroll: true, // powinno zostać usunięte po stronie Foundry
    calculated: { finalCost: 0, op: 1, valid: true }, // sfałszowane liczby klienta
  };

  // GM Custom i customCost muszą zostać odrzucone
  const vCustom = ST.validateStudioSubmission({
    category: 'spell',
    actorId: mag.id,
    payload: { state: { ...stanCzaru, gmCustom: [{ label: 'hack', cost: -5 }] } },
  });
  assert.equal(vCustom.ok, false);
  assert.ok(vCustom.errors.some((e) => /GM Custom/.test(e)));

  // Brak danych konstrukcji
  const vEmpty = ST.validateStudioSubmission({ category: 'spell', actorId: mag.id, payload: {} });
  assert.equal(vEmpty.ok, false);

  // Poprawny czar -> walidacja przelicza własny koszt i usuwa flagę zwoju
  const subNew = { category: 'spell', title: 'Ognista Iskra', actorId: mag.id, payload: { state: stanCzaru } };
  const vOk = ST.validateStudioSubmission(subNew);
  assert.equal(vOk.ok, true, vOk.errors.join('; '));
  assert.equal(vOk.safeState.scroll, undefined);
  assert.ok(vOk.calc.finalCost > 0, 'Foundry musi przeliczyć realny koszt, nie ufać calculated z klienta');

  // Tworzenie nowego czaru
  await ST.applyStudioSubmission(subNew);
  const utworzony = Array.from(mag.items).find((i) => i.type === 'spell' && i.name === 'Ognista Iskra');
  assert.ok(utworzony);
  await utworzony.update({ 'system.prepared': true });

  // Aktualizacja istniejącego czaru zachowuje _id i stan prepared
  const subUpd = {
    category: 'spell',
    title: 'Ognista Iskra II',
    actorId: mag.id,
    payload: { itemId: utworzony.id, state: { ...stanCzaru, name: 'Ognista Iskra II' } },
  };
  await ST.applyStudioSubmission(subUpd);
  const zaktualizowany = mag.items.get(utworzony.id);
  assert.equal(zaktualizowany.name, 'Ognista Iskra II');
  assert.equal(zaktualizowany.system.prepared, true);
});

test('web-studio-sync: kategoria maneuver — walidacja broni, bilansu, tworzenie i aktualizacja', async () => {
  const woj = await K.postac({ nazwa: 'Tymon', archetyp: 'wojownik', sciezka: 'Bojownik', rasowy: 'Wytrzymały', archetypowy: 'Mocny Cios', bron: 'Długi Miecz', poziom: 2 });
  const miecz = Array.from(woj.items).find((i) => i.type === 'weapon' && i.name === 'Długi Miecz');
  assert.ok(miecz?.system.equipped);

  const zbilansowany = {
    mode: 'maneuver',
    name: 'Silne Cięcie',
    weaponId: miecz.id,
    w_name: miecz.name,
    strong: 1,
    accurate: 0,
    pen: 0,
    knockdown: false,
    bloody: false,
    stun: false,
    sweep: 0,
    customCost: 0,
    twoHanded: false,
    fast: 0,
    pay_dmg: 0,
    pay_op: 1,
    pay_hit: 0,
  };

  // Niezbilansowany manewr -> odrzucony
  const vUnbal = ST.validateStudioSubmission({
    category: 'maneuver',
    actorId: woj.id,
    payload: { state: { ...zbilansowany, pay_op: 0 } },
  });
  assert.equal(vUnbal.ok, false);
  assert.ok(vUnbal.errors.some((e) => /zbilansowany/.test(e)));

  // Niewyposażona broń -> odrzucona
  const vNoWeapon = ST.validateStudioSubmission({
    category: 'maneuver',
    actorId: woj.id,
    payload: { state: { ...zbilansowany, weaponId: 'brak', w_name: 'Nieistniejąca' } },
  });
  assert.equal(vNoWeapon.ok, false);
  assert.ok(vNoWeapon.errors.some((e) => /nie jest obecnie wyposażona/.test(e)));

  // Poprawny manewr -> tworzenie i aktualizacja
  const subM = { category: 'maneuver', title: 'Silne Cięcie', actorId: woj.id, payload: { state: zbilansowany } };
  const vM = ST.validateStudioSubmission(subM);
  assert.equal(vM.ok, true, vM.errors.join('; '));
  await ST.applyStudioSubmission(subM);
  const manewr = Array.from(woj.items).find((i) => i.type === 'maneuver' && i.name === 'Silne Cięcie');
  assert.ok(manewr);

  await ST.applyStudioSubmission({
    category: 'maneuver',
    title: 'Mocniejsze Cięcie',
    actorId: woj.id,
    payload: { itemId: manewr.id, state: { ...zbilansowany, name: 'Mocniejsze Cięcie' } },
  });
  assert.equal(woj.items.get(manewr.id).name, 'Mocniejsze Cięcie');
});

test('web-studio-sync: kategorie loadout i xp — walidacja, ostrzeżenia i aplikacja na aktorze', async () => {
  const woj = await K.postac({ nazwa: 'Bram', archetyp: 'wojownik', sciezka: 'Bojownik', rasowy: 'Wytrzymały', archetypowy: 'Mocny Cios', bron: 'Długi Miecz', zbroja: 'Lekka Zbroja', poziom: 2 });
  const miecz = Array.from(woj.items).find((i) => i.type === 'weapon' && i.name === 'Długi Miecz');
  const zbroja = Array.from(woj.items).find((i) => i.type === 'armor' && i.name === 'Lekka Zbroja');

  // Loadout: odpięcie broni, dodanie nowego przedmiotu z katalogu + ostrzeżenie o nieistniejącym ID
  const subLoadout = {
    category: 'loadout',
    title: 'Zmiana ekwipunku',
    actorId: woj.id,
    payload: {
      preparedIds: [],
      equippedIds: [zbroja.id, 'nieistniejace-id'],
      newItems: [{ name: 'Sztylet' }],
    },
  };
  const vL = ST.validateStudioSubmission(subLoadout);
  assert.equal(vL.ok, true, vL.errors.join('; '));
  assert.ok(vL.warnings.some((w) => /Pominięto nieistniejący/.test(w)));
  assert.ok(vL.warnings.some((w) => /doda wskazane przedmioty/.test(w)));
  await ST.applyStudioSubmission(subLoadout);
  assert.equal(miecz.system.equipped, false);
  assert.equal(zbroja.system.equipped, true);
  assert.ok(Array.from(woj.items).some((i) => i.name === 'Sztylet'));

  // XP: pusty plan i brak EXP są odrzucane
  await woj.update({ 'system.xp': 10 });
  assert.equal(ST.validateStudioSubmission({ category: 'xp', actorId: woj.id, payload: {} }).ok, false);
  const vNoXp = ST.validateStudioSubmission({ category: 'xp', actorId: woj.id, payload: { growthStats: ['sf', 'zr', 'per'] } });
  assert.equal(vNoXp.ok, false);
  assert.ok(vNoXp.errors.some((e) => /Brak wystarczającego EXP/.test(e)));

  // Poprawny zakup przyrostu cech + talentu ogólnego
  await woj.update({ 'system.xp': 500 });
  const sfPrzed = woj.system.stats.sf;
  const subXp = {
    category: 'xp',
    title: 'Rozwój po sesji',
    actorId: woj.id,
    payload: { growthStats: ['sf', 'zr', 'per'], talents: [{ name: 'Żywotny', rank: 1, teacher: false }] },
  };
  const vXp = ST.validateStudioSubmission(subXp);
  assert.equal(vXp.ok, true, vXp.errors.join('; '));
  await ST.applyStudioSubmission(subXp);
  assert.ok(woj.system.stats.sf > sfPrzed);
  assert.ok(Array.from(woj.items).some((i) => i.type === 'talent' && i.name === 'Żywotny'));
  assert.ok(woj.system.xp < 500);
});

test('web-studio-sync: kategoria gm_tool (gm_encounter, gm_item, gm_talent), błędy ogólne i wymóg MG', async () => {
  const graczPostac = await K.postac({ nazwa: 'Odbiorca', archetyp: 'wojownik', sciezka: 'Bojownik', rasowy: 'Wytrzymały', archetypowy: 'Mocny Cios', poziom: 2 });

  // Nieistniejący aktor i nieobsługiwana kategoria
  assert.equal(ST.validateStudioSubmission({ category: 'loadout', actorId: 'brak' }).ok, false);
  assert.equal(ST.validateStudioSubmission({ category: 'nieznana', actorId: graczPostac.id }).ok, false);
  assert.equal(ST.validateStudioSubmission({ category: 'gm_tool', payload: { gmKind: 'cos' } }).ok, false);

  // gm_encounter: pusta lista odrzucana, poprawna tworzy wrogów i szablon
  assert.equal(ST.validateStudioSubmission({ category: 'gm_tool', payload: { gmKind: 'gm_encounter', entries: [] } }).ok, false);
  const subEnc = {
    category: 'gm_tool',
    payload: {
      gmKind: 'gm_encounter',
      name: 'Zasadzka w lesie',
      partyIds: [graczPostac.id],
      partyCount: 1,
      entries: [{ name: 'Wilk', count: 2, category: 'minion', archetype: 'bestia_brutal', stats: { combatLevel: 1 }, tags: [] }],
    },
  };
  const vEnc = ST.validateStudioSubmission(subEnc);
  assert.equal(vEnc.ok, true);
  const rEnc = await ST.applyStudioSubmission(subEnc);
  assert.match(rEnc.message, /Utworzono 2 przeciwników/);

  // gm_item: poprawny przedmiot magiczny na kartę gracza i do folderu Skarby MG
  const baseMiecz = structuredClone(WEAPONS.find((w) => w.name === 'Długi Miecz'));
  const draftItem = {
    schema: 120,
    name: 'Miecz Świtu',
    tier: 2,
    type: 'sword',
    base: baseMiecz,
    material: -1,
    artifact: false,
    cursed: false,
    curse: { name: '', description: '', refund: 0 },
    aspects: [{ id: 'hit', cost: 1, label: '+10 BGŁ ataku tej broni' }],
  };
  const subItemActor = { category: 'gm_tool', payload: { gmKind: 'gm_item', draft: draftItem, targetActorId: graczPostac.id } };
  assert.equal(ST.validateStudioSubmission(subItemActor).ok, true);
  await ST.applyStudioSubmission(subItemActor);
  assert.ok(Array.from(graczPostac.items).some((i) => i.name === 'Miecz Świtu'));

  const subItemFolder = { category: 'gm_tool', payload: { gmKind: 'gm_item', draft: { ...draftItem, name: 'Skarb W Folderze' } } };
  await ST.applyStudioSubmission(subItemFolder);
  assert.ok(Array.from(game.items).some((i) => i.name === 'Skarb W Folderze'));

  // gm_talent: buff bez targetActor -> błąd; talent specjalny z drugim archetypem -> sukces
  const vBuffNoTarget = ST.validateStudioSubmission({
    category: 'gm_tool',
    payload: { gmKind: 'gm_talent', draft: { name: 'Błogosławieństwo', kind: 'buff', tier: 1, values: { defense: 5 } } },
  });
  assert.equal(vBuffNoTarget.ok, false);

  const subTalent = {
    category: 'gm_tool',
    payload: {
      gmKind: 'gm_talent',
      targetActorId: graczPostac.id,
      draft: { name: 'Dar Zakonu', kind: 'talent', tier: 1, values: { defense: 5 }, secondaryArchetype: 'kaplan', secondaryMode: 'half', secondaryTier: 1 },
    },
  };
  assert.equal(ST.validateStudioSubmission(subTalent).ok, true);
  await ST.applyStudioSubmission(subTalent);
  assert.ok(Array.from(graczPostac.items).some((i) => i.type === 'talent' && i.name === 'Dar Zakonu'));
  assert.equal(graczPostac.system.secondaryArchetype.archetype, 'kaplan');

  // Zwykły gracz nie może wywołać applyStudioSubmission
  const zwykly = new User({ _id: 'GraczWS000000001', name: 'Gracz', isGM: false, active: true });
  game.users.set(zwykly.id, zwykly);
  const staryUser = game.user;
  game.user = zwykly;
  try {
    await assert.rejects(ST.applyStudioSubmission(subTalent), /tylko dla MG/);
  } finally {
    game.user = staryUser;
    game.users.delete(zwykly.id);
  }
});

test('web-studio-sync: checkStudioPending i checkSystemUpdate obsługują odpowiedzi i błędy', async () => {
  ustawFetch({
    inbox: { totalPending: 3, counts: { spell: 2, xp: 1 }, inviteCode: 'XYZ999' },
    custom: async (u) => {
      if (u.pathname.endsWith('/system.json')) return { ok: true, status: 200, json: async () => ({ version: '9.9.9-beta' }) };
      return null;
    },
  });

  const pend = await ST.checkStudioPending({ notify: true });
  assert.equal(pend.ok, true);
  assert.equal(pend.totalPending, 3);
  assert.equal(pend.inviteCode, 'XYZ999');
  assert.ok(F.powiadomienia.some((p) => p.typ === 'info' && /czeka 3 zgłoszeń/.test(p.tekst)));

  const upd = await ST.checkSystemUpdate({ notify: true });
  assert.equal(upd.latest, '9.9.9-beta');
  assert.equal(upd.hasUpdate, true);

  // Błąd HTTP przy sprawdzaniu aktualizacji
  ustawFetch({
    custom: async (u) => (u.pathname.endsWith('/system.json') ? { ok: false, status: 503, json: async () => ({}) } : null),
  });
  await assert.rejects(ST.checkSystemUpdate({ notify: false }), /HTTP 503/);
});
