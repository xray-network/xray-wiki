import { Dataset } from "./Dataset"
import { commas, day } from "./format"
import type { Commit, Development as GitStats } from "./types"
import { Stats } from "./ui"

export function Development({ recent = false }: { recent?: boolean }) {
  return (
    <Dataset<GitStats> path="/git">
      {(activity) => (
        <>
          <Stats
            items={[
              {
                label: "Commits · 90 days",
                value: commas(activity.commits_count),
                help: activity.last_commit ? `Latest on ${day(activity.last_commit.date)}` : undefined,
              },
              {
                label: "Commits · 30 days",
                value: commas(activity.commits_30d),
                help: activity.commits_30d >= 30 ? `About ${Math.round(activity.commits_30d / 30)} per day` : undefined,
              },
              {
                label: "Repositories",
                value: commas(activity.repos_count),
                help: `${activity.repos.filter((r) => r.commits > 0).length} with commits in 90 days`,
              },
            ]}
          />
          {recent && (
            <Dataset<(Commit | null)[]> path="/git/commits?limit=8" showSource={false}>
              {(commits) => (
                <ul className="wiki-rows">
                  {commits.map((commit) => {
                    if (!commit) return null
                    const repo = activity.repos.find((repo) => repo.name === commit.repo)
                    const title = commit.message.split("\n")[0]
                    return (
                      <li key={commit.repo + commit.sha}>
                        <span>
                          {repo && !repo.private ? (
                            <a className="wiki-link" href={commit.url} target="_blank" rel="noopener noreferrer">
                              {title}
                            </a>
                          ) : (
                            title
                          )}
                          <small>
                            {commit.repo} · {repo?.private ? "Private" : commit.sha.slice(0, 7)}
                          </small>
                        </span>
                        <time>{day(commit.date)}</time>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Dataset>
          )}
        </>
      )}
    </Dataset>
  )
}
