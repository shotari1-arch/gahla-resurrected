# Dokładne prawdopodobieństwa: tabele

Plik tworzy `narzedzia/prawdopodobienstwo/policz.py`. Wnioski są w [ICEPOOL.md](ICEPOOL.md). Wszystkie wartości „dokładnie” są policzone bez losowania.

## 1. Test k100: szansa sukcesu

Ułatwienie i Utrudnienie to jeden rzut czytany w dwie strony. Dwie ostatnie kolumny pokazują dla porównania zwykłe „rzuć dwa razy”.

| Próg | Ułatwienie | Zwykły | Utrudnienie | Ułatwienie daje | Utrudnienie zabiera | Dwa rzuty, lepszy | Dwa rzuty, gorszy |
|---|---:|---:|---:|---:|---:|---:|---:|
| 20 | 37,0% | 20,0% | 7,6% | +17,0 | −12,4 | 36,0% | 4,0% |
| 30 | 52,2% | 30,0% | 10,9% | +22,2 | −19,1 | 51,0% | 9,0% |
| 40 | 65,2% | 40,0% | 16,3% | +25,2 | −23,7 | 64,0% | 16,0% |
| 50 | 76,1% | 50,0% | 23,9% | +26,1 | −26,1 | 75,0% | 25,0% |
| 55 | 76,1% | 55,0% | 32,6% | +21,1 | −22,4 | 79,8% | 30,2% |
| 60 | 84,8% | 60,0% | 34,8% | +24,8 | −25,2 | 84,0% | 36,0% |
| 70 | 90,2% | 70,0% | 47,8% | +20,2 | −22,2 | 91,0% | 49,0% |
| 80 | 93,5% | 80,0% | 63,0% | +13,5 | −17,0 | 96,0% | 64,0% |
| 90 | 94,6% | 90,0% | 80,4% | +4,6 | −9,6 | 99,0% | 81,0% |

### Rodzaje wyniku

| Próg | Tryb | Krytyczny sukces | Sukces z bonusem | Sukces | Porażka | Krytyczna porażka |
|---|---:|---:|---:|---:|---:|---:|
| 30 | Ułatwienie | 10,9% | 17,4% | 23,9% | 42,4% | 5,4% |
| 30 | Zwykły | 5,0% | 10,0% | 15,0% | 65,0% | 5,0% |
| 30 | Utrudnienie | 5,4% | 1,1% | 4,3% | 80,4% | 8,7% |
| 55 | Ułatwienie | 10,9% | 39,1% | 26,1% | 18,5% | 5,4% |
| 55 | Zwykły | 5,0% | 23,0% | 27,0% | 40,0% | 5,0% |
| 55 | Utrudnienie | 5,4% | 4,3% | 22,8% | 58,7% | 8,7% |
| 80 | Ułatwienie | 10,9% | 54,3% | 28,3% | 1,1% | 5,4% |
| 80 | Zwykły | 5,0% | 35,0% | 40,0% | 15,0% | 5,0% |
| 80 | Utrudnienie | 5,4% | 10,9% | 46,7% | 28,3% | 8,7% |

### Progi, które przy Ułatwieniu dają tę samą szansę

| Progi | Szansa |
|---|---:|
| 9–11 | 19,6% |
| 19–22 | 37,0% |
| 29–33 | 52,2% |
| 39–44 | 65,2% |
| 49–55 | 76,1% |
| 59–66 | 84,8% |
| 69–77 | 90,2% |
| 79–88 | 93,5% |
| 89–95 | 94,6% |

### Progi, które przy Utrudnieniu dają tę samą szansę

| Progi | Szansa |
|---|---:|
| 6–9 | 5,4% |
| 10–19 | 6,5% |
| 21–29 | 9,8% |
| 32–39 | 15,2% |
| 43–49 | 22,8% |
| 54–59 | 32,6% |
| 65–69 | 45,7% |
| 76–79 | 60,9% |
| 87–89 | 78,3% |

