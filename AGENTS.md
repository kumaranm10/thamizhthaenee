# Rules for anyone (person or AI) working on these sites

Thamizh Thaenee is a family of free learning sites for children aged about 3 to 8. One repository, one site per subject.

| Folder | What it is | Address |
|---|---|---|
| `sites/home` | Front door: one screen linking to every subject | thamizhthaenee.com |
| `sites/tamil` | Tamil letters through games (own `AGENTS.md`) | tamil.thamizhthaenee.com |
| `sites/english` | First letters to reading stories, three levels, by topic: Honey Harbour | english.thamizhthaenee.com |
| `sites/maths` | Counting to three-digit sums, three levels, by topic: Number Town | maths.thamizhthaenee.com |
| `sites/science` | Animated stories and first science games, three levels | science.thamizhthaenee.com |
| `packages/ui` | Shared look: Thenee the bee, hills, balloons, the word pictures | |
| `packages/play` | The game kit: stage, sound, dragging, tracing, honey jars, header, home page | |
| `packages/catalog` | The one list of subjects | |
| `tools/check.mjs` | Checks the built sites; runs in CI | |

## Never break these

1. **Children first.** No personal data, no accounts, no ads, no outside scripts on any page (Kumaran, 28 Dec 2026). A wrong answer is funny, never a scolding.
2. **Web addresses are forever.** Never rename or remove a published page. If one must move, add a redirect in `public/_redirects`.
3. **Data only grows.** In `catalog.json` and `data/*.json`, add fields; never rename or remove them. A breaking change needs a new file name and `schemaVersion`.
4. **Plain web standards.** Pages are static HTML that can be read with scripts off. No frameworks in the browser, nothing loaded from other companies' servers. Fonts, sounds and pictures live in the repository.
5. **One language per site.** Only `sites/tamil` is in Tamil. The front page and every other subject are in English only.
6. **Works for everyone.** Drag and tap, keyboard, reduced motion, 320 px phones to classroom screens.

## Open a new subject

1. Create `sites/<id>` (copy the shape of `sites/maths`, the smallest one, which gets nearly everything from `packages/play`: `astro.config.mjs`, `wrangler.jsonc`, `package.json`, `src/`).
2. In `packages/catalog/index.ts` set the subject to `status: "open"`. The front page, search data, `catalog.json` and `llms.txt` update themselves.
3. If the subject is not in the list yet, add it there and add its picture to `sites/home/src/components/SubjectArt.astro`.
   On the Tamil site every new Tamil text also needs its English in `sites/tamil/src/data/english.json` (the "En" button shows it small under the Tamil; `english.test.ts` finds the missing ones).
4. Every site must publish `llms.txt`, `sitemap.xml`, `robots.txt`, a manifest and `images/og.jpg`. `npm run check` fails if one is missing.

## Every page has

A way back, a skip link, a sound switch, icons, a sharing picture with a description, and footer links to About, Contact,
Terms, Privacy and the site map (on the main site), search (`Search.astro` with `/search.json`), "Share this page" and
a button back to the top (`Share.astro`). `tools/check.mjs` fails without them. Games use `Back.astro` and `Pause.astro`
from `packages/play`; the shared `<head>` part is `Head.astro`.

## Topics, search and the site map

A subject with many games gives each game a `topic` and a `level` ("1", "2", "3") in `src/data/subject.ts`. The home page, topic pages,
menu, search, sitemap.xml and llms.txt follow from that list. Each site's search list is `src/data/search.ts`; the front page and its
site map read all of them through `sites/home/src/data/all.ts`, so a new subject needs one import there.

## The picture menu (home page of every subject)

- `packages/play/world/`: `core.ts` decides and remembers, `kit.ts` has the hexagon and the sounds, one file per scene only draws: `kolam` (Tamil), `theatre` (English), `rocket` (Maths), `sea` (Science). Kumaran chose the scenes on 29 Dec 2026.
- Which games stand in which topic: `src/data/world.ts` of the site. Every game must be in one topic (`packages/play/tests/journey.test.ts`).
- `packages/play/journey.ts` is the way through the games: own level first, nothing is ever locked, the next game glows, a finished level leads to the next one. A finished game is one with a honey jar; it need not be perfect.
- Up to four children share a device by picking an animal (`who.ts`). Everything that belongs to a child is read and written with `mine(key)`. Never ask for a name.
- Without scripts the menu is hidden and the list of games below it is the menu. Keep that list.

## Maths games

