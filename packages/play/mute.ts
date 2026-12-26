/** Sound on or off, remembered in this browser only. */
const KEY = "thaenee-mute-v1";
let off = false;
try {
  off = localStorage.getItem(KEY) === "1";
} catch {
  /* private window: sound simply starts on */
}
export const muted = (): boolean => off;
export function setMuted(v: boolean): void {
  off = v;
  try {
    localStorage.setItem(KEY, v ? "1" : "0");
  } catch {
    /* nothing to remember */
  }
  window.dispatchEvent(new CustomEvent("thaenee-mute", { detail: v }));
}
