# Raport z symulacji: klasy, talenty, przeciwnicy

Boty rozegrały ponad 21 tysięcy walk na prawdziwym kodzie systemu, bez Foundry. Żadna walka nie skończyła się błędem. Pełne liczby są w [TABELE.md](TABELE.md), a sposób uruchomienia w [opisie narzędzi](../../narzedzia/README.md).

Nie zmieniłem żadnej zasady. Propozycje czekają w [NIEPEWNOSCI.md](../../NIEPEWNOSCI.md) pod numerami P21–P31.

## Najważniejsze

1. **Wojownik słabnie z poziomem.** Z dwoma Żołnierzami wygrywa 93% walk na 1. poziomie i 51% na 11., a walka wydłuża się z 5 do 21 rund.
2. **Bestia jest o klasę mocniejsza od reszty.** Sama pokonuje około 5 Żołnierzy, gdy Wojownik i Łowca niecałych 3.
3. **Półmag i Kapłan są bardzo słabi na początku.** Na 1. poziomie wygrywają 32% i 26%, na 11. już 97% i 94%.
4. **Generator Starć przecenia grupy i nie docenia Bossów.** Starcie „Śmiertelne” z 8 Żołnierzami drużyna wygrywa w 83–100%. „Zbalansowany” Boss Skrytobójca na poziomach 3–8 wygrywa większość walk.
5. **19 talentów bojowych nic nie robi w kodzie**, a gracz płaci za nie EXP.
6. **Vampirs w dzień prawie nie istnieje w walce.** Wojownik wygrywa 26% w dzień i 99% w nocy.

## Klasy

Jeden bohater przeciw dwóm Żołnierzom, 100 walk na pole:

| Klasa | Poz. 1 | Poz. 5 | Poz. 11 | Ilu Żołnierzy naraz pokonuje (poz. 1 / 5 / 11) |
|---|---|---|---|---|
| Bestia (pazury) | 100% | 100% | 100% | 4,9 / ponad 6 / ponad 6 |
| Bestia (broń) | 100% | 100% | 98% | 5,7 / 5,6 / 4,7 |
| Łowca (łuk) | 92% | 97% | 100% | 2,8 / 3,1 / 4,7 |
| Wojownik | 93% | 89% | 51% | 2,8 / 2,7 / 2,1 |
| Półmag | 32% | 81% | 97% | 1,7 / 2,4 / 2,8 |
| Kapłan | 26% | 70% | 94% | 1,7 / 2,4 / 2,5 |

### Dlaczego Wojownik słabnie

Bohater dostaje za poziom ŻYW, BGŁ i Obronę, ale jego ZR stoi. Przeciwnikowi cechy rosną o 5 co poziom, a Parowanie to ZR + BGŁ − BGŁ atakującego:

| Poziom | Wojownik trafia | Wojownik paruje | Brutal paruje | Skrytobójca paruje | HP Brutala |
|---|---|---|---|---|---|
| 1 | 55 | 48 | 40 | 50 | 30 |
| 5 | 55 | 48 | 60 | 70 | 70 |
| 11 | 55 | 48 | 90 | 95 | 130 |

Na 11. poziomie prawie każde trafienie zostaje sparowane, dopóki wróg ma Reakcję, a HP jest cztery razy większe przy tej samej broni 6k10. Gdy przeciwnicy nie używają Reakcji, Wojownik wygrywa 100% i kończy w 7 rund. Dla Łowcy i Bestii różnica jest mała, a czarów nie da się sparować, więc dla Półmaga i Kapłana nie ma jej wcale.

### Dlaczego magowie zaczynają słabo

Czar to jeden rzut na UM albo WIA, bez premii z poziomu. O sile Ścieżki decyduje więc jedna cecha startowa. Na 3. poziomie:

| Ścieżka Półmaga | UM | Wygrane |
|---|---|---|
| Pionier | 37 | 4% |
| Magnetyk | 47 | 18% |
| Biały Magik | 52 | 31% |
| Dimidiagus | 57 | 46% |

## Ścieżki Życia

Ścieżki Wojownika i Łowcy są równe: wszystkie poza Vampirsem mają 90–99% wygranych. Odstają:

- **Vampirs:** 5–51% w dzień, 95–100% w nocy. Kreator zaczyna w dzień.
- **Therianin:** 55% w formie ludzkiej, 100% w formie bestii. Kreator zaczyna w formie ludzkiej.
- **Pionier:** Krasnolud Półmag z UM o 10 niższym niż Magnetyk, 4%.
- **Znawca Run:** 9%, bo ma niską WIA, a run symulacja nie używa.
- **Guślarz:** 65%, ponad dwa razy więcej niż inni Kapłani, dzięki WIA 53 i ŻYW 15.

## Talenty

