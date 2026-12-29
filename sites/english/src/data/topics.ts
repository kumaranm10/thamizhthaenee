import type { Topic } from "@thaenee/play/subject.ts";
import { place } from "../lib/place";
const T = (s: string, z = 44) => `<text x="50" y="${50 + z * 0.36}" text-anchor="middle" font-size="${z}" font-weight="700" fill="#fff">${s}</text>`;
/** words side by side on coloured cards, as a picture for a main idea */
const C = ["#ffd0c7", "#ffe07a", "#bff3ef", "#d9caff"];
const row = (...w: string[]) => {
  const x = w.map((s) => Math.max(58, s.length * 17 + 28));
  let at = 0;
  return `<svg viewBox="0 0 ${x.reduce((a, b) => a + b + 10, -10)} 64" role="img" aria-label="${w.join(", ")}">${w.map((s, i) => { const g = `<rect x="${at}" y="4" width="${x[i]}" height="56" rx="16" fill="${C[i % 4]}"/><text x="${at + x[i]! / 2}" y="42" text-anchor="middle" font-size="28" font-weight="700" fill="#0b3f57">${s}</text>`; at += x[i]! + 10; return g; }).join("")}</svg>`;
};

/** The topics in the order they build on each other: the grammar of the first two school years, and the skills tested in A2 Key for Schools. */
export const TOPICS: Topic[] = [
  {
    id: "letters", name: "Letters A to Z", text: "Hear them, match them and write them", colour: "#0f6f8a", icon: T("Aa", 48),
    can: ["find a letter when they hear its name", "match big and small letters", "write every small letter in the right direction"],
    ideas: [
      ["Every letter has two shapes", "A big one and a small one. Some look alike, such as C and c. Some look different, such as G and g.", row("C c", "G g")],
      ["A name and a sound", "The letter b is called “bee”, but in ball it makes a short sound. Say both with your child."],
      ["Where to start", "Most small letters start at the top. Going the same way every time makes writing quick and neat later."],
    ],
  },
  {
    id: "words", name: "First Words", text: "First sounds, spelling and reading", colour: "#c0366a", icon: T("cat", 38),
    can: ["hear which letter a word starts with", "build short words such as cat and sun", "read common words such as the and said at sight"],
    ideas: [
      ["Listen to the start", "Sun, sock and star all start the same way. That first sound is the key to reading.", row("sun", "sock", "star")],
      ["Letters in a row make a word", "c, a, t: say them quickly one after another and you hear cat.", row("c", "a", "t")],
      ["Some words we just know", "Words such as the, was and said do not follow the sounds. We learn them by looking.", row("the", "was", "said")],
    ],
  },
  {
    id: "vocabulary", name: "More Words", text: "1,755 words in 41 topics", colour: "#a21caf", icon: T("🔤", 50),
    can: ["name things at home, at school and in town", "understand a word from its meaning", "say the opposite", "spell everyday words"],
    ideas: [
      ["Learn words in families", "Words about one topic stick together. Learn plate, spoon and bowl on the same day, at the table.", row("plate", "spoon", "bowl")],
      ["Learn words in pairs", "Hot and cold, full and empty, always and never. Knowing one helps you keep the other.", row("hot", "cold")],
      ["See, say, spell, use", "Look at the picture, say the word, spell it, then use it in a sentence of your own. Five new words a day are enough."],
    ],
  },
  {
    id: "grammar", name: "Grammar", text: "Small words and endings that make sense", colour: "#1d4ed8", icon: T("is", 54),
    can: ["choose a, an or the", "make one into many", "use am, is, are, was and were", "talk about now, every day and yesterday", "say where something is", "compare things", "join ideas with because, but and so"],
    ideas: [
      ["Now, every day, yesterday", "I am eating now. I eat every day. I ate yesterday. The time word tells you which one to use.", row("eat", "eating", "ate")],
      ["He, she and it take an s", "I run, but he runs. I go, but she goes. This small s is the one children forget most.", row("I run", "he runs")],
      ["Where is it?", "In, on, under, behind, next to, between: play it with a spoon and a cup at breakfast.", place("under")],
      ["Two things, or many", "Bigger compares two things. The biggest wins against all the others.", row("big", "bigger", "biggest")],
    ],
  },
  {
    id: "sentences", name: "Sentences", text: "Build them, mark them, tell a story", colour: "#b4530a", icon: T(". ? !", 36),
    can: ["put words in the right order", "use capital letters, full stops, question marks and commas", "tell a story from beginning to end"],
    ideas: [
      ["Who does what?", "Most English sentences start with who, then what they do, then the rest.", row("Mei", "eats", "rice.")],
      ["A question turns round", "You can swim. Can you swim? The first two words change places.", row("Can", "you", "swim?")],
      ["First, then, in the end", "A story has a beginning, a middle and an end. Small words such as then and suddenly lead the way."],
    ],
  },
  {
    id: "reading", name: "Reading", text: "Signs, messages, stories and gaps", colour: "#15803d", icon: T("📖", 50),
    can: ["understand a sign or a short message", "answer questions about a short story", "find the word that fits a gap"],
    ideas: [
      ["Read the question first", "Then you know what to look for. Go back to the text and put a finger on the answer."],
      ["The answer often uses other words", "The text says asleep, the answer says sleeping. Look for the same idea, not the same word.", row("asleep", "sleeping")],
      ["Do not stop at a hard word", "Read on to the end of the sentence. The other words often tell you what it means."],
    ],
  },
  {
    id: "listening", name: "Listening", text: "Hear it, then choose", colour: "#7a3fb0", icon: T("👂", 50),
    can: ["follow a sentence at normal speed", "find one fact in a message", "listen to the end before they choose"],
    ideas: [
      ["Listen to the end", "“He wanted a dog, but he got a rabbit.” The first animal you hear is not always the answer."],
      ["Little words matter", "Not, but, before and after can change everything.", row("not", "but", "after")],
    ],
  },
];
