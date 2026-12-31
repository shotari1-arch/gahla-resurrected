# Projekt podziału talentów na rasy

Propozycja dla właściciela. Stan na wersję 0.20.6-beta. Nic w systemie nie zostało zmienione.

## Decyzje właściciela

**A1: wariant 1, bez zmian.** Zostaje podział z P75: 25 talentów rasowych i 46 ogólnych. Żaden talent nie zmienia kategorii.

**A2: Kastianin bez zmian.** Nie dostaje dostępu do Wytrzymałego. Zostaje jedyną rasą bez talentu i daru na Progi Obrażeń.

**A3: losowanie bez zmian.** Losowanie Człowieka i Olaga oraz wybór na starcie działają jak dotąd: nie sprawdzają wymogów, a szanse nie są równe.

- **Odpadają:** przeniesienie czterech talentów, listy ras po zmianie, pytania B1–B4 i całe wdrożenie z końca dokumentu.
- **Nadal otwarte:** wartość limitu z A8 oraz B5 i B6. Nie zależą od wariantu.

Reszta dokumentu zostaje jako zapis propozycji.

## W skrócie

- **Podział talentów rasowych już działa** (P75, wersja 0.20.0-beta). Ten projekt go nie cofa. Pyta, co dalej z 46 talentami ogólnymi.
- **Propozycja:** 42 talenty zostają ogólne, a 4 opisujące cechy ciała przechodzą do rasowych: Odporność na Klimat, Naturalna Ochrona Trucizny, Zwinność Akrobaty i Niezmordowany.
- **Siła w walce prawie się nie zmienia.** W symulacjach żaden z tych czterech talentów nie wpłynął na wynik. Boty nie używają jednak Zatrucia ani Zmęczenia.
- **Większe różnice między rasami są gdzie indziej:** Kastianin nie ma żadnego talentu na Progi Obrażeń, a losowanie talentów Człowieka i Olaga nie sprawdza wymogów.

Nazwy ras i talentów są przepisane z gry. Rasa krwiopijców ma w grze kilka form nazwy; tu jest „Vampirs”, jak w tabeli P75. Znak ★ z numerem odsyła do `docs/PYTANIA-DO-WSPOLTWORCY.md`.

## Obecny stan

### Ile jest talentów

| Kategoria | Liczba | Koszt rangi 1 | Kto może kupić |
|---|---|---|---|
| Rasowe | 25 | 50 EXP | Rasy z listy wymogów |
| Ogólne | 46 | 50 EXP | Każdy, kto spełnia wymóg talentu |
| Archetypowe | 53 | 100 EXP | Archetyp albo most archetypów |
| Specjalne | 11 | 100 EXP | Ścieżka Życia albo wymóg opisowy |
| Boskie | 48 | 100 EXP | Kapłan danego bóstwa |
| **Razem** | **183** | | |

Koszt kolejnej rangi rośnie z jej Tierem: 50, 100, 150 i 200 EXP przy talencie za 50. Dla talentów zaczynających się wyżej pierwszy zakup liczy się według kolumny rang w opisie talentu.

### Co postać dostaje na start

- **1 talent rasowy** do wyboru z listy rasy.
- **1 talent archetypowy albo 2 ogólne.** Kapłan dostaje też talent bóstwa.
- **Dary Jestestwa:** Człowiek losuje 2 talenty ogólne, Olag 1. Tauros, Krasnolud i Erusanin mają za darmo Mocną Skórę. Therianin wybiera Zmiennokształtnego albo Bestialską Hybrydę.

### Talenty rasowe dziś

| Rasa | Płatne talenty | Lista | Za darmo |
|---|---|---|---|
| Niziołek | 6 | Widzenie w Ciemności, Wytrzymały, Niski Profil, Szczęście Niziołka, Zręczne Palce, Twardy jak Korzeń | – |
| Krasnolud | 5 | Widzenie w Ciemności, Wytrzymały, Niezłomna Postawa, Podziemne Zmysły, Krasnoludzkie Rzemiosło | Mocna Skóra |
| Olag | 4 | Wytrzymały, Mocna Skóra, Mocne Kości, Wszechstronny | 1 losowy ogólny |
| Tauros | 4 | Wytrzymały, Nadludzka Siła, Szarża Taurosa, Silnoręki | Mocna Skóra |
| Vampirs ★1 | 4 | Widzenie w Ciemności, Wytrzymały, Pamięć Krwi ★5, Krwisty Metabolizm | – |
| Człowiek | 3 | Wytrzymały, Plotkowanie, Wszechstronny | 2 losowe ogólne |
| Erusanin | 3 | Widzenie w Ciemności, Zmysł Przyrody, Cztery Ręce | Mocna Skóra |
| Therianin | 3 | Widzenie w Ciemności, Wytrzymały, Mocna Skóra | Forma do wyboru |
| Kastianin | 2 | Widzenie w Ciemności, Ciało Cienia | – |
| Sharii | 2 | Wytrzymały, Ciało Światła | – |

