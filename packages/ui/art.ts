/**
 * Pictures drawn in code, shared by every site: balloons and flowers. Each function returns SVG
 * markup as text, so the same picture works in a page (set:html) and in a game (innerHTML).
 */
const uid = () => Math.random().toString(36).slice(2, 8);

/* ------------------------------------------------------------------ balloons */

const BODY = "M50 2 C78 2 97 24 97 53 C97 84 70 104 55 111 L45 111 C30 104 3 84 3 53 C3 24 22 2 50 2Z";

/** A shiny latex balloon in a 100 x 122 box, knot at the bottom (50, 119). For use inside an <svg>. */
export function balloonShape(color: string): string {
  const u = uid();
  return `<defs>
<radialGradient id="l${u}" cx=".34" cy=".26" r=".62"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".38" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="d${u}" cx=".4" cy=".36" r=".72"><stop offset=".5" stop-color="#1a0b2e" stop-opacity="0"/><stop offset=".86" stop-color="#1a0b2e" stop-opacity=".22"/><stop offset="1" stop-color="#1a0b2e" stop-opacity=".42"/></radialGradient>
<linearGradient id="k${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#1a0b2e" stop-opacity=".45"/></linearGradient>
</defs>
<path d="M46 109 Q50 113 54 109 L59 119 Q50 124 41 119Z" fill="${color}"/><path d="M46 109 Q50 113 54 109 L59 119 Q50 124 41 119Z" fill="url(#k${u})"/>
<path d="${BODY}" fill="${color}" fill-opacity=".95"/><path d="${BODY}" fill="url(#d${u})"/><path d="${BODY}" fill="url(#l${u})"/>
<path d="M89 62 C86 82 72 95 60 101" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".26"/>
<path d="M18 46 C17 28 27 14 40 11 C34 18 28 30 27 45 C26 52 19 53 18 46Z" fill="#fff" opacity=".78"/><ellipse cx="25" cy="62" rx="4" ry="6" fill="#fff" opacity=".55" transform="rotate(8 25 62)"/>
<path d="M45 108 q5 3 10 0" stroke="#1a0b2e" stroke-opacity=".35" stroke-width="2" fill="none"/>`.replace(/\n/g, "");
}

/** ஔ is much wider than the other letters, so it is written a little smaller to stay inside the picture. */
export const wide = (letter: string) => (letter === "ஔ" ? ' style="font-size:.72em"' : "");

/** Letter balloon for a page or game: put inside an element with class "bln". */
export function balloonHtml(color: string, letter: string, string = true): string {
  return `<svg class="bln-body" viewBox="0 0 100 124" aria-hidden="true">${balloonShape(color)}</svg>${string ? `<svg class="bln-string" width="1" height="1" aria-hidden="true"><path d="${stringPath(0, 0)}"/></svg>` : ""}<b${wide(letter)}>${letter}</b>`;
}

/**
 * A loose string hanging from (0, 0). It trails behind the sway and ripples downwards, the end most.
 * Call every frame with a new time.
 */
