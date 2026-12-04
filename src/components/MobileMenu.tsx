"use client";

import { useRef } from "react";

type Item = { href: string; label: string; download?: boolean };

/** Small-screen menu: native <details> (keyboard and screen-reader friendly); closes after a link is chosen. */
export function MobileMenu({ label, items }: { label: string; items: Item[] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  return (
    <details ref={ref} className="relative lg:hidden">
      <summary className="flex h-10 w-11 cursor-pointer list-none items-center justify-center rounded-lg border border-line text-base [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true">≡</span>
        <span className="sr-only">{label}</span>
      </summary>
      <ul className="card absolute top-12 right-0 z-50 grid w-56 gap-1 p-2 shadow-[0_12px_32px_-12px_rgba(20,20,20,.25)]">
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              download={item.download}
              onClick={() => ref.current?.removeAttribute("open")}
              className="block rounded-lg px-3 py-2.5 text-[15px] hover:bg-tag"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
