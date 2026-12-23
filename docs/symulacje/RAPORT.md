# Raport z symulacji: klasy, talenty, przeciwnicy

Drugi przebieg, na zasadach wersji 0.14.0-beta. Boty rozegrały ponad 22 tysiące walk na prawdziwym kodzie systemu, bez Foundry. Żadna walka nie skończyła się błędem. Pełne liczby są w [TABELE.md](TABELE.md), sposób uruchomienia w [opisie narzędzi](../../narzedzia/README.md), a otwarte pytania w [NIEPEWNOSCI.md](../../NIEPEWNOSCI.md) pod numerami P32–P41.

## Najważniejsze

1. **Wojownik już nie słabnie.** Z dwoma Żołnierzami wygrywa 94–100% walk na każdym poziomie. Na 11. było to 51%.
2. **Broń +1k10 nie jest potrzebna**, bo wystarczyło ograniczyć wzrost ZR przeciwników.
3. **Etykiety trudności zgadzają się z wynikami od 5. poziomu.** Na 1. poziomie drużyna przegrywa większość walk już przy stosunku 2,2, choć etykieta mówi „Trudne”.
4. **Rozmach Olbrzyma działa mocno, Uderzenie Tarczą i Grad Strzał prawie nie.**
5. **Magowie zależą od rangi swojego talentu.** Opłacają się rangi 2–3, a czwarta kosztuje za dużo.
6. **Boss na 11. poziomie jest za długi i za trudny przy 100 EXP na poziom.** Walka trwa ponad 20 rund.

## Co dała zmiana wzrostu ZR

Te same boty, te same rzuty i 100 EXP na poziom. Różni się tylko wzrost ZR przeciwników. Wojownik przeciw dwóm Żołnierzom, 100 walk na pole:

| Poziom | ZR +5 co poziom | ZR +2 co poziom | Rundy przedtem → teraz |
|---|---|---|---|
| 1 | 94% | 95% | 4,7 → 4,3 |
| 5 | 86% | 94% | 10,6 → 7,0 |
| 8 | 63% | 100% | 16,3 → 9,3 |
| 11 | 51% | 100% | 20,0 → 10,2 |

Pozostałe klasy prawie tego nie odczuły: strzał i czar trudniej albo wcale nie da się sparować, a Bestia wygrywała i tak. Skraca się za to walka Bestii z bronią, na 11. poziomie z 10,8 do 6,2 rundy.

Brutal na 11. poziomie paruje teraz przy progu 60 zamiast 90, a Skrytobójca 70 zamiast 95.

## Klasy

Wygrane jednego bohatera z dwoma Żołnierzami, 100 walk na pole. Druga część to liczba Żołnierzy, przy której wygrywa połowę walk:

| Klasa | Poz. 1 | Poz. 5 | Poz. 11 | Ilu Żołnierzy naraz (poz. 1 / 5 / 11) |
|---|---|---|---|---|
| Bestia (pazury) | 100% | 100% | 100% | 4,9 / ponad 6 / ponad 6 |
| Bestia (broń) | 100% | 100% | 100% | 5,9 / 5,4 / 5,3 |
| Łowca (łuk) | 92% | 98% | 98% | 2,8 / 3,8 / 3,9 |
| Wojownik | 95% | 94% | 100% | 3,1 / 3,0 / 3,3 |
| Półmag | 36% | 49% | 75% | 1,8 / 2,0 / 2,5 |
| Kapłan | 22% | 42% | 88% | 1,6 / 1,8 / 2,6 |

Bestia, Półmag i Kapłan zostali bez zmian zgodnie z decyzjami P23 i P24, więc dalej odstają.

### Ile zmienia tempo EXP

Ten sam test przy 200 EXP na poziom:

| Klasa | Poz. 5: 100 → 200 EXP | Poz. 11: 100 → 200 EXP |
|---|---|---|
| Wojownik | 94% → 97% | 100% → 99% |
| Łowca | 98% → 97% | 98% → 100% |
| Półmag | 49% → 62% | 75% → 93% |
| Kapłan | 42% → 73% | 88% → 98% |

