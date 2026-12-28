import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import WORDS from "../src/data/english.json";
import { LETTERS } from "../src/data/letters";
import { WORDS as FIRST } from "../src/data/words";
import { core, isTamil, sound, translator } from "../src/lib/english";
const t = translator(WORDS);

describe("English on the Tamil site", () => {
  it("finds a text with or without the marks around it", () => {
    expect(t("▶ விளையாடு")).toBe("Play");
    expect(t("  விளையாடு ")).toBe("Play");
    expect(t("அது க். ங் எங்கே?")).toBe("That is k. Where is ng?");
    expect(t("நன்று! ஜூஸ் காலி! 7 எழுத்துக்கள் முதல் முயற்சியிலேயே சரி!")).toBe("Good! The juice is gone! 7 letters right at the first try!");
    expect(t("க")).toBeUndefined();
  });
  it("writes Tamil words in Latin letters", () => {
    expect(FIRST.map((w) => sound(w.word)).join(" ")).toBe("ammaa aadu ilai ee uppu oosi eli aeni aindhu ottagam oadam kan kili kudhirai singam sooriyan thakkaali thaenee naay nilaa pandhu paal poonai maram mayil meen muttai yaanai vaazhaippazham veedu");
    expect(new Set(LETTERS.filter((l) => l.group === "uyir").map((l) => sound(l.char))).size).toBe(12);
    expect(LETTERS.filter((l) => l.group === "mei").map((l) => sound(l.char)).join(" ")).toBe("k ng ch nj t n th n p m y r l v zh l r n");
    expect(sound("கா")).toBe("kaa");
  });
  it("has English for every Tamil sentence in the code of the site", () => {
    const files = ["pages", "pages/games", "pages/parents", "components", "layouts", "lib", "data"].flatMap((d) => readdirSync(new URL(`../src/${d}`, import.meta.url)).filter((f) => /\.(astro|ts)$/.test(f)).map((f) => `${d}/${f}`));
    const missing: string[] = [];
    for (const f of files) {
      if (/data\/(words|letters|search|books)|lib\/(tamil|english)|parents\/|llms/.test(f)) continue;
      const src = readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|^\s*\/\/.*$/gm, "");
      const found = [...src.matchAll(/say\("([^"]+)"|textContent = "([^"]+)"|>([^<>{}]+)</g)].map((m) => (m[1] ?? m[2] ?? m[3])!).filter((x) => isTamil(x) && core(x).length > 4);
      for (const x of found) if (!t(x) && !/[a-z]{3}/i.test(x) && !/விளையாடிக்|கொண்டே|தமிழ்|கற்போம்|ஆய்த|உயிர்மெய்|எழுத்தைத் தொடு/.test(x)) missing.push(`${f}: ${x.trim()}`);
    }
    expect(missing).toEqual([]);
  });
});
