/**
 * Thenee's reactions, played on the coach layer (components/TheneeCoach.astro).
 *
 * honeyReward(target): she flies in, tips honey from her basket into a jar that fills up,
 *   and the jar flies into the score badge.
 * funnySting(target): she winds up, gives the wrong object a cheeky poke with her stinger,
 *   it boings with dizzy stars and "அச்சச்சோ!", and she giggles "ஹிஹி!". Silly, never scary.
 *
 * Each returns a promise that settles when the animation is done. With reduced motion,
 * only the speech bubble shows.
 */
import { reducedMotion } from "./fx";
import { boing, buzz, pour } from "./sound";

const BEE = 116; // px, matches .coach-bee width
const STING = { x: 0.26, y: 0.84 }; // stinger tip, as a share of the bee box
const BASKET = { x: 0.75, y: 0.86 }; // basket mouth, as a share of the bee box

const $ = (id: string) => document.getElementById(id);
let busy: Promise<void> = Promise.resolve();
let pending = 0; // reactions waiting or playing

function centre(el: Element) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, top: r.top };
}

const at = (x: number, y: number, extra = "") => `translate(${x}px, ${y}px) ${extra}`;

function play(el: HTMLElement, frames: Keyframe[], ms: number, easing = "ease-in-out"): Promise<void> {
  return el
    .animate(frames, { duration: ms, easing, fill: "forwards" })
    .finished.then(
      () => undefined,
      () => undefined,
    );
}

function bubble(id: string, text: string, x: number, y: number, ms: number): Promise<void> {
  const b = $(id);
  if (!b) return Promise.resolve();
  b.textContent = text;
  const w = b.offsetWidth || 120;
  const bx = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2));
  return play(
    b,
    [
      { transform: at(bx, y + 10, "scale(.6)"), opacity: 0 },
      { transform: at(bx, y, "scale(1.08)"), opacity: 1, offset: 0.15 },
      { transform: at(bx, y, "scale(1)"), opacity: 1, offset: 0.25 },
      { transform: at(bx, y - 6, "scale(1)"), opacity: 1, offset: 0.85 },
      { transform: at(bx, y - 16, "scale(.9)"), opacity: 0 },
    ],
    ms,
  );
}

function queue(run: () => Promise<void>): Promise<void> {
  pending++;
  const done = () => {
    pending--;
  };
  busy = busy.then(run, run).then(done, done);
  return busy;
}

