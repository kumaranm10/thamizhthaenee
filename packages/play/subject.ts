import type { Lesson } from "./solid/lessons.ts";
/** What a subject site tells the shared layout about itself. */
export interface Game {
  /** its address: /games/<id>/. Never rename. */
  id: string;
  name: string;
  /** one short line on the card */
  text: string;
  /** SVG inside a 360 x 230 box */
  art: string;
  /** for search engines, AI assistants and parents */
  seo: string;
  teaches: string;
  /** id of its topic, for subjects that have topics */
  topic?: string;
  /** "1", "2" or "3": see levels.ts */
  level?: string;
  help: string;
}
export interface Topic {
  /** its address: /topics/<id>/. Never rename. */
  id: string;
  name: string;
  text: string;
  /** SVG inside a 100 x 100 box */
  icon: string;
  colour: string;
  /** what a child can do after this topic */
  can: string[];
  /** the main ideas in plain words: [heading, text, optional picture (SVG)] */
  ideas: Array<[string, string, string?]>;
}
export interface Subject {
  id: string;
  name: string; // "English"
  title: string; // <title> of the home page
  description: string;
  url: string;
  ages: string;
  games: Game[];
  topics?: Topic[];
  /** 3D lessons to watch before a game */
  watch?: Lesson[];
  /** pages besides the games: [address, words in the menu bar] */
  extra: Array<{ href: string; name: string; about: string; /** letters and colour of its sign in the header */ badge?: [string, string] }>;
}
export const nextOf = (s: Subject, id: string): Game => s.games[(s.games.findIndex((g) => g.id === id) + 1) % s.games.length]!;

const ORG = "https://thamizhthaenee.com/#org";
export function gameSchema(s: Subject, g: Game): object[] {
  const url = `${s.url}games/${g.id}/`;
  return [
    { "@type": "LearningResource", name: g.name, description: g.seo, url, inLanguage: "en", learningResourceType: "Game", interactivityType: "active", isAccessibleForFree: true, typicalAgeRange: s.ages, teaches: g.teaches, image: `${s.url}images/og.jpg`, provider: { "@id": ORG } },
    crumbs(s, g.name, url),
  ];
}
export const crumbs = (s: Subject, name: string, url: string): object => ({ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: `Thamizh Thaenee ${s.name}`, item: s.url }, { "@type": "ListItem", position: 2, name, item: url }] });
export const homeSchema = (s: Subject): object[] => [
  { "@type": "WebSite", "@id": `${s.url}#site`, name: `Thamizh Thaenee ${s.name}`, url: s.url, inLanguage: "en", description: s.description, publisher: { "@id": ORG } },
  { "@type": "ItemList", name: `${s.name} games`, itemListElement: s.games.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.name, url: `${s.url}games/${g.id}/` })) },
];

/** sitemap.xml and llms.txt, from the same list as the pages */
export function sitemap(s: Subject, more: string[] = []): Response {
  const paths = ["", ...s.extra.map((x) => x.href.slice(1)), ...(s.topics ?? []).map((t) => `topics/${t.id}/`), ...s.games.map((g) => `games/${g.id}/`), ...(s.watch ?? []).map((x) => `watch/${x.id}/`), ...more, "parents/", "privacy/"];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${s.url}${p}</loc></url>`).join("\n")}\n</urlset>\n`, { headers: { "Content-Type": "application/xml" } });
}
export function llms(s: Subject, more = ""): Response {
  return new Response(`# Thamizh Thaenee: ${s.name}

> ${s.description} No sign-up, no personal data, no ads.

Suggested order for a beginner: ${s.games.map((g) => g.name).join(", ")}.

${s.topics ? `## Topics

${s.topics.map((t) => `- [${t.name}](${s.url}topics/${t.id}/): ${t.can.join("; ")}`).join("\n")}

` : ""}## Games

${s.games.map((g) => `- [${g.name}](${s.url}games/${g.id}/)${g.level ? ` (Level ${g.level})` : ""}: ${g.teaches}`).join("\n")}

${s.watch ? `## 3D lessons (each page also has the full text)

${s.watch.map((x) => `- [${x.name}](${s.url}watch/${x.id}/): ${x.steps.join(" ")}`).join("\n")}

` : ""}## Reference

${s.extra.map((x) => `- [${x.name}](${s.url}${x.href.slice(1)}): ${x.about}`).join("\n")}
${more}
## More

- [For parents](${s.url}parents/): what each game teaches, how to help, ideas for home
- [All subjects](https://thamizhthaenee.com/): the family of learning sites
- [About](https://thamizhthaenee.com/about/), [feedback](https://thamizhthaenee.com/feedback/), [contact](https://thamizhthaenee.com/contact/), [terms](https://thamizhthaenee.com/terms/)
- [Privacy](${s.url}privacy/)
`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
