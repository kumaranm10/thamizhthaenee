import { expect, it } from "vitest";
import { grid } from "../world/kit";

it("honeycomb: no two cells touch, all are inside, and the comb is in the middle", () => {
  for (const [w, h] of [[300, 330], [375, 440], [375, 560], [540, 300], [800, 900], [1250, 560]] as const)
    for (let n = 1; n <= 14; n++)
      for (const o of [{}, { sx: 1.24, rk: 1.5, hk: 1.36, top: 0.24 }, { sx: 1.62, rk: 1.42, hk: 1.75, top: 0.28 }]) {
        const A = { x: 10, y: 80, w, h };
        const g = grid(n, A, o);
        const xs = g.at.map((p) => p[0]);
        const at = `${n} in ${w} x ${h}`;
        expect(Math.min(...xs) - g.w / 2, at).toBeGreaterThanOrEqual(A.x - 1);
        expect(Math.max(...xs) + g.w / 2, at).toBeLessThanOrEqual(A.x + A.w + 1);
        expect(Math.min(...xs) + Math.max(...xs), at).toBeCloseTo(2 * A.x + A.w, 3);
        g.at.forEach((p, i) => g.at.slice(0, i).forEach((q) => expect(Math.hypot(p[0] - q[0], p[1] - q[1]), at).toBeGreaterThan(g.w * 1.03)));
      }
});
