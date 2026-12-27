import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as F from '../silnik/wezel.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SYS_DIR = path.resolve(HERE, '../../gahla-resurrected');
const M = '../../gahla-resurrected/module/';
const NS = 'gahla-resurrected';
const K = F.postacie;

const [AR, TE, PC, AB, MM, SZ, KW, ST, SQ, SH, CR] = await Promise.all([
  'automation-runtime',
  'turn-effects146',
  'player-creation',
  'ability-builder',
  'magiczny-manewr',
  'szansa',
  'karta-walki',
  'session-tools',
  'spell-quality',
  'sheets',
  'creator',
].map(n => import(M + n + '.mjs')));

const XSS = '<img src=x onerror=alert(1)>';
const XSS_ATTR = '" onclick="alert(1)';

const wojownik = (o = {}) => K.postac({
  archetyp: 'wojownik',
  sciezka: 'Bojownik',
  rasowy: 'Wytrzymały',
  archetypowy: 'Walka Wręcz',
  nacisk: ['sf', 'zr', 'per'],
  poziom: 1,
  ...o,
});

const szkicGracza = (o = {}) => ({
  name: 'Nowy Bohater',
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
  rolls: { zyw: 2, sf: 5, zr: 5, per: 5, er: 5, um: 5, og: 5, wia: 5 },
  ...o,
});

function dodajUzytkownika(dane) {
  const u = new User(dane);
  game.users.set(u.id, u);
  return u;
}

async function jakoUzytkownik(user, fn) {
  const poprzedni = game.user;
  game.user = user;
  try {
    return await fn();
  } finally {
    game.user = poprzedni;
  }
}

// ──────────────────── 1. Sockety / CONFIG.queries ────────────────────

test('bezpieczeństwo (turn-effects146): odrzuca podszyte message.userId, brak usera i brak authority()', async () => {
  F.wyczyscSwiat();
  const gmGlowny = game.user;
  const gmDrugi = dodajUzytkownika({ _id: 'UzytkownikMG99999', name: 'MG2', isGM: true, active: true });
  const wlasciciel = dodajUzytkownika({ _id: 'GraczWlasciciel01', name: 'Właściciel', isGM: false, active: true });
  const intruz = dodajUzytkownika({ _id: 'GraczIntruz000001', name: 'Intruz', isGM: false, active: true });
  const nieaktywny = dodajUzytkownika({ _id: 'GraczOffline00001', name: 'Offline', isGM: false, active: false });

  try {
    const a = await wojownik({ imie: 'Rycerz' });
    await a.update({ [`ownership.${wlasciciel.id}`]: 3, [`ownership.${intruz.id}`]: 0 });
    const [w] = await K.przeciwnicy({ archetyp: 'bestia_brutal', poziom: 2 });
    const combat = await F.utworzWalke([a, w]);
    await combat.startCombat();
    await combat.setFlag(NS, 'turnCursor146', null);

    // Rejestracja korzysta wyłącznie z CONFIG.queries, nie z game.socket.on
    let socketOnCalled = false;
    const origOn = game.socket.on;
    game.socket.on = () => { socketOnCalled = true; };
    try {
      TE.registerTurn146();
    } finally {
      game.socket.on = origOn;
    }
    assert.equal(socketOnCalled, false, 'registerTurn146 nie powinno używać game.socket.on');
    assert.equal(CONFIG.queries[TE.TURN146_QUERY], TE.handleTurn146Query);

    // Intruz podszywa się pod GM lub właściciela przez message.userId
    for (const spoofId of [gmGlowny.id, wlasciciel.id]) {
      const res = await TE.handleTurn146Query(
        { combatId: combat.id, actorUuid: a.uuid, phase: 'start', userId: spoofId, gm: true },
        { user: intruz },
      );
      assert.equal(res.ok, false, `podszycie userId=${spoofId} musi zostać odrzucone`);
      assert.equal(combat.flags?.[NS]?.turnCursor146, null);
    }

    // Brak queryOptions.user lub nieaktywny użytkownik albo fałszywy obiekt spoza game.users
    for (const badUser of [undefined, null, nieaktywny, { id: gmGlowny.id, isGM: true, active: true }]) {
      const res = await TE.handleTurn146Query(
        { combatId: combat.id, actorUuid: a.uuid, phase: 'start', userId: gmGlowny.id },
        { user: badUser },
      );
      assert.equal(res.ok, false);
    }

    // Drugi MG (nie-authority) i zwykły gracz nie przetwarzają żądania po stronie odbierającej
    for (const nonAuthority of [gmDrugi, wlasciciel]) {
      const res = await jakoUzytkownik(nonAuthority, () =>
        TE.handleTurn146Query({ combatId: combat.id, actorUuid: a.uuid, phase: 'start' }, { user: wlasciciel }),
      );
      assert.equal(res.ok, false);
      assert.match(res.error, /główny MG/);
    }

    // Uprawniony właściciel wywołujący requestTurn146 przez User#query przechodzi i zamyka turę
    await jakoUzytkownik(wlasciciel, async () => {
      await TE.requestTurn146(combat, a, 'start');
    });
    assert.equal(combat.flags?.[NS]?.turnCursor146?.actor, a.uuid);
    assert.equal(combat.flags?.[NS]?.turnCursor146?.closed, false);

    // Intruz nie może zakończyć cudzej tury nawet z podszytym message.userId
    const resEnd = await TE.handleTurn146Query(
      { combatId: combat.id, actorUuid: a.uuid, phase: 'end', userId: wlasciciel.id },
      { user: intruz },
    );
    assert.equal(resEnd.ok, false);
    assert.equal(combat.flags?.[NS]?.turnCursor146?.closed, false);

    // Właściciel może zakończyć własną turę
    await jakoUzytkownik(wlasciciel, async () => {
      await TE.requestTurn146(combat, a, 'end');
    });
    assert.equal(combat.flags?.[NS]?.turnCursor146?.closed, true);
  } finally {
    for (const id of [gmDrugi.id, wlasciciel.id, intruz.id, nieaktywny.id]) game.users.delete(id);
  }
});

