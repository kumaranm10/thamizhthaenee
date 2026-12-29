import { topicsOf } from "@thaenee/play/world/words.ts";
import { SHOWS } from "./shows";
import { SUBJECT } from "./subject";
/** the animated stories stand beside the games of their topic; the picture is copied from the story cards further down the page */
const films = (topic: string) => SHOWS.filter((s) => s.topic === topic).map((s) => ({ id: `watch/${s.id}`, name: s.name, href: `/watch/${s.id}/`, art: `@[data-show="${s.id}"] .show`, like: s.game }));
export const MENU = topicsOf(SUBJECT, [
  ["Living Things", ["living"], films("living")],
  ["Plants", ["plants"], films("plants")],
  ["Animals", ["animals"], films("animals")],
  ["My Body", ["body"], films("body")],
  ["Sky", ["sky"], films("sky")],
  ["Ice and Magnets", ["things"], films("things")],
]);
