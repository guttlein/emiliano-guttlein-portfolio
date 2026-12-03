import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import portrait from "@/assets/portrait.jpg";
import { HeroPortraitReveal } from "@/components/HeroPortraitReveal";
import { LensImage } from "@/components/LensImage";
import { PointerFx } from "@/components/PointerFx";
import { ProjectWall } from "@/components/ProjectWall";
import { RepoMeta } from "@/components/RepoMeta";
import { Scramble } from "@/components/Scramble";
import { Todo } from "@/components/Todo";
import { hasLocale, tr, type Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { formatMonth, profile, projects, skills } from "@/lib/content";

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = dictionaries[locale];
  const [current, ...past] = profile.experience;
  const since = profile.experience.at(-1)?.start.slice(0, 4);

  return (
    <main>
      {/* HERO */}
      <section aria-labelledby="hero-title" className="wrap flex min-h-[calc(100svh-3.5rem)] flex-col justify-center py-16">
        <div className="flex items-center justify-between border-b border-ink pb-3">
          <p className="kicker text-ink">{profile.role}</p>
          <p className="kicker hidden sm:block">{t.hero.based}</p>
        </div>

        <HeroPortraitReveal name={profile.name} />

        <div className="mt-10 grid gap-10 border-t border-rule pt-6 lg:grid-cols-[1fr_16rem] lg:items-start">
          <ul className="grid gap-6 sm:grid-cols-3">
            {profile.stats.map((s) => (
              <li key={s.value}>
                <p className="font-mono text-3xl font-medium">{s.value}</p>
                <p className="mt-1 text-sm text-muted">{tr(s.label, locale)}</p>
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-[5rem_1fr] gap-x-4 gap-y-3 border-l border-ink pl-5 font-mono text-xs">
            <dt className="kicker">{t.hero.now}</dt>
            <dd>
              {current?.role} @ {current?.company}
            </dd>
            <dt className="kicker">{t.hero.before}</dt>
            <dd>{[...new Set(past.map((j) => j.company))].join(" · ")}</dd>
            <dt className="kicker">{t.hero.since}</dt>
            <dd>{since}</dd>
          </dl>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <a href="#projects" className="btn btn-solid">
            {t.hero.projects} <span aria-hidden="true">↓</span>
          </a>
          <a href={profile.contact.cv} download className="btn">
            {t.hero.cv} <span aria-hidden="true">↧</span>
          </a>
          <p className="font-mono text-xs text-muted">{profile.stack.join(" · ")}</p>
        </div>
      </section>

      {/* ABOUT */}
      <Section id="about" index="01" title={t.about.title}>
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          {/* White sky + multiply = the photo prints straight onto the paper; he looks left, into the text.
              Blend on the figure: reveal/sticky make it a stacking context, so an <img> blend would only see transparency. */}
          <figure className="reveal max-w-xs mix-blend-multiply lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-start">
            <Image src={portrait} alt={t.about.portrait(profile.name)} sizes="(min-width: 1024px) 27rem, 20rem" className="h-auto w-full [mask-image:linear-gradient(to_bottom,#000_78%,transparent)]" />
          </figure>
          <p className="text-xl leading-relaxed sm:text-2xl">{tr(profile.summary, locale)}</p>
          <dl className="space-y-6 font-mono text-sm">
            <Fact term={t.about.location}>{profile.location}</Fact>
            <Fact term={t.about.languages}>
              {profile.languages.map((l) => (
                <span key={l.name.en} className="block">
                  {tr(l.name, locale)} — {tr(l.level, locale)}
                </span>
              ))}
            </Fact>
            <Fact term={t.about.education}>
              {profile.education.map((e) => (
                <span key={e.institution} className="block">
                  {tr(e.degree, locale)} · {e.institution} · {e.start}–{e.end}
                </span>
              ))}
            </Fact>
            <Fact term={t.about.certifications}>
              <ul className="space-y-1">
                {profile.certifications.map((c) => (
                  <li key={c.name}>
                    {c.url ? (
                      <a href={c.url} className="underline decoration-rule underline-offset-4 hover:text-accent" rel="noopener noreferrer" target="_blank">
                        {c.name}
                      </a>
                    ) : (
                      c.name
                    )}{" "}
                    <span className="text-muted">· {c.issuer} · {c.date.slice(0, 4)}</span>
                  </li>
                ))}
              </ul>
            </Fact>
          </dl>
        </div>
      </Section>

      {/* EXPERIENCE */}
      <Section id="experience" index="02" title={t.experience.title}>
        <ol className="relative border-l border-rule pl-8 sm:pl-12">
          <span aria-hidden="true" className="timeline-progress absolute top-0 -left-px h-full w-px bg-accent" />
          {profile.experience.map((job) => (
            <li key={`${job.company}-${job.start}`} className="reveal relative pb-14 last:pb-0">
              <span aria-hidden="true" className="absolute top-1.5 -left-[2.3rem] size-2.5 border border-ink bg-paper sm:-left-[3.3rem]" />
              <p className="font-mono text-xs uppercase tracking-wider text-muted">
                {formatMonth(job.start, locale)} — {job.end ? formatMonth(job.end, locale) : t.experience.present}
                {job.mode && <> · {tr(job.mode, locale)}</>}
              </p>
              <h3 className="mt-2 text-2xl font-semibold">
                {job.role} <span className="font-normal text-muted">@ {job.company}</span>
              </h3>
              {job.description && <p className="mt-2 max-w-prose text-muted">{tr(job.description, locale)}</p>}
              <ul className="mt-4 max-w-prose list-[square] space-y-1.5 pl-5 marker:text-accent">
                {tr(job.highlights, locale).map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <p className="mt-4 flex flex-wrap gap-2">
                {job.stack.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      {/* PROJECTS */}
      <Section id="projects" index="03" title={t.projects.title} intro={t.projects.intro} band={<ProjectWall />}>
        <PointerFx />
        <ol className="grid gap-4">
          {projects.map((p, i) => (
            <li
              key={p.slug}
              data-spot
              style={{ "--i": i } as CSSProperties}
              className="reveal reveal-stagger spot group relative p-6 sm:p-10 lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-10"
            >
              <div>
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <p className="kicker">
                  03.{i + 1} — {tr(p.kind, locale)}
                </p>
                <p className="kicker">{t.projects.privateCode}</p>
              </div>
              <h3 className="mt-4 font-mono text-3xl font-medium uppercase sm:text-5xl">
                <Link href={`/${locale}/projects/${p.slug}`} className="after:absolute after:inset-0 hover:text-accent">
                  <Scramble text={tr(p.title, locale)} trigger="view" />
                  <span className="sr-only">{tr(p.title, locale)} — {t.projects.caseStudy}</span>
                </Link>
              </h3>
              <p className="mt-4 max-w-3xl text-lg text-muted">{tr(p.tagline, locale)}</p>
              <p className="mt-6 flex flex-wrap gap-2">
                {p.stack.map((s) => (
                  <span key={s} className="chip">
                    {s}
                  </span>
                ))}
              </p>
              <div className="mt-8 space-y-5">
                <RepoMeta project={p} locale={locale} />
                <p className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <span className="link-mono text-accent" aria-hidden="true">
                    {t.projects.caseStudy} →
                  </span>
                  {p.demo ? (
                    <a href={p.demo} className="link-mono" rel="noopener noreferrer" target="_blank">
                      {t.projects.demo} ↗
                    </a>
                  ) : (
                    p.demoTodo && <Todo>{tr(p.demoTodo, locale)}</Todo>
                  )}
                </p>
              </div>
              </div>
              {p.media && (
                <div className="mt-8 lg:mt-0">
                  <LensImage src={p.media} alt={t.projects.capture(tr(p.title, locale))} />
                </div>
              )}
            </li>
          ))}
        </ol>
      </Section>

      {/* SKILLS */}
      <Section id="skills" index="04" title={t.skills.title} intro={t.skills.intro}>
        <figure className="mb-14">
          <figcaption className="kicker mb-3">{t.skills.ownCode}</figcaption>
          <div className="flex h-10 w-full overflow-hidden border border-ink">
            {skills.languages.map((l, i) => (
              <span
                key={l.name}
                style={{ width: `${l.percent}%` }}
                className={`flex items-center overflow-hidden px-2 font-mono text-xs whitespace-nowrap ${i === 0 ? "bg-ink text-paper" : i === 1 ? "bg-accent text-paper" : "bg-paper-2"}`}
              >
                {i === 0 && `${l.name} ${Math.round(l.percent)}%`}
              </span>
            ))}
          </div>
          <p className="mt-2 font-mono text-xs text-muted">{skills.languages.map((l) => `${l.name} ${Math.round(l.percent)}%`).join(" · ")}</p>
        </figure>

        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {skills.groups.map((g) => (
            <section key={g.name.en} aria-labelledby={`g-${g.name.en}`}>
              <h3 id={`g-${g.name.en}`} className="kicker mb-4 border-b border-ink pb-2 text-ink">
                {tr(g.name, locale)}
              </h3>
              <ul className="space-y-3">
                {g.items.map((item) => (
                  <li key={tr(item.name, "en")}>
                    <span className="font-medium">{tr(item.name, locale)}</span>
                    <Evidence item={item} locale={locale} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Section>

      {/* CONTACT */}
      <Section id="contact" index="05" title={t.contact.title} intro={t.contact.lead}>
        <a
          href={`mailto:${profile.contact.email}`}
          className="block break-all font-mono text-[clamp(1.5rem,5.5vw,4.5rem)] leading-tight font-medium underline decoration-rule decoration-2 underline-offset-8 hover:decoration-accent"
        >
          <Scramble text={profile.contact.email} trigger="view" />
          <span className="sr-only">{profile.contact.email}</span>
        </a>
        <ul className="mt-12 flex flex-wrap gap-4">
          <li>
            <a href={profile.contact.linkedin} className="btn" rel="noopener noreferrer" target="_blank">
              LinkedIn ↗
            </a>
          </li>
          <li>
            <a href={profile.contact.github} className="btn" rel="noopener noreferrer" target="_blank">
              GitHub ↗
            </a>
          </li>
          <li>
            <a href={profile.contact.cv} download className="btn btn-solid">
              {t.contact.cv} ↧
            </a>
          </li>
        </ul>
      </Section>
    </main>
  );
}

function Section({ id, index, title, intro, band, children }: { id: string; index: string; title: string; intro?: string; band?: ReactNode; children: ReactNode }) {
  const header = (
    <header className="mb-14 grid gap-4 sm:grid-cols-[8rem_1fr]">
      <p className="kicker pt-3">{index} /</p>
      <div>
        <h2 id={`${id}-title`} className="font-mono text-4xl font-medium uppercase sm:text-6xl">
          <Scramble text={title} trigger="view" />
          <span className="sr-only">{title}</span>
        </h2>
        {intro && <p className="mt-4 max-w-2xl text-lg text-muted">{intro}</p>}
      </div>
    </header>
  );
  if (!band) {
    return (
      <section id={id} aria-labelledby={`${id}-title`} className="wrap border-t border-ink py-24 sm:py-32">
        {header}
        {children}
      </section>
    );
  }
  // Full-bleed dark band behind the heading; the scrim keeps the text AA over the captures.
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-ink pb-24 sm:pb-32">
      <div className="relative isolate mb-14 overflow-hidden bg-ink text-paper">
        {band}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink from-25% via-ink/80 to-ink/30" />
        <div className="wrap relative pt-24 pb-10 sm:pt-32 sm:pb-16 [&_.kicker]:text-paper/75 [&_p]:text-paper/85">{header}</div>
      </div>
      <div className="wrap">{children}</div>
    </section>
  );
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="border-t border-rule pt-3">
      <dt className="kicker mb-1">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}

type SkillItem = (typeof skills.groups)[number]["items"][number];

function Evidence({ item, locale }: { item: SkillItem; locale: Locale }) {
  const t = dictionaries[locale].skills;
  const shortName = (slug: string) => projects.find((p) => p.slug === slug)?.short ?? slug;
  const parts = [
    ...("projects" in item && item.projects ? item.projects.map(shortName) : []),
    ...("companies" in item && item.companies ? item.companies : []),
    ...("otherRepos" in item && item.otherRepos ? [t.more(item.otherRepos)] : []),
    ...("cv" in item && item.cv ? [t.cv] : []),
  ];
  return <span className="block font-mono text-xs text-muted">{parts.join(" · ")}</span>;
}
