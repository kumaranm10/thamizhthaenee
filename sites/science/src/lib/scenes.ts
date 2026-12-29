/**
 * The animated stories as 3D boards. The words are in shows.json, one line per step; here is what is on the board.
 * state(step): where the moving things are; the board slides them there. parts(): everything that is drawn.
 * `t` runs for ever (small movements), `e` counts the seconds of this step (things that happen once).
 */
import { arrow, ball, bee, box, card, clamp, cloud, egg, flower, mark, mix, pet, pipe, rnd, smile, sun, tree, tube, wave } from "@thaenee/play/solid/kit.ts";
import type { G, Scene, Solid, V3 } from "@thaenee/play/solid/solid.ts";

const GRASS = "#6cc552", INK = "#2b1a0e";
/** the little water drop that we follow */
const DROP = (c = "#58bdfb") => (g: G, x: number, y: number, R: number) => {
  g.fillStyle = c, g.beginPath(), g.moveTo(x - R * 0.62, y - R * 0.68), g.quadraticCurveTo(x - R * 0.1, y - R * 1.3, x, y - R * 2), g.quadraticCurveTo(x + R * 0.1, y - R * 1.3, x + R * 0.62, y - R * 0.68), g.fill();
  for (const s of [-1, 1]) g.fillStyle = "#fff", g.beginPath(), g.arc(x + s * R * 0.36, y - R * 0.12, R * 0.28, 0, 7), g.fill(), (g.fillStyle = "#14305a"), g.beginPath(), g.arc(x + s * R * 0.36, y - R * 0.08, R * 0.16, 0, 7), g.fill();
  g.strokeStyle = "#14305a", (g.lineWidth = R * 0.12), (g.lineCap = "round"), g.beginPath(), g.arc(x, y + R * 0.2, R * 0.34, 0.3, 2.84), g.stroke();
};

/* ================= rain: seen from the side, so that the whole trip up, across, down and back is in the open ================= */
const SEA = -5, HILL = 5.6;
const rain: Scene = {
  sky: ["#58b9f2", "#d9f2ff"], yaw: 0.2, pitch: 0.36, w: 21, d: 7.5, c: "#efcf90", tall: 13.2,
  state: (s) => ({
    sun: { x: -8.7, z: s < 2 ? 10.4 : 10.9, k: s < 2 ? 1.5 : 1.05 },
    cloud: { x: s < 3 ? SEA : HILL, z: s < 3 ? 10 : 9.8, k: s < 2 ? 0 : s === 2 ? 0.95 : s === 5 ? 1.25 : 1.5, dark: s < 3 ? 0 : s === 5 ? 0.7 : 1, dur: s === 2 ? 2600 : 2200, delay: s === 2 ? 700 : 0 },
    drop: { x: [-3.2, SEA, SEA, HILL, 2.6, -3.2][s]!, y: [2.4, 2.4, 1.6, 1.6, 1.5, 1.6][s]!, z: [1.1, 6.2, 9.5, 9.3, 1.75, 1.1][s]!, dur: [900, 4600, 2600, 2200, 1900, 3400][s]!, delay: s === 4 ? 500 : 0 },
  }),
  parts(now, t, s, e) {
    const out: Solid[] = [
      box(-10.5, -3.75, 0, 11.3, 7.5, 0.7, "#2f9be8", { soft: true, top(g, w) {
        g.strokeStyle = "rgba(255,255,255,.6)", (g.lineWidth = 0.13), (g.lineCap = "round"), g.beginPath();
        for (let i = 0; i < 6; i++) for (let x = 0.7 + (i % 2) * 1.4; x < w - 1.4; x += 2.8) { const o = wave(t, 900, i) * 0.4, y = 0.8 + i * 1.2; g.moveTo(x + o, y), g.quadraticCurveTo(x + o + 0.4, y - 0.4, x + o + 0.8, y), g.quadraticCurveTo(x + o + 1.2, y + 0.4, x + o + 1.6, y); }
        g.stroke();
      } }),
      box(0.8, -3.75, 0, 9.7, 4.7, 1.2, GRASS), box(0.8, 3.15, 0, 9.7, 0.6, 1.2, GRASS),
      box(0.8, 0.95, 0, 9.7, 2.2, 1.05, "#58b7fa", { soft: true, top(g, w) {
        g.strokeStyle = "#fff", (g.lineWidth = 0.13), g.setLineDash([0.8, 1.1]), (g.lineDashOffset = s === 5 ? t / 240 : t / 700), g.beginPath(), g.moveTo(0, 0.6), g.lineTo(w, 0.6), g.moveTo(0.4, 1.6), g.lineTo(w, 1.6), g.stroke();
      } }),
      tube(6.9, -1.4, 1.2, 3, 4.6, "#a08b7f", { r2: 0.32 }), tube(6.9, -1.4, 5.8, 0.98, 1.1, "#f4f8ff", { r2: 0.3 }), tube(4.3, -1.9, 1.2, 1.9, 2.6, "#b19c90", { r2: 0.2 }),
      ...tree(1.9, -1.4, 1.2, 0.95), ...tree(2.9, 0.2, 1.2, 0.7), ...tree(9.7, 0.5, 1.2, 0.75),
    ];
    const { sun: S, cloud: C, drop: D } = now;
    if (S) out.push(sun(S.x!, -2.5, S.z!, S.k!, t));
    // sunshine that warms the sea
    if (s === 0) for (let i = 0; i < 21; i++) { const q = (t / 2400 + i / 21) % 1, k = i % 3; out.push(ball(-8.6 + q * (0.6 + k * 2.8), -1 + q * k, 9.2 - q * 8.3, 0.17, "#ffd21f", { al: Math.sin(q * 3.14), soft: true })); }
    // water vapour: up, in the open, in front of everything
    if (s === 1 || s === 2 || s === 5) for (let i = 0; i < 40; i++) {
      const q = (t / 5200 + rnd(i)) % 1, x0 = -9.3 + rnd(i + 50) * 9.4, up = q * 8.6;
      out.push(ball(x0 + (SEA - x0) * q * 0.62 + wave(t, 480, i) * 0.16, 2.6 - q * 1.4, 0.9 + up, 0.22 + 0.1 * rnd(i + 9), "#ffffff", { al: 0.72 * Math.min(1, q * 8) * Math.min(1, (1 - q) * 5) }));
    }
    if (s >= 4) for (let i = 0; i < (s === 4 ? 70 : 40); i++) { const q = (t / 1000 + rnd(i)) % 1, x = 3.2 + rnd(i + 9) * 5.2, z = 8.6 - q * 7.4; out.push(egg(x - q * 0.3, 2.4 - rnd(i + 70) * 0.8, z, 0.1, 0.1, 0.3, "#1c7fe0", { al: 0.95 })); }
    if (C && C.k! > 0.03) out.push(...cloud(C.x!, 0.6, C.z!, C.k!, C.dark, C.al));
    if (D) out.push(ball(D.x!, D.y! + 0.6, D.z! + wave(t, 380) * 0.1, 0.62, s === 1 ? "#f2faff" : "#58bdfb", { face: DROP(s === 1 ? "#f2faff" : undefined), al: s === 1 ? Math.max(0.5, 1 - e * 0.2) : 1, soft: true }));
    return out;
  },
  over(g, P, u, s, _e, t) {
    const w = u * 0.17;
    if (s === 1) for (const x of [-8.4, -1.6]) arrow(g, [P(x, 3, 2), P(x + (SEA - x) * 0.1, 3, 5), P(x + (SEA - x) * 0.25, 3, 7.6)], w, "#ffffffee", t / 60);
    if (s === 5) {
      arrow(g, [P(-8.8, 3, 1.8), P(-8.8, 3, 6), P(-7.4, 3, 8.6)], w, "#fff", t / 60), arrow(g, [P(-3.4, 2, 11.2), P(0, 2, 12.1), P(3, 2, 11.2)], w, "#fff", t / 60);
      arrow(g, [P(9.6, 3, 8), P(10, 3, 5), P(9.4, 3, 2.6)], w, "#fff", t / 60);
      for (const [k, c] of [[1.9, "#1c5fae"], [1, "#ffffff"]] as const) arrow(g, [P(8.4, 2.1, 1.1), P(4, 2.1, 1.1), P(0.4, 2.1, 1)], w * k, c, k > 1 ? undefined : t / 60);
    }
  },
  tags: (s) => [[{ t: "Sea", at: [-7, 3.9, -0.3] }], [{ t: "Water vapour", at: [SEA + 5, 2, 7.4] }], [{ t: "Cloud", at: [SEA, 2, 7.2] }], [{ t: "Heavy cloud", at: [HILL - 5, 2, 9.4] }], [{ t: "Rain", at: [HILL - 4.6, 2, 5.6] }], [{ t: "River", at: [5, 3.9, -0.2] }, { t: "Sea", at: [-7, 3.9, -0.3] }]][s] as Array<{ t: string; at: V3 }>,
};

