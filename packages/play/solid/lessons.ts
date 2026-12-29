/** A 3D lesson: its words are in shows.json of the site, one voice clip per line (show/<id>-<step>), its board in src/lib/scenes.ts. */
export interface Lesson {
  /** its address: /watch/<id>/. Never rename. */
  id: string;
  topic: string;
  name: string;
  text: string;
  /** the game to play after it */
  game: string;
  /** the step whose picture stands on its card: public/images/watch/<id>.webp, made by tools/lessons.mjs */
  face: number;
  steps: string[];
}
