# Tabele z symulacji
Plik składa `narzedzia/raport.mjs`. Policzono 28 440 walk na kodzie systemu. Wnioski są w [RAPORT.md](RAPORT.md), a zasady działania botów w [opisie narzędzi](../../narzedzia/README.md).
Przy 100 walkach wynik procentowy może się różnić od prawdziwego o około 10 punktów, przy 32 walkach o około 17.

## Szanse na kolejnych poziomach
Wojownik z Mieczem Półtoraręcznym przeciw Żołnierzom z generatora. Progi k100 bez manewrów i Uniku.
| Poziom | Trafia Wojownik | Trafia Żołnierz | Paruje Wojownik | Paruje Brutal | Paruje Skrytobójca | ZR Wojownika | ZR Brutala | Broń Wojownika | Broń Brutala | HP Brutala |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 55 | 59 | 48 | 40 | 50 | 48 | 30 | 6k10 | 4k10 | 30 |
| 3 | 55 | 55 | 48 | 44 | 54 | 48 | 34 | 6k10 | 5k10 | 50 |
| 5 | 55 | 56 | 48 | 48 | 58 | 48 | 38 | 6k10 | 6k10 | 70 |
| 8 | 55 | 57 | 48 | 54 | 64 | 48 | 44 | 6k10 | 7k10 | 100 |
| 11 | 55 | 54 | 48 | 60 | 70 | 48 | 50 | 6k10 | 7k10 | 130 |

## Klasy: jeden bohater przeciw dwóm Żołnierzom
### Wygrane
| Klasa | Poz. 1 | Poz. 3 | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|---|---|
| Wojownik | 97% | 97% | 98% | 100% | 99% |
| Łowca (łuk) | 98% | 98% | 97% | 100% | 100% |
| Bestia | 100% | 100% | 100% | 100% | 100% |
| Bestia (pazury) | 100% | 100% | 100% | 100% | 100% |
| Półmag | 48% | 56% | 68% | 90% | 77% |
| Kapłan | 55% | 29% | 73% | 92% | 98% |

### Średnia długość walki w rundach
| Klasa | Poz. 1 | Poz. 3 | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|---|---|
| Wojownik | 4,1 | 4,4 | 6,6 | 7,7 | 9,4 |
| Łowca (łuk) | 3,6 | 4,5 | 6,8 | 6,7 | 5,8 |
| Bestia | 3,4 | 3,9 | 4,8 | 5,4 | 6,0 |
| Bestia (pazury) | 4,2 | 3,8 | 3,9 | 4,0 | 4,5 |
| Półmag | 5,0 | 5,4 | 6,7 | 7,9 | 9,7 |
| Kapłan | 5,0 | 6,1 | 6,2 | 7,4 | 8,1 |

### Ile Żywotności zostaje bohaterowi
| Klasa | Poz. 1 | Poz. 3 | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|---|---|
| Wojownik | 71% | 70% | 70% | 75% | 71% |
| Łowca (łuk) | 68% | 73% | 74% | 71% | 82% |
| Bestia | 88% | 85% | 91% | 93% | 91% |
| Bestia (pazury) | 83% | 89% | 94% | 94% | 93% |
| Półmag | 33% | 24% | 27% | 45% | 31% |
| Kapłan | 41% | 15% | 34% | 47% | 49% |

### Gdy przeciwnicy nie używają Reakcji
| Klasa | Poz. 5 | Poz. 5 bez Reakcji | Poz. 11 | Poz. 11 bez Reakcji | Rundy na poz. 11 | Rundy bez Reakcji |
|---|---|---|---|---|---|---|
| Wojownik | 98% | 98% | 99% | 100% | 9,4 | 6,4 |
| Łowca (łuk) | 97% | 100% | 100% | 99% | 5,8 | 5,2 |
| Bestia | 100% | 100% | 100% | 100% | 6,0 | 5,5 |
| Bestia (pazury) | 100% | 100% | 100% | 100% | 4,5 | 4,0 |
| Półmag | 68% | 68% | 77% | 77% | 9,7 | 9,7 |
| Kapłan | 73% | 73% | 98% | 98% | 8,1 | 8,1 |

