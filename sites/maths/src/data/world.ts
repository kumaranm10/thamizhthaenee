import { topicsOf } from "@thaenee/play/world/words.ts";
import { SUBJECT } from "./subject";
/** the six topics of the picture menu; every game of the subject must be in one of them (tests/world.test.ts) */
export const MENU = topicsOf(SUBJECT, [
  ["Numbers", ["numbers"]],
  ["Add and Take Away", ["add-subtract"]],
  ["Times and Shares", ["multiply-divide", "fractions"]],
  ["Money", ["money"]],
  ["Time and Length", ["time", "measuring"]],
  ["Shapes", ["shapes-graphs"]],
]);
