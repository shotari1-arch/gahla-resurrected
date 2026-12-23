# Tabele z symulacji
Plik składa `narzedzia/raport.mjs`. Policzono 22 656 walk na kodzie systemu. Wnioski są w [RAPORT.md](RAPORT.md), a zasady działania botów w [opisie narzędzi](../../narzedzia/README.md).
Przy 100 walkach wynik procentowy może się różnić od prawdziwego o około 10 punktów, przy 32 walkach o około 17.

## Szanse na kolejnych poziomach
Wojownik z Mieczem Półtoraręcznym przeciw Żołnierzom z generatora. Progi k100 bez manewrów i Uniku.
| Poziom | Trafia Wojownik | Trafia Żołnierz | Paruje Wojownik | Paruje Brutal | Paruje Skrytobójca | ZR Wojownika | ZR Brutala | Broń Wojownika | Broń Brutala | HP Brutala |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 55 | 59 | 48 | 40 | 50 | 48 | 30 | 6k10 | 4k10 | 30 |
| 3 | 55 | 55 | 48 | 44 | 54 | 48 | 34 | 6k10 | 5k10 | 50 |
| 5 | 55 | 56 | 48 | 48 | 58 | 48 | 38 | 6k10 | 6k10 | 70 |
| 8 | 55 | 57 | 48 | 54 | 64 | 48 | 44 | 6k10 | 7k10 | 100 |
| 11 | 55 | 59 | 48 | 60 | 70 | 48 | 50 | 6k10 | 7k10 | 130 |

## Klasy: jeden bohater przeciw dwóm Żołnierzom
### Wygrane
| Klasa | Poz. 1 | Poz. 3 | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|---|---|
| Wojownik | 95% | 97% | 94% | 100% | 100% |
| Łowca (łuk) | 92% | 93% | 98% | 99% | 98% |
| Bestia | 100% | 100% | 100% | 100% | 100% |
| Bestia (pazury) | 100% | 100% | 100% | 100% | 100% |
| Półmag | 36% | 51% | 49% | 80% | 75% |
| Kapłan | 22% | 31% | 42% | 88% | 88% |

### Średnia długość walki w rundach
| Klasa | Poz. 1 | Poz. 3 | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|---|---|
| Wojownik | 4,3 | 5,3 | 7,0 | 9,3 | 10,2 |
| Łowca (łuk) | 3,9 | 4,3 | 6,2 | 8,5 | 8,9 |
| Bestia | 3,4 | 3,9 | 5,4 | 5,7 | 6,2 |
| Bestia (pazury) | 4,2 | 5,0 | 4,7 | 4,9 | 5,2 |
| Półmag | 4,8 | 4,7 | 6,7 | 7,5 | 9,6 |
| Kapłan | 4,7 | 5,3 | 7,5 | 7,8 | 8,7 |

### Ile Żywotności zostaje bohaterowi
| Klasa | Poz. 1 | Poz. 3 | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|---|---|
| Wojownik | 64% | 63% | 62% | 65% | 63% |
| Łowca (łuk) | 63% | 60% | 75% | 64% | 69% |
| Bestia | 87% | 85% | 87% | 91% | 87% |
| Bestia (pazury) | 83% | 84% | 91% | 92% | 91% |
| Półmag | 27% | 33% | 19% | 38% | 31% |
| Kapłan | 17% | 24% | 20% | 40% | 37% |

### Gdy przeciwnicy nie używają Reakcji
| Klasa | Poz. 5 | Poz. 5 bez Reakcji | Poz. 11 | Poz. 11 bez Reakcji | Rundy na poz. 11 | Rundy bez Reakcji |
|---|---|---|---|---|---|---|
| Wojownik | 94% | 97% | 100% | 100% | 10,2 | 7,0 |
| Łowca (łuk) | 98% | 98% | 98% | 100% | 8,9 | 7,8 |
| Bestia | 100% | 100% | 100% | 100% | 6,2 | 5,9 |
| Bestia (pazury) | 100% | 100% | 100% | 100% | 5,2 | 4,6 |
| Półmag | 49% | 49% | 75% | 75% | 9,6 | 9,6 |
| Kapłan | 42% | 42% | 88% | 88% | 8,7 | 8,7 |

## Ilu Żołnierzy naraz pokonuje jeden bohater
Liczba, przy której wygrywa połowę walk. Generator uznaje jednego Żołnierza na bohatera za starcie zbalansowane.
| Klasa | Poz. 1 | Poz. 5 | Poz. 11 |
|---|---|---|---|
| Wojownik | 3,1 | 3,0 | 3,3 |
| Łowca (łuk) | 2,8 | 3,8 | 3,9 |
| Bestia | 5,9 | 5,4 | 5,3 |
| Bestia (pazury) | 4,9 | ponad 6 | ponad 6 |
| Półmag | 1,8 | 2,0 | 2,5 |
| Kapłan | 1,6 | 1,8 | 2,6 |