## Rozwój: sesje między poziomami i odkładanie EXP
Poziom przyznaje MG, a EXP wpada po sesjach. Bohater ma 100 EXP na start i 100 EXP za sesję. Pozostałe tabele zakładają 2 sesje na poziom i odkładanie EXP na wybrane drogie rangi.
### Wygrane przeciw dwóm Żołnierzom, gdy gracz odkłada EXP
| Klasa | Poz. 5, sesje: 1 | Poz. 5, sesje: 2 | Poz. 5, sesje: 3 | Poz. 8, sesje: 1 | Poz. 8, sesje: 2 | Poz. 8, sesje: 3 | Poz. 11, sesje: 1 | Poz. 11, sesje: 2 | Poz. 11, sesje: 3 |
|---|---|---|---|---|---|---|---|---|---|
| Wojownik | 95% | 98% | 97% | 100% | 100% | 100% | 100% | 100% | 100% |
| Łowca (łuk) | 98% | 97% | 98% | 100% | 100% | 98% | 100% | 100% | 100% |
| Bestia | 100% | 100% | 100% | 100% | 100% | 100% | 100% | 100% | 100% |
| Półmag | 53% | 70% | 77% | 75% | 88% | 93% | 70% | 75% | 97% |
| Kapłan | 27% | 75% | 85% | 85% | 92% | 97% | 87% | 98% | 100% |

### Odkładanie EXP albo wydawanie po każdej sesji
2 sesje na poziom. Najpierw wygrane gracza, który odkłada, potem gracza, który wydaje od razu.
| Klasa | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|
| Wojownik | 98% / 98% | 100% / 100% | 100% / 100% |
| Łowca (łuk) | 97% / 100% | 100% / 100% | 100% / 100% |
| Bestia | 100% / 100% | 100% / 100% | 100% / 100% |
| Półmag | 70% / 75% | 88% / 93% | 75% / 100% |
| Kapłan | 75% / 70% | 92% / 83% | 98% / 87% |

### Boss na 11. poziomie przeciw drużynie
| Boss | Sesje na poziom: 1 | Sesje na poziom: 2 | Sesje na poziom: 3 |
|---|---|---|---|
| Bestia / Brutal | 50% (21,2 rund) | 78% (20,4 rund) | 97% (16,7 rund) |
| Czołg / Obrońca | 34% (24,5 rund) | 69% (20,5 rund) | 69% (18,2 rund) |
| Skrytobójca / Łowca | 31% (23,9 rund) | 69% (20,9 rund) | 88% (16,8 rund) |
| Adept Mroku / Mag | 100% (15,9 rund) | 100% (11,9 rund) | 100% (9,1 rund) |

## Ilu Żołnierzy naraz pokonuje jeden bohater
Liczba, przy której wygrywa połowę walk. Generator uznaje jednego Żołnierza na bohatera za starcie zbalansowane.
| Klasa | Poz. 1 | Poz. 5 | Poz. 11 |
|---|---|---|---|
| Wojownik | 3,5 | 3,9 | 4,2 |
| Łowca (łuk) | 3,3 | 3,1 | 4,8 |
| Bestia | 5,9 | ponad 6 | ponad 6 |
| Bestia (pazury) | 5,1 | ponad 6 | ponad 6 |
| Półmag | 2,1 | 2,3 | 2,5 |
| Kapłan | 2,0 | 2,5 | 2,6 |

## Ścieżki Życia na 3. poziomie
Te same zakupy, przeciw dwóm Żołnierzom. Zysk ze Ścieżki to tylko cechy i zdolności startowe, które działają w kodzie.

