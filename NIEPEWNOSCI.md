# Niepewności i pytania do weryfikacji

Etapy 1–3. Numery K, W, S i N odsyłają do `docs/audyt/AUDYT-ETAP-1.md`. Mechaniki nie zmieniałem w żadnym punkcie.

## Najpierw: czego potrzebuję

- **M1. Kreator Zdolności HTML.** Nie ma go w repozytorium, więc nie mogłem go ocenić. Samouczek HTML już jest: `docs/samouczek/gahla-samouczek.html` (etap 4). Almanach jest na stronie Gahla Web Studio (`/almanach.html`). Sprawdziłem w nim na razie tylko limity rozwoju cech (P51) i przyrosty ZR (P53), a nie całość.
- **M2. Wiedza z poprzednich gier i research.** Też ich tu nie ma. Czy mam z nich korzystać i skąd?

## Pytania o mechanikę

| Nr | Pytanie | Moja propozycja | Stan teraz |
|---|---|---|---|
| P1 (K1) | Czy Runa Obrażeń i Runa Elementu mają dawać +1k10? | Tak, podłączyć w kodzie | Opis obiecuje, kod nie daje |
| P2 (K2) | Które talenty bez działania automatyzować, a które usunąć lub przepisać? | Zacząć od Szybkiego Refleksu, Mistrza Broni i Łamacza Zbroi. Mistrza Bloku połączyć z Parowaniem tarczą. Dla Oburęcznego ustalić karę za dwie bronie | Bez zmian |
| P3 (K3) | Czy czar jako Reakcja ma być dostępny wcześniej? | Zdjąć wymóg OP 4 i pobierać stałe 4 segmenty, a siłę ograniczać samą Złożonością | Bez zmian |
| P4 (K4) | Czy rzucający ma automatycznie stać się źródłem Przerażenia? | Tak | MG ustawia ręcznie |
| P5 (W1, W2) | Czy ciężka broń ma stałe −25 Obrony także przy SF od 50? Czy premia metalu zostaje przy karze zbroi? | Przyjąć README: przy SF od 50 brak kary. Premię metalu zachować | Kod surowszy niż README |
| P6 (W3, S12) | Czy Fach kowala run ma dawać +1 Pancerza, a Metal Antymagiczny obrażenia fizyczne? | Tak, oba zgodnie z opisem | Kod daje +2 i obrażenia magiczne |
| P7 (W4, N6) | Czy niesprawna noga ma zawsze dawać połowę ruchu? Czy broń palna zostaje w systemie? Czy pazury mają ranić jak broń sieczna? | Połowa ruchu: tak. Pazury: tak. Broń palną ukryć do czasu dodania broni | Bez zmian |
| P8 (W5) | Czym zastąpić „test Uniku” przy atakach obszarowych? | Zwykłym testem ZR | Bez zmian |
| P9 (W6) | Jak leczenie, Bariera i „+1 Rana” działają na HP? | 1 Rana = 5 HP u Płotki i 10 HP u Żołnierza, bo tyle HP daje im 1 ŻYW | Brak przelicznika |
| P10 (S1) | Akrobatyczny Unik: +8 za segment czy cyfra dziesiątek ZR? | +8, tak samo mają przeciwnicy | Opis zmieniony na +8 |
| P11 (S2) | Czy Szok ma przerywać tylko Akcję Długą? | Tak | Opis zmieniony, by mówił to, co robi kod |
| P12 (S7) | Czy strefy Kapłana mają wymagać przygotowania rundę wcześniej? | Pozwolić opłacić je Akcją Długą | Bez zmian |
| P13 (S8) | Jaka zniżka po Sekwencji z 3 ruchów? | Taka jak po 2 | Brak zniżki |
| P14 (S9, S10) | Czy nadmiar Penetracji (+5 za punkt) i omijanie Pancerza przez kość Mnicha są zamierzone? | Pierwsze tak i opisać w tutorialu. Drugie zmienić, by Pancerz działał | Nieopisane |
| P15 (S11) | Jaka Odporność broni przed Światłem, Cieniem i Szokiem? | Jedna na stan, niezależnie od źródła | Różne wartości |
| P16 (S13) | Czym mają się wyróżniać Włócznia, Maczuga i Młot Bojowy? | Włóczni dać zasięg, Maczudze zdjąć karę | Bez zmian |
| P17 (N2) | Czy zmienić nazwę talentu Szybki, skoro daje Obronę? | Tak, np. „Czujny” | Bez zmian |
| P19 | Czy Niziołek ma być odcięty od talentów rasowych „wszyscy”? Opis mówi, że są dla każdej rasy | Zostawić wyjątek i dopisać go w kreatorze | Zablokowane w kodzie |
| P20 | Jak działają Sekwencje w częściowej formie Therianina? Opis Walki Wręcz mówi, że to nierozstrzygnięte | Dozwolone, bo forma zachowuje cechy ludzkie | Bez zmian |

