import { LETTERS, CONSONANTS, VOWELS } from "../../data/letters";
import { combine } from "../../lib/tamil";
/** All 247 Tamil letters as open data. Fields are only ever added, never renamed or removed. */
export function GET({ site }: { site: URL }) {
  const points = (s: string) => [...s].map((c) => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}`);
  const letters = [
    ...LETTERS.map((l) => ({ id: l.id, char: l.char, type: l.group, order: l.order, codepoints: points(l.char), audio: l.audio ? new URL(l.audio, site).href : null })),
    ...CONSONANTS.flatMap((c) => VOWELS.map((v) => ({ id: `${c.id}+${v.id}`, char: combine(c, v), type: "uyirmei", consonant: c.char, vowel: v.char, codepoints: points(combine(c, v)) }))),
  ];
  return new Response(JSON.stringify({ schemaVersion: 1, language: "ta", script: "Taml", source: new URL("/letters/", site).href, count: letters.length, letters }), { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
