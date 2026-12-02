import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { projects } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", ...projects.map((p) => `/projects/${p.slug}`)];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: new URL(`/${locale}${path}`, siteUrl).href,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, new URL(`/${l}${path}`, siteUrl).href])) },
    })),
  );
}
