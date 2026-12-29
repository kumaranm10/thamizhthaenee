/**
 * What a child has done on this site, kept only in this browser (localStorage), apart for each child (who.ts): honey jars per game,
 * the game opened last, and which letters have been written. No name, no age, nothing sent anywhere.
 */
import { forgetAll, keyOf, mine, type Player } from "./who";
export interface Shelf {
  jars: number;
  /** fullest jar so far, 0 to 1 */
  best: number;
}
const KEY = "thaenee-shelf-v1";
export const LAST_KEY = "thaenee-last-v1";
const DONE = "thaenee-done-v1";
const MAX = 999;

export function parseShelf(raw: string | null): Record<string, Shelf> {
  const out: Record<string, Shelf> = {};
  try {
    const data: unknown = JSON.parse(raw ?? "{}");
    if (typeof data !== "object" || data === null) return out;
    for (const [k, v] of Object.entries(data as Record<string, Partial<Shelf> | null>)) {
      if (!v || !Number.isFinite(v.jars) || !Number.isFinite(v.best) || v.jars! < 1) continue;
      out[k] = { jars: Math.min(MAX, Math.floor(v.jars!)), best: Math.max(0, Math.min(1, v.best!)) };
    }
  } catch {
    /* edited or broken: start again */
  }
  return out;
}
const read = (k: string) => {
  try {
    return localStorage.getItem(mine(k));
  } catch {
    return null;
  }
};
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(mine(k), JSON.stringify(v));
  } catch {
    /* storage is off: the games still work */
  }
};
export const loadShelf = () => parseShelf(read(KEY));
/** another child's shelf, for "Who is playing?" */
export const shelfOf = (w: Player) => {
  try {
    return parseShelf(localStorage.getItem(keyOf(KEY, w)));
  } catch {
    return {};
  }
};
export function addJar(id: string, share: number): void {
  const s = loadShelf();
  const old = s[id];
  s[id] = { jars: Math.min(MAX, (old?.jars ?? 0) + 1), best: Math.max(old?.best ?? 0, share) };
  write(KEY, s);
}
export function loadDone(): Set<string> {
  try {
    const d: unknown = JSON.parse(read(DONE) ?? "[]");
    return new Set(Array.isArray(d) ? d.filter((x): x is string => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}
export const saveDone = (d: Set<string>) => write(DONE, [...d]);
const AGAIN = "thaenee-again-v1";
/** words missed in the word test, to practise another day: "topic/word" */
export function loadAgain(): string[] {
  try {
    const d: unknown = JSON.parse(read(AGAIN) ?? "[]");
    return Array.isArray(d) ? d.filter((x): x is string => typeof x === "string").slice(0, 300) : [];
  } catch {
    return [];
  }
}
export const saveAgain = (d: string[]) => write(AGAIN, d.slice(-300));
export const LEVEL_KEY = "thaenee-level-v1";
export const WORLD_KEY = "thaenee-world-v1";
/** empties the shelves of all children on this device */
export const forget = () => forgetAll([KEY, LAST_KEY, DONE, AGAIN, LEVEL_KEY, WORLD_KEY]);
