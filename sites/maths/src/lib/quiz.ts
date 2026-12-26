/** Tap-the-answer games: a picture on the board, cards below. In a test, every question gets one try. */
import { $, calm, el, game, speak, wait } from "@thaenee/play/stage.ts";
import { cheer } from "@thaenee/play/sound.ts";
import { restBee } from "./place";
import type { Q } from "./questions";

export function quiz(id: string, rounds: number, make: (n: number) => Q, test = false): void {
  const board = $("board");
  const answers = $("answers");
  let q: Q;
  let results: Array<{ from: string; ok: boolean }> = [];
  const g = game({
    id,
    rounds,
    start: () => undefined,
    round(n) {
      if (n === 0) results = [];
      q = make(n);
      board.innerHTML = `${q.art}<p class="tip"></p>`;
      answers.className = `answers play${q.words ? " words" : q.options.some((t) => t.replace(/<[^>]*>/g, "").length > 4) ? " long" : ""}`;
      answers.replaceChildren(...q.options.map((t, i) => {
        const b = el("pick num-card", t, "button");
        if (i === q.right) b.dataset.ok = "1";
        b.addEventListener("click", () => void answer(b, i));
        return b;
      }));
      ask(test && n === 0);
    },
    ask,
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
  const name = (id: string) => document.querySelector(`#games-menu [data-game="${id}"] span`)?.textContent ?? id;
  box.innerHTML = `<p><b>${good} out of ${results.length}</b></p>${again.length ? `<p>Play these next:</p><p class="again-list">${again.map((x) => `<a href="/games/${x}/">${name(x)}</a>`).join("")}</p>` : "<p>All correct! You are ready for Primary 2 maths.</p>"}`;
  document.querySelector(".done-card h2")!.after(box);
}
