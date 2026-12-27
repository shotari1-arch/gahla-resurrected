# Magiczne Manewry: zniżka 1/2/4/6 czy 1/2/3/4

Badanie na zasadach 0.20.0-beta: 12 960 walk, sześć postaci z dwoma dostępami, poziomy 5, 8 i 11, solo przeciw dwóm i trzem Żołnierzom.

## Wynik

**Zniżka 1/2/4/6 zostaje.** Nie robi z nikogo zbyt silnej postaci, a bez niej Kapłan z mieczem nie miałby z talentu żadnego pożytku.

1. **Wojownik i Łowca nigdy nie dochodzą do wysokich zniżek.** Z połową dostępu do magii mają najwyżej T2, a tam obie wersje dają −2 OP.
2. **Zniżka decyduje o tym, czy wszystko mieści się w jednej rundzie.** Wojownik-mag na 5. poziomie ma 10 segmentów. Cios (7) i czar 2k10 rzucony osobno (4) kosztują 11. Jako Magiczny Manewr kosztują 8.
3. **Sam czar daje Wojownikowi około 9 punktów procentowych wygranych, a Świętemu Rycerzowi około 6.** To odczuwalna, ale nie przesadna premia za 100 EXP. Łowca-mag prawie go nie używa, bo zwykłe strzały dają mu więcej.
4. **Wyższe zniżki T3 i T4 mają tylko Półmag i Kapłan, a oni słabo trafiają:** 20% i 29% wobec 70% u Wojownika. Czar działa tylko razem z trafieniem, więc duża zniżka nie ma kiedy zadziałać.
5. **Największy zysk ma Kapłan z mieczem na T4:** +18 punktów na 11. poziomie. Mimo to wygrywa solo tylko 30% walk. Przy 1/2/3/4 zysk spada do zera.

## Koszty w rundzie

| Postać | Poziom | Tier magii | Segmenty | Cios bez Manewru | 1/2/4/6: czar i koszt całości | 1/2/3/4: czar i koszt całości | Trafienie | UM/WIA |
|---|---:|---:|---:|---:|---|---|---:|---:|
| Wojownik-mag i Święty Rycerz | 5 | T2 | 10 | 7 | 2k10 za +1, razem 10 | to samo | 70% | 37% |
| Wojownik-mag i Święty Rycerz | 11 | T2 | 12 | 7 | 2k10 za +1, razem 12 | to samo | 70% | 37% |
| Łowca-mag | 5 | T2 | 11 | 2 | 2k10 za +1, razem 3 | to samo | 42% | 37% |
| Mag bojowy | 5 | T3 | 9 | 6 | 5k10 za +3, razem 9 | 4k10 za +3, razem 9 | 20% | 62% |
| Kapłan z mieczem | 8 | T4 | 10 | 6 | 5k10 za +1, razem 5 | 6k10 za +4, razem 10 | 29% | 52% |
| Kapłan z mieczem | 11 | T4 | 11 | 6 | 5k10 za +1, razem 5 | 7k10 za +5, razem 11 | 29% | 52% |

„Razem” to najlepszy znaleziony Magiczny Manewr, zwykle z droższym Manewrem niż zwykły cios. Szanse są przeciw przeciętnemu Żołnierzowi, bez Uniku i Parowania.

## Bot sam wybiera, kiedy użyć

