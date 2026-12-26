/** A cat and a box, for in, on, under, behind, next to, between and in front of. 300 x 180. */
import { picture } from "@thaenee/ui/pictures.ts";
const cat = (x: number, y: number, z = 92) => picture("cat").replace("<svg ", `<svg x="${x}" y="${y}" width="${z}" height="${z}" `);
const box = (x: number, y = 92, w = 96, h = 70) => `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="#d79a55" stroke="#8a5420" stroke-width="4" stroke-linejoin="round"/><path d="M${x + w / 2 - 9} ${y}h18v${h * 0.45}h-18z" fill="#f0c78d"/>`;
const flaps = (x: number, y = 92, w = 96) => `<path d="M${x} ${y}l-20-20M${x + w} ${y}l20-20" stroke="#8a5420" stroke-width="7" stroke-linecap="round"/>`;
const floor = '<path d="M10 164H290" stroke="#9fb4bd" stroke-width="4" stroke-linecap="round"/>';
const DRAW: Record<string, string> = {
  in: `<path d="M102 92h96v24h-96z" fill="#8a5420"/>${cat(104, 34)}${box(102, 98, 96, 64)}${flaps(102, 98)}`,
  on: `${box(102)}${cat(104, 6)}`,
  under: `${cat(104, 70)}<path d="M54 52H246v14H54z" fill="#d79a55" stroke="#8a5420" stroke-width="4"/><path d="M68 66v98M232 66v98" stroke="#8a5420" stroke-width="9" stroke-linecap="round"/>`,
  behind: `${cat(140, 42, 100)}${box(92, 84, 96, 78)}`,
  "next to": `${box(62)}${cat(166, 72)}`,
  between: `${box(12)}${cat(104, 72)}${box(192)}`,
  "in front of": `${box(92, 62, 116, 92)}${cat(108, 78, 90)}`,
};
export const place = (where: string): string => `<svg viewBox="0 0 300 180" role="img" aria-label="A cat and a box">${floor}${DRAW[where] ?? ""}</svg>`;
