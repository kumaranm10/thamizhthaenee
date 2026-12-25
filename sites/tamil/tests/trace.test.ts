import { describe, expect, it } from "vitest";
import { LETTERS } from "../src/data/letters";
import shapes from "../src/data/strokes.json";
import { GAMES } from "../src/data/games";
import { GAME_IDS, parseTraced } from "../src/lib/pantry";
import { isDot, toPoints, Tracer } from "../src/lib/trace";

const of = (id: string) => shapes[id as keyof typeof shapes];

describe("tracing", () => {
  it("has a shape and strokes for every letter", () => {
    for (const l of LETTERS) {
      expect(of(l.id)?.char, l.id).toBe(l.char);
      expect(of(l.id).strokes.length, l.id).toBeGreaterThan(0);
    }
  });
  it("a finger that follows the strokes writes every letter", () => {
    for (const l of LETTERS)
      for (const s of of(l.id).strokes) {
        const p = toPoints(s);
        if (isDot(p)) continue;
        const t = new Tracer(p);
        const results = p.map((q) => t.follow([q[0] + 1.5, q[1] - 1.5], 6));
        expect(results, l.id).not.toContain("lost");
        expect(results.at(-1), l.id).toBe("end");
      }
  });
  it("puts the dot last on every mei letter", () => {
    for (const l of LETTERS.filter((x) => x.group === "mei")) expect(isDot(toPoints(of(l.id).strokes.at(-1)!)), l.id).toBe(true);
  });
  it("does not jump ahead, and notices a finger that wanders off", () => {
    const p = toPoints(of("mei_tt").strokes[0]!);
    const t = new Tracer(p);
    expect(t.follow(p.at(-1)!, 6)).toBe("lost");
    expect(t.i).toBe(0);
  });
  it("remembers only letters it knows", () => {
    expect([...parseTraced('["uyir_a","nope",3]', ["uyir_a", "uyir_i"])]).toEqual(["uyir_a"]);
    expect(parseTraced("{broken", ["uyir_a"]).size).toBe(0);
  });
  it("keeps a jar for every game", () => {
    expect([...GAME_IDS].sort()).toEqual(GAMES.map((g) => g.id).sort());
  });
});