## Ścieżki Życia na 3. poziomie
Te same zakupy, przeciw dwóm Żołnierzom. Zysk ze Ścieżki to tylko cechy i zdolności startowe, które działają w kodzie.

### Wojownik
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Wandal | Olag | 100% | 71% | 5,4 |
| Wyklęty (noc) | Vampir | 99% | 84% | 4,8 |
| Bojownik | Człowiek | 98% | 63% | 5,4 |
| Błędny Rycerz | Człowiek | 98% | 62% | 5,6 |
| Święty Rycerz | Człowiek | 98% | 62% | 5,4 |
| Krwawy Rzemieślnik | Tauros | 96% | 69% | 5,9 |
| Święty Topór | Tauros | 96% | 69% | 5,9 |
| Sprawiedliwy Sędzia | Tauros | 96% | 69% | 5,9 |
| Czarny Rycerz | Człowiek | 96% | 61% | 5,3 |
| Wartownik | Krasnolud | 95% | 61% | 6,3 |
| Burzyciel Spokoju | Krasnolud | 95% | 61% | 6,3 |
| Wyklęty (dzień) | Vampir | 40% | 17% | 4,0 |

### Łowca (łuk)
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Nemrod (noc) | Vampir | 100% | 88% | 3,1 |
| Śpiewak | Krasnolud | 96% | 66% | 4,3 |
| Bard | Człowiek | 95% | 66% | 4,2 |
| Wędrowny Cwaniak | Niziołek | 95% | 63% | 3,6 |
| Ramię Odnowy | Sharii | 94% | 61% | 4,4 |
| Tropiciel | Człowiek | 91% | 59% | 4,4 |
| Oprawca | Człowiek | 91% | 58% | 4,4 |
| Ostrze Lasu | Erusanin | 90% | 59% | 3,8 |
| Dłoń Mroku | Kastianin | 90% | 57% | 3,6 |
| Ręka Boga | Człowiek | 88% | 50% | 5,1 |
| Nemrod (dzień) | Vampir | 31% | 16% | 3,2 |

### Półmag
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Zaklinacz (noc) | Vampir | 100% | 73% | 4,1 |
| Dimidiagus | Człowiek | 51% | 33% | 4,7 |
| Szaman | Olag | 45% | 29% | 5,6 |
| Biały Magik | Człowiek | 44% | 29% | 5,0 |
| Czarnoksiężnik | Człowiek | 44% | 29% | 5,0 |
| Dezerter Grozy | Kastianin | 41% | 29% | 4,9 |
| Pierwotny Głos | Erusanin | 40% | 21% | 4,7 |
| Lśniący Odnowiciel | Sharii | 38% | 21% | 5,2 |
| Dziki Czarownik | Tauros | 33% | 14% | 7,5 |
| Kuglarz Losu | Niziołek | 24% | 16% | 4,7 |
| Mistyk Płomieni | Krasnolud | 24% | 10% | 5,3 |
| Magnetyk | Krasnolud | 21% | 10% | 5,1 |
| Eratyk | Krasnolud | 20% | 8% | 5,1 |
| Pionier | Krasnolud | 11% | 5% | 5,3 |
| Zaklinacz (dzień) | Vampir | 1% | 1% | 2,8 |

### Kapłan
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Okultysta (noc) | Vampir | 96% | 62% | 5,5 |
| Guślarz | Tauros | 34% | 15% | 7,6 |
| Namiestnik Światła | Człowiek | 29% | 22% | 5,1 |
| Kultysta | Człowiek | 29% | 22% | 5,1 |
| Ojczulek / Księżyna | Człowiek | 8% | 6% | 5,2 |
| Znawca Run | Krasnolud | 5% | 3% | 5,3 |
| Okultysta (dzień) | Vampir | 1% | 1% | 2,8 |

