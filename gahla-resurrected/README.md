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

---

# Gahla Resurrected 0.19.0-beta — nowa karta postaci

- **Nowy wygląd „Smoła i ciernie”** na karcie, w oknach systemu, na czacie i w samouczku. Zastępuje „Pióra” i jest jedynym wyglądem systemu.
- **Godło:** na karcie i w samouczku jest czarny feniks z logo. Papirus pod godłem na karcie napełnia się krwią, gdy przybywa Ran albo ubywa HP.
- **Pasek z boku karty** pokazuje wszystko, co zmienia się w trakcie gry: Rany albo HP z przyciskami − i +, Barierę z przyciskami − i +, Progi obrażeń, Aurę, Los i aktywne stany. Widać go w każdej zakładce.
- **Kość przy rzutach:** pole ze znakiem kości wykonuje rzut. Mają go cechy, Odporności, Doświadczenia oraz przyciski ataku, manewru i magii. Liczby bez kości służą tylko do odczytu.
- **Podpowiedzi:** po najechaniu na wartość karta podaje, do czego ona służy. Przycisk „Zasady” otwiera samouczek, a postać z Ranami równymi Żywotności ma na pasku napis „Stan śmiertelny”.
- **Skalowanie:** wielkość liter i układ zależą od szerokości karty. Długie imiona, tabele i przyciski mieszczą się w oknie od 360 do 1500 pikseli.
- **Postać:** Odporności, Trafienie i Sloty są od razu pod cechami, a Odporność rzucasz jednym kliknięciem. Pod nimi są Doświadczenia z rzutem z Ułatwieniem, Cechy Specjalne i nowe pole Notatki.
- **Walka:** jedna tabela zbiera broń w ręku, przygotowane manewry i przygotowaną magię. Każdy wiersz ma liczby i przycisk użycia. „Atak” przy broni otwiera okno ataku z tą bronią.
- **Ekwipunek:** na górze są broń i pancerz, a Sakwa jest teraz obok pancerza na ciele.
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

- **Strefa MG (1 klik z Narzędzi MG → „👑 Otwórz Strefę MG (WWW)”):** automatycznie synchronizuje aktualną drużynę graczy do chmury i otwiera przeglądarkę zalogowaną jako MG (z ukryciem klucza z paska adresu).
- **Wizualny Układacz Starć z puzzli:** 68 kanonicznych puzzli-tagów z bestiariusza + „+ Własny puzzel MG”, miernik trudności SBSM v3 przeciw realnej drużynie z Foundry; zatwierdzenie w Skrzynce MG tworzy gotowych Aktorów przeciwników oraz zapisuje Szablon Starcia.
- **Kuźnia Przedmiotów Magicznych i Run:** 18 kanonicznych aspektów, 10 metali, klątwy, artefakty, losowanie łupu 1 klikiem oraz wysyłka do folderu *Gahla — Skarby MG* lub bezpośrednio na kartę wybranego gracza.
- **Wizualny Kreator Specjalnych Talentów i Efektów:** składanie modyfikatorów cech, obrony, ataków, opóźnień, slotów i mostu drugiego archetypu z klocków `±` oraz wysyłka do Biblioteki MG lub prosto na gracza.
- **Chmurowa Biblioteka MG:** zapisywanie, edycja i ponowne używanie starć, przedmiotów i talentów z każdego urządzenia.

---

# Gahla Resurrected 0.12.43-beta — Skrzynka Web Studio w Narzędziach MG, makra na pasek i sprawdzanie aktualizacji

- **Skrzynka Web Studio w oknie „Narzędzia MG”:** dodano dedykowany pasek z przyciskami **„Skrzynka Web Studio”** (z licznikiem oczekujących), **„↻ Sprawdź zmiany”** (odpytuje chmurę na żywo bez restartu Foundry) oraz **„⚡ Na pasek makr”**.
- **Przypinanie na pasek makr:** zarówno **Skrzynkę Web Studio**, jak i samo okno **Narzędzia MG** można jednym kliknięciem przypiąć jako makro na pasku makr Foundry.
- **Sprawdzanie aktualizacji systemu z GitHuba:** przycisk **„Sprawdź aktualizację systemu”** w nagłówku Narzędzi MG sprawdza, czy na GitHub Releases pojawiła się nowsza wersja.
- **Poprawka układu:** naprawiono ściśnięty przycisk „Eksport zasad gracza (JSON / Markdown)” w górnym pasku Narzędzi MG.

