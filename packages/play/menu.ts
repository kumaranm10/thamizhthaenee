/** What the games menu shows, in one small file that is fetched when the menu is opened: /menu.json */
import type { Subject } from "./subject";
export type Menu = Array<[topic: string, games: Array<[id: string, name: string, art: string]>]>;
export function menuFile(s: Subject): Response {
  const row = (g: Subject["games"][number]): [string, string, string] => [g.id, g.name, g.art];
  const m: Menu = s.topics ? [...s.topics.map((t): Menu[number] => [t.name, s.games.filter((g) => g.topic === t.id).map(row)]), ["Everything together", s.games.filter((g) => !g.topic).map(row)]] : [["", s.games.map(row)]];
  return new Response(JSON.stringify(m.filter((x) => x[1].length)), { headers: { "Content-Type": "application/json" } });
}
