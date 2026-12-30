/**
 * What the four picture menus share: where things go, one hexagon, sparkles and small sounds.
 * A world (sea.ts, rocket.ts, theatre.ts, kolam.ts) only draws; core.ts decides what is shown and remembers it.
 */
import { muted } from "../mute";
import { pagesOf, type Item, type Topic } from "../journey";

export type At = [x: number, y: number];
export interface Box { x: number; y: number; w: number; h: number }
export interface World {
  id: string;
  /** what flies up when a game is finished */
  burst: Bits;
  /** Thaenee's hat and what she holds, on her own picture (373 x 460) */
  dress: string;
  /** the scene behind the topics, and the one behind the games */
  bg(): string;
  night(): string;
  topics(): string;
  games(): string;
}
export type Bits = "bub" | "fly" | "conf";
export const calm = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : ({ matches: true } as MediaQueryList);

/** the state the drawings read */
export const K = {
  topics: [] as Topic[],
  /** index of the open topic, -1 for none */
  topic: -1,
  page: 0,
  /** index (in the topic) of a game whose star has just been won, else -1 */
  fresh: -1,
  /** the first drawing of a scene: things pop in */
  enter: true,
  done: new Set<string>() as Set<string>,
  next: undefined as Item | undefined,
  level: "",
};
/** sizes in pixels of the menu; A is the free area for the hexagons */
export const L = { W: 0, H: 0, small: false, side: false, foot: false, low: false, bw: 0, rest: [0, 0] as At, A: { x: 0, y: 0, w: 0, h: 0 } as Box };

export const items = (): Item[] => K.topics[K.topic]?.items ?? [];
export const pages = (): Item[][] => (K.topic < 0 ? [] : pagesOf(K.topics[K.topic]!));
const page = (): Item[] => pages()[K.page] ?? items();
/** hexagons to draw now, games in the whole topic, how many of them are finished */
export const cells = () => page().length;
export const total = () => items().length;
export const doneCount = () => items().filter((i) => K.done.has(i.id)).length;
/** is game j of the topic finished? */
export const ok = (j: number) => K.done.has(items()[j]?.id ?? "");
/** index in the topic of the first game on this page */
export const from = () => Math.max(0, items().indexOf(page()[0]!));

/** what a tap does; the number goes into data-a */
export const acts: Array<() => void> = [];
export const act = (f: () => void) => acts.push(f) - 1;
export const go = { topic: (_: number) => {}, item: (_: Item) => {} };

/* ---- places ---- */
/** n hexagons like a honeycomb, as big as fits: sx and rk are the steps sideways and down, in widths */
export function grid(n: number, A: Box, { sx = 1.06, rk = 0.93, hk = 1.1547, max = 200, top = 0 } = {}): { w: number; at: At[] } {
  let b = { w: 0, c: 1, r: 1, cw: 1, ch: 1 };
  const flat = A.w > A.h * 1.25 && n < 7;
  for (let c = 1; c <= n; c++) {
    const r = Math.ceil(n / c), cw = (c - 1 + (r > 1 ? 0.5 : 0)) * sx + 1, ch = (r - 1) * rk + hk + top;
    const w = Math.min(A.w / cw, A.h / ch, max);
    if (w > b.w - (flat && c <= (n < 4 ? n : Math.ceil(n / 2)) ? b.w * 0.14 : -0.5)) b = { w, c, r, cw, ch };
  }
  const { w, c, r, cw, ch } = b, x0 = A.x + (A.w - cw * w) / 2, y0 = A.y + (A.h - ch * w) / 2 + top * w;
  const at = Array.from({ length: n }, (_, i): At => {
    const y = Math.floor(i / c), gap = y === r - 1 ? c - (n - c * y) : 0;
    // every second row lies half a cell further, also a last row that is not full: so no two cells ever touch
    const off = r > 1 ? (y % 2) * 0.5 : 0;
    return [x0 + w / 2 + ((i % c) + Math.floor(gap / 2) + off) * sx * w, y0 + w * 0.577 + y * rk * w];
  });
  // a short last row may leave one side empty: put the whole comb in the middle
  const xs = at.map((p) => p[0]), shift = n ? A.x + A.w / 2 - (Math.min(...xs) + Math.max(...xs)) / 2 : 0;
  return { w, at: at.map(([x, y]): At => [x + shift, y]) };
}
export const SVG = (s: string, more = "") => `<svg viewBox="0 0 ${L.W} ${L.H}" preserveAspectRatio="none" aria-hidden="true" ${more}>${s}</svg>`;

