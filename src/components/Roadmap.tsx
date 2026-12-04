import { PROJECTS_MAP, useRemote } from "./data"
import type { RoadmapYear } from "./types"
import { Icon, RemoteState } from "./ui"

const STATUS = { completed: "Completed:", in_progress: "In Progress:", awaiting: "Awaiting:" } as const

/** The roadmap by year: each milestone on a timeline, done or in progress, with its areas and steps. */
export default function Roadmap() {
  const remote = useRemote<RoadmapYear[]>(`${PROJECTS_MAP}/roadmap.json`)
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={remote} rows={8}>
        {(remote.data ?? []).map((year) => (
          <section key={year.year} className="wiki-roadmap">
            <h3 className="wiki-roadmap__year">
              {year.year} — {year.title}
            </h3>
            <ol className="wiki-timeline">
              {year.data.map((milestone, i) => (
                <li key={i} className="wiki-timeline__item" data-status={milestone.status}>
                  <span className="wiki-timeline__dot" aria-label={milestone.status === "completed" ? "Completed" : "In progress"}>
                    <Icon name={milestone.status === "completed" ? "checkCircle" : "clock"} />
                  </span>
                  <strong className="wiki-timeline__title">{milestone.title}</strong>
                  {milestone.areas && milestone.areas.length > 0 && (
                    <div className="wiki-timeline__areas">
                      {milestone.areas.map((area) => (
                        <span key={area} className="wiki-tag wiki-tag--neutral">
                          {area}
                        </span>
                      ))}
                    </div>
                  )}
                  {milestone.description && <p className="wiki-timeline__text">{milestone.description}</p>}
                  {milestone.items && milestone.items.length > 0 && (
                    <ol className="wiki-timeline__steps">
                      {milestone.items.map((item, k) => (
                        <li key={k}>
                          <small>{STATUS[item.status] ?? STATUS.awaiting}</small> {item.description}
                        </li>
                      ))}
                    </ol>
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </RemoteState>
    </div>
  )
}
