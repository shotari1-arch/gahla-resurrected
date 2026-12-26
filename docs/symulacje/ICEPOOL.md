# Icepool i dokładne prawdopodobieństwa w Gahli

Zbadana wersja: [icepool](https://github.com/HighDiceRoller/icepool) 2.2.2 (19 lipca 2026, licencja MIT). Pełne tabele są w [ICEPOOL-TABELE.md](ICEPOOL-TABELE.md), a kod w `narzedzia/prawdopodobienstwo/`. Liczby są aktualne dla wersji 0.20.0-beta. W niej wyniki 01–05 i 96–100 przestały zamieniać cyfry, a Grad Strzał stracił Utrudnienie.

## Wynik

1. **Warto włączyć icepool do narzędzi, ale obok symulacji, nie zamiast nich.** Dobrze liczy pojedynczy rzut, atak, Rany, porównanie broni i liczbę ataków do pokonania celu. Nie policzy całej walki z wyborami graczy.
2. **Kości w symulacjach działają poprawnie.** W 22 922 atakach z osobnymi ziarnami boty trafiały w 49,73% przypadków, dokładna wartość to 49,46%. Zgadzają się też Bonusy, Parowanie, obrażenia i Rany.
3. **W zapisanych badaniach krytyczne sukcesy wypadają za często:** do 5,91% zamiast 5,00%. Winne są wspólne ziarna, nie zasada. Średnie obrażenia rosną przez to najwyżej o 1,4%, więc wnioski zostają.
4. **Średnia obrażeń na segment zawyża ciężką broń.** Według średniej sztylet i topór dwuręczny pokonują cel z 30 HP w tym samym czasie. Dokładnie jest to 13,5 wobec 18,3 segmentu.
5. **Zniżka 1/2/4/6 wygląda na dużą tylko w samym rachunku.** Przy dobrym trafieniu czar podniósłby obrażenia na OP o 32% na T3 i o 60% na T4. Takiej postaci jednak nie ma: Wojownik i Łowca kończą na T2 (4–7%), a Półmag i Kapłan trafiają w 20–29% przypadków. Walki to potwierdzają, więc [zniżka zostaje](MAGICZNE-MANEWRY-ZNIZKA.md).

## 1. Test k100

| Próg | Ułatwienie | Zwykły | Utrudnienie |
|---:|---:|---:|---:|
| 20 | 37,0% | 20% | 7,6% |
| 30 | 52,2% | 30% | 10,9% |
| 40 | 65,2% | 40% | 16,3% |
| 50 | 76,1% | 50% | 23,9% |
| 55 | 76,1% | 55% | 32,6% |
| 60 | 84,8% | 60% | 34,8% |
| 70 | 90,2% | 70% | 47,8% |
| 80 | 93,5% | 80% | 63,0% |
| 90 | 94,6% | 90% | 80,4% |

Z zamiany cyfr wynikają cztery rzeczy, których nie widać w opisie zasady:

- **Ułatwienie podwaja krytyczne sukcesy, a Utrudnienie krytyczne porażki.** Przy Ułatwieniu krytyczny sukces wypada w 10,9% rzutów, a krytyczna porażka w 5,4%. Przy Utrudnieniu jest to 5,4% i 8,7%. Dodatkowe wyniki biorą się z zamiany cyfr: 10, 20, 30, 40 i 50 dają 1–5, a 69, 79 i 89 dają 96–98.
- **Są Progi, przy których dodatkowe punkty nic nie dają.** Przy Ułatwieniu Próg 49 i Próg 55 to ta sama szansa, 76,1%. Przy Utrudnieniu tak samo działają Progi od 32 do 39 (15,2%). Unik za jeden segment, który zmienia Próg z 39 na 34, nie zmienia wtedy szansy trafienia.
- **Krytyczny sukces sam trafia tylko w ręce (80%) i korpus (20%).** Lokacja to wynik po zamianie cyfr, więc 01–05 dają 10, 20, 30, 40 i 50. Głowę i nogi można wybrać za 2 Punkty Bonusowe.
- **Atak z Utrudnieniem przy Progu 55 nie trafia w nogi**, a w głowę trafia w 16,7% udanych ataków zamiast w 9%.

## 2. Magiczne Manewry

Przy jednym rzucie obie części udają się tak często jak trudniejszy z dwóch testów. Przy dwóch rzutach szanse się mnożą.

| Trafienie | UM/WIA | Cios i czar | Sam cios | Czar przepada mimo udanego UM/WIA | Oba nieudane | Dla porównania: dwa rzuty |
|---:|---:|---:|---:|---:|---:|---:|
| 45 | 55 | 45% | 0% | 10% | 45% | 24,8% |
| 55 | 35 | 35% | 20% | 0% | 45% | 19,2% |
| 55 | 45 | 45% | 10% | 0% | 45% | 24,8% |
| 55 | 55 | 55% | 0% | 0% | 45% | 30,2% |
| 70 | 45 | 45% | 25% | 0% | 30% | 31,5% |
| 70 | 55 | 55% | 15% | 0% | 30% | 38,5% |

Czar przepada mimo udanego testu UM/WIA tylko wtedy, gdy Próg UM/WIA jest wyższy od Progu trafienia.

### Dopłata OP po zniżce

| Kości czaru | Złożoność | T1 (−1) | T2 (−2) | T3 (−4) | T4 (−6) |
|---|---:|---:|---:|---:|---:|
| 1k10 | 2 | +1 | +1 | +1 | +1 |
| 2k10 | 3 | +2 | +1 | +1 | +1 |
| 3k10 | 4 | ponad limit | +2 | +1 | +1 |
| 4k10 | 5 | ponad limit | +3 | +1 | +1 |
| 5k10 | 6 | ponad limit | ponad limit | +2 | +1 |
| 6k10 | 7 | ponad limit | ponad limit | +3 | +1 |
| 7k10 | 8 | ponad limit | ponad limit | +4 | +2 |
| 9k10 | 10 | ponad limit | ponad limit | ponad limit | +4 |

### Czy dopłata się zwraca

Miecz Półtoraręczny, Próg trafienia 55, czar z dopłatą +1 OP, cel bez pancerza.

| Tier, UM | Czar | Obrażenia na OP bez czaru | Z czarem | Zmiana |
|---|---|---:|---:|---:|
| T1, 40 | 1k10 | 3,11 | 3,00 | −3,7% |
| T2, 37 | 2k10 | 3,11 | 3,23 | +3,9% |
| T2, 45 | 2k10 | 3,11 | 3,34 | +7,4% |
| T3, 50 | 4k10 | 3,11 | 4,10 | +31,7% |
| T4, 55 | 6k10 | 3,11 | 4,99 | +60,4% |

Liczone są same obrażenia, bez Punktów Jakości, stanów i premii z talentów. Przy zniżce 1/2/3/4 zysk wyniósłby 21% na T3 i 36% na T4.

**Wiersze T3 i T4 są teoretyczne.** Próg trafienia 55 ma postać walcząca, a ona z drugiego archetypu dostaje połowę dostępu do magii, czyli najwyżej T2.

### Wobec badania P67

| Szansa na cios i czar | Dokładnie, bez obrony | Dokładnie, po Uniku | Symulacja, po Uniku | Po Uniku i Parowaniu | Badanie P67 |
|---|---:|---:|---:|---:|---:|
| Wojownik-mag | 37,0% | 37,0% | 36,9% | 27,7% | 30,0% |
| Święty rycerz | 37,0% | 37,0% | 39,0% | 27,3% | 28,0% |
| Łowca-mag | 37,0% | 24,6% | 24,9% | 24,9% | 28,9% |
| Mag bojowy | 20,0% | 22,1% | 21,5% | 3,1% | 2,5% |

- **28,9% z badania P67 jest poprawne, ale dotyczy przeciwnika, który się broni.** Bez obrony byłoby 37,0%. Resztę zabierają Unik i Parowanie.
- Badanie P67 liczy użycie razem z przerzutem pudła z talentu, stąd do 4 punktów różnicy wobec nowych walk.
- W wersji z dwoma rzutami czar po trafieniu udaje się dokładnie w 37,0% przypadków, w symulacji w 38,5%. To różnica na granicy błędu.
- Magiczne Manewry na T2 prawie nic nie dawały w symulacji (+3,2 ± 3,1 punktu wygranych). Dokładny rachunek to potwierdza: na T2 zysk wynosi 4–7%. Nowsze badanie na poprawionym narzędziu daje Wojownikowi +9,2 ± 4,2, a Świętemu Rycerzowi +6,3 ± 4,7.

## 3. Rany po ataku

Wojownik w swojej zbroi, bez Uniku i Parowania.

| Atakuje | Próg | Broń | 0 Ran | 1 Rana | 2 Rany | 3 i więcej | Średnio | Ocena bota |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Brutal, poziom 1 | 59 | 4k10 | 43,4% | 44,2% | 10,1% | 2,3% | 0,71 | 0,59 (−17%) |
| Skrytobójca, poziom 1 | 50 | 3k10 | 60,3% | 35,4% | 3,6% | 0,7% | 0,45 | 0,33 (−26%) |
| Brutal, poziom 5 | 56 | 6k10 | 44,3% | 43,5% | 11,1% | 1,1% | 0,69 | 0,56 (−19%) |
| Brutal, poziom 11 | 54 | 7k10 | 46,2% | 49,2% | 4,5% | 0,0% | 0,58 | 0,54 (−8%) |
| Skrytobójca, poziom 11 | 45 | 6k10 | 55,8% | 42,6% | 1,6% | 0,0% | 0,46 | 0,45 (−2%) |

- **Rany zadane w walkach zgadzają się z rachunkiem:** 1,305 wobec dokładnych 1,303 na trafienie.
- **Boty zaniżają spodziewane Rany o 2–26%.** Używają trzech punktów rozkładu zamiast całego. Ta ocena służy tylko do wyboru działania. Może więc zmieniać ich taktykę, ale nie wynik rzutu.
- Zwykły Żołnierz na 11. poziomie prawie nigdy nie zadaje 3 Ran jednym ciosem.

## 4. Unik i Parowanie

Wojownik na 5. poziomie, atakuje Brutal z Progiem 56.

| Obrona | Segmenty | Atak trafia | Średnio Ran | Ran mniej na segment |
|---|---:|---:|---:|---:|
| Bez reakcji | 0 | 56,0% | 0,69 | brak |
| Unik | 1 | 51,0% | 0,63 | 0,057 |
| Unik | 4 | 36,0% | 0,46 | 0,059 |
| Parowanie, Próg 48 | 4 | 29,1% | 0,36 | 0,083 |

Parowanie Wojownika daje na segment o około 40% więcej niż Unik. Unik za 4 segmenty wygrywa, gdy Próg Parowania jest niski albo atakujący i tak słabo trafia. W symulacjach Parowanie udaje się w 60,55% przypadków, dokładnie powinno w 60,58%.

## 5. Grad Strzał

Długi Łuk na 8. poziomie, średnie obrażenia jednego użycia bez Utrudnienia.

| Próg | Zwykły strzał | T1, 2 cele | T2, 2 cele | T3, 3 cele |
|---:|---:|---:|---:|---:|
| 35 | 12,3 | 18,3 | 22,1 | 31,9 |
| 45 | 15,7 | 23,3 | 28,3 | 40,9 |
| 55 | 19,0 | 28,4 | 34,4 | 49,8 |
| 65 | 22,4 | 33,4 | 40,6 | 58,8 |

- **Każda ranga jest teraz lepsza od zwykłego strzału, gdy są dwa cele.** T1 daje o 49% więcej obrażeń, T2 o 81%, a T3 przy trzech celach o 162%.
- **Do wersji 0.19** T1 i T2 miały Utrudnienie. T1 był przez to gorszy od zwykłego strzału aż do Progu około 65, a przy Progu 55 tracił 18%.

## 6. Ile trwa pokonanie celu

Próg 55, cel bez obrony. W kolumnach są segmenty.

| Broń | Obrażenia na segment | 30 HP: ze średniej | 30 HP: dokładnie | 130 HP: ze średniej | 130 HP: dokładnie |
|---|---:|---:|---:|---:|---:|
| Sztylet | 3,18 | 9,4 | 13,5 | 40,9 | 45,0 |
| Długi Miecz | 3,13 | 9,6 | 14,8 | 41,6 | 47,4 |
| Miecz Półtoraręczny | 3,11 | 9,6 | 14,9 | 41,8 | 48,5 |
| Dwuręczny Miecz | 3,09 | 9,7 | 16,7 | 42,0 | 50,4 |
| Dwuręczny Topór Bojowy | 3,09 | 9,7 | 18,3 | 42,1 | 52,2 |

Średnia nie widzi, że nadmiar obrażeń ostatniego ciosu przepada, a ciężka broń marnuje go najwięcej. To jeden z powodów, dla których topór wypadał w walkach słabiej, niż wynikało z `dwie-bronie.mjs`. Przeciw celowi z Pancerzem 2 topór nadal jest najszybszy: 56,0 segmentu wobec 83,2 dla sztyletu przy 130 HP.

## 7. Krytyczne sukcesy w zapisanych badaniach

| Badanie | Symulacja | Dokładnie | Wpływ na średnie obrażenia |
|---|---:|---:|---:|
| klasy | 5,91% | 5,00% | +1,4% |
| talenty | 5,66% | 5,00% | +1,0% |
| rozwoj | 5,57% | 5,00% | +0,9% |
| przeciwnicy | 5,56% | 5,00% | +0,8% |
| sciezki | 5,46% | 5,00% | +0,7% |
| sila | 5,14% | 5,00% | +0,2% |
| magiczne | 4,96% | 5,00% | −0,1% |
| trudnosc | 4,93% | 5,00% | −0,1% |

Każda próba w badaniu zaczyna od tych samych ziaren, na przykład od 1 do 100. Dzięki temu talent porównuje się z jego brakiem przy tych samych rzutach i to jest zaleta. Wadą jest to, że szczęśliwy początek powtarza się w każdej próbie i się nie uśrednia. Ten sam zestaw walk z osobnymi ziarnami dał 5,05%.

- **Porównania** („z talentem i bez”) są w porządku.
- **Wyniki bezwzględne** („Wojownik wygrywa 97%”) mają błąd wspólny dla całej tabeli. Przy zwykłym błędzie ±10 punktów nie zmienia to wniosków.

## Co potrafi icepool

| Potrzeba | Jak | Uwagi |
|---|---|---|
| Rzut z modyfikatorem i Progiem | `(d(100) + 10).probability('<=', 50)` | Ułamki, bez zaokrągleń |
| Własna zasada, na przykład zamiana cyfr | `d(100).map(funkcja)`, `Reroll` powtarza rzut | Najważniejsza funkcja dla Gahli |
| Rzuty przeciwstawne | `map(funkcja, d(100), d(100))` albo `d(100) > d(100)` | Gahla ma tylko Parowanie, czyli dwa osobne testy |
| Suma wielu kości | `40 @ d(10)` | 0,03 s |
| Eksplodujące kości | `d(10).explode(depth=5)` | Gahla ich nie używa |
| Pule: najlepsze kości, sukcesy, pary | `d(10).pool(5)`, `highest`, `largest_count` | Gahla ich nie używa |
| Powtarzanie do skutku | `map_and_time`, `mean_time_to_absorb` | Liczba ataków do pokonania celu, poniżej 1 s |
| Karty | `Deck`, `Deal` | Gahla ich nie używa |

### Ograniczenia

- **Nie podejmuje decyzji.** Wybór między atakiem, Unikiem i czarem trzeba wpisać z góry. Pojedynek na zmianę, z samym atakiem, to 899 stanów i 1,4 s. Segmenty, reakcje, stany i kilku wrogów mnożą tę liczbę tak szybko, że pełnej walki nie da się policzyć.
- **`map` na wielu kościach jest wolne.** Sześć k10 to 2 s, każda następna mnoży czas przez dziesięć. Sumy trzeba liczyć przez `@`.
- **API się zmienia.** Autor sam zaleca przypięcie wersji. Część funkcji ma znak EXPERIMENTAL, w tym `mean_time_to_absorb`, dlatego wynik sprawdziłem osobnym rachunkiem.
- **Łatwo o cichy błąd.** `probability(funkcja)` nie zgłasza błędu, tylko zwraca 0. Właściwa nazwa to `probability_where`.
- **Wyniki muszą dać się posortować.** Nie można mieszać na przykład `None` z liczbami.
- **To Python, a system jest w JavaScripcie.** Zasady są więc zapisane dwa razy. Pilnuje tego test, który porównuje model z kodem gry dla wszystkich 100 wyników i Progów od −10 do 120.
- Wymaga Pythona 3.12 lub nowszego. Nie ma innych zależności.

## Czy włączyć na stałe

**Tak, jako drugie narzędzie, z przypiętą wersją 2.2.2.** Wszystkie tabele liczą się 20 sekund, a komplet symulacji około 10 minut i ma błąd ±10 punktów.

| Pytanie | Narzędzie |
|---|---|
| Szansa, Próg, premia, zniżka OP, liczba celów, porównanie broni | icepool |
| Rany i liczba ataków do pokonania celu | icepool |
| Wygrane, długość walki, wartość talentu, trudność starcia | symulacja |
| Nowa zasada | najpierw icepool, potem symulacja |

Do samego k100 icepool nie jest konieczny, bo 100 wyników można przejrzeć zwykłą pętlą. Zysk daje dopiero przy sumach kości, Ranach i powtarzanych atakach.
