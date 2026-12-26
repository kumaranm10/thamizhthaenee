/**
 * Runs a game on the page made by GamePage.astro. A game only says what a round looks like and calls
 * right() or wrong(); the stage does the rest: voice, score, honey jar, crab, praise, the hand, the end.
 */
import { muted } from "./mute.ts";
import { confetti, reducedMotion } from "./fx";
import { startGuide, type Move } from "./hint";
import { addJar } from "./progress";
import { boing, cheer, fanfare, oops, pour, squeak } from "./sound";

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const calm = reducedMotion();
export const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
export const pick = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)]!;
export function shuffle<T>(a: readonly T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j]!, b[i]!];
  }
  return b;
}
/** `n` numbers from lo..hi, without repeats, always holding `must` */
export function choices(must: number, n: number, lo: number, hi: number): number[] {
  const near = [1, -1, 2, -2, 3, -3, 10, -10, 4, -4].map((d) => must + d).filter((x) => x >= lo && x <= hi);
  return shuffle([must, ...shuffle(near.slice(0, Math.max(n, 4))).slice(0, n - 1)]);
}
export function el(cls: string, html = "", tag = "div"): HTMLElement {
  const e = document.createElement(tag);
  e.className = cls;
  e.innerHTML = html;
  if (tag === "button") (e as HTMLButtonElement).type = "button";
  return e;
}
/** Play an animation and wait for it. The end position stays. */
export function move(e: Element, frames: Keyframe[], ms: number, easing = "ease-in-out"): Promise<void> {
  return e.animate(frames, { duration: calm ? Math.min(ms, 1) : ms, easing, fill: "forwards" }).finished.then(() => undefined, () => undefined);
}
/** Fly a copy-free element from where it is to the middle of another one. */
export function flyTo(e: HTMLElement, to: Element, ms = 650, scale = 1, lift = 70): Promise<void> {
  const a = e.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  const x = b.left + b.width / 2 - a.left - a.width / 2;
  const y = b.top + b.height / 2 - a.top - a.height / 2;
  e.style.zIndex = "9";
  return move(e, [{ translate: "0 0", scale: "1" }, { translate: `${x / 2}px ${y / 2 - lift}px`, scale: String((1 + scale) / 2 + 0.1), offset: 0.5 }, { translate: `${x}px ${y}px`, scale: String(scale) }], ms);
}

// ---- voice: clips one after another; a new line cuts off the old one
const cache = new Map<string, HTMLAudioElement>();
window.addEventListener("thaenee-mute", () => muted() && now?.pause());
let speaking = 0;
let now: HTMLAudioElement | null = null;
export async function speak(...ids: string[]): Promise<void> {
  const me = ++speaking;
  now?.pause();
  for (const id of ids) {
    if (me !== speaking) return;
    if (muted()) {
      await wait(350); // the same small pause, so counting still has its rhythm
      continue;
    }
    let a = cache.get(id);
    if (!a) {
      a = new Audio(`/audio/${id}.mp3`);
      a.preload = "auto";
      cache.set(id, a);
    }
    now = a;
    a.currentTime = 0;
    try {
      await a.play();
      await new Promise<void>((r) => {
        a.onended = a.onpause = a.onerror = () => r();
        window.setTimeout(r, 25000);
      });
    } catch {
      return; // sound is off or not allowed yet
    }
  }
}

/** Tap it, or drag it onto a zone: both call `go`. Return false from `go` to send it home. */
export function grab(e: HTMLElement, zones: () => Element[], go: (how: "tap" | "drag", zone: Element | null) => boolean | void): void {
  let from: { x: number; y: number; id: number } | null = null;
  let far = false;
  e.style.touchAction = "none";
  e.addEventListener("pointerdown", (ev) => {
    if (e.dataset.off) return;
    from = { x: ev.clientX, y: ev.clientY, id: ev.pointerId };
    far = false;
    e.setPointerCapture(ev.pointerId);
  });
  e.addEventListener("pointermove", (ev) => {
    if (!from || ev.pointerId !== from.id) return;
    const x = ev.clientX - from.x;
    const y = ev.clientY - from.y;
    if (!far && Math.hypot(x, y) < 8) return;
    far = true;
    e.classList.add("held");
    e.style.transform = `translate(${x}px, ${y}px) scale(1.08)`;
  });
  const end = (ev: PointerEvent) => {
    if (!from || ev.pointerId !== from.id) return;
    from = null;
    e.classList.remove("held");
    let ok: boolean | void = false;
    if (ev.type === "pointerup") {
      if (!far) ok = go("tap", null);
      else {
        const r = e.getBoundingClientRect();
        const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2];
        const z = zones().find((q) => {
          const b = q.getBoundingClientRect();
          return cx > b.left - 24 && cx < b.right + 24 && cy > b.top - 24 && cy < b.bottom + 24;
        });
        if (z) ok = go("drag", z);
      }
    }
    if (ok === false || ok === undefined) {
      e.classList.add("back");
      window.setTimeout(() => e.classList.remove("back"), 260);
    }
    e.style.transform = "";
  };
  e.addEventListener("pointerup", end);
  e.addEventListener("pointercancel", end);
  e.addEventListener("keydown", (ev) => {
    if ((ev.key === "Enter" || ev.key === " ") && !e.dataset.off) {
      ev.preventDefault();
      go("tap", null);
    }
  });
}

const CRAB = ["Snip snap! 🦀", "Hee hee! Not that one!", "Oopsie! My honey?", "Nope! Snip!"];
const YES = ["Yes!", "Super!", "Great!", "You did it!", "Buzz-tastic!"];

