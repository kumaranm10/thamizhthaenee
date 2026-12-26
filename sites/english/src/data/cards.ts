/** Card pictures of the board games: a white sign on an island. 360 x 230. */
import { place } from "../lib/place";
const E = 'font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif"';
const isle = (inner: string) => `<ellipse cx="180" cy="180" rx="164" ry="40" fill="#3cc4cf" opacity=".55"/><path d="M34 172Q60 132 180 130T326 172Q300 206 180 206T34 172z" fill="#ffe0a0"/><path d="M70 160Q96 128 180 126T292 160Q240 172 180 172T70 160z" fill="#7cc95b"/>${inner}`;
const sign = (inner: string) => isle(`<path d="M104 130v36M256 130v36" stroke="#8a4a1c" stroke-width="11" stroke-linecap="round"/><rect x="50" y="14" width="260" height="126" rx="22" fill="#fff" stroke="#0f7f97" stroke-width="6"/>${inner}`);
const t = (x: number, y: number, s: string, z = 40, f = "#0b3f57") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="700" fill="${f}">${s}</text>`;
const e = (x: number, y: number, s: string, z = 64) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" ${E}>${s}</text>`;
const gap = (x: number, y: number, w = 60) => `<path d="M${x - w / 2} ${y}h${w}" stroke="#c02a72" stroke-width="7" stroke-linecap="round"/>`;
const tile = (x: number, y: number, s: string, c: string, w = 50) => `<rect x="${x - w / 2}" y="${y - 38}" width="${w}" height="52" rx="12" fill="${c}"/>${t(x, y, s, 36)}`;
const [r, y, b, p] = ["#ffd0c7", "#ffe07a", "#bff3ef", "#d9caff"] as const;
const lines = (x: number, w: number[]) => w.map((q, i) => `<path d="M${x} ${46 + i * 24}h${q}" stroke="#9fb4bd" stroke-width="9" stroke-linecap="round"/>`).join("");
export const BOARD_CARDS = {
  "picture-words": sign(`${e(122, 100, "🦒", 82)}${tile(232, 62, "giraffe", y, 132)}${tile(232, 122, "zebra", b, 132)}`),
  riddles: sign(`${e(110, 100, "🤔", 78)}${t(232, 98, "?", 90, "#c02a72")}`),
  opposites: sign(`${tile(116, 66, "hot", r, 96)}${tile(244, 116, "cold", b, 104)}<path d="M170 60q40-14 62 14m0 0l-20-2m20 2l4-20M190 118q-44 10-64-18" stroke="#c02a72" stroke-width="6" fill="none" stroke-linecap="round"/>`),
  "odd-one-out": sign(`${e(96, 98, "🐱", 52)}${e(152, 98, "🐶", 52)}${e(208, 98, "🐰", 52)}${e(266, 98, "🥕", 52)}<circle cx="266" cy="80" r="35" fill="none" stroke="#c02a72" stroke-width="7"/>`),
  "spell-it": sign(`${e(180, 72, "🐝", 52)}${["b", "e", "e"].map((s, i) => tile(120 + i * 60, 124, s, [r, y, b][i]!)).join("")}`),
  "a-an": sign(`${t(112, 72, "a", 46, "#c02a72")}${e(112, 126, "🍌", 48)}${t(246, 72, "an", 46, "#1d4ed8")}${e(246, 126, "🍎", 48)}`),
  plurals: sign(`${t(108, 124, "cat", 34)}${e(108, 78, "🐱", 52)}${e(222, 78, "🐱", 46)}${e(270, 78, "🐱", 46)}<text x="246" y="124" text-anchor="middle" font-size="34" font-weight="700" fill="#0b3f57">cat<tspan fill="#c02a72">s</tspan></text>`),
  "he-she": sign(`${e(98, 84, "👦", 52)}${t(98, 126, "he", 34)}${e(180, 84, "👧", 52)}${t(180, 126, "she", 34)}${e(262, 84, "👨‍👩‍👧", 52)}${t(262, 126, "they", 34)}`),
  "is-are": sign(`${tile(116, 68, "am", r, 74)}${tile(204, 68, "is", y, 60)}${tile(158, 126, "are", b, 84)}${tile(250, 126, "was", p, 84)}`),
  "doing-now": sign(`${e(112, 92, "🏃", 66)}${t(228, 62, "runs", 32)}<text x="228" y="112" text-anchor="middle" font-size="28" font-weight="700" fill="#0b3f57">is runn<tspan fill="#c02a72">ing</tspan></text>`),
  yesterday: sign(`${tile(114, 90, "go", y, 74)}<path d="M160 78h42m-13-13l14 13-14 13" stroke="#c02a72" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${tile(254, 90, "went", b, 96)}`),
  "where-is-it": sign(place("under").replace("<svg ", '<svg x="82" y="20" width="196" height="116" ')),
  bigger: sign(`${e(92, 122, "🐘", 34)}${e(160, 122, "🐘", 58)}${e(256, 124, "🐘", 96)}`),
  "some-many": sign(`${e(96, 74, "🍎", 34)}${e(136, 74, "🍎", 34)}${e(116, 108, "🍎", 34)}${t(116, 134, "many", 24)}${e(244, 96, "🥛", 62)}${t(244, 130, "much", 24)}`),
  "can-must": sign(`${tile(124, 68, "can", b, 94)}${tile(236, 68, "must", r, 106)}${tile(180, 126, "should", y, 130)}`),
  joining: sign(`${t(98, 92, "☀️", 44)}${tile(180, 92, "but", y, 80)}${t(264, 92, "🥶", 44)}`),
  "question-words": sign(`${t(118, 66, "who?", 34, "#c02a72")}${t(238, 66, "what?", 34, "#1d4ed8")}${t(118, 118, "where?", 34, "#15803d")}${t(240, 118, "why?", 34, "#b4530a")}`),
  "word-order": sign(`${tile(108, 62, "cat", r, 80)}${tile(246, 62, "The", y, 84)}${tile(180, 122, "sleeps.", b, 134)}`),
  "fix-it": sign(`<text x="180" y="72" text-anchor="middle" font-size="36" font-weight="700" fill="#0b3f57"><tspan fill="#c02a72">M</tspan>y name is</text><text x="180" y="120" text-anchor="middle" font-size="36" font-weight="700" fill="#0b3f57"><tspan fill="#c02a72">P</tspan>riya<tspan fill="#c02a72">.</tspan></text>`),
  "story-order": sign(`${e(98, 98, "🌱", 46)}${t(140, 92, "›", 40, "#c02a72")}${e(180, 98, "🌿", 50)}${t(222, 92, "›", 40, "#c02a72")}${e(262, 98, "🌻", 60)}`),
  signs: sign(`<rect x="82" y="34" width="196" height="86" rx="14" fill="#fffaeb" stroke="#c02a72" stroke-width="6"/>${t(180, 90, "🏊 No running", 25)}`),
  "short-stories": sign(`${e(102, 96, "🐢", 60)}${lines(152, [126, 108, 126, 70])}`),
  "missing-words": sign(`${lines(80, [70, 200, 96, 160])}${gap(214, 50, 76)}${gap(226, 98, 70)}${t(214, 42, "?", 26, "#c02a72")}`),
  "listen-pick": sign(`${e(100, 98, "👂", 60)}${e(172, 98, "🪁", 46)}${e(224, 98, "⚽", 46)}${e(276, 98, "🚲", 46)}`),
  "listen-note": sign(`${e(108, 98, "📢", 62)}<path d="M160 44h110q14 0 14 14v36q0 14-14 14h-74l-22 18v-18h-14q-14 0-14-14V58q0-14 14-14z" fill="#e6f8f7" stroke="#0f7f97" stroke-width="5"/>${t(216, 90, "…", 44)}`),
  challenge: isle(`<path d="M132 14H228V66Q228 112 180 116 132 112 132 66z" fill="#ffd44f" stroke="#b9750a" stroke-width="5"/><path d="M132 30H100q0 44 38 48M228 30h32q0 44-38 48" fill="none" stroke="#b9750a" stroke-width="9"/><path d="M170 114h20v24h-20z" fill="#d98a06"/><path d="M144 136h72v18h-72z" fill="#b9750a"/>${t(180, 80, "ABC", 34, "#5b3416")}`),
};
