import { esc } from "./html.mjs";
import { site } from "../config.mjs";
import { dictionaries, htmlLang } from "../i18n/index.mjs";
import { nav, hero, services, work, about, process, contact, footer } from "./sections.mjs";

const abs = (path) => `${site.url}${site.basePath}${path}`;
const rel = (path) => `${site.basePath}${path}`;

export const pageUrl = (lang) => abs(`/${lang}/`);

const seo = (lang, t) => {
  const alternates = site.languages
    .map((l) => `<link rel="alternate" hreflang="${l}" href="${pageUrl(l)}" />`)
    .join("\n    ");
  const ogLocales = site.languages
    .filter((l) => l !== lang)
    .map((l) => `<meta property="og:locale:alternate" content="${site.locales[l]}" />`)
    .join("\n    ");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: pageUrl(lang),
    description: t.meta.description,
    logo: abs("/favicon.svg"),
    ...(site.socials.some((s) => s.url) ? { sameAs: site.socials.filter((s) => s.url).map((s) => s.url) } : {}),
  };
  return `
    <title>${esc(t.meta.title)}</title>
    <meta name="description" content="${esc(t.meta.description)}" />
    <link rel="canonical" href="${pageUrl(lang)}" />
    ${alternates}
    <link rel="alternate" hreflang="x-default" href="${pageUrl(site.defaultLanguage)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(site.name)}" />
    <meta property="og:title" content="${esc(t.meta.ogTitle)}" />
    <meta property="og:description" content="${esc(t.meta.ogDescription)}" />
    <meta property="og:url" content="${pageUrl(lang)}" />
    <meta property="og:locale" content="${site.locales[lang]}" />
    ${ogLocales}
    <meta property="og:image" content="${abs("/og.png")}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(t.meta.ogAlt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(t.meta.ogTitle)}" />
    <meta name="twitter:description" content="${esc(t.meta.ogDescription)}" />
    <meta name="twitter:image" content="${abs("/og.png")}" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;
};

const head = (lang, t, assetVersion) => `<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#F5F3EE" />
    <meta name="color-scheme" content="light" />
    ${seo(lang, t)}
    <link rel="icon" href="${rel("/favicon.svg")}" type="image/svg+xml" />
    <link rel="stylesheet" href="${rel(`/assets/main.css?v=${assetVersion}`)}" />
    <script>document.documentElement.classList.remove("no-js");</script>
    <script src="${rel(`/assets/main.js?v=${assetVersion}`)}" defer></script>
  </head>`;

export function renderPage(lang, { year, assetVersion }) {
  const t = dictionaries[lang];
  return `<!doctype html>
<html lang="${htmlLang[lang]}" class="no-js">
  ${head(lang, t, assetVersion)}
  <body>
    <a class="skip" href="#main">${esc(t.a11y.skip)}</a>
    ${nav(t, lang)}
    <main id="main">
      ${hero(t)}
      ${services(t)}
      ${work(t)}
      ${about(t)}
      ${process(t)}
      ${contact(t)}
    </main>
    ${footer(t, lang, year)}
  </body>
</html>
`;
}

// Root page: English by default. Redirects only to a language the visitor chose
// earlier (stored in localStorage). Never based on IP or browser locale.
export function renderRoot({ assetVersion }) {
  const t = dictionaries[site.defaultLanguage];
  const langs = site.languages;
  return `<!doctype html>
<html lang="${htmlLang[site.defaultLanguage]}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#F5F3EE" />
    <title>${esc(t.meta.title)}</title>
    <meta name="description" content="${esc(t.meta.description)}" />
    <link rel="canonical" href="${pageUrl(site.defaultLanguage)}" />
    ${langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${pageUrl(l)}" />`).join("\n    ")}
    <link rel="alternate" hreflang="x-default" href="${pageUrl(site.defaultLanguage)}" />
    <link rel="icon" href="${rel("/favicon.svg")}" type="image/svg+xml" />
    <noscript><meta http-equiv="refresh" content="0; url=${rel(`/${site.defaultLanguage}/`)}" /></noscript>
    <script>
      (function () {
        var supported = ${JSON.stringify(langs)};
        var target = ${JSON.stringify(site.defaultLanguage)};
        try {
          var saved = localStorage.getItem("nexora-lang");
          if (saved && supported.indexOf(saved) !== -1) target = saved;
        } catch (e) {}
        location.replace(${JSON.stringify(site.basePath)} + "/" + target + "/" + location.hash);
      })();
    </script>
  </head>
  <body style="background:#F5F3EE;color:#171B24;font-family:system-ui,sans-serif">
    <p style="padding:2rem"><a style="color:#3553BD" href="${rel("/en/")}">Nexora Digital</a> ·
      ${langs.map((l) => `<a style="color:#3553BD" href="${rel(`/${l}/`)}" hreflang="${l}">${l.toUpperCase()}</a>`).join(" ")}</p>
  </body>
</html>
`;
}
