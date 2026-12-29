/**
 * Written adding and taking away, column by column, with blocks that move:
 * ten ones close up into one ten and hop over to the tens (carry); one ten hops back and breaks into ten ones (borrow).
 * The digits change at the same moment, so a child sees why the little 1 is there.
 */
import { $, calm, choices, el, game, move, shuffle, speak, wait } from "@thaenee/play/stage.ts";
import { cheer, pour, squeak } from "@thaenee/play/sound.ts";
import { restBee } from "@thaenee/play/board/place.ts";
import { num, rnd } from "./say";

const NAME = ["Ones", "Tens", "Hundreds"];
const UNIT = ["one", "ten", "hundred"];
const many = (n: number, c: number) => `${n} ${UNIT[c]}${n === 1 ? "" : "s"}`;
const digits = (v: number, n: number) => Array.from({ length: n }, (_, i) => Math.floor(v / 10 ** i) % 10);

/** which columns need a carry (or a borrow) */
export function regroups(a: number, b: number, n: number, add: boolean): boolean[] {
  const [x, y] = [digits(a, n), digits(b, n)];
  let k = 0;
  return x.map((d, i) => {
    const t = add ? d + y[i]! + k : d - y[i]! - k;
    const r = add ? t > 9 : t < 0;
    k = r ? 1 : 0;
    return r;
  });
}
/** a sum with exactly the wanted regrouping, for example [true, false] */
export function pickSum(add: boolean, n: number, want: boolean[], small = false, zeroTens = false): [number, number] {
  for (let i = 0; i < 20000; i++) {
    const a = rnd(10 ** (n - 1), 10 ** n - 1);
    const b = small ? rnd(2, 9) : rnd(10 ** (n - 1), 10 ** n - 1);
    if (add ? a + b >= 10 ** n : a <= b) continue;
    if (a % 10 === 0 || b % 10 === 0 || (n === 3 && zeroTens !== (digits(a, 3)[1] === 0))) continue;
    if (regroups(a, b, n, add).every((r, j) => r === (want[j] ?? false))) return [a, b];
  }
  return add ? [27, 15] : [52, 17];
}

