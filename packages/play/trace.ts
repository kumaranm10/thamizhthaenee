/** Following a finger along the strokes of a letter. No drawing here, so it can be tested. */
export type Pt = [number, number];

/** [x, y, x, y, ...] -> [[x, y], ...] */
export function toPoints(flat: readonly number[]): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push([flat[i]!, flat[i + 1]!]);
  return out;
}

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function lengthOf(p: readonly Pt[]): number {
  let n = 0;
  for (let i = 1; i < p.length; i++) n += dist(p[i - 1]!, p[i]!);
  return n;
}

/** A tiny closed ring (the புள்ளி of க், the two dots of ஈ) is placed with a tap, not traced. */
export const isDot = (p: readonly Pt[]): boolean => p.length > 2 && lengthOf(p) < 40 && dist(p[0]!, p[p.length - 1]!) < 3;

/**
 * Walks along one stroke behind a finger. It only looks a short way ahead, so where a letter
 * crosses itself the finger cannot jump to the wrong part, and it never goes back.
 */
export class Tracer {
  i = 0;
  constructor(readonly points: readonly Pt[], private ahead = 14) {}

  head(): Pt {
    return this.points[this.i] ?? [0, 0];
  }
  done(): readonly Pt[] {
    return this.points.slice(0, this.i + 1);
  }
  finish(): void {
    this.i = Math.max(0, this.points.length - 1);
  }

  /** Move towards the finger at `p`. "lost" = it has left the path, "end" = the stroke is written. */
  follow(p: Pt, reach: number): "on" | "lost" | "end" {
    let best = this.i;
    let near = dist(p, this.head());
    let gone = 0;
    for (let j = this.i + 1; j < this.points.length; j++) {
      gone += dist(this.points[j - 1]!, this.points[j]!);
      if (gone > this.ahead) break;
      const d = dist(p, this.points[j]!);
      if (d < near) {
        near = d;
        best = j;
      }
    }
    if (near <= reach) this.i = best;
    else if (near > reach * 1.7) return "lost";
    if (this.i >= this.points.length - 3) {
      this.finish();
      return "end";
    }
    return "on";
  }
}