### Wojownik
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Wandal | Olag | 100% | 78% | 4,4 |
| Wyklęty (noc) | Vampir | 99% | 87% | 4,5 |
| Krwawy Rzemieślnik | Tauros | 99% | 74% | 5,0 |
| Święty Topór | Tauros | 99% | 72% | 5,0 |
| Sprawiedliwy Sędzia | Tauros | 99% | 72% | 5,0 |
| Bojownik | Człowiek | 98% | 71% | 4,5 |
| Wartownik | Krasnolud | 98% | 68% | 5,0 |
| Burzyciel Spokoju | Krasnolud | 98% | 68% | 5,0 |
| Błędny Rycerz | Człowiek | 96% | 68% | 4,8 |
| Czarny Rycerz | Człowiek | 96% | 65% | 4,7 |
| Święty Rycerz | Człowiek | 93% | 65% | 4,8 |
| Wyklęty (dzień) | Vampir | 55% | 23% | 3,7 |

### Łowca (łuk)
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Nemrod (noc) | Vampir | 100% | 93% | 2,9 |
| Bard | Człowiek | 100% | 75% | 4,3 |
| Oprawca | Człowiek | 100% | 72% | 4,7 |
| Śpiewak | Krasnolud | 99% | 74% | 4,3 |
| Tropiciel | Człowiek | 98% | 73% | 4,7 |
| Ostrze Lasu | Erusanin | 98% | 72% | 3,5 |
| Wędrowny Cwaniak | Niziołek | 98% | 71% | 3,6 |
| Ramię Odnowy | Sharii | 98% | 71% | 4,4 |
| Ręka Boga | Człowiek | 98% | 70% | 4,5 |
| Dłoń Mroku | Kastianin | 95% | 70% | 3,7 |
| Nemrod (dzień) | Vampir | 59% | 30% | 3,9 |

### Półmag
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Zaklinacz (noc) | Vampir | 100% | 73% | 3,8 |
| Szaman | Olag | 56% | 24% | 6,4 |
| Dimidiagus | Człowiek | 54% | 24% | 5,4 |
| Dziki Czarownik | Tauros | 50% | 23% | 7,0 |
| Dezerter Grozy | Kastianin | 48% | 35% | 4,6 |
| Biały Magik | Człowiek | 45% | 23% | 5,2 |
| Czarnoksiężnik | Człowiek | 45% | 23% | 5,2 |
| Pierwotny Głos | Erusanin | 40% | 25% | 4,8 |
| Lśniący Odnowiciel | Sharii | 39% | 20% | 5,5 |
| Mistyk Płomieni | Krasnolud | 36% | 19% | 5,8 |
| Kuglarz Losu | Niziołek | 33% | 22% | 5,0 |
| Eratyk | Krasnolud | 28% | 15% | 5,7 |
| Magnetyk | Krasnolud | 26% | 14% | 5,3 |
| Pionier | Krasnolud | 14% | 5% | 5,8 |
| Zaklinacz (dzień) | Vampir | 4% | 3% | 3,0 |

### Kapłan
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Okultysta (noc) | Vampir | 89% | 58% | 5,6 |
| Guślarz | Tauros | 86% | 46% | 6,5 |
| Ojczulek / Księżyna | Człowiek | 43% | 18% | 6,2 |
| Namiestnik Światła | Człowiek | 29% | 15% | 6,0 |
| Kultysta | Człowiek | 29% | 15% | 6,0 |
| Znawca Run | Krasnolud | 29% | 13% | 6,4 |
| Okultysta (dzień) | Vampir | 5% | 2% | 2,9 |

### Bestia
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Mieszaniec (forma bestii) | Therianin | 100% | 86% | 4,0 |
| Mieszaniec (forma ludzka) | Therianin | 69% | 34% | 3,8 |

