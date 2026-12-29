/**
 * First Tamil words: one for a vowel each (ஔ has no word a small child can see), then words that start with a combined letter.
 * Add at the end; the ids are file names (/audio/word_<id>.mp3, ElevenLabs "Harini", 28 Dec 2026).
 * `first` is the letter a child finds in the game; word = first + rest.
 */
import { picture, type PictureId } from "@thaenee/ui/pictures.ts";
export interface Word { id: string; word: string; first: string; en: string; pic: string; group: "uyir" | "uyirmei" }
const own = {
  // a mother with her child in her arm: one face alone could be anybody
  mother: `<path d="M-58 62Q-58 10 -12 8Q34 10 36 62z" fill="#d6336c"/><path d="M-34 12Q-2 34 14 62H-14Q-24 34 -42 22z" fill="#ffb01f"/><circle cx="-12" cy="-46" r="14" fill="#2b1a14"/><path d="M-42 -14Q-46 -46 -12 -46Q22 -46 18 -14Q16 14 -12 14Q-40 14 -42 -14z" fill="#2b1a14"/><path d="M-34 -14Q-34 -34 -12 -34Q10 -34 10 -14Q10 12 -12 12Q-34 12 -34 -14z" fill="#b97a4b"/><path d="M-35 -18Q-28 -38 -12 -38Q4 -38 11 -18Q-2 -24 -12 -33Q-22 -24 -35 -18z" fill="#2b1a14"/><circle cx="-12" cy="-20" r="2.600" fill="#c0264f"/><path d="M-26 -9q5 -5 10 0M-8 -9q5 -5 10 0M-20 0q8 8 16 0" stroke="#2b1a14" stroke-width="2.800" fill="none" stroke-linecap="round"/><path d="M8 62Q8 32 30 32Q52 32 52 62z" fill="#3b82f6"/><path d="M12 14Q12 -4 30 -4Q48 -4 48 14Q48 32 30 32Q12 32 12 14z" fill="#c98a58"/><path d="M11 12Q10 -10 30 -10Q50 -10 49 12Q40 2 30 2Q20 2 11 12z" fill="#2b1a14"/><path d="M19 16q4 -4 8 0M33 16q4 -4 8 0M24 23q6 6 12 0" stroke="#2b1a14" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M-50 52Q-20 66 22 50" stroke="#b97a4b" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  fly: `<ellipse cx="-20" cy="-14" rx="26" ry="13" fill="#cfe8f7" stroke="#8fb6cc" stroke-width="2.500" transform="rotate(38 -20 -14)"/><ellipse cx="20" cy="-14" rx="26" ry="13" fill="#cfe8f7" stroke="#8fb6cc" stroke-width="2.500" transform="rotate(-38 20 -14)"/><path d="M-14 6l-22 12M14 6l22 12M-13 18l-18 20M13 18l18 20M-14-4l-20-2M14-4l20-2" stroke="#3a3f52" stroke-width="4" stroke-linecap="round"/><ellipse cy="14" rx="16" ry="25" fill="#4d5570"/><path d="M-15 8H15M-15 20H15" stroke="#363c52" stroke-width="4"/><circle cy="-20" r="15" fill="#3a3f52"/><circle cx="-9" cy="-24" r="8" fill="#d5483f"/><circle cx="9" cy="-24" r="8" fill="#d5483f"/><circle cx="-11" cy="-27" r="2.500" fill="#fff"/><circle cx="7" cy="-27" r="2.500" fill="#fff"/>`,
  needle: `<path d="M-26 -30C-60 0-20 24-34 40S8 60 16 34" stroke="#e94e77" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M44 48L-22 -42q-6-9-12-4t1 13z" fill="#c3ccd6" stroke="#7b8794" stroke-width="3" stroke-linejoin="round"/><path d="M-26 -36l9 12" stroke="#5a6573" stroke-width="4" stroke-linecap="round"/>`,
  ladder: `<path d="M-24 52L-14 -52M24 52L14 -52" stroke="#a8692a" stroke-width="9" stroke-linecap="round"/><path d="M-22 36H22M-20 16H20M-18 -4H18M-16 -24H16M-15 -42H15" stroke="#d99a4e" stroke-width="8" stroke-linecap="round"/>`,
  five: `<text y="16" text-anchor="middle" font-size="76" font-weight="700" fill="#c0264f" font-family="Noto Sans Tamil, system-ui, sans-serif">5</text>${[-44, -22, 0, 22, 44].map((x) => `<circle cx="${x}" cy="42" r="9" fill="#f5a623" stroke="#b9750a" stroke-width="2.500"/>`).join("")}`,
};
const svg = (s: string) => `<svg viewBox="-60 -60 120 120" aria-hidden="true">${s}</svg>`;
const art = (id: PictureId) => picture(id);
const emoji = (e: string) => `<span class="emo" aria-hidden="true">${e}</span>`;
const w = (id: string, first: string, rest: string, en: string, pic: string, group: Word["group"] = "uyirmei"): Word => ({ id, word: first + rest, first, en, pic, group });
export const WORDS: Word[] = [
  w("amma", "அ", "ம்மா", "mother", svg(own.mother), "uyir"),
  w("aadu", "ஆ", "டு", "goat", emoji("🐐"), "uyir"),
  w("ilai", "இ", "லை", "leaf", art("leaf"), "uyir"),
  w("ee", "ஈ", "", "fly", svg(own.fly), "uyir"),
  w("uppu", "உ", "ப்பு", "salt", emoji("🧂"), "uyir"),
  w("oosi", "ஊ", "சி", "needle", svg(own.needle), "uyir"),
  w("eli", "எ", "லி", "rat", emoji("🐀"), "uyir"),
  w("eni", "ஏ", "ணி", "ladder", svg(own.ladder), "uyir"),
  w("aindhu", "ஐ", "ந்து", "five", svg(own.five), "uyir"),
  w("ottagam", "ஒ", "ட்டகம்", "camel", emoji("🐪"), "uyir"),
  w("odam", "ஓ", "டம்", "boat", art("boat"), "uyir"),
  w("kan", "க", "ண்", "eye", emoji("👁️")),
  w("kili", "கி", "ளி", "parrot", emoji("🦜")),
  w("kudhirai", "கு", "திரை", "horse", emoji("🐎")),
  w("singam", "சி", "ங்கம்", "lion", emoji("🦁")),
  w("sooriyan", "சூ", "ரியன்", "sun", art("sun")),
  w("thakkali", "த", "க்காளி", "tomato", emoji("🍅")),
  w("theni", "தே", "னீ", "honey bee", art("bee")),
  w("naai", "நா", "ய்", "dog", art("dog")),
  w("nila", "நி", "லா", "moon", art("moon")),
  w("pandhu", "ப", "ந்து", "ball", art("ball")),
  w("paal", "பா", "ல்", "milk", emoji("🥛")),
  w("poonai", "பூ", "னை", "cat", art("cat")),
  w("maram", "ம", "ரம்", "tree", art("tree")),
  w("mayil", "ம", "யில்", "peacock", emoji("🦚")),
  w("meen", "மீ", "ன்", "fish", art("fish")),
  w("muttai", "மு", "ட்டை", "egg", art("egg")),
  w("yaanai", "யா", "னை", "elephant", emoji("🐘")),
  w("vaazhaippazham", "வா", "ழைப்பழம்", "banana", emoji("🍌")),
  w("veedu", "வீ", "டு", "house", art("house")),
];
export const clip = (x: Word) => `/audio/word_${x.id}.mp3`;
