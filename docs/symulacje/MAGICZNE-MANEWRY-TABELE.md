# P67: tabele z symulacji Magicznych Manewrów

Plik tworzy `node narzedzia/raport-magiczne.mjs`. Opis wariantów, wnioski i rekomendacja są w [MAGICZNE-MANEWRY.md](MAGICZNE-MANEWRY.md).

Razem 18200 walk w 728 próbach, prób z błędem: 0. Na wariant: A 2800, A0 2800, B 2800, C 2800. Przedziały to 95% z różnic parowanych.

## 1. Porównanie wariantów (wojownik-mag, święty rycerz, łowca-mag; walki solo)

| Miara | A | A0 (A bez wymiany) | B | C |
|---|---:|---:|---:|---:|
| Użycia na walkę, bot wybiera sam | 0,76 | 0,76 | 0,86 | 0,79 |
| Udział w atakach, bot wybiera sam | 7,5% | 7,4% | 8,5% | 7,5% |
| Użycia na walkę, bot używa zawsze, gdy może | 10,56 | 9,22 | 9,65 | 8,97 |
| Trafia część bojowa (używa zawsze) | 42,6% | 49,6% | 43,7% | 50,1% |
| **Wchodzi w całości** (używa zawsze) | **16,4%** | **19,0%** | **29,1%** | **50,1%** |
| Długość walki, rundy: wybiera sam | −0,17 ± 0,13 | −0,17 ± 0,13 | −0,20 ± 0,13 | −0,21 ± 0,12 |
| Długość walki, rundy: używa zawsze | +1,18 ± 0,36 | +0,64 ± 0,33 | +0,83 ± 0,34 | +0,35 ± 0,31 |
| Wygrane, pkt proc.: wybiera sam | +0,5 ± 1,0 | +0,5 ± 1,0 | +0,8 ± 1,1 | +0,8 ± 1,1 |
| Wygrane, pkt proc.: używa zawsze | +2,4 ± 3,4 | +5,3 ± 3,3 | +7,0 ± 3,5 | +5,8 ± 3,3 |
| **Sama część magiczna**: wygrane, pkt proc. | **−2,2 ± 3,1** | **+0,7 ± 3,1** | **+2,4 ± 3,0** | **+1,3 ± 1,6** |
| Sama część magiczna: długość walki, rundy | +0,38 ± 0,31 | −0,16 ± 0,31 | +0,03 ± 0,32 | −0,46 ± 0,19 |

Punktem odniesienia jest zawsze ta sama postać z tymi samymi talentami, która Magicznych Manewrów nie używa. Przy „używa zawsze” obie nie rzucają też zwykłych czarów. „Sama część magiczna” porównuje ją z trzecią postacią: ona też zawsze używa najlepszego Manewru mieszczącego się w rundzie, ale zwykłego. Dopiero ta różnica pochodzi z magii.

## 2. Każda postać osobno: zmiana wygranych, gdy używa zawsze (pkt proc., solo)

| Postać | Bez Magicznych Manewrów | A | A0 | B | C |
|---|---:|---:|---:|---:|---:|
| wojownik-mag | 72,7% | +8,3 ± 5,9 | +8,3 ± 5,9 | +10,7 ± 6,3 | +8,3 ± 6,0 |
| święty rycerz | 57,8% | +9,2 ± 6,7 | +9,2 ± 6,7 | +16,0 ± 6,5 | +12,8 ± 6,4 |
| łowca-mag | 92,3% | −10,3 ± 4,3 | −1,7 ± 4,3 | −5,7 ± 4,9 | −3,7 ± 4,3 |
| mag bojowy | 1,0% | −0,7 ± 1,0 | −0,7 ± 1,0 | −0,7 ± 1,0 | −1,0 ± 0,9 |

### Ile z tego daje sama część magiczna (pkt proc.)

| Postać | Zwykły Manewr zawsze, wobec wyboru bota | A | A0 | B | C |
|---|---:|---:|---:|---:|---:|
| wojownik-mag | +8,3 ± 6,0 | 0,0 ± 5,2 | 0,0 ± 5,2 | +2,3 ± 5,1 | 0,0 ± 0,0 |
| święty rycerz | +12,8 ± 6,4 | −3,7 ± 5,7 | −3,7 ± 5,7 | +3,2 ± 5,7 | 0,0 ± 0,0 |
| łowca-mag | −7,5 ± 4,9 | −2,8 ± 5,1 | +5,8 ± 4,8 | +1,8 ± 4,7 | +3,8 ± 4,9 |
| mag bojowy | −1,0 ± 0,9 | +0,3 ± 0,5 | +0,3 ± 0,5 | +0,3 ± 0,5 | 0,0 ± 0,0 |
| trzy postacie razem | +4,6 ± 3,4 | −2,2 ± 3,1 | +0,7 ± 3,1 | +2,4 ± 3,0 | +1,3 ± 1,6 |

