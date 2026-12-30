/**
 * Up to four children can share one device. Each has an animal and an own shelf, level and place in the menu.
 * No names. The first child keeps the plain keys, so everything saved before this was added is theirs.
 * The one-line scripts in Site.astro and the Tamil Base.astro read the same key.
 */
export const WHO = "thaenee-who-v1";
export const PLAYERS = ["", "2", "3", "4"] as const;
export type Player = (typeof PLAYERS)[number];
export const isPlayer = (x: unknown): x is Player => PLAYERS.includes(x as Player);
export function who(): Player {
  try {
    const w = localStorage.getItem(WHO) ?? "";
    return isPlayer(w) ? w : "";
  } catch {
    return "";
  }
}
export const setWho = (w: Player) => {
  try {
    localStorage.setItem(WHO, w);
  } catch {
    /* storage is off: one child for this visit */
  }
};
export const keyOf = (key: string, w: Player) => (w ? `${key}.${w}` : key);
/** the place of something in storage for the child who plays now */
export const mine = (key: string) => keyOf(key, who());
/** forget the given things for every child on this device */
export function forgetAll(keys: string[]): void {
  try {
    for (const k of keys) for (const p of PLAYERS) localStorage.removeItem(keyOf(k, p));
    localStorage.removeItem(WHO);
    localStorage.removeItem("thaenee-seen-v1"); // which moves the hand has shown (hint.ts)
  } catch {
    /* nothing was kept */
  }
}