Wolniejszy rozwój uderza prawie wyłącznie w magów, bo muszą kupować rangi, żeby w ogóle rzucać mocniejsze czary.

### Która ranga talentu magów się opłaca

Mniejsza próba, 60 walk na pole. Bohater ma 100 EXP na poziom i resztę punktów wydaje na inne talenty:

| Klasa i poziom | Bez talentu | Ranga 2 | Ranga 3 | Ranga 4 |
|---|---|---|---|---|
| Półmag 8 | 47% | 75% | 63% | za droga |
| Półmag 11 | 35% | 82% | 68% | 62% |
| Kapłan 8 | 57% | 50% | 88% | za droga |
| Kapłan 11 | 53% | 57% | 92% | 73% |

## Ścieżki Życia na 3. poziomie

- **Wojownik i Łowca:** wszystkie Ścieżki poza Vampirsem mają 88–100%.
- **Vampirs:** 1–40% w dzień, 96–100% w nocy (P25 bez zmian).
- **Therianin:** 60% w formie ludzkiej, 100% w formie bestii.
- **Półmag:** od 11% (Pionier) do 51% (Dimidiagus). Decyduje startowe UM.
- **Kapłan:** od 5% (Znawca Run, którego run symulacja nie używa) do 34% (Guślarz).

## Talenty

Każdy talent porównałem na 8. poziomie z tym samym bohaterem bez talentu, przy tych samych rzutach. „Przewaga” mówi, o ile punktów procentowych więcej Żywotności zostaje bohaterowi niż wrogom.

### Nowo zaprogramowane

| Talent | EXP | Przewaga | Wygrane |
|---|---|---|---|
| Umiejętności Magiczne 4 | 1000 | +46 | 18% → 64% |
| Modlitwa 4 | 1000 | +38 | 5% → 24% |
| Rozmach Olbrzyma 4 | 1000 | +35 | 39% → 71% |
| Rozmach Olbrzyma 1 | 100 | +8 | 39% → 46% |
| Uderzenie Tarczą 3 | 900 | +6 (w granicach błędu) | 89% → 95% |
| Grad Strzał 4 | 1000 | +4 (w granicach błędu) | 76% → 78% |

Grad Strzał obejmuje więcej celów, ale Utrudnienie prawie tyle samo zabiera (P39).

### Najmocniejsze i najsłabsze

**Największy zysk:** Szkolenie Mnicha 2 (+58), Szybkie Przeładowanie 4 (+51), Umiejętności Magiczne 4 (+46), Duchowa Pięść 4 (+41), Sokole Oko (+40).

**Najlepszy zysk na 100 EXP:** Szkolenie Mnicha 1 (+42), Święty Płomień (+30), Doświadczenie Strzelca 1 (+20), Szybkie Przeładowanie 1 (+18), Potencjał Duchowy 1 (+18).

**Drogie, a prawie niewidoczne** (każdy 1000 EXP): Szkolenie Oręża 4 (+8), Mistrz Parowania 4 (+7), Mistrzostwo Aury 4 (+4, w granicach błędu), Mistrz Tarczy 4 (+1).

### Broń dwuręczna

Wojownik na 8. poziomie bez innych talentów: topór dwuręczny 39%, miecz półtoraręczny 83%, miecz z tarczą 89%. Nawet Rozmach Olbrzyma 4 za 1000 EXP podnosi topór tylko do 71% (P40).

### Talenty, które rozstrzyga MG

16 talentów bojowych nadal nie ma reguły w kodzie: Oburęczny, Strateg, Łamacz Zbroi, Magiczne Powidoki, Energia Krwi, Żelazne Natarcie, Mistrz Broni, Wojak, Szybki Refleks, Szybka Wymiana, Mistrz Bloku, Błyskawiczne Otwarcie, Zwierzęcy Szał, Magiczne Manewry, Krok Widma, Niosący Sprawiedliwość.

