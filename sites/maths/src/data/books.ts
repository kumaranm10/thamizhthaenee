/** Ready-made workbooks. [topic, pages, table]. The file name is a web address: never rename it. */
export const FILES: Record<string, { kind: string; pages: number; table?: number; name: string }> = {
  "trace-numbers": { kind: "numbers", pages: 1, name: "Trace the numbers" },
  "add-up-to-10": { kind: "add10", pages: 3, name: "Add up to 10" },
  "add-2-digits": { kind: "add2", pages: 5, name: "Add 2 digits" },
  "take-away-2-digits": { kind: "sub2", pages: 5, name: "Take away 2 digits" },
  "add-3-digits": { kind: "add3", pages: 5, name: "Add 3 digits" },
  "take-away-3-digits": { kind: "sub3", pages: 5, name: "Take away 3 digits" },
  multiplication: { kind: "times", pages: 5, name: "Multiplication" },
  "tell-the-time": { kind: "time", pages: 5, name: "Time" },
};
export const READY = Object.entries(FILES).map(([file, x]) => ({ file, name: x.name }));
