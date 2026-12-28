# Gahla Resurrected 0.20.6-beta — bezpieczeństwo i porządek w wersjach

- **Tworzenie postaci i tury graczy:** prośby graczy trafiają do MG przez wbudowane zapytania Foundry, a nadawcę podaje serwer. Gracz potrzebuje w Foundry uprawnienia do wysyłania zapytań do innych użytkowników (Query User). Domyślnie mają je wszyscy gracze.
- **Okna, karty na czacie i wydruk zdolności:** nazwy i opisy są zawsze pokazywane jako zwykły tekst.
- **Koszt akcji gracza:** atak, czar i każda inna akcja gracza odejmują segmenty tak samo jak u MG, także wtedy, gdy gracz nie otworzył jeszcze zakładki walki albo ma w niej inne starcie. Wcześniej taka akcja była bez kosztu, a obrona mogła odnowić segmenty.
- **PAS w zakładce walki:** nad listą uczestników gracz widzi, czy jest jego kolej, i ma przycisk PAS dla własnej postaci. Jeśli MG zapisał jej Akcję Specjalną, przycisk tej akcji jest obok. Pełny licznik nadal ma tylko MG.
- **Samouczek i opisy:** numer wersji zgadza się z systemem.

---

# Gahla Resurrected 0.20.1–0.20.5-beta — samouczek i Panel sesji MG

- **Samouczek:** przyciski na karcie i w kreatorze otwierają go na stronie internetowej, w nowej karcie przeglądarki.
- **Panel sesji MG:** otworzysz go także z paska narzędzi sceny oraz z okna Narzędzia MG. Oba przyciski widzi tylko MG.

---

# Gahla Resurrected 0.20.0-beta — wyniki krytyczne i szansa trafienia

- **Wyniki krytyczne:** 01–05 na kościach to zawsze krytyczny sukces, a 96–100 zawsze krytyczna porażka. Ułatwienie i Utrudnienie nie zamieniają cyfr takiego wyniku.
- **Lokacja po krytycznym sukcesie:** za 2 Punkty Bonusowe wybierasz miejsce trafienia. W ataku kilkoma strzałami wybór dotyczy całej salwy. Atak celowany ma już wybrane miejsce.
- **Szansa trafienia:** okno ataku pokazuje Próg i szansę w procentach, a okno obrony także skutek wybranego Uniku i szansę Parowania. Liczby zmieniają się razem z wyborem. MG widzi je zawsze, a graczom może je ukryć w ustawieniach świata.
- **Zwój:** po użyciu system pyta, czy go usunąć. Karta na czacie działa dalej także po usunięciu zwoju.
- **Talenty rasowe:** Widzenie w Ciemności, Wytrzymały i Mocna Skóra mają listy ras. Kreator pokazuje tylko talenty dostępne dla wybranej rasy. Postać, która już ma taki talent spoza swojej listy, zachowuje go na obecnej randze.
- **Grad Strzał:** żadna ranga nie ma Utrudnienia. T1 ma −1k10, T2 pełne obrażenia, a T3 trzeci cel.
- **Krok Widma:** druga ranga daje dwa użycia na walkę.
- **Łamacz Zbroi T4:** Ułatwienie działa przeciw średniej i ciężkiej zbroi. U przeciwnika bez zbroi w ekwipunku wystarczy Pancerz 3.
- **Wygląd:** ramka z cierni na karcie i w oknach jest cieńsza.
- **Bezpieczeństwo Web Studio:** klucz MG jest zapisany tylko w przeglądarce MG, a nie w ustawieniach świata, które widzą gracze. Nie pojawia się też w adresie strony. Przy pierwszym starcie świata system usuwa stary klucz i go wymienia. Jeśli serwer nie obsługuje wymiany, MG może założyć nowe połączenie. Klucz skopiujesz, wkleisz i wymienisz w ustawieniach systemu pod „Klucz MG”.
- **Duże drużyny w Web Studio:** gdy postacie nie mieszczą się w jednym zapytaniu, wysyłają się w paczkach po najwyżej 15, z paskiem postępu. Po błędzie przycisk „Dokończ wysyłkę” w Skrzynce Web Studio wysyła tylko brakujące i zmienione postacie. Mała drużyna wysyła się jak dotąd.

