# Gahla Resurrected — system dla Foundry VTT V14

Pełny system RPG **Gahla Resurrected** dla **Foundry VTT V14** (zweryfikowany z `14.368`, język polski).

Aktualna wersja: **0.20.0-beta**. Pełna historia zmian znajduje się w pliku [CHANGELOG.md](CHANGELOG.md).

## Najważniejsze funkcje

- **Testy k100 i wyniki krytyczne:** rzuty cech, Odporności i Doświadczeń z obsługą Ułatwienia/Utrudnienia (lustrzane cyfry), automatycznymi krytykami (01–05 / 96–100), wyborem lokacji oraz podglądem Progu i szansy trafienia w procentach.
- **Walka segmentowa i Tracker:** zarządzanie segmentami (SZ/OP), Akcjami Długimi, Przeniesieniem, PAS, Reakcjami (Unik, Parowanie, deklaracje obrony graczy), walką dwiema brońmi, atakami na wiele celów (Zamaszysty, Grad Strzał) oraz cofaniem ostatniego rozliczenia.
- **Rany, Progi obrażeń i HP:** pełna obsługa Progów obrażeń (fizycznych, magicznych, duchowych), Pancerza na lokacjach, Penetracji, Bariery, Aury, Punktów Losu, Trwałych Ran oraz skali HP dla Płotek i Żołnierzy.
- **Kreator postaci i rozwój:** rasy, archetypy, Ścieżki Życia, wybór metody ustalania cech startowych przez MG (losowanie, pule rzutów, rozdział 40 punktów, wartości z MG), Drzewko Talentów z kontrolą wymagań i rang, niezależne awanse poziomów oraz dziennik EXP.
- **Magia, cuda, manewry i zwoje:** Kreator Zdolności (zaklęcia Półmaga, cuda Kapłana, manewry, Magiczne Manewry, zwoje), Skupienie, Ryzyka Półmaga, Źródła Mocy, makra na pasku oraz bezpieczny importer zdolności `.json`.
- **Narzędzia Mistrza Gry:** Generator Starć ze skalą trudności przeciw drużynie, Kuźnia Przedmiotów Magicznych i Run, własne efekty/talenty MG, panel sesji (nagrody EXP i awanse) oraz integracja z chmurowym **Gahla Web Studio** (linki postaci, zaproszenia dla nowych graczy, Skrzynka zatwierdzeń MG i Strefa MG).
- **Wbudowany samouczek:** kompletny przewodnik zasad działający offline (`samouczek/gahla-samouczek.html`), dostępny z poziomu karty postaci i kreatora.

## Wymagania i instalacja

- **Foundry VTT:** wersja `14` lub nowsza (zweryfikowano na `14.368`).

### Instalacja przez manifest (zalecana)

W Foundry VTT przejdź do **Systemy gry → Zainstaluj system** i wklej adres manifestu:

```text
https://github.com/shotari1-arch/gahla-resurrected/releases/latest/download/system.json
```

### Instalacja ręczna

1. Wykonaj kopię zapasową świata i zamknij Foundry VTT.
2. Skopiuj katalog `gahla-resurrected` do katalogu `Data/systems/` w instalacji Foundry.
3. Uruchom Foundry i utwórz nowy świat lub zaktualizuj istniejący (migracje danych uruchamiają się automatycznie po zalogowaniu MG).

## Dokumentacja i licencje

- [CHANGELOG.md](CHANGELOG.md) — pełna historia wersji systemu.
- `samouczek/gahla-samouczek.html` — wbudowany samouczek gracza.
- [assets/LICENCJE.txt](assets/LICENCJE.txt) — informacje o autorstwie i licencjach zasobów graficznych i krojów pisma.