- A tap-the-answer game is one maker in `sites/maths/src/lib/questions.ts` plus one line in `BOARD` (`src/data/subject.ts`). No new page is needed.
- Levels are "Level 1, 2, 3" with an age, for every country. Never write a school year (P1, 1st standard, Grade 1) on a button, badge or heading; the one table for parents is `packages/play/LevelTable.astro`, from `levels.ts`. AEIS pages are the exception: that test is Singapore only.
- Times Tables lets a child choose one table before Play (`chooseTable`). Primary 1 and 2 need 2, 3, 4, 5 and 10.
- Written adding and taking away is `column.ts`. The blocks and the digits must always change together; that is the lesson.
- `src/pages/practice.astro` makes the printable sheets, `src/pages/path.astro` the checklist and challenge.
- The topics follow the public Primary 1 and 2 syllabus of the Ministry of Education, Singapore. Say plainly that the site is independent. Never copy questions from exam papers or books.
- `tests/maths.test.ts` makes thousands of questions and checks answers, wording and voices.

## English games

- What the games ask is data: `sites/english/src/data/` has `vocabulary.json` (word, emoji, meaning), `grammar.json` (sentence with ___, answer, two wrong words, reason), `sentences.json`, `reading.json`, `listening.json` and `writing.json`. Add lines there, then make the voices. No code is needed. Add new lines at the end of a list: the voices are numbered.
- Only one answer may be right. Read every sentence with each wrong word before adding it.
- Words that are too close to stand next to each other (hat and cap) are listed in `CLOSE` in `src/lib/words.ts`.
- `/aeis/` states official rules with the date they were checked. Check them again every year on the linked pages.
- The word list (`/vocabulary/`, 1,755 words) is `vocabulary.json` (490 words, used by the games) plus `ket.json` (the rest, and an example and a picture for every word); `src/lib/a2.ts` puts them together. It holds every word of the A2 Key for Schools list of August 2025, in our own topics, with our own meanings, examples and pictures.
- Never put the official list, its layout, examples or any exam paper into this public project, and always say that we are not part of Cambridge English. To check a new edition, run `python3 tools/a2-check.py <your copy of the list as JSON>`.
- A picture is one short line, for example `🏠 🐶*`: see `src/lib/scene.ts` for the letters that make things move. `P1` or `P2` means painted pictures in `public/images/words/`.
- A picture must show the thing itself (Kumaran, 29 December 2026: never teach a child something wrong). If no emoji does (a cup is no mug, a dress is no skirt), use a painted picture: `P1` in `ket.json`, and `"P"` instead of the emoji in `vocabulary.json`. No emoji newer than 2020: older phones show an empty box. What else can be seen in a picture stands in `SEEN_TOO` (`wordtest.ts`) and `CLOSE` (`words.ts`), so it is never offered as a wrong answer.
- The word test (`/word-test/`) makes its questions in `src/lib/wordtest.ts`. Wrong answers come from other topics and must not fit too; `tests/a2.test.ts` checks every word. After every answer the right word is shown with a link to its card.
- After a change to a word or meaning: delete its clip in `public/audio/word` or `mean`, then make the voices again.
- The board, quiz and put-in-order engines are shared: `packages/play/board/`.

## Science

- The stories are 3D lessons, see below. Pieces of drawings that the games share are in `src/data/pieces.ts`.
- Questions are data in `quiz.json`. Facts must be true as said, not only nearly: iron, not "metal", sticks to a magnet; vapour cannot be seen.
- Anything a child may copy at home (hot pots, magnets, looking at the sun, water) carries its warning in the story or in the note for parents.
- Science is not yet a subject in Primary 1 and 2 in Singapore. The levels mean how hard a game is, and nothing more is claimed.

## 3D lessons (`packages/play/solid`)

