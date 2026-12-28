/** The Tamil tracing workbook. Its words are ready-made shapes (tamil.json), because Tamil letters must be joined by a shaping engine. */
import { type Choice, EDGE, GREY, INK, PALE } from "./book.ts";
import { H, Paper, W } from "./paper.ts";
import WORDS from "./tamil.json";

export interface Stroke { char: string; thick: number; outline: string; strokes: number[][] }
const line = (p: number[]) => { let d = ""; for (let i = 0; i + 1 < p.length; i += 2) d += `${i ? "L" : "M"}${p[i]} ${p[i + 1]}`; return d; };
const size = (p: number[]) => { let n = 0; for (let i = 2; i + 1 < p.length; i += 2) n += Math.hypot(p[i]! - p[i - 2]!, p[i + 1]! - p[i - 1]!); return n; };
const isDot = (p: number[]) => p.length < 6 || (size(p) < 40 && Math.hypot(p[0]! - p[p.length - 2]!, p[1]! - p[p.length - 1]!) < 3);

export class TamilBook extends Paper {
  constructor(readonly heading: keyof typeof WORDS, readonly seed: number) { super(`${heading} · Tamil letter tracing`, "ta"); }
  say(w: keyof typeof WORDS, x: number, y: number, s: number, right = false): number {
    const [adv, d] = WORDS[w] as [number, string];
    const k = s / 1000;
    // the shapes have y upwards
    this.path(d.replace(/(-?\d+) (-?\d+)/g, (_, a: string, b: string) => `${a} ${-Number(b)}`), { fill: INK }, right ? x - adv * k : x, y, k);
    return adv * k;
  }
  sheet(): void {
    this.page();
    const f = WORDS["தமிழ் தேனீ · இலவசம்"][0] as number;
    this.say("தமிழ் தேனீ · இலவசம்", (W - f * 0.011) / 2, 30, 11);
    this.say(this.heading, EDGE, 58, 21);
    const n = this.say("பெயர்:", 340, 58, 12);
    this.line(346 + n, 59, W - EDGE, 59, INK, 0.8);
    this.line(EDGE, 76, W - EDGE, 76, INK, 1.6);
    this.text(`${this.pages.length}`, W - EDGE, H - 30, 9, { at: "right" });
  }
  letter(s: Stroke, x: number, y: number, w: number, h: number, look: "model" | "trace" | "light"): void {
    const pts = s.strokes.flat();
    const xs = pts.filter((_, i) => i % 2 === 0);
    const ys = pts.filter((_, i) => i % 2 === 1);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = Math.min((w - 14) / Math.max(1, x1 - x0), (h - 14) / Math.max(1, y1 - y0), h / 84);
    const [ox, oy] = [x + w / 2 - ((x0 + x1) / 2) * k, y + h / 2 - ((y0 + y1) / 2) * k];
    if (look === "model") this.path(s.outline, { fill: PALE }, ox, oy, k);
    else for (const p of s.strokes) isDot(p) ? this.circle(ox + mid(p, 0) * k, oy + mid(p, 1) * k, 3.4 * k + 1, { line: look === "trace" ? "#6d7686" : GREY, width: 1.2 }) : this.path(line(p), { line: look === "trace" ? "#6d7686" : GREY, width: 2, dash: [0.1, 4.6] }, ox, oy, k);
    if (look === "light") return;
    s.strokes.forEach((p, i) => {
      if (isDot(p) && look === "trace") return;
      const [px, py] = isDot(p) ? [ox + mid(p, 0) * k, oy + mid(p, 1) * k] : [ox + p[0]! * k, oy + p[1]! * k];
      this.circle(px, py, look === "model" ? 5 : 2.5, { fill: "#1f8a52" });
      if (look === "model") this.text(String(i + 1), px, py + 2.8, 8, { face: "b", fill: "#ffffff", at: "mid" });
    });
  }
}
const mid = (p: number[], axis: number) => { const v = p.filter((_, i) => i % 2 === axis); return (Math.min(...v) + Math.max(...v)) / 2; };

export type TamilKind = { id: string; name: keyof typeof WORDS; test: (id: string) => boolean };
export const TAMIL: TamilKind[] = [
  { id: "uyir", name: "உயிர் எழுத்துக்கள்", test: (id) => id.startsWith("uyir") },
  { id: "mei", name: "மெய் எழுத்துக்கள்", test: (id) => id.startsWith("mei") },
  { id: "all", name: "எல்லா எழுத்துக்களும்", test: () => true },
];
/** three letters to a page: look, trace, write alone */
export function tamilBook(k: TamilKind, all: Record<string, Stroke>, c: Pick<Choice, "seed">): TamilBook {
  const b = new TamilBook(k.name, c.seed);
  Object.entries(all).filter(([id]) => k.test(id)).forEach(([, s], i) => {
    if (i % 3 === 0) b.sheet();
    const y = 92 + (i % 3) * 224;
    b.box(EDGE, y, 170, 200, { line: PALE, width: 1.4 }, 16);
    b.letter(s, EDGE, y + 10, 170, 180, "model");
    for (let j = 0; j < 6; j++) {
      const [x, yy] = [EDGE + 182 + (j % 3) * 111, y + Math.floor(j / 3) * 102];
      b.box(x, yy, 106, 98, { line: PALE, width: 1.2 }, 12);
      if (j < 4) b.letter(s, x, yy, 106, 98, j < 3 ? "trace" : "light");
    }
  });
  return b;
}
