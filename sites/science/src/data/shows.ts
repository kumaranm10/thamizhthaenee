/**
 * The animated stories. The words are in shows.json (one voice clip per line), the drawings are here (800 x 600),
 * and what moves at which step is in shows.css: a story carries the classes s0 ... sN ("from this step on") and isN ("only now").
 * Only transform and opacity move for ever; a line that draws itself does so once.
 */
import { PICTURES } from "@thaenee/ui/pictures.ts";
import DATA from "./shows.json";

export interface Show { id: string; topic: string; name: string; text: string; game: string; steps: string[] }
export const SHOWS = DATA as Show[];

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

// ---- the stories
const DOG = PICTURES.dog;
const robot = `<path d="M0 -196v-26" stroke="#5b6b78" stroke-width="7"/><circle cy="-228" r="10" fill="#e94e77"/><rect x="-52" y="-196" width="104" height="80" rx="18" fill="#9fb6c4"/><rect x="-38" y="-180" width="76" height="40" rx="12" fill="#24343f"/><circle cx="-17" cy="-160" r="9" fill="#6ee7ff"/><circle cx="17" cy="-160" r="9" fill="#6ee7ff"/><path d="M-20 -128h40" stroke="#5b6b78" stroke-width="6" stroke-linecap="round"/><path d="M-60 -98q-34 14 -26 54M60 -98q34 14 26 54" stroke="#7a93a3" stroke-width="16" fill="none" stroke-linecap="round"/><rect x="-60" y="-108" width="120" height="78" rx="16" fill="#7fa0b3"/><g class="battery"><rect x="-24" y="-88" width="44" height="26" rx="5" fill="#fff"/><rect x="20" y="-81" width="6" height="12" fill="#fff"/><rect x="-20" y="-84" width="24" height="18" rx="3" fill="#2fbf71"/></g><path d="M-30 -30V-8M30 -30V-8" stroke="#5b6b78" stroke-width="18"/><rect x="-52" y="-12" width="44" height="16" rx="8" fill="#5b6b78"/><rect x="8" y="-12" width="44" height="16" rx="8" fill="#5b6b78"/>`;

const magnet = (flip = false, cls = "") => { const [a, b, x, y] = flip ? ["#e2392d", "#2f6fd6", "N", "S"] : ["#2f6fd6", "#e2392d", "S", "N"]; return `<g class="${cls}"><path d="M-150 -42q0 -10 10 -10H0V52H-140q-10 0 -10 -10z" fill="${a}"/><path d="M0 -52H140q10 0 10 10V42q0 10 -10 10H0z" fill="${b}"/><path d="M-138 -40H138" stroke="#fff" stroke-width="7" opacity=".35" stroke-linecap="round"/><text x="-84" y="24" text-anchor="middle" font-size="68" font-weight="700" fill="#fff">${x}</text><text x="84" y="24" text-anchor="middle" font-size="68" font-weight="700" fill="#fff">${y}</text></g>`; };
const clip = `<path d="M-30 -10H22a12 12 0 0 1 0 24H-24a18 18 0 0 1 0 -36H26" stroke="#7d8b99" stroke-width="6" fill="none" stroke-linecap="round"/>`;
const cube = `<path d="M0 -40L40 -22V22L0 42L-40 22V-22z" fill="#bfe9fb"/><path d="M0 -40L40 -22L0 -4L-40 -22z" fill="#eefaff"/><path d="M0 -4L40 -22V22L0 42z" fill="#93d3f0"/><path d="M-28 -8v18" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
const puff = (x: number, k: number) => at(x, 170, `<path d="M0 0C-30 -30 30 -54 0 -90S20 -140 0 -160" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" opacity=".9"/>`, `steam v${k}`);
const child = `<path d="M300 600V420Q214 440 178 540L128 520Q172 330 310 262H490Q628 330 672 520L622 540Q586 440 500 420V600z" fill="#f3c08e"/><path d="M262 600V330Q262 246 352 240H448Q538 246 538 330V600z" fill="#ffe3c4"/><circle cx="400" cy="118" r="104" fill="#f7cda0"/><path d="M296 118C280 -20 520 -20 504 118C486 62 450 48 400 50S314 62 296 118z" fill="#3a2417"/><circle cx="296" cy="124" r="17" fill="#f3c08e"/><circle cx="504" cy="124" r="17" fill="#f3c08e"/>${eye(364, 108, 9)}${eye(436, 108, 9)}<circle cx="334" cy="142" r="13" fill="#f59a7b" opacity=".6"/><circle cx="466" cy="142" r="13" fill="#f59a7b" opacity=".6"/>`;
const GULLET = "M400 178V300Q400 322 420 330";
const SMALL = "M402 412Q398 436 372 440C322 446 330 472 400 470S470 492 400 496S330 520 398 522S446 536 420 540";
const LARGE = "M420 540H336Q312 540 312 512V440Q312 420 336 420H464Q490 420 490 446V520Q490 556 452 560Q408 562 404 600";

