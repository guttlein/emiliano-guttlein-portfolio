"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>_+=*";
const STEP_MS = 42; // one character resolves per step
const FRAME_MS = 38; // glyph flicker cadence

type Props = {
  text: string;
  /** "mount" scrambles on load, "view" the first time it scrolls into view. Both replay on hover. */
  trigger?: "mount" | "view";
  delay?: number;
  className?: string;
};

/**
 * Signal-scramble text: characters decode left to right while the unresolved tail flickers in
 * the accent color. Server HTML already holds the final text (good for LCP, no-JS and SEO);
 * it is decorative, so callers provide the accessible name and this stays aria-hidden.
 */
export function Scramble({ text, trigger = "mount", delay = 0, className }: Props) {
  const host = useRef<HTMLSpanElement>(null);
  const done = useRef<HTMLSpanElement>(null);
  const tail = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let start = 0;
    let last = 0;

    const tick = (now: number) => {
      const resolved = Math.floor(Math.max(0, now - start) / STEP_MS);
      if (resolved >= text.length) {
        done.current!.textContent = text;
        tail.current!.textContent = "";
        return;
      }
      if (now - last >= FRAME_MS) {
        last = now;
        done.current!.textContent = text.slice(0, resolved);
        tail.current!.textContent = Array.from(text.slice(resolved), (c) =>
          c === " " ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        ).join("");
      }
      raf = requestAnimationFrame(tick);
    };

    const play = (wait = 0) => {
      cancelAnimationFrame(raf);
      start = performance.now() + wait;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const onEnter = () => play();

    let io: IntersectionObserver | undefined;
    if (trigger === "mount") play(delay);
    else {
      io = new IntersectionObserver(([entry]) => {
        if (entry?.isIntersecting) {
          play(delay);
          io?.disconnect();
        }
      }, { threshold: 0.6 });
      io.observe(el);
    }
    el.addEventListener("pointerenter", onEnter);

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      el.removeEventListener("pointerenter", onEnter);
    };
  }, [text, trigger, delay]);

  return (
    <span ref={host} aria-hidden="true" className={className}>
      <span ref={done}>{text}</span>
      <span ref={tail} className="text-accent" />
    </span>
  );
}
