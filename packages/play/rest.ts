/** After about 20 minutes of games the bee yawns: once, then the clock starts again. Kept for this tab only. */
const REST = 20 * 60000;
const PAUSE = 10 * 60000;
/** `atEnd` false: a game begins, only note the time */
export function restTime(atEnd = true, now = Date.now()): boolean {
  try {
    const [from, last] = (sessionStorage.getItem("thaenee-rest-v1") ?? "").split(",").map(Number);
    const fresh = !from || !last || now - last > PAUSE; // came back after a break
    const tired = atEnd && !fresh && now - from! >= REST;
    sessionStorage.setItem("thaenee-rest-v1", `${fresh || tired ? now : from},${now}`);
    return tired;
  } catch {
    return false;
  }
}
