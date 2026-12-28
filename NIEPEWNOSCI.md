# Niepewności i pytania do weryfikacji

Etapy 1–7. Numery K, W, S i N odsyłają do `docs/audyt/AUDYT-ETAP-1.md`. Najnowsze decyzje i pytania są na końcu, w etapie 7.

## Najpierw: czego potrzebuję

- **M1. Kreator Zdolności HTML: zamknięte.** To ta sama treść co kreator w Foundry, więc wystarczy ten z systemu. Almanach jest na stronie Gahla Web Studio (`/almanach.html`). Sprawdziłem w nim tylko fragmenty potrzebne przy konkretnych punktach, a nie całość.
- **M2. Wiedza z poprzednich gier i research: zamknięte.** Nie ma dodatkowych notatek.

## Pytania o mechanikę

| Nr | Pytanie | Moja propozycja | Stan teraz |
|---|---|---|---|
| P1 (K1) | Czy Runa Obrażeń i Runa Elementu mają dawać +1k10? | Tak | **Zrobione w 0.16.0-beta** |
| P2 (K2) | Które talenty bez działania automatyzować, a które usunąć lub przepisać? | Mistrza Bloku połączyć z Parowaniem tarczą. Oburęczny: propozycja w P58 | **Zrobione w 0.17.0-beta**, Magiczne Manewry w 0.18.0-beta, Krok Widma w 0.19.0-beta. Liczby i odczytanie opisów: P62–P66, zatwierdzone |
| P3 (K3) | Czy czar jako Reakcja ma być dostępny wcześniej? | Zdjąć wymóg OP 4 i pobierać stałe 4 segmenty, a siłę ograniczać samą Złożonością | **Zamknięte, bez zmian.** Czar jako Reakcja ma być nagrodą dla lepiej wyszkolonych magów |
| P4 (K4) | Czy rzucający ma automatycznie stać się źródłem Przerażenia? | Tak | **Zrobione w 0.17.0-beta.** Zdjęcie stanu czyści źródło |
| P5 (W1, W2) | Czy ciężka broń ma stałe −25 Obrony także przy SF od 50? Czy premia metalu zostaje przy karze zbroi? | Przyjąć README: przy SF od 50 brak kary. Premię metalu zachować | **Zrobione w 0.17.0-beta.** SF od 50 bez kary, 40–49 −10, poniżej 40 −25. Premia metalu zostaje |
| P6 (W3, S12) | Czy Fach kowala run ma dawać +1 Pancerza, a Metal Antymagiczny obrażenia fizyczne? | Tak, oba zgodnie z opisem | **Zrobione w 0.17.0-beta.** |
| P7 (W4, N6) | Czy niesprawna noga ma zawsze dawać połowę ruchu? Czy broń palna zostaje w systemie? Czy pazury mają ranić jak broń sieczna? | Połowa ruchu: tak. Pazury: tak. Broń palną ukryć do czasu dodania broni | **Zrobione w 0.19.0-beta.** Każda Trwała Rana nogi od 61 wzwyż daje połowę ruchu, pazury ranią jak broń sieczna. Broń palna **zostaje** w tabelach Ran: przyda się, gdy dojdą bronie palne |
| P8 (W5) | Czym zastąpić „test Uniku” przy atakach obszarowych? | Zwykłym testem ZR | **Zatwierdzone:** zwykły test ZR. Opisy mówią teraz „test ZR” |
| P9 (W6) | Jak leczenie, Bariera i „+1 Rana” działają na HP? | 1 Rana = 5 HP u Płotki i 10 HP u Żołnierza, bo tyle HP daje im 1 ŻYW | **Zrobione w 0.17.0-beta.** Nie ma stałego przelicznika, wszystko zależy od Żywotności: 1 Rana = tyle HP, ile cel ma ŻYW. Całość w `module/rany-hp.mjs` |
| P10 (S1) | Akrobatyczny Unik: +8 za segment czy cyfra dziesiątek ZR? | +8, tak samo mają przeciwnicy | Opis zmieniony na +8 |
| P11 (S2) | Czy Szok ma przerywać tylko Akcję Długą? | Tak | Opis zmieniony, by mówił to, co robi kod |
| P12 (S7) | Czy strefy Kapłana mają wymagać przygotowania rundę wcześniej? | Pozwolić opłacić je Akcją Długą | **Zrobione w 0.17.0-beta.** Dotyczy Sanktuarium Eruela i Ostoi Wędrowca |
| P13 (S8) | Jaka zniżka po Sekwencji z 3 ruchów? | Taka jak po 2 | **Zamknięte, bez zmian.** Zniżka po 2 i po 4 ruchach jest zgodna z zamysłem systemu |
| P14 (S9, S10) | Czy nadmiar Penetracji (+5 za punkt) i omijanie Pancerza przez kość Mnicha są zamierzone? | Pierwsze tak i opisać w tutorialu. Drugie zmienić, by Pancerz działał | Kość Mnicha: **Zrobione w 0.17.0-beta.** Nadmiar Penetracji działa jak dotąd i czeka na opis w samouczku |
| P15 (S11) | Jaka Odporność broni przed Światłem, Cieniem i Szokiem? | Jedna na stan, niezależnie od źródła | **Zrobione w 0.19.0-beta.** Przerażenie: Psychiczna. Ślepota: Duchowa. Szok: Magiczna |
| P16 (S13) | Czym mają się wyróżniać Włócznia, Maczuga i Młot Bojowy? | Włóczni dać zasięg, Maczudze zdjąć karę | **Zrobione w 0.19.0-beta.** Włócznia ma zasięg +2 m, Maczuga nie jest Nieporęczna. Młot Bojowy bez zmian |
| P17 (N2) | Czy zmienić nazwę talentu Szybki, skoro daje Obronę? | Tak, np. „Czujny” | Bez zmian |
| P19 | Czy Niziołek ma być odcięty od talentów rasowych „wszyscy”? Opis mówi, że są dla każdej rasy | Zostawić wyjątek i dopisać go w kreatorze | **W toku.** Talenty „wszyscy” mają zostać przypisane do ras. Propozycja jest niżej, w etapie 8. Do decyzji Niziołek ma tylko swoje cztery talenty |
| P20 | Jak działają Sekwencje w częściowej formie Therianina? Opis Walki Wręcz mówi, że to nierozstrzygnięte | Dozwolone, bo forma zachowuje cechy ludzkie | **Zatwierdzone:** tak, może używać Sekwencji |

## Dla współtwórcy: tylko oznaczone, nic nie zmieniałem

