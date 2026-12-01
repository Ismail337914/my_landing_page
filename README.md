# Nexora Digital website

Vite static site in three languages (`/en/`, `/de/`, `/bs/`). Node 20+ is required.

```bash
npm run dev     # Vite development server
npm run build   # Vite build -> dist/
npm run preview # preview the Vite build
npm run check   # translations, SEO, anchors, assets, geometry
```

## Where things live

| What | File |
| --- | --- |
| Copy in every language | `src/i18n/en.mjs`, `de.mjs`, `bs.mjs` (same keys; `npm run check` fails on any mismatch) |
| Portfolio projects | `src/data/projects.mjs` (+ `work.items.<id>` copy in each language file) |
| Contact details, socials, form endpoint | `src/config.mjs` (or environment variables below) |
| Corner radii | `src/geometry.mjs` (generates the `--r-*` tokens) |
| Styles / client script | `src/styles/main.css`, `src/client/main.js` |
| Sections | `src/components/sections.mjs` |

## Configuration (environment variables, read at build time)

`NEXORA_SITE_URL`, `NEXORA_BASE_PATH` (e.g. `/my_landing_page` on GitHub Pages), `NEXORA_EMAIL`, `NEXORA_WHATSAPP`, `NEXORA_WHATSAPP_DISPLAY`, `NEXORA_FORM_ENDPOINT`, `NEXORA_LINKEDIN`, `NEXORA_GITHUB`, `NEXORA_INSTAGRAM`.

The contact form posts JSON to `NEXORA_FORM_ENDPOINT` when set (for example a Formspree endpoint). Without it, the form validates and opens the visitor's email app with the message prefilled.

## Replace before launch

- Email, WhatsApp number and social links
- The four placeholder projects (names, descriptions, screenshots in `public/projects/`, links)
- `NEXORA_SITE_URL` (canonical, hreflang and sitemap use it)
- Fonts: the site uses system fonts. To self-host, add `@font-face` rules and put the family first in `--font-display` / `--font-body`. Self-hosting avoids sending visitor IPs to Google, which matters in Germany.
- `public/og.png` can be regenerated with `NODE_PATH=$(npm root -g) node scripts/make-og.mjs` (needs `sharp`)

## Languages

Bosnian is the default at `/` and first in the language switcher (BS, EN, DE; change `languages` and `defaultLanguage` in `src/config.mjs`). A visitor who has switched language before is sent to their language; nobody is redirected by location. The switcher keeps the current section (`/en/#services` becomes `/de/#services`).
