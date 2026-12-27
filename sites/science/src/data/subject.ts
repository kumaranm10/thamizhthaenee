import type { Subject } from "@thaenee/play/subject.ts";
import { CARDS } from "./art";
import { SHOWS } from "./shows";
import { TOPICS } from "./topics";

/** The games in the order a beginner would play them. Never rename an id: it is the web address. */
export const SUBJECT: Subject = {
  id: "science",
  name: "Science",
  title: "Science for Kids: Animated Stories and Games | Thamizh Thaenee",
  description: "Free science for ages 4 to 8: animated stories and games about living things, plants, animals, the body, rain, day and night, ice, water and magnets.",
  url: "https://science.thamizhthaenee.com/",
  ages: "4-8",
  topics: TOPICS,
  extra: [{ href: "/watch/", name: "Watch", about: "animated science stories with a voice, step by step: a growing seed, a butterfly, rain, day and night, magnets and more", badge: ["▶", "#c2410c"] }, { href: "/workbook/", name: "Workbooks", badge: ["✎", "#15803d"], about: "free PDF workbooks to draw on or print: a bean diary, life in order, a science quiz, draw and tell, and science words" }],
  games: [
    { id: "alive", topic: "living", level: "K2", name: "Alive or Not?", text: "A cat, a car, a tree ...", art: CARDS.alive, seo: "Free living and non-living things game for kids. Look at the picture and decide: is it alive? Every answer says why.", teaches: "Telling living things from things that are not alive, with a reason.", help: "On a walk, ask, “Is it alive? How do you know?” Let your child look for eating, growing and breathing." },
    { id: "plant-parts", topic: "plants", level: "P1", name: "Plant Detective", text: "Which part does the job?", art: CARDS["plant-parts"], seo: "Free parts of a plant game for kids. Name the roots, stem, leaves and flower, and find out what each part does.", teaches: "The parts of a plant and the job of each part.", help: "Pull up a weed together and find its roots, stem and leaves." },
    { id: "grow-up", topic: "animals", level: "K2", name: "Who Grows Up?", text: "What comes next?", art: CARDS["grow-up"], seo: "Free life cycle game for kids. What comes next in the life of a butterfly, a frog, a hen and a bean plant?", teaches: "The order of the life stages of a butterfly, a frog, a hen and a bean.", help: "Look at baby photos together and talk about what has changed." },
    { id: "animal-cover", topic: "animals", level: "P1", name: "Fur or Feathers?", text: "What covers its body?", art: CARDS["animal-cover"], seo: "Free animal body coverings game for kids: fur, feathers, scales or a shell? Learn how each cover helps the animal.", teaches: "What covers different animals, and how it helps them.", help: "Compare a feather, a wool sock and a shell with your child. Which one feels warm?" },
    { id: "senses", topic: "body", level: "K2", name: "Five Senses", text: "Eyes, ears, nose, tongue, skin", art: CARDS.senses, seo: "Free five senses game for kids. Which part of the body tells us that a bell rings, a lemon is sour or ice is cold?", teaches: "The five senses and the part of the body for each.", help: "Close your eyes at dinner and guess the food by its smell." },
    { id: "sky", topic: "sky", level: "P1", name: "Sky Quiz", text: "Sun, rain and stars", art: CARDS.sky, seo: "Free weather and sky quiz for kids. Why is there night, what are clouds made of, and where do puddles go?", teaches: "Day and night, clouds and rain, wind, shadows and rainbows.", help: "Draw around a puddle with chalk and look again an hour later." },
    { id: "float-sink", topic: "things", level: "K2", name: "Float or Sink?", text: "Drop it in and see", art: CARDS["float-sink"], seo: "Free float or sink game for kids. Guess first, then watch the apple, the stone and the coin drop into the water.", teaches: "Guessing first and then testing what floats and what sinks.", help: "Try the same at bath time with a spoon, a cork and a toy. Always guess before you drop it. Stay with your child near water." },
    { id: "water", topic: "things", level: "P2", name: "Ice, Water, Gas", text: "Solid, liquid or gas?", art: CARDS.water, seo: "Free states of matter game for kids. Solid, liquid or gas? Find out what happens when ice melts and water boils.", teaches: "Solids, liquids and gases, and how melting, freezing and boiling change water.", help: "Leave an ice cube on a plate and look at it every few minutes." },
    { id: "magnet", topic: "things", level: "P1", name: "Will It Stick?", text: "Test it with a magnet", art: CARDS.magnet, seo: "Free magnet game for kids. Which things stick to a magnet? Guess, test and see why iron and steel jump to it.", teaches: "A magnet pulls things with iron in them, and not wood, paper, rubber or gold.", help: "Test things at home with a fridge magnet. Keep small, strong magnets away from children: swallowing them is dangerous." },
    { id: "challenge", level: "P2", name: "Science Challenge", text: "12 mixed questions", art: CARDS.challenge, seo: "Free science quiz for young children with 12 mixed questions about animals, plants, the body, the sky and materials.", teaches: "A mix of all topics, with a list of games to play again.", help: "Watch the stories again first. Then try the challenge without help." },
  ],
};
export const storyOf = (topic: string) => SHOWS.filter((s) => s.topic === topic);
