/**
 * The questions of every tap-the-answer game. A maker gets the round number and returns one question; round 0 deals new cards.
 * What the questions are about is in src/data/*.json, so new sentences and words need no code.
 */
import { calm, pick, shuffle, wait } from "@thaenee/play/stage.ts";
import type { Q } from "@thaenee/play/board/quiz.ts";
import GRAMMAR from "../data/grammar.json";
import SENTENCES from "../data/sentences.json";
import READING from "../data/reading.json";
import LISTENING from "../data/listening.json";
import WRITING from "../data/writing.json";
import { hasPic, others, pic, PICTURED, slug, theme, THEMES, type Theme, type Word } from "./words";
import { place } from "./place";

type Item = [sentence: string, answer: string, wrong: string[], tip: string];
const art = (...h: string[]) => `<div class="q-art">${h.join("")}</div>`;
const emo = (e: string, cls = "") => `<span class="emo ${cls}" aria-hidden="true">${e}</span>`;
/** the right answer among wrong ones */
function opts(right: string, wrong: string[]): { options: string[]; right: number } {
  const options = shuffle([right, ...wrong]);
  return { options, right: options.indexOf(right) };
}
/** deals `n` different cards at the start of every game */
function dealer<T>(all: () => readonly T[], n: number): (i: number) => { card: T; at: number } {
  let hand: Array<{ card: T; at: number }> = [];
  return (i) => {
    if (i === 0 || !hand.length) hand = shuffle(all().map((card, at) => ({ card, at }))).slice(0, n);
    return hand[i % hand.length]!;
  };
}
const any = <T>(a: readonly T[]) => { const at = Math.floor(Math.random() * a.length); return { card: a[at]!, at }; };

// ------------------------------------------------------------------ words
/** "/games/picture-words/#animals" plays only that topic */
const chosen = (list: Theme[]): Theme[] => {
  const t = typeof location === "undefined" ? undefined : list.find((x) => `#${x.id}` === location.hash);
  return t ? [t] : list;
};
const cards = (list: Theme[], ok: (w: Word) => boolean) => () => chosen(list).flatMap((t) => shuffle(t.words.filter(ok)).slice(0, chosen(list).length > 1 ? 3 : 99).map((w) => ({ t, w })));
type Card = { t: Theme; w: Word };
const pictured = ({ t, w }: Card): Q => ({ from: "picture-words", text: "What is this?", voice: ["say-whatis"], words: true, art: art(pic(w)), ...opts(w[0], shuffle(others(t, w, true)).slice(0, 2).map((x) => x[0])), tip: w[2], done: `${w[0]}: ${w[2]}`, doneVoice: [`word/${slug(w[0])}`] });
const riddle = ({ t, w }: Card): Q => ({ from: "riddles", text: "Which word is it?", voice: [`mean/${slug(w[0])}`], words: true, art: art(`<p class="sentence">${w[2]}</p>`), ...opts(w[0], shuffle(others(t, w)).slice(0, 2).map((x) => x[0])), tip: `It has ${w[0].replace(" ", "").length} letters and starts with ${w[0][0]}`, done: w[0], doneVoice: [`word/${slug(w[0])}`], show: (b) => { if (hasPic(w)) b.querySelector(".q-art")!.insertAdjacentHTML("beforeend", pic(w, true)); } });
const PAIRS = WRITING.opposites as Array<[string, string]>;
/** a word that could be the opposite of both */
const MUDDLE: Record<string, string> = { hard: "easy", easy: "hard", loud: "soft", soft: "loud", difficult: "soft", strong: "light", heavy: "weak", weak: "heavy", light: "strong", big: "short", short: "big", small: "long", long: "small", sad: "laugh", laugh: "sad", happy: "cry", cry: "happy", old: "", first: "late", early: "last", last: "early", late: "first" };
function opposite({ card, at }: { card: [string, string]; at: number }): Q {
  const [a, b] = Math.random() < 0.5 ? card : [card[1], card[0]];
  const wrong = shuffle(PAIRS.filter((_, i) => i !== at).map((p) => pick(p))).filter((x) => x !== MUDDLE[a]).slice(0, 2);
  return { from: "opposites", text: "Which word means the opposite?", voice: ["say-opposite", `word/${a}`], words: true, art: art(`<span class="big">${a}</span>`), ...opts(b, wrong), tip: `It is not ${a}. It is …`, done: `${a} ↔ ${b}`, doneVoice: [`word/${a}`, `word/${b}`] };
}
const GROUPS: Record<string, [name: string, theme: string, words: string]> = {
  animals: ["animals", "animals", "cat dog rabbit cow horse sheep lion tiger elephant giraffe monkey zebra penguin"],
  fruit: ["fruit", "food", "apple banana orange grapes watermelon pineapple mango"],
  clothes: ["clothes", "clothes", "T-shirt trousers dress socks coat scarf gloves shorts"],
  ride: ["things we ride in", "transport", "car bus taxi train plane helicopter ship boat"],
  body: ["parts of the body", "body", "eye ear nose hand foot leg tooth"],
  music: ["things that make music", "fun", "guitar piano drum"],
  home: ["things in a house", "home", "bed chair sofa lamp door toilet"],
  school: ["things for school", "school", "book pencil ruler scissors pen crayon"],
};
function odd(): Q {
  const [a, b] = shuffle(Object.values(GROUPS));
  const get = (g: [string, string, string], n: number) => shuffle(theme(g[1]).words.filter((w) => g[2].split(" ").includes(w[0]))).slice(0, n);
  const right = get(b!, 1)[0]!;
  const show = (w: Word) => `${pic(w)}<small>${w[0]}</small>`;
  return { from: "odd-one-out", text: "Which one does not belong?", voice: ["say-odd"], words: true, art: art(emo("🤔"), `<p class="sentence">Three belong together.</p>`), ...opts(show(right), get(a!, 3).map(show)), tip: `Three of them are ${a![0]}`, done: `The other three are ${a![0]}`, doneVoice: [`word/${slug(right[0])}`] };
}

