/** Games where the child does more than tap an answer: pay in a shop, set a clock, share cookies. */
import { $, calm, choices, el, game, move, pick, shuffle, speak, wait } from "@thaenee/play/stage.ts";
import { cheer, squeak } from "@thaenee/play/sound.ts";
import { picture, type PictureId } from "@thaenee/ui/pictures.ts";
import * as D from "./draw";
import { restBee } from "@thaenee/play/board/place.ts";
import { money, num, rnd, showMoney, showTime, time } from "./say";

const OK = '<button class="okay" type="button" id="okay" aria-label="Done"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 21l9 9 16-19" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" /></svg></button>';

export function shop(id: string): void {
  const board = $("board");
  const answers = $("answers");
  const THINGS = shuffle(["apple", "ball", "book", "cake", "kite", "milk", "hat", "duck", "yo-yo", "umbrella"] as PictureId[]);
  /** [price, coins on offer, what the customer pays (for change)] */
  const LEVELS: Array<() => [number, number[], number?]> = [
    () => [rnd(3, 9) * 5, [20, 10, 5]],
    () => [rnd(6, 9) * 10 + 5, [50, 20, 10, 5]],
    () => [100 + rnd(2, 9) * 10, [100, 50, 20, 10]],
    () => [rnd(3, 9) * 100 + 50, [500, 200, 100, 50]],
    () => [rnd(5, 14) * 100 + rnd(1, 9) * 10 + 5, [1000, 500, 200, 50, 20, 5]],
    () => [rnd(6, 9) * 10, [50, 20, 10], 100],
    () => [rnd(2, 4) * 100 + pick([20, 40, 50, 70]), [200, 100, 50, 20, 10], 500],
  ];
  let goal = 0;
  let price = 0;
  let paid = 0; // handed over by the customer in a change round
  let mine: number[] = [];
  let set: number[] = [];
  const total = () => mine.reduce((a, b) => a + b, 0);
  const g = game({
    id,
    rounds: LEVELS.length,
    round(n) {
      const l = LEVELS[n]!();
      price = l[0];
      set = l[1];
      paid = l[2] ?? 0;
      goal = paid ? paid - price : price;
      mine = [];
      board.innerHTML = `<div class="shop"><div class="item">${picture(THINGS[n % THINGS.length]!)}<b class="price">${showMoney(price)}</b></div>${paid ? `<p class="mid deal">Pays ${showMoney(paid)}</p>` : ""}</div><div class="till" id="till"></div><p class="tip" id="sum"></p>`;
      answers.className = "answers play purse-row";
      answers.innerHTML = OK;
      answers.prepend(...set.map((c) => {
        const b = el("pick money", D.coin(c), "button");
        b.dataset.c = String(c);
        b.setAttribute("aria-label", `Add ${c < 100 ? `${c} cents` : `${c / 100} dollars`}`);
        b.addEventListener("click", () => add(c, b));
        return b;
      }));
      $("okay").addEventListener("click", () => void check());
      draw();
      ask();
    },
    ask,
    long: () => true,
    guide: () => {
      const left = goal - total();
      if (left <= 0) return left ? null : { from: $("okay") };
      const c = [...set].sort((a, b) => b - a).find((x) => x <= left);
      const b = answers.querySelector(`[data-c="${c}"]`);
      return b ? { from: b } : null;
    },
  });
  function ask() {
    g.say(paid ? `It costs ${showMoney(price)}. Give the change from ${showMoney(paid)}.` : `Pay ${showMoney(price)}`);
    void speak(paid ? "say-change" : "say-pay", ...(paid ? [] : money(price)));
  }
  function draw() {
    $("till").replaceChildren(...mine.map((c, i) => {
      const b = el("pick money", D.coin(c), "button");
      b.setAttribute("aria-label", "Take it back");
      b.addEventListener("click", () => {
        if (g.busy) return;
        mine.splice(i, 1);
        draw();
      });
      return b;
    }));
    $("sum").textContent = mine.length ? `${showMoney(total())}${mine.length === 1 ? " · tap ✕ to take it back" : ""}` : "Tap the money below";
  }
  function add(c: number, from: HTMLElement) {
    if (g.busy || mine.length >= 12) return;
    mine.push(c);
    draw();
    const e = $("till").lastElementChild!;
    const [a, b] = [from.getBoundingClientRect(), e.getBoundingClientRect()];
    void move(e, [{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }], 320);
    void speak(...money(total()));
  }
  async function check() {
    if (g.busy) return;
    const t = total();
    if (t !== goal) {
      await g.wrong($("till"), false);
      g.say(t > goal ? "Too much! Tap a coin to take it back." : `Not enough yet. ${showMoney(goal - t)} more.`);
      return;
    }
    g.busy = true;
    const f = paid ? `${showMoney(paid)} − ${showMoney(price)} = ${showMoney(goal)}` : `${showMoney(goal)}. Thank you!`;
    $("sum").textContent = f;
    await g.right($("till"), Promise.all([speak(...money(goal)), wait(calm ? 100 : 1500)]));
  }
  restBee(g);
}

