/**
 * Thenee's reactions, using the honey shelf and coach layer in components/TheneeCoach.astro.
 *
 * resetHoney(total)   empty the jar at the start of a game.
 * honeyReward(count)  Thenee flies to the jar, tips her basket and pours; the jar fills to count/total.
 *                     On the last right answer of a perfect game it overflows.
 * funnySting()        the bear cub reaches for the honey; Thenee stings him on the bottom, he jumps
 *                     with dizzy stars and "அச்சச்சோ!", and ducks back. Silly, never scary.
 *
 * By default a coach Thenee flies in from off screen. A game whose player is already Thenee
 * (bee and flowers) passes { actor } so that bee does it and returns home.
 */
import { reducedMotion, confetti } from "./fx";
import { boing, buzz, pour, fanfare, squeak } from "./sound";

const STING = { x: 0.26, y: 0.84 }; // stinger tip, as a share of the bee box
const BASKET = { x: 0.75, y: 0.86 }; // basket mouth, as a share of the bee box
const JAR_EMPTY = 80; // jar-level translateY when empty (px in the jar's own units)

const $ = (id: string) => document.getElementById(id);
let total = 10;
let busy: Promise<void> = Promise.resolve();
let pending = 0;

interface Opts {
  actor?: HTMLElement;
}

function rect(el: Element) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, left: r.left, top: r.top };
}

function play(el: Element, frames: Keyframe[], ms: number, easing = "ease-in-out"): Promise<void> {
  return el.animate(frames, { duration: ms, easing, fill: "forwards" }).finished.then(
    () => undefined,
    () => undefined,
  );
}

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
let jarFull = false;
let wanted = 0; // the latest honey level asked for

/** True once the jar has overflowed in this game (the games skip their own fanfare then). */
export function isJarFull(): boolean {
  return jarFull;
}

/** On short screens the shelf can sit below the fold: bring it into view before a scene plays there. */
async function showShelf(): Promise<void> {
  const shelf = $("honey-shelf");
  if (!shelf) return;
  const r = shelf.getBoundingClientRect();
  if (r.bottom <= window.innerHeight && r.top >= 0) return;
  shelf.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
  await wait(450);
}

function queue(run: () => Promise<void>): Promise<void> {
  pending++;
  const done = () => {
    pending--;
  };
  const go = () => showShelf().then(run);
  busy = busy.then(go, go).then(done, done);
  return busy;
}

/**
 * The coach bee does the flying. With { actor }, she takes off from where the player's bee is and
 * lands back there, and the player's bee is hidden meanwhile, so it looks like the same bee.
 */
function mover(opts: Opts) {
  const el = $("coach-bee") as HTMLElement;
  const size = el?.offsetWidth || 116;
  if (opts.actor) {
    const r = opts.actor.getBoundingClientRect();
    return {
      el,
      size,
      home: { x: r.left + r.width / 2 - size / 2, y: r.top + r.height / 2 - size / 2 },
      at: (x: number, y: number, extra = "") => `translate(${x}px, ${y}px) ${extra}`,
      coach: false,
      actor: opts.actor,
    };
  }
  return {
    el,
    size,
    home: { x: window.innerWidth + 40, y: -160 },
    at: (x: number, y: number, extra = "") => `translate(${x}px, ${y}px) ${extra}`,
    coach: true,
    actor: undefined as HTMLElement | undefined,
  };
}

type Dir = "left" | "right" | null;

/** Side-on flying pose (see Bee.astro), facing the way she is going; null = upright to work. */
export function pose(el: Element | null | undefined, dir: Dir): void {
  const svg = el?.querySelector(".bee-svg");
  if (!svg) return;
  svg.classList.toggle("flying", dir !== null);
  svg.classList.toggle("facing-left", dir === "left");
}
const heading = (fromX: number, toX: number): Dir => (toX < fromX ? "left" : "right");
const lean = (dir: Dir) => (dir === "left" ? "rotate(-7deg)" : dir === "right" ? "rotate(7deg)" : "rotate(0deg)");

