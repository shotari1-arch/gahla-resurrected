# Tabele z symulacji
Plik składa `narzedzia/raport.mjs`. Policzono 21 512 walk na kodzie systemu. Wnioski są w [RAPORT.md](RAPORT.md), a zasady działania botów w [opisie narzędzi](../../narzedzia/README.md).
Przy 100 walkach wynik procentowy może się różnić od prawdziwego o około 10 punktów, przy 32 walkach o około 17.

## Szanse na kolejnych poziomach
Wojownik z Mieczem Półtoraręcznym przeciw Żołnierzom z generatora. Progi k100 bez manewrów i Uniku.
| Poziom | Trafia Wojownik | Trafia Żołnierz | Paruje Wojownik | Paruje Brutal | Paruje Skrytobójca | ZR Wojownika | ZR Brutala | Broń Wojownika | Broń Brutala | HP Brutala |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 55 | 59 | 48 | 40 | 50 | 48 | 30 | 6k10 | 4k10 | 30 |
| 3 | 55 | 55 | 48 | 50 | 60 | 48 | 40 | 6k10 | 5k10 | 50 |
| 5 | 55 | 56 | 48 | 60 | 70 | 48 | 50 | 6k10 | 6k10 | 70 |
| 8 | 55 | 52 | 48 | 75 | 85 | 48 | 65 | 6k10 | 7k10 | 100 |
| 11 | 55 | 54 | 48 | 90 | 95 | 48 | 80 | 6k10 | 7k10 | 130 |

## Klasy: jeden bohater przeciw dwóm Żołnierzom
### Wygrane
| Klasa | Poz. 1 | Poz. 3 | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|---|---|
| Wojownik | 93% | 90% | 89% | 88% | 51% |
| Łowca (łuk) | 92% | 98% | 97% | 100% | 100% |
| Bestia | 100% | 100% | 100% | 100% | 98% |
| Bestia (pazury) | 100% | 100% | 100% | 100% | 100% |
| Półmag | 32% | 48% | 81% | 89% | 97% |
| Kapłan | 26% | 27% | 70% | 81% | 94% |

### Średnia długość walki w rundach
| Klasa | Poz. 1 | Poz. 3 | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|---|---|
| Wojownik | 5,2 | 6,7 | 10,3 | 14,0 | 20,7 |
| Łowca (łuk) | 3,9 | 4,4 | 6,8 | 6,8 | 6,5 |
| Bestia | 3,4 | 4,3 | 5,3 | 6,7 | 10,1 |
| Bestia (pazury) | 4,2 | 3,5 | 4,0 | 4,6 | 4,9 |
| Półmag | 5,0 | 5,4 | 6,3 | 9,0 | 9,5 |
| Kapłan | 6,3 | 7,6 | 11,2 | 14,1 | 14,3 |

### Ile Żywotności zostaje bohaterowi
| Klasa | Poz. 1 | Poz. 3 | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|---|---|
| Wojownik | 55% | 53% | 42% | 45% | 31% |
| Łowca (łuk) | 63% | 70% | 74% | 72% | 80% |
| Bestia | 85% | 81% | 88% | 88% | 80% |
| Bestia (pazury) | 83% | 88% | 93% | 93% | 93% |
| Półmag | 25% | 27% | 46% | 53% | 62% |
| Kapłan | 23% | 23% | 52% | 61% | 65% |

### Gdy przeciwnicy nie używają Reakcji
| Klasa | Poz. 5 | Poz. 5 bez Reakcji | Poz. 11 | Poz. 11 bez Reakcji | Rundy na poz. 11 | Rundy bez Reakcji |
|---|---|---|---|---|---|---|
| Wojownik | 89% | 99% | 51% | 100% | 20,7 | 6,6 |
| Łowca (łuk) | 97% | 100% | 100% | 100% | 6,5 | 5,7 |
| Bestia | 100% | 100% | 98% | 100% | 10,1 | 5,6 |
| Bestia (pazury) | 100% | 100% | 100% | 100% | 4,9 | 4,0 |
| Półmag | 81% | 81% | 97% | 97% | 9,5 | 9,5 |
| Kapłan | 70% | 70% | 94% | 94% | 14,3 | 14,3 |

