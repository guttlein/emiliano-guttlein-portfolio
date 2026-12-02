import { notFound } from "next/navigation";
import { hasLocale, tr } from "@/i18n/config";
import { getProject, profile, projects } from "@/lib/content";
import { ogCard, ogSize } from "@/lib/og";

export const alt = `${profile.name} — case study`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project || !hasLocale(locale)) notFound();
  return ogCard({
    kicker: tr(project.kind, locale),
    title: tr(project.title, locale),
    subtitle: project.stack.slice(0, 5).join(" · "),
    footer: `${profile.name} — ${profile.role}`,
  });
}
