"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";

/** Same page in the other locale: swaps the first path segment. */
export function LanguageSwitch({ target, label, short }: { target: Locale; label: string; short: string }) {
  const pathname = usePathname() ?? "/";
  const href = `/${target}${pathname.replace(/^\/(es|en)(?=\/|$)/, "")}`;
  return (
    <Link href={href} hrefLang={target} aria-label={`${short} · ${label}`} className="link-mono">
      {short}
    </Link>
  );
}