### Lokacja trafienia, gdy atak trafi

Tabela lokacji zakłada 9 / 15 / 20 / 35 / 10 / 11%. Lokację wskazuje ten sam rzut co trafienie, więc naprawdę zależy ona od Progu.

| Atak | Głowa | Lewa ręka | Prawa ręka | Korpus | Prawa noga | Lewa noga |
|---|---:|---:|---:|---:|---:|---:|
| Próg 30 | 10,0% | 20,0% | 20,0% | 30,0% | 10,0% | 10,0% |
| Próg 55 | 9,1% | 20,0% | 21,8% | 30,9% | 9,1% | 9,1% |
| Próg 80 | 10,0% | 16,2% | 20,0% | 33,8% | 10,0% | 10,0% |
| Sam krytyczny sukces | 0,0% | 40,0% | 40,0% | 20,0% | 0,0% | 0,0% |
| Próg 55, Ułatwienie | 12,9% | 18,6% | 25,7% | 28,6% | 7,1% | 7,1% |
| Próg 55, Utrudnienie | 16,7% | 30,0% | 33,3% | 20,0% | 0,0% | 0,0% |

## 2. Magiczne Manewry: dopłata OP

Czar bez dodatków, zasięg Rzucający. Limit Złożoności to 3 / 5 / 8 / 10.

| Kości czaru | Złożoność | T1 (−1) | T2 (−2) | T3 (−4) | T4 (−6) |
|---|---:|---:|---:|---:|---:|
| 1k10 | 2 | +1 | +1 | +1 | +1 |
| 2k10 | 3 | +2 | +1 | +1 | +1 |
| 3k10 | 4 | ponad limit | +2 | +1 | +1 |
| 4k10 | 5 | ponad limit | +3 | +1 | +1 |
| 5k10 | 6 | ponad limit | ponad limit | +2 | +1 |
| 6k10 | 7 | ponad limit | ponad limit | +3 | +1 |
| 7k10 | 8 | ponad limit | ponad limit | +4 | +2 |
| 8k10 | 9 | ponad limit | ponad limit | ponad limit | +3 |
| 9k10 | 10 | ponad limit | ponad limit | ponad limit | +4 |

### Jeden rzut na dwa progi

| Trafienie | UM/WIA | Cios i czar | Sam cios | Czar przepada, choć test UM/WIA udany | Oba nieudane | Dwa osobne rzuty: cios i czar | Zysk z jednego rzutu |
|---|---:|---:|---:|---:|---:|---:|---:|
| 45 | 35 | 35,0% | 10,0% | 0,0% | 55,0% | 15,8% | +19,2 |
| 45 | 45 | 45,0% | 0,0% | 0,0% | 55,0% | 20,2% | +24,8 |
| 45 | 55 | 45,0% | 0,0% | 10,0% | 45,0% | 24,8% | +20,2 |
| 45 | 65 | 45,0% | 0,0% | 20,0% | 35,0% | 29,2% | +15,8 |
| 55 | 35 | 35,0% | 20,0% | 0,0% | 45,0% | 19,2% | +15,8 |
| 55 | 45 | 45,0% | 10,0% | 0,0% | 45,0% | 24,8% | +20,2 |
| 55 | 55 | 55,0% | 0,0% | 0,0% | 45,0% | 30,2% | +24,8 |
| 55 | 65 | 55,0% | 0,0% | 10,0% | 35,0% | 35,8% | +19,2 |
| 70 | 35 | 35,0% | 35,0% | 0,0% | 30,0% | 24,5% | +10,5 |
| 70 | 45 | 45,0% | 25,0% | 0,0% | 30,0% | 31,5% | +13,5 |
| 70 | 55 | 55,0% | 15,0% | 0,0% | 30,0% | 38,5% | +16,5 |
| 70 | 65 | 65,0% | 5,0% | 0,0% | 30,0% | 45,5% | +19,5 |
| 85 | 35 | 35,0% | 50,0% | 0,0% | 15,0% | 29,8% | +5,2 |
| 85 | 45 | 45,0% | 40,0% | 0,0% | 15,0% | 38,2% | +6,8 |
| 85 | 55 | 55,0% | 30,0% | 0,0% | 15,0% | 46,8% | +8,2 |
| 85 | 65 | 65,0% | 20,0% | 0,0% | 15,0% | 55,2% | +9,8 |

