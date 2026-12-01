// Generates public/og.png (1200x630) from an inline SVG.
// Dev-time helper, not part of the build: needs `sharp`.
//   NODE_PATH=$(npm root -g) node scripts/make-og.mjs
import { createRequire } from "node:module";
import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PAIRS, innerRadius } from "../src/geometry.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
await mkdir(out, { recursive: true });

// Same nested panels as the hero illustration, drawn at 1.15x with the same radii.
const k = 1.15;
const x = 700;
const y = 110;
const W = 400 * k;
const H = 410 * k;
const [r1, b1, p1] = PAIRS.hero1;
const [r2, b2, p2] = PAIRS.hero2;
const [r3, b3, p3] = PAIRS.hero3;
const cardR = innerRadius(r1, b1 + p1) * k;
const mediaR = innerRadius(r2, b2 + p2) * k;
const blockR = innerRadius(r3, b3 + p3) * k;
const pad1 = (b1 + p1) * k;
const pad2 = (b2 + p2) * k;
const mediaX = x + pad1 + pad2;
const mediaY = y + pad1 + pad2 + 78 * k;
const mediaW = W - 2 * (pad1 + pad2);
const mediaH = 190 * k;
const pad3 = (b3 + p3) * k;
const bw1 = (mediaW - 3 * pad3) * 0.58;
const bw2 = mediaW - 3 * pad3 - bw1;
const bh = (mediaH - 3 * pad3) / 2;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F5F3EE"/>
  <rect x="${x}" y="${y}" width="${W}" height="${H}" rx="${r1 * k}" fill="#DCE4F5"/>
  <rect x="${x + pad1}" y="${y + pad1}" width="${W - 2 * pad1}" height="${H - 2 * pad1}" rx="${cardR}" fill="#FFFFFF"/>
  <circle cx="${x + pad1 + pad2 + 5}" cy="${y + pad1 + pad2 + 5}" r="5" fill="#4568D8"/>
  <circle cx="${x + pad1 + pad2 + 22}" cy="${y + pad1 + pad2 + 5}" r="5" fill="#171B24" fill-opacity="0.3"/>
  <circle cx="${x + pad1 + pad2 + 39}" cy="${y + pad1 + pad2 + 5}" r="5" fill="#171B24" fill-opacity="0.3"/>
  <rect x="${mediaX}" y="${y + pad1 + pad2 + 30}" width="${mediaW * 0.72}" height="16" rx="8" fill="#171B24"/>
  <rect x="${mediaX}" y="${y + pad1 + pad2 + 54}" width="${mediaW * 0.46}" height="11" rx="5.5" fill="#777B84" fill-opacity="0.45"/>
  <rect x="${mediaX}" y="${mediaY}" width="${mediaW}" height="${mediaH}" rx="${mediaR}" fill="#F5F3EE"/>
  <rect x="${mediaX + pad3}" y="${mediaY + pad3}" width="${bw1}" height="${mediaH - 2 * pad3}" rx="${blockR}" fill="#4568D8"/>
  <rect x="${mediaX + 2 * pad3 + bw1}" y="${mediaY + pad3}" width="${bw2}" height="${bh}" rx="${blockR}" fill="#DCE4F5"/>
  <rect x="${mediaX + 2 * pad3 + bw1}" y="${mediaY + 2 * pad3 + bh}" width="${bw2}" height="${bh}" rx="${blockR}" fill="#171B24"/>
  <rect x="${mediaX}" y="${mediaY + mediaH + 18}" width="104" height="36" rx="18" fill="#4568D8"/>
  <rect x="${mediaX + 114}" y="${mediaY + mediaH + 18.5}" width="86" height="35" rx="17.5" fill="none" stroke="#171B24" stroke-opacity="0.3"/>
  <g transform="translate(80 92)">
    <rect x="1.5" y="1.5" width="45" height="45" rx="15" fill="none" stroke="#171B24" stroke-width="3"/>
    <rect x="12" y="12" width="24" height="24" rx="5" fill="#4568D8"/>
  </g>
  <text x="80" y="345" font-family="Helvetica, Arial, sans-serif" font-size="92" font-weight="700" fill="#171B24" letter-spacing="-4">Nexora</text>
  <text x="80" y="440" font-family="Helvetica, Arial, sans-serif" font-size="92" font-weight="400" fill="#777B84" letter-spacing="-4">Digital</text>
</svg>`;

await writeFile(join(out, "og.png"), await sharp(Buffer.from(svg)).png().toBuffer());
console.log("public/og.png written");