## Ilu Żołnierzy naraz pokonuje jeden bohater
Liczba, przy której wygrywa połowę walk. Generator uznaje jednego Żołnierza na bohatera za starcie zbalansowane.
| Klasa | Poz. 1 | Poz. 5 | Poz. 11 |
|---|---|---|---|
| Wojownik | 2,8 | 2,7 | 2,1 |
| Łowca (łuk) | 2,8 | 3,1 | 4,7 |
| Bestia | 5,7 | 5,6 | 4,7 |
| Bestia (pazury) | 4,9 | ponad 6 | ponad 6 |
| Półmag | 1,7 | 2,4 | 2,8 |
| Kapłan | 1,7 | 2,4 | 2,5 |

## Ścieżki Życia na 3. poziomie
Te same zakupy, przeciw dwóm Żołnierzom. Zysk ze Ścieżki to tylko cechy i zdolności startowe, które działają w kodzie.

### Wojownik
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Wyklęty (noc) | Vampir | 99% | 81% | 5,8 |
| Krwawy Rzemieślnik | Tauros | 99% | 59% | 7,6 |
| Wandal | Olag | 96% | 62% | 7,0 |
| Błędny Rycerz | Człowiek | 94% | 53% | 7,1 |
| Święty Topór | Tauros | 93% | 57% | 7,9 |
| Sprawiedliwy Sędzia | Tauros | 93% | 57% | 7,9 |
| Bojownik | Człowiek | 91% | 54% | 6,8 |
| Czarny Rycerz | Człowiek | 90% | 51% | 6,8 |
| Święty Rycerz | Człowiek | 90% | 50% | 7,0 |
| Wartownik | Krasnolud | 90% | 50% | 7,3 |
| Burzyciel Spokoju | Krasnolud | 90% | 50% | 7,3 |
| Wyklęty (dzień) | Vampir | 26% | 12% | 4,0 |

### Łowca (łuk)
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Nemrod (noc) | Vampir | 100% | 92% | 3,0 |
| Bard | Człowiek | 99% | 73% | 4,3 |
| Śpiewak | Krasnolud | 99% | 72% | 4,3 |
| Oprawca | Człowiek | 99% | 69% | 4,5 |
| Wędrowny Cwaniak | Niziołek | 99% | 68% | 3,8 |
| Ręka Boga | Człowiek | 99% | 67% | 4,6 |
| Tropiciel | Człowiek | 98% | 69% | 4,5 |
| Ramię Odnowy | Sharii | 98% | 69% | 4,5 |
| Ostrze Lasu | Erusanin | 94% | 69% | 3,3 |
| Dłoń Mroku | Kastianin | 94% | 68% | 3,6 |
| Nemrod (dzień) | Vampir | 51% | 25% | 3,6 |

### Półmag
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Zaklinacz (noc) | Vampir | 99% | 71% | 4,7 |
| Dimidiagus | Człowiek | 46% | 27% | 5,3 |
| Dezerter Grozy | Kastianin | 39% | 28% | 5,5 |
| Pierwotny Głos | Erusanin | 33% | 24% | 5,3 |
| Szaman | Olag | 31% | 17% | 9,5 |
| Biały Magik | Człowiek | 31% | 16% | 6,4 |
| Czarnoksiężnik | Człowiek | 31% | 16% | 6,4 |
| Kuglarz Losu | Niziołek | 28% | 20% | 6,1 |
| Lśniący Odnowiciel | Sharii | 26% | 14% | 6,4 |
| Dziki Czarownik | Tauros | 24% | 13% | 9,2 |
| Mistyk Płomieni | Krasnolud | 21% | 13% | 7,0 |
| Eratyk | Krasnolud | 20% | 11% | 6,7 |
| Magnetyk | Krasnolud | 18% | 11% | 6,3 |
| Zaklinacz (dzień) | Vampir | 5% | 3% | 3,0 |
| Pionier | Krasnolud | 4% | 1% | 6,9 |

### Kapłan
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Okultysta (noc) | Vampir | 95% | 70% | 6,9 |
| Guślarz | Tauros | 65% | 38% | 10,0 |
| Namiestnik Światła | Człowiek | 28% | 23% | 7,7 |
| Kultysta | Człowiek | 28% | 23% | 7,7 |
| Ojczulek / Księżyna | Człowiek | 21% | 19% | 9,2 |
| Znawca Run | Krasnolud | 9% | 8% | 9,7 |
| Okultysta (dzień) | Vampir | 6% | 3% | 3,1 |

### Bestia
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Mieszaniec (forma bestii) | Therianin | 100% | 83% | 4,3 |
| Mieszaniec (forma ludzka) | Therianin | 55% | 25% | 3,7 |

