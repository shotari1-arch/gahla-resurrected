"""Dokładne tabele i porównanie z symulacjami: python policz.py → docs/symulacje/ICEPOOL-TABELE.md.

Liczby postaci bierze z kodu systemu (dane.mjs), a rzuty botów z docs/symulacje/wyniki/rzuty.json (zbierz.mjs).
"""
import json
import subprocess
from collections import defaultdict
from functools import cache
from math import ceil, sqrt
from pathlib import Path

from gahla import (SUKCES, UL, UT, ZW, atak, ile_atakow, k100, lokacja, obrazenia, rany, rany_z_ataku, splot, srednio_atakow, szansa, test, wynik)
from icepool import d
from icepool import map as polacz

TU = Path(__file__).parent
SYM = TU.parent.parent / 'docs' / 'symulacje'
DANE = json.loads(subprocess.run(['node', TU / 'dane.mjs'], capture_output=True, check=True, text=True).stdout)
RZUTY = json.loads((SYM / 'wyniki' / 'rzuty.json').read_text(encoding='utf8'))
MAGICZNE = json.loads((SYM / 'wyniki' / 'magiczne.json').read_text(encoding='utf8'))
WROGOWIE = {'bestia_brutal': 'Brutal', 'czolg_obronca': 'Obrońca', 'skrytobojca_lowca': 'Skrytobójca', 'adept_mroku_mag': 'Adept'}
wynik_md = ['# Dokładne prawdopodobieństwa: tabele', 'Plik tworzy `narzedzia/prawdopodobienstwo/policz.py`. Wnioski są w [ICEPOOL.md](ICEPOOL.md). Wszystkie wartości „dokładnie” są policzone bez losowania.']


def l(x, m=1):
    return f'{float(x):.{m}f}'.replace('.', ',').replace('-', '−')


def pr(x, m=1):
    return l(100 * x, m) + '%'


def tab(tytul, glowa, wiersze, opis=''):
    wynik_md.append(f'## {tytul}' if tytul[0].isdigit() else f'### {tytul}')
    if opis:
        wynik_md.append(opis)
    wynik_md.append('\n'.join(['| ' + ' | '.join(glowa) + ' |', '|' + '|'.join(['---'] + ['---:'] * (len(glowa) - 1)) + '|'] + ['| ' + ' | '.join(map(str, w)) + ' |' for w in wiersze]))


def oba(t, c, tryb=ZW):
    return splot(t, c, tryb).probability_where(lambda a, b: a in SUKCES and b in SUKCES, star=True)


# ───────────── 1. test k100 ─────────────
PROGI = (20, 30, 40, 50, 55, 60, 70, 80, 90)
tab('1. Test k100: szansa sukcesu', ['Próg', 'Ułatwienie', 'Zwykły', 'Utrudnienie', 'Ułatwienie daje', 'Utrudnienie zabiera', 'Dwa rzuty, lepszy', 'Dwa rzuty, gorszy'],
    [[t, pr(szansa(t, UL)), pr(szansa(t)), pr(szansa(t, UT)), '+' + l(100 * (szansa(t, UL) - szansa(t))), l(100 * (szansa(t, UT) - szansa(t))), pr(1 - (1 - szansa(t))**2), pr(szansa(t)**2)] for t in PROGI],
    'Ułatwienie i Utrudnienie to jeden rzut czytany w dwie strony. Dwie ostatnie kolumny pokazują dla porównania zwykłe „rzuć dwa razy”.')
tab('Rodzaje wyniku', ['Próg', 'Tryb', 'Krytyczny sukces', 'Sukces z bonusem', 'Sukces', 'Porażka', 'Krytyczna porażka'],
    [[t, n, *(pr(test(t, x).probability(w)) for w in ('ks', 'b', 's', 'p', 'kp'))] for t in (30, 55, 80) for n, x in (('Ułatwienie', UL), ('Zwykły', ZW), ('Utrudnienie', UT))])

for tryb, nazwa in ((UL, 'Ułatwieniu'), (UT, 'Utrudnieniu')):
    g = defaultdict(list)
    for t in range(6, 96):
        g[szansa(t, tryb)].append(t)
    tab(f'Progi, które przy {nazwa} dają tę samą szansę', ['Progi', 'Szansa'], [[f'{v[0]}–{v[-1]}', pr(k)] for k, v in g.items() if len(v) > 1])