test('bezpieczeństwo (player-creation): ignoruje message.userId, sprawdza authority() i izoluje requestId per nadawca', async () => {
  F.wyczyscSwiat();
  const gmGlowny = game.user;
  const gmDrugi = dodajUzytkownika({ _id: 'UzytkownikMG99998', name: 'MG2', isGM: true, active: true });
  const ofiara = dodajUzytkownika({ _id: 'GraczOfiara000001', name: 'Ofiara', isGM: false, active: true });
  const atakujacy = dodajUzytkownika({ _id: 'GraczAtakujacy001', name: 'Atakujący', isGM: false, active: true });
  const nieaktywny = dodajUzytkownika({ _id: 'GraczOffline00002', name: 'Offline', isGM: false, active: false });

  try {
    let socketOnCalled = false;
    const origOn = game.socket.on;
    game.socket.on = () => { socketOnCalled = true; };
    try {
      PC.registerPlayerCreation({ openCreator: () => {} });
    } finally {
      game.socket.on = origOn;
    }
    assert.equal(socketOnCalled, false, 'registerPlayerCreation nie powinno używać game.socket.on');
    assert.equal(CONFIG.queries[PC.CREATE_CHARACTER_QUERY], PC.handleCreateCharacterQuery);

    // Brak queryOptions.user, nieaktywny user lub podszyty obiekt spoza game.users
    for (const badUser of [undefined, null, nieaktywny, { id: ofiara.id, isGM: false, active: true }]) {
      const res = await PC.handleCreateCharacterQuery(
        { requestId: 'req-bad-' + Math.random(), userId: ofiara.id, draft: szkicGracza() },
        { user: badUser },
      );
      assert.equal(res.ok, false);
    }

    // Wywołanie u nie-authority (drugi MG lub gracz) odrzucone
    for (const nonAuthority of [gmDrugi, atakujacy]) {
      const res = await jakoUzytkownik(nonAuthority, () =>
        PC.handleCreateCharacterQuery({ requestId: 'req-non-auth', draft: szkicGracza() }, { user: atakujacy }),
      );
      assert.equal(res.ok, false);
      assert.match(res.error, /główny MG/);
    }

    // MG jako nadawca odrzucony
    const resGm = await PC.handleCreateCharacterQuery(
      { requestId: 'req-gm', userId: ofiara.id, draft: szkicGracza() },
      { user: gmGlowny },
    );
    assert.equal(resGm.ok, false);
    assert.match(resGm.error, /MG tworzy postacie bezpośrednio/);

    // Atakujący podaje message.userId = ofiara.id — postać MUSI należeć wyłącznie do atakującego, nigdy do ofiary
    const resSpoof = await PC.handleCreateCharacterQuery(
      { requestId: 'req-shared-id', userId: ofiara.id, draft: szkicGracza({ name: 'Postać Atakującego' }) },
      { user: atakujacy },
    );
    assert.equal(resSpoof.ok, true);
    const created = game.actors.get(resSpoof.actorId);
    assert.ok(created);
    assert.equal(created.ownership[atakujacy.id], 3, 'właścicielem musi być rzeczywisty nadawca z queryOptions.user');
    assert.equal(created.ownership[ofiara.id], undefined, 'podszyte message.userId nie może dostać własności');
    assert.equal(ofiara.character, null);

    // Powtórzenie tego samego requestId przez tego samego gracza jest odrzucone...
    const resDup = await PC.handleCreateCharacterQuery(
      { requestId: 'req-shared-id', draft: szkicGracza({ name: 'Duplikat' }) },
      { user: atakujacy },
    );
    assert.equal(resDup.ok, false);
    assert.match(resDup.error, /już przetworzone/);

    // ...ale nie blokuje innego gracza o tym samym requestId
    const resOther = await PC.handleCreateCharacterQuery(
      { requestId: 'req-shared-id', draft: szkicGracza({ name: 'Postać Ofiary' }) },
      { user: ofiara },
    );
    assert.equal(resOther.ok, true);
    assert.equal(game.actors.get(resOther.actorId)?.ownership?.[ofiara.id], 3);

    // Pełny przepływ klienta requestCharacterFromGM (gracz -> authorityUser().query)
    const createdViaQuery = await jakoUzytkownik(ofiara, () =>
      PC.requestCharacterFromGM(szkicGracza({ name: 'Przez Query' })),
    );
    assert.ok(createdViaQuery);
    assert.equal(createdViaQuery.name, 'Przez Query');
    assert.equal(createdViaQuery.ownership[ofiara.id], 3);
  } finally {
    for (const id of [gmDrugi.id, ofiara.id, atakujacy.id, nieaktywny.id]) game.users.delete(id);
  }
});

