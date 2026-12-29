/** Pieces of drawings that the games share. The stories themselves are 3D boards: src/lib/scenes.ts, with their words in shows.json. */
import { PICTURES } from "@thaenee/ui/pictures.ts";

type P = keyof typeof PICTURES;
/** a word picture at x, y; `cls` moves it, the outer group places it */
const pic = (id: P, x: number, y: number, z: number, cls = "") => `<g transform="translate(${x} ${y}) scale(${z})"><g class="${cls}">${PICTURES[id]}</g></g>`;
const at = (x: number, y: number, inner: string, cls = "", z = 1) => `<g transform="translate(${x} ${y})${z === 1 ? "" : ` scale(${z})`}"><g class="${cls}">${inner}</g></g>`;
const word = (x: number, y: number, t: string, cls = "", fill = "#123f2a", z = 34) => {
  const w = t.length * z * 0.56 + 34;
  return `<g transform="translate(${x} ${y})"><g class="tag ${cls}"><rect x="${-w / 2}" y="${-z * 0.82}" width="${w}" height="${z * 1.64}" rx="${z * 0.82}" fill="#fff"/><text y="${z * 0.36}" text-anchor="middle" font-size="${z}" font-weight="700" fill="${fill}">${t}</text></g></g>`;
};
const eye = (x: number, y: number, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b1a0e"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.36}" fill="#fff"/>`;
const smile = (x: number, y: number, w = 14) => `<path d="M${x - w} ${y}q${w} ${w} ${w * 2} 0" stroke="#2b1a0e" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const badge = (x: number, y: number, ok: boolean, cls: string) => at(x, y, `<circle r="34" fill="${ok ? "#2f9e6b" : "#d0402f"}" stroke="#fff" stroke-width="6"/><path d="${ok ? "M-15 1L-4 12L16 -11" : "M-12 -12L12 12M12 -12L-12 12"}" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, cls);
export const SUN = `<g class="rays">${Array.from({ length: 12 }, (_, i) => `<path d="M0 -72L8 -100L-8 -100z" fill="#ffb01f" transform="rotate(${i * 30})"/>`).join("")}</g><circle r="62" fill="#ffd23f"/><circle r="50" fill="#ffe27a"/>${eye(-17, -6)}${eye(17, -6)}${smile(0, 12)}<circle cx="-32" cy="10" r="8" fill="#ff9d5c" opacity=".7"/><circle cx="32" cy="10" r="8" fill="#ff9d5c" opacity=".7"/>`;
const CLOUD = (f: string, f2: string) => `<path d="M-120 50a48 48 0 0 1 6-95a70 70 0 0 1 128-24a58 58 0 0 1 90 32a44 44 0 0 1 14 87z" fill="${f}"/><path d="M-120 50a48 48 0 0 1-34-26q60 18 132 6t132-10a44 44 0 0 1 8 30z" fill="${f2}"/>`;
const drop = (x: number, y: number, cls = "", z = 1) => at(x, y, `<path d="M0 -16C8 -4 12 2 12 9A12 12 0 0 1 -12 9C-12 2 -8 -4 0 -16z" fill="#3b9df0"/><path d="M-6 8q1 6 6 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`, cls, z);
const rain = (x0: number, x1: number, y: number, n: number) => Array.from({ length: n }, (_, i) => drop(x0 + ((x1 - x0) * i) / (n - 1), y + (i % 3) * 16, `fall f${i % 4}`)).join("");
const grass = (y: number, a = "#7fce6d", b = "#4fae57") => `<path d="M0 ${y}Q200 ${y - 34} 420 ${y - 6}T800 ${y - 14}V600H0z" fill="${a}"/><path d="M0 ${y + 46}Q260 ${y + 14} 800 ${y + 52}V600H0z" fill="${b}"/>`;
const sky = (id: string, a: string, b: string) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path d="M0 0H800V600H0z" fill="url(#${id})"/>`;

// ---- pieces shared with the games
const WING = `<path d="M4 0C20 -78 104 -104 112 -52C117 -14 60 6 4 6z" fill="#f58220"/><path d="M4 6C52 8 94 22 80 62C66 94 16 62 4 12z" fill="#ffb01f"/><path d="M18 -12C34 -56 82 -74 92 -48C94 -24 52 -6 18 -4z" fill="#ffd166"/><circle cx="60" cy="42" r="10" fill="#fff3c4"/><circle cx="98" cy="-56" r="5" fill="#fff"/>`;
export const BUTTERFLY = `<g class="wing-r">${WING}</g><g transform="scale(-1 1)"><g class="wing-l">${WING}</g></g><ellipse cy="6" rx="9" ry="42" fill="#4a2810"/><circle cy="-42" r="13" fill="#4a2810"/><path d="M-4 -52q-6 -24 -22 -28M4 -52q6 -24 22 -28" stroke="#4a2810" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-5" cy="-44" r="3.500" fill="#fff"/><circle cx="5" cy="-44" r="3.500" fill="#fff"/>`;
export const CATERPILLAR = `${[-88, -58, -28, 2, 32].map((x, i) => `<g class="seg g${i}"><path d="M${x - 6} 20v14M${x + 8} 20v14" stroke="#2c6b34" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" r="26" fill="${i % 2 ? "#a5d84c" : "#7cc242"}"/><circle cx="${x}" cy="-8" r="7" fill="#ffe27a"/></g>`).join("")}<g class="seg g5"><circle cx="66" cy="-8" r="32" fill="#8fd04a"/><path d="M56 -38q-4 -18 -14 -22M76 -38q4 -18 14 -22" stroke="#2c6b34" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="42" cy="-61" r="6" fill="#e5588f"/><circle cx="91" cy="-61" r="6" fill="#e5588f"/>${eye(58, -12, 6)}${eye(78, -12, 6)}${smile(68, 4, 10)}</g>`;
export const CHRYSALIS = `<path d="M-6 -8L0 -26L6 -8z" fill="#6b4a2a"/><path d="M0 -14C40 -4 40 52 26 88C18 112 6 126 0 138C-6 126 -18 112 -26 88C-40 52 -40 -4 0 -14z" fill="#7fbf5b"/><path d="M-30 32Q0 50 30 32M-29 60Q0 78 29 60M-20 90Q0 102 20 90" stroke="#4f8f3a" stroke-width="4" fill="none"/><path d="M-22 14Q0 26 22 14" stroke="#ffd44f" stroke-width="6" fill="none" stroke-linecap="round"/>`;
const EGG = `<ellipse rx="13" ry="17" fill="#fffbe6" stroke="#e0c98a" stroke-width="3"/><path d="M-5 -6q2 -6 6 -7" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
const SPAWN = Array.from({ length: 9 }, (_, i) => `<circle cx="${((i % 3) - 1) * 34 + (Math.floor(i / 3) % 2) * 12}" cy="${(Math.floor(i / 3) - 1) * 30}" r="20" fill="#d6f0f7" stroke="#8cc7d8" stroke-width="3"/><circle cx="${((i % 3) - 1) * 34 + (Math.floor(i / 3) % 2) * 12}" cy="${(Math.floor(i / 3) - 1) * 30}" r="7" fill="#33463a"/>`).join("");
const TADPOLE = (legs: boolean) => `<path d="M14 0Q44 -22 ${legs ? 58 : 84} 2Q46 20 14 10z" fill="${legs ? "#5fa84f" : "#4d6b52"}"/>${legs ? `<path d="M4 20q14 18 -2 26M-32 18q-14 12 -4 26" stroke="#5fa84f" stroke-width="9" fill="none" stroke-linecap="round"/>` : ""}<ellipse cx="-16" rx="38" ry="28" fill="${legs ? "#6fbf5b" : "#5a7d60"}"/>${eye(-32, -8, 6)}${smile(-32, 8, 8)}`;
const CHICK = `<path d="M-8 34v16M12 34v16" stroke="#e58a12" stroke-width="6" stroke-linecap="round"/><circle cy="10" r="32" fill="#ffd23f"/><circle cx="10" cy="-26" r="22" fill="#ffdc5e"/><path d="M30 -28l16 6l-16 6z" fill="#f08a1d"/>${eye(16, -30, 5)}<path d="M-20 6q14 16 26 0" fill="#f5b301"/>`;
const SEED = `<path d="M-26 -8C-22 -32 18 -34 28 -8C36 16 14 26 4 14C-4 6 -10 20 -22 12C-30 6 -28 0 -26 -8z" fill="#f2c78c" stroke="#b97a3a" stroke-width="3"/><path d="M-14 -12q8 -10 22 -8" stroke="#fff3dc" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const LEAF = `<path d="M0 0C24 -46 96 -56 138 -30C116 14 40 26 0 0z" fill="#58b947"/><path d="M4 -2Q60 -26 122 -28" stroke="#3b8f38" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const BLOOM = `${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-34" rx="22" ry="30" fill="#e889c4" transform="rotate(${a})"/>`).join("")}<circle r="19" fill="#ffd23f"/>`;
const box = (inner: string, v = "-60 -60 120 120") => `<svg viewBox="${v}" aria-hidden="true">${inner}</svg>`;
/** stages of a life, for the game "Who Grows Up?" */
export const STAGES: Record<string, string> = {
  egg: box(`<path d="M0 -46C26 -46 40 -4 40 14A40 36 0 0 1 -40 14C-40 -4 -26 -46 0 -46z" fill="#f3d3b0" stroke="#c99a6b" stroke-width="3"/><path d="M-22 -4q4 -18 14 -24" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>`),
  "tiny egg": box(`<g transform="translate(-54 26) scale(.86)">${LEAF}</g><g transform="translate(6 -8)">${EGG}</g>`), caterpillar: box(CATERPILLAR, "-120 -100 230 180"), chrysalis: box(CHRYSALIS, "-90 -36 180 184"), butterfly: box(BUTTERFLY, "-124 -110 248 210"),
  "frog eggs": box(SPAWN, "-64 -60 136 120"), tadpole: box(TADPOLE(false), "-64 -60 156 120"), "young frog": box(TADPOLE(true), "-64 -54 130 110"), frog: box(PICTURES.frog),
  chick: box(CHICK), hen: box(PICTURES.hen),
  seed: box(SEED, "-50 -50 100 100"), shoot: box(`<path d="M-60 26H60V60H-60z" fill="#8a5a34"/><path d="M0 28V-10" stroke="#58b947" stroke-width="9" stroke-linecap="round"/><g transform="translate(0 -8) scale(.36)">${LEAF}<g transform="scale(-1 1)">${LEAF}</g></g>`),
  "plant with flowers": box(`<path d="M-60 36H60V60H-60z" fill="#8a5a34"/><path d="M0 38V-24" stroke="#58b947" stroke-width="8"/><g transform="translate(0 16) scale(.4)">${LEAF}<g transform="scale(-1 1)">${LEAF}</g></g><g transform="translate(0 -26) scale(.52)">${BLOOM}</g>`),
};
/** the plant of the game "Plant Detective": the part asked for wiggles and glows */
export const plant = (part: string): string => {
  const c = (k: string) => `part${k === part ? " ask" : ""}`;
  return `<svg viewBox="0 -24 400 444" aria-hidden="true"><path d="M20 290Q200 270 380 290V416H20z" fill="#8a5a34"/><path d="M20 290Q200 270 380 290V304Q200 284 20 304z" fill="#6fbf5b"/><g class="${c("root")}"><path d="M200 288Q196 330 202 396M200 312Q160 330 128 366M200 318Q240 332 274 366M200 346Q176 366 164 396M202 346Q226 364 240 392" stroke="#f3dcb0" stroke-width="9" fill="none" stroke-linecap="round"/></g><g class="${c("stem")}"><path d="M200 290Q194 200 200 100" stroke="#3f9a3c" stroke-width="15" fill="none" stroke-linecap="round"/></g><g class="${c("leaf")}"><g transform="translate(200 226)">${LEAF}</g><g transform="translate(198 190) scale(-1 1)">${LEAF}</g></g><g class="${c("flower")}"><g transform="translate(200 82) scale(1.150)">${BLOOM}</g></g></svg>`;
};
