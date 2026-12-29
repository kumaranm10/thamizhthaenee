/** The lessons as 3D boards. The words are in data/shows.json, one line per step. See packages/play/solid. */
import { ball, box, clamp, pet, tube, wave } from "@thaenee/play/solid/kit.ts";
import type { Actor, G, Scene, Solid, V3 } from "@thaenee/play/solid/solid.ts";

const PINK = "#ff5c8a", BLUE = "#2fb4f0", GOLD = "#ffc21f", U = 0.94, F = `"Baloo Thambi 2", sans-serif`;
const cube = (a: Record<string, number>, c: string): Solid => box(a.x!, a.y!, a.z!, U, U, U, c, { al: a.al, sh: true });
const colour = (n = 0) => [PINK, BLUE, GOLD, "#ff9a3d"][Math.round(n)]!;

/** the written sum on a white card, in the picture's own units; `hot` is the cell that just changed */
function sum(g: G, x: number, y: number, u: number, rows: Array<{ sign?: string; a?: string | number; b?: string | number; small?: boolean; hot?: "a" | "b" }>, strike?: boolean) {
  const w = 4.6 * u, h = (rows.reduce((n, r) => n + (r.small ? 0.95 : 1.45), 0) + 0.9) * u;
  g.save(), g.translate(x, y), (g.fillStyle = "rgba(20,10,50,.2)"), g.beginPath(), g.roundRect(0, u * 0.18, w, h, u * 0.6), g.fill(), (g.fillStyle = "#fff"), g.beginPath(), g.roundRect(0, 0, w, h, u * 0.6), g.fill();
  g.textAlign = "center", (g.fillStyle = "#6a5a8a"), (g.font = `700 ${u * 0.62}px ${F}`), g.fillText("Tens", 1.95 * u, 0.72 * u), g.fillText("Ones", 3.6 * u, 0.72 * u);
  let Y = 0.85 * u;
  rows.forEach((r, i) => {
    const H = (r.small ? 0.95 : 1.45) * u;
    if (r.hot) g.fillStyle = "#ffe48a", g.beginPath(), g.roundRect((r.hot === "a" ? 1.25 : 2.9) * u, Y + 0.04 * u, 1.4 * u, H - 0.08 * u, 0.3 * u), g.fill();
    g.fillStyle = r.small ? "#c04a00" : "#2b1a4a", (g.font = `800 ${u * (r.small ? 0.9 : 1.45)}px ${F}`);
    const b = Y + H * 0.8;
    if (r.sign) g.fillText(r.sign, 0.65 * u, b);
    if (r.a !== undefined) g.fillText(String(r.a), 1.95 * u, b);
    if (r.b !== undefined) g.fillText(String(r.b), 3.6 * u, b);
    if (strike && i === 1) g.strokeStyle = "#d0402f", (g.lineWidth = u * 0.1), g.beginPath(), g.moveTo(1.5 * u, Y + H * 0.7), g.lineTo(2.4 * u, Y + H * 0.35), g.moveTo(3.15 * u, Y + H * 0.7), g.lineTo(4.05 * u, Y + H * 0.35), g.stroke();
    Y += H;
    if (i === rows.length - 2) g.fillStyle = "#2b1a4a", g.fillRect(0.3 * u, Y, w - 0.6 * u, u * 0.1);
  });
  g.restore();
}
const stick = (o: Record<string, Actor>, id: string, x: number, c: number, more: (j: number) => Actor = () => ({})) => { for (let j = 0; j < 10; j++) o[`${id}-${j}`] = { x, y: -5 + j, z: 0, c, ...more(j) }; };
const MATS = [{ x: -9.4, y: -5.6, w: 10.6, d: 11.6, c: "rgba(255,255,255,.14)", text: "Tens" }, { x: 1.7, y: -5.6, w: 7.6, d: 11.6, c: "rgba(255,255,255,.24)", text: "Ones" }];
const blocks = { sky: ["#4a35a8", "#a58bf5"] as [string, string], yaw: 0.42, pitch: 0.72, w: 20, d: 12.6, c: "#6a4bd0", grid: "rgba(255,255,255,.1)", mats: MATS, tall: 15.4 };
const at = (i: number) => -8.9 + i * 1.32;

