/** What all workbooks share: the top and the foot of a page, answers, and lines to write on. */
import { H, Paper, W } from "./paper.ts";
import { dice, type Dice } from "./random.ts";

export const INK = "#1b1330";
export const GREY = "#a9b0bd";
/** the one line at the top of every page; no other credit is printed or asked for */
export const BRAND = "Thamizh Thaenee  ·  Free to use";
export const PALE = "#dfe3ea";
export const EDGE = 42;
export const TOP = 104;
export const FOOT = 748;
export interface Choice { pages: number; answers: boolean; seed: number; table?: number; name?: string }
export interface Kind { id: string; name: string; group?: string; how: string; /** pages a child gets when the parent picks nothing */ pages?: number; fixed?: boolean; table?: boolean; asks?: boolean; make(b: Book, c: Choice, r: Dice): void }

export class Book extends Paper {
  answers: string[][] = [];
  constructor(title: string, readonly seed: number, readonly how: string, readonly site: string) { super(title); }
  /** a new page with its head and foot; `cells` honey cells to colour for right answers */
  sheet(cells = 0): void {
    this.page();
    this.text(BRAND, W / 2, 28, 10, { face: "b", at: "mid" });
    this.text(this.title, EDGE, 54, 19, { face: "b" });
    this.text("Name", 330, 54, 11);
    this.line(362, 55, W - EDGE, 55, INK, 0.8);
    this.wrap(this.how, EDGE, 78, 12, W - 2 * EDGE);
    this.line(EDGE, 88, W - EDGE, 88, INK, 1.6);
    if (cells) {
      this.text("Colour one honey cell for each right answer.", EDGE, 771, 10);
      const rows = cells > 12 ? 2 : 1;
      const per = Math.ceil(cells / rows);
      const r = rows > 1 ? 8 : 10;
      for (let i = 0; i < cells; i++) this.hex(300 + (i % per) * r * 2.15, (rows > 1 ? 759 : 768) + Math.floor(i / per) * 18, r);
    }
    this.text(`Sheet ${this.seed}  ·  Page ${this.pages.length}`, W - EDGE, H - 30, 9, { at: "right" });
  }
  hex(x: number, y: number, r: number): void {
    const p = Array.from({ length: 6 }, (_, i) => `${(x + r * Math.sin((i * Math.PI) / 3)).toFixed(2)} ${(y - r * Math.cos((i * Math.PI) / 3)).toFixed(2)}`);
    this.path(`M${p.join("L")}Z`, { line: "#c98c12", width: 1.2 });
  }
  /** the last page: all answers, for the grown-up */
  key(): void {
    if (!this.answers.length) return;
    const long = this.answers.some((l) => l.some((a) => a.length > 16));
    let y = Infinity;
    const room = () => {
      if (y < 760) return;
      this.page();
      this.text(BRAND, W / 2, 28, 10, { face: "b", at: "mid" });
      this.text(`Answers: ${this.title}`, EDGE, 54, 19, { face: "b" });
      this.text(`Sheet ${this.seed}`, W - EDGE, 54, 11, { at: "right" });
      this.line(EDGE, 66, W - EDGE, 66, INK, 1.6);
      y = 90;
    };
    this.answers.forEach((list, p) => {
      room();
      if (this.answers.length > 1) { this.text(`Page ${p + 1}`, EDGE, y, 11, { face: "b" }); y += 17; }
      const cols = long ? 1 : 4;
      list.forEach((a, i) => {
        if (i % cols === 0) room();
        const x = EDGE + (i % cols) * ((W - 2 * EDGE) / cols);
        this.text(`${i + 1}`, x + 14, y, 9, { at: "right", fill: "#5b6270" });
        const end = long ? this.wrap(a, x + 22, y, 11, W - 2 * EDGE - 24, { face: "b" }) : (this.text(a, x + 22, y, 11, { face: "b" }), y + 17);
        if (i % cols === cols - 1 || i === list.length - 1) y = end;
      });
      y += 8;
    });
  }
}

export function build(k: Kind, c: Choice, site: string): Book {
  const b = new Book(k.name, c.seed, k.how, site);
  k.make(b, { ...c, pages: Math.min(10, Math.max(1, Math.round(c.pages) || 1)) }, dice(c.seed));
  if (c.answers) b.key();
  return b;
}

/** Fills pages with questions in a grid. Every question of a workbook is different, as long as there are enough. */
export interface Q { id: string; a: string; draw(x: number, y: number, w: number, h: number): void }
export function grid(b: Book, c: Choice, cols: number, rows: number, make: (i: number, n: number) => Q): void {
  const used = new Set<string>();
  const n = cols * rows;
  for (let p = 0; p < c.pages; p++) {
    b.sheet(n);
    const list: string[] = [];
    const w = (W - 2 * EDGE) / cols;
    const h = (FOOT - TOP) / rows;
    for (let i = 0; i < n; i++) {
      let q = make(i, n);
      for (let t = 0; t < 60 && used.has(q.id); t++) q = make(i, n);
      used.add(q.id);
      const x = EDGE + (i % cols) * w;
      const y = TOP + Math.floor(i / cols) * h;
      b.text(`${i + 1}`, x + 3, y + 13, 10, { fill: "#5b6270" });
      q.draw(x + 18, y, w - 24, h);
      list.push(q.a);
    }
    b.answers.push(list);
  }
}

/** One question to a row, with text and a line to write on. */
export function lines(b: Book, c: Choice, per: number, items: Array<{ q: string; a: string; write?: number }>): void {
  for (let p = 0; p < c.pages; p++) {
    const part = items.slice(p * per, p * per + per);
    if (!part.length) return;
    b.sheet(part.length);
    const h = (FOOT - TOP) / per;
    part.forEach((it, i) => {
      const y = TOP + i * h + 22;
      b.text(`${i + 1}`, EDGE + 12, y, 12, { at: "right", fill: "#5b6270" });
      const end = b.wrap(it.q, EDGE + 22, y, 14, W - 2 * EDGE - 24);
      for (let k = 0; k < (it.write ?? 0); k++) b.line(EDGE + 22, Math.max(end + 12, TOP + (i + 1) * h - 12) - (it.write! - 1 - k) * 28, W - EDGE, Math.max(end + 12, TOP + (i + 1) * h - 12) - (it.write! - 1 - k) * 28, GREY, 1);
    });
    b.answers.push(part.map((x) => x.a));
  }
}
