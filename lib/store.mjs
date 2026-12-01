import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { seed } from "./seed.mjs";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DATA = process.env.DATA_DIR || join(ROOT, "data");
export const UPLOADS = join(DATA, "uploads");
mkdirSync(UPLOADS, { recursive: true });

const FILE = join(DATA, "db.json");
const fresh = !existsSync(FILE);
export const db = fresh ? seed() : JSON.parse(readFileSync(FILE, "utf8"));
for (const k of ["users", "posts", "events", "pages"]) db[k] ||= [];
db.settings ||= {};
db.sessions ||= {};

export function save() {
  const tmp = FILE + ".tmp";
  writeFileSync(tmp, JSON.stringify(db, null, 2));
  renameSync(tmp, FILE);
}
if (fresh) save();

export const CATEGORIES = ["Obavijesti", "Upisi", "Javne nabavke", "Nastava", "Događaji", "Galerija"];
export const EVENT_TYPES = ["Koncert", "Roditeljski sastanak", "Takmičenje", "Ostalo"];
