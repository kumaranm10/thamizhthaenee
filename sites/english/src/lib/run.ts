/** Starts the game named on the page. */
import { shuffle } from "@thaenee/play/stage.ts";
import { order } from "@thaenee/play/board/order.ts";
import { quiz } from "@thaenee/play/board/quiz.ts";
import SENTENCES from "../data/sentences.json";
import { CHALLENGE, MAKERS } from "./questions";
import { hasPic, pic, PICTURED, slug, type Word } from "./words";
const emo = (e: string) => `<span class="emo small" aria-hidden="true">${e}</span>`;
let deck: unknown[] = [];
/** new cards at the start of every game */
const deal = <T>(n: number, all: () => T[]): T => {
  if (n === 0) deck = all();
  return deck[n] as T;
};
const spellable = (w: Word) => hasPic(w) && /^[a-z]{3,8}$/.test(w[0]);
export function run(id: string): void {
  const m = MAKERS[id];
  if (m) return quiz(id, m.rounds, m.make);
  if (id === "challenge") return quiz(id, CHALLENGE.length, (n) => CHALLENGE[n]!(), true);
  if (id === "spell-it") {
    return order(id, 7, (n) => {
      const list = PICTURED.find((t) => `#${t.id}` === location.hash);
      // short words first
      const w = deal(n, () => shuffle((list ? [list] : PICTURED).flatMap((t) => t.words.filter(spellable))).slice(0, 7).sort((a, b) => a[0].length - b[0].length));
      return { kind: "letters", text: "Spell this word.", voice: ["say-spell", `word/${slug(w[0])}`], art: `<div class="q-art">${pic(w)}</div>`, parts: [...w[0]], doneVoice: [`word/${slug(w[0])}`] };
    });
  }
  if (id === "word-order") {
    return order(id, 6, (n) => {
      const [t, e, at] = deal(n, () => shuffle(SENTENCES.build.map(([t, e], at) => [t!, e!, at] as const)).slice(0, 6).sort((a, b) => a[0].length - b[0].length));
      return { kind: "words", text: "Put the words in order.", voice: ["say-order"], art: emo(e), parts: t.split(" "), doneVoice: [`build/${at}`] };
    });
  }
  if (id === "story-order") {
    return order(id, 4, (n) => {
      const [e, lines] = deal(n, () => shuffle(SENTENCES.stories as unknown as Array<[string, string[]]>).slice(0, 4));
      return { kind: "lines", text: "What happened first?", voice: ["say-storyorder"], art: emo(e), parts: lines };
    });
  }
  throw new Error(`No game called ${id}`);
}