export function setClock(id: string): void {
  const board = $("board");
  const answers = $("answers");
  const MIN = [0, 30, 15, 45, 0, 0, 0];
  let [gh, gm] = [3, 0];
  let now = 0; // minutes after 12
  const g = game({
    id,
    rounds: 7,
    round(n) {
      gh = n ? rnd(1, 12) : rnd(1, 6); // the clock starts at 12, so the first one is never already done
      gm = n < 4 ? MIN[n]! : n === 4 ? pick([5, 10, 20, 25]) : n === 5 ? pick([35, 40, 50, 55]) : rnd(1, 11) * 5 + rnd(1, 4);
      now = 0;
      board.innerHTML = `<div class="q-art two set"><div class="target-time"><b class="big">${showTime(gh, gm)}</b><p class="tip"></p></div>${D.clock(12, 0, true)}</div>`;
      answers.className = "answers play hands";
      answers.innerHTML = `${[["−1 h", -60], ["+1 h", 60], ["+5", 5], ["+1", 1]].map(([t, d]) => `<button class="pick num-card" type="button" data-d="${d}">${t}</button>`).join("")}${OK}`;
      answers.querySelectorAll<HTMLElement>("[data-d]").forEach((b) => b.addEventListener("click", () => !g.busy && turn(Number(b.dataset.d))));
      $("okay").addEventListener("click", () => void check());
      const face = board.querySelector("svg")!;
      face.style.touchAction = "none";
      face.style.cursor = "grab";
      let held = false;
      const drag = (e: PointerEvent) => {
        const r = face.getBoundingClientRect();
        const m = Math.round(((Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) * 30) / Math.PI + 60) % 60) % 60;
        let d = m - (now % 60);
        if (d > 30) d -= 60;
        if (d < -30) d += 60;
        turn(d);
      };
      face.addEventListener("pointerdown", (e) => {
        if (g.busy) return;
        held = true;
        face.setPointerCapture(e.pointerId);
        drag(e);
      });
      face.addEventListener("pointermove", (e) => held && !g.busy && drag(e));
      face.addEventListener("pointerup", () => (held = false));
      face.addEventListener("pointercancel", () => (held = false));
      ask();
    },
    ask,
    long: () => true,
    guide: () => {
      const d = (((gh % 12) * 60 + gm - now) % 720 + 720) % 720;
      const b = d === 0 ? $("okay") : answers.querySelector(`[data-d="${d >= 60 ? 60 : d >= 5 ? 5 : 1}"]`);
      return b ? { from: b } : null;
    },
  });
  function turn(d: number) {
    now = (now + d + 720) % 720;
    board.querySelector(".hh")!.setAttribute("transform", `rotate(${now / 2} 120 120)`);
    board.querySelector(".mh")!.setAttribute("transform", `rotate(${(now % 60) * 6} 120 120)`);
  }
  function ask() {
    g.say("Turn the pink hand to set the clock.");
    void speak("say-setclock", ...time(gh, gm));
  }
  async function check() {
    if (g.busy) return;
    const [h, m] = [Math.floor(now / 60) || 12, now % 60];
    const tip = board.querySelector(".tip")!;
    if (h !== gh || m !== gm) {
      await g.wrong(board.querySelector("svg")!, false);
      g.say(`Your clock says ${showTime(h, m)}.`);
      tip.textContent = m !== gm ? `Pink hand: ${gm} minutes` : `Blue hand: ${gm ? `just past ${gh}` : gh}`;
      return;
    }
    g.busy = true;
    tip.textContent = showTime(gh, gm);
    await g.right(board.querySelector("svg")!, Promise.all([speak(...time(gh, gm)), wait(calm ? 100 : 1100)]));
  }
  restBee(g);
}

