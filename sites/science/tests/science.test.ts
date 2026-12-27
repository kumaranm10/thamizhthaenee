import { existsSync } from "node:fs";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { SUBJECT } from "../src/data/subject";
import { DRAWINGS, FACE, SHOWS } from "../src/data/shows";

const has = (clip: string) => existsSync(new URL(`../public/audio/${clip}.mp3`, import.meta.url));
let Q: typeof import("../src/lib/questions");
beforeAll(async () => {
  const any: unknown = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => "" : any), apply: () => any, construct: () => any as object });
  for (const k of ["document", "window", "localStorage", "matchMedia", "location", "Audio", "HTMLElement"]) vi.stubGlobal(k, any);
  Q = await import("../src/lib/questions");
});

describe("stories", () => {
  it("have a drawing, a picture for the card, a voice for every line, and lead to a real game", () => {
    for (const s of SHOWS) {
      expect(DRAWINGS[s.id], s.id).toBeDefined();
      expect(DRAWINGS[s.id], s.id).not.toMatch(/undefined|NaN/);
      expect(FACE[s.id], s.id).toBeLessThan(s.steps.length);
      s.steps.forEach((t, i) => { expect(has(`show/${s.id}-${i}`), t).toBe(true); expect(t.length, t).toBeLessThan(125); });
      expect(SUBJECT.games.some((g) => g.id === s.game), s.id).toBe(true);
    }
    for (const t of SUBJECT.topics!) expect(SHOWS.some((s) => s.topic === t.id), t.id).toBe(true);
  });
});
describe("questions", () => {
  it("are complete, have different answers, never come twice in a game, and have a voice", () => {
    for (const [id, m] of [...Object.entries(Q.MAKERS), ["challenge", { rounds: Q.CHALLENGE.length, make: (n: number) => Q.CHALLENGE[n]!() }] as const]) {
      for (let r = 0; r < 200; r++) {
        const seen = new Set<string>();
        for (let n = 0; n < m.rounds; n++) {
          const q = m.make(n);
          const at = `${id} ${n}: ${q.text}`;
          expect(new Set(q.options).size, at).toBe(q.options.length);
          expect(q.options[q.right], at).toBeDefined();
          expect([q.art, q.tip, q.done, ...q.options].join(" "), at).not.toMatch(/undefined|NaN/);
          for (const v of [...q.voice, ...(q.doneVoice ?? [])]) if (!has(v)) throw new Error(`${at} has no voice ${v}`);
          const key = q.text + q.done;
          expect(seen.has(key), at).toBe(false);
          seen.add(key);
        }
      }
    }
  });
});