// ------------------------------------------------------------------ grammar
const G = GRAMMAR as unknown as Record<string, Item[]>;
const fill = (s: string, a?: string) => s.replace("___", `<span class="gap${a ? " in" : ""}">${a ?? "?"}</span>`);
function gap(id: string, { card: [s, a, w, tip], at }: { card: Item; at: number }): Q {
  const drawn = id === "where-is-it" && at < 7;
  return { from: id, text: drawn ? "Where is the cat?" : "Which word is missing?", voice: ["say-gap"], words: true, art: art(drawn ? place(a) : "", `<p class="sentence">${fill(s)}</p>`), ...opts(a, w), tip, done: tip, doneVoice: [`g/${id}-${at}`], show: (b) => { b.querySelector(".sentence")!.innerHTML = fill(s, a); } };
}
const grammar = (id: string) => {
  const deal = dealer(() => G[id]!, 8);
  return { rounds: 8, make: (n: number) => gap(id, deal(n)) };
};
/** where-is-it: four pictures first, then sentences */
const where = () => {
  const a = dealer(() => G["where-is-it"]!.slice(0, 7), 4);
  const b = dealer(() => G["where-is-it"]!.slice(7), 4);
  return { rounds: 8, make: (n: number) => { if (n < 4) return gap("where-is-it", a(n)); const { card, at } = b(n - 4); return gap("where-is-it", { card, at: at + 7 }); } };
};

// ------------------------------------------------------------------ sentences and reading
type Fix = [right: string, wrong1: string, wrong2: string, tip: string];
/** what each sentence is about */
const ABOUT: Record<string, string> = {"My name is Priya.": "👧👋", "Where is my hat?": "🧒🎩", "I live in Singapore.": "🏙️🇸🇬", "We bought eggs, milk and bread.": "🥚🥛🍞", "What a big fish!": "🐟😮", "It is Monday today.": "🎒🏫", "This is Tom's bag.": "👦🎒", "I don't like onions.": "🧅🙅", "Can you swim, Ali?": "🏊", "It's raining.": "🌧️☔", "My birthday is in June.": "🎂🎈", "Mum and I went home.": "👩🧒🏠"};
const fix = ({ card: [a, b, c, tip] }: { card: Fix }): Q => ({ from: "fix-it", text: "Which one is written correctly?", voice: ["say-right"], rows: true, art: art(emo(ABOUT[a] ?? "🔎")), ...opts(a, [b, c]), tip, done: tip });
type Ask = [question: string, answer: string, wrong: string[], tip: string];
type Sign = [emoji: string, text: string, ...ask: Ask];
const sign = ({ card: [e, t, q, a, w, tip] }: { card: Sign }): Q => ({ from: "signs", text: q, voice: ["say-readit"], rows: true, art: art(emo(e, "small"), `<p class="notice">${t}</p>`), ...opts(a, w), tip, done: `Yes: ${a.toLowerCase()}` });
type Tale = [emoji: string, text: string, asks: Ask[]];
const TALES = READING.stories as unknown as Tale[];
const tale = ([e, t]: Tale, [q, a, w, tip]: Ask): Q => ({ from: "short-stories", text: q, voice: ["say-readit"], rows: true, art: art(`<p class="passage" tabindex="0">${e} ${t}</p>`), ...opts(a, w), tip, done: "Well read!" });
type Cloze = [emoji: string, text: string, gaps: string[][]];
const CLOZE = READING.cloze as unknown as Cloze[];
function cloze([e, t, gaps]: Cloze, at: number): Q {
  const text = (upto: number) => t.replace(/\((\d)\)/g, (_, d: string) => (Number(d) < upto ? `<span class="gap in">${gaps[Number(d)]![0]}</span>` : `<span class="gap${Number(d) > at ? " later" : ""}">${Number(d) === at ? "?" : "…"}</span>`));
  const [a, ...w] = gaps[at]!;
  return { from: "missing-words", text: "Which word is missing?", voice: ["say-gap"], words: true, art: art(`<p class="passage" tabindex="0">${e} ${text(at)}</p>`), ...opts(a!, w), tip: "Read the words before and after the gap", done: a!, show: (b) => { b.querySelector(".passage")!.innerHTML = `${e} ${text(at + 1)}`; } };
}