## Talenty na 8. poziomie
Ten sam bohater bez innych talentów, z talentem i bez niego, w tych samych walkach z tymi samymi rzutami. „Przewaga” to zmiana różnicy między Żywotnością, która zostaje bohaterowi, a tą, która zostaje wrogom, w punktach procentowych. „Pewny” oznacza zmianę większą niż dwa błędy pomiaru.
| Talent | Ranga | Klasa | EXP łącznie | Przewaga | Błąd | Przewaga na 100 EXP | Wygrane bez → z | Pewny |
|---|---|---|---|---|---|---|---|---|
| Szkolenie Mnicha | 2 | Kapłan | 300 | +58 | 4 | 19,2 | 0% → 29% | tak |
| Szybkie Przeładowanie | 4 | Łowca (łuk) | 1000 | +51 | 5 | 5,1 | 76% → 100% | tak |
| Umiejętności Magiczne | 4 | Półmag | 1000 | +46 | 6 | 4,6 | 18% → 64% | tak |
| Szkolenie Mnicha | 1 | Kapłan | 100 | +42 | 4 | 41,8 | 0% → 11% | tak |
| Duchowa Pięść | 4 | Kapłan | 1000 | +41 | 6 | 4,1 | 11% → 50% | tak |
| Sokole Oko | 1 | Łowca (łuk) | 300 | +40 | 5 | 13,4 | 76% → 100% | tak |
| Modlitwa | 4 | Kapłan | 1000 | +38 | 6 | 3,8 | 5% → 24% | tak |
| Rozmach Olbrzyma | 4 | Wojownik | 1000 | +35 | 6 | 3,5 | 39% → 71% | tak |
| Potencjał Duchowy | 2 | Kapłan | 200 | +31 | 5 | 15,5 | 24% → 54% | tak |
| Święty Płomień | 1 | Kapłan | 100 | +30 | 6 | 30,0 | 24% → 66% | tak |
| Doświadczenie Strzelca | 2 | Łowca (łuk) | 400 | +25 | 5 | 6,3 | 76% → 94% | tak |
| Żywotny | 4 | Wojownik | 500 | +22 | 2 | 4,3 | 83% → 98% | tak |
| Szybki | 4 | Wojownik | 500 | +20 | 5 | 4,1 | 83% → 95% | tak |
| Biegłość Magiczna | 4 | Półmag | 1000 | +20 | 5 | 2,0 | 45% → 56% | tak |
| Doświadczenie Strzelca | 1 | Łowca (łuk) | 100 | +20 | 5 | 19,9 | 76% → 90% | tak |
| Szybkie Przeładowanie | 1 | Łowca (łuk) | 100 | +18 | 5 | 18,0 | 76% → 85% | tak |
| Wielostrzał | 2 | Łowca (łuk) | 700 | +18 | 6 | 2,6 | 76% → 83% | tak |
| Celny Cios | 4 | Wojownik | 500 | +15 | 4 | 3,0 | 83% → 98% | tak |
| Wielostrzał | 1 | Łowca (łuk) | 300 | +15 | 5 | 5,0 | 76% → 83% | tak |
| Wytrzymały | 4 | Wojownik | 500 | +12 | 2 | 2,4 | 83% → 94% | tak |
| Akrobatyczny Unik | 1 | Łowca (łuk) | 100 | +11 | 3 | 11,1 | 76% → 81% | tak |
| Potencjał Magiczny | 2 | Półmag | 200 | +10 | 5 | 4,8 | 45% → 57% | tak |
| Potencjał Duchowy | 1 | Kapłan | 50 | +9 | 4 | 17,6 | 24% → 34% | tak |
| Rozmach Olbrzyma | 1 | Wojownik | 100 | +8 | 4 | 8,3 | 39% → 46% | tak |
| Doświadczony Wojak | 2 | Wojownik | 400 | +8 | 4 | 2,0 | 83% → 91% | nie |
| Szkolenie Oręża | 4 | Wojownik | 1000 | +8 | 4 | 0,8 | 83% → 88% | tak |
| Mocna Skóra | 1 | Wojownik | 50 | +7 | 1 | 13,9 | 83% → 89% | tak |
| Mistrz Parowania | 4 | Wojownik | 1000 | +7 | 3 | 0,7 | 83% → 93% | tak |
| Potencjał Magiczny | 1 | Półmag | 50 | +6 | 4 | 12,5 | 45% → 49% | nie |
| Żywotny | 1 | Wojownik | 50 | +6 | 1 | 12,2 | 83% → 86% | tak |
| Pazury i Kły | 4 | Bestia | 1000 | +6 | 1 | 0,6 | 100% → 100% | tak |
| Uderzenie Tarczą | 3 | Wojownik | 900 | +6 | 4 | 0,7 | 89% → 95% | nie |
| Gibkość | 2 | Wojownik | 200 | +6 | 3 | 2,9 | 83% → 90% | nie |
| Szybki | 1 | Wojownik | 50 | +5 | 3 | 10,8 | 83% → 90% | nie |
| Mocny Cios | 1 | Wojownik | 100 | +5 | 3 | 4,7 | 83% → 88% | nie |
| Mistrzostwo Aury | 4 | Półmag | 1000 | +4 | 3 | 0,4 | 45% → 51% | nie |
| Grad Strzał | 4 | Łowca (łuk) | 1000 | +4 | 4 | 0,4 | 76% → 78% | nie |
| Wytrzymały | 1 | Wojownik | 50 | +4 | 1 | 7,7 | 83% → 88% | tak |
| Odporny Fizycznie | 4 | Wojownik | 500 | +4 | 1 | 0,8 | 83% → 88% | tak |
| Precyzyjny Strzał | 1 | Łowca (łuk) | 100 | +3 | 4 | 3,5 | 76% → 76% | nie |
| Gibkość | 1 | Wojownik | 50 | +3 | 3 | 6,2 | 83% → 86% | nie |
| Mistrz Parowania | 1 | Wojownik | 100 | +3 | 2 | 3,1 | 83% → 86% | nie |
| Kowal własnego Losu | 1 | Wojownik | 50 | +3 | 5 | 5,5 | 83% → 90% | nie |
| Doświadczony Wojak | 1 | Wojownik | 100 | +3 | 5 | 2,8 | 83% → 90% | nie |
| Szkolenie Oręża | 1 | Wojownik | 100 | +3 | 4 | 2,7 | 83% → 88% | nie |
| Wnikliwość | 1 | Wojownik | 50 | +2 | 2 | 4,1 | 83% → 85% | nie |
| Wnikliwość | 2 | Wojownik | 200 | +2 | 2 | 1,0 | 83% → 85% | nie |
| Mistrzostwo Aury | 1 | Półmag | 100 | +2 | 2 | 1,7 | 45% → 49% | nie |
| Naturalna Obrona | 4 | Bestia | 1000 | +2 | 0 | 0,2 | 100% → 100% | tak |
| Uczony | 2 | Półmag | 200 | +2 | 1 | 0,8 | 45% → 49% | nie |
| Doświadczenie Magiczne / Kapłańskie | 2 | Półmag | 400 | +1 | 5 | 0,4 | 45% → 48% | nie |
| Odporny Fizycznie | 1 | Wojownik | 50 | +1 | 1 | 2,8 | 83% → 84% | tak |
| Większa Muskulatura | 2 | Wojownik | 200 | +1 | 1 | 0,7 | 83% → 84% | tak |
| Uderzenie Tarczą | 1 | Wojownik | 200 | +1 | 2 | 0,4 | 89% → 93% | nie |
| Mistrz Tarczy | 4 | Wojownik | 1000 | +1 | 0 | 0,1 | 89% → 89% | tak |
| Naturalna Obrona | 1 | Bestia | 100 | +0 | 0 | 0,5 | 100% → 100% | tak |
| Celny Cios | 1 | Wojownik | 50 | +0 | 3 | 1,0 | 83% → 85% | nie |
| Doświadczenie Magiczne / Kapłańskie | 1 | Półmag | 100 | −2 | 5 | -2,0 | 45% → 49% | nie |
| Duchowa Pięść | 1 | Kapłan | 100 | −6 | 2 | -5,5 | 11% → 8% | tak |
| Pazury i Kły | 1 | Bestia | 100 | −6 | 2 | -5,6 | 100% → 100% | tak |