---

# Gahla Resurrected 0.19.0-beta — nowa karta postaci

- **Nowy wygląd „Smoła i ciernie”** na karcie, w oknach systemu, na czacie i w samouczku. Zastępuje „Pióra” i jest jedynym wyglądem systemu.
- **Godło:** na karcie i w samouczku jest czarny feniks z logo. Papirus pod godłem na karcie napełnia się krwią, gdy przybywa Ran albo ubywa HP.
- **Pasek z boku karty** pokazuje wszystko, co zmienia się w trakcie gry: Rany albo HP z przyciskami − i +, Barierę z przyciskami − i +, Progi obrażeń, Aurę, Los i aktywne stany. Widać go w każdej zakładce.
- **Kość przy rzutach:** pole ze znakiem kości wykonuje rzut. Mają go cechy, Odporności, Doświadczenia oraz przyciski ataku, manewru i magii. Liczby bez kości służą tylko do odczytu.
- **Podpowiedzi:** po najechaniu na wartość karta podaje, do czego ona służy. Przycisk „Samouczek” otwiera samouczek, a postać z Ranami równymi Żywotności ma na pasku napis „Stan śmiertelny”.
- **Skalowanie:** wielkość liter i układ zależą od szerokości karty. Długie imiona, tabele i przyciski mieszczą się w oknie od 360 do 1500 pikseli.
- **Postać:** Odporności, Trafienie i liczba rzeczy, które można przygotować, są od razu pod cechami, a Odporność rzucasz jednym kliknięciem. Pod nimi są Doświadczenia z rzutem z Ułatwieniem, Cechy Specjalne i nowe pole Notatki.
- **Walka:** jedna tabela zbiera broń w ręku, przygotowane manewry i przygotowaną magię. Każdy wiersz ma liczby i przycisk użycia. „Atakuj” przy broni otwiera okno ataku z tą bronią.
- **Ekwipunek:** na górze są broń i pancerz, a Sakwa jest teraz obok pancerza na ciele.
- **Przyciski nazywają skutek:** zamiast „Zatwierdź” i „OK” okna mają „Wybierz obronę”, „Wydaj punkty” albo „Zadaj 3 Rany”. Usunięcie i zakończenie sesji zawsze proszą o potwierdzenie.

- **Czat:** karta ataku i obrażeń pokazuje wynik oraz przyciski. Składniki rozwija „Jak to policzono”.

- **Klikanie wierszy:** wiersz przedmiotu na karcie otwiera jego okno, a wiersz manewru albo czaru rozwija opis.

- **Jeden wygląd zaznaczenia:** wybrana zakładka albo filtr ma czerwony pas, a włączony stan, przedmiot lub przygotowana zdolność jasny.

- **Pismo:** karta, okna i samouczek mają po cztery wielkości liter. Zniknęły cienie pod literami, przejścia kolorów na polach i kolorowe paski z lewej strony.

- **Nazwy okien MG:** okno ma jedną nazwę w menu, na przycisku i na pasku tytułu. Przeciąganie narzędzi na pasek makr jest w Narzędziach MG.

