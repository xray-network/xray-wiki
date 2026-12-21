import { STATS_API, useRemote } from "./data"
import { Source } from "./Dataset"
import type { Era } from "./types"
import { Icon, RemoteState } from "./ui"

const phases = { done: "Past", now: "Current", next: "Upcoming" }
const status = { done: "Complete", in_progress: "In progress", planned: "Planned" }
const month = (value: string) =>
  new Date(value + "-01").toLocaleString("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })

function span({ from, to }: Era) {
  if (!from) return null
  return to ? `${month(from)} – ${month(to)}` : `From ${month(from)}`
}

export default function Roadmap() {
  const url = STATS_API + "/roadmap"
  const remote = useRemote<{ eras: Era[] }>(url)
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={remote} rows={8}>
        <ol className="wiki-timeline">
          {remote.data?.eras.map((era) => (
            <li className="wiki-timeline__item" data-status={era.status} key={era.id}>
              <span className="wiki-timeline__dot">
                <Icon name={era.status === "done" ? "checkCircle" : "clock"} />
              </span>
              <h3 className="wiki-timeline__title">
                {era.name} · {era.theme}
              </h3>
              <div className="wiki-muted">{[phases[era.status], span(era)].filter(Boolean).join(" · ")}</div>
              <p className="wiki-timeline__text">{era.summary}</p>
              <ul className="wiki-timeline__steps">
                {era.items.map((item) => (
                  <li key={item.id}>
                    <span>{item.title}</span>
                    <small data-status={item.status}>{status[item.status]}</small>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <Source name="Roadmap data" href={url} />
      </RemoteState>
    </div>
  )
}
