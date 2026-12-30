/** Pictures for the questions, drawn in code. Every function returns an SVG or HTML string. */
import { picture, type PictureId } from "@thaenee/ui/pictures.ts";
const INK = "#3b1f73";
export const svg = (w: number, h: number, inner: string, label = "") => `<svg viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${inner}</svg>`;
const text = (x: number, y: number, t: string | number, size = 20, fill = INK, more = "") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill}" ${more}>${t}</text>`;

/** a clock face, 240 x 240 around (120, 120); hands can be moved later by their classes */
export function clock(h: number, m: number, help = false): string {
  let s = `<circle cx="120" cy="120" r="114" fill="#5f45b5"/><circle cx="120" cy="120" r="102" fill="#fff"/>`;
  for (let i = 0; i < 60; i++) s += `<path d="M120 ${i % 5 ? 23 : 20}V${i % 5 ? 28 : 32}" stroke="${INK}" stroke-width="${i % 5 ? 1.5 : 4}" transform="rotate(${i * 6} 120 120)"/>`;
  let nums = "";
  for (let i = 1; i <= 12; i++) {
    const t = (i * Math.PI) / 6;
    nums += text(120 + 74 * Math.sin(t), 128 - 74 * Math.cos(t), i, 23, INK, 'stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke" pointer-events="none"');
    if (help) nums += `<g class="five">${text(120 + 95 * Math.sin(t), 124 - 95 * Math.cos(t), (i * 5) % 60, 11, "#c02a72")}</g>`;
  }
  s += `<g class="hh" transform="rotate(${(h % 12) * 30 + m / 2} 120 120)"><path d="M120 130V82" stroke="#2f62b8" stroke-width="11" stroke-linecap="round"/><path d="M107 86L120 63l13 23z" fill="#2f62b8"/></g>`;
  s += `<g class="mh" transform="rotate(${m * 6} 120 120)"><path d="M120 134V36" stroke="#e5588f" stroke-width="7" stroke-linecap="round"/><path d="M111 40L120 21l9 19z" fill="#e5588f"/></g>${nums}<circle cx="120" cy="120" r="8" fill="${INK}"/>`;
  return svg(240, 240, s, "A clock");
}

// ---- play money: our own simple drawings, never a copy of real coins or notes
export const COINS = [5, 10, 20, 50, 100, 200, 500, 1000] as const;
const R: Record<number, number> = { 5: 26, 10: 29, 20: 32, 50: 36, 100: 38 };
export function coin(c: number): string {
  if (c >= 200) {
    const [f, d] = c === 200 ? ["#cdb5f2", "#7a55c4"] : c === 500 ? ["#a9dfb9", "#2f8a55"] : ["#f7b1b1", "#c04545"];
    return `<svg class="note" viewBox="0 0 150 80" role="img" aria-label="${c / 100} dollar note"><rect x="2" y="2" width="146" height="76" rx="8" fill="${f}" stroke="${d}" stroke-width="4"/><circle cx="75" cy="40" r="27" fill="#fff"/>${text(75, 50, `$${c / 100}`, 28, d)}${text(22, 24, c / 100, 16, d)}${text(128, 70, c / 100, 16, d)}</svg>`;
  }
  const one = c === 100; // two colours, like the real one; the 5 cent coin is gold, the others are silver
  const gold = one || c === 5;
  return `<svg class="coin" viewBox="0 0 80 80" role="img" aria-label="${one ? "1 dollar" : `${c} cent`} coin"><circle cx="40" cy="42" r="${R[c]}" fill="${gold ? "#b98a1c" : "#7f8a99"}"/><circle cx="40" cy="40" r="${R[c]}" fill="${gold ? "#ffd34d" : "#dfe5ec"}"/><circle cx="40" cy="40" r="${R[c]! - (one ? 9 : 5)}" fill="${one ? "#e8edf3" : "none"}" stroke="${gold ? "#c98c12" : "#a3aebb"}" stroke-width="2"/>${text(40, 49, one ? "$1" : `${c}¢`, c < 20 ? 23 : 25)}</svg>`;
}
export const purse = (list: number[]) => `<div class="purse">${list.map(coin).join("")}</div>`;