### To samo z Ułatwieniem i Utrudnieniem

Szansa na cios i czar razem.

| Trafienie | UM/WIA | Ułatwienie | Zwykły | Utrudnienie |
|---|---:|---:|---:|---:|
| 55 | 35 | 56,5% | 35,0% | 15,2% |
| 55 | 45 | 67,4% | 45,0% | 22,8% |
| 70 | 45 | 67,4% | 45,0% | 22,8% |
| 70 | 55 | 76,1% | 55,0% | 32,6% |

### Czy czar w splocie się opłaca

Miecz Półtoraręczny (6k10, 7 OP), bez premii z talentów, cel bez pancerza. Dwa czary na Tier: najdroższy z dopłatą +1 OP i największy w limicie. Bez Punktów Jakości czaru i bez skutków dodatkowych.

| Postać | Czar | Dopłata OP | Obrażenia na OP: sam cios | Obrażenia czaru na dopłacony OP | Obrażenia na OP: całość | Zmiana |
|---|---:|---:|---:|---:|---:|---:|
| T1, trafienie 55, UM 40 | 1k10 | +1 | 3,11 | 2,20 | 3,00 | −3,7% |
| T1, trafienie 55, UM 40 | 2k10 | +2 | 3,11 | 2,20 | 2,91 | −6,5% |
| T2, trafienie 55, UM 37 | 2k10 | +1 | 3,11 | 4,07 | 3,23 | +3,9% |
| T2, trafienie 55, UM 37 | 4k10 | +3 | 3,11 | 2,71 | 2,99 | −3,8% |
| T2, trafienie 55, UM 45 | 2k10 | +1 | 3,11 | 4,95 | 3,34 | +7,4% |
| T2, trafienie 55, UM 45 | 4k10 | +3 | 3,11 | 3,30 | 3,17 | +1,8% |
| T3, trafienie 55, UM 50 | 4k10 | +1 | 3,11 | 11,00 | 4,10 | +31,7% |
| T3, trafienie 55, UM 50 | 7k10 | +4 | 3,11 | 4,81 | 3,73 | +19,9% |
| T4, trafienie 55, UM 55 | 6k10 | +1 | 3,11 | 18,15 | 4,99 | +60,4% |
| T4, trafienie 55, UM 55 | 9k10 | +4 | 3,11 | 6,81 | 4,46 | +43,2% |
| T3, trafienie 35, UM 65 | 4k10 | +1 | 2,01 | 7,70 | 2,72 | +35,4% |
| T3, trafienie 35, UM 65 | 7k10 | +4 | 2,01 | 3,37 | 2,50 | +24,5% |
| T4, trafienie 35, UM 65 | 6k10 | +1 | 2,01 | 11,55 | 3,20 | +59,3% |
| T4, trafienie 35, UM 65 | 9k10 | +4 | 2,01 | 4,33 | 2,85 | +41,9% |

### Badanie P67 wobec dokładnych wartości

Dokładnie: Progi z najlepszej konstrukcji przeciw przeciętnemu Żołnierzowi, bez Uniku i Parowania. Symulacja: bot używa Magicznego Manewru zawsze, gdy może.

