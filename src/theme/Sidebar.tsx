import type { SidebarData } from "@rspress/core"
import { useLocation, usePage, useSidebarDynamic } from "@rspress/core/runtime"
import { Link, SidebarList } from "@rspress/core/theme-original"
import { useEffect, useRef, useState } from "react"
import { Icon } from "../components/ui"

function filterPages(data: SidebarData, words: string[], parent = ""): SidebarData {
  const matches: SidebarData = []
  for (const entry of data) {
    if (!("text" in entry)) continue
    const path = parent + " " + entry.text.toLowerCase()
    if ("items" in entry) {
      const items = filterPages(entry.items, words, path)
      if (items.length) matches.push({ ...entry, items, collapsed: false })
    } else if (words.every((word) => path.includes(word))) {
      matches.push(entry)
    }
  }
  return matches
}

// Rspress toggles groups by index. Keep filtered groups separate from the full menu.
function FilteredPages({ data, query }: { data: SidebarData; query: string }) {
  const [results, setResults] = useState(() => filterPages(data, query.split(/\s+/)))
  return results.length ? (
    <SidebarList sidebarData={results} setSidebarData={setResults} />
  ) : (
    <p className="wiki-sidebar-empty" role="status">No matching pages.</p>
  )
}

// Keep section anchors out of Rspress’s previous/next page list.
function BlockchainMenu({ filter }: { filter: string }) {
  const { page } = usePage()
  const { pathname, hash } = useLocation()
  const sections = page.toc.filter(({ depth }) => depth === 2)
  const words = filter.split(/\s+/)
  const activeId = sections.find(({ id }) => hash === "#" + id)?.id ?? ""
  const links = [{ text: "Overview", id: "" }, ...sections].filter(({ text }) => {
    const label = (page.title + " " + text).toLowerCase()
    return words.every(word => label.includes(word))
  })

  if (!links.length) return <p className="wiki-sidebar-empty" role="status">No matching pages.</p>
  return (
    <nav aria-label={page.title} className="wiki-guide-menu">
      <div className="rp-sidebar-item rp-sidebar-group" data-depth="0">{page.title}</div>
      {links.map(({ id, text }) => {
        const active = activeId === id
        return (
          <Link
            key={id}
            data-depth="0"
            className={`rp-sidebar-item${active ? " rp-sidebar-item--active" : ""}`}
            aria-current={active ? "location" : undefined}
            href={id ? "#" + id : pathname}
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
              // Rspress closes its mobile drawer on path changes only.
              document.querySelector<HTMLElement>(".rp-sidebar-menu__mask")?.click()
              if (!id) window.scrollTo(0, 0)
            }}
          >
            {text}
          </Link>
        )
      })}
    </nav>
  )
}

export function Sidebar() {
  const [data, setData] = useSidebarDynamic()
  const { pathname } = useLocation()
  const { page } = usePage()
  const isGuide = /^\/blockchains\/[^/]+/.test(pathname) && page.pageType === "doc"
  const [query, setQuery] = useState("")
  const filter = query.trim().toLowerCase()
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => setQuery(""), [pathname])

  useEffect(() => {
    const focusFilter = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return
      const field = input.current
      // A closed mobile drawer is translated off screen but still has a layout box.
      if (!field || field.getBoundingClientRect().right <= 0 || getComputedStyle(field).visibility === "hidden") return
      // Keep the table's existing shortcut when its search field is on screen.
      const table = document.querySelector(".wiki-table .wiki-search input")?.getBoundingClientRect()
      if (table && table.bottom > 0 && table.top < innerHeight) return
      event.preventDefault()
      field.focus()
      field.select()
    }
    document.addEventListener("keydown", focusFilter)
    return () => document.removeEventListener("keydown", focusFilter)
  }, [])

  return (
    <>
      {isGuide && (
        <Link href="/blockchains" className="wiki-search wiki-sidebar-back">
          <Icon name="arrowRight" />
          All blockchains
        </Link>
      )}
      <div className="wiki-search wiki-sidebar-filter" role="search" aria-label="Wiki menu">
        <Icon name="search" />
        <input
          ref={input}
          type="text"
          aria-label="Filter pages"
          placeholder="Filter pages"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) {
              event.stopPropagation()
              setQuery("")
            }
          }}
        />
        {query ? (
          <button type="button" aria-label="Clear filter" onClick={() => {
            setQuery("")
            input.current?.focus()
          }}>
            <Icon name="close" />
          </button>
        ) : (
          <kbd aria-hidden="true">/</kbd>
        )}
      </div>
      {isGuide ? <BlockchainMenu filter={filter} /> : filter
        ? <FilteredPages key={filter} data={data} query={filter} />
        : <SidebarList sidebarData={data} setSidebarData={setData} />}
    </>
  )
}
