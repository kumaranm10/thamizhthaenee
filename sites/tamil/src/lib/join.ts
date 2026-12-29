/** The board where two letters fly together: க் + அ = க. One scene for all 216 letters. */
import { box, clamp, letter, rnd, wave } from "@thaenee/play/solid/kit.ts";
import type { Scene, Solid } from "@thaenee/play/solid/solid.ts";

const MEI = "#ff6b57", UYIR = "#31b5f2", BOTH = "#ffd02e";
/** `now3()` says which three letters; step 0: the two letters stand apart, step 1: they are one */
export const joining = (now3: () => [mei: string, uyir: string, both: string]): Scene => ({
  sky: ["#064a3a", "#4fbf86"], yaw: 0.3, pitch: 0.42, w: 15.4, d: 6.6, c: "#0f8a5f", grid: "rgba(255,255,255,.1)", tall: 9.4,
  state: (s) => (s ? { mei: { x: -0.7, al: 0, z: 0.6, dur: 900, arc: 1.4 }, uyir: { x: 0.7, al: 0, z: 0.6, dur: 900, arc: 1.4 }, both: { k: 1, al: 1, z: 0.6, delay: 650, dur: 700 } } : { mei: { x: -5, z: 0.6 }, uyir: { x: 5, z: 0.6, delay: 200 }, both: { k: 0.5, al: 0, z: 1.6, dur: 200 } }),
  parts(now, t, s) {
    const [m, u, b] = now3(), stand = (x: number, c: string, w = 3.8) => box(x - w / 2, -1.5, 0, w, 3, 0.6, c, { sh: true });
    const out: Solid[] = [stand(-5, "#a83324"), stand(5, "#1a6f9e"), stand(0, "#b07b00", 4.6)], wide = (text: string) => 4.8 * Math.min(1, 2.2 / Math.max(1, [...text].length * 0.8));
    if (now.mei) out.push(letter(m, now.mei.x!, 0, now.mei.z!, wide(m), MEI, { al: now.mei.al }));
    if (now.uyir) out.push(letter(u, now.uyir.x!, 0, now.uyir.z!, wide(u), UYIR, { al: now.uyir.al }));
    if (now.both) out.push(letter(b, 0, 0.1, now.both.z! + (s ? Math.abs(wave(t, 500)) * 0.18 : 0), 6 * now.both.k!, BOTH, { al: now.both.al }));
    return out;
  },
  over(g, P, unit, s, e) {
    if (!s) return void ["+", "="].forEach((c, i) => { const [x, y] = P(-2.6 + i * 5, 1, 2); g.font = `800 ${unit * 2}px "Baloo Thambi 2", sans-serif`, (g.textAlign = "center"), (g.fillStyle = "#fff"), g.fillText(c, x, y); });
    const q = clamp((e - 0.75) / 1.1), [x, y] = P(0, 0, 3);
    if (q <= 0 || q >= 1) return;
    for (let i = 0; i < 18; i++) { const a = i * 0.35, r = unit * (1.5 + 4.6 * (1 - (1 - q) ** 3)); g.globalAlpha = 1 - q, (g.fillStyle = [BOTH, "#fff", MEI, UYIR][i % 4]!), g.beginPath(), g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 + q * q * unit * 2, unit * (0.12 + 0.1 * rnd(i)), 0, 7), g.fill(); }
    g.globalAlpha = 1;
  },
});