/* ================= is it alive? ================= */
const robot = (x: number, z: number, t: number, s: number): Solid[] => {
  const go = s === 5 ? wave(t, 240) * 0.14 : 0, lit = Math.floor(t / 500) % 2 ? "#6ee7ff" : "#c9f6ff";
  return [
    box(x - 0.8, 0.3 + go, z, 0.55, 0.8, 0.7, "#5b6b78", { sh: true }), box(x + 0.25, 0.3 - go, z, 0.55, 0.8, 0.7, "#5b6b78", { sh: true }),
    box(x - 1.05, 0, z + 0.7, 2.1, 1.3, 1.6, "#7fa0b3", { front(g, w, h) {
      const p = s === 5 ? 1 : 0; g.fillStyle = p ? "#ffd44f" : "#dfe8ee", g.beginPath(), g.roundRect(0.35, 0.35, w - 0.9, 0.8, 0.12), g.fill(), g.fillRect(w - 0.55, 0.6, 0.14, 0.3);
      g.fillStyle = "#2fae5f", g.fillRect(0.47, 0.48, (w - 1.14) * (p ? 0.4 + 0.3 * wave(t, 700) : 0.9), 0.54); g.fillStyle = "#fff", g.fillRect(0.3, h - 0.25, w - 0.6, 0.08);
    } }),
    box(x - 1.45, 0.3, z + 0.95 + go, 0.36, 0.6, 1.2, "#6f8b9b"), box(x + 1.09, 0.3, z + 0.95 - go, 0.36, 0.6, 1.2, "#6f8b9b"),
    box(x - 0.85, 0.1, z + 2.34, 1.7, 1.1, 1.2, "#a9bfcc", { front(g, w, h) { g.fillStyle = "#24343f", g.beginPath(), g.roundRect(0.18, 0.2, w - 0.36, 0.55, 0.16), g.fill(); g.fillStyle = lit; for (const p of [0.34, 0.66]) g.beginPath(), g.arc(w * p, 0.47, 0.15, 0, 7), g.fill(); g.fillStyle = "#5b6b78", g.fillRect(w * 0.3, h - 0.28, w * 0.4, 0.1); } }),
    box(x - 0.06, 0.6, z + 3.54, 0.12, 0.12, 0.45, "#5b6b78"), ball(x, 0.66, z + 4.15, 0.2, "#ef4d78"),
  ];
};
const living: Scene = {
  sky: ["#8fd6ff", "#effbe2"], yaw: 0.36, pitch: 0.5, w: 16, d: 8.5, c: GRASS, grid: "rgba(255,255,255,.12)", tall: 7,
  state: (s) => ({ dog: { k: s < 2 ? 1 : 1.75, dur: 1800 }, pups: { k: s >= 4 ? 0.62 : 0, z: 0, arc: 0.8 }, food: { al: s === 1 ? 1 : 0, z: 0 }, plant: { k: s === 6 ? 1 : 0, dur: 2600 } }),
  parts(now, t, s) {
    const nod = s === 1 ? clamp(wave(t, 260)) : 0, puff = s === 3 ? wave(t, 620) : 0, k = now.dog?.k ?? 1, out: Solid[] = [
      ...pet("dog", -4.2, -0.6, 0, k, t, { nod, puff }), ...robot(s === 6 ? 5.6 : 4.4, 0, t, s), ...tree(-7, -3, 0, 1.3), ...tree(6.8, -3.2, 0, 1.1),
    ];
    if (now.food) for (const [x, c, b] of [[-5.3, "#e8574a", "#8a4a1c"], [-2.9, "#3f7fe0", "#8fd3ff"]] as const) out.push(tube(x, 1.9, 0, 0.72, 0.42, c, { sh: true, al: now.food.al }), tube(x, 1.9, 0.42, 0.56, 0.08, b, { al: now.food.al }));
    const p = now.pups?.k ?? 0;
    if (p > 0.02) out.push(...pet("dog", -6.3, 2.2, now.pups!.z!, p, t + 90), ...pet("dog", -1.4, 2.4, now.pups!.z!, p, t + 200));
    // breath: in and out
    if (s === 3) for (let i = 0; i < 9; i++) { const q = (t / 1950 + i * 0.05) % 1; if (q < 0.55) out.push(ball(-3.4 + q * 5 + i * 0.05, 1.4, 2.9 + (i % 3) * 0.28 - 0.3 + q * 0.6, 0.14 + q * 0.14, "#ffffff", { al: 0.9 * (1 - q / 0.55) })); }
    const g = now.plant?.k ?? 0;
    if (g > 0.02) {
      out.push(tube(1.4, 1, 0, 0.95, 1.1, "#d9713c", { sh: true, r2: 1.2 }), tube(1.4, 1, 1.1, 1.02, 0.1, "#6f4526"), tube(1.4, 1, 1.2, 0.12, 2.4 * g, "#3f9a3c"), egg(1.4 - 0.65 * g, 1, 1.9 + g * 0.4, 0.6 * g, 0.3, 0.26 * g, "#58b947"), egg(1.4 + 0.65 * g, 1, 2.3 + g * 0.4, 0.6 * g, 0.3, 0.26 * g, "#58b947"), flower(1.4, 1.2, 1.3 + 2.7 * g, g * 0.75, "#ee6fb4"));
      for (let i = 0; i < 8; i++) { const q = (t / 900 + i / 8) % 1; out.push(egg(1.4 + (rnd(i) - 0.5) * 1.6, 1.5, 6 - q * 4.6, 0.09, 0.09, 0.22, "#2c8fe8", { al: 0.9 * (1 - q) })); }
    }
    return out;
  },
  over(g, P, u, s) { if (s === 5) mark(g, P(-4.2, 0, 6.3), u * 0.62, true), mark(g, P(4.4, 0, 5.9), u * 0.62, false); if (s === 6) mark(g, P(-4.2, 0, 6.3), u * 0.62, true), mark(g, P(1.4, 1, 6.6), u * 0.62, true); },
  tags: (s) => [[{ t: "Alive", at: [-4.2, 0, 4.3] }, { t: "Not alive", at: [4.4, 0, 5.4] }], [{ t: "Food", at: [-5.7, 4, 0] }, { t: "Water", at: [-2.4, 4, 0] }], [], [], [], [{ t: "Battery", at: [4.4, 3.2, 0] }], []][s] as Array<{ t: string; at: V3 }>,
};