## Talenty na 8. poziomie
Ten sam bohater bez innych talentów, z talentem i bez niego, w tych samych walkach z tymi samymi rzutami. „Przewaga” to zmiana różnicy między Żywotnością, która zostaje bohaterowi, a tą, która zostaje wrogom, w punktach procentowych. „Pewny” oznacza zmianę większą niż dwa błędy pomiaru.
| Talent | Ranga | Klasa | EXP łącznie | Przewaga | Błąd | Przewaga na 100 EXP | Wygrane bez → z | Pewny |
|---|---|---|---|---|---|---|---|---|
| Biegłość Magiczna | 4 | Półmag | 1000 | +71 | 6 | 7,1 | 19% → 78% | tak |
| Szkolenie Mnicha | 2 | Kapłan | 300 | +63 | 5 | 21,0 | 0% → 33% | tak |
| Szkolenie Mnicha | 1 | Kapłan | 100 | +41 | 4 | 40,8 | 0% → 6% | tak |
| Duchowa Pięść | 4 | Kapłan | 1000 | +40 | 5 | 4,0 | 6% → 53% | tak |
| Szybkie Przeładowanie | 4 | Łowca (łuk) | 1000 | +40 | 4 | 4,0 | 85% → 100% | tak |
| Potencjał Magiczny | 2 | Półmag | 200 | +31 | 6 | 15,7 | 19% → 41% | tak |
| Sokole Oko | 1 | Łowca (łuk) | 300 | +28 | 5 | 9,3 | 85% → 98% | tak |
| Żywotny | 4 | Wojownik | 500 | +26 | 2 | 5,3 | 28% → 54% | tak |
| Szybki | 4 | Wojownik | 500 | +26 | 5 | 5,1 | 28% → 48% | tak |
| Potencjał Magiczny | 1 | Półmag | 50 | +19 | 5 | 37,3 | 19% → 34% | tak |
| Święty Płomień | 1 | Kapłan | 100 | +19 | 8 | 18,5 | 10% → 25% | tak |
| Potencjał Duchowy | 2 | Kapłan | 200 | +18 | 6 | 9,0 | 10% → 16% | tak |
| Mocny Cios | 1 | Wojownik | 100 | +15 | 4 | 15,2 | 28% → 46% | tak |
| Celny Cios | 4 | Wojownik | 500 | +15 | 4 | 2,9 | 28% → 36% | tak |
| Wytrzymały | 4 | Wojownik | 500 | +13 | 2 | 2,6 | 28% → 43% | tak |
| Doświadczenie Strzelca | 2 | Łowca (łuk) | 400 | +11 | 5 | 2,8 | 85% → 86% | tak |
| Szkolenie Oręża | 4 | Wojownik | 1000 | +9 | 4 | 0,9 | 28% → 38% | tak |
| Doświadczenie Magiczne / Kapłańskie | 1 | Półmag | 100 | +9 | 7 | 8,7 | 19% → 24% | nie |
| Szybkie Przeładowanie | 1 | Łowca (łuk) | 100 | +9 | 5 | 8,6 | 85% → 85% | nie |
| Gibkość | 2 | Wojownik | 200 | +8 | 5 | 4,1 | 28% → 36% | nie |
| Szybki | 1 | Wojownik | 50 | +8 | 4 | 15,8 | 28% → 36% | nie |
| Pazury i Kły | 4 | Bestia | 1000 | +7 | 2 | 0,7 | 100% → 100% | tak |
| Doświadczony Wojak | 2 | Wojownik | 400 | +7 | 4 | 1,8 | 28% → 30% | nie |
| Celny Cios | 1 | Wojownik | 50 | +7 | 3 | 13,0 | 28% → 30% | tak |
| Mistrz Parowania | 4 | Wojownik | 1000 | +6 | 5 | 0,6 | 28% → 35% | nie |
| Żywotny | 1 | Wojownik | 50 | +6 | 1 | 12,5 | 28% → 35% | tak |
| Doświadczenie Strzelca | 1 | Łowca (łuk) | 100 | +5 | 5 | 5,5 | 85% → 86% | nie |
| Mocna Skóra | 1 | Wojownik | 50 | +5 | 1 | 10,9 | 28% → 36% | tak |
| Wielostrzał | 1 | Łowca (łuk) | 300 | +5 | 6 | 1,7 | 85% → 81% | nie |
| Potencjał Duchowy | 1 | Kapłan | 50 | +5 | 4 | 9,7 | 10% → 13% | nie |
| Szybka Regeneracja | 4 | Bestia | 1000 | +5 | 1 | 0,5 | 100% → 100% | tak |
| Wielostrzał | 2 | Łowca (łuk) | 700 | +4 | 5 | 0,6 | 85% → 76% | nie |
| Precyzyjny Strzał | 1 | Łowca (łuk) | 100 | +4 | 4 | 4,0 | 85% → 85% | nie |
| Mistrzostwo Aury | 4 | Półmag | 1000 | +4 | 3 | 0,4 | 19% → 21% | nie |
| Naturalna Obrona | 4 | Bestia | 1000 | +3 | 0 | 0,3 | 100% → 100% | tak |
| Gibkość | 1 | Wojownik | 50 | +3 | 4 | 5,1 | 28% → 31% | nie |
| Mistrzostwo Aury | 1 | Półmag | 100 | +2 | 3 | 2,3 | 19% → 21% | nie |
| Wytrzymały | 1 | Wojownik | 50 | +2 | 1 | 4,5 | 28% → 30% | tak |
| Odporny Fizycznie | 4 | Wojownik | 500 | +2 | 1 | 0,4 | 28% → 30% | tak |
| Mistrz Parowania | 1 | Wojownik | 100 | +2 | 3 | 1,9 | 28% → 33% | nie |
| Szkolenie Oręża | 1 | Wojownik | 100 | +1 | 4 | 1,4 | 28% → 26% | nie |
| Szybka Regeneracja | 1 | Bestia | 100 | +1 | 0 | 1,0 | 100% → 100% | tak |
| Kowal własnego Losu | 1 | Wojownik | 50 | +1 | 5 | 1,5 | 28% → 25% | nie |
| Doświadczony Wojak | 1 | Wojownik | 100 | +1 | 5 | 0,8 | 28% → 25% | nie |
| Naturalna Obrona | 1 | Bestia | 100 | +1 | 0 | 0,7 | 100% → 100% | tak |
| Uczony | 2 | Półmag | 200 | +1 | 2 | 0,3 | 19% → 20% | nie |
| Odporny Fizycznie | 1 | Wojownik | 50 | +0 | 0 | 1,0 | 28% → 29% | tak |
| Większa Muskulatura | 2 | Wojownik | 200 | +0 | 0 | 0,2 | 28% → 29% | tak |
| Garda Weterana | 4 | Wojownik | 1000 | +0 | 1 | 0,0 | 28% → 29% | nie |
| Akrobatyczny Unik | 1 | Łowca (łuk) | 100 | −1 | 2 | -1,2 | 85% → 83% | nie |
| Doświadczenie Magiczne / Kapłańskie | 2 | Półmag | 400 | −1 | 6 | -0,4 | 19% → 21% | nie |
| Pazury i Kły | 1 | Bestia | 100 | −2 | 2 | -2,4 | 100% → 100% | nie |
| Duchowa Pięść | 1 | Kapłan | 100 | −4 | 2 | -4,1 | 6% → 5% | tak |