Gracz widzi teraz przy nich „Rozstrzyga MG” w drzewku, w oknie zakupu i w kreatorze. Test pilnuje, żeby oznaczenie zgadzało się z kodem. Lista talentów, których ta symulacja nie uruchamia, jest w [TABELE.md](TABELE.md).

## Przeciwnicy

Drużyna: Wojownik, Łowca, Półmag, Kapłan.

- **Płotki, Żołnierze i Elita** w liczbie zbalansowanej przegrywają w 97–100% walk na każdym poziomie.
- **Boss do 5. poziomu** przegrywa w 100% walk, tylko Czołg wygrywa czasem (drużyna 91% na 3. i 81% na 5. poziomie).
- **Boss na 11. poziomie** jest skokowo trudniejszy: drużyna wygrywa z Brutalem 34%, z Czołgiem 28%, ze Skrytobójcą 22%. Wiele tych walk nie kończy się w 25 rund i nie liczy się jako wygrane (P41).
- **Skąd ten skok:** głównie z wolniejszego rozwoju. W próbie 24 walk przy 200 EXP na poziom drużyna pokonuje Brutala w 79%, a Skrytobójcę w 38%. Stary wzrost ZR nic by tu nie pomógł (33% i 17%).
- **Adept Mroku / Mag** dalej jest najsłabszy, także jako Boss. Generator nie daje mu ani jednego czaru.

### Czy etykieta trudności mówi prawdę

Mieszane grupy Żołnierzy, 24 walki na pole:

| Etykieta | Żołnierzy | Stosunek | Wygrane drużyny (poz. 1 / 5 / 11) | Zostaje Żywotności (poz. 1 / 5 / 11) |
|---|---|---|---|---|
| Zbalansowane | 5 | 1,1 | 100% / 100% / 100% | 86% / 85% / 84% |
| Trudne | 8 | 1,8 | 88% / 100% / 100% | 57% / 61% / 65% |
| Trudne | 10 | 2,2 | 42% / 88% / 96% | 26% / 38% / 42% |
| Śmiertelne | 12 | 2,7 | 25% / 42% / 83% | 9% / 13% / 21% |
| Śmiertelne | 14 | 3,1 | 8% / 8% / 13% | 1% / 1% / 2% |

**Dla drużyny na 1. poziomie nie przekraczaj stosunku 1,8.** Jeden próg nie pasuje do wszystkich poziomów, bo początkujący mają mniej Żywotności.

Boss z mnożnikiem 7 ma stosunek 1,2–2,0. Do 5. poziomu zostawia drużynie 56–90% Żywotności, podobnie jak grupa o zbliżonym stosunku, więc mnożnik pasuje. Od 8. poziomu Boss Brutal i Czołg są trudniejsi, niż mówi etykieta.

## Na ile temu wierzyć

- **Błąd pomiaru:** około 10 punktów przy 100 walkach, 17 przy 32 i 20 przy 24. Różnice kilku punktów pomijaj.
- **Nie porównuj co do punktu z poprzednim raportem.** Zmieniły się też boty: inaczej wyceniają leczenie i Bariery i używają Zamaszystego. Wpływ ZR i EXP policzyłem dlatego osobno, na tych samych botach.
- **100 EXP na poziom** zakłada, że jedna sesja to jeden poziom (P32).
- **Boty grają rozsądnie, nie genialnie.** Drużyna skupia ogień, a wrogowie wybierają cele losowo, więc prawdziwy MG może być groźniejszy.
- **Nie ma mapy.** Łowca nie musi uciekać, a mag nie boi się podejścia wroga. Ich wyniki są raczej zawyżone.
- **Nie ma Punktów Losu, Sekwencji ani tagów przeciwników.** Tagi generatora to opisy dla MG, więc Elita i Boss są w grze silniejsi niż tutaj.
- **Foundry nie brało udziału.** Zasady są prawdziwe, ale dokumenty i czat udaje atrapa.
