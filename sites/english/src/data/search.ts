import { entries } from "@thaenee/play/search.ts";
import { SUBJECT } from "./subject";
import WORDS from "./words.json";
export const LIST = [...entries(SUBJECT), ...(WORDS as Array<{ id: string; text: string }>).map((w) => ({ u: `/words/${w.id}/`, t: w.id, d: w.text, k: "word picture" }))];
