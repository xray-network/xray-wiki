import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import type { Remote } from "./data"
import { commas } from "./format"

// Outline icons of the XRAY/Design kit (Heroicons v2.2.0, MIT, Copyright (c) Tailwind Labs, Inc.).
const ICONS = {
  copy: "M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75",
  close: "M6 18 18 6M6 6l12 12",
  check: "m4.5 12.75 6 6 9-13.5",
  search: "m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z",
  checkCircle: "M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  clock: "M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  chevronLeft: "M15.75 19.5 8.25 12l7.5-7.5",
  chevronRight: "m8.25 4.5 7.5 7.5-7.5 7.5",
  arrowUp: "M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18",
  arrowDown: "M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3",
  arrowVertical: "M7 8l5-5 5 5M12 3v18m-5-5 5 5 5-5",
  arrowUpRight: "m4.5 19.5 15-15m0 0H8.25m11.25 0v11.25",
  arrowRight: "M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3",
}

/**
 * An arrow drawn as SVG, so it looks the same on every system (text arrows come from whatever font has them): → to a
 * page, ↗ out to another site. Sized to the text around it. Styles: wiki.css, "Arrows".
 */
export function Arrow({ out = false }: { out?: boolean }) {
  return <Icon name={out ? "arrowUpRight" : "arrowRight"} className="wiki-arrow" />
}

export function Icon({ name, className }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  )
}

/* ---- Status of a remote view -------------------------------------------------------------------------------- */

/** What a data view shows instead of its data: a placeholder while loading, a retry after a failure. */
export function RemoteState({ remote, rows = 3, children }: { remote: Remote<unknown>; rows?: number; children: ReactNode }) {
  if (remote.error)
    return (
      <div className="wiki-notice" role="status">
        <span>Couldn’t load the data.</span>
        <button type="button" className="wiki-link-button" onClick={remote.retry}>
          Try again
        </button>
      </div>
    )
  if (remote.loading || remote.data === undefined)
    return (
      <div className="wiki-skeleton" aria-busy="true" aria-label="Loading">
        {Array.from({ length: rows }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    )
  return <>{children}</>
}

/* ---- Stat tiles ----------------------------------------------------------------------------------------------- */

export type Stat = { label: string; value: ReactNode; help?: string }

/** A ruled frame of figures: a mono caps label, the value, and a line saying what it measures. */
export function Stats({ items, caption }: { items: Stat[]; caption?: string }) {
  return (
    <div className="wiki-stats">
      {caption && <p className="wiki-stats__caption">{caption}</p>}
      <dl className="wiki-stats__grid">
        {items.map((item) => (
          <div className="wiki-stat" key={item.label}>
            <dt className="wiki-stat__label">{item.label}</dt>
            <dd className="wiki-stat__value">{item.value}</dd>
            {item.help && <dd className="wiki-stat__help">{item.help}</dd>}
          </div>
        ))}
      </dl>
    </div>
  )
}

/* ---- Small pieces --------------------------------------------------------------------------------------------- */

export function Tag({ tone = "neutral", children }: { tone?: "neutral" | "success" | "danger"; children: ReactNode }) {
  return <span className={`wiki-tag wiki-tag--${tone}`}>{children}</span>
}

export function useClipboard(text: string, onError?: () => void) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => {
    setState("idle")
    return () => clearTimeout(timer.current)
  }, [text])

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState("copied")
    } catch {
      setState("error")
      onError?.()
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState("idle"), 2000)
  }
  return { state, onCopy }
}

/** A value with a button that copies `copy` (the full hash or address when the value is shortened). */
export function Copyable({ children, copy }: { children: ReactNode; copy: string }) {
  const { state, onCopy } = useClipboard(copy)
  const label = state === "copied" ? "Copied!" : state === "error" ? "Unable to copy" : "Copy to clipboard"

  return (
    <span className="wiki-copyable">
      <span className="wiki-copyable__value">{children}</span>
      <button type="button" className="wiki-copy" onClick={onCopy} aria-label={label} title={label} data-state={state}>
        <Icon name={state === "copied" ? "check" : "copy"} />
      </button>
    </span>
  )
}

/* ---- Table ---------------------------------------------------------------------------------------------------- */

export type Column<T> = {
  key: string
  title: string
  render: (row: T, index: number) => ReactNode
  /** Makes the column sortable by this comparison (ascending). */
  sort?: (a: T, b: T) => number
  align?: "start" | "end"
  width?: string
}

type TableProps<T> = {
  columns: Column<T>[]
  rows: T[]
  rowKey: (row: T, index: number) => string | number
  /** Page sizes; the first is the default. Without it every row shows. */
  pageSizes?: number[]
  /** What the rows are, for the count beside the pager: "Commits". */
  noun?: string
  search?: { placeholder: string; match: (row: T, query: string) => boolean }
  caption?: string
}

export type TableSort = { key: string; dir: 1 | -1 }