## Dla współtwórcy: tylko oznaczone, nic nie zmieniałem

- **P18.** Nazwy metali „(Rhasdar?)” i „(Adamantyt?)” mają znaki zapytania. Jakie są ostateczne?
- **Rasa krwiopijców** występuje jako Vampir, Vampirsi, Vampirs i Wampir. Która forma jest właściwa?
- **Bóstwo** zapisane jest jako Zolaan i Zolan. Która forma jest właściwa?
- **Pamięć Krwi** ma cztery rangi, ale opis nie rozróżnia ich działania.
- **Kevru i Lud Stali** są w danych jako rasy niegrywalne. Czy mają być widoczne dla graczy?

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć |
|---|---|---|
| D1 | Dodałem źródła 0.12.44-beta do folderu `gahla-resurrected/`, bo repozytorium ich nie miało, a poprawki potrzebują punktu odniesienia. Paczka była już publiczna w wydaniach | Nie scalać brancha |
| D2 | Tam, gdzie opis różnił się od działania w prosty sposób, zmieniłem opis, nie kod | Cofnąć commit z opisami |
| D3 | Do opisów Vampirsów i Therian dopisałem wyłącznie mnożniki cech z kodu. Reszta tekstu bez zmian | `module/creation-catalog147.mjs` |
| D4 | Usunąłem robocze dopiski o źródłach i decyzjach z treści gry i komentarzy | Cofnąć commit z opisami |
| D5 | Zostawiłem stare żartobliwe nazwy talentów w `module/canon-names.mjs`. Gracz ich nie widzi, a dzięki nim działają stare postacie | Usunąć, jeśli starych światów już nie ma |
| D6 | Nie zmieniałem numeru wersji, listy zmian ani wydań | Nie dotyczy |

# Etap 2: prototypy UI

Prototypy leżą w `docs/ui/prototypy/`. Zaczyna się od `index.html`. System w `gahla-resurrected/` nie został zmieniony.

- Pierwszy batch (Wycinanka, Kuźnia, Astrolabium, Kodeks): odrzucony, zostaje w commicie `bae4be4`.
- Drugi batch: Karta najemnika odpada jako za jasna. Popiół i olej oraz Żelazna księga są bazą hybrydy. Kronika krwi zostaje jako klimat tutoriala i lore.
- Hybryda „Żelazo i popiół” (`5-zelazo-i-popiol.html`): dobry kierunek, ale za kwadratowa.
- Hybrydy „Pióra” (`6-piora.html`) i „Pociągnięcia” (`7-pociagniecia.html`): te same ekrany i liczby, inne kształty. Wybrane: Pióra (U1).

## Do decyzji właściciela

| Nr | Pytanie | Moja propozycja |
|---|---|---|
| U1 | Kształt hybrydy | Wybrane: Pióra, jako wersja robocza. Wdrożone w systemie 0.13.0-beta, dopieszczenie i tutorial w klimacie Kroniki krwi na końcu projektu |
| U2 | Czy szansa trafienia ma być widoczna przed atakiem i przed Reakcją? Prototypy ją pokazują | Tak, z wyłącznikiem dla MG |
| U3 | Czy licznik inicjatywy ma być oknem tylko dla MG? Dziś otwiera go też gracz i może rozliczać własną postać | Tak. Na karcie gracza zostaje Transfer segmentów |
| U4 | Czy gracz ma móc wstawić na kartę własny portret? Hybrydy nie mają na niego miejsca | Nie na karcie. Portret i token zostają w ustawieniach Foundry |
| U8 | Karta pokazuje otrzymane Rany, na przykład 3/9, tak jak obecna wersja. Czy woleć pozostałą Żywotność, na przykład 6/9? | Otrzymane Rany, jak dotąd |
| U9 | Zakładka „Magia / Cuda” nazywa się w prototypie „Magia”, a „Efekty” mają nazwę zamiast samej ikony. Tak zostawić? | Tak |

