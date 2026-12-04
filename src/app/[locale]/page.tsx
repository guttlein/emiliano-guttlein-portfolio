import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import portrait from "@/assets/portrait.jpg";
import { CopyEmail } from "@/components/CopyEmail";
import { Deferred } from "@/components/Deferred";
import { HeroPortraitReveal } from "@/components/HeroPortraitReveal";
import { LensImage } from "@/components/LensImage";
import { PointerFx } from "@/components/PointerFx";
import { ProjectWall } from "@/components/ProjectWall";
import { hasLocale, tr, type Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/dictionaries";
import { formatMonth, profile, projects, skills, type Project } from "@/lib/content";

type Dict = (typeof dictionaries)[Locale];

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const t = dictionaries[locale];
  const d = t.d;
  const [years, reactYears, clients] = profile.stats;
  const since = profile.experience.at(-1)?.start.slice(0, 4);
  const clientList = tr(clients!.label, locale).match(/\(([^)]+)\)/)?.[1]?.replaceAll(", ", " · ");
  const [current] = profile.experience;
  const summary = tr(profile.summary, locale);
  const cut = summary.indexOf(". ") + 1;
  // The job with the most highlights (GlobalLogic senior) starts open, as in the design.
  const openJob = profile.experience.reduce((best, job, i, all) => (tr(job.highlights, locale).length > tr(all[best]!.highlights, locale).length ? i : best), 0);
  const [featured, ...rest] = projects;

  const stats = [
    { label: d.stats.exp, value: `${years!.value} ${d.stats.years}`, big: true, note: `${d.stats.since} ${since} · ${reactYears!.value} ${d.stats.react}` },
    { label: d.stats.stack, value: profile.stack.join(" · ") },
    { label: d.stats.led, value: clientList },
    { label: d.stats.now, value: `${current!.role} @ ${current!.company}`, note: d.stats.fudo },
  ];

  return (
    <main>
      <PointerFx />

      {/* HERO — signature 1 */}
      <section aria-labelledby="hero-title" className="wrap flex min-h-svh flex-col items-center justify-center py-16 text-center">
        <p className="label">
          {profile.role} · {t.hero.based}
        </p>
        <HeroPortraitReveal name={profile.name} />
        <p className="mt-8 max-w-[34ch] text-lg text-body md:text-xl">{d.statement}.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <a href="#projects" className="btn-d btn-d-solid">
            {t.hero.projects}
          </a>
          <a href={profile.contact.cv} download className="btn-d">
            {t.hero.cv}
          </a>
        </div>
      </section>

      {/* Moving collage of our apps — signature 2 */}
      <div className="wrap">
        <ProjectWall />
      </div>

      {/* Quick facts — micro 4 (spotlight border) */}
      <ul className="wrap mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <li key={s.label} data-spot style={{ "--i": i } as CSSProperties} className="card spot reveal reveal-stagger p-[22px]">
            <p className="label">{s.label}</p>
            <p className={s.big ? "mt-2.5 text-[2rem] font-semibold tracking-[-0.03em]" : "mt-3 text-lg leading-snug font-semibold tracking-[-0.01em]"}>{s.value}</p>
            {s.note && <p className="mt-1 text-sm text-muted">{s.note}</p>}
          </li>
        ))}
      </ul>

      {/* PROJECTS */}
      <section id="projects" aria-labelledby="projects-title" className="wrap section-d">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{d.work.eyebrow}</p>
            <h2 id="projects-title" className="h2-d">
              {d.work.title}
            </h2>
          </div>
          <p className="label hidden md:block">{d.work.note}</p>
        </div>

        {featured && (
          <article data-spot className="card spot reveal grid items-center gap-10 p-5 sm:p-7 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <ProjectVisual project={featured} locale={locale} t={t} />
            <div>
              <ProjectText project={featured} locale={locale} size="lg" />
              {featured.hard && (
                <div className="mt-5 rounded-xl border border-line bg-paper p-4">
                  <p className="label">{d.work.hard}</p>
                  <p className="mt-1.5 text-[15px] leading-relaxed">{tr(featured.hard, locale)}</p>
                </div>
              )}
              <ProjectLinks project={featured} locale={locale} t={t} />
            </div>
          </article>
        )}

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {rest.map((p, i) => (
            <article key={p.slug} data-spot style={{ "--i": i } as CSSProperties} className="card spot reveal reveal-stagger flex flex-col p-5 sm:p-7">
              <ProjectVisual project={p} locale={locale} t={t} />
              <div className="mt-6 flex flex-1 flex-col">
                <ProjectText project={p} locale={locale} />
                <ProjectLinks project={p} locale={locale} t={t} />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" aria-labelledby="experience-title" className="wrap section-d">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div className="self-start lg:sticky lg:top-28">
            <p className="eyebrow">{d.exp.eyebrow}</p>
            <h2 id="experience-title" className="h2-d">
              {d.exp.title(years!.value)}
            </h2>
            <p className="mt-4 leading-relaxed text-body">{d.exp.lead}</p>
            <a href={profile.contact.cv} download className="btn-d mt-6">
              {d.exp.cv}
            </a>
          </div>
          <ol className="grid gap-3">
            {profile.experience.map((job, i) => (
              <li key={`${job.company}-${job.start}`}>
                <details open={i === openJob} className="exp card">
                  <summary className="grid cursor-pointer list-none grid-cols-[44px_minmax(0,1fr)_auto] items-start gap-4 px-[22px] py-5 [&::-webkit-details-marker]:hidden">
                    <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-[10px] bg-ink text-[17px] font-semibold text-paper">
                      {job.company.match(/[A-Z]/g)?.join("") || job.company[0]!.toUpperCase()}
                    </span>
                    <span>
                      <span className="block text-[17px] font-semibold">
                        {job.role} <span className="font-normal text-muted">· {job.company}</span>
                      </span>
                      <span className="label mt-1 block">
                        {formatMonth(job.start, locale)} — {job.end ? formatMonth(job.end, locale) : d.exp.present}
                        {job.mode && <> · {tr(job.mode, locale)}</>}
                      </span>
                    </span>
                    <span aria-hidden="true" className="exp-sign flex size-9 items-center justify-center rounded-lg border border-line text-base" />
                  </summary>
                  <div className="px-[22px] pb-5 sm:pl-[82px]">
                    <ul className="list-disc space-y-1 pl-[18px] text-[15px] leading-relaxed text-body">
                      {tr(job.highlights, locale).map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                    <p className="mt-3.5 flex flex-wrap gap-1.5">
                      {job.stack.map((s) => (
                        <span key={s} className="tag">
                          {s}
                        </span>
                      ))}
                    </p>
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" aria-labelledby="about-title" className="wrap section-d">
        <div className="card grid items-center gap-12 p-5 sm:p-7 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <Image src={portrait} alt={t.about.portrait(profile.name)} sizes="(min-width: 768px) 24rem, 100vw" className="aspect-[4/5] w-full rounded-xl object-cover" />
          <div>
            <p id="about-title" className="eyebrow">
              {d.about.eyebrow}
            </p>
            <p className="mt-3.5 text-[clamp(1.375rem,2vw,1.75rem)] leading-[1.35] font-medium tracking-[-0.015em]">{summary.slice(0, cut)}</p>
            <p className="mt-4 max-w-[60ch] leading-relaxed text-body">{summary.slice(cut).trim()}</p>
            <dl className="mt-7 grid gap-3 sm:grid-cols-3">
              <Fact term={d.about.location}>
                {t.hero.based} · {d.about.tz}
              </Fact>
              <Fact term={d.about.languages}>
                {profile.languages.map((l) => `${tr(l.name, locale)} ${tr(l.level, locale).split(" (")[0]!.toLowerCase()}`).join(" · ")}
              </Fact>
              <Fact term={d.about.education}>
                {profile.education.map((e) => `${tr(e.degree, locale)}, ${e.institution}`).join(" · ")}
              </Fact>
            </dl>
          </div>
        </div>
      </section>

      {/* STACK */}
      <section id="skills" aria-labelledby="skills-title" className="wrap section-d">
        <p className="eyebrow">{d.stack.eyebrow}</p>
        <h2 id="skills-title" className="h2-d mb-8">
          {d.stack.title}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {skills.groups.map((g) => (
            <li key={tr(g.name, locale)} className="card p-[18px]">
              <p className="text-[15px] font-semibold">{tr(g.name, locale)}</p>
              <p className="mt-3 flex flex-wrap gap-1.5">
                {g.items.map((item) => (
                  <span key={tr(item.name, locale)} className="tag">
                    {tr(item.name, locale)}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* CONTACT */}
      <section id="contact" aria-labelledby="contact-title" className="wrap section-d">
        <div className="flex flex-wrap items-end justify-between gap-8 rounded-3xl bg-ink p-[clamp(2rem,5vw,4.5rem)] text-paper">
          <div>
            <p className="eyebrow text-accent-soft">{d.contact.eyebrow}</p>
            <h2 id="contact-title" className="mt-3.5 max-w-[18ch] text-[clamp(2rem,3.8vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
              {d.contact.title}
            </h2>
            <a
              href={`mailto:${profile.contact.email}`}
              className="mt-5 inline-block text-[clamp(1.25rem,2vw,1.625rem)] break-all text-paper underline decoration-accent-soft underline-offset-[6px] hover:text-accent-soft"
            >
              {profile.contact.email}
            </a>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <CopyEmail email={profile.contact.email} label={d.contact.copy} done={d.contact.copied} className="btn-d border-paper bg-paper text-ink hover:bg-paper-2" />
            <a href={profile.contact.linkedin} className="btn-d border-muted text-paper hover:bg-white/10" rel="noopener noreferrer" target="_blank">
              LinkedIn ↗
            </a>
            <a href={profile.contact.github} className="btn-d border-muted text-paper hover:bg-white/10" rel="noopener noreferrer" target="_blank">
              GitHub ↗
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

/** Browser frame with the lens for web projects; three phone frames for the mobile app. */
function ProjectVisual({ project, locale, t }: { project: Project; locale: Locale; t: Dict }) {
  const title = tr(project.title, locale);
  if (project.media) {
    return (
      <div className="browser">
        <div className="browser-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <b>{project.demo ? new URL(project.demo).host : project.slug}</b>
        </div>
        <Deferred className="aspect-[16/10]">
          <LensImage src={project.media} alt={t.projects.capture(title)} />
        </Deferred>
      </div>
    );
  }
  // Mobile app: real screens in phone frames that bleed off the bottom of the panel, as in the design.
  if (project.screens?.length) {
    return (
      <div className="relative flex aspect-[16/10] items-end justify-center gap-4 overflow-hidden rounded-xl bg-paper-2 px-4 pt-6">
        {project.screens.map((src) => (
          <div key={src} className="phone -mb-24 w-[40%] sm:w-[34%]">
            <Deferred className="aspect-[933/2000]">
              <Image src={src} alt={t.projects.capture(title)} width={933} height={2000} sizes="(min-width: 768px) 12rem, 40vw" className="block h-auto w-full" />
            </Deferred>
          </div>
        ))}
      </div>
    );
  }
  // shortcut: empty phone frames for a mobile project without captures yet; real screens replace them.
  return (
    <div className="relative flex aspect-[16/10] items-end justify-center gap-4 overflow-hidden rounded-xl bg-paper-2 px-4 pt-5">
      {[40, 16, 40].map((drop, i) => (
        <div key={i} aria-hidden="true" className="phone w-[26%]" style={{ marginBottom: -drop }}>
          <div className="aspect-[9/19.5] bg-ink" />
        </div>
      ))}
      <p className="label absolute top-4 left-4 rounded-md bg-card/90 px-2 py-1">{t.d.work.soon}</p>
    </div>
  );
}

function ProjectText({ project, locale, size }: { project: Project; locale: Locale; size?: "lg" }) {
  return (
    <>
      <p className="flex flex-wrap gap-1.5">
        {tr(project.kind, locale)
          .split(" · ")
          .map((k) => (
            <span key={k} className="tag">
              {k.charAt(0).toUpperCase() + k.slice(1)}
            </span>
          ))}
      </p>
      <h3 className={size === "lg" ? "mt-4 text-3xl font-semibold tracking-[-0.025em]" : "mt-3.5 text-[1.625rem] font-semibold tracking-[-0.02em]"}>{tr(project.title, locale)}</h3>
      <p className={`mt-3 leading-relaxed text-body ${size === "lg" ? "text-[17px]" : ""}`}>{tr(project.tagline, locale)}</p>
      <p className="label mt-4">{project.stack.slice(0, 4).join(" · ")}</p>
    </>
  );
}

function ProjectLinks({ project, locale, t }: { project: Project; locale: Locale; t: Dict }) {
  return (
    <div className="mt-auto flex flex-wrap gap-2.5 pt-6">
      <Link href={`/${locale}/projects/${project.slug}`} className="btn-d btn-d-solid">
        {t.projects.caseStudy}
        <span className="sr-only"> — {tr(project.title, locale)}</span>
      </Link>
      {project.demo && (
        <a href={project.demo} className="btn-d" rel="noopener noreferrer" target="_blank">
          {t.d.work.demo} ↗<span className="sr-only"> — {tr(project.title, locale)}</span>
        </a>
      )}
    </div>
  );
}

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="rounded-xl bg-paper p-3.5">
      <dt className="label">{term}</dt>
      <dd className="mt-1.5 text-[15px] leading-snug">{children}</dd>
    </div>
  );
}