/* 28 + 15: ten ones close up to a line, and hop over as one ten */
const carry: Scene = {
  ...blocks,
  state(s) {
    const o: Record<string, Actor> = {}, end = s === 4;
    for (let i = 0; i < 2; i++) stick(o, `a${i}`, at(end ? i + 1 : i + 1.2), 0, (j) => ({ delay: s ? 0 : i * 200 + j * 30 }));
    if (s) stick(o, "b0", at(end ? 3 : 3.7), 1, (j) => ({ delay: s === 1 ? 300 + j * 30 : 0 }));
    for (let i = 0; i < (s ? 13 : 8); i++) {
      const mine = i < 8, n = mine ? i : i - 8;
      if (s < 2) o[`o${i}`] = { x: mine ? 2.5 : 6.4, y: -5 + n, z: 0, c: mine ? 0 : 1, delay: 600 + n * 90 };
      else if (i < 10) o[`o${i}`] = { x: s === 2 ? 2.5 : at(0), y: -5 + i, z: 0, c: s === 2 ? (mine ? 0 : 1) : 2, ...(s === 2 && !mine ? { delay: 500 + n * 350, arc: 2 } : s === 3 ? { delay: 900, dur: 1900, arc: 5 } : {}) };
      else o[`o${i}`] = { x: 4.8, y: -5 + i - 10, z: 0, c: 1, delay: s === 2 ? 500 + n * 350 : 0, arc: s === 2 ? 2 : 0 };
    }
    return o;
  },
  parts: (now) => Object.values(now).map((a) => cube(a, colour(a.c))),
  over(g, P, u, s) { sum(g, P(10, -6.3, 0)[0] - 4.9 * u, 6, u, [{ small: true, a: s > 2 ? 1 : undefined, hot: s === 3 ? "a" : undefined }, { a: 2, b: 8 }, { sign: s ? "+" : "", a: s ? 1 : undefined, b: s ? 5 : undefined }, { a: s > 3 ? 4 : undefined, b: s > 1 ? 3 : undefined, hot: s === 4 ? "a" : s === 2 ? "b" : undefined }]); },
};
/* 42 - 17: a ten comes over and breaks into ten ones */
const borrow: Scene = {
  ...blocks, sky: ["#0f5f8f", "#8fd3f2"], c: "#1f8a8a",
  state(s) {
    const o: Record<string, Actor> = {}, off = { z: 9, al: 0, dur: 1100 };
    for (let i = 0; i < 3; i++) stick(o, `a${i}`, at(i + 0.6), 0, (j) => (i === 2 && s >= 4 ? { ...off, delay: s === 4 ? 500 + j * 40 : 0 } : { delay: s ? 0 : i * 180 + j * 25 }));
    for (let j = 0; j < 10; j++) o[`t${j}`] = s < 2 ? { x: at(3.6), y: -5 + j, z: 0, c: 0, delay: s ? 0 : 560 + j * 25 } : { x: 3.9 + Math.floor(j / 5) * 1.6, y: -5 + (j % 5) * 1.35, z: 0, c: 2, ...(s === 2 ? { delay: 600 + j * 120, dur: 1300, arc: 4 } : {}), ...(s >= 3 && j >= 3 ? { ...off, delay: s === 3 ? 500 + j * 230 : 0 } : {}) };
    for (let j = 0; j < 2; j++) o[`o${j}`] = { x: 2.3, y: -5 + j * 1.35, z: 0, c: 0, delay: s ? 0 : 900 + j * 100 };
    return o;
  },
  parts: (now) => Object.values(now).map((a) => cube(a, colour(a.c))),
  over(g, P, u, s) { const big = s >= 2; sum(g, P(10, -6.3, 0)[0] - 4.9 * u, 6, u, [{ small: true, a: big ? 3 : undefined, b: big ? 12 : undefined, hot: s === 2 ? "b" : undefined }, { a: 4, b: 2 }, { sign: s ? "−" : "", a: s ? 1 : undefined, b: s ? 7 : undefined, hot: s === 1 ? "b" : undefined }, { a: s > 3 ? 2 : undefined, b: s > 2 ? 5 : undefined, hot: s === 4 ? "a" : s === 3 ? "b" : undefined }], big); },
};

