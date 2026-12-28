import { existsSync, readFileSync, readdirSync } from "node:fs";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { SUBJECT } from "../src/data/subject";
import { TOPICS } from "../src/data/topics";

const here = (p: string) => new URL(`../${p}`, import.meta.url);
const has = (clip: string) => existsSync(here(`public/audio/${clip}.mp3`));
let Q: typeof import("../src/lib/questions");
let C: typeof import("../src/lib/column");
beforeAll(async () => {
  // the kit looks at the browser when it loads; the questions themselves need none of it
  const any: unknown = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => "" : any), apply: () => any, construct: () => any as object });
  for (const k of ["document", "window", "localStorage", "matchMedia", "location", "Audio", "HTMLElement"]) vi.stubGlobal(k, any);
  Q = await import("../src/lib/questions");
  C = await import("../src/lib/column");
});

describe("questions", () => {
  it("are complete, have different answers and a voice for every word, 300 times over", () => {
    for (const [id, m] of Object.entries(Q.MAKERS)) {
      for (let r = 0; r < 300; r++) {
        for (let n = 0; n < m.rounds; n++) {
          const q = m.make(n);
          const at = `${id} ${n}: ${q.text}`;
          expect(q.options.length, at).toBeGreaterThan(1);
          expect(new Set(q.options).size, at).toBe(q.options.length);
          expect(q.right, at).toBeGreaterThanOrEqual(0);
          expect(q.options[q.right], at).toBeDefined();
          expect(q.art, at).not.toMatch(/undefined|NaN/);
          expect([q.text, q.tip, q.done, ...q.options.map((o) => o.replace(/<[^>]*>/g, ""))].join(" | "), at).not.toMatch(/undefined|NaN|-\d/);
          for (const v of [...q.voice, ...(q.doneVoice ?? [])]) if (!has(v)) throw new Error(`${at} has no voice ${v}`);
        }
      }
    }
  });
  it("every sum shown with an answer is true", () => {
    let seen = 0;
    for (let r = 0; r < 200; r++) {
      for (const q of [...Object.values(Q.MAKERS).flatMap((m) => Array.from({ length: m.rounds }, (_, n) => m.make(n))), ...Q.CHALLENGE.map((f) => f())]) {
        const m = q.done.match(/^(\d+) ([+−×÷]) (\d+) = (\d+)$/);
        if (!m) continue;
        const [a, b, v] = [Number(m[1]), Number(m[3]), Number(m[4])];
        expect(m[2] === "+" ? a + b : m[2] === "−" ? a - b : m[2] === "×" ? a * b : a / b, q.done).toBe(v);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(1000);
  });
});

describe("written sums", () => {
  it("know where to carry and where to borrow", () => {
    expect(C.regroups(27, 15, 2, true)).toEqual([true, false]);
    expect(C.regroups(478, 156, 3, true)).toEqual([true, true, false]);
    expect(C.regroups(52, 17, 2, false)).toEqual([true, false]);
    expect(C.regroups(803, 574, 3, false)).toEqual([true, true, false]);
    expect(C.regroups(68, 21, 2, true)).toEqual([false, false]);
  });
  it("find a sum of the wanted kind that fits the board", () => {
    for (let i = 0; i < 100; i++) {
      for (const add of [true, false]) {
        const [a, b] = C.pickSum(add, 3, [true, true]);
        expect(C.regroups(a, b, 3, add)).toEqual([true, true, false]);
        expect(add ? a + b : a - b).toBeGreaterThan(0);
        expect(add ? a + b : a - b).toBeLessThan(1000);
      }
    }
  });
});

describe("topics", () => {
  it("each has games, and each game a topic and a level", () => {
    for (const t of TOPICS) expect(SUBJECT.games.filter((g) => g.topic === t.id).length, t.id).toBeGreaterThan(0);
    for (const g of SUBJECT.games.filter((x) => x.id !== "challenge")) {
      expect(TOPICS.some((t) => t.id === g.topic), g.id).toBe(true);
      expect(["K2", "P1", "P2"], g.id).toContain(g.level);
    }
  });
  it("every fixed voice in the game code exists", () => {
    for (const f of readdirSync(here("src/lib")).filter((x) => x.endsWith(".ts"))) for (const [, clip] of readFileSync(here(`src/lib/${f}`), "utf8").matchAll(/"((?:say-[a-z0-9-]*[a-z0-9])|(?:(?:h|ha|n|story)\/\d+))"/g)) expect(has(clip!), `${f}: ${clip}`).toBe(true);
  });
});

it("one chosen times table: eight different lines, only of that table, all right", async () => {
  const { chooseTable, MAKERS } = Q;
  for (const t of [2, 3, 4, 5, 10]) {
    chooseTable(t);
    for (let k = 0; k < 40; k++) {
      const seen = new Set<string>();
      for (let n = 0; n < 8; n++) {
        const q = MAKERS.groups!.make(n);
        const [a, b] = q.text.match(/\d+/g)!.map(Number);
        expect(b).toBe(t);
        expect(Number(q.options[q.right])).toBe(a! * t);
        expect(new Set(q.options).size).toBe(q.options.length);
        seen.add(q.text.match(/\d+/)![0]);
      }
      expect(seen.size).toBe(8);
    }
  }
  chooseTable(0);
});
