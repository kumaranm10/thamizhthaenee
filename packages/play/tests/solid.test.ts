import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Lesson } from "../solid/lessons.ts";
import type { Now, Scene } from "../solid/solid.ts";
import { SCENES as ENGLISH } from "../../../sites/english/src/lib/scenes.ts";
import { SCENES as MATHS } from "../../../sites/maths/src/lib/scenes.ts";
import { SCENES as SCIENCE } from "../../../sites/science/src/lib/scenes.ts";

const ALL: Array<[string, Record<string, Scene>]> = [["science", SCIENCE], ["maths", MATHS], ["english", ENGLISH]];
const file = (site: string, p: string) => new URL(`../../../sites/${site}/${p}`, import.meta.url);
describe.each(ALL)("3D lessons of %s", (site, scenes) => {
  const list = JSON.parse(readFileSync(file(site, "src/data/shows.json"), "utf8")) as Lesson[];
  const games = readFileSync(file(site, "src/data/subject.ts"), "utf8");
  it("have a board, a picture, a voice for every line, short lines and a real game", () => {
    expect(Object.keys(scenes).sort()).toEqual(list.map((x) => x.id).sort());
    for (const x of list) {
      expect(existsSync(file(site, `public/images/watch/${x.id}.webp`)), x.id).toBe(true);
      expect(x.face, x.id).toBeLessThan(x.steps.length);
      expect(games, x.id).toContain(`id: "${x.game}"`);
      x.steps.forEach((t, i) => { expect(existsSync(file(site, `public/audio/show/${x.id}-${i}.mp3`)), t).toBe(true); expect(t.length, t).toBeLessThan(125); });
    }
  });
  it("put every thing at a real place, at every step and moment", () => {
    for (const x of list) x.steps.forEach((_, s) => {
      const scene = scenes[x.id]!, state = scene.state(s), now: Now = {};
      for (const [id, a] of Object.entries(state)) { now[id] = { al: 1 }; for (const [k, v] of Object.entries(a)) if (typeof v === "number") { expect(Number.isFinite(v), `${x.id} ${s} ${id}.${k}`).toBe(true); now[id]![k] = v; } }
      for (const [t, e] of [[0, 99], [1234, 0.2], [98765, 6]] as const) for (const b of scene.parts(now, t, s, e)) {
        for (const k of ["x", "y", "z", "w", "d", "h"] as const) expect(Number.isFinite(b[k]), `${x.id} ${s} ${b.kind ?? "box"}.${k}`).toBe(true);
        expect(b.c, `${x.id} ${s}`).toMatch(/^#[0-9a-f]{6}$/i);
      }
      // nothing is there before its first step either
      expect(() => scene.parts({}, 0, s, 0)).not.toThrow();
      for (const t of scene.tags?.(s, now) ?? []) expect(t.t.length, t.t).toBeLessThan(20);
    });
  });
});
describe("the lessons say what is true", () => {
  const cubes = (scene: Scene, s: number, kind = "box") => { const st = scene.state(s), now: Now = Object.fromEntries(Object.entries(st).map(([k, a]) => [k, { al: 1, ...(a as Record<string, number>) }])); return scene.parts(now, 0, s, 99).filter((b) => (b.al ?? 1) > 0.02 && (b.kind ?? "box") === kind).length; };
  it("28 + 15 has 28, then 43 cubes; 42 - 17 has 42, then 25", () => {
    expect([0, 1, 4].map((s) => cubes(MATHS.carry!, s))).toEqual([28, 43, 43]);
    expect([0, 2, 3, 5].map((s) => cubes(MATHS.borrow!, s))).toEqual([42, 42, 35, 25]);
  });
  it("3 x 4 is 12 apples, on plates and in rows", () => expect([1, 4, 5].map((s) => cubes(MATHS.groups!, s, "ball"))).toEqual([12, 12, 12]));
});
