import { useEffect, useId, useRef, useState, type ReactNode } from "react"

type Selection = { active: number; onChange: (index: number) => void }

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