/* ================= how a bean grows: a block of soil that is cut open ================= */
const G0 = 5.4;
const seed: Scene = {
  sky: ["#8fd8ff", "#eafbe4"], yaw: 0.3, pitch: 0.34, w: 13.5, d: 6.5, c: "#c9a06a", tall: 13.8,
  state: (s) => ({ v: { root: [0, 0.03, 1, 1, 1, 1, 1][s]!, shoot: [0, 0, 0, 0.42, 0.72, 1, 1][s]!, leaf: [0, 0, 0, 0.12, 1, 1, 1][s]!, flower: s === 5 ? 1 : 0, pod: s === 6 ? 1 : 0, bean: s ? 1.25 : 1, empty: s >= 5 ? 1 : 0, dur: 2600 }, cloud: { x: s === 1 ? 0 : -11, al: s === 1 ? 1 : 0, dur: 1300 }, sun: { k: s >= 4 ? 1.25 : 0.9, z: 10.6 }, bee: { x: s === 5 ? 1.7 : 9, z: s === 5 ? 11 : 12, al: s === 5 ? 1 : 0, dur: 2600, delay: 1200 } }),
  parts(now, t, s) {
    const v = now.v ?? {}, H = 5.6 * (v.shoot ?? 0), top = G0 + H, L = v.leaf ?? 0, out: Solid[] = [
      box(-6, -2.6, 0, 12, 5, G0 - 0.5, "#95603a", { front(g, w, h) {
        const bx = w / 2, by = 1.5;
        g.fillStyle = "#7d4e2d"; for (let i = 0; i < 16; i++) g.beginPath(), g.ellipse(rnd(i) * w, 0.6 + rnd(i + 30) * h, 0.2 + rnd(i + 60) * 0.22, 0.14 + rnd(i + 90) * 0.1, 0, 0, 7), g.fill();
        // roots grow down
        const r = v.root ?? 0; g.strokeStyle = "#f7e2b8", (g.lineCap = "round");
        for (const [dx, dy, wd, from] of [[0.15, 2.9, 0.26, 0], [-1.7, 2.2, 0.15, 0.35], [1.8, 2, 0.15, 0.4], [-0.9, 2.7, 0.12, 0.55], [1, 2.8, 0.12, 0.6]] as const) { const q = clamp((r - from) / (1 - from)); if (q > 0.01) (g.lineWidth = wd), g.beginPath(), g.moveTo(bx, by + 0.3), g.quadraticCurveTo(bx + dx * q * 0.2, by + dy * q * 0.6, bx + dx * q, by + 0.3 + dy * q), g.stroke(); }
        if (s === 2 || s === 4) { g.fillStyle = "#58bdfb"; for (let i = 0; i < 6; i++) { const q = 1 - ((t / 2200 + i / 6) % 1); g.beginPath(), g.arc(bx + 0.15 * q, by + 0.4 + 2.7 * q, 0.13, 0, 7), g.fill(); } }
        // the way up through the soil
        const up = clamp((v.shoot ?? 0) * 4); if (up > 0.02) g.strokeStyle = "#7fce5b", (g.lineWidth = 0.3), g.beginPath(), g.moveTo(bx, by), g.lineTo(bx, by - by * up), g.stroke();
        // the bean
        const k = v.bean ?? 1, open = clamp((v.shoot ?? 0) * 3); g.globalAlpha = 1 - 0.75 * (v.empty ?? 0);
        g.fillStyle = "#f2c078", (g.strokeStyle = "#a4622a"), (g.lineWidth = 0.08);
        for (const d of [-1, 1]) g.beginPath(), g.ellipse(bx + d * open * 0.3, by, (open ? 0.42 : 0.72) * k, 0.46 * k, d * open * 0.5, 0, 7), g.fill(), g.stroke();
        if (s < 3) { g.strokeStyle = INK, (g.lineWidth = 0.07), g.beginPath(); for (const d of [-0.28, 0.28]) s ? (g.moveTo(bx + d + 0.09, by - 0.06), g.arc(bx + d, by - 0.06, 0.09, 0, 7)) : (g.moveTo(bx + d - 0.13, by - 0.05), g.quadraticCurveTo(bx + d, by + 0.08, bx + d + 0.13, by - 0.05)); g.moveTo(bx - 0.13, by + 0.17), g.quadraticCurveTo(bx, by + 0.28, bx + 0.13, by + 0.17), g.stroke(); }
        if (!s) { g.fillStyle = "#fff", (g.textAlign = "center"); for (let i = 0; i < 3; i++) { const q = (t / 2600 + i / 3) % 1; g.globalAlpha = Math.sin(q * 3.14), (g.font = `700 ${0.45 + q * 0.4}px sans-serif`), g.fillText("z", bx + 0.8 + q * 0.9, by - 0.3 - q * 0.8); } }
        g.globalAlpha = 1;
      } }),
      box(-6, -2.6, G0 - 0.5, 12, 5, 0.5, GRASS),
    ];
    const Y = 1.9;
    if (now.sun) out.push(sun(-6.4, -2, now.sun.z!, now.sun.k!, t));
    if (now.cloud && now.cloud.al! > 0.03) {
      out.push(...cloud(now.cloud.x!, 0, 11.2, 1.25, 0.6, now.cloud.al));
      if (s === 1) for (let i = 0; i < 44; i++) { const q = (t / 1000 + rnd(i)) % 1; out.push(egg(-2.4 + rnd(i + 5) * 4.8, 1.4 + rnd(i + 8), 10 - q * 4.7, 0.1, 0.1, 0.28, "#1c7fe0")); }
    }
    if (H > 0.05) out.push(tube(0, Y, G0, 0.2, H, "#4fae42"));
    if (H > 0.5) for (const [i, [z, d, k]] of ([[0.34, -1, 1.15], [0.5, 1, 1.2], [0.75, -1, 0.85]] as const).entries()) { const q = clamp(L * 1.3 - i * 0.12) * k; if (q > 0.03 && H * z > 0.2) out.push(egg(d * 1.35 * q, Y, G0 + H * z + 0.35 * q, 1.3 * q, 0.55 * q, 0.3 * q, i % 2 ? "#5cc04b" : "#4fb046")); }
    // sunlight and air go into the leaves
    if (s === 4) for (let i = 0; i < 18; i++) { const q = (t / 1900 + i / 18) % 1; out.push(ball(-5.2 + q * (4.2 + (i % 3)), 0.4 + q * 1.4, 10.1 - q * (2.6 + (i % 3) * 0.7), 0.17, "#ffd21f", { al: Math.sin(q * 3.14) })); }
    if ((v.flower ?? 0) > 0.02) out.push(flower(0, Y + 0.4, top + 0.5, 1.35 * v.flower!, "#ee6fb4"));
    if (now.bee && now.bee.al! > 0.03) out.push(...bee(now.bee.x! + wave(t, 500) * 0.2, 2.6, now.bee.z! + wave(t, 300) * 0.2, 0.95, t, { al: now.bee.al }));
    const p = v.pod ?? 0;
    if (p > 0.02) for (const [x, z] of [[-1, 0.62], [1, 0.8], [0.1, 1]] as const) out.push(egg(x * 1.1, Y + 0.5, G0 + H * z - 0.9 * p, 0.42 * p, 0.3, 1.15 * p, "#7ccc5a", { face(g, X, Yy, R) { g.fillStyle = "#c4f0a6"; for (const d of [-1.3, 0, 1.3]) g.beginPath(), g.arc(X, Yy + d * R * 1.1, R * 0.5, 0, 7), g.fill(); } }));
    if (p > 0.6) for (const x of [-3.2, 3.4]) out.push(egg(x, 1.6, G0 + 0.32, 0.55, 0.4, 0.34, "#f2c078", { sh: true, on: G0, face: smile(INK, 0.9) }));
    return out;
  },
  tags: (s) => [[{ t: "Bean seed", at: [-3.4, 2.4, 3.8] }], [{ t: "Rain", at: [4, 2, 8.4] }], [{ t: "Root", at: [3.3, 2.4, 1.3] }], [{ t: "Shoot", at: [2, 2, 7.4] }], [{ t: "Leaf", at: [3.4, 2, 8.6] }, { t: "Sunlight", at: [-4.2, 2, 7.6] }], [{ t: "Flower", at: [-3.1, 2, 11.4] }], [{ t: "Pods", at: [3.2, 2, 9.8] }, { t: "New beans", at: [3.6, 2.6, 4.2] }]][s] as Array<{ t: string; at: V3 }>,
};

