// Generates public/og.png (1200x630) from an inline SVG.
// Dev-time helper, not part of the build: needs `sharp`.
//   NODE_PATH=$(npm root -g) node scripts/make-og.mjs
import { createRequire } from "node:module";
import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PAIRS } from "../src/geometry.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
await mkdir(out, { recursive: true });

// Same five concentric squares as the hero, drawn at 380px.
const size = 380;
const x0 = 740;
const y0 = 125;
const step = 26;
const radii = [PAIRS.hero1[0], PAIRS.hero2[0], PAIRS.hero3[0], PAIRS.hero4[0], 28];
const squares = radii
  .map((r, i) => {
    const s = size - i * step * 2;
    const x = x0 + i * step;
    const y = y0 + i * step;
    const last = i === radii.length - 1;
    return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}" fill="${last ? "url(#core)" : "#161a22"}" stroke="${last ? "none" : "#2a303c"}" stroke-width="1.5" fill-opacity="${last ? 1 : 0.9}"/>`;
  })
  .join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="core" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fa2ff"/><stop offset="0.6" stop-color="#4c7dff"/></linearGradient>
    <radialGradient id="glow" cx="0.78" cy="0.45" r="0.5"><stop offset="0" stop-color="#4c7dff" stop-opacity="0.28"/><stop offset="1" stop-color="#4c7dff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0e1117"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  ${squares}
  <g transform="translate(80 92)">
    <rect x="1" y="1" width="46" height="46" rx="15" fill="none" stroke="#edeff4" stroke-width="3"/>
    <rect x="12" y="12" width="24" height="24" rx="5" fill="#4c7dff"/>
  </g>
  <text x="80" y="330" font-family="Helvetica, Arial, sans-serif" font-size="84" font-weight="700" fill="#edeff4" letter-spacing="-3">Nexora</text>
  <text x="80" y="420" font-family="Helvetica, Arial, sans-serif" font-size="84" font-weight="400" fill="#9aa2b3" letter-spacing="-3">Digital</text>
</svg>`;

await writeFile(join(out, "og.png"), await sharp(Buffer.from(svg)).png().toBuffer());
console.log("public/og.png written");
