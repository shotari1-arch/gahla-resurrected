# Pięć kierunków stylu (odrzucone)

Żaden z tych kierunków nie został wybrany. Nowe karty są w `docs/ui/karty/`. Motywy zostają w ustawieniach, dopóki nie ma finalnego stylu. Domyślny wygląd systemu się nie zmienił, a każdy kierunek jest osobnym motywem do włączenia w ustawieniach. Żaden nie rozwija „Piór”: mają inne kroje, kolory, materiały, zakładki i układ paska z Ranami. Motyw pióra feniksa ma tylko kierunek 5, zrobiony od nowa.

Wszystkie pięć pokazuje te same okna, dane i przyciski. Zmienia się tylko wygląd.

## Jak przełączyć motyw

1. W Foundry otwórz **Ustawienia gry → Konfiguracja ustawień → Gahla Resurrected**.
2. W polu **„Gahla — Motyw wyglądu”** wybierz kierunek i zapisz.
3. Karta, kreator, okna i licznik zmieniają się od razu, bez przeładowania.

Każdy wybiera motyw u siebie, więc MG i gracze mogą porównywać różne naraz. Powrót: „Pióra (obecny, roboczy)”.

Bez Foundry: `cd narzedzia && npm run podglad`, a potem dopisz do adresu `&motyw=lupek`, `grynszpan`, `witraz`, `kosc` albo `czarnepioro`.

## Porównanie

| | Łupek | Grynszpan | Witraż | Kość i rzemień | Czarne pióro |
|---|---|---|---|---|---|
| Nastrój | zimny, surowy | rzemieślniczy, ciepło-zimny | sakralny, barwny | dziki, brutalny | nocny, elegancki |
| Statystyki | ryte płyty | miedziane krążki | ostrołuki, każdy w innym kolorze | dziesięć kościanych płytek | same liczby, bez ramek |
| Rany | nacięcia | nity | okienka | zęby | żarząca się linia |
| Pasek z Ranami | płyta po lewej | łukowa blacha po prawej | pas pod zakładkami | płat skóry po lewej | po lewej, obok pióra |
| Feniks | mały, ryty | na blasze | złoty znak | wypalony na krążku | jedno duże pióro |
| Czytelność liczb | bardzo dobra | bardzo dobra | dobra | bardzo dobra | średnia |

Kontrast głównego tekstu do tła wynosi od 13,6 do 15,9, a tekstu pomocniczego od 7,2 do 8,0. Próg dla zwykłego tekstu to 4,5.

## 1. Łupek

- **Materiał:** ciosana płyta łupku ze ściętymi rogami. Zygzak i liczby wyglądają na wyryte dłutem, a wgłębienia wypełnia ochra.
- **Paleta:** łupek `#1a1f22` i `#101416`, kreda `#e9ebe6`, czerwona ochra `#e2936a` i `#d9774c`.
- **Kroje:** Faculty Glyphic w tytułach i liczbach, Ysabeau w tekście.
- **Inspiracja w Gahli:** krasnoludzkie rzemiosło i kowale run.
- **Słabość:** najspokojniejszy i najchłodniejszy. Może wyglądać bardziej jak narzędzie niż jak przedmiot ze świata gry.

![Łupek, karta](lupek/karta.jpg)

[Kreator](lupek/kreator.jpg) · [Panel walki](lupek/walka.jpg) · [Licznik MG](lupek/licznik.jpg) · [Okno ataku](lupek/atak.jpg)

## 2. Grynszpan

- **Materiał:** młotkowana miedź na śniedziejącej blasze. Zakładki leżą w jednej oprawie, a pasek z Ranami jest nitowaną blachą po prawej.
- **Paleta:** patyna `#12211f`, miedź `#c97a45` i `#eda36c`, krem `#f6e6d2`.
- **Kroje:** Amarante w tytułach i liczbach, Alegreya Sans w tekście.
- **Inspiracja w Gahli:** monety od miedzianej wzwyż oraz metale i rzemiosło.
- **Słabość:** ozdobny krój tytułów i zaokrąglenia są lżejsze niż ponury klimat gry. Na dużych ekranach pasek po prawej jest daleko od nazwy postaci.

![Grynszpan, karta](grynszpan/karta.jpg)

[Kreator](grynszpan/kreator.jpg) · [Panel walki](grynszpan/walka.jpg) · [Licznik MG](grynszpan/licznik.jpg) · [Okno ataku](grynszpan/atak.jpg)

## 3. Witraż

