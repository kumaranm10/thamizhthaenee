import { entries } from "@thaenee/play/search.ts";
import { SHOWS } from "./shows";
import { SUBJECT } from "./subject";
export const LIST = [...entries(SUBJECT), ...SHOWS.map((s) => ({ u: `/watch/${s.id}/`, t: s.name, d: s.text, k: `watch story animation video ${s.steps.join(" ")}` }))];
