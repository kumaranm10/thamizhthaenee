import { llms } from "@thaenee/play/subject.ts";
import { SUBJECT } from "../data/subject";
export const GET = () => llms(SUBJECT, `- [All picture words as JSON](${SUBJECT.url}data/words.json): word, meaning, facts and audio\n- [Word list](${SUBJECT.url}vocabulary/): 490 everyday words in 22 topics with meanings\n- [AEIS English](${SUBJECT.url}aeis/): what AEIS asks for in English at primary level, checked on 26 December 2026\n`);
