import { sitemap } from "@thaenee/play/subject.ts";
import { SUBJECT } from "../data/subject";
import { THEMES } from "../lib/words";
import words from "../data/words.json";
export const GET = () => sitemap(SUBJECT, [...THEMES.map((t) => `vocabulary/${t.id}/`), ...words.map((w) => `words/${w.id}/`)]);
