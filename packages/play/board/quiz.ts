/** Tap-the-answer games: a picture on the board, cards below. In a test, every question gets one try. */
import { $, calm, el, game, speak, wait } from "../stage";
import { cheer } from "../sound";
import { restBee } from "./place";
import { fitBoard } from "./fit";
import { fitText } from "../fx";
import { MANY_WORDS } from "../hint";

export interface Q {
  /** the game to practise when this goes wrong */
  from: string;
  text: string;
  voice: string[];
  /** HTML for the board */
  art: string;
  options: string[];
  right: number;
  /** shown after a wrong answer */
  tip: string;
  /** shown on the board after the right answer, with its voice */
  done: string;
  doneVoice?: string[];
  /** a little show after the right answer (or with the help after a wrong one) */
  show?: (board: HTMLElement) => Promise<void> | void;
  /** word answers need wider cards */
  words?: boolean;
  /** whole sentences as answers: one under the other */
  rows?: boolean;
}

/** games where a child reads a text, listens to a message or works something out, however few words stand on the board */
const LONG_GAMES = new Set(["short-stories", "missing-words", "listen-note", "signs", "stories", "how-long", "coins", "graph"]);

export function quiz(id: string, rounds: number, make: (n: number) => Q, test = false): void {
  const board = $("board");
  const answers = $("answers");
  const fit = fitBoard();
  let q: Q;
  let results: Array<{ from: string; ok: boolean }> = [];
  const g = game({
    id,
    rounds,
    patient: true,
    long: () => test || LONG_GAMES.has(id) || (board.textContent + " " + q.text + " " + q.options.join(" ")).replace(/<[^>]*>/g, " ").trim().split(/\s+/).length > MANY_WORDS,
    start: () => undefined,
    round(n) {
      if (n === 0) results = [];
      q = make(n);
      board.innerHTML = `${q.art}<p class="tip"></p>`;
      const plain = q.options.map((t) => t.replace(/<[^>]*>/g, " "));
      answers.style.setProperty("--n", String(plain.length));
      const longest = Math.max(...plain.flatMap((t) => t.split(/\s+/)).map((t) => t.length));
      answers.style.setProperty("--w", String(longest));
      // long words side by side would be tiny on a small phone
      const rows = q.rows || (q.words && longest > 8 && window.innerWidth < 420 && !q.options.some((t) => t.includes("<")));
      answers.className = `answers play${rows ? " rows" : q.words ? " words" : q.options.some((t) => t.replace(/<[^>]*>/g, "").length > 4) ? " long" : ""}`;
      answers.replaceChildren(...q.options.map((t, i) => {
        const b = el("pick num-card", t, "button");
        if (i === q.right) b.dataset.ok = "1";
        b.addEventListener("click", () => void answer(b, i));
        return b;
      }));
      fit();
      // a long word on a narrow card becomes a little smaller instead of touching its edge
      if (!rows) ([...answers.children] as HTMLElement[]).forEach((b) => b.scrollWidth > b.clientWidth + 1 && fitText(b));
      // the first time the cards hop one after the other: "choose one of us", without saying which
      if (n === 0 && !calm) [...answers.children].forEach((b, i) => b.animate([{ translate: "0 0" }, { translate: "0 -16px" }, { translate: "0 0" }], { duration: 420, delay: 1500 + i * 220, easing: "ease-in-out" }));
      ask(test && n === 0);
    },
    ask,
    hint: () => {
      tip(q.tip);
      if (id === "stories") void q.show?.(board);
      board.querySelector(".tip")!.animate([{ scale: "0.7" }, { scale: "1.08" }, { scale: "1" }], { duration: calm ? 1 : 400 });
    },
    guide: () => {
      const e = answers.querySelector("[data-ok]");
      return e && !test ? { from: e } : null;
    },
    end: () => {
      if (test) report(results);
    },
  });
  function ask(first: boolean | void = false) {
    g.say(q.text);
    void speak(...(first === true ? ["say-challenge"] : []), ...q.voice);
  }
  const tip = (t: string) => (board.querySelector(".tip")!.innerHTML = t);
  async function answer(b: HTMLElement, i: number) {
    if (g.busy) return;
    const ok = i === q.right;
    if (!ok) {
      if (test) {
        results.push({ from: q.from, ok: false });
        await g.wrong(b, false);
        g.busy = true;
        answers.querySelector("[data-ok]")!.classList.add("good");
        g.say("Look at the answer.");
        tip(q.done);
        await q.show?.(board);
        await Promise.all([speak("say-look"), wait(calm ? 400 : 2600)]);
        return g.skip();
      }
      await g.wrong(b, false);
      g.say(q.text);
      tip(q.tip);
      // help that would count the answer out loud waits for the right answer
      if (id === "stories" || id === "clock") void q.show?.(board);
      return;
    }
    if (test) results.push({ from: q.from, ok: true });
    g.busy = true;
    b.classList.add("good");
    cheer();
    await q.show?.(board);
    tip(q.done);
    await g.right(b, Promise.all([speak(...(q.doneVoice ?? [])), wait(calm ? 100 : 1500)]));
  }
  restBee(g);
}

/** after the test: how many right, and which games to play next */
function report(results: Array<{ from: string; ok: boolean }>): void {
  const good = results.filter((r) => r.ok).length;
  const again = [...new Set(results.filter((r) => !r.ok).map((r) => r.from))];
  document.getElementById("report")?.remove();
  const box = el("report");
  box.id = "report";
  const names = JSON.parse($("world").dataset.names ?? "{}") as Record<string, string>;
  const name = (id: string) => names[id] ?? id;
  box.innerHTML = `<p><b>${good} out of ${results.length}</b></p>${again.length ? `<p>Play these next:</p><p class="again-list">${again.slice(0, 5).map((x) => `<a href="/games/${x}/">${name(x)}</a>`).join("")}</p>` : "<p>All correct! Wonderful work.</p>"}`;
  document.querySelector(".done-card h2")!.after(box);
}
