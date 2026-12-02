export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";
export type L10n<T = string> = Record<Locale, T>;

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Picks the localized value; plain strings are shared by both locales. */
export const tr = <T,>(value: T | L10n<T>, locale: Locale): T =>
  value !== null && typeof value === "object" && locale in value
    ? (value as L10n<T>)[locale]
    : (value as T);