/* ================= the butterfly ================= */
const wings = (x: number, y: number, z: number, k: number, open: number, al = 1): Solid[] => k < 0.03 ? [] : [
  card(x - 2.2 * k, y, z - 1.9 * k, 4.4 * k, 3.9 * k, (g) => {
    g.scale(k, k), g.translate(2.2, 1.9), (g.lineWidth = 0.09), (g.strokeStyle = "#5a2c0c");
    for (const d of [-1, 1]) {
      g.save(), g.scale(d * open, 1);
      for (const [cx, cy, a, b, r, c] of [[1.05, 0.85, 0.85, 0.72, 0.5, "#ffb01f"], [1.15, -0.55, 1.1, 0.85, -0.5, "#f58220"]] as const) g.fillStyle = c, g.beginPath(), g.ellipse(cx, cy, a, b, r, 0, 7), g.fill(), g.stroke();
      g.fillStyle = "#fff3c4"; for (const [cx, cy, r] of [[1.55, -0.85, 0.2], [0.85, -0.4, 0.26], [1.15, 0.95, 0.24]] as const) g.beginPath(), g.arc(cx, cy, r, 0, 7), g.fill();
      g.restore();
    }
    g.strokeStyle = "#4a2810", (g.lineWidth = 0.07), g.beginPath(), g.moveTo(-0.06, -1), g.quadraticCurveTo(-0.2, -1.5, -0.5, -1.6), g.moveTo(0.06, -1), g.quadraticCurveTo(0.2, -1.5, 0.5, -1.6), g.stroke();
  }, { al }),
  egg(x, y + 0.14, z, 0.17 * k, 0.12, 0.85 * k, "#5a3214", { al }), ball(x, y + 0.2, z + 0.95 * k, 0.25 * k, "#5a3214", { al, face: smile("#fff", 1.2) }),
];
const butterfly: Scene = {
  sky: ["#a5e0fb", "#f0fbe0"], yaw: 0.28, pitch: 0.42, w: 15, d: 7, c: GRASS, tall: 11,
  state: (s) => ({ egg: { k: s === 0 ? 1 : 0, dur: s ? 500 : 900, delay: s ? 0 : 1300 }, mum: { x: s ? -9 : -1.6, z: s ? 11 : 5.9, al: s ? 0 : 1, dur: 1500 }, cat: { x: [-2.4, -2.4, -0.8, 3.6][Math.min(s, 3)]!, z: [4, 4, 4, 7.4][Math.min(s, 3)]!, k: [0, 0.6, 1.25, 0][Math.min(s, 3)]!, dur: s === 2 ? 3600 : 1300 }, bite: { q: s >= 2 ? 1 : 0, dur: 4200 }, case: { k: s === 3 || s === 4 ? 1 : s === 5 ? 0.98 : 0, delay: s === 3 ? 1100 : 0, dur: 1100, al: s === 5 ? 0.45 : s === 4 ? 0.8 : 1 }, new: { k: s >= 5 ? 1.15 : 0, x: 3.6, y: 1.2, z: s === 5 ? 5.4 : 6, dur: s === 5 ? 2600 : 900, delay: s === 5 ? 700 : 0 } }),
  parts(now, t, s, e) {
    const bite = now.bite?.q ?? 0, out: Solid[] = [
      // the plant with its big leaf
      pipe([[-6.2, 0, 0], [-6, 0, 2], [-5, 0, 3.4]], 0.24, "#4fae42"),
      egg(-1.6, 0.2, 3.35, 4.1, 1.7, 0.34, "#58b947", { face(g, X, Y, R) {
        g.strokeStyle = "#3b8f38", (g.lineWidth = R * 0.02), g.beginPath(), g.moveTo(X - R * 0.94, Y), g.lineTo(X + R * 0.9, Y); for (const x of [-0.6, -0.25, 0.1, 0.45]) g.moveTo(X + x * R, Y), g.lineTo(X + (x + 0.2) * R, Y - R * 0.14), g.moveTo(X + x * R, Y), g.lineTo(X + (x + 0.2) * R, Y + R * 0.14); g.stroke();
        // bites: real holes, the sky shows through
        g.save(), (g.globalCompositeOperation = "destination-out"), g.beginPath();
        for (const [i, [x, y, r]] of ([[0.98, -0.02, 0.2], [0.62, 0.2, 0.17], [0.7, -0.17, 0.13], [0.3, 0.24, 0.12]] as const).entries()) { const q = clamp(bite * 4 - i); if (q > 0.02) g.moveTo(X + x * R + r * R * q, Y + y * R), g.arc(X + x * R, Y + y * R, r * R * q, 0, 7); }
        g.fill(), g.restore();
      } }),
      // the branch with the twig
      pipe([[7.2, -1, 0], [7.1, -1, 5], [6.6, -1, 9.2]], 0.42, "#8a5a34"), pipe([[6.9, -0.8, 8.6], [5, -0.4, 9], [2.8, 0, 8.8]], 0.2, "#8a5a34"), egg(5.6, -0.3, 9.6, 0.8, 0.4, 0.3, "#58b947"), egg(7.4, -0.6, 9.9, 0.9, 0.5, 0.36, "#4fb046"),
      tube(-6.4, 2.5, 0, 0.09, 1.6, "#3f9a3c"), flower(-6.4, 2.6, 2, 0.75, "#ee6fb4"), tube(0.2, 2.6, 0, 0.09, 1, "#3f9a3c"), flower(0.2, 2.7, 1.4, 0.66, "#8f6bf0"), tube(5.2, 2.5, 0, 0.09, 1.5, "#3f9a3c"), flower(5.2, 2.6, 1.9, 0.75, "#ff7a59"),
    ];
    const E = now.egg?.k ?? 0;
    if (E > 0.02) out.push(egg(-2.6, 1, 3.95, 0.27 * E, 0.24 * E, 0.36 * E, "#fffbe6"));
    if (now.mum && now.mum.al! > 0.03) out.push(...wings(now.mum.x!, 0.9, now.mum.z! + wave(t, 420) * 0.14, 0.85, 0.35 + 0.65 * Math.abs(wave(t, 190)), now.mum.al));
    const C = now.cat, k = C?.k ?? 0;
    if (C && k > 0.03) {
      const walk = s === 2 ? wave(t, 700) * 0.4 : 0;
      for (let i = 0; i < 6; i++) { const b = i * 0.62 * k, r = (i ? 0.44 : 0.58) * k; out.push(ball(C.x! + walk - b, 1.1, C.z! + r * 0.7 + Math.abs(wave(t, 210, i * 0.8)) * 0.24 * k, r, i % 2 ? "#a5d84c" : "#7cc242", i ? {} : { face(g, X, Y, R) { smile(INK, 1.4)(g, X, Y, R); g.strokeStyle = "#2c6b34", (g.lineWidth = R * 0.13), g.beginPath(), g.moveTo(X - R * 0.3, Y - R * 0.9), g.lineTo(X - R * 0.55, Y - R * 1.5), g.moveTo(X + R * 0.3, Y - R * 0.9), g.lineTo(X + R * 0.55, Y - R * 1.5), g.stroke(); } })); }
    }
    const c = now.case;
    if (c && c.k! > 0.03) {
      const sway = s === 4 ? wave(t, 260) * 0.12 : 0;
      out.push(egg(3.6 + sway, 0.2, 8.7 - 1.45 * c.k!, 0.72 * c.k!, 0.6 * c.k!, 1.5 * c.k!, "#7fbf5b", { al: c.al, face(g, X, Y, R) {
        g.strokeStyle = "#4f8f3a", (g.lineWidth = R * 0.1), g.beginPath(); for (const y of [-0.7, 0, 0.7, 1.3]) g.moveTo(X - R * 0.8, Y + y * R - R * 0.1), g.quadraticCurveTo(X, Y + y * R + R * 0.25, X + R * 0.8, Y + y * R - R * 0.1); g.stroke();
        if (s === 4) { g.globalAlpha = 0.75 + 0.25 * wave(t, 500); for (const d of [-1, 1]) g.fillStyle = "#f58220", g.beginPath(), g.ellipse(X + d * R * 0.4, Y - R * 0.35, R * 0.4, R * 0.75, d * 0.35, 0, 7), g.fill(), (g.fillStyle = "#ffb01f"), g.beginPath(), g.ellipse(X + d * R * 0.34, Y + R * 0.7, R * 0.32, R * 0.55, -d * 0.25, 0, 7), g.fill(); g.fillStyle = "#4a2810", g.beginPath(), g.ellipse(X, Y + R * 0.1, R * 0.12, R * 1.05, 0, 0, 7), g.fill(); g.globalAlpha = 1; }
      } }));
    }
    const n = now.new;
    if (n && n.k! > 0.03) { const f = s === 6 ? e * 0.7 : 0, x = s === 6 ? 3.6 - 3.6 * (1 - Math.cos(f)) : n.x!, z = s === 6 ? n.z! + Math.sin(f * 2) * 1.6 : n.z!; out.push(...wings(clamp((x + 6) / 12) * 12 - 6, 1.9, z, n.k!, s === 5 ? clamp((e - 1.4) / 2.4) * (0.85 + 0.15 * wave(t, 300)) + 0.12 : 0.3 + 0.7 * Math.abs(wave(t, 150)))); }
    return out;
  },
  tags: (s) => [[{ t: "Egg", at: [-4, 2, 5] }], [{ t: "Caterpillar", at: [-2.6, 2, 6] }], [{ t: "Eating a lot", at: [-2, 2, 6.6] }], [{ t: "Chrysalis", at: [0.2, 1, 7.4] }], [{ t: "Wings are growing", at: [-0.8, 1, 7.4] }], [{ t: "Butterfly", at: [-0.2, 1, 7.6] }], []][s] as Array<{ t: string; at: V3 }>,
};

