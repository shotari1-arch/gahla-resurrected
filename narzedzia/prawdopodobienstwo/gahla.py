"""Zasady Gahli zapisane w icepool. Każda funkcja zwraca dokładny rozkład (Die), bez losowania.

Wzorem jest kod systemu: module/rules.mjs, module/canonical-rules.mjs i rollAttack w module/documents.mjs.
Zgodność sprawdza test_gahla.py.
"""
from functools import cache
from math import ceil

from icepool import Reroll, d, map as polacz, map_and_time, mean_time_to_absorb

UL, ZW, UT = 1, 0, -1  # Ułatwienie, zwykły rzut, Utrudnienie
SUKCES = ('ks', 'b', 's')  # krytyczny sukces, sukces z bonusem, sukces; dalej 'p' porażka i 'kp' krytyczna porażka
PUNKTY = {'ks': 4, 'b': 2, 's': 0}
LOKACJE = ((9, 'glowa'), (24, 'lewa reka'), (44, 'prawa reka'), (79, 'korpus'), (89, 'prawa noga'), (100, 'lewa noga'))


def lustro(n):
    """Zamiana cyfr: 27 to 72, 40 to 04, 100 zostaje."""
    return n if n == 100 else n % 10 * 10 + n // 10


def _rzut(n, tryb):
    if n <= 5 or n >= 96:
        return n, lustro(n)  # wynik krytyczny na kościach jest ostateczny
    if tryb and n % 11 == 0:
        return Reroll  # dublet nie ma drugiego odczytu, więc rzut się powtarza
    return (n if not tryb else (min if tryb > 0 else max)(n, lustro(n))), lustro(n)


@cache
def k100(tryb=ZW):
    """Para: wynik testu i liczba wskazująca lokację."""
    return d(100).map(lambda n: _rzut(n, tryb))


def wynik(rzut, prog):
    if rzut >= 96:
        return 'kp'
    if rzut <= 5:
        return 'ks'
    if rzut <= ceil(prog / 2):
        return 'b'
    return 's' if rzut <= prog else 'p'


@cache
def test(prog, tryb=ZW):
    return k100(tryb).map(lambda r, _: wynik(r, prog), star=True)


def szansa(prog, tryb=ZW):
    return test(prog, tryb).probability_where(lambda w: w in SUKCES)


def lokacja(n):
    return next(nazwa for do, nazwa in LOKACJE if n <= do)


def splot(trafienie, czar, tryb=ZW):
    """Magiczny Manewr: jeden rzut porównany z dwoma progami."""
    return k100(tryb).map(lambda r, _: (wynik(r, trafienie), wynik(r, czar)), star=True)


def rany(obrazenia, progi):
    """progi: najmniejsze obrażenia na 1 Ranę, na 2 Rany i na 3 Rany. Każda następna to kolejna wielokrotność trzeciego."""
    jeden, dwa, trzy = progi
    if obrazenia < jeden:
        return 0
    if obrazenia < dwa:
        return 1
    if obrazenia < trzy:
        return 2
    return 2 + obrazenia // max(1, trzy)


@cache
def obrazenia(kosci, stale=0, pomija=0):
    """Suma k10; pancerz może liczyć niskie wyniki jako 0."""
    return max(0, kosci) @ d(10).map(lambda n: 0 if n <= pomija else n) + stale


@cache
def atak(prog, kosci, pen=0, pancerz=0, pomija=0, stale=0, tryb=ZW, parowanie=None):
    """Obrażenia jednego ataku; −1 to brak trafienia. pancerz: liczba albo krotka par (lokacja, wartość).

    Punkty Bonusowe idą w kości, tak jak u botów: +2k10 z bonusem, +4k10 przy krytycznym sukcesie.
    """
    zbroja = dict(pancerz) if isinstance(pancerz, tuple) else None

    def rozlicz(r, l):
        w = wynik(r, prog)
        if w not in SUKCES:
            return -1
        p = pancerz if zbroja is None else zbroja.get(lokacja(l), 0)
        n = kosci + PUNKTY[w] - max(0, p - pen)
        return 0 if n <= 0 else obrazenia(n, stale, pomija)

    rozklad = k100(tryb).map(rozlicz, star=True)
    if parowanie is not None:
        rozklad = polacz(lambda o, w: -1 if w in SUKCES else o, rozklad, test(parowanie))
    return rozklad


def rany_z_ataku(progi, *a, limit=0, **k):
    return atak(*a, **k).map(lambda o: 0 if o < 0 else min(limit or 99, rany(o, progi)))


def ile_atakow(ubytek, zycie, najwyzej=60):
    """Rozkład liczby ataków do pokonania celu: łańcuch Markowa po stanie zdrowia."""
    return map_and_time(lambda h, u: max(0, h - max(0, u)), zycie, ubytek, repeat=najwyzej).map(lambda h, t: t if h == 0 else najwyzej + 1, star=True)


def srednio_atakow(ubytek, zycie):
    return mean_time_to_absorb(lambda h, u: max(0, h - max(0, u)), zycie, ubytek)
