import words from "../../data/words.json";
import { SUBJECT } from "../../data/subject";
/** Open data: use it freely. Fields are only ever added. */
export function GET() {
  return Response.json({ schemaVersion: 1, language: "en-GB", count: words.length, words: words.map((w) => ({ word: w.id, meaning: w.text, facts: w.see.map((s) => s.text), audio: `${SUBJECT.url}audio/word/${w.id}.mp3`, page: `${SUBJECT.url}words/${w.id}/` })) });
}
