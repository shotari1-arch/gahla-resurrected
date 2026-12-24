# Trzy klasyczne karty postaci

Karty w stylu papierowych formularzy z podręczników. Nie są jeszcze częścią systemu. Układ i klimat nawiązują do WFRP 4, WFRP 2 i D&D, ale ramki, papier i ornamenty są własne.

Otwórz `index.html` w przeglądarce. Działają zakładki Postać, Walka, Ekwipunek i Talenty, rzuty na cechy i ataki oraz zaznaczanie Ran.

| Karta | Nawiązanie | Układ |
|---|---|---|
| Pergamin | WFRP 4 | Tabela cech w poziomie: rasa, ścieżka, rozwój, razem. Ciemne paski nagłówków, Rany jako kratki do skreślania |
| Czarny druk | WFRP 2 | Czarno-biały gotyk w ramie z czaszkami, profil główny i drugorzędny, Rany jako czaszki |
| Karta bohatera | D&D | Tabliczki cech w lewej kolumnie (na dole próg Sukcesu z Bonusem), tarcza Obrony, ozdobne ramki |

## Warsztat

`warsztat.html` pokazuje sześć gotowych kart: Smoła i ciernie, Kute okucia, Nocna straż, Krwawy kontrakt, Grobowa i Cierniowy zwój. Przycisk „Złóż własną” pozwala osobno zmienić papier, ramę, nagłówki, pismo, znak Ran i układ. Sześcioliterowy kod opisuje cały zestaw: wpisany po `#` w adresie otwiera tę samą kartę.

„Smoła i ciernie” jest już motywem systemu (`gahla-resurrected/styles/motyw-ciernie.css`), a jego materiały liczą `ozdoby-motyw.py` i `papirus.py` (papirus pod godłem i krew).

## Pliki

`dane.js` ma postać i wspólne kawałki karty, `karty.js` trzy pierwsze karty, a `warsztat.js` i `warsztat.css` warsztat. Papier i ornamenty liczą od zera `ozdoby.py` i `ozdoby-warsztat.py` (wymagają numpy i Pillow, wspólne narzędzia są w `pedzle.py`). Licencje: `LICENCJE.txt`.
