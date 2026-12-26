/** Starts the game named on the page. */
import { column } from "./column";
import { setClock, share, shop } from "./hands";
import { CHALLENGE, MAKERS } from "./questions";
import { quiz } from "@thaenee/play/board/quiz.ts";
export function run(id: string): void {
  const m = MAKERS[id];
  if (m) return quiz(id, m.rounds, m.make);
  if (id === "challenge") return quiz(id, CHALLENGE.length, (n) => CHALLENGE[n]!(), true);
  if (id === "shop") return shop(id);
  if (id === "set-clock") return setClock(id);
  if (id === "share") return share(id);
  const c = /^(add|subtract)-([23])-digit$/.exec(id);
  if (c) return column(id, c[1] === "add", Number(c[2]));
  throw new Error(`No game called ${id}`);
}
