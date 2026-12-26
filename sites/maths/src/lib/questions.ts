/**
 * The questions of every tap-the-answer game. Each maker gets the round number (0 = easiest) and returns one question.
 * The P2 challenge draws from the same makers, so a new question type here can be used there too.
 */
import { calm, choices, pick, shuffle, speak, wait } from "@thaenee/play/stage.ts";
import type { PictureId } from "@thaenee/ui/pictures.ts";
import STORIES from "../data/stories.json";
import * as D from "./draw";
import { pickSum } from "./column";
import { money, num, rnd, showMoney, showTime, time } from "./say";

export interface Q {
  /** the game to practise when this goes wrong */
  from: string;
  text: string;
  voice: string[];
  /** HTML for the board */
  art: string;
  options: string[];
  right: number;
  /** shown after a wrong answer */
  tip: string;
  /** shown on the board after the right answer, with its voice */
  done: string;
  doneVoice?: string[];
  /** a little show after the right answer (or with the help after a wrong one) */
  show?: (board: HTMLElement) => Promise<void> | void;
  /** word answers need wider cards */
  words?: boolean;
}
const art = (...h: string[]) => `<div class="q-art">${h.join("")}</div>`;
const two = (...h: string[]) => `<div class="q-art two">${h.join("")}</div>`;
const big = (t: string | number) => `<span class="big">${t}</span>`;
const mid = (t: string | number) => `<span class="mid">${t}</span>`;
/** mix the right answer with wrong ones, without repeats */
function opts(right: string | number, wrong: Array<string | number>, n = 3): { options: string[]; right: number } {
  const w = [...new Set(wrong.map(String))].filter((x) => x !== String(right)).slice(0, n - 1);
  const options = shuffle([String(right), ...w]);
  return { options, right: options.indexOf(String(right)) };
}
const near = (v: number, lo = 0, hi = 1000, n = 3) => {
  const o = choices(v, n, lo, hi).map(String);
  return { options: o, right: o.indexOf(String(v)) };
};
const nodes = async (els: Iterable<Element>, step: (e: Element, i: number) => Promise<unknown>) => {
  let i = 0;
  for (const e of els) await step(e, i++);
};
const bump = (e: Element) => void e.animate([{ scale: "1" }, { scale: "1.18" }, { scale: "1" }], { duration: calm ? 1 : 350 });

