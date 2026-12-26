# Pytania do współtwórcy

Wiadomość do wysłania. Wystarczy krótka odpowiedź przy numerze. Do tego czasu nazwy i teksty w grze zostają bez zmian. Miejsca, których dotyczą, mają znak ★ z numerem pytania. Spis jest pod wiadomością.

---

Cześć! Przeglądam teksty w systemie Gahla i mam osiem pytań o świat. Wystarczy odpisać krótko przy numerze.

**Nazwy**

1. **Rasa krwiopijców.** W grze występuje jako Vampir, Vampirs, Vampirsi i Wampir. Jak brzmi nazwa jednej postaci, a jak całej rasy?
2. **Bóg czasu.** Zolaan czy Zolan? Przy jego talentach jest Zolaan, ale jeden opis mówi „Kapłan Zolana”.
3. **Dwa metale z Tieru 3** mają nazwy ze znakiem zapytania: „Metal Runiczny (Rhasdar?)” daje dodatkowe miejsce na runę, a „Metal Magiczny (Adamantyt?)” wzmacnia umagicznienie broni i zbroi. Jak mają się nazywać? W grze jest też moneta adamantytowa, więc czy to ten sam metal?

**Rasy i talenty**

4. **Kevru i Lud Stali** są wpisane jako rasy, którymi nie da się jeszcze grać. Czy gracze mają o nich wiedzieć, czy na razie je ukryć?
5. **Pamięć Krwi**, talent krwiopijców, ma cztery rangi, a opis to tylko „wspomnienia krwi”. Co postać widzi albo pamięta na każdej randze? Jeżeli rangi niczym się nie różnią, może wystarczy jedna?
6. **Pionier**, Ścieżka krasnoludzkiego Półmaga, ma najsłabszą magię ze wszystkich Ścieżek Półmaga i w próbnych walkach wygrywa najrzadziej. Czy to celowo ktoś, komu magia słabo wychodzi, czy lepiej go wzmocnić?
7. **Kto widzi w ciemności?** W grze mogą to teraz mieć krasnoludy, Erusanie, Kastianie, krwiopijcy, Therianie i Niziołki. Nie mogą ludzie, Olagowie, Taurosi i Sharii. Czy to się zgadza ze światem?

**Jeśli będzie ochota**

8. **Krótkie scenki do samouczka.** Rozdziały zaczynają się teraz od suchych zasad. Pasowałyby tam 2–3 zdania ze świata Gahli na początek: test k100, Ułatwienie i Utrudnienie, walka, trafienie i Rany, tworzenie postaci, rozwój.

---

## Gdzie szukać po odpowiedzi

Wyszukaj w repozytorium sam znak ★ albo znak z numerem, na przykład ★3. Gracze go nie widzą, bo jest tylko w komentarzach.

| Znak | Temat | Miejsca |
|---|---|---|
| ★1 | Nazwa rasy krwiopijców | `module/content.mjs` (rasa i cztery talenty), `module/creation-catalog147.mjs` |
| ★2 | Zolaan czy Zolan | `module/content.mjs` (trzy talenty bóstwa i Przeczucie Przyszłości) |
| ★3 | Nazwy metali i moneta | `module/content.mjs` (metale), `templates/actor/character-sheet.hbs` (sakwa) |
| ★4 | Kevru i Lud Stali | `module/content.mjs` (dwie rasy i Przewodnik Mocy) |
| ★5 | Pamięć Krwi | `module/content.mjs`, `module/blood-memory135.mjs` |
| ★6 | Pionier | `module/content.mjs`, `module/life-path134.mjs` |
| ★7 | Kto widzi w ciemności | `module/content.mjs` |
| ★8 | Scenki do samouczka | `docs/samouczek/zrodlo/samouczek.html`, początek sześciu rozdziałów |

Ścieżki `module` i `templates` są w folderze `gahla-resurrected`. Nazwa „Wampir” jest też sprawdzana w kodzie `blood-memory135.mjs` i `talent-eligibility.mjs`, więc po jej zmianie trzeba poprawić oba pliki.