### Talenty bojowe, których żaden plik z regułami nie zna
Gracz płaci EXP, a system nic nie liczy. Rozstrzyga MG.
Oburęczny, Strateg, Łamacz Zbroi, Magiczne Powidoki, Energia Krwi, Żelazne Natarcie, Mistrz Broni, Wojak, Szybki Refleks, Szybka Wymiana, Mistrz Bloku, Błyskawiczne Otwarcie, Zwierzęcy Szał, Magiczne Manewry, Krok Widma, Niosący Sprawiedliwość.

### Mają regułę, ale badana walka jej nie uruchomiła
To nie jest dowód, że nie działają.
| Talent | Dlaczego |
|---|---|
| Szybkie Dobycie | boty nie zmieniają broni |
| Nienaturalnie Odporny | przerzut testu odporności, a Żołnierze rzadko nakładają stany |
| Odporny Psychicznie | brak ataków psychicznych |
| Odporny Magicznie | generator nie daje przeciwnikom zaklęć |
| Odporny Duchowo | generator nie daje przeciwnikom cudów |
| Pamięć Maga | więcej przygotowanych czarów, a bot rzuca najlepszy |
| Ulubione zaklęcie / cud | gracz musi wskazać czar |
| Osłona Koncentracji | obrona deklarowana ręcznie, boty jej nie używają |
| Święte Dłonie | leczenie sojuszników, a bohater walczy sam |
| Desperacka Inkantacja | kosztuje Punkt Losu, a boty ich nie używają |
| Walka Wręcz | otwiera Sekwencje, a boty ich nie używają |
| Mistrz Sekwencji | wymaga Sekwencji |
| Kontrolowana Sekwencja | wymaga Sekwencji |
| Specjalny Manewr | gracz musi wskazać Manewr |
| Śmiertelny Cios | dodaje do Ran Długotrwałych, a te nie decydują o wyniku walki |
| Nieustępliwe Uderzenie | działa na Powalonych, a wybrany Manewr nie powala |
| Garda Weterana | wzmacnia Unik i zasłanianie tarczą, a bot woli Parowanie |
| Przycelowanie | bot uznał, że zwykły strzał jest opłacalniejszy |
| Celny Strzał | pozwala celować dłużej, ale z Sokolim Okiem Próg 95 jest osiągalny już przy 4 segmentach |
| Taktyczny Wybór | wymaga ukrycia albo Powalonego celu |
| Przygotowany Atak | działa na Oszołomionych, a ataki bota nie oszałamiają |
| Ruch Cienia | tańszy Unik, a bot paruje lub nie ma lekkiej broni |
| Blokada Aury | wymaga gry bez zbroi |
| Szybka Regeneracja | Bestia wygrywała, zanim potrzebowała leczenia |
| Chwyt Tytana | boty nie atakują dwiema broniami |
| Przeczucie Przyszłości | podmianę rzutu deklaruje gracz |
| Gniew Gidy | Kapłan bota rzuca cuda zamiast bić bronią |

