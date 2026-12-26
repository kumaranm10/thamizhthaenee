import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PICTURES } from "@thaenee/ui/pictures.ts";
import { ABC } from "../abc";
import { SUBJECT as ENGLISH } from "../../../sites/english/src/data/subject";
import { SUBJECT as MATHS } from "../../../sites/maths/src/data/subject";

const read = (p: string) => JSON.parse(readFileSync(new URL(`../../../sites/english/src/data/${p}`, import.meta.url), "utf8"));
const has = (site: string, clip: string) => existsSync(new URL(`../../../sites/${site}/public/audio/${clip}.mp3`, import.meta.url));

describe("English", () => {
  const words = read("words.json") as Array<{ id: string; see: Array<{ pic: string }> }>;
  it("has a picture and a voice for every word", () => {
    for (const w of words) {
      expect(PICTURES, w.id).toHaveProperty([w.id]);
      for (const v of w.see) expect(PICTURES, v.pic).toHaveProperty([v.pic]);
      expect(has("english", `word/${w.id}`), w.id).toBe(true);
      expect(has("english", `about/${w.id}`), w.id).toBe(true);
      expect(has("english", `see/${w.id}-0`) && has("english", `see/${w.id}-1`), w.id).toBe(true);
    }
  });
  it("can trace all 26 letters", () => {
    for (const l of "abcdefghijklmnopqrstuvwxyz") {
      expect(ABC[l]?.length, l).toBeGreaterThan(0);
      expect(has("english", `name/${l}`) && has("english", `for/${l}`), l).toBe(true);
    }
  });
});

describe("Maths", () => {
  it("has a voice for every number it can say", () => {
    for (let n = 0; n <= 100; n++) expect(has("maths", `n/${n}`), String(n)).toBe(true);
    for (let n = 1; n <= 10; n++) expect(has("maths", `cookies/${n}`), String(n)).toBe(true);
    for (let n = 1; n <= 9; n++) expect(has("maths", `ten/${n}`) && has("maths", `tens/${n}`) && has("maths", `units/${n}`), String(n)).toBe(true);
  });
});

describe.each([["English", ENGLISH], ["Maths", MATHS]])("%s games", (_, s) => {
  it("have different addresses and full descriptions", () => {
    expect(new Set(s.games.map((g) => g.id)).size).toBe(s.games.length);
    for (const g of s.games) expect(g.seo.length, g.id).toBeGreaterThan(60);
  });
  it("every fixed clip a game asks for exists", () => {
    for (const g of s.games) {
      const file = new URL(`../../../sites/${s.id}/src/pages/games/${g.id}.astro`, import.meta.url);
      if (!existsSync(file)) continue; // the board games of Maths share one page and have their own tests
      const src = readFileSync(file, "utf8");
      for (const [, clip] of src.matchAll(/"(say-[a-z]+)"/g)) expect(has(s.id, clip!), `${g.id}: ${clip}`).toBe(true);
    }
  });
});