/** Hide the player's bee while the coach stands in for it; returns a function that shows it again. */
function standIn(m: ReturnType<typeof mover>): () => void {
  if (!m.actor) return () => undefined;
  const a = m.actor;
  a.style.visibility = "hidden";
  return () => {
    pose(m.el, null);
    m.el.getAnimations().forEach((x) => x.cancel());
    m.el.style.opacity = "0";
    a.style.visibility = "";
  };
}

function bubble(id: string, text: string, x: number, y: number, ms: number): Promise<void> {
  const b = $(id);
  if (!b) return Promise.resolve();
  b.textContent = text;
  const w = b.offsetWidth || 120;
  const bx = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2));
  const t = (yy: number, s: string) => `translate(${bx}px, ${yy}px) scale(${s})`;
  return play(
    b,
    [
      { transform: t(y + 10, ".6"), opacity: 0 },
      { transform: t(y, "1.08"), opacity: 1, offset: 0.15 },
      { transform: t(y, "1"), opacity: 1, offset: 0.25 },
      { transform: t(y - 6, "1"), opacity: 1, offset: 0.85 },
      { transform: t(y - 16, ".9"), opacity: 0 },
    ],
    ms,
  );
}

/** "jar", or a row of spots that fill one by one: honeycomb "comb" or flower "garden". */
const kind = () => $("honey-shelf")?.dataset.kind ?? "jar";
/** Where honey for this answer goes: the jar itself, or the next cell or bud. */
const spotFor = (count: number): Element | null => $("honey-jar")?.querySelector(`[data-spot="${count}"]`) ?? $("honey-jar");
const WORDS = {
  jar: { give: "இந்தா தேன்! 🍯", full: "நிறைஞ்சிடுச்சு! 🍯🎉", ouch: "அச்சச்சோ!" },
  comb: { give: "அறை நிறைஞ்சாச்சு! 🍯", full: "குட்டிகளா, எழுந்திருங்க! 🐝", ouch: "ஐயோ! கொடுக்கா?!" },
  garden: { give: "மலரு, மலரு! 🌸", full: "தோட்டம் பூத்தாச்சு! 🌈", ouch: "ஓட்டுக்குள்ள ஓடு!" },
} as const;
const words = () => WORDS[kind() as keyof typeof WORDS] ?? WORDS.jar;

function setLevel(count: number) {
  $("honey-jar")
    ?.querySelectorAll<SVGElement>("[data-spot]")
    .forEach((s) => s.classList.toggle("on", Number(s.dataset.spot) <= count));
  const level = $("jar-level");
  const share = Math.max(0, Math.min(1, count / total));
  if (level) level.style.transform = `translateY(${JAR_EMPTY * (1 - share)}px)`;
}

/** Empty the jar and hide the overflow, for a new game of `n` right answers. */
export function resetHoney(n: number): void {
  total = Math.max(1, n);
  jarFull = false;
  wanted = 0;
  $("honey-shelf")?.classList.remove("party");
  setLevel(0);
  for (const id of ["jar-overflow", "jar-drips", "jar-lid", "honey-puddle", "honey-jar"]) {
    const el = $(id);
    el?.getAnimations().forEach((a) => a.cancel());
    if (el && id !== "jar-lid" && id !== "honey-jar") el.style.opacity = "0";
  }
}

/** Resolves once every queued honey or sting scene has played out. */
export function honeySettled(): Promise<void> {
  return busy;
}

