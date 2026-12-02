import profileJson from "@content/profile.json";
import projectsJson from "@content/projects.json";
import skillsJson from "@content/skills.json";
import type { Locale } from "@/i18n/config";

export const profile = profileJson;
// JSON inference turns missing language keys into `?: undefined`; rebuild a plain byte map.
const byteMap = (langs: Record<string, number | undefined>) =>
  Object.fromEntries(Object.entries(langs).filter((e): e is [string, number] => typeof e[1] === "number"));
export const projects = projectsJson.map((p) => ({ ...p, fallback: { ...p.fallback, languages: byteMap(p.fallback.languages) } }));
export const skills = skillsJson;

export type Project = (typeof projects)[number];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

const dateLocale: Record<Locale, string> = { es: "es-AR", en: "en-US" };

/** "2025-11" or an ISO date → "nov 2025" / "Nov 2025". UTC so build and runtime agree. */
export function formatMonth(value: string, locale: Locale) {
  const date = new Date(value.length === 7 ? `${value}-01T00:00:00Z` : value);
  return new Intl.DateTimeFormat(dateLocale[locale], { month: "short", year: "numeric", timeZone: "UTC" }).format(date);
}

/** Byte counts → top languages with integer percentages. */
export function languageShare(bytes: Record<string, number>, top = 3) {
  const total = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(bytes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, top)
    .map(([name, b]) => ({ name, percent: Math.max(1, Math.round((b / total) * 100)) }));
}
