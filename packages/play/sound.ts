/** Letter clips (recorded voice) plus small synthesized cues. No sound files for the cues. */
import { muted } from "./mute.ts";

const cache = new Map<string, HTMLAudioElement>();
let ctx: AudioContext | null = null;

let current: HTMLAudioElement | null = null;
if (typeof window !== "undefined") window.addEventListener("thaenee-mute", () => muted() && current?.pause());

/** Play a letter once the one being spoken has finished, so two letters never talk over each other. */
export function playNext(src: string | null): void {
  if (current && !current.paused && !current.ended) {
    const waiting = current;
    waiting.addEventListener("ended", () => current === waiting && void playClip(src), { once: true });
  } else void playClip(src);
}

export function playClip(src: string | null): Promise<void> {
  if (!src || muted()) return Promise.resolve();
  let el = cache.get(src);
  if (!el) {
    el = new Audio(src);
    el.preload = "auto";
    cache.set(src, el);
  }
  if (current && current !== el) current.pause();
  current = el;
  el.currentTime = 0;
  return el.play().catch(() => undefined);
}

/** Play a clip and wait until it has been heard to the end (or was stopped, muted or cannot play). */
export async function playWhole(src: string | null, most = 3000): Promise<void> {
  if (!src || muted()) return;
  await playClip(src);
  const el = cache.get(src)!;
  if (el.paused) return;
  await new Promise<void>((done) => {
    const end = () => (window.clearTimeout(id), el.removeEventListener("ended", end), el.removeEventListener("pause", end), done());
    const id = window.setTimeout(end, most);
    el.addEventListener("ended", end), el.addEventListener("pause", end);
  });
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain: number): void {
  if (muted()) return;
  if (!ctx) ctx = new AudioContext();
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A bright two-note "ding" for a right answer. */
export function cheer(): void {
  try {
    tone(880, 0, 0.18, "sine", 0.25);
    tone(1320, 0.12, 0.3, "sine", 0.22);
  } catch {
    /* audio not available */
  }
}

/** A soft low hum for "try again". Never harsh. */
export function oops(): void {
  try {
    tone(220, 0, 0.22, "triangle", 0.12);
  } catch {
    /* audio not available */
  }
}

/** A short rising run for finishing a game. */
export function fanfare(): void {
  try {
    [660, 784, 988, 1320].forEach((f, i) => tone(f, i * 0.12, 0.25, "sine", 0.2));
  } catch {
    /* audio not available */
  }
}

function sweep(from: number, to: number, start: number, dur: number, type: OscillatorType, gain: number, wobble = 0): void {
  if (muted()) return;
  if (!ctx) ctx = new AudioContext();
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  if (wobble) {
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.frequency.value = 18;
    lg.gain.value = wobble;
    lfo.connect(lg).connect(osc.frequency);
    lfo.start(t0);
    lfo.stop(t0 + dur + 0.05);
  }
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A bee's buzz as Thenee zooms in. */
export function buzz(): void {
  try {
    sweep(170, 240, 0, 0.45, "sawtooth", 0.05, 25);
  } catch {
    /* audio not available */
  }
}

/** A cartoon "boing" for the poke. */
export function boing(): void {
  try {
    sweep(180, 620, 0, 0.12, "sine", 0.25);
    sweep(620, 160, 0.12, 0.35, "sine", 0.2, 40);
  } catch {
    /* audio not available */
  }
}

/** A soft rising "glug" while the honey pours into the jar. */
export function pour(): void {
  try {
    [0, 0.16, 0.32, 0.48].forEach((s, i) => sweep(300 + i * 60, 520 + i * 60, s, 0.12, "sine", 0.12));
  } catch {
    /* audio not available */
  }
}

/** A burst of filtered noise: a balloon going bang. */
export function bang(): void {
  if (muted()) return;
  try {
    if (!ctx) ctx = new AudioContext();
    const len = Math.floor(ctx.sampleRate * 0.18);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    g.gain.value = 0.3;
    src.buffer = buf;
    src.connect(g).connect(ctx.destination);
    src.start();
  } catch {
    /* audio not available */
  }
}

/** Rubbery squeaks: tying a knot in a balloon, or one being blown up too far. */
export function squeak(n = 2): void {
  try {
    for (let i = 0; i < n; i++) sweep(700 + i * 130, 1150 + i * 150, i * 0.13, 0.1, "triangle", 0.1);
  } catch {
    /* audio not available */
  }
}

/** Slide whistle, up for a lift-off and down for a flop. */
export function slide(up = true, dur = 1.2): void {
  try {
    sweep(up ? 300 : 1100, up ? 1300 : 220, 0, dur, "sine", 0.14, 8);
  } catch {
    /* audio not available */
  }
}

/** A small silly burp. */
export function burp(): void {
  try {
    sweep(130, 75, 0, 0.38, "sawtooth", 0.1, 30);
  } catch {
    /* audio not available */
  }
}

/** Squelchy squish: jumping on a mango. */
export function squish(): void {
  try {
    sweep(420, 130, 0, 0.16, "sine", 0.2, 60);
  } catch {
    /* audio not available */
  }
}

/** Slurping the last of the juice through a straw. */
export function slurp(dur = 1.4): void {
  try {
    sweep(260, 900, 0, dur, "triangle", 0.07, 140);
  } catch {
    /* audio not available */
  }
}

/** Cheeky monkey giggle: ee-ee-ee! */
export function giggle(): void {
  try {
    for (let i = 0; i < 4; i++) sweep(780, 1180, i * 0.12, 0.08, "square", 0.035);
  } catch {
    /* audio not available */
  }
}