/** Pour honey for a right answer; `count` is the honey earned so far, including this one. */
export function honeyReward(count: number, opts: Opts = {}): Promise<void> {
  wanted = count;
  return queue(async () => {
    const jar = $("honey-jar");
    const stream = $("coach-stream");
    if (!jar || !stream) return setLevel(count);
    // a quick child has already answered more: fill this one at once and pour only for the latest
    if (count < wanted) return setLevel(count);
    const full = count >= total;

    if (reducedMotion()) {
      setLevel(count);
      if (full) await overflow();
      return;
    }

    const m = mover(opts);
    if (!m.el) return setLevel(count);
    const restore = standIn(m);
    const j = rect(spotFor(count) ?? jar);
    // hover so the basket mouth sits above the jar's mouth
    const bx = j.x - m.size * BASKET.x;
    const by = j.top - 46 - m.size * BASKET.y;
    const enter = m.coach ? { x: m.home.x, y: m.home.y } : m.home;

    const inDir = heading(enter.x, bx);
    pose(m.el, inDir);
    await play(
      m.el,
      [
        { transform: m.at(enter.x, enter.y, lean(inDir)), opacity: 1 },
        { transform: m.at((enter.x + bx) / 2, Math.min(enter.y, by) - 60, lean(inDir)), opacity: 1, offset: 0.55 },
        { transform: m.at(bx + (inDir === "left" ? -8 : 8), by, lean(inDir)), opacity: 1, offset: 0.88 },
        { transform: m.at(bx, by, "rotate(0deg)"), opacity: 1 },
      ],
      620,
      "cubic-bezier(.3,.7,.3,1)",
    );
    pose(m.el, null);

    // tip the basket and pour
    pour();
    const sx = bx + m.size * BASKET.x - 4;
    const sy = by + m.size * BASKET.y + 4;
    const len = Math.max(16, j.top + 24 - sy);
    stream.style.height = `${len}px`;
    const s = (yy: number, k: string) => `translate(${sx}px, ${yy}px) scaleY(${k})`;
    window.setTimeout(() => setLevel(count), 250);
    await Promise.all([
      play(
        m.el,
        [
          { transform: m.at(bx, by, "rotate(0deg)"), opacity: 1 },
          { transform: m.at(bx - 6, by + 4, "rotate(-14deg)"), opacity: 1, offset: 0.2 },
          { transform: m.at(bx - 6, by + 6, "rotate(-14deg)"), opacity: 1, offset: 0.8 },
          { transform: m.at(bx, by, "rotate(0deg)"), opacity: 1 },
        ],
        800,
      ),
      play(
        stream,
        [
          { transform: s(sy, "0"), opacity: 1 },
          { transform: s(sy, "1"), opacity: 1, offset: 0.25 },
          { transform: s(sy + len * 0.6, ".4"), opacity: 1, offset: 0.8 },
          { transform: s(sy + len, "0"), opacity: 0 },
        ],
        800,
      ),
    ]);
    jar.animate([{ transform: "scale(1)" }, { transform: "scale(1.08, .94)" }, { transform: "scale(1)" }], { duration: 300 });

    bubble("coach-bubble", full ? words().full : words().give, bx + m.size / 2, by - 44, full ? 1600 : 1000);
    const out = m.coach ? { x: -170, y: by - 200 } : m.home;
    const outDir = heading(bx, out.x);
    window.setTimeout(() => pose(m.el, outDir), 200);
    const leave = play(
      m.el,
      [
        { transform: m.at(bx, by, "rotate(0deg)"), opacity: 1 },
        { transform: m.at(bx, by - 8, "rotate(10deg)"), opacity: 1, offset: 0.15 },
        { transform: m.at(bx, by - 4, lean(outDir)), opacity: 1, offset: 0.3 },
        { transform: m.at(out.x, out.y, m.coach ? lean(outDir) : "rotate(0deg)"), opacity: 1 },
      ],
      760,
      "ease-in",
    );
    if (full) await Promise.all([leave, overflow()]);
    else await leave;
    restore();
  });
}