Aktualne pytania ze wszystkich etapów, gotowe do wysłania, są w `docs/PYTANIA-DO-WSPOLTWORCY.md`. Znak ★ z numerem oznacza pytanie, które czeka na odpowiedź, tutaj i w plikach systemu.

**Nazwy zostają na razie bez zmian**, ustalimy je później. Dotyczy to także P17.

- ★3 **P18.** Nazwy metali „(Rhasdar?)” i „(Adamantyt?)” mają znaki zapytania. Jakie są ostateczne?
- ★1 **Rasa krwiopijców** występuje jako Vampir, Vampirsi, Vampirs i Wampir. Która forma jest właściwa?
- ★2 **Bóstwo** zapisane jest jako Zolaan i Zolan. Która forma jest właściwa?
- ★5 **Pamięć Krwi** ma cztery rangi, ale opis nie rozróżnia ich działania.
- ★4 **Kevru i Lud Stali** są w danych jako rasy niegrywalne. Czy mają być widoczne dla graczy?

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
| U2 | Czy szansa trafienia ma być widoczna przed atakiem i przed Reakcją? Prototypy ją pokazują | **Zrobione w 0.20.0-beta.** Okno ataku i okno obrony pokazują Próg i szansę, a MG może je ukryć graczom |
| U3 | Czy licznik inicjatywy ma być oknem tylko dla MG? Dziś otwiera go też gracz i może rozliczać własną postać | **Zrobione w 0.17.0-beta.** Licznik jest oknem MG, a gracz ma na karcie własny panel walki. Oba pokazują ten sam stan na żywo |
| U4 | Czy gracz ma móc wstawić na kartę własny portret? Hybrydy nie mają na niego miejsca | Nie na karcie. Portret i token zostają w ustawieniach Foundry |
| U8 | Karta pokazuje otrzymane Rany, na przykład 3/9, tak jak obecna wersja. Czy woleć pozostałą Żywotność, na przykład 6/9? | Otrzymane Rany, jak dotąd |
| U9 | Zakładka „Magia / Cuda” nazywa się w prototypie „Magia”, a „Efekty” mają nazwę zamiast samej ikony. Tak zostawić? | Tak |

## Dla współtwórcy: tylko oznaczone

- **U5.** Nieaktualne, dotyczy tylko prototypów. Radko, Herszt i Zbój, zdania kroniki oraz zdania o feniksie na końcu walki to treści zastępcze. Nie trafią do systemu bez zgody współtwórcy.
- **U6.** Nieaktualne: godło na karcie jest zawsze czarne, a krwią napełnia się papirus (D58). W hybrydach feniks gaśnie razem z Żywotnością, a po śmierci bohatera zostaje popiół. Czy to pasuje do znaczenia feniksa w świecie, skoro feniks zwykle się odradza?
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
| D17 | Wygląd sprawdzony w przeglądarce na prawdziwym kodzie systemu i atrapie Foundry, nie w samym Foundry | Obejrzeć kartę, atak, czar i tracker w Foundry V14. Czeka na dostęp do komputera |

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
| P42 (P32) | Ile sesji zwykle mija między poziomami? | **Zamknięte.** Poziom to kamień milowy zależny od postępu fabuły, więc nie ma średniej. Symulacje pokazują warianty 1, 2 i 3 sesji | `SESJE_NA_POZIOM` w `narzedzia/silnik/bohaterowie.mjs` |
| P43 (P33) | Jaki limit złożoności czaru ma postać bez Umiejętności Magicznych albo Modlitwy? | **Rozstrzygnięte: bez talentu nie tworzy się ani nie rzuca czarów.** Można używać zwojów po udanym teście UM albo WIA. Złożoność zależy od rangi talentu, nie od Tieru postaci. Zrobione w 0.19.0-beta | `spellCostRank` w `module/talent-eligibility.mjs` |
| P44 (P35) | Zestaw „miecz i łuk” zostawia na starcie sam łuk, także Erusaninowi z czterema rękami. Czy o to chodziło? | **Rozstrzygnięte:** do broni dwuręcznej dochodzi schowany Sztylet, do łuku 12 strzał, do kuszy 12 bełtów. Zrobione w 0.19.0-beta | `startingWeapons` w `module/creator.mjs` |
| P47 (P38) | „Test Uniku” przeciw Gradowi Strzał na obszar: co się rzuca? | **Zatwierdzone:** zwykły test ZR, bez kosztu Reakcji. Porażka to 3k10 bez premii broni | `handleHail` w `module/wiele-celow.mjs` |
| P48 (P39) | Grad Strzał prawie nie zmienia wyniku walki, bo Utrudnienie zjada to, co daje drugi cel. Wzmocnić? | **Zrobione w 0.19.0-beta:** od T3 bez Utrudnienia | `arrowHail` w `module/wiele-celow.mjs` |
| P49 (P40) | Broń dwuręczna przegrywa z resztą. Czy wystarczy aspekt „Użycie obu rąk”? | Koszt broni bez zmian. Wynik 39% był zaniżony, bo boty nie znały tego aspektu; pomiar w etapie 5 | `delay` broni w `module/content.mjs` |
| P50 (P41) | Czy skrócić walkę z Bossem na 11. poziomie? | **Tak, od 0.16.0-beta Pula Ran ×2,5 zamiast ×3.** Walka trwa średnio 16 rund zamiast 21, a w 25 rundach nie kończy się 9 z 96 walk zamiast 26. Drużyna nie przegrała żadnej | `wounds_multiplier` w `data/bestiary_tags.json` |
| P52 | Czytanie/Pisanie wymaga nauczyciela, a nauczyciel obniża koszt o połowę, więc ten talent zawsze kosztuje połowę. Czy tak ma być? | **Zatwierdzone:** tak | `teacherRequirement` w `module/automation-rules.mjs` |

### P45 i P46: rozstrzygnięte przez zasady

| Nr | Co mówią zasady | Co jest w systemie |
|---|---|---|
| P45 | Almanach, „Manewry i aspekty”: przy Zamaszystym „każdy dodatkowy cel wymaga osobnego testu Trafienia, ma osobną lokację, Pancerz, Aurę i Barierę”. Opis Gradu Strzał: „jeden test trafienia z Utrudnieniem” | Od 0.15.1-beta Zamaszysty rzuca osobno na każdy cel. Wcześniej miał jeden wspólny rzut. Grad Strzał bez zmian. Kwestie, których zasady nie rozstrzygają, to P56 i P57 |
| P46 | Talent: „trafiony testuje Odp. Fizyczną, porażka Oszołomienie”, „Sukces z Bonusem dodatkowo Powala”. Aspekt Powalający: „po nieudanym teście Odporności Fizycznej” | Tak działało już wcześniej, więc kod się nie zmienił. Oba stany wchodzą po nieudanym teście |