## Dla współtwórcy: tylko oznaczone

- **U5.** Radko, Herszt i Zbój, zdania kroniki oraz zdania o feniksie na końcu walki to treści zastępcze. Nie trafią do systemu bez zgody współtwórcy.
- **U6.** W hybrydach feniks gaśnie razem z Żywotnością, a po śmierci bohatera zostaje popiół. Czy to pasuje do znaczenia feniksa w świecie, skoro feniks zwykle się odradza?
- **U7.** Nieaktualne. Samouczek ma nastrój Kroniki krwi w tekście, inicjałach i kolorze, ale nie używa jej rycin. Jedynym obrazem jest feniks.

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć |
|---|---|---|
| D7 | Prototypy to osobne strony i nie są częścią paczki systemu | Usunąć `docs/ui/prototypy/` |
| D8 | Zasady i dane prototypów pochodzą z kodu systemu. Statystyki obu przeciwników są przykładowe, a przeciwnicy nie używają Reakcji | Dane odświeża `lib/zbuduj-dane.mjs` |
| D9 | Kroje, ryciny, obrazy i ikony mają otwarte licencje. Spis jest w `docs/ui/prototypy/LICENCJE.txt` | Usunąć `fonts/` i `obrazy/` |
| D10 | Usunąłem pliki pierwszego batcha, żeby nie mieszały się z nowymi | `git checkout bae4be4 -- docs/ui/prototypy` |
| D11 | Feniks jest znakiem systemu. Przerysowałem go na wektor `docs/ui/logo/feniks.svg`, oryginał leży obok | Podmienić plik wektorowy |
| D12 | Hybrydy nie mają ilustracji, rycin, portretów, run ani ikon. Klimat robią krój pisma, żelazo, farba i feniks. Tekstury są wygenerowane | Nie dotyczy |
| D13 | Karta w prototypach 6 i 7 ma osiem zakładek i zawartość z `character-sheet.hbs`. Kolejność i segmenty są tylko w osobnym oknie licznika. „Edycja NPC”, menu narzędzi, drzewko talentów oraz kreatory manewrów i magii nie mają prototypu | Dostały styl przy wdrożeniu |
| D14 | Styl jest w jednym nowym arkuszu `styles/gahla.css`, a stare dwa arkusze zniknęły. Układ okien narzędzi został, zmienił się wygląd | `git checkout bae4be4 -- gahla-resurrected/styles gahla-resurrected/templates gahla-resurrected/system.json` |
| D15 | Karta nie pokazuje portretu; zmiana awatara jest w menu Narzędzia (U4) | Dodać obraz w `character-sheet.hbs` |
| D16 | Wydania 0.15.0-beta nie ma jeszcze w GitHub Releases, a adres pobierania w `system.json` już na nie wskazuje | Opublikować wydanie po akceptacji |
| D17 | Wygląd sprawdzony w przeglądarce na prawdziwym kodzie systemu i atrapie Foundry, nie w samym Foundry | Obejrzeć kartę, atak, czar i tracker w Foundry V14 |

# Etap 3: testy i symulacje

Wyniki i uzasadnienia są w `docs/symulacje/RAPORT.md`, narzędzia w `narzedzia/`. Decyzje P21–P31 są w systemie od wersji 0.14.0-beta, a P32–P41 od 0.15.0-beta.

## Rozstrzygnięte

