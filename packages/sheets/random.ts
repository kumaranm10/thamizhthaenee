/** Chance that can be repeated: the same sheet number always makes the same sheet. */
export interface Dice { int(from: number, to: number): number; pick<T>(a: readonly T[]): T; mix<T>(a: readonly T[]): T[] }
export function dice(seed: number): Dice {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (from: number, to: number) => from + Math.floor(next() * (to - from + 1));
  return { int, pick: (x) => x[int(0, x.length - 1)]!, mix: (x) => { const r = [...x]; for (let i = r.length - 1; i > 0; i--) { const j = int(0, i); [r[i], r[j]] = [r[j]!, r[i]!]; } return r; } };
}
/** 1000 to 99999, from the browser's own source of chance */
export const newNumber = (): number => 1000 + (crypto.getRandomValues(new Uint32Array(1))[0]! % 99000);
