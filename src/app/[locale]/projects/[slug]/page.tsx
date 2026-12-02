import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RepoMeta } from "@/components/RepoMeta";
import { Scramble } from "@/components/Scramble";
import { Todo } from "@/components/Todo";
import { hasLocale, tr } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { getProject, projects } from "@/lib/content";

// Unlisted slugs wait for the full render, so notFound() runs before streaming starts → real 404, not 200 + noindex.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project || !hasLocale(locale)) return {};
  return {
    title: tr(project.title, locale),
    description: tr(project.tagline, locale),
    alternates: {
      canonical: `/${locale}/projects/${slug}`,
      languages: { es: `/es/projects/${slug}`, en: `/en/projects/${slug}` },
    },
  };
}

export default async function ProjectPage({ params }: PageProps<"/[locale]/projects/[slug]">) {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project || !hasLocale(locale)) notFound();

  const t = dictionaries[locale].projects;
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length]!;
  const { default: CaseStudy } = await import(`@content/projects/${slug}.${locale}.mdx`);
  const title = tr(project.title, locale);

  return (
    <main className="wrap py-16 sm:py-24">
      <Link href={`/${locale}#projects`} className="link-mono text-muted">
        ← {t.back}
      </Link>

      <header className="mt-10 border-b border-ink pb-10">
        <p className="kicker">
          03.{index + 1} — {tr(project.kind, locale)}
        </p>
        <h1 className="mt-4 font-mono text-[clamp(2.25rem,7vw,5.5rem)] leading-none font-medium uppercase">
          <Scramble text={title} />
          <span className="sr-only">{title}</span>
        </h1>
        <p className="mt-6 max-w-3xl text-xl text-muted">{tr(project.tagline, locale)}</p>
      </header>

      <div className="grid gap-12 pt-10 lg:grid-cols-[1fr_18rem]">
        <article className="case order-2 lg:order-1">
          <CaseStudy />
        </article>

        <aside className="order-1 space-y-8 lg:order-2 lg:sticky lg:top-24 lg:self-start">
          <div>
            <h2 className="kicker mb-3">{t.stack}</h2>
            <p className="flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <span key={s} className="chip">
                  {s}
                </span>
              ))}
            </p>
          </div>
          <div>
            <h2 className="kicker mb-3">GitHub · {t.privateCode}</h2>
            <RepoMeta project={project} locale={locale} />
          </div>
          <div>
            {project.demo ? (
              <a href={project.demo} className="btn btn-solid" rel="noopener noreferrer" target="_blank">
                {t.demo} ↗
              </a>
            ) : (
              project.demoTodo && <Todo>{tr(project.demoTodo, locale)}</Todo>
            )}
          </div>
        </aside>
      </div>

      <nav aria-label={t.next} className="mt-24 border-t border-ink pt-8">
        <p className="kicker">{t.next}</p>
        <Link href={`/${locale}/projects/${next.slug}`} className="mt-2 inline-block font-mono text-3xl font-medium uppercase hover:text-accent sm:text-5xl">
          {tr(next.title, locale)} →
        </Link>
      </nav>
    </main>
  );
}
