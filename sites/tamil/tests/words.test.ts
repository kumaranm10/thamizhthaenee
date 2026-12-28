import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WORDS } from "../src/data/words";
import { rounds } from "../src/lib/words";
import { LETTERS } from "../src/data/letters";

describe("first words", () => {
  it("has a voice, a picture and a right first letter for each word", () => {
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
    for (const w of WORDS) {
      expect(existsSync(new URL(`../public/audio/word_${w.id}.mp3`, import.meta.url)), w.id).toBe(true);
      expect(w.pic.length).toBeGreaterThan(5);
      // the first letter is a whole one: the next sign must not belong to it
      const first = [...new Intl.Segmenter("ta", { granularity: "grapheme" }).segment(w.word)][0]!.segment;
      expect(w.first, w.word).toBe(first);
      expect(w.group === "uyir", w.word).toBe(LETTERS.some((l) => l.group === "uyir" && l.char === w.first));
      expect(w.word, w.word).toMatch(/^[\u0B80-\u0BFF]+$/);
    }
  });
  it("asks eight different words with exactly one right letter", () => {
    for (let i = 0; i < 300; i++) {
      const r = rounds();
      expect(new Set(r.map((x) => x.word.id)).size).toBe(8);
      for (const x of r) {
        expect(new Set(x.tiles).size).toBe(3);
        expect(x.tiles.filter((t) => t === x.word.first).length).toBe(1);
        expect(x.word.word).not.toBe(x.word.first);
      }
    }
  });
});
