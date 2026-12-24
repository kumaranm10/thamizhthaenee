import { describe, expect, it } from "vitest";
import { addJar, parsePantry } from "../src/lib/pantry";

describe("pantry", () => {
  it("counts jars and keeps the fullest one", () => {
    let p = addJar({}, "balloons", 7, 10);
    p = addJar(p, "balloons", 3, 10);
    expect(p.balloons).toEqual({ jars: 2, best: 0.7 });
    expect(addJar(p, "balloons", 10, 10).balloons?.best).toBe(1);
  });
  it("keeps games separate", () => {
    const p = addJar(addJar({}, "balloons", 1, 10), "two-hives", 8, 8);
    expect(p["two-hives"]).toEqual({ jars: 1, best: 1 });
    expect(p.balloons).toEqual({ jars: 1, best: 0.1 });
  });
  it("survives a round trip", () => {
    const p = addJar({}, "mango-catch", 5, 10);
    expect(parsePantry(JSON.stringify(p))).toEqual(p);
  });
  it("ignores missing, broken or silly data", () => {
    expect(parsePantry(null)).toEqual({});
    expect(parsePantry("{oops")).toEqual({});
    expect(parsePantry("null")).toEqual({});
    expect(parsePantry('{"balloons":{"jars":"x"},"other":{"jars":1,"best":1}}')).toEqual({});
    expect(parsePantry('{"balloons":{"jars":5000,"best":9}}').balloons).toEqual({ jars: 999, best: 1 });
  });
});