export function column(id: string, add: boolean, n: number): void {
  const board = $("board");
  const answers = $("answers");
  const LEVELS: Array<() => [number, number]> = n === 2
    ? [() => pickSum(add, 2, [false]), () => pickSum(add, 2, [true], true), () => pickSum(add, 2, [true]), () => pickSum(add, 2, [true]), () => pickSum(add, 2, [true])]
    : [() => pickSum(add, 3, [false]), () => pickSum(add, 3, [true]), () => pickSum(add, 3, [false, true]), () => pickSum(add, 3, [true, true]), () => pickSum(add, 3, [true, true], false, !add)];
  let [A, B] = [0, 0];
  let a: number[] = [];
  let b: number[] = [];
  let k: number[] = []; // carried into each column
  let c = 0;
  let mode: "borrow" | "sum" = "sum";

  const cell = (row: string, col: number) => board.querySelector<HTMLElement>(`[data-r="${row}"][data-c="${col}"]`)!;
  const mat = (col: number) => cell("mat", col);
  /** puts what was carried or borrowed on top of the column, under the little number; the other blocks glide down to make room */
  const onTop = (col: number, ...e: HTMLElement[]) => {
    const rest = [...mat(col).querySelectorAll<HTMLElement>(".top, .bot")].filter((x) => x.childElementCount);
    const was = rest.map((x) => x.getBoundingClientRect().top);
    mat(col).querySelector(".extra")!.append(...e);
    if (!calm) rest.forEach((x, i) => x.animate([{ transform: `translateY(${was[i]! - x.getBoundingClientRect().top}px)` }, { transform: "none" }], { duration: 450, easing: "ease-out" }));
  };
  const blocks = (kind: number, count: number) => Array.from({ length: count }, () => el(`blk k${kind}`, "", "i"));

  const g = game({
    id,
    rounds: LEVELS.length,
    round(r) {
      [A, B] = LEVELS[r]!();
      [a, b, k] = [digits(A, n), digits(B, n), Array(n + 1).fill(0) as number[]];
      const cols = Array.from({ length: n }, (_, i) => n - 1 - i);
      const row = (name: string, cls: string, f: (i: number) => string, sign = "") => `<span class="sign ${cls === "carry" ? "carry" : ""}">${sign}</span>${cols.map((i) => `<span class="${cls} c${i}" data-r="${name}" data-c="${i}">${f(i)}</span>`).join("")}`;
      const top = b.map((d, i) => (d || b.slice(i).some(Boolean) ? String(d) : ""));
      board.innerHTML = `<div class="sum-grid" style="--n:${n}">${row("head", "h", (i) => NAME[i]!)}${row("carry", "carry", () => "")}${row("a", "dig", (i) => String(a[i]))}${row("b", "dig", (i) => top[i]!, add ? "+" : "−")}${row("res", "dig res", () => "")}<span class="only-tall"></span>${cols.map((i) => `<div class="mat c${i}" data-r="mat" data-c="${i}"><div class="grp extra"></div><div class="grp top"></div><div class="grp bot"></div></div>`).join("")}</div>`;
      for (const i of cols) {
        mat(i).querySelector(".top")!.append(...blocks(i, a[i]!));
        if (add) mat(i).querySelector(".bot")!.append(...blocks(i, b[i]!));
      }
      c = 0;
      void open(true);
    },
    ask,
    long: () => true,
    hint: () => {
      if (mode === "sum") return count();
      g.say(`Count the ${NAME[c]!.toLowerCase()}. Are there ${b[c]}?`);
      hop([...mat(c).querySelectorAll(".blk")]);
    },
    guide: () => {
      const e = answers.querySelector<HTMLElement>("[data-ok]");
      return e ? { from: e } : null;
    },
  });

  /** start on column c */
  async function open(first = false) {
    board.querySelectorAll(".lit").forEach((e) => e.classList.remove("lit"));
    for (const r of ["head", "carry", "a", "b", "mat"]) cell(r, c).classList.add("lit");
    // nothing to add or take away here: the digit simply comes down
    if (!b[c] && !k[c]) {
      g.busy = true;
      answers.replaceChildren();
      g.say(add ? "Nothing to add here." : "Nothing to take away here.");
      await wait(calm ? 100 : 700);
      return void next(a[c]!);
    }
    mode = !add && c < n - 1 ? "borrow" : "sum";
    if (!add && mode === "sum" && a[c]! < b[c]!) mode = "borrow";
    show();
    ask(first);
  }
  function show() {
    const cards = mode === "borrow"
      ? [["Yes, enough", a[c]! >= b[c]!], [`No, borrow 1 ${UNIT[c + 1] ?? ""}`, a[c]! < b[c]!]] as Array<[string, boolean]>
      : choices(value(), 3, 0, 19).map((v) => [String(v), v === value()] as [string, boolean]);
    answers.className = `answers play${mode === "borrow" ? " words" : ""}`;
    answers.replaceChildren(...cards.map(([t, ok]) => {
      const e = el("pick num-card", t, "button");
      if (ok) e.dataset.ok = "1";
      e.addEventListener("click", () => void answer(e, ok));
      return e;
    }));
    cell("res", c).innerHTML = '<span class="q">?</span>';
    g.busy = false;
  }
  const value = () => (add ? a[c]! + b[c]! + k[c]! : a[c]! - b[c]!);
  function ask(first: boolean | void = false) {
    const start = first === true ? ["say-column"] : [];
    if (mode === "borrow") {
      g.say(`${a[c]} take away ${b[c]}. Enough ${NAME[c]!.toLowerCase()}?`);
      return void speak(...start, ...num(a[c]!), "say-minus", ...num(b[c]!), "say-canwe");
    }
    g.say(`${NAME[c]}: ${a[c]} ${add ? "+" : "−"} ${b[c]}${k[c] ? " + 1" : ""} = ?`);
    void speak(...start, `say-${add ? "" : "take-"}${NAME[c]!.toLowerCase()}`, ...num(a[c]!), add ? "say-plus" : "say-minus", ...num(b[c]!), ...(k[c] ? ["say-plus", "n/1"] : []));
  }

  /** the blocks of this column hop one by one; in taking away, the ones that will go are shown apart */
  function count() {
    const all = [...mat(c).querySelectorAll(".blk")];
    const stay = add ? all : all.slice(0, all.length - b[c]!);
    g.say(add ? "Count the blocks!" : `Take away ${b[c]}. Count the blocks that stay!`);
    if (!add) all.slice(stay.length).forEach((x) => void x.animate([{ opacity: 1 }, { opacity: 0.25, offset: 0.1 }, { opacity: 0.25, offset: 0.9 }, { opacity: 1 }], { duration: 1200 + stay.length * 260 }));
    hop(stay);
  }
  const hop = (e: Element[]) => e.forEach((x, i) => void x.animate([{ scale: "1" }, { scale: "1.5" }, { scale: "1" }], { duration: 320, delay: 400 + i * 260 }));

  async function answer(e: HTMLElement, ok: boolean) {
    if (g.busy) return;
    if (!ok) {
      const enough = a[c]! >= b[c]!;
      await g.wrong(e, false);
      if (mode === "borrow") g.say(enough ? `${a[c]} is enough to take away ${b[c]}.` : `${a[c]} is smaller than ${b[c]}. We need more ${NAME[c]!.toLowerCase()}.`);
      else count();
      return;
    }
    g.busy = true;
    e.classList.add("good");
    if (mode === "borrow") {
      if (a[c]! < b[c]!) await borrow();
      mode = "sum";
      show();
      return ask();
    }
    cheer();
    const v = value();
    if (add) {
      if (v > 9) await carry();
      return next(v % 10);
    }
    await takeAway();
    next(v);
  }

  /** ten blocks close up into one bigger block and hop to the next column */
  async function carry() {
    g.say(`10 ${NAME[c]!.toLowerCase()} make 1 ${UNIT[c + 1]}!`);
    const talk = speak(c === 0 ? "say-carry10" : "say-carry100");
    const m = mat(c);
    const ten = [...m.querySelectorAll<HTMLElement>(".blk")].slice(0, 10);
    const box = m.getBoundingClientRect();
    const [cx, cy] = [box.left + box.width / 2, box.top + box.height / 2];
    // ones stand on each other like a ten; tens stand side by side like a hundred
    const flat = c === 1;
    const step = flat ? ten[0]!.offsetWidth * 0.92 : ten[0]!.offsetHeight * 0.92;
    ten.forEach((x) => x.classList.add("up"));
    ten.forEach((x) => x.animate([{ filter: "none" }, { filter: "brightness(1.4) drop-shadow(0 0 4px #ffd44f)" }], { duration: 400, fill: "forwards" }));
    await wait(calm ? 50 : 650);
    await Promise.all(ten.map((x, i) => {
      const r = x.getBoundingClientRect();
      return move(x, [{ transform: "none" }, { transform: `translate(${cx - r.left - r.width / 2 + (flat ? (i - 4.5) * step : 0)}px, ${cy - r.top - r.height / 2 + (flat ? 0 : (i - 4.5) * step)}px) scale(.92)` }], 900);
    }));
    await wait(calm ? 0 : 350);
    squeak(2);
    ten.forEach((x) => x.remove());
    const big = blocks(c + 1, 1)[0]!;
    big.classList.add("up", "carried");
    onTop(c + 1, big);
    const to = big.getBoundingClientRect();
    const [dx, dy] = [cx - to.left - to.width / 2, cy - to.top - to.height / 2];
    await move(big, [{ transform: `translate(${dx}px, ${dy}px) scale(1.6)` }, { transform: `translate(${dx}px, ${dy}px) scale(2.1)`, offset: 0.2 }, { transform: `translate(${dx}px, ${dy}px) scale(1.9)`, offset: 0.45 }, { transform: `translate(${dx / 2}px, ${dy / 2 - 60}px) scale(1.5)`, offset: 0.78 }, { transform: "none" }], 2000);
    k[c + 1] = 1;
    const mark = cell("carry", c + 1);
    mark.innerHTML = "<b>1</b>";
    const r = mark.getBoundingClientRect();
    const f = cell("res", c).getBoundingClientRect();
    pour();
    await move(mark.firstElementChild!, [{ transform: `translate(${f.left - r.left}px, ${f.top - r.top}px) scale(1.4)` }, { transform: `translate(${(f.left - r.left) / 2}px, ${(f.top - r.top) / 2 - 30}px) scale(1.6)`, offset: 0.5 }, { transform: "none" }], 700);
    await talk;
  }

  /** one bigger block hops back and breaks into ten; across a zero it takes two hops */
  async function borrow() {
    let j = c + 1;
    while (!a[j]) j++;
    for (let t = j; t > c; t--) {
      g.say(`1 ${UNIT[t]} = 10 ${NAME[t - 1]!.toLowerCase()}`);
      const talk = speak(t === 1 ? "say-borrow10" : "say-borrow100");
      const all = mat(t).querySelectorAll<HTMLElement>(".blk");
      const one = all[all.length - 1]!;
      one.animate([{ scale: "1" }, { scale: "1.5" }, { scale: "1" }, { scale: "1.5" }], { duration: calm ? 1 : 700 });
      await wait(calm ? 50 : 720);
      // the number above changes with the block
      a[t]!--;
      restate(t);
      const from = one.getBoundingClientRect();
      const ten = blocks(t - 1, 10);
      ten.forEach((x) => x.classList.add("up"));
      one.remove();
      onTop(t - 1, ...ten);
      const spots = ten.map((x) => x.getBoundingClientRect());
      const hub = { x: spots.reduce((s, q) => s + q.left + q.width / 2, 0) / 10, y: spots.reduce((s, q) => s + q.top + q.height / 2, 0) / 10 };
      squeak(1);
      await Promise.all(ten.map((x, i) => {
        const s = spots[i]!;
        const at = (px: number, py: number) => `translate(${px - s.left - s.width / 2}px, ${py - s.top - s.height / 2}px)`;
        const gap = (i - 4.5) * (t === 2 ? from.width / 10 : (from.height / 10) * 1.3);
        const [sx, sy] = t === 2 ? [gap, 0] : [0, gap];
        return move(x, [{ transform: at(from.left + from.width / 2 + sx, from.top + from.height / 2 + sy) }, { transform: at(hub.x + sx, hub.y - 40 + sy), offset: 0.45 }, { transform: at(hub.x + sx, hub.y + sy), offset: 0.65 }, { transform: "none" }], 1700);
      }));
      a[t - 1]! += 10;
      restate(t - 1);
      await talk;
    }
  }
  /** cross the digit out and write what the column holds now above it */
  function restate(col: number) {
    const d = digits(A, n)[col]!;
    cell("a", col).innerHTML = `<s>${d}</s>`;
    const m = cell("carry", col);
    m.innerHTML = `<b>${a[col]}</b>`;
    if (!calm) m.firstElementChild!.animate([{ transform: "scale(2.2)" }, { transform: "none" }], 450);
  }
  async function takeAway() {
    const all = [...mat(c).querySelectorAll<HTMLElement>(".blk")].slice(-b[c]!);
    await Promise.all(all.map(async (x, i) => {
      await wait(calm ? 0 : i * 110);
      await move(x, [{ transform: "none", opacity: 1 }, { transform: "translateY(-26px) scale(1.4)", opacity: 1, offset: 0.4 }, { transform: "translateY(60px) rotate(160deg) scale(.3)", opacity: 0 }], 520);
      x.remove();
    }));
  }

  async function next(digit: number) {
    const r = cell("res", c);
    const lead = c === n - 1 && digit === 0;
    r.textContent = lead ? "" : String(digit);
    if (!calm) r.animate([{ transform: "translateY(-40px) scale(1.5)" }, { transform: "none" }], { duration: 350, easing: "ease-in" });
    await wait(calm ? 60 : 500);
    if (++c < n) return open();
    board.querySelectorAll(".lit").forEach((e) => e.classList.remove("lit"));
    answers.replaceChildren();
    const total = add ? A + B : A - B;
    g.say(`${A} ${add ? "+" : "−"} ${B} = ${total}`);
    await speak(...num(A), add ? "say-plus" : "say-minus", ...num(B), "say-equals", ...num(total));
    await wait(calm ? 100 : 500);
    await g.right(board);
  }
  void many;
  void shuffle;
  restBee(g);
}