- **Samouczek:** zasady są opisane od nowa: definicja, sposób rozliczenia, wyjątki i przykład.
- **Czary i cuda wymagają talentu:** Umiejętności Magicznych albo Modlitwy. Bez talentu postać może użyć zwoju po udanym teście UM albo WIA. Zwój tworzy MG w Kreatorze Zdolności, polem „Zwój”. Zwój nie zajmuje slotu.
- **Zamaszysty:** dodatkowy cel broni się testem ZR. Udany test oznacza, że cios go nie trafia. Unik jako Reakcja dodaje swoją premię do tego testu zamiast do Obrony.
- **Grad Strzał:** od T3 atak nie ma Utrudnienia.
- **Krok Widma:** raz na walkę test ZR. Sukces daje niewidzialność do końca tury albo do pierwszego ataku.
- **Start z bronią dwuręczną:** postać dostaje też schowany Sztylet. Do łuku ma 12 strzał, a do kuszy 12 bełtów. Liczbę sztuk zmienia się przyciskami − i + w Ekwipunku.
- **Broń:** Włócznia sięga o 2 m dalej, a Maczuga nie obniża już Obrony. Dotyczy to także broni w istniejących światach.
- **Odporność na stany:** Przerażenie zawsze testuje się Odpornością Psychiczną, Ślepotę Duchową, a Szok Magiczną.
- **Trwałe Rany:** każda Rana nogi z wynikiem od 61 zmniejsza ruch o połowę. Pazury ranią jak broń sieczna.

---

# Gahla Resurrected 0.18.0-beta — Magiczne Manewry

- **Magiczne Manewry:** talent ma przycisk „Połącz Manewr z czarem”. Wybierasz Manewr oraz zaklęcie lub cud, a system tworzy z nich gotowy Magiczny Manewr. Znajdziesz go w zakładce Manewry i w oknie ataku.
- **Jeden rzut k100, dwa progi:** wynik porównujesz z progiem trafienia oraz z progiem UM (Kapłan: WIA). Gdy oba testy są udane, cel otrzymuje cios i czar. Gdy udany jest tylko test trafienia, działa sam cios. Gdy atak chybi, czar przepada.
- **Koszt:** do OP Manewru dochodzi końcowy koszt czaru pomniejszony o 1/2/4/6 na T1/T2/T3/T4, lecz nie mniej niż 1.
- **Jaki czar:** zasięg Dotyk lub Rzucający, Natychmiastowy, bez Ryzyk, o Złożoności najwyżej 3/5/8/10. Okno podaje, dlaczego dany czar nie pasuje.
- **Sloty:** Magiczny Manewr zajmuje jeden slot Manewru i jeden slot Zaklęcia lub Cudu.

---

# Gahla Resurrected 0.17.0-beta — dwie bronie, panel walki gracza i jedenaście talentów

- **Atak dwiema brońmi:** w oknie ataku i Manewru jest pole „Druga broń”. To jeden test trafienia: dochodzi połowa kości i połowa kosztu drugiej broni. Bez Oburęcznego masz −20 do trafienia. Oburęczny i Chwyt Tytana działają na każdej randze.
- **Panel walki na karcie:** w zakładce „Walka” gracz widzi na żywo swoje segmenty, Reakcje i to, czy jest jego kolej. Rozlicza tam inną akcję, Akcję Długą, Reakcję, Przeniesienie, Akcję Specjalną i PAS, a ostatnie rozliczenie może cofnąć.
- **Tracker** jest teraz oknem MG. Obie strony pokazują ten sam stan.
- **Talenty, które system liczy sam:** Mistrz Bloku, Wojak, Szybka Wymiana, Błyskawiczne Otwarcie, Magiczne Powidoki, Energia Krwi, Żelazne Natarcie, Niosący Sprawiedliwość, Zwierzęcy Szał, Strateg i Ostoja Wędrowca.
- **Broń ciężka** nie obniża Obrony przy SF od 50. Przy SF 40–49 jest to −10, a poniżej 40 −25. Premia metalu zbroi zostaje także przy karze za małą SF.
- **Rany na HP:** u Płotek i Żołnierzy jedna Rana to tyle HP, ile mają Żywotności. Leczenie, Bariera i „+1 Rana” działają teraz także na nich.
- **Przerażenie** od czaru lub broni samo zapamiętuje, kto je wywołał.
- **Strefy Kapłana** można opłacić Akcją Długą. Strefa powstaje po opłaceniu segmentów.
- **Metale:** kowal run daje zbroi +1 Pancerza zamiast +2, a Metal Antymagiczny zadaje obrażenia fizyczne.
- **Szkolenie Mnicha:** Pancerz zatrzymuje także dodatkową kość ciosu bez broni.
- **Mistrz Sekwencji T4:** wybór awansu trafienia w oknie ataku działa także przy Manewrze.

