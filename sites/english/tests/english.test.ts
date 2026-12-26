import { existsSync, readFileSync, readdirSync } from "node:fs";
import { beforeAll, describe, expect, it, vi } from "vitest";
import GRAMMAR from "../src/data/grammar.json";
import LISTENING from "../src/data/listening.json";
import READING from "../src/data/reading.json";
import SENTENCES from "../src/data/sentences.json";
import WRITING from "../src/data/writing.json";
import { BOARD, SUBJECT } from "../src/data/subject";
import { TOPICS } from "../src/data/topics";
import { others, PICTURED, hasPic, slug, THEMES } from "../src/lib/words";

const here = (p: string) => new URL(`../${p}`, import.meta.url);
const has = (clip: string) => existsSync(here(`public/audio/${clip}.mp3`));
const G = GRAMMAR as unknown as Record<string, Array<[string, string, string[], string]>>;
let Q: typeof import("../src/lib/questions");
beforeAll(async () => {
  const any: unknown = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => "" : any), apply: () => any, construct: () => any as object });
  for (const k of ["document", "window", "localStorage", "matchMedia", "Audio", "HTMLElement"]) vi.stubGlobal(k, any);
  Q = await import("../src/lib/questions");
});

describe("word list", () => {
  const all = THEMES.flatMap((t) => t.words);
  it("has no word twice, and a meaning that does not give the word away", () => {
    expect(new Set(all.map((w) => slug(w[0]))).size).toBe(all.length);
    for (const [w, , m] of all) {
      expect(m.length, w).toBeGreaterThan(3);
      expect(` ${m.toLowerCase().replace(/[^a-z ]/g, "")} `, w).not.toContain(` ${w.toLowerCase()} `);
    }
  });
  it("says the right number of words on the site", () => {
    const text = [SUBJECT.description, ...SUBJECT.extra.map((x) => x.about), ...TOPICS.map((t) => t.text), ...SUBJECT.games.map((g) => g.seo)].join(" ");
    for (const [, n] of text.matchAll(/(\d+) (?:everyday )?words in/g)) expect(Number(n)).toBe(all.length);
    for (const [, n] of text.matchAll(/words in (\d+) topics/g)) expect(Number(n)).toBe(THEMES.length);
  });
  it("always finds two wrong answers", () => {
    for (const t of THEMES) for (const w of t.words) {
      expect(others(t, w).length, `${t.id} ${w[0]}`).toBeGreaterThan(1);
      if (PICTURED.includes(t) && hasPic(w)) expect(others(t, w, true).length, `picture ${w[0]}`).toBeGreaterThan(1);
    }
  });
  it("has a voice for every word and meaning", () => {
    const missing = all.flatMap(([w]) => [`word/${slug(w)}`, `mean/${slug(w)}`]).filter((c) => !has(c));
    expect(missing).toEqual([]);
  });
});

describe("questions", () => {
  it("are complete and have different answers, 100 times over", () => {
    const quiet = new Set<string>();
    for (const [id, m] of Object.entries(Q.MAKERS)) for (let r = 0; r < 100; r++) for (let n = 0; n < m.rounds; n++) {
      const q = m.make(n);
      const at = `${id} ${n}: ${q.text}`;
      expect(q.options.length, at).toBeGreaterThan(2);
      expect(new Set(q.options).size, `${at} ${q.options}`).toBe(q.options.length);
      expect(q.options[q.right], at).toBeTruthy();
      expect(`${q.text}${q.art}${q.tip}${q.done}${q.options}`, at).not.toMatch(/undefined|NaN/);
      for (const v of [...q.voice, ...(q.doneVoice ?? [])]) if (!has(v)) quiet.add(v);
    }
    for (const f of Q.CHALLENGE) for (let r = 0; r < 30; r++) for (const v of f().voice) if (!has(v)) quiet.add(v);
    expect([...quiet]).toEqual([]);
    expect(Q.CHALLENGE.length).toBe(20);
  });
  it("grammar items have one gap, three different words and a reason", () => {
    for (const [k, list] of Object.entries(G)) {
      expect(list.length, k).toBe(14);
      list.forEach(([s, a, w, tip], i) => {
        expect(s.split("___").length, s).toBe(2);
        expect(new Set([a, ...w]).size, s).toBe(3);
        expect(tip.length, s).toBeGreaterThan(5);
        expect(has(`g/${k}-${i}`), `g/${k}-${i}`).toBe(true);
      });
    }
  });
  it("texts and sentences are complete", () => {
    for (const [, t, gaps] of READING.cloze as unknown as Array<[string, string, string[][]]>) gaps.forEach((g, i) => { expect(t).toContain(`(${i})`); expect(new Set(g).size).toBe(3); });
    for (const [, , asks] of READING.stories as unknown as Array<[string, string, unknown[]]>) expect(asks.length).toBe(3);
    for (const [a, b, c] of SENTENCES.fix) { expect(new Set([a, b, c]).size).toBe(3); expect(a, a).toMatch(/^[A-Z].*[.?!]$/); }
    for (const [s] of SENTENCES.build) expect(s, s).toMatch(/^[A-Z].*[.?!]$/);
    SENTENCES.build.forEach((_, i) => expect(has(`build/${i}`), `build/${i}`).toBe(true));
    LISTENING.pick.forEach((_, i) => expect(has(`pick/${i}`), `pick/${i}`).toBe(true));
    LISTENING.notes.forEach((_, i) => expect(has(`note/${i}`), `note/${i}`).toBe(true));
    for (const w of WRITING.opposites.flat()) expect(has(`word/${w}`), w).toBe(true);
  });
});

describe("topics", () => {
  it("each has games, and each game a topic, a level and a page", () => {
    for (const t of TOPICS) expect(SUBJECT.games.filter((g) => g.topic === t.id).length, t.id).toBeGreaterThan(0);
    for (const g of SUBJECT.games) {
      if (g.id !== "challenge") expect(TOPICS.some((t) => t.id === g.topic), g.id).toBe(true);
      expect(["K2", "P1", "P2"], g.id).toContain(g.level);
      expect(g.id in BOARD || existsSync(here(`src/pages/games/${g.id}.astro`)), g.id).toBe(true);
    }
  });
  it("every fixed voice in the game code exists", () => {
    for (const f of readdirSync(here("src/lib"))) for (const [, clip] of readFileSync(here(`src/lib/${f}`), "utf8").matchAll(/"(say-[a-z]+)"/g)) expect(has(clip!), `${f}: ${clip}`).toBe(true);
  });
});
