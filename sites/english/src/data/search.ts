import { entries } from "@thaenee/play/search.ts";
import { SHELVES } from "../lib/a2";
import { SUBJECT } from "./subject";
import WORDS from "./words.json";
export const PAGES = [
  ...entries(SUBJECT),
  ...SHELVES.map((t) => ({ u: `/vocabulary/${t.id}/`, t: `Words: ${t.name}`, d: `${t.words.length} words with moving pictures`, k: "vocabulary word list topic" })),
  ...(WORDS as Array<{ id: string; text: string }>).map((w) => ({ u: `/words/${w.id}/`, t: w.id, d: w.text, k: "word picture" })),
];
/** single words of the list, found by search but too many for the site map */
export const LIST = [...PAGES, ...SHELVES.flatMap((t) => t.words.map((w) => ({ u: `/vocabulary/${t.id}/#w-${w.slug}`, t: w.word, d: w.mean, k: w.also ? `${t.name} ${w.also}` : t.name })))];