---

# Gahla Resurrected 0.16.0-beta — runy, trzy talenty i krótszy Boss

- **Runa Obrażeń i Runa Elementu** naprawdę dodają po 1k10 do obrażeń broni. Po trafieniu z Bonusem broń z Runą Elementu każe też celowi testować Odporność na stan żywiołu, na przykład Podpalenie.
- **Mistrz Broni:** wybierasz rodzaj broni przy zakupie każdej rangi i masz +10 do trafienia każdym wybranym. Postacie, które mają już ten talent, wybierają na karcie, w części „Wybory / konfiguracja postaci”. Zmienić wybór może tylko MG.
- **Szybki Refleks:** w jednej rundzie możesz raz użyć Uniku i raz Parowania. Okno obrony i Tracker pokazują, która reakcja jeszcze została.
- **Łamacz Zbroi:** broń dwuręczna do walki wręcz ma Penetrację 1, a od T3 2. Na T4 atakujesz z Ułatwieniem cele w ciężkiej zbroi.
- **Boss** z Generatora Starć ma Pulę Ran ×2,5 zamiast ×3, zaokrągloną w górę. Bossowie utworzeni wcześniej zachowują swoje liczby.
- **Samouczek dla nowego gracza** jest teraz w systemie i otwiera się przyciskiem w kreatorze postaci.

---

# Gahla Resurrected 0.15.1-beta — osobne testy Zamaszystego

- **Zamaszysty:** każdy dodatkowy cel ma teraz osobny test trafienia i osobną lokację, zgodnie z Almanachem. Wcześniej jeden rzut rozstrzygał o wszystkich celach naraz. Koszt ataku i połowa obrażeń dla dodatkowych celów się nie zmieniły.
- **Utrudnienie i Ułatwienie** wynikające ze stanu albo reakcji celu działają tylko w teście przeciw temu celowi.
- **Przerzut** powtarza jeden test. Punktem Losu można przerzucić także test przeciw dodatkowemu celowi, a pozostałe trafienia zostają bez zmian.
- **Grad Strzał** nadal ma jeden wspólny rzut z Utrudnieniem.

---

# Gahla Resurrected 0.15.0-beta — rozwój postaci i kreator

- **Poziom przyznaje MG** za kamień milowy. Gracz nie podniesie go sam, a EXP nie ma na niego wpływu. W panelu sesji MG przyznaje EXP, awans albo jedno i drugie wybranym postaciom naraz. Historia rozwoju zapisuje także awanse.
- **EXP nie przepada:** można je wydać od razu albo zbierać na droższy talent. Podpowiadana nagroda za sesję to 100 EXP.
- **Cechy startowe:** MG wybiera w ustawieniach świata, jak gracze je ustalają: jeden rzut na cechę (domyślnie), od 7 do 20 rzutów do rozłożenia na cechy, rozdział 40 punktów, wartości ustalone z MG albo wybór gracza.
- **Nauczyciel:** Czytanie/Pisanie, Rzemieślnik i Runotwórstwo wymagają przy nauce nauczyciela albo drugiej drogi zapisanej w talencie.
- **Każdą cechę da się rozwijać:** Namiestnik Światła i Kultysta mają przyrost ZR +1 zamiast 0. Istniejące postacie dostaną go po wczytaniu świata.
- **Efekty czarów** wchodzą zwykle dopiero po nieudanym teście celu. Na karcie czaru MG może dla każdego stanu osobno ustawić, że wchodzi od razu.
- **Rozwój za EXP** działa tylko dla postaci graczy.
- **Naprawione:** postać gracza z rozdziałem punktów i zerem w cesze była odrzucana, a powrót z punktów do losowania zostawiał wpisane punkty jako rzuty. Talenty Człowieka i Olaga losowały się dwa razy, przez co MG mógł odrzucić postać z Rzemieślnikiem.