Wpływ na siłę klas mieści się w błędzie próby: w badaniu `sila` (2880 walk na kodzie przed zmianą i po niej) Wojownik wygrywa 63% walk zamiast 65%, a pozostałe klasy różnią się o mniej niż 1 punkt procentowy. Tabele w `docs/symulacje/` opisują nadal wersję 0.15.0-beta.

| Nr | Nowe pytanie do właściciela | Jak jest teraz | Jak zmienić |
|---|---|---|---|
| P56 | Czy osobny test przeciw dodatkowemu celowi Zamaszystego daje własne Punkty Bonusowe, stany z Manewru i rzut na Pecha? | **Rozstrzygnięte:** nie, wszystko to dotyczy tylko głównego celu. Tak było i zostaje | `bonusPoints` i `failureHtml` w `rollAttack` oraz `shared` przy stanach w `module/documents.mjs` |
| P57 | Jak zaokrąglać połowę obrażeń dodatkowego celu? Almanach pisze wprost, że to sprawa nierozstrzygnięta | **Zatwierdzone:** w górę | `share` w `rollDamageAgainst`, `module/documents.mjs` |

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

- **U10.** **Zamknięte:** tak ma być. Vampirs i Therianin zaczynają grę w słabszej postaci: w dzień i w formie ludzkiej. Czy tak ma wyglądać ich pierwsza scena?
- ★6 **U11.** Pionier to Krasnolud Półmag z najniższym UM ze wszystkich Ścieżek Półmaga i wygrywa 11% walk. Czy ma być świadomie „magiem bez magii”?

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć |
|---|---|---|
| D18 | Silnik uruchamia prawdziwy kod systemu na atrapie Foundry, zamiast liczyć zasady drugi raz | Nie dotyczy |
| D19 | Wyniki surowe leżą w repozytorium (około 1 MB), żeby po zmianie zasady było z czym porównać | Usunąć `docs/symulacje/wyniki/` |
| D20 | Bohater odpada, gdy ma tyle Ran, ile ŻYW, a walka bez zwycięzcy kończy się po 25 rundach | Limit `rundy` w `narzedzia/silnik/walka.mjs` |
| D21 | Boty używają Manewrów, od 0.16.0-beta także z „Użyciem obu rąk”. Nie używają Punktów Losu, Sekwencji, dwóch broni ani tagów przeciwników | Rozbudować `narzedzia/silnik/walka.mjs` |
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
| P54 | Gdzie gracz ma znaleźć samouczek? | Przycisk w kreatorze postaci | **Zrobione w 0.16.0-beta** |
| P55 | Czy startowa postać może mieć Obronę 0? Kobieta Czarny Rycerz z SF poniżej 50, Młotem Dwuręcznym i Średnią Zbroją ma kary większe niż cała Obrona | Zostawić, ale opisać w Almanachu, że Obrona nie spada poniżej 0 | **Nieaktualne.** Od 0.17.0-beta kary za broń ciężką są mniejsze i żadna zwykła Ścieżka nie zaczyna z Obroną 0. Najniższa to 2: Therianin Mieszaniec z najmniejszą SF i ZR, Młotem Dwuręcznym i Średnią Zbroją |

## Dla współtwórcy: tylko oznaczone

- Nieaktualne: wstępy usunięte (D60). W samouczku występują Bram Kruk i bezimienny Zbój, a sześć rozdziałów otwierają krótkie wstępy: ucieczka przez mur, starcie, zima. Celowo nie ma w nich miejsc, rodów ani bóstw ze świata Gahli. Można je podmienić w `docs/samouczek/zrodlo/samouczek.html` (akapity z klasą `kronika`).

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć lub zmienić |
|---|---|---|
| D29 | Samouczek to jeden plik działający bez internetu, od 0.16.0-beta w paczce systemu (`gahla-resurrected/samouczek/`). Zasady i liczby są wstawiane z kodu systemu, a test pilnuje, żeby plik był aktualny | Po zmianie zasad: `node narzedzia/samouczek.mjs` |
| D30 | Doszedł krótki rozdział o ciosie i Ranach, bo bez niego nie widać, po co są segmenty i Żywotność | Usunąć sekcję `r-cios` i jej pytania |
| D31 | Vampirs, Therianin i specjalne Ścieżki są tylko wspomniane, a po bóstwo i Źródło Mocy samouczek odsyła do kreatora w Foundry | Dane w `narzedzia/samouczek.mjs`, kroki w `samouczek.js` |
| D32 | Przeciwnik w ćwiczeniu to Bestia / Brutal z kategorii elity na 1. Poziomie. Używa Ran jak bohater, więc nowy gracz uczy się jednego sposobu liczenia | `kategoria` w `narzedzia/samouczek.mjs` |
| D33 | W ćwiczeniu walki Punkty Bonusowe idą zawsze w dodatkowe kości. Inne wydatki opisuje rozdział o ciosie | `punktyBonusowe` w `samouczek.js` |

# Etap 5: runy, talenty, Boss i dwie bronie

## Do decyzji właściciela

### P58: kara za dwie bronie i talent Oburęczny

**Wdrożone w 0.17.0-beta z karą −20.** Almanach podaje, co talent poprawia, ale nie podaje kary, którą zdejmuje. Szczegóły wykonania: D40 i D41.

**Zasada:** atak dwiema brońmi to jeden atak i jeden test trafienia.

- Pula to wszystkie kości pierwszej broni i połowa kości drugiej, w górę.
- Koszt to koszt pierwszej broni i połowa kosztu drugiej, w górę. Druga broń zawsze kosztuje co najmniej 1 segment.
- **Bez talentu: −20 do trafienia.**
- T1: bez kary. T2: druga broń tańsza o 1 segment. T3: tańsza o 2 i +10 do trafienia. T4: +20 zamiast +10. To już jest w Almanachu.
- Bez Chwytu Tytana, tak jak dotąd, tylko bronie lekkie i szybkie.

**Skąd te liczby.** W systemie każda broń daje około 3,1 obrażeń na segment w cel bez pancerza. Połowa kości za połowę kosztu trafia w tę samą wartość. Spodziewane obrażenia na segment przy Progu 55 (Wojownik bez talentów przeciw Żołnierzowi):