const apple = (x: number, y: number, z: number, r: number, al = 1): Solid => ball(x, y, z + r, r, "#e8403a", { al, sh: true, face(g, X, Y, R) { g.strokeStyle = "#6b4a2a", (g.lineWidth = R * 0.16), g.beginPath(), g.moveTo(X, Y - R * 0.8), g.lineTo(X + R * 0.1, Y - R * 1.35), g.stroke(), (g.fillStyle = "#58b947"), g.beginPath(), g.ellipse(X + R * 0.45, Y - R * 1.15, R * 0.36, R * 0.16, -0.4, 0, 7), g.fill(); } });
const FOUR = [[-0.8, -0.6], [0.8, -0.6], [-0.8, 0.8], [0.8, 0.8]] as const;
const bigText = (g: G, [x, y]: [number, number], t: string, z: number, c = "#fff") => { g.font = `800 ${z}px ${F}`, (g.textAlign = "center"), (g.lineJoin = "round"), (g.lineWidth = z * 0.2), (g.strokeStyle = "rgba(40,16,80,.55)"), g.strokeText(t, x, y), (g.fillStyle = c), g.fillText(t, x, y); };
/* 3 x 4 */
const groups: Scene = {
  sky: ["#ff8f70", "#ffe0b8"], yaw: 0.34, pitch: 0.62, w: 18, d: 9.5, c: "#f7b955", grid: "rgba(255,255,255,.16)", tall: 6.5,
  state(s) {
    const o: Record<string, Actor> = {}, rows = s >= 4;
    for (let p = 0; p < 3; p++) o[`p${p}`] = { x: (p - 1) * 5.7, y: 0.2, z: rows ? 5 : 0, al: rows ? 0 : 1, k: s === 2 ? 1 : 0, delay: s ? 0 : p * 350 };
    if (s) for (let i = 0; i < 12; i++) {
      const p = Math.floor(i / 4), [a, b] = FOUR[i % 4]!, [r, c] = s === 4 ? [p, i % 4] : [Math.floor(i / 3), i % 3];
      o[`a${i}`] = rows ? { x: (c - (s === 4 ? 1.5 : 1)) * 2.4, y: (r - (s === 4 ? 1 : 1.5)) * 2.05, z: 0, delay: i * 90, arc: 1.5, dur: 1100 } : { x: (p - 1) * 5.7 + a, y: 0.2 + b, z: 0.36, delay: s === 1 ? i * 170 : 0 };
    }
    return o;
  },
  parts(now, t, s, e) {
    return Object.entries(now).map(([id, a]) => id[0] === "p" ? tube(a.x!, a.y!, a.z!, 2.35, 0.35, "#f7fbff", { al: a.al, sh: true }) : apple(a.x!, a.y!, a.z! + (s === 2 && Math.floor(e / 0.95) === Math.floor(Number(id.slice(1)) / 4) ? Math.abs(wave(t, 110)) * 0.5 : 0), rowsize(s), a.al));
  },
  over(g, P, u, s, e) {
    if (s === 2) for (let p = 0; p < 3; p++) if (e > p * 0.95) bigText(g, P((p - 1) * 5.7, 0.2, 3.6), String((p + 1) * 4), u * 1.9);
    if (s === 3) bigText(g, P(0, -2, 5), "3 × 4 = 12", u * 2.2);
    if (s === 4) bigText(g, P(0, -4.5, 2.6), "3 rows of 4 = 12", u * 1.6);
    if (s === 5) bigText(g, P(0, -4.5, 2.6), "4 rows of 3 = 12", u * 1.6);
  },
};
const rowsize = (s: number) => (s >= 4 ? 0.82 : 0.68);

/* 12 : 3 */
const cookie = (x: number, y: number, z: number, al = 1): Solid => tube(x, y, z, 0.72, 0.3, "#d99a55", { al, sh: true, top(g) { g.fillStyle = "#6b3d1c"; for (const [a, b] of [[-0.3, -0.2], [0.25, -0.35], [0.05, 0.1], [-0.25, 0.36], [0.4, 0.25]] as const) g.beginPath(), g.arc(a, b, 0.11, 0, 7), g.fill(); } });
const sharing: Scene = {
  sky: ["#7ad0f5", "#e8f8ff"], yaw: 0.34, pitch: 0.6, w: 18, d: 11, c: "#7fc97a", grid: "rgba(255,255,255,.16)", tall: 7,
  state(s) {
    const o: Record<string, Actor> = {};
    for (let i = 0; i < 12; i++) {
      const p = i % 3, r = Math.floor(i / 3), [a, b] = FOUR[r]!, gone = s >= 2 || (s === 1 && r === 0);
      o[`c${i}`] = gone ? { x: (p - 1) * 5.6 + a * 1.05, y: -0.6 + b, z: 0.36, arc: 2.6, dur: 800, delay: s === 1 ? 300 + p * 800 : s === 2 && r ? 200 + (i - 3) * 420 : 0 } : { x: -5.5 + (i % 6) * 2.2, y: 3 + Math.floor(i / 6) * 1.6, z: 0, delay: s ? 0 : i * 70 };
    }
    return o;
  },
  parts(now, t, s) {
    const out: Solid[] = [];
    for (let p = 0; p < 3; p++) out.push(tube((p - 1) * 5.6, -0.55, 0, 2.3, 0.35, "#f7fbff", { sh: true }), ...pet(p === 1 ? "cat" : "dog", (p - 1) * 5.6, -4.2, 0, 1.25, t + p * 300, { nod: s >= 3 ? clamp(wave(t, 260, p)) * 0.6 : 0 }));
    for (const a of Object.values(now)) out.push(cookie(a.x!, a.y!, a.z!, a.al));
    return out;
  },
  over(g, P, u, s) { if (s === 3) for (let p = 0; p < 3; p++) bigText(g, P((p - 1) * 5.6, 3.5, 0), "4", u * 1.9); if (s === 4) bigText(g, P(-0.4, 4.2, 0), "12 ÷ 3 = 4", u * 2); },
};