| Postać | Poziom | Zwykłe Manewry | Ten sam Manewr bez czaru | 1/2/4/6 | 1/2/3/4 | Sam czar przy 1/2/4/6 | Sam czar przy 1/2/3/4 | Użyć na walkę |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| wojownik-mag | 5 | 73,3% | 71,7% | 77,5% | to samo | +5,8 ± 7,1 | to samo | 2,0 |
| wojownik-mag | 8 | 59,2% | 67,5% | 86,7% | to samo | +19,2 ± 8,1 | to samo | 3,6 |
| wojownik-mag | 11 | 77,1% | 84,2% | 86,7% | to samo | +2,5 ± 6,3 | to samo | 4,1 |
| wojownik-mag | **razem** | 69,9% | 74,4% | 83,6% | to samo | +9,2 ± 4,2 | to samo | 3,2 |
| łowca-mag | 5 | 94,2% | 85,8% | 94,2% | to samo | +8,3 ± 6,8 | to samo | 0,0 |
| łowca-mag | 8 | 89,6% | 84,2% | 89,6% | to samo | +5,4 ± 7,5 | to samo | 0,0 |
| łowca-mag | 11 | 95,0% | 93,3% | 95,0% | to samo | +1,7 ± 6,1 | to samo | 0,0 |
| łowca-mag | **razem** | 92,9% | 87,8% | 92,9% | to samo | +5,1 ± 3,9 | to samo | 0,0 |
| święty rycerz | 5 | 61,7% | 65,0% | 64,2% | to samo | −0,8 ± 8,2 | to samo | 1,6 |
| święty rycerz | 8 | 30,8% | 42,9% | 61,3% | to samo | +18,3 ± 7,2 | to samo | 2,6 |
| święty rycerz | 11 | 65,0% | 72,5% | 73,8% | to samo | +1,3 ± 8,4 | to samo | 3,9 |
| święty rycerz | **razem** | 52,5% | 60,1% | 66,4% | to samo | +6,3 ± 4,7 | to samo | 2,7 |
| mag bojowy | 5 | 15,0% | 15,0% | 15,0% | 15,0% | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 |
| mag bojowy | 8 | 21,7% | 21,7% | 21,7% | 21,7% | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 |
| mag bojowy | 11 | 47,5% | 47,5% | 47,5% | 47,5% | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 |
| mag bojowy | **razem** | 28,1% | 28,1% | 28,1% | 28,1% | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 |
| półmag z mieczem | 5 | 10,0% | 10,0% | 10,0% | 10,0% | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 |
| półmag z mieczem | 8 | 20,8% | 20,8% | 20,8% | 20,8% | 0,0 ± 2,3 | 0,0 ± 0,0 | 0,0 |
| półmag z mieczem | 11 | 25,8% | 25,8% | 25,8% | 25,8% | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 |
| półmag z mieczem | **razem** | 18,9% | 18,9% | 18,9% | 18,9% | 0,0 ± 0,8 | 0,0 ± 0,0 | 0,0 |
| kapłan wojownik | 5 | 8,3% | 8,3% | 9,2% | 10,0% | +0,8 ± 1,6 | +1,7 ± 2,3 | 0,1 |
| kapłan wojownik | 8 | 9,2% | 9,2% | 14,2% | 9,2% | +5,0 ± 6,5 | 0,0 ± 0,0 | 3,4 |
| kapłan wojownik | 11 | 11,7% | 11,7% | 30,0% | 11,7% | +18,3 ± 7,3 | 0,0 ± 0,0 | 5,2 |
| kapłan wojownik | **razem** | 9,7% | 9,7% | 17,8% | 10,3% | +8,1 ± 3,4 | +0,6 ± 0,8 | 2,9 |

## Bot używa zawsze, gdy może

