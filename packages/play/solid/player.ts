/** Runs a lesson on the page made by LessonPage.astro: one step after the other, with the voice, the board and big buttons. */
import { loadDone, saveDone } from "../progress.ts";
import { fanfare } from "../sound.ts";
import { calm, speak, wait } from "../stage.ts";
import { board, type Scene } from "./solid.ts";

const $ = (id: string) => document.getElementById(id)!;
export function play(scenes: Record<string, Scene>): void {
  const steps = JSON.parse($("steps").textContent!) as string[], player = $("player"), id = player.dataset.id!, scene = scenes[id]!;
  const dots = [...$("dots").querySelectorAll("button")];
  $("screen").style.background = `linear-gradient(${scene.sky[0]}, ${scene.sky[1]})`;
  const view = board($("show") as HTMLCanvasElement, scene, calm);
  view.show(0, true);
  // letters on the board need the font of the site
  void document.fonts.ready.then(() => view.again());
  let at = 0;
  let turn = 0; // a newer step ends the waiting of an older one
  let playing = false;
  const paint = () => {
    $("line").textContent = steps[at]!;
    dots.forEach((d, i) => { d.toggleAttribute("aria-current", i === at); d.classList.toggle("seen", i < at); });
    ($("prev") as HTMLButtonElement).disabled = at === 0;
    ($("next") as HTMLButtonElement).disabled = at === steps.length - 1;
    player.classList.toggle("on", playing);
    $("hold").setAttribute("aria-label", playing ? "Stop" : "Play");
  };
  /** shows step n; when playing, waits for the voice and the picture and goes on */
  async function run(n: number, go: boolean) {
    const me = ++turn;
    // going back or jumping: first put everything where the step before had left it
    if (n !== at + 1) view.show(Math.max(0, n - 1), true);
    at = n;
    playing = go;
    if (!player.classList.contains("begun") && player.getBoundingClientRect().bottom > innerHeight) player.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    player.classList.add("begun");
    view.show(n, n === 0);
    paint();
    await Promise.all([speak(`show/${id}-${n}`), wait(5200)]);
    if (me !== turn) return;
    if (n === steps.length - 1) {
      // seen to the end: a star in the picture menu
      if (playing) fanfare();
      playing = false;
      paint();
      $("after").classList.add("ready");
      saveDone(loadDone().add(`watch/${id}`));
      return;
    }
    if (!playing) return;
    await wait(700);
    if (me === turn && playing) void run(n + 1, true);
  }
  const stop = () => { turn++; playing = false; void speak(); paint(); };
  const begin = () => { $("screen").querySelector("#go")?.remove(); $("screen").querySelector("#still")?.remove(); };
  $("go").addEventListener("click", () => { begin(); void run(0, true); $("hold").focus({ preventScroll: true }); });
  $("hold").addEventListener("click", () => { begin(); playing ? stop() : void run(at === steps.length - 1 ? 0 : at, true); });
  $("prev").addEventListener("click", () => { begin(); void run(Math.max(0, at - 1), playing); });
  $("next").addEventListener("click", () => { begin(); void run(Math.min(steps.length - 1, at + 1), playing); });
  $("hear").addEventListener("click", () => { begin(); void run(at, playing); });
  dots.forEach((d, i) => d.addEventListener("click", () => { begin(); void run(i, playing); }));
  // nothing plays on in a hidden tab, and nothing is drawn where nobody looks
  document.addEventListener("visibilitychange", () => document.hidden && playing && stop());
  new IntersectionObserver((e) => view.rest(!e.at(-1)!.isIntersecting)).observe(player);
}