/* quarters: the pieces really go over to the second plate */
const SIDE = 9.6, CR = 3.7, CX = -4.8, gone = (s: number, i: number) => (s === 2 && i === 0) || (s === 3 && i < 3) || s === 4;
const cake: Scene = {
  sky: ["#ff9ec4", "#ffe9f2"], yaw: 0, pitch: 0.78, w: 19.5, d: 10.5, c: "#9a6fe0", grid: "rgba(255,255,255,.12)", tall: 7,
  state: (s) => ({ cut: { q: s === 0 || s === 4 ? 0 : 1, dur: 1000, delay: s === 4 ? 1000 : 0 }, ...Object.fromEntries([0, 1, 2, 3].map((i) => [`p${i}`, { x: gone(s, i) ? SIDE : 0, z: 0, dur: 1300, arc: 2.2, delay: s === 3 ? i * 500 : 300 }])) }),
  parts(now, _t, s) {
    const cut = now.cut?.q ?? 0, one = s === 0 && cut < 0.03;
    const slices = one ? [{ c: "#ff7fae" }] : [0, 1, 2, 3].map((i) => ({ c: "#ff7fae", out: cut * 0.24, dx: now[`p${i}`]?.x ?? 0, up: Math.max(0, now[`p${i}`]?.z ?? 0) }));
    const out: Solid[] = [tube(CX, 0.4, 0, 4.55, 0.35, "#f7fbff", { sh: true }), tube(CX + SIDE, 0.4, 0, 4.55, 0.35, "#fff3c9", { sh: true, al: s ? 1 : 0.5 }), { kind: "cake", x: CX - CR, y: 0.4 - CR, z: 0.36, w: 2 * CR + SIDE, d: 2 * CR, h: 1.7, r: CR, c: "#ff7fae", slices }];
    if (one) out.push(ball(CX, 0.4, 2.6, 0.5, "#e2392d"));
    return out;
  },
  over(g, P, u, s, _e, _t, now) {
    if (s) for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) - Math.PI / 4, p = now[`p${i}`], [X, Y] = P(CX + (p?.x ?? 0) + Math.cos(a) * 2.3, 0.4 + Math.sin(a) * 2.3, 2.06 + (p?.z ?? 0)), f = u * 0.95;
      g.fillStyle = "#3b1f73", (g.textAlign = "center"), (g.font = `800 ${f}px ${F}`), g.fillText("1", X, Y - f * 0.12), g.fillText("4", X, Y + f * 0.95), g.fillRect(X - f * 0.4, Y + f * 0.02, f * 0.8, f * 0.1);
    }
    bigText(g, P(CX, -4.6, 1.6), ["1 whole", "4 equal parts", "3/4", "1/4", ""][s]!, u * 1.5);
    bigText(g, P(CX + SIDE, -4.6, 1.6), ["", "", "1/4", "3/4", "3/4 + 1/4 = 1"][s]!, u * (s === 4 ? 1.3 : 1.7));
  },
};