| Postać i wersja | Użyć | Trafia: dokładnie, bez obrony | Trafia: symulacja | Cios i czar: dokładnie, bez obrony | Cios i czar: symulacja | Czar, gdy cios wszedł: dokładnie | Czar, gdy cios wszedł: symulacja |
|---|---:|---:|---:|---:|---:|---:|---:|
| wojownik-mag, w grze: jeden rzut, zniżka 1/2/4/6 | 2263 | 70,0% | 56,1% | 37,0% | 30,0% | 52,9% | 53,4% |
| święty rycerz, w grze: jeden rzut, zniżka 1/2/4/6 | 2323 | 70,0% | 51,4% | 37,0% | 28,0% | 52,9% | 54,5% |
| łowca-mag, w grze: jeden rzut, zniżka 1/2/4/6 | 3839 | 42,0% | 31,4% | 37,0% | 28,9% | 88,1% | 92,0% |
| mag bojowy, w grze: jeden rzut, zniżka 1/2/4/6 | 1091 | 20,0% | 2,5% | 20,0% | 2,5% | 100,0% | 100,0% |
| **trzy postacie, w grze: jeden rzut, zniżka 1/2/4/6** | 8425 | 57,2% | 43,5% | 37,0% | 28,9% | 64,6% | 66,5% |
| wojownik-mag, jeden rzut, stara zniżka | 2360 | 70,0% | 55,5% | 37,0% | 29,7% | 52,9% | 53,6% |
| święty rycerz, jeden rzut, stara zniżka | 2344 | 70,0% | 53,4% | 37,0% | 28,7% | 52,9% | 53,8% |
| łowca-mag, jeden rzut, stara zniżka | 3982 | 42,0% | 31,1% | 37,0% | 28,9% | 88,1% | 92,7% |
| mag bojowy, jeden rzut, stara zniżka | 1047 | 20,0% | 2,5% | 20,0% | 2,5% | 100,0% | 100,0% |
| **trzy postacie, jeden rzut, stara zniżka** | 8686 | 57,2% | 43,7% | 37,0% | 29,1% | 64,7% | 66,4% |
| wojownik-mag, dwa osobne rzuty | 2309 | 70,0% | 57,0% | 25,9% | 22,7% | 37,0% | 39,9% |
| święty rycerz, dwa osobne rzuty | 2412 | 70,0% | 52,1% | 25,9% | 19,6% | 37,0% | 37,5% |
| łowca-mag, dwa osobne rzuty | 4786 | 42,0% | 30,9% | 15,5% | 11,8% | 37,0% | 38,2% |
| mag bojowy, dwa osobne rzuty | 1034 | 20,0% | 2,6% | 13,1% | 2,0% | 65,7% | 77,8% |
| **trzy postacie, dwa osobne rzuty** | 9507 | 55,9% | 42,6% | 20,7% | 16,4% | 37,0% | 38,5% |

### Skąd bierze się różnica: cios i czar razem

Nowe walki z osobnymi ziarnami. Badanie P67 liczy użycie razem z przerzutem pudła z talentu, dlatego jego wynik jest trochę wyższy.

| Postać | Rzutów | Dokładnie, bez obrony | Dokładnie, po Uniku | Symulacja, po Uniku | Symulacja, po Uniku i Parowaniu | Badanie P67 |
|---|---:|---:|---:|---:|---:|---:|
| wojownik-mag | 951 | 37,0% | 37,0% | 36,9% | 27,7% | 30,0% |
| święty rycerz | 988 | 37,0% | 37,0% | 39,0% | 27,3% | 28,0% |
| łowca-mag | 1807 | 37,0% | 24,6% | 24,9% | 24,9% | 28,9% |
| mag bojowy | 419 | 20,0% | 22,1% | 21,5% | 3,1% | 2,5% |

## 3. Rany Wojownika po jednym ataku Żołnierza

Wojownik w zbroi z kreatora (Pancerz 2, pomija jedynki), bez Uniku, Parowania i manewrów. „Ocena bota” to przybliżenie z `silnik/walka.mjs`, którym bot wybiera działanie. Rany zadane w walce liczy już kod systemu.