// ──────────────────── 2. escapeHTML (XSS) ────────────────────

test('bezpieczeństwo (escapeHTML): neutralizuje XSS w kartach czatu, dialogach i panelu walki', async () => {
  F.wyczyscSwiat();

  // 2a. turn-effects146: własna reguła tury z XSS w nazwie
  const a = await wojownik({ imie: `Wojownik ${XSS}` });
  const [w] = await K.przeciwnicy({ archetyp: 'bestia_brutal', poziom: 2 });
  await w.update({ name: `Wróg ${XSS}` });
  const combat = await F.utworzWalke([a, w]);
  await combat.startCombat();
  const xssRuleKey = 'xssTestRule146';
  TE.registerTurnRule146(xssRuleKey, { name: `Klątwa ${XSS}`, timing: 'startTurn', damageType: 'magical', dicePerStack: 1 });
  await a.createEmbeddedDocuments('ActiveEffect', [{ name: 'Klątwa', statuses: ['gahla-' + xssRuleKey], changes: [] }]);
  await TE.processTurnEffects146(a, { combatId: combat.id, round: 1, turn: 0, timing: 'startTurn' });
  const ruleMsg = [...game.messages].reverse().find(m => m.content.includes('Klątwa'));
  assert.ok(ruleMsg, 'powinna powstać wiadomość dla własnej reguły tury');
  assert.ok(!ruleMsg.content.includes('<img'), 'surowy tag <img> nie może trafić do wiadomości');
  assert.ok(ruleMsg.content.includes('&lt;img'), 'nazwa reguły musi być zescapowana');

  // 2b. documents.mjs: rollTest z payloadem XSS w etykiecie i atrybutach
  await a.update({ 'system.fate.personal': 2 });
  F.ustawLos(() => 0.25);
  await a.rollTest('sf', { label: `Test ${XSS} ${XSS_ATTR}`, promptModifier: false });
  const testMsg = [...game.messages].at(-1);
  assert.ok(!testMsg.content.includes('<img'));
  assert.ok(!testMsg.content.includes('onclick="alert'));
  assert.ok(testMsg.content.includes('&lt;img'));

  // 2c. documents.mjs: rollAttack + rollDamageAgainst z XSS w nazwie broni i celu
  const weapon = a.mainWeapon;
  await weapon.update({ name: `Miecz ${XSS} ${XSS_ATTR}` });
  F.ustawDialog((typ, cfg) => (cfg.window?.title ?? '').startsWith('Obrona: ') ? { kind: 'none' } : null);
  await a.rollAttack(w, weapon, { promptModifier: false, declaredDefense: { kind: 'none', defenseBonus: 0 } });
  const atkMsg = [...game.messages].reverse().find(m => m.content.includes('gahla-attack-card'));
  assert.ok(atkMsg);
  assert.ok(!atkMsg.content.includes('<img'));
  assert.ok(!atkMsg.content.includes('onclick="alert'));
  assert.ok(atkMsg.content.includes('&lt;img'));

  await a.rollDamageAgainst(w, weapon, { success: true, location: 'body', roll: 20 }, { skipAuraPrompt: true });
  const dmgMsg = [...game.messages].reverse().find(m => m.content.includes('gahla-damage-card'));
  assert.ok(dmgMsg);
  assert.ok(!dmgMsg.content.includes('<img'));
  assert.ok(!dmgMsg.content.includes('onclick="alert'));
  assert.ok(dmgMsg.content.includes('&lt;img'));

  // 2d. magiczny-manewr.mjs: weaveHtml, weaveStep, outcomeList
  const wh = MM.weaveHtml({ ok: true, name: `Czar ${XSS}`, cost: 2, stat: `UM ${XSS}`, threshold: 50, errors: [] });
  assert.ok(!wh.includes('<img') && wh.includes('&lt;img'));
  const whErr = MM.weaveHtml({ ok: false, name: XSS, errors: [`Błąd ${XSS}`] });
  assert.ok(!whErr.includes('<img') && whErr.includes('&lt;img'));
  const ws = MM.weaveStep({ uuid: `Item.${XSS_ATTR}`, name: `Czar ${XSS}`, roll: 20, threshold: 50, stat: `UM ${XSS}`, success: true, bonus: false, criticalSuccess: false }, { hit: true });
  assert.ok(!ws.includes('<img') && !ws.includes('onclick="alert') && ws.includes('&lt;img'));

  // 2e. szansa.mjs: attackChanceHtml z XSS w błędzie i nazwie cechy splotu
  const chErr = SZ.attackChanceHtml({ error: `Błąd ${XSS}` });
  assert.ok(!chErr.includes('<img') && chErr.includes('&lt;img'));
  const chWeave = SZ.attackChanceHtml({ threshold: 60, weave: { threshold: 50, stat: `UM ${XSS}` } });
  assert.ok(!chWeave.includes('<img') && chWeave.includes('&lt;img'));

  // 2f. karta-walki.mjs: combatPanelHTML nie wpuszcza surowego HTML
  await a.update({ 'system.combat.longDebt': 2 });
  const panelHtml = KW.combatPanelHTML(a);
  assert.ok(panelHtml.includes('Trwa Akcja Długa: zostało 2 OP'));
  assert.ok(!panelHtml.includes('<img'));

  // 2g. session-tools.mjs: showCombatReport i bezpieczna tabela
  let capturedDialog = null;
  F.ustawDialog((_typ, cfg) => { capturedDialog = cfg; return null; });
  await ST.showCombatReport({
    name: `Starcie ${XSS}`,
    events: [{ round: 1, type: 'attack', success: true }],
  });
  assert.ok(capturedDialog?.content);
  assert.ok(capturedDialog.content.includes('<table>'));
  assert.ok(!capturedDialog.content.includes('<img'));

  // 2h. sheets.mjs: promptAttackBonusAllocation i openAttackAction
  capturedDialog = null;
  F.ustawDialog((_typ, cfg) => { capturedDialog = cfg; return null; });
  await SH.promptAttackBonusAllocation(4, { location: 'head' });
  assert.ok(capturedDialog?.content);
  assert.ok(!capturedDialog.content.includes('<img'));

  capturedDialog = null;
  const origTarget = a.getTokenTargetActor;
  a.getTokenTargetActor = () => w;
  try {
    await SH.openAttackAction(a);
  } finally {
    a.getTokenTargetActor = origTarget;
  }
  assert.ok(capturedDialog?.content);
  assert.ok(!capturedDialog.content.includes('<img'));
  assert.ok(!capturedDialog.content.includes('onclick="alert'));
  assert.ok(capturedDialog.content.includes('&lt;img'));

  // 2i. documents.mjs: czar z XSS w nazwie (w tym krytyczna porażka / pech)
  const mag = await K.postac({ archetyp: 'polmag', sciezka: 'Dimidiagus', rasowy: 'Wytrzymały', poziom: 1, nacisk: ['um', 'er', 'per'] });
  await K.kupTalent(mag, 'Umiejętności Magiczne', 1);
  await mag.update({ 'system.combat.aura.value': 10 });
  const spell = await K.czar(mag, `Płomień ${XSS}`, { dmg: 2, range: 1 });
  F.ustawLos(() => 0.99);
  await spell.roll({ target: w, promptModifier: false });
  const spellMsg = [...game.messages].reverse().find(m => m.content.includes('Płomień'));
  assert.ok(spellMsg);
  assert.ok(!spellMsg.content.includes('<img'));
  assert.ok(spellMsg.content.includes('&lt;img'));
  const pechMsg = [...game.messages].reverse().find(m => m.content.includes('<h3>Pech:'));
  assert.ok(pechMsg, 'powinna powstać karta Pecha przy rzucie 100');
  assert.ok(!pechMsg.content.includes('<script'));
});

