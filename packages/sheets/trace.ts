/** Letters, numbers and words to trace: dashed strokes in the order they are written, with a dot where to start. */
import { ABC, DOTS } from "@thaenee/play/abc.ts";
import { type Book, EDGE, GREY, INK, PALE } from "./book.ts";
import { path, W } from "./paper.ts";

/** Capital letters and numbers, in the same box as abc.ts: 100 wide, top at 10, on the line at 100. */
export const CAPITALS: Record<string, string[]> = {
  A: ["M50 10L20 100", "M50 10L80 100", "M31 68H69"], B: ["M28 10V100", "M28 10H48C64 10 70 20 70 31S64 52 48 52H28", "M28 52H48C66 52 75 62 75 76S66 100 48 100H28"],
  C: ["M78 28C72 16 62 10 50 10C30 10 18 28 18 55S30 100 50 100C62 100 72 94 78 82"], D: ["M26 10V100", "M26 10H44C66 10 80 28 80 55S66 100 44 100H26"],
  E: ["M28 10V100", "M28 10H72", "M28 54H66", "M28 100H72"], F: ["M30 10V100", "M30 10H74", "M30 54H66"],
  G: ["M78 28C72 16 62 10 50 10C30 10 18 28 18 55S30 100 50 100C68 100 80 88 80 62H54"], H: ["M24 10V100", "M76 10V100", "M24 54H76"],
  I: ["M50 10V100", "M34 10H66", "M34 100H66"], J: ["M62 10V76C62 92 53 100 42 100C31 100 24 92 24 80"], K: ["M28 10V100", "M74 10L28 60", "M44 44L76 100"],
  L: ["M30 10V100H74"], M: ["M18 10V100", "M18 10L50 70L82 10V100"], N: ["M24 10V100", "M24 10L76 100V10"],
  O: ["M50 10C30 10 18 28 18 55S30 100 50 100S82 82 82 55S70 10 50 10"], P: ["M28 10V100", "M28 10H50C67 10 75 20 75 34S67 58 50 58H28"],
  Q: ["M50 10C30 10 18 28 18 55S30 100 50 100S82 82 82 55S70 10 50 10", "M58 78L82 104"], R: ["M28 10V100", "M28 10H50C67 10 75 20 75 34S67 58 50 58H28", "M50 58L76 100"],
  S: ["M74 24C68 14 60 10 50 10C35 10 26 18 26 30C26 56 76 50 76 76C76 91 65 100 50 100C37 100 28 94 23 84"], T: ["M50 10V100", "M20 10H80"],
  U: ["M24 10V68C24 88 34 100 50 100S76 88 76 68V10"], V: ["M20 10L50 100L80 10"], W: ["M10 10L30 100L50 30L70 100L90 10"], X: ["M24 10L76 100", "M76 10L24 100"],
  Y: ["M22 10L50 54", "M78 10L50 54V100"], Z: ["M24 10H76L24 100H78"],
};
export const DIGITS: Record<string, string[]> = {
  0: ["M50 10C32 10 22 28 22 55S32 100 50 100S78 82 78 55S68 10 50 10"], 1: ["M34 26L54 10V100"], 2: ["M26 32C28 18 38 10 50 10C64 10 74 19 74 33C74 56 40 72 25 100H77"],
  3: ["M27 22C33 14 40 10 50 10C63 10 72 18 72 31S62 52 47 52C64 52 75 61 75 76S64 100 48 100C38 100 29 96 24 88"], 4: ["M58 10L20 72H80", "M62 42V100"],
  5: ["M34 10L30 50C36 45 43 43 50 43C66 43 76 54 76 71S65 100 49 100C39 100 31 96 25 89", "M34 10H72"], 6: ["M66 10C42 22 24 46 24 72C24 90 34 100 50 100S76 89 76 73S66 47 50 47C38 47 28 55 25 66"],
  7: ["M24 10H76L42 100"], 8: ["M70 27C68 16 60 10 50 10C38 10 29 18 29 30C29 56 75 48 75 76C75 90 65 100 50 100S25 90 25 76C25 48 71 56 70 27"], 9: ["M74 36C73 20 64 10 50 10C35 10 25 21 25 36S35 62 50 62C64 62 74 52 74 36L70 100"],
};
export interface Shape { strokes: string[]; dots: Array<[number, number]>; left: number; right: number }
export function shape(ch: string): Shape | null {
  const strokes = (ABC[ch] ?? CAPITALS[ch] ?? DIGITS[ch])?.filter((d) => d !== ".");
  if (!strokes) return null;
  const xs = strokes.flatMap((d) => path(d).flatMap((s) => s.slice(1).filter((_, i) => i % 2 === 0) as number[]));
  return { strokes, dots: DOTS[ch] ? [DOTS[ch]!] : [], left: Math.min(...xs), right: Math.max(...xs) };
}
type Look = "model" | "trace" | "light";
/** x: left edge of the 100-wide box, y: the writing line, k: points for one unit */
export function letter(b: Book, s: Shape, x: number, y: number, k: number, look: Look): void {
  const [ox, oy] = [x, y - 100 * k];
  for (const d of s.strokes) b.path(d, look === "model" ? { line: PALE, width: 13 * k } : { line: look === "trace" ? "#6d7686" : GREY, width: Math.max(1.3, 3.4 * k), dash: [0.1, Math.max(3.6, 7 * k)] }, ox, oy, k);
  for (const [dx, dy] of s.dots) b.circle(ox + dx * k, oy + dy * k, (look === "model" ? 7.5 : 4) * k, look === "model" ? { fill: PALE } : { line: "#6d7686", width: 1.2 });
  if (look === "light") return;
  // where to start, and in which order
  s.strokes.forEach((d, i) => {
    const [, sx, sy] = path(d)[0] as [string, number, number];
    const near = s.strokes.slice(0, i).filter((e) => { const [, ex, ey] = path(e)[0] as [string, number, number]; return Math.hypot(ex - sx, ey - sy) < 12; }).length;
    const [px, py] = [ox + sx * k + near * 9, oy + sy * k];
    b.circle(px, py, look === "model" ? 4.6 : 2.4, { fill: "#1f8a52" });
    if (look === "model") b.text(String(i + 1), px, py + 2.7, 7.5, { face: "b", fill: "#ffffff", at: "mid" });
  });
}
/** three writing lines */
export function guide(b: Book, y: number, k: number, x = EDGE, x2 = W - EDGE): void {
  b.line(x, y - 90 * k, x2, y - 90 * k, PALE, 0.9);
  b.line(x, y - 50 * k, x2, y - 50 * k, PALE, 0.9, [3, 4]);
  b.line(x, y, x2, y, "#8fa0b5", 1.1);
}
/** four letters to a page: look, trace, and write alone */
export function letterPages(b: Book, chars: string[]): void {
  chars.forEach((ch, i) => {
    if (i % 4 === 0) b.sheet();
    const s = shape(ch)!;
    const y = 180 + (i % 4) * 158;
    const [big, k] = [0.8, 0.52];
    b.line(EDGE + 104, y - 72, EDGE + 104, y + 62, PALE, 1);
    letter(b, s, EDGE + 4, y + 18, big, "model");
    for (const [row, n] of [[0, 6], [1, 3]] as const) {
      const ry = y - 8 + row * 66;
      guide(b, ry, k, EDGE + 118);
      for (let j = 0; j < n; j++) letter(b, s, EDGE + 120 + j * 64, ry, k, j < 3 && !row ? "trace" : "light");
    }
  });
}
/** a word in one row; gives back its width */
export function word(b: Book, w: string, x: number, y: number, k: number, look: Look): number {
  let at = x;
  for (const ch of w) {
    const s = shape(ch);
    if (!s) { at += 34 * k; continue; }
    letter(b, s, at - s.left * k, y, k, look);
    at += (s.right - s.left + 21) * k;
  }
  return at - x;
}
export const wordWidth = (w: string, k: number): number => [...w].reduce((n, ch) => { const s = shape(ch); return n + (s ? s.right - s.left + 21 : 34) * k; }, 0);
/** each word twice to trace and once to write alone */
export function wordPages(b: Book, words: string[]): void {
  words.forEach((w, i) => {
    if (i % 6 === 0) b.sheet();
    const y = 158 + (i % 6) * 104;
    const k = Math.min(0.5, 235 / wordWidth(w, 1));
    guide(b, y, 0.5);
    word(b, w, EDGE + 6, y, k, "trace");
    word(b, w, EDGE + 268, y, k, "light");
    b.line(EDGE, y + 38, W - EDGE, y + 38, "#8fa0b5", 1.1);
    b.text(w, W - EDGE, y + 52, 11, { at: "right", fill: INK });
  });
}