/** The jar brims over: honey heaps above the rim, drips down, confetti and a fanfare. */
async function overflow(): Promise<void> {
  if (kind() !== "jar") return party();
  const over = $("jar-overflow");
  const jar = $("honey-jar");
  const shelf = $("honey-shelf");
  if (!over || !jar) return;
  jarFull = true;
  const keep = { fill: "forwards" as FillMode };
  const drips = $("jar-drips");
  const lid = $("jar-lid");
  const puddle = $("honey-puddle");
  fanfare();
  if (reducedMotion()) {
    for (const el of [over, drips, puddle]) if (el) el.style.opacity = "1";
    if (puddle) puddle.style.transform = "scaleX(1)";
    return;
  }
  // the lid pops off with a wobble and lands on the shelf beside the jar
  lid?.animate(
    [
      { transform: "translate(0, 0) rotate(0)" },
      { transform: "translate(-16px, -46px) rotate(-160deg)", offset: 0.4 },
      { transform: "translate(-80px, 86px) rotate(-350deg)", offset: 0.85 },
      { transform: "translate(-84px, 81px) rotate(-360deg)" },
    ],
    { duration: 900, easing: "cubic-bezier(.3,.6,.4,1)", ...keep },
  );
  boing();
  // the jar does a happy squish while the honey bubbles over the rim
  jar.animate(
    [
      { transform: "scale(1, 1)" },
      { transform: "scale(1.18, 0.86)", offset: 0.25 },
      { transform: "scale(0.92, 1.12)", offset: 0.5 },
      { transform: "scale(1.06, 0.95)", offset: 0.75 },
      { transform: "scale(1, 1)" },
    ],
    { duration: 800, easing: "ease-out" },
  );
  const rim = play(
    over,
    [
      { opacity: 0, transform: "scaleY(0.2)" },
      { opacity: 1, transform: "scaleY(1.3)", offset: 0.6 },
      { opacity: 1, transform: "scaleY(1)" },
    ],
    700,
    "ease-out",
  );
  if (shelf) {
    const j = jar.getBoundingClientRect();
    const s = shelf.getBoundingClientRect();
    confetti(shelf, j.left - s.left + j.width / 2, j.top - s.top + 20, 30);
  }
  await rim;
  // drips run down the outside of the jar and spread into a puddle on the shelf
  drips?.animate(
    [
      { opacity: 1, transform: "scaleY(0.05)" },
      { opacity: 1, transform: "scaleY(1)" },
    ],
    { duration: 1100, easing: "cubic-bezier(.5,0,.6,1)", ...keep },
  );
  pour();
  await wait(700);
  await puddle?.animate(
    [
      { opacity: 0, transform: "scaleX(0.1)" },
      { opacity: 1, transform: "scaleX(1.08)", offset: 0.7 },
      { opacity: 1, transform: "scaleX(1)" },
    ],
    { duration: 900, easing: "ease-out", ...keep },
  ).finished;
}

/** Comb and garden: baby bees dance, or the rainbow comes out. */
async function party(): Promise<void> {
  const shelf = $("honey-shelf");
  if (!shelf) return;
  jarFull = true;
  shelf.classList.add("party");
  fanfare();
  confetti(shelf, shelf.clientWidth / 2, 40, 34);
  if (!reducedMotion() && kind() === "comb") for (let i = 0; i < 4; i++) window.setTimeout(() => squeak(2), 300 + i * 420);
  await wait(3000);
}