Kolumny A–C są liczone wobec zwykłego Manewru używanego zawsze. Wynik 0,0 ± 0,0 oznacza, że żadna walka nie zmieniła zwycięzcy.

## 3. Ile razy wchodzi w całości na jedno użycie

| Postać | A | A0 | B | C |
|---|---:|---:|---:|---:|
| wojownik-mag | 22,7% | 22,7% | 29,7% | 59,3% |
| święty rycerz | 19,6% | 19,6% | 28,7% | 52,9% |
| łowca-mag | 11,8% | 16,3% | 28,9% | 42,4% |
| mag bojowy | 2,0% | 2,0% | 2,5% | 2,6% |

## 3a. Cena talentu: te same 100 EXP wydane na inne talenty

| Postać | Z talentem, nieużywanym | 100 EXP na inne talenty | Różnica (pkt proc.) |
|---|---:|---:|---:|
| wojownik-mag | 71,8% | 70,7% | −1,2 ± 3,3 |
| święty rycerz | 54,8% | 58,3% | +3,5 ± 4,2 |
| łowca-mag | 92,3% | 92,7% | +0,3 ± 1,5 |
| mag bojowy | 28,7% | 34,7% | +6,0 ± 3,3 |

## 4. Postacie magiczne wobec niemagicznych: wygrane solo

| Postać | Bez | A | B | C | Klasa wzorcowa |
|---|---:|---:|---:|---:|---:|
| wojownik-mag | 71,8% | 71,7% | 73,0% | 73,3% | wojownik 78,5% |
| święty rycerz | 54,8% | 56,2% | 55,7% | 55,3% | wojownik 78,5% |
| łowca-mag | 92,3% | 92,7% | 92,7% | 92,7% | lowca 89,5% |
| mag bojowy | 28,7% | 30,7% | 31,3% | 28,7% | polmag 46,7% |

| Gdy używa zawsze | Bez | A | B | C | Klasa wzorcowa |
|---|---:|---:|---:|---:|---:|
| wojownik-mag | 72,7% | 81,0% | 83,3% | 81,0% | wojownik 78,5% |
| święty rycerz | 57,8% | 67,0% | 73,8% | 70,7% | wojownik 78,5% |
| łowca-mag | 92,3% | 82,0% | 86,7% | 88,7% | lowca 89,5% |
| mag bojowy | 1,0% | 0,3% | 0,3% | 0,0% | polmag 46,7% |

| Klasy wzorcowe solo | Wygrane |
|---|---:|
| wojownik | 78,5% |
| lowca | 89,5% |
| polmag | 46,7% |
| kaplan | 58,7% |

## 5. Według poziomu, gdy używa zawsze (trzy postacie, solo, pkt proc.)

| Poziom | A | A0 | B | C |
|---|---:|---:|---:|---:|
| 5 | +0,2 ± 6,3 | +2,0 ± 6,4 | +4,8 ± 6,3 | +2,5 ± 6,2 |
| 8 | +13,7 ± 5,8 | +17,8 ± 5,6 | +18,0 ± 6,6 | +19,2 ± 5,8 |
| 11 | −6,7 ± 5,1 | −4,0 ± 4,9 | −1,8 ± 4,8 | −4,2 ± 4,7 |

Sama część magiczna:

| Poziom | A | A0 | B | C |
|---|---:|---:|---:|---:|
| 5 | −2,5 ± 5,5 | −0,7 ± 5,8 | +2,2 ± 5,7 | −0,2 ± 3,1 |
| 8 | −3,2 ± 5,4 | +1,0 ± 5,2 | +1,2 ± 5,2 | +2,3 ± 3,2 |
| 11 | −0,8 ± 5,2 | +1,8 ± 4,9 | +4,0 ± 4,7 | +1,7 ± 2,2 |

## 6. Te same i świeże ziarna, gdy używa zawsze (trzy postacie, solo, pkt proc.)

| Ziarna | A | A0 | B | C |
|---|---:|---:|---:|---:|
| te same (1–25), wobec wyboru bota | +2,9 ± 4,8 | +6,6 ± 4,6 | +5,7 ± 4,9 | +3,9 ± 4,7 |
| te same (1–25), sama część magiczna | −0,6 ± 4,5 | +3,1 ± 4,3 | +2,2 ± 4,1 | +0,4 ± 2,3 |
| świeże (5001–5025), wobec wyboru bota | +1,9 ± 4,7 | +4,0 ± 4,8 | +8,3 ± 4,9 | +7,8 ± 4,6 |
| świeże (5001–5025), sama część magiczna | −3,8 ± 4,3 | −1,7 ± 4,3 | +2,7 ± 4,4 | +2,1 ± 2,4 |

