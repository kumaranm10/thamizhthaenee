import type { Entry } from "@thaenee/play/search.ts";
import { ARTICLES, GAMES } from "./games";
import { CONSONANTS, LETTERS, VOWELS } from "./letters";
import { WORDS } from "./words";
import { combine } from "../lib/tamil";
const LETTERS_TEXT = [...LETTERS.map((l) => l.char), ...CONSONANTS.flatMap((c) => VOWELS.map((v) => combine(c, v)))].join(" ");
/** What the search of the Tamil site can find. English words work too: many parents type those. */
export const LIST: Entry[] = [
  ...GAMES.map((g) => ({ u: `/games/${g.id}/`, t: g.name, d: g.text, k: `விளையாட்டு game ${g.en} ${g.ta} ${g.teaches} ${g.seo}` })),
  { u: "/letters/", t: "எழுத்துக்கள்", d: "247 எழுத்துக்களும் ஒலியோடு", k: `letters chart alphabet sound uyir mei uyirmei உயிர் மெய் உயிர்மெய் ஒலி ${LETTERS_TEXT}` },
  { u: "/words/", t: "முதல் சொற்கள்", d: "படமும் ஒலியும்", k: `words vocabulary pictures சொல் படம் ${WORDS.map((w) => `${w.word} ${w.en}`).join(" ")}` },
  { u: "/workbook/", t: "எழுத்துப் பயிற்சி", d: "PDF பதிவிறக்கி எழுதலாம்", k: "workbook pdf worksheet tracing print writing எழுது" },
  { u: "/parents/", t: "பெற்றோர் பக்கம்", d: "ஒவ்வொரு விளையாட்டும் என்ன கற்பிக்கிறது", k: "parents help guide" },
  ...ARTICLES.map((a) => ({ u: `/parents/${a.slug}/`, t: a.ta, d: a.title, k: `parents ${a.desc}` })),
  { u: "/privacy/", t: "தனியுரிமை", d: "இந்தத் தளம் எதை நினைவில் வைக்கிறது", k: "privacy delete data ads" },
];
