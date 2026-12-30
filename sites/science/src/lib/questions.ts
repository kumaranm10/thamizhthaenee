/** Every question of the science games. The facts are in data/quiz.json, the voices have the same names. */
import { calm, move, pick, shuffle, wait } from "@thaenee/play/stage.ts";
import type { Q } from "@thaenee/play/board/quiz.ts";
import { picture } from "@thaenee/ui/pictures.ts";
import DATA from "../data/quiz.json";
import { plant, STAGES } from "../data/pieces";

const emoji = (e: string, cls = "thing") => `<div class="q-art"><span class="${cls}">${e}</span></div>`;
/** goes through a shuffled list, so nothing comes twice in one game */
function deck<T>(all: readonly T[]): (n: number) => T {
  let order = shuffle(all);
  let from = 0;
  return (n) => {
    if (n === 0) { order = shuffle(all); from = 0; }
    return order[(n + from) % order.length]!;
  };
}
const ask = (options: readonly string[], right: string) => { const o = shuffle(options); return { options: o, right: o.indexOf(right) }; };
/** a picture shows what it is by one small movement */
const act = (frames: Keyframe[], ms: number) => async (b: HTMLElement) => { const t = b.querySelector(".thing"); if (t) await move(t, frames, ms); };
const grow = act([{ transform: "scale(1)" }, { transform: "scale(1.12, .9)" }, { transform: "scale(.95, 1.18) translateY(-12%)" }, { transform: "scale(1.1)" }], 900);
const thud = act([{ transform: "none" }, { transform: "rotate(-7deg)" }, { transform: "rotate(5deg)" }, { transform: "none" }], 600);

type Yes = [string, string, number, string];
const life = DATA.alive as unknown as Yes[];
const lifeDeck = deck(life);
export const alive = (n: number): Q => {
  const [id, e, yes, why] = lifeDeck(n);
  return { from: "alive", text: "Is it alive?", voice: ["say-alive"], art: emoji(e), words: true, options: ["Alive", "Not alive"], right: yes ? 0 : 1, tip: "Does it eat? Does it grow?", done: why, doneVoice: [`alive/${id}`], show: yes ? grow : thud };
};

const COVERS = ["Fur", "Feathers", "Scales", "A shell"];
/** also true, so never offered as a wrong answer: a turtle has scales too, popcorn can be heard, ice is cold on the tongue */
export const ALSO: Record<string, string[]> = { turtle: ["Scales"], popcorn: ["ears"], ice: ["tongue"], teddy: ["eyes"], "ice-cream": ["skin"] };
const unfair = (id: string, x: string) => ALSO[id]?.includes(x) ?? false;
const coverDeck = deck(DATA.cover as unknown as Array<[string, string, string, string]>);
export const cover = (n: number): Q => {
  const [id, e, c, why] = coverDeck(n);
  return { from: "animal-cover", text: "What covers its body?", voice: ["say-cover"], art: emoji(e), words: true, ...ask([c, ...shuffle(COVERS.filter((x) => x !== c && !unfair(id, x))).slice(0, 2)], c), tip: "Think of touching it. Is it soft, or hard?", done: why, doneVoice: [`cover/${id}`], show: grow };
};

const ORGANS: Record<string, string> = { eyes: "👀", ears: "👂", nose: "👃", tongue: "👅", skin: "✋" };
const organ = (k: string) => `<span class="organ">${ORGANS[k]}<small>${k}</small></span>`;
const senseDeck = deck(DATA.senses as unknown as string[][]);
export const senses = (n: number): Q => {
  const [id, e, q, o, why] = senseDeck(n) as [string, string, string, string, string];
  return { from: "senses", text: q, voice: [`senses/${id}-q`], art: emoji(e), ...ask([o, ...shuffle(Object.keys(ORGANS).filter((x) => x !== o && !unfair(id, x))).slice(0, 2)].map(organ), organ(o)), tip: "Which part of your body do you use?", done: why, doneVoice: [`senses/${id}`], show: grow };
};