/* ================= where does my food go? ================= */
const GULLET: V3[] = [[0, 1, 10.6], [0, 1, 9.8], [0, 1, 8.8], [0.5, 1, 7.9]];
const SMALL: V3[] = [[0.5, 1.1, 6.3], [-0.6, 1.1, 6], [-1.3, 1.1, 5.6], [0, 1.1, 5.35], [1.3, 1.1, 5.1], [0, 1.1, 4.8], [-1.3, 1.1, 4.5], [0, 1.1, 4.25], [1.2, 1.1, 4], [0, 1.1, 3.75], [-1.2, 1.1, 3.6]];
const LARGE: V3[] = [[-2, 1, 3.5], [-2.1, 1, 4.6], [-2.1, 1, 6.2], [-1.5, 1, 6.7], [0, 1, 6.75], [1.6, 1, 6.7], [2.1, 1, 6.1], [2.1, 1, 4.4], [1.9, 1, 3.2], [0.8, 1, 2.8], [0.1, 1, 2.5], [0, 1, 1.6]];
const along = (p: V3[], q: number): V3 => { const f = clamp(q) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(f)), k = f - i; return [0, 1, 2].map((a) => p[i]![a]! + (p[i + 1]![a]! - p[i]![a]!) * k) as V3; };
const food: Scene = {
  sky: ["#bfe9ff", "#fff3d9"], yaw: 0.22, pitch: 0.3, w: 14.5, d: 6, c: "#ffb469", tall: 14.6,
  state: (s) => ({ apple: { x: s ? 0.4 : 4.4, z: s ? 11.7 : 9.4, k: s ? 0 : 1.15, dur: 1500, delay: s ? 0 : 300 }, wc: { al: s === 5 ? 1 : 0 } }),
  parts(now, t, s, e) {
    const body = (flat?: string) => (g: G) => {
      const skin = "#f6cba0", f = (c: string, d: () => void) => { g.fillStyle = flat ?? c, g.beginPath(), d(), g.fill(); };
      g.translate(5, 0);
      f("#e9b583", () => { g.roundRect(-4.4, 5.2, 1.5, 5.2, 0.75), g.roundRect(2.9, 5.2, 1.5, 5.2, 0.75); });
      f("#4a78c9", () => { g.roundRect(-2.6, 11.4, 2.3, 3, 0.4), g.roundRect(0.3, 11.4, 2.3, 3, 0.4); });
      f("#ffe9cf", () => g.roundRect(-3.1, 4.7, 6.2, 8.2, 1.4));
      f(skin, () => g.roundRect(-0.8, 3.9, 1.6, 1.4, 0.3)), f(skin, () => { g.arc(0, 2.5, 2.3, 0, 7), g.moveTo(-1.8, 2.7), g.arc(-2.3, 2.7, 0.5, 0, 7), g.moveTo(2.8, 2.7), g.arc(2.3, 2.7, 0.5, 0, 7); });
      f("#4a2a18", () => { g.arc(0, 2.35, 2.36, Math.PI, 0), g.quadraticCurveTo(1.6, 0.9, 0, 1.1), g.quadraticCurveTo(-1.6, 0.9, -2.36, 2.35); });
      f(INK, () => { g.arc(-0.85, 2.35, 0.2, 0, 7), g.moveTo(1.05, 2.35), g.arc(0.85, 2.35, 0.2, 0, 7); }), f("#f59a7b88", () => { g.arc(-1.45, 3, 0.32, 0, 7), g.moveTo(1.77, 3), g.arc(1.45, 3, 0.32, 0, 7); });
      const open = s === 0 ? 0.5 : s === 1 ? 0.28 + 0.24 * Math.abs(wave(t, 190)) : 0.12;
      f("#8f2317", () => g.ellipse(0, 3.45, 0.85, open + 0.06, 0, 0, 7)), f("#fff", () => { g.rect(-0.6, 3.4 - open, 1.2, 0.17), g.rect(-0.5, 3.36 + open, 1, 0.14); });
    };
    const dim = (n: number) => (s === n ? 1 : s === 0 ? 0.5 : 0.42), glow = (n: number, c: string) => (s === n && wave(t, 260) > 0 ? mix(c, "#ffffff", 0.28) : c), sq = s === 3 ? wave(t, 300) * 0.16 : 0;
    const out: Solid[] = [
      ...[-0.9, -0.72, -0.54, -0.36, -0.18].map((y) => card(-5, y, 0, 10, 14.4, body("#c48a5a"))), card(-5, 0, 0, 10, 14.4, body()),
      pipe(LARGE, 0.44, glow(5, "#c97f6d"), { al: dim(5) }), pipe(SMALL, 0.27, glow(4, "#f08fae"), { al: dim(4), y: 1.5 }), pipe(GULLET, 0.33, glow(2, "#e07a70"), { al: dim(2) }),
      egg(1, 1.4, 7.4, 1.35 + sq, 0.7, 0.95 - sq, glow(3, "#e2675d"), { al: dim(3), face(g, X, Y, R) { if (s === 3) { g.fillStyle = "#ffe07a"; for (let i = 0; i < 7; i++) { const a = t / 500 + i * 0.9; g.beginPath(), g.arc(X + Math.cos(a) * R * (0.25 + 0.07 * i), Y + Math.sin(a * 1.2) * R * 0.38, R * 0.1, 0, 7), g.fill(); } } } }),
      box(4.6, -0.6, 0, 1.8, 1.2, 1.2, "#f4f8fb", { al: now.wc?.al }), tube(5.5, 1.2, 0, 0.85, 1.3, "#ffffff", { al: now.wc?.al, r2: 1.15 }), box(4.7, -0.7, 1.2, 1.6, 0.5, 1.5, "#e3edf3", { al: now.wc?.al }),
    ];
    const A = now.apple;
    if (A && A.k! > 0.03) out.push(ball(A.x!, 2, A.z!, A.k!, "#e2392d", { face(g, X, Y, R) { g.strokeStyle = "#6b4a2a", (g.lineWidth = R * 0.14), g.beginPath(), g.moveTo(X, Y - R * 0.85), g.lineTo(X + R * 0.12, Y - R * 1.35), g.stroke(), (g.fillStyle = "#58b947"), g.beginPath(), g.ellipse(X + R * 0.45, Y - R * 1.15, R * 0.36, R * 0.16, -0.4, 0, 7), g.fill(); } }));
    const bit = (p: V3, r: number, c: string, i: number) => out.push(ball(p[0], 2, p[2], r, c, { al: 1, y: 1.9 + i * 0.001 }));
    if (s === 1) for (let i = 0; i < 7; i++) bit([(rnd(i) - 0.5) * 1.1, 0, 11.6 + 0.2 * wave(t, 150, i * 2)], 0.15, i % 2 ? "#e2392d" : "#ffe9a8", i);
    if (s === 2) for (let i = 0; i < 6; i++) bit(along(GULLET, ((e / 2.4) % 1) - i * 0.045), 0.2, i % 2 ? "#e2392d" : "#ffe9a8", i);
    if (s === 4) for (let i = 0; i < 16; i++) { const q = (e / 7 + i / 16) % 1, p = along(SMALL, q); bit(p, 0.15, "#ffe07a", i); if (i % 2) { const h = (t / 1500 + rnd(i)) % 1, m = along(SMALL, rnd(i + 3)); out.push(ball(m[0] + (rnd(i) > 0.5 ? 1 : -1) * h * 3.6, 2.2, m[2] + h * 1.4, 0.2, "#ffc21f", { al: 1 - h, face(g, X, Y, R) { g.fillStyle = "#fff", g.beginPath(), g.arc(X - R * 0.2, Y - R * 0.2, R * 0.35, 0, 7), g.fill(); } })); } }
    if (s === 5) for (let i = 0; i < 9; i++) bit(along(LARGE, (e / 7 + i / 9) % 1), 0.22, "#8a5a34", i);
    return out;
  },
  over(g, P, u, s, _e, t) { if (s === 5) arrow(g, [P(1, 2.6, 1.3), P(2.4, 2.6, 0.9), P(3.5, 2.6, 1.7)], u * 0.14, "#8a5a34", t / 60); },
  tags: (s) => [[{ t: "Apple", at: [4.4, 2, 7.4] }], [{ t: "Teeth", at: [4, 2, 11] }], [{ t: "Food pipe", at: [4.4, 2, 9.4] }], [{ t: "Stomach", at: [5, 2, 7.6] }], [{ t: "Small intestine", at: [5, 2, 3.4] }], [{ t: "Large intestine", at: [-4.6, 2, 7.6] }, { t: "Toilet", at: [5.5, 2, 3.6] }]][s] as Array<{ t: string; at: V3 }>,
};