// ──────────────────── 3. document.write / noopener ────────────────────

test('bezpieczeństwo (ability-builder): drukowanie używa Blob URL z noopener,noreferrer i oczyszcza DOM', () => {
  const maliciousCard = {
    nodeType: 1,
    tagName: 'DIV',
    attributes: [
      { name: 'id', value: 'builder-card' },
      { name: 'class', value: `gahla-card-preview ${XSS_ATTR}` },
      { name: 'onclick', value: 'alert(1)' },
      { name: 'style', value: 'background:url(javascript:alert(1))' },
    ],
    childNodes: [
      {
        nodeType: 1,
        tagName: 'DIV',
        attributes: [{ name: 'class', value: 'c-title' }],
        childNodes: [{ nodeType: 3, nodeValue: `Kula Ognia ${XSS}` }],
      },
      {
        nodeType: 1,
        tagName: 'SCRIPT',
        attributes: [],
        childNodes: [{ nodeType: 3, nodeValue: 'alert("xss")' }],
      },
      {
        nodeType: 1,
        tagName: 'IFRAME',
        attributes: [{ name: 'src', value: 'https://evil.example' }],
        childNodes: [],
      },
      {
        nodeType: 1,
        tagName: 'IMG',
        attributes: [{ name: 'src', value: 'x' }, { name: 'onerror', value: 'alert(2)' }],
        childNodes: [],
      },
    ],
  };

  const sanitized = AB.sanitizePrintNode(maliciousCard);
  assert.ok(sanitized.includes('id="builder-card"'));
  assert.ok(sanitized.includes('Kula Ognia &lt;img'));
  assert.ok(!sanitized.includes('<script'), 'tag <script> z karty musi zostać wycięty');
  assert.ok(!sanitized.includes('alert("xss")'), 'zawartość <script> musi zostać wycięta');
  assert.ok(!sanitized.includes('<iframe'), 'tag <iframe> musi zostać wycięty');
  assert.ok(!sanitized.includes('<img'), 'tag <img> musi zostać wycięty');
  assert.ok(!sanitized.includes('onclick="alert'), 'atrybut onclick musi zostać wycięty lub zescapowany');
  assert.ok(!sanitized.includes('javascript:'), 'atrybut style z javascript: musi zostać wycięty');

  const opened = [];
  const revoked = [];
  const scheduled = [];
  let blobType = '';
  class FakeBlob {
    constructor(parts, opts) {
      this.parts = parts;
      blobType = opts?.type;
    }
  }

  const res = AB.openPrintCardWindow(maliciousCard, {
    BlobCtor: FakeBlob,
    createObjectURL: () => 'blob:gahla-test-card',
    revokeObjectURL: u => revoked.push(u),
    open: (url, target, features) => { opened.push({ url, target, features }); return null; },
    schedule: (fn, ms) => { scheduled.push({ fn, ms }); return { unref() {} }; },
  });

  assert.equal(blobType, 'text/html;charset=utf-8');
  assert.equal(res.url, 'blob:gahla-test-card');
  assert.equal(opened.length, 1);
  assert.equal(opened[0].url, 'blob:gahla-test-card');
  assert.equal(opened[0].target, '_blank');
  assert.match(opened[0].features, /\bnoopener\b/);
  assert.match(opened[0].features, /\bnoreferrer\b/);
  assert.equal(scheduled.length, 1);
  scheduled[0].fn();
  assert.deepEqual(revoked, ['blob:gahla-test-card']);
});

