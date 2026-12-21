import { useEffect, useId, useState } from "react"
import { createPortal } from "react-dom"
import { STATS_API, useRemote } from "./data"
import { cardanoUsd, units, usd } from "./format"
import type { Cached, StatsPrice } from "./types"
import { Source } from "./Dataset"

const priceUrl = STATS_API + "/prices"
export const useAdaPrice = () => useRemote<Cached<StatsPrice>>(priceUrl)
type Quote = ReturnType<typeof useAdaPrice>

export function PriceSource({ price }: { price: Quote }) {
  const rate = price.data?.data.ada?.usd
  if (price.loading) return null
  if (!rate || rate <= 0) {
    return (
      <div className="wiki-source" role="status">
        USD price unavailable.
        {price.error && (
          <button className="wiki-link-button" type="button" onClick={price.retry}>
            Try again
          </button>
        )}
      </div>
    )
  }
  return (
    <Source
      href={priceUrl}
      name={`ADA price · ${usd(rate, 6)}`}
      at={price.data?.updated_at}
      stale={price.data?.stale}
    />
  )
}

/** Keep the native quantity accessible even when the fiat quote is unavailable. */
export function CardanoValue({ lovelace, price }: { lovelace: string; price: Quote }) {
  const rate = price.data?.data.ada?.usd
  const value = cardanoUsd(lovelace, rate)
  const amount = units(lovelace).replace(/\.?0+$/, "")
  const id = useId()
  const [at, setAt] = useState<{ left: number; top: number } | null>(null)
  function show(button: HTMLButtonElement) {
    const rect = button.getBoundingClientRect()
    const half = Math.min(140, window.innerWidth / 2 - 12)
    setAt({
      left: Math.max(half + 12, Math.min(window.innerWidth - half - 12, rect.left + rect.width / 2)),
      top: rect.bottom + 100 < window.innerHeight ? rect.bottom + 6 : rect.top - 90,
    })
  }
  useEffect(() => {
    if (!at) return
    const hide = () => setAt(null)
    window.addEventListener("scroll", hide, true)
    window.addEventListener("resize", hide)
    return () => {
      window.removeEventListener("scroll", hide, true)
      window.removeEventListener("resize", hide)
    }
  }, [at])
  return (
    <>
      <button
        type="button"
        className="wiki-amount"
        aria-label={`${value}, show Cardano amount and exchange rate`}
        aria-describedby={at ? id : undefined}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") show(event.currentTarget)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setAt(null)
        }}
        onFocus={(event) => show(event.currentTarget)}
        onBlur={() => setAt(null)}
        onClick={(event) => show(event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setAt(null)
        }}
      >
        {value}
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" />
          <path d="M8 7.25v3.75M8 5v.01" strokeLinecap="round" strokeWidth="1.5" />
        </svg>
      </button>
      {at &&
        createPortal(
          <div className="wiki-quote" id={id} role="tooltip" style={at}>
            <strong>Cardano · {amount} ADA</strong>
            {value === "—"
              ? "USD price unavailable"
              : `${value} at ${usd(rate, 6)} per ADA${price.data?.stale ? " (cached)" : ""}`}
          </div>,
          document.body
        )}
    </>
  )
}
