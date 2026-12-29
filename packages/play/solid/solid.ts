/**
 * A small 3D board on a canvas: boxes, balls, tubes, pipes, cakes and standing pictures on a slab.
 * Our own code, no library. The camera never turns, so every scene is drawn for one good view.
 * World: x to the right, y towards the child, z up. Every solid sits in a box { x, y, z, w, d, h } from its low corner.
 * Camera without perspective: every flat side is a slanted picture, so letters and faces can be drawn on it.
 */
export type G = CanvasRenderingContext2D;
export type Paint = (g: G, w: number, h: number) => void;
export type V3 = [number, number, number];
export interface Solid {
  /** tube: standing round thing, `r2` is the size of its top (0 = cone); card: a flat standing picture; pipe: a round line through points */
  kind?: "box" | "ball" | "tube" | "pipe" | "card" | "letter" | "cake";
  x: number; y: number; z: number; w: number; d: number; h: number;
  c: string;
  al?: number;
  r2?: number;
  /** pictures on the sides, one unit is one world unit, from the top left corner */
  top?: Paint; front?: Paint;
  /** drawn on a ball: middle and half width on the screen */
  face?: (g: G, x: number, y: number, r: number) => void;
  text?: string;
  pts?: V3[]; r?: number;
  slices?: Array<{ c: string; out?: number; up?: number; dx?: number }>;
  /** has a shadow on the ground at height `on` */
  sh?: boolean; on?: number;
  /** no dark line around it */
  soft?: boolean;
}
/** numbers of a moving thing; the board slides from the old ones to the new ones */
export type Actor = Record<string, number | string | undefined> & { delay?: number; dur?: number; arc?: number };
export type Now = Record<string, Record<string, number>>;
export interface Tag { t: string; at: V3; c?: string }
export interface Scene {
  sky: [string, string];
  /** the way the board lies: yaw around, pitch down (0 = from the side, 1.57 = from above) */
  yaw: number; pitch: number;
  w: number; d: number; c: string;
  /** room above the board, in units */
  tall: number;
  grid?: string;
  mats?: Array<{ x: number; y: number; w: number; d: number; c: string; text?: string }>;
  state(step: number): Record<string, Actor>;
  /** what is there now; t: a clock in ms, e: seconds since this step began */
  parts(now: Now, t: number, step: number, e: number): Solid[];
  tags?(step: number, now: Now): Tag[];
  over?(g: G, P: (x: number, y: number, z: number) => [number, number], unit: number, step: number, e: number, t: number, now: Now): void;
}

const shades: Record<string, string> = {};
export const shade = (c: string, k: number): string => (shades[c + k] ??= (() => {
  const n = parseInt(c.slice(1), 16), f = (v: number) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
})());
const FONT = `"Baloo Thambi 2", "Noto Sans Tamil", sans-serif`;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
interface Move { cur: Record<string, number>; from: Record<string, number>; to: Record<string, number>; delay: number; dur: number; arc: number; gone?: boolean }
type Placed = Solid & { s: [number, number, number, number]; back: Placed[]; seen: boolean };

