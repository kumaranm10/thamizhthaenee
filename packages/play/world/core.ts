/**
 * The picture menu on the home page of a subject. Two taps: a topic, then a game.
 * It opens where the child stopped, shows the stars won since then, and lets the next game glow. Nothing is locked.
 * What it knows comes from the honey shelf the games already keep (progress.ts), so nothing has to be saved twice.
 */
import { firstPage, levelAfter, levelDone, LEVELS, nextItem, ofLevel, parseSaved, type Item, type Saved, type Topic } from "../journey";
import { muted, setMuted } from "../mute";
import { loadDone, LEVEL_KEY, parseShelf, WORLD_KEY } from "../progress";
import { keyOf, mine, PLAYERS, setWho, who, type Player } from "../who";
import { acts, burst, calm, cell, go, GROW, grid, grow, items, K, L, note, pages, shootingStar, total, doneCount, tune, type World } from "./kit";

interface Words {
  title: string; pick: string; game: string; back: string; hello: string; hellos: string; next: string; won: string; all: string; whole: string;
  sound: string; who: string; level: string; levels: Record<string, string>; ages: Record<string, string>; up: string; players: string[];
}
interface Data { topics: Topic[]; voice: boolean; levels: boolean; shelf: string; last: string; t: Words }
type View = "topics" | "games" | "level" | "who";
const FACES = ["🐻", "🐰", "🐱", "🐘"];
const $ = (id: string) => document.getElementById(id)!;

