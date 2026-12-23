# Audyt Gahla Resurrected: etap 1 z 3

Wersja: 0.12.44-beta. Ścieżki plików liczone od folderu `gahla-resurrected/`.

## Wnioski

1. **System ma działający rdzeń i dobre rozliczanie Ran, ale część kupowanych opcji nic nie robi.** Runa Obrażeń, Szybki Refleks i Mistrz Bloku kosztują postać zasoby bez efektu w automatyzacji.
2. **Kilka reguł istnieje tylko na papierze.** Czar rzucany jako Reakcja jest bez zniżek osiągalny dopiero na Tierze 4, i to z efektem za 1–2 punkty.
3. **Nowy gracz nie nauczy się systemu z tego, co jest w repozytorium.** Nie ma tu żadnego tutorialu, a aplikacja nigdzie nie tłumaczy testu k100, Ułatwienia ani segmentów.
4. **Poprawiłem opisy w 23 plikach, bez zmiany mechaniki.** Sprzeczności, w których nie wiem, czy rację ma opis, czy kod, są w `NIEPEWNOSCI.md`.

## Zakres i metoda

- Repozytorium zawierało tylko README z tytułem. Źródła wziąłem z paczki wydania v0.12.44-beta i dodałem na branch bez zmian, a poprawki są w osobnym commicie.
- Czytałem kod zasad, opisy, szablony interfejsu, tabele Trwałych Ran i bestiariusz. Moduły okien, migracji i synchronizacji z Web Studio sprawdziłem tylko pod kątem widocznych tekstów.
- Obliczenia (czary-reakcje, OP, metale, Ścieżki Życia, talenty bez kodu) uruchomiłem na prawdziwych modułach systemu w Node.
- **Nie uruchamiałem gry w Foundry.** Ustalenia o zachowaniu pochodzą z kodu i skryptów, nie z rozegranej walki.
- **Tutoriali HTML, Almanachu, Kreatora HTML ani researchu z poprzednich gier nie ma w repozytorium**, więc punkt 4 zlecenia jest niewykonany, a punkt 3 dotyczy tylko tekstów w aplikacji i README.

Oznaczenia: **P** odsyła do pytania w `NIEPEWNOSCI.md`, „poprawione” oznacza zmianę w opisie.

## Ustalenia krytyczne

### K1. Runa Obrażeń i Runa Elementu nie dodają kości
Obie obiecują +1k10. Kod liczy tę premię (`module/documents.mjs:61`), ale rzut na obrażenia jej nie używa (`:504`). Penetracja z run i żywioł działają. Gracz płaci za runę 1 lub 2 punkty i nie dostaje obrażeń. **P1**

### K2. Płatne talenty bojowe bez działania
Na 183 talenty 50 nie występuje w kodzie zasad. Dla talentów społecznych to w porządku, rozstrzyga je MG. Problemem są premie liczbowe i zasady walki, bo gracz założy, że system je liczy:

| Talent | Co obiecuje | Co się dzieje |
|---|---|---|
| Szybki Refleks | Unik i Parowanie w jednej turze | Limit Reakcji to zawsze 1, a dla Bossa 3 (`documents.mjs:150`) |
| Mistrz Bloku | +5 do +20 do bloku tarczą | W systemie nie ma bloku, jest tylko Parowanie |
| Oburęczny | T1: brak kar za dwie bronie | Kod nie nalicza takiej kary. Jedyny ślad zasady to wzmianka o „połowie puli drugiej broni” w Chwycie Tytana |
| Mistrz Broni | +10 trafienia wybraną bronią | Brak wyboru broni i brak premii |
| Łamacz Zbroi | Penetracja 1/2 bronią dwuręczną | Brak premii |
| Wojak, Żelazne Natarcie, Szybka Wymiana | Zniżki i Ułatwienie | Brak obsługi |
| Energia Krwi, Magiczne Powidoki, Krwawe Przymierze | Tańsze lub mocniejsze czary | Brak obsługi w kreatorze i przy rzucie |

Karta pokazuje przy nich „Rozstrzyganie ręczne z MG”, ale kreator postaci i lista zakupów już nie ostrzegają. **P2**

### K3. Czar jako Reakcja jest prawie nieosiągalny
Aspekt kosztuje 5 i wymaga końcowego OP równego 4. Obniżanie OP podnosi Złożoność, a ta podnosi minimum OP. Najmocniejszy legalny czar-reakcja bez Ryzyk, talentów i Ulubionego:

| Tier | Jeden cel | Na siebie |
|---|---|---|
| 1 | niemożliwy | niemożliwy |
| 2 | niemożliwy | niemożliwy |
| 3 | niemożliwy | tylko pusty czar |
| 4 | efekt za 1 (np. 1k10) | efekt za 2 (np. +10 Obrony na rundę) |

Półmag omija to Ryzykami: Destabilizacja i Zmęczenie dają 4k10 już na Tierze 1. Kapłan nie ma Ryzyk, więc dla niego reguła jest martwa przez większość kampanii. **P3**

