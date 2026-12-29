/** The maths workbooks. New numbers every time; the answer is worked out from the same numbers. */
import { type Book, type Choice, EDGE, FOOT, GREY, grid, INK, type Kind, PALE, type Q, TOP } from "./book.ts";
import { W, widthOf } from "./paper.ts";
import type { Dice } from "./random.ts";
import { guide, letter, shape } from "./trace.ts";

const gap = (b: Book, x: number, y: number, w = 44) => b.box(x, y - 21, w, 29, { line: GREY, width: 1.3 }, 6);
/** a sum in one line; ? is the box to fill in */
export function row(b: Book, s: string, x: number, y: number, size = 19): void {
  for (const part of s.split(/(\?)/)) {
    if (part === "?") { gap(b, x + 3, y); x += 50; } else x += b.text(part, x, y, size, { face: "b" });
  }
}
const inLine = (b: Book, id: string, s: string, a: string | number): Q => ({ id, a: String(a), draw: (x, y, _w, h) => row(b, s, x, y + h / 2 + 7) });

/** how many times something is carried or borrowed */
export const carries = (a: number, c: number): number => { let n = 0; let k = 0; for (; a || c; a = Math.floor(a / 10), c = Math.floor(c / 10)) { k = (a % 10) + (c % 10) + k > 9 ? 1 : 0; n += k; } return n; };
export const borrows = (a: number, c: number): number => { let n = 0; let k = 0; for (; c || k; a = Math.floor(a / 10), c = Math.floor(c / 10)) { k = (a % 10) - (c % 10) - k < 0 ? 1 : 0; n += k; } return n; };
/** the first quarter of a page needs no carrying or borrowing, the rest does */
export function column(r: Dice, digits: number, add: boolean, hard: boolean): [number, number] {
  const [lo, hi] = [10 ** (digits - 1), 10 ** digits - 1];
  for (let t = 0; t < 4000; t++) {
    const a = r.int(lo, hi);
    const c = r.int(lo, hi);
    if (add ? a + c <= hi && carries(a, c) > 0 === hard : a > c && borrows(a, c) > 0 === hard) return [a, c];
  }
  return add ? [lo + 5, lo + (hard ? 6 : 2)] : [hi - 1, lo + (hard ? 9 : 1)];
}
function tall(b: Book, a: number, c: number, add: boolean): Q {
  const n = String(Math.max(a, c, add ? a + c : a)).length;
  return { id: `${a}${add ? "+" : "-"}${c}`, a: String(add ? a + c : a - c), draw(x, y, w, h) {
    const step = 27;
    const right = x + w / 2 + (n * step) / 2 + 8;
    const top = y + h / 2 - 34;
    const put = (v: number, yy: number) => [...String(v)].reverse().forEach((d, i) => b.text(d, right - i * step - step / 2, yy, 23, { face: "b", at: "mid" }));
    for (let i = 1; i < n; i++) b.box(right - i * step - step / 2 - 7, top - 31, 14, 14, { line: GREY, width: 0.8, dash: [2, 2] }, 3);
    put(a, top + 6);
    put(c, top + 34);
    b.text(add ? "+" : "−", right - n * step - 14, top + 34, 23, { face: "b", at: "mid" });
    b.line(right - n * step - 24, top + 43, right + 4, top + 43, INK, 1.8);
    for (let i = 0; i < n; i++) b.box(right - i * step - step + 2, top + 49, step - 4, 29, { line: GREY, width: 1.1 }, 5);
    b.line(right - n * step - 24, top + 84, right + 4, top + 84, INK, 1.8);
  } };
}
function bond(b: Book, whole: number, part: number): Q {
  return { id: `${whole}:${part}`, a: String(whole - part), draw(x, y, w, h) {
    const [cx, cy] = [x + w / 2, y + h / 2];
    b.line(cx, cy - 28, cx - 38, cy + 30, INK, 1.8);
    b.line(cx, cy - 28, cx + 38, cy + 30, INK, 1.8);
    for (const [px, py, v] of [[cx, cy - 32, whole], [cx - 38, cy + 32, part], [cx + 38, cy + 32, ""]] as const) {
      b.circle(px, py, 23, { fill: "#ffffff", line: v === "" ? GREY : INK, width: 1.8, dash: v === "" ? [4, 5] : undefined });
      b.text(String(v), px, py + 7, 19, { face: "b", at: "mid" });
    }
  } };
}
const STAR = "M0 -10L2.9 -3.500L10 -3L4.600 1.600L6.300 8.700L0 4.900L-6.300 8.700L-4.600 1.600L-10 -3L-2.900 -3.500Z";
const APPLE = "M0 -5C-9 -11 -12 6 -4 10C-2 11 -1 9 0 9C1 9 2 11 4 10C12 6 9 -11 0 -5ZM0 -5C0 -9 2 -11 3 -12";
const LEAF = "M-9 7C-9 -5 0 -10 10 -9C11 1 5 9 -5 8ZM-9 9L4 -3";
function count(b: Book, r: Dice, n: number): Q {
  const pic = r.pick([STAR, APPLE, LEAF]);
  return { id: `n${n}`, a: String(n), draw(x, y, w, h) {
    for (let i = 0; i < n; i++) b.path(pic, { line: INK, width: 1.2, fill: "#ffffff" }, x + 18 + (i % 5) * 27, y + h / 2 - 32 + Math.floor(i / 5) * 27);
    gap(b, x + w - 58, y + h / 2 + 8, 50);
  } };
}
function clock(b: Book, h: number, m: number): Q {
  return { id: `${h}:${m}`, a: `${h}:${String(m).padStart(2, "0")}`, draw(x, y, w, ht) {
    const [cx, cy, R] = [x + w / 2, y + ht / 2 - 16, 48];
    b.circle(cx, cy, R, { line: INK, width: 2.2 });
    for (let i = 0; i < 60; i++) { const a = (i * Math.PI) / 30; const k = i % 5 ? 3 : 0; if (k) b.line(cx + (R - k) * Math.sin(a), cy - (R - k) * Math.cos(a), cx + R * Math.sin(a), cy - R * Math.cos(a), INK, 0.6); }
    for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6; b.text(String(i), cx + (R - 9) * Math.sin(a), cy - (R - 9) * Math.cos(a) + 3.500, 9.500, { face: "b", at: "mid" }); }
    const hand = (a: number, l: number, t: number) => b.line(cx, cy, cx + l * Math.sin(a), cy - l * Math.cos(a), INK, t);
    hand(((h + m / 60) * Math.PI) / 6, 21, 3.600);
    hand((m * Math.PI) / 30, 32, 2);
    b.circle(cx, cy, 2.600, { fill: INK });
    gap(b, cx - 36, y + ht - 14, 30);
    b.text(":", cx, y + ht - 15, 19, { face: "b", at: "mid" });
    gap(b, cx + 6, y + ht - 14, 30);
  } };
}
function fraction(b: Book, a: number | "?", n: number | "?", x: number, y: number): number {
  for (const [v, yy] of [[a, y - 13], [n, y + 15]] as const) if (v === "?") b.box(x, yy - 17, 26, 23, { line: GREY, width: 1.200 }, 5); else b.text(String(v), x + 13, yy, 17, { face: "b", at: "mid" });
  b.line(x, y - 4, x + 26, y - 4, INK, 1.700);
  return 34;
}
function pie(b: Book, a: number, n: number): Q {
  return { id: `p${a}/${n}`, a: `${a}/${n}`, draw(x, y, w, h) {
    const [cx, cy, R] = [x + 50, y + h / 2, 40];
    const at = (i: number) => [cx + R * Math.sin((i * 2 * Math.PI) / n), cy - R * Math.cos((i * 2 * Math.PI) / n)] as const;
    // the arc as short straight lines: simple, and the same in every reader
    const arc = (i: number) => Array.from({ length: 13 }, (_, j) => at(i + j / 12)).map((p) => p.map((v) => v.toFixed(2)).join(" ")).join("L");
    for (let i = 0; i < n; i++) b.path(`M${cx} ${cy}L${arc(i)}Z`, { fill: i < a ? "#f7c948" : "#ffffff", line: INK, width: 1.4 });
    fraction(b, "?", "?", x + 108, cy);
  } };
}
const coin = (c: number) => `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, "0")}`;