## 7. Drużyna czterech postaci przeciw pięciu elitom, poziom 8 (postać zajmuje miejsce swojej klasy)

Wygranych: 95% we wszystkich wariantach razem, więc porównuję to, ile zdrowia zostaje drużynie po walce.

| Postać w drużynie | Bez | A | B | C | A zawsze | B zawsze | C zawsze | Klasa wzorcowa |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| wojownik-mag | 71% | 71% | 72% | 71% | 69% | 66% | 66% | 75% |
| święty rycerz | 70% | 71% | 71% | 69% | 68% | 65% | 67% | 75% |
| łowca-mag | 74% | 74% | 74% | 74% | 61% | 64% | 68% | 73% |
| mag bojowy | 71% | 71% | 71% | 71% | 63% | 63% | 62% | 75% |

| Zmiana zdrowia drużyny (pkt proc.), cztery postacie razem | A | A0 | B | C |
|---|---:|---:|---:|---:|
| wybiera sam | +0,5 ± 1,0 | +0,5 ± 1,0 | +0,7 ± 1,0 | −0,3 ± 0,5 |
| używa zawsze | +0,5 ± 1,9 | +2,2 ± 1,9 | −0,1 ± 2,2 | +1,2 ± 2,0 |
| sama część magiczna | +0,4 ± 1,6 | +2,1 ± 1,5 | −0,2 ± 1,9 | +1,1 ± 0,9 |

Każda kratka górnej tabeli to 50 walk.

## 8. Najlepsze znalezione konstrukcje

| Postać, poziom | Wariant | Koszt OP | Szansa trafienia | Szansa czaru | Wymiana gwiazdek |
|---|---:|---:|---:|---:|---:|
| wojownik-mag, 5 | A | 10 | 70% | 37% | 0 |
| wojownik-mag, 5 | B | 10 | 70% | 37% | 0 |
| wojownik-mag, 5 | C | 10 | 70% | nie dotyczy | 0 |
| wojownik-mag, 8 | A | 11 | 70% | 37% | 0 |
| wojownik-mag, 8 | B | 11 | 70% | 37% | 0 |
| wojownik-mag, 8 | C | 11 | 70% | nie dotyczy | 0 |
| wojownik-mag, 11 | A | 12 | 70% | 37% | 0 |
| wojownik-mag, 11 | B | 12 | 70% | 37% | 0 |
| wojownik-mag, 11 | C | 12 | 70% | nie dotyczy | 0 |
| święty rycerz, 5 | A | 10 | 70% | 37% | 0 |
| święty rycerz, 5 | B | 10 | 70% | 37% | 0 |
| święty rycerz, 5 | C | 10 | 70% | nie dotyczy | 0 |
| święty rycerz, 8 | A | 11 | 70% | 37% | 0 |
| święty rycerz, 8 | B | 11 | 70% | 37% | 0 |
| święty rycerz, 8 | C | 11 | 70% | nie dotyczy | 0 |
| święty rycerz, 11 | A | 12 | 70% | 37% | 0 |
| święty rycerz, 11 | B | 12 | 70% | 37% | 0 |
| święty rycerz, 11 | C | 12 | 70% | nie dotyczy | 0 |
| łowca-mag, 5 | A | 2 | 42% | 37% | 1 |
| łowca-mag, 5 | B | 3 | 42% | 37% | 0 |
| łowca-mag, 5 | C | 3 | 52% | nie dotyczy | 0 |
| łowca-mag, 8 | A | 2 | 42% | 37% | 1 |
| łowca-mag, 8 | B | 3 | 42% | 37% | 0 |
| łowca-mag, 8 | C | 3 | 52% | nie dotyczy | 0 |
| łowca-mag, 11 | A | 2 | 42% | 37% | 1 |
| łowca-mag, 11 | B | 3 | 42% | 37% | 0 |
| łowca-mag, 11 | C | 3 | 52% | nie dotyczy | 0 |
| mag bojowy, 5 | A | 9 | 20% | 62% | 0 |
| mag bojowy, 5 | B | 9 | 20% | 62% | 0 |
| mag bojowy, 5 | C | 9 | 20% | nie dotyczy | 0 |
| mag bojowy, 8 | A | 10 | 20% | 67% | 0 |
| mag bojowy, 8 | B | 10 | 20% | 67% | 0 |
| mag bojowy, 8 | C | 10 | 20% | nie dotyczy | 0 |
| mag bojowy, 11 | A | 11 | 20% | 67% | 0 |
| mag bojowy, 11 | B | 11 | 20% | 67% | 0 |
| mag bojowy, 11 | C | 11 | 20% | nie dotyczy | 0 |
