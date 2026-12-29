/**
 * Thenee's pantry: the honey jars won in each game.
 *
 * Kept only in this browser (localStorage): for each game, how many jars were won and how full the
 * best one was; the game opened last; and which letters have been traced. No name, no age, no dates, nothing sent anywhere. The privacy page has a button to
 * empty it. Every read is defensive: storage can be off, empty or edited.
 */
import { playClip } from "@thaenee/play/sound.ts";
import { WORLD_KEY } from "@thaenee/play/progress.ts";
import { forgetAll, mine } from "@thaenee/play/who.ts";
import { restTime } from "@thaenee/play/rest.ts";
export const GAME_IDS = ["balloons", "feed-the-bee", "trace", "mango-catch", "two-hives", "make-a-letter", "first-letter"] as const;
export type GameId = (typeof GAME_IDS)[number];

export interface Shelf {
  /** games finished, i.e. jars won */
  jars: number;
  /** fullest jar so far, 0 to 1; 1 = every answer right first time */
  best: number;
}
export type Pantry = Partial<Record<GameId, Shelf>>;

const KEY = "thenee-pantry-v1";
/** The game opened last, so the home page can offer it again. Written by layouts/Base.astro. */
export const LAST_KEY = "thenee-last-v1";
/** Letters the child has traced (ids), so tracing carries on where it stopped. */
const TRACED_KEY = "thenee-traced-v1";
const MAX_JARS = 999;

export function parsePantry(raw: string | null): Pantry {
  const out: Pantry = {};
  let data: unknown;
  try {
    data = JSON.parse(raw ?? "{}");
  } catch {
    return out;
  }
  if (typeof data !== "object" || data === null) return out;
  for (const id of GAME_IDS) {
    const v = (data as Record<string, unknown>)[id] as Partial<Shelf> | null | undefined;
    if (!v || typeof v.jars !== "number" || typeof v.best !== "number") continue;
    if (!Number.isFinite(v.jars) || !Number.isFinite(v.best) || v.jars < 1) continue;
    out[id] = { jars: Math.min(MAX_JARS, Math.floor(v.jars)), best: Math.max(0, Math.min(1, v.best)) };
  }
  return out;
}

/** The pantry after finishing a game with `right` first-try answers out of `total`. */
export function addJar(p: Pantry, id: GameId, right: number, total: number): Pantry {
  const share = total > 0 ? Math.max(0, Math.min(1, right / total)) : 0;
  const old = p[id];
  return { ...p, [id]: { jars: Math.min(MAX_JARS, (old?.jars ?? 0) + 1), best: Math.max(old?.best ?? 0, share) } };
}

export function loadPantry(): Pantry {
  try {
    return parsePantry(localStorage.getItem(mine(KEY)));
  } catch {
    return {};
  }
}

/** empties the pantry of every child on this device */
export const clearPantry = (): void => forgetAll([KEY, LAST_KEY, TRACED_KEY, WORLD_KEY]);

/** Letter ids from storage, keeping only ones we know. */
export function parseTraced(raw: string | null, known: readonly string[]): Set<string> {
  try {
    const data: unknown = JSON.parse(raw ?? "[]");
    return new Set(Array.isArray(data) ? known.filter((id) => data.includes(id)) : []);
  } catch {
    return new Set();
  }
}
export function loadTraced(known: readonly string[]): Set<string> {
  try {
    return parseTraced(localStorage.getItem(mine(TRACED_KEY)), known);
  } catch {
    return new Set();
  }
}
export function saveTraced(ids: Set<string>): void {
  try {
    localStorage.setItem(mine(TRACED_KEY), JSON.stringify([...ids]));
  } catch {
    /* storage is off: tracing still works, it just starts from அ next time */
  }
}

/** Save the jar for a finished game and show it on the "done" panel (components/JarEarned.astro). */
export function showEarnedJar(id: GameId, right: number, total: number): void {
  try {
    localStorage.setItem(mine(KEY), JSON.stringify(addJar(loadPantry(), id, right, total)));
  } catch {
    /* storage is off: the game still works, the jar just isn't kept */
  }
  const tired = restTime();
  const rest = document.getElementById("rest");
  if (rest) rest.hidden = !tired;
  if (tired) window.setTimeout(() => void playClip("/audio/rest.mp3"), 2600); // after the fanfare
  const box = document.getElementById("jar-earned");
  if (!box) return;
  const share = total > 0 ? right / total : 0;
  box.style.setProperty("--fill", "0");
  box.classList.toggle("full", share >= 1);
  // two frames later, so the honey visibly rises
  requestAnimationFrame(() => requestAnimationFrame(() => box.style.setProperty("--fill", String(share))));
}