// ------------------------------------------------------------------ listening
const SPEAKER = `<button class="hear-big" type="button" aria-label="Hear it again" onclick="document.getElementById('listen').click()"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M4 11h6l8-7v22l-8-7H4z" fill="#5b3416"/><path d="M22 10q4 5 0 10M25 6q8 9 0 18" stroke="#5b3416" stroke-width="2.600" fill="none" stroke-linecap="round"/></svg></button>`;
type Heard = [text: string, right: string, wrong1: string, wrong2: string];
const icon = (e: string) => emo(e, [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(e)].length > 1 ? "many" : "");
const listen = ({ card: [t, a, b, c], at }: { card: Heard; at: number }): Q => ({ from: "listen-pick", text: "Listen, then tap the picture.", voice: [`pick/${at}`], art: art(SPEAKER), ...opts(icon(a), [icon(b), icon(c)]), tip: `“${t}”`, done: `“${t}”`, show: () => wait(calm ? 50 : 900) });
type Note = [text: string, ...ask: Ask];
const note = ({ card: [t, q, a, w, tip], at }: { card: Note; at: number }): Q => ({ from: "listen-note", text: q, voice: [`note/${at}`], rows: true, art: art(SPEAKER, `<p class="asks">${q}</p>`), ...opts(a, w), tip, done: `<span class="heard">“${t}”</span>` });

const words = dealer(cards(PICTURED, hasPic), 8);
const clues = dealer(cards(THEMES, () => true), 8);
const pairs = dealer(() => PAIRS, 8);
const fixes = dealer(() => SENTENCES.fix as unknown as Fix[], 7);
const signs = dealer(() => READING.signs as unknown as Sign[], 7);
// two stories with three questions each, two texts with four gaps each
let two: Tale[] = [];
function story(n: number): Q {
  if (n === 0) two = shuffle(TALES).slice(0, 2);
  const t = two[Math.floor(n / 3)]!;
  return tale(t, t[2][n % 3]!);
}
let texts: Cloze[] = [];
function passage(n: number): Q {
  if (n === 0) texts = shuffle(CLOZE).slice(0, 2);
  return cloze(texts[Math.floor(n / 4)]!, n % 4);
}
const heard = dealer(() => LISTENING.pick as unknown as Heard[], 8);
const notes = dealer(() => LISTENING.notes as unknown as Note[], 6);
export const MAKERS: Record<string, { rounds: number; make: (n: number) => Q }> = {
  "picture-words": { rounds: 8, make: (n) => pictured(words(n).card) },
  riddles: { rounds: 8, make: (n) => riddle(clues(n).card) },
  opposites: { rounds: 8, make: (n) => opposite(pairs(n)) },
  "odd-one-out": { rounds: 7, make: odd },
  ...Object.fromEntries(Object.keys(G).map((id) => [id, id === "where-is-it" ? where() : grammar(id)])),
  "fix-it": { rounds: 7, make: (n) => fix(fixes(n)) },
  signs: { rounds: 7, make: (n) => sign(signs(n)) },
  "short-stories": { rounds: 6, make: story },
  "missing-words": { rounds: 8, make: passage },
  "listen-pick": { rounds: 8, make: (n) => listen(heard(n)) },
  "listen-note": { rounds: 6, make: (n) => note(notes(n)) },
};
/** the mixed test: words, grammar, reading and listening, like the real thing in small */
export const CHALLENGE: Array<() => Q> = [
  () => pictured(any(cards(PICTURED, hasPic)()).card), () => riddle(any(cards(THEMES, () => true)()).card), () => opposite(any(PAIRS)), odd,
  ...["is-are", "doing-now", "yesterday", "he-she", "bigger", "some-many", "can-must", "joining"].map((id) => () => gap(id, any(G[id]!))),
  () => fix(any(SENTENCES.fix as unknown as Fix[])),
  () => sign(any(READING.signs as unknown as Sign[])),
  () => { const t = any(TALES).card; return tale(t, pick(t[2])); },
  () => cloze(any(CLOZE).card, 0), () => cloze(any(CLOZE).card, 3),
  () => listen(any(LISTENING.pick as unknown as Heard[])), () => listen(any(LISTENING.pick as unknown as Heard[])),
  () => note(any(LISTENING.notes as unknown as Note[])),
];
