import type { Letter } from "../data/letters";

/** The pulli (virama) that turns a base consonant into a pure mei: க -> க். */
export const PULLI = "\u0BCD";

/** Vowel sign (உயிர் மாத்திரை) for each vowel id. அ has none: க already says "ka". */
export const VOWEL_SIGNS: Record<string, string> = {
  uyir_a: "",
  uyir_aa: "ா",
  uyir_i: "ி",
  uyir_ii: "ீ",
  uyir_u: "ு",
  uyir_uu: "ூ",
  uyir_e: "ெ",
  uyir_ee: "ே",
  uyir_ai: "ை",
  uyir_o: "ொ",
  uyir_oo: "ோ",
  uyir_au: "ௌ",
};

/** க் -> க */
export function baseConsonant(mei: Letter): string {
  return mei.char.endsWith(PULLI) ? mei.char.slice(0, -PULLI.length) : mei.char;
}

/** உயிர்மெய்: consonant + vowel -> syllable, e.g. க் + ஆ = கா. */
export function combine(mei: Letter, uyir: Letter): string {
  if (mei.group !== "mei" || uyir.group !== "uyir") {
    throw new Error(`combine needs a mei and an uyir letter, got ${mei.id} + ${uyir.id}`);
  }
  const sign = VOWEL_SIGNS[uyir.id];
  if (sign === undefined) throw new Error(`no vowel sign for ${uyir.id}`);
  return baseConsonant(mei) + sign;
}

/** The voice clip of a joined letter: mei_k + uyir_aa -> um_k_aa.mp3 (கா). */
export const joinedClip = (mei: Letter, uyir: Letter): string => `/audio/um_${mei.id.slice(4)}_${uyir.id.slice(5)}.mp3`;

/** Fisher-Yates shuffle with an injectable random source (for tests). */
export function shuffle<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** The answer plus (count - 1) different distractors, shuffled. */
export function pickOptions<T>(answer: T, pool: readonly T[], count: number, rand: () => number = Math.random): T[] {
  const others = shuffle(pool.filter((p) => p !== answer), rand).slice(0, Math.max(0, count - 1));
  return shuffle([answer, ...others], rand);
}
