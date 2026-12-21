import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { compact } from "./format"

export type Series = {
  name: string
  values: number[]
  /** bar: a bar per point. area: a filled line (stacked on the previous areas when the chart is stacked). */
  kind: "bar" | "area"
  /** A CSS color, normally a --wiki-series-* variable so each theme takes its own step. */
  color: string
  /** A quiet outline with a light wash: a reference level, not a measured quantity. */
  muted?: boolean
}

export type TooltipRow = { label: string; value: string; color?: string }

type ChartProps = {
  labels: (number | string)[]
  series: Series[]
  stacked?: boolean
  xTitle: string
  yTitle: string
  /** What the chart shows, for screen readers. */
  summary: string
  tooltipTitle: (index: number) => string
  tooltipRows: (index: number) => TooltipRow[]
  height?: number
}

const M = { top: 12, right: 12, bottom: 44, left: 64 }

/** Round tick steps (1, 2, 5 × 10ⁿ) covering 0..max in about `count` steps. */
function niceTicks(max: number, count = 5) {
  if (max <= 0) return [0, 1]
  const raw = max / count
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? raw
  const ticks: number[] = []
  for (let v = 0; v < max + step / 2; v += step) ticks.push(v)
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step)
  return ticks
}

/**
 * A time-series chart on one value axis: bars and areas, optionally stacked, with a crosshair and a tooltip under
 * the pointer (or the arrow keys, once focused). Marks draw in the theme's own variables, so a theme switch
 * repaints them without a re-render.
 */
export function Chart({
  labels,
  series,
  stacked,
  xTitle,
  yTitle,
  summary,
  tooltipTitle,
  tooltipRows,
  height = 300,
}: ChartProps) {
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const n = labels.length
  const plotW = Math.max(0, width - M.left - M.right)
  const plotH = height - M.top - M.bottom
  const band = n ? plotW / n : 0

  // Stacked areas sit on the running total of the areas before them.
  const { bases, max } = useMemo(() => {
    const running = new Array(n).fill(0)
    const bases = series.map((s) => {
      if (!stacked || s.kind !== "area") return null
      const base = running.slice()
      s.values.forEach((v, i) => (running[i] += v || 0))
      return base
    })
    const tops = series.flatMap((s, k) => s.values.map((v, i) => (v || 0) + (bases[k]?.[i] ?? 0)))
    return { bases, max: Math.max(0, ...tops) }
  }, [series, stacked, n])

  const ticks = niceTicks(max)
  const yMax = ticks[ticks.length - 1] || 1
  const y = (v: number) => M.top + plotH - (v / yMax) * plotH
  const x = (i: number) => M.left + band * (i + 0.5)

  // About one x label per 80px, on evenly spaced points.
  const xEvery = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(plotW / 80))))

  const areaPath = (values: number[], base: number[] | null) => {
    if (!n) return ""
    const top = values.map((v, i) => `${x(i)},${y((v || 0) + (base?.[i] ?? 0))}`)
    const bottom = values.map((_, i) => `${x(i)},${y(base?.[i] ?? 0)}`).reverse()
    return `M${top.join("L")}L${bottom.join("L")}Z`
  }
  const linePath = (values: number[], base: number[] | null) =>
    n ? `M${values.map((v, i) => `${x(i)},${y((v || 0) + (base?.[i] ?? 0))}`).join("L")}` : ""

  const onPointer = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const i = Math.floor((event.clientX - rect.left - M.left) / band)
    setActive(i >= 0 && i < n ? i : null)
  }
  const onKey = (event: KeyboardEvent<SVGSVGElement>) => {
    if (!n) return
    const step = event.shiftKey ? 10 : 1
    if (event.key === "ArrowRight") setActive((a) => Math.min(n - 1, (a ?? -1) + step))
    else if (event.key === "ArrowLeft") setActive((a) => Math.max(0, (a ?? n) - step))
    else if (event.key === "Escape") setActive(null)
    else return
    event.preventDefault()
  }

  const barWidth = Math.max(1, band > 4 ? band - 2 : band)
  const tooltipLeft = active === null ? 0 : x(active)
  const flip = tooltipLeft > width / 2

  return (
    <figure className="wiki-chart">
      {series.length > 1 && (
        <figcaption className="wiki-chart__legend">
          {series.map((s) => (
            <span key={s.name} className="wiki-chart__key">
              <i style={{ background: s.color }} data-muted={s.muted || undefined} />
              {s.name}
            </span>
          ))}
        </figcaption>
      )}
      <div ref={box} className="wiki-chart__plot" style={{ height }}>
        {width > 0 && (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={summary}
            tabIndex={0}
            onPointerDown={onPointer}
            onPointerMove={onPointer}
            onPointerLeave={() => setActive(null)}
            onBlur={() => setActive(null)}
            onKeyDown={onKey}
          >
            {ticks.map((t) => (
              <g key={t} className="wiki-chart__grid">
                <line x1={M.left} x2={M.left + plotW} y1={y(t)} y2={y(t)} />
                <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
                  {compact(t)}
                </text>
              </g>
            ))}
            {labels.map((label, i) =>
              i % xEvery === 0 ? (
                <text key={i} className="wiki-chart__tick" x={x(i)} y={M.top + plotH + 18} textAnchor="middle">
                  {label}
                </text>
              ) : null
            )}
            <text className="wiki-chart__title" x={M.left + plotW / 2} y={height - 4} textAnchor="middle">
              {xTitle}
            </text>
            <text
              className="wiki-chart__title"
              transform={`translate(12 ${M.top + plotH / 2}) rotate(-90)`}
              textAnchor="middle"
            >
              {yTitle}
            </text>

            {series.map((s, k) =>
              s.kind === "area" ? (
                <g key={s.name}>
                  <path d={areaPath(s.values, bases[k])} fill={s.color} fillOpacity={s.muted ? 0.08 : 0.85} />
                  <path
                    d={linePath(s.values, bases[k])}
                    fill="none"
                    stroke={s.muted ? s.color : "var(--xr-panel)"}
                    strokeWidth={s.muted ? 1.5 : 1}
                    strokeLinejoin="round"
                  />
                </g>
              ) : (
                <g key={s.name} fill={s.color}>
                  {s.values.map((v, i) =>
                    v > 0 ? (
                      <rect
                        key={i}
                        x={x(i) - barWidth / 2}
                        y={y(v)}
                        width={barWidth}
                        height={Math.max(0, y(0) - y(v))}
                        rx={barWidth >= 8 ? 2 : 0}
                        opacity={active === null || active === i ? 1 : 0.55}
                      />
                    ) : null
                  )}
                </g>
              )
            )}

            <line className="wiki-chart__axis" x1={M.left} x2={M.left + plotW} y1={y(0)} y2={y(0)} />
            {active !== null && (
              <line className="wiki-chart__crosshair" x1={x(active)} x2={x(active)} y1={M.top} y2={M.top + plotH} />
            )}
          </svg>
        )}
        {active !== null && (
          <div
            className="wiki-chart__tooltip"
            role="status"
            style={{
              left: Math.max(0, Math.min(width - 270, flip ? tooltipLeft - 282 : tooltipLeft + 12)),
              top: M.top,
              width: Math.min(width, 270),
            }}
          >
            <strong>{tooltipTitle(active)}</strong>
            {tooltipRows(active).map((row) => (
              <span key={row.label} className="wiki-chart__row">
                {row.color && <i style={{ background: row.color }} />}
                <span>{row.label}</span>
                <b>{row.value}</b>
              </span>
            ))}
          </div>
        )}
      </div>
    </figure>
  )
}