| Atakuje | Próg | Broń | Progi na 1/2/3 Rany | 0 Ran | 1 Rana | 2 Rany | 3 i więcej | Średnio: dokładnie | Średnio: ocena bota | Błąd bota |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Brutal, poziom 1 | 59 | 4k10 | 5/25/35 | 43,4% | 44,2% | 10,1% | 2,3% | 0,71 | 0,59 | −17% |
| Obrońca, poziom 1 | 38 | 5k10 | 5/25/35 | 62,3% | 22,9% | 9,6% | 5,2% | 0,58 | 0,51 | −12% |
| Skrytobójca, poziom 1 | 50 | 3k10 | 5/25/35 | 60,3% | 35,4% | 3,6% | 0,7% | 0,45 | 0,33 | −26% |
| Adept, poziom 1 | 49 | 4k10 | 5/25/35 | 53,0% | 36,3% | 8,6% | 2,2% | 0,60 | 0,49 | −18% |
| Brutal, poziom 3 | 55 | 5k10 | 6/29/41 | 45,6% | 40,3% | 11,8% | 2,3% | 0,71 | 0,55 | −22% |
| Obrońca, poziom 3 | 34 | 6k10 | 6/29/41 | 66,1% | 18,5% | 10,6% | 4,8% | 0,54 | 0,45 | −16% |
| Skrytobójca, poziom 3 | 46 | 4k10 | 6/29/41 | 56,8% | 37,3% | 5,2% | 0,7% | 0,50 | 0,46 | −8% |
| Adept, poziom 3 | 45 | 5k10 | 6/29/41 | 55,5% | 32,5% | 9,8% | 2,2% | 0,59 | 0,45 | −23% |
| Brutal, poziom 5 | 56 | 6k10 | 8/36/51 | 44,3% | 43,5% | 11,1% | 1,1% | 0,69 | 0,56 | −19% |
| Obrońca, poziom 5 | 35 | 7k10 | 8/36/51 | 65,0% | 20,6% | 11,6% | 2,8% | 0,52 | 0,47 | −11% |
| Skrytobójca, poziom 5 | 47 | 5k10 | 8/36/51 | 54,3% | 40,6% | 4,8% | 0,3% | 0,51 | 0,47 | −8% |
| Adept, poziom 5 | 46 | 6k10 | 8/36/51 | 54,2% | 35,3% | 9,3% | 1,1% | 0,57 | 0,46 | −20% |
| Brutal, poziom 8 | 57 | 7k10 | 9/42/60 | 43,1% | 44,8% | 11,5% | 0,6% | 0,70 | 0,57 | −18% |
| Obrońca, poziom 8 | 37 | 8k10 | 9/42/60 | 63,0% | 22,3% | 12,8% | 1,8% | 0,53 | 0,49 | −8% |
| Skrytobójca, poziom 8 | 49 | 6k10 | 9/42/60 | 51,4% | 43,5% | 5,0% | 0,1% | 0,54 | 0,49 | −9% |
| Adept, poziom 8 | 48 | 7k10 | 9/42/60 | 52,1% | 37,5% | 9,8% | 0,6% | 0,59 | 0,48 | −19% |
| Brutal, poziom 11 | 54 | 7k10 | 11/49/70 | 46,2% | 49,2% | 4,5% | 0,0% | 0,58 | 0,54 | −8% |
| Obrońca, poziom 11 | 33 | 8k10 | 11/49/70 | 67,0% | 25,9% | 6,8% | 0,3% | 0,40 | 0,33 | −18% |
| Skrytobójca, poziom 11 | 45 | 6k10 | 11/49/70 | 55,8% | 42,6% | 1,6% | 0,0% | 0,46 | 0,45 | −2% |
| Adept, poziom 11 | 44 | 7k10 | 11/49/70 | 56,2% | 39,7% | 4,1% | 0,0% | 0,48 | 0,44 | −8% |

## 4. Unik i Parowanie

Wojownik na 5. poziomie broni się przed Brutalem: Próg 56, 6k10.

