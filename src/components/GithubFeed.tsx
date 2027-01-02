import { z } from "zod";
import { profile } from "@/data/profile";
const user = new URL(profile.github).pathname.slice(1);
const name = z.string().regex(/^[\w.-]+$/);
const repos = z.array(
  z.object({
    name,
    language: z.string().nullable(),
    fork: z.boolean(),
    pushed_at: z.string().nullable().optional(),
  }),
);
const events = z.array(
  z.object({
    type: z.string(),
    created_at: z.string(),
    repo: z.object({ name: z.string().regex(/^[\w.-]+\/[\w.-]+$/) }),
  }),
);
async function read<T>(path: string, schema: z.ZodType<T>): Promise<T | null> {
  try {
    const result = await fetch(
      "https://api.github.com/users/" + user + "/" + path,
      {
        next: { revalidate: 1800 },
        headers: { Accept: "application/vnd.github+json" },
        signal: AbortSignal.timeout(4000),
      },
    );
    if (result.ok) return schema.parse(await result.json());
  } catch {}
  return null;
}
export async function GithubFeed() {
  const [list, activity] = await Promise.all([
    read("repos?sort=pushed&per_page=30", repos),
    read("events/public?per_page=5", events),
  ]);
  const languages = new Map<string, number>();
  for (const repo of list || [])
    if (repo.language && !repo.fork)
      languages.set(repo.language, (languages.get(repo.language) || 0) + 1);
  return (
    <section className="wrap feed">
      <span className="label">GitHub / public activity</span>
      <div className="feed-grid">
        <div>
          <h3>Repositories</h3>
          {list?.slice(0, 3).map((r) => (
            <a href={profile.github + "/" + r.name} key={r.name}>
              {r.name}
              <small>{r.language} ↗</small>
            </a>
          ))}
          {!!languages.size && (
            <p>
              Primary languages by repository ·{" "}
              {Array.from(languages)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 4)
                .map(([l, n]) => l + " (" + n + ")")
                .join(" · ")}
              <br />
              Latest {list?.length} public repositories, excluding forks from
              counts.
            </p>
          )}
        </div>
        <div>
          <h3>
            {activity?.length ? "Recent events" : "Recent repository pushes"}
          </h3>
          {activity?.slice(0, 3).map((e, i) => (
            <a key={i} href={"https://github.com/" + e.repo.name}>
              <span>
                {e.type.replace(/Event$/, "")} · {e.repo.name}
              </span>
              <small>{e.created_at.slice(0, 10)}</small>
            </a>
          ))}
          {!activity?.length &&
            list
              ?.filter((r) => r.pushed_at)
              .slice(0, 3)
              .map((r) => (
                <a
                  href={profile.github + "/" + r.name + "/commits"}
                  key={r.name}
                >
                  {r.name}
                  <small>{r.pushed_at?.slice(0, 10)}</small>
                </a>
              ))}
          {!list?.length && !activity?.length && (
            <p>Activity is temporarily unavailable.</p>
          )}
          <a href={profile.github}>View profile & contribution history ↗</a>
        </div>
      </div>
    </section>
  );
}
