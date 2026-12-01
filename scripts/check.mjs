// Post-build checks: translations, SEO metadata, anchors, assets, geometry.
// Run after `npm run build`. Exits non-zero on any failure.
import { readFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { site } from "../src/config.mjs";
import { dictionaries } from "../src/i18n/index.mjs";
import { projects } from "../src/data/projects.mjs";
import { PAIRS, CHAINS, innerRadius } from "../src/geometry.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const problems = [];
const fail = (msg) => problems.push(msg);

/* 1. Translation key parity and empty values */
const flatten = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" ? flatten(v, `${prefix}${k}.`) : [[`${prefix}${k}`, v]],
  );
const base = new Map(flatten(dictionaries.en));
for (const lang of site.languages) {
  const map = new Map(flatten(dictionaries[lang]));
  for (const key of base.keys()) if (!map.has(key)) fail(`[${lang}] missing key ${key}`);
  for (const key of map.keys()) if (!base.has(key)) fail(`[${lang}] extra key ${key}`);
  for (const [key, value] of map) {
    if (typeof value !== "string" || !value.trim()) fail(`[${lang}] empty value ${key}`);
    // Long strings identical to English are almost certainly untranslated.
    if (lang !== "en" && typeof value === "string" && value.length > 40 && value === base.get(key)) {
      fail(`[${lang}] untranslated (same as English) ${key}`);
    }
  }
}
for (const p of projects) {
  for (const lang of site.languages) {
    if (!dictionaries[lang].work.items[p.id]) fail(`[${lang}] project ${p.id} has no copy`);
  }
}

/* 2. Geometry: every pair is consistent, and the hero rings chain concentrically */
for (const [name, [outer, border, pad]] of Object.entries(PAIRS)) {
  const inset = border + pad;
  const inner = innerRadius(outer, inset);
  if (inner < 0) fail(`geometry ${name}: negative radius`);
  if (outer >= inset && outer - inner !== inset) fail(`geometry ${name}: not concentric`);
  if (inset > outer && inner !== inset - outer) fail(`geometry ${name}: exception case wrong`);
}
for (const chain of CHAINS) {
  chain.slice(0, -1).forEach((name, i) => {
    const [outer, border, pad] = PAIRS[name];
    const next = chain[i + 1];
    if (innerRadius(outer, border + pad) !== PAIRS[next][0]) fail(`geometry ${name} -> ${next}: radii do not chain`);
  });
}

/* 3. Built pages */
const exists = (p) => access(p).then(() => true, () => false);
const attr = (html, re) => (html.match(re) || [])[1];

for (const lang of site.languages) {
  const html = await readFile(join(dist, lang, "index.html"), "utf8");
  const t = dictionaries[lang];
  const tag = `[${lang}]`;

  if (attr(html, /<html lang="([^"]+)"/) !== lang) fail(`${tag} wrong <html lang>`);
  if (!html.includes(`<title>${t.meta.title.replace(/&/g, "&amp;")}</title>`)) fail(`${tag} title not translated`);
  if (!html.includes(`rel="canonical" href="${site.url}${site.basePath}/${lang}/"`)) fail(`${tag} bad canonical`);
  for (const l of [...site.languages, "x-default"]) {
    if (!new RegExp(`hreflang="${l}" href="[^"]+"`).test(html)) fail(`${tag} missing hreflang ${l}`);
  }
  for (const prop of ["og:title", "og:description", "og:url", "og:image", "og:locale"]) {
    if (!html.includes(`property="${prop}"`)) fail(`${tag} missing ${prop}`);
  }
  if (/undefined|\[object|NaN/.test(html.replace(/<script[\s\S]*?<\/script>/g, ""))) fail(`${tag} contains undefined/[object]/NaN`);

  // Unique ids, and every in-page anchor resolves
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) fail(`${tag} duplicate ids: ${[...new Set(dupes)].join(", ")}`);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
    if (!ids.includes(id)) fail(`${tag} anchor #${id} has no target`);
  }
  // Language switcher links to every language page
  for (const l of site.languages) {
    if (!html.includes(`href="${site.basePath}/${l}/"`)) fail(`${tag} switcher missing ${l}`);
  }
  // Local asset references exist
  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"?#]*)(?:\?[^"]*)?"/g)) {
    const file = href.slice(site.basePath.length);
    const target = file.endsWith("/") ? join(dist, file, "index.html") : join(dist, file);
    if (!(await exists(target))) fail(`${tag} missing local file for ${href}`);
  }
  // All visible strings of each section made it to the page
  for (const s of t.services.items) if (!html.includes(s.title.replace(/&/g, "&amp;"))) fail(`${tag} service missing: ${s.title}`);
  for (const s of t.process.steps) if (!html.includes(s.title.replace(/&/g, "&amp;"))) fail(`${tag} step missing: ${s.title}`);
  // Every rendered <img> needs alt; every target=_blank needs rel
  if (/<img(?![^>]*\balt=)/.test(html)) fail(`${tag} <img> without alt`);
  for (const m of html.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) {
    if (!/rel="[^"]*noopener/.test(m[0])) fail(`${tag} target=_blank without noopener`);
  }
}

for (const file of ["index.html", "sitemap.xml", "robots.txt", "assets/main.css", "assets/main.js", "favicon.svg"]) {
  if (!(await exists(join(dist, file)))) fail(`dist/${file} missing`);
}
if (!(await exists(join(dist, "og.png")))) fail("dist/og.png missing (run: node scripts/make-og.mjs)");

if (problems.length) {
  console.error(`✖ ${problems.length} problem(s):\n` + problems.map((p) => "  - " + p).join("\n"));
  process.exit(1);
}
console.log(`✔ translations (${base.size} keys x ${site.languages.length} languages), SEO, anchors, assets and geometry OK`);
