import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { build, type Kind } from "../book.ts";
import { borrows, carries, MATHS } from "../maths.ts";
import { clean, H, Paper, W } from "../paper.ts";
import { type Stroke, TAMIL, tamilBook } from "../tamil.ts";
import { KINDS as ENGLISH, nameOf } from "../../../sites/english/src/lib/workbook";
import { KINDS as SCIENCE } from "../../../sites/science/src/lib/workbook";
import STROKES from "../../../sites/tamil/src/data/strokes.json";

const ALL: Array<[string, Kind]> = [...MATHS.map((k) => ["Maths", k] as [string, Kind]), ...ENGLISH.map((k) => ["English", k] as [string, Kind]), ...SCIENCE.map((k) => ["Science", k] as [string, Kind])];
const words = (p: Paper) => p.pages.map((ops) => ops.flatMap((o) => (o.t === "text" ? [o.s] : [])));
/** everything stays on the paper */
function inside(p: Paper, name: string) {
  for (const o of p.pages.flat()) {
    const pts = o.t === "text" ? [[o.x, o.y]] : o.d.flatMap((s) => { const n = s.slice(1) as number[]; return n.flatMap((v, i) => (i % 2 ? [] : [[v, n[i + 1]!]])); });
    for (const [x, y] of pts) { if (!(x! >= 12 && x! <= W - 12 && y! >= 12 && y! <= H - 12)) throw new Error(`${name}: ${x}, ${y} is off the page`); }
  }
}