// ──────────────────── 4. Statyczna regresja całej bazy kodu ────────────────────

test('bezpieczeństwo (statyczny audyt): brak document.write, brak window.open bez noopener, brak game.socket i ufania message.userId', () => {
  const files = [];
  const walk = dir => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.mjs') || entry.name.endsWith('.js')) files.push(full);
    }
  };
  walk(SYS_DIR);
  assert.ok(files.length > 20, 'powinno zeskanować wszystkie moduły systemu');

  const stripComments = src => src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1');

  for (const file of files) {
    const rel = path.relative(SYS_DIR, file);
    const code = stripComments(fs.readFileSync(file, 'utf8'));

    assert.equal(/\bdocument\.write\s*\(/.test(code), false, `zakazane document.write w ${rel}`);
    assert.equal(/\bgame\.socket\.(on|emit)\s*\(/.test(code), false, `zakazane surowe game.socket w ${rel}`);
    assert.equal(/\bmessage\.userId\b/.test(code), false, `zakazane ufanie message.userId w ${rel}`);

    for (const m of code.matchAll(/\bwindow\.open\s*\(([^;)\n]*)\)/g)) {
      const args = m[1];
      if (/^\s*\.\.\.[a-zA-Z_$][\w$]*\s*$/.test(args)) continue; // wrapper (...a)=>window.open(...a)
      assert.match(args, /noopener/, `window.open bez noopener w ${rel}: ${m[0]}`);
    }
  }
});
