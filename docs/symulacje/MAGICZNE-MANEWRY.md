# P67: Magiczne Manewry — trzy propozycje i symulacje

**W grze od 0.18.0-beta: wariant B z większą zniżką OP, 1 / 2 / 4 / 6 zamiast 0 / 1 / 2 / 3.** Czar zawsze dodaje co najmniej 1 OP. Reszta raportu opisuje porównanie sprzed tej decyzji.

**Nowsze badanie samej zniżki, na poprawionym narzędziu:** [MAGICZNE-MANEWRY-ZNIZKA.md](MAGICZNE-MANEWRY-ZNIZKA.md).

## Wersja wprowadzona do gry

| Miara | B ze starą zniżką | **B w grze** | Ta sama zniżka bez minimum 1 OP |
|---|---:|---:|---:|
| Wchodzi w całości, na jedno użycie | 29,1% | **28,9%** | 29,9% |
| Jak często bot sam go wybiera | 8,5% ataków | **9,6% ataków** | 40,3% ataków |
| Zmiana wygranych, gdy bot wybiera sam | +0,8 ± 1,1 | **+1,8 ± 1,5** | +2,7 ± 2,3 |
| Co daje sama magia (wygrane, pkt proc.) | +2,4 ± 3,0 | **+3,2 ± 3,1** | +5,6 ± 2,9 |
| Co daje sama magia (długość walki, rundy) | +0,03 ± 0,32 | **−0,25 ± 0,33** | −0,74 ± 0,30 |

- **Talent zaczyna się opłacać.** Oba wyniki wygranych wychodzą tuż poza błąd pomiaru. To nadal mała premia.
- **Za +1 OP mieści się teraz czar 2k10**, a nie 1k10. Mag bojowy wplata 5–6k10 zamiast 3–5k10.
- **Minimum 1 OP jest potrzebne.** Bez niego mały czar jest darmowy i bot wybiera go w 40% ataków zamiast zwykłych Manewrów.
- Nowe serie to 2800 walk na tych samych ziarnach i przeciwnikach: `node symulacje.mjs magiczne "--filtr=\|D0?\+?\|"`.

## Wynik

**Polecam wariant B, „splot gotowych zdolności”.** Wchodzi w całości prawie dwa razy częściej niż wersja z Almanachu (29,1% użyć wobec 16,4%), oszczędza jeden rzut i korzysta z kreatorów, które już działają.

**Żaden wariant nie wzmacnia jednak postaci w mierzalny sposób.** Sama magia zmienia wygrane o −2,2 do +2,4 punktu procentowego, a to mieści się w błędzie pomiaru. Jeśli talent za 100 EXP ma dawać wyczuwalną siłę, trzeba podnieść jego liczby niezależnie od wariantu.

## Trzy warianty

Wspólne dla wszystkich: jedna ranga za 100 EXP, dostęp bojowy T2 i magiczny T1, zajęty slot Manewru, brak kar OP w Sekwencji.

### A. Wierny Almanachowi

- Budujesz obie części od zera. Część magiczna ma najwyżej połowę zwykłej Złożoności: 3 / 5 / 8 / 10 na T1–T4.
- Zasięg to Rzucający albo Dotyk, efekt jest Natychmiastowy, bez Ryzyk Półmaga. Skupienie jest dozwolone.
- Możesz wymieniać gwiazdki Manewru na punkty czaru, jedna za jeden.
- Płacisz OP ataku i czaru razem, ze zniżką 0 / 1 / 2 / 3 na część magiczną.
- Rzucasz osobno na trafienie i osobno na UM albo WIA. Czar działa tylko wtedy, gdy uda się i trafienie, i jego własny test.

**System robi sam:** limity, wymianę, koszt, oba testy, obrażenia i Rany. **Zostaje u MG:** wzmocnienie samego siebie po nietrafionym ciosie, bo Almanach tego nie rozstrzyga.

### B. Splot gotowych zdolności (polecany)