| Nr | Decyzja | Stan |
|---|---|---|
| P21 | ZR przeciwników rośnie o 2 co poziom zamiast o 5 | Wdrożone. Wojownik na 11. poziomie: z 51% na 100% wygranych |
| P22 | Broń +1k10 na Tierach 2–4, jeśli P21 nie wystarczy | **Niewdrożone, bo P21 wystarczył.** Wojownik wygrywa z dwoma Żołnierzami 94%–100% na każdym poziomie |
| P23 | Mnożnik Bestii zostaje 1,5 | Bez zmian |
| P24 | Bez premii startowej dla Półmaga i Kapłana | Bez zmian |
| P25 | Mnożnik dzienny Vampirsa zostaje 0,5 | Bez zmian |
| P26 | „Śmiertelne” od stosunku 2,5, Boss ×7 | Wdrożone |
| P27 | Rozmach Olbrzyma, Uderzenie Tarczą i Grad Strzał działają w kodzie, reszta oznaczona przy zakupie | Wdrożone. Znak „Rozstrzyga MG” ma każdy talent, którego system nie liczy, także spoza walki |
| P28 | Złożoność czaru ogranicza ranga Umiejętności Magicznych albo Modlitwy | Wdrożone |
| P29 | Średnio 100 EXP za sesję plus dodatki | Symulacja liczy 100 EXP za sesję, osobno od poziomów (P32) |
| P30 | Czary dalej omijają Obronę, a efekty wymagają nieudanego testu odporności celu | Bez zmian |
| P31 | Kreator przy broni dwuręcznej zostawia tylko ją | Wdrożone |
| P32 | Mała progresja to EXP wydawany między sesjami, duża to poziomy przyznawane przez MG za kamień milowy | Wdrożone. Poziom zmienia tylko MG, także całej drużynie naraz w panelu sesji. Symulacja liczy sesje i poziomy osobno |
| P33 | Limit cech wynosi 5 | Bez osobnej reguły. Obowiązuje limit z Tieru, który system już miał: 1, 4, 7 i 11 (P51) |
| P34 | Koszty rozwoju bez zmian | Bez zmian |
| P35 | Kreator nie uprzedza o konsekwencjach | Wdrożone. Zniknęło też zdanie o broni dwuręcznej z wersji 0.14 |
| P36 | Bazowo jeden rzut na cechę, ale sposób wybiera MG | Wdrożone jako ustawienie świata: jeden rzut, 7–20 rzutów do przydzielenia, rozdział punktów, wartości ustalone z MG albo wybór gracza |
| P37 | Efekt czaru zazwyczaj nie wchodzi, zależy od czaru i efektu | Wdrożone. Efekt wchodzi po nieudanym teście celu, a MG może na karcie czaru ustawić wyjątek dla każdego stanu osobno |
| P38 | EXP można zbierać na droższe talenty albo wydać od razu | System już tak działał. Doszedł test, opis na karcie i porównanie obu sposobów w symulacji |
| P39 | Można rozwijać każdą cechę, nie tylko używaną | Wdrożone. Namiestnik Światła i Kultysta nie mogli rozwijać ZR, teraz mają przyrost +1 |
| P40 | Nowe umiejętności za EXP, jeśli postać spełnia wymagania, na przykład archetyp albo nauczyciela | Wdrożone. Archetyp był sprawdzany, doszedł wymóg nauczyciela |
| P41 | Zasady rozwoju tylko dla postaci graczy | Wdrożone |
| P51 | Limit rozwoju jednej cechy zależy od Tieru | Bez osobnego limitu 5, szczegóły niżej |
| P53 | Namiestnik Światła i Kultysta zachowują przyrost ZR +1 | Już tak jest w systemie. Almanach podaje jeszcze „ZR 0 (+0)” i wymaga poprawki poza tym repozytorium |

### Korekta numerów P32–P41

Odpowiedzi P32–P41 dotyczyły innej listy pytań niż ta, która była tu zapisana pod tymi numerami. Obowiązuje treść odpowiedzi, a nie numer:

- **P33** to limit cech 5, a nie limit złożoności czaru.
- **P35** oznacza, że kreator nie uprzedza o konsekwencjach. Nie jest odpowiedzią na pytanie o miecz i łuk.
- **P37** dotyczy efektów czarów, a nie ogłuszenia po Uderzeniu Tarczą.
- **P36 i P38–P41** też czytam według treści.

Na podstawie tych numerów **nic się nie zmieniło** w Gradzie Strzał, broni dwuręcznej ani w walkach z Bossem. Dawne pytania wracają niżej z nowymi numerami.

## Do sprawdzenia po wdrożeniu

