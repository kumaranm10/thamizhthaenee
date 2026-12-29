import type { Topic } from "@thaenee/play/subject.ts";
import * as D from "../lib/draw";
const T = (s: string, z = 44) => `<text x="50" y="66" text-anchor="middle" font-size="${z}" font-weight="700" fill="#fff">${s}</text>`;

/** The topics in the order they build on each other. They follow the first two school years; the Singapore maths syllabus was the guide. */
export const TOPICS: Topic[] = [
  {
    id: "numbers", name: "Numbers to 1000", text: "Count, compare and build numbers", colour: "#d13a78", icon: T("123", 38),
    can: ["count things and say how many", "read and build numbers with hundreds, tens and ones", "compare numbers and put them in order", "tell odd from even"],
    ideas: [
      ["Ten ones make one ten", "Ten tens make one hundred. That is why 235 is 2 hundreds, 3 tens and 5 ones.", D.blocks(235)],
      ["Zero keeps the place", "304 has no tens, but we still write the 0. Without it, 304 would turn into 34.", D.blocks(304)],
      ["Compare from the left", "Look at the hundreds first. If they are the same, look at the tens, then the ones."],
      ["Odd or even", "Even numbers can stand in pairs. Odd numbers always leave one over.", D.pairs(7)],
    ],
  },
  {
    id: "add-subtract", name: "Add and Subtract", text: "Number bonds, carrying and borrowing", colour: "#5f45b5", icon: T("+ −", 46),
    can: ["split a number into parts", "add 2-digit and 3-digit numbers with carrying (regrouping)", "take away 2-digit and 3-digit numbers with borrowing (regrouping)", "solve word problems with bars"],
    ideas: [
      ["Number bonds", "A whole is made of parts. If 10 is made of 7 and 3, you know four facts: 7 + 3, 3 + 7, 10 − 7 and 10 − 3.", D.bond(10, [7, 3])],
      ["Carrying", "7 ones and 5 ones make 12 ones. Ten of them close up into 1 ten and move to the tens. That is the little 1 at the top.", D.trade(true)],
      ["Borrowing", "For 52 − 17 there are not enough ones: 2 is smaller than 7. Break 1 ten into 10 ones. Now there are 4 tens and 12 ones.", D.trade(false)],
      ["Draw the bars", "In a word problem, draw what you know and put a question mark on what you want to find.", D.model("left", [236, 89])],
    ],
  },
  {
    id: "multiply-divide", name: "Multiply and Divide", text: "Tables of 2, 3, 4, 5 and 10", colour: "#c0366a", icon: T("× ÷", 46),
    can: ["see multiplication as equal groups", "use the tables of 2, 3, 4, 5 and 10", "share equally", "see that dividing undoes multiplying"],
    ideas: [
      ["Equal groups", "3 plates with 4 cookies each: 4 + 4 + 4 = 12. We write 3 × 4 = 12.", D.plates(3, 4)],
      ["Dividing goes back", "12 cookies on 3 plates: 4 on each. 3 × 4 = 12, so 12 ÷ 3 = 4."],
    ],
  },
  {
    id: "fractions", name: "Fractions", text: "Equal parts of one whole", colour: "#c2570c", icon: `<path d="M50 14A36 36 0 1 0 86 50H50z" fill="#fff"/><path d="M58 8A36 36 0 0 1 92 42H58z" fill="#ffd44f"/>`,
    can: ["name a fraction of a whole", "compare fractions", "add and take away fractions with the same bottom number"],
    ideas: [
      ["Bottom and top", "The bottom number says how many equal parts there are. The top number says how many we have.", D.pie(3, 4)],
      ["More parts, smaller pieces", "One third is bigger than one sixth, because the cake is cut into fewer pieces.", D.bar(D.shades(3, [1, "#ff9a3d"])) + D.bar(D.shades(6, [1, "#ff9a3d"]))],
    ],
  },
  {
    id: "money", name: "Money", text: "Count it, pay with it, get change", colour: "#1f7a55", icon: T("$", 60),
    can: ["count dollars and cents", "read and write amounts such as $2.35", "change dollars to cents", "pay the exact amount and work out change"],
    ideas: [
      ["Biggest first", "Start with the biggest note or coin and count on: $5 … $7 … $7.50 … $7.60.", D.coin(500) + D.coin(200) + D.coin(50) + D.coin(10)],
      ["The dot", "In $3.05 the dollars are before the dot and the cents after it. $3.05 is 3 dollars and only 5 cents."],
      ["100 cents make 1 dollar", "$2.45 is 200 cents and 45 cents: 245 cents."],
    ],
  },
  {
    id: "time", name: "Time", text: "Read the clock, and how long it takes", colour: "#2f62b8", icon: `<circle cx="50" cy="50" r="36" fill="#fff"/><path d="M50 52V28M50 50L68 60" stroke="#2f62b8" stroke-width="8" stroke-linecap="round"/>`,
    can: ["tell the time to the minute", "set a clock", "say am or pm", "work out how long something takes", "change hours to minutes"],
    ideas: [
      ["Two hands", "The short hand shows the hour. The long hand shows the minutes: count in fives around the clock.", D.clock(3, 25, true)],
      ["The short hand moves too", "At half past three it stands halfway between 3 and 4.", D.clock(3, 30)],
      ["60 minutes make 1 hour", "1 hour 20 minutes is 60 and 20 minutes: 80 minutes."],
    ],
  },
  {
    id: "measuring", name: "Length, Mass and Volume", text: "Rulers, scales and jugs", colour: "#0b7285", icon: `<path d="M12 36H88V66H12z" fill="#fff"/><path d="M24 36v13M36 36v18M48 36v13M60 36v18M72 36v13" stroke="#0b7285" stroke-width="4"/>`,
    can: ["measure length in centimetres", "read kilograms and grams on a scale", "read litres on a jug", "say which is heavier"],
    ideas: [
      ["Start at 0", "Put the end of the thing at 0, not at the edge of the ruler. If it starts at 2, take the 2 away.", D.ruler(2, 9)],
      ["Which unit?", "Length: centimetres (cm) and metres (m). Mass: grams (g) and kilograms (kg). Water: litres (ℓ)."],
    ],
  },
  {
    id: "shapes-graphs", name: "Shapes and Graphs", text: "Shapes, solids, patterns and picture graphs", colour: "#7a55c4", icon: `<path d="M34 16L58 58H10z" fill="#ffd44f"/><path d="M54 50H88V84H54z" fill="#fff"/>`,
    can: ["name flat shapes and solids", "finish a pattern", "read a picture graph where one picture stands for many"],
    ideas: [
      ["Flat and solid", "A square is flat. A cube is solid: you can hold it, and it has 6 square faces.", D.solid("cube")],
      ["Read the key", "If one star stands for 5 children, 3 stars are 15 children.", D.graph([["Red", "apple", 3], ["Blue", "fish", 5]], 5, "star")],
    ],
  },
];
