/**
 * A stack of A4 pages. Everything drawn on them can be shown as SVG and saved as PDF.
 * The PDF is written here, without any library: plain PDF 1.7, no scripts, no password, nothing locked,
 * so every reader opens it and a child can draw on it with a pen or a finger.
 * Units are points (595 x 842 to a page), y goes down.
 */
import FONT from "./font.json";

export const W = 595;
export const H = 842;
type Face = "r" | "b";
type Glyphs = Record<string, [number, string]>;
const FONTS = FONT as unknown as Record<Face, Glyphs>;
export interface Ink { fill?: string; line?: string; width?: number; dash?: number[] }
type Seg = [string, ...number[]];
type Op = { t: "text"; x: number; y: number; size: number; s: string; face: Face; fill: string } | ({ t: "path"; d: Seg[] } & Ink);

/** what the font has; anything else becomes a plain letter or is left out, so a page can never break */
export const clean = (s: string): string => [...s.normalize("NFC").replace(/[‘`]/g, "’").replace(/—/g, "–")].filter((c) => c in FONTS.r).join("");
export const widthOf = (s: string, size: number, face: Face = "r"): number => ([...clean(s)].reduce((n, c) => n + FONTS[face][c]![0], 0) * size) / 1000;

/** SVG path data to absolute M L C Z, moved and scaled */
export function path(d: string, dx = 0, dy = 0, k = 1): Seg[] {
  const out: Seg[] = [];
  const parts = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  let [x, y, sx, sy, cx, cy] = [0, 0, 0, 0, 0, 0];
  let cmd = "";
  let prev = "";
  let i = 0;
  const num = () => Number(parts[i++]);
  const put = (c: string, ...p: number[]) => out.push([c, ...p.map((v, j) => (j % 2 ? v * k + dy : v * k + dx))]);
  while (i < parts.length) {
    if (/[a-zA-Z]/.test(parts[i]!)) cmd = parts[i++]!;
    const up = cmd.toUpperCase();
    const [ox, oy] = cmd === up ? [0, 0] : [x, y];
    if (up === "Z") { out.push(["Z"]); [x, y] = [sx, sy]; prev = up; cmd = ""; continue; }
    if (up === "M") { x = ox + num(); y = oy + num(); [sx, sy] = [x, y]; put("M", x, y); cmd = cmd === "M" ? "L" : "l"; }
    else if (up === "L") { x = ox + num(); y = oy + num(); put("L", x, y); }
    else if (up === "H") { x = ox + num(); put("L", x, y); }
    else if (up === "V") { y = oy + num(); put("L", x, y); }
    else if (up === "C" || up === "S") {
      const a = up === "C" ? [ox + num(), oy + num()] : /[CS]/.test(prev) ? [2 * x - cx, 2 * y - cy] : [x, y];
      [cx, cy] = [ox + num(), oy + num()];
      x = ox + num(); y = oy + num();
      put("C", a[0]!, a[1]!, cx, cy, x, y);
    } else if (up === "Q") {
      const [qx, qy] = [ox + num(), oy + num()];
      const [x0, y0] = [x, y];
      x = ox + num(); y = oy + num();
      put("C", x0 + (2 / 3) * (qx - x0), y0 + (2 / 3) * (qy - y0), x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), x, y);
    } else throw new Error(`path: ${cmd || parts[i]}`);
    prev = up;
  }
  return out;
}
const n = (v: number) => String(Math.round(v * 100) / 100);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const K = 0.5523;

export class Paper {
  readonly pages: Op[][] = [];
  /** the words on each page, for tests and for people who cannot see it */
  constructor(readonly title: string, readonly lang = "en") {}
  page(): void { this.pages.push([]); }
  private add(o: Op) { this.pages[this.pages.length - 1]!.push(o); }

  text(s: string, x: number, y: number, size: number, o: { face?: Face; fill?: string; at?: "left" | "mid" | "right" } = {}): number {
    const t = clean(s);
    const w = widthOf(t, size, o.face);
    if (t.trim()) this.add({ t: "text", x: o.at === "mid" ? x - w / 2 : o.at === "right" ? x - w : x, y, size, s: t, face: o.face ?? "r", fill: o.fill ?? "#1b1330" });
    return w;
  }
  /** text that goes on in the next line; gives back the y below it */
  wrap(s: string, x: number, y: number, size: number, width: number, o: { face?: Face; fill?: string; lead?: number } = {}): number {
    let line = "";
    const lead = o.lead ?? size * 1.4;
    for (const w of clean(s).split(" ")) {
      const next = line ? `${line} ${w}` : w;
      if (line && widthOf(next, size, o.face) > width) { this.text(line, x, y, size, o); y += lead; line = w; } else line = next;
    }
    this.text(line, x, y, size, o);
    return y + lead;
  }
  path(d: string, ink: Ink, x = 0, y = 0, k = 1): void { this.add({ t: "path", d: path(d, x, y, k), ...ink }); }
  line(x1: number, y1: number, x2: number, y2: number, line = "#1b1330", width = 1, dash?: number[]): void { this.path(`M${x1} ${y1}L${x2} ${y2}`, { line, width, dash }); }
  circle(x: number, y: number, r: number, ink: Ink): void {
    const q = r * K;
    this.path(`M${x + r} ${y}C${x + r} ${y + q} ${x + q} ${y + r} ${x} ${y + r}C${x - q} ${y + r} ${x - r} ${y + q} ${x - r} ${y}C${x - r} ${y - q} ${x - q} ${y - r} ${x} ${y - r}C${x + q} ${y - r} ${x + r} ${y - q} ${x + r} ${y}Z`, ink);
  }
  box(x: number, y: number, w: number, h: number, ink: Ink, r = 0): void {
    const q = r * (1 - K);
    this.path(r ? `M${x + r} ${y}H${x + w - r}C${x + w - q} ${y} ${x + w} ${y + q} ${x + w} ${y + r}V${y + h - r}C${x + w} ${y + h - q} ${x + w - q} ${y + h} ${x + w - r} ${y + h}H${x + r}C${x + q} ${y + h} ${x} ${y + h - q} ${x} ${y + h - r}V${y + r}C${x} ${y + q} ${x + q} ${y} ${x + r} ${y}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z`, ink);
  }

  svg(i: number): string {
    const body = this.pages[i]!.map((o) => {
      if (o.t === "text") return `<text x="${n(o.x)}" y="${n(o.y)}" font-size="${n(o.size)}"${o.face === "b" ? ' font-weight="700"' : ""} fill="${o.fill}">${esc(o.s)}</text>`;
      const d = o.d.map(([c, ...p]) => c + p.map(n).join(" ")).join("");
      return `<path d="${d}" fill="${o.fill ?? "none"}"${o.line ? ` stroke="${o.line}" stroke-width="${n(o.width ?? 1)}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash.map(n).join(" ")}"` : ""}` : ""}/>`;
    }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" font-family="Andika, system-ui, sans-serif" xml:space="preserve" role="img" aria-label="${esc(this.title)}, ${i + 1} / ${this.pages.length}">${body}</svg>`;
  }

  async pdf(): Promise<Uint8Array<ArrayBuffer>> {
    const enc = new TextEncoder();
    const objects: Array<string | { dict: string; data: string }> = [];
    const put = (o: string | { dict: string; data: string }) => objects.push(o); // gives back its number
    const rgb = (c: string) => [1, 3, 5].map((i) => n(parseInt(c.slice(i, i + 2), 16) / 255)).join(" ");
    const hex = (s: string) => `<FEFF${[...s].flatMap((c) => c.length > 1 ? [c.charCodeAt(0), c.charCodeAt(1)] : [c.charCodeAt(0)]).map((v) => v.toString(16).padStart(4, "0")).join("").toUpperCase()}>`;
    const code: Record<Face, Map<string, number>> = { r: new Map(), b: new Map() };
    const codes = (s: string, f: Face) => [...s].map((c) => { const m = code[f]; if (!m.has(c)) m.set(c, m.size + 1); return m.get(c)!.toString(16).padStart(2, "0"); }).join("");
    put("<< /Type /Catalog /Pages 2 0 R /Lang " + `(${this.lang}) /ViewerPreferences << /DisplayDocTitle true >> >>`);
    put(""); // 2: the list of pages
    put(`<< /Title ${hex(this.title)} /Author ${hex("Thamizh Thaenee, thamizhthaenee.com")} /Subject ${hex("Free workbook. Licence: CC BY 4.0, creativecommons.org/licenses/by/4.0")} /Creator ${hex("thamizhthaenee.com")} >>`);
    put(""); // 4: fonts and colours for all pages
    const kids: number[] = [];
    for (const ops of this.pages) {
      const data = ["1 0 0 -1 0 842 cm 1 J 1 j"];
      for (const o of ops) {
        if (o.t === "text") data.push(`BT /F${o.face} ${n(o.size)} Tf ${rgb(o.fill)} rg 1 0 0 -1 ${n(o.x)} ${n(o.y)} Tm <${codes(o.s, o.face)}> Tj ET`);
        else {
          const ink = `${o.fill ? `${rgb(o.fill)} rg ` : ""}${o.line ? `${rgb(o.line)} RG ${n(o.width ?? 1)} w [${(o.dash ?? []).map(n).join(" ")}] 0 d ` : ""}`;
          data.push(`${ink}${o.d.map(([c, ...p]) => `${p.map(n).join(" ")} ${{ M: "m", L: "l", C: "c", Z: "h" }[c]}`).join(" ")} ${o.fill && o.line ? "B" : o.fill ? "f" : o.line ? "S" : "n"}`);
        }
      }
      const body = put({ dict: "", data: data.join("\n") });
      kids.push(put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources 4 0 R /Contents ${body} 0 R >>`));
    }
    objects[1] = `<< /Type /Pages /Count ${kids.length} /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] >>`;
    // each letter that is used becomes one small drawing of a "type 3" font: real text, which can be searched and read aloud
    const faces: string[] = [];
    for (const f of ["r", "b"] as const) {
      const used = [...code[f]];
      if (!used.length) continue;
      const procs = used.map(([c]) => {
        const [adv, d] = FONTS[f][c]!;
        const seg = path(d);
        const xs = seg.flatMap((s) => s.slice(1).filter((_, i) => i % 2 === 0) as number[]);
        const ys = seg.flatMap((s) => s.slice(1).filter((_, i) => i % 2 === 1) as number[]);
        const bb = xs.length ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] : [0, 0, 0, 0];
        return put({ dict: "", data: `${adv} 0 ${bb.map(n).join(" ")} d1\n${seg.map(([k, ...p]) => `${p.map(n).join(" ")} ${{ M: "m", L: "l", C: "c", Z: "h" }[k]}`).join(" ")}${xs.length ? " f" : ""}` });
      });
      const uni = put({ dict: "", data: `/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /U def /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange\n${Array.from({ length: Math.ceil(used.length / 100) }, (_, k) => used.slice(k * 100, k * 100 + 100)).map((part) => `${part.length} beginbfchar\n${part.map(([c, v]) => `<${v.toString(16).padStart(2, "0")}> <${c.charCodeAt(0).toString(16).padStart(4, "0")}>`).join("\n")}\nendbfchar`).join("\n")}\nendcmap CMapName currentdict /CMap defineresource pop end end` });
      const font = put(`<< /Type /Font /Subtype /Type3 /FontBBox [0 0 0 0] /FontMatrix [0.001 0 0 0.001 0 0] /FirstChar 1 /LastChar ${used.length} /Widths [${used.map(([c]) => FONTS[f][c]![0]).join(" ")}] /Encoding << /Type /Encoding /Differences [1 ${used.map((_, i) => `/g${i + 1}`).join(" ")}] >> /CharProcs << ${procs.map((p, i) => `/g${i + 1} ${p} 0 R`).join(" ")} >> /Resources << >> /ToUnicode ${uni} 0 R >>`);
      faces.push(`/F${f} ${font} 0 R`);
    }
    objects[3] = `<< /Font << ${faces.join(" ")} >> >>`;

    const chunks: Uint8Array[] = [];
    const at: number[] = [];
    let size = 0;
    const push = (b: Uint8Array) => { chunks.push(b); size += b.length; };
    push(new Uint8Array([...enc.encode("%PDF-1.7\n%"), 0xe2, 0xe3, 0xcf, 0xd3, 10]));
    for (const [i, o] of objects.entries()) {
      at.push(size);
      if (typeof o === "string") push(enc.encode(`${i + 1} 0 obj\n${o}\nendobj\n`));
      else {
        const [data, packed] = await pack(enc.encode(o.data));
        push(enc.encode(`${i + 1} 0 obj\n<< /Length ${data.length}${packed ? " /Filter /FlateDecode" : ""} >>\nstream\n`));
        push(data);
        push(enc.encode("\nendstream\nendobj\n"));
      }
    }
    const xref = size;
    push(enc.encode(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${at.map((a) => `${String(a).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
    const out = new Uint8Array(size);
    let p = 0;
    for (const c of chunks) { out.set(c, p); p += c.length; }
    return out;
  }
}

/** the browser's own zip; an old browser without it saves a bigger file that opens just as well */
async function pack(raw: Uint8Array<ArrayBuffer>): Promise<[Uint8Array, boolean]> {
  if (typeof CompressionStream === "undefined" || raw.length < 120) return [raw, false];
  const s = new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"));
  return [new Uint8Array(await new Response(s).arrayBuffer()), true];
}