Każdy talent porównałem na 8. poziomie z tym samym bohaterem bez talentu, przy tych samych rzutach. „Przewaga” mówi, o ile punktów procentowych więcej Żywotności zostaje bohaterowi niż wrogom.

**Największy zysk:** Biegłość Magiczna 4 (+71, wygrane z 19% na 78%), Szkolenie Mnicha 2 (+63), Duchowa Pięść 4 (+40), Szybkie Przeładowanie 4 (+40), Potencjał Magiczny 2 (+31), Sokole Oko (+28).

**Najlepszy zysk na 100 EXP:** Szkolenie Mnicha 1 (+41), Potencjał Magiczny 1 (+37), Święty Płomień (+19), Mocny Cios (+15).

**Drogie, a prawie niewidoczne:**

| Talent | EXP | Przewaga |
|---|---|---|
| Szkolenie Oręża 4 | 1000 | +9 |
| Mistrz Parowania 4 | 1000 | +6 (w granicach błędu) |
| Mistrzostwo Aury 4 | 1000 | +4 (w granicach błędu) |

Talentów Bestii tak nie ocenisz: ona i bez nich wygrywa prawie bez strat, więc nie ma czego poprawić.

### Talenty bez reguły w kodzie

Oburęczny, Strateg, Łamacz Zbroi, Magiczne Powidoki, Energia Krwi, Żelazne Natarcie, Mistrz Broni, Wojak, Szybki Refleks, Szybka Wymiana, Rozmach Olbrzyma, Mistrz Bloku, Uderzenie Tarczą, Grad Strzał, Błyskawiczne Otwarcie, Zwierzęcy Szał, Magiczne Manewry, Krok Widma, Niosący Sprawiedliwość.

To rozszerza punkt K2 audytu. Rozmach Olbrzyma, Uderzenie Tarczą i Grad Strzał mają w kodzie gotowe tabele liczb, ale nic ich nie czyta.

Umiejętności Magiczne i Modlitwa są w kodzie, ale kolejne rangi nic nie dają: limit kosztu czaru wynika z Tieru postaci.

Kolejne talenty mają regułę, której ta symulacja nie uruchamia, na przykład Sekwencje, dwie bronie, Punkty Losu i leczenie sojuszników. O nich raport nic nie mówi. Lista z powodami jest w [TABELE.md](TABELE.md).

## Przeciwnicy

Drużyna: Wojownik, Łowca, Półmag, Kapłan. Budżet każdego starcia generator uznaje za zbalansowany, w kilku przypadkach za łatwy.

- **Płotki, Żołnierze i Elita** przegrywają w 97–100% walk na każdym poziomie. Zwykle nie pokonują ani jednego bohatera.
- **Boss** jest jedyną groźną kategorią. Drużyna wygrywa ze Skrytobójcą 41% / 31% / 28% na poziomach 3 / 5 / 8, a z Brutalem 59–69%.
- **Boss Czołg** na 11. poziomie nikogo nie pokonuje, ale połowa walk nie kończy się w 25 rund.
- **Adept Mroku / Mag** jest najsłabszy w każdej kategorii, także jako Boss (97–100% wygranych drużyny). Generator nie daje mu ani jednego czaru.

### Czy etykieta trudności mówi prawdę

| Etykieta | Żołnierzy | Wygrane drużyny (poz. 1 / 5 / 11) | Zostaje Żywotności (poz. 1 / 5 / 11) |
|---|---|---|---|
| Zbalansowane | 5 | 100% / 100% / 100% | 89% / 87% / 88% |
| Trudne | 6 | 96% / 100% / 100% | 80% / 82% / 84% |
| Śmiertelne | 8 | 83% / 100% / 100% | 53% / 67% / 71% |

Wzór liczy SZ i poziom, a nie widzi ŻYW, obrażeń ani skupienia ognia. Bossowi liczy zwykłą SZ, choć w walce ma ją pomnożoną przez liczbę graczy, i mnożnik 4.

## Na ile temu wierzyć

- **Błąd pomiaru:** około 10 punktów przy 100 walkach i 17 przy 32. Różnice kilku punktów pomijaj.
- **Boty grają rozsądnie, nie genialnie.** Drużyna skupia ogień, a wrogowie wybierają cele losowo, więc prawdziwy MG może być groźniejszy.
- **Nie ma mapy.** Łowca nie musi uciekać, a mag nie boi się podejścia wroga. Ich wyniki są raczej zawyżone.
- **Nie ma Punktów Losu, Sekwencji ani tagów przeciwników.** Tagi generatora to opisy dla MG, więc Elita i Boss są w grze silniejsi niż tutaj.
- **200 EXP na poziom** to moje założenie, bo system nie podaje tempa. Bohater kupuje talenty typowe dla klasy.
- **Foundry nie brało udziału.** Zasady są prawdziwe, ale dokumenty i czat udaje atrapa.