/** Honey for a right answer. `target` is where the answer was (a balloon, the basket, a flower). */
export function honeyReward(target: Element, scoreEl?: Element | null, opts: { jarOnly?: boolean } = {}): Promise<void> {
  const t = centre(target);
  return queue(async () => {
    const bee = $("coach-bee");
    const jar = $("coach-jar");
    const stream = $("coach-stream");
    if (!bee || !jar || !stream) return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    // the jar sits just below the answer, kept on screen
    const jx = Math.max(10, Math.min(W - 74, t.x - 32));
    const jy = Math.max(90, Math.min(H - 96, t.y + t.h / 2 - 20));
    // Thenee hovers so the basket mouth is above the jar
    const bx = jx + 32 - BEE * BASKET.x;
    const by = jy - 70 - BEE * BASKET.y;

    if (reducedMotion()) {
      await bubble("coach-bubble", "தேன்! 🍯", t.x, t.top - 50, 1200);
      return;
    }

    jar.querySelectorAll<SVGElement>(".jar-honey, .jar-honey-top").forEach((h) => (h.style.transform = "scaleY(0)"));
    if (opts.jarOnly) {
      pour();
      await play(jar, [{ transform: at(jx, jy + 20, "scale(.4)"), opacity: 0 }, { transform: at(jx, jy, "scale(1.12)"), opacity: 1, offset: 0.6 }, { transform: at(jx, jy, "scale(1)"), opacity: 1 }], 380, "ease-out");
      await Promise.all(
        [...jar.querySelectorAll<SVGElement>(".jar-honey, .jar-honey-top")].map((h) =>
          h.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 600, easing: "ease-out", fill: "forwards" }).finished.catch(() => undefined),
        ),
      );
      await jarToScore(jar, jx, jy, scoreEl);
      return;
    }
    // fly in from the top right corner with a swoop
    const fly = play(
      bee,
      [
        { transform: at(W + 40, -140, "rotate(-20deg)"), opacity: 1 },
        { transform: at((W + bx) / 2, by - 80, "rotate(-8deg)"), opacity: 1, offset: 0.55 },
        { transform: at(bx, by, "rotate(0deg)"), opacity: 1 },
      ],
      520,
      "cubic-bezier(.3,.7,.3,1)",
    );
    const jarIn = play(
      jar,
      [
        { transform: at(jx, jy + 20, "scale(.4)"), opacity: 0 },
        { transform: at(jx, jy, "scale(1.12)"), opacity: 1, offset: 0.7 },
        { transform: at(jx, jy, "scale(1)"), opacity: 1 },
      ],
      380,
      "ease-out",
    );
    await Promise.all([fly, jarIn]);

    // tip the basket and pour
    pour();
    const sx = jx + 28;
    const sy = by + BEE * BASKET.y + 4;
    const len = Math.max(20, jy + 18 - sy);
    stream.style.height = `${len}px`;
    const tilt = play(
      bee,
      [
        { transform: at(bx, by, "rotate(0deg)"), opacity: 1 },
        { transform: at(bx - 6, by + 4, "rotate(-14deg)"), opacity: 1, offset: 0.2 },
        { transform: at(bx - 6, by + 6, "rotate(-14deg)"), opacity: 1, offset: 0.8 },
        { transform: at(bx, by, "rotate(0deg)"), opacity: 1 },
      ],
      760,
    );
    const flow = play(
      stream,
      [
        { transform: at(sx, sy, "scaleY(0)"), opacity: 1 },
        { transform: at(sx, sy, "scaleY(1)"), opacity: 1, offset: 0.25 },
        { transform: at(sx, sy + len * 0.6, "scaleY(.4)"), opacity: 1, offset: 0.8 },
        { transform: at(sx, sy + len, "scaleY(0)"), opacity: 0 },
      ],
      760,
    );
    const fills = [...jar.querySelectorAll<SVGElement>(".jar-honey, .jar-honey-top")].map((h) =>
      h
        .animate([{ transform: "scaleY(0)" }, { transform: "scaleY(0)", offset: 0.2 }, { transform: "scaleY(1)" }], {
          duration: 760,
          easing: "ease-out",
          fill: "forwards",
        })
        .finished.catch(() => undefined),
    );
    await Promise.all([tilt, flow, ...fills]);

    // the jar hops into the score badge; Thenee waves and zooms off
    const toScore = jarToScore(jar, jx, jy, scoreEl);
    const off = play(
      bee,
      [
        { transform: at(bx, by, "rotate(0deg)"), opacity: 1 },
        { transform: at(bx, by - 8, "rotate(10deg)"), opacity: 1, offset: 0.15 },
        { transform: at(bx, by - 4, "rotate(-10deg)"), opacity: 1, offset: 0.3 },
        { transform: at(-160, by - 160, "rotate(-25deg)"), opacity: 1 },
      ],
      700,
      "ease-in",
    );
    bubble("coach-bubble", "இந்தா தேன்! 🍯", bx + BEE / 2, by - 44, 1100);
    await Promise.all([toScore, off]);
  });
}

async function jarToScore(jar: HTMLElement, jx: number, jy: number, scoreEl?: Element | null): Promise<void> {
  const s = scoreEl ? centre(scoreEl) : { x: window.innerWidth - 60, y: 60 };
  await play(
    jar,
    [
      { transform: at(jx, jy, "scale(1)"), opacity: 1 },
      { transform: at(jx, jy - 30, "scale(1.15) rotate(-8deg)"), opacity: 1, offset: 0.25 },
      { transform: at((jx + s.x) / 2, Math.min(jy, s.y) - 60, "scale(.8) rotate(10deg)"), opacity: 1, offset: 0.6 },
      { transform: at(s.x - 16, s.y - 18, "scale(.35)"), opacity: 0 },
    ],
    620,
    "ease-in-out",
  );
  if (scoreEl instanceof HTMLElement) {
    scoreEl.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 350 });
  }
}