def lokacje(prog, tryb, rodzaj=SUKCES):
    r = k100(tryb).map(lambda r, m: lokacja(m) if wynik(r, prog) in rodzaj else 'nie', star=True)
    s = 1 - r.probability('nie')
    return [pr(r.probability(x) / s) if s else 'brak' for x in ('glowa', 'lewa reka', 'prawa reka', 'korpus', 'prawa noga', 'lewa noga')]


tab('Lokacja trafienia, gdy atak trafi', ['Atak', 'Głowa', 'Lewa ręka', 'Prawa ręka', 'Korpus', 'Prawa noga', 'Lewa noga'],
    [[n, *lokacje(*a)] for n, a in (('Próg 30', (30, ZW)), ('Próg 55', (55, ZW)), ('Próg 80', (80, ZW)), ('Sam krytyczny sukces', (55, ZW, ('ks',))), ('Próg 55, Ułatwienie', (55, UL)), ('Próg 55, Utrudnienie', (55, UT)))],
    'Tabela lokacji zakłada 9 / 15 / 20 / 35 / 10 / 11%. Lokację wskazuje ten sam rzut co trafienie, więc naprawdę zależy ona od Progu.')

# ───────────── 2. Magiczne Manewry ─────────────
S = DANE['splot']
tab('2. Magiczne Manewry: dopłata OP', ['Kości czaru', 'Złożoność', 'T1 (−1)', 'T2 (−2)', 'T3 (−4)', 'T4 (−6)'],
    [[f'{n}k10', z, *(f"+{max(S['minimum'], z - S['znizka'][t])}" if z <= S['limit'][t] else 'ponad limit' for t in (1, 2, 3, 4))] for n, z in ((int(n), z) for n, z in DANE['czary'].items()) if z <= S['limit'][4]],
    'Czar bez dodatków, zasięg Rzucający. Limit Złożoności to 3 / 5 / 8 / 10.')
tab('Jeden rzut na dwa progi', ['Trafienie', 'UM/WIA', 'Cios i czar', 'Sam cios', 'Czar przepada, choć test UM/WIA udany', 'Oba nieudane', 'Dwa osobne rzuty: cios i czar', 'Zysk z jednego rzutu'],
    [[t, c, pr(oba(t, c)), pr(szansa(t) - oba(t, c)), pr(szansa(c) - oba(t, c)), pr(1 - szansa(t) - szansa(c) + oba(t, c)), pr(szansa(t) * szansa(c)), '+' + l(100 * (oba(t, c) - szansa(t) * szansa(c)))] for t in (45, 55, 70, 85) for c in (35, 45, 55, 65)])
tab('To samo z Ułatwieniem i Utrudnieniem', ['Trafienie', 'UM/WIA', 'Ułatwienie', 'Zwykły', 'Utrudnienie'],
    [[t, c, *(pr(oba(t, c, x)) for x in (UL, ZW, UT))] for t, c in ((55, 35), (55, 45), (70, 45), (70, 55))], 'Szansa na cios i czar razem.')
M = DANE['bronie']['Miecz Półtoraręczny']
w = []
for tier, tr, um in ((1, 55, 40), (2, 55, 37), (2, 55, 45), (3, 55, 50), (4, 55, 55), (3, 35, 65), (4, 35, 65)):
    n = max(int(k) for k, z in DANE['czary'].items() if z <= S['limit'][tier])
    for kosci in sorted({max(1, S['znizka'][tier]), n}):
        z = DANE['czary'][str(kosci)]
        if z > S['limit'][tier]:
            continue
        op = max(S['minimum'], z - S['znizka'][tier])
        sam = atak(tr, M['kosci'], M['pen']).map(lambda o: max(0, o)).mean()
        czar = splot(tr, um).map(lambda a, b, kosci=kosci: kosci @ d(10) if a in SUKCES and b in SUKCES else 0, star=True).mean()
        w.append([f'T{tier}, trafienie {tr}, UM {um}', f'{kosci}k10', f'+{op}', l(sam / M['op'], 2), l(czar / op, 2), l((sam + czar) / (M['op'] + op), 2), ('+' if sam + czar > sam / M['op'] * (M['op'] + op) else '') + l(100 * ((sam + czar) / (M['op'] + op) / (sam / M['op']) - 1)) + '%'])
