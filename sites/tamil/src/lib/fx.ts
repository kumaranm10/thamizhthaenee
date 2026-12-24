/** Small celebration effects. Skipped when the user prefers reduced motion. */

const COLORS = ["#f5a623", "#e94e77", "#4c9a2a", "#3b82f6", "#a855f7", "#facc15"];

export const reducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Burst of confetti at (x, y), in the container's own coordinates. */
export function confetti(container: HTMLElement, x: number, y: number, count = 16): void {
  if (reducedMotion()) return;
  for (let i = 0; i < count; i++) {
    const bit = document.createElement("span");
    const size = 6 + Math.random() * 6;
    bit.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size * 0.6}px;background:${
      COLORS[i % COLORS.length]
    };border-radius:2px;pointer-events:none;z-index:20`;
    container.appendChild(bit);
    const angle = Math.random() * Math.PI * 2;
    const dist = 50 + Math.random() * 70;
    bit
      .animate(
        [
          { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
          {
            transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist + 40}px) rotate(${Math.random() * 540}deg)`,
            opacity: 0,
          },
        ],
        { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.2,.7,.4,1)" },
      )
      .finished.then(() => bit.remove(), () => bit.remove());
  }
}

/** Runs step(dt in seconds) every frame until the returned stop() is called. */
export function loop(step: (dt: number) => void): () => void {
  let last = performance.now();
  let id = 0;
  let running = true;
  const frame = (now: number) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); // cap so a background tab doesn't jump
    last = now;
    step(dt);
    id = requestAnimationFrame(frame);
  };
  id = requestAnimationFrame(frame);
  return () => {
    running = false;
    cancelAnimationFrame(id);
  };
}

/** Shrink a letter that is wider than its box (ஔ, நௌ, கொ on small phones). Call after setting the text. */
export function fitText(el: HTMLElement, box: HTMLElement = el): void {
  // measured too early, the letter is in a stand-in font: measure again once ours is here
  if (document.fonts && document.fonts.status !== "loaded") void document.fonts.ready.then(() => el.isConnected && fitText(el, box));
  el.style.fontSize = "";
  const range = document.createRange();
  range.selectNodeContents(el);
  const scale = box.getBoundingClientRect().width / (box.offsetWidth || 1) || 1; // ignore a running "pop"
  const need = range.getBoundingClientRect().width / scale;
  const room = box.clientWidth - 10;
  if (need > room && room > 0) el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * room) / need}px`;
}