/** The wrong object boings, with dizzy stars and "அச்சச்சோ!". Used by funnySting, and by games whose own bee does the poke. */
export function bonk(target: HTMLElement, t = centre(target)): Promise<void> {
  const stars = $("coach-stars");
  boing();
  const r = getComputedStyle(target).transform;
  const base = r && r !== "none" ? r : "";
  target.animate(
    [
      { transform: `${base} scale(1,1)` },
      { transform: `${base} scale(1.25,.7)`, offset: 0.15 },
      { transform: `${base} translateY(-22px) scale(.9,1.15)`, offset: 0.4 },
      { transform: `${base} translateY(0) scale(1.08,.92)`, offset: 0.65 },
      { transform: `${base} rotate(-6deg)`, offset: 0.8 },
      { transform: `${base} scale(1,1)` },
    ],
    { duration: 650, easing: "ease-out" },
  );
  bubble("coach-ouch", "அச்சச்சோ!", t.x, t.top - 72, 1100);
  if (!stars || reducedMotion()) return Promise.resolve();
  const sx = t.x - 45;
  const sy = t.top - 30;
  stars.querySelectorAll<HTMLElement>("span").forEach((s, i) => {
    s.animate(
      Array.from({ length: 9 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2 + (i * Math.PI * 2) / 3;
        return { transform: `translate(${Math.cos(a) * 34}px, ${Math.sin(a) * 10}px)` };
      }),
      { duration: 900 },
    );
  });
  return play(
    stars,
    [
      { transform: at(sx, sy), opacity: 0 },
      { transform: at(sx, sy), opacity: 1, offset: 0.1 },
      { transform: at(sx, sy), opacity: 1, offset: 0.8 },
      { transform: at(sx, sy - 10), opacity: 0 },
    ],
    950,
  );
}

/** A cheeky sting for a wrong answer. `target` is the wrong object; it boings. */
export function funnySting(target: HTMLElement): Promise<void> {
  const t0 = centre(target);
  // if Thenee is already busy, don't make the child wait: the object just boings
  if (pending > 0) return bonk(target, t0);
  return queue(async () => {
    const bee = $("coach-bee");
    if (!bee) return;
    // re-measure if the target is still on screen (it may have moved), else use where it was
    const t = target.isConnected ? centre(target) : t0;
    const W = window.innerWidth;
    buzz();

    if (reducedMotion()) {
      await bubble("coach-ouch", "அச்சச்சோ!", t.x, t.top - 50, 1200);
      return;
    }

    // stinger tip lands on the target's upper right
    const hitX = t.x + t.w * 0.15;
    const hitY = t.y - t.h * 0.15;
    const bx = hitX - BEE * STING.x;
    const by = hitY - BEE * STING.y;
    const from = t.x > W / 2 ? -150 : W + 30;

    await play(
      bee,
      [
        { transform: at(from, by - 120, "rotate(0deg)"), opacity: 1 },
        { transform: at(bx + 60, by - 50, "rotate(-10deg)"), opacity: 1, offset: 0.6 },
        // wind up: lean back, wiggle
        { transform: at(bx + 70, by - 60, "rotate(18deg)"), opacity: 1, offset: 0.8 },
        { transform: at(bx + 66, by - 56, "rotate(10deg)"), opacity: 1 },
      ],
      520,
      "cubic-bezier(.3,.7,.3,1)",
    );
    // the poke
    await play(
      bee,
      [
        { transform: at(bx + 66, by - 56, "rotate(10deg)"), opacity: 1 },
        { transform: at(bx, by, "rotate(-12deg) scale(1.05)"), opacity: 1 },
      ],
      120,
      "ease-in",
    );
    const dizzy = bonk(target, t);
    // Thenee bounces back, does a happy spin, giggles and flies off
    const giggle = play(
      bee,
      [
        { transform: at(bx, by, "rotate(-12deg)"), opacity: 1 },
        { transform: at(bx + 40, by - 40, "rotate(20deg)"), opacity: 1, offset: 0.2 },
        { transform: at(bx + 46, by - 50, "rotate(200deg) scale(.95)"), opacity: 1, offset: 0.45 },
        { transform: at(bx + 46, by - 50, "rotate(360deg)"), opacity: 1, offset: 0.6 },
        { transform: at(bx + 50, by - 54, "rotate(368deg)"), opacity: 1, offset: 0.7 },
        { transform: at(from, by - 180, "rotate(380deg)"), opacity: 1 },
      ],
      1050,
      "ease-in-out",
    );
    window.setTimeout(() => bubble("coach-bubble", "ஹிஹி! 😜", bx + BEE / 2 + 40, by - 100, 800), 350);
    await Promise.all([dizzy, giggle]);
  });
}