export function stringPath(t: number, phase: number, len = 74, trail = 0): string {
  const n = 7;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n;
    const x = -trail * s * s + Math.sin(t * 2.4 + phase - s * 4.6) * (3 + 11 * s) * s + Math.sin(phase * 3 + s * 7) * 3.5 * s;
    return [x, s * len] as const;
  });
  let d = "M0 0";
  for (let i = 1; i < n; i++) {
    const [x, y] = pts[i]!;
    const [x2, y2] = pts[i + 1]!;
    d += ` Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + x2) / 2).toFixed(1)} ${((y + y2) / 2).toFixed(1)}`;
  }
  const [ex, ey] = pts[n]!;
  return `${d} L${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

/* ------------------------------------------------------------------ flowers */

export type FlowerKind = "daisy" | "cosmos" | "sunflower";
const PETAL: Record<FlowerKind, { d: string; n: number; layers: number }> = {
  daisy: { d: "M0 -16 C-9 -26 -11 -48 0 -57 C11 -48 9 -26 0 -16Z", n: 13, layers: 2 },
  cosmos: { d: "M0 -12 C-25 -24 -26 -50 -10 -56 Q-5 -52 0 -56 Q5 -52 10 -56 C26 -50 25 -24 0 -12Z", n: 8, layers: 1 },
  sunflower: { d: "M0 -14 C-14 -28 -10 -46 0 -59 C10 -46 14 -28 0 -14Z", n: 12, layers: 2 },
};

/** One petal on its own, for petals that fall. */
export const petalHtml = (kind: FlowerKind, color: string) => `<svg viewBox="-28 -62 56 52" width="22" height="22" aria-hidden="true"><path d="${PETAL[kind].d}" fill="${color}"/></svg>`;

/** A flower seen from the front, centred on (0, 0), about 118 across, with a pale middle for a letter. */
export function flowerShape(kind: FlowerKind, color: string): string {
  const u = uid();
  const p = PETAL[kind];
  const ring = (turn: number, k: number, shade: boolean) =>
    Array.from({ length: p.n }, (_, i) => {
      const a = (i / p.n) * 360 + turn + Math.sin(i * 5.3 + turn) * 3; // real petals are never perfectly even
      const s = k * (1 + Math.sin(i * 3.7 + turn) * 0.035);
      return `<use href="#${shade ? "b" : "f"}${u}" transform="rotate(${a.toFixed(1)}) scale(${s.toFixed(3)})"/>`;
    }).join("");
  // one petal is drawn once and reused all the way round
  const petal = (id: string, shade: number) =>
    `<g id="${id}${u}"><path d="${p.d}" fill="${color}"/>${shade ? `<path d="${p.d}" fill="#3b0d2e" fill-opacity="${shade}"/>` : ""}<path d="${p.d}" fill="url(#p${u})" stroke="#3b0d2e" stroke-opacity=".16" stroke-width="1"/><path d="M0 -24 Q1 -38 0 -50 M-4 -27 Q-6 -38 -4 -46 M4 -27 Q6 -38 4 -46" stroke="#3b0d2e" stroke-opacity=".13" stroke-width="1.1" fill="none"/></g>`;
  const seeds = Array.from({ length: 26 }, (_, i) => {
    const a = (i / 26) * Math.PI * 2;
    const r = i % 2 ? 25.5 : 22.5;
    return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="2.3" fill="${i % 2 ? "#c97a08" : "#f0a51c"}"/>`;
  }).join("");
  return `<defs><linearGradient id="p${u}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3b0d2e" stop-opacity=".42"/><stop offset=".42" stop-color="#3b0d2e" stop-opacity=".04"/><stop offset=".7" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient><radialGradient id="c${u}" cx=".4" cy=".34" r=".75"><stop offset="0" stop-color="#fffbe0"/><stop offset=".62" stop-color="#ffe07a"/><stop offset="1" stop-color="#eea21a"/></radialGradient>${petal("f", 0)}${p.layers > 1 ? petal("b", 0.14) : ""}</defs>${p.layers > 1 ? ring(180 / p.n, 1, true) : ""}${ring(0, p.layers > 1 ? 0.88 : 1, false)}<circle r="28" fill="#3b0d2e" opacity=".16" cy="2"/><circle r="27" fill="url(#c${u})"/>${seeds}<circle r="21.5" fill="#fff3b8"/>`;
}

/** A leaf growing to the right from (0, 0), about 46 long. */
export function leafShape(): string {
  return `<path d="M0 0 C8 -17 32 -21 48 -7 C36 9 12 11 0 0Z" fill="#4fa336"/><path d="M0 0 C8 -17 32 -21 48 -7 C32 -8 14 -6 0 0Z" fill="#7cc95b"/><path d="M0 0 C14 -6 32 -8 46 -7 M14 -5 l6 -7 M24 -7 l7 -6 M18 -5 l8 6 M28 -7 l8 5" stroke="#2f7a1d" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".7"/>`;
}
