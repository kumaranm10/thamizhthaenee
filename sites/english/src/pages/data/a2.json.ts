import { SHELVES, TOTAL } from "../../lib/a2";
/** Every word with its meaning, an example and its picture line (see src/lib/scene.ts). The word test reads this. Fields are only ever added. */
export function GET() {
  return Response.json({ schemaVersion: 1, language: "en-GB", count: TOTAL, topics: SHELVES.map((s) => ({ id: s.id, name: s.name, /** the first ones are the everyday words of the games */ everyday: s.everyday, words: s.words.map((w) => [w.word, w.mean, w.example, w.scene]) })) });
}
