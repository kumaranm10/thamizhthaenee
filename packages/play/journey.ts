/**
 * Where a child is on the way through the games: level by level, but nothing is ever locked.
 * The next game glows; every other game stays open. Pure functions, tested in tests/journey.test.ts.
 */
import { LEVELS } from "./levels";
export { LEVELS };
export interface Item {
  id: string;
  name: string;
  href: string;
  /** "#art-x": a picture that is on the page; "@css": copy this element; otherwise a word or an emoji */
  art: string;
  level?: string;
  /** a page to look at, not a game: it never glows as the next one and is not counted for a level */
  page?: boolean;
}
export interface Topic {
  id: string;
  name: string;
  colour: string;
  /** SVG inside a 100 x 100 box, or a word */
  icon: string;
  items: Item[];
}
export type Done = ReadonlySet<string>;
const rank = (l?: string) => LEVELS.indexOf(l as (typeof LEVELS)[number]);
export const games = (ts: Topic[]) => ts.flatMap((t) => t.items.filter((i) => !i.page));

/** own level first, then the harder ones, then the easier ones; without a level, simply in order */
export function order(ts: Topic[], level: string): Item[] {
  const at = rank(level);
  if (at < 0) return games(ts);
  const place = (i: Item) => (rank(i.level) >= at ? rank(i.level) - at : 10 - rank(i.level));
  return games(ts).map((i, n) => ({ i, n })).sort((a, b) => place(a.i) - place(b.i) || a.n - b.n).map((x) => x.i);
}
/** what to play next: the game that was opened but not finished, the rest of that topic at this level, then the way through */
export function nextItem(ts: Topic[], done: Done, level: string, last?: string | null): Item | undefined {
  const all = games(ts);
  const open = all.find((i) => i.id === last);
  if (open && !done.has(open.id)) return open;
  const fits = (i: Item) => !done.has(i.id) && (!level || i.level === level);
  const here = open && ts.find((t) => t.items.includes(open))!.items.find((i) => !i.page && fits(i));
  return here ?? order(ts, level).find((i) => !done.has(i.id));
}
export const ofLevel = (ts: Topic[], level: string) => games(ts).filter((i) => i.level === level);
export const levelDone = (ts: Topic[], done: Done, level: string) => ofLevel(ts, level).length > 0 && ofLevel(ts, level).every((i) => done.has(i.id));
export const levelAfter = (level: string): string | undefined => LEVELS[rank(level) + 1];

/** a small topic is one screen; a big one is one screen for each level, so a child never faces twelve games at once */
export function pagesOf(t: Topic): Item[][] {
  if (t.items.length <= 6) return [t.items];
  const out: Item[][] = [];
  for (const i of t.items) {
    const p = out.at(-1);
    if (p && p[0]!.level === i.level && p.length < 8) p.push(i);
    else out.push([i]);
  }
  return out;
}
/** the screen of a topic to open first: with the next game, else the child's level, else the nearest harder one */
export function firstPage(pages: Item[][], level: string, next?: Item): number {
  const a = next ? pages.findIndex((p) => p.includes(next)) : -1;
  if (a >= 0) return a;
  const b = pages.findIndex((p) => rank(p[0]!.level) >= rank(level));
  return Math.max(0, b);
}
export interface Saved {
  /** finished games whose star has been shown in the menu */
  seen: string[];
  /** pages that were opened */
  opened: string[];
  /** levels whose end was celebrated */
  cheered: string[];
}
export function parseSaved(raw: string | null): Saved | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<Record<keyof Saved, unknown>> | null;
    const list = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string").slice(0, 500) : []);
    return d && typeof d === "object" ? { seen: list(d.seen), opened: list(d.opened), cheered: list(d.cheered) } : null;
  } catch {
    return null;
  }
}
