import { sitemap } from "@thaenee/play/subject.ts";
import { SUBJECT } from "../data/subject";
import { SHELVES } from "../lib/a2";
import words from "../data/words.json";
export const GET = () => sitemap(SUBJECT, [...SHELVES.map((t) => `vocabulary/${t.id}/`), ...words.map((w) => `words/${w.id}/`)]);