Kevru i Lud Stali ★4 są niegrywalne. Kevru ma wpisany Przewodnik Mocy bez zasad, Lud Stali nie ma nic. Projekt ich nie obejmuje.

### Co z tego wynika

- **Wytrzymały jest prawie ogólny:** ma go 8 z 10 grywalnych ras.
- **Listy są nierówne:** od 2 do 6 pozycji.
- **10 z 24 grywalnych talentów rasowych rozstrzyga MG,** czyli system ich nie liczy. Są wśród nich Szarża Taurosa, Silnoręki, Ciało Cienia i Ciało Światła, które wpływają na walkę.

## Proponowany podział

### Zasada

Talent ogólny staje się rasowy, gdy spełnia wszystkie trzy warunki:

1. **Opisuje ciało, a nie naukę,** broń ani cechę główną archetypu.
2. **Nie jest wymogiem innego talentu** ani darem innego talentu.
3. **Działa poza walką,** więc rasa bez niego nie staje się wyraźnie słabsza w starciu.

Warunek 1 spełnia też Żywotny, ale odpada na trzecim: 4 rangi dają +22 punkty przewagi, najwięcej z talentów ogólnych Wojownika. Mocne Płuca spełniają wszystkie trzy, ale żadna liczba w systemie nie wskazuje, które rasy miałyby je mieć. Zostają ogólne.

### Cztery talenty do przeniesienia

| Talent | Rasy | Uzasadnienie mechaniczne |
|---|---|---|
| Odporność na Klimat | Tauros, Krasnolud, Sharii | Tylko te trzy rasy mają w Jestestwie +10 Odporności Fizycznej na zimno albo gorąco. Talent rozwija gotową zasadę |
| Naturalna Ochrona Trucizny | Tauros, Krasnolud, Vampirs, Therianin | Zatrucie odpiera się Odpornością Fizyczną. Te cztery rasy mają jej na start 15–20, pozostałe 5–10 |
| Zwinność Akrobaty | Niziołek, Erusanin, Kastianin, Sharii | Równowaga to test ZR. Te rasy mają bazowo 15–20 ZR, następna w kolejności ma 13 |
| Niezmordowany | Człowiek, Olag | Wyrównuje listy ras, które nie dostały nic z trzech pozostałych. Zdejmuje też z Taurosa połączenie opisane niżej |

**Niezmordowany ma najsłabsze uzasadnienie.** Liczby nie wskazują Człowieka i Olaga tak wyraźnie jak przy trzech pierwszych talentach. Jest za to powód, żeby nie dawać go Taurosowi: Nadludzka Siła kończy się Zmęczeniem, a Niezmordowany T3 pozwala zignorować karę pierwszego stopnia. Za 200 EXP Tauros usuwa cały koszt swojego talentu.

### 42 talenty, które zostają ogólne

| Grupa | Talenty | Dlaczego ogólne |
|---|---|---|
| Premie do cech (7) | Wnikliwość, Większa Muskulatura, Gibkość, Uczony, Większa Ogłada, Potencjał Magiczny, Potencjał Duchowy | Podnoszą cechę główną archetypu. Lista ras zablokowałaby całe archetypy, a Uczony i Większa Ogłada są wymogami innych talentów |
| Walka i przetrwanie (13) | Żywotny, Szybki, Celny Cios, Oburęczny, Łamacz Zbroi, Szybkie Dobycie, Strateg, Kowal własnego Losu, Nienaturalnie Odporny, Odporny Fizycznie, Odporny Psychicznie, Odporny Magicznie, Odporny Duchowo | Mają wpływ na walkę. Kowala daje też Szczęście Niziołka, więc musi istnieć poza listą rasy |
| Nauka i zawody (17) | Czytanie/Pisanie, Pierwsza Pomoc, Medycyna Zaawansowana, Jeździectwo, Rzemieślnik (wybrany fach), Wiedza Wybrana, Dyplomata, Heraldyka / Etykieta, Kartograf, Sztuka Rysunku, Poliglota, Sztuka Kulinarna, Zielarstwo, Opanowanie Instrumentu, Uzdolnienie Artystyczne, Znawca Bestii, Znawca Rynku | Wyuczone. O dostępie decyduje nauczyciel, historia postaci i EXP |
| Sprawność (5) | Mocne Płuca, Pływak, Wspinacz, Otwieranie Zamków, Rozbrajanie Pułapek | Trening albo brak podstaw do wskazania ras |