export function funnySting(opts: Opts = {}): Promise<void> {
  const bear = $("bear");
  // already busy? don't make the child wait: the bear just peeks and ducks
  if (pending > 0 && bear) {
    buzz();
    return play(bear, [{ transform: "translateY(78px)" }, { transform: "translateY(40px)" }, { transform: "translateY(78px)" }], 500);
  }
  return queue(async () => {
    const arm = $("bear-arm");
    if (!bear) return;

    // the bear sneaks up and reaches for the jar
    await play(
      bear,
      [
        { transform: "translateY(78px) rotate(0deg)" },
        { transform: "translateY(26px) rotate(-4deg)", offset: 0.7 },
        { transform: "translateY(20px) rotate(-10deg)" },
      ],
      420,
      "ease-out",
    );
    arm?.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-35deg) translateX(-8px)" }], { duration: 300, fill: "forwards" });
    buzz();

    const b = rect(bear);
    if (reducedMotion()) {
      bear.classList.add("ouch");
      await bubble("coach-ouch", words().ouch, b.x, b.top - 40, 1000);
      bear.classList.remove("ouch");
      arm?.getAnimations().forEach((a) => a.cancel());
      await play(bear, [{ transform: "translateY(20px)" }, { transform: "translateY(78px)" }], 300);
      return;
    }

    const m = mover(opts);
    if (!m.el) return;
    const restore = standIn(m);
    // Thenee aims her stinger at the bear's bottom (lower right of his head, peeking over the shelf)
    const hitX = b.left + b.w * 0.8;
    const hitY = b.top + b.h * 0.55;
    const bx = hitX - m.size * STING.x;
    const by = hitY - m.size * STING.y;
    const enter = m.coach ? { x: window.innerWidth + 30, y: by - 160 } : m.home;

    const inDir = heading(enter.x, bx + 66);
    pose(m.el, inDir);
    await play(
      m.el,
      [
        { transform: m.at(enter.x, enter.y, lean(inDir)), opacity: 1 },
        { transform: m.at(bx + 60, by - 50, lean(inDir)), opacity: 1, offset: 0.6 },
        { transform: m.at(bx + 72, by - 62, "rotate(18deg)"), opacity: 1, offset: 0.82 },
        { transform: m.at(bx + 66, by - 56, "rotate(10deg)"), opacity: 1 },
      ],
      600,
      "cubic-bezier(.3,.7,.3,1)",
    );
    pose(m.el, null);
    await play(m.el, [{ transform: m.at(bx + 66, by - 56, "rotate(10deg)"), opacity: 1 }, { transform: m.at(bx, by, "rotate(-12deg) scale(1.05)"), opacity: 1 }], 120, "ease-in");

    // OUCH: the bear jumps sky high, eyes squeezed shut, then drops back behind the shelf
    boing();
    bear.classList.add("ouch");
    arm?.getAnimations().forEach((a) => a.cancel());
    const stars = $("coach-stars");
    const jump = play(
      bear,
      [
        { transform: "translateY(20px) rotate(-10deg)" },
        { transform: "translateY(-46px) rotate(12deg) scale(1.08,.94)", offset: 0.25 },
        { transform: "translateY(-30px) rotate(-8deg)", offset: 0.45 },
        { transform: "translateY(-38px) rotate(6deg)", offset: 0.6 },
        { transform: "translateY(10px) rotate(0deg)", offset: 0.8 },
        { transform: "translateY(78px) rotate(0deg)" },
      ],
      1200,
      "ease-in-out",
    );
    bubble("coach-ouch", words().ouch, b.x, b.top - 110, 1100);
    if (stars) {
      const sx = b.x - 45;
      const sy = b.top - 60;
      stars.querySelectorAll<HTMLElement>("span").forEach((sp, i) => {
        sp.animate(
          Array.from({ length: 9 }, (_, k) => {
            const a = (k / 8) * Math.PI * 2 + (i * Math.PI * 2) / 3;
            return { transform: `translate(${Math.cos(a) * 34}px, ${Math.sin(a) * 10}px)` };
          }),
          { duration: 900 },
        );
      });
      play(stars, [{ transform: `translate(${sx}px, ${sy}px)`, opacity: 0 }, { transform: `translate(${sx}px, ${sy}px)`, opacity: 1, offset: 0.1 }, { transform: `translate(${sx}px, ${sy}px)`, opacity: 1, offset: 0.8 }, { transform: `translate(${sx}px, ${sy - 10}px)`, opacity: 0 }], 950);
    }
    // Thenee bounces back, somersaults, giggles and goes
    window.setTimeout(() => bubble("coach-bubble", "ஹிஹி! 😜", bx + m.size / 2 + 30, by - 90, 800), 350);
    const away = m.coach ? { x: window.innerWidth + 40 } : m.home;
    window.setTimeout(() => pose(m.el, heading(bx + 46, away.x)), 1050 * 0.6);
    const giggle = play(
      m.el,
      [
        { transform: m.at(bx, by, "rotate(-12deg)"), opacity: 1 },
        { transform: m.at(bx + 40, by - 40, "rotate(20deg)"), opacity: 1, offset: 0.2 },
        { transform: m.at(bx + 46, by - 50, "rotate(200deg) scale(.95)"), opacity: 1, offset: 0.45 },
        { transform: m.at(bx + 46, by - 50, "rotate(360deg)"), opacity: 1, offset: 0.6 },
        m.coach
          ? { transform: m.at(window.innerWidth + 40, by - 200, "rotate(380deg)"), opacity: 1 }
          : { transform: m.at(m.home.x, m.home.y, "rotate(360deg)"), opacity: 1 },
      ],
      1050,
      "ease-in-out",
    );
    await Promise.all([jump, giggle]);
    bear.classList.remove("ouch");
    restore();
  });
}
