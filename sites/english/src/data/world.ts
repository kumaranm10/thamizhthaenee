import { films, topicsOf } from "@thaenee/play/world/words.ts";
import { SUBJECT } from "./subject";
/** the six topics of the picture menu; every game of the subject must be in one of them */
export const MENU = topicsOf(SUBJECT, [
  ["Letters", ["letters"]],
  ["First Words", ["words"]],
  ["More Words", ["vocabulary"]],
  ["Grammar", ["grammar"], films(SUBJECT, "grammar")],
  ["Sentences", ["sentences"]],
  ["Read and Listen", ["reading", "listening"]],
]);
