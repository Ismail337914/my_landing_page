import en from "./en.mjs";
import de from "./de.mjs";
import bs from "./bs.mjs";

// Single source of truth for every visible string. Components receive the
// dictionary for the active language and never contain copy of their own.
export const dictionaries = { en, de, bs };

export const htmlLang = { en: "en", de: "de", bs: "bs" };

export const get = (dict, path) =>
  path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), dict);