### K4. Przerażenie nie działa, dopóki MG nie wskaże jego źródła
Utrudnienie włącza się tylko wtedy, gdy zapisano źródło strachu (`effects-engine.mjs:117`). Jedyne miejsce, które je zapisuje, to okno „Parametry stanów” u MG (`session-tools.mjs:146`). Przerażenie nałożone czarem za 4 punkty nic nie robi, a nikt o tym nie informuje. **P4**

## Ustalenia wysokie

### W1. Ciężka broń ma karę mimo zapowiedzi „brak kar”
README 0.12.41 podaje: SF od 50 bez kar, SF 40–49 kara −10, poniżej 40 kara −25. Kod zawsze odejmuje 25, a kary za SF dolicza dodatkowo (`data-models.mjs:234`):

| SF | README | Kod |
|---|---|---|
| 50 i więcej | 0 | −25 |
| 40–49 | −10 | −35 |
| poniżej 40 | −25 | −50 |

Przez to Młot Bojowy (−25 Obrony, bez Penetracji) jest wyraźnie gorszy od Topora Bojowego (−10, Penetracja 1) przy tych samych 6k10 i OP 7. **P5**

### W2. Za słaba postać w ciężkiej zbroi traci premię metalu
Przy SF poniżej 50 kara zastępuje całą Obronę zbroi (`data-models.mjs:257`), więc metal lekki lub zbalansowany nie daje obiecanych +10. **P5**

### W3. Fach krasnoludzkiego kowala run daje +2 Pancerza zamiast +1
Nazwa pasuje do dwóch warunków jednocześnie (`armor-rules.mjs:7` i `:9`). Skrypt potwierdził wynik 2 przy opisie +1. **P6**

### W4. Trwałe Rany: cięższa bywa łagodniejsza
W `data/lingering-wounds.json`:

- **Noga, 11 wpisów od 81 wzwyż:** noga jest niesprawna, odcięta albo zniszczona, ale ruch pozostaje pełny. Lżejszy wynik 61–80 zmniejsza ruch o połowę.
- **Ręka lub noga, 6 wpisów 101–120:** „częściowe odcięcie” i „zmiażdżenie” nie wyłączają kończyny, choć wynik 81–100 ją wyłącza.
- **9 wpisów** opisuje ciężkie uszkodzenia bez żadnego skutku liczbowego, na przykład utratę oka.
- **Broń palna:** 60 wpisów to sam tekst bez skutków, a takiej broni nie ma na liście ekwipunku. **P7**

### W5. „Test Uniku” nie istnieje
Unik to +5 Obrony za segment, a nie rzut. Mimo to Grad Strzał T4 oraz zdolności przeciwników Grad Strzał i Eksplozja Obszarowa każą „testować Unik”. Przy stole nie wiadomo, czym rzucać. **P8**

### W6. Płotki i Żołnierze omijają część zasad
Tracą HP zamiast Ran. Odporność nie zmniejsza im obrażeń, a leczenie i Bariera odmawiają działania z powodu braku przelicznika. Efekty „+1 Rana” też nic im nie robią. Gracz nie wie, że jego talent nie zadziała na najczęstszych wrogów. **P9**

### W7. Mnożniki Vampirsów i Therian były ukryte
W dzień lub w ludzkiej formie wszystkie cechy oprócz SZ spadają o połowę, razem z ŻYW i Progami. Opis rasy mówił tylko „zależność od pory dnia”. **Poprawione.**

## Ustalenia średnie

| Nr | Problem | Stan |
|---|---|---|
| S1 | Akrobatyczny Unik: opis mówił o cyfrze dziesiątek ZR, kod i bestiariusz dają +8 za segment | Poprawione, **P10** |
| S2 | Szok „przerywa akcję”, a działa wyłącznie na Akcję Długą i kończy rundę celu | Poprawione, **P11** |
| S3 | Ślepota „połowa trafienia”: nie było wiadomo, że dzieli się wynik po odjęciu Obrony | Poprawione |
| S4 | Skupienie podawało „+3 OP”, a Odjęcie OP wartość netto. Skupienie to netto +2 OP | Poprawione |
| S5 | Okno przeładowania odsyłało obrażenia Wielostrzału do MG, choć zasada jest gotowa | Poprawione |
| S6 | Kontrola Aury „bez segmentów” zużywa Reakcję, czego opis nie mówił | Poprawione |
| S7 | Sanktuarium Eruela i Ostoja Wędrowca kosztują 10 segmentów. Kapłan na Tierze 2 ma SZ 6–9, więc musi rundę wcześniej zrobić Przeniesienie. Zwykła Akcja Długa nie tworzy strefy | **P12** |
| S8 | Mistrz Sekwencji daje zniżkę po 2 i 4 ruchach. Sekwencja z 3 ruchów jest legalna i nie daje nic | **P13** |
| S9 | Nadmiar Penetracji ponad Pancerz to +5 obrażeń za punkt (`documents.mjs:526`). Opisy używają słowa „nadmiar”, ale nigdzie go nie wyjaśniają | **P14** |
| S10 | +1k10 Mnicha dochodzi po odjęciu Pancerza, więc Pancerz go nie zatrzymuje | **P14** |
| S11 | Światło i Cień: opis podaje Odporność „Duchową/Psychiczną”, kod Duchową, a stan Przerażenie Psychiczną. Szok: stan Magiczna, Żołnierz Burzy Fizyczna lub Duchowa | **P15** |
| S12 | Broń z Metalu Antymagicznego zadaje obrażenia magiczne, bo nazwa zawiera „magiczny” (`documents.mjs:53`) | **P6** |
| S13 | Włócznia (dwuręczna, 5k10, OP 6) przegrywa z Długim Mieczem (jednoręczny, te same liczby, Parująca). Maczuga to Toporek z karą Obrony | **P16** |
| S14 | README 0.12.30 mówi, że Ryzyka działają po kontroli Tieru, a 0.12.31, 0.12.32 i kod, że przed nią | Do skrócenia README |