---

# Gahla Resurrected 0.14.0-beta — balans po symulacjach

- **Przeciwnicy z Generatora Starć:** ZR rośnie o 2 za poziom zamiast o 5. Pozostałe cechy rosną jak dotąd. Przeciwnicy utworzeni wcześniej zachowują swoje liczby.
- **Skala trudności:** Boss liczy się ×7 zamiast ×4, a „Śmiertelne” zaczyna się od stosunku 2,5 zamiast 1,6.
- **Złożoność czaru** ogranicza ranga talentu Umiejętności Magiczne albo Modlitwa: 5, 10, 15 i 20. Postać bez talentu ma limit 5. Czar zapisany wcześniej ponad ten limit wymaga wyższej rangi albo przebudowy. Przeciwnicy zostają przy limicie z Tieru.
- **Rozmach Olbrzyma:** tańszy Zamaszysty, od T2 dodatkowy cel i −10 do Obrony, od T3 pełne obrażenia dla trzech celów, na T4 raz na walkę atak bronią dwuręczną o bazowym koszcie 4 OP.
- **Uderzenie Tarczą:** Akcja Specjalna z liczbą użyć na walkę. Oszałamia, od T3 przy bonusie także Powala, na T4 cel testuje odporność z Utrudnieniem.
- **Grad Strzał:** Akcja Specjalna na 2–3 cele albo, na T4, na obszar z testem Uniku każdego celu.
- **Zamaszysty** rozlicza kolejne zaznaczone cele: jeden rzut, osobna obrona każdego celu, połowa obrażeń.
- **Talenty bez automatyki** mają oznaczenie „Rozstrzyga MG” w drzewku, w oknie zakupu, w kreatorze postaci i w panelu sesji.
- **Kreator postaci:** broń dwuręczna, także łuk, zajmuje obie ręce i postać zaczyna tylko z nią.

---

# Gahla Resurrected 0.13.0-beta — nowy wygląd „Pióra”

- Nowy wygląd wszystkich okien: karta postaci, przedmioty, kreatory, drzewko talentów, tracker, generatory, okna dialogowe i karty na czacie.
- Karta postaci: feniks wypala się od skrzydeł w dół wraz z Ranami (albo utratą HP), Rany, Bariera, Obrona, Szybkość, Biegłość, Aura i Los są zawsze widoczne z boku. Układ zakładek bez zmian.
- Progi obrażeń w jednej tabeli dla obrażeń fizycznych, magicznych i duchowych; wzory w rozwinięciu. Test cechy uruchamia kliknięcie całej cechy.
- Zmiana awatara przeniesiona do menu Narzędzia.
- Jeden arkusz stylów zamiast dwóch: 57 KB zamiast 117 KB. Wygląd nie zależy od jasnego lub ciemnego motywu Foundry i dopasowuje się do szerokości okna.
- Zasady, dane postaci i makra pozostają bez zmian.

---

# Gahla Resurrected 0.12.44-beta — Strefa MG w Gahla Web Studio (Etap 2)

- Dodano przycisk „Otwórz Strefę MG (WWW)” w Narzędziach MG i Skrzynce Web Studio (auto-synchronizacja składu drużyny graczy do chmury).
- Dodano pełną obsługę importu pakietów `gm_tool` w Skrzynce MG: `gm_encounter` (tworzy Aktorów + Szablon Starcia), `gm_item` (Biblioteka MG lub bezpośrednio na wybranego gracza) oraz `gm_talent` (Talent Specjalny / Przedmiot fabularny / ActiveEffect + opcjonalny Drugi Archetyp).
- Wdrożono wizualną Strefę MG w Web Studio: Puzzle Starć & NPC (z własnymi puzzlami MG), Kuźnia Przedmiotów Magicznych, Kreator Specjalnych Talentów i Efektów oraz Chmurowa Biblioteka MG.

---

# Gahla Resurrected 0.12.43-beta — Skrzynka Web Studio w Narzędziach MG, makra i sprawdzanie aktualizacji

