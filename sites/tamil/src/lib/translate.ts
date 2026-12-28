/** Puts the small English lines into the page and takes them out again. Texts that a game changes later are followed too. */
import WORDS from "../data/english.json";
import { LIKE, isTamil, sound, translator } from "./english";
const find = translator(WORDS);
// the parents' pages are English as a whole, with Tamil parts: only an element inside the page counts as "already English"
const SKIP = "script, style, svg, noscript, body [lang=en], .en-t, .en-no, button.tile, textarea";
const made = (en: string) => {
  const e = document.createElement("small");
  e.className = "en-t";
  e.lang = "en";
  e.textContent = en;
  return e;
};
/** a letter: its sound stands beside it as a style, so that the games still read only the letter */
const letter = (e: HTMLElement) => {
  const c = (e.firstChild?.nodeType === 3 ? e.firstChild.nodeValue : "")?.trim() ?? "";
  if (!isTamil(c) || c.length > 4) return e.removeAttribute("data-r");
  const like = e.matches(".grid .tile") && LIKE[c];
  const r = sound(c) + (like ? ` · ${like}` : "");
  if (e.dataset.r !== r) e.dataset.r = r;
};
const LETTER = ".grid .tile, .scroll th, .scroll td, .target-letter, .target-char, .word .ta";
function text(n: Text) {
  const t = n.nodeValue ?? "";
  const p = n.parentElement;
  if (!p || !isTamil(t) || p.closest(SKIP) || p.matches(LETTER)) return;
  const old = n.nextSibling instanceof HTMLElement && n.nextSibling.className === "en-t" ? n.nextSibling : null;
  const en = find(t);
  // a heading that has its English beside it already needs no second one
  if (!en || p.querySelector(":scope > [lang=en]:not(.en-t)")) return old?.remove();
  if (old) {
    if (old.textContent !== en) old.textContent = en;
  } else if (!p.textContent!.includes(en)) {
    n.after(made(en));
    // beside an icon, a long line would squeeze the Tamil: it goes below
    if (en.length > 30 && getComputedStyle(p).display.includes("flex")) p.classList.add("en-under");
  }
}
function walk(root: Node) {
  if (root.nodeType === 3) return text(root as Text);
  if (!(root instanceof HTMLElement) || root.closest("svg, .en-t")) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const all: Text[] = [];
  while (w.nextNode()) all.push(w.currentNode as Text);
  all.forEach(text);
  for (const e of [root, ...root.querySelectorAll<HTMLElement>("*")]) {
    if (e.matches(LETTER)) word(e);
    if (e.dataset.en && !e.querySelector(":scope > .en-t")) e.append(made(e.dataset.en));
    if (e.dataset.tip && isTamil(e.dataset.tip) && !e.dataset.tipTa) {
      const en = find(e.dataset.tip);
      if (en) {
        e.dataset.tipTa = e.dataset.tip;
        e.dataset.tip += ` · ${en}`;
      }
    }
    if (e instanceof HTMLInputElement && isTamil(e.placeholder)) {
      const en = find(e.placeholder);
      if (en) {
        e.dataset.hintTa = e.placeholder;
        e.placeholder = en;
      }
    }
  }
}
const word = (e: HTMLElement) => {
  if (e.matches(".word .ta")) e.dataset.r = sound(e.textContent ?? "");
  else letter(e);
};
const watch = new MutationObserver((list) => {
  for (const m of list) {
    const t = m.target;
    if (t instanceof HTMLElement && t.matches(LETTER)) word(t);
    if (m.type === "characterData") walk(t);
    else {
      m.addedNodes.forEach((n) => n.isConnected && walk(n));
      // the Tamil went away: its English goes too
      if (t instanceof HTMLElement) t.querySelectorAll<HTMLElement>(":scope > .en-t").forEach((e) => (e.previousSibling?.nodeType !== 3 || !e.previousSibling.nodeValue?.trim()) && !t.dataset.en && e.remove());
    }
  }
});
export function show() {
  walk(document.body);
  watch.observe(document.body, { childList: true, subtree: true, characterData: true });
}
export function hide() {
  watch.disconnect();
  document.querySelectorAll(".en-t").forEach((e) => e.remove());
  document.querySelectorAll<HTMLElement>("[data-r]").forEach((e) => e.removeAttribute("data-r"));
  document.querySelectorAll<HTMLElement>("[data-tip-ta]").forEach((e) => {
    e.dataset.tip = e.dataset.tipTa!;
    delete e.dataset.tipTa;
  });
  document.querySelectorAll<HTMLInputElement>("[data-hint-ta]").forEach((e) => {
    e.placeholder = e.dataset.hintTa!;
    delete e.dataset.hintTa;
  });
}
