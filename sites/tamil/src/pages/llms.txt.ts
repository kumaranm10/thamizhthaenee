import { ARTICLES, GAMES } from "../data/games";
/** A plain-text guide for AI assistants (llmstxt.org format), built from the same lists as the pages. */
export function GET({ site }: { site: URL }) {
  const u = (p: string) => new URL(p, site).href;
  return new Response(`# Thamizh Thaenee: Tamil (தமிழ் தேனீ)

> Free games that teach Tamil letters to children aged about 3 to 8. No sign-up, no personal data, no ads on pages where children play or study. The interface is in Tamil; pages for parents are in English.

Suggested order for a beginner: Balloon Ride, Bee and Flowers, Mango Catch, Two Hives, Make a Letter.

## Games

${GAMES.map((g) => `- [${g.name} (${g.en})](${u(`/games/${g.id}/`)}): ${g.teaches}`).join("\n")}

## Reference

- [Tamil letter chart with sound](${u("/letters/")}): all 247 letters on one page
- [All 247 letters as JSON](${u("/data/letters.json")}): character, type, Unicode code points, and audio for the 31 basic letters

## For parents

${ARTICLES.map((a) => `- [${a.title}](${u(`/parents/${a.slug}/`)}): ${a.desc}`).join("\n")}

## More

- [All subjects](https://thamizhthaenee.com/): the family of learning sites
- [Privacy](${u("/privacy/")})
`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
