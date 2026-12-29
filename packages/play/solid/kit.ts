/** Small pieces for the scenes: short ways to make solids, and things that are used more than once. */
import type { G, Solid, V3 } from "./solid.ts";

type More = Partial<Solid>;
/** a box from its low corner */
export const box = (x: number, y: number, z: number, w: number, d: number, h: number, c: string, m: More = {}): Solid => ({ x, y, z, w, d, h, c, ...m });
/** a ball around its middle */
export const ball = (x: number, y: number, z: number, r: number, c: string, m: More = {}): Solid => ({ kind: "ball", x: x - r, y: y - r, z: z - r, w: 2 * r, d: 2 * r, h: 2 * r, c, ...m });
/** a squeezed ball around its middle, with half sizes */
export const egg = (x: number, y: number, z: number, a: number, b: number, c: number, col: string, m: More = {}): Solid => ({ kind: "ball", x: x - a, y: y - b, z: z - c, w: 2 * a, d: 2 * b, h: 2 * c, c: col, ...m });
/** a round standing thing on the middle of its foot; r2 is the size of the top (0 = cone) */
export const tube = (x: number, y: number, z: number, r: number, h: number, c: string, m: More = {}): Solid => ({ kind: "tube", x: x - r, y: y - r, z, w: 2 * r, d: 2 * r, h, c, ...m });
export const pipe = (pts: V3[], r: number, c: string, m: More = {}): Solid => {
  const lo = (k: 0 | 1 | 2) => Math.min(...pts.map((p) => p[k])) - r, hi = (k: 0 | 1 | 2) => Math.max(...pts.map((p) => p[k])) + r;
  return { kind: "pipe", x: lo(0), y: lo(1), z: lo(2), w: hi(0) - lo(0), d: hi(1) - lo(1), h: hi(2) - lo(2), c, pts, r, ...m };
};
/** a flat standing picture, from its lower left corner */
export const card = (x: number, y: number, z: number, w: number, h: number, front: NonNullable<Solid["front"]>, m: More = {}): Solid => ({ kind: "card", x, y, z, w, d: 0.02, h, c: "#ffffff", front, ...m });
export const letter = (text: string, x: number, y: number, z: number, h: number, c: string, m: More = {}): Solid => ({ kind: "letter", text, x: x - h * 0.42, y: y - 0.5, z, w: h * 0.84, d: 1, h, c, ...m });

/** always the same "chance" number from 0 to 1 */
export const rnd = (i: number) => (((Math.sin(i * 127.1) * 43758.5) % 1) + 1) % 1;
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const mix = (a: string, b: string, k: number) => "#" + [1, 3, 5].map((i) => { const p = parseInt(a.slice(i, i + 2), 16), q = parseInt(b.slice(i, i + 2), 16); return Math.round(p + (q - p) * clamp(k)).toString(16).padStart(2, "0"); }).join("");
export const wave = (t: number, ms: number, i = 0) => Math.sin(t / ms + i);

const INK = "#2b1a0e";
/** two eyes and a smile on a ball */
export const smile = (ink = INK, size = 1) => (g: G, x: number, y: number, R: number) => {
  g.fillStyle = ink;
  for (const s of [-1, 1]) g.beginPath(), g.arc(x + s * R * 0.34, y - R * 0.06, R * 0.11 * size, 0, 7), g.fill();
  g.strokeStyle = ink, (g.lineWidth = R * 0.08), (g.lineCap = "round"), g.beginPath(), g.arc(x, y + R * 0.12, R * 0.34, 0.35, 2.79), g.stroke();
};
export const sun = (x: number, y: number, z: number, r: number, t: number, m: More = {}): Solid => ball(x, y, z, r, "#ffc928", {
  face(g, X, Y, R) {
    g.strokeStyle = "#ffcf33", (g.lineWidth = R * 0.18), (g.lineCap = "round");
    for (let i = 0; i < 12; i++) { const a = i * 0.5236 + t / 5000, l = 1.4 + 0.1 * Math.sin(t / 300 + i); g.beginPath(), g.moveTo(X + Math.cos(a) * R * 1.18, Y + Math.sin(a) * R * 1.18), g.lineTo(X + Math.cos(a) * R * l, Y + Math.sin(a) * R * l), g.stroke(); }
    smile("#7a4a00")(g, X, Y, R);
  }, ...m,
});
const PUFF = [[-1.5, 0.2, 0, 1.05], [-0.3, -0.6, 0.35, 1.45], [1.2, -0.3, 0.1, 1.2], [0.4, 0.8, -0.1, 1.1], [-0.9, 0.9, -0.1, 0.95]] as const;
export const cloud = (x: number, y: number, z: number, k: number, dark = 0, al = 1): Solid[] => PUFF.map(([a, b, c, r]) => ball(x + a * k, y + b * k, z + c * k, r * k, mix("#ffffff", "#7a8aa8", dark), { al }));
export const tree = (x: number, y: number, z: number, k = 1): Solid[] => [tube(x, y, z, 0.18 * k, 0.8 * k, "#8a5a34"), ball(x, y, z + 1.5 * k, 0.9 * k, "#3fae4b"), ball(x + 0.35 * k, y + 0.3 * k, z + 1.05 * k, 0.55 * k, "#52bf58")];

