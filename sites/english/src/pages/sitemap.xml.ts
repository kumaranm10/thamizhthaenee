import { sitemap } from "@thaenee/play/subject.ts";
import { SUBJECT } from "../data/subject";
import words from "../data/words.json";
export const GET = () => sitemap(SUBJECT, words.map((w) => `words/${w.id}/`));