describe("workbooks", () => {
  it("make whole pages, with nothing missing and nothing off the paper", () => {
    for (const [site, k] of ALL) for (const seed of [1000, 4711, 99999]) for (const pages of [1, 3, 10]) {
      const b = build(k, { pages, answers: true, seed }, site);
      expect(b.pages.length, k.name).toBeGreaterThan(0);
      expect(words(b).flat().join(" "), k.name).not.toMatch(/undefined|NaN|\[object/);
      inside(b, k.name);
    }
    for (const k of TAMIL) { const b = tamilBook(k, STROKES as unknown as Record<string, Stroke>, { seed: 1 }); expect(b.pages.length).toBe(Math.ceil(Object.keys(STROKES).filter(k.test).length / 3)); inside(b, k.id); }
  });
  it("are the same for the same sheet number and new for another", () => {
    const f = (seed: number) => JSON.stringify(build(MATHS.find((k) => k.id === "add3")!, { pages: 2, answers: true, seed }, "Maths").pages);
    expect(f(1234)).toBe(f(1234));
    expect(f(1234)).not.toBe(f(1235));
  });
  it("have right answers", () => {
    let n = 0;
    for (const id of ["add10", "sub10", "add20", "sub20", "times", "divide"]) for (let seed = 1; seed < 60; seed++) {
      const b = build(MATHS.find((k) => k.id === id)!, { pages: 2, answers: false, seed, table: id === "times" ? seed % 11 : 0 }, "Maths");
      const sums = words(b).map((w) => w.filter((s) => /[+−×÷]/.test(s)));
      sums.forEach((list, p) => list.forEach((s, i) => {
        const m = /^(\d+) ([+−×÷]) ?(\d*) ?=? ?$/.exec(s.trim())!;
        const ans = Number(b.answers[p]![i]);
        const all = words(b)[p]!;
        const [a, op] = [Number(m[1]), m[2]];
        if (m[3]) expect(op === "+" ? a + +m[3] : op === "−" ? a - +m[3] : op === "×" ? a * +m[3] : a / +m[3], s).toBe(ans);
        else expect(all).toContain(` = ${a + ans}`);
        n++;
      }));
    }
    expect(n).toBeGreaterThan(10000);
    for (const id of ["add2", "sub2", "add3", "sub3"]) for (let seed = 1; seed < 80; seed++) {
      const b = build(MATHS.find((k) => k.id === id)!, { pages: 1, answers: false, seed }, "Maths");
      const digits = b.pages[0]!.flatMap((o) => (o.t === "text" && o.size === 23 ? [o.s] : []));
      const d = Number(id[3]);
      const add = id.startsWith("add");
      b.answers[0]!.forEach((ans, i) => {
        const part = digits.slice(i * (2 * d + 1), (i + 1) * (2 * d + 1));
        const read = (x: string[]) => Number([...x].reverse().join(""));
        const [a, c] = [read(part.slice(0, d)), read(part.slice(d, 2 * d))];
        expect(add ? a + c : a - c).toBe(Number(ans));
        expect((add ? carries(a, c) : borrows(a, c)) > 0, `${a} ${c}`).toBe(i > 2);
      });
    }
  });
  it("never ask the same sum twice in a workbook, when there are enough", () => {
    const b = build(MATHS.find((k) => k.id === "add3")!, { pages: 10, answers: false, seed: 7 }, "Maths");
    const sums = b.pages.flatMap((ops) => { const d = ops.flatMap((o) => (o.t === "text" && o.size === 23 ? [o.s] : [])); return Array.from({ length: 12 }, (_, i) => d.slice(i * 7, i * 7 + 7).join("")); });
    expect(new Set(sums).size).toBe(120);
  });
});

describe("safe files", () => {
  const read = async (p: Paper) => { const b = Buffer.from(await p.pdf()); return { b, s: b.toString("latin1") }; };
  it("are correct PDF files, and hold nothing that runs, links or locks", async () => {
    for (const p of [build(MATHS[3]!, { pages: 1, answers: true, seed: 5 }, "Maths"), build(ENGLISH[0]!, { pages: 1, answers: false, seed: 5 }, "English"), tamilBook(TAMIL[0]!, STROKES as unknown as Record<string, Stroke>, { seed: 1 })]) {
      const { b, s } = await read(p);
      expect(s.startsWith("%PDF-1.7\n")).toBe(true);
      expect(s.trimEnd().endsWith("%%EOF")).toBe(true);
      const from = Number(/startxref\n(\d+)\n%%EOF/.exec(s)![1]);
      const rows = s.slice(from).split("\n").slice(3).filter((l) => /^\d{10} 00000 n/.test(l));
      rows.forEach((l, i) => expect(s.slice(Number(l.slice(0, 10))).startsWith(`${i + 1} 0 obj\n`)).toBe(true));
      const plain = s.replace(/stream\n[\s\S]*?\nendstream/g, "");
      expect(plain).not.toMatch(/JavaScript|\/JS|OpenAction|\/AA|Launch|\/URI|EmbeddedFile|Encrypt|AcroForm/);
      // every packed part unpacks again
      let from2 = 0;
      for (const m of s.matchAll(/\/Length (\d+) \/Filter \/FlateDecode >>\nstream\n/g)) { const at = m.index + m[0].length; expect(inflateSync(b.subarray(at, at + Number(m[1]))).length).toBeGreaterThan(0); from2++; }
      expect(from2).toBeGreaterThan(p.pages.length - 1);
    }
  });
  it("a typed name can never become code or break the file", async () => {
    for (const evil of ['<img src=x onerror=alert(1)>', ") >> /JS (app.alert(1))", "\\", "எழில்", "😀😀", "", "a".repeat(500), "Zoë"]) {
      const k = ENGLISH.find((x) => x.id === "name")!;
      const b = build(k, { pages: 1, answers: false, seed: 1, name: evil }, "English");
      expect(b.svg(0)).not.toMatch(/<img|onerror/);
      expect(nameOf(evil)[0]).toMatch(/^[A-Za-z ]{1,12}$/);
      expect((await read(b)).s).not.toMatch(/app\.alert/);
    }
    const p = new Paper("<b>&\"");
    p.page();
    p.text('<script>alert("x")</script> & எ', 50, 50, 12);
    expect(p.svg(0)).not.toContain("<script");
    expect(clean("எ😀a")).toBe("a");
  });
});
