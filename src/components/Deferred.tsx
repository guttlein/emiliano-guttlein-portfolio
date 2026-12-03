"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Renders its children only once the box enters the viewport, so below-the-fold images stay out of the
 * initial load (they sit inside Chrome's native lazy-load margin and were competing with the hero portrait).
 * The box keeps its size through className, so nothing shifts when they appear.
 * shortcut: without JS the children never render; fine for decorative/secondary captures, not for content.
 */
export function Deferred({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setNear(true);
        io.disconnect();
      }
    });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {near ? children : null}
    </div>
  );
}