---

# Gahla Resurrected 0.12.42-beta — Gahla Web Studio & Skrzynka zatwierdzeń MG

- **Połączenie z Gahla Web Studio (`https://gahla-studio.gahla-resurrected.workers.dev`):** gracze mogą między sesjami (gdy Foundry jest wyłączone) tworzyć i edytować czary, cuda, manewry, przygotowany zestaw, ekwipunek, plan rozwoju za EXP oraz nowe postacie w przeglądarce.
- **Prywatny link postaci (1 klik MG):** w menu `Narzędzia GM` na karcie postaci dodano `🌐 Link Web Studio` (automatyczna rejestracja świata, synchronizacja snapshotu, kopiowanie i odnawianie tokenu gracza) oraz automatyczną synchronizację w tle po zmianach na udostępnionych postaciach.
- **Zbiorcza Skrzynka zatwierdzeń MG z kategoriami:** w panelu Aktorów (`Web Studio`) i w `Narzędzia GM` (`📬 Skrzynka Web Studio`) dodano okno z zakładkami (`Wszystkie`, `Nowe Postacie`, `Czary i Cuda`, `Manewry`, `Ekwipunek i Przygotowanie`, `Rozwój (EXP)`, `Strefa MG`). Każde zgłoszenie jest **ponownie walidowane przez silnik Foundry** przed zatwierdzeniem; edycje istniejących czarów/manewrów zachowują `_id` i makra na pasku.
- **Link zaproszenia dla nowych graczy:** MG może skopiować kod/link zaproszenia (`?invite=...`), którym nowy gracz tworzy pełną postać przed 1. sesją i wysyła ją prosto do skrzynki MG.

---

# Gahla Resurrected 0.12.41-beta — balans zasad, wariant punktowy i automatyczne aktualizacje GitHub

- **Szybkość ras (SZ):** podniesiono bazową Szybkość Taurosa (`4 → 5`) i Krasnoluda (`5 → 6`).
- **Wyrównanie Ścieżek Życia (Wojownik / Łowca / Tauros Dziki Czarownik):** wyrównano sumy statystyk 10 Ścieżek Wojownika, 3 najwyższych Ścieżek Łowcy (`Ręka Boga`, `Oprawca`, `Śpiewak`) oraz `Taurosa Dzikiego Czarownika` przy zachowaniu ścisłej proporcji `Rozwój = Cecha / 5`.
- **Kreator postaci — wariant punktowy (opcjonalny):** obok klasycznego losowania (`1k3 ŻYW`, `1k10` na cechę) dodano wariant punktowy (`+2 ŻYW` oraz `40 pkt` do rozdania na 7 cech, maks. `10` na cechę).
- **Broń Lekka / Szybka:** dodano cechę `Szybka` do broni lekkich (`Sztylet`, `Lewak`, `Kusza Ręczna`) oraz premie `+1 Penetracji` przy Sukcesie z Bonusem lub Krytycznym (liczone po ostatecznym rzucie, z uwzględnieniem przerzutów).
- **Nowy talent — Desperacka Inkantacja (Półmag / Kapłan T2):** po nieudanym, niekrytycznym teście rzucania Zaklęcia lub Cudu pozwala wydać 1 Punkt Losu (zamiast przerzutu albo po nieudanym przerzucie) i wyzwolić efekt z połową mocy. Obsługiwany bezpośrednio z karty rzutu na czacie.
- **Dwustopniowy próg SF dla ciężkiego ekwipunku (SF 40 / 50):** `SF ≥ 50` brak kar; `SF 40–49` połowa kar (Ciężka Zbroja `−40` Obrony, Ciężka Broń `−10` Obrony i `+1 OP`, Ciężka Tarcza `−10` Obrony); `SF < 40` pełne kary (`−50` Obrony zbroi, `−25` Obrony / `+2 OP` broni, `−25` Obrony tarczy).
- **Automatyczne aktualizacje z GitHub Releases:** w `system.json` dodano `url`, `manifest` i `download` wskazujące na `https://github.com/shotari1-arch/gahla-resurrected`.

---

# Gahla Resurrected 0.12.40-beta — audyt stabilności, tracker, akcje długie, makra i porządki