| Obrona | Segmenty | Atak trafia | Średnio Ran | Ran mniej na segment | Szansa na 2 i więcej Ran |
|---|---:|---:|---:|---:|---:|
| Bez reakcji | 0 | 56,0% | 0,69 | brak | 12,2% |
| Unik za 1 | 1 | 51,0% | 0,63 | 0,057 | 11,5% |
| Unik za 2 | 2 | 46,0% | 0,57 | 0,059 | 10,4% |
| Unik za 3 | 3 | 41,0% | 0,52 | 0,058 | 9,7% |
| Unik za 4 | 4 | 36,0% | 0,46 | 0,059 | 8,7% |
| Parowanie, próg 48 | 4 | 29,1% | 0,36 | 0,083 | 6,3% |

### Kiedy Parowanie wygrywa z Unikiem

Szansa, że atak trafi: po Parowaniu / po Uniku za 4 segmenty.

| Próg Parowania | Próg ataku 40 | Próg ataku 55 | Próg ataku 70 | Próg ataku 85 |
|---|---:|---:|---:|---:|
| 20 | 32,0% / 20,0% | 44,0% / 35,0% | 56,0% / 50,0% | 68,0% / 65,0% |
| 30 | 28,0% / 20,0% | 38,5% / 35,0% | 49,0% / 50,0% | 59,5% / 65,0% |
| 40 | 24,0% / 20,0% | 33,0% / 35,0% | 42,0% / 50,0% | 51,0% / 65,0% |
| 50 | 20,0% / 20,0% | 27,5% / 35,0% | 35,0% / 50,0% | 42,5% / 65,0% |
| 60 | 16,0% / 20,0% | 22,0% / 35,0% | 28,0% / 50,0% | 34,0% / 65,0% |
| 70 | 12,0% / 20,0% | 16,5% / 35,0% | 21,0% / 50,0% | 25,5% / 65,0% |

## 5. Grad Strzał wobec jednego strzału

Długi Łuk (4k10 + 6), cele bez pancerza, każdy z tym samym Progiem. 110% trafień znaczy średnio 1,1 trafienia na użycie.

| Próg | Trafień: strzał | Trafień: Grad, 2 cele | Trafień: Grad T3, 3 cele | Obrażenia: strzał | Grad T1 | Grad T2 | Grad T3, 3 cele |
|---|---:|---:|---:|---:|---:|---:|---:|
| 35 | 35,0% | 70% | 105% | 12,3 | 18,3 | 22,1 | 31,9 |
| 45 | 45,0% | 90% | 135% | 15,7 | 23,3 | 28,3 | 40,9 |
| 55 | 55,0% | 110% | 165% | 19,0 | 28,4 | 34,4 | 49,8 |
| 65 | 65,0% | 130% | 195% | 22,4 | 33,4 | 40,6 | 58,8 |
| 75 | 75,0% | 150% | 225% | 25,7 | 38,5 | 46,7 | 67,7 |

### Zamaszysty: drugi cel

Miecz Półtoraręczny oburącz (9k10). Drugi cel broni się testem ZR i dostaje połowę obrażeń.

| Próg trafienia | ZR celu | Główny cel | Drugi cel | Oba naraz | Obrażenia: główny | Obrażenia: drugi | Zysk z drugiego celu |
|---|---:|---:|---:|---:|---:|---:|---:|
| 55 | 30 | 55,0% | 38,5% | 21,2% | 30,9 | 9,6 | +31,2% |
| 55 | 48 | 55,0% | 28,6% | 15,7% | 30,9 | 7,2 | +23,2% |
| 70 | 30 | 70,0% | 49,0% | 34,3% | 39,0 | 12,2 | +31,4% |
| 70 | 48 | 70,0% | 36,4% | 25,5% | 39,0 | 9,1 | +23,3% |
| 85 | 48 | 85,0% | 44,2% | 37,6% | 47,4 | 11,1 | +23,3% |