- Dodano pasek Gahla Web Studio w oknie **Narzędzia MG** (`setup.hbs`): Skrzynka Web Studio z licznikiem, „Sprawdź zmiany” (na żywo bez restartu) oraz „Na pasek makr”.
- Dodano przycisk „Narzędzia na pasek makr” oraz „Sprawdź aktualizację systemu” (GitHub Releases) w nagłówku Narzędzi MG i przycisk „Na pasek makr” w samej Skrzynce Web Studio.
- Naprawiono układ przycisku „Eksport zasad gracza (JSON / Markdown)” w `.gahla-setup-intro`.

---

# Gahla Resurrected 0.12.42-beta — Gahla Web Studio & Skrzynka zatwierdzeń MG

- Dodano `module/web-studio-sync.mjs` oraz szablon `templates/apps/studio-inbox.hbs` łączące Foundry z **Gahla Web Studio** (`https://gahla-studio.gahla-resurrected.workers.dev`).
- Dodano przyciski `🌐 Link Web Studio` i `📬 Skrzynka Web Studio` w `Narzędzia GM` oraz przycisk `Web Studio` w panelu Aktorów.
- Zbiorcza skrzynka zatwierdzeń MG pogrupowana na kategorie (`Nowe Postacie`, `Czary i Cuda`, `Manewry`, `Ekwipunek i Przygotowanie`, `Rozwój (EXP)`, `Strefa MG`) z pełną re-walidacją każdej propozycji po stronie Foundry przed zapisem.
- Automatyczna synchronizacja snapshotów udostępnionych postaci w tle oraz link zaproszenia dla nowych graczy (`?invite=...`).

---

# Gahla Resurrected 0.12.41-beta — balans zasad, wariant punktowy i GitHub Releases

- Podniesiono bazową Szybkość (`SZ`) Taurosa (`4 → 5`) i Krasnoluda (`5 → 6`).
- Wyrównano Ścieżki Życia Wojownika (10 ścieżek), Łowcy (`Ręka Boga`, `Oprawca`, `Śpiewak`) i `Taurosa Dzikiego Czarownika` (`Rozwój = Cecha / 5`).
- Dodano opcjonalny wariant punktowy w Kreatorze Postaci (`+2 ŻYW`, `40 pkt` na 7 cech, maks. `10` na cechę).
- Broń `Lekka` / `Szybka` zyskuje `+1 Penetracji` przy Sukcesie z Bonusem lub Krytycznym (po ostatecznym rzucie, wliczając przerzuty).
- Dodano talent `Desperacka Inkantacja` (`Półmag / Kapłan T2`) wraz z przyciskiem na karcie nieudanego rzucania czaru/cudu na czacie (1 PL → efekt z połową mocy).
- Wprowadzono dwustopniowy próg `SF 40 / 50` dla Ciężkiej Zbroi, Ciężkiej Broni i Ciężkiej Tarczy.
- Skonfigurowano `url`, `manifest` i `download` w `system.json` dla aktualizacji przez GitHub Releases (`shotari1-arch/gahla-resurrected`).

---

# Gahla Resurrected 0.12.40-beta — audyt stabilności, tracker, akcje długie, makra i porządki

- Stabilność przewijania i optymalizacja `ui-state.mjs` oraz `ui147.mjs` we wszystkich oknach.
- Znaczniki `Rany X/Y` i `HP X/Y` w prawym Combat Trackerze Foundry i poprawka prywatności w Trackerze Gahla (MG widzi wszystko, gracz tylko Rany własnych postaci).
- Akcja Długa nie odbiera już pozostałych segmentów po rozstrzygnięciu w kolejnej rundzie; ujednolicone okno *Akcja Długa / Przeniesienie / Anuluj* dla ataków, czarów i Trackera.
- Kreator zaklęć: jedna lista rozwijana dla usuwania stanu (koszt 2), niezależna cecha dla premii i kary, czytelna etykieta `Koszt 2 → −1 OP netto`, usunięcie nieaktualnych napisów o dopłacie +1 Kapłana i −1 reakcji przy Przeniesieniu.
- Makra na pasku także dla manewrów (przeciąganie wiersza + przycisk ⚡).
- Naprawa 5 błędów drugiego archetypu (Talenty Boskie, UM/WIA i tabela Pecha według szkoły, podwójne sloty, Źródło Mocy, limit Skupienia).
- Usunięcie historycznego balastu z produkcyjnej paczki ZIP.

