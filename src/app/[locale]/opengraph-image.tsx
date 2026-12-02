import { locales } from "@/i18n/config";
import { profile } from "@/lib/content";
import { ogCard, ogSize } from "@/lib/og";

export const alt = `${profile.name} — ${profile.role}`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function Image() {
  return ogCard({
    kicker: "Portfolio",
    title: profile.name,
    subtitle: profile.role,
    footer: profile.stack.join(" · "),
    portrait: true,
  });
}
