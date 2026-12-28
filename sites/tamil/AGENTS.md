> Read `/AGENTS.md` at the top of the repository first. This file adds rules for the Tamil site.

# Rules for agents working on thamizhthaenee.com

Read this before every change. These rules come from the owner, Kumaran.

## What this site is
Free Tamil letter games for young children (about 3 to 8), built on play: things to drag, sort, match and build. Not text lessons.

## Must
1. **Tamil-only interface.** Every word a child sees or needs is Tamil. English is allowed only for grown-ups: `/parents/`, the closed "For parents" note under a game, the last section of the home page, small captions on `/letters/`, the privacy policy, page titles and descriptions.
2. **Learning through play.** Each new activity has something to move (drag, sort, match, build) and gives instant, kind feedback. A wrong answer wobbles back with a hint; it never scolds.
3. **Both input styles.** Use `src/lib/dragdrop.ts` so every game works by drag and by tap-then-target.
4. **Correct Tamil.** Letters, words and spellings are checked. Example words must be real, common, child-friendly words. Mark anything unverified in the pull request.
5. **Small and fast.** No UI framework, no heavy libraries, no trackers or analytics scripts. Keep each page under about 300 KB before audio.
6. **No ads**, on any page, and no trackers.
7. **Tests.** Logic (letter combining, scoring, picking options) gets a Vitest test. `npm test` and `npm run build` must pass.
8. **Accessible.** Large targets (at least 64 px), readable contrast, `prefers-reduced-motion` respected, labels on controls.

## Never
- Collect personal data, add sign-ups, or store anything about a child. One exception, agreed by Kumaran: `src/lib/pantry.ts` keeps jar counts per game in this browser only (no names, ages, dates; nothing sent). Don't widen it.
- Add external scripts of any kind.
- Use characters, music or images you don't have the rights to.

## Ideas queue (next games)
1. எழுத்தும் படமும் (Letter to picture): drag a letter onto the picture of a word that starts with it. Needs real-life pictures.
3. நினைவு அட்டைகள் (Memory pairs): match a letter with its picture.
4. தேன் வரைதல் (Trace for honey): letter tracing, ported from the Flutter app.

## First words

`src/data/words.ts` holds the words with pictures (`/words/` and the game `first-letter`). Kumaran approves every new word. Voices: ElevenLabs "Harini", `public/audio/word_<id>.mp3`.

## Being found by search engines

- Every page needs a unique title and description with the words parents search for, in Tamil and English. Games and articles take theirs from `src/data/games.ts`, which also builds the sitemap.
- `/parents/` articles are in English with a short Tamil summary, for families abroad. Mark Tamil words with `lang="ta"`. Everything a child sees stays in Tamil.