### Nie zmieniły walki, bo działają poza nią
Widzenie w Ciemności, Pierwsza Pomoc, Medycyna Zaawansowana, Jeździectwo, Wiedza Wybrana, Dyplomata, Heraldyka / Etykieta, Większa Ogłada, Odporność na Klimat, Mocne Płuca, Pływak, Wspinacz, Naturalna Ochrona Trucizny, Niezmordowany, Zwinność Akrobaty, Otwieranie Zamków, Rozbrajanie Pułapek, Sztuka Rysunku, Poliglota, Sztuka Kulinarna, Zielarstwo, Opanowanie Instrumentu, Uzdolnienie Artystyczne, Znawca Bestii, Znawca Rynku, Nasycenie Źródła Mocy, Mistrz Ukrywania, Cichy Ruch, Mistrz Run.

### Niedostępne dla badanego bohatera
| Talent | Powód odmowy |
|---|---|
| Czytanie/Pisanie | Wymaga: Nauczyciel. Potwierdź to w Drzewku Talentów |
| Kartograf | Wymaga: Nauczyciel. Potwierdź to w Drzewku Talentów |
| Runotwórstwo | Wymaga: Znawca Run lub nauczyciel. Potwierdź to w Drzewku Talentów |
| Wybraniec Boży | Cecha Specjalna Ścieżki jest przyznawana na poziomie postaci, nie kupowana za EXP. |
| Święty Wojownik | Cecha Specjalna Ścieżki jest przyznawana na poziomie postaci, nie kupowana za EXP. |
| Błogosławiony | Wymagany poziom postaci 11; Cecha Specjalna Ścieżki jest przyznawana na poziomie postaci, nie kupowana za EXP. |

