import { randomBytes } from "node:crypto";

export const esc = (v = "") =>
  String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export const id = () => randomBytes(6).toString("hex");

const MAP = { č: "c", ć: "c", š: "s", ž: "z", đ: "dj", Č: "c", Ć: "c", Š: "s", Ž: "z", Đ: "dj" };
export const slugify = (s) =>
  String(s)
    .replace(/[čćšžđČĆŠŽĐ]/g, (c) => MAP[c])
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "objava";

export const today = () => new Date().toISOString().slice(0, 10);

const MONTHS = ["januar", "februar", "mart", "april", "maj", "juni", "juli", "august", "septembar", "oktobar", "novembar", "decembar"];
const MON_SHORT = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
export const fmtDate = (iso) => {
  if (!iso) return "";
  const [y, m, d] = String(iso).slice(0, 10).split("-");
  return `${d}.${m}.${y}.`;
};
export const fmtLong = (iso) => {
  const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number);
  return `${d}. ${MONTHS[m - 1]} ${y}.`;
};
export const dayOf = (iso) => String(Number(String(iso).slice(8, 10)));
export const monOf = (iso) => MON_SHORT[Number(String(iso).slice(5, 7)) - 1] || "";

export const stripMd = (s = "") =>
  String(s)
    .replace(/@video\s+\S+/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const clip = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s);

export const fmtSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");
