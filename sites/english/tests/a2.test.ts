import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import KET from "../src/data/ket.json";
import { SUBJECT } from "../src/data/subject";
import { TOPICS } from "../src/data/topics";
import { GROUPS, SHELVES, TOTAL } from "../src/lib/a2";
import { drawScene, painted, parts } from "../src/lib/scene";
import { slug, THEMES } from "../src/lib/words";
import { gapOf, question, showable, tooClose, type W } from "../src/lib/wordtest";

const file = (p: string) => existsSync(new URL(`../public/${p}`, import.meta.url));
const all: W[] = SHELVES.flatMap((s) => s.words.map((w) => ({ ...w, topic: s.id })));

describe("the big word list", () => {
  it("has every topic once on the page, and every word once", () => {
    const shown = GROUPS.flatMap(([, s]) => s.map((x) => x.id));
    expect(shown.length).toBe(SHELVES.length);
    expect(new Set(shown).size).toBe(SHELVES.length);
    expect(new Set(all.map((w) => w.slug)).size).toBe(all.length);
    expect(Object.keys(KET.old).length).toBe(THEMES.flatMap((t) => t.words).length);
  });
  it("gives every word a meaning, an example and a picture", () => {
    for (const w of all) {
      expect(w.mean.length, w.word).toBeGreaterThan(3);
      expect(w.example, w.word).toMatch(/[.!?]$/);
      if (painted(w.scene)) for (let n = 1; n <= Number(w.scene[1]); n++) expect(file(`images/words/${w.slug}-${n}.webp`), `${w.slug}-${n}`).toBe(true);
      else {
        const { list } = parts(w.scene);
        expect(list.length, w.word).toBeGreaterThan(0);
        for (const p of list) if (!p.quoted) expect(p.text, `${w.word}: ${w.scene}`).not.toMatch(/[a-z"]/i);
        expect(drawScene(w.scene, w.slug), w.word).toMatch(/ m-[a-z]+"/);
      }
    }
  });
  it("has a voice for every word and meaning", () => {
    expect(all.flatMap((w) => [`audio/word/${w.slug}.mp3`, `audio/mean/${w.slug}.mp3`]).filter((f) => !file(f))).toEqual([]);
  });
  it("says the right numbers on the site", () => {
    const text = [SUBJECT.description, ...SUBJECT.extra.map((x) => x.about), ...TOPICS.map((t) => t.text), readFileSync(new URL("../src/pages/index.astro", import.meta.url), "utf8")].join(" ");
    const said = [...text.matchAll(/(\d,\d{3}) words/g)].map((m) => m[1]);
    expect(said.length).toBeGreaterThan(3);
    for (const n of said) expect(n).toBe(TOTAL.toLocaleString("en"));
    for (const [, n] of text.matchAll(/words in (\d+) topics/g)) expect(Number(n)).toBe(SHELVES.length);
  });
});

describe("the word test", () => {
  it("makes a fair question of every kind for every word", () => {
    for (const w of all) for (let n = 0; n < 4; n++) {
      const q = question(w, all, n);
      const at = `${q.kind} ${w.word}: ${q.options.map((o) => o.word)}`;
      expect(q.options.length, at).toBe(4);
      expect(new Set(q.options.map((o) => o.word.toLowerCase())).size, at).toBe(4);
      expect(q.options[q.right], at).toBe(w);
      for (const o of q.options) if (o !== w) expect(tooClose(w, o), at).toBe(false);
      if (q.kind === "find") for (const o of q.options) expect(showable(o), at).toBe(true);
      if (q.kind === "picture") expect(showable(w), at).toBe(true);
      if (q.kind === "gap") expect(q.gap!.join("___"), at).not.toBe("___");
    }
  });
  it("keeps hard words away from the easy ones", () => {
    const list = SHELVES.flatMap((t) => t.words.map((w, i) => ({ ...w, topic: t.id, easy: i < t.everyday })));
    for (const w of list.filter((x) => x.easy)) for (let n = 0; n < 4; n++) {
      const q = question(w, list, n);
      expect(q.options.length, w.word).toBe(4);
      expect(q.options.every((o) => o.easy), w.word).toBe(true);
    }
  });
  it("cuts the word out of its example", () => {
    const w = { word: "sun", example: "The sun is hot." } as W;
    expect(gapOf(w)).toEqual(["The ", " is hot."]);
    expect(gapOf({ ...w, example: "The sunny day." })).toBeUndefined();
  });
});

describe("pictures that tell the truth", () => {
  it("has the painted picture for every word that shows one in the games", () => {
    const missing = THEMES.flatMap((t) => t.words).filter((w) => w[1] === "P" && !file(`images/words/${slug(w[0])}-1.webp`));
    expect(missing).toEqual([]);
  });
  it("never uses these signs, which show something else", () => {
    // a sponge is no eraser, a dress no skirt, a ladder no stairs, and signs newer than 2020 are empty boxes on older phones
    const wrong: Record<string, RegExp> = { mug: /☕/u, skirt: /👗/u, stairs: /🪜/u, eraser: /🧽/u, rubber: /🧽/u, sugar: /🍚/u, stomach: /🤰/u, gate: /🚧/u, bottle: /🍾/u, twins: /👯/u, whole: /🍕/u };
    for (const w of all) {
      if (wrong[w.word]) expect(w.scene, w.word).not.toMatch(wrong[w.word]!);
      expect(w.scene, w.word).not.toMatch(/[\u{1fae0}-\u{1faff}\u{1fa75}-\u{1fa77}\u{1fa87}-\u{1fa88}\u{1f6dc}-\u{1f6df}\u{1faa9}-\u{1faac}\u{1fab7}-\u{1fabb}\u{1fabd}\u{1fabf}\u{1fac3}-\u{1fac5}\u{1face}-\u{1facf}\u{1fad7}-\u{1fadb}]/u);
    }
  });
});