---

# Gahla Resurrected 0.12.39-beta — Akcja Długa dla ataku

- Naprawa: atak/manewr droższy niż dostępne segmenty (np. 9 OP przy 2 SZ) proponował tylko Przeniesienie, a po odmowie nic się nie działo. Zgodnie z zasadą „Długie akcje” okno daje teraz wybór: Akcja Długa / Przeniesienie / Anuluj.
- Akcja Długa ataku: dostępne segmenty są wydawane od razu, reszta jako dług w kolejnych rundach (bez Reakcji). Po pełnej opłacie atak na zapisany cel rozstrzyga się automatycznie, bez drugiej opłaty; obrona celu jest deklarowana w chwili rozstrzygnięcia.
- Anulowanie Akcji Długiej usuwa odłożony atak.
- Zawiera 0.12.36–0.12.38.

---

# Gahla Resurrected 0.12.38-beta — własny rzut MG

- MG: prawy przycisk myszy na przycisku rzutu na karcie (test cechy, Atak, Rzuć zaklęcie/manewr) otwiera okno „Własny rzut MG”. Podany wynik k100 (1–100) zastępuje losowanie w następnym teście tej postaci, po czym akcja wykonuje się normalnie.
- Puste pole czyści zapisany wynik. Gracze nie widzą tej opcji.
- Zawiera 0.12.37 (naprawa segmentów gracza) i 0.12.36 (makra zaklęć, pozycje okien).

---

# Gahla Resurrected 0.12.37-beta — atak gracza a segmenty

- Naprawa: gracz nie mógł zaatakować („Brak segmentów…”), choć MG mógł. Przyczyna: token postaci gracza był niepowiązany z aktorem (actorLink: false) — walka liczyła segmenty na kopii w tokenie, a gracz działał z karty aktora bazowego.
- Kontrola segmentów przed atakiem/zaklęciem liczy z tego samego stanu, z którego są pobierane (uczestnik walki).
- Postacie graczy (typ character) mają teraz zawsze powiązany token: nowe postacie, nowo stawiane tokeny i jednorazowa migracja istniejących prototypów oraz tokenów na scenach. Tokeny potworów/NPC bez zmian.
- Zawiera zmiany 0.12.36 (osobne makra zaklęć, pozycje okien).

---

# Gahla Resurrected 0.12.36-beta — osobne makra zaklęć i pozycje okien

- Każde zaklęcie/cud można dodać jako osobne makro na pasku: przycisk ⚡ „Dodaj do paska makr” w wierszu albo przeciągnięcie całego wiersza.
- Okna Gahla (karty postaci/przedmiotów, narzędzia MG, kreatory) zapamiętują pozycję i rozmiar; po ponownym otwarciu lub F5 wracają w to samo miejsce, a odświeżenie treści ich nie przestawia. Pamięć per przeglądarka gracza; pozycja poza ekranem jest dociągana do widoku.
- Makro rzuca dokładnie to zaklęcie (aktualne dane z karty), bez okna wyboru.
- Bazą jest 0.12.35-beta UPDATED (tagi aspektów, drugi archetyp z efektywnym Tierem).

---

# Gahla Resurrected 0.12.35-beta

## Pełne nazwy statystyk i Sakwa (23.11.2026)
- Zmieniono nagłówek Pieniądze na Sakwa.
- Wszystkie 10 statystyk pokazują kanoniczne pełne nazwy ze skrótami w nawiasie.
- Zmieniono odpowiednie etykiety pól NPC i opisy testów.
- Bez zmian w identyfikatorach i mechanicznym działaniu cech ani w walutach.

