/** Card pictures of the board games, put together from the same drawings as the games. 360 x 230. */
import * as D from "../lib/draw";
const put = (s: string, x: number, y: number, w: number, h: number) => s.replace(/^<svg (class="\w+" )?/, `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
const isle = (inner: string) => `<ellipse cx="180" cy="196" rx="160" ry="30" fill="#48329a" opacity=".55"/><path d="M26 190Q50 150 180 148T334 190Q306 214 180 214T26 190z" fill="#4fb892"/><path d="M44 182Q70 148 180 146T316 182Q280 202 180 202T44 182z" fill="#9be3bd"/>${inner}`;
const board = (inner: string, x = 60, y = 14, w = 240, h = 158) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="#fff" stroke="#5f45b5" stroke-width="5"/>${inner}`;
const t = (x: number, y: number, s: string, z = 34, f = "#3b1f73", a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="700" fill="${f}">${s}</text>`;
const cubes = (x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => `<rect x="${x + (i % 5) * 13}" y="${y + Math.floor(i / 5) * 13}" width="10.500" height="10.500" rx="2" fill="#ffb01f" stroke="#c97f06"/>`).join("");
const rod = (x: number, y: number) => `<rect x="${x}" y="${y}" width="11" height="52" rx="3" fill="#f27ba9" stroke="#b52c66" stroke-width="2"/>`;
const written = (a: string, b: string, s: string, up: string, h = false) => isle(board(`${t(h ? 176 : 164, 78, a, 44, undefined, "end")}${t(h ? 176 : 164, 122, `${s} ${b}`, 44, undefined, "end")}<path d="M78 134H182" stroke="#3b1f73" stroke-width="5" stroke-linecap="round"/><g transform="translate(${h ? 128 : 122} 27)"><rect x="-14" y="-11" width="28" height="23" rx="7" fill="#fff0f6" stroke="#e5588f" stroke-width="2.500" stroke-dasharray="5 4"/>${t(0, 7, up, 18, "#c02a72")}</g>${s === "+" ? `${cubes(206, 34, 10)}<path d="M238 70v14m-7-7l7 8 7-8" stroke="#c02a72" stroke-width="4" fill="none" stroke-linecap="round"/>${rod(232, 98)}` : `${rod(232, 28)}<path d="M238 90v14m-7-7l7 8 7-8" stroke="#c02a72" stroke-width="4" fill="none" stroke-linecap="round"/>${cubes(206, 118, 10)}`}`));
export const BOARD_CARDS = {
  hundreds: isle(put(D.blocks(235), 60, 40, 240, 120)),
  compare: isle(`${[["352", "#ffd3e4", 34], ["325", "#d9f7e6", 136], ["532", "#fff0b8", 238]].map(([n, c, x]) => `<rect x="${x}" y="56" width="88" height="84" rx="16" fill="${c}" stroke="#3b1f73" stroke-width="4"/>${t(Number(x) + 44, 112, String(n), 38)}`).join("")}<path d="M262 48l-6-26 14 10 12-18 12 18 14-10-6 26z" fill="#ffd44f" stroke="#b9750a" stroke-width="3"/>`),
  "odd-even": isle(put(D.pairs(7), 66, 44, 228, 120)),
  bonds: isle(put(D.bond(10, [7, 3]), 76, 6, 208, 158)),
  "add-2-digit": written("47", "25", "+", "1"),
  "subtract-2-digit": written("52", "17", "−", "4"),
  "add-3-digit": written("268", "174", "+", "1", true),
  "subtract-3-digit": written("425", "168", "−", "1", true),
  stories: isle(board(`<path d="M84 44H276M84 64H250" stroke="#c9b8ff" stroke-width="9" stroke-linecap="round"/>${put(D.model("join", [145, 128]), 80, 76, 200, 88)}`)),
  groups: isle(put(D.plates(3, 4), 34, 56, 292, 100)),
  share: isle(`${put(D.plates(1, 8), 124, 10, 112, 66)}<path d="M150 82l-26 22M210 82l26 22" stroke="#ffd44f" stroke-width="7" stroke-linecap="round"/>${put(D.plates(1, 4), 46, 100, 116, 72)}${put(D.plates(1, 4), 198, 100, 116, 72)}`),
  fractions: isle(`${put(D.pie(3, 4), 52, 26, 126, 126)}${t(250, 84, "3", 58, "#fff")}<path d="M220 96H280" stroke="#fff" stroke-width="7" stroke-linecap="round"/>${t(250, 150, "4", 58, "#fff")}`),
  coins: isle(`${put(D.coin(500), 44, 44, 146, 78)}${put(D.coin(100), 176, 28, 84, 84)}${put(D.coin(50), 232, 76, 84, 84)}${put(D.coin(20), 158, 96, 74, 74)}`),
  shop: isle(`<path d="M70 70H290V166H70z" fill="#fff4dc"/><path d="M58 34H302V60H58z" fill="#e5588f"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${58 + i * 40.700} 58h40.700v12a20 17 0 0 1-40.700 0z" fill="${i % 2 ? "#fff" : "#e5588f"}"/>`).join("")}<path d="M60 138H300V168H60z" fill="#c9824a"/>${put(D.coin(100), 82, 92, 52, 52)}<g transform="translate(180 116)"><path d="M0-8C-18-22-26 0-22 12-17 26-6 24 0 21 6 24 17 26 22 12 26 0 18-22 0-8z" fill="#e2392d"/><path d="M0-9q0-8 5-13" stroke="#7a4a2a" stroke-width="4" fill="none"/></g><rect x="222" y="98" width="62" height="32" rx="14" fill="#ffd44f"/>${t(253, 122, "$1.80", 20)}`),
  clock: isle(put(D.clock(3, 25), 104, 8, 152, 152)),
  "set-clock": isle(`${put(D.clock(10, 10), 66, 14, 146, 146)}<path d="M214 62q34 22 18 62" stroke="#ffd44f" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M220 112l10 20 18-14z" fill="#ffd44f"/>${t(286, 104, "10:10", 34, "#fff")}`),
  "how-long": isle(`${put(D.clock(2, 0), 34, 24, 124, 124)}${put(D.clock(2, 45), 202, 24, 124, 124)}<path d="M164 86h28m-10-10l11 10-11 10" stroke="#ffd44f" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  measure: isle(put(D.ruler(0, 7), 30, 40, 300, 110)),
  shapes: isle(`${put(D.solid("cube"), 40, 48, 96, 96)}${put(D.solid("cylinder"), 134, 22, 96, 122)}${put(D.solid("cone"), 226, 40, 100, 106)}`),
  patterns: isle([["circle", "#ff8a5c"], ["square", "#5fc9d6"], ["circle", "#ff8a5c"], ["square", "#5fc9d6"]].map(([s, c], i) => put(D.shape(s!, c), 26 + i * 64, 62, 58, 58)).join("") + t(308, 112, "?", 62, "#ffd44f")),
  graph: isle(put(D.graph([["Red", "apple", 4], ["Blue", "fish", 6], ["Pink", "flower", 3]], 2, "star"), 62, 6, 236, 160)),
  challenge: isle(`<path d="M132 24H228V74Q228 118 180 122 132 118 132 74z" fill="#ffd44f" stroke="#b9750a" stroke-width="5"/><path d="M132 40H100q0 44 38 48M228 40h32q0 44-38 48" fill="none" stroke="#b9750a" stroke-width="9"/><path d="M170 120h20v24h-20z" fill="#d98a06"/><path d="M144 142h72v18h-72z" fill="#a85f00"/>${t(180, 88, "P2", 44)}`),
};