### Talenty bojowe, których żaden plik z regułami nie zna
Gracz płaci EXP, a system nic nie liczy. Rozstrzyga MG.
Oburęczny, Strateg, Łamacz Zbroi, Magiczne Powidoki, Energia Krwi, Żelazne Natarcie, Mistrz Broni, Wojak, Szybki Refleks, Szybka Wymiana, Rozmach Olbrzyma, Mistrz Bloku, Uderzenie Tarczą, Grad Strzał, Błyskawiczne Otwarcie, Zwierzęcy Szał, Magiczne Manewry, Krok Widma, Niosący Sprawiedliwość.

### Mają regułę, ale badana walka jej nie uruchomiła
To nie jest dowód, że nie działają.
| Talent | Dlaczego |
|---|---|
| Szybkie Dobycie | boty nie zmieniają broni |
| Nienaturalnie Odporny | przerzut testu odporności, a Żołnierze rzadko nakładają stany |
| Odporny Psychicznie | brak ataków psychicznych |
| Odporny Magicznie | generator nie daje przeciwnikom zaklęć |
| Odporny Duchowo | generator nie daje przeciwnikom cudów |
| Umiejętności Magiczne | podnosi limit kosztu czaru, ale limit wynika już z Tieru postaci |
| Pamięć Maga | więcej przygotowanych czarów, a bot rzuca najlepszy |
| Modlitwa | podnosi limit kosztu cudu, ale limit wynika już z Tieru postaci |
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
| Mistrz Tarczy | zasłania kolejne lokacje, ale trzeba je wskazać na karcie |
| Przycelowanie | bot uznał, że zwykły strzał jest opłacalniejszy |
| Celny Strzał | pozwala celować dłużej, ale z Sokolim Okiem Próg 95 jest osiągalny już przy 4 segmentach |
| Taktyczny Wybór | wymaga ukrycia albo Powalonego celu |
| Przygotowany Atak | działa na Oszołomionych, a ataki bota nie oszałamiają |
| Ruch Cienia | tańszy Unik, a bot paruje lub nie ma lekkiej broni |
| Blokada Aury | wymaga gry bez zbroi |
| Chwyt Tytana | boty nie atakują dwiema broniami |
| Przeczucie Przyszłości | podmianę rzutu deklaruje gracz |
| Gniew Gidy | Kapłan bota rzuca cuda zamiast bić bronią |

