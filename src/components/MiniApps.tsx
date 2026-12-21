import { useState } from "react"
import { useRemote } from "./data"
import { Arrow, Icon, RemoteState } from "./ui"

const registry = "https://mini-app-registry.xray.app/api/v1/mini-apps"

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
}

function Filter({ label, options, value, onChange }: {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{label}</option>
      {[...new Set(options)].sort().map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  )
}

function MiniAppCard({ app }: { app: MiniApp }) {
  const slug = `${app.namespace}-${app.id}`
  return (
    <article className="wiki-app">
      <div className="wiki-app__head">
        <img src={app.icon} width={44} height={44} alt="" loading="lazy" />
        <div>
          <h2>{app.name}</h2>
          <span className="wiki-muted">{app.developer.name}{app.verified && " · Verified"}</span>
        </div>
      </div>
      <p>{app.description}</p>
      <div className="wiki-app__tags">
        {app.blockchains.map((chain) => <span className="wiki-tag" key={chain}>{chain}</span>)}
        {app.category.map((category) => <span key={category}>{category}</span>)}
      </div>
      <div className="wiki-app__links">
        <a href={`https://wiki.xraynetwork.io/mini-apps/${slug}/`} aria-label={`${app.name} documentation`}>
          Documentation <Arrow />
        </a>
        <a href={`https://xray.app/${app.namespace}/${app.id}`} aria-label={`Open ${app.name} in XRAY/App`} target="_blank" rel="noopener noreferrer">
          Open <Arrow out />
        </a>
      </div>
    </article>
  )
}

export function MiniApps() {
  const remote = useRemote<{ items: MiniApp[] }>(registry)
  const [query, setQuery] = useState("")
  const [chain, setChain] = useState("")
  const [category, setCategory] = useState("")
  const apps = remote.data?.items ?? []
  const term = query.trim().toLowerCase()
  const results = apps.filter((app) =>
    (!chain || app.blockchains.includes(chain)) &&
    (!category || app.category.includes(category)) &&
    [app.name, app.description, app.developer.name, `${app.namespace}-${app.id}`].some((text) => text.toLowerCase().includes(term))
  )

  return (
    <div className="wiki-view wiki-directory rp-not-doc">
      <RemoteState remote={remote}>
        <div className="wiki-directory__filters">
          <label className="wiki-search">
            <Icon name="search" />
            <input type="search" placeholder="Search mini apps" aria-label="Search mini apps" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <Filter label="All blockchains" options={apps.flatMap((app) => app.blockchains)} value={chain} onChange={setChain} />
          <Filter label="All categories" options={apps.flatMap((app) => app.category)} value={category} onChange={setCategory} />
        </div>
        <div className="wiki-muted" role="status">
          {results.length ? `${results.length} mini app${results.length === 1 ? "" : "s"}` :
            apps.length ? "No mini apps match your search and filters." : "No mini apps are published yet."}
        </div>
        <div className="wiki-directory__grid">
          {results.map((app) => <MiniAppCard key={`${app.namespace}/${app.id}`} app={app} />)}
        </div>
      </RemoteState>
    </div>
  )
}
