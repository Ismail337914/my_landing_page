import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig } from "vite";
import { site } from "./src/config.mjs";
import { geometryCss } from "./src/geometry.mjs";
import { renderPage, renderRoot, pageUrl } from "./src/components/page.mjs";

export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
  },
  plugins: [
    {
      name: "nexora-static-pages",
      async closeBundle() {
        const root = process.cwd();
        const dist = join(root, "dist");
        const css = geometryCss() + "\n" + (await readFile(join(root, "src/styles/main.css"), "utf8"));
        const js = await readFile(join(root, "src/client/main.js"), "utf8");
        const assetVersion = createHash("sha1").update(css).update(js).digest("hex").slice(0, 8);

        await mkdir(join(dist, "assets"), { recursive: true });
        await writeFile(join(dist, "assets/main.css"), css);
        await writeFile(join(dist, "assets/main.js"), js);

        await writeFile(join(dist, "index.html"), renderRoot({ assetVersion }));
        for (const lang of site.languages) {
          await mkdir(join(dist, lang), { recursive: true });
          await writeFile(
            join(dist, lang, "index.html"),
            renderPage(lang, { year: new Date().getFullYear(), assetVersion }),
          );
        }

        const urls = site.languages
          .map(
            (lang) =>
              `  <url>\n    <loc>${pageUrl(lang)}</loc>\n${site.languages
                .map((alternate) => `    <xhtml:link rel="alternate" hreflang="${alternate}" href="${pageUrl(alternate)}" />`)
                .join("\n")}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(site.defaultLanguage)}" />\n  </url>`,
          )
          .join("\n");
        await writeFile(
          join(dist, "sitemap.xml"),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
        );
        await writeFile(
          join(dist, "robots.txt"),
          `User-agent: *\nAllow: /\n\nSitemap: ${site.url}${site.basePath}/sitemap.xml\n`,
        );
        await writeFile(
          join(dist, "404.html"),
          `<!doctype html><html lang="${site.defaultLanguage}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 | Nexora Digital</title><body style="background:#F5F3EE;color:#171B24;font-family:system-ui,sans-serif;padding:2rem"><h1>404</h1><p><a style="color:#3553BD" href="${site.basePath}/${site.defaultLanguage}/">Nexora Digital</a></p></body></html>\n`,
        );

        await rm(join(dist, ".vite"), { recursive: true, force: true });
        console.log(`Built ${site.languages.length} languages -> dist/ (assets v${assetVersion})`);
      },
    },
  ],
});
