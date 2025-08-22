# Limitless Web — dynamiczna wersja (Cloudflare Pages + D1)

## Co zostało dodane
- **Formularz wyceny** (#lead-form) zapisuje zgłoszenia do bazy **D1** (tabela `quotes`) przez endpoint **/api/quotes**.
- **Panel admina**: `/admin/` — logowanie i hasło: **123** / **123**. Dane pobierane z D1.
- **Funkcje Pages** w katalogu `functions/api`: `quotes.js`, `admin-login.js`, `admin-check.js`, `admin-logout.js`.
- Inicjalizacja schematu w kodzie oraz w pliku `schema.sql`.

## Wdrożenie (Cloudflare Pages)
1. Utwórz projekt Pages z tego repozytorium. Build command: **brak**. Output directory: **/** (root).
2. W ustawieniach projektu → **D1** dodaj bazę i binding o nazwie **DB** (dokładnie `DB`).
3. (Opcjonalnie) zaimportuj `schema.sql` do D1:
   ```bash
   # przez wrangler (lokalnie)
   wrangler d1 execute <TWOJE_DB> --file=schema.sql --remote
   ```
   Nie musisz tego robić — schema tworzy się automatycznie przy pierwszym wywołaniu.
4. Zdeployuj. Formularz zapisuje do `/api/quotes`, panel dostępny pod `/admin`.
5. Jeśli używasz domeny własnej w Cloudflare, recordy NS ustawiasz na domenie w rejestrze (OVH), a w Cloudflare dodajesz **A/CNAME** do Pages albo delegujesz przez CF (zalecane).

## Typowe błędy i rozwiązania
- **405 Method Not Allowed** — wywołanie niewłaściwą metodą. `POST /api/quotes` do zapisu, `GET /api/quotes` do pobrania (tylko w panelu po zalogowaniu).
- **DB init error: incomplete input** — użyj kompletnego `schema.sql` z tego repo (tabela `quotes` ma zdefiniowane wszystkie kolumny).
- **Brak dostępu do listy** — `/api/quotes` wymaga ciasteczka admina; zaloguj się przez `/admin/login.html` (123/123).
- **CORS** — API działa na tej samej domenie, dodano `OPTIONS` na wszelki wypadek.

— wygenerowano 2025-08-22T08:43:14.743712Z