tab('Czy czar w splocie się opłaca', ['Postać', 'Czar', 'Dopłata OP', 'Obrażenia na OP: sam cios', 'Obrażenia czaru na dopłacony OP', 'Obrażenia na OP: całość', 'Zmiana'], w,
    'Miecz Półtoraręczny (6k10, 7 OP), bez premii z talentów, cel bez pancerza. Dwa czary na Tier: najdroższy z dopłatą +1 OP i największy w limicie. Bez Punktów Jakości czaru i bez skutków dodatkowych.')

# ───────────── porównanie z badaniem P67 ─────────────
w = []
for wariant, nazwa in (('D+', 'w grze: jeden rzut, zniżka 1/2/4/6'), ('B+', 'jeden rzut, stara zniżka'), ('A+', 'dwa osobne rzuty')):
    s = defaultdict(float)
    for postac in ('wojownik-mag', 'święty rycerz', 'łowca-mag', 'mag bojowy'):
        x = defaultdict(float)
        for k, v in MAGICZNE.items():
            p, war, _, ile, _ = k.split('|')
            if p != postac or war != wariant or ile == 'druzyna' or not v['opis']['mm'][0]:
                continue
            o, n = v['opis']['mm'][0], len(v['zapis']) * v['staty']['mm'][0]
            t, c = round(100 * o['szansaTrafienia']), round(100 * o['szansaCzaru'])
            x['n'] += n
            x['traf'] += n * float(szansa(t))
            x['oba'] += n * float(szansa(t) * szansa(c) if wariant == 'A+' else oba(t, c))
            x['straf'] += len(v['zapis']) * v['staty']['mmTraf'][0]
            x['soba'] += len(v['zapis']) * v['staty']['mmWszedl'][0]
        if postac != 'mag bojowy':
            for q in x:
                s[q] += x[q]
        w.append([f'{postac}, {nazwa}', round(x['n']), pr(x['traf'] / x['n']), pr(x['straf'] / x['n']), pr(x['oba'] / x['n']), pr(x['soba'] / x['n']), pr(x['oba'] / x['traf']), pr(x['soba'] / x['straf'])])
    w.append([f'**trzy postacie, {nazwa}**', round(s['n']), pr(s['traf'] / s['n']), pr(s['straf'] / s['n']), pr(s['oba'] / s['n']), pr(s['soba'] / s['n']), pr(s['oba'] / s['traf']), pr(s['soba'] / s['straf'])])
tab('Badanie P67 wobec dokładnych wartości', ['Postać i wersja', 'Użyć', 'Trafia: dokładnie, bez obrony', 'Trafia: symulacja', 'Cios i czar: dokładnie, bez obrony', 'Cios i czar: symulacja', 'Czar, gdy cios wszedł: dokładnie', 'Czar, gdy cios wszedł: symulacja'], w,
    'Dokładnie: Progi z najlepszej konstrukcji przeciw przeciętnemu Żołnierzowi, bez Uniku i Parowania. Symulacja: bot używa Magicznego Manewru zawsze, gdy może.')

w = []
for postac in ('wojownik-mag', 'święty rycerz', 'łowca-mag', 'mag bojowy'):
    U = [x for x in RZUTY['um'] if x[0][0] == 'osobne' and x[0][1] == postac]
    n = sum(x[1] for x in U)
    x = [v for k, v in MAGICZNE.items() if k.startswith(postac + '|D+|') and 'druzyna' not in k]
    o = x[0]['opis']['mm'][0]
    uzyc = sum(len(v['zapis']) * v['staty']['mm'][0] for v in x)
    w.append([postac, n, pr(oba(round(100 * o['szansaTrafienia']), round(100 * o['szansaCzaru']))), pr(sum(i * oba(k[2], k[3], k[4]) for k, i, *_ in U) / n), pr(sum(q[3] for q in U) / n), pr(sum(q[5] for q in U) / n), pr(sum(len(v['zapis']) * v['staty']['mmWszedl'][0] for v in x) / uzyc)])
tab('Skąd bierze się różnica: cios i czar razem', ['Postać', 'Rzutów', 'Dokładnie, bez obrony', 'Dokładnie, po Uniku', 'Symulacja, po Uniku', 'Symulacja, po Uniku i Parowaniu', 'Badanie P67'], w,
    'Nowe walki z osobnymi ziarnami. Badanie P67 liczy użycie razem z przerzutem pudła z talentu, dlatego jego wynik jest trochę wyższy.')

