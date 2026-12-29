/**
 * A little white hand that shows a child what to do, without words.
 *
 * A child must have time to think: the hand stays away until nothing has been touched for SHORT
 * (LONG for reading, writing and long sums). The only exception: the very first time a game is opened
 * on this device the move is shown once, so that the child knows whether to tap or to pull.
 * `path` is asked before every repeat, so it always points at things as they are now; return null while the game is busy.
 */
import { reducedMotion } from "./fx";

export const HAND = `<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M23 8 q0 -6 6 -6 t6 6 v22 l3 -1 q3 -5 8 -2 q3 -4 8 -1 q6 -1 6 6 v18 q0 20 -18 20 h-8 q-9 0 -14 -8 l-13 -20 q-4 -7 3 -9 q4 -1 8 4 l5 6 z" fill="#fff" stroke="#4a2810" stroke-width="4" stroke-linejoin="round"/></svg>`;
/** quiet time before any help: a small question, and one with much to read, write or work out */
export const SHORT = 90_000;
export const LONG = 150_000;
/** only the longer ones: more than this many words to read */
export const MANY_WORDS = 16;
const SEEN = "thaenee-seen-v1";
/** true once per game and device */
function firstTime(): boolean {
  try {
    const seen = JSON.parse(localStorage.getItem(SEEN) ?? "[]") as string[];
    const here = location.pathname;
    if (seen.includes(here)) return false;
    localStorage.setItem(SEEN, JSON.stringify([...seen, here].slice(-200)));
    return true;
  } catch {
    return false;
  }
}

export interface Move {
  from: Element;
  /** leave out for a tap */
  to?: Element;
}

/** `ready`: false while it is too early to help. `patient`: a question to think about, the move is never shown at the start. */
export function startGuide(path: () => Move | null, ready?: () => boolean, patient = false): () => void {
  const hand = document.createElement("div");
  hand.className = "guide-hand";
  hand.innerHTML = HAND;
  document.body.appendChild(hand);
  let on = true;
  let show = !patient && firstTime(); // the move, once
  let last = performance.now();
  let anim: Animation | null = null;
  const hide = () => {
    show = false;
    last = performance.now();
    anim?.cancel();
  };
  document.addEventListener("pointerdown", hide, true);
  document.addEventListener("keydown", hide, true);
  const back = () => { last = performance.now(); };
  document.addEventListener("visibilitychange", back);

  // the finger tip is near the top of the picture
  const at = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - 26, y: r.top + r.height * 0.55 };
  };

  async function loop() {
    await new Promise((r) => window.setTimeout(r, 900));
    while (on) {
      const now = show || (ready ? ready() : performance.now() - last > SHORT);
      const move = !document.hidden && now ? path() : null;
      if (move) {
        show = false;
        const a = at(move.from);
        const b = move.to ? at(move.to) : a;
        const t = (p: { x: number; y: number }, k = 1) => `translate(${p.x}px, ${p.y}px) scale(${k})`;
        const still = reducedMotion();
        anim = hand.animate(
          [
            { transform: t(a, 1.25), opacity: 0 },
            { transform: t(a, 1.25), opacity: 1, offset: 0.12 },
            { transform: t(a, 0.95), opacity: 1, offset: 0.24 },
            { transform: t(still ? a : b, 0.95), opacity: 1, offset: 0.68 },
            { transform: t(still ? a : b, 1.25), opacity: 1, offset: 0.82 },
            { transform: t(still ? a : b, 1.25), opacity: 0 },
          ],
          { duration: move.to ? 2400 : 1500, easing: "ease-in-out" },
        );
        await anim.finished.catch(() => undefined);
      }
      await new Promise((r) => window.setTimeout(r, 500));
    }
  }
  void loop();
  return () => {
    on = false;
    anim?.cancel();
    hand.remove();
    document.removeEventListener("pointerdown", hide, true);
    document.removeEventListener("keydown", hide, true);
    document.removeEventListener("visibilitychange", back);
  };
}
