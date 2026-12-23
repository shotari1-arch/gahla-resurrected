# Niepewności i pytania do weryfikacji

Etapy 1–3. Numery K, W, S i N odsyłają do `docs/audyt/AUDYT-ETAP-1.md`. Mechaniki nie zmieniałem w żadnym punkcie.

## Najpierw: czego potrzebuję

- **M1. Tutoriale HTML, Almanach i Kreator Zdolności HTML.** Nie ma ich w repozytorium, więc nie mogłem ich ocenić.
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
- **U7.** Tutorial ma mieć klimat Kroniki krwi, a jej ryciny nie przedstawiają świata Gahli. Czy mogą zostać w tutorialu?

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
| D16 | Wydania 0.13.0-beta nie ma jeszcze w GitHub Releases, a adres pobierania w `system.json` już na nie wskazuje | Opublikować wydanie po akceptacji |
| D17 | Wygląd sprawdzony w przeglądarce na prawdziwym kodzie systemu i atrapie Foundry, nie w samym Foundry | Obejrzeć kartę, atak, czar i tracker w Foundry V14 |

# Etap 3: testy i symulacje

Wyniki i uzasadnienia są w `docs/symulacje/RAPORT.md`, narzędzia w `narzedzia/`. Żadna zasada w systemie nie została zmieniona.

## Do decyzji właściciela

| Nr | Pytanie | Moja propozycja | Stan teraz |
|---|---|---|---|
| P21 | Wojownik wygrywa 93% walk na 1. poziomie i 51% na 11., bo przeciwnikom ZR rośnie o 5 co poziom i parują na 90–95. Czy to zamierzone? | Ograniczyć wzrost ZR przeciwników do 2 co poziom i sprawdzić symulacją | Bez zmian |
| P22 | Broń Wojownika zadaje tyle samo na 1. i 11. poziomie, a HP Żołnierza rośnie z 30 do 130. Czy obrażenia mają rosnąć? | +1k10 do broni na Tierach 2, 3 i 4, jeśli sam P21 nie wystarczy | Bez zmian |
| P23 | Czy Bestia ma być tak mocna? Sama pokonuje około 5 Żołnierzy, inne klasy niecałych 3 | Zmniejszyć mnożnik cech pełnej formy z 1,5 do 1,25 | Bez zmian |
| P24 | Półmag i Kapłan na 1. poziomie wygrywają 32% i 26%. Czy mają być aż tak zależni od drużyny? | Dać im na start +10 do rzucania albo jeden tańszy czar | Bez zmian |
| P25 | Vampirs w dzień ma połowę cech i wygrywa 5–51% walk, a w nocy 95–100%. Czy kara ma być tak duża? | Mnożnik dzienny 0,75 zamiast 0,5 | Bez zmian |
| P26 | Etykiety trudności straszą na wyrost przy grupach i uspokajają przy Bossach. Zmienić skalę? | Tak: „Śmiertelne” od stosunku około 2,5, a mnożnik Bossa z 4 na 7. Najpierw decyzja o P21, bo zmieni wyniki | Bez zmian |
| P27 | 19 talentów bojowych nie ma reguły w kodzie (lista w raporcie, rozszerza K2 audytu). Zaprogramować, oznaczyć przy zakupie czy usunąć? | Najpierw te z gotowymi liczbami: Rozmach Olbrzyma, Uderzenie Tarczą, Grad Strzał. Resztę oznaczyć przy zakupie | Bez zmian |
| P28 | Kolejne rangi Umiejętności Magicznych i Modlitwy nic nie dają, bo limit kosztu wynika z Tieru. Co ma ograniczać czar? | Ranga talentu, tak jak w jego opisie | Limit z Tieru |
| P29 | Ile EXP dostaje się średnio na poziom? System tego nie mówi | Symulacja przyjmuje 200. Zmiana to jedna liczba w `narzedzia/silnik/bohaterowie.mjs` | Założenie |
| P30 | Czary ignorują Obronę, BGŁ i Reakcje celu. Czy tak ma zostać? | Tak, dopóki magowie są słabi na niskich poziomach | Bez zmian |
| P31 | Kreator zakłada naraz broń dwuręczną i drugą broń. Czy ma zostawić tylko dwuręczną? | Tak | Bez zmian |

## Dla współtwórcy: tylko oznaczone

- **U10.** Vampirs i Therianin zaczynają grę w słabszej postaci: w dzień i w formie ludzkiej. Czy tak ma wyglądać ich pierwsza scena?
- **U11.** Pionier to Krasnolud Półmag z najniższym UM ze wszystkich Ścieżek Półmaga i wygrywa 4% walk. Czy ma być świadomie „magiem bez magii”?

## Decyzje, które podjąłem

| Nr | Decyzja | Jak cofnąć |
|---|---|---|
| D18 | Silnik uruchamia prawdziwy kod systemu na atrapie Foundry, zamiast liczyć zasady drugi raz | Nie dotyczy |
| D19 | Wyniki surowe leżą w repozytorium (około 1 MB), żeby po zmianie zasady było z czym porównać | Usunąć `docs/symulacje/wyniki/` |
| D20 | Bohater odpada, gdy ma tyle Ran, ile ŻYW, a walka bez zwycięzcy kończy się po 25 rundach | Limit `rundy` w `narzedzia/silnik/walka.mjs` |
| D21 | Boty nie używają Punktów Losu, Sekwencji, dwóch broni ani tagów przeciwników | Rozbudować `narzedzia/silnik/walka.mjs` |