## 6. Ile ataków powala Brutala

Wojownik z Mieczem Półtoraręcznym i premią z talentów, bez manewrów i obrony celu.

| Poziom | HP | Średnie obrażenia ataku | HP dzielone przez średnią | Dokładna średnia | Szybkie 10% walk | Mediana | Wolne 10% walk |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 30 | 25,1 | 1,20 | 1,90 | 1 | 1 | 4 |
| 3 | 50 | 25,1 | 1,99 | 3,03 | 1 | 3 | 5 |
| 5 | 70 | 25,1 | 2,79 | 3,72 | 2 | 3 | 6 |
| 8 | 100 | 25,6 | 3,90 | 4,88 | 3 | 4 | 8 |
| 11 | 130 | 25,6 | 5,07 | 5,97 | 3 | 6 | 9 |

### Segmenty do pokonania celu: średnia wobec dokładnego wyniku

Próg 55. Trzecia kolumna to miara z `dwie-bronie.mjs`.

| Broń i cel | Kości / OP | Obrażenia na segment | HP dzielone przez średnią | Dokładnie |
|---|---:|---:|---:|---:|
| Sztylet, 30 HP, Pancerz 0 | 3k10 / 4 | 3,18 | 9,4 | 13,5 |
| Długi Miecz, 30 HP, Pancerz 0 | 5k10 / 6 | 3,13 | 9,6 | 14,8 |
| Miecz Półtoraręczny, 30 HP, Pancerz 0 | 6k10 / 7 | 3,11 | 9,6 | 14,9 |
| Dwuręczny Miecz, 30 HP, Pancerz 0 | 8k10 / 9 | 3,09 | 9,7 | 16,7 |
| Dwuręczny Topór Bojowy, 30 HP, Pancerz 0 | 9k10 / 10 | 3,09 | 9,7 | 18,3 |
| Sztylet, 70 HP, Pancerz 0 | 3k10 / 4 | 3,18 | 22,0 | 26,1 |
| Długi Miecz, 70 HP, Pancerz 0 | 5k10 / 6 | 3,13 | 22,4 | 28,1 |
| Miecz Półtoraręczny, 70 HP, Pancerz 0 | 6k10 / 7 | 3,11 | 22,5 | 28,8 |
| Dwuręczny Miecz, 70 HP, Pancerz 0 | 8k10 / 9 | 3,09 | 22,6 | 32,1 |
| Dwuręczny Topór Bojowy, 70 HP, Pancerz 0 | 9k10 / 10 | 3,09 | 22,7 | 34,0 |
| Sztylet, 70 HP, Pancerz 2 | 3k10 / 4 | 1,66 | 42,1 | 47,1 |
| Długi Miecz, 70 HP, Pancerz 2 | 5k10 / 6 | 2,12 | 33,1 | 39,2 |
| Miecz Półtoraręczny, 70 HP, Pancerz 2 | 6k10 / 7 | 2,25 | 31,2 | 38,0 |
| Dwuręczny Miecz, 70 HP, Pancerz 2 | 8k10 / 9 | 2,42 | 28,9 | 37,1 |
| Dwuręczny Topór Bojowy, 70 HP, Pancerz 2 | 9k10 / 10 | 2,78 | 25,2 | 35,6 |
| Sztylet, 130 HP, Pancerz 0 | 3k10 / 4 | 3,18 | 40,9 | 45,0 |
| Długi Miecz, 130 HP, Pancerz 0 | 5k10 / 6 | 3,13 | 41,6 | 47,4 |
| Miecz Półtoraręczny, 130 HP, Pancerz 0 | 6k10 / 7 | 3,11 | 41,8 | 48,5 |
| Dwuręczny Miecz, 130 HP, Pancerz 0 | 8k10 / 9 | 3,09 | 42,0 | 50,4 |
| Dwuręczny Topór Bojowy, 130 HP, Pancerz 0 | 9k10 / 10 | 3,09 | 42,1 | 52,2 |
| Sztylet, 130 HP, Pancerz 2 | 3k10 / 4 | 1,66 | 78,1 | 83,2 |
| Długi Miecz, 130 HP, Pancerz 2 | 5k10 / 6 | 2,12 | 61,4 | 67,5 |
| Miecz Półtoraręczny, 130 HP, Pancerz 2 | 6k10 / 7 | 2,25 | 57,9 | 64,7 |
| Dwuręczny Miecz, 130 HP, Pancerz 2 | 8k10 / 9 | 2,42 | 53,7 | 62,3 |
| Dwuręczny Topór Bojowy, 130 HP, Pancerz 2 | 9k10 / 10 | 2,78 | 46,7 | 56,0 |