| Atak | Kości / koszt | Pancerz 0 | Pancerz 2 | Pancerz 4 |
|---|---|---|---|---|
| Sztylet | 3k10 / 4 | 3,18 | 1,66 | 0,52 |
| Długi Miecz | 5k10 / 6 | 3,13 | 2,12 | 1,11 |
| Dwuręczny Miecz | 8k10 / 9 | 3,09 | 2,42 | 1,75 |
| 2 × Sztylet, kara 10 | 5k10 / 6 | 2,58 | 1,75 | 0,93 |
| **2 × Sztylet, kara 20** | 5k10 / 6 | 2,03 | 1,38 | 0,74 |
| 2 × Sztylet, kara 30 | 5k10 / 6 | 1,48 | 1,02 | 0,56 |
| 2 × Sztylet, T1 | 5k10 / 6 | 3,13 | 2,12 | 1,11 |
| 2 × Sztylet, T2 | 5k10 / 5 | 3,75 | 2,54 | 1,33 |
| 2 × Sztylet, T3 | 5k10 / 5 | 4,41 | 2,98 | 1,55 |
| 2 × Sztylet, T4 | 5k10 / 5 | 5,07 | 3,42 | 1,77 |
| 2 × Długi Miecz, T1 | 8k10 / 9 | 3,09 | 2,42 | 1,75 |
| 2 × Długi Miecz, T4 | 8k10 / 7 | 5,39 | 4,21 | 3,03 |

- **Dlaczego 20:** przy karze 10 dwa sztylety już bez talentu biją jeden, gdy cel ma Pancerz 2. Przy 30 nikt nie spróbuje.
- **T1 zrównuje** dwie bronie z jedną większą: dwa sztylety z Długim Mieczem, dwa Długie Miecze z Dwuręcznym.
- **Uwaga na T3 i T4:** dają o 40–75% więcej obrażeń niż T1. Gdyby druga broń mogła być darmowa, sztylety na T4 miałyby 6,3 zamiast 5,1, dlatego proponuję minimum 1 segmentu.
- Sam procent wygranych tu nie pomaga: przeciw dwóm Żołnierzom nawet Wojownik z jednym sztyletem wygrywa 97% walk na 8. poziomie, bo ma tanie Parowanie.

Przeliczyć można poleceniem `node narzedzia/dwie-bronie.mjs`.

### Pozostałe pytania

| Nr | Pytanie | Co wybrałem | Jak zmienić |
|---|---|---|---|
| P59 | Co to jest „rodzaj broni” w Mistrzu Broni: pojedyncza broń (Długi Miecz) czy cała grupa (miecze)? | **Zatwierdzone.** Pojedyncza broń z katalogu, np. Długi Miecz albo Sztylet. Krótki Łuk i Długi Łuk to także osobne rodzaje. Tak samo wybiera się Broń Mnicha | `MASTER_KINDS` w `module/weapon-profiles.mjs` |
| P60 | Czy Łamacz Zbroi działa też z łukiem i kuszą, które mają cechę „2-ręczna”? | **Zatwierdzone.** Nie, tylko broń do walki wręcz. Generator przedmiotów też ma łuki osobno od broni dwuręcznej | `"Łamacz Zbroi"` w `module/effects-engine.mjs` |
| P61 | Kto jest „w ciężkiej zbroi”, gdy przeciwnik z generatora nie ma zbroi jako przedmiotu? | **Zrobione w 0.20.0-beta.** Liczy się średnia i ciężka zbroja, a u przeciwnika bez zbroi w ekwipunku Pancerz co najmniej 3 | `wearsSolidArmor` w `module/armor-rules.mjs` |

## P49: czy „Użycie obu rąk” wystarcza broni dwuręcznej

**W ataku tak, dlatego kosztu broni nie zmieniałem.** Boty używały wcześniej Manewrów, ale tego jednego aspektu nie: był w nich wyłączony. Wynik 39% był więc zaniżony.

Najlepszy sposób to chwyt oburącz z Szybkim i Celnym, opłaconymi dodatkowymi kośćmi. Wojownik bez innych talentów przeciw dwóm Żołnierzom, 160 walk na pole, błąd do około 8 punktów:

| Broń | Poz. 3: zwykły atak | Poz. 3: najlepszy Manewr | Poz. 8: zwykły atak | Poz. 8: najlepszy Manewr |
|---|---|---|---|---|
| Dwuręczny Topór Bojowy | 68% | 90% | 33% | 63% |
| Dwuręczny Miecz | 70% | 82% | 50% | 71% |
| Młot Dwuręczny | 67% | 72% | 33% | 51% |
| Halabarda | 76% | 91% | 54% | 83% |
| Miecz Półtoraręczny | 78% | 84% | 81% | 93% |
| Długi Miecz z tarczą | 89% | 93% | 92% | 92% |

- **Obrażenia na segment** rosną z tym Manewrem o około 35% dla Dwuręcznego Miecza i 50% dla topora. W ataku broń dwuręczna jest wtedy najlepsza.
- **Dlaczego dalej przegrywa solo na 8. poziomie:** topór kosztuje 10 segmentów z 11, więc nie zostaje nic na Parowanie. To broń dla kogoś, kogo osłania drużyna, a ten pomiar dotyczy bohatera samotnego.

## Decyzje, które podjąłem

| Nr | Decyzja | Jak zmienić |
|---|---|---|
| D35 | „Efekt na bonusie” Runy Elementu to test Odporności celu na stan żywiołu po trafieniu z Bonusem lub krytycznym, przyciskiem na karcie obrażeń. Dodatkowe cele Zamaszystego go nie testują, zgodnie z P56 | `runeCondition` w `module/documents.mjs` |
| D36 | Pula Ran Bossa zaokrągla się w górę | `woundMax` w `module/encounter-builder.mjs` |
| D37 | Szybki Refleks liczy też Unik i Parowanie z Kontroli Aury. Inna reakcja, na przykład czar, zużywa jedyną reakcję i nie daje drugiej. Boss ma nadal trzy reakcje | `reflexReaction` w `module/tracker-rules.mjs` |
| D38 | Gracz nie zmieni raz wybranej broni w Mistrzu Broni, może to zrobić MG | `module/mistrz-broni.mjs` |
| D39 | Tabele w `docs/symulacje/` opisują nadal wersję 0.15.0-beta i boty bez „Użycia obu rąk”. Nowe pomiary są tutaj i w poprawce na początku raportu | `npm run symulacje` w `narzedzia/` |

# Etap 6: dwie bronie, panel walki gracza i talenty

## Do decyzji właściciela

Wszystkie punkty z tej tabeli są rozstrzygnięte i działają w systemie.

