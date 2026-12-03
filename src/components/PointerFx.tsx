"use client";

import { useEffect } from "react";

/**
 * One delegated pointer listener for the whole page (fine pointers only):
 * SpotlightCard reads --x/--y on [data-spot]; LensImage reads --x/--y and data-on on [data-lens].
 */
export function PointerFx() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const track = (el: HTMLElement, e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.setProperty("--x", `${x}px`);
      el.style.setProperty("--y", `${y}px`);
      el.style.setProperty("--w", `${r.width}px`); // the lens sizes its 2× image from it
      return x >= 0 && y >= 0 && x <= r.width && y <= r.height;
    };
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>("[data-spot]");
      if (!card) return;
      track(card, e);
      card.querySelectorAll<HTMLElement>("[data-lens]").forEach((lens) => (lens.dataset.on = String(track(lens, e))));
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}
