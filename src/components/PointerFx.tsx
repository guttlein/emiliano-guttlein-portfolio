"use client";

import { useEffect } from "react";

/**
 * Page-level pointer effects (fine pointers only):
 * - SpotlightCard reads --x/--y on [data-spot]; LensImage reads --x/--y/--w and data-on on [data-lens].
 * - Hovering the hero name replays its reveal (.hero-replay keyframes in globals.css; md+, motion allowed).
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

    const hero = document.getElementById("hero-title");
    const replay = () => {
      // Not while the first-visit intro runs, not mid-replay, not on small screens or with reduced motion.
      if (!hero || document.documentElement.dataset.intro || hero.classList.contains("hero-replay")) return;
      if (!matchMedia("(min-width: 48rem) and (prefers-reduced-motion: no-preference)").matches) return;
      hero.classList.add("hero-replay");
    };
    const replayed = (e: AnimationEvent) => {
      if ((e.target as Element).classList.contains("hero-portrait")) hero?.classList.remove("hero-replay");
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    hero?.addEventListener("pointerenter", replay);
    hero?.addEventListener("animationend", replayed);
    return () => {
      document.removeEventListener("pointermove", onMove);
      hero?.removeEventListener("pointerenter", replay);
      hero?.removeEventListener("animationend", replayed);
    };
  }, []);
  return null;
}
