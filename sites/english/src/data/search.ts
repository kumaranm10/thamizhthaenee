import { entries } from "@thaenee/play/search.ts";
import { slug, THEMES } from "../lib/words";
import { SUBJECT } from "./subject";
import WORDS from "./words.json";
export const PAGES = [
  ...entries(SUBJECT),
  ...THEMES.map((t) => ({ u: `/vocabulary/${t.id}/`, t: `Words: ${t.name}`, d: `${t.words.length} words with meanings`, k: "vocabulary word list topic" })),
  ...(WORDS as Array<{ id: string; text: string }>).map((w) => ({ u: `/words/${w.id}/`, t: w.id, d: w.text, k: "word picture" })),
];
/** single words of the list, found by search but too many for the site map */
export const LIST = [...PAGES, ...THEMES.flatMap((t) => t.words.map((w) => ({ u: `/vocabulary/${t.id}/#w-${slug(w[0])}`, t: w[0], d: w[2], k: t.name })))];