export function share(id: string): void {
  const board = $("board");
  const answers = $("answers");
  const LEVELS = [[2, 3], [3, 3], [2, 5], [4, 3], [3, 5], [5, 4]] as const; // plates, on each
  const COOKIE = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10.500" fill="#d99a4e" stroke="#a86a28" stroke-width="1.500"/><g fill="#6b3a1e"><circle cx="-4" cy="-3" r="1.800"/><circle cx="4" cy="-2" r="1.800"/><circle cy="5" r="1.800"/></g></svg>';
  let [p, each] = [2, 3];
  let dealt = 0;
  const g = game({
    id,
    rounds: LEVELS.length,
    round(n) {
      [p, each] = LEVELS[n]!;
      dealt = 0;
      const t = p * each;
      board.innerHTML = `<p class="mid" style="margin:0">${t} ÷ ${p} = <span class="qq">?</span></p><button class="pick jarful" id="heap" type="button" aria-label="Share one cookie">${COOKIE.repeat(t)}</button><div class="dishes">${"<div class='dish'></div>".repeat(p)}</div><p class="tip"></p>`;
      answers.replaceChildren();
      $("heap").addEventListener("click", () => void deal());
      ask();
    },
    ask,
    long: () => true,
    guide: () => {
      const e = dealt < p * each ? $("heap") : answers.querySelector("[data-ok]");
      return e ? { from: e } : null;
    },
  });
  function ask() {
    if (dealt < p * each) {
      g.say(`Share ${p * each} cookies on ${p} plates. Tap the cookies!`);
      void speak("say-share");
    } else {
      g.say("How many on each plate?");
      void speak("say-each");
    }
  }
  async function deal() {
    if (g.busy || dealt >= p * each) return;
    const c = $("heap").lastElementChild as SVGElement;
    const a = c.getBoundingClientRect();
    const dish = board.querySelectorAll(".dish")[dealt % p]!;
    dish.appendChild(c);
    dealt++;
    const b = c.getBoundingClientRect();
    squeak(1);
    void move(c, [{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: `translate(${(a.left - b.left) / 2}px, ${(a.top - b.top) / 2 - 40}px)`, offset: 0.5 }, { transform: "none" }], 360);
    if (dealt < p * each) return;
    await wait(calm ? 20 : 450);
    answers.className = "answers play";
    answers.replaceChildren(...choices(each, 3, 1, 9).map((v) => {
      const e = el("pick num-card", String(v), "button");
      if (v === each) e.dataset.ok = "1";
      e.addEventListener("click", () => void answer(e, v));
      return e;
    }));
    ask();
  }
  async function answer(e: HTMLElement, v: number) {
    if (g.busy) return;
    if (v !== each) {
      await g.wrong(e, false);
      board.querySelector(".tip")!.textContent = "Count the cookies on one plate";
      return;
    }
    g.busy = true;
    e.classList.add("good");
    cheer();
    board.querySelector(".qq")!.textContent = String(each);
    board.querySelector(".tip")!.textContent = `${p} × ${each} = ${p * each}, so ${p * each} ÷ ${p} = ${each}`;
    await g.right(board.querySelector(".dishes")!, Promise.all([speak(...num(each)), wait(calm ? 100 : 1700)]));
  }
  restBee(g);
}