- **Materiał:** barwne szkło w ołowianych ramkach na ciemnym kamieniu, na który pada kolorowe światło.
- **Paleta:** kamień `#17181f`, ołów `#595b68`, złoto `#f0c865` i siedem kolorów szkła, po jednym na statystykę.
- **Kroje:** Grenze Gotisch w tytułach, Grenze w tekście i liczbach.
- **Inspiracja w Gahli:** bogowie i sanktuaria, na przykład Sanktuarium Eruela.
- **Słabość:** najbardziej kolorowy i najwyższy, więc na ekranie mieści się mniej treści. Gotyckie litery czyta się wolniej, a karta wojownika wygląda równie kościelnie jak karta kapłana.

![Witraż, karta](witraz/karta.jpg)

[Kreator](witraz/kreator.jpg) · [Panel walki](witraz/walka.jpg) · [Licznik MG](witraz/licznik.jpg) · [Okno ataku](witraz/atak.jpg)

## 4. Kość i rzemień

- **Materiał:** rzeźbione kościane płytki przyszyte rzemieniem do ciemnej skóry. Ornament to kółka z kropką wcierane sadzą.
- **Paleta:** skóra `#24150c`, kość `#dcd0b0`, sadza `#2a1709`, zaschnięta krew `#7d2413`, rzemień `#c9a06a`.
- **Kroje:** Inknut Antiqua w tytułach, Bona Nova w liczbach, Alegreya Sans w tekście.
- **Inspiracja w Gahli:** Karda Krwawa Matka, Olagowie i bestie.
- **Słabość:** najbliższy temu, co znamy z innych gier fabularnych. Jasne płytki mocno przyciągają wzrok i z daleka mogą wyglądać jak papier.

![Kość i rzemień, karta](kosc/karta.jpg)

[Kreator](kosc/kreator.jpg) · [Panel walki](kosc/walka.jpg) · [Licznik MG](kosc/licznik.jpg) · [Okno ataku](kosc/atak.jpg)

## 5. Czarne pióro

- **Materiał:** karta zapisana piórem feniksa. Jedno duże czarne pióro mieni się jak u kruka i żarzy na końcu. Zamiast ramek są pociągnięcia pióra.
- **Paleta:** prawie czerń `#0f1016`, jasny atrament `#eceaf0`, stalowy fiolet `#8388a8`, żar `#f08a4e`.
- **Kroje:** Fondamento w tytułach i liczbach, Spectral w tekście.
- **Inspiracja w Gahli:** czarny feniks z logo.
- **Słabość:** pióro zabiera około 140 px szerokości. Liczby mają różną wysokość, więc „0” przypomina literę „o”, a bez ramek trudniej szybko znaleźć część karty. W kreatorze i oknach pióra nie ma, więc wyglądają skromniej niż karta.

![Czarne pióro, karta](czarnepioro/karta.jpg)

[Kreator](czarnepioro/kreator.jpg) · [Panel walki](czarnepioro/walka.jpg) · [Licznik MG](czarnepioro/licznik.jpg) · [Okno ataku](czarnepioro/atak.jpg)

## Rekomendacja: Kość i rzemień

- **Najlepiej służy grze.** Jako jedyny pokazuje wszystkie dziesięć wartości naraz w dwóch równych rzędach. Ciemne liczby na kości mają kontrast 11,2.
- **Ma najwięcej ciężaru.** Skóra, kość i zaschnięta krew pasują do mrocznego klimatu bez ilustracji. Nieregularne płytki nie robią z karty tabelki.
- **Trzyma się poza kartą.** Szwy, skóra i czerwony przycisk ataku działają tak samo w kreatorze, liczniku i oknach.

**Co bym w nim poprawił po wyborze:** przyciemnił płytki o jeden stopień i mocniej je wyszczerbił, żeby nie kojarzyły się z papierem.

**Drugi wybór to Czarne pióro**, bo najmocniej łączy się z logo i nie pomyli się go z inną grą. Wymagałby jednak równych cyfr i wyraźniejszego podziału karty. Można też połączyć oba: układ i materiały Kości, a czarne pióro jako jeden akcent zamiast krążka z feniksem.

## Co sprawdziłem

- Wszystkie 34 okna w każdym motywie na szerokości komputera, bez uciętych tekstów i błędów.
- Kartę, kreator i walkę także na szerokości telefonu.
- Wygląd domyślny przed zmianami i po nich: 34 okna bez widocznych różnic.
- Polskie litery we wszystkich nowych krojach.

Sprawdzałem w podglądzie, nie w działającym Foundry. Te motywy nie są już częścią systemu, ich kod jest w historii gita (0.18.0-beta). Tekstury odtwarza `python3 docs/ui/kierunki/tekstury.py`.