export function start(world: World): void {
  const root = $("games");
  const D = JSON.parse($("w-data").textContent!) as Data;
  const t = D.t;
  K.topics = D.topics;
  let view: View = "topics";
  let saved: Saved = { seen: [], opened: [], cheered: [] };
  let talk = "";
  let last: string | null = null;
  let flight = 0; // a newer tap ends the waiting of an older one
  const later: number[] = [];

  /* ---- Thaenee speaks: a child of five cannot read her words. clips: /audio/menu/ (tools/voices.py) ---- */
  let voice: HTMLAudioElement | undefined;
  let line = 0;
  function speak(...ids: string[]): void {
    const me = ++line;
    voice?.pause();
    if (!D.voice || muted() || document.hidden) return;
    const [id, ...rest] = ids.map((x) => `menu/${x}`);
    if (!id) return;
    voice = new Audio(`/audio/${id}.mp3`);
    voice.addEventListener("ended", () => me === line && rest.length && speak(...rest.map((x) => x.slice(5))));
    void voice.play().catch(() => undefined); // before the first tap a browser may refuse: then she only shows it
  }
  window.addEventListener("pagehide", () => voice?.pause());

  /* ---- what is kept on the device ---- */
  const read = (k: string) => {
    try {
      return localStorage.getItem(mine(k));
    } catch {
      return null;
    }
  };
  const keep = (k: string, v: string) => {
    try {
      localStorage.setItem(mine(k), v);
    } catch {
      /* storage is off: the menu still works for this visit */
    }
  };
  const save = () => keep(WORLD_KEY, JSON.stringify(saved));
  const finished = () => new Set([...Object.keys(parseShelf(read(D.shelf))), ...loadDone(), ...saved.opened]);

  /** reads everything again: at the start, after another child was chosen, and when the page comes back from a game */
  function load(first = false): void {
    for (const x of later.splice(0)) window.clearTimeout(x);
    // more than one child uses this device: ask who it is, once for each visit
    if (first && several() && !asked()) {
      turn("who");
      return speak("who");
    }
    const old = parseSaved(read(WORLD_KEY));
    saved = old ?? { seen: [], opened: [], cheered: [] };
    last = read(D.last);
    K.level = D.levels ? (read(LEVEL_KEY) ?? "") : "";
    const now = finished();
    const known = K.topics.flatMap((x) => x.items).map((i) => i.id);
    // stars won since the menu was last seen; the first time, only the game played last
    const fresh = known.filter((id) => now.has(id) && (old ? !saved.seen.includes(id) : id === last));
    K.done = new Set([...now].filter((id) => !fresh.includes(id)));
    saved.seen = known.filter((id) => now.has(id));
    save();
    K.next = nextItem(K.topics, now, K.level, last);
    talk = "";
    K.enter = true;
    if (D.levels && read(LEVEL_KEY) === null && !last) {
      view = "level";
      K.topic = -1;
      draw();
      return speak("level");
    }
    const show = fresh.at(-1) ?? (last ? (K.next?.id ?? last) : undefined);
    const at = K.topics.findIndex((x) => x.items.some((i) => i.id === show));
    if (at < 0) {
      view = "topics";
      K.topic = -1;
      return draw();
    }
    open(at, fresh.length ? K.topics[at]!.items.find((i) => i.id === show) : K.next);
    if (!fresh.length) {
      say(K.next ? t.hello : t.whole);
      return K.next ? speak("hello", "next") : speak("whole");
    }
    for (const id of fresh.slice(0, -1)) K.done.add(id);
    later.push(window.setTimeout(() => cheer(fresh.at(-1)!), calm.matches ? 0 : 1300));
  }

  const several = () => PLAYERS.some((w) => w && [D.shelf, D.last, LEVEL_KEY].some((k) => raw(keyOf(k, w)) !== null));
  const asked = () => {
    try {
      const was = sessionStorage.getItem("thaenee-asked");
      sessionStorage.setItem("thaenee-asked", "1");
      return !!was;
    } catch {
      return true;
    }
  };

  /** the star of a finished game flies in, and something grows */
  function cheer(id: string): void {
    K.done.add(id);
    K.fresh = items().findIndex((i) => i.id === id);
    draw();
    const c = root.querySelector<HTMLElement>(`[data-k="g${K.fresh}"]`);
    // for a moment only the new star and what has grown are bright
    c?.classList.add("w-new");
    root.classList.add("w-cheer");
    later.push(window.setTimeout(() => root.classList.remove("w-cheer"), 1900));
    K.fresh = -1;
    if (c) burst(world.burst, +c.dataset.x!, +c.dataset.y!);
    if (world.id === "kolam") shootingStar();
    const whole = doneCount() === total();
    say(whole ? t.all : t.won);
    tune();
    speak(whole ? "all" : "won");
    if (whole) party();
    if (!K.level || !levelDone(K.topics, K.done, K.level) || saved.cheered.includes(K.level)) return void later.push(window.setTimeout(() => (K.next ? show(K.next) : say(t.whole)), 2600));
    // a whole level is finished: on to the next one, all by itself
    saved.cheered.push(K.level);
    save();
    const up = levelAfter(K.level), more = !!up && ofLevel(K.topics, up).length > 0;
    if (more) setLevel(up!);
    later.push(window.setTimeout(() => {
      party();
      if (!more) return say(t.whole), speak("whole");
      home();
      say(t.up.replace("{}", t.levels[up!]!));
      speak(`up-${up}`, "next");
    }, 2600));
  }
  const party = () => {
    loop();
    tune();
    for (let i = 0; i < 4; i++) burst(world.burst, L.A.x + (L.A.w * (i + 0.5)) / 4, L.A.y + L.A.h * 0.7);
  };
  /** turn to the screen with this game, if it is in another part of the topic */
  function show(i: Item): void {
    const at = pages().findIndex((p) => p.includes(i));
    if (view === "games" && at < 0) home(); // it waits in another topic: back to the topics, where that one glows
    speak("next");
    if (view !== "games" || at < 0) return say(t.next);
    if (at !== K.page) {
      K.page = at;
      K.enter = true;
      draw();
    }
    say(t.next);
  }
  function setLevel(l: string): void {
    K.level = l;
    keep(LEVEL_KEY, l);
    K.next = nextItem(K.topics, K.done, l, null);
    window.dispatchEvent(new Event("thaenee-level"));
  }

  /* ---- going from one screen to another ---- */
  function open(k: number, item?: Item): void {
    view = "games";
    K.topic = k;
    K.page = firstPage(pages(), K.level, item && K.topics[k]!.items.includes(item) ? item : undefined);
    K.enter = true;
    talk = "";
    draw();
  }
  function home(): void {
    view = "topics";
    K.topic = -1;
    K.enter = true;
    talk = "";
    draw();
  }
  const turn = (v: View) => {
    view = v;
    K.topic = -1;
    K.enter = true;
    talk = "";
    draw();
  };
  const push = () => {
    try {
      history.pushState({ world: K.topic }, "");
    } catch {
      /* inside a frame that forbids it */
    }
  };
  go.topic = (k) => {
    note(3);
    note(7, 0.1);
    open(k, K.next);
    push();
    speak(`t-${K.topics[k]!.id}`, K.next && pages()[K.page]!.includes(K.next) ? "next" : "game");
  };
  window.addEventListener("popstate", (e) => {
    const k = (e.state as { world?: number } | null)?.world;
    if (location.hash && location.hash !== "#games" && k === undefined) return;
    if (typeof k === "number" && k >= 0 && k < K.topics.length) open(k, K.next);
    else if (view !== "topics") home();
  });
  const back = () => {
    note(3);
    if (view === "games" && (history.state as { world?: number } | null)?.world === K.topic) history.back();
    else home();
  };

  /* ---- drawing ---- */
  const levelsHere = () => (D.levels ? LEVELS.filter((l) => ofLevel(K.topics, l).length) : []);
  function area(): void {
    const W = root.clientWidth, H = root.clientHeight, small = Math.min(W, H) < 600, side = small && W > H, foot = small && !side, short = H < 580;
    const links = view === "topics", fh = side ? 0 : foot ? (short ? 144 : 190) - (links ? 0 : 58) : 128, bw = side ? 96 : foot ? (short ? 76 : 100) : 138, bh = bw * 1.235;
    Object.assign(L, { W, H, small, side, foot, low: foot || H > W, bw });
    L.A = side ? { x: 168, y: 62, w: W - 168 - 140, h: H - 68 } : { x: 10, y: 80, w: W - 20, h: H - 80 - fh };
    if (view === "topics" && levelsHere().length && foot) (L.A.y += 48), (L.A.h -= 48);
    if (view === "games" && pages().length > 1) {
      if (L.low) L.A.h -= 66;
      else if (side) L.A.w -= 58;
      else (L.A.x += 84), (L.A.w -= 168);
    }
    L.rest = side ? [38, H - bh - 10] : foot ? [short ? 20 : 28, H - fh + (short ? 2 : 8)] : [38, H - bh - 14];
  }
  const button = (cls: string, label: string, f: () => void, inside: string, more = "") => `<button type="button" class="${cls}" aria-label="${label}" data-a="${acts.push(f) - 1}" ${more}>${inside}</button>`;
  const arrow = '<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M26 15H5M14 5L4 15l10 10"/></svg>';

  /** three or four big hexagons to choose from: the level, or who is playing */
  function choice(): string {
    const four = view === "who", list = four ? PLAYERS.map((_, i) => i) : levelsHere().map((_, i) => i);
    const g = grid(list.length, { ...L.A, y: L.A.y + 10, h: L.A.h - 20 }, { sx: 1.1, rk: 1.02, max: 210 });
    return g.at.map((p, i) => {
      if (four) {
        const w = PLAYERS[i]!, n = Object.keys(parseShelf(raw(keyOf(D.shelf, w)))).length, now = w === who();
        return cell(`c${i}`, p, g.w, { name: t.players[i]!, rim: now ? "#ffd44f" : "#fff", face: ["#8a5a34", "#b8326a", "#2f62b8", "#5a6b7a"][i]!, fs: g.w * 0.13, art: FACES[i]!, cls: `w-disc ${K.enter ? "w-pop" : ""}`, st: `animation-delay:${i * 70}ms;`, tap: () => choose(w), over: n ? `<span class="w-count">⭐ ${n}</span>` : "", label: `${t.players[i]}${n ? `, ⭐ ${n}` : ""}` });
      }
      const l = levelsHere()[i]!;
      return cell(`c${i}`, p, g.w, { name: t.levels[l]!, label: `${t.ages[l]}, ${t.levels[l]}`, rim: "#fff", face: { "1": "#2f8f4c", "2": "#1f6f9c", "3": "#7a3fb0" }[l]!, fs: g.w * 0.15, art: `<g transform="scale(2.500)">${GROW[l]}</g>`, cls: K.enter ? "w-pop" : "", st: `animation-delay:${i * 70}ms;`, over: `<span class="w-count">${t.ages[l]}</span>`, tap: () => { note(4 + i); setLevel(l); home(); speak("pick"); } });
    }).join("");
  }
  const raw = (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  const choose = (w: Player) => {
    setWho(w);
    note(5);
    load();
    window.dispatchEvent(new Event("thaenee-who"));
  };

  function chips(): string {
    return levelsHere().map((l) => {
      const all = ofLevel(K.topics, l), n = all.filter((i) => K.done.has(i.id)).length;
      return button("w-chip", `${t.levels[l]}, ${n} / ${all.length}`, () => { note(4); setLevel(K.level === l ? "" : l); K.enter = false; talk = ""; draw(); }, `${grow(l)}<span><b><s>Level </s>${l}</b><i><u style="width:${(100 * n) / all.length}%"></u></i></span>`, `aria-pressed="${K.level === l}"`);
    }).join("");
  }
  /** one button for each screen of a big topic */
  function pager(): string {
    const ps = pages(), n = ps.length, gap = 64;
    if (n < 2) return "";
    return ps.map((p, i) => {
      const l = p[0]!.level, x = L.low ? L.W / 2 + (i - (n - 1) / 2) * gap : L.side ? L.A.x + L.A.w + 32 : L.W - 58, y = L.low ? L.A.y + L.A.h + 36 : L.A.y + L.A.h / 2 + (i - (n - 1) / 2) * gap;
      const all = p.every((q) => K.done.has(q.id));
      return button("w-page", `${l ? t.levels[l] : i + 1}`, () => { note(4 + i); K.page = i; K.enter = true; talk = ""; draw(); }, `${l ? grow(l) : i + 1}${all ? '<em aria-hidden="true">⭐</em>' : ""}`, `aria-pressed="${K.page === i}" data-k="p${i}" style="transform:translate(${x - 28}px,${y - 28}px)"`);
    }).join("");
  }
  /** pictures that are copies of something further down the page */
  function copies(): void {
    root.querySelectorAll<HTMLElement>("[data-copy]").forEach((e) => {
      const from = document.querySelector(e.dataset.copy!);
      if (from) e.append(from.cloneNode(true));
    });
  }
  let shown = "";
  function draw(): void {
    const f = document.activeElement instanceof HTMLElement && root.contains(document.activeElement) ? (document.activeElement.dataset.k ?? "") : null;
    area();
    if (!L.W || !L.H) return;
    acts.length = 0;
    const deep = view === "games";
    root.className = `wm w-ready w-is-${world.id}${deep ? " w-deep" : ""}`;
    // back buttons, the stage and the texts; the scenes only when their size changed, so clouds and waves do not jump
    $("w-stage").innerHTML = view === "games" ? world.games() : view === "topics" ? world.topics() : choice();
    copies();
    const key = [L.W, L.H, L.A.y, L.A.h, L.A.w].join();
    if (key !== shown) {
      $("w-bg").innerHTML = world.bg();
      $("w-night").innerHTML = world.night();
      shown = key;
    }
    const line = talk || (view === "level" ? t.level : view === "who" ? t.who : deep ? t.game : t.pick), top = view === "topics";
    const at = PLAYERS.indexOf(who());
    $("w-ui").innerHTML = `<div class="w-top">${top || view === "level" ? "" : button("w-round", t.back, view === "games" ? back : () => load(), arrow, 'data-k="back"')}<p class="w-title">${deep ? K.topics[K.topic]!.name : t.title}</p>${top && !L.foot && levelsHere().length ? `<div class="w-chips" role="group">${chips()}</div>` : ""}<span class="w-right">${deep ? "" : button("w-round w-face", t.who, () => { note(5); if (view === "who") return load(); turn("who"); speak("who"); }, FACES[at] ?? FACES[0]!, `aria-pressed="${view === "who"}" data-k="who"`)}${button("w-round w-white", t.sound, () => { setMuted(!muted()); note(5); }, `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="#2b1a4a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8h5l8 6V6l-8 6z" fill="#2b1a4a"/>${muted() ? '<path d="m22 12 7 8M29 12l-7 8"/>' : '<path d="M22 11q4 5 0 10M26 7q7 9 0 18"/>'}</svg>`, `aria-pressed="${!muted()}" data-k="sound"`)}</span></div>${top && L.foot && levelsHere().length ? `<div class="w-row"><div class="w-chips" role="group">${chips()}</div></div>` : ""}${deep ? pager() : ""}`;
    const bh = L.bw * 1.235, bub = $("w-say"), tam = /[\u0b80-\u0bff]/.test(line);
    bub.style.cssText = L.side ? `left:12px;width:146px;top:74px;font-size:${tam ? 14 : 17}px;padding:8px 14px 5px` : L.foot ? `left:${L.bw + (L.H < 580 ? 26 : 38)}px;right:12px;top:${L.rest[1] + (L.H < 580 ? 0 : bh * 0.16)}px;${L.H < 580 ? `font-size:${tam ? 14 : 16}px;padding:8px 14px 5px` : ""}` : `left:${L.bw + 58}px;bottom:34px;max-width:${Math.max(210, L.W - L.bw - 460)}px`;
    if (bub.textContent !== line) bub.textContent = line;
    $("w-links").hidden = !top;
    // the mixed test is for the last level
    root.querySelectorAll<HTMLElement>('#w-links a[href*="challenge"]').forEach((a) => (a.hidden = !!K.level && K.level !== "3"));
    $("w-links").className = `w-links ${L.foot ? "w-foot" : L.side ? "w-col" : ""}`;
    const bee = $("w-bee");
    bee.style.width = `${L.bw}px`;
    beeTo(...L.rest);
    if (f !== null) (root.querySelector<HTMLElement>(`[data-k="${f}"]`) ?? root.querySelector<HTMLElement>("#w-stage a, #w-stage button"))?.focus({ preventScroll: true });
    K.enter = false;
  }
  function say(s: string): void {
    talk = s;
    $("w-say").textContent = s;
  }

  /* ---- Thaenee ---- */
  const beeTo = (x: number, y: number) => ($("w-bee").style.transform = `translate(${x}px,${y}px)`);
  const overTo = (e: HTMLElement) => beeTo(Math.min(L.W - L.bw - 4, +e.dataset.x! + e.offsetWidth * 0.12), Math.max(4, +e.dataset.y! - e.offsetHeight * 0.5 - L.bw * 0.55));
  const loop = () => !calm.matches && $("w-bee").firstElementChild!.animate([{ transform: "none" }, { transform: "translateY(-30px) rotate(180deg)" }, { transform: "rotate(360deg)" }], { duration: 700 });
  $("w-bee").addEventListener("click", () => {
    loop();
    note(6);
    note(9, 0.1);
    if (!K.next) return say(t.whole);
    if (view === "games" || view === "topics") show(K.next);
  });
  // while nobody taps, she now and then flies to the next game and points at it
  let idle = 0;
  const point = () => {
    const g = root.querySelector<HTMLElement>(".w-glow")?.closest<HTMLElement>(".w-cell");
    if (!g || calm.matches || document.hidden || scrollY > L.H * 0.6) return;
    overTo(g);
    if (view === "games") say(t.next);
    if (idle < 40) speak("next"); // said a few times, then she only points
    g.firstElementChild!.animate([{ transform: "none" }, { transform: "scale(1.09)" }, { transform: "none" }], { duration: 700, delay: 420, iterations: 2 });
    later.push(window.setTimeout(() => beeTo(...L.rest), 2300));
  };
  window.setInterval(() => ++idle % 9 === 0 && point(), 1000);
  root.addEventListener("pointermove", () => { idle = 0; }, { passive: true });

  root.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-a], a.w-cell");
    if (!b) return;
    idle = 0;
    // the child leads: whatever she was about to do by herself is off
    for (const x of later.splice(0)) window.clearTimeout(x);
    root.classList.remove("w-cheer");
    beeTo(...L.rest);
    const me = ++flight, game = b instanceof HTMLAnchorElement ? b : null;
    if (game) {
      const m = e as MouseEvent;
      if (m.ctrlKey || m.metaKey || m.shiftKey || m.button) return;
      const it = items()[+b.dataset.k!.slice(1)];
      if (it?.page && !saved.opened.includes(it.id)) saved.opened.push(it.id), save();
      note(4);
      note(7, 0.12);
      if (calm.matches) return;
      // the link opens by itself, at once: some browsers inside apps refuse a page that a script opens after a wait
      overTo(b);
      b.classList.add("w-going");
      later.push(window.setTimeout(() => { b.classList.remove("w-going"); beeTo(...L.rest); }, 4000));
      return;
    }
    const f = acts[+b.dataset.a!]!;
    if (!b.dataset.x || calm.matches) return f();
    overTo(b);
    note(1);
    window.setTimeout(() => me === flight && f(), 330);
  });
  window.addEventListener("thaenee-mute", () => { K.enter = false; draw(); });
  let size = "";
  new ResizeObserver(() => {
    const s = `${root.clientWidth}x${root.clientHeight}`;
    if (size && s !== size) (K.enter = false), draw();
    size = s;
  }).observe(root);
  // the level buttons in the list below, and this menu, follow each other
  window.addEventListener("thaenee-level-list", () => {
    K.level = read(LEVEL_KEY) ?? "";
    K.next = nextItem(K.topics, K.done, K.level, null);
    if (view === "level") view = "topics";
    draw();
  });
  // back from a game with the back button of the browser: the page was kept, so look again
  window.addEventListener("pageshow", (e) => (e as PageTransitionEvent).persisted && load());
  load(true);
}
