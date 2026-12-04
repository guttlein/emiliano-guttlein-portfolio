"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";

/** Same page in the other locale: swaps the first path segment. Shows "ES / EN" with the current one in ink. */
export function LanguageSwitch({ current, target, label }: { current: Locale; target: Locale; label: string }) {
  const pathname = usePathname() ?? "/";
  const href = `/${target}${pathname.replace(/^\/(es|en)(?=\/|$)/, "")}`;
  const pair = current === "es" ? "ES / EN" : "EN / ES";
  return (
    <Link href={href} hrefLang={target} aria-label={`${pair} · ${label}`} className="label px-2 py-3 hover:text-accent">
      {pair}
    </Link>
  );
}
