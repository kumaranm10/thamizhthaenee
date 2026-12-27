import { sitemap } from "@thaenee/play/subject.ts";
import { SHOWS } from "../data/shows";
import { SUBJECT } from "../data/subject";
export const GET = () => sitemap(SUBJECT, SHOWS.map((s) => `watch/${s.id}/`));