Każde pytanie ma już działające rozwiązanie i czeka na decyzję właściciela. W nawiasie jest dawny numer. P45 i P46 zamknęły zasady, opis jest pod tabelą.

| Nr | Pytanie | Co wybrałem | Jak zmienić |
|---|---|---|---|
| P42 (P32) | Ile sesji zwykle mija między poziomami? To założenie symulacji, a nie zasada gry | 2 sesje. Raport pokazuje też 1 i 3 | `SESJE_NA_POZIOM` w `narzedzia/silnik/bohaterowie.mjs` |
| P43 (P33) | Jaki limit złożoności czaru ma postać bez Umiejętności Magicznych albo Modlitwy? | 5, tak jak na pierwszej randze. Almanach liczy limit z rangi talentu i pomija postać bez niego | `spellCostRank` w `module/talent-eligibility.mjs` |
| P44 (P35) | Zestaw „miecz i łuk” zostawia na starcie sam łuk, także Erusaninowi z czterema rękami. Czy o to chodziło? | Tak, zgodnie z P31. Almanach mówi jednak, że Erusanin z drugą rangą Czterech Rąk (T3) obok broni dwuręcznej może używać innych przedmiotów. O starcie gry nic nie mówi | `startingWeapons` w `module/creator.mjs` |
| P47 (P38) | „Test Uniku” przeciw Gradowi Strzał na obszar: co się rzuca? | Zwykły test ZR, bez kosztu Reakcji. Porażka to 3k10 bez premii broni. Almanach zna Unik tylko jako Reakcję za 1–4 segmenty i nie mówi, jak się go testuje | `handleHail` w `module/wiele-celow.mjs` |
| P48 (P39) | Grad Strzał prawie nie zmienia wyniku walki, bo Utrudnienie zjada to, co daje drugi cel. Wzmocnić? | Bez zmian. Propozycja: zdjąć Utrudnienie od T3 | `arrowHail` w `module/wiele-celow.mjs` |
| P49 (P40) | Broń dwuręczna przegrywa z resztą: na 8. poziomie bez innych talentów topór dwuręczny daje 39% wygranych, miecz półtoraręczny 83%, a miecz z tarczą 89%. Wzmocnić? | Bez zmian. Propozycja: koszt ataku niższy o 1 segment | `delay` broni w `module/content.mjs` |
| P50 (P41) | Na 11. poziomie walka z Bossem trwa około 20 rund, a co czwarta nie kończy się w 25. Drużyna prawie nigdy nie przegrywa. Skrócić? | Bez zmian. Propozycja: Pula Ran Bossa ×2,5 zamiast ×3 | `wounds_multiplier` w `data/bestiary_tags.json` |
| P52 | Czytanie/Pisanie wymaga nauczyciela, a nauczyciel obniża koszt o połowę, więc ten talent zawsze kosztuje połowę. Czy tak ma być? | Tak | `teacherRequirement` w `module/automation-rules.mjs` |

### P45 i P46: rozstrzygnięte przez zasady

| Nr | Co mówią zasady | Co jest w systemie |
|---|---|---|
| P45 | Almanach, „Manewry i aspekty”: przy Zamaszystym „każdy dodatkowy cel wymaga osobnego testu Trafienia, ma osobną lokację, Pancerz, Aurę i Barierę”. Opis Gradu Strzał: „jeden test trafienia z Utrudnieniem” | Od 0.15.1-beta Zamaszysty rzuca osobno na każdy cel. Wcześniej miał jeden wspólny rzut. Grad Strzał bez zmian. Kwestie, których zasady nie rozstrzygają, to P56 i P57 |
| P46 | Talent: „trafiony testuje Odp. Fizyczną, porażka Oszołomienie”, „Sukces z Bonusem dodatkowo Powala”. Aspekt Powalający: „po nieudanym teście Odporności Fizycznej” | Tak działało już wcześniej, więc kod się nie zmienił. Oba stany wchodzą po nieudanym teście |

Wpływ na siłę klas mieści się w błędzie próby: w badaniu `sila` (2880 walk na kodzie przed zmianą i po niej) Wojownik wygrywa 63% walk zamiast 65%, a pozostałe klasy różnią się o mniej niż 1 punkt procentowy. Tabele w `docs/symulacje/` opisują nadal wersję 0.15.0-beta.