### Bestia
| Ścieżka | Rasa | Wygrane | Zostaje Żywotności | Rundy |
|---|---|---|---|---|
| Mieszaniec (forma bestii) | Therianin | 100% | 86% | 4,0 |
| Mieszaniec (forma ludzka) | Therianin | 60% | 27% | 3,6 |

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
Widzenie w Ciemności, Czytanie/Pisanie, Pierwsza Pomoc, Medycyna Zaawansowana, Jeździectwo, Wiedza Wybrana, Dyplomata, Heraldyka / Etykieta, Większa Ogłada, Odporność na Klimat, Mocne Płuca, Pływak, Wspinacz, Naturalna Ochrona Trucizny, Niezmordowany, Zwinność Akrobaty, Otwieranie Zamków, Rozbrajanie Pułapek, Kartograf, Sztuka Rysunku, Poliglota, Sztuka Kulinarna, Zielarstwo, Opanowanie Instrumentu, Uzdolnienie Artystyczne, Znawca Bestii, Znawca Rynku, Nasycenie Źródła Mocy, Mistrz Ukrywania, Cichy Ruch, Runotwórstwo, Mistrz Run.

### Niedostępne dla badanego bohatera
| Talent | Powód odmowy |
|---|---|
| Wybraniec Boży | Cecha Specjalna Ścieżki jest przyznawana na poziomie postaci, nie kupowana za EXP. |
| Święty Wojownik | Cecha Specjalna Ścieżki jest przyznawana na poziomie postaci, nie kupowana za EXP. |
| Błogosławiony | Wymagany poziom postaci 11; Cecha Specjalna Ścieżki jest przyznawana na poziomie postaci, nie kupowana za EXP. |

## Przeciwnicy: drużyna czterech bohaterów przeciw starciu o tym samym budżecie
Drużyna: Wojownik, Łowca, Półmag, Kapłan. W komórce: wygrane, a w nawiasie średnia liczba pokonanych bohaterów i rundy. Grupy mają stosunek 0,7–1,2, czyli etykietę „Zbalansowane” (Czołg na niskich poziomach „Łatwe”). Boss liczy się ×7, więc ma 1,2–2,0 i zwykle etykietę „Trudne”.

### Poziom 1
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,2; 3,2) | 97% (0,1; 3,0) | 100% (0,0; 2,1) | 100% (0,2; 2,3) |
| Czołg / Obrońca | 100% (0,0; 4,7) | 100% (0,0; 4,6) | 100% (0,0; 3,4) | 100% (0,1; 3,3) |
| Skrytobójca / Łowca | 97% (0,7; 3,9) | 100% (0,0; 2,5) | 100% (0,0; 2,0) | 100% (0,1; 1,7) |
| Adept Mroku / Mag | 100% (0,0; 2,6) | 100% (0,0; 1,8) | 100% (0,0; 1,4) | 100% (0,0; 1,3) |

### Poziom 3
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 2,6) | 100% (0,0; 2,9) | 100% (0,0; 2,2) | 100% (0,0; 2,3) |
| Czołg / Obrońca | 100% (0,0; 4,0) | 100% (0,0; 4,1) | 100% (0,0; 3,2) | 91% (0,6; 5,7) |
| Skrytobójca / Łowca | 100% (0,0; 2,6) | 100% (0,0; 2,6) | 100% (0,0; 2,2) | 100% (0,1; 2,3) |
| Adept Mroku / Mag | 100% (0,0; 2,1) | 100% (0,0; 2,2) | 100% (0,0; 2,1) | 100% (0,0; 1,8) |

### Poziom 5
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 3,4) | 100% (0,0; 3,2) | 100% (0,0; 2,5) | 100% (0,0; 3,3) |
| Czołg / Obrońca | 100% (0,0; 4,2) | 100% (0,0; 4,0) | 100% (0,0; 3,7) | 81% (0,7; 11,9) |
| Skrytobójca / Łowca | 100% (0,0; 2,9) | 100% (0,0; 3,3) | 100% (0,0; 2,6) | 100% (0,1; 3,3) |
| Adept Mroku / Mag | 100% (0,0; 2,6) | 100% (0,0; 2,4) | 100% (0,0; 2,2) | 100% (0,0; 2,4) |

### Poziom 8
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 3,6) | 100% (0,0; 3,7) | 100% (0,0; 3,8) | 59% (2,0; 12,9) |
| Czołg / Obrońca | 100% (0,0; 4,4) | 100% (0,0; 5,1) | 100% (0,0; 5,7) | 50% (0,5; 21,8) |
| Skrytobójca / Łowca | 100% (0,0; 3,6) | 100% (0,0; 4,0) | 100% (0,0; 4,1) | 100% (0,3; 6,4) |
| Adept Mroku / Mag | 100% (0,0; 3,1) | 100% (0,0; 3,0) | 100% (0,0; 2,7) | 100% (0,0; 4,0) |

