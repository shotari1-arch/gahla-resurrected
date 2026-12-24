# Raport z symulacji: klasy, talenty, przeciwnicy

Trzeci przebieg, na zasadach wersji 0.15.0-beta. Boty rozegrały 28 440 walk na prawdziwym kodzie systemu, bez Foundry. Żadna walka nie skończyła się błędem; jednego talentu, Rzemieślnika z wybranym fachem, badanie nie objęło. Pełne liczby są w [TABELE.md](TABELE.md), sposób uruchomienia w [opisie narzędzi](../../narzedzia/README.md), a otwarte pytania w [NIEPEWNOSCI.md](../../NIEPEWNOSCI.md) pod numerami P42–P52.

> **Poprawka do wersji 0.16.0-beta.** Tabele niżej opisują nadal 0.15.0-beta. Zmieniły się dwie rzeczy:
>
> - **Broń dwuręczna** miała zaniżone wyniki, bo boty nie używały aspektu „Użycie obu rąk” (pozostałych Manewrów używały). Z najlepszym Manewrem topór dwuręczny wygrywa na 8. poziomie 63% walk, a na 3. poziomie 90%. Szczegóły są w [NIEPEWNOSCI.md](../../NIEPEWNOSCI.md) przy P49.
> - **Boss ma Pulę Ran ×2,5 zamiast ×3.** Na 11. poziomie walka z Brutalem, Czołgiem i Skrytobójcą trwa średnio 16 rund zamiast 21, a bez końca zostaje 9 z 96 walk zamiast 26. Drużyna nie przegrała żadnej.

## Najważniejsze

1. **Tempo EXP decyduje o sile magów, a prawie nie zmienia reszty.** Im więcej sesji między poziomami, tym lepiej radzą sobie Półmag i Kapłan.
2. **Opłaca się i zbierać EXP, i wydawać od razu.** Żaden sposób nie jest zawsze lepszy, więc gracz nie wpada w pułapkę. Wyjątkiem jest Kapłan przy jednej sesji na poziom.
3. **Boss na 11. poziomie jest za długi, a nie za trudny.** Drużyna przegrała 1 z 96 walk z Brutalem, Czołgiem i Skrytobójcą, ale 26 nie skończyło się w 25 rund (P50).
4. **Etykiety trudności pasują do wyników**, tylko „Śmiertelne” na 11. poziomie jest łagodniejsze, niż brzmi.
5. **Boty wydają EXP tylko na talenty, nigdy na cechy.** Symulacja nie mówi więc nic o pakietach rozwoju cech ani o ich limitach.
6. **Bez zmian:** Bestia jest najsilniejsza, a Grad Strzał i broń dwuręczna słabe. Tych liczb nie ruszałem.

## Jak rośnie postać w symulacji

- **EXP i poziomy są osobno.** Bohater ma 100 EXP na start i dostaje 100 EXP za sesję. Poziom przyznaje MG za kamień milowy.
- **Między poziomami mijają 2 sesje.** To moje założenie, a nie zasada gry (P42). Na 11. poziomie daje to 2100 EXP.
- **Poprzedni raport** liczył 100 EXP na poziom i pomijał EXP startowe, więc dawał postaciom za mało.

### Ile zmienia liczba sesji między poziomami

Wygrane jednego bohatera z dwoma Żołnierzami przy 1 / 2 / 3 sesjach na poziom, 60 walk na pole:

| Klasa | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|
| Wojownik | 95 / 98 / 97% | 100 / 100 / 100% | 100 / 100 / 100% |
| Łowca | 98 / 97 / 98% | 100 / 100 / 98% | 100 / 100 / 100% |
| Bestia | 100 / 100 / 100% | 100 / 100 / 100% | 100 / 100 / 100% |
| Półmag | 53 / 70 / 77% | 75 / 88 / 93% | 70 / 75 / 97% |
| Kapłan | 27 / 75 / 85% | 85 / 92 / 97% | 87 / 98 / 100% |

Magowie muszą kupować rangi, żeby w ogóle rzucać mocniejsze czary. Przy szybkich awansach poziom wrogów wyprzedza ich talenty.

### Zbierać czy wydawać od razu

Dwie sesje na poziom, najpierw gracz, który zbiera na drogie rangi, potem ten, który wydaje po każdej sesji:

| Klasa | Poz. 5 | Poz. 8 | Poz. 11 |
|---|---|---|---|
| Półmag | 70 / 75% | 88 / 93% | 75 / 100% |
| Kapłan | 75 / 70% | 92 / 83% | 98 / 87% |

Pozostałe klasy mają w obu wypadkach 97–100%. Przy jednej sesji na poziom Kapłan, który zbiera, wygrywa na 5. poziomie 27% walk, a ten, który wydaje od razu, 68%. Oba plany zakupów ułożyłem sam, więc porównują dwa przykłady, a nie wszystkie możliwości.

## Klasy

Wygrane jednego bohatera z dwoma Żołnierzami, 100 walk na pole. Ostatnia kolumna to liczba Żołnierzy, przy której wygrywa połowę walk:

| Klasa | Poz. 1 | Poz. 3 | Poz. 5 | Poz. 8 | Poz. 11 | Ilu Żołnierzy naraz (poz. 1 / 5 / 11) |
|---|---|---|---|---|---|---|
| Bestia (pazury) | 100% | 100% | 100% | 100% | 100% | 5,1 / ponad 6 / ponad 6 |
| Bestia (broń) | 100% | 100% | 100% | 100% | 100% | 5,9 / ponad 6 / ponad 6 |
| Łowca (łuk) | 98% | 98% | 97% | 100% | 100% | 3,3 / 3,1 / 4,8 |
| Wojownik | 97% | 97% | 98% | 100% | 99% | 3,5 / 3,9 / 4,2 |
| Półmag | 48% | 56% | 68% | 90% | 77% | 2,1 / 2,3 / 2,5 |
| Kapłan | 55% | 29% | 73% | 92% | 98% | 2,0 / 2,5 / 2,6 |

Kapłan ma dołek na 3. poziomie: wrogowie są już mocniejsi, a on dopiero zbiera na kolejną rangę Modlitwy. Bestia, Półmag i Kapłan nie mają żadnych dodatkowych zmian, zgodnie z P23 i P24.

## Ścieżki Życia na 3. poziomie

- **Wojownik i Łowca:** wszystkie Ścieżki poza Vampirsem mają 93–100%.
- **Vampirs:** 4–59% w dzień, 89–100% w nocy (P25 bez zmian).
- **Therianin:** 69% w formie ludzkiej, 100% w formie bestii.
- **Półmag:** od 14% (Pionier) do 56% (Szaman). Decyduje startowe UM.
- **Kapłan:** od 29% (Namiestnik Światła, Kultysta, Znawca Run) do 86% (Guślarz). Run Znawcy symulacja nie używa.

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

Grad Strzał obejmuje więcej celów, ale Utrudnienie prawie tyle samo zabiera (P48).

### Najmocniejsze i najsłabsze

**Największy zysk:** Szkolenie Mnicha 2 (+58), Szybkie Przeładowanie 4 (+51), Umiejętności Magiczne 4 (+46), Duchowa Pięść 4 (+41), Sokole Oko (+40).

**Najlepszy zysk na 100 EXP:** Szkolenie Mnicha 1 (+42), Święty Płomień (+30), Doświadczenie Strzelca 1 (+20), Szybkie Przeładowanie 1 (+18), Potencjał Duchowy 1 (+18).

**Drogie, a prawie niewidoczne** (każdy 1000 EXP): Szkolenie Oręża 4 (+8), Mistrz Parowania 4 (+7), Mistrzostwo Aury 4 (+4, w granicach błędu), Mistrz Tarczy 4 (+1).

### Broń dwuręczna

Wojownik na 8. poziomie bez innych talentów: topór dwuręczny 39%, miecz półtoraręczny 83%, miecz z tarczą 89%. To wyniki bez „Użycia obu rąk”, patrz poprawka na górze. Nawet Rozmach Olbrzyma 4 za 1000 EXP podnosi topór tylko do 71% (P49).

### Talenty, które rozstrzyga MG

13 talentów bojowych nadal nie ma reguły w kodzie: Oburęczny, Strateg, Magiczne Powidoki, Energia Krwi, Żelazne Natarcie, Wojak, Szybka Wymiana, Mistrz Bloku, Błyskawiczne Otwarcie, Zwierzęcy Szał, Magiczne Manewry, Krok Widma, Niosący Sprawiedliwość.

Gracz widzi teraz przy nich „Rozstrzyga MG” w drzewku, w oknie zakupu i w kreatorze. Test pilnuje, żeby oznaczenie zgadzało się z kodem. Lista talentów, których ta symulacja nie uruchamia, jest w [TABELE.md](TABELE.md).

