# Rules for anyone (person or AI) working on these sites

Thamizh Thaenee is a family of free learning sites for children aged about 3 to 8. One repository, one site per subject.

| Folder | What it is | Address |
|---|---|---|
| `sites/home` | Front door: one screen linking to every subject | thamizhthaenee.com |
| `sites/tamil` | Tamil letters through games (own `AGENTS.md`) | tamil.thamizhthaenee.com |
| `packages/ui` | Shared look: Thenee the bee, hills | |
| `packages/catalog` | The one list of subjects | |
| `tools/check.mjs` | Checks the built sites; runs in CI | |

## Never break these

1. **Children first.** No personal data, no accounts, no ads or outside scripts where a child plays or studies. A wrong answer is funny, never a scolding.
2. **Web addresses are forever.** Never rename or remove a published page. If one must move, add a redirect in `public/_redirects`.
3. **Data only grows.** In `catalog.json` and `data/*.json`, add fields; never rename or remove them. A breaking change needs a new file name and `schemaVersion`.
4. **Plain web standards.** Pages are static HTML that can be read with scripts off. No frameworks in the browser, nothing loaded from other companies' servers. Fonts, sounds and pictures live in the repository.
5. **One language per site.** Only `sites/tamil` is in Tamil. The front page and every other subject are in English only.
6. **Works for everyone.** Drag and tap, keyboard, reduced motion, 320 px phones to classroom screens.

## Open a new subject

1. Create `sites/<id>` (copy the shape of `sites/tamil`: `astro.config.mjs`, `wrangler.jsonc`, `package.json`, `src/`).
2. In `packages/catalog/index.ts` set the subject to `status: "open"`. The front page, search data, `catalog.json` and `llms.txt` update themselves.
3. If the subject is not in the list yet, add it there and add its picture to `sites/home/src/components/SubjectArt.astro`.
4. Every site must publish `llms.txt`, `sitemap.xml`, `robots.txt`, a manifest and `images/og.jpg`. `npm run check` fails if one is missing.

## Before you finish

Run `npm run check` (tests, builds, links, titles, structured data, no ads on children's pages). Kumaran approves changes to words that children or parents read.