| Nr | Pytanie | Co wybrałem | Jak zmienić |
|---|---|---|---|
| P62 | Magiczne Powidoki: co znaczy „ta sama szkoła”? | **Zatwierdzone.** Ten sam żywioł. Gdyby szkołą był cały Półmag, premia 2k10–5k10 działałaby przy każdym czarze. Liczy się poprzedni udany czar z tej walki | `spellElement` w `module/talenty-walki.mjs` |
| P63 | Chwyt Tytana i Oburęczny naraz: czy premie do trafienia i zniżki się sumują? | **Zatwierdzone.** Nie, liczy się wyższa. Przy sumowaniu dwa sztylety na T4 miałyby +40 | `dualProfile` w `module/dwie-bronie.mjs` |
| P64 | Zwierzęcy Szał: czym jest „test opanowania”? | **Zatwierdzone.** Testem Odporności Psychicznej. Szał rusza sam po przekroczeniu połowy maksymalnych Ran, a wyjść można udanym testem także powyżej tej granicy | `toggleRage` i `rageAfterWounds` w `module/talenty-walki.mjs` |
| P65 | Żelazne Natarcie: kto ma Ułatwienie? | **Zatwierdzone.** Wojownik w trakcie własnej Sekwencji, gdy sam broni się przed Powalaniem lub Pchnięciem. Talent nie ułatwia mu powalania innych | `resistanceAdvantage` w `module/talenty-walki.mjs` |
| P66 | Energia Krwi: czy 2–5 punktów obniża też Złożoność przed limitem rangi? | **Zatwierdzone.** Tak, działa jak Ryzyko. Rana wchodzi przy rzuceniu, bez Pancerza, Aury i Progów | `bloodEnergy` w `module/ability-automation.mjs` |
| P67 | Magiczne Manewry: który z trzech wariantów wdrożyć? | **B, zrobione w 0.18.0-beta** ze zniżką OP 1/2/4/6 i przyciskiem w talencie. Porównanie wariantów: `docs/symulacje/MAGICZNE-MANEWRY.md` | `module/magiczny-manewr.mjs` |

## Decyzje, które podjąłem

| Nr | Decyzja | Jak zmienić |
|---|---|---|
| D40 | Przy dwóch broniach metal, runy, Penetracja i premie do rodzaju broni liczą się tylko z pierwszej. Druga daje same kości | `dualProfile` w `module/dwie-bronie.mjs` |
| D41 | Bez Chwytu Tytana obie bronie muszą być Lekkie lub Szybkie. T1 dopuszcza Podstawowe, a T3 pozostałe. Tarcza zajmuje rękę, więc wyklucza drugą broń; wyjątkiem jest Erusanin z Czterema Rękami. „Użycia obu rąk” nie łączy się z drugą bronią | `dualError` tamże |
| D42 | „Cofnij” na karcie gracza cofa tylko ostatnie rozliczenie z panelu i znika, gdy stan zmieni się w inny sposób. Pełne cofanie ma MG | `module/karta-walki.mjs` |
| D43 | Wojak obniża koszt Manewru o 1. Manewry opłacone przed zakupem talentu zostają legalne | `module/ability-automation.mjs` |
| D44 | Błyskawiczne Otwarcie włącza się przed atakiem lub czarem. Przy innej akcji gracz wpisuje niższy koszt w panelu walki | `openingDelay` w `module/talenty-walki.mjs` |
| D45 | Szybka Wymiana działa na broń z łatwym dostępem, nie z plecaka. Erusanin z Czterema Rękami używa swojego panelu rąk, więc ten talent na razie mu nie działa | `quickSwap` w `module/weapon-access120.mjs` |
| D46 | Segmenty od kilku Strategów się nie sumują: postać dostaje najwyżej +1 na rundę. Ranga 1 Stratega (Ułatwienie taktyki) zostaje u MG | `strategySegments` w `module/talenty-walki.mjs` |
| D47 | Boty symulacji nie używają jeszcze dwóch broni ani nowych talentów, a tabele w `docs/symulacje/` opisują wersję 0.15.0-beta | `narzedzia/silnik/` |

# Etap 7: kierunki stylu i Magiczne Manewry

## Do decyzji właściciela

| Nr | Pytanie | Co wybrałem | Jak zmienić |
|---|---|---|---|
| P68 | Który kierunek stylu zostaje? | **„Smoła i ciernie”, domyślny od 0.19.0-beta.** Pięć propozycji (Łupek, Grynszpan, Witraż, Kość i rzemień, Czarne pióro) usunięte z systemu. „Pióra” usunięte po akceptacji karty, system ma jeden wygląd. Karta, samouczek i styl menu **zaakceptowane**. Okna samego Foundry (ustawienia, menu, dymek, powiadomienia) sprawdzone tylko w podglądzie | `module/wyglad.mjs`, `styles/motyw-ciernie.css`. Do sprawdzenia w prawdziwym Foundry V14 |
| P69 | Czy inspiracje kierunków pasują do świata? (współtwórca) | **Nieaktualne:** te kierunki zostały usunięte. Łupek: krasnoludy i runy. Grynszpan: monety i metale. Witraż: sanktuaria. Kość: Karda i Olagowie. Pióro: feniks z logo. To tylko skojarzenia do wyglądu, nie nowe fakty o świecie | `docs/ui/kierunki/README.md` |
| P70 | Magiczne Manewry (P67): czy wariant B może mieć jeden wspólny rzut? | **Tak. Zrobione w 0.18.0-beta.** Jeden rzut k100 i dwa progi: trafienie oraz UM lub WIA | `weaveTest` w `module/magiczny-manewr.mjs` |
| P71 | Magiczne Manewry (P67): czy talent za 100 EXP ma dawać wyczuwalną siłę? | **Zniżka podniesiona do 1/2/4/6 w 0.18.0-beta.** Sama magia daje teraz +3,2 ± 3,1 punktu procentowego wygranych | `WEAVE_DISCOUNT` w `module/magiczny-manewr.mjs` |
| P72 | Magiczne Manewry (P67): czy wymiana gwiazdek może przekroczyć limit Złożoności? | **Nieaktualne:** w wariancie B nie ma wymiany gwiazdek | — |
| P73 | Magiczne Manewry (P67): co dzieje się z magicznym wzmocnieniem siebie, gdy cios nie trafi? | **Czar przepada**, tak jak każdy inny wpleciony czar. Jedna zasada bez wyjątków | `weaveStep` i `handleWeave` w `module/magiczny-manewr.mjs` |
| P74 | Almanach opisuje inne Magiczne Manewry: dwa testy, zniżkę 0/1/2/3 i wymianę gwiazdek. Trzeba go uzgodnić z grą | System i opis talentu mają już nowe zasady. Almanachu nie zmieniałem | Tekst Almanachu |

