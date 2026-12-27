import { llms } from "@thaenee/play/subject.ts";
import { SHOWS } from "../data/shows";
import { SUBJECT } from "../data/subject";
export const GET = () => llms(SUBJECT, `\n## Animated stories (each page also has the full text)\n\n${SHOWS.map((s) => `- [${s.name}](${SUBJECT.url}watch/${s.id}/): ${s.steps.join(" ")}`).join("\n")}\n`);
