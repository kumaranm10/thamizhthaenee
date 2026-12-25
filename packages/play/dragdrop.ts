/**
 * Drag-and-drop for small hands, with a tap fallback.
 *
 * - Drag: press a tile, move it with finger or mouse, release over a drop zone.
 * - Tap: tap a tile (it lifts), then tap a drop zone.
 * Both call the same onDrop(tile, zone). Return true to keep the tile where it
 * landed (the caller moves or removes it), false to send it back home.
 */

export interface DragOptions {
  tiles: HTMLElement[];
  zones: HTMLElement[];
  onDrop: (tile: HTMLElement, zone: HTMLElement, how: "drag" | "tap") => boolean;
  onPick?: (tile: HTMLElement) => void;
  /** a dragged tile never leaves this box */
  bounds?: HTMLElement;
  /** only one thing to move: tapping a zone sends it there without picking it up first */
  solo?: boolean;
}

const MOVE_THRESHOLD = 6; // px before a press counts as a drag rather than a tap

export function enableDragDrop(opts: DragOptions): () => void {
  let selected: HTMLElement | null = null;
  const cleanups: Array<() => void> = [];

  const zoneAt = (x: number, y: number): HTMLElement | null => {
    for (const el of document.elementsFromPoint(x, y)) {
      const z = opts.zones.find((zone) => zone === el || zone.contains(el));
      if (z) return z;
    }
    return null;
  };

  const highlight = (zone: HTMLElement | null) => {
    for (const z of opts.zones) z.classList.toggle("is-over", z === zone);
  };

  const select = (tile: HTMLElement | null) => {
    if (selected) selected.classList.remove("is-selected");
    selected = tile;
    if (tile) tile.classList.add("is-selected");
  };

  const snapBack = (tile: HTMLElement) => {
    tile.classList.add("is-returning");
    tile.style.transform = "";
    window.setTimeout(() => tile.classList.remove("is-returning"), 250);
  };

  for (const tile of opts.tiles) {
    tile.style.touchAction = "none";
    let startX = 0;
    let startY = 0;
    let dragging = false;
    let pointerId: number | null = null;
    let box = { l: -Infinity, r: Infinity, t: -Infinity, b: Infinity }; // how far this drag may go

    const down = (e: PointerEvent) => {
      if (tile.dataset.done === "true") return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dragging = false;
      if (opts.bounds) {
        const o = opts.bounds.getBoundingClientRect();
        const r = tile.getBoundingClientRect();
        box = { l: o.left - r.left, r: o.right - r.right, t: o.top - r.top, b: o.bottom - r.bottom };
      }
      tile.setPointerCapture(e.pointerId);
    };

    const move = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) > MOVE_THRESHOLD) {
        dragging = true;
        select(null);
        tile.classList.add("is-dragging");
        opts.onPick?.(tile);
      }
      if (dragging) {
        const x = Math.max(box.l, Math.min(box.r, dx));
        const y = Math.max(box.t, Math.min(box.b, dy));
        tile.style.transform = `translate(${x}px, ${y}px) scale(1.08)`;
        highlight(zoneAt(e.clientX, e.clientY));
      }
    };

    const up = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      pointerId = null;
      if (dragging) {
        tile.classList.remove("is-dragging");
        const zone = zoneAt(e.clientX, e.clientY);
        highlight(null);
        const kept = zone ? opts.onDrop(tile, zone, "drag") : false;
        if (!kept) snapBack(tile);
        else tile.style.transform = "";
      } else {
        // a tap: lift this tile (or drop it again if it was already lifted)
        if (selected === tile) select(null);
        else {
          select(tile);
          opts.onPick?.(tile);
        }
      }
      dragging = false;
    };

    const cancel = () => {
      pointerId = null;
      dragging = false;
      tile.classList.remove("is-dragging");
      highlight(null);
      snapBack(tile);
    };

    tile.addEventListener("pointerdown", down);
    tile.addEventListener("pointermove", move);
    tile.addEventListener("pointerup", up);
    tile.addEventListener("pointercancel", cancel);
    cleanups.push(() => {
      if (pointerId !== null) cancel(); // let go mid-drag: the tile must still come home
      tile.removeEventListener("pointerdown", down);
      tile.removeEventListener("pointermove", move);
      tile.removeEventListener("pointerup", up);
      tile.removeEventListener("pointercancel", cancel);
    });
  }

  for (const zone of opts.zones) {
    const tap = () => {
      const tile = selected ?? (opts.solo ? opts.tiles[0] : null);
      if (!tile) return;
      select(null);
      const kept = opts.onDrop(tile, zone, "tap");
      if (!kept) snapBack(tile);
    };
    zone.addEventListener("click", tap);
    cleanups.push(() => zone.removeEventListener("click", tap));
  }

  return () => {
    select(null);
    cleanups.forEach((c) => c());
  };
}

/** Shake an element gently (wrong answer). */
export function wobble(el: HTMLElement): void {
  el.classList.remove("wobble");
  void el.offsetWidth;
  el.classList.add("wobble");
}