// ------------------------------------------------------------------ numbers
function hundreds(n: number): Q {
  const from = "hundreds";
  if (n < 3) {
    const v = n === 0 ? rnd(1, 2) * 100 + rnd(1, 4) * 10 + rnd(1, 5) : n === 1 ? rnd(3, 6) * 100 + rnd(2, 6) * 10 + rnd(1, 9) : rnd(2, 5) * 100 + rnd(1, 9);
    const [h, t, o] = [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10];
    return { from, text: "What number is this?", voice: ["say-number"], art: art(D.blocks(v)), ...opts(v, [h * 100 + o * 10 + t, t ? t * 100 + h * 10 + o : h * 10 + o, v + 100]), tip: `${h} hundreds, ${t} tens, ${o} ones`, done: `${h * 100} + ${t * 10} + ${o} = ${v}`, doneVoice: num(v) };
  }
  if (n === 3 || n === 7) {
    const d = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
    const p = n === 3 ? 1 : rnd(0, 1) * 2;
    const x = d[2 - p]!;
    const shown = d.map((q, i) => (i === 2 - p ? `<u style="color:#c02a72">${q}</u>` : q)).join("");
    return { from, text: `How much is the ${x} worth?`, voice: ["say-worth"], art: art(big(shown)), ...opts(x * 10 ** p, [x, x * 10, x * 100]), tip: "Look at its place: hundreds, tens, ones", done: `${d.join("")} = ${d[0]! * 100} + ${d[1]! * 10} + ${d[2]}`, doneVoice: num(x * 10 ** p) };
  }
  if (n === 6) {
    const [h, o] = [rnd(2, 9), rnd(2, 9)];
    return { from, text: "Which number is it?", voice: ["say-number"], art: art(mid(`${h} hundreds<br>0 tens<br>${o} ones`)), ...opts(h * 100 + o, [h * 10 + o, h * 100 + o * 10, o * 100 + h]), tip: "No tens? Write a 0 in the middle.", done: String(h * 100 + o), doneVoice: num(h * 100 + o) };
  }
  const more = n === 4;
  const v = more ? rnd(2, 8) * 100 + 90 + rnd(1, 9) : rnd(3, 9) * 100 + rnd(1, 9);
  const r = more ? v + 10 : v - 10;
  return { from, text: more ? `What is 10 more than ${v}?` : `What is 10 less than ${v}?`, voice: [more ? "say-tenmore" : "say-tenless", ...num(v)], art: art(big(v)), ...opts(r, more ? [v + 1, v + 100, v - 90] : [v - 1, v - 100, v + 90]), tip: more ? "9 tens and 1 more ten make 1 hundred" : "Break 1 hundred into 10 tens first", done: `${v} ${more ? "+" : "−"} 10 = ${r}`, doneVoice: num(r) };
}
function compare(n: number): Q {
  const from = "compare";
  const set = n < 2 ? shuffle(Array.from({ length: 90 }, (_, i) => i + 10)).slice(0, 3) : (() => {
    const h = rnd(2, 8);
    const [x, y] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    return n % 2 ? [h * 100 + x! * 10 + y!, h * 100 + y! * 10 + x!, x! * 100 + h * 10 + y!].filter((q, i, a) => a.indexOf(q) === i) : [h * 100 + x! * 10 + y!, (h + 1) * 100 + rnd(0, 9), h * 100 + y! * 10 + x!];
  })();
  while (set.length < 3) set.push(rnd(100, 999));
  const up = [...set].sort((p, q) => p - q);
  if (n >= 6) {
    const line = (a: number[]) => a.join(", ");
    const down = n === 7;
    const good = down ? [...up].reverse() : up;
    return { from, text: down ? "Put them in order. Greatest first." : "Put them in order. Smallest first.", voice: ["say-order"], words: true, art: art(mid(shuffle(set).join(" &nbsp; "))), ...opts(line(good), [line([...good].reverse()), line([good[1]!, good[0]!, good[2]!]), line([good[0]!, good[2]!, good[1]!])]), tip: "Compare the hundreds first, then the tens, then the ones", done: line(good) };
  }
  const max = n % 2 === 0;
  const v = max ? up[2]! : up[0]!;
  return { from, text: max ? "Which number is the greatest?" : "Which number is the smallest?", voice: [max ? "say-greatest" : "say-smallest"], art: `<div class="q-art cmp">${set.map((x) => `<div><b>${x}</b>${D.blocks(x)}</div>`).join("")}</div>`, ...opts(v, set), tip: n < 2 ? "Look at the tens first" : "Same hundreds? Then look at the tens", done: max ? `${v} is the greatest` : `${v} is the smallest`, doneVoice: num(v) };
}
function oddEven(n: number): Q {
  const v = n < 3 ? rnd(3 + n * 2, 8 + n * 3) : n < 6 ? rnd(21, 99) : rnd(100, 999);
  const odd = v % 2 === 1;
  const small = v <= 20;
  return {
    from: "odd-even", text: "Odd or even?", voice: ["say-oddeven", ...num(v)], words: true,
    art: art(big(small ? v : `${String(v).slice(0, -1)}<u style="color:#c02a72">${v % 10}</u>`), small ? D.pairs(v) : ""),
    options: ["Even", "Odd"], right: odd ? 1 : 0,
    tip: small ? "Does everyone have a partner?" : "Only the ones digit matters: 0, 2, 4, 6, 8 are even",
    done: odd ? `${v} is odd: one is left over` : `${v} is even: all in pairs`, doneVoice: [odd ? "say-odd" : "say-even"],
  };
}
// ------------------------------------------------------------------ number bonds
function bonds(n: number): Q {
  const from = "bonds";
  if (n === 0) {
    const [a, b] = [rnd(2, 5), rnd(2, 4)];
    return { from, text: "Put the two parts together.", voice: ["say-whole", ...num(a), "say-plus", ...num(b)], art: art(D.bond(null, [a, b])), ...near(a + b, 2, 12), tip: `${a} and ${b} more`, done: `${a} + ${b} = ${a + b}`, doneVoice: [...num(a), "say-plus", ...num(b), "say-equals", ...num(a + b)], show: (e) => fill(e, a + b, D.dots(a, b)) };
  }
  if (n === 7) {
    const [a, b, c] = [rnd(2, 6), rnd(2, 6), rnd(2, 6)];
    const w = a + b + c;
    return { from, text: "Three parts! Which one is missing?", voice: ["say-part"], art: art(D.bond(w, [a, null, c])), ...near(b, 1, 12), tip: `${a} + ${c} = ${a + c}. How many more to ${w}?`, done: `${a} + ${b} + ${c} = ${w}`, doneVoice: num(b), show: (e) => fill(e, b) };
  }
  const w = [0, rnd(5, 9), 10, 10, rnd(12, 18), 20, 100][n]!;
  const a = n === 6 ? pick([10, 20, 30, 40, 60, 70, 80, 90]) : n >= 4 ? rnd(w > 15 ? w - 9 : 4, 9 + (n === 5 ? 6 : 0)) : rnd(1, w - 1);
  const b = w - a;
  const o = n === 6 ? opts(b, shuffle([b + 10, b - 10, b + 20, a]).filter((x) => x > 0)) : near(b, 0, 20);
  return { from, text: "What is the missing part?", voice: ["say-part", ...num(w)], art: art(D.bond(w, [a, null])), ...o, tip: n === 6 ? `Think of ${a / 10} and ${b / 10}: they make 10` : `Start at ${a} and count on to ${w}`, done: `${a} + ${b} = ${w} &nbsp; ${w} − ${a} = ${b}`, doneVoice: [...num(a), "say-plus", ...num(b), "say-equals", ...num(w)], show: (e) => fill(e, b, w <= 20 ? D.dots(a, b) : "") };
}
async function fill(e: HTMLElement, v: number, dots = "") {
  const t = e.querySelector(".hole-t");
  if (t) t.textContent = String(v);
  e.querySelector(".hole")?.setAttribute("fill", "#ffd44f");
  if (!dots) return;
  const d = document.createElement("div");
  d.innerHTML = dots;
  d.style.cssText = "width:min(86%,430px);flex:none";
  e.querySelector(".q-art")!.appendChild(d);
  if (!calm) d.querySelectorAll("circle").forEach((c, i) => void c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: i * 45, fill: "backwards" }));
  await wait(calm ? 50 : 900);
}
// ------------------------------------------------------------------ stories
const seen = new Set<number>();
function story(n: number, from = "stories"): Q {
  const level = Math.min(4, 1 + Math.floor(n / 2));
  const pool = STORIES.filter((s) => s.level === level);
  const s = pick(pool.filter((x) => !seen.has(x.id)).length ? pool.filter((x) => !seen.has(x.id)) : pool);
  seen.add(s.id);
  const show = (v: number) => (s.unit === "$" ? `$${v}` : `${v}${s.unit}`);
  const p = s.parts as Array<number | string>;
  const wrong = s.model === "steps" ? [Number(String(p[0]).split("= ")[1]), s.answer + 10, s.answer - 5] : (() => {
    const [a, b] = p as [number, number];
    return s.model === "join" ? [s.answer - 10, Math.abs(a - b), s.answer + 1] : s.model === "groups" ? [a + b, s.answer + b, s.answer - b] : s.model === "share" ? [a - b, a + b, s.answer + 1] : [a + b, s.answer + 10, s.answer - 1];
  })();
  const sign = { join: "+", left: "−", compare: "−", groups: "×", share: "÷", steps: "" }[s.model]!;
  return { from, text: "Listen, then solve.", voice: [`story/${s.id}`], art: art(`<p class="story">${s.text}</p>`), ...opts(show(s.answer), wrong.filter((x) => x > 0).map(show)), tip: s.model === "steps" ? "Two steps! Do the first part first." : "Look at the bars.", done: s.model === "steps" ? show(s.answer) : `${p[0]} ${sign} ${p[1]} = ${show(s.answer)}`, doneVoice: num(s.answer), show: (e) => {
    const a = e.querySelector(".q-art")!;
    if (!a.querySelector(".bars")) a.insertAdjacentHTML("beforeend", `<div class="bars" style="width:min(100%,520px);flex:none">${D.model(s.model, p)}</div>`);
  } };
}
// ------------------------------------------------------------------ times tables
function groups(n: number): Q {
  const table = [2, 5, 10, 3, 4, pick([3, 4]), pick([2, 5, 10]), pick([3, 4])][n]!;
  const g = n < 2 ? rnd(2, 4) : n < 5 ? rnd(3, 6) : rnd(6, 9);
  const v = g * table;
  const bare = n >= 6;
  return { from: "groups", text: bare ? `${g} × ${table} = ?` : `${g} groups of ${table}. How many?`, voice: bare ? [...num(g), "say-times", ...num(table)] : ["say-groups"], art: art(bare ? big(`${g} × ${table}`) : "", bare ? "" : D.plates(g, table)), ...opts(v, shuffle([v + table, v - table, g + table, v + 1])), tip: `Count in ${table}s: ${Array.from({ length: Math.min(g, 4) }, (_, i) => (i + 1) * table).join(", ")} …`, done: `${g} × ${table} = ${v}`, doneVoice: [...num(g), "say-times", ...num(table), "say-equals", ...num(v)], show: async (e) => {
    if (bare) e.querySelector(".q-art")!.insertAdjacentHTML("beforeend", D.plates(g, table));
    await nodes(e.querySelectorAll(".plate"), async (p, i) => {
      bump(p);
      e.querySelector(".tip")!.textContent = Array.from({ length: i + 1 }, (_, j) => (j + 1) * table).join(", ");
      await Promise.all([speak(...num((i + 1) * table)), wait(calm ? 60 : 300)]);
    });
  } };
}
function divide(n: number): Q {
  const by = pick(n < 1 ? [2, 5, 10] : [3, 4]);
  const each = rnd(3, 9);
  const t = by * each;
  return { from: "share", text: `${t} ÷ ${by} = ?`, voice: ["say-howmany"], art: art(big(`${t} ÷ ${by}`)), ...near(each, 1, 12), tip: `How many ${by}s make ${t}?`, done: `${by} × ${each} = ${t}, so ${t} ÷ ${by} = ${each}`, doneVoice: num(each) };
}
// ------------------------------------------------------------------ fractions
const FR = D.fraction;
function fractions(n: number): Q {
  const from = "fractions";
  if (n < 4) {
    const b = n === 0 ? pick([2, 4]) : n === 1 ? pick([3, 5, 6]) : pick([5, 6, 8, 10, 12]);
    const a = n < 2 ? 1 : rnd(2, b - 1);
    return { from, text: "What fraction is coloured?", voice: ["say-fraction"], art: art(n % 2 ? D.bar(D.shades(b, [a, "#3fb58c"])) : D.pie(a, b)), ...opts(FR(a, b), [b - a !== a && b - a > 0 ? FR(b - a, b) : FR(a, b + 1), FR(a, b > 9 ? b - 1 : b + 2), FR(b, a + 1)]), tip: "Bottom: how many equal parts. Top: how many are coloured.", done: `${FR(a, b)} &nbsp; ${a} out of ${b} equal parts` };
  }
  if (n < 6) {
    const like = n === 5;
    const [x, y] = shuffle(like ? [3, 5] : pick([[2, 4], [3, 6], [4, 8], [2, 3]])) as [number, number];
    const [p, q] = like ? [[x, 8], [y, 8]] : [[1, x], [1, y]];
    const top = p![0]! / p![1]! > q![0]! / q![1]! ? p! : q!;
    const low = top === p ? q! : p!;
    return { from, text: "Which fraction is bigger?", voice: ["say-bigger"], art: two(D.pie(p![0]!, p![1]!, "#ff9a3d"), D.pie(q![0]!, q![1]!, "#8a70e0")), ...opts(FR(top[0]!, top[1]!), [FR(low[0]!, low[1]!)], 2), tip: like ? "Same size parts: more parts is bigger" : "More people sharing means smaller pieces", done: `${FR(top[0]!, top[1]!)} is bigger than ${FR(low[0]!, low[1]!)}` };
  }
  const b = pick([5, 7, 8, 9]);
  if (n === 6) {
    const a = rnd(1, 2);
    const c = rnd(1, b - a - 1);
    return { from, text: "Add the fractions.", voice: ["say-fracadd"], art: art(mid(`${FR(a, b)} + ${FR(c, b)} = ?`), D.bar(D.shades(b, [a, "#3fb58c"], [c, "#8a70e0"]))), ...opts(FR(a + c, b), [FR(a + c, b * 2), FR(a + c + 1, b), FR(Math.abs(a - c) || 1, b)]), tip: `The parts stay the same size: ${b}ths. Add the tops.`, done: `${FR(a, b)} + ${FR(c, b)} = ${FR(a + c, b)}` };
  }
  const a = rnd(1, b - 2);
  return { from, text: "One whole cake. How much is left?", voice: ["say-fracsub"], art: art(mid(`1 − ${FR(a, b)} = ?`), D.bar(D.shades(b, [b - a, "#ff9a3d"]))), ...opts(FR(b - a, b), [FR(a, b), FR(b - a + 1, b), FR(b - a, b + 1)]), tip: `1 whole is ${b} out of ${b}`, done: `${FR(b, b)} − ${FR(a, b)} = ${FR(b - a, b)}` };
}
// ------------------------------------------------------------------ money
const SETS = [[10, 10, 5], [50, 20, 10], [100, 100, 50], [200, 100, 20, 20], [500, 200, 50, 10, 5]];
function coins(n: number): Q {
  const from = "coins";
  if (n === 5) {
    const d = rnd(2, 9);
    const c = rnd(2, 9);
    const [x, y] = shuffle([d * 100 + c * 10, d * 100 + c]) as [number, number];
    const m = Math.max(x, y);
    return { from, text: "Which is more money?", voice: ["say-moremoney"], art: art(mid("Look at the cents.")), ...opts(showMoney(m), [showMoney(Math.min(x, y))], 2), tip: `${showMoney(d * 100 + c)} is only ${c} cents after the dollars`, done: `${showMoney(m)} is more`, doneVoice: money(m) };
  }
  if (n >= 6) {
    const c = n === 6 ? rnd(1, 6) * 100 + rnd(2, 19) * 5 : rnd(1, 9) * 100 + rnd(1, 9);
    const r = Math.floor(c / 100);
    return { from, text: `How many cents is ${showMoney(c)}?`, voice: ["say-convert"], art: art(big(showMoney(c)), mid("$1 = 100¢")), ...opts(`${c}¢`, [`${r + (c % 100)}¢`, `${r}${c % 100 < 10 ? c % 100 : `0${c % 100}`}¢`, `${c + 100}¢`]), tip: `${r} dollar${r > 1 ? "s" : ""} = ${r * 100} cents`, done: `${showMoney(c)} = ${r * 100}¢ + ${c % 100}¢ = ${c}¢`, doneVoice: [...num(c), "say-cents"] };
  }
  const list = SETS[n]!.concat(n > 1 ? [pick([10, 20, 50])] : [pick([5, 10])]).sort((a, b) => b - a);
  const v = list.reduce((a, b) => a + b, 0);
  return { from, text: "How much money is this?", voice: ["say-howmuch"], art: art(D.purse(list)), ...opts(showMoney(v), shuffle([v + 10, v - 5, v + 50, v + 100].filter((x) => x > 0 && x !== v)).map(showMoney)), tip: "Start with the biggest, then count on", done: showMoney(v), doneVoice: money(v), show: async (e) => {
    let t = 0;
    await nodes(e.querySelectorAll(".purse > svg"), async (c, i) => {
      t += list[i]!;
      bump(c);
      e.querySelector(".tip")!.textContent = showMoney(t);
      await wait(calm ? 40 : 520);
    });
  } };
}
// ------------------------------------------------------------------ time
function clock(n: number): Q {
  const from = "clock";
  const h = rnd(1, 12);
  if (n === 5) {
    const [what, t, am] = pick([["Eat breakfast", "7:15", 1], ["Go to school", "7:30", 1], ["Watch the sunset", "7:00", 0], ["Brush teeth before bed", "8:30", 0], ["Eat dinner", "6:45", 0], ["The sun comes up", "6:55", 1]] as Array<[string, string, number]>);
    return { from, text: "am or pm?", voice: ["say-ampm"], words: true, art: art(mid(what), big(t)), options: ["am<br>morning ☀️", "pm<br>after noon 🌙"], right: am ? 0 : 1, tip: "am: midnight to noon. pm: noon to midnight.", done: `${t} ${am ? "am" : "pm"}` };
  }
  const m = [0, 30, pick([15, 45]), pick([5, 10, 20, 25]), pick([35, 40, 50, 55]), 0, rnd(0, 11) * 5 + rnd(1, 4), rnd(6, 11) * 5 + rnd(1, 4)][n]!;
  const swapped = showTime(Math.floor(m / 5) || 12, (h % 12) * 5);
  return { from, text: "What time is it?", voice: ["say-time"], art: art(D.clock(h, m)), ...opts(showTime(h, m), shuffle([swapped, showTime((h % 12) + 1, m), showTime(h, (m + 5) % 60), ...(m > 5 ? [showTime(h, Math.floor(m / 5))] : [])])), tip: "Short blue hand: hour. Long pink hand: count in fives.", done: showTime(h, m), doneVoice: time(h, m), show: (e) => {
    const s = e.querySelector("svg");
    if (s && !s.querySelector(".five")) s.outerHTML = D.clock(h, m, true);
  } };
}
function howLong(n: number): Q {
  const from = "how-long";
  const h = rnd(1, 10);
  if (n < 3) {
    const a = pick([0, 5, 10, 15]);
    const d = n === 0 ? pick([10, 15, 20]) : pick([25, 30, 35, 40]);
    return { from, text: "How long does it take?", voice: ["say-howlong"], art: two(D.clock(h, a), D.clock(h, a + d)), ...opts(`${d} min`, shuffle([`${d + 5} min`, `${d - 5} min`, `${a + d + (a ? 0 : 10)} min`])), tip: `Count in fives from ${showTime(h, a)}`, done: `${showTime(h, a)} to ${showTime(h, a + d)} is ${d} minutes`, doneVoice: [...num(d), "say-minutes"] };
  }
  if (n < 5) {
    const hr = n === 3 ? 1 : 2;
    const m = rnd(1, 11) * 5;
    const v = hr * 60 + m;
    return { from, text: "How many minutes is this?", voice: ["say-inmin"], art: art(big(`${hr} h ${m} min`), mid("1 hour = 60 minutes")), ...opts(`${v} min`, [`${hr * 100 + m} min`, `${v + 10} min`, `${hr + m} min`]), tip: `${hr} h = ${hr * 60} min. Then add ${m}.`, done: `${hr * 60} + ${m} = ${v} minutes`, doneVoice: [...num(v), "say-minutes"] };
  }
  if (n === 5) {
    const m = rnd(1, 11) * 5;
    return { from, text: "How long is it in hours and minutes?", voice: ["say-howlong"], words: true, art: art(big(`${60 + m} min`)), ...opts(`1 h ${m} min`, [`6 h ${m} min`, `1 h ${(m + 40) % 60 || 5} min`, `2 h ${m} min`]), tip: "Take away 60 minutes: that is 1 hour", done: `${60 + m} − 60 = ${m}, so 1 h ${m} min` };
  }
  const m = pick([30, 40, 45, 50]);
  const d = pick([20, 25, 30, 35]);
  const e = m + d;
  const end = showTime(h + 1, e - 60);
  if (e < 60) return howLong(6);
  return { from, text: `A show starts at ${showTime(h, m)}. It takes ${d} minutes. When does it end?`, voice: ["say-time"], art: art(D.clock(h, m), mid(`+ ${d} min`)), ...opts(end, [showTime(h, e - 60), showTime(h + 1, (e - 55) % 60), showTime(h + 1, m)]), tip: `${60 - m} minutes to ${h + 1} o'clock, then ${d - 60 + m} more`, done: `It ends at ${end}`, doneVoice: time(h + 1, e - 60) };
}
// ------------------------------------------------------------------ measuring
function measure(n: number): Q {
  const from = "measure";
  if (n < 3) {
    const a = n === 0 ? 0 : rnd(1, 4);
    const l = rnd(3, 11 - a);
    return { from, text: "How long is the pencil?", voice: ["say-long"], art: art(D.ruler(a, a + l)), ...opts(`${l} cm`, [`${a + l} cm`, `${l + 1} cm`, `${l - 1} cm`]), tip: a ? `It starts at ${a}, not at 0. Count the jumps.` : "Start at 0 and read the end", done: a ? `${a + l} − ${a} = ${l} cm` : `${l} cm`, doneVoice: num(l) };
  }
  if (n === 3) {
    const v = rnd(1, 4);
    return { from, text: "How heavy is it?", voice: ["say-heavy"], art: art(D.scale(5, 1, v, "kg", "box")), ...opts(`${v} kg`, [`${v + 1} kg`, `${v} g`, `${v - 1 || 5} kg`]), tip: "Read the number at the pink needle", done: `${v} kg`, doneVoice: num(v) };
  }
  if (n === 4 || n === 6) {
    const v = rnd(1, 9) * 100 + (n === 6 ? 50 : 0);
    return { from, text: "How heavy is it?", voice: ["say-heavy"], art: art(D.scale(1000, n === 6 ? 200 : 100, v, "g", "grapes")), ...opts(`${v} g`, shuffle([`${v + 100} g`, `${v - 50} g`, `${v} kg`])), tip: n === 6 ? "The numbers go up in 200s. Halfway is 100." : "Read the number at the pink needle", done: `${v} g` };
  }
  if (n === 5) {
    const v = rnd(2, 6);
    return { from, text: "How much water is in the jug?", voice: ["say-water"], art: art(D.jug(7, v)), ...opts(`${v} ℓ`, [`${v + 1} ℓ`, `${v - 1} ℓ`, `${v} cm`]), tip: "Read the line at the top of the water", done: `${v} litres`, doneVoice: num(v) };
  }
  const [l, r] = pick([["apple", "house"], ["duck", "car"], ["cup", "bus"], ["key", "pig"]] as Array<[PictureId, PictureId]>);
  const right = Math.random() < 0.5;
  const [x, y] = right ? [l, r] : [r, l];
  return { from, text: "Which one is heavier?", voice: ["say-heavier"], words: true, art: art(D.balance(x, y, right ? 11 : -11)), ...opts(r, [l], 2), tip: "The heavier side goes down", done: `The ${r} is heavier than the ${l}` };
}
// ------------------------------------------------------------------ shapes and patterns
const FACTS: Record<string, string> = { cube: "A cube has 6 square faces", cuboid: "A cuboid has 6 faces, like a box", cylinder: "A cylinder has 2 flat circles and can roll", cone: "A cone has 1 flat circle and a point", sphere: "A sphere is round all over, like a ball" };
function shapes(n: number): Q {
  const from = "shapes";
  const flat = Object.keys(D.SHAPES);
  const solids = Object.keys(D.SOLIDS);
  if (n < 2 || n === 3) {
    const s = n === 3 ? pick(["half circle", "quarter circle"]) : pick(flat.slice(0, 4));
    return { from, text: "What shape is this?", voice: ["say-shape"], words: true, art: art(D.shape(s, pick(["#ff8a5c", "#5fc9d6", "#ffd44f"]), 1, s.includes("circle") || n === 0 ? 0 : pick([0, 90]))), ...opts(s, shuffle(n === 3 ? ["circle", "half circle", "quarter circle"] : flat.slice(0, 4))), tip: n === 3 ? "How many of these make a whole circle?" : "Count the straight sides", done: s === "square" ? "Square: 4 equal sides" : s === "rectangle" ? "Rectangle: 4 sides, 2 long and 2 short" : s === "triangle" ? "Triangle: 3 sides" : s === "half circle" ? "2 of these make a circle" : s === "quarter circle" ? "4 of these make a circle" : "Circle: no corners" };
  }
  if (n === 2) {
    const s = pick(["triangle", "square", "rectangle"]);
    const v = D.SHAPES[s]!.sides;
    return { from, text: "How many sides does it have?", voice: ["say-sides"], art: art(D.shape(s, "#8a70e0")), ...near(v, 2, 7), tip: "Put a finger on each side and count", done: `A ${s} has ${v} sides`, doneVoice: num(v) };
  }
  if (n < 7) {
    const s = n === 4 ? pick(["cube", "sphere"]) : pick(solids);
    return { from, text: "What is this solid called?", voice: ["say-solid"], words: true, art: art(D.solid(s)), ...opts(s, shuffle(solids)), tip: FACTS[s]!.replace(new RegExp(`^A ${s}`), "It"), done: FACTS[s]! };
  }
  const [q, a, no] = pick([["Which solid has no flat face?", "sphere", ["cube", "cone"]], ["Which solid has 6 equal square faces?", "cube", ["cuboid", "cylinder"]], ["Which solid has 2 flat circles?", "cylinder", ["cone", "sphere"]], ["Which solid has 1 flat face and a point?", "cone", ["cylinder", "cube"]]] as Array<[string, string, string[]]>);
  return { from, text: q, voice: ["say-solid"], words: true, art: `<div class="q-art two">${shuffle([a, ...no]).map(D.solid).join("")}</div>`, ...opts(a, no), tip: "Think of a ball, a dice, a tin and an ice-cream cone", done: FACTS[a]! };
}
const tile = (s: string, c: string, z = 1, t = 0) => `<div class="tile">${s === "?" ? `<b>?</b>` : D.shape(s, c, z, t)}</div>`;
function patterns(n: number): Q {
  const from = "patterns";
  const row = (a: string[]) => art(`<div class="tiles">${a.join("")}</div>`);
  if (n < 5) {
    const [c1, c2, c3] = shuffle(["#ff8a5c", "#5fc9d6", "#ffd44f", "#8a70e0"]) as [string, string, string];
    const unit = n === 0 ? [tile("circle", c1), tile("circle", c2)] : n === 1 ? [tile("square", c1), tile("triangle", c1), tile("circle", c1)] : n === 2 ? [tile("circle", c1), tile("circle", c1, 0.55)] : n === 3 ? [tile("triangle", c1), tile("triangle", c1, 1, 90), tile("triangle", c1, 1, 180), tile("triangle", c1, 1, 270)] : [tile("square", c1), tile("square", c2, 0.6), tile("triangle", c3)];
    const len = n === 3 ? 6 : 5 + (n % 3);
    const all = Array.from({ length: len + 1 }, (_, i) => unit[i % unit.length]!);
    const extra = [tile("square", c2), tile("triangle", c2, 0.6), tile("circle", c3)];
    return { from, text: "What comes next?", voice: ["say-next"], art: row([...all.slice(0, len), tile("?", "")]), ...opts(all[len]!, [...shuffle(unit.filter((u) => u !== all[len])), ...extra]), tip: ["The colours take turns", "Say the shapes aloud: they repeat", "Big, small, big, small …", "It turns a little each time", "Look at shape, colour and size"][n]!, done: "The pattern repeats!" };
  }
  const step = n === 5 ? pick([2, 5]) : n === 6 ? 10 : -100;
  const start = n === 5 ? rnd(2, 20) : n === 6 ? rnd(12, 38) * 10 + rnd(0, 9) : rnd(6, 9) * 100 + rnd(1, 99);
  const a = [0, 1, 2, 3, 4].map((i) => start + i * step);
  const v = a[4]!;
  return { from, text: "Which number comes next?", voice: ["say-next"], art: art(mid(`${a.slice(0, 4).join(", ")}, ?`)), ...opts(v, [v + 1, v - step * 2 > 0 ? v - step * 2 : v + 20, v + step, v + 10]), tip: `How much changes each time?`, done: `${step > 0 ? "+" : "−"} ${Math.abs(step)} each time: ${v}`, doneVoice: num(v) };
}
// ------------------------------------------------------------------ picture graphs
function graphs(n: number): Q {
  const each = [1, 2, 2, 5, 5, 10][n]!;
  const names = shuffle([["Red", "apple"], ["Blue", "fish"], ["Green", "leaf"], ["Pink", "flower"], ["Gold", "star"]] as Array<[string, PictureId]>).slice(0, 4);
  const counts = shuffle([2, 3, 4, 5, 6, 7]).slice(0, 4);
  const rows = names.map(([name, p], i) => [name, p, counts[i]!] as [string, PictureId, number]);
  const order = [...rows].sort((p, q) => q[2] - p[2]);
  const [A, B] = [order[0]!, order[2]!];
  const kind = n % 3;
  const v = kind === 0 ? A[2] * each : kind === 1 ? (A[2] - B[2]) * each : (A[2] + B[2]) * each;
  const bare = kind === 0 ? A[2] : kind === 1 ? A[2] - B[2] : A[2] + B[2];
  return { from: "graph", text: kind === 0 ? `How many children like ${A[0].toLowerCase()}?` : kind === 1 ? `How many more like ${A[0].toLowerCase()} than ${B[0].toLowerCase()}?` : `How many like ${A[0].toLowerCase()} or ${B[0].toLowerCase()} altogether?`, voice: [["say-graphmany", "say-graphmore", "say-graphall"][kind]!], art: art(D.graph(rows, each, "star")), ...opts(v, [bare, v + each, v - each, A[2] * each]), tip: each === 1 ? "Count the stars" : `Each star is ${each} children. Count in ${each}s.`, done: kind === 0 ? `${A[2]} × ${each} = ${v}` : `${A[2] * each} ${kind === 1 ? "−" : "+"} ${B[2] * each} = ${v}`, doneVoice: num(v) };
}
// ------------------------------------------------------------------ written sums as a quick question (P2 challenge)
function written(add: boolean): Q {
  const [a, b] = pickSum(add, 3, [true, true]);
  const v = add ? a + b : a - b;
  return { from: add ? "add-3-digit" : "subtract-3-digit", text: `${a} ${add ? "+" : "−"} ${b} = ?`, voice: [...num(a), add ? "say-plus" : "say-minus", ...num(b)], art: art(`<div class="big stack"><span>${a}</span><span>${add ? "+" : "−"} ${b}</span></div>`), ...opts(v, add ? [v - 10, v - 100, v - 110] : [v + 10, v + 100, v + 110]), tip: add ? "Did you carry?" : "Did you borrow?", done: `${a} ${add ? "+" : "−"} ${b} = ${v}`, doneVoice: num(v) };
}

