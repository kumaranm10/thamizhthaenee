/** One entry of a site's search list (/search.json). */
export interface Entry {
  /** address, starting with / (or https:// on the main site) */
  u: string;
  t: string;
  d: string;
  /** more words people may type */
  k?: string;
}
import { schoolWords } from "./levels";
import type { Subject } from "./subject";
export const entries = (s: Subject): Entry[] => [
  ...(s.topics ?? []).map((t) => ({ u: `/topics/${t.id}/`, t: t.name, d: t.text, k: `topic ${t.can.join(" ")}` })),
  ...s.games.map((g) => ({ u: `/games/${g.id}/`, t: g.name, d: g.text, k: `game ${s.topics?.find((t) => t.id === g.topic)?.name ?? ""} ${schoolWords(g.level)} ${g.teaches} ${g.seo}` })),
  ...(s.watch ?? []).map((x) => ({ u: `/watch/${x.id}/`, t: x.name, d: x.text, k: `watch 3D animation lesson story ${x.steps.join(" ")}` })),
  ...s.extra.map((x) => ({ u: x.href, t: x.name, d: x.about })),
  { u: "/parents/", t: "For parents", d: "What each game teaches and how to help", k: "help guide teacher" },
  { u: "/privacy/", t: "Privacy", d: "What this site remembers, and how to clear it", k: "delete clear data ads" },
];
export const searchFile = (list: Entry[]): Response => new Response(JSON.stringify(list), { headers: { "Content-Type": "application/json; charset=utf-8" } });