## Decyzje, które podjąłem

| Nr | Decyzja | Jak zmienić |
|---|---|---|
| D48 | Nieaktualne: nie ma już wyboru motywu. Karta, okna i samouczek HTML mają ten sam wygląd | `module/wyglad.mjs` |
| D49 | **Zatwierdzone.** Układ karty: na pasku z boku jest to, co zmienia się w grze, na pierwszej zakładce to, na co się rzuca, a w Walce jedna tabela na turę. Sakwa przeszła do Ekwipunku, a duża tabela progów z Walki na pasek z boku | `templates/actor/character-sheet.hbs` |
| D50 | Symulacja Magicznych Manewrów: Tier części magicznej to niższa z dwóch wartości, czyli dostęp archetypu i ranga talentu. Strzała może przenieść czar o zasięgu Dotyk | `narzedzia/silnik/magiczne-manewry.mjs` |
| D51 | Boty zaniżają siłę Wojownika na 8. poziomie. Zmuszone do Manewru, który mieści się w jednej rundzie, wygrywały o około 17 punktów procentowych więcej (postacie z dwoma dostępami). Starszych tabel nie przeliczałem | `dzialania` w `narzedzia/silnik/walka.mjs` |
| D52 | Wpleciony czar zawsze dodaje co najmniej 1 OP. Bez tego małe czary byłyby darmowe i w symulacji wypierały zwykłe Manewry | `WEAVE_MIN_COST` w `module/magiczny-manewr.mjs` |
| D53 | Wpleciony czar nie może mieć aspektu „Odjęcie OP”, być Reakcją, mieć Triggera ani korzystać z Energii Krwi. „Odjęcie OP” razem ze zniżką kasowałoby cały koszt | `weaveSpell` |
| D54 | Tier wplecionego czaru to niższa z dwóch wartości: dostęp archetypu i ranga talentu magicznego. Wyznacza limit Złożoności i zniżkę OP | `weaveSpell` |
| D55 | Ulubiony czar ma we wplecionej części połowę darmowego budżetu, jak w Almanachu. Ulubiony Manewr nie przenosi budżetu wcale, a Manewru opłaconego Aurą nie da się połączyć | `weaveSpell`, `weaveData` |
| D56 | Magiczny Manewr to osobna zdolność, więc zmiana Manewru źródłowego go nie zmienia. Czar jest wspólny: jego edycja działa też w Magicznym Manewrze, a usunięcie go blokuje | `weaveData` |
| D57 | Przy Zamaszystym czar trafia tylko główny cel. Przy przerzucie ataku oba testy liczą się od nowa, ale nie po rozliczeniu czaru | `rollAttack` w `module/documents.mjs` |
| D58 | **Zatwierdzone.** Godło na karcie jest zawsze czarne. Papirus pod nim napełnia się krwią od dołu: przy 0 Ran jest czysty, pierwsza Rana zostawia ślad przy dolnym brzegu, a pełna Żywotność wypełnia go cały | `.gahla-feniks::before` w `styles/motyw-ciernie.css`, obrazy z `docs/ui/karty/papirus.py` |
| D59 | Bariera podniesiona ręcznie z 0 nie dziedziczy czasu trwania dawnego czaru. Trwa, aż ktoś ją zmieni lub zbiją ją trafienia | `manualBarrier123` w `module/barrier123.mjs` |
| D60 ★8 | Z samouczka zniknęły krótkie scenki otwierające rozdziały. Zastąpiły je definicje i przykłady z Bramem. Teksty fabularne może w to miejsce dopisać współtwórca | `docs/samouczek/zrodlo/samouczek.html` |
| D61 | Nowe wpisy przy awansie nazywają się „Doświadczenie z Poziomu 3 (do wpisania)” i „Cecha Specjalna z Poziomu 3 (do ustalenia z MG)”. Wpisy już zapisane na kartach nie zmieniają się | `module/development-ledger.mjs`, `module/documents.mjs` |
| D62 | **Zatwierdzone.** Znakiem rzutu jest kość dziesięciościenna, bo k100 rzuca się dwiema k10. Inny rysunek wystarczy podmienić w jednym pliku | `assets/motyw/kosc.svg` |
| D63 | Podpowiedzi przy cechach powtarzają opisy z samouczka. Zmiana opisu w samouczku wymaga zmiany także na karcie | `STAT_USES` w `module/sheets.mjs` |

# Etap 8: odpowiedzi na piętnaście pytań o zasady

## Do decyzji właściciela

| Nr | Pytanie | Moja propozycja | Jak jest teraz |
|---|---|---|---|
| P75 (P19) | Które rasy mają mieć talenty dotąd dostępne dla wszystkich? | Tabela poniżej | **Zrobione w 0.20.0-beta** według tabeli |
| P76 | Czy zwój znika po użyciu? | Tak, po udanym i nieudanym teście | **Zrobione w 0.20.0-beta.** Po użyciu system pyta, czy usunąć zwój |
| P77 | Co daje druga ranga Kroku Widma? Opis jej nie rozróżnia | Dwa użycia na walkę zamiast jednego | **Zrobione w 0.20.0-beta.** Dwa użycia na walkę |

| Rasa | Widzenie w Ciemności | Wytrzymały | Mocna Skóra | Własne talenty |
|---|---|---|---|---|
| Człowiek | – | tak | – | Plotkowanie, Wszechstronny |
| Olag | – | tak | tak | Mocne Kości, Wszechstronny |
| Tauros | – | tak | za darmo | Nadludzka Siła, Szarża Taurosa, Silnoręki |
| Krasnolud | tak | tak | za darmo | Niezłomna Postawa, Podziemne Zmysły, Krasnoludzkie Rzemiosło |
| Erusanin | tak | – | za darmo | Zmysł Przyrody, Cztery Ręce |
| Kastianin | tak | – | – | Ciało Cienia |
| Sharii | – | tak | – | Ciało Światła |
| Vampirs | tak | tak | – | Pamięć Krwi, Krwisty Metabolizm |
| Therianin | tak | tak | tak | Zmiennokształtny albo Bestialska Hybryda za darmo |
| Niziołek | tak | tak | – | Niski Profil, Szczęście Niziołka, Zręczne Palce, Twardy jak Korzeń |