| Nr | Nowe pytanie do właściciela | Jak jest teraz | Jak zmienić |
|---|---|---|---|
| P56 | Czy osobny test przeciw dodatkowemu celowi Zamaszystego daje własne Punkty Bonusowe, stany z Manewru (na przykład Powalenie) i rzut na Pecha przy krytycznej porażce? | Nie, wszystko to dotyczy tylko głównego celu, jak przed zmianą | `bonusPoints` i `failureHtml` w `rollAttack` oraz `shared` przy stanach w `module/documents.mjs` |
| P57 | Jak zaokrąglać połowę obrażeń dodatkowego celu? Almanach pisze wprost, że to sprawa nierozstrzygnięta | W górę, jak przed zmianą | `share` w `rollDamageAgainst`, `module/documents.mjs` |

### P51: limit rozwoju jednej cechy

**Wniosek: osobny limit 5 jest zbędny i kolidował z istniejącą regułą, więc go usunąłem.** System ma już limit zależny od Tieru i to on obowiązuje.

| Tier | Poziomy | Ile razy można rozwinąć jedną cechę | Z dodatkowym limitem 5 |
|---|---|---|---|
| 1 | 1 | 1 | 1 |
| 2 | 2–4 | 4 | 4 |
| 3 | 5–7 | 7 | 5 |
| 4 | 8–11 | 11 | 5 |

- **Almanach mówi to samo co kod** (rozdział „Rozwój”, „EXP i rozwój statystyk”, wydanie zgodne z 0.12.41-beta): „Limity wykupień jednej cechy za EXP: T1 = 1, T2 = 4, T3 = 7, T4 = 11 (wartości kumulatywne, osobno dla każdej cechy). W danym Poziomie wolno kupić wiele pakietów po 50 EXP, o ile postać ma EXP i żadna rozwijana cecha nie przekroczy limitu aktualnego Tieru. Zakupy z wcześniejszych Tierów pozostają policzone”.
- **Gdzie to jest w kodzie:** `statUpgradeLimit` w `module/rules.mjs`, bez zmian od wersji 0.12.44. Pilnuje go zakup rozwoju (`growthOffer` i `growthUpdate` w `module/automation-rules.mjs`), także przez Web Studio, a Audyt buildu zgłasza przekroczenie. Panel sesji pokazuje graczowi limit.
- **Skąd takie liczby:** limit zawsze równa się najwyższemu poziomowi danego Tieru.
- **Co zmieniał limit 5:** nic na Tierach 1 i 2. Na Tierze 3 odbierał 2 rozwinięcia, na Tierze 4 aż 6, a awans na Tier 4 nie dawał już żadnego nowego. Przykład z kodu: Bojownik z przyrostem SF +7 miałby na Tierze 4 najwyżej 98 SF zamiast 140.
- **Dowód na piątkę:** ani kod, ani zasady rozwoju w Almanachu nie mają limitu 5 dla cech. Limit 5 dotyczy złożoności czaru na Tierze 1, a to według korekty nie jest ta reguła.
- **Historia:** limit 5 wprowadziłem w commicie `9a7011e` tylko na podstawie odpowiedzi P33. Był na tym branchu krótko i nie trafił do main ani do wydania.

## Dla współtwórcy: tylko oznaczone