type Quiz = [string, string, string, string[], string];
const plain = (from: string, folder: string, list: Quiz[]) => {
  const d = deck(list);
  return (n: number): Q => {
    const [id, e, q, o, why] = d(n);
    return { from, text: q, voice: [`${folder}/${id}-q`], art: emoji(e), words: true, rows: o.some((x) => x.length > 10), ...ask(o, o[0]!), tip: "Think again. You can find it out!", done: why, doneVoice: [`${folder}/${id}`], show: grow };
  };
};
export const sky = plain("sky", "sky", DATA.sky as unknown as Quiz[]);
export const water = plain("water", "water", DATA.water as unknown as Quiz[]);

const PARTS = DATA.plant as unknown as Array<[string, string, string, string]>;
const partDeck = deck(PARTS);
/** first its name, then its job */
export const part = (n: number): Q => {
  const [id, name, job, why] = partDeck(n % 4);
  const named = n < 4;
  return { from: "plant-parts", text: named ? "What is this part called?" : job, voice: [named ? "say-part" : `plant/${id}-q`], art: `<div class="q-art">${plant(named ? id : "")}</div>`, words: true, ...ask(PARTS.map((p) => p[1]), name), tip: named ? "Look at the part that moves." : "What does each part of the plant do?", done: why, doneVoice: [`plant/${id}`],
    show: async (b) => { b.querySelectorAll(".part").forEach((p, i) => p.classList.toggle("ask", ["root", "stem", "leaf", "flower"][i] === id)); await wait(calm ? 0 : 700); } };
};

const LIVES = DATA.cycles as unknown as Array<[string, string[], string[]]>;
const STEPS = LIVES.flatMap(([id, st, lines]) => lines.map((why, i) => ({ id, st, i, why })));
const lifeStep = deck(STEPS);
const stage = (k: string) => `<span class="stage">${STAGES[k]}<small>${k}</small></span>`;
export const next = (n: number): Q => {
  const { id, st, i, why } = lifeStep(n);
  const good = st[i + 1]!;
  const others = shuffle(Object.keys(STAGES).filter((k) => !st.includes(k)));
  const near = st.filter((k, x) => x !== i + 1 && x !== i);
  return { from: "grow-up", text: "What comes next?", voice: ["say-next"], art: `<div class="q-art two life">${stage(st[i]!)}<svg class="arrow" viewBox="0 0 60 40" aria-hidden="true"><path d="M6 20H50M34 6L50 20L34 34" stroke="#c2410c" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="stage ask-next"><b>?</b></span></div>`, ...ask([good, ...[...shuffle(near), ...others].slice(0, 2)].map(stage), stage(good)), tip: `First it is ${/s$/.test(st[i]!) && st[i] !== "chrysalis" ? "" : /^[aeiou]/.test(st[i]!) ? "an " : "a "}${st[i]}. And then?`, done: why, doneVoice: [`cycle/${id}-${i}`],
    show: async (b) => { const q = b.querySelector(".ask-next"); if (!q) return; q.outerHTML = stage(good); const s = b.querySelector(".life")!.lastElementChild!; await move(s, [{ scale: "0" }, { scale: "1.2" }, { scale: "1" }], 700); } };
};

