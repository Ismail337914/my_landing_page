// Static build: src/ -> dist/. No dependencies.
//   dist/index.html            language-aware entry (English by default)
//   dist/{en,de,bs}/index.html one page per language, shared components
//   dist/assets/main.{css,js}  stylesheet (geometry tokens + styles) and client script
import { mkdir, rm, readFile, writeFile, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { site } from "../src/config.mjs";
import { geometryCss } from "../src/geometry.mjs";
import { renderPage, renderRoot, pageUrl } from "../src/components/page.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

await rm(dist, { recursive: true, force: true });
await mkdir(join(dist, "assets"), { recursive: true });

const css = geometryCss() + "\n" + (await readFile(join(root, "src/styles/main.css"), "utf8"));
const js = await readFile(join(root, "src/client/main.js"), "utf8");
await writeFile(join(dist, "assets/main.css"), css);
await writeFile(join(dist, "assets/main.js"), js);

if (existsSync(join(root, "public"))) await cp(join(root, "public"), dist, { recursive: true });

const assetVersion = createHash("sha1").update(css).update(js).digest("hex").slice(0, 8);
const year = new Date().getFullYear();

await writeFile(join(dist, "index.html"), renderRoot({ assetVersion }));
for (const lang of site.languages) {
  await mkdir(join(dist, lang), { recursive: true });
  await writeFile(join(dist, lang, "index.html"), renderPage(lang, { year, assetVersion }));
}

const urls = site.languages
  .map(
    (l) => `  <url>
    <loc>${pageUrl(l)}</loc>
${site.languages.map((x) => `    <xhtml:link rel="alternate" hreflang="${x}" href="${pageUrl(x)}" />`).join("\n")}
    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(site.defaultLanguage)}" />
  </url>`,
  )
  .join("\n");
await writeFile(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
);
await writeFile(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}${site.basePath}/sitemap.xml\n`);

// GitHub Pages: serve the English page for unknown paths.
await writeFile(
  join(dist, "404.html"),
  `<!doctype html><html lang="${site.defaultLanguage}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 | Nexora Digital</title><body style="background:#F5F3EE;color:#171B24;font-family:system-ui,sans-serif;padding:2rem"><h1>404</h1><p><a style="color:#3553BD" href="${site.basePath}/${site.defaultLanguage}/">Nexora Digital</a></p></body></html>\n`,
);

console.log(`Built ${site.languages.length} languages -> dist/ (assets v${assetVersion})`);