export const fraction = (a: number, b: number) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
export function pie(a: number, b: number, colour = "#ff9a3d"): string {
  if (b === 1) return svg(200, 200, `<circle cx="100" cy="100" r="92" fill="${colour}" stroke="${INK}" stroke-width="4"/>`);
  let s = "";
  for (let i = 0; i < b; i++) {
    const p = (k: number) => [100 + 92 * Math.sin((k * 2 * Math.PI) / b), 100 - 92 * Math.cos((k * 2 * Math.PI) / b)].map((x) => x.toFixed(1)).join(" ");
    s += `<path class="${i < a ? "on" : "off"}" d="M100 100L${p(i)}A92 92 0 0 1 ${p(i + 1)}z" fill="${i < a ? colour : "#fff6e6"}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  }
  return svg(200, 200, s, `${a} of ${b} equal parts coloured`);
}
export function bar(parts: string[]): string {
  const w = 360 / parts.length;
  return svg(364, 74, parts.map((c, i) => `<rect x="${2 + i * w}" y="4" width="${w}" height="66" fill="${c}" stroke="${INK}" stroke-width="4"/>`).join(""), `A bar with ${parts.length} equal parts`);
}
export const shades = (b: number, ...runs: Array<[number, string]>) => {
  const a = runs.flatMap(([n, c]) => Array(n).fill(c) as string[]);
  return [...a, ...(Array(b - a.length).fill("#fff6e6") as string[])];
};

/** hundreds, tens and ones as blocks */
export function blocks(v: number): string {
  const [h, t, o] = [Math.floor(v / 100), Math.floor(v / 10) % 10, v % 10];
  let s = "";
  for (let i = 0; i < h; i++) {
    const [x, y] = [(i % 3) * 58, Math.floor(i / 3) * 58];
    s += `<g transform="translate(${x} ${y})"><rect width="52" height="52" rx="4" fill="#8a70e0" stroke="#5f45b5" stroke-width="2.500"/><path d="M10 0V52M21 0V52M31 0V52M42 0V52M0 10H52M0 21H52M0 31H52M0 42H52" stroke="#fff" stroke-opacity=".45"/></g>`;
  }
  const tx = h ? Math.min(h, 3) * 58 + 18 : 0;
  for (let i = 0; i < t; i++) s += `<g transform="translate(${tx + (i % 5) * 17} ${Math.floor(i / 5) * 84})"><rect width="12" height="78" rx="3" fill="#f27ba9" stroke="#b52c66" stroke-width="2"/><path d="M0 8H12M0 16H12M0 23H12M0 31H12M0 39H12M0 47H12M0 55H12M0 62H12M0 70H12" stroke="#fff" stroke-opacity=".6"/></g>`;
  const ox = tx + (t ? Math.min(t, 5) * 17 + 18 : 0);
  for (let i = 0; i < o; i++) s += `<rect x="${ox + (i % 3) * 21}" y="${Math.floor(i / 3) * 21}" width="16" height="16" rx="3" fill="#ffb01f" stroke="#c97f06" stroke-width="2"/>`;
  return svg(ox + 66, h > 6 ? 172 : t > 5 ? 164 : h > 3 ? 112 : 82, s, "Blocks for hundreds, tens and ones");
}

/** ten ones and one ten, with the arrow showing which way they change */
export function trade(join: boolean): string {
  const ones = Array.from({ length: 10 }, (_, i) => `<rect x="${(i % 5) * 24}" y="${Math.floor(i / 5) * 24 + 32}" width="19" height="19" rx="4" fill="#ffb01f" stroke="#c97f06" stroke-width="2"/>`).join("");
  const ten = `<rect width="16" height="104" rx="4" fill="#f27ba9" stroke="#b52c66" stroke-width="2"/><path d="M0 10H16M0 21H16M0 31H16M0 42H16M0 52H16M0 62H16M0 73H16M0 83H16M0 94H16" stroke="#fff" stroke-opacity=".7"/>`;
  return svg(260, 108, `<g transform="translate(${join ? 4 : 136} 0)">${ones}</g><g transform="translate(${join ? 210 : 34} 2)">${ten}</g><path d="M${join ? 138 : 70} 54h44m-14-13l15 13-15 13" fill="none" stroke="#5f45b5" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`, join ? "Ten ones turn into one ten" : "One ten turns into ten ones");
}
export function bond(whole: number | null, parts: Array<number | null>): string {
  const dot = (x: number, y: number, r: number, v: number | null, f: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v === null ? "#fff0f6" : f}" stroke="${v === null ? "#e5588f" : INK}" stroke-width="5" ${v === null ? 'stroke-dasharray="11 8" class="hole"' : ""}/>${text(x, y + r * 0.36, v ?? "?", r * 0.98, v === null ? "#c02a72" : INK, v === null ? 'class="hole-t"' : "")}`;
  const xs = parts.length === 2 ? [90, 270] : [60, 180, 300];
  return svg(360, 240, xs.map((x) => `<path d="M180 62L${x} 178" stroke="${INK}" stroke-width="8"/>`).join("") + dot(180, 58, 50, whole, "#ffd44f") + parts.map((p, i) => dot(xs[i]!, 184, parts.length === 2 ? 50 : 44, p, ["#bfeed4", "#d9caff", "#ffd3e4"][i]!)).join(""), "A number bond: one whole and its parts");
}
/** two colours of dots, so the parts can be counted */
export function dots(a: number, b: number): string {
  const n = a + b;
  return svg(10 * 32, Math.ceil(n / 10) * 32, Array.from({ length: n }, (_, i) => `<circle cx="${16 + (i % 10) * 32}" cy="${16 + Math.floor(i / 10) * 32}" r="13" fill="${i < a ? "#3fb58c" : "#8a70e0"}"/>`).join(""), `${a} and ${b} dots`);
}
export function pairs(n: number): string {
  const c = Math.ceil(n / 2);
  return svg(c * 40, 92, Array.from({ length: n }, (_, i) => `<g class="p${i}" transform="translate(${Math.floor(i / 2) * 40} ${(i % 2) * 46})"><circle cx="20" cy="22" r="17" fill="${i === n - 1 && n % 2 ? "#ff8a5c" : "#ffc52e"}" stroke="#4a2810" stroke-width="2.500"/><path d="M14 27q6 6 12 0" stroke="#4a2810" stroke-width="2.500" fill="none" stroke-linecap="round"/><circle cx="14.500" cy="19" r="2.400" fill="#4a2810"/><circle cx="25.500" cy="19" r="2.400" fill="#4a2810"/></g>`).join(""), `${n} faces in pairs`);
}
/** g plates with t cookies each */
export function plates(g: number, t: number): string {
  const per = g <= 3 ? g : Math.ceil(g / 2);
  const cook = (x: number, y: number) => `<g transform="translate(${x} ${y})"><circle r="9.500" fill="#d99a4e" stroke="#a86a28" stroke-width="1.500"/><circle cx="-3" cy="-3" r="1.700" fill="#6b3a1e"/><circle cx="3.500" cy="0" r="1.700" fill="#6b3a1e"/><circle cx="-1" cy="4" r="1.700" fill="#6b3a1e"/></g>`;
  const rows = Math.ceil(t / 4);
  const H = Math.max(66, rows * 21 + 26);
  return svg(per * 104, Math.ceil(g / per) * (H + 8), Array.from({ length: g }, (_, i) => {
    const [x, y] = [(i % per) * 104 + 52, Math.floor(i / per) * (H + 8) + H / 2];
    return `<g class="plate" style="transform-box:fill-box;transform-origin:center"><ellipse cx="${x}" cy="${y}" rx="49" ry="${H / 2}" fill="#eef1fc" stroke="#aab6de" stroke-width="3"/>${Array.from({ length: t }, (_, j) => { const r = Math.floor(j / 4); const inRow = Math.min(4, t - r * 4); return cook(x + ((j % 4) - (inRow - 1) / 2) * 20.500, y + (r - (rows - 1) / 2) * 21); }).join("")}</g>`;
  }).join(""), `${g} groups of ${t}`);
}

export function ruler(from: number, to: number): string {
  const u = 32;
  const x = (c: number) => 22 + c * u;
  let s = `<rect x="4" y="74" width="${12 * u + 36}" height="58" rx="6" fill="#ffe08a" stroke="#b9750a" stroke-width="3"/>`;
  for (let i = 0; i <= 12; i++) s += `<path d="M${x(i)} 74v${22}" stroke="${INK}" stroke-width="3"/>${text(x(i), 120, i, 18)}${i < 12 ? `<path d="M${x(i + 0.5)} 74v13" stroke="${INK}" stroke-width="2"/>` : ""}`;
  s += `<path d="M${x(from)} 52H${x(to) - 20}L${x(to)} 40 ${x(to) - 20} 28H${x(from)}z" fill="#e5588f"/><path d="M${x(to) - 20} 28L${x(to)} 40 ${x(to) - 20} 52z" fill="#ffe3c2"/><path d="M${x(to) - 7} 36L${x(to)} 40l-7 4z" fill="${INK}"/><rect x="${x(from)}" y="28" width="14" height="24" fill="#5f45b5"/><path d="M${x(from)} 24V74M${x(to)} 24V74" stroke="#2f62b8" stroke-width="2.500" stroke-dasharray="6 5"/>${text(12 * u + 26, 90, "cm", 14)}`;
  return svg(12 * u + 44, 138, s, "A pencil above a ruler");
}
/** a kitchen scale; max on the dial, step between numbers, value */
export function scale(max: number, step: number, v: number, unit: string, thing: PictureId): string {
  const n = max / step;
  const ang = (x: number) => -135 + (x / max) * 270;
  let s = `<path d="M50 96H210L228 268H32z" fill="#5fc9d6"/><path d="M40 76H220v16H40z" fill="#3a9fb0"/><g transform="translate(130 180) scale(1.22) translate(-130 -168)"><circle cx="130" cy="168" r="68" fill="#fff" stroke="${INK}" stroke-width="4"/><path class="needle" d="M125.500 176L129 136V104h2v32l3.500 40z" fill="#e5308a" transform="rotate(${ang(v)} 130 168)"/>`;
  // the numbers lie on top of the needle, with a white edge, so none is crossed out
  for (let i = 0; i <= n; i++) {
    const t = (ang(i * step) * Math.PI) / 180;
    s += `<path d="M130 103v8" stroke="${INK}" stroke-width="3" transform="rotate(${ang(i * step)} 130 168)"/>${text(130 + 46 * Math.sin(t), 172 - 46 * Math.cos(t), i * step, n > 5 ? 10.5 : 14).replace("<text ", '<text paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round" ')}`;
  }
  // small marks halfway, where the needle can stop between two numbers
  if (step > 100) for (let x = step / 4; x < max; x += step / 4) if (x % step) s += `<path d="M130 103v${x % (step / 2) ? 4 : 7}" stroke="${INK}" stroke-width="2" transform="rotate(${ang(x)} 130 168)"/>`;
  s += `<circle cx="130" cy="168" r="6" fill="${INK}"/>${text(130, 208, unit, 14)}</g>`;
  return svg(260, 272, `${s}<svg x="90" y="0" width="80" height="80" viewBox="0 0 200 200">${picture(thing)}</svg>`, "A kitchen scale");
}
export function jug(max: number, v: number): string {
  const H = 180;
  const y = (x: number) => 206 - (x / max) * H;
  let s = `<path d="M60 ${y(v)}H200V206q0 8-8 8H68q-8 0-8-8z" fill="#6cc5ff" class="water"/><path d="M52 14H208q-8 8-8 18V206q0 10-10 10H70q-10 0-10-10V32q0-10-8-18z" fill="none" stroke="${INK}" stroke-width="5"/><path d="M200 60q46 0 46 50t-46 50" fill="none" stroke="${INK}" stroke-width="9"/>`;
  for (let i = 1; i <= max; i++) s += `<path d="M60 ${y(i)}h28" stroke="${INK}" stroke-width="3.500"/>${text(108, y(i) + 6, `${i} ℓ`, 17)}`;
  return svg(260, 224, s, "A jug of water");
}
export const balance = (l: PictureId, r: PictureId, tilt: number) => svg(320, 210, `<path d="M160 60V186M110 190H210" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><g transform="rotate(${tilt} 160 60)"><path d="M50 60H270" stroke="#e5588f" stroke-width="10" stroke-linecap="round"/></g>${([[50, l, -1], [270, r, 1]] as const).map(([x, p, d]) => { const dy = 110 * Math.sin((tilt * Math.PI) / 180) * d; return `<g transform="translate(${x} ${60 + dy})"><path d="M0 0L-38 78M0 0L38 78" stroke="${INK}" stroke-width="2.500"/><path d="M-46 78H46q-6 22-46 22T-46 78z" fill="#ffd44f" stroke="${INK}" stroke-width="3"/><svg x="-32" y="16" width="64" height="64" viewBox="0 0 200 200">${picture(p)}</svg></g>`; }).join("")}<circle cx="160" cy="60" r="9" fill="${INK}"/>`, "A balance");

export const SHAPES: Record<string, { sides: number; art: string }> = {
  circle: { sides: 0, art: '<circle cx="100" cy="100" r="80"/>' },
  triangle: { sides: 3, art: '<path d="M100 20L188 176H12z"/>' },
  square: { sides: 4, art: '<path d="M28 28H172V172H28z"/>' },
  rectangle: { sides: 4, art: '<path d="M8 48H192V152H8z"/>' },
  "half circle": { sides: 0, art: '<path d="M12 140A88 88 0 0 1 188 140z"/>' },
  "quarter circle": { sides: 0, art: '<path d="M30 170V30A140 140 0 0 1 170 170z"/>' },
};
export const SOLIDS: Record<string, string> = {
  cube: '<path d="M30 70L74 30H174V130L130 170H30z" fill="#a48cf0"/><path d="M30 70H130V170H30z" fill="#8a70e0"/><path d="M130 70L174 30V130L130 170z" fill="#6b50c4"/><path d="M30 70L74 30H174L130 70z" fill="#c9b8ff"/>',
  cuboid: '<path d="M8 84H152V160H8z" fill="#f27ba9"/><path d="M152 84L192 50V126L152 160z" fill="#c02a72"/><path d="M8 84L48 50H192L152 84z" fill="#ffb7d2"/>',
  cylinder: '<path d="M44 48V156q0 22 56 22t56-22V48z" fill="#5fc9d6"/><path d="M118 176q38-4 38-20V48l-38 14z" fill="#3a9fb0"/><ellipse cx="100" cy="48" rx="56" ry="20" fill="#b5ecf2"/>',
  cone: '<path d="M100 16L164 154q-6 24-64 24t-64-24z" fill="#ffb01f"/><path d="M100 16L164 154q-4 20-48 23z" fill="#d98a06"/>',
  sphere: '<circle cx="100" cy="100" r="78" fill="#3fb58c"/><path d="M100 178a78 78 0 0 0 66-118q-6 88-100 110 16 8 34 8z" fill="#2b8a68"/><ellipse cx="74" cy="66" rx="20" ry="13" fill="#fff" opacity=".6" transform="rotate(-30 74 66)"/>',
};
export const shape = (name: string, fill = "#ff8a5c", size = 1, turn = 0) => `<svg viewBox="0 0 200 200" role="img" aria-label="A shape"><g fill="${fill}" stroke="${INK}" stroke-width="7" stroke-linejoin="round" transform="translate(100 100) rotate(${turn}) scale(${size}) translate(-100 -100)">${SHAPES[name]!.art}</g></svg>`;
export const solid = (name: string) => svg(200, 200, `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round">${SOLIDS[name]}</g>`, "A solid");

/** a picture graph: rows of [name, picture, icons]; each icon stands for `each` */
export function graph(rows: Array<[string, PictureId, number]>, each: number, key: PictureId): string {
  const W = 400;
  let s = `<rect x="2" y="2" width="${W - 4}" height="${rows.length * 46 + 40}" rx="12" fill="#f7f3ff" stroke="${INK}" stroke-width="3"/><path d="M112 2V${rows.length * 46 + 8}M2 ${rows.length * 46 + 6}H${W - 2}" stroke="${INK}" stroke-width="2.500"/>`;
  const pic = (p: PictureId, x: number, y: number, z = 36) => `<svg x="${x}" y="${y}" width="${z}" height="${z}" viewBox="0 0 200 200">${picture(p)}</svg>`;
  rows.forEach(([name, , n], r) => {
    s += text(56, r * 46 + 36, name, 20) + Array.from({ length: n }, (_, i) => pic(key, 120 + i * 39, r * 46 + 8)).join("");
  });
  s += pic(key, 96, rows.length * 46 + 8, 28) + text(230, rows.length * 46 + 29, `stands for ${each} ${each === 1 ? "child" : "children"}`, 18);
  return svg(W, rows.length * 46 + 44, s, "A picture graph");
}

/** bar models for word problems */
export function model(kind: string, p: Array<number | string>): string {
  const box = (x: number, y: number, w: number, t: string | number, f: string) => `<rect x="${x}" y="${y}" width="${w}" height="44" rx="4" fill="${f}" stroke="${INK}" stroke-width="3"/>${text(x + w / 2, y + 30, t, 21, t === "?" ? "#c02a72" : INK)}`;
  const brace = (x: number, y: number, w: number, t: string | number) => `<path d="M${x} ${y}q0-12 12-12H${x + w / 2 - 10}q10 0 10-9 0 9 10 9H${x + w - 12}q12 0 12 12" fill="none" stroke="${INK}" stroke-width="3"/>${text(x + w / 2, y - 27, t, 22, t === "?" ? "#c02a72" : INK)}`;
  if (kind === "steps") return svg(360, 92, text(180, 34, p[0]!, 28, "#c02a72") + text(180, 78, p[1]!, 28, "#1c7a4e"));
  const [a, b] = p as [number, number];
  if (kind === "join") { const w = Math.max(80, Math.min(260, (340 * a) / (a + b))); return svg(360, 104, box(10, 54, w, a, "#bfeed4") + box(10 + w, 54, 340 - w, b, "#d9caff") + brace(10, 50, 340, "?")); }
  if (kind === "left") { const w = Math.max(80, Math.min(260, (340 * b) / a)); return svg(360, 104, box(10, 54, w, b, "#ffd3e4") + box(10 + w, 54, 340 - w, "?", "#fff6e6") + brace(10, 50, 340, a)); }
  if (kind === "compare") { const w = (340 * b) / a; return svg(360, 100, box(10, 2, 340, a, "#bfeed4") + box(10, 52, w, b, "#d9caff") + `<rect x="${10 + w}" y="52" width="${340 - w}" height="44" fill="none" stroke="#c02a72" stroke-width="3" stroke-dasharray="8 6"/>` + text(10 + w + (340 - w) / 2, 82, "?", 22, "#c02a72")); }
  const [n, each] = kind === "groups" ? [a, String(b)] : [b, "?"];
  return svg(360, 104, Array.from({ length: n }, (_, i) => box(10 + (i * 340) / n, 54, 340 / n, each, kind === "groups" ? "#fff0b8" : "#fff6e6")).join("") + brace(10, 50, 340, kind === "groups" ? "?" : a));
}