/* ================= day and night: seen from above ================= */
const TAU = Math.PI * 2;
const day: Scene = {
  sky: ["#141b4d", "#3b3f92"], yaw: 0, pitch: 1.0, w: 19, d: 13.6, c: "#232c6e", tall: 4,
  state: (s) => ({ earth: { a: [0.35, 0, 0, Math.PI, TAU, TAU][s]!, dur: s === 3 || s === 4 ? 4200 : 1200 } }),
  parts(now, t, s, e) {
    const a = (now.earth?.a ?? 0) + (s === 5 ? e * 0.55 : 0), out: Solid[] = [];
    for (let i = 0; i < 26; i++) out.push(ball(-9 + rnd(i) * 18, -6 + rnd(i + 40) * 12, 0.05, 0.05 + 0.05 * rnd(i + 80), "#ffffff", { al: 0.45 + 0.4 * wave(t, 700, i) }));
    out.push(sun(-6.6, -1.4, 2, 1.75, t));
    for (let i = 0; i < 27; i++) { const q = (t / 1900 + i / 27) % 1; out.push(ball(-4 + q * 3.6, -1.4 + (i % 3 - 1) * (1 + q * 1.2), 2, 0.13, "#ffd21f", { al: Math.sin(q * 3.14) })); }
    out.push(ball(3.6, -1.4, 2, 3.8, "#3b9df0", { face(g, X, Y, R) {
      g.save(), g.beginPath(), g.arc(X, Y, R, 0, 7), g.clip(), g.translate(X, Y);
      // the land turns; the shadow stays where it is
      g.save(), g.rotate(-a), (g.fillStyle = "#63c24b");
      for (const [m, r, w, h] of [[2.7, 0.62, 0.36, 0.24], [3.5, 0.72, 0.26, 0.2], [1.2, 0.62, 0.42, 0.22], [0.2, 0.55, 0.3, 0.26], [5.3, 0.66, 0.36, 0.2]] as const) g.beginPath(), g.ellipse(Math.cos(m) * r * R, Math.sin(m) * r * R, w * R, h * R, m, 0, 7), g.fill();
      g.fillStyle = "#fff", g.beginPath(), g.arc(0, 0, R * 0.13, 0, 7), g.fill(), g.restore();
      const f = g.createLinearGradient(-R * 0.12, 0, R * 0.16, 0); f.addColorStop(0, "rgba(8,12,52,0)"), f.addColorStop(1, "rgba(8,12,52,.82)"), (g.fillStyle = f), g.fillRect(-R * 0.12, -R, R * 1.2, R * 2), g.restore();
      // our house stands on the edge and turns with the Earth
      const h = Math.PI - a, night = Math.cos(h) > 0.1, x = X + Math.cos(h) * R * 0.66, y = Y + Math.sin(h) * R * 0.66, k = R * 0.13;
      g.save(), g.translate(x, y), g.rotate(h + Math.PI / 2), g.scale(k, k), (g.lineJoin = "round"), (g.lineWidth = 0.14), (g.strokeStyle = "#fff");
      g.fillStyle = night ? "#8d86a8" : "#ffe9bd", g.beginPath(), g.rect(-1, -1.7, 2, 1.9), g.fill(), g.stroke(), (g.fillStyle = night ? "#8c2f38" : "#e2392d"), g.beginPath(), g.moveTo(-1.5, -1.6), g.lineTo(0, -3), g.lineTo(1.5, -1.6), g.closePath(), g.fill(), g.stroke();
      g.fillStyle = night ? "#ffe27a" : "#8a4a1c", g.fillRect(-0.36, -1, 0.72, 1.2), g.restore();
    } }));
    return out;
  },
  over(g, P, u, s, _e, t, now) {
    const [x, y] = P(3.6, -1.4, 2), R = 3.8 * u;
    if (s >= 3) { const q: Array<[number, number]> = []; for (let i = 0; i <= 8; i++) { const a = 5.4 - i * 0.56; q.push([x + Math.cos(a) * R * 0.34, y + Math.sin(a) * R * 0.34]); } arrow(g, q, u * 0.15, "#ffd44f"); }
    // what we see from our window
    const a = (now.earth?.a ?? 0) + (s === 5 ? _e * 0.55 : 0), light = clamp((Math.cos(a) + 0.25) / 0.5), w = 4.6 * u, h = 3.2 * u, [X, Y] = P(-4.6, 2.7, 0);
    // a line joins the window to the house on the Earth
    const at = Math.PI - a, hx = x + Math.cos(at) * R * 0.72, hy = y + Math.sin(at) * R * 0.72;
    g.strokeStyle = "#fff", (g.lineWidth = u * 0.09), g.beginPath(), g.arc(hx, hy, u * 0.95, 0, 7), g.stroke(), g.beginPath(), g.moveTo(X + w * 0.7, Y), g.lineTo(hx - (hx - X - w * 0.7) * 0.95 * u / Math.hypot(hx - X - w * 0.7, hy - Y), hy - (hy - Y) * 0.95 * u / Math.hypot(hx - X - w * 0.7, hy - Y)), g.stroke();
    g.save(), g.beginPath(), g.roundRect(X, Y, w, h, u * 0.4), g.clip(), (g.fillStyle = mix("#1b2352", "#8fd8ff", light)), g.fillRect(X, Y, w, h);
    g.fillStyle = "#fff", (g.globalAlpha = 1 - light); for (let i = 0; i < 12; i++) g.beginPath(), g.arc(X + rnd(i) * w, Y + rnd(i + 7) * h * 0.5, u * 0.05, 0, 7), g.fill();
    g.globalAlpha = 1, (g.fillStyle = "#ffd23f"); if (light > 0.02) g.beginPath(), g.arc(X + w * 0.78, Y + h * (1.1 - 0.85 * light), u * 0.45, 0, 7), g.fill();
    g.fillStyle = mix("#24503c", "#63bf52", light), g.fillRect(X, Y + h * 0.78, w, h * 0.3), (g.fillStyle = mix("#8d86a8", "#ffe9bd", light)), g.fillRect(X + w * 0.28, Y + h * 0.5, w * 0.34, h * 0.36), (g.fillStyle = mix("#8c2f38", "#e2392d", light)), g.beginPath(), g.moveTo(X + w * 0.22, Y + h * 0.52), g.lineTo(X + w * 0.45, Y + h * 0.26), g.lineTo(X + w * 0.68, Y + h * 0.52), g.fill();
    g.fillStyle = light < 0.5 ? "#ffe27a" : "#8a4a1c", g.fillRect(X + w * 0.4, Y + h * 0.62, w * 0.1, h * 0.24), g.restore();
    g.strokeStyle = "#fff", (g.lineWidth = Math.max(2, u * 0.09)), g.beginPath(), g.roundRect(X, Y, w, h, u * 0.4), g.stroke();
  },
  tags: (s) => [[{ t: "Sun", at: [-3.5, -5, 0.6], c: "#a85f00" }, { t: "Earth", at: [4.6, 4.6, 0.6] }], [{ t: "Day", at: [2.4, 4.4, 0.6], c: "#a85f00" }], [{ t: "Day", at: [2.4, 4.4, 0.6], c: "#a85f00" }, { t: "Night", at: [5.4, 4.4, 0.6], c: "#26307a" }], [{ t: "Good night!", at: [4.6, 4.6, 0.6], c: "#26307a" }], [{ t: "Good morning!", at: [4.6, 4.6, 0.6], c: "#a85f00" }], [{ t: "Day", at: [2.4, 4.4, 0.6], c: "#a85f00" }, { t: "Night", at: [5.4, 4.4, 0.6], c: "#26307a" }]][s] as Array<{ t: string; at: V3; c?: string }>,
};

