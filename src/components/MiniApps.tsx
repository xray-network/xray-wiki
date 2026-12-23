import { useState } from "react"
import { Link } from "@rspress/core/theme"
import { REGISTRY, useRemote } from "./data"
import { Arrow, Icon, RemoteState, Stats } from "./ui"

import { Source } from "./Dataset"
import { commas } from "./format"
import { networks } from "./networks"
import { projectLabels } from "./ProjectLinks"

type MiniApp = {
  namespace: string
  id: string
  name: string
  description: string
  icon: string
  blockchains: string[]
  category: string[]
  developer: { name: string }
  verified: boolean
  activity: {
    as_of: string
    sessions: { last_30_days: number; total: number }
    active_accounts: { last_30_days: number }
  }
}

const docs = (app: MiniApp) => `https://wiki.xraynetwork.io/mini-apps/${app.namespace}-${app.id}/`
const sessions = (apps: MiniApp[]) => apps.reduce((sum, app) => sum + app.activity.sessions.last_30_days, 0)
const updated = (apps: MiniApp[]) =>
  apps
    .map((app) => app.activity.as_of)
    .sort()
    .at(-1)

function useCatalog() {
  return useRemote<MiniApp[], { items: MiniApp[] }>(REGISTRY, {
    pick: ({ items }) => [...items].sort((a, b) => b.activity.sessions.last_30_days - a.activity.sessions.last_30_days),
  })
}

export function AppFigures() {
  const remote = useCatalog()
  const apps = remote.data ?? []
  const developers = new Set(apps.map((app) => app.developer.name)).size
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={remote}>
        <Stats
          items={[
            {
              label: "Mini apps",
              value: apps.length,
              help: `${apps.filter((app) => app.namespace === "xray").length} by XRAY · ${developers} developer${developers === 1 ? "" : "s"} in total`,
            },
            {
              label: "Sessions · 30 days",
              value: commas(sessions(apps)),
              help: `${commas(apps.reduce((sum, app) => sum + app.activity.sessions.total, 0))} since tracking began`,
            },
            {
              label: "Active accounts · 30 days",
              value: commas(apps.reduce((sum, app) => sum + app.activity.active_accounts.last_30_days, 0)),
              help: "Counted once per mini app",
            },
          ]}
        />
        <Source href={REGISTRY} name="Mini App Registry" at={updated(apps)} />
      </RemoteState>
    </div>
  )
}

export function ChainDirectory() {
  const remote = useCatalog()
  return (
    <div className="wiki-view rp-not-doc">
      <div className="wiki-table__scroll wiki-networks">
        <table aria-label="Network support and mini app activity">
          <thead>
            <tr>
              <th>Network</th>
              <th>Asset</th>
              <th>XRAY/App</th>
              <th>Mini apps</th>
              <th>Sessions · 30 days</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(networks).map(([id, { name, asset }]) => {
              const apps = remote.data?.filter((app) => app.blockchains.includes(id))
              return (
                <tr key={id}>
                  <td>
                    <Link className="wiki-link" href={`/blockchains/${id}`}>
                      {name}
                    </Link>
                  </td>
                  <td>{asset}</td>
                  <td data-label="XRAY/App">{id === "cardano" ? "Available" : "—"}</td>
                  <td data-label="Mini apps">{apps?.length ?? "—"}</td>
                  <td data-label="Sessions · 30 days">{apps?.length ? commas(sessions(apps)) : "—"}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <RemoteState remote={remote} rows={1}>
        <Source href={REGISTRY} name="Mini App Registry" at={updated(remote.data ?? [])} />
      </RemoteState>
    </div>
  )
}

export function ChainApps({ chain }: { chain: keyof typeof networks }) {
  const remote = useCatalog()
  const apps = remote.data?.filter((app) => app.blockchains.includes(chain)) ?? []
  if (remote.data && !apps.length) return null
  return (
    <div className="wiki-view rp-not-doc">
      <RemoteState remote={remote}>
        <ul className="wiki-rows">
          {apps.map((app) => (
            <li key={docs(app)}>
              <span>
                <a className="wiki-link" href={docs(app)}>
                  {app.name}
                </a>
                <small>{app.description}</small>
              </span>
              <span>{commas(app.activity.sessions.last_30_days)} sessions</span>
            </li>
          ))}
        </ul>
        <Source href={REGISTRY} name="Mini App Registry · 30-day sessions" at={updated(remote.data ?? [])} />
      </RemoteState>
    </div>
  )
}

function Filter({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{label}</option>
      {[...new Set(options)].sort().map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}

function MiniAppCard({ app }: { app: MiniApp }) {
  return (
    <article className="wiki-app">
      <div className="wiki-app__head">
        <img src={app.icon} width={44} height={44} alt="" loading="lazy" />
        <div>
          <h2>{app.name}</h2>
          <span className="wiki-muted">
            {app.developer.name}
            {app.verified && " · Verified"}
          </span>
        </div>
      </div>
      <p>{app.description}</p>
      <div className="wiki-app__tags">
        {app.blockchains.map((chain) => (
          <span className="wiki-tag" key={chain}>
            {chain}
          </span>
        ))}
        {app.category.map((category) => (
          <span key={category}>{category}</span>
        ))}
      </div>
      <div className="wiki-muted">
        {commas(app.activity.sessions.last_30_days)} sessions · {commas(app.activity.active_accounts.last_30_days)}{" "}
        active accounts in 30 days
      </div>
      <div className="wiki-app__links">
        <a href={docs(app)} aria-label={`${projectLabels.docs} for ${app.name}`}>
          {projectLabels.docs} <Arrow />
        </a>
        <a
          href={`https://xray.app/${app.namespace}/${app.id}`}
          aria-label={`${projectLabels.miniApp} · ${app.name} in XRAY/App`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {projectLabels.miniApp} <Arrow out />
        </a>
      </div>
    </article>
  )
}

export function MiniApps() {
  const remote = useCatalog()
  const [query, setQuery] = useState("")
  const [chain, setChain] = useState("")
  const [category, setCategory] = useState("")
  const apps = remote.data ?? []
  const term = query.trim().toLowerCase()
  const results = apps.filter(
    (app) =>
      (!chain || app.blockchains.includes(chain)) &&
      (!category || app.category.includes(category)) &&
      [app.name, app.description, app.developer.name, `${app.namespace}-${app.id}`].some((text) =>
        text.toLowerCase().includes(term)
      )
  )

  return (
    <div className="wiki-view wiki-directory rp-not-doc">
      <RemoteState remote={remote}>
        <div className="wiki-directory__filters">
          <label className="wiki-search">
            <Icon name="search" />
            <input
              type="search"
              placeholder="Search mini apps"
              aria-label="Search mini apps"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <Filter
            label="All blockchains"
            options={apps.flatMap((app) => app.blockchains)}
            value={chain}
            onChange={setChain}
          />
          <Filter
            label="All categories"
            options={apps.flatMap((app) => app.category)}
            value={category}
            onChange={setCategory}
          />
        </div>
        <div className="wiki-muted" role="status">
          {results.length
            ? `${results.length} mini app${results.length === 1 ? "" : "s"}`
            : apps.length
              ? "No mini apps match your search and filters."
              : "0 published mini apps"}
        </div>
        <div className="wiki-directory__grid">
          {results.map((app) => (
            <MiniAppCard key={`${app.namespace}/${app.id}`} app={app} />
          ))}
        </div>
        <Source href={REGISTRY} name="Mini App Registry" at={updated(apps)} />
      </RemoteState>
    </div>
  )
}
