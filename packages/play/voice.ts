/**
 * Everything that is spoken comes out of one single player.
 * An iPhone lets a player start by itself only after a tap has started that same player once. With a new player for
 * each clip, a letter that is read out some seconds after the tap stayed silent the first time (Kumaran, 30 December 2026).
 * So: one player, opened by the first tap with a moment of silence, and each clip is fetched before it is needed.
 */
import { muted } from "./mute.ts";

export interface Line { started: Promise<boolean>; ended: Promise<void> }
let el: HTMLAudioElement | null = null;
let line = 0;
let last: Promise<void> | null = null;
const player = () => (el ??= new Audio());

/** a twentieth of a second of silence */
const hushed = () => {
  const n = 400, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer);
  const word = (at: number, s: string) => [...s].forEach((c, i) => (b[at + i] = c.charCodeAt(0)));
  word(0, "RIFF"), v.setUint32(4, 36 + n, true), word(8, "WAVEfmt "), v.setUint32(16, 16, true), v.setUint16(20, 1, true), v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true), v.setUint32(28, 8000, true), v.setUint16(32, 1, true), v.setUint16(34, 8, true), word(36, "data"), v.setUint32(40, n, true);
  return `data:audio/wav;base64,${btoa(String.fromCharCode(...b))}`;
};
const TAPS = ["pointerup", "touchend", "click", "keydown"] as const;
function open(): void {
  if (muted()) return;
  const p = player();
  const good = () => TAPS.forEach((t) => window.removeEventListener(t, open, true));
  if (!p.paused) return good(); // it is speaking already
  p.src = hushed();
  p.play().then(good, () => undefined);
}
if (typeof window !== "undefined") {
  TAPS.forEach((t) => window.addEventListener(t, open, true));
  window.addEventListener("thaenee-mute", () => muted() && hush());
  window.addEventListener("pagehide", () => hush());
}

const clips = new Map<string, Promise<string>>();
/** the clip itself, kept for this visit; if it cannot be fetched, its address, so the player can try */
function load(src: string): Promise<string> {
  let c = clips.get(src);
  if (!c) {
    c = fetch(src)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => new Promise<string>((ok, no) => {
        const f = new FileReader();
        f.onload = () => ok((f.result as string).replace(/^data:[^;,]*/, "data:audio/mpeg"));
        f.onerror = no;
        f.readAsDataURL(b);
      }))
      .catch(() => (clips.delete(src), src));
    if (clips.size > 150) clips.delete(clips.keys().next().value!);
    clips.set(src, c);
  }
  return c;
}
/** fetch clips that will be needed soon */
export function ready(...srcs: Array<string | null>): void {
  if (!muted()) for (const s of srcs) if (s) void load(s);
}

/** Say one clip; it cuts off what is being said. */
export function say(src: string, most = 25000): Line {
  const me = ++line;
  el?.pause();
  const started = (async () => {
    const url = await load(src);
    if (me !== line || muted()) return false;
    const p = player();
    p.src = url;
    for (const again of [150, 0]) {
      try {
        await p.play();
        return me === line;
      } catch {
        if (me !== line || !again) return false;
        await new Promise((r) => window.setTimeout(r, again));
        if (me !== line) return false;
      }
    }
    return false;
  })();
  const ended = started.then((ok) => (ok ? toEnd(most) : undefined));
  last = ended;
  void ended.then(() => last === ended && (last = null));
  return { started, ended };
}
const ENDS = ["ended", "pause", "error", "emptied"] as const;
const toEnd = (most: number) => new Promise<void>((done) => {
  const p = player();
  const end = () => (window.clearTimeout(id), ENDS.forEach((e) => p.removeEventListener(e, end)), done());
  const id = window.setTimeout(end, most);
  ENDS.forEach((e) => p.addEventListener(e, end));
  if (p.paused || p.ended) end();
});
/** what is being said now, if anything */
export const talking = () => last;
export function hush(): void {
  line++;
  el?.pause();
}
/** true as long as nothing else was said or stopped since */
export const spoken = () => line;