## Ustalenia niskie

- **N1. Dwa słowa na to samo:** OP, segment i SZ; Złożoność i Complexity; Penetrująca i Penetracja. „Complexity”, „Experience”, „Special Feature” i część innych anglicyzmów zamieniłem na polskie.
- **N2. Talent Szybki daje Obronę, nie Szybkość.** Nazwa myli. **P17**
- **N3. Surowe wartości techniczne:** pola runy i broni każą wpisać `physical/magical`, a część okien pokazuje je graczowi. Wymaga list wyboru, czyli zmiany kodu.
- **N4. README jest historią wydań.** Nie mówi, czym jest gra, i odsyła do raportów w `docs/`, których nie ma w paczce.
- **N5. Nazwy „(Rhasdar?)” i „(Adamantyt?)”** wyglądają jak notatki robocze. **P18**
- **N6. Rany od pazurów** korzystają z tabeli obuchowej. **P7**
- **N7. Długie opisy:** Zmiennokształtny ma ponad 700 znaków w jednym bloku. Podział na rangi w osobnych liniach pomoże bardziej niż skracanie.

## Czy nowy gracz zrozumie system

**Nie z obecnych materiałów w repozytorium.** Oceny samych tutoriali HTML nie mogę wydać, dopóki ich nie zobaczę.

Co działa dobrze:

- Kreator postaci ma cztery jasne etapy i odrzuca nielegalne wybory zrozumiałym komunikatem.
- Karta pokazuje Progi Obrażeń z konkretnymi liczbami i wzorem.
- Kreator zdolności na bieżąco podaje koszt, OP i listę błędów.

Czego brakuje:

1. **Testu k100.** Aplikacja nie mówi, że rzuca się poniżej progu, że 1–5 to krytyk, 96–100 porażka krytyczna, a połowa progu daje bonus.
2. **Ułatwienia i Utrudnienia.** Słowo pada w dziesiątkach talentów, a zamiana cyfr nie jest nigdzie pokazana.
3. **Ekonomii segmentów.** Tracker używa pojęć SZ, OP, Pozycja, PAS i Przeniesienie bez wprowadzenia.
4. **Skutków wyborów w kreatorze.** Gracz wybiera talenty i broń, zanim dowie się, co znaczy OP 7 albo kara Obrony.
5. **Zbioru zasad dla gracza.** Eksport zasad istnieje, ale tylko w narzędziach MG, a jego reguły mają postać wzorów typu `ceil(PER/10) + BGŁ − Obrona celu`.

Kolejność, którą proponuję dla tutoriali w następnym etapie: rzut k100, Ułatwienie na jednym przykładzie, jedna runda na segmentach, trafienie i Rany, dopiero potem talenty i kreator czarów.

## Co sprawdziłem i jest w porządku

- Przyrosty wszystkich Ścieżek Życia równają się Cesze podzielonej przez 5.
- Opłacalność broni białej rośnie równo z OP, od około 4,1 do 5 średnich obrażeń na segment. Odstają tylko Lewak i walka bez broni.
- Odjęcie OP daje dokładnie −1 OP netto za poziom, zgodnie z opisem.
- Zakresy wyników w tabelach Trwałych Ran nie mają luk.

## Zmiany w opisach

- Zmieniłem 61 linii w 23 plikach, wyłącznie teksty. Pliki JS i JSON przeszły kontrolę składni, a skrypty obliczeniowe dały przed zmianami i po nich te same liczby.
- Opisy talentów zmienione: Akrobatyczny Unik, Błyskawiczne Otwarcie, Cztery Ręce, Dotyk Litości, Duchowa Pięść, Kielich Rozpusty, Pazury i Kły, Runotwórstwo, Rzemieślnik, Sanktuarium Eruela, Słowo Ostatniego Strażnika, Szept z Mroku, Szkolenie Mnicha, Szybkie Dobycie, Święte Dłonie, Uzdolnienie Artystyczne, Wiedza Wybrana, Wybraniec Boży.
- **Postacie już istniejące zachowają stare opisy talentów**, bo Foundry trzyma ich kopie na karcie. Nowe zakupy dostaną nowe.
- Numer wersji i lista zmian pozostały nietknięte.
