import type { ReactNode } from "react"
import { STATS_API, useRemote } from "./data"
import type { Cached } from "./types"
import { RemoteState } from "./ui"

export function Source({ href, name, at, stale }: { href: string; name: string; at?: string; stale?: boolean }) {
  return (
    <div className="wiki-source">
      <a href={href} target="_blank" rel="noopener noreferrer">
        {name}
      </a>
      {at && (
        <time dateTime={at}>
          {new Date(at).toLocaleString("en-GB", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "UTC",
          })}{" "}
          UTC
        </time>
      )}
      {stale && <span>Last cached data</span>}
    </div>
  )
}

/** A Stats API response, including the timestamp of this specific dataset. */
export function Dataset<T>({
  path,
  children,
  showSource = true,
}: {
  path: string
  showSource?: boolean
  children: (data: T) => ReactNode
}) {
  const href = STATS_API + path
  const remote = useRemote<Cached<T>>(href)
  const result = remote.data
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={remote}>
        {result && children(result.data)}
        {showSource && <Source href={href} name="XRAY Stats API" at={result?.updated_at} stale={result?.stale} />}
      </RemoteState>
    </div>
  )
}
