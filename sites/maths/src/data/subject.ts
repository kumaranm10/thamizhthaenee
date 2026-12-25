import type { Subject } from "@thaenee/play/subject.ts";
import { CARDS } from "./art";

/** The games in the order a beginner would play them. Never rename an id: it is the web address. */
export const SUBJECT: Subject = {
  id: "maths",
  name: "Maths",
  title: "Maths Games for Kids: Counting, Adding, Tens and Ones | Thamizh Thaenee",
  description: "Free maths games for children aged 4 to 8: counting real things, number order, more and fewer, making ten, adding, and tens and ones, with voice.",
  url: "https://maths.thamizhthaenee.com/",
  ages: "4-8",
  extra: [{ href: "/numbers/", name: "Numbers", about: "a 1 to 100 chart: tap a number to hear it and see its tens and ones" }],
  games: [
    { id: "cookies", name: "Cookie Count", text: "Put 3 cookies on the plate", art: CARDS.cookies, seo: "Free counting game for kids. Listen to the number and put that many cookies on the plate. Counts aloud from 1 to 10.", teaches: "Counting out a number of things, 1 to 10.", help: "Let your child touch and say one number for each cookie. Then ask, “How many are there?” without counting again." },
    { id: "train", name: "Number Train", text: "Find the missing carriage", art: CARDS.train, seo: "Free missing number game. Work out which number is missing from the train: counting on, counting back, and counting in twos, fives and tens.", teaches: "Number order, and counting in twos, fives and tens.", help: "Read the train aloud together and pause at the gap. The number often says itself." },
    { id: "seesaw", name: "Seesaw", text: "Which side has more?", art: CARDS.seesaw, seo: "Free comparing game for kids. Look at two groups on a seesaw and pick the side with more, or fewer, then watch it tip.", teaches: "Comparing groups: more, fewer and how many.", help: "Ask, “How do you know?” Pairing the things one by one is a good way to check." },
    { id: "ten", name: "Hive of Ten", text: "How many more make ten?", art: CARDS.ten, seo: "Free make ten game. Some bees are home; how many more fill the hive of ten cells? Learn the number pairs that make 10.", teaches: "Number pairs that make 10 (7 and 3, 6 and 4).", help: "Show the same pair on fingers: hold up 7 and ask how many are folded down." },
    { id: "add", name: "Fruit Market", text: "Add two baskets", art: CARDS.add, seo: "Free addition game for kids. Count the fruit in two baskets and find how many there are altogether, with sums up to 20.", teaches: "Adding two groups, with answers up to 20.", help: "Start from the bigger basket and count on: “5 … 6, 7, 8”." },
    { id: "tens", name: "Tens and Ones", text: "Build 34 with rods and cubes", art: CARDS.tens, seo: "Free place value game. Build two-digit numbers with rods of ten and single cubes, and see why 34 is 3 tens and 4 ones.", teaches: "Place value: two-digit numbers as tens and ones.", help: "Count the rods in tens (“ten, twenty, thirty”), then the cubes in ones (“thirty-one, thirty-two …”)." },
  ],
};
