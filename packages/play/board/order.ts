/** Put things in order by tapping: letters of a word, words of a sentence, sentences of a story. */
import { $, calm, el, game, shuffle, speak, wait } from "../stage";
import { squeak } from "../sound";
import { fitBoard } from "./fit";
import { restBee } from "./place";

export interface Order {
  text: string;
  voice: string[];
  /** HTML above the places */
  art: string;
  /** in the right order; equal ones may change places */
  parts: string[];
  kind: "letters" | "words" | "lines";
  doneVoice?: string[];
}
export function order(id: string, rounds: number, make: (n: number) => Order): void {
  const board = $("board");
  const answers = $("answers");
  const fit = fitBoard();
  let o: Order;
  let at = 0;
  const g = game({
    id,
    rounds,
    round(n) {
      o = make(n);
      at = 0;
      board.innerHTML = `${o.art}<div class="built ${o.kind}">${o.parts.map(() => "<span></span>").join("")}</div>`;
      let mixed = shuffle(o.parts);
      // never lay them out already solved
      for (let i = 0; i < 9 && mixed.join("|") === o.parts.join("|"); i++) mixed = shuffle(o.parts);
      answers.className = `answers play ${o.kind === "lines" ? "rows lines" : `bank ${o.kind}`}`;
      answers.replaceChildren(...mixed.map((t) => {
        const b = el("pick num-card", t, "button");
        b.dataset.part = t;
        b.addEventListener("click", () => void tap(b));
        return b;
      }));
      fit();
      ask();
    },
    ask,
    patient: true,
    long: () => o.kind !== "letters" || o.parts.length > 5,
    guide: () => {
      const b = next();
      return b ? { from: b } : null;
    },
  });
  const next = () => [...answers.querySelectorAll<HTMLElement>("[data-part]:not(.used)")].find((b) => b.dataset.part === o.parts[at]) ?? null;
  function ask() {
    g.say(o.text);
    void speak(...o.voice);
  }
  async function tap(b: HTMLElement) {
    if (g.busy || b.classList.contains("used")) return;
    if (b.dataset.part !== o.parts[at]) {
      await g.wrong(b, false);
      g.say(at ? "What comes after that?" : "What comes first?");
      return;
    }
    b.classList.add("used");
    (b as HTMLButtonElement).disabled = true;
    const slot = board.querySelectorAll<HTMLElement>(".built span")[at]!;
    slot.textContent = b.dataset.part!;
    slot.classList.add("in");
    slot.scrollIntoView({ block: "nearest" });
    squeak(at / o.parts.length);
    if (++at < o.parts.length) return;
    g.busy = true;
    await g.right(board.querySelector(".built")!, Promise.all([speak(...(o.doneVoice ?? [])), wait(calm ? 100 : 1500)]));
  }
  restBee(g);
}