- Łączysz przygotowany Manewr z przygotowanym czarem lub cudem. Obowiązują te same limity i zniżki co w A.
- Nie ma budowania od zera ani wymiany gwiazdek.
- Rzucasz raz. Ten sam wynik k100 porównujesz z progiem trafienia i z progiem czaru.
- Nietrafiony cios zatrzymuje też czar.

**System robi sam:** listę pasujących czarów, koszt, jeden rzut, oba wyniki, obrażenia i Rany. **Zostaje u MG:** czary o nietypowym działaniu, tak jak przy zwykłym rzucaniu.

### C. Zaklęty cios

- Dopłacasz do ataku od 1 OP do limitu 2 / 3 / 4 / 5 na T1–T4. Każdy OP daje 1k10 obrażeń.
- Nie ma czaru ani drugiego testu. Wystarczy trafić.

**System robi sam:** wszystko. **Zostaje u MG:** opis efektu, bo stanów, leczenia ani Bariery tu nie ma.

## Koszt i ryzyko

| | A | B | C |
|---|---|---|---|
| Koszt wdrożenia | **duży** | **średni** | **mały** |
| Co trzeba zrobić | Nowy kreator z dwiema częściami, limity i wymiana, nowy zapis zdolności, atak z dwoma testami, karta czatu | Pole „Splot z czarem” w oknie ataku, wspólny rzut, rozliczenie czaru na karcie czatu | Pole „Dopłata” w oknie ataku i kilka linii w liczeniu kości |
| Podobne do | Kreatora Zdolności | „Drugiej broni” z wersji 0.17.0 | Pola modyfikatora |
| Ryzyko, że zepsuje coś innego | **wysokie:** kreator, przygotowanie zdolności, stare zapisy | **średnie:** okno ataku, przerzuty i cofanie rzutu | **niskie:** tylko suma kości i OP |
| Zgodność z Almanachem | pełna | inny rzut, bez wymiany | tylko pomysł |

## Porównanie w symulacji

| Miara | A | B | C |
|---|---:|---:|---:|
| **Wchodzi w całości**, na jedno użycie | 16,4% | **29,1%** | 50,1% |
| Trafia sama część bojowa | 42,6% | 43,7% | 50,1% |
| Jak często bot sam go wybiera | 7,5% ataków | 8,5% ataków | 7,5% ataków |
| Zmiana wygranych, gdy bot wybiera sam | +0,5 ± 1,0 | +0,8 ± 1,1 | +0,8 ± 1,1 |
| **Co daje sama magia** (wygrane, pkt proc.) | −2,2 ± 3,1 | **+2,4 ± 3,0** | +1,3 ± 1,6 |
| Co daje sama magia (długość walki, rundy) | +0,38 ± 0,31 | +0,03 ± 0,32 | −0,46 ± 0,19 |

Tabela obejmuje walki solo trzech postaci: wojownika-maga, świętego rycerza i łowcy-maga. „±” to przedział 95%. Pełne liczby, także według poziomu, ziaren i drużyny, są w [MAGICZNE-MANEWRY-TABELE.md](MAGICZNE-MANEWRY-TABELE.md).

### Postacie magiczne i niemagiczne

Wygrane solo, gdy bot sam wybiera działania:

| Postać | Bez Magicznych Manewrów | A | B | C | Zwykła klasa |
|---|---:|---:|---:|---:|---:|
| Wojownik-mag | 71,8% | 71,7% | 73,0% | 73,3% | Wojownik 78,5% |
| Święty rycerz | 54,8% | 56,2% | 55,7% | 55,3% | Wojownik 78,5% |
| Łowca-mag | 92,3% | 92,7% | 92,7% | 92,7% | Łowca 89,5% |
| Mag bojowy | 28,7% | 30,7% | 31,3% | 28,7% | Półmag 46,7% |

Połączenie walki z magią kosztuje Wojownika i Półmaga więcej, niż Magiczne Manewry oddają. Łowca-mag jest silny i bez nich, a jego bot prawie nigdy po nie nie sięga.