- **U10.** Vampirs i Therianin zaczynają grę w słabszej postaci: w dzień i w formie ludzkiej. Czy tak ma wyglądać ich pierwsza scena?
- **U11.** Pionier to Krasnolud Półmag z najniższym UM ze wszystkich Ścieżek Półmaga i wygrywa 11% walk. Czy ma być świadomie „magiem bez magii”?

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć |
|---|---|---|
| D18 | Silnik uruchamia prawdziwy kod systemu na atrapie Foundry, zamiast liczyć zasady drugi raz | Nie dotyczy |
| D19 | Wyniki surowe leżą w repozytorium (około 1 MB), żeby po zmianie zasady było z czym porównać | Usunąć `docs/symulacje/wyniki/` |
| D20 | Bohater odpada, gdy ma tyle Ran, ile ŻYW, a walka bez zwycięzcy kończy się po 25 rundach | Limit `rundy` w `narzedzia/silnik/walka.mjs` |
| D21 | Boty nie używają Punktów Losu, Sekwencji, dwóch broni ani tagów przeciwników | Rozbudować `narzedzia/silnik/walka.mjs` |
| D22 | Przeciwnicy z generatora zostają przy limicie czaru z Tieru, bo nie kupują talentów | `spellCostRank` w `module/talent-eligibility.mjs` |
| D23 | Czar zapisany wcześniej ponad nowy limit nie znika, ale nie da się go rzucić bez wyższej rangi | Nie dotyczy |
| D24 | Boty inaczej niż poprzednio wyceniają leczenie i Bariery oraz używają Zamaszystego, więc wyników magów i Wojownika nie da się porównać co do punktu ze starym raportem | Nie dotyczy |
| D25 | Poziom może zmienić tylko MG. Wcześniej mógł też właściciel postaci | `changeLevel` w `module/progression118.mjs` i `registerDevelopmentHooks` w `module/development-ledger.mjs` |
| D26 | Domyślnie gracz ma tylko jeden rzut na cechę. Rozdział punktów i ręczne wpisywanie, dotąd zawsze dostępne, włącza MG | Ustawienie świata „Cechy startowe graczy” |
| D27 | Wymóg opisowy, na przykład „historia” przy Rzemieślniku, potwierdza kupujący za zgodą MG, bo system nie umie go sprawdzić | `teacherRequirement` w `module/automation-rules.mjs` |
| D28 | Podpowiedź nagrody za sesję to 100 EXP zamiast 50 | `SESSION_XP` w `module/development-ledger.mjs` |
| D34 | Przerzut z talentu (Doświadczony Wojak) dotyczy głównego testu Zamaszystego. Test przeciw dodatkowemu celowi przerzuca się Punktem Losu z jego karty | `lastRoll` i `fateButton` w `rollAttack` |

# Etap 4: samouczek HTML

## Do decyzji właściciela

| Nr | Pytanie | Moja propozycja | Jak jest teraz |
|---|---|---|---|
| P54 | Gdzie gracz ma znaleźć samouczek? | Dodać go do systemu i otwierać przyciskiem przy tworzeniu postaci | Osobny plik w `docs/samouczek/`, poza paczką dla Foundry |
| P55 | Czy startowa postać może mieć Obronę 0? Kobieta Czarny Rycerz z SF poniżej 50, Młotem Dwuręcznym i Średnią Zbroją ma kary większe niż cała Obrona | Zostawić, ale opisać w Almanachu, że Obrona nie spada poniżej 0 | System zatrzymuje Obronę na 0, a kreator o tym nie mówi, zgodnie z P35 |

## Dla współtwórcy: tylko oznaczone

- W samouczku występują Bram Kruk i bezimienny Zbój, a sześć rozdziałów otwierają krótkie wstępy: ucieczka przez mur, starcie, zima. Celowo nie ma w nich miejsc, rodów ani bóstw ze świata Gahli. Można je podmienić w `docs/samouczek/zrodlo/samouczek.html` (akapity z klasą `kronika`).

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć lub zmienić |
|---|---|---|
| D29 | Samouczek to jeden plik działający bez internetu. Zasady i liczby są wstawiane z kodu systemu, a test pilnuje, żeby plik był aktualny | Po zmianie zasad: `node narzedzia/samouczek.mjs` |
| D30 | Doszedł krótki rozdział o ciosie i Ranach, bo bez niego nie widać, po co są segmenty i Żywotność | Usunąć sekcję `r-cios` i jej pytania |
| D31 | Vampirs, Therianin i specjalne Ścieżki są tylko wspomniane, a po bóstwo i Źródło Mocy samouczek odsyła do kreatora w Foundry | Dane w `narzedzia/samouczek.mjs`, kroki w `samouczek.js` |
| D32 | Przeciwnik w ćwiczeniu to Bestia / Brutal z kategorii elity na 1. Poziomie. Używa Ran jak bohater, więc nowy gracz uczy się jednego sposobu liczenia | `kategoria` w `narzedzia/samouczek.mjs` |
| D33 | W ćwiczeniu walki Punkty Bonusowe idą zawsze w dodatkowe kości. Inne wydatki opisuje rozdział o ciosie | `punktyBonusowe` w `samouczek.js` |