### Poziom 11
| Archetyp | Płotka ×8 | Żołnierz ×4 | Elita ×2 | Boss ×1 |
|---|---|---|---|---|
| Bestia / Brutal | 100% (0,0; 3,9) | 100% (0,0; 4,3) | 100% (0,0; 4,9) | 34% (1,8; 22,9) |
| Czołg / Obrońca | 100% (0,0; 4,8) | 100% (0,0; 5,0) | 100% (0,0; 6,5) | 28% (0,1; 25,0) |
| Skrytobójca / Łowca | 100% (0,0; 3,8) | 100% (0,0; 4,7) | 100% (0,0; 5,1) | 22% (2,1; 23,8) |
| Adept Mroku / Mag | 100% (0,0; 3,2) | 100% (0,0; 3,4) | 100% (0,0; 4,0) | 100% (0,0; 16,7) |

## Czy etykieta trudności mówi prawdę
Mieszane grupy Żołnierzy przeciw tej samej drużynie.
| Poziom | Żołnierzy | Stosunek | Etykieta generatora | Wygrane | Pokonani bohaterowie | Zostaje Żywotności | Rundy |
|---|---|---|---|---|---|---|---|
| 1 | 2 | 0,4 | Łatwe (Trening) | 100% | 0,0 | 98% | 2,3 |
| 1 | 3 | 0,69 | Łatwe (Trening) | 100% | 0,0 | 93% | 2,9 |
| 1 | 4 | 0,89 | Zbalansowane (Standard) | 100% | 0,0 | 93% | 3,0 |
| 1 | 5 | 1,11 | Zbalansowane (Standard) | 100% | 0,0 | 86% | 4,0 |
| 1 | 6 | 1,29 | Trudne (Wymaga taktyki) | 100% | 0,2 | 78% | 4,8 |
| 1 | 8 | 1,77 | Trudne (Wymaga taktyki) | 88% | 0,8 | 57% | 5,8 |
| 1 | 10 | 2,17 | Trudne (Wymaga taktyki) | 42% | 2,5 | 26% | 6,1 |
| 1 | 12 | 2,66 | Śmiertelne (Wysokie ryzyko LW) | 25% | 3,3 | 9% | 6,3 |
| 1 | 14 | 3,06 | Śmiertelne (Wysokie ryzyko LW) | 8% | 3,9 | 1% | 5,1 |
| 5 | 2 | 0,41 | Łatwe (Trening) | 100% | 0,0 | 99% | 2,3 |
| 5 | 3 | 0,69 | Łatwe (Trening) | 100% | 0,0 | 92% | 2,8 |
| 5 | 4 | 0,9 | Zbalansowane (Standard) | 100% | 0,0 | 92% | 3,2 |
| 5 | 5 | 1,13 | Zbalansowane (Standard) | 100% | 0,0 | 85% | 3,9 |
| 5 | 6 | 1,31 | Trudne (Wymaga taktyki) | 100% | 0,0 | 81% | 5,4 |
| 5 | 8 | 1,79 | Trudne (Wymaga taktyki) | 100% | 0,1 | 61% | 6,7 |
| 5 | 10 | 2,21 | Trudne (Wymaga taktyki) | 88% | 0,9 | 38% | 9,1 |
| 5 | 12 | 2,69 | Śmiertelne (Wysokie ryzyko LW) | 42% | 2,7 | 13% | 9,4 |
| 5 | 14 | 3,1 | Śmiertelne (Wysokie ryzyko LW) | 8% | 3,8 | 1% | 8,3 |
| 11 | 2 | 0,43 | Łatwe (Trening) | 100% | 0,0 | 98% | 2,7 |
| 11 | 3 | 0,7 | Zbalansowane (Standard) | 100% | 0,0 | 95% | 3,5 |
| 11 | 4 | 0,91 | Zbalansowane (Standard) | 100% | 0,0 | 91% | 4,3 |
| 11 | 5 | 1,15 | Zbalansowane (Standard) | 100% | 0,0 | 84% | 5,5 |
| 11 | 6 | 1,34 | Trudne (Wymaga taktyki) | 100% | 0,0 | 80% | 6,7 |
| 11 | 8 | 1,83 | Trudne (Wymaga taktyki) | 100% | 0,0 | 65% | 8,8 |
| 11 | 10 | 2,26 | Trudne (Wymaga taktyki) | 96% | 0,3 | 42% | 10,9 |
| 11 | 12 | 2,74 | Śmiertelne (Wysokie ryzyko LW) | 83% | 1,3 | 21% | 14,6 |
| 11 | 14 | 3,17 | Śmiertelne (Wysokie ryzyko LW) | 13% | 3,7 | 2% | 11,7 |
