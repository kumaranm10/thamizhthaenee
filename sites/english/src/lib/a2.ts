/**
 * Every word of the site by topic: the 490 everyday words of the games (vocabulary.json) and the rest (ket.json).
 * Together they cover the official A2 Key for Schools list. The topics, meanings, examples and pictures are ours;
 * the official list itself is not in this project (tools/a2-check.py compares with your own copy).
 */
import KET from "../data/ket.json";
import { THEMES, slug } from "./words";
export interface Entry { word: string; slug: string; mean: string; example: string; scene: string; /** another spelling or form */ also?: string }
export interface Shelf { id: string; name: string; icon: string; colour: string; words: Entry[]; /** has words that the games use */ games: boolean; /** how many everyday words stand first */ everyday: number }
type Row = [word: string, mean: string, example: string, scene: string];
const more = KET.words as unknown as Record<string, Row[]>;
const old = KET.old as unknown as Record<string, [example: string, scene: string]>;
const also = KET.also as Record<string, string>;
const entry = ([word, mean, example, scene]: Row): Entry => ({ word, slug: slug(word), mean, example, scene, ...(also[word] ? { also: also[word] } : {}) });
export const SHELVES: Shelf[] = [
  ...THEMES.map((t) => ({ id: t.id, name: t.name, icon: t.icon, colour: t.colour, games: true, everyday: t.words.length, words: [...t.words.map(([w, , m]) => entry([w, m, ...old[w]!])), ...(more[t.id] ?? []).map(entry)] })),
  ...KET.topics.map((t) => ({ ...t, games: false, everyday: 0, words: (more[t.id] ?? []).map(entry) })),
];
/** the everyday words, for the youngest */
export const EVERYDAY = SHELVES.reduce((n, s) => n + s.everyday, 0);
export const TOTAL = SHELVES.reduce((n, s) => n + s.words.length, 0);
const by = (ids: string) => ids.split(" ").map((id) => SHELVES.find((s) => s.id === id)!);
/** the order on the word list page */
export const GROUPS: Array<[name: string, shelves: Shelf[]]> = [
  ["Me and my home", by("people body health feelings clothes home food kitchen")],
  ["Out and about", by("school town travel transport shopping jobs work")],
  ["Nature and time", by("animals nature weather time months")],
  ["Free time", by("sport fun music-and-films technology")],
  ["What is it like?", by("colours numbers describing describing-2 describing-3")],
  ["What do we do?", by("actions doing-1 doing-2 doing-3 doing-4 two-words")],
  ["Talking and small words", by("talking where how ideas little-1 little-2")],
];
