/**
 * Every page of every open learning site, taken from the same lists that build those sites.
 * The site map and the search of the front page use it. A new subject needs one more import here.
 */
import { SUBJECTS } from "@thaenee/catalog";
import type { Entry } from "@thaenee/play/search.ts";
import { GAMES, ARTICLES } from "../../../tamil/src/data/games";
import { LIST as ENGLISH, PAGES as ENGLISH_PAGES } from "../../../english/src/data/search";
import { LIST as MATHS } from "../../../maths/src/data/search";

import { LIST as SCIENCE } from "../../../science/src/data/search";

/** the front page is in English, so the Tamil pages are listed by their English names */
const TAMIL: Entry[] = [
  ...GAMES.map((g) => ({ u: `/games/${g.id}/`, t: g.en, d: g.teaches, k: `game ${g.name} ${g.seo}` })),
  { u: "/letters/", t: "Tamil letter chart", d: "All 247 Tamil letters with sound", k: "alphabet uyir mei uyirmei எழுத்து எழுத்துக்கள்" },
  { u: "/join/", t: "How Tamil letters join", d: "Pick two letters and see them become one, in 3D", k: "uyirmei combine join letters எழுத்து சேர்" },
  { u: "/words/", t: "First Tamil words", d: "30 words with pictures and sound", k: "vocabulary words pictures சொல் அம்மா" },
  { u: "/workbook/", t: "Tamil letter tracing workbook", d: "PDF with all 31 letters to trace on a tablet or print", k: "worksheet print writing எழுது" },
  { u: "/parents/", t: "For parents", d: "What each Tamil game teaches and how to help", k: "help guide" },
  ...ARTICLES.map((a) => ({ u: `/parents/${a.slug}/`, t: a.title, d: a.desc, k: `parents ${a.ta}` })),
  { u: "/privacy/", t: "Privacy", d: "What the Tamil site remembers, and how to clear it" },
];
const LISTS: Record<string, Entry[]> = { tamil: TAMIL, english: ENGLISH_PAGES, maths: MATHS, science: SCIENCE };
export const SITES = SUBJECTS.filter((s) => s.status === "open").map((s) => {
  const list = LISTS[s.id];
  if (!list) throw new Error(`Add the pages of ${s.id} to sites/home/src/data/all.ts`);
  return { ...s, pages: list.map((e) => ({ ...e, u: new URL(e.u, s.url).href })) };
});
export const OWN: Entry[] = [
  { u: "/workbooks/", t: "Workbooks", d: "Free PDF workbooks for every subject", k: "worksheet print pdf tracing sums" },
  { u: "/about/", t: "About us", d: "Who makes these games and how" },
  { u: "/feedback/", t: "Feedback", d: "Send a suggestion, feedback or a problem", k: "suggest idea bug error broken mistake report" },
  { u: "/contact/", t: "Contact", d: "Tell us what to fix or add", k: "email help mistake" },
  { u: "/terms/", t: "Terms", d: "How you may use these sites", k: "school copy print" },
  { u: "/privacy/", t: "Privacy", d: "What we store, and what we do not", k: "ads data cookies" },
];
export const LIST: Entry[] = [
  ...SITES.map((s) => ({ u: s.url, t: s.en, d: s.about, k: `subject ${s.ta}` })),
  ...SITES.flatMap((s) => s.pages.map((p) => ({ ...p, t: `${p.t} · ${s.en}`, k: `${p.k ?? ""} ${s.en} ${s.ta}` }))),
  ...ENGLISH.slice(ENGLISH_PAGES.length).map((e) => ({ ...e, u: new URL(e.u, SITES.find((s) => s.id === "english")!.url).href, t: `${e.t} · English` })),
  ...OWN,
];