## Przeciwnicy

Drużyna: Wojownik, Łowca, Półmag, Kapłan.

- **Płotki, Żołnierze i Elita** w liczbie zbalansowanej przegrywają w 97–100% walk na każdym poziomie.
- **Boss do 5. poziomu** przegrywa w 97–100% walk.
- **Adept Mroku / Mag** dalej jest najsłabszy, także jako Boss. Generator nie daje mu ani jednego czaru.

Boss na wyższych poziomach, 32 walki na pole. „Bez końca” to walki, które nie rozstrzygnęły się w 25 rund:

| Boss | Poz. 8: wygrane drużyny | Rundy | Poz. 11: wygrane drużyny | Rundy | Bez końca na poz. 11 | Przegrane na poz. 11 |
|---|---|---|---|---|---|---|
| Bestia / Brutal | 88% | 11 | 78% | 20 | 6 z 32 | 1 |
| Czołg / Obrońca | 75% | 20 | 69% | 21 | 10 z 32 | 0 |
| Skrytobójca / Łowca | 97% | 8 | 69% | 21 | 10 z 32 | 0 |
| Adept Mroku / Mag | 100% | 4 | 100% | 12 | 0 | 0 |

Przy trzech sesjach na poziom drużyna pokonuje na 11. poziomie Brutala w 97% walk, a Skrytobójcę w 88%.

### Czy etykieta trudności mówi prawdę

Mieszane grupy Żołnierzy, 24 walki na pole:

| Etykieta | Żołnierzy | Stosunek | Wygrane drużyny (poz. 1 / 5 / 11) | Zostaje Żywotności (poz. 1 / 5 / 11) |
|---|---|---|---|---|
| Zbalansowane | 5 | 1,1 | 100% / 100% / 100% | 87% / 87% / 88% |
| Trudne | 8 | 1,8 | 92% / 100% / 100% | 69% / 65% / 73% |
| Trudne | 10 | 2,2 | 75% / 92% / 100% | 37% / 41% / 58% |
| Śmiertelne | 12 | 2,7 | 38% / 63% / 100% | 13% / 19% / 40% |
| Śmiertelne | 14 | 3,1 | 8% / 13% / 58% | 0% / 2% / 10% |

**Drużynie na 1. poziomie dawaj stosunek do 1,8.** Przy 2,2 nie wygrywa co czwartej walki.

## Z poprzedniego przebiegu

Tych dwóch badań nie powtarzałem. Liczyły 100 EXP na poziom, więc pokazują kierunek, a nie dzisiejsze liczby:

- **Wzrost ZR przeciwników +2 zamiast +5 co poziom:** Wojownik na 11. poziomie wygrywał z dwoma Żołnierzami 100% walk zamiast 51%, a walka trwała 10 rund zamiast 20. Dlatego broń +1k10 nie była potrzebna.
- **Ranga talentu magów:** najbardziej opłacały się rangi 2–3. Półmag na 11. poziomie: 82% z rangą 2 i 62% z rangą 4. Kapłan: 92% z rangą 3 i 73% z rangą 4.

## Na ile temu wierzyć

- **Błąd pomiaru:** około 10 punktów przy 100 walkach, 13 przy 60, 17 przy 32 i 20 przy 24. Różnice kilku punktów pomijaj.
- **Nie porównuj co do punktu z poprzednim raportem.** Postacie mają teraz mniej więcej dwa razy więcej EXP.
- **Nikt nie rozwija cech.** Prawdziwy gracz kupi za część EXP pakiety cech (50 EXP za 3 cechy), więc jego postać będzie inna niż badana, zwłaszcza na wyższych poziomach.
- **Boty grają rozsądnie, nie genialnie.** Drużyna skupia ogień, a wrogowie wybierają cele losowo, więc prawdziwy MG może być groźniejszy.
- **Nie ma mapy.** Łowca nie musi uciekać, a mag nie boi się podejścia wroga. Ich wyniki są raczej zawyżone.
- **Nie ma Punktów Losu, Sekwencji ani tagów przeciwników.** Tagi generatora to opisy dla MG, więc Elita i Boss są w grze silniejsi niż tutaj.
- **Foundry nie brało udziału.** Zasady są prawdziwe, ale dokumenty i czat udaje atrapa.