---

# Gahla Resurrected 0.12.34-beta

## Przelicznik monet (23.11.2026)
- Kursy miedź:srebro = 100:1, pozostałe sąsiednie nominały = 10:1.
- Na karcie obliczana na żywo wartość łączna w formie uporządkowanych nominałów oraz równoważnik w miedzianych.
- Bez zmiany wpisanych monet i bez konwersji danych historycznych.
- Nowe testy regresji walut i wyliczeń BigInt.

---

# Gahla Resurrected 0.12.33-beta

## Sześć nominałów monet (23.11.2026)
- Rozdzielono sakiewkę na sześć niezależnych liczników miedzi, srebra, złota, platyny, adamantytu i mythrilu.
- Dodano persisted system.wallet z sześcioma nieujemnymi liczbami całkowitymi.
- Zachowano poprzednie pole system.money (także na karcie, jeśli niepuste) bez automatycznej konwersji.
- UI responsywny, bez zmian w mechanice walki, magii i importerze.

---

# Gahla Resurrected 0.12.32-beta

## Czytelność Ryzyk, pieniądze i etykieta SF (23.11.2026)
- Wyeliminowano opis sprzeczny z aktualnym kanonem: Ryzyka Półmaga obniżają koszt konstrukcji / Złożoność przed kontrolą Tieru.
- Podgląd rozkłada obliczenie na koszt aspektów, Ulubione, Skupienie, Ryzyka, Złożoność, koszt rzucenia i OP.
- Nowe pole system.money z ręczną edycją w sekcji „Pieniądze” na karcie postaci.
- W statystykach na karcie i edycji NPC zamiast SF: „Siła Fizyczna (SF)”. Identyfikatory danych bez zmian.
- Mechanika walki, magia, Almanach i importer Ability Import pozostają bez zmian.

---

# Gahla Resurrected 0.12.31-beta

## Ability Import — 17.11.2026
- Bezpieczny importer JSON z zewnętrznego Kreatora Zdolności dla spell i maneuver.
- Pełne przeliczenie kosztów i walidacja aktualnego kanonu dla wybranej postaci; podgląd przed utworzeniem.
- Dopasowanie realnie wyposażonej broni, istniejąca rezerwacja Aury; żadne zgody MG nie są kopiowane z pliku.
- Blokada GM Custom i niezatwierdzonych rozstrzygnięć, odrębna kontrola własnego Ryzyka.
- Poprawka walidacji broni 1,5-ręcznej oraz testy.
- Bez zmian w Almanachu, talentach, trackerze czy zasadach walidacji czarów.

---

# Gahla Resurrected 0.12.30-beta

## Skupienie — korekta zasad, 2026-11-17
- Skupienie ma maksymalnie tyle poziomów, ile wynosi Tier **postaci**: T1 = 1, T2 = 2, T3 = 3, T4 = 4.
- 1 poziom pokrywa 1 punkt Base Aspect Cost **przed** sprawdzeniem Complexity/Tieru i dodaje +3 OP.
- Zaklęcie o bazowym koszcie 11 na T2 staje się legalne ze Skupieniem 1 (Complexity 10); przy koszcie 12 potrzebuje Skupienia 2 (Complexity 10).
- Skupienia nie odejmuje się ponownie od Final Casting Cost. Ryzyka Półmaga są osobnym, późniejszym etapem.
- Ujednolicono kalkulator kreatora, walidację ActorAbility i zapis zaklęcia.
- Rozbudowano regresje o granice T1–T4 i kombinację z Ryzykami; przygotowano poprawiony, osobny Almanach HTML.
- Ujednolicono opisy Complexity/Skupienia w kreatorze, karcie zaklęcia i komunikatach czatu.

## Poprzednia wersja
0.12.29-beta: potwierdzenia operacji MG, zabezpieczenie dwukliku, role przycisków i diagnostyka UI. Wszystkie te funkcje zachowano.

Szczegóły: `docs/REPORT-0.12.30.md`.