/* ================= ice, water, vapour ================= */
const melt: Scene = {
  sky: ["#8cc9ea", "#fff1d6"], yaw: 0.26, pitch: 0.42, w: 18, d: 7.5, c: "#cf8f56", grid: "rgba(120,60,20,.16)", tall: 9,
  state: (s) => ({
    ice: { k: s === 0 || s === 5 ? 1 : s === 4 ? 1 : 0, dur: s === 1 || s === 4 ? 3600 : 900 }, pool: { k: s === 1 ? 1 : 0, dur: 3600 },
    glass: { al: s === 2 || s === 5 ? 1 : 0.35, q: s === 2 || s === 5 ? 1 : 0, dur: 2800 }, pot: { al: s === 3 || s === 5 ? 1 : 0.35, dur: 600 }, heat: { q: [0.12, 0.45, 0.5, 1, 0.05, 0.45][s]!, dur: 2600 }, frost: { al: s === 4 ? 1 : 0 },
  }),
  parts(now, t, s, e) {
    const out: Solid[] = [], I = now.ice?.k ?? 0, W = now.pool?.k ?? 0, F = now.frost?.al ?? 0, G = now.glass ?? {}, Po = now.pot ?? {};
    out.push(tube(-5.9, 0.6, 0, 2.3, 0.25, "#f7fbff", { sh: true }));
    if (W > 0.02) out.push(tube(-5.9, 0.6, 0.25, 2 * W, 0.12, "#4aa9ee", { soft: true, al: 0.9 }));
    if (I > 0.03) for (const [x, y, z] of [[-7.2, -0.5, 0], [-5.4, -0.6, 0], [-6.6, 1, 0], [-4.9, 0.9, 0], [-6.2, 0.1, 1.45]] as const) { const h = 1.4 * I, k = 1.4 * (0.55 + 0.45 * I); out.push(box(x, y, 0.37 + z * I, k, k, h, "#a9e2fb", { al: 0.9, front(g, w, H) { g.strokeStyle = "#fff", (g.lineWidth = 0.14), (g.lineCap = "round"), g.beginPath(), g.moveTo(0.25, H * 0.3), g.lineTo(0.25, H * 0.6), g.stroke(); if (z && (s === 0 || s === 4)) g.fillStyle = "#1b4a66", g.beginPath(), g.arc(w * 0.35, H * 0.45, 0.11, 0, 7), g.arc(w * 0.68, H * 0.45, 0.11, 0, 7), g.fill(); } })); }
    if (s === 1) for (let i = 0; i < 5; i++) { const q = (t / 1300 + i / 5) % 1; out.push(ball(-7 + i * 0.6, 2.2, 1 - q * 0.8, 0.12, "#4aa9ee", { al: 1 - q })); }
    if (F > 0.03) for (let i = 0; i < 12; i++) { const q = (t / 3800 + rnd(i)) % 1; out.push(ball(-8.4 + rnd(i + 4) * 5, 1 + rnd(i + 8) * 2, 4.9 - q * 4, 0.17, "#ffffff", { al: F * Math.sin(q * 3.14), face(g, X, Y, R) { g.strokeStyle = "#5fb7e8", (g.lineWidth = R * 0.35), g.beginPath(); for (let k = 0; k < 3; k++) { const a = k * 1.047 + q; g.moveTo(X - Math.cos(a) * R * 1.8, Y - Math.sin(a) * R * 1.8), g.lineTo(X + Math.cos(a) * R * 1.8, Y + Math.sin(a) * R * 1.8); } g.stroke(); } })); }
    if (F > 0.03) out.push(box(-8.7, -2.4, 0, 5.7, 0.4, 5.6, "#bfe6fb", { al: F, front(g, w, h) { g.fillStyle = "#e9f8ff", g.fillRect(0.3, 0.3, w - 0.6, h - 0.3); } }), box(-8.7, -2, 0, 0.4, 5.2, 5.6, "#a9d9f3", { al: F }), box(-8.7, -2.4, 5.6, 5.7, 5.6, 0.45, "#d3eefc", { al: F, front(g, w) { g.fillStyle = "#2f8fd0", g.beginPath(), g.arc(w - 0.6, 0.22, 0.12, 0, 7), g.fill(); } }));
    // the glass takes any amount of water, and the water takes its shape
    const q = (G.q ?? 0) * 2.9, a = G.al ?? 0;
    out.push(tube(0, 0.8, 0, 1.35, 0.14, "#cfe6f2", { sh: true, al: a }));
    if (q > 0.05) out.push(tube(0, 0.8, 0.14, 1.24, q, "#3fa3ee", { soft: true, al: a }));
    if (3.9 - q > 0.1) out.push(tube(0, 0.8, 0.14 + q, 1.35, 3.8 - q, "#dff3fc", { al: a * 0.38 }));
    if (s === 2 && e < 3) out.push(pipe([[-1.4, 0.8, 6.6], [-0.4, 0.8, 6.2], [0, 0.8, 3.6], [0, 0.8, 0.4 + q]], 0.2, "#3fa3ee"), tube(-2.2, 0.8, 6.1, 0.8, 1.6, "#f58a5b"));
    // the pot on the fire
    const p = Po.al ?? 0, hot = s === 3 || s === 5;
    out.push(box(4.3, -0.9, 0, 3.6, 3.4, 0.6, "#4a5560", { al: p, sh: true }));
    if (hot) for (let i = 0; i < 6; i++) out.push(egg(4.75 + i * 0.54, 2.2, 0.95 + 0.1 * wave(t, 90, i), 0.24, 0.12, 0.42 + 0.12 * wave(t, 110, i * 2), i % 2 ? "#ff9a1f" : "#ffc93c"));
    out.push(tube(6.1, 0.7, 1.05, 1.75, 2.1, "#d2453c", { al: p, top(g) { g.fillStyle = "#3fa3ee", g.beginPath(), g.arc(0, 0, 1.5, 0, 7), g.fill(); if (hot) { g.fillStyle = "#d8f0ff"; for (let i = 0; i < 9; i++) { const b = (t / 600 + rnd(i)) % 1; g.beginPath(), g.arc(Math.cos(i * 2.4) * (0.3 + rnd(i) * 0.9), Math.sin(i * 2.4) * (0.3 + rnd(i) * 0.9), 0.24 * b, 0, 7), g.fill(); } } } }), box(3.85, 0.4, 2.3, 0.5, 0.6, 0.3, "#8c2a24", { al: p }), box(7.85, 0.4, 2.3, 0.5, 0.6, 0.3, "#8c2a24", { al: p }));
    if (hot) for (let i = 0; i < 26; i++) { const v = (t / 3000 + rnd(i)) % 1; out.push(ball(6.1 + (rnd(i + 5) - 0.5) * 2 * (1 - v * 0.3) + wave(t, 420, i) * 0.25 * v, 0.9, 3.4 + v * 5, 0.2 + v * 0.3, "#ffffff", { al: 0.75 * Math.min(1, v * 6) * (1 - v) })); }
    // the thermometer at the back
    const h = (now.heat?.q ?? 0.4) * 4.6;
    if (s < 5) out.push(tube(-1.9, -2.6, 0.4, 0.42, 5.6, "#ffffff", { al: 0.95 }), ball(-1.9, -2.1, 0.75, 0.7, "#e2392d"), box(-2.05, -2.14, 1, 0.3, 0.05, h + 0.3, "#e2392d", { soft: true }));
    return out;
  },
  tags: (s) => [[{ t: "Ice: a solid", at: [-5.9, 3.6, 0] }], [{ t: "Melting", at: [-5.9, 3.6, 0] }], [{ t: "Water: a liquid", at: [0.4, 3.7, 0] }], [{ t: "Hot! Never touch!", at: [5.4, 3.7, -0.1], c: "#b3261e" }], [{ t: "In the freezer", at: [-5.6, 3.7, 0] }], [{ t: "Solid", at: [-5.9, 3.7, 0] }, { t: "Liquid", at: [0.2, 3.7, 0] }, { t: "Gas", at: [6, 0, 9.4] }]][s] as Array<{ t: string; at: V3; c?: string }>,
};