### Nie zmieniły walki, bo działają poza nią
Widzenie w Ciemności, Czytanie/Pisanie, Pierwsza Pomoc, Medycyna Zaawansowana, Jeździectwo, Wiedza Wybrana, Dyplomata, Heraldyka / Etykieta, Wnikliwość, Większa Ogłada, Odporność na Klimat, Mocne Płuca, Pływak, Wspinacz, Naturalna Ochrona Trucizny, Niezmordowany, Zwinność Akrobaty, Otwieranie Zamków, Rozbrajanie Pułapek, Kartograf, Sztuka Rysunku, Poliglota, Sztuka Kulinarna, Zielarstwo, Opanowanie Instrumentu, Uzdolnienie Artystyczne, Znawca Bestii, Znawca Rynku, Nasycenie Źródła Mocy, Mistrz Ukrywania, Cichy Ruch, Runotwórstwo, Mistrz Run.

### Niedostępne dla badanego bohatera
| Talent | Powód odmowy |
|---|---|
| Wybraniec Boży | Cecha Specjalna Ścieżki jest przyznawana na poziomie postaci, nie kupowana za EXP. |
| Święty Wojownik | Cecha Specjalna Ścieżki jest przyznawana na poziomie postaci, nie kupowana za EXP. |
| Błogosławiony | Wymagany poziom postaci 11; Cecha Specjalna Ścieżki jest przyznawana na poziomie postaci, nie kupowana za EXP. |

## Przeciwnicy: drużyna czterech bohaterów przeciw starciu o tym samym budżecie
Drużyna: Wojownik, Łowca, Półmag, Kapłan. W komórce: wygrane, a w nawiasie średnia liczba pokonanych bohaterów i rundy. Generator nazywa te starcia zbalansowanymi (stosunek 0,7–1,2).

### Poziom 1
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,1; 3,3) | 100% (0,0; 3,2) | 100% (0,0; 2,0) | 91% (0,4; 2,8) |
| Czołg / Obrońca | 100% (0,0; 4,4) | 100% (0,0; 5,3) | 100% (0,0; 3,3) | 81% (1,1; 7,0) |
| Skrytobójca / Łowca | 97% (0,4; 4,4) | 100% (0,0; 2,9) | 100% (0,0; 2,2) | 94% (0,3; 1,9) |
| Adept Mroku / Mag | 100% (0,0; 2,8) | 100% (0,0; 1,8) | 100% (0,0; 1,4) | 100% (0,0; 1,5) |

### Poziom 3
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 2,6) | 100% (0,0; 3,4) | 100% (0,0; 2,4) | 69% (1,4; 6,6) |
| Czołg / Obrońca | 100% (0,0; 4,0) | 100% (0,0; 4,6) | 100% (0,0; 3,5) | 94% (0,7; 10,8) |
| Skrytobójca / Łowca | 100% (0,0; 2,5) | 100% (0,0; 4,1) | 100% (0,0; 2,3) | 41% (2,6; 7,2) |
| Adept Mroku / Mag | 100% (0,0; 2,1) | 100% (0,0; 2,3) | 100% (0,0; 1,8) | 97% (0,1; 3,7) |

