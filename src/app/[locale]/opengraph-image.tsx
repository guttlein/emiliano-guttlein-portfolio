import { hasLocale, locales, tr } from "@/i18n/config";
import { profile } from "@/lib/content";
import { ogCard, ogSize } from "@/lib/og";

export const alt = `${profile.name} — ${profile.role}`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = hasLocale(locale) ? locale : "es";
  const metric = profile.stats[1]!; // 30s→7s Claro Pay
  return ogCard({
    kicker: "Portfolio",
    title: profile.name,
    subtitle: profile.role,
    footer: `${profile.stack.join(" · ")} — ${metric.value} ${tr(metric.label, l)}`,
    portrait: true,
  });
}