/* solids */
const SOLID = ["Cube", "Cuboid", "Cylinder", "Cone", "Sphere"];
const sheen = (g: G, w: number, h: number) => { g.strokeStyle = "rgba(255,255,255,.5)", (g.lineWidth = 0.12), g.strokeRect(0.25, 0.25, w - 0.5, h - 0.5); };
const solids: Scene = {
  sky: ["#2a8f8a", "#c8f4e4"], yaw: 0.5, pitch: 0.5, w: 18, d: 9.5, c: "#ffd166", grid: "rgba(160,100,0,.14)", tall: 7,
  state: (s) => Object.fromEntries(SOLID.map((_, i) => [`s${i}`, s === 5 ? { x: -7.2 + i * 3.6, y: i > 1 ? 1.6 : -1.4, k: 0.62, z: 0, delay: i * 120, dur: 1000 } : i === s ? { x: 0.4, y: 0.8, k: 1.2, z: 0, al: 1, arc: s ? 1 : 0, delay: 250 } : { x: i < s ? -8 + i * 1.9 : 8, y: -3.6, k: 0.36, z: 0, al: i < s ? 0.9 : 0 }])),
  parts(now, t, s) {
    const out: Solid[] = [], roll = s === 5 ? wave(t, 700) * 0.9 : 0;
    const p = (i: number) => now[`s${i}`], y = (i: number) => p(i)!.y!, x = (i: number) => p(i)!.x!;
    if (p(0)) { const k = p(0)!.k!, a = 3.4 * k; out.push(box(x(0) - a / 2, y(0) - a / 2, p(0)!.z!, a, a, a, "#ff5c8a", { al: p(0)!.al, sh: true, front: sheen, top: sheen })); }
    if (p(1)) { const k = p(1)!.k!; out.push(box(x(1) - 1.5 * k, y(1) - 0.8 * k, p(1)!.z!, 3 * k, 1.6 * k, 4.4 * k, "#3f8fe8", { al: p(1)!.al, sh: true, front: sheen })); }
    if (p(2)) { const k = p(2)!.k!; out.push(tube(x(2) + roll * 0.4, y(2), p(2)!.z!, 1.6 * k, 3.8 * k, "#2fae5f", { al: p(2)!.al, sh: true })); }
    if (p(3)) { const k = p(3)!.k!; out.push(tube(x(3) - roll * 0.4, y(3), p(3)!.z!, 1.8 * k, 4 * k, "#ff8a2a", { al: p(3)!.al, r2: 0, sh: true })); }
    if (p(4)) { const k = p(4)!.k!; out.push(ball(x(4) + roll, y(4), 1.8 * k, 1.8 * k, "#8f6bf0", { al: p(4)!.al, sh: true })); }
    return out;
  },
  tags: (s) => (s === 5 ? SOLID.map((t, i) => ({ t, at: [-7.2 + i * 3.6, (i > 1 ? 1.6 : -1.4) + 2, 0] as V3 })) : [{ t: SOLID[s]!, at: [0.4, 4.5, 0] as V3 }]),
};

