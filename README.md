# Srednja muzička škola Zenica — novi portal

Moderan portal s javnim dijelom i administracijom (prijava, objave, događaji, stranice, korisnici).
Bez vanjskih paketa: dovoljan je Node.js 18+.

```bash
npm start            # http://localhost:3000
```

Pri prvom pokretanju kreira se administrator (`admin`) i **lozinka se ispiše u terminalu**.
Pri prvoj prijavi traži se promjena lozinke. Alternativno: `ADMIN_USER=... ADMIN_PASSWORD=... npm start`.

## Šta radi
- **Javno:** naslovna, obavijesti (pretraga, kategorije, stranice, prilozi), O nama / Nastava / Učenici / Nagrade / Video (uredive stranice), termini, galerije, kontakt.
- **Administracija** (`/admin`): objave sa skicama, zakazivanjem i isticanjem; upload fotografija i dokumenata (do 15 MB); pregled uživo; događaji; stranice; postavke (kontakt, eDnevnik, Webmail); korisnici (administrator / urednik).
- **Sigurnost:** lozinke scrypt, sesije u HttpOnly kolačiću, CSRF zaštita, ograničenje pokušaja prijave, CSP zaglavlja, sav sadržaj se escapea.
- **Tekst:** jednostavno oblikovanje (`## naslov`, `**podebljano**`, `- lista`, `[veza](https://…)`) i `@video <YouTube link>`.

## Podaci
Sve se čuva u `data/` (`db.json` + `uploads/`). Pravite sigurnosnu kopiju tog foldera.
Postavke okoline: `PORT`, `HOST` (za server `0.0.0.0`), `DATA_DIR`, `COOKIE_SECURE=1` (iza HTTPS-a).

## Napomena o hostingu
Ovo je Node server s lokalnim fajlovima, pa ne radi na Vercelu (nema trajnog diska). Za produkciju treba VPS/Render/Railway s trajnim diskom, ili zamjena `lib/store.mjs` bazom (npr. Postgres).
