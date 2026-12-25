import { llms } from "@thaenee/play/subject.ts";
import { SUBJECT } from "../data/subject";
export const GET = () => llms(SUBJECT, `- [All picture words as JSON](${SUBJECT.url}data/words.json): word, meaning, facts and audio\n`);