/** A ruled table, with optional search ("/" focuses it), column sorting and pages. */
export function Table<T>({ columns, rows, rowKey, pageSizes, noun = "Records", search, caption }: TableProps<T>) {
  const [query, setQuery] = useState("")
  const [sort, setSort] = useState<TableSort | null>(null)
  const [pageSize, setPageSize] = useState(pageSizes?.[0] ?? Infinity)
  const [page, setPage] = useState(0)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!search) return
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as Element | null
      if (event.defaultPrevented || event.key !== "/" || target?.closest("input, textarea, select, [contenteditable]")) return
      if (!input.current?.offsetParent) return // the table is in a hidden tab
      event.preventDefault()
      input.current.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [search])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = search && q ? rows.filter((row) => search.match(row, q)) : rows
    const column = sort && columns.find((c) => c.key === sort.key)
    return column?.sort ? [...filtered].sort((a, b) => column.sort!(a, b) * sort!.dir) : filtered
  }, [rows, query, sort, columns, search])

  const pages = Math.max(1, Math.ceil(shown.length / pageSize))
  const current = Math.min(page, pages - 1)
  const visible = Number.isFinite(pageSize) ? shown.slice(current * pageSize, (current + 1) * pageSize) : shown

  const toggleSort = (key: string) => {
    setPage(0)
    setSort((s) => (s?.key !== key ? { key, dir: -1 } : s.dir === -1 ? { key, dir: 1 } : null))
  }

  const pager = pageSizes && (
    <Pager
      page={current}
      pages={pages}
      onPage={setPage}
      total={`${commas(shown.length)} ${noun}`}
      pageSize={pageSize}
      pageSizes={pageSizes}
      onPageSize={(size) => {
        setPageSize(size)
        setPage(0)
      }}
    />
  )

  return (
    <div className="wiki-table">
      {(search || pager) && (
        <div className="wiki-table__toolbar">
          {search && (
            <label className="wiki-search">
              <Icon name="search" />
              <input
                ref={input}
                type="search"
                value={query}
                placeholder={search.placeholder}
                aria-label={search.placeholder}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(0)
                }}
              />
              <kbd aria-hidden="true">/</kbd>
            </label>
          )}
          {pager}
        </div>
      )}
      <div className="wiki-table__scroll">
        <table>
          {caption && <caption>{caption}</caption>}
          <thead>
            <tr>
              {columns.map((column) => {
                const active = sort?.key === column.key
                return (
                  <th
                    key={column.key}
                    style={{ width: column.width }}
                    data-align={column.align}
                    aria-sort={active ? (sort!.dir === 1 ? "ascending" : "descending") : undefined}
                  >
                    {column.sort ? (
                      <button type="button" className="wiki-sort" onClick={() => toggleSort(column.key)} data-active={active || undefined}>
                        {column.title}
                        <Icon name={active ? (sort!.dir === 1 ? "arrowUp" : "arrowDown") : "arrowVertical"} className="wiki-arrow" />
                      </button>
                    ) : (
                      column.title
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="wiki-table__empty">
                  No data
                </td>
              </tr>
            ) : (
              visible.map((row, i) => (
                <tr key={rowKey(row, i)}>
                  {columns.map((column) => (
                    <td key={column.key} data-align={column.align}>
                      {column.render(row, current * (Number.isFinite(pageSize) ? pageSize : 0) + i)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {pageSizes && pages > 1 && <div className="wiki-table__footer">{pager}</div>}
    </div>
  )
}

function Pager(props: {
  page: number
  pages: number
  onPage: (page: number) => void
  total: string
  pageSize: number
  pageSizes: number[]
  onPageSize: (size: number) => void
}) {
  const { page, pages, onPage, total, pageSize, pageSizes, onPageSize } = props
  // First, last, and the pages around the current one.
  const numbers = [...new Set([0, page - 1, page, page + 1, pages - 1])].filter((n) => n >= 0 && n < pages).sort((a, b) => a - b)
  return (
    <nav className="wiki-pager" aria-label="Pages">
      <span className="wiki-pager__total">{total}</span>
      <button type="button" className="wiki-pager__step" onClick={() => onPage(page - 1)} disabled={page === 0} aria-label="Previous page">
        <Icon name="chevronLeft" />
      </button>
      {numbers.map((n, i) => (
        <span key={n} className="wiki-pager__group">
          {i > 0 && n - numbers[i - 1] > 1 && <span className="wiki-pager__gap">…</span>}
          <button type="button" className="wiki-pager__page" aria-current={n === page ? "page" : undefined} onClick={() => onPage(n)}>
            {n + 1}
          </button>
        </span>
      ))}
      <button type="button" className="wiki-pager__step" onClick={() => onPage(page + 1)} disabled={page >= pages - 1} aria-label="Next page">
        <Icon name="chevronRight" />
      </button>
      <select className="wiki-pager__size" value={pageSize} onChange={(event) => onPageSize(Number(event.target.value))} aria-label="Rows per page">
        {pageSizes.map((size) => (
          <option key={size} value={size}>
            {size} / page
          </option>
        ))}
      </select>
    </nav>
  )
}