/* ================= magnets ================= */
const N = "#e2392d", S_ = "#2f6fd6";
const magnet = (x: number, z: number, flip: boolean, k = 1, y = 0.2): Solid[] => [0, 1].map((i) => box(x + i * 2.4 * k, y, z, 2.4 * k, 1.5 * k, 1.5 * k, (i === 1) !== flip ? N : S_, { sh: true, on: 0, front(g, w, h) { g.fillStyle = "#fff", (g.textAlign = "center"), (g.font = `800 ${1.25 * k}px "Baloo Thambi 2", sans-serif`), g.fillText((i === 1) !== flip ? "N" : "S", w / 2, h * 0.79); } }));
const clip = (x: number, y: number, z: number, a: number, al = 1): Solid => {
  const p = ([[-0.6, 0.2], [0.55, 0.22], [0.62, -0.2], [-0.4, -0.2], [-0.42, 0.06], [0.35, 0.06]] as const).map(([u, v]): V3 => [x + u * Math.cos(a) - v * Math.sin(a), y, z + 0.4 + u * Math.sin(a) + v * Math.cos(a)]);
  return pipe(p, 0.07, "#8796a5", { al });
};
const magnets: Scene = {
  sky: ["#ffd9a0", "#fff6df"], yaw: 0.3, pitch: 0.5, w: 17, d: 8, c: "#7ccfc4", grid: "rgba(255,255,255,.25)", tall: 7.5,
  state: (s) => ({
    a: { x: [-2.4, -5.4, -6.6, -4.8, -6.6, -7.2][s]!, z: 0, al: s === 5 ? 0 : 1, dur: s === 3 ? 700 : 1200, delay: s === 3 ? 900 : 0 }, b: { x: s === 3 ? 0 : s === 4 ? 2 : 9, al: s === 3 || s === 4 ? 1 : 0, dur: s === 3 ? 700 : 900, delay: s === 3 ? 900 : 0 },
    ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`c${i}`, s === 1 ? { x: -0.1 + (i % 2) * 0.35 + (i > 2 ? 0.9 : 0), z: 0.1 + (i % 3) * 0.55, y: 0.6 + (i % 2) * 0.5, delay: 1500 + i * 420, dur: 380, al: 1 } : { x: 3 + (i % 3) * 1.7, y: -1 + (i % 2) * 2.4, z: 0, al: s === 0 ? 1 : 0 }])),
    things: { al: s === 2 ? 1 : 0 }, fridge: { al: s === 5 ? 1 : 0, z: 0 },
  }),
  parts(now, t, s) {
    const out: Solid[] = [], A = now.a, B = now.b, push = s === 4 ? Math.abs(wave(t, 330)) * 0.5 : 0;
    if (A && A.al! > 0.05) out.push(...magnet(A.x! - push, A.z!, false).map((b) => ({ ...b, al: A.al })));
    if (B && B.al! > 0.05) out.push(...magnet(B.x! + push, 0, s === 4).map((b) => ({ ...b, al: B.al })));
    for (let i = 0; i < 5; i++) { const c = now[`c${i}`]; if (c && c.al! > 0.05) out.push(clip(c.x!, c.y!, c.z!, i * 0.9, c.al)); }
    const f = now.things?.al ?? 0;
    if (f > 0.05) out.push(box(0.4, 0.2, 0, 1.9, 1.7, 1.5, "#c98a4b", { al: f, sh: true, front(g, w, h) { g.strokeStyle = "#8a5526", (g.lineWidth = 0.08), g.beginPath(); for (const y of [0.35, 0.75, 1.15]) g.moveTo(0, y), g.quadraticCurveTo(w / 2, y + 0.2, w, y); g.stroke(); void h; } }), box(3.4, 0.4, 0, 2, 1.2, 0.85, "#ff8fb0", { al: f, sh: true }), box(6.2, -0.3, 0, 1.7, 2.3, 0.1, "#ffffff", { al: f, sh: true, top(g, w) { g.strokeStyle = "#7aa7d8", (g.lineWidth = 0.08), g.beginPath(); for (let y = 0.4; y < 2.1; y += 0.4) g.moveTo(0.25, y), g.lineTo(w - 0.25, y); g.stroke(); } }));
    const r = now.fridge?.al ?? 0;
    if (r > 0.05) out.push(box(-2.7, -1.6, 0, 5.4, 3, 7.4, "#e8f1f6", { al: r, sh: true, front(g, w, h) {
      g.strokeStyle = "#a9bcc8", (g.lineWidth = 0.09), g.beginPath(), g.moveTo(0, 2.4), g.lineTo(w, 2.4), g.stroke(), (g.fillStyle = "#8fa3b0"), g.beginPath(), g.roundRect(0.35, 1.2, 0.22, 0.9, 0.1), g.roundRect(0.35, 2.8, 0.22, 1.5, 0.1), g.fill();
      g.save(), g.translate(w * 0.6, 4.1), g.rotate(wave(t, 900) * 0.03), (g.fillStyle = "#fff8d8"), g.fillRect(-1.25, -1, 2.5, 2.5), (g.strokeStyle = "#e58a12"), (g.lineWidth = 0.1), g.beginPath(), g.arc(0, 0.3, 0.6, 0, 7), g.moveTo(-0.3, 0.45), g.quadraticCurveTo(0, 0.75, 0.3, 0.45), g.stroke(), (g.fillStyle = "#e58a12"), g.beginPath(), g.arc(-0.22, 0.15, 0.08, 0, 7), g.arc(0.22, 0.15, 0.08, 0, 7), g.fill(), g.restore();
      for (const [x, y, c] of [[0.6, 3.15, N], [0.32, 1.1, S_], [0.72, 1.5, "#2fae5f"], [0.55, 6.3, "#ffb01f"]] as const) (g.fillStyle = c), g.beginPath(), g.arc(w * x, y, 0.26, 0, 7), g.fill(), (g.fillStyle = "#ffffff88"), g.beginPath(), g.arc(w * x - 0.08, y - 0.08, 0.09, 0, 7), g.fill(); void h;
    } }));
    return out;
  },
  over(g, P, u, s, e, t) {
    if (s === 2) for (const x of [1.4, 4.5, 7.1]) mark(g, P(x, 0.8, 3), u * 0.45, false);
    if (s === 3 && e > 1.7) { const [x, y] = P(0, 1.2, 2.6), k = clamp((e - 1.7) * 2.5); g.fillStyle = "#ffd23f", (g.strokeStyle = "#b9750a"), (g.lineWidth = u * 0.06), g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * 0.314, r = (i % 2 ? 1 : 1.55) * u * k; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 0.8); } g.closePath(), g.fill(), g.stroke(), (g.fillStyle = "#7a3d00"), (g.font = `800 ${u * 0.85 * k}px "Baloo Thambi 2", sans-serif`), (g.textAlign = "center"), g.fillText("Snap!", x, y + u * 0.28); }
    if (s === 4) for (const d of [-1, 1]) arrow(g, [P(d * 0.3 + 0.1, 1, 2.9), P(d * 1.4, 1, 2.9), P(d * 2.6, 1, 2.9)], u * 0.17, "#b3261e", t / 60);
  },
  tags: (s) => [[{ t: "South pole", at: [-1.8, 3, 0], c: S_ }, { t: "North pole", at: [2.4, 3, 0], c: N }], [{ t: "Iron paper clips", at: [3.4, 2.6, 0] }], [{ t: "Wood", at: [1, 3.3, 0] }, { t: "Rubber", at: [4.2, 3.3, 0] }, { t: "Paper", at: [7, 3.3, 0] }], [], [], [{ t: "Fridge", at: [5.4, 1.6, 5] }]][s] as Array<{ t: string; at: V3; c?: string }>,
};
export const SCENES: Record<string, Scene> = { living, seed, butterfly, food, rain, day, melt, magnets };