export function board(canvas: HTMLCanvasElement, scene: Scene, calm: boolean) {
  const g = canvas.getContext("2d")!;
  const ca = Math.cos(scene.yaw), sa = Math.sin(scene.yaw), cp = Math.cos(scene.pitch), sp = Math.sin(scene.pitch);
  let S = 20, cx = 0, cy = 0, W = 0, H = 0, dpr = 1;
  const P = (x: number, y: number, z: number): [number, number] => [cx + (x * ca - y * sa) * S, cy + ((x * sa + y * ca) * sp - z * cp) * S];
  const poly = (pts: Array<[number, number]>) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  /** draw flat things on a side: o its top left corner, u to the right, v down */
  const on = (o: V3, u: V3, v: V3, draw: () => void) => {
    const [ox, oy] = P(...o), a = P(o[0] + u[0], o[1] + u[1], o[2] + u[2]), b = P(o[0] + v[0], o[1] + v[1], o[2] + v[2]);
    g.save();
    g.transform(a[0] - ox, a[1] - oy, b[0] - ox, b[1] - oy, ox, oy);
    draw();
    g.restore();
  };

  const draw = {
    box(b: Solid) {
      const { x, y, z, w, d, h, c } = b, X = x + w, Y = y + d, Z = z + h, fx = sa > 0 ? X : x;
      const side = (q: V3[], k: number) => {
        poly(q.map((p) => P(...p)));
        g.fillStyle = shade(c, k), g.fill();
        if (!b.soft) g.strokeStyle = shade(c, k - 0.12), g.stroke();
      };
      side([[fx, y, z], [fx, Y, z], [fx, Y, Z], [fx, y, Z]], -0.15);
      side([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], -0.05);
      side([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], 0.2);
      if (b.top) on([x, y, Z], [1, 0, 0], [0, 1, 0], () => { g.beginPath(), g.rect(0, 0, w, d), g.clip(), b.top!(g, w, d); });
      if (b.front) on([x, Y, Z], [1, 0, 0], [0, 0, -1], () => { g.beginPath(), g.rect(0, 0, w, h), g.clip(), b.front!(g, w, h); });
    },
    ball(b: Solid) {
      const [x, y] = P(b.x + b.w / 2, b.y + b.d / 2, b.z + b.h / 2), rx = (b.w / 2) * S, ry = Math.hypot((b.d / 2) * sp, (b.h / 2) * cp) * S;
      if (rx < 0.3) return;
      g.save();
      g.translate(x, y), g.scale(1, ry / rx);
      const f = g.createRadialGradient(-rx * 0.35, -rx * 0.4, rx * 0.1, 0, 0, rx);
      f.addColorStop(0, shade(b.c, 0.5)), f.addColorStop(0.55, b.c), f.addColorStop(1, shade(b.c, -0.18));
      g.fillStyle = f, g.beginPath(), g.arc(0, 0, rx, 0, 7), g.fill();
      g.restore();
      b.face?.(g, x, y, rx);
    },
    tube(b: Solid) {
      const R = (b.w / 2) * S, r = R * (b.r2 ?? 1), mx = b.x + b.w / 2, my = b.y + b.d / 2;
      const [x, y0] = P(mx, my, b.z), [, y1] = P(mx, my, b.z + b.h);
      const f = g.createLinearGradient(x - R, 0, x + R, 0);
      f.addColorStop(0, shade(b.c, -0.02)), f.addColorStop(0.3, shade(b.c, 0.22)), f.addColorStop(1, shade(b.c, -0.26));
      g.beginPath(), g.ellipse(x, y0, R, R * sp, 0, 0, Math.PI), g.lineTo(x - r, y1), g.ellipse(x, y1, r, r * sp, 0, Math.PI, 0, true), g.closePath();
      g.fillStyle = f, g.fill();
      if (!b.soft) g.strokeStyle = shade(b.c, -0.36), g.stroke();
      if (r > 0.5) {
        g.beginPath(), g.ellipse(x, y1, r, r * sp, 0, 0, 7), g.fillStyle = shade(b.c, 0.24), g.fill();
        if (!b.soft) g.stroke();
      }
      if (b.top) on([mx, my, b.z + b.h], [1, 0, 0], [0, 1, 0], () => b.top!(g, b.w, b.d));
      if (b.front) g.save(), g.translate(x, (y0 + y1) / 2 + R * sp * 0.5), g.scale(S, S), b.front(g, b.w, b.h), g.restore();
    },
    pipe(b: Solid) {
      const q = b.pts!.map((p) => P(...p)), R = (b.r ?? 0.2) * S;
      const line = (w: number, c: string, dx = 0) => {
        g.beginPath(), g.moveTo(q[0]![0] + dx, q[0]![1] + dx);
        for (let i = 1; i < q.length - 1; i++) g.quadraticCurveTo(q[i]![0] + dx, q[i]![1] + dx, (q[i]![0] + q[i + 1]![0]) / 2 + dx, (q[i]![1] + q[i + 1]![1]) / 2 + dx);
        g.lineTo(q.at(-1)![0] + dx, q.at(-1)![1] + dx);
        g.lineWidth = w, g.strokeStyle = c, g.stroke();
      };
      g.save(), (g.lineCap = "round");
      if (!b.soft) line(R * 2 + Math.max(1.5, S * 0.08), shade(b.c, -0.36));
      line(R * 2, b.c), line(R * 0.6, shade(b.c, 0.45), -R * 0.36);
      g.restore();
    },
    card(b: Solid) {
      on([b.x, b.y + b.d, b.z + b.h], [1, 0, 0], [0, 0, -1], () => b.front!(g, b.w, b.h));
    },
    /** a letter that stands up and has thickness */
    letter(b: Solid) {
      const n = 8, f = 100;
      for (let i = 0; i <= n; i++) on([b.x + b.w / 2, b.y + (b.d * i) / n, b.z], [1, 0, 0], [0, 0, -1], () => {
        g.scale(b.h / f, b.h / f);
        g.font = `800 ${f}px ${FONT}`, g.textAlign = "center", g.lineJoin = "round";
        g.fillStyle = i < n ? shade(b.c, -0.36 + (0.14 * i) / n) : b.c;
        if (i === n) g.lineWidth = 5, g.strokeStyle = shade(b.c, 0.55), g.strokeText(b.text!, 0, -14); // under the fill: only the rim shows
        g.fillText(b.text!, 0, -14);
      });
    },
    /** a round cake cut into equal parts; a part can move out and up */
    cake(b: Solid) {
      const n = b.slices!.length, R = b.r ?? b.w / 2, step = (2 * Math.PI) / n, mx = b.x + R, my = b.y + R;
      const all = b.slices!.map((s, i) => {
        const a = i * step - Math.PI / 2, m = a + step / 2;
        return { ...s, a, m, ox: mx + (s.dx ?? 0) + Math.cos(m) * (s.out ?? 0), oy: my + Math.sin(m) * (s.out ?? 0), z: b.z + (s.up ?? 0) };
      }).sort((p, q) => Math.cos(p.m) * sa + Math.sin(p.m) * ca - (Math.cos(q.m) * sa + Math.sin(q.m) * ca) || p.z - q.z);
      for (const s of all) {
        const p = (a: number, z: number) => P(s.ox + Math.cos(a) * R, s.oy + Math.sin(a) * R, z), k = Math.max(12, Math.round(56 / n)), Z = s.z + b.h;
        const fill = (pts: Array<[number, number]>, c: string) => { poly(pts), (g.fillStyle = c), g.fill(), (g.strokeStyle = shade(s.c, -0.34)), g.stroke(); };
        const rim = Array.from({ length: k + 1 }, (_, i) => s.a + (step * i) / k);
        // the round wall where it looks at us, then the cut sides that look at us
        const near = rim.filter((a) => Math.cos(a) * sa + Math.sin(a) * ca > -0.05);
        for (const [a, sign] of [[s.a, 1], [s.a + step, -1]] as const) if (n > 1 && (Math.sin(a) * sa - Math.cos(a) * ca) * sign > 0) fill([P(s.ox, s.oy, s.z), p(a, s.z), p(a, Z), P(s.ox, s.oy, Z)], "#f6d9a8");
        if (near.length > 1) fill([...near.map((a) => p(a, s.z)), ...near.reverse().map((a) => p(a, Z))], shade(s.c, -0.12));
        fill([...(n > 1 ? [P(s.ox, s.oy, Z)] : []), ...rim.map((a) => p(a, Z))], shade(s.c, 0.18));
      }
    },
  };

  /* What is behind is drawn first. Two boxes that do not cut each other always have a flat plane between them. */
  const E = 0.001;
  function sorted(list: Placed[]): Placed[] {
    for (const b of list) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const [x, y] = P(b.x + (i & 1 ? b.w : 0), b.y + (i & 2 ? b.d : 0), b.z + (i & 4 ? b.h : 0));
        x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
      }
      b.s = [x0, y0, x1, y1], b.back = [], b.seen = false;
    }
    const right = sa > 0, mid = (o: Solid) => ((o.x + o.w / 2) * sa + (o.y + o.d / 2) * ca) * cp + (o.z + o.h / 2) * sp;
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i]!, b = list[j]!;
      if (a.s[2] <= b.s[0] || b.s[2] <= a.s[0] || a.s[3] <= b.s[1] || b.s[3] <= a.s[1]) continue;
      const ax = a.x + a.w <= b.x + E, bx = b.x + b.w <= a.x + E;
      const A = (right ? ax : bx) || a.y + a.d <= b.y + E || a.z + a.h <= b.z + E, B = (right ? bx : ax) || b.y + b.d <= a.y + E || b.z + b.h <= a.z + E;
      if (A !== B) (A ? b : a).back.push(A ? a : b);
      else if (!A) mid(a) <= mid(b) ? b.back.push(a) : a.back.push(b);
    }
    const out: Placed[] = [];
    const go = (b: Placed) => { if (b.seen) return; b.seen = true; b.back.forEach(go); out.push(b); };
    list.forEach(go);
    return out;
  }

  function slab() {
    const { w, d, c, grid } = scene, r = 1.1, rim: Array<[number, number]> = [];
    for (const [x, y, q] of [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 1], [-w / 2 + r, -d / 2 + r, 2], [w / 2 - r, -d / 2 + r, 3]] as const)
      for (let i = 0; i <= 6; i++) { const t = ((q + i / 6) * Math.PI) / 2; rim.push([x + r * Math.cos(t), y + r * Math.sin(t)]); }
    const at = (z: number) => rim.map(([x, y]) => P(x, y, z));
    g.fillStyle = "rgba(10,10,40,.16)", poly(at(-1.7)), g.fill();
    for (let i = 0; i <= 8; i++) g.fillStyle = shade(c, -0.32 + i * 0.014), poly(at(-0.8 + i * 0.1)), g.fill();
    g.fillStyle = c, poly(at(0)), g.fill(), (g.strokeStyle = shade(c, 0.4)), (g.lineWidth = 2), g.stroke();
    if (grid) {
      g.save(), g.clip(), (g.strokeStyle = grid), (g.lineWidth = 1), g.beginPath();
      for (let x = Math.ceil(-w / 2); x <= w / 2; x++) g.moveTo(...P(x, -d / 2, 0)), g.lineTo(...P(x, d / 2, 0));
      for (let y = Math.ceil(-d / 2); y <= d / 2; y++) g.moveTo(...P(-w / 2, y, 0)), g.lineTo(...P(w / 2, y, 0));
      g.stroke(), g.restore();
    }
    for (const m of scene.mats ?? []) on([m.x, m.y, 0], [1, 0, 0], [0, 1, 0], () => {
      g.fillStyle = m.c, g.beginPath(), g.roundRect(0, 0, m.w, m.d, 0.6), g.fill();
      if (m.text) (g.fillStyle = "#fff"), (g.font = `700 1.1px ${FONT}`), (g.textAlign = "center"), g.fillText(m.text, m.w / 2, m.d - 0.3);
    });
  }
  function tag({ t, at, c = "#17324a" }: Tag) {
    const [x, y] = P(...at), z = Math.max(13, Math.min(26, W / 28));
    g.font = `700 ${z}px ${FONT}`, g.textAlign = "center";
    const w = g.measureText(t).width + z * 1.1, l = Math.max(4, Math.min(W - w - 4, x - w / 2));
    g.fillStyle = "#fff", g.beginPath(), g.roundRect(l, y - z * 0.85, w, z * 1.6, z), g.fill();
    g.fillStyle = c, g.fillText(t, l + w / 2, y + z * 0.32);
  }

  /* ---- things that move from step to step ---- */
  const things: Record<string, Move> = {}, now: Now = {};
  const nums = (a: Actor) => Object.fromEntries(Object.entries({ al: 1, ...a }).filter(([k, v]) => typeof v === "number" && !["delay", "dur", "arc"].includes(k))) as Record<string, number>;
  let step = 0, t0 = 0;
  function show(s: number, jump = false) {
    step = s, t0 = performance.now(), (dirty = true);
    const next = scene.state(s);
    for (const id in things) if (!next[id]) { const m = things[id]!; things[id] = { ...m, from: { ...m.cur }, to: { ...m.cur, al: 0 }, delay: 0, dur: 300, arc: 0, gone: true }; }
    for (const id in next) {
      const a = next[id]!, to = nums(a), old = things[id], cur = old && !old.gone ? { ...to, ...old.cur } : { ...to, al: 0 };
      things[id] = { cur: jump ? { ...to } : { ...cur }, from: cur, to, delay: jump ? 0 : (a.delay ?? 0), dur: jump || calm ? 1 : (a.dur ?? 900), arc: a.arc ?? 0 };
    }
  }
  function tween(t: number): boolean {
    let busy = false;
    for (const id in things) {
      const o = things[id]!, q = Math.max(0, Math.min(1, (t - t0 - o.delay) / o.dur)), e = ease(q);
      if (q < 1) busy = true;
      for (const k in o.to) o.cur[k] = o.from[k]! + (o.to[k]! - o.from[k]!) * e;
      if (o.arc) o.cur.z = (o.cur.z ?? 0) + Math.sin(Math.PI * q) * o.arc;
      if (q >= 1 && o.gone) delete things[id], delete now[id];
      else now[id] = o.cur;
    }
    return busy;
  }

  function fit() {
    dpr = Math.min(2, devicePixelRatio || 1), (W = canvas.clientWidth), (H = canvas.clientHeight);
    canvas.width = Math.round(W * dpr), (canvas.height = Math.round(H * dpr));
    const { w, d, tall } = scene, wide = w * Math.abs(ca) + d * Math.abs(sa) + 0.8, half = ((w * Math.abs(sa) + d * ca) / 2) * sp;
    const up = Math.max(half, tall * cp), down = half + 1.1 * cp;
    S = Math.min(W / wide, (H - 8) / (up + down));
    cx = W / 2, (cy = 4 + up * S + (H - 8 - (up + down) * S) / 2), (dirty = true);
  }

  let drawn = 0, dirty = true, awake = true;
  function frame(t: number) {
    if (!awake) return;
    requestAnimationFrame(frame);
    if (document.hidden || !W) return;
    const busy = tween(t);
    // small idle movements need no more than half the pictures; without movement nothing is drawn again
    if (!dirty && !busy && (calm || t - drawn < 30)) return;
    dirty = false, (drawn = t);
    paint(calm ? 0 : t, calm ? 99 : (t - t0) / 1000);
  }
  function paint(t: number, e: number) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0), g.clearRect(0, 0, W, H), (g.lineJoin = "round");
    slab();
    const line = Math.max(1, S * 0.045), list = scene.parts(now, t, step, e).filter((b) => (b.al ?? 1) > 0.02 && b.w > 0.01) as Placed[];
    // all shadows in one go, so that two of them are not darker than one
    g.beginPath();
    for (const b of list) if (b.sh) {
      const z = b.on ?? 0, o = Math.max(0, b.z - z) * 0.3;
      if (b.kind && b.kind !== "card" && b.kind !== "letter") { const [x, y] = P(b.x + b.w / 2 + o + 0.14, b.y + b.d / 2 - o + 0.1, z), r = (b.w / 2) * S; g.moveTo(x + r, y), g.ellipse(x, y, r, r * sp, 0, 0, 7); continue; }
      ([[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.d], [b.x, b.y + b.d]] as const).forEach(([x, y], i) => (i ? g.lineTo(...P(x + o + 0.14, y - o + 0.1, z)) : g.moveTo(...P(x + o + 0.14, y - o + 0.1, z)))), g.closePath();
    }
    g.fillStyle = "rgba(20,10,50,.2)", g.fill("nonzero");
    for (const b of sorted(list)) g.globalAlpha = b.al ?? 1, (g.lineWidth = line), draw[b.kind ?? "box"](b);
    g.globalAlpha = 1;
    scene.over?.(g, P, S, step, e, t, now);
    scene.tags?.(step, now).forEach(tag);
  }
  const eye = new ResizeObserver(fit);
  eye.observe(canvas), fit();
  requestAnimationFrame(frame);
  return {
    show,
    /** nothing is drawn while the board is out of sight */
    rest(on: boolean) { if (awake === !on) return; awake = !on; if (awake) (dirty = true), requestAnimationFrame(frame); },
    again() { dirty = true; },
  };
}
