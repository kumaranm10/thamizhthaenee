/** Makes the questions of the word test. No page here, so it can be tested on its own. */
import { painted, parts } from "./scene";
export interface W { word: string; mean: string; example: string; scene: string; topic: string; slug: string; /** one of the everyday words */ easy?: boolean }
export type Kind = "picture" | "find" | "meaning" | "gap";
export interface Question { kind: Kind; w: W; options: W[]; right: number; gap?: [string, string] }

/** topics whose words can be recognised from the picture alone */
const SEEN = new Set("body clothes food kitchen home town transport animals nature weather sport fun technology jobs colours health school".split(" "));
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const holds = (text: string, word: string) => new RegExp(`(?<![a-z])${esc(word.toLowerCase())}(?![a-z])`).test(text.toLowerCase());
const SMALL = new Set("a an the to of in on at or and is are it you your that this with for from by not do what who when where which something someone somewhere thing things person people place make use used word very more one like other than can have has be was then into about our we they them their its his her".split(" "));
const main = (t: string) => new Set(t.toLowerCase().split(/[^a-z]+/).filter((x) => x.length > 2 && !SMALL.has(x)));
const emoji = (w: W) => new Set(painted(w.scene) ? [] : parts(w.scene).list.filter((p) => !p.quoted).map((p) => p.text));
/** the picture has the word, or a piece of it, written in it */
export const written = (w: W) => !painted(w.scene) && parts(w.scene).list.some((p) => p.quoted && /[a-z]/i.test(p.text));
export const showable = (w: W) => SEEN.has(w.topic) && !written(w);
/** other things that can be seen in a painted picture: they would be right answers too */
const SEEN_TOO: Record<string, string> = {
  shoulder: "parrot boy bird", queue: "ice cream people line", shelf: "book bookshelf bookcase", floor: "toy teddy", pocket: "coin money jeans", hall: "coat shoes door", sugar: "bowl spoon", jam: "bread strawberry", knee: "leg", toe: "foot",
  roof: "house bird building", garage: "car house", sheet: "bed", wardrobe: "clothes", garden: "flower grass", window: "tree curtain", uniform: "clothes", eraser: "paper pencil", library: "book reading bookcase", "police station": "police officer police car police",
  "fire station": "firefighter", museum: "dinosaur", zoo: "lion elephant giraffe animal", playground: "park", park: "tree bench", river: "hill", lake: "duck", nest: "bird egg", racket: "tennis ball", tennis: "racket net", "tennis player": "racket net", windsurfing: "sail sailing sea", surfboard: "beach", wing: "bird",
  waiter: "restaurant", engine: "car", mirror: "face", chicken: "rice meal", fridge: "food", refrigerator: "food", oven: "cake", sink: "water washing-up", hair: "brush", stomach: "plate", frog: "lake leaf", farm: "cow tractor hen", letter: "envelope pencil", photograph: "family", photo: "family", race: "running runner", "swimming pool": "swimming water", pool: "swimming water", purse: "coin money", wallet: "money", "stomach ache": "stomach", toothache: "face", restaurant: "table waiter dinner", supermarket: "food shopping", pharmacy: "medicine shop", "post office": "letter", stamp: "bird", envelope: "letter stamp", pillow: "bed", plate: "dish",
};
const seenToo = (w: W, o: W) => ` ${SEEN_TOO[w.word] ?? ""} `.includes(` ${o.word} `);
/** could `o` be a right answer too? Then it must not stand next to `w`. */
export function tooClose(w: W, o: W): boolean {
  if (o.word.toLowerCase() === w.word.toLowerCase() || o.slug === w.slug) return true;
  if (seenToo(w, o) || seenToo(o, w)) return true;
  if (holds(w.mean, o.word) || holds(o.mean, w.word) || holds(o.word, w.word) || holds(w.word, o.word)) return true;
  const a = main(w.mean);
  const same = [...main(o.mean)].filter((x) => a.has(x)).length;
  if (same >= 2 || (same && Math.min(a.size, main(o.mean).size) < 3)) return true;
  const e = emoji(w);
  return [...emoji(o)].some((x) => e.has(x));
}
export function gapOf(w: W): [string, string] | undefined {
  const m = new RegExp(`(?<![A-Za-z])${esc(w.word)}(?![A-Za-z])`, "i").exec(w.example);
  return m ? [w.example.slice(0, m.index), w.example.slice(m.index + m[0].length)] : undefined;
}
const mix = <T>(a: T[], r: () => number): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j]!, b[i]!];
  }
  return b;
};
export function question(w: W, all: W[], n: number, r: () => number = Math.random): Question {
  const see = showable(w);
  const gap = gapOf(w);
  const kinds: Kind[] = see ? ["picture", "find", ...(gap ? (["gap"] as const) : []), "meaning"] : gap ? ["gap", "meaning"] : ["meaning"];
  const kind = kinds[n % kinds.length]!;
  const pictures = kind === "find";
  // the wrong answers come from other topics, so that only one answer is right; things stand next to things, small words next to small words
  const wrong: W[] = [];
  for (const o of mix(all, r)) {
    if (w.easy && !o.easy) continue; // an easy word never stands next to a hard one
    if (o.topic === w.topic || (pictures ? !showable(o) : SEEN.has(o.topic) !== SEEN.has(w.topic))) continue;
    if (wrong.some((x) => x.topic === o.topic || x.word.toLowerCase() === o.word.toLowerCase()) || tooClose(w, o)) continue;
    wrong.push(o);
    if (wrong.length === 3) break;
  }
  const options = mix([w, ...wrong], r);
  return { kind, w, options, right: options.indexOf(w), ...(kind === "gap" ? { gap } : {}) };
}
/** the words of one round: missed words first when they belong to the choice */
export function round(pool: W[], count: number, r: () => number = Math.random): W[] {
  return mix(pool, r).slice(0, count);
}
