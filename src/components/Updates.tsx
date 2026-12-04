import { GRAPH_STATS, PROJECTS_MAP, useRemote } from "./data"
import { date, dateTime } from "./format"
import type { LatestUpdate, StatsGithub } from "./types"
import { RemoteState, Table, type Column } from "./ui"

const commitColumns: Column<StatsGithub>[] = [
  {
    key: "author",
    title: "Author",
    width: "64px",
    render: (row) => (
      <a href={row.author_url} target="_blank" rel="noopener noreferrer" title={row.author}>
        <img className="wiki-avatar" src={row.author_avatar} alt={row.author} loading="lazy" width={32} height={32} />
      </a>
    ),
  },
  {
    key: "repo",
    title: "Repository",
    render: (row) => (
      <>
        <a className="wiki-link" href={row.branch_url} target="_blank" rel="noopener noreferrer">
          {row.repo_name}
        </a>
        <div className="wiki-muted">Branch: {row.branch_name}</div>
      </>
    ),
  },
  { key: "message", title: "Message", render: (row) => <span className="wiki-wrap">{row.message}</span> },
  {
    key: "sha",
    title: "Commit",
    render: (row) => (
      <a className="wiki-link wiki-mono" href={row.url} target="_blank" rel="noopener noreferrer">
        {row.sha.substring(0, 7)}
      </a>
    ),
  },
  { key: "visibility", title: "Visibility", render: (row) => (row.repo_private ? "Private" : "Public") },
  { key: "date", title: "Date", render: (row) => <span className="wiki-nowrap">{dateTime(row.date)}</span> },
]

/** Commits across the XRAY/Network repositories over the last six months. */
export function GithubUpdates() {
  const remote = useRemote<StatsGithub[], { data?: StatsGithub[] }>(`${GRAPH_STATS}/git-commits`, { pick: (raw) => raw.data ?? [] })
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={remote} rows={8}>
        <Table columns={commitColumns} rows={remote.data ?? []} rowKey={(row, i) => `${row.sha}-${row.repo_name}-${i}`} pageSizes={[25, 50, 100]} noun="Commits" />
      </RemoteState>
    </div>
  )
}

const updateColumns: Column<LatestUpdate>[] = [
  { key: "date", title: "Date", width: "96px", render: (row) => <span className="wiki-nowrap">{date(row.date)}</span> },
  {
    key: "items",
    title: "Update",
    render: (row) =>
      row.items.length > 0 && (
        <ol className="wiki-list">
          {row.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      ),
  },
]

/** New features, backend and infrastructure updates, and ecosystem initiatives, newest first. */
export function LatestUpdates() {
  const remote = useRemote<LatestUpdate[]>(`${PROJECTS_MAP}/latest_updates.json`)
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={remote} rows={8}>
        <Table columns={updateColumns} rows={remote.data ?? []} rowKey={(row, i) => `${row.date}-${i}`} pageSizes={[25, 50, 100]} noun="Records" />
      </RemoteState>
    </div>
  )
}
