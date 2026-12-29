/** The words of the picture menu on the English-language sites, and the topics it shows. */
import type { Item, Topic } from "../journey";
import type { Subject } from "../subject";

export const words = (title: string) => ({
  title, bee: "Thaenee the bee", more: "More to do", pick: "What shall we play?", game: "Pick a game!", back: "Back", hello: "Welcome back!", next: "Play this one next!", won: "Well done! A new star!",
  all: "All finished! Hooray!", whole: "You played everything! Play again?", sound: "Sound", who: "Who is playing?", level: "Which one is for you?",
  levels: { K2: "Kindergarten", P1: "Primary 1", P2: "Primary 2" }, ages: { K2: "Age 4 to 6", P1: "Age 7", P2: "Age 8" }, up: "Wow! Now {}!", players: ["Bear", "Rabbit", "Cat", "Elephant"],
});
/** the menu puts small topics together: [name, ids of topics, more things to open] */
export type Group = [name: string, topics: string[], more?: Array<Omit<Item, "level"> & { like: string }>];
export function topicsOf(s: Subject, groups: Group[]): Topic[] {
  const rank = (l?: string) => ["K2", "P1", "P2"].indexOf(l ?? "");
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
