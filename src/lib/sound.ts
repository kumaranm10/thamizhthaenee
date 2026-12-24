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