### Poziom 5
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 3,2) | 100% (0,0; 4,3) | 100% (0,0; 4,3) | 69% (1,6; 11,3) |
| Czołg / Obrońca | 100% (0,0; 3,8) | 100% (0,0; 5,4) | 100% (0,0; 3,9) | 94% (0,3; 16,6) |
| Skrytobójca / Łowca | 100% (0,0; 3,7) | 100% (0,0; 4,3) | 100% (0,0; 4,1) | 31% (2,8; 11,4) |
| Adept Mroku / Mag | 100% (0,0; 3,2) | 100% (0,0; 2,6) | 100% (0,0; 2,4) | 100% (0,1; 6,8) |

### Poziom 8
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 3,5) | 100% (0,0; 4,8) | 100% (0,0; 4,9) | 59% (1,5; 19,3) |
| Czołg / Obrońca | 100% (0,0; 4,4) | 100% (0,0; 6,5) | 100% (0,0; 5,7) | 66% (0,1; 20,7) |
| Skrytobójca / Łowca | 100% (0,0; 3,6) | 100% (0,0; 4,9) | 100% (0,0; 5,0) | 28% (2,7; 21,0) |
| Adept Mroku / Mag | 100% (0,0; 3,1) | 100% (0,0; 3,3) | 100% (0,0; 3,3) | 100% (0,0; 10,2) |

### Poziom 11
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 4,2) | 100% (0,0; 5,7) | 100% (0,0; 4,8) | 88% (0,4; 18,8) |
| Czołg / Obrońca | 100% (0,0; 4,7) | 100% (0,0; 5,4) | 100% (0,0; 6,7) | 47% (0,0; 22,3) |
| Skrytobójca / Łowca | 100% (0,0; 4,0) | 100% (0,0; 5,3) | 100% (0,0; 4,7) | 75% (0,3; 19,7) |
| Adept Mroku / Mag | 100% (0,0; 3,3) | 100% (0,0; 3,6) | 100% (0,0; 3,3) | 97% (0,0; 11,6) |

## Czy etykieta trudności mówi prawdę
Mieszane grupy Żołnierzy przeciw tej samej drużynie.
| Poziom | Żołnierzy | Stosunek | Etykieta generatora | Wygrane | Pokonani bohaterowie | Zostaje Żywotności | Rundy |
|---|---|---|---|---|---|---|---|
| 1 | 2 | 0,4 | Łatwe (Trening) | 100% | 0,0 | 98% | 2,3 |
| 1 | 3 | 0,69 | Łatwe (Trening) | 100% | 0,0 | 97% | 2,5 |
| 1 | 4 | 0,89 | Zbalansowane (Standard) | 100% | 0,0 | 94% | 3,3 |
| 1 | 5 | 1,11 | Zbalansowane (Standard) | 100% | 0,0 | 89% | 4,3 |
| 1 | 6 | 1,29 | Trudne (Wymaga taktyki) | 96% | 0,3 | 80% | 5,1 |
| 1 | 8 | 1,77 | Śmiertelne (Wysokie ryzyko LW) | 83% | 1,0 | 53% | 6,8 |
| 5 | 2 | 0,41 | Łatwe (Trening) | 100% | 0,0 | 99% | 1,9 |
| 5 | 3 | 0,69 | Łatwe (Trening) | 100% | 0,0 | 96% | 2,8 |
| 5 | 4 | 0,9 | Zbalansowane (Standard) | 100% | 0,0 | 92% | 3,8 |
| 5 | 5 | 1,13 | Zbalansowane (Standard) | 100% | 0,0 | 87% | 5,6 |
| 5 | 6 | 1,31 | Trudne (Wymaga taktyki) | 100% | 0,0 | 82% | 7,0 |
| 5 | 8 | 1,79 | Śmiertelne (Wysokie ryzyko LW) | 100% | 0,1 | 67% | 9,5 |
| 11 | 2 | 0,43 | Łatwe (Trening) | 100% | 0,0 | 98% | 2,2 |
| 11 | 3 | 0,7 | Zbalansowane (Standard) | 100% | 0,0 | 96% | 3,5 |
| 11 | 4 | 0,91 | Zbalansowane (Standard) | 100% | 0,0 | 93% | 5,3 |
| 11 | 5 | 1,15 | Zbalansowane (Standard) | 100% | 0,0 | 88% | 7,6 |
| 11 | 6 | 1,34 | Trudne (Wymaga taktyki) | 100% | 0,0 | 84% | 11,5 |
| 11 | 8 | 1,83 | Śmiertelne (Wysokie ryzyko LW) | 100% | 0,0 | 71% | 15,6 |