export const MAKERS: Record<string, { rounds: number; make: (n: number) => Q }> = {
  hundreds: { rounds: 8, make: hundreds },
  compare: { rounds: 8, make: compare },
  "odd-even": { rounds: 8, make: oddEven },
  bonds: { rounds: 8, make: bonds },
  stories: { rounds: 8, make: story },
  groups: { rounds: 8, make: groups },
  fractions: { rounds: 8, make: fractions },
  coins: { rounds: 8, make: coins },
  clock: { rounds: 8, make: clock },
  "how-long": { rounds: 7, make: howLong },
  measure: { rounds: 8, make: measure },
  shapes: { rounds: 8, make: shapes },
  patterns: { rounds: 8, make: patterns },
  graph: { rounds: 6, make: graphs },
};
/** the mixed test: one of each, in the order a paper would have them */
export const CHALLENGE: Array<() => Q> = [
  () => hundreds(7), () => compare(6), () => oddEven(6), () => patterns(6), () => bonds(6),
  () => written(true), () => written(false), () => groups(7), () => divide(1),
  () => fractions(rnd(4, 5)), () => fractions(6), () => coins(6), () => clock(7), () => howLong(4),
  () => measure(2), () => measure(6), () => shapes(7), () => graphs(4), () => story(4), () => story(6),
];
