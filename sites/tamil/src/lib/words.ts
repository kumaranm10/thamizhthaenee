import { WORDS, type Word } from "../data/words";
import { shuffle } from "./tamil";
export interface Round { word: Word; tiles: string[] }
/** Eight words: four that start with a vowel, then four with a combined letter. Three letters to choose from, one right. */
export function rounds(n = 8): Round[] {
  const of = (g: Word["group"]) => shuffle(WORDS.filter((w) => w.group === g));
  // ஈ is a whole word: nothing would be left to read, so it stays on the words page
  const pick = [...of("uyir").filter((w) => w.word !== w.first).slice(0, n / 2), ...of("uyirmei").slice(0, n / 2)];
  return pick.map((word) => {
    const others = [...new Set(WORDS.filter((w) => w.group === word.group && w.first !== word.first).map((w) => w.first))];
    return { word, tiles: shuffle([word.first, ...shuffle(others).slice(0, 2)]) };
  });
}