★7 Które rasy widzą w ciemności, to także fakt o świecie, więc tę kolumnę warto pokazać współtwórcy.

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć lub zmienić |
|---|---|---|
| D64 | Test ZR przeciw Zamaszystemu ma tylko dodatkowy cel. Główny cel broni się jak przed zwykłym atakiem. Test ZR jest po wyborze Reakcji, a osobny test trafienia zostaje | `sweep` w `rollAttack`, `chooseDefense` i `sweepDodge` |
| D65 | Zwój tworzy tylko MG. Jego Złożoność ogranicza Tier zwoju (5 za Tier), działa jak czar z księgi (+1 OP) i nie zajmuje slotu | `scroll` w `module/ability-automation.mjs`, `isScroll` w `module/splot.mjs` |
| D66 | Półmag albo Kapłan, który na starcie wybierze dwa talenty ogólne, nie rzuca czarów, dopóki nie kupi talentu. Kreator o tym nie uprzedza, zgodnie z P35 | `buildCreation` w `module/creator.mjs` |
| D67 | Strzały i bełty liczy gracz przyciskami − i +. Strzał sam ich nie odejmuje i nie jest blokowany przy zerze | `startingAmmo` w `module/creator.mjs` |
| D68 | Rana nogi z wynikiem od 61 zawsze zmniejsza ruch o połowę, także gdy opis podaje tylko Ryzyko Śmierci | `data/lingering-wounds.json` |

# Etap 9: porządki w wyglądzie i tekstach

Wszystkie 57 punktów z audytu wyglądu jest wdrożonych. Zasady i liczby się nie zmieniły: 54 próbne walki dają te same wyniki co poprzednia wersja.

## Do sprawdzenia w Foundry

- Czy pasek przewijania jest dobrze widoczny na ciemnym tle.
- Czy kolejne okna (obrona, Aura, podział punktów) nie zasłaniają się nawzajem.
- Jak wygląda Skrzynka Web Studio z prawdziwymi zgłoszeniami. W podglądzie jest tylko komunikat o braku połączenia.

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć lub zmienić |
|---|---|---|
| D69 | Zakładki Centrum MG nazywają się „Bossowie” i „Kontrola postaci” | `module/session-tools.mjs` i `templates/apps/session-panel.hbs` |
| D70 | Wybrana zakładka albo filtr ma czerwony pas, a włączony stan i przedmiot jasny. Czerwień oznacza „tu jesteś” i główny przycisk, jasny pas „to działa” | reguły `aria-pressed` w `styles/motyw-ciernie.css` |
| D71 | Na kartach czatu składniki rzutu są zwinięte pod „Jak to policzono”. Aby były od razu widoczne, wystarczy dodać `open` | `gahla-chat-liczenie` w `module/documents.mjs` |
| D72 | Tracker nie ma przycisku „Odśwież”, bo odświeża się sam po każdej zmianie | `templates/apps/initiative-tracker.hbs` |
| D73 | Przeciąganie narzędzi na pasek makr jest tylko w Narzędziach MG | `templates/apps/setup.hbs` |
| D74 | Przyciski w tabeli walki są krótkie: „Atakuj”, „Wykonaj”, „Rzuć”. Pełną nazwę czyta czytnik ekranu | tabela `gahla-tura` w `templates/actor/character-sheet.hbs` |
| D75 | Wielkości liter są w czterech zmiennych. Zmiana jednej zmienia całą kartę | `--pismo-male`, `--pismo`, `--pismo-duze`, `--pismo-liczba` w `styles/gahla.css`; w samouczku `--male`, `--pismo`, `--duze`, `--wielkie` |

# Etap 10: dokładne prawdopodobieństwa

Zasady się nie zmieniły. Wyniki i tabele są w `docs/symulacje/ICEPOOL.md`.

## Do decyzji właściciela

| Nr | Pytanie | Moja propozycja | Jak jest teraz |
|---|---|---|---|
| P78 | Czy zniżka Magicznych Manewrów na T3 i T4 nie jest za duża? Za +1 OP czar podnosi obrażenia na OP o 32% na T3 i o 60% na T4, a na T2 o 4–7% | Najpierw symulacja postaci, które naprawdę mają T3 i T4. Jeśli okażą się za silne, zniżka 1/2/3/4: +21% na T3 i +36% na T4 | **Zamknięte, bez zmian: 1/2/4/6.** Wojownik i Łowca mają najwyżej T2, gdzie obie zniżki są równe. Półmag i Kapłan słabo trafiają i nie stają się za silni. Szczegóły: `docs/symulacje/MAGICZNE-MANEWRY-ZNIZKA.md` |
| P79 | Przy Utrudnieniu nie ma krytycznych sukcesów, a krytyczny sukces nigdy nie trafia w głowę ani nogi. Czy tak ma być? | Zostawić i dopisać do podręcznika | **Zrobione w 0.20.0-beta.** 01–05 i 96–100 na kościach zawsze są krytyczne, a lokację po krytycznym sukcesie można wybrać za 2 punkty |
| P80 | Grad Strzał T1 daje mniej obrażeń niż zwykły strzał, dopóki Próg nie przekroczy około 65. Przy Progu 55 to −18% | Zdjąć Utrudnienie od T1, zostawić −1k10. Dwa cele dałyby wtedy 28,4 obrażeń wobec 19,0 za strzał. T3 nadal wyróżnia trzeci cel | **Zrobione w 0.20.0-beta.** Żadna ranga nie ma Utrudnienia, T1 ma −1k10 |

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć lub zmienić |
|---|---|---|
| D76 | Icepool jest przypięty do wersji 2.2.2 i działa osobno od testów w Node, więc `npm test` nie wymaga Pythona | `narzedzia/prawdopodobienstwo/requirements.txt` |
| D77 | Zapisane badania zostają bez zmian, choć krytyczne sukcesy wypadają w nich do 5,91% zamiast 5,00%. Kolejne badania wyników bezwzględnych powinny mieć osobne ziarna dla każdej próby | `od` w zadaniach z `narzedzia/silnik/badania.mjs` |

# Etap 11: odpowiedzi na dziewięć pytań (0.20.0-beta)