- A lesson is: its words in `src/data/shows.json` of the site (one voice clip per line, `show/<id>-<step>`), its board in `src/lib/scenes.ts` under the same id, and a card picture `public/images/watch/<id>.webp` (made by `tools/lessons.py` from the real board). It then appears by itself on `/watch/`, the topic page, the picture menu, the start of its game, the search and the site map. Its id is a web address: never rename it.
- `solid.ts` draws boxes, balls, tubes, pipes, cakes, letters and flat cards on a canvas. It is our own code, no library. `kit.ts` has short ways to make them, and the cat, dog, bee, sun, cloud and tree.
- The camera never turns (Kumaran's decision). Choose `yaw` and `pitch` so that the thing the line talks about is in the open, never behind something. Things that go up need a low `pitch` and empty sky.
- `state(step)` says where moving things are; the board slides them there. `parts()` draws; use `t` for small endless movements and `e` for things that happen once in a step. It must give a good picture for `e = 99`, because that is what children see who switched movement off.
- One idea per step, at most 125 letters. What is said, shown and written must be the same number. `tests/solid.test.ts` checks clips, pictures and numbers.
- The Tamil page `/join/` shows any two letters fly together (`sites/tamil/src/lib/join.ts`).

## What Thenee does in every game (`packages/play/stage.ts`)

- Before Play she stands in front, over the button. After a right answer she flies to the jar and pours (a full spoon at the first try, half a spoon at the second). After a wrong one Snip the crab reaches for the honey and she stings him. A game only calls `right()` or `wrong()`.
- A child thinks first (Kumaran's decision, 29 December 2026). No help before 90 quiet seconds (`SHORT` in `packages/play/hint.ts`), or 150 (`LONG`) where there is much to read, write or work out (`long` of the game). Every touch starts the time again. Then comes the hint that does not give the answer (`hint`), and a minute later the hand that points at it. Only the first time a game is opened on a device, the move is shown once; when tracing, the way is shown once for every letter.

- After about 20 minutes of games the bee is sleepy at the end of a round and asks for a break (`restTime` in `stage.ts`). Kept for the open tab only.
- "How is it going?" on `/parents/` reads the honey jars of this browser and names three games to practise.

## Workbooks (`packages/sheets`)

- One drawing (`paper.ts`) is shown as SVG and saved as PDF. We write the PDF ourselves: no PDF library, now or later. A workbook holds no script, link, form or password, so it is safe and every reader can draw on it.
- Maths kinds are in `maths.ts`, English and Science kinds in `src/lib/workbook.ts` of the site, Tamil in `tamil.ts`. Chance comes from `random.ts`: the same sheet number always gives the same sheet and the same answers.
- Text from a visitor (a name) goes only through `clean()` and `nameOf()`. It never leaves the device and is never put in an address.
- Ready-made files are listed in `FILES`. Their names are web addresses.
- Words with new Tamil text must be added to `tools/sheets/glyphs.py`, which shapes them.

## Without internet (`packages/play/sw.js`)

- Pages and sounds that were opened once work without internet. The internet always comes first; the copy is only for no answer (or none for 6 seconds), so nobody stays on an old version. Only `/_astro/` and `/fonts/` come from the copy at once: never change a file there without a new name.
- It runs on thamizhthaenee.com and localhost only. How to switch it off for everybody is written at the top of the file.

## Libraries and safety

- Ask first: can we do it in a few lines ourselves? Children's pages use no outside library in the browser.
- CI stops when `npm audit` knows a hole in any library, also in build tools. Fix it with an update or with `overrides` in `package.json`; never switch the check off.
- `_headers` tells browsers to load nothing from other servers.

## Voices

English, Maths and Science clips are made for free with `tools/voices.py` (Kokoro, voice `bf_isabella`); it only makes missing ones, and a speech recogniser checks each. Kokoro cannot say a single letter sound ("sss"), so clips say "S is for sun"; never add bare sounds from it. Tamil clips come from ElevenLabs. A test fails if a game asks for a clip that is not there. The 216 joined letters are `um_<mei>_<uyir>.mp3` (`joinedClip()` in `sites/tamil/src/lib/tamil.ts`); long vowels are slowed a little so the child hears short and long.

The join page reads from top to bottom: letter + letter, then =, then the new letter (Kumaran's decision, 29 December 2026).

## Screens

Look at every new page at 320, 360, 412, 600, 768, 1024, 1366 and 1920 pixels, and a phone on its side.

## Before you finish

Run `npm run check` (tests, builds, links, titles, structured data, no ads). Kumaran approves changes to words that children or parents read.

## Light and quick (keep it so)
- Thenee is a 3D model (`tools/thenee3d/model.py`, Blender) cut into pictures of her moving parts: `python3 tools/thenee3d/model.py /tmp/bee3d 96`, then `python3 tools/thenee3d/sheet.py /tmp/bee3d`. The browser only turns and slides these pictures (`packages/ui/Bee.astro`, 23 KB). No WebGL.
- Endless animations move `transform`, `translate`, `scale` or `opacity` only. No `filter`, `backdrop-filter` or `box-shadow` on or around something that moves.
- What is off the screen does not move or draw: `content-visibility: auto` on long sections, `.asleep` on bees (`feel.ts`), an IntersectionObserver round every frame loop outside a game.
- The games menu is fetched when it is opened (`/menu.json`, `packages/play/menu.ts`). A page draws only the game pictures it shows (`arts` on `Site.astro`).
- Styles are written into each page (`inlineStylesheets: "always"`), so the first view needs one request.
- `data-tip="…"` gives an icon its hint on mouse and keyboard; `aria-current` marks the open game or menu; `.is-going` marks the link just chosen (`packages/play/feel.css`, `feel.ts`). Hints on the Tamil site are in Tamil.

Tamil letters at the start of a clip are hard: க is "ka", never "ga" (Kumaran, 30 December 2026); the same for ட த ப. After adding or remaking a Tamil clip run `python3 tools/hard_tamil.py` on it; `--check` only lists the soft ones.

Everything spoken goes through `packages/play/voice.ts` (one player, opened by the first tap). Never use `new Audio()` elsewhere: an iPhone keeps a new player silent when it starts some time after the tap.

Tamil sounds are checked by ear before they go in: Gemini or a recogniser writes down shuffled clips without knowing the letters (30 December 2026: all 216 joined letters). The voice says ழ, ங and a hard க ட ப right only inside a word, so those rows are cut out of அழா, அங்ஙா, அக்கா … with `tools/cut_medial.py`.
