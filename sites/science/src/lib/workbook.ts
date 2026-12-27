/** The science workbooks: tick, put in order, draw and label. */
import { type Book, EDGE, FOOT, GREY, INK, type Kind, TOP } from "@thaenee/sheets/book.ts";
import { W } from "@thaenee/sheets/paper.ts";
import { wordPages } from "@thaenee/sheets/trace.ts";
import DATA from "../data/quiz.json";

const tick = (b: Book, x: number, y: number, s: string) => { b.box(x, y - 12, 15, 15, { line: INK, width: 1.3 }, 3); return b.text(s, x + 22, y, 13) + 46; };
interface T { q: string; o: string[]; a: string }
const quiz = (list: unknown): T[] => (list as Array<[string, string, string, string[], string]>).map((x) => ({ q: x[2], o: x[3], a: x[3][0]! }));
const ORGAN = ["eyes", "ears", "nose", "tongue", "skin"];
const POOL: T[] = [
  ...quiz(DATA.sky), ...quiz(DATA.water),
  ...(DATA.senses as unknown as string[][]).map((x) => ({ q: x[2]!, o: ORGAN, a: x[3]! })),
  ...(DATA.plant as unknown as string[][]).map((x) => ({ q: x[2]!, o: ["Roots", "Stem", "Leaves", "Flower"], a: x[1]! })),
  ...(DATA.magnet as unknown as Array<[string, string, string, number, string]>).map((x) => ({ q: `Will it stick to a magnet: ${x[2]}?`, o: ["Yes", "No"], a: x[3] ? "Yes" : "No" })),
  ...["cat", "car", "tree", "ball", "sunflower", "cloud", "snail", "clock"].map((k) => { const x = (DATA.alive as unknown as Array<[string, string, number, string]>).find((y) => y[0] === k)!; return { q: `Is it alive: a ${k}?`, o: ["Yes", "No"], a: x[2] ? "Yes" : "No" }; }),
];
const LIVES = DATA.cycles as unknown as Array<[string, string[]]>;
const TITLE: Record<string, string> = { butterfly: "The butterfly", frog: "The frog", hen: "The hen", bean: "The bean" };
export const KINDS: Kind[] = [
  { id: "quiz", name: "Science quiz", how: "Tick the right answer.", make(b, c, r) {
    const all = r.mix(POOL);
    for (let p = 0; p < c.pages; p++) {
      const part = all.slice(p * 9, p * 9 + 9);
      if (!part.length) return;
      b.sheet(part.length);
      part.forEach((t, i) => {
        const y = TOP + 22 + (i * (FOOT - TOP)) / 9;
        b.text(`${i + 1}`, EDGE + 12, y, 12, { at: "right", fill: "#5b6270" });
        b.text(t.q, EDGE + 22, y, 14, { face: "b" });
        let x = EDGE + 22;
        for (const o of t.o[0] === "Yes" ? t.o : r.mix(t.o)) x += tick(b, x, y + 27, o);
      });
      b.answers.push(part.map((t) => t.a));
    }
  } },
  { id: "order", name: "Life in order", fixed: true, how: "Write 1, 2, 3 in the boxes to show what comes first. Then draw each picture.", make(b, _c, r) {
    LIVES.forEach(([id, stages], i) => {
      if (i % 2 === 0) b.sheet();
      const y = TOP + 26 + (i % 2) * 320;
      b.text(TITLE[id] ?? id, EDGE, y, 16, { face: "b" });
      const w = (W - 2 * EDGE - (stages.length - 1) * 12) / stages.length;
      const shown = r.mix(stages);
      shown.forEach((s, k) => {
        const x = EDGE + k * (w + 12);
        b.box(x, y + 16, w, 220, { line: INK, width: 1.4 }, 14);
        b.box(x + 8, y + 24, 32, 32, { line: GREY, width: 1.4 }, 7);
        b.text(s, x + w / 2, y + 256, 13, { at: "mid", face: "b" });
      });
      b.answers.push([`${TITLE[id]}: ${stages.join(", then ")}`]);
    });
  } },
  { id: "diary", name: "Bean diary", fixed: true, how: "Put a dry bean on wet cotton in a clear cup. Draw what you see.", make(b) {
    b.sheet();
    ["Day 1", "Day 3", "Day 5", "Day 7", "Day 10", "Day 14"].forEach((d, i) => {
      const [x, y] = [EDGE + (i % 2) * 262, TOP + 8 + Math.floor(i / 2) * 218];
      b.box(x, y, 249, 150, { line: INK, width: 1.4 }, 14);
      b.text(d, x + 12, y + 22, 13, { face: "b" });
      b.text("I see", x, y + 174, 12);
      b.line(x + 34, y + 175, x + 249, y + 175, GREY, 1);
      b.line(x, y + 199, x + 249, y + 199, GREY, 1);
    });
  } },
  { id: "draw", name: "Draw and tell", how: "Draw a picture and finish the sentence.", make(b, c, r) {
    const all = r.mix(["something that is alive|It is alive because", "something that is not alive|It is not alive because", "a plant with roots, a stem, leaves and a flower|The roots", "the sky by day and by night|At night I can see", "a rainy day|Rain comes from", "something that floats|It floats because", "something that sinks|It sinks because", "ice, and what happens when it gets warm|The ice", "an animal with feathers|Feathers help it to", "an animal with fur|Fur helps it to", "your lunch|After I swallow, my food goes to", "something a magnet pulls|A magnet pulls it because"]);
    for (let p = 0; p < Math.min(c.pages, 6); p++) {
      b.sheet();
      all.slice(p * 2, p * 2 + 2).forEach((s, i) => {
        const [what, end] = s.split("|") as [string, string];
        const y = TOP + 20 + i * 325;
        b.text(`Draw ${what}.`, EDGE, y, 14, { face: "b" });
        b.box(EDGE, y + 12, W - 2 * EDGE, 220, { line: INK, width: 1.4 }, 16);
        const w = b.text(end, EDGE, y + 262, 14);
        b.line(EDGE + w + 8, y + 263, W - EDGE, y + 263, GREY, 1);
        b.line(EDGE, y + 293, W - EDGE, y + 293, GREY, 1);
      });
    }
  } },
  { id: "words", name: "Science words", how: "Say the word. Trace it, then write it alone.", make: (b, c, r) => wordPages(b, r.mix(["root", "stem", "leaf", "flower", "seed", "soil", "egg", "frog", "tadpole", "wing", "rain", "cloud", "river", "sun", "earth", "night", "ice", "water", "solid", "liquid", "gas", "magnet", "iron", "float", "sink", "eyes", "ears", "nose", "tongue", "skin"]).slice(0, c.pages * 6)) },
];
export const WITH_ANSWERS = ["quiz", "order"];
export const FILES: Record<string, { kind: string; pages: number; name: string }> = {
  "bean-diary": { kind: "diary", pages: 1, name: "Bean diary" },
  "life-in-order": { kind: "order", pages: 1, name: "Life in order" },
  "science-quiz": { kind: "quiz", pages: 4, name: "Science quiz" },
  "draw-and-tell": { kind: "draw", pages: 6, name: "Draw and tell" },
};
