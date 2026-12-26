import { HOME, OPEN, SUBJECTS } from "@thaenee/catalog";
/** A plain-text guide for AI assistants (llmstxt.org format). */
export const GET = () =>
  new Response(`# Thamizh Thaenee (தமிழ் தேனீ)

> Free learning games for young children, one site per subject. No sign-up, no personal data, no ads on pages where children play or study.

## Learning sites

${OPEN.map((s) => `- [${s.en} (${s.ta})](${s.url}): ${s.about} Ages ${s.ages}. Guide: ${s.url}llms.txt`).join("\n")}

## Not open yet

${SUBJECTS.filter((s) => s.status === "soon").map((s) => `- ${s.en} (${s.ta}): ${s.about}`).join("\n")}

## About

- [About](${HOME}about/), [contact](${HOME}contact/), [terms](${HOME}terms/), [privacy](${HOME}privacy/)
- [Site map](${HOME}sitemap/): every page of every subject

## Data

- [Catalogue (JSON)](${HOME}catalog.json): every subject, its status and its address
- [Every page (JSON)](${HOME}search.json): address (u), title (t) and description (d) of every page of every subject
`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