**Talenty archetypowe, specjalne i boskie bez zmian.** Mają już własne ograniczenie. Drugie, rasowe, odebrałoby rasom całe style gry: na przykład Sharii mają tylko Łowcę i Półmaga.

### Listy ras po zmianie

| Rasa | Dziś | Dochodzi | Razem | Traci dostęp do |
|---|---|---|---|---|
| Niziołek | 6 | Zwinność Akrobaty | 7 | Klimat, Trucizna, Niezmordowany |
| Krasnolud | 5 | Klimat, Trucizna | 7 | Akrobata, Niezmordowany |
| Tauros | 4 | Klimat, Trucizna | 6 | Akrobata, Niezmordowany |
| Olag | 4 | Niezmordowany | 5 | Klimat, Trucizna, Akrobata |
| Vampirs ★1 | 4 | Trucizna | 5 | Klimat, Akrobata, Niezmordowany |
| Człowiek | 3 | Niezmordowany | 4 | Klimat, Trucizna, Akrobata |
| Erusanin | 3 | Zwinność Akrobaty | 4 | Klimat, Trucizna, Niezmordowany |
| Therianin | 3 | Trucizna | 4 | Klimat, Akrobata, Niezmordowany |
| Sharii | 2 | Klimat, Zwinność Akrobaty | 4 | Trucizna, Niezmordowany |
| Kastianin | 2 | Zwinność Akrobaty | 3 | Klimat, Trucizna, Niezmordowany |

25 talentów rasowych zostaje na swoich listach. Po zmianie byłoby 29 rasowych i 42 ogólne.

### Inne warianty

| Wariant | Na czym polega | Za | Przeciw |
|---|---|---|---|
| 1. Bez zmian | Zostaje podział z P75 | Nic nie trzeba wdrażać | Kastianin i Sharii mają po 2 talenty |
| **2. Cechy ciała (proponowany)** | 4 talenty przechodzą do rasowych | Dłuższe listy bez wpływu na walkę | Każda rasa traci 2–3 talenty spoza walki |
| 3. Powinowactwo | Wszystko zostaje ogólne, ale wskazana rasa płaci połowę | Nikt nic nie traci. Mnożnik 0,5 za nauczyciela już istnieje | Nowa zasada do zapamiętania. Trzeba ustalić, czy łączy się z nauczycielem |

## Konsekwencje dla balansu

### Zmiana z tego projektu

- **Walka: bez zmian w symulacji.** Raport (`docs/symulacje/TABELE.md`, wersja 0.15.0-beta) wymienia wszystkie cztery talenty wśród tych, które nie zmieniły wyniku. System żadnego z nich nie liczy, rozstrzyga je MG.
- **Zatrucie i Zmęczenie: poza symulacją.** Boty ich nie nakładają, więc wpływu nikt nie zmierzył. Przeciw truciznom zyskują rasy, które i tak mają najwyższą Odporność Fizyczną, a słabsze tracą możliwość kupienia Ułatwienia. Zostaje im Odporny Fizycznie.
- **Tauros: lekko słabszy.** Nadludzka Siła znów kosztuje Zmęczenie.
- **Człowiek i Olag: trochę lepsze losowanie.** Pula maleje z 46 do 42 talentów. Dziś przy równym losowaniu Człowiek ma 17% szans, że trafi co najmniej jeden z przenoszonych.
- **Start: nowa konkurencja o jedno miejsce.** Dziś postać może wziąć Zwinność Akrobaty jako jeden z 2 talentów ogólnych. Po zmianie zajęłaby jedyny talent rasowy, więc przegra z Wytrzymałym. Realnie będzie to zakup za EXP.
- **Gotowe postacie nic nie tracą,** jeśli zostanie zasada D82: talent spoza listy zostaje na obecnej randze, a następnej nie da się kupić. Kontrola postaci pokaże jednak przy nim błąd „Niewłaściwa rasa”.

