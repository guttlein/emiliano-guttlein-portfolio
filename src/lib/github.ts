import { cacheLife } from "next/cache";

export type RepoStats = {
  pushedAt: string;
  commits: number;
  languages: Record<string, number>;
  source: "github" | "fallback";
};

type Fallback = { pushedAt: string; commits: number; languages: Record<string, number> };

/** Commit total from a per_page=1 listing: the "last" page number in the Link header. */
const commitCount = (res: Response, body: unknown) =>
  Number(res.headers.get("link")?.match(/[?&]page=(\d+)>; rel="last"/)?.[1] ?? (Array.isArray(body) ? body.length : NaN));

const isLanguages = (v: unknown): v is Record<string, number> =>
  typeof v === "object" && v !== null && Object.values(v).every((n) => typeof n === "number");

/**
 * Repo metadata from the GitHub API, cached like ISR (served from cache, refreshed in the
 * background every 24 h). Repos are referenced by numeric id so private repo names never
 * reach the client or the public source. Any failure falls back to content/projects.json.
 */
export async function getRepoStats(githubId: number, fallback: Fallback): Promise<RepoStats> {
  "use cache";
  const token = process.env.GITHUB_TOKEN;

  if (token) {
    try {
      const init = {
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "X-GitHub-Api-Version": "2022-11-28",
        },
      };
      const base = `https://api.github.com/repositories/${githubId}`;
      const [repoRes, langRes, commitsRes] = await Promise.all([
        fetch(base, init),
        fetch(`${base}/languages`, init),
        fetch(`${base}/commits?per_page=1`, init),
      ]);
      if (repoRes.ok && langRes.ok && commitsRes.ok) {
        const repo: unknown = await repoRes.json();
        const languages: unknown = await langRes.json();
        const commits = commitCount(commitsRes, await commitsRes.json());
        const pushedAt = (repo as { pushed_at?: unknown } | null)?.pushed_at;
        if (typeof pushedAt === "string" && isLanguages(languages) && Number.isInteger(commits)) {
          cacheLife({ stale: 300, revalidate: 86_400, expire: 604_800 });
          return { pushedAt, commits, languages, source: "github" };
        }
      }
    } catch {
      // network/API error: use the fallback below
    }
  }

  // Retry sooner when GitHub was unavailable or no token is configured.
  cacheLife({ stale: 300, revalidate: 3_600, expire: 86_400 });
  return { ...fallback, source: "fallback" };
}