# ───────────── 3. obrażenia i Rany ─────────────
KOLEJNOSC = ('glowa', 'lewa reka', 'prawa reka', 'korpus', 'prawa noga', 'lewa noga')


def bot_rany(prog, kosci, progi, pancerz, pen):
    """Ocena bota z silnik/walka.mjs: trzy punkty rozkładu zamiast całego, bez stałej premii i pomijania niskich kości."""
    k = max(0, kosci - max(0, pancerz - pen)) + .6
    return max(.05, min(.95, prog / 100)) * sum(rany(max(0, 5.5 * k + z * 2.87 * sqrt(k)), progi) for z in (-1.2, 0, 1.2)) / 3


w = []
for poziom, p in DANE['poziomy'].items():
    h = p['wojownik']
    for a, nazwa in WROGOWIE.items():
        b = p[a]
        t = b['trafienie'] - h['obrona']
        r = rany_z_ataku(tuple(h['progi']), t, b['kosci'], b['pen'], tuple(zip(KOLEJNOSC, h['pancerz'])), h['pomija'][3], b['stale'])
        bot = bot_rany(t, b['kosci'], h['progi'], h['pancerz'][3], b['pen'])
        w.append([f'{nazwa}, poziom {poziom}', t, f"{b['kosci']}k10", '/'.join(map(str, h['progi'])), *(pr(r.probability(i)) for i in range(3)), pr(r.probability('>=', 3)), l(r.mean(), 2), l(bot, 2), l(100 * (bot / float(r.mean()) - 1), 0) + '%'])
tab('3. Rany Wojownika po jednym ataku Żołnierza', ['Atakuje', 'Próg', 'Broń', 'Progi na 1/2/3 Rany', '0 Ran', '1 Rana', '2 Rany', '3 i więcej', 'Średnio: dokładnie', 'Średnio: ocena bota', 'Błąd bota'], w,
    'Wojownik w zbroi z kreatora (Pancerz 2, pomija jedynki), bez Uniku, Parowania i manewrów. „Ocena bota” to przybliżenie z `silnik/walka.mjs`, którym bot wybiera działanie. Rany zadane w walce liczy już kod systemu.')

# ───────────── 4. obrona ─────────────
h, b = DANE['poziomy']['5']['wojownik'], DANE['poziomy']['5']['bestia_brutal']
tr, par = b['trafienie'] - h['obrona'], h['zr'] + h['bgl'] - b['bgl'] + h['parujaca']
arg = dict(kosci=b['kosci'], pancerz=h['pancerz'][3], pomija=h['pomija'][3])
bez = rany_z_ataku(tuple(h['progi']), tr, **arg)
w = [['Bez reakcji', 0, pr(szansa(tr)), l(bez.mean(), 2), 'brak', pr(bez.probability('>=', 2))]]
for n in range(1, 5):
    r = rany_z_ataku(tuple(h['progi']), tr - 5 * n, **arg)
    w.append([f'Unik za {n}', n, pr(szansa(tr - 5 * n)), l(r.mean(), 2), l((bez.mean() - r.mean()) / n, 3), pr(r.probability('>=', 2))])
kp = max(1, ceil(h['op'] / 2))
r = rany_z_ataku(tuple(h['progi']), tr, **arg, parowanie=par)
w.append([f'Parowanie, próg {par}', kp, pr(szansa(tr) * (1 - szansa(par))), l(r.mean(), 2), l((bez.mean() - r.mean()) / kp, 3), pr(r.probability('>=', 2))])
tab('4. Unik i Parowanie', ['Obrona', 'Segmenty', 'Atak trafia', 'Średnio Ran', 'Ran mniej na segment', 'Szansa na 2 i więcej Ran'], w, f'Wojownik na 5. poziomie broni się przed Brutalem: Próg {tr}, {b["kosci"]}k10.')
tab('Kiedy Parowanie wygrywa z Unikiem', ['Próg Parowania', *(f'Próg ataku {t}' for t in (40, 55, 70, 85))],
    [[q, *(f'{pr(szansa(t) * (1 - szansa(q)))} / {pr(szansa(t - 20))}' for t in (40, 55, 70, 85))] for q in (20, 30, 40, 50, 60, 70)], 'Szansa, że atak trafi: po Parowaniu / po Uniku za 4 segmenty.')

# ───────────── 5. kilka celów ─────────────
lo = DANE['poziomy']['8']['lowca']
w = []


