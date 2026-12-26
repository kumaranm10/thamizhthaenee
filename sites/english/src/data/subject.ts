import type { Subject } from "@thaenee/play/subject.ts";
import { ISLANDS } from "./art";

/** The games in the order a beginner would play them. Never rename an id: it is the web address. */
export const SUBJECT: Subject = {
  id: "english",
  name: "English",
  title: "English Games for Kids: Letters, Sounds and First Words | Thamizh Thaenee",
  description: "Free English games for children aged 4 to 8: hearing and finding letters, big and small letters, writing a to z, building words, sight words and picture words with meanings.",
  url: "https://english.thamizhthaenee.com/",
  ages: "4-8",
  topics: [
    {
      id: "letters", name: "Letters A to Z", text: "Hear them, match them and write them", colour: "#0f6f8a", icon: '<text x="50" y="67" text-anchor="middle" font-size="48" font-weight="700" fill="#fff">Aa</text>',
      can: ["find a letter when they hear its name", "match big and small letters", "write every small letter in the right direction"],
      ideas: [
        ["Every letter has two shapes", "A big one and a small one. Some look alike, such as C and c. Some look different, such as G and g."],
        ["A name and a sound", "The letter b is called “bee”, but in ball it makes a short sound. Say both with your child."],
        ["Where to start", "Most small letters start at the top. Going the same way every time makes writing quick and neat later."],
      ],
    },
    {
      id: "words", name: "First Words", text: "First sounds, spelling and reading", colour: "#c0366a", icon: '<text x="50" y="64" text-anchor="middle" font-size="38" font-weight="700" fill="#fff">cat</text>',
      can: ["hear which letter a word starts with", "build short words such as cat and sun", "read common words such as the and said at sight"],
      ideas: [
        ["Listen to the start", "Sun, sock and star all start the same way. That first sound is the key to reading."],
        ["Letters in a row make a word", "c, a, t: say them quickly one after another and you hear cat."],
        ["Some words we just know", "Words such as the, was and said do not follow the sounds. We learn them by looking."],
      ],
    },
  ],
  extra: [
    { href: "/letters/", name: "Letters", about: "all 26 letters with their name, a word and a picture" },
    { href: "/words/", name: "Picture words", about: "47 first words, each with a large picture, a simple meaning and a voice" },
  ],
  games: [
    { id: "fishing", topic: "letters", name: "Letter Fishing", text: "Hear a letter, hook its fish", art: ISLANDS.fishing, seo: "Free alphabet game for kids. Listen to a letter and a word, then hook the fish that carries that letter. All 26 letters, with voice.", teaches: "Hearing a letter and finding it.", help: "Say the letter's sound with your child too, not only its name: “mmm” rather than “em”. The small picture is a clue; its word starts with the sound." },
    { id: "shells", topic: "letters", name: "Shell Twins", text: "Match big and small letters", art: ISLANDS.shells, seo: "Free matching game for capital and small letters. Open the shells and pair A with a, B with b and more.", teaches: "Matching capital and small letters, and memory.", help: "Take turns opening two shells. Ask where your child last saw the twin." },
    { id: "sand", topic: "letters", name: "Sand Writing", text: "Write it before the wave comes", art: ISLANDS.sand, seo: "Free letter tracing game for kids. Write every small letter a to z in wet sand with a finger, in the right direction, before the wave washes it away.", teaches: "Writing small letters a to z with the right start and direction.", help: "Let your child follow the bee with one finger. Afterwards write the same letter once on paper." },
    { id: "treasure", topic: "words", name: "Treasure Dig", text: "Dig up treasure for the letter", art: ISLANDS.treasure, seo: "Free beginning sounds game. Listen to a letter, then dig up the pictures that start with it and fill the treasure chest.", teaches: "First sounds in words.", help: "Say each picture's name slowly and stretch the first sound: “sssun”." },
    { id: "boat", topic: "words", name: "Word Boat", text: "Load c, a, t and off it sails", art: ISLANDS.boat, seo: "Free word building game for kids. Load the letters of short words such as cat, sun and bus onto the boat in order and watch it sail.", teaches: "Building short words from their sounds (cat, sun, bus).", help: "Ask what your child hears first, then next, then last. Say the sounds together to make the word." },
    { id: "lighthouse", topic: "words", name: "Night Lighthouse", text: "Shine the light, find the word", art: ISLANDS.lighthouse, seo: "Free sight words game. Move the lighthouse beam across the dark sea and find common words such as the, and, you and said.", teaches: "Reading the most common words at a glance.", help: "These words are easiest learned by eye. Look for the same word in a story book tonight." },
  ],
};
