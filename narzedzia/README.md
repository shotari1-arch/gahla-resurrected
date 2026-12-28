# Narzędzia Gahla Resurrected

Pomoc dla autorów systemu. Nic z tego folderu nie trafia do paczki dla Foundry.

Foundry nie jest potrzebne: `silnik/atrapa-foundry.mjs` udaje jego dokumenty, haki, czat i okna, a reszta to prawdziwy kod z `gahla-resurrected/`. Zmiana zasady w systemie od razu zmienia wynik testów i symulacji.

Atrapa ma jednego użytkownika naraz. Błędy widoczne tylko u gracza sprawdza `silnik/dwaj-klienci.mjs`: MG i gracz działają w osobnych wątkach, z własną kopią świata i uprawnieniami, a zmiany krążą między nimi jak przez serwer. Korzysta z niego `testy/gracz-w-walce.test.mjs`.

## Przygotowanie

Potrzebny jest Node 22 lub nowszy.

```bash
npm install
```

## Testy

Trwają poniżej minuty. Sprawdzają rzuty k100, Progi, segmenty, wszystkie Ścieżki Życia, zakup każdego talentu, każdego przeciwnika z generatora, losowe czary i manewry, atak w kilka celów, skalę trudności oraz pełne walki.

```bash
npm test
```

## Symulacje

Wszystkie badania i tabele (około 10 minut):

```bash
npm run symulacje
```

Jedno badanie, na przykład klasy, z inną liczbą walk:

```bash
node symulacje.mjs klasy --walk=40
```

Badanie Magicznych Manewrów (P67) jest osobne i nie wchodzi do `wszystko`: `node symulacje.mjs magiczne`, a potem `node raport-magiczne.mjs`. `--filtr=wyrażenie` liczy tylko pasujące próby i dopisuje je do istniejących wyników.

| Badanie | Pytanie |
|---|---|
| `klasy` | Jak klasa radzi sobie z dwoma żołnierzami na poziomach 1–11 |
| `rozwoj` | Ile zmienia liczba sesji między poziomami i odkładanie EXP |
| `sila` | Ilu żołnierzy naraz pokonuje jeden bohater |
| `sciezki` | Czy Ścieżki Życia tej samej klasy są równe |
| `talenty` | Co talent zmienia w walce przy tych samych rzutach |
| `przeciwnicy` | Czy archetypy i kategorie z generatora są równie groźne |
| `trudnosc` | Czy etykieta trudności w Generatorze Starć mówi prawdę |

Wyniki surowe są w `docs/symulacje/wyniki/`, tabele w `docs/symulacje/TABELE.md`, a wnioski w `docs/symulacje/RAPORT.md`. To samo ziarno daje tę samą walkę, więc po zmianie zasady różnica w wynikach pochodzi z zasady, a nie z kości.

## Jak grają boty

- Wybierają atak, manewr albo czar o najlepszym stosunku spodziewanych Ran do segmentów i liczą się z parowaniem celu.
- Bohaterowie skupiają ogień na najsłabszym wrogu. Przeciwnicy wybierają cel losowo.
- Parują lub unikają za segmenty, których i tak nie zużyją na atak, a ranni także kosztem ataku.
- Zamaszystym i Gradem Strzał obejmują kolejnych wrogów, jeśli to się opłaca w przeliczeniu na segmenty razem z przeładowaniem.
- Punkty bonusowe zamieniają na kości, nadmiar pancerza ratują jego uszkodzeniem, używają przerzutów i leczenia z talentów.

Poziom i EXP są niezależne: poziom przyznaje MG, a EXP wpada po sesjach. Bohater ma 100 EXP na start, 100 EXP za sesję i 2 sesje między poziomami. Odkłada EXP na wybrane drogie rangi. Liczby zmienisz na początku `silnik/bohaterowie.mjs`, a badanie `rozwoj` porównuje 1, 2 i 3 sesje na poziom oraz wydawanie od razu.