@cache
def obr(t, kosci, tryb=ZW):
    return float(atak(t, kosci, lo['pen'], 0, 0, lo['stale'], tryb).map(lambda o: max(0, o)).mean())


for t in (35, 45, 55, 65, 75):
    k = lo['kosci']
    j = obr(t, k)
    # Punkty Bonusowe należą się raz, na głównym celu.
    dod = lambda t, k, tryb=ZW: float(szansa(t, tryb) * (obrazenia(k) + lo['stale']).mean())  # noqa: E731
    w.append([t, pr(szansa(t)), *(l(100 * n * szansa(t, x), 0) + '%' for n, x in ((2, UT), (3, ZW))), l(j), l(obr(t, k - 1, UT) + dod(t, k - 1, UT)), l(obr(t, k, UT) + dod(t, k, UT)), l(obr(t, k) + dod(t, k)), l(obr(t, k) + 2 * dod(t, k))])
tab('5. Grad Strzał wobec jednego strzału', ['Próg', 'Trafień: strzał', 'Trafień: Grad T1–T2 (2 cele, Utrudnienie)', 'Trafień: Grad T3 (3 cele)', 'Obrażenia: strzał', 'Grad T1', 'Grad T2', 'Grad T3, 2 cele', 'Grad T3, 3 cele'], w,
    f"Długi Łuk ({lo['kosci']}k10 + {lo['stale']}), cele bez pancerza, każdy z tym samym Progiem. 66% trafień znaczy średnio 0,66 trafienia na użycie. Do wersji 0.18 także T3 i T4 miały Utrudnienie.")
w = []
for t, zr in ((55, 30), (55, 48), (70, 30), (70, 48), (85, 48)):
    q = szansa(t) * (1 - szansa(zr))
    gl = float(atak(t, 9).map(lambda o: max(0, o)).mean())
    do = float(szansa(t) * (1 - szansa(zr)) * (9 @ d(10)).map(lambda o: ceil(o / 2)).mean())
    w.append([t, zr, pr(szansa(t)), pr(q), pr(szansa(t) * q), l(gl), l(do), '+' + l(100 * do / gl) + '%'])
tab('Zamaszysty: drugi cel', ['Próg trafienia', 'ZR celu', 'Główny cel', 'Drugi cel', 'Oba naraz', 'Obrażenia: główny', 'Obrażenia: drugi', 'Zysk z drugiego celu'], w, 'Miecz Półtoraręczny oburącz (9k10). Drugi cel broni się testem ZR i dostaje połowę obrażeń.')

# ───────────── 6. ile ataków ─────────────
w = []
for poziom, p in DANE['poziomy'].items():
    h, b = p['wojownik'], p['bestia_brutal']
    u = atak(h['trafienie'] - b['obrona'], h['kosci'], h['pen'], b['pancerz'][3], b['pomija'][3], h['stale']).map(lambda o: max(0, o))
    il = ile_atakow(u, b['hp'], 40)
    w.append([poziom, b['hp'], l(u.mean()), l(b['hp'] / u.mean(), 2), l(srednio_atakow(u, b['hp']), 2), *(int(il.quantile(q, 10)) for q in (1, 5, 9))])
tab('6. Ile ataków powala Brutala', ['Poziom', 'HP', 'Średnie obrażenia ataku', 'HP dzielone przez średnią', 'Dokładna średnia', 'Szybkie 10% walk', 'Mediana', 'Wolne 10% walk'], w, 'Wojownik z Mieczem Półtoraręcznym i premią z talentów, bez manewrów i obrony celu.')
w = []
for hp, pan in ((30, 0), (70, 0), (70, 2), (130, 0), (130, 2)):
    for n, x in DANE['bronie'].items():
        u = atak(55, x['kosci'], x['pen'], pan).map(lambda o: max(0, o))
        w.append([f'{n}, {hp} HP, Pancerz {pan}', f"{x['kosci']}k10 / {x['op']}", l(u.mean() / x['op'], 2), l(hp / (u.mean() / x['op'])), l(srednio_atakow(u, hp) * x['op'])])
tab('Segmenty do pokonania celu: średnia wobec dokładnego wyniku', ['Broń i cel', 'Kości / OP', 'Obrażenia na segment', 'HP dzielone przez średnią', 'Dokładnie'], w, 'Próg 55. Trzecia kolumna to miara z `dwie-bronie.mjs`.')