/** a small animal made of blocks, sitting and looking at the child; k is its size */
export function pet(kind: "cat" | "dog", x: number, y: number, z: number, k: number, t: number, m: More & { nod?: number; puff?: number } = {}): Solid[] {
  const cat = kind === "cat", C = cat ? "#f39a3d" : "#b9793f", D = cat ? "#d97a1e" : "#7d4a22", L = "#fff3e2", { nod = 0, puff = 0, ...more } = m, tail = wave(t, cat ? 420 : 130) * (cat ? 0.2 : 0.16);
  const face: NonNullable<Solid["front"]> = (g, w, h) => {
    g.scale(k, k), (w /= k), (h /= k);
    g.fillStyle = INK; for (const p of [0.28, 0.72]) g.beginPath(), g.ellipse(w * p, h * 0.4, 0.14, 0.2, 0, 0, 7), g.fill();
    g.fillStyle = "#fff"; for (const p of [0.28, 0.72]) g.beginPath(), g.arc(w * p + 0.05, h * 0.34, 0.06, 0, 7), g.fill();
    if (!cat) g.fillStyle = L, g.beginPath(), g.ellipse(w / 2, h * 0.74, 0.42, 0.28, 0, 0, 7), g.fill();
    g.fillStyle = cat ? "#ff7a90" : INK, g.beginPath(), g.ellipse(w / 2, h * 0.62, cat ? 0.09 : 0.15, cat ? 0.07 : 0.1, 0, 0, 7), g.fill();
    g.strokeStyle = "#6b3410", (g.lineWidth = 0.055), (g.lineCap = "round"), g.beginPath();
    for (const s of [-1, 1]) { g.moveTo(w / 2, h * 0.68), g.quadraticCurveTo(w / 2 + s * 0.12, h * 0.86, w / 2 + s * 0.27, h * 0.76); if (cat) g.moveTo(w / 2 + s * 0.42, h * 0.62), g.lineTo(w / 2 + s * 0.78, h * 0.57), g.moveTo(w / 2 + s * 0.42, h * 0.71), g.lineTo(w / 2 + s * 0.78, h * 0.73); }
    g.stroke();
  };
  const w = 0.62 + puff * 0.12, top = 1.15 - nod * 0.35;
  const list: Array<[number, number, number, number, number, number, string, NonNullable<Solid["front"]>?]> = [
    [-w, -0.5 - puff * 0.06, 0, 2 * w, 1.1 + puff * 0.06, 1.14, C], [-0.5, 0.62, 0, 0.38, 0.3, 0.28, L], [0.12, 0.62, 0, 0.38, 0.3, 0.28, L], [-0.36, 0.62, 0.32, 0.72, 0.08, 0.6, L],
    [-0.8, -0.42 + nod * 0.5, Math.max(1.15, top), 1.6, 1.15, 1.2, C, face],
    ...(cat ? [[-0.74, -0.05, 2.36, 0.46, 0.3, 0.42, D], [0.28, -0.05, 2.36, 0.46, 0.3, 0.42, D]] : [[-1.04, -0.1 + nod * 0.5, 1.45, 0.23, 0.6, 0.85, D], [0.81, -0.1 + nod * 0.5, 1.45, 0.23, 0.6, 0.85, D]]) as Array<[number, number, number, number, number, number, string]>,
    [-0.14 + tail, -0.8, 0.15, 0.28, 0.28, cat ? 1.35 : 0.95, D],
  ];
  return list.map(([a, b, c, W, d, h, col, front], i) => box(x + a * k, y + b * k, z + c * k, W * k, d * k, h * k, col, { front, sh: i === 0, on: z, ...more }));
}
export const bee = (x: number, y: number, z: number, k: number, t: number, m: More = {}): Solid[] => [
  egg(x - 0.35 * k, y - 0.1, z + 0.75 * k, 0.3 * k, 0.12, (0.45 + 0.12 * wave(t, 40)) * k, "#d8f1ff", { al: 0.85, ...m }), egg(x + 0.15 * k, y - 0.1, z + 0.8 * k, 0.3 * k, 0.12, (0.45 + 0.12 * wave(t, 40, 1)) * k, "#d8f1ff", { al: 0.85, ...m }),
  egg(x, y, z, 0.75 * k, 0.5 * k, 0.5 * k, "#ffc21f", { face(g, X, Y, R) { g.fillStyle = INK; for (const s of [-0.35, 0.1]) g.beginPath(), g.ellipse(X + s * R, Y, R * 0.13, R * 0.6, 0, 0, 7), g.fill(); g.beginPath(), g.arc(X + R * 0.68, Y - R * 0.12, R * 0.12, 0, 7), g.fill(); }, ...m }),
];
/** five petals that look at the child */
export const flower = (x: number, y: number, z: number, k: number, c: string, m: More = {}): Solid => ball(x, y, z, Math.max(0.01, 0.95 * k), c, { face(g, X, Y, R) {
  for (const [r, col] of [[0.56, c], [0.42, "#ffffff55"]] as const) { g.fillStyle = col; for (let i = 0; i < 6; i++) { const a = i * 1.0472; g.beginPath(), g.arc(X + Math.cos(a) * R * 0.72, Y + Math.sin(a) * R * 0.66, R * r, 0, 7), g.fill(); } }
  g.fillStyle = "#ffd23f", g.beginPath(), g.arc(X, Y, R * 0.42, 0, 7), g.fill();
}, ...m });
/** arrow that shows a way: a thick line through points on the screen */
export function arrow(g: G, pts: Array<[number, number]>, w: number, c: string, dash?: number) {
  const [p, q] = pts.slice(-2) as [[number, number], [number, number]], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  g.save();
  g.strokeStyle = g.fillStyle = c, (g.lineWidth = w), (g.lineCap = g.lineJoin = "round");
  if (dash !== undefined) g.setLineDash([w * 1.2, w * 2]), (g.lineDashOffset = -dash);
  g.beginPath(), g.moveTo(...pts[0]!);
  for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i]!, (pts[i]![0] + pts[i + 1]![0]) / 2, (pts[i]![1] + pts[i + 1]![1]) / 2);
  g.lineTo(...q), g.stroke(), g.setLineDash([]);
  g.beginPath(), g.moveTo(q[0] + Math.cos(a) * w * 2.2, q[1] + Math.sin(a) * w * 2.2), g.lineTo(q[0] + Math.cos(a + 2.2) * w * 2, q[1] + Math.sin(a + 2.2) * w * 2), g.lineTo(q[0] + Math.cos(a - 2.2) * w * 2, q[1] + Math.sin(a - 2.2) * w * 2), g.closePath(), g.fill();
  g.restore();
}
/** a green tick or a red cross in the picture */
export function mark(g: G, [x, y]: [number, number], r: number, ok: boolean) {
  g.save(), g.fillStyle = ok ? "#1f9d55" : "#d0402f", (g.strokeStyle = "#fff"), (g.lineWidth = r * 0.24), (g.lineCap = g.lineJoin = "round");
  g.beginPath(), g.arc(x, y, r, 0, 7), g.fill(), g.stroke(), g.beginPath();
  if (ok) g.moveTo(x - r * 0.42, y + r * 0.04), g.lineTo(x - r * 0.1, y + r * 0.36), g.lineTo(x + r * 0.46, y - r * 0.32);
  else g.moveTo(x - r * 0.35, y - r * 0.35), g.lineTo(x + r * 0.35, y + r * 0.35), g.moveTo(x + r * 0.35, y - r * 0.35), g.lineTo(x - r * 0.35, y + r * 0.35);
  g.stroke(), g.restore();
}