## Przeciwnicy: drużyna czterech bohaterów przeciw starciu o tym samym budżecie
Drużyna: Wojownik, Łowca, Półmag, Kapłan. W komórce: wygrane, a w nawiasie średnia liczba pokonanych bohaterów i rundy. Grupy mają stosunek 0,7–1,2, czyli etykietę „Zbalansowane” (Czołg na niskich poziomach „Łatwe”). Boss liczy się ×7, więc ma 1,2–2,0 i zwykle etykietę „Trudne”.

### Poziom 1
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 2,9) | 100% (0,1; 2,7) | 100% (0,0; 2,0) | 100% (0,0; 2,1) |
| Czołg / Obrońca | 100% (0,0; 4,2) | 100% (0,0; 3,9) | 100% (0,0; 3,1) | 100% (0,1; 3,2) |
| Skrytobójca / Łowca | 97% (0,4; 3,5) | 100% (0,0; 2,5) | 100% (0,0; 2,0) | 100% (0,1; 1,8) |
| Adept Mroku / Mag | 100% (0,0; 2,6) | 100% (0,0; 1,8) | 100% (0,0; 1,4) | 100% (0,0; 1,3) |

### Poziom 3
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 2,5) | 100% (0,0; 2,8) | 100% (0,0; 2,1) | 100% (0,0; 2,4) |
| Czołg / Obrońca | 100% (0,0; 3,8) | 100% (0,0; 3,5) | 100% (0,0; 3,3) | 100% (0,0; 3,8) |
| Skrytobójca / Łowca | 100% (0,0; 2,5) | 100% (0,0; 2,6) | 100% (0,0; 2,2) | 100% (0,1; 2,2) |
| Adept Mroku / Mag | 100% (0,0; 2,1) | 100% (0,0; 2,1) | 100% (0,0; 2,0) | 100% (0,0; 1,8) |

### Poziom 5
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 3,1) | 100% (0,0; 3,4) | 100% (0,0; 2,4) | 100% (0,0; 3,1) |
| Czołg / Obrońca | 100% (0,0; 4,0) | 100% (0,0; 4,6) | 100% (0,0; 3,7) | 97% (0,1; 7,5) |
| Skrytobójca / Łowca | 100% (0,0; 3,3) | 100% (0,0; 3,3) | 100% (0,0; 2,5) | 100% (0,1; 3,4) |
| Adept Mroku / Mag | 100% (0,0; 2,8) | 100% (0,0; 2,6) | 100% (0,0; 2,2) | 100% (0,0; 2,5) |

### Poziom 8
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 3,1) | 100% (0,0; 3,5) | 100% (0,0; 3,6) | 88% (0,8; 11,3) |
| Czołg / Obrońca | 100% (0,0; 4,1) | 100% (0,0; 4,6) | 100% (0,0; 4,7) | 75% (0,1; 19,6) |
| Skrytobójca / Łowca | 100% (0,0; 3,1) | 100% (0,0; 3,6) | 100% (0,0; 3,3) | 97% (0,5; 8,2) |
| Adept Mroku / Mag | 100% (0,0; 2,9) | 100% (0,0; 2,8) | 100% (0,0; 2,6) | 100% (0,0; 4,4) |

### Poziom 11
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 3,5) | 100% (0,0; 3,9) | 100% (0,0; 4,8) | 78% (0,6; 20,4) |
| Czołg / Obrońca | 100% (0,0; 4,2) | 100% (0,0; 4,8) | 100% (0,0; 5,5) | 69% (0,0; 20,5) |
| Skrytobójca / Łowca | 100% (0,0; 3,6) | 100% (0,0; 4,3) | 100% (0,0; 4,9) | 69% (0,3; 20,9) |
| Adept Mroku / Mag | 100% (0,0; 3,3) | 100% (0,0; 3,1) | 100% (0,0; 3,9) | 100% (0,0; 11,9) |