Nie ma mapy, zasięgów, Punktów Losu, Sekwencji ani tagów przeciwników. Bohater odpada, gdy ma tyle Ran, ile Żywotności.

## Dokładne prawdopodobieństwa

Folder `prawdopodobienstwo/` liczy szanse bez losowania, biblioteką [icepool](https://github.com/HighDiceRoller/icepool). Potrzebny jest Python 3.12 lub nowszy. Wnioski są w `docs/symulacje/ICEPOOL.md`, a tabele w `docs/symulacje/ICEPOOL-TABELE.md`.

```bash
cd prawdopodobienstwo
```

```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
```

Test zgodności z kodem systemu. Uruchom go po każdej zmianie zasad rzutu, obrażeń lub Progów:

```bash
.venv/bin/python -m unittest
```

Tabele (około 20 sekund):

```bash
.venv/bin/python policz.py
```

- `gahla.py`: zasady zapisane w icepool. Tu dopisuje się nowe mechaniki.
- `dane.mjs`: liczby postaci i przeciwników z kodu systemu.
- `zbierz.mjs`: zapisuje rzuty botów z 2160 walk do `docs/symulacje/wyniki/rzuty.json` (kilka minut). `policz.py` porównuje je z dokładną szansą.

Do szans, Ran i porównania broni służy ten folder. Do wygranych, długości walki i wartości talentów służą symulacje.

## Podgląd okien

```bash
npm run podglad
```

`podglad/zrzuty.mjs` robi zrzuty wszystkich okien i szuka uciętych tekstów, a `podglad/bot.mjs` klika każdy przycisk.

`node podglad/skala.mjs [katalog]` otwiera kartę w 14 szerokościach od 360 do 1500 pikseli, w każdej zakładce i dla czterech postaci, także z bardzo długimi nazwami. Szuka tekstów ucinanych, nachodzących na siebie i wychodzących poza kartę.

`node podglad/zamach.mjs` sprawdza atak w kilka celów na komputerze i telefonie: osobne testy, przerzut jednego z nich i układ kart. Zrzuty trafiają do `docs/ui/zamach/`.

`node podglad/nowosci.mjs` sprawdza najnowsze okna na komputerze i telefonie: samouczek z kreatora, wybór broni, drugą reakcję, drugą broń w oknie ataku, panel walki gracza i jego zgodność z licznikiem MG oraz pasek gracza w zakładce walki. Zrzuty trafiają do `docs/ui/nowosci/`.

`node podglad/pokaz.mjs <katalog>` składa stronę pokazową motywu „Smoła i ciernie”: karta, czat, ustawienia i pozostałe okna jako zwykły HTML, bez Foundry. Ustawienia, menu, dymek i powiadomienia należą do Foundry, więc są tam odtworzone z grubsza.

## Dwie bronie

`node dwie-bronie.mjs` liczy obrażenia na segment dla pojedynczej broni, chwytu oburącz i proponowanego ataku dwiema brońmi. Opis propozycji jest w `NIEPEWNOSCI.md`, punkt P58.

## Samouczek dla nowych graczy

Gotowy plik to `gahla-resurrected/samouczek/gahla-samouczek.html`. Działa sam, w przeglądarce, bez internetu i bez Foundry. Przyciski „Samouczek” na karcie i w kreatorze prowadzą do jego kopii pod adresem https://gahlaspeedtracker.neocities.org/samouczek, bo Foundry pokazuje pliki `.html` jako zwykły tekst. Źródła są w `docs/samouczek/zrodlo/`, a zasady i liczby skrypt bierze z systemu.

```bash
npm run samouczek
```

Po każdej zmianie zasad, talentów, Ścieżek lub numeru wersji trzeba złożyć go ponownie i wgrać na tę stronę; w przeciwnym razie test `samouczek.test.mjs` nie przejdzie. `podglad/samouczek.mjs` przeklikuje całość na komputerze i telefonie i robi zrzuty do `docs/samouczek/zrzuty/`.