- **Stabilność scrolla we wszystkich oknach:** ujednolicone znaczniki `data-gahla-scroll` w 11 szablonach, `overflow-anchor: none` dla wszystkich kontenerów przewijanych, optymalizacja `ui-state.mjs` (throttle `requestAnimationFrame` bez skanowania `*` przy każdym pikselu) i `ui147.mjs`, zapamiętywanie scrolla przed `submit()` (`submitOnChange`) oraz rozdzielenie ID pól `generalTalent` w Kreatorze Postaci.
- **Rany i HP w obu trackerach:** dodano kompaktowe znaczniki `Rany X/Y` i `HP X/Y` w prawym panelu Combat Trackera Foundry oraz poprawiono widoczność w oknie Trackera Inicjatywy Gahla — MG widzi HP i Rany wszystkich uczestników, a gracz wyłącznie Rany swoich postaci (HP Płotek/Żołnierzy jest ukryte przed graczami).
- **Akcja Długa i ujednolicone okno wyboru:** po pełnej opłacie i rozstrzygnięciu Akcji Długiej w nowej rundzie postać nie traci już pozostałych segmentów (`done` pozostaje `false`). Ujednolicono okno wyboru *(Akcja Długa / Przeniesienie / Anuluj)* w atakach, zaklęciach i ręcznym rozliczaniu w Trackerze, naprawiono spójność z niepowiązanymi tokenami i usunięto podwójne wywołanie `advanceGahlaTurn`.
- **Kreator zaklęć:** jedna lista rozwijana dla „Usunięcie / odporność na stan” (wybór stanu automatycznie dolicza koszt 2), rozdzielenie wybranej cechy dla premii (+10) i kary (−10), czytelny zapis `Koszt 2 → −1 OP netto` oraz usunięcie nieaktualnych tekstów o dopłacie +1 dla Kapłana i koszcie reakcji przy Przeniesieniu.
- **Makra manewrów i zaklęć na pasku:** dodano przeciąganie wierszy manewrów oraz przycisk ⚡ „Dodaj do paska makr” (analogicznie do zaklęć) z wyborem broni/modyfikatora i sprawdzeniem przygotowania.
- **Dodatkowy archetyp (efektywny Tier):** naprawiono widoczność Talentów Boskich w Drzewku Talentów dla drugiego archetypu Kapłan, wybór cechy `UM`/`WIA` i tabeli Pecha według szkoły zaklęcia/cudu, licznik slotów dla dwuszkolnych postaci, `Nasycenie Źródła Mocy` oraz limit inputa Skupienia w kreatorze.
- **Porządki paczki:** usunięto historyczny balast dokumentacyjny (ponad 2,5 MB starych raportów, zrzutów ekranu i plików `0.12.23`) z archiwum produkcyjnego Foundry.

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

# Gahla Resurrected 0.12.35-beta — Sakwa i pełne nazwy cech

- Nagłówek panelu monet: Sakwa (zamiast Pieniądze).
- Wszystkie dziesięć statystyk na karcie postaci wyświetlają teraz pełne nazwy i skróty z kanonicznego Almanachu.
- Ten sam format nazw w awaryjnej edycji NPC i opisach przycisków testów.
- Zmiana prezentacyjna: system.stats.*, kości, obliczenia, waluty i importer bez zmian.
- Zachowano mechanikę sześciu monet i kursy z wersji 0.12.34.

Pełny raport: docs/REPORT-0.12.35.md

---

# Gahla Resurrected 0.12.34-beta — przelicznik sakiewki

- Zachowano sześć oddzielnych pól monet z 0.12.33-beta.
- Wprowadzono wyświetlanie wartości całej sakiewki zgodnie z kanonem: 100 miedzianych = srebrna; następne nominały mają przelicznik 10:1 (złota, platynowa, adamantytowa, mythrilowa).
- Podsumowanie odświeża się podczas wpisywania i po otwarciu karty. Przelicznik jest wyłącznie informacyjny — nie zmienia liczby monet gracza i nie wymienia ich bez jego decyzji.
- Dawne pole tekstowe pozostaje zachowane. Nie ruszano walki, magii, importera i Almanachu.

Raport: docs/REPORT-0.12.34.md

---

# Gahla Resurrected 0.12.33-beta — sześć walut