export const MATHS: Kind[] = [
  { id: "numbers", name: "Trace the numbers", group: "Level 1", fixed: true, how: "Start at the green dot. Trace the number, then write it alone.", make(b) {
    [..."0123456789"].forEach((ch, i) => {
      if (i % 5 === 0) b.sheet();
      const y = 196 + (i % 5) * 126;
      letter(b, shape(ch)!, EDGE, y, 0.86, "model");
      guide(b, y, 0.6, EDGE + 104);
      for (let j = 0; j < 5; j++) letter(b, shape(ch)!, EDGE + 106 + j * 62, y, 0.6, j < 3 ? "trace" : "light");
    });
  } },
  { id: "count", name: "Count and write", group: "Level 1", how: "How many are there? Write the number, then colour the pictures.", make: (b, c, r) => grid(b, c, 2, 5, () => count(b, r, r.int(1, 15))) },
  { id: "add10", name: "Add up to 10", group: "Level 1", how: "Write the answer in the box.", make: (b, c, r) => grid(b, c, 2, 10, () => { const a = r.int(0, 9); const d = r.int(a ? 0 : 1, 10 - a); return inLine(b, `${a}+${d}`, `${a} + ${d} = ?`, a + d); }) },
  { id: "sub10", name: "Take away up to 10", group: "Level 1", how: "Write the answer in the box.", make: (b, c, r) => grid(b, c, 2, 10, () => { const a = r.int(1, 10); const d = r.int(0, a); return inLine(b, `${a}-${d}`, `${a} − ${d} = ?`, a - d); }) },
  { id: "bonds", name: "Number bonds", group: "Level 2", how: "The two parts make the number on top. Write the missing part.", make: (b, c, r) => grid(b, c, 3, 4, (i) => { const n = i < 4 ? 10 : i < 8 ? r.int(11, 20) : 100; const p = n === 100 ? r.int(1, 9) * 10 : r.int(1, n - 1); return bond(b, n, p); }) },
  { id: "add20", name: "Add up to 20", group: "Level 2", how: "Make ten first, then add the rest.", make: (b, c, r) => grid(b, c, 2, 10, () => { const a = r.int(4, 9); const d = r.int(Math.max(2, 11 - a), Math.min(9, 20 - a)); return r.int(0, 3) ? inLine(b, `${a}+${d}`, `${a} + ${d} = ?`, a + d) : inLine(b, `${a}+?${d}`, `${a} + ? = ${a + d}`, d); }) },
  { id: "sub20", name: "Take away up to 20", group: "Level 2", how: "Go back to ten first, then take away the rest.", make: (b, c, r) => grid(b, c, 2, 10, () => { const d = r.int(2, 9); const a = r.int(11, 20); return inLine(b, `${a}-${d}`, `${a} − ${d} = ?`, a - d); }) },
  { id: "compare", name: "Bigger or smaller", group: "Level 2", how: "Write > (bigger), < (smaller) or = (the same) in the box.", make: (b, c, r) => grid(b, c, 2, 9, (i) => { const hi = i < 6 ? 20 : i < 12 ? 100 : 1000; const a = r.int(hi === 1000 ? 100 : 1, hi - 1); const d = r.int(0, 7) ? (r.int(0, 1) && a > 20 ? Number([...String(a)].reverse().join("")) || 1 : r.int(1, hi - 1)) : a; return inLine(b, `${a}?${d}`, `${a} ? ${d}`, `${a} ${a > d ? ">" : a < d ? "<" : "="} ${d}`); }) },
  { id: "patterns", name: "Number patterns", group: "Level 2", how: "Find the rule. Write the missing numbers.", make: (b, c, r) => grid(b, c, 1, 9, (i) => {
    const s = i < 3 ? r.pick([1, 2]) : i < 6 ? r.pick([2, 5, 10]) : r.pick([3, 4, 10, 100]);
    const down = r.int(0, 2) === 0;
    const from = s === 100 ? r.int(1, 4) * 100 : s === 10 ? r.int(1, 40) : r.int(1, 60);
    const list = Array.from({ length: 6 }, (_, k) => from + (down ? 5 - k : k) * s);
    const [m1, m2] = [r.int(2, 3), r.int(4, 5)];
    return { id: list.join(), a: `${list[m1]}, ${list[m2]}`, draw(x, y, _w, h) { list.forEach((v, k) => { b.box(x + k * 80, y + h / 2 - 20, 66, 40, { line: k === m1 || k === m2 ? GREY : INK, width: 1.4, dash: k === m1 || k === m2 ? [4, 4] : undefined }, 9); if (k !== m1 && k !== m2) b.text(String(v), x + k * 80 + 33, y + h / 2 + 7, 19, { face: "b", at: "mid" }); }); } };
  }) },
  { id: "add2", name: "Add 2 digits", group: "Level 2", how: "Add the ones first. Write the carried 1 in the small box on top.", make: (b, c, r) => grid(b, c, 3, 4, (i) => { const [a, d] = column(r, 2, true, i > 2); return tall(b, a, d, true); }) },
  { id: "sub2", name: "Take away 2 digits", group: "Level 2", how: "Start with the ones. Not enough? Borrow one ten.", make: (b, c, r) => grid(b, c, 3, 4, (i) => { const [a, d] = column(r, 2, false, i > 2); return tall(b, a, d, false); }) },
  { id: "add3", name: "Add 3 digits", group: "Level 3", how: "Ones, tens, hundreds. Write each carried 1 in the small box on top.", make: (b, c, r) => grid(b, c, 3, 4, (i) => { const [a, d] = column(r, 3, true, i > 2); return tall(b, a, d, true); }) },
  { id: "sub3", name: "Take away 3 digits", group: "Level 3", how: "Ones, tens, hundreds. Not enough? Borrow from the next place.", make: (b, c, r) => grid(b, c, 3, 4, (i) => { const [a, d] = column(r, 3, false, i > 2); return tall(b, a, d, false); }) },
  { id: "times", name: "Multiplication", group: "Level 3", table: true, how: "Write the answer in the box.", make: (b, c, r) => grid(b, c, 2, 10, () => { const t = c.table || r.pick([2, 3, 4, 5, 10]); const a = r.int(1, 10); return r.int(0, 3) ? inLine(b, `${a}x${t}`, `${a} × ${t} = ?`, a * t) : inLine(b, `${t}x${a}`, `${t} × ${a} = ?`, a * t); }) },
  { id: "divide", name: "Division", group: "Level 3", table: true, how: "Think of the times table. Write the answer in the box.", make: (b, c, r) => grid(b, c, 2, 10, () => { const t = c.table || r.pick([2, 3, 4, 5, 10]); const a = r.int(1, 10); return inLine(b, `${a * t}/${t}`, `${a * t} ÷ ${t} = ?`, a); }) },
  { id: "fractions", name: "Fractions", group: "Level 3", how: "Which part is coloured? Then add and take away: the number below stays the same.", make: (b, c, r) => grid(b, c, 3, 4, (i) => {
    const n = r.int(i < 3 ? 2 : 4, i < 3 ? 6 : 12);
    const a = r.int(1, n - 1);
    if (i < 6) return pie(b, a, n);
    const add = i < 9;
    const t = r.int(2, n - (add ? 0 : 1));
    const p = r.int(1, t - 1);
    const [l, m, z] = add ? [p, t - p, t] : [t, p, t - p];
    return { id: `${l}${add}${m}/${n}`, a: `${z}/${n}`, draw(x, y, _w, h) { const cy = y + h / 2; x += 4; x += fraction(b, l, n, x, cy); b.text(add ? "+" : "−", x + 4, cy + 3, 18, { face: "b", at: "mid" }); x += 16; x += fraction(b, m, n, x, cy); b.text("=", x + 4, cy + 3, 18, { face: "b", at: "mid" }); fraction(b, "?", "?", x + 16, cy); } };
  }) },
  { id: "money", name: "Money", group: "Level 3", how: "Remember: 100 cents make one dollar.", make: (b, c, r) => grid(b, c, 1, 9, (i) => {
    const v = r.int(1, 9) * 100 + r.int(1, 19) * 5;
    if (i < 3) return inLine(b, `c${v}`, `${coin(v)} = ? cents`, `${v} cents`);
    if (i < 6) { const w = r.int(1, 4) * 100 + r.int(1, 9) * 10; const u = r.int(1, 4) * 100 + r.int(1, 9) * 10; return inLine(b, `${w}+${u}`, `${coin(w)} + ${coin(u)} = $ ?`, coin(w + u)); }
    const p = r.int(11, 49) * 10;
    const thing = r.pick(["ball", "book", "kite", "cap", "pencil box", "puzzle"]);
    return { id: `t${p}`, a: coin(500 - p), draw(x, y, _w, h) { const e = b.wrap(`A ${thing} costs ${coin(p)}. You pay with $5. How much change do you get?`, x, y + h / 2 - 6, 14, W - 2 * EDGE - 130); gap(b, W - EDGE - 84, e - 16, 78); } };
  }) },
  { id: "time", name: "Time", group: "Level 3", how: "The short hand shows the hour, the long hand shows the minutes. Write the time.", make: (b, c, r) => grid(b, c, 3, 4, (i) => clock(b, r.int(1, 12), i < 3 ? r.pick([0, 30]) : i < 8 ? r.int(0, 11) * 5 : r.int(1, 59))) },
  { id: "mixed", name: "Mixed sums", group: "Level 3", how: "Look at the sign first: add, take away, multiply or divide.", make: (b, c, r) => grid(b, c, 3, 4, (i) => {
    const k = i % 6;
    if (k < 2) { const [a, d] = column(r, 3, k === 0, true); return tall(b, a, d, k === 0); }
    if (k === 2) return bond(b, 100, r.int(1, 19) * 5);
    if (k === 5) return clock(b, r.int(1, 12), r.int(0, 11) * 5);
    const [a, t] = [r.int(2, 10), r.pick([2, 3, 4, 5, 10])];
    const q = k === 3 ? `${a} × ${t} = ?` : `${a * t} ÷ ${t} = ?`;
    return { id: q, a: String(k === 3 ? a * t : a), draw: (x, y, w, h) => row(b, q, x + (w - widthOf(q.slice(0, -1), 18, "b") - 50) / 2, y + h / 2 + 6, 18) };
  }) },
];
export { FOOT, PALE, TOP, type Choice };
