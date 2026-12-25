/**
 * Living flowers. Each plant has a stem that bends along its whole length, leaves, and a flower head
 * that is an ordinary element (so it can be tapped, or dropped on).
 *
 *   sprout: a round begins, the plants push up out of the grass
 *   grow:   right answer, it shoots up, puts out leaves and opens wide
 *   wilt:   wrong answer, the stem gives way, the head flops over and petals drop
 */
import { flowerShape, leafShape, petalHtml, wide, type FlowerKind } from "@thaenee/ui/art.ts";
import { reducedMotion } from "./fx";

const NS = "http://www.w3.org/2000/svg";
const REST = 0.62; // how tall a plant stands before it is chosen (1 = fully grown)
const LEAVES = [
  { at: 0.3, side: 1, from: 0.3, size: 0.95 },
  { at: 0.48, side: -1, from: 0.45, size: 0.85 },
  { at: 0.64, side: 1, from: 0.7, size: 0.75 },
  { at: 0.8, side: -1, from: 0.85, size: 0.6 },
];

interface Tween {
  key: "grow" | "bend" | "open";
  from: number;
  to: number;
  t: number;
  ms: number;
  ease: (x: number) => number;
}
const outBack = (x: number) => 1 + 2.3 * (x - 1) ** 3 + 1.3 * (x - 1) ** 2;
const bounce = (x: number) => (x < 0.62 ? (x / 0.62) ** 2 : 1 - Math.sin(((x - 0.62) / 0.38) * Math.PI) * 0.12);

export interface Plant {
  /** the flower head */
  el: HTMLElement;
  grow(): void;
  wilt(): void;
}

export class Bed {
  private items: Array<{ plant: Plant; stem: SVGPathElement; shine: SVGPathElement; leaves: SVGGElement[]; letter: HTMLElement; x: number; dir: number; ph: number; grow: number; bend: number; open: number; kind: FlowerKind; color: string; tweens: Tween[] }> = [];
  private svg: SVGSVGElement;
  private still = reducedMotion();

  /** `ground` is how far above the bottom of `host` the plants are rooted. */
  constructor(private host: HTMLElement, private ground: number) {
    this.svg = document.createElementNS(NS, "svg");
    this.svg.setAttribute("class", "stems");
    this.svg.setAttribute("aria-hidden", "true");
  }

  plant(specs: Array<{ letter: string; id: string; kind: FlowerKind; color: string }>): Plant[] {
    this.host.replaceChildren(this.svg);
    this.svg.replaceChildren();
    this.items = specs.map((s, i) => {
      const el = document.createElement("div");
      el.className = "flower";
      el.dataset.id = s.id;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", s.letter);
      el.innerHTML = `<svg viewBox="-60 -60 120 120" aria-hidden="true">${flowerShape(s.kind, s.color)}</svg><b${wide(s.letter)}>${s.letter}</b>`;
      const mk = <T extends SVGElement>(tag: string, attrs: Record<string, string>) => {
        const e = document.createElementNS(NS, tag) as T;
        for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
        this.svg.appendChild(e);
        return e;
      };
      const stem = mk<SVGPathElement>("path", { fill: "none", stroke: "#2f7f1e", "stroke-width": "9", "stroke-linecap": "round", "stroke-linejoin": "round" });
      const shine = mk<SVGPathElement>("path", { fill: "none", stroke: "#86cf62", "stroke-width": "3", "stroke-linecap": "round", transform: "translate(-1.6 0)" });
      const leaves = LEAVES.map(() => {
        const g = mk<SVGGElement>("g", {});
        g.innerHTML = leafShape();
        return g;
      });
      this.host.appendChild(el);
      const mid = (specs.length - 1) / 2;
      const item = {
        plant: { el, grow: () => this.happy(item), wilt: () => this.wilt(item) } as Plant,
        stem, shine, leaves, letter: el.querySelector("b") as HTMLElement,
        x: (i + 0.5) / specs.length,
        dir: i < mid ? 1 : -1, // the outer ones fall inwards, the middle one away from the bee and her speech bubble
        ph: i * 1.9 + Math.random(), grow: this.still ? REST : 0.08, bend: 0, open: this.still ? 0.86 : 0.3, kind: s.kind, color: s.color, tweens: [] as Tween[],
      };
      this.to(item, "grow", REST, 650 + i * 130, outBack);
      this.to(item, "open", 0.86, 800 + i * 130, outBack);
      return item;
    });
    this.step(0);
    return this.items.map((i) => i.plant);
  }

  private to(it: (typeof this.items)[number], key: Tween["key"], to: number, ms: number, ease: Tween["ease"]) {
    it.tweens = it.tweens.filter((t) => t.key !== key);
    if (this.still) it[key] = to;
    else it.tweens.push({ key, from: it[key], to, t: 0, ms, ease });
  }

