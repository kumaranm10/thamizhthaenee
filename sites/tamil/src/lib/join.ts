/** The board where two letters join, read from top to bottom: க் + அ, then =, then க. One scene for all 216 letters. */
import { box, clamp, letter, rnd, wave } from "@thaenee/play/solid/kit.ts";
import type { Scene, Solid } from "@thaenee/play/solid/solid.ts";

const MEI = "#ff6b57", UYIR = "#31b5f2", BOTH = "#ffd02e", X = 4, UP = 7.6, BACK = -2.4, FRONT = 2.4;
let pen: CanvasRenderingContext2D | null = null;
/** the size at which this letter is `h` high but never wider than `w` */
const fit = (text: string, h: number, w: number): number => {
  pen ??= document.createElement("canvas").getContext("2d")!;
  pen.font = '800 100px "Baloo Thambi 2", "Noto Sans Tamil", sans-serif';
  return Math.min(h, (w * 100) / Math.max(1, pen.measureText(text).width));
};
/** `now3()` says which three letters; step 0: the two letters with +, step 1: = below them, and copies of both fly down and become one letter */
export const joining = (now3: () => [mei: string, uyir: string, both: string]): Scene => ({
  sky: ["#064a3a", "#4fbf86"], yaw: 0.12, pitch: 0.36, w: 13.4, d: 8, c: "#0f8a5f", grid: "rgba(255,255,255,.1)", tall: 13.4,
  state: (s) => ({
    mei: s ? { x: 0, y: FRONT, z: 1, al: 0, delay: 500, dur: 900, arc: 1.2 } : { x: -X, y: BACK, z: UP, al: 1, dur: 1 },
    uyir: s ? { x: 0, y: FRONT, z: 1, al: 0, delay: 500, dur: 900, arc: 1.2 } : { x: X, y: BACK, z: UP, al: 1, dur: 1 },
    both: s ? { k: 1, al: 1, delay: 1150, dur: 600 } : { k: 0.5, al: 0, dur: 1 },
  }),
  parts(now, t, s) {
    const [m, u, b] = now3();
    const post = (x: number, c: string) => box(x - 2, BACK - 1.4, 0, 4, 2.8, UP, c, { sh: true });
    const out: Solid[] = [post(-X, "#a83324"), post(X, "#1a6f9e"), box(-3, FRONT - 1.4, 0, 6, 2.8, 0.8, "#b07b00", { sh: true })];
    out.push(letter(m, -X, BACK, UP, fit(m, 4.6, 4.6), MEI), letter(u, X, BACK, UP, fit(u, 4.6, 4.6), UYIR));
    if (s) for (const [a, text, c] of [[now.mei, m, MEI], [now.uyir, u, UYIR]] as const) if (a) out.push(letter(text, a.x!, a.y!, a.z!, fit(text, 4.2, 4.2), c, { al: a.al }));
    if (now.both) out.push(letter(b, 0, FRONT + 0.1, 0.8 + (s ? Math.abs(wave(t, 500)) * 0.18 : 0), fit(b, 5.4, 8.4) * now.both.k!, BOTH, { al: now.both.al }));
    return out;
  },
  over(g, P, unit, s, e) {
    const sign = (c: string, z: number) => { const [x, y] = P(0, BACK, z); g.font = `800 ${unit * 2.6}px "Baloo Thambi 2", sans-serif`, (g.textAlign = "center"), (g.fillStyle = "#fff"), g.fillText(c, x, y); };
    sign("+", UP + 0.9);
    if (s) (g.globalAlpha = clamp(e / 0.35)), sign("=", UP - 2), (g.globalAlpha = 1);
    const q = s ? clamp((e - 1.25) / 1.1) : 0, [x, y] = P(0, FRONT, 3);
    if (q <= 0 || q >= 1) return;
    for (let i = 0; i < 18; i++) { const a = i * 0.35, r = unit * (1.5 + 4.6 * (1 - (1 - q) ** 3)); g.globalAlpha = 1 - q, (g.fillStyle = [BOTH, "#fff", MEI, UYIR][i % 4]!), g.beginPath(), g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 + q * q * unit * 2, unit * (0.12 + 0.1 * rnd(i)), 0, 7), g.fill(); }
    g.globalAlpha = 1;
  },
});
