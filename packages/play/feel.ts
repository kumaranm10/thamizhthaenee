/** A name next to the icon you point at ([data-tip]), and a sign on the link you have chosen. See feel.css. */
const bubble = document.createElement("span");
bubble.className = "tip-bubble";
bubble.setAttribute("aria-hidden", "true"); // every icon has its own label for screen readers
let timer = 0;
let on: HTMLElement | null = null;
const hide = () => {
  window.clearTimeout(timer);
  bubble.classList.remove("on");
  on = null;
};
function show(e: HTMLElement) {
  on = e;
  bubble.textContent = e.dataset.tip!;
  (e.closest("dialog") ?? document.fullscreenElement ?? document.body).append(bubble); // a dialog lies above the page
  const r = e.getBoundingClientRect();
  const x = Math.max(6, Math.min(window.innerWidth - bubble.offsetWidth - 6, r.left + (r.width - bubble.offsetWidth) / 2));
  const below = r.bottom + 10 + bubble.offsetHeight < window.innerHeight;
  bubble.style.transform = `translate(${x}px, ${below ? r.bottom + 10 : r.top - bubble.offsetHeight - 10}px)`;
  bubble.classList.add("on");
}
let keys = false; // only somebody who uses the keyboard needs the name on focus
document.addEventListener("keydown", () => { keys = true; }, true);
document.addEventListener("pointerdown", () => { keys = false; }, true);
const tip = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>("[data-tip]") : null);
document.addEventListener("pointerover", (e) => {
  const t = tip(e.target);
  if (t === on) return;
  hide();
  if (t && e.pointerType === "mouse") timer = window.setTimeout(() => show(t), 180);
});
document.addEventListener("focusin", (e) => {
  const t = tip(e.target);
  hide();
  if (keys && t?.matches(":focus-visible")) show(t);
});
for (const k of ["focusout", "pointerdown", "keydown"]) document.addEventListener(k, hide);
document.addEventListener("scroll", hide, { passive: true, capture: true });

const clear = () => document.querySelectorAll(".is-going").forEach((e) => e.classList.remove("is-going"));
document.addEventListener("click", (e) => {
  const a = e.target instanceof Element ? e.target.closest("a") : null;
  if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.target === "_blank" || !/^http/.test(a.protocol)) return;
  if (a.pathname === location.pathname && a.origin === location.origin) return; // stays on this page
  clear();
  if (getComputedStyle(a).position === "static") a.style.position = "relative"; // the ring is laid round it
  a.classList.add("is-going");
});
window.addEventListener("pageshow", clear); // back again: nothing is chosen

// a bee that nobody can see does not flap: the phone keeps its power for the page in view
if ("IntersectionObserver" in window) {
  const eye = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("asleep", !e.isIntersecting)), { rootMargin: "80px" });
  document.querySelectorAll(".bee-svg").forEach((b) => eye.observe(b));
}
