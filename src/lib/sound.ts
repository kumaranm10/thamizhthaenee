/** Letter clips (recorded voice) plus small synthesized cues. No sound files for the cues. */

const cache = new Map<string, HTMLAudioElement>();
let ctx: AudioContext | null = null;

export function playClip(src: string | null): Promise<void> {
  if (!src) return Promise.resolve();
  let el = cache.get(src);
  if (!el) {
    el = new Audio(src);
    el.preload = "auto";
    cache.set(src, el);
  }
  el.currentTime = 0;
  return el.play().catch(() => undefined);
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, gain: number): void {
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
