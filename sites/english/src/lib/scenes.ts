/** The lessons as 3D boards. The words are in data/shows.json, one line per step. See packages/play/solid. */
import { box, pet } from "@thaenee/play/solid/kit.ts";
import type { Actor, G, Scene, Solid } from "@thaenee/play/solid/solid.ts";

const F = `"Baloo Thambi 2", sans-serif`;
/** the word of this step, big in the sky */
const word = (g: G, W: [number, number], t: string, z: number) => { g.font = `800 ${z}px ${F}`, (g.textAlign = "center"), (g.lineJoin = "round"), (g.lineWidth = z * 0.2), (g.strokeStyle = "rgba(60,10,40,.45)"), g.strokeText(t, ...W), (g.fillStyle = "#fff"), g.fillText(t, ...W); };

/* ---- where is the cat? The box has a front, so "behind" and "in front of" are clear ---- */
const WOOD = "#c98a4b", BLUE = "#3f7fe0", B = { x: 1.9, y: -2.4, w: 3.8, d: 2.9, h: 1.7, t: 0.24 }, mx = B.x + B.w / 2;
const TABLE = ([[-6.9, -1.6, 0, 0.45, 0.45, 3.4], [-2.05, -1.6, 0, 0.45, 0.45, 3.4], [-6.9, 1.3, 0, 0.45, 0.45, 3.4], [-2.05, 1.3, 0, 0.45, 0.45, 3.4], [-7.2, -1.9, 3.4, 5.9, 3.95, 0.4]] as const).map(([x, y, z, w, d, h]) => box(x, y, z, w, d, h, WOOD, { sh: z === 0 }));
const BOX = ([[B.x, B.y, 0, B.w, B.d, 0.2], [B.x, B.y, 0.2, B.w, B.t, B.h], [B.x, B.y + B.t, 0.2, B.t, B.d - 2 * B.t, B.h], [B.x + B.w - B.t, B.y + B.t, 0.2, B.t, B.d - 2 * B.t, B.h], [B.x, B.y + B.d - B.t, 0.2, B.w, B.t, B.h]] as const).map(([x, y, z, w, d, h], i) => box(x, y, z, w, d, h, BLUE, {
  sh: i === 0, front: i === 4 ? (g, W, H) => { g.strokeStyle = "rgba(255,255,255,.6)", (g.lineWidth = 0.09), g.strokeRect(0.22, 0.2, W - 0.44, H - 0.4), (g.fillStyle = "#fff"), (g.font = `800 .95px ${F}`), (g.textAlign = "center"), g.fillText("TOYS", W / 2, H * 0.7); } : undefined,
}));
const SPOTS = [[-4.5, 0.2, 3.8], [-4.5, 0.4, 0], [mx, B.y + 1.45, 0.75], [0.35, -0.6, 0], [mx + 0.2, -4.1, 0], [mx, 2.4, 0]] as const, WORDS = ["on", "under", "in", "next to", "behind", "in front of"];
const cat: Scene = {
  sky: ["#d8405f", "#ffb08a"], yaw: 0.3, pitch: 0.5, w: 16.5, d: 11, c: "#2aa7a0", grid: "rgba(255,255,255,.12)", tall: 9,
  mats: [{ x: -7.6, y: -4.9, w: 15.2, d: 9.8, c: "rgba(255,255,255,.16)" }],
  state: (s) => ({ cat: { x: SPOTS[s]![0], y: SPOTS[s]![1], z: SPOTS[s]![2], arc: 3.2, dur: 1100, k: s === 4 ? 1.12 : 1 } }),
  parts: (now, t) => [...TABLE, ...BOX].map((b): Solid => ({ ...b })).concat(now.cat ? pet("cat", now.cat.x!, now.cat.y!, now.cat.z!, now.cat.k!, t, { al: now.cat.al }) : []),
  over: (g, P, u, s) => word(g, P(1.6, -5, 5.6), WORDS[s]!, u * 1.9),
};

/* ---- big, bigger, biggest ---- */
const DOGS = [[-3.9, 1.75], [0.5, 2.15], [5.5, 2.65]] as const, HIGH = [5, 7, 9], COL = ["#ff7a59", "#8f6bf0", "#2fae5f"], CMP = ["big", "bigger", "biggest", "tall", "taller", "tallest"];
const biggest: Scene = {
  sky: ["#4a9be8", "#dff3ff"], yaw: 0.26, pitch: 0.46, w: 17, d: 8.5, c: "#7cc96a", grid: "rgba(255,255,255,.14)", tall: 10.6,
  state: (s) => ({ small: { al: 1 }, ...Object.fromEntries([0, 1, 2].flatMap((i): Array<[string, Actor]> => [[`d${i}`, { al: s < 3 && s >= i ? 1 : 0, z: 0, k: s < 3 && s >= i ? DOGS[i]![1] : 0.2, dur: 900 }], [`t${i}`, { h: s - 3 >= i ? HIGH[i]! : 0, dur: 1300 }]])) }),
  parts(now, t, s) {
    const out: Solid[] = [], w0 = now.small;
    // something small to compare with: without it, "big" means nothing
    if (w0) out.push(...(s < 3 ? pet("cat", -6.7, 1.6, 0, 0.45, t, { al: w0.al }) : [box(-7.2, 0.6, 0, 0.9, 0.9, 0.9, "#ffc21f", { sh: true })]));
    for (const i of [0, 1, 2]) {
      const d = now[`d${i}`], w = now[`t${i}`];
      if (d && d.al! > 0.03) out.push(...pet("dog", DOGS[i]![0], 0.4, 0, d.k!, t + i * 200, { al: d.al, nod: s === i ? Math.max(0, Math.sin(t / 220)) * 0.5 : 0 }));
      if (w && w.h! > 0.05) for (let k = 0; k * 1.05 < w.h!; k++) out.push(box(-4.6 + i * 4.3, -0.8, k * 1.05, 2, 2, Math.min(1, w.h! - k * 1.05), COL[(i + k) % 3]!, { sh: k === 0 }));
    }
    return out;
  },
  over: (g, P, u, s) => word(g, P(-3.8, -3.6, 7.4), CMP[s]!, u * 1.9),
};
export const SCENES: Record<string, Scene> = { cat, biggest };
