# Przegląd ikon game-icons

Propozycja dla właściciela. Stan na wersję 0.20.6-beta. Nic w systemie nie zostało zmienione.

## Wynik

**Zestawu ikon czekającego na przegląd nie ma w tym repozytorium.** Nie ma go na żadnym branchu ani w historii zmian. Ten dokument nie zastępuje go wymyśloną listą.

Jest za to 10 pojedynczych ikon z game-icons.net, dobranych wcześniej do prototypów karty. Cztery z nich działają w systemie. Katalog niżej obejmuje te 10 ikon i nic więcej.

| Co | Liczba |
|---|---|
| Ikony game-icons w repozytorium | 10 |
| Używane w systemie | 4 |
| Używane tylko w prototypach | 6 |
| Talenty z przypisaną ikoną | 0 z 183 |
| Proponowane przypisania | 9 (obejmują 18 elementów) |

**Gdzie szukano:** `main`, osiem pozostałych branchy na GitHubie, usunięte pliki w historii. Wyszukiwarka kodu GitHuba nie znalazła „game-icons” w żadnym repozytorium właściciela, ale nie zawsze obejmuje prywatne. Repozytorium GRwebapp nie było czytane. Jeśli zestaw leży tam albo na dysku, wystarczy go wgrać w miejsce opisane niżej.

## Katalog

Ścieżki `assets/` i `styles/` leżą w katalogu `gahla-resurrected/`. Nazwy oryginalne ustalono przez porównanie kształtów z pakietem `@iconify-json/game-icons` 1.2.4. Wszystkie 10 zgadza się co do znaku.

| Nazwa w repo | Nazwa w game-icons | Plik | Do czego służy dziś |
|---|---|---|---|
| helm | closed-barbute | `assets/motywy/ikona-helm.svg` | System: lokacja Głowa na karcie |
| tors | chest-armor | `assets/motywy/ikona-tors.svg` | System: lokacja Korpus na karcie |
| reka | gauntlet | `assets/motywy/ikona-reka.svg` | System: lokacje Lewa i Prawa ręka |
| nogi | leg-armor | `assets/motywy/ikona-nogi.svg` | System: lokacje Lewa i Prawa noga |
| czaszka | death-skull | `docs/ui/karty/ikony.js` | Prototyp: znak Rany |
| kropla | drop | `docs/ui/karty/ikony.js` | Prototyp: znak Rany |
| postac | character | `docs/ui/prototypy/lib/ikony.js` | Prototyp: zakładka Postać |
| walka | crossed-swords | `docs/ui/prototypy/lib/ikony.js` | Prototyp: zakładka Walka |
| kreator | quill-ink | `docs/ui/prototypy/lib/ikony.js` | Prototyp: zakładka Kreator |
| style | open-book | `docs/ui/prototypy/lib/ikony.js` | Prototyp: odnośnik Inne style |

Cztery ikony lokacji są też w `docs/ui/karty/ikony.js`. W systemie podpina je arkusz `styles/motyw-ciernie.css`. Godło feniksa i kość k10 to materiał własny, nie game-icons.

## Co ma ikonę, a co nie

W definicjach zawartości (`module/content.mjs`) żaden element nie ma pola na ikonę. Obrazki pojawiają się dopiero przy tworzeniu przedmiotu i pochodzą z Foundry.

| Element | Liczba | Ikona dziś |
|---|---|---|
| Talenty rasowe | 25 | brak |
| Talenty ogólne | 46 | brak |
| Talenty archetypowe | 53 | brak |
| Talenty specjalne | 11 | brak |
| Talenty boskie | 48 | brak |
| Jestestwa ras | 10 | brak |
| Broń | 21 | brak |
| Zbroje i tarcze | 8 | brak |
| Runy | 13 | brak |
| Źródło Mocy | 1 rodzaj | brak |
| Aspekty czarów i Manewrów | 50 i 11 | brak; nie są przedmiotami, więc jej nie potrzebują |
| Strzały i bełty | 2 | torba z Foundry |
| Czary i cuda | tworzy gracz | książka z Foundry po imporcie i z Web Studio |
| Manewry | tworzy gracz | miecz z Foundry po imporcie i z Web Studio |
| Stany | 14 | wszystkie mają ikony z Foundry, żadnej z game-icons |
| Lokacje ciała | 6 | game-icons |

