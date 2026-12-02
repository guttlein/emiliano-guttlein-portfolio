import { getRepoStats } from "@/lib/github";
import { formatMonth, languageShare, type Project } from "@/lib/content";
import { dictionaries } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";

/** Last commit + language split for a project, from GitHub (cached 24 h) or the JSON fallback. */
export async function RepoMeta({ project, locale }: { project: Project; locale: Locale }) {
  const t = dictionaries[locale].projects;
  const stats = await getRepoStats(project.githubId, project.fallback);
  const langs = languageShare(stats.languages);

  return (
    <div className="font-mono text-xs text-muted">
      <dl className="flex flex-wrap gap-x-6 gap-y-1">
        <div className="flex gap-2">
          <dt>{t.lastCommit}</dt>
          <dd className="text-ink">{formatMonth(stats.pushedAt, locale)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="sr-only">Commits</dt>
          <dd className="text-ink">{t.commits(stats.commits)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="sr-only">{t.languages}</dt>
          <dd className="text-ink">{langs.map((l) => `${l.name} ${l.percent}%`).join(" · ")}</dd>
        </div>
      </dl>
      <div className="mt-2 flex h-1.5 w-full overflow-hidden bg-rule" aria-hidden="true">
        {langs.map((l, i) => (
          <span key={l.name} style={{ width: `${l.percent}%` }} className={i === 0 ? "bg-ink" : i === 1 ? "bg-accent" : "bg-muted"} />
        ))}
      </div>
      <p className="mt-2">{stats.source === "github" ? t.github : t.fallback}</p>
    </div>
  );
}