/* ---- one hexagon ---- */
export interface Hex {
  name: string;
  /** colours of the edge and the inside */
  rim: string;
  face: string;
  ink?: string;
  /** size of the name */
  fs: number;
  art: string;
  /** a button does this when tapped; a link goes to its page */
  tap?: () => void;
  href?: string;
  label?: string;
  cls?: string;
  st?: string;
  under?: string;
  over?: string;
  ok?: boolean;
  /** the next one to play: it glows */
  glow?: boolean;
}
const STAR = (still: boolean) => `<svg class="w-badge" ${still ? 'style="animation:none"' : ""} viewBox="0 0 60 60" aria-hidden="true"><path d="m30 3 8 17 19 2-14 13 4 19-17-10-17 10 4-19L3 22l19-2z" fill="#ffc21f" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
/** the picture of a game (360 x 230), of a topic (100 x 100), a copy of something on the page, or a big word */
export const picture = (a: string, big = false) =>
  a.startsWith("#") ? `<svg class="w-pic${big ? " w-big" : ""}" viewBox="0 0 360 230" aria-hidden="true"><use href="${a}"/></svg>`
  : a.startsWith("@") ? `<span class="w-pic${big ? " w-big" : ""}" data-copy="${esc(a.slice(1))}"></span>`
  : a.startsWith("<") ? `<svg class="w-pic" viewBox="0 0 100 100" aria-hidden="true">${a}</svg>`
  : `<span class="w-pic w-word" aria-hidden="true">${esc(a)}</span>`;
export function cell(key: number | string, [x, y]: At, w: number, o: Hex): string {
  const h = w * 1.1547, p = Math.max(3, w * 0.045), tag = o.href ? "a" : "button";
  return `<${tag} ${o.href ? `href="${o.href}"` : 'type="button"'} class="w-cell" data-k="${key}"${o.tap ? ` data-a="${act(o.tap)}"` : ""} aria-label="${esc(o.label ?? o.name)}" data-x="${x}" data-y="${y}" style="width:${w}px;height:${h}px;transform:translate(${x - w / 2}px,${y - h / 2}px)"><span class="w-in ${o.cls ?? ""}" style="font-size:${w}px;${o.st ?? ""}">${o.under ?? ""}${o.glow ? '<span class="w-glow"></span>' : ""}<span class="w-sh"><span class="w-hx" style="background:${o.rim}"></span></span><span class="w-hx" style="inset:${p}px;background:${o.face}">${o.href ? picture(o.art, true) : ""}</span>${o.href ? "" : picture(o.art)}<span class="w-nm" style="font-size:${o.fs}px;color:${o.ink ?? "#fff"}">${esc(o.name)}</span>${o.over ?? ""}${o.glow ? '<svg class="w-play" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#12803a" stroke="#fff" stroke-width="4"/><path d="M15.500 11.500v17l14-8.500z" fill="#fff" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></svg>' : ""}</span></${tag}>`;
}
const tamil = (n: string) => /[\u0b80-\u0bff]/.test(n);
const small = (n: string, w: number) => Math.max(tamil(n) ? 8.5 : w < 86 ? 10.5 : w < 100 ? 11.5 : 13, w * (tamil(n) ? (n.length > 8 ? 0.098 : 0.115) : n.length > 14 ? 0.098 : 0.118));
const tiny = (n: string, w: number) => Math.max(n.length > 24 || w < 90 ? 10 : 11, w * 1.06 * (n.length > 24 ? 0.078 : n.length > 20 ? 0.083 : n.length > 15 ? 0.09 : 0.102));

/** the pictures of the levels: a sprout, a small plant, a tree. A child who cannot read "Level 1" knows them */
export const GROW: Record<string, string> = {
  "1": '<path d="M20 36V20" stroke="#3a8f2c" stroke-width="4" stroke-linecap="round"/><path d="M20 22C9 23 5 16 5 9c9 0 15 4 15 13ZM20 19c0-9 6-13 15-13 0 8-5 14-15 13Z" fill="#6cc644"/><path d="M8 36h24" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/>',
  "2": '<path d="M20 37V8" stroke="#3a8f2c" stroke-width="4" stroke-linecap="round"/><path d="M20 32C10 33 6 28 5 21c9 0 14 3 15 11ZM20 27c0-8 6-11 15-11 0 8-6 12-15 11ZM20 19C12 19 9 14 9 8c7 0 11 4 11 11Z" fill="#4cae3c"/><circle cx="22" cy="7" r="5" fill="#ff7fae"/><path d="M8 37h24" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/>',
  "3": '<path d="M17 38h7l-1-17h-5z" fill="#8a5a34"/><circle cx="20" cy="12" r="10" fill="#3f9b3a"/><circle cx="11" cy="19" r="8" fill="#4cae3c"/><circle cx="29" cy="19" r="8" fill="#4cae3c"/><g fill="#ff4d5e"><circle cx="13" cy="18" r="2.400"/><circle cx="22" cy="10" r="2.400"/><circle cx="28" cy="20" r="2.400"/></g>',
};
export const grow = (l: string, cls = "") => `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true">${GROW[l]}</svg>`;
const sign = (l?: string) => (l ? `<span class="w-sign">${grow(l)}</span>` : "");