### Nierówności, które już są

**Progi Obrażeń.** Próg II po kupieniu wszystkich rasowych talentów na Progi. Postacie zbudował kod systemu, na 11. poziomie, bez innych zakupów. Porównuj zysk, a nie same Progi: Ścieżki mają różną Żywotność, a Vampirs i Therianin są w słabszej fazie.

| Rasa i Ścieżka | Bez zakupów | Z talentami | Zysk | Koszt |
|---|---|---|---|---|
| Olag, Wandal | 70 | 84 | +14 | 750 EXP |
| Therianin, Mieszaniec | 38 | 50 | +12 | 550 EXP |
| Tauros, Święty Topór | 81 | 89 | +8 | 500 EXP |
| Krasnolud, Wartownik | 72 | 80 | +8 | 500 EXP |
| Człowiek, Święty Rycerz | 64 | 72 | +8 | 500 EXP |
| Sharii, Ramię Odnowy | 60 | 68 | +8 | 500 EXP |
| Niziołek, Wędrowny Cwaniak | 57 | 65 | +8 | 500 EXP |
| Vampirs, Wyklęty | 34 | 42 | +8 | 500 EXP |
| Erusanin, Ostrze Lasu | 61 | 61 | 0 | – |
| Kastianin, Dłoń Mroku | 57 | 57 | 0 | – |

- **Tauros, Krasnolud i Erusanin** mają już w pierwszej kolumnie +4 z darmowej Mocnej Skóry.
- **Kastianin jako jedyny nie ma nic:** ani Wytrzymałego, ani Mocnej Skóry, a jego bazowa ŻYW (3) jest najniższa razem z Niziołkiem i Erusaninem. Zostaje mu +1 z Aury Cienia w mroku. W zamian ma najwyższą sumę cech bez ŻYW i SZ (115) i 20 Odporności Psychicznej.
- **Mocna Skóra jest najtańszą ochroną:** +4 na T4 za 50 EXP. W symulacji dała 14 punktów przewagi na 100 EXP, a Wytrzymały 2–8. Płacą za nią tylko Olag i Therianin, trzy rasy mają ją za darmo.

**Losowanie Człowieka i Olaga.** Sprawdzone na prawdziwym kodzie kreatora, 100 000 losowań Wojownika:

- **Nie sprawdza wymogów.** Postać na T1 może dostać na przykład Łamacza Zbroi (od T2, na randze T1 nie robi nic) albo Potencjał Magiczny bez bycia Półmagiem. Dla Wojownika dotyczy to 9 z 46 talentów, nie licząc dwóch z wymogiem nauczyciela. Przy równym losowaniu 36% Wojowników tej rasy dostaje co najmniej jeden taki talent. Kontrola postaci zgłasza potem błąd przy 7 z 9.
- **Nie jest równe.** Szybkie Dobycie wypada w 12% przypadków, a Rozbrajanie Pułapek w 2,5%. Każdy talent powinien mieć 4,3%. Przyczyną jest sposób tasowania listy w `module/creator.mjs`; dokładne liczby zależą od przeglądarki.
- **Dwa wymogi nie działają nigdzie.** „Półmag T1” przy Potencjale Magicznym i „Kapłan T1” przy Potencjale Duchowym są tylko tekstem: Wojownik może kupić oba za EXP.
- **Ręczny wybór na starcie też nie sprawdza wymogów:** kreator przyjął Wojownika na T1 z Łamaczem Zbroi i Potencjałem Magicznym.

**Talenty rasowe mocniejsze od ogólnych:**

| Rasowy | Ogólny | Różnica |
|---|---|---|
| Zręczne Palce, ranga I: 50 EXP od T1 | Otwieranie Zamków i Rozbrajanie Pułapek: 100 EXP, zamki od T2 | Niziołek dostaje oba efekty taniej i wcześniej, a do tego kradzież kieszonkową |
| Krasnoludzkie Rzemiosło: +20/+30/+40/+50 | Rzemieślnik: +10/+20/+30/+40 | Ta sama cena. Rzemieślnik zmniejsza też zużycie materiałów. Nie wiadomo, czy premie się sumują |

## Pytania otwarte

### (a) Mechaniczne, do decyzji właściciela