export const DRAWINGS: Record<string, string> = {
  living: `${sky("lv", "#bfe9ff", "#f3fbe6")}${grass(452)}
    ${at(230, 500, `<g transform="translate(0 -92) scale(1.9)"><g class="breath">${DOG}</g></g>`, "dog")}
    ${at(330, 330, `<path d="M0 0q22 -14 44 0t44 0M6 26q18 -12 36 0t36 0" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>`, "air")}
    ${at(396, 524, `<ellipse cy="-14" rx="46" ry="13" fill="#4aa9ee"/><path d="M-52 -14H52L40 18H-40z" fill="#3b82f6"/><path d="M-20 -16h22" stroke="#c4e8ff" stroke-width="5" stroke-linecap="round"/>`, "bowl drink")}
    ${at(96, 520, `<ellipse cy="-14" rx="46" ry="13" fill="#a4552b"/><path d="M-52 -14H52L40 18H-40z" fill="#e94e77"/><circle cx="-18" cy="-20" r="9" fill="#8a4a1c"/><circle cx="4" cy="-23" r="9" fill="#8a4a1c"/><circle cx="24" cy="-19" r="9" fill="#8a4a1c"/>`, "bowl")}
    ${pic("dog", 74, 510, 0.95, "pup")}${pic("dog", 396, 524, 0.95, "pup p2")}
    ${at(610, 520, robot, "robot", 1.1)}
    ${badge(230, 190, true, "pop from5")}${badge(610, 208, false, "pop from5")}
    ${at(446, 540, `<path d="M0 0V-120" stroke="#3f9a3c" stroke-width="12" stroke-linecap="round"/><g transform="translate(0 -30) scale(.5)">${LEAF}<g transform="scale(-1 1)">${LEAF}</g></g><g transform="translate(0 -140)">${BLOOM}</g>`, "sprout")}`,

  seed: `${sky("sd", "#a9defa", "#eefbe9")}${at(676, 104, SUN, "sunup")}
    <path d="M0 372Q400 350 800 372V600H0z" fill="#8a5a34"/><path d="M0 372Q400 350 800 372V392Q400 370 0 392z" fill="#6fbf5b"/>${[[70, 470, 12], [180, 550, 16], [640, 450, 14], [720, 540, 18], [560, 566, 10], [120, 420, 9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${Number(r) * 1.4}" ry="${r}" fill="#6f4526"/>`).join("")}
    ${at(250, 90, CLOUD("#fff", "#dbe9f2"), "raincloud", 0.95)}<g class="raining">${rain(150, 380, 150, 8)}</g>
    <path class="line root" pathLength="100" d="M400 440Q392 500 404 588" stroke="#f3dcb0" stroke-width="13"/><path class="line root r2" pathLength="100" d="M398 480Q350 492 316 540M398 500Q448 508 486 552M400 530Q372 550 360 586" stroke="#f3dcb0" stroke-width="8"/>
    <path class="line shoot" pathLength="100" d="M402 424Q392 330 400 168" stroke="#4fae42" stroke-width="15"/>
    <path class="line sip" pathLength="100" d="M404 588Q392 500 402 424Q392 330 400 180" stroke="#6cc6ff" stroke-width="6"/>
    ${at(398, 322, LEAF, "lf l1", 1.05)}<g transform="translate(398 288) scale(-1.050 1.050)"><g class="lf l2">${LEAF}</g></g>${at(399, 236, LEAF, "lf l3", 0.72)}
    ${at(400, 438, SEED, "bean", 1.2)}
    <g class="beams"><path d="M600 160L520 246M632 186L548 286M568 128L470 200" stroke="#ffd23f" stroke-width="10" stroke-linecap="round" stroke-dasharray="20 18"/></g>
    ${at(400, 156, BLOOM, "bloom", 1.35)}
    ${pic("bee", 500, 130, 0.9, "guest")}
    ${[[420, 196, 1], [380, 222, -1], [406, 150, 1]].map(([x, y, d], i) => `<g transform="translate(${x} ${y}) scale(${d} 1)"><g class="pod p${i}"><path d="M0 0Q34 -8 48 26Q66 78 40 124Q12 90 8 40z" fill="#7ccc5a" stroke="#2f7d33" stroke-width="4"/>${[34, 62, 90].map((v) => `<circle cx="${32 + (v - 34) * 0.08}" cy="${v}" r="10" fill="#b6ec97"/>`).join("")}</g></g>`).join("")}
    ${at(560, 384, SEED, "newbean", 0.8)}${at(250, 384, SEED, "newbean n2", 0.8)}`,

  butterfly: `<path d="M0 0H800V600H0z" fill="#cdeffd"/><circle cx="700" cy="90" r="54" fill="#ffe27a"/>${grass(520)}
    <path d="M0 96Q400 60 800 112" stroke="#8a5a34" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M60 640Q80 470 150 420" stroke="#4fae42" stroke-width="16" fill="none"/><path d="M96 440C150 280 420 270 540 372C440 500 200 520 96 440z" fill="#58b947"/><path d="M110 436Q320 372 520 374M240 404l-30 -70M350 386l-18 -66M300 396l40 72" stroke="#3b8f38" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${[[470, 318, 40], [396, 290, 36], [518, 380, 44], [446, 446, 38]].map(([x, y, r], i) => at(x!, y!, `<circle r="${r}" fill="${i === 3 ? "#7fce6d" : "#cdeffd"}"/>`.replace("#7fce6d", "#cdeffd"), `bite b${i}`)).join("")}
    ${at(300, 372, EGG, "egg", 1.2)}
    ${at(290, 366, `<g class="crawl">${CATERPILLAR}</g>`, "cater", 1.05)}
    ${at(590, 108, CHRYSALIS, "chry", 1.35)}
    ${at(330, 286, BUTTERFLY, "mother", 0.95)}
    <g transform="translate(700 560)"><path d="M0 0V-110M-90 10V-70" stroke="#3f9a3c" stroke-width="10"/><g transform="translate(0 -130) scale(.9)">${BLOOM}</g><g transform="translate(-90 -90) scale(.7)">${BLOOM}</g></g>
    ${at(590, 330, `<g class="flight">${BUTTERFLY}</g>`, "newborn", 1.25)}`,

  food: `${sky("fd", "#d9f3ff", "#f5fbe9")}${child}
    <g class="mouth"><path d="M366 158Q400 150 434 158Q430 196 400 196T366 158z" fill="#8f2317"/><path d="M372 160Q400 154 428 160V168H372z" fill="#fff"/><path d="M380 186H420V194H380z" fill="#fff"/></g>
    <path d="${LARGE}" stroke="#d98a7c" stroke-width="40" fill="none" stroke-linejoin="round" class="org large"/><path d="${LARGE}" stroke="#f0b3a6" stroke-width="22" fill="none" stroke-linejoin="round" class="org large"/>
    <path d="${SMALL}" stroke="#e58fa6" stroke-width="24" fill="none" stroke-linecap="round" class="org small"/><path d="${SMALL}" stroke="#f9c3d0" stroke-width="12" fill="none" stroke-linecap="round" class="org small"/>
    <path d="${GULLET}" stroke="#d9786f" stroke-width="28" fill="none" class="org gullet"/><path d="${GULLET}" stroke="#f3aaa0" stroke-width="16" fill="none" class="org gullet"/>
    <g class="org tummy"><path d="M404 318C436 300 512 306 508 356C504 410 440 424 398 414C388 408 392 394 402 392C424 388 428 372 418 356C410 344 396 330 404 318z" fill="#e2675d"/><path d="M430 332C462 322 492 330 490 356C486 390 448 404 420 402C446 388 452 356 430 332z" fill="#f59a8a"/><g class="mash"><circle cx="452" cy="362" r="9" fill="#f7e07a"/><circle cx="470" cy="346" r="7" fill="#e2392d"/><circle cx="440" cy="386" r="8" fill="#f7e07a"/><circle cx="474" cy="374" r="6" fill="#ffd44f"/></g></g>
    <path d="${GULLET}" pathLength="100" class="worm w2" stroke="#ffd44f" stroke-width="18"/><path d="${SMALL}" pathLength="100" class="worm w4" stroke="#ffd44f" stroke-width="13"/><path d="${LARGE}" pathLength="100" class="worm w5" stroke="#9a6a3a" stroke-width="20"/>
    <g class="good">${[[-1, 0, 430], [1, 1, 440], [-1, 2, 480], [1, 3, 490], [-1, 0, 520], [1, 2, 530]].map(([d, k, y]) => `<g transform="translate(${400 + Number(d) * 50} ${y}) scale(${d} 1)"><path class="spark k${k}" d="M0 -14L5 -4L15 -3L7 4L10 14L0 8L-10 14L-7 4L-15 -3L-5 -4z" fill="#ffc52e"/></g>`).join("")}</g>
    ${pic("apple", 560, 176, 1.15, "apple")}<g class="bits"><circle cx="386" cy="180" r="6" fill="#e2392d"/><circle cx="402" cy="176" r="7" fill="#f7e07a"/><circle cx="416" cy="182" r="5" fill="#e2392d"/></g>
    ${word(150, 90, "Teeth", "only1")}${word(150, 250, "Food pipe", "only2")}${word(150, 250, "Stomach", "only3")}${word(158, 250, "Small intestine", "only4", undefined, 30)}${word(158, 250, "Large intestine", "only5", undefined, 30)}`,

  rain: `${sky("rn", "#8fd3f7", "#e4f6ff")}<path d="M470 480L640 210L720 300L800 230V600H470z" fill="#8aa88f"/><path d="M640 210L604 268L634 262L650 282L676 252z" fill="#fff"/><path d="M360 480Q560 400 800 420V600H300z" fill="#7fce6d"/>
    <path d="M690 330Q640 400 560 420T400 520" stroke="#3b9df0" stroke-width="24" fill="none" stroke-linecap="round"/><path class="flow" d="M690 330Q640 400 560 420T400 520" stroke="#c4e8ff" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="18 26"/>
    <path d="M0 470Q60 454 120 470T240 470T360 470T440 500L540 600H0z" fill="#2f8fe0"/><g class="waves"><path d="M-80 500Q-40 486 0 500T80 500T160 500T240 500T320 500T400 500" stroke="#8fd0ff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-60 546Q-20 532 20 546T100 546T180 546T260 546T340 546T420 546" stroke="#6bbcf7" stroke-width="8" fill="none" stroke-linecap="round"/></g>
    ${at(124, 122, SUN, "bigsun")}
    <g class="heat">${[90, 160, 230].map((x) => `<path d="M${x} ${232 + (x - 90) / 5}l18 170" stroke="#ffd23f" stroke-width="10" stroke-linecap="round" stroke-dasharray="22 20"/>`).join("")}</g>
    <g class="vapour">${[80, 160, 240, 320].map((x, i) => at(x, 440, `<path d="M0 0C-26 -30 26 -56 0 -90S26 -146 6 -176" stroke="#fff" stroke-width="11" fill="none" stroke-linecap="round" stroke-dasharray="4 20"/><path d="M-10 -168L8 -196L24 -164" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, `up u${i}`)).join("")}</g>
    ${at(520, 140, `<g class="c-light">${CLOUD("#fff", "#d8e6ef")}</g><g class="c-dark">${CLOUD("#8b9bab", "#6f7f90")}</g><g class="tiny">${[[-70, -6], [-30, -34], [14, -10], [54, -26], [-6, 22], [76, 8], [-96, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#3b9df0"/>`).join("")}</g>`, "cloud", 1.25)}
    <g class="raining">${rain(400, 660, 214, 10)}</g>
    ${word(236, 560, "Sea", "only0")}${word(226, 250, "Water vapour", "only1")}${word(520, 268, "Cloud", "only2")}${word(560, 480, "River", "only5")}`,

  day: `${sky("dy", "#1d2660", "#3a3f8f")}${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 173) % 800}" cy="${(i * 97 + 30) % 600}" r="${1.5 + (i % 3)}" fill="#fff" opacity="${0.4 + (i % 4) * 0.15}"/>`).join("")}
    ${at(66, 330, SUN, "", 1.35)}<g class="shine">${[-70, 0, 70].map((y) => `<path d="M186 ${330 + y * 0.8}L300 ${330 + y}" stroke="#ffe27a" stroke-width="10" stroke-linecap="round" stroke-dasharray="22 18"/>`).join("")}</g>
    <circle cx="490" cy="350" r="172" fill="#6fb7ff" opacity=".25"/>
    <g transform="translate(490 350)"><g class="spin"><circle r="158" fill="#3b9df0"/><path d="M-96 -96Q-40 -140 10 -104Q-6 -60 -52 -46Q-108 -40 -96 -96zM36 -120Q110 -92 126 -20Q92 6 60 -26Q22 -70 36 -120zM-120 14Q-70 -4 -46 34Q-40 86 -84 104Q-134 70 -120 14zM10 60Q70 34 104 66Q80 124 26 134Q-14 104 10 60z" fill="#63c24b"/><circle r="26" fill="#fff"/><g transform="rotate(-90) translate(0 -156)"><path d="M-22 4V-28H22V4z" fill="#ffe9bd"/><path d="M-32 -26L0 -56L32 -26z" fill="#e2392d"/><path d="M-7 4V-16H7V4z" fill="#8a4a1c"/></g><path d="M-44 0A44 44 0 0 1 0 -44" stroke="#fff" stroke-width="0" fill="none"/></g><path class="dark" d="M0 -160A160 160 0 0 1 0 160z" fill="#0b1038"/></g>
    <g class="turn"><path d="M330 208A214 214 0 0 0 330 492" stroke="#ffd44f" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M304 470L332 500L346 462" stroke="#ffd44f" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g transform="translate(20 20)"><rect width="250" height="168" rx="22" fill="#9bdcff"/><path d="M0 128Q120 108 250 128V146a22 22 0 0 1 -22 22H22a22 22 0 0 1 -22 -22z" fill="#6fbf5b"/><g transform="translate(200 44) scale(.42)">${SUN}</g><g class="nightview"><path d="M22 0H228a22 22 0 0 1 22 22V146a22 22 0 0 1 -22 22H22a22 22 0 0 1 -22 -22V22a22 22 0 0 1 22 -22z" fill="#1b2352"/><path d="M0 128Q120 108 250 128V146a22 22 0 0 1 -22 22H22a22 22 0 0 1 -22 -22z" fill="#2c5a45"/><path d="M208 22a26 26 0 1 0 18 40a22 22 0 1 1 -18 -40z" fill="#ffe9a8"/>${[[30, 30], [80, 54], [120, 22], [160, 60], [52, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500" fill="#fff"/>`).join("")}</g><path d="M80 142V92H150V142z" fill="#ffe9bd"/><path d="M66 96L115 52L164 96z" fill="#e2392d"/><path d="M105 142V112H125V142z" fill="#8a4a1c"/><rect x="88" y="104" width="14" height="14" class="lamp" fill="#ffd23f"/><rect x="130" y="104" width="14" height="14" class="lamp" fill="#ffd23f"/><rect width="250" height="168" rx="22" fill="none" stroke="#fff" stroke-width="7"/></g>
    ${word(410, 560, "Day", "from1x", "#a85f00", 38)}${word(610, 560, "Night", "from2x", "#26307a", 38)}`,

  melt: `${sky("ml", "#ffeccb", "#fff8e7")}<path d="M0 500H800V600H0z" fill="#c9824a"/><path d="M0 500H800V518H0z" fill="#e0a06a"/><path class="cold" d="M0 0H800V600H0z" fill="#8fd0ff"/>
    <g class="flakes">${[[90, 90], [210, 170], [590, 80], [700, 190], [330, 60], [480, 130]].map(([x, y], i) => at(x!, y!, `<path d="M0 -20V20M-17 -10L17 10M-17 10L17 -10" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`, `flake k${i % 4}`)).join("")}</g>
    <rect x="262" y="478" width="276" height="26" rx="8" fill="#4a5560"/><path d="M290 450h20v30h-20zM490 450h20v30h-20z" fill="#4a5560"/><g class="stove">${[320, 370, 420, 470].map((x, i) => at(x, 480, `<path d="M0 -34C16 -14 20 -6 14 4Q0 14 -14 4C-20 -6 -10 -14 0 -34z" fill="#ff8a1f"/><path d="M0 -16C8 -6 8 0 0 4C-8 0 -8 -6 0 -16z" fill="#ffe27a"/>`, `flame k${i}`)).join("")}</g>
    <g class="steams">${[330, 400, 470].map(puff).join("")}</g>
    <clipPath id="ml-c"><path d="M276 190H524V424Q524 442 506 442H294Q276 442 276 424z"/></clipPath>
    <g clip-path="url(#ml-c)"><g class="water"><path d="M270 290H530V450H270z" fill="#4aa9ee"/><path d="M270 290H530V304H270z" fill="#9ad6ff"/></g><g class="bubbles">${[310, 350, 390, 430, 470, 500].map((x, i) => at(x, 430, `<circle r="${7 + (i % 3) * 3}" fill="#e4f6ff"/>`, `bub k${i % 4}`)).join("")}</g></g>
    ${[[340, 390], [420, 392], [470, 340], [380, 316]].map(([x, y], i) => at(x!, y!, cube, `cube c${i}`, 1.15)).join("")}
    <path d="M268 180V424Q268 450 294 450H506Q532 450 532 424V180" stroke="#7f98a8" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"/><path d="M296 214V380" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>
    <g transform="translate(104 200)"><rect x="-22" y="-20" width="44" height="230" rx="22" fill="#fff" stroke="#7f98a8" stroke-width="6"/><circle cy="226" r="38" fill="#e2392d" stroke="#7f98a8" stroke-width="6"/><rect x="-9" y="0" width="18" height="206" rx="9" fill="#f3e4e2"/><rect class="hot" x="-9" y="0" width="18" height="210" rx="9" fill="#e2392d"/></g>
    <g class="cups"><g transform="translate(600 498)"><g class="fillw"><path d="M-22 -150H22V-6H-22z" fill="#4aa9ee"/></g><path d="M-28 -190V-8Q-28 0 -20 0H20Q28 0 28 -8V-190" stroke="#7f98a8" stroke-width="7" fill="none"/></g><g transform="translate(712 498)"><g class="fillw"><path d="M-60 -52H60Q54 -4 20 -4H-20Q-54 -4 -60 -52z" fill="#4aa9ee"/></g><path d="M-70 -80Q-68 0 -20 0H20Q68 0 70 -80" stroke="#7f98a8" stroke-width="7" fill="none"/></g></g>
    <g class="three"><path d="M0 0H800V600H0z" fill="#e9f7ff"/>${[["Solid", 140, "Ice"], ["Liquid", 400, "Water"], ["Gas", 660, "Vapour"]].map(([n, x, k], i) => `<g transform="translate(${x} 290)"><g class="trio t${i}"><circle r="112" fill="#fff"/>${i === 0 ? `<g transform="scale(1.700)">${cube}</g>` : i === 1 ? `<g transform="scale(4.200)"><path d="M0 -16C8 -4 12 2 12 9A12 12 0 0 1 -12 9C-12 2 -8 -4 0 -16z" fill="#3b9df0"/></g>` : `<g class="wisps"><path d="M-36 60C-66 30 -6 6 -36 -30S-16 -60 -30 -76M4 60C-26 30 34 6 4 -30S24 -60 10 -76M44 60C14 30 74 6 44 -30S64 -60 50 -76" stroke="#8fc4e0" stroke-width="13" fill="none" stroke-linecap="round" stroke-dasharray="3 22"/></g>`}<text y="168" text-anchor="middle" font-size="42" font-weight="700" fill="#123f2a">${k}</text><text y="214" text-anchor="middle" font-size="32" font-weight="700" fill="#a63c12">${n}</text></g></g>`).join("")}<path d="M262 290h18m-9 -10l11 10l-11 10M522 290h18m-9 -10l11 10l-11 10" stroke="#123f2a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,

  magnets: `${sky("mg", "#efe4ff", "#fff6ea")}<path d="M0 470H800V600H0z" fill="#d79a63"/><path d="M0 470H800V486H0z" fill="#e8b684"/>
    <g class="one"><g transform="translate(400 280)"><g class="first">${magnet(false, "bar")}</g></g>
      ${[[640, 440, 0], [700, 400, 1], [600, 380, 2], [716, 452, 3], [650, 350, 4]].map(([x, y, i]) => at(x!, y!, clip, `clip q${i}`)).join("")}
      ${at(650, 250, `<path d="M-90 -12H60L92 0L60 12H-90z" fill="#ffc52e"/><path d="M60 -12L92 0L60 12z" fill="#f3dcb0"/><path d="M82 -4L92 0L82 4z" fill="#2b1a0e"/><path d="M-106 -12H-88V12H-106z" fill="#e889c4"/>`, "stay y0")}${pic("duck", 640, 370, 1, "stay y1")}${at(610, 130, `<path d="M-44 -52H28L46 -34V52H-44z" fill="#fff" stroke="#b9c6cf" stroke-width="4"/><path d="M-26 -18H28M-26 4H28M-26 26H10" stroke="#b9c6cf" stroke-width="6" stroke-linecap="round"/>`, "stay y2")}
      ${badge(748, 186, false, "stay y1")}</g>
    <g class="pair"><g transform="translate(236 290)"><g class="left">${magnet()}</g></g><g transform="translate(564 290)"><g class="right-s">${magnet()}</g><g class="right-n">${magnet(true)}</g></g>${at(400, 290, `<path d="M0 -112V-84M0 84V112M-58 -96L-46 -72M58 -96L46 -72M-58 96L-46 72M58 96L46 72" stroke="#ffb01f" stroke-width="11" stroke-linecap="round"/>`, "snap")}<g class="away"><path d="M352 170H262m26 -24l-26 24l26 24M448 170H538m-26 -24l26 24l-26 24" stroke="#d0402f" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>
    <g class="fridge"><path d="M0 0H800V600H0z" fill="#ffe9c9"/><path d="M0 520H800V600H0z" fill="#d79a63"/><rect x="250" y="40" width="300" height="510" rx="30" fill="#7fd0c8"/><path d="M250 216H550" stroke="#4f9f97" stroke-width="8"/><path d="M284 100V172M284 256V356" stroke="#fff" stroke-width="16" stroke-linecap="round"/><g transform="translate(424 370)"><g class="note"><rect x="-82" y="-100" width="164" height="190" fill="#fff"/><g transform="scale(1.150)">${PICTURES.flower}</g></g><g class="mag m1"><path d="M-62 -84m-16 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0" fill="#e2392d"/></g><g class="mag"><path d="M62 -84m-16 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0" fill="#2f6fd6"/></g></g><g transform="translate(430 126) scale(.62)">${PICTURES.star}</g></g>`,
};
/** the step whose picture stands on the card of a story */
export const FACE: Record<string, number> = { living: 5, seed: 5, butterfly: 6, food: 3, rain: 4, day: 2, melt: 3, magnets: 3 };
export const classes = (n: number): string => `is${n} ${Array.from({ length: n + 1 }, (_, i) => `s${i}`).join(" ")}`;