/* a ruler */
/** the ruler of the second part is broken: that is why nothing can start at zero */
const X0 = -6.5, CM = 1.3, BREAK = 1.45;
const ruler: Scene = {
  sky: ["#ffc65c", "#fff4d6"], yaw: 0.14, pitch: 0.78, w: 17.5, d: 8, c: "#3aa39b", grid: "rgba(255,255,255,.14)", tall: 5,
  state: (s) => ({ pencil: { x: s === 0 ? X0 + 3 : X0, y: s === 0 ? -2.6 : s < 3 ? -0.9 : -2.9, al: s < 3 ? 1 : 0, dur: 1100 }, crayon: { x: X0 + 2 * CM, y: -0.9, al: s >= 3 ? 1 : 0, z: 0 } }),
  parts(now, t, s, e) {
    const cut = s >= 3 ? 0.9 + BREAK * CM : 0, out: Solid[] = [box(-7.4 + cut, 0.5, 0, 14.8 - cut, 2.3, 0.3, "#ffe27a", { sh: true, top(g) {
      g.translate(-cut, 0);
      if (cut) g.fillStyle = "#c98f1c", g.beginPath(), g.moveTo(cut, 0), g.lineTo(cut + 0.45, 0.4), g.lineTo(cut, 0.8), g.lineTo(cut + 0.5, 1.3), g.lineTo(cut, 1.8), g.lineTo(cut + 0.35, 2.3), g.lineTo(cut - 0.1, 2.3), g.lineTo(cut - 0.1, 0), g.fill();
      g.fillStyle = "#5a3a00", (g.font = `800 0.85px ${F}`), (g.textAlign = "center");
      for (let i = cut ? 2 : 0; i <= 10; i++) { const x = 0.9 + i * CM; g.fillRect(x - 0.04, 0, 0.08, 0.75); if (i < 10) g.fillRect(x + CM / 2 - 0.025, 0, 0.05, 0.45); g.fillText(String(i), x, 1.65); }
    } })];
    // the piece that broke off, with 0 and 1 on it
    if (cut) out.push(box(-7.6, -3.2, 0, cut - 0.2, 2.3, 0.3, "#ffe27a", { sh: true, top(g, w) {
      g.fillStyle = "#5a3a00", (g.font = `800 0.85px ${F}`), (g.textAlign = "center");
      for (const i of [0, 1]) g.fillRect(0.9 + i * CM - 0.04, 0, 0.08, 0.75), g.fillText(String(i), 0.9 + i * CM, 1.65);
      g.fillStyle = "#c98f1c", g.beginPath(), g.moveTo(w, 0), g.lineTo(w - 0.15, 0.4), g.lineTo(w, 0.8), g.lineTo(w - 0.2, 1.3), g.lineTo(w, 1.8), g.lineTo(w, 2.3), g.fill();
    } }));
    const p = now.pencil, c = now.crayon;
    if (p && p.al! > 0.03) { const y = p.y!, a = p.al; out.push(box(p.x!, y, 0, 0.7, 1, 0.9, "#ff8fb0", { al: a, sh: true }), box(p.x! + 0.7, y, 0, 0.45, 1, 0.9, "#b9c4cc", { al: a, sh: true }), box(p.x! + 1.15, y, 0, 6.6, 1, 0.9, "#ff5f4d", { al: a, sh: true }), box(p.x! + 7.75, y + 0.12, 0.1, 0.75, 0.76, 0.7, "#f6d9a8", { al: a }), box(p.x! + 8.5, y + 0.3, 0.25, 0.6, 0.4, 0.4, "#3b2a4a", { al: a })); }
    if (c && c.al! > 0.03) { const y = c.y!, a = c.al; out.push(box(c.x!, y, 0, 6.6, 1.05, 1, "#4a7df0", { al: a, sh: true, front(g, w, h) { g.fillStyle = "#ffffff66", g.fillRect(0.9, 0, 0.3, h), g.fillRect(w - 1.2, 0, 0.3, h); } }), box(c.x! + 6.6, y + 0.12, 0.1, 0.7, 0.8, 0.8, "#3a68d8", { al: a }), box(c.x! + 7.3, y + 0.28, 0.25, 0.5, 0.48, 0.5, "#2f58c0", { al: a })); }
    // hops from 2 to 8
    if (s === 4) for (let i = 0; i < 6; i++) if (e > 2.6 + i * 0.62) out.push(ball(X0 + (2.5 + i) * CM, -0.1, 2, 0.6, "#ffc21f", { face(g, X, Y, R) { g.fillStyle = "#5a3a00", (g.font = `800 ${R * 1.4}px ${F}`), (g.textAlign = "center"), g.fillText(String(i + 1), X, Y + R * 0.5); } }));
    void t;
    return out;
  },
  over(g, P, u, s, e) {
    const line = (cm: number, c: string) => { const a = P(X0 + cm * CM, -1.6, 0.3), b = P(X0 + cm * CM, 1.2, 0.3); g.strokeStyle = c, (g.lineWidth = u * 0.13), (g.lineCap = "round"), g.beginPath(), g.moveTo(...a), g.lineTo(...b), g.stroke(); };
    if (s === 1 || s === 2) line(0, "#1f7a3a");
    if (s === 2) line(7, "#d0402f"), bigText(g, P(0, -3.6, 0.6), "7 cm", u * 1.7);
    if (s >= 3) line(2, "#1f7a3a"), line(8, "#d0402f");
    // one hop for every centimetre
    if (s === 4) for (let i = 0; i < 6; i++) if (e > 2.6 + i * 0.62) { const a = P(X0 + (2 + i) * CM, 0.4, 1), b = P(X0 + (3 + i) * CM, 0.4, 1); g.strokeStyle = "#7a3d00", (g.lineWidth = u * 0.12), g.beginPath(), g.moveTo(...a), g.quadraticCurveTo((a[0] + b[0]) / 2, a[1] - u * 1, ...b), g.stroke(); }
    if (s === 4) bigText(g, P(0, -3.6, 0.6), "6 cm", u * 1.7);
  },
};
export const SCENES: Record<string, Scene> = { carry, borrow, groups, sharing, cake, solids, ruler };
