import { films, topicsOf } from "@thaenee/play/world/words.ts";
import { SUBJECT } from "./subject";
/** the 3D stories stand beside the games of their topic */
export const MENU = topicsOf(SUBJECT, [
  ["Living Things", ["living"], films(SUBJECT, "living")],
  ["Plants", ["plants"], films(SUBJECT, "plants")],
  ["Animals", ["animals"], films(SUBJECT, "animals")],
  ["My Body", ["body"], films(SUBJECT, "body")],
  ["Sky", ["sky"], films(SUBJECT, "sky")],
  ["Ice and Magnets", ["things"], films(SUBJECT, "things")],
]);