- **„Brak”** oznacza, że Foundry wstawia domyślną torbę. Wyjątek: talent nadany przez MG albo przyjęty z Web Studio dostaje książkę.
- **Oszołomienie i Szok mają tę samą ikonę** (`daze.svg`), więc na żetonie nie da się ich odróżnić.
- **Karta postaci nie pokazuje ikon przedmiotów.** Widać je tylko na liście przedmiotów w Foundry, na pasku makr i w oknie przedmiotu, jeśli je wyświetla. Ikony stanów widać na żetonie.

## Proponowane przypisania

Tylko z 10 ikon, które są w repozytorium. Jedna ikona oznacza jedną rzecz, dlatego lista jest krótka.

| Nr | Ikona | Element | Uzasadnienie |
|---|---|---|---|
| 1 | chest-armor | Lekka Zbroja | Każda zbroja chroni Korpus, a ten sam znak oznacza już tę lokację na karcie. |
| 2 | chest-armor | Średnia Zbroja | Ten sam rodzaj przedmiotu; odróżnia ją nazwa. |
| 3 | chest-armor | Ciężka Zbroja | Jak wyżej. |
| 4 | crossed-swords | Walka Wręcz | Talent otwiera Manewry i Sekwencje, a znak w prototypie oznaczał walkę. |
| 5 | quill-ink | Czytanie/Pisanie | Pióro i atrament pokazują dokładnie to, co daje talent. |
| 6 | open-book | Wiedza Wybrana | Talent dotyczy jednej dziedziny wiedzy, a Czytanie/Pisanie ma już pióro. |
| 7 | drop | Energia Krwi | Postać zadaje sobie Ranę, żeby opłacić czar. |
| 8 | death-skull | Śmiertelny Cios | Talent dodaje 10 do rzutu na Rany Długotrwałe, w których można zginąć. |
| 9 | character | Jestestwa wszystkich 10 ras | To jeden rodzaj wpisu: kim postać jest z urodzenia. |

Pozostałe 178 talentów, broń, tarcze, runy i Źródło Mocy zostają bez propozycji. W repozytorium nie ma do nich pasujących ikon, a wskazywanie ich spoza zestawu byłoby wymyślaniem katalogu.

## Kandydaci do pominięcia

- **Żadna z 10 ikon nie jest zupełnie zbędna.** Cztery pracują na karcie, sześć ma propozycję wyżej.
- **closed-barbute, gauntlet i leg-armor:** nie używać poza lokacjami. Rękawica przy „Walce bez broni” albo hełm przy zbroi myliłyby się z lokacją na karcie.
- **character, crossed-swords, quill-ink, open-book, drop i death-skull:** jeśli propozycje 4–9 odpadną, nie przenosić ich do systemu. Zostają w prototypach.

## Gdzie powinien trafić zestaw

| Co | Gdzie | Uwagi |
|---|---|---|
| Pliki ikon | `gahla-resurrected/assets/ikony/` | Osobne SVG pod oryginalną nazwą, np. `crossed-swords.svg`. Nie w `motywy/`, bo tam są części wyglądu karty |
| Przypisania | `gahla-resurrected/data/ikony.json` | Lista: kategoria, nazwa elementu, nazwa ikony. Kategoria jest potrzebna, bo nazwa sama nie musi być jednoznaczna |
| Licencja | `gahla-resurrected/assets/LICENCJE.txt` | Autor każdej ikony. Licencja CC BY 3.0 tego wymaga |

**Brak w licencjach.** Dla czterech ikon systemu autor jest podany (Delapouite). Dla sześciu z prototypów pliki `LICENCJE.txt` podają tylko stronę. Autorów trzeba dopisać, zanim ikony trafią do paczki.

## Pytania do właściciela

1. **Gdzie jest zestaw?** Po wgraniu do `assets/ikony/` można zrobić właściwy przegląd: katalog, przypisania dla 183 talentów i listę do pominięcia.
2. **Gdzie ikony mają być widoczne?** Karta ich dziś nie pokazuje, a decyzja D12 mówi, że styl „Pióra” obywa się bez ikon. Jeśli karta ma zostać bez nich, wystarczą ikony rodzajów (jedna na kategorię talentów) zamiast 183 osobnych.
3. **Czy stany mają przejść z ikon Foundry na game-icons?** Najpilniejszy jest Szok, bo wygląda jak Oszołomienie.
