import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale } from "@/i18n/config";

/** Paths without a locale prefix redirect to /es or /en based on the browser language. */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (hasLocale(pathname.split("/")[1] ?? "")) return;

  // shortcut: ignores q-weights and takes the first es/en tag in header order (browsers send them sorted); fine for 2 locales
  const preferred =
    (request.headers.get("accept-language") ?? "")
      .split(",")
      .map((tag) => tag.trim().slice(0, 2).toLowerCase())
      .find(hasLocale) ?? defaultLocale;

  return NextResponse.redirect(new URL(`/${preferred}${pathname === "/" ? "" : pathname}${search}`, request.url));
}

export const config = {
  // Skip Next internals, Vercel endpoints and files with an extension (robots.txt, sitemap.xml, cv.pdf…).
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
};