export interface GameSpec {
  id: string;
  rounds: number;
  /** draw round n (0, 1, ...) */
  round: (n: number) => void;
  /** say the question again */
  ask: () => void;
  /** where the little hand points, null while busy */
  guide?: () => Move | null;
  /** once, after Play is pressed */
  start?: () => void;
  /** once, when the last round is over, before the card with the jar */
  end?: () => void;
}
export interface Stage {
  readonly world: HTMLElement;
  busy: boolean;
  say(text: string): void;
  /** `at`: where the confetti bursts; `after`: animation to finish before the next round */
  right(at: Element, after?: Promise<unknown>): Promise<void>;
  wrong(at?: Element, talk?: boolean): Promise<void>;
  /** on to the next round without praise or honey (a test question that went wrong) */
  skip(): void;
  beeAt(e: Element | { x: number; y: number }, ms?: number): Promise<void>;
  letter(t: string): void;
}

export function game(spec: GameSpec): Stage {
  const world = $("world");
  const bee = $("bee");
  const jar = $("jar");
  const crab = $("crab");
  const sayEl = $("say");
  let n = 0;
  let clean = true; // no wrong try in this round
  let good = 0;
  let last = "";
  let stopGuide: (() => void) | null = null;
  let crabTimer = 0;

  const level = () => jar.style.setProperty("--fill", String(good / spec.rounds));
  const nextRound = () => {
    clean = true;
    stage.busy = false;
    spec.round(n);
  };

  const stage: Stage = {
    world,
    busy: true,
    say(t) {
      sayEl.textContent = t;
      sayEl.hidden = !t;
      if (!calm) sayEl.animate([{ scale: ".85" }, { scale: "1.05" }, { scale: "1" }], { duration: 260 });
    },
    async right(at, after) {
      stage.busy = true;
      n++;
      if (clean) good++;
      $("score").textContent = String(n);
      cheer();
      const w = world.getBoundingClientRect();
      const r = at.getBoundingClientRect();
      confetti(world, r.left - w.left + r.width / 2, r.top - w.top + r.height / 2, 22);
      let word = pick(YES);
      if (word === last) word = pick(YES);
      last = word;
      stage.say(word);
      await Promise.all([after, wait(calm ? 500 : 900)]);
      if (clean) {
        pour();
        level();
        if (!calm) jar.animate([{ transform: "none" }, { transform: "scale(1.16) rotate(-4deg)" }, { transform: "none" }], { duration: 500 });
      }
      if (n % 3 === 0 && n < spec.rounds) void speak(`praise-${Math.floor(Math.random() * 5)}`);
      await wait(calm ? 200 : 750);
      if (n >= spec.rounds) return void finish();
      nextRound();
    },
    async wrong(at, talk = true) {
      clean = false;
      stage.busy = true;
      oops();
      if (at && !calm) at.animate([{ rotate: "0deg" }, { rotate: "-9deg" }, { rotate: "8deg" }, { rotate: "-5deg" }, { rotate: "0deg" }], { duration: 420 });
      stage.say(pick(CRAB));
      crab.classList.add("up");
      if (!calm) {
        boing();
        squeak(1);
        crab.querySelectorAll(".claw").forEach((q) => q.animate([{ transform: "rotate(0)" }, { transform: "rotate(-24deg)" }, { transform: "rotate(12deg)" }, { transform: "rotate(0)" }], { duration: 300, iterations: 4 }));
      }
      window.clearTimeout(crabTimer);
      crabTimer = window.setTimeout(() => crab.classList.remove("up"), 1900);
      if (talk) void speak(`oops-${Math.floor(Math.random() * 3)}`).then(() => !stage.busy && spec.ask());
      await wait(650);
      stage.busy = false;
    },
    skip() {
      n++;
      $("score").textContent = String(n);
      if (n >= spec.rounds) return void finish();
      nextRound();
    },
    beeAt(e, ms = 600) {
      const w = world.getBoundingClientRect();
      const p = e instanceof Element ? (() => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2 - w.left, y: r.top + r.height / 2 - w.top }; })() : e;
      bee.style.transitionDuration = calm ? "0s" : `${ms}ms`;
      bee.style.transform = `translate(${p.x - bee.offsetWidth / 2}px, ${p.y - bee.offsetHeight / 2}px)`;
      return wait(calm ? 0 : ms);
    },
    letter(t) {
      const b = bee.querySelector(".bee-letter");
      if (b) b.textContent = t;
    },
  };

  async function finish() {
    stopGuide?.();
    addJar(spec.id, good / spec.rounds);
    spec.end?.();
    fanfare();
    void speak("finish");
    await wait(500);
    world.classList.add("over");
    const big = $("big-jar");
    big.style.setProperty("--fill", "0");
    $("done").hidden = false;
    $("star").hidden = good < spec.rounds;
    requestAnimationFrame(() => requestAnimationFrame(() => big.style.setProperty("--fill", String(good / spec.rounds))));
    $("again").focus({ preventScroll: true });
  }
  function begin() {
    n = good = 0;
    level();
    $("score").textContent = "0";
    $("done").hidden = true;
    world.classList.remove("over");
    window.scrollTo(0, 0);
    if (spec.guide) stopGuide = startGuide(() => (stage.busy ? null : spec.guide!()));
    nextRound();
  }
  $("total").textContent = String(spec.rounds);
  $("start").addEventListener("click", () => {
    $("start-wrap").remove();
    world.classList.add("on");
    spec.start?.();
    begin();
  });
  $("again").addEventListener("click", begin);
  $("listen").addEventListener("click", () => {
    if (!stage.busy) spec.ask();
  });
  return stage;
}