# ───────────── 7. rzuty z walk ─────────────
def porownaj(wiersze):
    """(ile, suma w symulacji, dokładna szansa) → symulacja, dokładnie, odchylenia standardowe."""
    n = o = e = v = 0
    for ile, suma, p in wiersze:
        p = float(p)
        n, o, e, v = n + ile, o + suma, e + ile * p, v + ile * p * (1 - p)
    return [n, pr(o / n, 2), pr(e / n, 2), l((o - e) / sqrt(v))]


w = []
for ze in ('te same', 'osobne'):
    A = [x for x in RZUTY['ataki'] if x[0][0] == ze]
    n = f'ziarna {ze}'
    w += [[f'Atak trafia, {n}', *porownaj((i, s, szansa(k[2], k[3])) for k, i, s, *_ in A)], [f'Sukces z bonusem, {n}', *porownaj((i, bo, test(k[2], k[3]).probability('b')) for k, i, _, bo, *_ in A)],
          [f'Krytyczny sukces, {n}', *porownaj((i, kr, test(k[2], k[3]).probability('ks')) for k, i, _, _, kr, _ in A)], [f'Parowanie, {n}', *porownaj((i, s, szansa(k[1])) for k, i, s in RZUTY['parowania'] if k[0] == ze)]]
    U = [x for x in RZUTY['um'] if x[0][0] == ze]
    w.append([f'Magiczny Manewr: oba testy, {n}', *porownaj((i, ob, oba(k[2], k[3], k[4])) for k, i, _, ob, *_ in U)])
tab('7. Rzuty z walk botów wobec dokładnych szans', ['Rzut', 'Ile razy', 'Symulacja', 'Dokładnie', 'Różnica w odchyleniach'], w,
    'Dokładna szansa jest liczona osobno dla każdego rzutu, z jego prawdziwym Progiem po obronie. Różnica do ±2 odchyleń to zwykły przypadek.')
w = []
for ze in ('te same', 'osobne'):
    for nazwa, j in (('obrażenia', 2), ('Rany', 3)):
        n = o = e = v = 0
        for (z, kosci, stale, pomija, hp, limit, dod, progi), ile, so, sr in (x for x in RZUTY['rany'] if x[0][0] == ze):
            if j == 3 and hp:
                continue
            r = obrazenia(kosci, stale, pomija)
            if j == 3:
                r = r.map(lambda q: min(limit or 99, rany(q, progi) + dod))
            n, o, e, v = n + ile, o + (so if j == 2 else sr), e + ile * float(r.mean()), v + ile * float(r.variance())
        w.append([f'Średnie {nazwa} z trafienia, ziarna {ze}', n, l(o / n, 3), l(e / n, 3), l((o - e) / sqrt(v))])
tab('Obrażenia i Rany z tych samych walk', ['Miara', 'Ile razy', 'Symulacja', 'Dokładnie', 'Różnica w odchyleniach'], w)

w = []
sam = atak(55, 6, stale=6).map(lambda o: max(0, o)).mean()
kryt = (10 @ d(10) + 6).mean()
for nazwa in ('klasy', 'sila', 'sciezki', 'talenty', 'przeciwnicy', 'trudnosc', 'rozwoj', 'magiczne'):
    k = a = 0
    for x in json.loads((SYM / 'wyniki' / f'{nazwa}.json').read_text(encoding='utf8')).values():
        if 'zapis' not in x:
            continue
        k, a = k + len(x['zapis']) * sum(x['staty']['krytyki']), a + len(x['zapis']) * sum(x['staty']['ataki'])
    q = k / a
    # Obrażenia ataku, gdyby krytyczny sukces wypadał tak często jak w badaniu.
    w.append([nazwa, round(a), pr(q, 2), '5,00%', l(100 * (float(q * kryt + (1 - q) * (sam - kryt / 20) / (19 / 20)) / float(sam) - 1)) + '%'])
tab('Krytyczne sukcesy w zapisanych badaniach', ['Badanie', 'Ataków bohaterów', 'Symulacja', 'Dokładnie', 'O ile zmienia to średnie obrażenia (6k10 + 6, Próg 55)'], w, 'Wszystkie próby jednego badania korzystają z tych samych ziaren, więc szczęście z pierwszych rzutów powtarza się w każdej z nich i nie uśrednia się.')

(SYM / 'ICEPOOL-TABELE.md').write_text('\n\n'.join(wynik_md) + '\n', encoding='utf8')
