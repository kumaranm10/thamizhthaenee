import type { Item, Topic } from "@thaenee/play/journey.ts";
import { GAMES, type GameId } from "./games";
/** The picture menu: five lamps. Small words a child hears every day. */
const game = (id: GameId): Item => ({ id, name: GAMES.find((g) => g.id === id)!.name, href: `/games/${id}/`, art: `@.g-card[data-game="${id}"] .game-art` });
export const MENU: Topic[] = [
  { id: "listen", name: "கேள்", colour: "#c0264f", icon: "👂", items: [game("balloons"), game("feed-the-bee"), game("mango-catch")] },
  { id: "write", name: "எழுது", colour: "#b4530a", icon: "✍️", items: [game("trace"), { id: "page/workbook", name: "பயிற்சித் தாள்", href: "/workbook/", art: "📝", page: true }] },
  { id: "join", name: "சேர்", colour: "#15803d", icon: "கா", items: [{ id: "page/join", name: "எழுத்து சேர்", href: "/join/", art: "க்+அ", page: true }, game("two-hives"), game("make-a-letter")] },
  { id: "words", name: "சொற்கள்", colour: "#7a3fb0", icon: "🥭", items: [game("first-letter"), { id: "page/words", name: "முதல் சொற்கள்", href: "/words/", art: "🐘", page: true }] },
  { id: "letters", name: "எழுத்துக்கள்", colour: "#1d5fae", icon: "அ", items: [{ id: "page/letters", name: "எழுத்து அட்டை", href: "/letters/", art: "அ ஆ இ", page: true }] },
];
export const WORDS = {
  title: "தமிழ்", bee: "தேனீ", more: "பயிற்சித் தாள்", pick: "எதை விளையாடலாம்?", game: "எதை விளையாடலாம்?", back: "பின்னால்", hello: "மீண்டும் வருக!", next: "அடுத்து இது!", won: "அருமை! புதிய நட்சத்திரம்!",
  all: "அருமை! எல்லாம் முடிந்தது!", whole: "எல்லாம் விளையாடிவிட்டாய்! மீண்டும் விளையாடலாமா?", sound: "ஒலி", who: "யார் விளையாடுவது?", level: "", levels: {}, ages: {}, up: "", players: ["கரடி", "முயல்", "பூனை", "யானை"],
};
