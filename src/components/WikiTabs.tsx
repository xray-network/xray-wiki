import { useLocation } from "@rspress/core/runtime"
import { Children, isValidElement, useEffect, useId, useRef, useState, type ReactNode } from "react"

type Selection = { active: number; onChange: (index: number) => void }

/** Use the homepage's fragment URLs and keep the router's history state intact. */
export function useSectionHash() {
  const location = useLocation()
  const [hash, setHash] = useState("")
  useEffect(() => {
    const read = () => setHash(window.location.hash.slice(1))
    read()
    window.addEventListener("hashchange", read)
    return () => window.removeEventListener("hashchange", read)
  }, [location.hash])

  // Headings in inactive sections only exist once their panel has mounted.
  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash)
    if (target && !target.classList.contains("wiki-tab-anchor")) target.scrollIntoView()
  }, [hash])

  function select(id: string) {
    window.history.replaceState(window.history.state, "", "#" + id)
    setHash(id)
  }
  return { hash, select }
}

/** Each MDX section supplies its own label, URL fragment and panel. */
export function StatsTabs({ children }: { children: ReactNode }) {
  const { hash, select } = useSectionHash()
  type Section = { id: string; "aria-label": string; children: ReactNode }
  const tabs = Children.toArray(children)
    .filter(isValidElement<Section>)
    .map((child) => child.props)
  const aliases: Record<string, string> = {
    "fund-balances": "token",
    "daily-requests": "graph",
    "delegators-and-blocks-per-epoch": "stake",
  }
  const index = tabs.findIndex((tab) => tab.id === (aliases[hash] ?? hash))
  return (
    <WikiTabs
      label="Stats"
      className="wiki-segments"
      anchors={tabs.map((tab) => tab.id)}
      labels={tabs.map((tab) => tab["aria-label"])}
      panels={tabs.map((tab) => tab.children)}
      selection={{ active: Math.max(0, index), onChange: (i) => select(tabs[i].id) }}
    />
  )
}

export function WikiTabs({
  label,
  className,
  labels,
  panels,
  selection,
  anchors,
}: {
  label: string
  className: string
  labels: ReactNode[]
  selection?: Selection
  anchors?: string[]
  panels: ReactNode[]
}) {
  const id = useId()
  const [local, setLocal] = useState(0)
  const { active, onChange } = selection ?? { active: local, onChange: setLocal }
  const list = useRef<HTMLDivElement>(null)
  const segmented = !!selection

  // Keep the selected segment in view on narrow screens without moving the page vertically.
  useEffect(() => {
    const strip = list.current
    if (!strip || !segmented) return
    const reveal = () => {
      const button = strip.children[active] as HTMLElement
      if (button.offsetLeft < strip.scrollLeft) strip.scrollLeft = button.offsetLeft - 4
      else if (button.offsetLeft + button.offsetWidth > strip.scrollLeft + strip.clientWidth)
        strip.scrollLeft = button.offsetLeft + button.offsetWidth - strip.clientWidth + 4
    }
    reveal()
    const observer = new ResizeObserver(reveal)
    observer.observe(strip)
    // Status badges can change the width of earlier buttons once fund data arrives.
    for (const button of Array.from(strip.children)) observer.observe(button)
    return () => observer.disconnect()
  }, [active, segmented])

  return (
    <div className={className}>
      {anchors?.map((anchor) => (
        <span className="wiki-tab-anchor" key={anchor} id={anchor} aria-hidden="true" />
      ))}
      <div ref={list} role="tablist" aria-label={label}>
        {labels.map((name, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel-${i}`}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => onChange(i)}
            onKeyDown={(event) => {
              let next
              switch (event.key) {
                case "ArrowLeft":
                  next = (i + labels.length - 1) % labels.length
                  break
                case "ArrowRight":
                  next = (i + 1) % labels.length
                  break
                case "Home":
                  next = 0
                  break
                case "End":
                  next = labels.length - 1
                  break
                default:
                  return
              }
              event.preventDefault()
              onChange(next)
              document.getElementById(`${id}-tab-${next}`)?.focus()
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {panels.map((block, i) => (
        <div key={i} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} hidden={i !== active}>
          {(!selection || active === i) && block}
        </div>
      ))}
    </div>
  )
}