P60, P61, P75–P77, P79, P80 i U2 są rozstrzygnięte i opisane w swoich tabelach. P78 zamknęła symulacja: zniżka zostaje.

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć lub zmienić |
|---|---|---|
| D78 | O wyniku krytycznym na pewno decyduje liczba na kościach. Wynik, który staje się krytyczny dopiero po zamianie cyfr, też się liczy: 10 z Ułatwieniem to krytyczny sukces, a 69, 79 i 89 z Utrudnieniem krytyczna porażka | `naturalCritical` i `d100Result` w `module/rules.mjs` |
| D79 | Wybór lokacji kosztuje 2 punkty raz na atak i działa tylko po krytycznym sukcesie. Nie ma go w ataku celowanym, a przy kilku strzałach obejmuje całą salwę | `promptAttackBonusAllocation` w `module/sheets.mjs`, `validateSalvo146` w `module/multishot146.mjs` |
| D80 | Obrońca widzi Próg atakującego przed wyborem Reakcji. Jedno ustawienie świata ukrywa graczom obie informacje, w ataku i w obronie | `module/szansa.mjs`, ustawienie `showHitChance` |
| D81 | Pytanie o usunięcie zwoju pojawia się po każdym użyciu, także nieudanym. Zamknięcie okna zostawia zwój | `askScrollRemoval` w `module/documents.mjs` |
| D82 | Postać z talentem spoza nowej listy ras zachowuje go na obecnej randze, ale nie kupi następnej | `talentAllowedForRace` w `module/talent-eligibility.mjs` |
| D83 | Bohaterowie w symulacjach i w samouczku mają teraz Wytrzymałego zamiast Mocnej Skóry, bo Człowiek jej nie weźmie. Starszych wyników nie przeliczałem | `rasowy` w `narzedzia/silnik/bohaterowie.mjs` |

# Etap 12: klucz MG do Web Studio

## Do zrobienia poza tym repozytorium

- **Serwer i strona Web Studio.** Jednorazowy token logowania i wymiana klucza wymagają zmian na serwerze, którego kodu tu nie ma. Gotowy opis jest w `docs/STUDIO-LOGOWANIE-MG.md`. Do tego czasu MG loguje się na stronie ręcznie, a stary klucz odcina nowe połączenie.

## Do sprawdzenia w Foundry

- Czy po pierwszym starcie świata gracz nie widzi klucza: w konsoli gracza `game.settings.storage.get("world").contents.filter(s => s.key.includes("studioGmKey"))` ma zwrócić pustą listę.
- Czy przyciski kopiowania działają, gdy Foundry jest otwarte przez zwykłe `http`.

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć lub zmienić |
|---|---|---|
| D84 | Klucz ma zasięg `client`, a nie `user`. Dokumentacja Foundry nie mówi, czy ustawienia `user` są ukryte przed innymi graczami, a `client` nie opuszcza przeglądarki. Skutek: na drugim urządzeniu trzeba klucz wkleić | `scope` w `module/studio-klucz.mjs` |
| D85 | Ustawienie nazywa się teraz `studioGmKeys` i trzyma osobny klucz dla każdego świata, bo ustawienia `client` są wspólne dla wszystkich światów w przeglądarce | `module/studio-klucz.mjs` |
| D86 | Nowe połączenie powstaje dopiero po zgodzie MG, bo gracze dostają nowe linki, a nierozpatrzone zgłoszenia i biblioteka ze strony nie przechodzą | `offerStudioConnection` w `module/web-studio-sync.mjs` |

# Etap 13: wysyłka dużych drużyn do Web Studio

## Do sprawdzenia w Foundry

- Czy pasek postępu przesuwa się przy ponad 15 postaciach i znika po zakończeniu.
- Czy po odświeżeniu strony w trakcie wysyłki pojawia się ostrzeżenie, a przycisk w Skrzynce Web Studio pokazuje, ile postaci zostało.

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć lub zmienić |
|---|---|---|
| D87 | Paczka ma najwyżej 15 postaci i 400 KB. Serwer przyjmuje 512 KB, a zwykła postać zajmuje około 21 KB, więc zostaje zapas na karty większe o połowę. Jeszcze większe karty dzieli limit rozmiaru | `CHUNK_CHARACTERS` i `CHUNK_BYTES` w `module/studio-wysylka.mjs` |
| D88 | Stan przerwanej wysyłki jest zapisany w przeglądarce MG, jak klucz. Na innym urządzeniu wysyłka zaczyna się od początku, co niczego nie powiela | `scope` w `module/studio-wysylka.mjs` |
| D89 | Po błędzie system sam nie ponawia wysyłki. Pokazuje, ile postaci doszło, i czeka na „Dokończ wysyłkę” | `sendCharactersInChunks` w `module/studio-wysylka.mjs` |
| D90 | Postać większa niż 512 KB jest pomijana z ostrzeżeniem, a reszta drużyny się wysyła | `tooLarge` w `module/studio-wysylka.mjs` |

# Etap 14: walka oczami gracza

## Potwierdzone w Foundry (0.20.6-beta, MG i gracz w dwóch przeglądarkach)

- Gracz wchodzi na serwer i tworzy postać bez odmowy.
- Atak gracza odejmuje mu segmenty na liczniku MG, a obrona ich nie odnawia.
- Gracz ma PAS w zakładce walki, a obok niego Akcję Specjalną zapisaną przez MG.

## Do sprawdzenia w Foundry

- Czy w przeglądarce gracza, zaraz po wejściu do świata i przed otwarciem zakładki walki, `game.combat` w konsoli zwraca `null`. Tak działało Foundry przed wersją 14.364 (zgłoszenie 14470 w notatkach wydania). Od 14.364 podobny skutek może dać tylko drugie starcie w świecie. System radzi sobie teraz z obydwoma przypadkami, ale na żywym świecie nie wiadomo, który z nich wystąpił.
- Czy pasek z PAS jest nad listą uczestników także w wysuniętym oknie zakładki walki.

## Zauważone, nieruszone

- Kilka niepowiązanych żetonów tego samego przeciwnika ma w Foundry ten sam identyfikator Aktora. Atak i czar szukają płacącego po tym identyfikatorze, więc koszt może zapłacić pierwszy z nich zamiast atakującego. Wynika to z kodu; w Foundry tego nie sprawdzono. Szukać: `payingCombatant` w `module/documents.mjs`.

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć lub zmienić |
|---|---|---|
| D91 | Koszty, tury i liczniki rund postaci biorą starcie, w którym postać walczy, a nie to, które ktoś ogląda. Gdy postać jest w kilku rozpoczętych starciach, pierwszeństwo ma oglądane, potem aktywne | `combatOf` w `module/starcie.mjs` |
| D92 | Akcja Specjalna zapisana przez MG jest w zakładce obok PAS, bo używa tego samego rozliczenia co karta. Bez zapisanej akcji przycisku nie ma | `trackerTurnHTML` w `module/karta-walki.mjs` |
| D93 | PAS w zakładce działa od razu, bez pytania, jak na karcie. Cofa się go na karcie, w zakładce Walka | `trackerTurnHTML` w `module/karta-walki.mjs` |
| D94 | Gdy gracz ma w starciu kilka postaci, pasek pokazuje tę, której jest kolej, a poza kolejką pierwszą z nich | `trackerTurnHTML` w `module/karta-walki.mjs` |
