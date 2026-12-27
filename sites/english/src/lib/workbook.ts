/** The English workbooks: tracing, and sentences to finish. */
import { type Book, type Choice, type Kind, lines } from "@thaenee/sheets/book.ts";
import type { Dice } from "@thaenee/sheets/random.ts";
import { CAPITALS, letterPages, wordPages } from "@thaenee/sheets/trace.ts";
import { ABC } from "@thaenee/play/abc.ts";
import GRAMMAR from "../data/grammar.json";
import SENTENCES from "../data/sentences.json";
import SIGHT from "../data/sight.json";
import VOCABULARY from "../data/vocabulary.json";
import WRITING from "../data/writing.json";

type Gap = [string, string, string[], string];
const G = GRAMMAR as unknown as Record<string, Gap[]>;
const small = Object.keys(ABC);
const big = Object.keys(CAPITALS);
const short = [...new Set((JSON.stringify(VOCABULARY).match(/"[a-z]{3,6}","[^\x00-\x7f]/g) ?? []).map((x) => x.split('"')[1]!))];
const how = "Start at the green dot. Trace the letters, then write them alone.";
/** only letters we can draw; the name stays on this device */
export const nameOf = (s: string): string[] => { const w = [...s.normalize("NFD")].filter((c) => /[a-zA-Z ]/.test(c)).join("").trim().replace(/\s+/g, " ").slice(0, 12); const cap = w.replace(/(^| )([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase()); return Array.from({ length: 6 }, () => cap || "Thaenee"); };
export const KINDS: Kind[] = [
  { id: "small", name: "Small letters", group: "Trace", fixed: true, how, make: (b) => letterPages(b, small) },
  { id: "capital", name: "Capital letters", group: "Trace", fixed: true, how, make: (b) => letterPages(b, big) },
  { id: "name", name: "My name", group: "Trace", fixed: true, asks: true, how: "Trace your name, then write it alone.", make: (b, c) => wordPages(b, nameOf(c.name ?? "")) },
  { id: "sight", name: "Little words", group: "Trace", how: "Say the word. Trace it, then write it alone.", make: (b, c, r) => wordPages(b, r.mix(SIGHT as string[]).slice(0, c.pages * 6)) },
  { id: "words", name: "More words", group: "Trace", how: "Say the word. Trace it, then write it alone.", make: (b, c, r) => wordPages(b, r.mix(short).slice(0, c.pages * 6)) },
  { id: "gaps", name: "Missing words", group: "Write", how: "Choose the right word and write it on the line.", make: (b, c, r) => lines(b, c, 10, r.mix(Object.values(G).flat()).slice(0, c.pages * 10).map(([s, a, w]) => ({ q: `${s.replace("___", "______________")}   (${r.mix([a, ...w]).join(" / ")})`, a: s.replace("___", a) }))) },
  { id: "opposites", name: "Opposites", group: "Write", how: "Write the opposite on the line.", make: (b, c, r) => lines(b, c, 12, r.mix(WRITING.opposites as Array<[string, string]>).slice(0, c.pages * 12).map((p) => { const [x, y] = r.mix(p) as [string, string]; return { q: `${x}  –  __________________`, a: `${x} – ${y}` }; })) },
  { id: "order", name: "Sentence order", group: "Write", how: "Put the words in order and write the sentence.", make: (b, c, r) => lines(b, c, 7, r.mix(SENTENCES.build as unknown as string[][]).slice(0, c.pages * 7).map((x) => { const s = x[0]!; let m = r.mix(s.split(" ")); for (let i = 0; i < 9 && m.join(" ") === s; i++) m = r.mix(s.split(" ")); return { q: m.join("  /  "), a: s, write: 1 }; })) },
  { id: "marks", name: "Capitals and full stops", group: "Write", how: "Each sentence has a mistake. Write it again correctly.", make: (b, c, r) => lines(b, c, 7, r.mix(SENTENCES.fix as unknown as string[][]).slice(0, c.pages * 7).map((f) => ({ q: r.pick([f[1]!, f[2]!]), a: f[0]!, write: 1 }))) },
];
export const WITH_ANSWERS = ["gaps", "opposites", "order", "marks"];
export const FILES: Record<string, { kind: string; pages: number; name: string }> = {
  "trace-small-letters": { kind: "small", pages: 1, name: "Trace small letters" },
  "trace-capital-letters": { kind: "capital", pages: 1, name: "Trace capital letters" },
  "trace-little-words": { kind: "sight", pages: 3, name: "Trace little words" },
  "missing-words": { kind: "gaps", pages: 5, name: "Missing words" },
};
export type { Book, Choice, Dice };