export function topicHex(k: number, w: number): Hex {
  const t = K.topics[k]!, n = t.items.filter((i) => K.done.has(i.id)).length, all = n === t.items.length;
  const mine = !K.level || t.items.some((i) => i.level === K.level);
  const away = mine || all ? "" : sign([...t.items].map((i) => i.level).find((l) => l && l > K.level) ?? t.items[0]!.level);
  return {
    name: t.name, rim: "#fff", face: t.colour, fs: small(t.name, w), art: t.icon, tap: () => go.topic(k), glow: !!K.next && t.items.includes(K.next),
    label: `${t.name}${all ? " ⭐" : ""}`,
    cls: `${K.enter ? "w-pop" : ""}${away ? " w-far" : ""}`, st: `animation-delay:${k * 55}ms;`,
    over: (n && !all ? `<span class="w-bar"><i style="width:${(100 * n) / t.items.length}%"></i></span>` : "") + (all ? STAR(!K.enter) : "") + away,
  };
}
export const GLOW = '<span class="w-halo"></span>';
/** the games of this page; f changes the look of each */
export const gameHexes = (at: At[], w: number, f: (j: number, ok: boolean) => Partial<Hex>): string => {
  const first = from();
  return at.map((p, i) => {
    const j = first + i, it = items()[j]!, won = ok(j), higher = !!K.level && !!it.level && it.level > K.level && !won && pages().length === 1;
    const look = f(j, won);
    return cell(`g${j}`, p, w, {
      name: it.name, href: it.href, label: it.name + (won ? " ⭐" : ""), ink: "#2b1a4a", fs: tiny(it.name, w), art: it.art, glow: it === K.next,
      rim: won ? "linear-gradient(135deg,#fff0a8,#f0b429 45%,#b87a10)" : "#fff", face: won ? "#fff0bf" : "#fff",
      cls: K.enter ? "w-pop" : "", st: `animation-delay:${280 + i * 60}ms;`, ...look,
      under: (won ? GLOW : "") + (look.under ?? ""), over: (look.over ?? "") + (won ? STAR(K.fresh !== j) : "") + (higher ? sign(it.level) : ""),
      ...(higher ? { cls: `${look.cls ?? (K.enter ? "w-pop" : "")} w-far` } : {}),
    });
  }).join("");
};

/* ---- small sounds, made in the browser; silent when the sound is off ---- */
let ac: AudioContext | undefined;
const NOTE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175];
export function note(i: number, when = 0, len = 0.35): void {
  if (muted()) return;
  try {
    ac ??= new AudioContext();
    if (ac.state === "suspended" && !navigator.userActivation?.hasBeenActive) return; // no tap yet: a browser would only complain
    void ac.resume();
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
    o.type = "triangle";
    o.frequency.value = NOTE[i % 12]!;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.14, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + len);
  } catch {
    /* no sound here */
  }
}
export const tune = () => [0, 2, 3, 5, 7].forEach((n, i) => note(n, i * 0.11));

/* ---- things that fly for a moment ---- */
const fx = () => document.getElementById("w-fx")!;
export function burst(kind: Bits, x: number, y: number, n = 14): void {
  if (calm.matches) return;
  for (let i = 0; i < n; i++) {
    const e = document.createElement("span"), up = kind !== "conf", s = kind === "bub" ? 14 + Math.random() * 20 : kind === "conf" ? 12 : 8 + Math.random() * 7;
    e.className = `w-bit w-${kind}`;
    e.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;${kind === "conf" ? `background:${["#ffd44f", "#e8447f", "#3fb6e8", "#5cc46a", "#a06be0"][i % 5]}` : ""}`;
    fx().append(e);
    const a = Math.random() * 6.28, d = 60 + Math.random() * 130, dx = up ? (Math.random() - 0.5) * 220 : Math.cos(a) * d, dy = up ? -160 - Math.random() * Math.min(420, y) : Math.sin(a) * d;
    e.animate(
      [{ transform: "scale(.2)", opacity: 0 }, { opacity: 1, transform: `translate(${dx * 0.4}px,${dy * 0.4}px)`, offset: 0.3 }, { opacity: 1, offset: 0.8 }, { transform: `translate(${dx}px,${dy + (up ? 0 : 160)}px) rotate(${up ? 0 : 400}deg) scale(.7)`, opacity: 0 }],
      { duration: up ? 2300 + Math.random() * 900 : 1100, delay: up ? i * 110 : 0, easing: "ease-out", fill: "backwards" },
    ).onfinish = () => e.remove();
  }
}
export function shootingStar(): void {
  if (calm.matches) return;
  const e = document.createElement("span");
  e.className = "w-bit w-shoot";
  fx().append(e);
  e.animate([{ transform: "rotate(16deg) translateX(-150px)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `rotate(16deg) translateX(${L.W}px)`, opacity: 0 }], { duration: 1300, easing: "ease-in" }).onfinish = () => e.remove();
}