| Postać | Poziom | Zwykłe Manewry | Ten sam Manewr bez czaru | 1/2/4/6 | 1/2/3/4 | Sam czar przy 1/2/4/6 | Sam czar przy 1/2/3/4 | Użyć na walkę |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| wojownik-mag | 5 | 73,3% | 75,0% | 80,4% | to samo | +5,4 ± 9,4 | to samo | 6,0 |
| wojownik-mag | 8 | 59,2% | 81,3% | 88,8% | to samo | +7,5 ± 7,7 | to samo | 7,5 |
| wojownik-mag | 11 | 77,1% | 80,8% | 83,3% | to samo | +2,5 ± 8,8 | to samo | 9,0 |
| wojownik-mag | **razem** | 69,9% | 79,0% | 84,2% | to samo | +5,1 ± 5,0 | to samo | 7,5 |
| łowca-mag | 5 | 94,2% | 77,5% | 76,7% | to samo | −0,8 ± 10,0 | to samo | 11,4 |
| łowca-mag | 8 | 89,6% | 75,8% | 70,0% | to samo | −5,8 ± 9,5 | to samo | 12,9 |
| łowca-mag | 11 | 95,0% | 85,4% | 91,3% | to samo | +5,8 ± 7,9 | to samo | 14,2 |
| łowca-mag | **razem** | 92,9% | 79,6% | 79,3% | to samo | −0,3 ± 5,3 | to samo | 12,8 |
| święty rycerz | 5 | 61,7% | 64,2% | 75,8% | to samo | +11,7 ± 8,7 | to samo | 6,1 |
| święty rycerz | 8 | 30,8% | 63,3% | 66,3% | to samo | +2,9 ± 7,5 | to samo | 7,2 |
| święty rycerz | 11 | 65,0% | 68,8% | 72,9% | to samo | +4,2 ± 8,3 | to samo | 10,1 |
| święty rycerz | **razem** | 52,5% | 65,4% | 71,7% | to samo | +6,3 ± 4,7 | to samo | 7,8 |
| mag bojowy | 5 | 15,0% | 0,4% | 0,0% | 0,0% | −0,4 ± 0,8 | −0,4 ± 0,8 | 2,6 |
| mag bojowy | 8 | 21,7% | 0,0% | 0,8% | 0,8% | +0,8 ± 1,6 | +0,8 ± 1,6 | 3,5 |
| mag bojowy | 11 | 47,5% | 0,0% | 0,0% | 0,0% | 0,0 ± 0,0 | 0,0 ± 0,0 | 3,7 |
| mag bojowy | **razem** | 28,1% | 0,1% | 0,3% | 0,3% | +0,1 ± 0,6 | +0,1 ± 0,6 | 3,3 |
| półmag z mieczem | 5 | 10,0% | 0,0% | 1,3% | 0,4% | +1,3 ± 1,4 | +0,4 ± 0,8 | 3,3 |
| półmag z mieczem | 8 | 20,8% | 0,4% | 3,3% | 0,8% | +2,9 ± 3,1 | +0,4 ± 0,8 | 7,5 |
| półmag z mieczem | 11 | 25,8% | 0,0% | 5,8% | 0,0% | +5,8 ± 4,0 | 0,0 ± 0,0 | 13,8 |
| półmag z mieczem | **razem** | 18,9% | 0,1% | 3,5% | 0,4% | +3,3 ± 1,8 | +0,3 ± 0,4 | 8,2 |
| kapłan wojownik | 5 | 8,3% | 0,0% | 5,0% | 2,1% | +5,0 ± 3,7 | +2,1 ± 2,4 | 3,8 |
| kapłan wojownik | 8 | 9,2% | 0,0% | 15,0% | 1,3% | +15,0 ± 6,3 | +1,3 ± 1,8 | 9,4 |
| kapłan wojownik | 11 | 11,7% | 0,0% | 15,8% | 0,0% | +15,8 ± 6,4 | 0,0 ± 0,0 | 14,4 |
| kapłan wojownik | **razem** | 9,7% | 0,0% | 11,9% | 1,1% | +11,9 ± 3,3 | +1,1 ± 1,0 | 9,2 |

## Długość walki i trafienia

| Postać | Rundy, ten sam Manewr bez czaru | Czar, bot wybiera sam | Czar, bot używa zawsze | Cios i czar wchodzą razem |
|---|---:|---:|---:|---:|
| wojownik-mag | 10,6 | −0,8 ± 0,4 | −0,6 ± 0,5 | 28,8% |
| łowca-mag | 8,5 | −0,4 ± 0,4 | −0,1 ± 0,6 | 27,5% |
| święty rycerz | 10,8 | −0,3 ± 0,4 | +0,1 ± 0,5 | 26,2% |
| mag bojowy | 6,7 | 0,0 ± 0,0 | 0,0 ± 0,2 | 2,8% |
| półmag z mieczem | 7,1 | −0,0 ± 0,0 | +1,0 ± 0,4 | 9,0% |
| kapłan wojownik | 7,1 | +0,1 ± 0,2 | +1,4 ± 0,4 | 14,2% |

## Jak to czytać

- „Sam czar” to różnica między Magicznym Manewrem a takim samym Manewrem bez czaru. Porównanie ze zwykłymi Manewrami miesza czar z innym doborem Manewrów.
- Pary walk mają te same ziarna. Błąd to 95% przedział.
- Boty używają czaru tylko do obrażeń. Stany, leczenie i Bariera mogą być dla gracza warte więcej.
- **Poprawka względem badania P67:** tam bot rzucał wpleciony czar także osobno, a zwykły czar bojowy bywał droższy niż cała runda. Tutaj oba błędy są usunięte. Tamte wyniki należy traktować jako przybliżone.

Powtórzenie: `cd narzedzia && node symulacje.mjs splot --walk=60`, potem `node splot-raport.mjs`. Koszty: `node splot.mjs`. Całość trwa około 6 minut.