W drużynie na 8. poziomie różnice w zdrowiu po walce nie przekraczają około 1 punktu procentowego, gdy bot wybiera sam.

## Dlaczego B

1. **Częściej działa.** W A trzeba wygrać dwa osobne rzuty, więc pięć z sześciu użyć kończy się bez czaru. Jeden rzut w B prawie podwaja skuteczność.
2. **Ma najlepszy wynik samej magii.** +2,4 to za mało na dowód, ale w obu zestawach ziaren wynik jest dodatni (+2,2 i +2,7). W A oba są ujemne.
3. **Wymiana z wariantu A nie pomaga.** Wojownik-mag i święty rycerz nigdy jej nie użyli. Łowca-mag użył jej do ataku za 2 OP i wygrywał rzadziej: 82,0% walk zamiast 90,7% bez wymiany.
4. **C nie daje Wojownikowi nic nowego.** Zwykły Manewr już dziś zamienia OP na kości po tej samej cenie. Wojownik-mag i święty rycerz stoczyli z C dokładnie te same walki co ze zwykłym Manewrem: 600 na 600. Zapłaciliby 100 EXP za to, co już mają.

**Co mówi przeciw B:** w drużynie, przy używaniu zawsze, przewaga znika. Sama magia zmienia zdrowie drużyny po walce o −0,2 ± 1,9 punktu w B, +0,4 ± 1,6 w A i +1,1 ± 0,9 w C.

**Największa słabość B:** efekt jest za słaby jak na 100 EXP. Siedem z dziesięciu użyć nadal nie daje czaru, a przewaga nad zwykłym Manewrem nie wychodzi poza błąd pomiaru. Wspólny rzut odchodzi też od Almanachu, który chce dwóch testów.

## Jak to sprawdzałem

- **18 200 walk** na prawdziwym kodzie systemu, bez błędów, w tym 2800 na każdy wariant. Metoda i przeciwnicy są te same co w [głównym raporcie](RAPORT.md).
- **Cztery postacie z dwoma dostępami** na poziomach 5, 8 i 11, solo przeciw dwóm i trzem Żołnierzom, oraz w drużynie na poziomie 8 przeciw pięciu elitom.
- **Dwa zestawy ziaren:** te same co wcześniej (od 1) i świeże (od 5001). Każdy wariant grał te same walki.
- **Dwa zachowania bota:** wybiera sam albo używa Magicznego Manewru zawsze, gdy go stać.
- **Kontrola bez magii.** Postać zmuszona do Magicznych Manewrów wygrywała na 8. poziomie o około 18 punktów więcej. Dodałem więc postać zmuszoną do takiego samego, ale zwykłego Manewru, i zyskała prawie tyle samo (+16,8). Pomagał tani Manewr mieszczący się w rundzie, nie czar.

### Czego to nie mówi

- Boty używają części magicznej tylko do obrażeń. Stany, leczenie i Bariera mogą być dla gracza warte więcej.
- Konstrukcję dobiera program, który szuka najwyższych obrażeń na segment. Gracz może wybrać inaczej.
- Mag bojowy trafia mieczem w 20% przypadków, więc jego wyniki mówią o złej broni, a nie o wariancie.

## Jak czytałem niejasne miejsca

| Miejsce | Przyjęte w symulacji |
|---|---|
| Kolejność w wymianie gwiazdek | Najpierw wymiana, potem limit Złożoności. Pozwala to przekroczyć limit i może być nadużyciem |
| Tier części magicznej | Niższa z dwóch wartości: dostęp archetypu i ranga talentu magicznego |
| Zasięg Dotyk przy łuku | Strzała przenosi czar |
| Wzmocnienie siebie po nietrafieniu | Nie występuje w walkach |

Powtórzenie: `cd narzedzia && node symulacje.mjs magiczne`, potem `node raport-magiczne.mjs`. Całość trwa około 18 minut.
