/** The bee's resting place next to a board: beside the words on a phone, beside the board on a wide screen. */
import type { Stage } from "@thaenee/play/stage.ts";
export function restBee(g: Stage): void {
  const go = () => {
    const [w, h] = [g.world.clientWidth, g.world.clientHeight];
    void g.beeAt(w > 1000 ? { x: (w - 780) / 4, y: h * 0.42 } : w > h ? { x: w * 0.05, y: h * 0.5 } : { x: w - 50, y: 104 }, 0);
  };
  go();
  window.addEventListener("resize", go);
}
