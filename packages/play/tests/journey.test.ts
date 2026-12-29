import { describe, expect, it } from "vitest";
import { firstPage, games, levelAfter, levelDone, nextItem, ofLevel, order, pagesOf, parseSaved, type Topic } from "../journey";
import { keyOf } from "../who";
import { MENU as MATHS } from "../../../sites/maths/src/data/world";
import { MENU as ENGLISH } from "../../../sites/english/src/data/world";
import { MENU as SCIENCE } from "../../../sites/science/src/data/world";
import { MENU as TAMIL } from "../../../sites/tamil/src/data/world";
import { SUBJECT as M } from "../../../sites/maths/src/data/subject";
import { SUBJECT as E } from "../../../sites/english/src/data/subject";
import { SUBJECT as S } from "../../../sites/science/src/data/subject";
import { GAMES } from "../../../sites/tamil/src/data/games";

const ALL: Array<[string, Topic[], string[]]> = [
  ["maths", MATHS, M.games.map((g) => g.id)], ["english", ENGLISH, E.games.map((g) => g.id)], ["science", SCIENCE, S.games.map((g) => g.id)], ["tamil", TAMIL, GAMES.map((g) => g.id)],
];
describe.each(ALL)("picture menu of %s", (_, menu, ids) => {
  it("holds every game of the subject once (the mixed test has its own button)", () => {
    const here = menu.flatMap((t) => t.items).map((i) => i.id);
    expect(new Set(here).size).toBe(here.length);
    expect(ids.filter((id) => id !== "challenge" && !here.includes(id))).toEqual([]);
  });
  it("never puts more than eight games on one screen, and loses none", () => {
    for (const t of menu) {
      const p = pagesOf(t);
      expect(p.flat()).toEqual(t.items);
      for (const x of p) expect(x.length).toBeLessThanOrEqual(8);
    }
  });
  it.each(["", "1", "2", "3"])("leads through every game, starting at level %s", (level) => {
    const done = new Set<string>();
    let last: string | null = null;
    for (let n = games(menu).length; n > 0; n--) {
      const next = nextItem(menu, done, level, last)!;
      expect(next).toBeDefined();
      expect(done.has(next.id)).toBe(false);
      done.add(next.id);
      last = next.id;
    }
    expect(nextItem(menu, done, level, last)).toBeUndefined();
  });
});
describe("the way of a child", () => {
  it("begins with the own level and stays in it until it is finished", () => {
    for (const [name, menu] of ALL.slice(0, 3)) {
      const done = new Set<string>();
      let last: string | null = null;
      while (!levelDone(menu, done, "1")) {
        const n = nextItem(menu, done, "1", last)!;
        expect(n.level, name).toBe("1");
        done.add(n.id);
        last = n.id;
      }
      expect(nextItem(menu, done, "2", last)!.level, name).toBe("2");
    }
  });
  it("offers the game that was opened but not finished", () => {
    expect(nextItem(MATHS, new Set(["cookies"]), "1", "seesaw")!.id).toBe("seesaw");
  });
  it("goes on in the same topic", () => {
    expect(nextItem(MATHS, new Set(["coins", "tens"]), "2", "tens")!.id).not.toBe("coins");
    expect(nextItem(ENGLISH, new Set(["a-an"]), "2", "a-an")!.id).toBe("plurals");
  });
  it("puts easier games last for a bigger child", () => {
    expect(order(MATHS, "3")[0]!.level).toBe("3");
    expect(order(MATHS, "3").at(-1)!.level).toBe("1");
    expect(levelAfter("1")).toBe("2");
    expect(levelAfter("3")).toBeUndefined();
    expect(ofLevel(MATHS, "1").length).toBe(4);
  });
  it("opens a big topic at the right screen", () => {
    const g = pagesOf(ENGLISH[3]!);
    expect(g.map((p) => p[0]!.level)).toEqual(["2", "3"]);
    expect(firstPage(g, "3")).toBe(1);
    expect(firstPage(g, "1")).toBe(0);
    expect(firstPage(g, "1", ENGLISH[3]!.items.at(-1))).toBe(1);
  });
  it("survives broken storage, and keeps children apart", () => {
    expect(parseSaved("{oops")).toBeNull();
    expect(parseSaved('{"seen":[1,"a"],"opened":5}')).toEqual({ seen: ["a"], opened: [], cheered: [] });
    expect(keyOf("k", "")).toBe("k");
    expect(keyOf("k", "2")).toBe("k.2");
  });
});
