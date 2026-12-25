import type { Subject } from "@thaenee/play/subject.ts";
import { ISLANDS } from "./art";

/** The games in the order a beginner would play them. Never rename an id: it is the web address. */
export const SUBJECT: Subject = {
  id: "english",
  name: "English",
  title: "English Games for Kids: Letters, Sounds and First Words | Thamizh Thaenee",
  description: "Free English games for children aged 4 to 8: letter sounds, big and small letters, writing a to z, building words, sight words and picture words with meanings.",
  url: "https://english.thamizhthaenee.com/",
  ages: "4-8",
  extra: [
    { href: "/letters/", name: "Letters", about: "all 26 letters with their name, sound and a picture" },
    { href: "/words/", name: "Picture words", about: "47 first words, each with a large picture, a simple meaning and its sound" },
  ],
  games: [
    { id: "fishing", name: "Letter Fishing", text: "Hear a letter, hook its fish", art: ISLANDS.fishing, seo: "Free phonics game for kids. Listen to a letter sound and hook the fish that carries that letter. All 26 letter sounds, with voice.", teaches: "Letter sounds: hearing a sound and finding its letter.", help: "Say the sound with your child, not only the letter's name: “mmm” rather than “em”. The small picture is a clue; its word starts with the sound." },
    { id: "shells", name: "Shell Twins", text: "Match big and small letters", art: ISLANDS.shells, seo: "Free matching game for capital and small letters. Open the shells and pair A with a, B with b and more.", teaches: "Matching capital and small letters, and memory.", help: "Take turns opening two shells. Ask where your child last saw the twin." },
    { id: "sand", name: "Sand Writing", text: "Write it before the wave comes", art: ISLANDS.sand, seo: "Free letter tracing game for kids. Write every small letter a to z in wet sand with a finger, in the right direction, before the wave washes it away.", teaches: "Writing small letters a to z with the right start and direction.", help: "Let your child follow the bee with one finger. Afterwards write the same letter once on paper." },
    { id: "treasure", name: "Treasure Dig", text: "Dig up things that start alike", art: ISLANDS.treasure, seo: "Free beginning sounds game. Listen to a letter sound, then dig up the pictures that start with it and fill the treasure chest.", teaches: "First sounds in words.", help: "Say each picture's name slowly and stretch the first sound: “sssun”." },
    { id: "boat", name: "Word Boat", text: "Load c, a, t and off it sails", art: ISLANDS.boat, seo: "Free word building game for kids. Load the letters of short words such as cat, sun and bus onto the boat in order and watch it sail.", teaches: "Building short words from their sounds (cat, sun, bus).", help: "Ask what your child hears first, then next, then last. Say the sounds together to make the word." },
    { id: "lighthouse", name: "Night Lighthouse", text: "Shine the light, find the word", art: ISLANDS.lighthouse, seo: "Free sight words game. Move the lighthouse beam across the dark sea and find common words such as the, and, you and said.", teaches: "Reading the most common words at a glance.", help: "These words are easiest learned by eye. Look for the same word in a story book tonight." },
  ],
};
