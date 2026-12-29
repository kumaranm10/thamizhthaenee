/** The words of the picture menu on the English-language sites, and the topics it shows. */
import { AGES, levelName, LEVELS, type Level } from "../levels";
import type { Item, Topic } from "../journey";
import type { Subject } from "../subject";

export const words = (title: string) => ({
  title, bee: "Thaenee the bee", more: "More to do", pick: "What shall we play?", game: "Pick a game!", back: "Back", hello: "Welcome back!", next: "Play this one next!", won: "Well done! A new star!",
  all: "All finished! Hooray!", whole: "You played everything! Play again?", sound: "Sound", who: "Who is playing?", level: "Which one is for you?",
  levels: Object.fromEntries(LEVELS.map((l) => [l, levelName(l)])), ages: AGES as Record<string, string>, up: "Wow! Now {}!", players: ["Bear", "Rabbit", "Cat", "Elephant"],
});
/** the 3D lessons of some topics; the picture is copied from the cards further down the home page */
export const films = (s: Subject, ...topics: string[]): Array<Omit<Item, "level"> & { like: string }> => (s.watch ?? []).filter((x) => topics.includes(x.topic)).map((x) => ({ id: `watch/${x.id}`, name: x.name, href: `/watch/${x.id}/`, art: `@[data-show="${x.id}"] img`, like: x.game }));
/** the menu puts small topics together: [name, ids of topics, more things to open] */
export type Group = [name: string, topics: string[], more?: Array<Omit<Item, "level"> & { like: string }>];
export function topicsOf(s: Subject, groups: Group[]): Topic[] {
  const rank = (l?: string) => LEVELS.indexOf(l as Level);
  const level = (id: string) => s.games.find((g) => g.id === id)?.level;
  return groups.map(([name, ids, more = []]) => {
    const head = s.topics!.find((t) => t.id === ids[0])!;
    const items: Item[] = [
      ...s.games.filter((g) => ids.includes(g.topic ?? "")).map((g) => ({ id: g.id, name: g.name, href: `/games/${g.id}/`, art: `#art-${g.id}`, level: g.level })),
      ...more.map(({ like, ...m }) => ({ ...m, level: level(like) })),
    ];
    // easiest first; a stable sort keeps the order of the list inside a level
    return { id: head.id, name, colour: head.colour, icon: head.icon, items: items.sort((a, b) => rank(a.level) - rank(b.level)) };
  });
}