  private happy(it: (typeof this.items)[number]) {
    this.to(it, "grow", 1, 1000, outBack);
    this.to(it, "open", 1.16, 1000, outBack);
    // a friendly garden: any that had flopped pick themselves up again
    for (const o of this.items) if (o.bend) this.to(o, "bend", 0, 900, outBack);
    it.plant.el.classList.add("grown");
  }

  private wilt(it: (typeof this.items)[number]) {
    this.to(it, "bend", 1, 900, bounce);
    this.to(it, "open", 0.74, 700, (x) => x);
    it.plant.el.classList.add("fallen");
    if (this.still) return;
    const r = it.plant.el;
    const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(r.style.transform);
    const size = r.offsetWidth;
    for (let i = 0; i < 5; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.innerHTML = petalHtml(it.kind, it.color);
      this.host.appendChild(p);
      const x = Number(m?.[1] ?? 0) + size * (0.2 + Math.random() * 0.6);
      const y = Number(m?.[2] ?? 0) + size * 0.5;
      const floor = this.host.clientHeight - this.ground + 6 + Math.random() * 22;
      const dx = (Math.random() - 0.5) * 90;
      p.animate(
        [
          { transform: `translate(${x}px, ${y}px) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${x + dx * 0.8}px, ${y + (floor - y) * 0.4}px) rotate(${dx * 3}deg)`, opacity: 1, offset: 0.4 },
          { transform: `translate(${x + dx * 0.3}px, ${y + (floor - y) * 0.75}px) rotate(${-dx * 2}deg)`, opacity: 1, offset: 0.7 },
          { transform: `translate(${x + dx}px, ${floor}px) rotate(${dx * 4}deg)`, opacity: 1, offset: 0.92 },
          { transform: `translate(${x + dx}px, ${floor}px) rotate(${dx * 4}deg)`, opacity: 0 },
        ],
        { duration: 1900 + Math.random() * 700, delay: 150 + i * 70, easing: "linear", fill: "both" },
      ).finished.then(() => p.remove(), () => p.remove());
    }
  }

  /** Call every frame with the seconds since the last one. */
  step(dt: number) {
    const W = this.host.clientWidth;
    const H = this.host.clientHeight;
    if (!W || !this.items.length) return;
    const now = performance.now() / 1000;
    const size = Math.min(124, W / this.items.length - 6);
    const tall = Math.min(330, H - this.ground - size * 0.6);
    const base = H - this.ground;
    for (const it of this.items) {
      for (const t of it.tweens) {
        t.t = Math.min(1, t.t + (dt * 1000) / t.ms);
        it[t.key] = t.from + (t.to - t.from) * t.ease(t.t);
      }
      it.tweens = it.tweens.filter((t) => t.t < 1);

      // the stem: walk up it, turning a little more at every step
      const sway = this.still ? 0 : (Math.sin(now * 1.3 + it.ph) * 0.13 + Math.sin(now * 2.9 + it.ph * 2) * 0.035) * (1 - it.bend * 0.7);
      const total = sway + it.bend * it.dir * 2.75;
      const N = 18;
      const L = Math.max(4, tall * it.grow);
      let x = it.x * W - (it.dir * 5);
      let y = base + 4;
      const pts: Array<[number, number, number]> = [[x, y, 0]];
      for (let i = 1; i <= N; i++) {
        const s = i / N;
        const a = total * s ** (1 + it.bend * 0.9) + Math.sin(s * 5 + it.ph) * 0.12 * (1 - s); // a slight natural crook
        x += Math.sin(a) * (L / N);
        y -= Math.cos(a) * (L / N);
        pts.push([x, y, a]);
      }
      const d = `M${pts.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(" L")}`;
      it.stem.setAttribute("d", d);
      it.shine.setAttribute("d", d);
      LEAVES.forEach((l, i) => {
        const [px, py, a] = pts[Math.round(l.at * N)]!;
        const k = Math.max(0, Math.min(1, (it.grow - l.from * 0.8) / 0.2)) * l.size * (0.7 + it.grow * 0.45) * (size / 124);
        const lift = -28 + it.bend * 70 + Math.sin(now * 1.7 + i + it.ph) * (this.still ? 0 : 5);
        it.leaves[i]!.setAttribute("transform", `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${((a * 180) / Math.PI).toFixed(1)}) scale(${(l.side * k).toFixed(3)} ${k.toFixed(3)}) rotate(${lift.toFixed(1)})`);
      });
      const [hx, hy, ha] = pts[N]!;
      const deg = (ha * 180) / Math.PI;
      const k = it.open * (it.plant.el.classList.contains("is-over") ? 1.12 : 1);
      it.plant.el.style.width = it.plant.el.style.height = `${size}px`;
      it.plant.el.style.fontSize = `${size * 0.34}px`;
      it.plant.el.style.transform = `translate(${(hx - size / 2).toFixed(1)}px, ${(hy - size / 2).toFixed(1)}px) rotate(${deg.toFixed(1)}deg) scale(${k.toFixed(3)})`;
      it.letter.style.transform = `rotate(${(-deg * 0.8).toFixed(1)}deg)`; // keep the letter readable
    }
  }
}
