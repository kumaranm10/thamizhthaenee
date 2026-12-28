/**
 * English for people who cannot read Tamil yet. The words are in data/english.json; `{}` there stands for a letter, a word or a number.
 * Tamil letters are written in Latin letters the way families write them: aa as in car, ee as in see, oo as in moon, ae as in cake, oa as in boat.
 */
const TA = /[\u0b80-\u0bff]/;
export const isTamil = (t: string) => TA.test(t);
/** the text without the emoji, arrows and marks around it, so that "▶ விளையாடு" and "விளையாடு!" are the same */
export const core = (t: string) => t.replace(/[\ufe0f\u200d]/g, "").replace(/\s+/g, " ").replace(/^[^\p{L}\p{N}]+/u, "").replace(/[^\p{L}\p{M}\p{N}]+$/u, "");

const VOWEL: Record<string, string> = { அ: "a", ஆ: "aa", இ: "i", ஈ: "ee", உ: "u", ஊ: "oo", எ: "e", ஏ: "ae", ஐ: "ai", ஒ: "o", ஓ: "oa", ஔ: "au" };
const SIGN: Record<string, string> = { "": "a", "\u0bcd": "", "ா": "aa", "ி": "i", "ீ": "ee", "ு": "u", "ூ": "oo", "ெ": "e", "ே": "ae", "ை": "ai", "ொ": "o", "ோ": "oa", "ௌ": "au" };
const CONS: Record<string, string> = { க: "k", ங: "ng", ச: "ch", ஞ: "nj", ட: "t", ண: "n", த: "th", ந: "n", ப: "p", ம: "m", ய: "y", ர: "r", ல: "l", வ: "v", ழ: "zh", ள: "l", ற: "r", ன: "n", ஜ: "j", ஸ: "s", ஹ: "h", ஷ: "sh" };
/** the same letters between vowels or after ங ஞ ண ந ம ன are softer */
const SOFT: Record<string, string> = { க: "g", ச: "s", ட: "d", த: "dh", ப: "b" };
/** Tamil in Latin letters: யானை → yaanai */
export function sound(word: string): string {
  const c = [...word.normalize("NFC")];
  let out = "";
  for (let i = 0; i < c.length; i++) {
    const l = c[i]!;
    if (VOWEL[l]) out += VOWEL[l];
    else if (l === "ஃ") out += "ak";
    else if (CONS[l]) {
      const sign = c[i + 1] !== undefined && SIGN[c[i + 1]!] !== undefined ? c[++i]! : "";
      const before = c[i - (sign ? 2 : 1)];
      const two = before === "\u0bcd" ? c[i - (sign ? 3 : 2)] : undefined; // the bare consonant before this one
      const twin = (sign === "\u0bcd" && c[i + 1] === l) || two === l;
      let k = CONS[l]!;
      if (SOFT[l] && !twin && before !== undefined && (two === undefined || "ஙஞணநமன".includes(two))) k = SOFT[l]!;
      if (l === "ச" && !twin && before === undefined && c.length > 1 && sign !== "\u0bcd") k = "s";
      if (l === "ச" && two === "ஞ") k = "j";
      if (l === "ங" && c[i + 1] === "க") k = "n";
      if (l === "ஞ" && c[i + 1] === "ச") k = "n";
      if (twin && sign === "\u0bcd") k = k[0]!; // thth → tth, chch → cch
      out += k + SIGN[sign]!;
    } else out += l;
  }
  return out;
}
/** how the twelve vowels sound, with an English word that has the sound */
export const LIKE: Record<string, string> = { அ: "cup", ஆ: "car", இ: "sit", ஈ: "see", உ: "put", ஊ: "moon", எ: "pen", ஏ: "cake", ஐ: "ice", ஒ: "obey", ஓ: "boat", ஔ: "cow" };

export function translator(words: Record<string, string>): (text: string) => string | undefined {
  const plain = new Map<string, string>();
  const open: Array<[RegExp, string]> = [];
  for (const [ta, en] of Object.entries(words)) {
    if (ta.includes("{}")) open.push([new RegExp(`^${core(ta.replaceAll("{}", "\u0001")) === "" ? "" : ta.replaceAll("{}", "\u0001").replace(/^[^\p{L}\p{N}\u0001]+|[^\p{L}\p{M}\p{N}\u0001]+$/gu, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replaceAll("\u0001", "([\\p{L}\\p{M}\\p{N}]+)")}$`, "u"), en]);
    else plain.set(core(ta), en);
  }
  return (text) => {
    const k = core(text);
    const hit = plain.get(k);
    if (hit) return hit;
    for (const [re, en] of open) {
      const m = re.exec(k);
      if (m) {
        let n = 1;
        return en.replace(/\{\}/g, () => (isTamil(m[n]!) ? sound(m[n++]!) : m[n++]!));
      }
    }
    return undefined;
  };
}