## Czy etykieta trudności mówi prawdę
Mieszane grupy Żołnierzy przeciw tej samej drużynie.
| Poziom | Żołnierzy | Stosunek | Etykieta generatora | Wygrane | Pokonani bohaterowie | Zostaje Żywotności | Rundy |
|---|---|---|---|---|---|---|---|
| 1 | 2 | 0,4 | Łatwe (Trening) | 100% | 0,0 | 99% | 2,3 |
| 1 | 3 | 0,69 | Łatwe (Trening) | 100% | 0,0 | 94% | 2,7 |
| 1 | 4 | 0,89 | Zbalansowane (Standard) | 100% | 0,0 | 95% | 2,7 |
| 1 | 5 | 1,11 | Zbalansowane (Standard) | 100% | 0,0 | 87% | 3,5 |
| 1 | 6 | 1,29 | Trudne (Wymaga taktyki) | 100% | 0,1 | 82% | 4,3 |
| 1 | 8 | 1,77 | Trudne (Wymaga taktyki) | 92% | 0,5 | 69% | 4,7 |
| 1 | 10 | 2,17 | Trudne (Wymaga taktyki) | 75% | 1,6 | 37% | 6,5 |
| 1 | 12 | 2,66 | Śmiertelne (Wysokie ryzyko LW) | 38% | 3,0 | 13% | 6,5 |
| 1 | 14 | 3,06 | Śmiertelne (Wysokie ryzyko LW) | 8% | 3,8 | 0% | 5,8 |
| 5 | 2 | 0,41 | Łatwe (Trening) | 100% | 0,0 | 98% | 2,1 |
| 5 | 3 | 0,69 | Łatwe (Trening) | 100% | 0,0 | 95% | 2,8 |
| 5 | 4 | 0,9 | Zbalansowane (Standard) | 100% | 0,0 | 93% | 3,3 |
| 5 | 5 | 1,13 | Zbalansowane (Standard) | 100% | 0,0 | 87% | 4,0 |
| 5 | 6 | 1,31 | Trudne (Wymaga taktyki) | 100% | 0,0 | 83% | 5,0 |
| 5 | 8 | 1,79 | Trudne (Wymaga taktyki) | 100% | 0,0 | 65% | 6,4 |
| 5 | 10 | 2,21 | Trudne (Wymaga taktyki) | 92% | 0,6 | 41% | 9,2 |
| 5 | 12 | 2,69 | Śmiertelne (Wysokie ryzyko LW) | 63% | 2,3 | 19% | 12,5 |
| 5 | 14 | 3,1 | Śmiertelne (Wysokie ryzyko LW) | 13% | 3,8 | 2% | 9,3 |
| 11 | 2 | 0,43 | Łatwe (Trening) | 100% | 0,0 | 99% | 2,2 |
| 11 | 3 | 0,7 | Zbalansowane (Standard) | 100% | 0,0 | 96% | 3,3 |
| 11 | 4 | 0,91 | Zbalansowane (Standard) | 100% | 0,0 | 93% | 4,2 |
| 11 | 5 | 1,15 | Zbalansowane (Standard) | 100% | 0,0 | 88% | 5,0 |
| 11 | 6 | 1,34 | Trudne (Wymaga taktyki) | 100% | 0,0 | 84% | 6,2 |
| 11 | 8 | 1,83 | Trudne (Wymaga taktyki) | 100% | 0,0 | 73% | 7,6 |
| 11 | 10 | 2,26 | Trudne (Wymaga taktyki) | 100% | 0,1 | 58% | 9,8 |
| 11 | 12 | 2,74 | Śmiertelne (Wysokie ryzyko LW) | 100% | 0,2 | 40% | 11,8 |
| 11 | 14 | 3,17 | Śmiertelne (Wysokie ryzyko LW) | 58% | 2,3 | 10% | 16,5 |