- Karta postaci: oddzielne liczniki monet miedzianych, srebrnych, złotych, platynowych, adamantytowych i mythrilowych.
- Każdy nominał ma osobne pole liczbowe (całkowite, >= 0), zapisane w system.wallet.
- Nie ustawiono kursów wymiany ani łącznej wartości — takie zasady nie zostały ustalone.
- Dawne pole system.money pozostaje w schemacie, a istniejący wpis jest widoczny w rozwijanej sekcji, żeby gracz mógł go ręcznie przenieść bez utraty danych.
- Pozostałe funkcje 0.12.32-beta, w tym Ryzyka Półmaga i pełna nazwa SF, bez zmian.

Pełny raport: docs/REPORT-0.12.33.md

---

# Gahla Resurrected 0.12.32-beta - Foundry V14

Trzy poprawki karty i kreatora:
- Ryzyka Półmaga: poprawiono mylący opis i rozliczenie prezentowane w kreatorze. Mechaniczny kalkulator już wcześniej obniżał Złożoność przed kontrolą Tieru; jego formuła nie została zmieniona.
- Pieniądze: edytowalne pole tekstowe na karcie postaci (system.money) z dowolnym zapisem kwoty i waluty. Brak automatycznego przeliczania nominałów bez kanonu.
- Rozwinięcie SF do „Siła Fizyczna (SF)” w widoku cech i w edycji NPC. Wewnętrzny klucz system.stats.sf i wszystkie rzuty pozostają bez zmian.

Poprzednia wersja: 0.12.31-beta Ability Import. Szczegóły w docs/REPORT-0.12.32.md.

---

# Gahla Resurrected 0.12.31-beta - Foundry V14

**Ability Import: czary i manewry z zewnętrznego Kreatora HTML.**

- Na karcie postaci, w zakładkach Magia i Manewry, użyj przycisku **Importuj zdolność (.json)**.
- Wybierz JSON eksportowany przez Kreator Zdolności CANON FOUNDRY. Po sprawdzeniu zobaczysz podsumowanie i potwierdzisz dodanie nowego, nieprzygotowanego przedmiotu.
- Foundry ponownie przelicza konstrukcję według obecnego kanonu i talentów danej postaci; nie ufa kosztom ani zatwierdzeniom zapisanym w pliku.
- Manewry wymagają wybrania wyposażonej broni. Rezerwacja Aury używa dotychczasowego mechanizmu bez dodatkowych potrąceń.
- Własne Ryzyko wymaga zatwierdzenia MG. Automatyczne przenoszenie GM Custom i hybryd nie jest obsługiwane.
- Poprawiono walidację wartości 1,5 dla broni półtoraręcznych.

**Kanon magii:** Ryzyka Półmaga obniżają Złożoność *przed* kontrolą Tieru; wraz z Ulubionym Zaklęciem i Skupieniem nie są odejmowane drugi raz. Obowiązują też aktualne minima OP.

Szczegóły: docs/REPORT-0.12.31.md. System 0.12.30-beta z 17.11.2026 jest wersją bazową; historyczne informacje poniżej mogą dotyczyć wcześniejszych reguł.

---

# Gahla Resurrected 0.12.30-beta — Foundry V14

**Korekta Skupienia i zgodności dokumentacji** na bazie 0.12.29-beta-UIFIX.

Skupienie: każdy poziom (maksimum = Tier postaci) pokrywa 1 punkt bazowego kosztu aspektów **przed** kontrolą limitu Complexity, ale dodaje +3 OP. Bazowy koszt nie jest nadpisywany; po legalności Skupienia nie odejmuje się ponownie. Ryzyka Półmaga nadal obniżają Final Casting Cost **po** sprawdzeniu Tieru.

Przykład: Półmag T2, bazowy koszt 11, Skupienie 1 ⇒ Complexity 10, legalny czar, +3 OP; bazowy koszt 12, Skupienie 2 ⇒ Complexity 10, +6 OP.

Zachowano wszystkie poprawki UI z 0.12.29-beta. Nie zmieniono talentów, obrażeń, postaci ani migracji światów.

**Instalacja:** po wykonaniu kopii świata i wyłączeniu Foundry rozpakuj katalog `gahla-resurrected` do `Data/systems`. Raport: `docs/REPORT-0.12.30.md`; testy: `docs/TEST-RESULTS-0.12.30.txt`. Oddzielny aktualny Almanach HTML jest dostępny jako osobny plik i nie jest wymagany do działania systemu.
