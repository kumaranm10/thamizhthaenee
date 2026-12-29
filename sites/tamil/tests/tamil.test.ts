import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONSONANTS, LETTERS, VOWELS } from "../src/data/letters";
import { combine, joinedClip, pickOptions, shuffle, VOWEL_SIGNS } from "../src/lib/tamil";

const byChar = (c: string) => {
  const l = LETTERS.find((x) => x.char === c);
  if (!l) throw new Error(`no letter ${c}`);
  return l;
};

describe("letters", () => {
  it("has the 31 foundation letters", () => {
    expect(VOWELS).toHaveLength(12);
    expect(CONSONANTS).toHaveLength(18);
    expect(LETTERS).toHaveLength(31);
  });

  it("every consonant ends with a pulli", () => {
    for (const c of CONSONANTS) expect(c.char.endsWith("\u0BCD")).toBe(true);
  });

  it("every vowel has a sign entry", () => {
    for (const v of VOWELS) expect(VOWEL_SIGNS[v.id]).toBeDefined();
  });
});

describe("combine (உயிர்மெய்)", () => {
  it.each([
    ["க்", "அ", "க"],
    ["க்", "ஆ", "கா"],
    ["ம்", "இ", "மி"],
    ["ப்", "ஊ", "பூ"],
    ["த்", "எ", "தெ"],
    ["ன்", "ஐ", "னை"],
    ["ழ்", "ஒ", "ழொ"],
    ["வ்", "ஔ", "வௌ"],
  ])("%s + %s = %s", (mei, uyir, expected) => {
    expect(combine(byChar(mei), byChar(uyir))).toBe(expected);
  });

  it("makes all 216 distinct syllables", () => {
    const all = new Set(CONSONANTS.flatMap((m) => VOWELS.map((u) => combine(m, u))));
    expect(all.size).toBe(216);
  });

  it("refuses two vowels", () => {
    expect(() => combine(byChar("அ"), byChar("ஆ"))).toThrow();
  });
});

describe("shuffle and options", () => {
  it("keeps every item", () => {
    expect(shuffle([1, 2, 3, 4]).sort()).toEqual([1, 2, 3, 4]);
  });

  it("always includes the answer, with no duplicates", () => {
    for (let i = 0; i < 50; i++) {
      const opts = pickOptions(VOWELS[3], VOWELS, 4);
      expect(opts).toHaveLength(4);
      expect(opts).toContain(VOWELS[3]);
      expect(new Set(opts).size).toBe(4);
    }
  });
});

it("every one of the 216 joined letters has its own voice clip", () => {
  const clips = CONSONANTS.flatMap((c) => VOWELS.map((v) => joinedClip(c, v)));
  expect(new Set(clips).size).toBe(216);
  expect(clips.filter((c) => !existsSync(new URL(`../public${c}`, import.meta.url)))).toEqual([]);
});
