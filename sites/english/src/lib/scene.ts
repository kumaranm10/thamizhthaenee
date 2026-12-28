/**
 * A little moving picture for a word, written as a short line of text. Tokens stand side by side:
 * emoji, "short text", and one letter after a token says how it moves. The first token may be =night.
 *   > runs right   < runs left   { comes in from the right   } comes in from the left   ^ rises   v falls   . hops
 *   ~ sways   ! shakes   * beats   @ spins   + grows   - shrinks   & twinkles   ? comes and goes   x fades   o circles
 * P1 or P2 instead of tokens: one or two painted pictures (public/images/words/<slug>-1.webp).
 */
const MOVE: Record<string, string> = { ">": "run", "<": "back", "{": "inr", "}": "inl", "^": "up", v: "down", ".": "hop", "~": "sway", "!": "shake", "*": "beat", "@": "spin", "+": "grow", "-": "shrink", "&": "twinkle", "?": "blink", x: "fade", o: "circle" };
const safe = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
/** how many characters a reader sees */
const count = (t: string) => [...t.replace(/\u200d./gu, "").replace(/[\ufe0f\u20e3]|[\u{1f3fb}-\u{1f3ff}]/gu, "").replace(/([\u{1f1e6}-\u{1f1ff}]){2}/gu, "F")].length;
export interface Part { text: string; quoted: boolean; move: string }
export function parts(scene: string): { night: boolean; list: Part[] } {
  const list: Part[] = [];
  let night = false;
  for (const [t, q, s1] of scene.matchAll(/"([^"]*)"(\S?)|\S+/g)) {
    if (t === "=night") night = true;
    else if (q !== undefined) list.push({ text: q, quoted: true, move: MOVE[s1 ?? ""] ?? "" });
    else {
      const m = MOVE[t.at(-1)!];
      list.push({ text: m ? t.slice(0, -1) : t, quoted: false, move: m ?? "" });
    }
  }
  if (list.length && !list.some((p) => p.move)) list.at(-1)!.move = "beat"; // no picture stands still
  return { night, list };
}
export const painted = (scene: string) => /^P[12]/.test(scene);
/** the picture as HTML; `label` is what a screen reader says */
export function drawScene(scene: string, slug: string, label = ""): string {
  const role = label ? `role="img" aria-label="${safe(label)}"` : 'aria-hidden="true"';
  if (painted(scene)) {
    const two = scene[1] === "2";
    const img = (n: number) => `<img src="/images/words/${slug}-${n}.webp" alt="" loading="lazy" decoding="async" width="400" height="330">`;
    return `<span class="scn pics m-${MOVE[scene.slice(2)] ?? "breathe"}${two ? " two" : ""}" ${role}>${img(1)}${two ? img(2) : ""}</span>`;
  }
  const { night, list } = parts(scene);
  const size = (ps: Part[]) => ps.reduce((n, p) => n + (p.quoted ? Math.max(1.2, p.text.length * 0.4 + 0.5) : count(p.text) * 1.25), 0) + (ps.length - 1) * 0.15;
  const show = (ps: Part[], from: number) => ps.map((p, i) => `<span class="${p.quoted ? "tx" : "em"}${p.move ? ` m-${p.move}` : ""}" style="--i:${from + i}">${safe(p.text)}</span>`).join("");
  const wide = size(list);
  const open = (cls: string, n: number) => `<span class="scn${night ? " night" : ""}${cls}" style="--n:${n.toFixed(2)}" ${role}>`;
  if (wide <= 5) return `${open("", wide)}${show(list, 0)}</span>`;
  // many things: two rows, so that they stay large
  if (list.length === 1) return `${open(" rows", wide / 2 + 0.7)}${show(list, 0)}</span>`;
  let cut = 1;
  const at = (k: number) => Math.max(size(list.slice(0, k)), size(list.slice(k)));
  for (let k = 2; k < list.length; k++) if (at(k) < at(cut)) cut = k;
  return `${open(" rows", at(cut))}<span class="row">${show(list.slice(0, cut), 0)}</span><span class="row">${show(list.slice(cut), cut)}</span></span>`;
}
