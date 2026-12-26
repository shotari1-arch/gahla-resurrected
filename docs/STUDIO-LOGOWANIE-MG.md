# Logowanie MG do Gahla Web Studio

Opis dla osoby, która ma dostęp do kodu serwera i strony Web Studio (Cloudflare Worker). Tego kodu nie ma w tym repozytorium. Strona systemowa jest gotowa w `gahla-resurrected/module/web-studio-sync.mjs` i `gahla-resurrected/module/studio-klucz.mjs`.

Stan serwera sprawdzony 26.12.2026: poniższe trzy adresy odpowiadają „Nie znaleziono endpointu API” (404). Do czasu ich dodania system używa logowania ręcznego i nowego połączenia.

## Co dodać na serwerze

| Zapytanie | Kto wysyła | Odpowiedź |
|---|---|---|
| `POST /api/gm/key/rotate` z treścią `{ "newGmKey": "..." }` | Foundry, z nagłówkami `X-Gahla-World-Id` i `X-Gahla-Gm-Key` (stary klucz) | `{ "ok": true }` |
| `POST /api/gm/login-token` bez treści | Foundry, z tymi samymi nagłówkami | `{ "loginToken": "...", "expiresIn": 60 }` |
| `POST /api/gm/login` z treścią `{ "loginToken": "..." }` | strona Web Studio, bez klucza | `{ "worldId": "...", "session": "...", "expiresIn": 43200 }` |

Wymagania:

1. **Wymiana klucza** zapisuje nowy klucz i w tej samej operacji unieważnia stary, wszystkie sesje MG i niewykorzystane tokeny tego świata. Nowy klucz ma co najmniej 32 znaki.
2. **Token logowania** jest losowy, ma co najmniej 32 znaki z zakresu `A-Z a-z 0-9 _ -`, działa raz i wygasa po 60 sekundach. Nie może zawierać klucza MG.
3. **Jednorazowość** musi być niepodzielna: odczyt i usunięcie tokenu to jedna operacja, na przykład `DELETE ... RETURNING` w D1 albo Durable Object. Workers KV tego nie zapewnia.
4. **Sesja** zastępuje klucz na stronie. Strona wysyła ją w nagłówku `X-Gahla-Gm-Session`, a serwer przyjmuje ją we wszystkich zapytaniach `/api/gm/...` oprócz `key/rotate` i `login-token`. Te dwa wymagają klucza.
5. Serwer przechowuje skróty (SHA-256) klucza, tokenów i sesji zamiast samych wartości.
6. `world/init` z istniejącym ID świata i innym kluczem musi zwracać 403 i niczego nie zmieniać. Tego nie sprawdzałem na działającym serwerze, bo próba zapisałaby na nim dane.

## Co zmienić na stronie

- `studio.mjs`, funkcja `boot`: usunąć obsługę `#gm=ID:klucz`. Dodać `#gm-login=token`: najpierw wyczyścić adres przez `history.replaceState`, potem wysłać token do `/api/gm/login` i użyć zwróconej sesji.
- `gm-studio.mjs`: wysyłać `X-Gahla-Gm-Session` zamiast klucza i zapisywać w przeglądarce sesję, a nie klucz. Dawny wpis `gahla_gm_studio_auth_v1` usunąć.
- „Ręczne logowanie MG” może zostać jako droga awaryjna. Klucz powinien wtedy posłużyć tylko do pobrania sesji.

## Jak zachowuje się system

- Gdy serwer zna `login-token`, Strefa MG otwiera się pod adresem `#gm-login=token`.
- Gdy odpowiada 404, system otwiera stronę bez żadnych danych w adresie i pokazuje okno z przyciskami do skopiowania World ID i klucza.
- Gdy serwer zna `key/rotate`, klucz ze starych światów wymienia się sam przy pierwszym starcie świata przez MG.
- Gdy nie zna, system proponuje nowe połączenie: nowe ID świata i nowy klucz. Stary klucz pasuje wtedy tylko do dawnego zapisu na serwerze. Po wdrożeniu serwera warto te dawne zapisy usunąć.

Kolejność wdrożenia jest dowolna. System po dodaniu tych adresów zacznie z nich korzystać bez zmian.
