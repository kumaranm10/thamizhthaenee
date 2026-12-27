/** Runs the workbook page: choose, look, save as PDF, print. Nothing leaves the device. */
import type { Paper } from "./paper.ts";
import { newNumber } from "./random.ts";
import { type Choice } from "./book.ts";

export interface Item { id: string; table?: boolean; asks?: boolean; fixed?: boolean; answers?: boolean }
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

export function workbook(site: string, items: Item[], make: (id: string, c: Choice) => Paper): void {
  const btns = [...document.querySelectorAll<HTMLButtonElement>("[data-kind]")];
  const [pages, table, name, answers] = [$<HTMLSelectElement>("pages"), $<HTMLSelectElement>("table"), $<HTMLInputElement>("own"), $<HTMLInputElement>("answers")];
  const box = $("paper")!;
  const pdf = $<HTMLButtonElement>("pdf")!;
  const known = (id: string) => items.some((x) => x.id === id);
  let id = known(location.hash.slice(1)) ? location.hash.slice(1) : btns.find((b) => b.getAttribute("aria-pressed") === "true")?.dataset.kind ?? items[0]!.id;
  let seed = newNumber();
  let doc: Paper;

  function draw(): void {
    const it = items.find((x) => x.id === id)!;
    btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.kind === id)));
    const show = (el: HTMLElement | null, on: boolean | undefined) => { const l = el?.closest<HTMLElement>("label"); if (l) l.hidden = !on; };
    show(table, it.table);
    show(name, it.asks);
    show(pages, !it.fixed);
    show(answers, it.answers);
    const again = $("fresh");
    if (again) again.hidden = Boolean(it.fixed) || Boolean(it.asks);
    doc = make(id, { pages: Number(pages?.value ?? 1), answers: Boolean(it.answers && answers?.checked), seed, table: it.table ? Number(table?.value ?? 0) : 0, name: name?.value ?? "" });
    // the pages are our own drawing; the only words from outside (a name) went through clean() and are escaped
    box.innerHTML = doc.pages.map((_, i) => `<div class="a4">${doc.svg(i)}</div>`).join("");
    $("many")!.textContent = String(doc.pages.length);
  }
  async function save(): Promise<void> {
    pdf.disabled = true;
    try {
      const file = `thaenee-${site}-${id}${items.find((x) => x.id === id)!.fixed ? "" : `-${seed}`}.pdf`;
      const data = await doc.pdf();
      const other = (window as { thaeneeSave?: (name: string, data: Uint8Array) => Promise<void> }).thaeneeSave;
      if (other) await other(file, data);
      else {
        const url = URL.createObjectURL(new Blob([data], { type: "application/pdf" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = file;
        document.body.append(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      }
      document.body.classList.add("saved");
    } finally {
      pdf.disabled = false;
    }
  }
  btns.forEach((b) => b.addEventListener("click", () => { id = b.dataset.kind!; history.replaceState(null, "", `#${id}`); seed = newNumber(); draw(); }));
  $("fresh")?.addEventListener("click", () => { seed = newNumber(); draw(); box.scrollIntoView({ block: "nearest" }); });
  for (const e of [pages, table, answers]) e?.addEventListener("change", draw);
  name?.addEventListener("input", draw);
  pdf.addEventListener("click", () => void save());
  $("print")!.addEventListener("click", () => window.print());
  draw();
}