| Nr | Pytanie | Propozycja |
|---|---|---|
| A1 | Który wariant podziału: 1, 2 czy 3? | Wariant 2. **Rozstrzygnięte: wariant 1** |
| A2 | Czy Kastianin ma dostać dostęp do Wytrzymałego? Dziś jest jedyną rasą bez talentu i daru na Progi | Tak. Rozwiązuje to też najkrótszą listę: 4 pozycje zamiast 3. **Rozstrzygnięte: nie, bez zmian** |
| A3 | Czy losowanie i wybór na starcie mają pomijać talenty z niespełnionym wymogiem, a szanse mają być równe? | Tak, niezależnie od A1. Do ustalenia: czy talent z wymogiem „Nauczyciel” może się wylosować i czy oba Potencjały mają wymagać archetypu także przy zakupie. **Rozstrzygnięte: nie, bez zmian** |
| A4 | Czy Erusanin też ma dostać Wytrzymałego? Ma darmową Mocną Skórę, najwyższą sumę Odporności (55) i +10 Obrony z Czterech Rąk | Nie **Rozstrzygnięte 31.12 (decyzja Łukasza): propozycja przyjęta — nie.** |
| A5 | Niezmordowany zostaje ogólny (A1). Czy ma znosić Zmęczenie po Nadludzkiej Sile? | Nie. Zmęczenie jest ceną talentu **Rozstrzygnięte 31.12 (decyzja Łukasza): propozycja przyjęta — nie.** |
| A6 | Czy premie Krasnoludzkiego Rzemiosła i Rzemieślnika się sumują? Na T4 byłoby +90 do testu | Nie, liczy się wyższa. Mniejsze zużycie materiałów zostaje **Rozstrzygnięte 31.12 (decyzja Łukasza): propozycja przyjęta — liczy się wyższa.** |
| A7 | Czy Mocna Skóra ma kosztować więcej niż 50 EXP, skoro rośnie z Tierem sama? | Zostawić. Kupują ją dwie rasy, a zysk jest mały w liczbach bezwzględnych **Rozstrzygnięte 31.12 (decyzja Łukasza): propozycja przyjęta — zostaje 50 EXP.** |
| A8 | Czy X w Ciele Cienia i Ciele Światła ma limit? Opis go nie podaje. Koszt X+1 jest taki jak u zwykłej broni (Długi Miecz: 5k10 za 6), ale obrażenia są magiczne, więc zwykły Pancerz liczy się w połowie | Limit zależny od Tieru. Wartość do ustalenia **Rozstrzygnięte 31.12 (decyzja Łukasza): limit zależny od Tieru przyjęty; konkretna wartość nadal do ustalenia.** |

### (b) Świat i nazwy, do współtwórcy

Projekt niczego tu nie rozstrzyga. Listy ras w wariancie 2 wynikają z liczb, a nie z wiedzy o świecie, więc każda odpowiedź może je zmienić.

| Nr | Pytanie |
|---|---|
| B1 | Czy do świata pasuje, że klimat najlepiej znoszą Taurosi, Krasnoludy i Sharii? |
| B2 | Czy naturalną ochronę przed trucizną mają mieć Taurosi, Krasnoludy, krwiopijcy i Therianie? |
| B3 | Czy zwinność akrobaty jest wrodzona u Niziołków, Erusan, Kastian i Sharii, czy to zawsze trening? Jeśli trening, talent zostaje ogólny |
| B4 | Czy Ludzie i Olagowie wyróżniają się odpornością na zmęczenie? |
| B5 | Czy któraś rasa ma wyjątkowo mocne płuca, na przykład żyje przy wodzie albo pod nią? |
| B6 | Czy brak Wytrzymałego u Kastian i Erusan wynika z opisu tych ras? |
| ★1, ★4, ★5, ★7 | Nazwa krwiopijców, widoczność Kevru i Ludu Stali, rangi Pamięci Krwi i lista widzących w ciemności czekają już w `docs/PYTANIA-DO-WSPOLTWORCY.md` |

## Co obejmowałoby wdrożenie wariantu 2

Nieaktualne po decyzji A1:

- **Definicje:** cztery talenty przechodzą z listy ogólnych do rasowych w `module/content.mjs`, z rasami w wymogach. Dostęp sprawdza gotowa funkcja `talentAllowedForRace`.
- **Zapisane karty:** talent na karcie ma własną kopię kategorii i wymogów. Potrzebna migracja albo decyzja, że stare karty zostają bez zmian.
- **Reszta:** samouczek generuje się z kodu, a testy ras w `narzedzia/testy/odpowiedzi.test.mjs` trzeba uzupełnić. Almanach i Web Studio są poza tym repozytorium.
