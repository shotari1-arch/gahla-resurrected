"""Zgodność modelu z kodem systemu: python -m unittest. Potrzebny też node."""
import json
import subprocess
import unittest
from fractions import Fraction
from pathlib import Path

import gahla as G

W = json.loads(subprocess.run(['node', Path(__file__).with_name('wzorzec.mjs')], capture_output=True, check=True, text=True).stdout)
LOK = {'head': 'glowa', 'leftArm': 'lewa reka', 'rightArm': 'prawa reka', 'body': 'korpus', 'rightLeg': 'prawa noga', 'leftLeg': 'lewa noga'}


class Zgodnosc(unittest.TestCase):
    def test_rzut(self):
        for tryb, wzor in zip((G.UL, G.ZW, G.UT), W['rzuty']):
            for n in range(1, 101):
                r = G._rzut(n, tryb)
                if tryb and n < 100 and n % 11 == 0:
                    self.assertIs(r, G.Reroll)
                else:
                    self.assertEqual(list(r), wzor[n - 1], (n, tryb))

    def test_prog(self):
        for i, wiersz in enumerate(W['testy']):
            self.assertEqual([G.wynik(n, i - 10) for n in range(1, 101)], wiersz, i - 10)

    def test_lokacja(self):
        self.assertEqual([G.lokacja(n) for n in range(1, 101)], [LOK[x] for x in W['lokacje']])

    def test_rany(self):
        for progi, wzor in zip(W['progi'], W['rany']):
            self.assertEqual([G.rany(o, progi) for o in range(200)], wzor, progi)

    def test_pomijanie(self):
        for p, wzor in enumerate(W['niskie']):
            self.assertEqual(G.obrazenia(1, 0, p).mean(), Fraction(sum(wzor), 10))

    def test_rozklady(self):
        for tryb, ile in ((G.ZW, 100), (G.UL, 91), (G.UT, 91)):
            self.assertEqual(sum(G.k100(tryb).values()), ile)
        # Jeden rzut na dwa progi: oba testy udają się dokładnie tak często, jak trudniejszy z nich.
        for t in range(-5, 121, 7):
            for c in range(-5, 121, 7):
                for tryb in (G.UL, G.ZW, G.UT):
                    razem = G.splot(t, c, tryb).map(lambda a, b: a in G.SUKCES and b in G.SUKCES, star=True).probability(True)
                    self.assertEqual(razem, min(G.szansa(t, tryb), G.szansa(c, tryb)))
        self.assertEqual(G.szansa(55), Fraction(55, 100))
        self.assertEqual(G.szansa(55, G.UL), Fraction(70, 91))

    def test_ataki_do_pokonania(self):
        u = G.atak(55, 6)
        self.assertAlmostEqual(float(G.ile_atakow(u, 30).mean()), float(G.srednio_atakow(u, 30)), 9)


if __name__ == '__main__':
    unittest.main()