## 7. Rzuty z walk botów wobec dokładnych szans

Dokładna szansa jest liczona osobno dla każdego rzutu, z jego prawdziwym Progiem po obronie. Różnica do ±2 odchyleń to zwykły przypadek.

| Rzut | Ile razy | Symulacja | Dokładnie | Różnica w odchyleniach |
|---|---:|---:|---:|---:|
| Atak trafia, ziarna te same | 23230 | 49,08% | 49,61% | −1,7 |
| Sukces z bonusem, ziarna te same | 23230 | 20,06% | 20,11% | −0,2 |
| Krytyczny sukces, ziarna te same | 23230 | 5,64% | 5,00% | 4,5 |
| Parowanie, ziarna te same | 4516 | 60,63% | 61,02% | −0,6 |
| Magiczny Manewr: oba testy, ziarna te same | 4058 | 30,70% | 30,39% | 0,4 |
| Atak trafia, ziarna osobne | 22922 | 49,73% | 49,46% | 0,9 |
| Sukces z bonusem, ziarna osobne | 22922 | 19,95% | 20,04% | −0,3 |
| Krytyczny sukces, ziarna osobne | 22922 | 5,05% | 5,00% | 0,4 |
| Parowanie, ziarna osobne | 4441 | 60,55% | 60,58% | −0,0 |
| Magiczny Manewr: oba testy, ziarna osobne | 4165 | 30,64% | 30,13% | 0,7 |

### Obrażenia i Rany z tych samych walk

| Miara | Ile razy | Symulacja | Dokładnie | Różnica w odchyleniach |
|---|---:|---:|---:|---:|
| Średnie obrażenia z trafienia, ziarna te same | 12249 | 33,987 | 34,102 | −1,8 |
| Średnie Rany z trafienia, ziarna te same | 6437 | 1,300 | 1,301 | −0,3 |
| Średnie obrażenia z trafienia, ziarna osobne | 12275 | 34,041 | 33,931 | 1,8 |
| Średnie Rany z trafienia, ziarna osobne | 6358 | 1,305 | 1,303 | 0,5 |

### Krytyczne sukcesy w zapisanych badaniach

Wszystkie próby jednego badania korzystają z tych samych ziaren, więc szczęście z pierwszych rzutów powtarza się w każdej z nich i nie uśrednia się.

| Badanie | Ataków bohaterów | Symulacja | Dokładnie | O ile zmienia to średnie obrażenia (6k10 + 6, Próg 55) |
|---|---:|---:|---:|---:|
| klasy | 23054 | 5,91% | 5,00% | 1,4% |
| sila | 20438 | 5,14% | 5,00% | 0,2% |
| sciezki | 13731 | 5,46% | 5,00% | 0,7% |
| talenty | 102942 | 5,66% | 5,00% | 1,0% |
| przeciwnicy | 30983 | 5,56% | 5,00% | 0,8% |
| trudnosc | 10937 | 4,93% | 5,00% | −0,1% |
| rozwoj | 50523 | 5,57% | 5,00% | 0,9% |
| magiczne | 317604 | 4,96% | 5,00% | −0,1% |