/** the answer as a picture too, for children who cannot read yet */
const answerPic = (t: string, up: boolean) => `<span class="fs"><svg viewBox="0 0 60 44" aria-hidden="true"><path d="M3 ${up ? 22 : 12}H57V36q0 6-6 6H9q-6 0-6-6z" fill="#7cc6f5"/><path d="M3 2V36q0 6 6 6H51q6 0 6-6V2" fill="none" stroke="#5b7a8c" stroke-width="3.500" stroke-linecap="round"/><circle cx="30" cy="${up ? 18 : 32}" r="8.500" fill="#e2574c" stroke="#a83226" stroke-width="2"/></svg>${t}</span>`;
/** guess first, then see it happen */
const floatDeck = deck(DATA.float as unknown as Yes[]);
export const float = (n: number): Q => {
  const [id, e, yes, why] = floatDeck(n);
  return { from: "float-sink", text: "Will it float, or will it sink?", voice: ["say-float"], words: true, options: [answerPic("It floats", true), answerPic("It sinks", false)], right: yes ? 0 : 1, tip: "Is it light, or heavy for its size?", done: why, doneVoice: [`float/${id}`],
    art: `<div class="q-art tank"><div class="glass"><i class="wet"></i><i class="wet front"></i><span class="thing">${id === "rubber-duck" ? picture("duck") : e}</span></div></div>`,
    show: async (b) => {
      const t = b.querySelector<HTMLElement>(".thing");
      const g = b.querySelector<HTMLElement>(".glass");
      if (!t || !g) return;
      const h = g.clientHeight;
      const top = h * 0.4 - t.offsetTop - t.offsetHeight * 0.62;
      const floor = h - t.offsetTop - t.offsetHeight * 0.98;
      // afterwards CSS holds it, because the glass gets shorter when the sentence appears
      const rest = () => { t.classList.add(yes ? "floats" : "sunk"); t.getAnimations().forEach((a) => a.cancel()); };
      if (yes) await move(t, [{ transform: "none" }, { transform: `translateY(${top + h * 0.24}px)`, offset: 0.35 }, { transform: `translateY(${top - h * 0.05}px)`, offset: 0.55 }, { transform: `translateY(${top + h * 0.04}px) rotate(6deg)`, offset: 0.75 }, { transform: `translateY(${top}px)` }], 1900);
      else await move(t, [{ transform: "none" }, { transform: `translateY(${top}px)`, offset: 0.2 }, { transform: `translateY(${floor * 0.6}px) rotate(-14deg)`, offset: 0.6 }, { transform: `translateY(${floor}px) rotate(8deg)` }], 1900);
      rest();
    } };
};
const magnetDeck = deck(DATA.magnet as unknown as Array<[string, string, string, number, string]>);
export const magnet = (n: number): Q => {
  const [id, e, name, yes, why] = magnetDeck(n);
  return { from: "magnet", text: "Will it stick to the magnet?", voice: ["say-magnet"], words: true, options: ["It sticks", "It does not"], right: yes ? 0 : 1, tip: "Is there iron or steel in it?", done: why, doneVoice: [`magnet/${id}`],
    art: `<div class="q-art two pull"><svg class="mag" viewBox="0 0 130 130" aria-hidden="true"><path d="M6 8H70a57 57 0 0 1 0 114H6V86H70a21 21 0 0 0 0 -42H6z" fill="#e2392d"/><path d="M6 8H34V44H6zM6 86H34V122H6z" fill="#e8eef2" stroke="#9fb0bb" stroke-width="3"/></svg><span class="stage"><span class="thing">${id === "duck" ? picture("duck") : e}</span><small>${name}</small></span></div>`,
    show: async (b) => {
      const m = b.querySelector(".mag");
      const t = b.querySelector(".thing");
      if (!m || !t) return;
      const gap = t.getBoundingClientRect().left - m.getBoundingClientRect().right;
      if (yes) {
        await move(t, [{ transform: "none" }, { transform: "translateX(-4px) rotate(-5deg)", offset: 0.2 }, { transform: "translateX(5px) rotate(5deg)", offset: 0.4 }, { transform: `translateX(${-gap - 10}px)`, offset: 0.7 }, { transform: `translateX(${-gap + 2}px)`, offset: 0.85 }, { transform: `translateX(${-gap - 6}px)` }], 1200);
      } else {
        await move(m, [{ translate: "0" }, { translate: `${gap * 0.8}px` }, { translate: `${gap * 0.8}px` }, { translate: "0" }], 1500);
        await thud(b);
      }
    } };
};

export const MAKERS: Record<string, { rounds: number; make: (n: number) => Q }> = {
  alive: { rounds: 8, make: alive }, "plant-parts": { rounds: 8, make: part }, "grow-up": { rounds: 8, make: next }, "animal-cover": { rounds: 8, make: cover }, senses: { rounds: 8, make: senses },
  sky: { rounds: 8, make: sky }, "float-sink": { rounds: 8, make: float }, water: { rounds: 8, make: water }, magnet: { rounds: 8, make: magnet },
};
/** one of each, then some more; a deck is asked with 0 first and 1 next, so nothing comes twice */
export const CHALLENGE: Array<() => Q> = [() => alive(0), () => part(0), () => senses(0), () => next(0), () => float(0), () => sky(0), () => cover(0), () => water(0), () => magnet(0), () => part(pick([5, 6, 7])), () => sky(1), () => water(1)];
